import SwiftUI
import WebKit

/// Orbiseum for iPhone, iPad and Apple Vision Pro. It shows the bundled website with its own tabs, offline.
@main
struct MapHistoryMobileApp: App {
    #if os(visionOS)
    @State private var exhibits = SpatialExhibits()
    #endif
    var body: some Scene {
        #if os(visionOS)
        WindowGroup { MapScreen().environment(exhibits) }.defaultSize(width: 1320, height: 860)
        ImmersiveSpace(id: SpatialExhibits.space) { ExhibitRoom(exhibits: exhibits) }
            .immersionStyle(selection: .constant(.mixed), in: .mixed)
        #else
        WindowGroup { MapScreen() }
        #endif
    }
}

struct MapScreen: View {
    #if os(visionOS)
    @Environment(SpatialExhibits.self) private var exhibits
    #endif
    @State private var session = MapSession()
    @Environment(\.scenePhase) private var phase
    private let store = ProStore.shared

    var body: some View {
        MapPage(session: session)
            // The page moves a text field above the keyboard itself.
            .ignoresSafeArea(.keyboard)
            #if os(iOS)
            // Let the page continue behind the floating tabs to the physical bottom edge.
            .ignoresSafeArea(.container, edges: session.edgeToEdge ? .vertical : .bottom)
            #endif
            .background(Color(uiColor: .surface))
            .overlay {
                if !session.isReady {
                    Color(uiColor: .page).ignoresSafeArea()
                        .overlay { Image("Mark").resizable().scaledToFit().frame(width: 96, height: 96).accessibilityLabel("Orbiseum") }
                        .transition(.opacity)
                }
            }
            .animation(.easeOut(duration: 0.25), value: session.isReady)
            #if os(visionOS)
            .ornament(attachmentAnchor: .scene(.bottom)) {
                if exhibits.active || (session.isReady && !session.isImmersive) {
                    ExhibitControl(language: session.language)
                }
            }
            // visionOS always reports a dark style, so the pages would never be light there.
            .preferredColorScheme(.light)
            #endif
            .persistentSystemOverlays(session.isImmersive ? .hidden : .automatic)
            #if os(iOS)
            .statusBarHidden(session.isImmersive)
            .onGeometryChange(for: CGSize.self) { $0.size } action: { _ in session.updateTopInset() }
            .overlay {
                if #available(iOS 26, *) {
                    GlassTabs(session: session)
                }
            }
            #endif
            .fullScreenCover(item: $session.nearMap) { map in
                NearMapScreen(map: map, language: session.language) { session.openPlace($0) }
            }
            .sheet(isPresented: $session.showsPro) { ProScreen(language: session.language) }
            .alert(MapSession.text(["Export failed", "Export nicht möglich", "Échec de l’exportation", "No se pudo exportar", "Eksport mislykkedes"], in: session.language), isPresented: .constant(session.failure != nil)) {
                Button("OK") { session.failure = nil }
            } message: { Text(session.failure ?? "") }
            .onOpenURL { session.open($0) }
            // Closing the screen without a purchase also ends what waited for it.
            .onChange(of: session.showsPro) { _, shows in if !shows { session.tellPro() } }
            .onChange(of: store.hasPro) { session.tellPro() }
            .onChange(of: phase, initial: true) {
                store.start()
                if phase == .active { Task { await store.refreshIfLocked() } }
                // The list of files is long, so it is not read on the main thread.
                if phase == .active { Task.detached { await PartStore.shared.resume() } }
            }
    }
}

#if os(iOS)
/// Use the space below the vertical status bar when the phone has a trailing safe area.
@available(iOS 26, *)
private struct GlassTabs: View {
    let session: MapSession
    private let symbols = ["house", "clock.arrow.circlepath", "safari", "shield", "cube", "square.grid.2x2"]
    /// The names of the tabs, then those of the buttons at the top, as on the pages (src/languages/start.txt).
    private static let names = [
        "en": ["Start", "History", "Expeditions", "Battles", "Models", "More", "Music", "Choose a language", "Settings"],
        "de": ["Start", "Geschichte", "Expeditionen", "Schlachten", "Modelle", "Mehr", "Musik", "Sprache wählen", "Einstellungen"],
        "fr": ["Accueil", "Histoire", "Expéditions", "Batailles", "Maquettes", "Plus", "Musique", "Choisir une langue", "Réglages"],
        "es": ["Inicio", "Historia", "Expediciones", "Batallas", "Maquetas", "Más", "Música", "Elegir idioma", "Ajustes"],
        "da": ["Start", "Historie", "Ekspeditioner", "Slag", "Modeller", "Mere", "Musik", "Vælg sprog", "Indstillinger"]
    ]
    private var names: [String] { Self.names[session.language] ?? Self.names["en"]! }

    private func blockedHeight(_ proxy: GeometryProxy) -> CGFloat {
        if #available(iOS 27.1, *) {
            return proxy.reservedRegions(kind: .occlusion)
                .filter { $0.frame.maxX >= proxy.size.width - 1 }
                .map { $0.frame.maxY + $0.margins.bottom }.max() ?? 0
        }
        return 0
    }

    private func controls(side: Bool, height: CGFloat) -> some View {
        ForEach(symbols.indices, id: \.self) { i in
            let name = names[i]
            Button {
                session.browser?.callAsyncJavaScript("window.sideTab?.(index)", arguments: ["index": i],
                                                     in: nil, in: .page, completionHandler: nil)
            } label: {
                VStack(spacing: 3) {
                    Image(systemName: symbols[i]).font(.system(size: 19, weight: .medium))
                    if !side {
                        Text(name).font(.system(size: 11, weight: .semibold)).lineLimit(1).minimumScaleFactor(0.7)
                    }
                }
                .frame(maxWidth: .infinity, minHeight: height, maxHeight: height)
                .contentShape(Rectangle())
                .background { if session.tab == i { Capsule().fill(.white.opacity(0.16)) } }
            }
            .buttonStyle(.plain)
            .foregroundStyle(.white)
            .shadow(color: .black.opacity(0.9), radius: 1.4, y: 0.6)
            .accessibilityLabel(name)
            .accessibilityAddTraits(session.tab == i ? .isSelected : [])
        }
    }

    private func shortcut(_ id: String, _ symbol: String?, _ label: String, width: CGFloat) -> some View {
        Button {
            session.browser?.callAsyncJavaScript("window.startShortcut?.(id)", arguments: ["id": id],
                                                 in: nil, in: .page, completionHandler: nil)
        } label: {
            Group {
                if let symbol { Image(systemName: symbol).font(.system(size: 17, weight: .medium)) }
                else { Text(id == "pro" ? "Pro" : session.language.uppercased()).font(.system(size: 14, weight: .semibold)) }
            }
            .frame(width: width, height: width < 44 ? 36 : 44)
            .foregroundStyle(.white).shadow(color: .black.opacity(0.6), radius: 2, y: 1)
            .contentShape(Capsule())
        }
        .buttonStyle(.plain)
        .glassEffect(.clear.tint(id == "pro" ? .accentColor.opacity(0.55) : .black.opacity(0.18)).interactive(), in: .capsule)
        .accessibilityLabel(label)
    }

    var body: some View {
        GeometryReader { proxy in
            let inset = proxy.safeAreaInsets.trailing
            let height = proxy.size.height
            let top = max(blockedHeight(proxy) + 8, height * 0.29)
            let space = height - top - 8
            let side = session.tabReach == "auto" && inset >= 52 && proxy.size.width < height && space >= 272
            let compact = proxy.size.width > height && height <= 480
            let narrow = session.tabReach != "auto"
            let barWidth = min(narrow ? 304 : compact ? 390 : 620, max(0, proxy.size.width - 12))
            let center = narrow ? (session.tabReach == "left" ? 6 + barWidth / 2 : proxy.size.width - 6 - barWidth / 2) : proxy.size.width / 2
            let enabled = session.isReady && proxy.size.width <= 900 && !session.isImmersive
            ZStack(alignment: .topTrailing) {
                if enabled && session.tab != nil && !session.solid {
                    if side {
                        VStack(spacing: 0) { controls(side: true, height: min(52, (space - 8) / 6)) }
                            .frame(width: 44).padding(4)
                            .glassEffect(.clear.tint(.black.opacity(0.4)), in: .capsule)
                            .position(x: proxy.size.width + inset / 2, y: top + space / 2)
                    } else {
                        HStack(spacing: 0) { controls(side: compact || narrow, height: compact ? 44 : 50) }
                            .padding(compact ? 2 : 4).frame(width: barWidth)
                            .glassEffect(.clear.tint(.black.opacity(0.4)), in: .capsule)
                            .position(x: center, y: height + proxy.safeAreaInsets.bottom - (compact ? 38 : 43))
                    }
                    if session.edgeToEdge {
                        GlassEffectContainer(spacing: 4) {
                            HStack(spacing: 6) {
                                shortcut("music", "music.note", names[6], width: 36)
                                shortcut("language", nil, names[7], width: 36)
                                shortcut("pro", nil, "Orbiseum Pro", width: 56)
                                shortcut("settings", "gearshape", names[8], width: 44)
                            }
                        }
                        .padding(.trailing, 10).padding(.top, 7)
                    }
                }
            }
            .onChange(of: enabled ? (side ? "side" : "bottom") : "", initial: true) { _, mode in
                session.browser?.callAsyncJavaScript("window.sideTabs?.(mode)", arguments: ["mode": mode],
                                                     in: nil, in: .page, completionHandler: nil)
            }
        }
    }

}
#endif

extension UIColor {
    /// The ground of the pages, and of their bars at the top and bottom, as --page and --surface of the standard look in looks.css.
    static let page = shade(light: 0xf9f0ea, dark: 0x1c1411)
    static let surface = shade(light: 0xfffaf7, dark: 0x2a1f1a)
    /// Text on a ground of the accent colour.
    static let onAccent = shade(light: 0xffffff, dark: 0x1c1411)

    private static func shade(light: Int, dark: Int) -> UIColor {
        UIColor { traits in
            let hex = traits.userInterfaceStyle == .dark ? dark : light
            return UIColor(red: CGFloat(hex >> 16) / 255, green: CGFloat(hex >> 8 & 0xff) / 255, blue: CGFloat(hex & 0xff) / 255, alpha: 1)
        }
    }
}

struct MapPage: UIViewRepresentable {
    let session: MapSession

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(session, forURLScheme: "maphistory")
        config.userContentController.add(session, name: "mapHistory")
        config.allowsInlineMediaPlayback = true
        let script = "window.mapHistoryTouch = true; window.mapHistoryLanguage = '\(session.language)'; window.mapHistoryPro = \(ProStore.shared.hasPro)"
        config.userContentController.addUserScript(WKUserScript(source: script, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        let view = WKWebView(frame: .zero, configuration: config)
        session.browser = view
        view.navigationDelegate = session
        view.allowsLinkPreview = false
        view.scrollView.bounces = false
        view.scrollView.contentInsetAdjustmentBehavior = .never
        // Behind the page lies its own ground instead of white.
        view.backgroundColor = .page
        view.scrollView.backgroundColor = .page
        view.underPageBackgroundColor = .page
        #if DEBUG
        view.isInspectable = true
        #endif
        var page = session.link ?? MapSession.home
        #if DEBUG
        // Screenshots open a view directly, for example -link "#history?area=c".
        if let link = UserDefaults.standard.string(forKey: "link"), let url = URL(string: page.absoluteString + link) { page = url }
        #endif
        view.load(URLRequest(url: page))
        return view
    }

    func updateUIView(_ view: WKWebView, context: Context) {}
}

@MainActor @Observable
final class MapSession: NSObject, WKURLSchemeHandler, WKScriptMessageHandler, WKNavigationDelegate {
    static let home = URL(string: "maphistory://app/index.html")!

    var language = MapSession.savedLanguage
    var showsPro = false
    var isImmersive = false
    /// Whether the first view of the page is open.
    var isReady = false
    var tab: Int?
    var tabReach = "auto"
    var solid = false
    var edgeToEdge = false
    var failure: String?
    /// The large map of "History near you" while it is open.
    var nearMap: NearMap?
    private let collections = CollectionStore()
    private let parts = PartDesk()
    @ObservationIgnored private lazy var locator = Locator()
    weak var browser: WKWebView?
    /// The view that a widget asked for before the page existed.
    @ObservationIgnored var link: URL?

    /// The languages of the pages, see `tongues` in src/i18n.js.
    private static let languages = ["en", "de", "fr", "es", "da"]
    private static var savedLanguage: String {
        if let saved = UserDefaults.standard.string(forKey: "atlasLanguage"), languages.contains(saved) { return saved }
        let device = String(Locale.preferredLanguages.first?.prefix(2) ?? "en")
        return languages.contains(device) ? device : "en"
    }
    /// Picks from texts that stand in the order of `languages`.
    static func text(_ texts: [String], in language: String) -> String {
        texts[languages.firstIndex(of: language) ?? 0]
    }

    /// Opens the event of a widget. Only the part after # differs, so the page stays loaded and follows it like any link.
    func open(_ url: URL) {
        guard url.scheme == "maphistory", url.host == "app", url.path == Self.home.path, url.fragment != nil else { return }
        showsPro = false
        nearMap = nil
        if let browser { browser.load(URLRequest(url: url)) } else { link = url }
    }

    /// Tells the pages whether 3D battles, cities in 3D and the tools are unlocked. The website itself locks nothing.
    func tellPro() {
        browser?.callAsyncJavaScript("window.setMapPro?.(on) ?? (window.mapHistoryPro = on)", arguments: ["on": ProStore.shared.hasPro],
                                     in: nil, in: .page, completionHandler: nil)
    }

    /// Answers the page "History near you", see src/whereabouts.js.
    private func tellLocation() {
        locator.onAnswer = { [weak self] state in
            var words: [String: Any] = ["lon": 0, "lat": 0, "reason": state == .denied ? "denied" : "missing"]
            if case let .found(longitude, latitude) = state { words = ["lon": longitude, "lat": latitude, "reason": ""] }
            self?.browser?.callAsyncJavaScript("window.mapLocation?.(lon, lat, reason)", arguments: words, in: nil, in: .page, completionHandler: nil)
        }
        locator.ask()
    }

    /// Draws the map behind the places of that page, see src/appleMap.js. Without a connection the page keeps its plain circle.
    private func tellMap(_ picture: NearPicture) {
        Task {
            let data = try? await picture.draw()
            let address = data.map { "data:image/jpeg;base64," + $0.base64EncodedString() } ?? ""
            browser?.callAsyncJavaScript("window.mapPicture?.(id, picture)", arguments: ["id": picture.id, "picture": address], in: nil, in: .page, completionHandler: nil)
        }
    }

    func openPlace(_ link: String) {
        browser?.callAsyncJavaScript("window.mapPlace?.(link)", arguments: ["link": link], in: nil, in: .page, completionHandler: nil)
    }

    func updateTopInset() {
        guard edgeToEdge, let inset = browser?.window?.safeAreaInsets.top else { return }
        browser?.callAsyncJavaScript("document.documentElement.style.setProperty('--statusHeight', topInset + 'px')",
                                     arguments: ["topInset": inset], in: nil, in: .page, completionHandler: nil)
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        isImmersive = false
        tellPro()
    }

    // The system ends the page when memory runs short. The address in it leads back to the same view.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        isReady = false
        webView.reload()
    }

    // Only the packaged viewer can load in the app or access the save bridge.
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping @MainActor (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url else { decisionHandler(.cancel); return }
        if url.scheme == "maphistory", url.host == "app" {
            decisionHandler(.allow)
        } else {
            if action.navigationType == .linkActivated, url.scheme == "https" { UIApplication.shared.open(url) }
            decisionHandler(.cancel)
        }
    }

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        let mime = ["html": "text/html", "css": "text/css", "js": "text/javascript", "woff2": "font/woff2", "json": "application/json",
                    "geojson": "application/geo+json", "jpg": "image/jpeg", "png": "image/png", "webp": "image/webp", "avif": "image/avif", "svg": "image/svg+xml",
                    "sqlite": "application/vnd.sqlite3", "mp3": "audio/mpeg", "tif": "image/tiff", "dem": "application/octet-stream",
                    "gpkg": "application/geopackage+sqlite3", "webmanifest": "application/manifest+json"]
        guard let url = task.request.url, url.host == "app",
              let root = Bundle.main.resourceURL?.appendingPathComponent("dist").standardizedFileURL else {
            task.didFailWithError(URLError(.badURL))
            return
        }
        let file = root.appendingPathComponent(url.path).standardizedFileURL
        // Other files, such as the ground of the Moon, are plain data.
        let type = mime[url.pathExtension] ?? "application/octet-stream"
        guard file.path.hasPrefix(root.path + "/") else {
            task.didFailWithError(URLError(.fileDoesNotExist))
            return
        }
        guard let bytes = try? Data(contentsOf: file, options: .mappedIfSafe) else {
            parts.serve(task, path: String(file.path.dropFirst(root.path.count + 1)), type: type, page: webView)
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

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, message.frameInfo.request.url?.scheme == "maphistory",
              let data = message.body as? [String: String] else { return }
        if let message = message.body as? [String:String], let value = message["collections"] {
            collections.handle(value, page: browser)
            return
        }
        if data["parts"] != nil {
            parts.handle(data, page: browser)
        } else if let value = data["language"], Self.languages.contains(value) {
            language = value
            UserDefaults.standard.set(value, forKey: "atlasLanguage")
        } else if let value = data["startPage"] {
            #if os(iOS)
            edgeToEdge = value == "open"
            if edgeToEdge { updateTopInset() }
            #endif
        } else if let value = data["tabReach"], ["auto", "left", "right"].contains(value) {
            tabReach = value
        } else if let value = data["sideTab"] {
            tab = Int(value)
            solid = data["solid"] == "yes"
        } else if let value = data["fullscreen"] {
            isImmersive = value == "on"
        } else if let value = data["location"] {
            if value == "ask" { tellLocation() } else if let url = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(url) }
        } else if let value = data["mapPicture"] {
            if let picture = try? JSONDecoder().decode(NearPicture.self, from: Data(value.utf8)) { tellMap(picture) }
        } else if let value = data["nearMap"] {
            nearMap = try? JSONDecoder().decode(NearMap.self, from: Data(value.utf8))
        } else if data["ready"] != nil {
            isReady = true
        } else if data["pro"] == "show" {
            showsPro = true
        } else if let name = data["name"], let encoded = data["data"], let bytes = Data(base64Encoded: encoded) {
            save(bytes, as: (name as NSString).lastPathComponent)
        }
    }

    /// Asks where in Files an exported file goes.
    private func save(_ bytes: Data, as name: String) {
        let url = FileManager.default.temporaryDirectory.appendingPathComponent(name)
        do {
            try bytes.write(to: url, options: .atomic)
            let picker = UIDocumentPickerViewController(forExporting: [url], asCopy: true)
            browser?.window?.rootViewController?.present(picker, animated: true)
        } catch {
            failure = error.localizedDescription
        }
    }
}
