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
                // The list of files is long, so it is not read on the main thread.
                if phase == .active { Task.detached { await PartStore.shared.resume() } }
            }
            .onDisappear { session.closeInspector() }
            .toolbarBackgroundVisibility(.hidden, for: .windowToolbar)
            // The system lays one field behind neighbouring buttons with pictures. A glass style of their own would give
            // each a bubble, and a button with text gets a field of its own, so "Pro" and the language are drawn as pictures.
            .toolbar {
                ToolbarItem(placement: .navigation) {
                    Button(session.say("Back"), systemImage: "chevron.left") { session.send("back") }
                        .keyboardShortcut("[", modifiers: .command)
                }
                ToolbarItem(placement: .navigation) {
                    Button(session.say("Start page"), systemImage: "house") { session.send("start") }
                        .keyboardShortcut("h", modifiers: [.command, .shift])
                }
                ToolbarItem(placement: .navigation) {
                    Button(session.say("Layers"), systemImage: "sidebar.left") { session.send("layers") }
                        .keyboardShortcut("l", modifiers: [.command, .option])
                }
                ToolbarItem(placement: .navigation) {
                    Button { session.showsPro = true } label: { Label { Text("Orbiseum Pro") } icon: { Image(word: "Pro") } }
                }
                ToolbarItem(placement: .navigation) {
                    Button(session.say("Settings"), systemImage: "gearshape") {
                        session.send("settings")
                    }
                }
                ToolbarItem(placement: .principal) {
                    Button(session.region, systemImage: "map") { session.send("region") }
                        .labelStyle(.titleAndIcon)
                }
                ToolbarItem {
                    Button(session.say("History of the World"), systemImage: "clock.arrow.circlepath") { session.send("historyWorld") }
                }
                ToolbarItem {
                    Button(session.say("Discovering the World"), systemImage: "globe.europe.africa") { session.send("forster") }
                }
                ToolbarItem {
                    Button(session.say("Battles"), systemImage: "flag") { session.send("waterloo") }
                }
                ToolbarItem {
                    Button(session.say("Research view"), systemImage: "chart.dots.scatter") { session.send("researchView") }
                }
                ToolbarItem {
                    Button(session.say("Genealogy"), systemImage: "crown") { session.send("genealogyView") }
                }
                ToolbarItem {
                    Button(session.say("Art and music"), systemImage: "paintpalette") { session.send("artView") }
                }
                ToolbarItem {
                    Button(session.say("Archaeology"), systemImage: "building.columns") { session.send("browse") }
                        .keyboardShortcut("f")
                }
                ToolbarItem {
                    Menu {
                        Picker(session.say("Choose a language"), selection: Binding { session.language } set: { session.choose($0) }) {
                            ForEach(MapSession.languages, id: \.code) { Text(verbatim: $0.name).tag($0.code) }
                        }
                        .pickerStyle(.inline)
                    } label: {
                        Label { Text(session.say("Choose a language")) } icon: { Image(word: session.language.uppercased()) }
                    }
                        .menuIndicator(.hidden)
                        .help(session.say("Choose a language"))
                }
                ToolbarItem {
                    Button(session.say("Exhibit inspector"), systemImage: "info.circle") { session.toggleInspector() }
                }
                ToolbarItem {
                    Button(session.say("Take a photo"), systemImage: "camera") { session.send("photo") }
                }
                ToolbarItemGroup {
                    Button(session.say("Import"), systemImage: "square.and.arrow.down") { session.send("import") }
                        .help(session.say("Import") + (store.hasPro ? "" : " (Pro)"))
                        .keyboardShortcut("o")
                    Button(session.say("Export"), systemImage: "square.and.arrow.up") { session.send("export") }
                        .help(session.say("Export") + (store.hasPro ? "" : " (Pro)"))
                        .keyboardShortcut("e")
                }
                ToolbarItem {
                    Button(session.say("Guide to the maps"), systemImage: "questionmark.circle") { session.send("help") }
                }
            }
    }
}

/// The app's own texts, as on the pages (src/languages/start.txt): the English one, then German, French, Spanish and Danish.
enum MacText {
    private static let order = ["de", "fr", "es", "da"]
    private static let texts = [
        "Back": ["Zurück", "Retour", "Atrás", "Tilbage"],
        "Start page": ["Startseite", "Page d’accueil", "Página de inicio", "Startside"],
        "Choose region": ["Region wählen", "Choisir une région", "Elegir región", "Vælg region"],
        "Layers": ["Ebenen", "Couches", "Capas", "Lag"],
        "Settings": ["Einstellungen", "Réglages", "Ajustes", "Indstillinger"],
        "Settings…": ["Einstellungen…", "Réglages…", "Ajustes…", "Indstillinger…"],
        "History of the World": ["Weltgeschichte", "Histoire du monde", "Historia del mundo", "Verdenshistorie"],
        "World history": ["Weltgeschichte", "Histoire du monde", "Historia del mundo", "Verdenshistorie"],
        "Expeditions": ["Expeditionen", "Expéditions", "Expediciones", "Ekspeditioner"],
        "Battles": ["Schlachten", "Batailles", "Batallas", "Slag"],
        "Research view": ["Forschungsansicht", "Vue de recherche", "Vista de investigación", "Forskningsvisning"],
        "Research": ["Forschung", "Recherche", "Investigación", "Forskning"],
        "Genealogy": ["Genealogie", "Généalogie", "Genealogía", "Genealogi"],
        "Art and music": ["Kunst und Musik", "Art et musique", "Arte y música", "Kunst og musik"],
        "Archaeology": ["Archäologie", "Archéologie", "Arqueología", "Arkæologi"],
        "Choose a language": ["Sprache wählen", "Choisir une langue", "Elegir idioma", "Vælg sprog"],
        "Exhibit inspector": ["Objektinformationen", "Informations sur l’objet", "Información del objeto", "Oplysninger om genstanden"],
        "Take a photo": ["Foto aufnehmen", "Prendre une photo", "Hacer una foto", "Tag et billede"],
        "Import": ["Import", "Importer", "Importar", "Importér"],
        "Export": ["Export", "Exporter", "Exportar", "Eksportér"],
        "Guide to the maps": ["Anleitung", "Guide des cartes", "Guía de los mapas", "Vejledning til kortene"],
        "Library": ["Bibliothek", "Bibliothèque", "Biblioteca", "Bibliotek"],
        "Open library": ["Bibliothek öffnen", "Ouvrir la bibliothèque", "Abrir la biblioteca", "Åbn biblioteket"],
        "Related exhibits": ["Verbindungen", "Objets liés", "Objetos relacionados", "Beslægtede genstande"],
        "Choose a model or event to read its details here.": [
            "Wähle ein Modell oder ein Ereignis aus, um die Angaben hier zu lesen.",
            "Choisissez une maquette ou un événement pour lire ses détails ici.",
            "Elige una maqueta o un acontecimiento para leer aquí sus datos.",
            "Vælg en model eller en begivenhed for at læse om den her."
        ]
    ]
    static func say(_ english: String, _ language: String) -> String {
        guard let i = order.firstIndex(of: language), let text = texts[english] else { return english }
        return text[i]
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
        let initialLanguage = session.language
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
    /// The language chosen last, before that the one of the Mac if the pages have it, and else English.
    private static var firstLanguage: String {
        let own = UserDefaults.standard.string(forKey: "atlasLanguage") ?? String(Locale.preferredLanguages.first?.prefix(2) ?? "en")
        return languages.contains { $0.code == own } ? own : "en"
    }
    var language = firstLanguage
    var region = MacText.say("Choose region", firstLanguage)
    /// The languages of the pages, each by its own name, see `tongues` in src/i18n.js.
    static let languages: [(code: String, name: String)] = [("en", "English"), ("de", "Deutsch"), ("fr", "Français"), ("es", "Español"), ("da", "Dansk")]
    /// The page changes its texts and then reports the language back.
    func choose(_ next: String) {
        browser?.callAsyncJavaScript("window.setMapLanguage(next)", arguments: ["next": next], in: nil, in: .page, completionHandler: nil)
    }
    /// A text of the toolbar, the menus or the inspector in the chosen language, or in English if it has no translation.
    func say(_ english: String) -> String { MacText.say(english, language) }
    private let collections = CollectionStore()
    private let parts = PartDesk()
    weak var browser: WKWebView?
    var showsPro = false
    @ObservationIgnored private var inspector: NSPanel?
    var exhibit = Exhibit()

    func toggleInspector() {
        if inspector != nil { closeInspector(); return }
        guard let parent = browser?.window else { return }
        let panel = NSPanel(contentRect: NSRect(x: 0, y: 0, width: 350, height: 520),
                            styleMask: [.titled, .closable, .resizable, .utilityWindow], backing: .buffered, defer: false)
        panel.title = say("Exhibit inspector")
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
        // Other files, such as the ground of the Moon, are plain data.
        let type = mime[url.pathExtension] ?? "application/octet-stream"
        guard resource.path.hasPrefix(root.path + "/") else {
            task.didFailWithError(URLError(.fileDoesNotExist))
            return
        }
        guard let bytes = try? Data(contentsOf: resource, options: .mappedIfSafe) else {
            parts.serve(task, path: String(resource.path.dropFirst(root.path.count + 1)), type: type, page: webView)
            return
        }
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

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) { parts.stop(task) }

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
        if let data = message.body as? [String: String], data["parts"] != nil {
            parts.handle(data, page: browser)
            return
        }
        if let payload = message.body as? [String: Any], let data = payload["exhibit"] as? [String: Any] {
            if inspector != nil { exhibit = Exhibit(data) }
            return
        }
        if let data = message.body as? [String:String], let value = data["language"], Self.languages.contains(where: { $0.code == value }) {
            language = value
            inspector?.title = say("Exhibit inspector")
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
                    Text(session.say("Related exhibits")).font(.headline)
                    ForEach(item.links.indices, id: \.self) { i in
                        Button(item.links[i]) { session.follow(i, label: item.links[i]) }.buttonStyle(.link)
                    }
                }
                if item.summary.isEmpty && item.facts.isEmpty && item.links.isEmpty {
                    Text(session.say("Choose a model or event to read its details here."))
                        .foregroundStyle(.secondary)
                }
                Divider()
                Button(session.say("Open library")) { session.send("library") }
            }
            .textSelection(.enabled)
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding()
        }
        .id(item.title)
        .frame(minWidth: 250, idealWidth: 350, minHeight: 200, idealHeight: 520)
    }
}
