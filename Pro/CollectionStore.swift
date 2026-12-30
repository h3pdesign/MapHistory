#if !os(tvOS)
import WebKit

/// Only the local atlas can request a read or a write. The page merges edits by exhibit.
@MainActor
final class CollectionStore: NSObject {
    private let store = NSUbiquitousKeyValueStore.default
    private let key = "exhibits.v1"
    private weak var page: WKWebView?

    func handle(_ command: String, page: WKWebView?) {
        self.page = page
        if command == "stop" {
            NotificationCenter.default.removeObserver(self)
            self.page = nil
            return
        }
        guard FileManager.default.ubiquityIdentityToken != nil else {
            deliver("", status: "unavailable")
            return
        }
        if command == "read" {
            NotificationCenter.default.removeObserver(self)
            NotificationCenter.default.addObserver(self, selector: #selector(changed(_:)),
                name: NSUbiquitousKeyValueStore.didChangeExternallyNotification, object: store)
            store.synchronize()
            deliver(store.string(forKey: key) ?? "[]")
        } else if command.utf8.count > 900_000 {
            deliver("", status: "full")
        } else if command.first == "[", command != store.string(forKey: key) {
            store.set(command, forKey: key)
        }
    }

    @objc private func changed(_ note: Notification) {
        let reason = note.userInfo?[NSUbiquitousKeyValueStoreChangeReasonKey] as? Int
        if reason == NSUbiquitousKeyValueStoreQuotaViolationChange { deliver("", status: "full") }
        else if reason == NSUbiquitousKeyValueStoreAccountChange { deliver("", status: "account") }
        else { deliver(store.string(forKey: key) ?? "[]") }
    }

    private func deliver(_ rows: String, status: String = "ready") {
        page?.callAsyncJavaScript("window.receiveCollections?.(rows,status)",
            arguments: ["rows": rows, "status": status], in: nil, in: .page) { _ in }
    }
}
#endif
