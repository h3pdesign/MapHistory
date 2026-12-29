import SwiftUI
import WebKit

/// Orbiseum for iPhone, iPad and Apple Vision Pro. It shows the bundled website with its own tabs, offline.
@main
struct MapHistoryMobileApp: App {
    var body: some Scene {
        #if os(visionOS)
        WindowGroup { MapScreen() }.defaultSize(width: 1320, height: 860)
        #else
        WindowGroup { MapScreen() }
        #endif
    }
}

struct MapScreen: View {
    @State private var session = MapSession()
    @Environment(\.scenePhase) private var phase
    private let store = ProStore.shared

    var body: some View {
        MapPage(session: session)
            // The page moves a text field above the keyboard itself.
            .ignoresSafeArea(.keyboard)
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
            // visionOS always reports a dark style, so the pages would never be light there.
            .preferredColorScheme(.light)
            #endif
            .persistentSystemOverlays(session.isImmersive ? .hidden : .automatic)
            #if os(iOS)
            .statusBarHidden(session.isImmersive)
            .overlay {
                if #available(iOS 27.1, *), UIDevice.current.userInterfaceIdiom == .phone {
                    SideTabs(session: session)
                }
            }
            #endif
            .sheet(isPresented: $session.showsPro) { ProScreen(german: session.language == "de") }
            .alert(session.language == "de" ? "Export nicht möglich" : "Export failed", isPresented: .constant(session.failure != nil)) {
                Button("OK") { session.failure = nil }
            } message: { Text(session.failure ?? "") }
            .onOpenURL { session.open($0) }
            // Closing the screen without a purchase also ends what waited for it.
            .onChange(of: session.showsPro) { _, shows in if !shows { session.tellPro() } }
            .onChange(of: store.hasPro) { session.tellPro() }
            .onChange(of: phase, initial: true) {
                store.start()
                if phase == .active { Task { await store.refreshIfLocked() } }
            }
    }
}

#if os(iOS)
/// Use the space below the vertical status bar when the phone has a trailing safe area.
@available(iOS 27.1, *)
private struct SideTabs: View {
    let session: MapSession
    private let tabs = [("house", "Start", "Start"), ("clock.arrow.circlepath", "History", "Geschichte"),
                        ("safari", "Expeditions", "Expeditionen"), ("shield", "Battles", "Schlachten"),
                        ("cube", "Models", "Modelle"), ("square.grid.2x2", "More", "Mehr")]

    var body: some View {
        GeometryReader { proxy in
            let inset = proxy.safeAreaInsets.trailing
            let height = proxy.size.height
            let blocked = proxy.reservedRegions(kind: .occlusion)
                .filter { $0.frame.maxX >= proxy.size.width - 1 }
                .map { $0.frame.maxY + $0.margins.bottom }.max() ?? 0
            let top = max(blocked + 8, height * 0.29)
            let space = height - top - 8
            let useSide = inset >= 52 && proxy.size.width < height && space >= 272
            ZStack {
                if useSide && session.isReady && !session.isImmersive && session.tab != nil {
                    VStack(spacing: 0) {
                        ForEach(tabs.indices, id: \.self) { i in
                            let tab = tabs[i]
                            Button {
                                session.browser?.callAsyncJavaScript("window.sideTab?.(index)", arguments: ["index": i],
                                                                     in: nil, in: .page, completionHandler: nil)
                            } label: {
                                Image(systemName: tab.0)
                                    .font(.system(size: 20, weight: .medium))
                                    .frame(width: 44, height: min(52, (space - 8) / 6))
                                    .contentShape(Rectangle())
                                    .background { if session.tab == i { Circle().fill(.tint.opacity(0.16)) } }
                            }
                            .buttonStyle(.plain)
                            .foregroundStyle(session.tab == i ? AnyShapeStyle(.tint) : AnyShapeStyle(.primary))
                            .accessibilityLabel(session.language == "de" ? tab.2 : tab.1)
                            .accessibilityAddTraits(session.tab == i ? .isSelected : [])
                        }
                    }
                    .padding(4)
                    .glassEffect(.regular, in: .capsule)
                    .position(x: proxy.size.width + inset / 2, y: top + space / 2)
                }
            }
            .onChange(of: useSide && session.isReady, initial: true) { _, enabled in
                session.browser?.callAsyncJavaScript("window.sideTabs?.(enabled)", arguments: ["enabled": enabled],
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
    var failure: String?
    weak var browser: WKWebView?
    /// The view that a widget asked for before the page existed.
    @ObservationIgnored var link: URL?

    private static var savedLanguage: String {
        if let saved = UserDefaults.standard.string(forKey: "atlasLanguage"), ["en", "de"].contains(saved) { return saved }
        return Locale.preferredLanguages.first?.hasPrefix("de") == true ? "de" : "en"
    }

    /// Opens the event of a widget. Only the part after # differs, so the page stays loaded and follows it like any link.
    func open(_ url: URL) {
        guard url.scheme == "maphistory", url.host == "app", url.path == Self.home.path, url.fragment != nil else { return }
        showsPro = false
        if let browser { browser.load(URLRequest(url: url)) } else { link = url }
    }

    /// Tells the pages whether 3D battles, cities in 3D and the tools are unlocked. The website itself locks nothing.
    func tellPro() {
        browser?.callAsyncJavaScript("window.setMapPro?.(on) ?? (window.mapHistoryPro = on)", arguments: ["on": ProStore.shared.hasPro],
                                     in: nil, in: .page, completionHandler: nil)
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
        guard file.path.hasPrefix(root.path + "/"), let bytes = try? Data(contentsOf: file, options: .mappedIfSafe) else {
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

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, message.frameInfo.request.url?.scheme == "maphistory",
              let data = message.body as? [String: String] else { return }
        if let value = data["language"], ["en", "de"].contains(value) {
            language = value
            UserDefaults.standard.set(value, forKey: "atlasLanguage")
        } else if let value = data["sideTab"] {
            tab = Int(value)
        } else if let value = data["fullscreen"] {
            isImmersive = value == "on"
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
