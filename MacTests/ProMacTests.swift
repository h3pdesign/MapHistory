import XCTest
import StoreKit
import StoreKitTest
@testable import MapHistory

/// The store of the Mac app with the test products of Pro/MapHistory.storekit. Runs inside the app.
@MainActor
final class ProMacTests: XCTestCase {
    private var session: SKTestSession!

    override func setUp() async throws {
        continueAfterFailure = false
        session = try SKTestSession(configurationFileNamed: "MapHistory")
        session.resetToDefaultState()
        session.clearTransactions()
        session.disableDialogs = true
        // The app may still be asking the App Store since its launch.
        for _ in 0..<30 where ProStore.shared.pro == nil {
            await ProStore.shared.loadProducts()
            try await Task.sleep(for: .milliseconds(300))
        }
    }

    /// A purchase unlocks Pro when the person comes back to the app. After a refund it is locked again.
    func testPurchase() async throws {
        let store = ProStore.shared
        XCTAssertNotNil(store.pro)
        XCTAssertNotNil(store.trial)
        XCTAssertNotNil(store.support)
        for _ in 0..<50 where store.hasPro {
            await store.restore()
            try await Task.sleep(for: .milliseconds(100))
        }
        XCTAssertFalse(store.hasPro)
        guard case .success(.verified(let bought)) = try await XCTUnwrap(store.pro).purchase() else { return XCTFail("Not bought") }
        // The purchase reaches the list of purchases a moment later.
        for _ in 0..<50 where !store.hasPro {
            await store.refreshIfLocked()
            try await Task.sleep(for: .milliseconds(100))
        }
        XCTAssertTrue(store.hasPro)
        try session.refundTransaction(identifier: UInt(bought.id))
        for _ in 0..<50 where store.hasPro {
            await store.restore()
            try await Task.sleep(for: .milliseconds(100))
        }
        XCTAssertFalse(store.hasPro)
    }

    /// Keeps the app open with the test products, to try the purchase screen by hand: TEST_RUNNER_HOLD=seconds.
    func testByHand() async throws {
        guard let seconds = ProcessInfo.processInfo.environment["HOLD"].flatMap(Double.init) else { throw XCTSkip("Only by hand") }
        try await Task.sleep(for: .seconds(seconds))
    }
}
