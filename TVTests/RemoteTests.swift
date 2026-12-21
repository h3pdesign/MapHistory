import XCTest

final class RemoteTests: XCTestCase {
    @MainActor
    func testRemoteNavigation() {
        let app = XCUIApplication()
        app.launchArguments = ["-languageDE","NO"]
        app.launch()
        let remote = XCUIRemote.shared
        XCTAssertTrue(app.buttons["Egypt"].waitForExistence(timeout:15))
        remote.press(.select)
        let greek = app.buttons["Greek world"]
        XCTAssertTrue(greek.waitForExistence(timeout:8))
        if !greek.hasFocus { remote.press(.down) }
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["Early farmers on Crete"].waitForExistence(timeout:8))
        remote.press(.playPause)
        XCTAssertTrue(app.staticTexts["Fire at Sesklo"].waitForExistence(timeout:10))
        remote.press(.playPause)
    }
}
