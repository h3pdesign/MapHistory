#if !os(tvOS)
import CryptoKit
import WebKit

/// The large files that the app does not carry, see src/parts.js and scripts/app-parts.mjs. Each part is one file in a release
/// on GitHub. Single files come out of it when a page asks for them, whole parts when the person wants them offline.
/// Every file is checked against its hash and kept under it, so a new version of the app only loads what changed.
actor PartStore {
    static let shared = PartStore()

    struct Part: Decodable, Sendable {
        let id, name: String
        let size: Int
        let files: [File]
    }
    struct File: Decodable, Sendable {
        let path: String
        let size: Int
        let hash: String
        init(from decoder: Decoder) throws {
            var row = try decoder.unkeyedContainer()
            path = try row.decode(String.self)
            size = try row.decode(Int.self)
            hash = try row.decode(String.self)
        }
    }
    private struct Index: Decodable { let release: URL; let parts: [Part] }
    private struct Place { let part: Int; let start: Int; let size: Int; let hash: String }
    /// What the page "Downloads" shows, see src/downloads.js.
    struct State: Encodable, Sendable {
        struct Row: Encodable, Sendable { let id: String; let size, here: Int; let wanted: Bool }
        var parts: [Row] = []
        var loading: String?
        /// Why the last download stopped: "offline", "space" or "failed".
        var problem: String?
    }

    private let release: URL?
    private let parts: [Part]
    private let places: [String: Place]
    /// Files of wanted parts stay. Others that a page has shown lie in the caches, which the system may empty.
    private let kept, seen: URL
    private var have: Set<String>
    private var wanted: [String] { didSet { UserDefaults.standard.set(wanted, forKey: "wantedParts") } }
    private var addresses: [Int: Task<URL, Error>] = [:]
    private var loads: [String: Task<Data, Error>] = [:]
    private var download: Task<Void, Never>?
    private var loading: String?
    private var problem: String?
    /// Only a tap may spend mobile data on a whole part. Going on by itself waits for Wi-Fi.
    private var anyNetwork = false
    private var tell: (@Sendable (State) async -> Void)?
    private let session: URLSession = {
        let config = URLSessionConfiguration.ephemeral
        config.urlCache = nil
        config.timeoutIntervalForRequest = 30
        return URLSession(configuration: config)
    }()

    private init() {
        let list = Bundle.main.resourceURL?.appendingPathComponent("dist/parts.json")
        let index = list.flatMap { try? Data(contentsOf: $0) }.flatMap { try? JSONDecoder().decode(Index.self, from: $0) }
        release = index?.release
        parts = index?.parts ?? []
        var places: [String: Place] = [:]
        for (i, part) in parts.enumerated() {
            var start = 0
            for file in part.files {
                places[file.path] = Place(part: i, start: start, size: file.size, hash: file.hash)
                start += file.size
            }
        }
        self.places = places
        let files = FileManager.default
        func folder(_ place: FileManager.SearchPathDirectory) -> URL {
            let root = files.urls(for: place, in: .userDomainMask)[0]
            return root.appendingPathComponent("Orbiseum parts", isDirectory: true)
        }
        kept = folder(.applicationSupportDirectory)
        seen = folder(.cachesDirectory)
        for place in [kept, seen] { try? files.createDirectory(at: place, withIntermediateDirectories: true) }
        // They can be loaded again, so they do not belong in a backup.
        var values = URLResourceValues()
        values.isExcludedFromBackup = true
        var place = kept
        try? place.setResourceValues(values)
        have = Set((try? files.contentsOfDirectory(atPath: kept.path)) ?? [])
        wanted = UserDefaults.standard.stringArray(forKey: "wantedParts") ?? []
    }

    // MARK: Single files

    /// The part that a file of the pages belongs to, or nil if the app should carry it.
    func part(of path: String) -> String? { places[path].map { parts[$0.part].id } }

    func data(_ path: String) async throws -> Data {
        guard let place = places[path] else { throw URLError(.fileDoesNotExist) }
        if let bytes = stored(place.hash) { return bytes }
        if let load = loads[place.hash] { return try await load.value }
        let load = Task {
            let bytes = try await self.bytes(place.part, place.start, place.size)
            guard Self.hash(bytes) == place.hash else { throw URLError(.cannotDecodeContentData) }
            self.store(bytes, place)
            return bytes
        }
        loads[place.hash] = load
        defer { loads[place.hash] = nil }
        return try await load.value
    }

    private func stored(_ hash: String) -> Data? {
        for folder in [kept, seen] {
            if let bytes = try? Data(contentsOf: folder.appendingPathComponent(hash), options: .mappedIfSafe) { return bytes }
        }
        return nil
    }

    /// A page gets its file even if the disk is full.
    private func store(_ bytes: Data, _ place: Place) {
        let keep = wanted.contains(parts[place.part].id)
        guard (try? bytes.write(to: (keep ? kept : seen).appendingPathComponent(place.hash), options: .atomic)) != nil else { return }
        if keep { have.insert(place.hash) }
    }

    private static func hash(_ bytes: Data) -> String {
        String(SHA256.hash(data: bytes).map { String(format: "%02x", $0) }.joined().prefix(32))
    }

    /// GitHub leads each part to an address that is valid for a while. One request asks for it, the others wait.
    private func address(_ part: Int) async throws -> URL {
        if let known = addresses[part] { return try await known.value }
        guard let release else { throw URLError(.badURL) }
        var request = URLRequest(url: release.appendingPathComponent(parts[part].name + ".part"))
        request.setValue("bytes=0-0", forHTTPHeaderField: "Range")
        let ask = Task { [session, request] in
            let (_, answer) = try await session.data(for: request)
            guard (answer as? HTTPURLResponse)?.statusCode == 206, let url = answer.url else { throw URLError(.badServerResponse) }
            return url
        }
        addresses[part] = ask
        do { return try await ask.value } catch {
            addresses[part] = nil
            throw error
        }
    }

    private func bytes(_ part: Int, _ start: Int, _ size: Int, anyNetwork: Bool = true) async throws -> Data {
        for _ in 0..<2 {
            var request = URLRequest(url: try await address(part))
            request.setValue("bytes=\(start)-\(start + size - 1)", forHTTPHeaderField: "Range")
            request.allowsExpensiveNetworkAccess = anyNetwork
            let (data, answer) = try await session.data(for: request)
            if (answer as? HTTPURLResponse)?.statusCode == 206, data.count == size { return data }
            // The address has run out.
            addresses[part] = nil
        }
        throw URLError(.badServerResponse)
    }

    // MARK: Whole parts

    func watch(_ tell: @escaping @Sendable (State) async -> Void) async {
        self.tell = tell
        await report()
    }

    /// Called when the app opens or comes back: removes what no part needs any more and goes on with what is missing.
    func resume() async {
        guard download == nil, !parts.isEmpty else { return }
        clean()
        start()
    }

    func get(_ id: String) async {
        guard parts.contains(where: { $0.id == id }) else { return }
        if !wanted.contains(id) { wanted.append(id) }
        anyNetwork = true
        problem = nil
        start()
        await report()
    }

    /// Also ends the download of this part.
    func remove(_ id: String) async {
        wanted.removeAll { $0 == id }
        if loading == id, let download {
            download.cancel()
            await download.value
        }
        if download == nil { clean() }
        start()
        await report()
    }

    private func missing(_ part: Part) -> Bool { part.files.contains { !have.contains($0.hash) } }

    private func start() {
        guard download == nil, parts.contains(where: { wanted.contains($0.id) && missing($0) }) else { return }
        problem = nil
        download = Task { await self.run() }
    }

    private func run() async {
        do {
            while let id = wanted.first(where: { id in parts.contains { $0.id == id && missing($0) } }),
                  let part = parts.firstIndex(where: { $0.id == id }) {
                loading = id
                await report()
                try await fill(part)
            }
        } catch is CancellationError {
        } catch let error as URLError where error.code == .cancelled {
        } catch let error as URLError {
            let offline: Set<URLError.Code> = [.notConnectedToInternet, .networkConnectionLost, .dataNotAllowed, .timedOut, .cannotFindHost, .cannotConnectToHost]
            problem = offline.contains(error.code) ? "offline" : "failed"
        } catch {
            problem = (error as? CocoaError)?.code == .fileWriteOutOfSpace ? "space" : "failed"
        }
        loading = nil
        download = nil
        await report()
    }

    /// Neighbouring files come in one request of up to 8 MB.
    private func fill(_ part: Int) async throws {
        let files = parts[part].files
        var i = 0, start = 0
        while i < files.count {
            if have.contains(files[i].hash) || adopt(files[i].hash) { start += files[i].size; i += 1; continue }
            var end = i, size = 0
            repeat { size += files[end].size; end += 1 }
            while end < files.count && size + files[end].size <= 8_000_000 && !have.contains(files[end].hash)
            let bytes = try await self.bytes(part, start, size, anyNetwork: anyNetwork)
            try Task.checkCancellation()
            var from = bytes.startIndex
            for file in files[i..<end] {
                let own = bytes[from..<from + file.size]
                guard Self.hash(own) == file.hash else { throw URLError(.cannotDecodeContentData) }
                try own.write(to: kept.appendingPathComponent(file.hash), options: .atomic)
                have.insert(file.hash)
                from += file.size
            }
            start += size
            i = end
            await report()
        }
    }

    /// Takes over a file that a page has loaded before.
    private func adopt(_ hash: String) -> Bool {
        guard (try? FileManager.default.moveItem(at: seen.appendingPathComponent(hash), to: kept.appendingPathComponent(hash))) != nil else { return false }
        have.insert(hash)
        return true
    }

    private func clean() {
        let needed = Set(parts.filter { wanted.contains($0.id) }.flatMap(\.files).map(\.hash))
        for hash in have.subtracting(needed) {
            try? FileManager.default.removeItem(at: kept.appendingPathComponent(hash))
            have.remove(hash)
        }
        // The caches keep up to 400 MB of this version.
        let sizes = Dictionary(parts.flatMap(\.files).map { ($0.hash, $0.size) }, uniquingKeysWith: { first, _ in first })
        var room = 400_000_000
        for hash in (try? FileManager.default.contentsOfDirectory(atPath: seen.path)) ?? [] {
            if let size = sizes[hash], size <= room { room -= size } else { try? FileManager.default.removeItem(at: seen.appendingPathComponent(hash)) }
        }
    }

    private func report() async {
        guard let tell else { return }
        let rows = parts.map { part in
            State.Row(id: part.id, size: part.size, here: part.files.reduce(0) { $0 + (have.contains($1.hash) ? $1.size : 0) }, wanted: wanted.contains(part.id))
        }
        await tell(State(parts: rows, loading: loading, problem: problem))
    }
}

/// Between the page and the store. Both apps with web pages use it.
@MainActor
final class PartDesk {
    private weak var page: WKWebView?
    private var running: Set<ObjectIdentifier> = []

    /// Answers a request for a file that the app does not carry. WebKit ends the app if a stopped request gets an answer.
    func serve(_ task: any WKURLSchemeTask, path: String, type: String, page: WKWebView) {
        let id = ObjectIdentifier(task)
        running.insert(id)
        Task {
            do {
                let bytes = try await PartStore.shared.data(path)
                guard running.remove(id) != nil else { return }
                guard let url = task.request.url,
                      let answer = HTTPURLResponse(url: url, statusCode: 200, httpVersion: nil,
                                                   headerFields: ["Content-Type": type, "Content-Length": String(bytes.count)]) else {
                    task.didFailWithError(URLError(.badServerResponse))
                    return
                }
                task.didReceive(answer)
                task.didReceive(bytes)
                task.didFinish()
            } catch {
                let part = await PartStore.shared.part(of: path)
                guard running.remove(id) != nil else { return }
                task.didFailWithError(error)
                if let part {
                    page.callAsyncJavaScript("window.mapPartMissing?.(id)", arguments: ["id": part], in: nil, in: .page, completionHandler: nil)
                }
            }
        }
    }

    func stop(_ task: any WKURLSchemeTask) { running.remove(ObjectIdentifier(task)) }

    /// The page sends {parts: "list"}, or "get" and "remove" with the id of a part.
    func handle(_ data: [String: String], page: WKWebView?) {
        self.page = page
        let id = data["part"] ?? ""
        Task {
            switch data["parts"] {
            case "list": await PartStore.shared.watch { [weak self] state in await self?.tell(state) }
            case "get": await PartStore.shared.get(id)
            case "remove": await PartStore.shared.remove(id)
            default: break
            }
        }
    }

    private func tell(_ state: PartStore.State) {
        guard let data = try? JSONEncoder().encode(state), let text = String(data: data, encoding: .utf8) else { return }
        page?.callAsyncJavaScript("window.mapParts?.(JSON.parse(text))", arguments: ["text": text], in: nil, in: .page, completionHandler: nil)
    }
}
#endif
