import SwiftUI
import WebKit

@main
struct MapHistoryApp: App {
    var body: some Scene {
        WindowGroup {
            MapWindow()
        }
        .defaultSize(width: 1320, height: 900)
        .windowToolbarStyle(.unified)
        .commands { ProCommands() }
    }
}

struct MapWindow: View {
    @State private var session = MapSession()
    @Environment(\.scenePhase) private var phase
    private let store = ProStore.shared
    var body: some View {
        MapCanvas(session: session)
            .frame(minWidth: 850, minHeight: 610)
            .navigationTitle("Orbiseum")
            .focusedSceneValue(\.mapSession, session)
            .sheet(isPresented: $session.showsPro) { ProSheet(german: session.language == "de") }
            // Closing the screen without a purchase also ends what waited for it.
            .onChange(of: session.showsPro) { _, shows in if !shows { session.tellPro() } }
            .onChange(of: store.hasPro) { session.tellPro() }
            .onChange(of: phase, initial: true) {
                store.start()
                if phase == .active { Task { await store.refreshIfLocked() } }
            }
            .onDisappear { session.closeInspector() }
            .toolbarBackgroundVisibility(.hidden, for: .windowToolbar)
            // The system lays one field behind neighbouring buttons with pictures. A glass style of their own would give
            // each a bubble, and a button with text gets a field of its own, so "Pro" and the language are drawn as pictures.
            .toolbar {
                ToolbarItem(placement: .navigation) {
                    Button(session.language == "de" ? "Zurück" : "Back", systemImage: "chevron.left") { session.send("back") }
                        .keyboardShortcut("[", modifiers: .command)
                }
                ToolbarItem(placement: .navigation) {
                    Button(session.language == "de" ? "Startseite" : "Start page", systemImage: "house") { session.send("start") }
                        .keyboardShortcut("h", modifiers: [.command, .shift])
                }
                ToolbarItem(placement: .navigation) {
                    Button(session.language == "de" ? "Ebenen" : "Layers", systemImage: "sidebar.left") { session.send("layers") }
                        .keyboardShortcut("l", modifiers: [.command, .option])
                }
                ToolbarItem(placement: .navigation) {
                    Button { session.showsPro = true } label: { Label { Text("Orbiseum Pro") } icon: { Image(word: "Pro") } }
                }
                ToolbarItem(placement: .navigation) {
                    Button(session.language == "de" ? "Einstellungen" : "Settings", systemImage: "gearshape") {
                        session.send("settings")
                    }
                }
                ToolbarItem(placement: .principal) {
                    Button(session.region, systemImage: "map") { session.send("region") }
                        .labelStyle(.titleAndIcon)
                }
                ToolbarItem {
                    Button(session.language == "de" ? "Weltgeschichte" : "History of the World", systemImage: "clock.arrow.circlepath") { session.send("historyWorld") }
                }
                ToolbarItem {
                    Button("Discovering the World", systemImage: "globe.europe.africa") { session.send("forster") }
                }
                ToolbarItem {
                    Button(session.language == "de" ? "Schlachten" : "Battles", systemImage: "flag") { session.send("waterloo") }
                }
                ToolbarItem {
                    Button(session.language == "de" ? "Forschungsansicht" : "Research view", systemImage: "chart.dots.scatter") { session.send("researchView") }
                }
                ToolbarItem {
                    Button(session.language == "de" ? "Genealogie" : "Genealogy", systemImage: "crown") { session.send("genealogyView") }
                }
                ToolbarItem {
                    Button(session.language == "de" ? "Kunst und Musik" : "Art and music", systemImage: "paintpalette") { session.send("artView") }
                }
                ToolbarItem {
                    Button(session.language == "de" ? "Archäologie" : "Archaeology", systemImage: "building.columns") { session.send("browse") }
                        .keyboardShortcut("f")
                }
                ToolbarItem {
                    Button { session.switchLanguage() } label: {
                        Label { Text(session.language == "de" ? "Switch to English" : "Auf Deutsch wechseln") } icon: { Image(word: session.language.uppercased()) }
                    }
                        .help(session.language == "de" ? "Switch to English" : "Auf Deutsch wechseln")
                }
                ToolbarItem {
                    Button(session.language == "de" ? "Objektinformationen" : "Exhibit inspector", systemImage: "info.circle") { session.toggleInspector() }
                }
                ToolbarItem {
                    Button(session.language == "de" ? "Foto aufnehmen" : "Take a photo", systemImage: "camera") { session.send("photo") }
                }
                ToolbarItemGroup {
                    Button("Import", systemImage: "square.and.arrow.down") { session.send("import") }
                        .help(store.hasPro ? "Import" : "Import (Pro)")
                        .keyboardShortcut("o")
                    Button("Export", systemImage: "square.and.arrow.up") { session.send("export") }
                        .help(store.hasPro ? "Export" : "Export (Pro)")
                        .keyboardShortcut("e")
                }
                ToolbarItem {
                    Button(session.language == "de" ? "Anleitung" : "Guide to the maps", systemImage: "questionmark.circle") { session.send("help") }
                }
            }
    }
}

private extension Image {
    /// A short word as a picture in the colour of the toolbar's symbols.
    init(word: String) {
        let text = NSAttributedString(string: word, attributes: [.font: NSFont.systemFont(ofSize: 13, weight: .semibold)])
        let picture = NSImage(size: text.size(), flipped: false) { text.draw(in: $0); return true }
        picture.isTemplate = true
        self.init(nsImage: picture)
    }
}

struct MapCanvas: NSViewRepresentable {
    let session: MapSession

    func makeNSView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(session, forURLScheme: "maphistory")
        config.userContentController.add(session, name: "mapHistory")
        let initialLanguage = session.language == "de" ? "de" : "en"
        config.userContentController.addUserScript(WKUserScript(source: "window.mapHistoryLanguage = '\(initialLanguage)'; window.mapHistoryPro = \(ProStore.shared.hasPro)", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        let view = WKWebView(frame: .zero, configuration: config)
        session.browser = view
        view.navigationDelegate = session
        view.uiDelegate = session
        view.load(URLRequest(url: URL(string: "maphistory://app/index.html")!))
        return view
    }

    func updateNSView(_ view: WKWebView, context: Context) {}

    static func dismantleNSView(_ view: WKWebView, coordinator: ()) {
        view.configuration.userContentController.removeScriptMessageHandler(forName: "mapHistory")
    }
}

@MainActor @Observable
final class MapSession: NSObject, WKURLSchemeHandler, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate, NSWindowDelegate {
    var language = UserDefaults.standard.string(forKey: "atlasLanguage") ?? (Locale.preferredLanguages.first?.hasPrefix("de") == true ? "de" : "en")
    var region = Locale.preferredLanguages.first?.hasPrefix("de") == true ? "Region wählen" : "Choose region"
    func switchLanguage() {
        browser?.callAsyncJavaScript("window.setMapLanguage(next)", arguments: ["next": language == "de" ? "en" : "de"], in: nil, in: .page, completionHandler: nil)
    }
    private let collections = CollectionStore()
    weak var browser: WKWebView?
    var showsPro = false
    @ObservationIgnored private var inspector: NSPanel?
    var exhibit = Exhibit()

    func toggleInspector() {
        if inspector != nil { closeInspector(); return }
        guard let parent = browser?.window else { return }
        let panel = NSPanel(contentRect: NSRect(x: 0, y: 0, width: 350, height: 520),
                            styleMask: [.titled, .closable, .resizable, .utilityWindow], backing: .buffered, defer: false)
        panel.title = language == "de" ? "Objektinformationen" : "Exhibit inspector"
        panel.isReleasedWhenClosed = false
        panel.minSize = NSSize(width: 270, height: 240)
        panel.isFloatingPanel = true
        panel.collectionBehavior = [.fullScreenAuxiliary]
        panel.delegate = self
        panel.contentViewController = NSHostingController(rootView: ExhibitView(session: self).focusedSceneValue(\.mapSession, self))
        let screen = parent.screen?.visibleFrame ?? parent.frame
        panel.setFrameTopLeftPoint(NSPoint(x: min(screen.maxX - panel.frame.width, parent.frame.maxX + 8),
                                          y: min(screen.maxY, parent.frame.maxY)))
        inspector = panel
        panel.orderFront(nil)
        browser?.evaluateJavaScript("window.exhibitInspector?.(true)")
    }

    func closeInspector() { inspector?.close() }

    func windowWillClose(_ notification: Notification) {
        guard let window = notification.object as? NSWindow, window === inspector else { return }
        browser?.evaluateJavaScript("window.exhibitInspector?.(false)")
        inspector = nil
        exhibit = Exhibit()
    }

    func follow(_ index: Int, label: String) {
        browser?.callAsyncJavaScript("window.exhibitLink?.(index,label)", arguments: ["index": index, "label": label],
                                     in: nil, in: .page, completionHandler: nil)
    }

    /// Tells the pages whether 3D battles, cities in 3D and the tools are unlocked. The website itself locks nothing.
    func tellPro() {
        browser?.callAsyncJavaScript("window.setMapPro?.(on) ?? (window.mapHistoryPro = on)", arguments: ["on": ProStore.shared.hasPro],
                                     in: nil, in: .page, completionHandler: nil)
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        tellPro()
        if inspector != nil { webView.evaluateJavaScript("window.exhibitInspector?.(true)") }
    }

    func send(_ action: String) {
        browser?.callAsyncJavaScript("window.mapAction(action)", arguments: ["action": action],
                                     in: nil, in: .page, completionHandler: nil)
    }

    // Only the packaged viewer can load in the window or access the save bridge.
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping @MainActor (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url else { decisionHandler(.cancel); return }
        if url.scheme == "maphistory", url.host == "app" {
            decisionHandler(.allow)
        } else {
            if action.navigationType == .linkActivated, url.scheme == "https" {
                NSWorkspace.shared.open(url)
            }
            decisionHandler(.cancel)
        }
    }

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        let mime = ["html":"text/html","css":"text/css","js":"text/javascript","woff2":"font/woff2",
                    "json":"application/json","geojson":"application/geo+json","jpg":"image/jpeg","png":"image/png","webp":"image/webp","avif":"image/avif","svg":"image/svg+xml",
                    "sqlite":"application/vnd.sqlite3","mp3":"audio/mpeg","tif":"image/tiff","dem":"application/octet-stream","gpkg":"application/geopackage+sqlite3"]
        guard let url = task.request.url, url.host == "app",
              let root = Bundle.main.resourceURL?.appendingPathComponent("dist").standardizedFileURL,
              let file = URL(string: url.path, relativeTo: root.appendingPathComponent(""))?.path,
              !file.contains("..") else {
            task.didFailWithError(URLError(.badURL))
            return
        }
        let resource = root.appendingPathComponent(file).standardizedFileURL
        guard resource.path.hasPrefix(root.path + "/"),
              let bytes = try? Data(contentsOf: resource, options: .mappedIfSafe) else {
            task.didFailWithError(URLError(.fileDoesNotExist))
            return
        }
        // Other files, such as the ground of the Moon, are plain data.
        let type = mime[url.pathExtension] ?? "application/octet-stream"
        // Fetch checks response.ok, which is false for a plain URLResponse with status 0.
        guard let response = HTTPURLResponse(url: url, statusCode: 200, httpVersion: nil,
                                             headerFields: ["Content-Type": type, "Content-Length": String(bytes.count)]) else {
            task.didFailWithError(URLError(.badServerResponse))
            return
        }
        task.didReceive(response)
        task.didReceive(bytes)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}

    func webView(_ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping @MainActor ([URL]?) -> Void) {
        guard let window = webView.window else { completionHandler(nil); return }
        let panel = NSOpenPanel()
        panel.canChooseDirectories = false
        panel.allowsMultipleSelection = parameters.allowsMultipleSelection
        panel.beginSheetModal(for: window) { answer in
            completionHandler(answer == .OK ? panel.urls : nil)
        }
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, message.frameInfo.request.url?.scheme == "maphistory" else { return }
        if let message = message.body as? [String:String], let value = message["collections"] {
            collections.handle(value, page: browser)
            return
        }
        if let payload = message.body as? [String: Any], let data = payload["exhibit"] as? [String: Any] {
            if inspector != nil { exhibit = Exhibit(data) }
            return
        }
        if let data = message.body as? [String:String], let value = data["language"], ["en","de"].contains(value) {
            language = value
            inspector?.title = value == "de" ? "Objektinformationen" : "Exhibit inspector"
            UserDefaults.standard.set(value, forKey: "atlasLanguage")
            return
        }
        if let command = message.body as? [String:String], let value = command["fullscreen"], let window = browser?.window {
            if window.styleMask.contains(.fullScreen) != (value == "on") { window.toggleFullScreen(nil) }
            return
        }
        if let command = message.body as? [String:String], command["pro"] == "show" {
            showsPro = true
            return
        }
        if let name = message.body as? String {
            region = name
            return
        }
        guard let file = message.body as? [String:String], let name = file["name"],
              let encoded = file["data"], let bytes = Data(base64Encoded: encoded),
              let window = browser?.window else { return }
        let panel = NSSavePanel()
        panel.nameFieldStringValue = (name as NSString).lastPathComponent
        panel.beginSheetModal(for: window) { response in
            guard response == .OK, let url = panel.url else { return }
            do { try bytes.write(to: url, options: .atomic) }
            catch { NSApp.presentError(error) }
        }
    }
}

struct Exhibit {
    let title, context, summary: String
    let facts: [[String]]
    let links: [String]

    init(_ data: [String: Any] = [:]) {
        title = data["title"] as? String ?? "Orbiseum"
        context = data["context"] as? String ?? ""
        summary = data["summary"] as? String ?? ""
        facts = (data["facts"] as? [[String]] ?? []).filter { $0.count == 2 }
        links = data["links"] as? [String] ?? []
    }
}

private struct ExhibitView: View {
    let session: MapSession
    var body: some View {
        let item = session.exhibit
        let german = session.language == "de"
        ScrollView {
            VStack(alignment: .leading, spacing: 12) {
                if !item.context.isEmpty { Text(item.context).font(.subheadline).foregroundStyle(.secondary) }
                Text(item.title).font(.title2.bold())
                if !item.summary.isEmpty { Text(item.summary) }
                ForEach(item.facts.indices, id: \.self) { i in
                    VStack(alignment: .leading, spacing: 2) {
                        Text(item.facts[i][0]).font(.caption).foregroundStyle(.secondary)
                        Text(item.facts[i][1])
                    }
                }
                if !item.links.isEmpty {
                    Divider()
                    Text(german ? "Verbindungen" : "Related exhibits").font(.headline)
                    ForEach(item.links.indices, id: \.self) { i in
                        Button(item.links[i]) { session.follow(i, label: item.links[i]) }.buttonStyle(.link)
                    }
                }
                if item.summary.isEmpty && item.facts.isEmpty && item.links.isEmpty {
                    Text(german ? "Wähle ein Modell oder ein Ereignis aus, um die Angaben hier zu lesen." : "Choose a model or event to read its details here.")
                        .foregroundStyle(.secondary)
                }
                Divider()
                Button(german ? "Bibliothek öffnen" : "Open library") { session.send("library") }
            }
            .textSelection(.enabled)
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding()
        }
        .id(item.title)
        .frame(minWidth: 250, idealWidth: 350, minHeight: 200, idealHeight: 520)
    }
}
