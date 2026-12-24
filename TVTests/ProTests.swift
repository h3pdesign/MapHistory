import XCTest
import StoreKitTest

/// Trial, purchase and restoring with the test products of Pro/MapHistory.storekit.
@MainActor
final class ProTests: XCTestCase {
    private let remote=XCUIRemote.shared
    private var session:SKTestSession!

    override func setUp() async throws {
        continueAfterFailure=false
        session=try SKTestSession(configurationFileNamed:"MapHistory")
        session.resetToDefaultState()
        session.clearTransactions()
        session.disableDialogs=true
    }
    private func launch(_ entry:String)->XCUIApplication {
        let app=XCUIApplication()
        app.launchArguments=["-languageDE","NO","-open",entry]
        app.launch()
        return app
    }
    private func shot(_ name:String) {
        let item=XCTAttachment(screenshot:XCUIScreen.main.screenshot())
        item.name=name;item.lifetime = .keepAlways
        add(item)
    }

    /// A city opens the purchase screen. The trial unlocks it, and its terms stand beside the button.
    func testTrial() {
        let app=launch("history/rome")
        let trial=app.buttons["Try free for 7 days"]
        XCTAssertTrue(trial.waitForExistence(timeout:15))
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label CONTAINS 'The trial ends by itself'")).firstMatch.exists)
        XCTAssertTrue(app.buttons.matching(NSPredicate(format:"label CONTAINS 'Unlock forever for'")).firstMatch.exists)
        shot("Pro")
        XCTAssertTrue(trial.hasFocus)
        remote.press(.select)
        XCTAssertTrue(app.buttons["Periods"].waitForExistence(timeout:15))
    }

    /// A battle opens on its plan. The purchase shows it in 3D, and a new start still knows it.
    func testPurchase() {
        var app=launch("battles/trafalgar")
        let map=app.buttons["Map"]
        XCTAssertTrue(map.waitForExistence(timeout:15))
        for _ in 0..<4 where !map.hasFocus {remote.press(map.frame.minX>app.buttons.element(matching:NSPredicate(format:"hasFocus == true")).frame.minX ? .right:.left)}
        remote.press(.select)
        let show=app.buttons.matching(NSPredicate(format:"label CONTAINS 'Show in 3D'")).firstMatch
        XCTAssertTrue(show.waitForExistence(timeout:10))
        shot("Locked battle")
        for _ in 0..<5 where !show.hasFocus {remote.press(.down)}
        remote.press(.select)
        let unlock=app.buttons.matching(NSPredicate(format:"label CONTAINS 'Unlock forever for'")).firstMatch
        XCTAssertTrue(unlock.waitForExistence(timeout:15))
        for _ in 0..<3 where !unlock.hasFocus {remote.press(.down)}
        remote.press(.select)
        XCTAssertTrue(app.buttons.matching(NSPredicate(format:"label CONTAINS 'Camera'")).firstMatch.waitForExistence(timeout:15))
        shot("Unlocked battle")
        app.terminate()
        app=launch("history/athens")
        XCTAssertTrue(app.buttons["Periods"].waitForExistence(timeout:15))
    }

    /// Without a purchase, restoring says so.
    func testNothingToRestore() {
        let app=launch("history/athens")
        let restore=app.buttons["Restore purchases"]
        XCTAssertTrue(restore.waitForExistence(timeout:15))
        for _ in 0..<4 where !restore.hasFocus {remote.press(.down)}
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["No earlier Pro purchase was found for this Apple Account."].waitForExistence(timeout:15))
    }
}
