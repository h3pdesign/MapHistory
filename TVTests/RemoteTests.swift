import XCTest

final class RemoteTests: XCTestCase {
    @MainActor
    func testRemoteNavigation() {
        let app = XCUIApplication()
        app.launchArguments = ["-languageDE","NO"]
        app.launch()
        let remote = XCUIRemote.shared
        XCTAssertTrue(app.buttons["History of the World"].waitForExistence(timeout:15))
        remote.press(.select)
        XCTAssertTrue(app.buttons["Egypt"].waitForExistence(timeout:15))
        remote.press(.select)
        let greek = app.buttons["Greek world"]
        XCTAssertTrue(greek.waitForExistence(timeout:8))
        if !greek.hasFocus { remote.press(.down) }
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["Early farmers on Crete"].waitForExistence(timeout:8))
        // Wait for the collection sheet to release remote focus.
        XCTAssertTrue(greek.wait(for:\.hasFocus, toEqual:true, timeout:8))
        remote.press(.playPause)
        XCTAssertTrue(app.buttons["pause.fill"].waitForExistence(timeout:5))
        XCTAssertTrue(app.staticTexts["Fire at Sesklo"].waitForExistence(timeout:10))
        remote.press(.playPause)
    }

    @MainActor
    func testThemes() {
        let app=XCUIApplication()
        app.launchArguments=["-languageDE","NO"]
        app.launch()
        let remote=XCUIRemote.shared
        func snapshot(_ name:String) {
            let item=XCTAttachment(screenshot:XCUIScreen.main.screenshot())
            item.name=name
            item.lifetime = .keepAlways
            add(item)
        }
        guard app.buttons["Waterloo"].waitForExistence(timeout:15) else {XCTFail(app.debugDescription);return}
        snapshot("Collections")
        remote.press(.down)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["Morning preparations"].waitForExistence(timeout:8))
        if !app.buttons["Phases"].hasFocus {remote.press(.up)}
        XCTAssertTrue(app.buttons["Phases"].hasFocus)
        remote.press(.select)
        guard app.buttons.matching(NSPredicate(format:"label CONTAINS 'Deployment'")).firstMatch.waitForExistence(timeout:6) else {XCTFail(app.debugDescription);return}
        remote.press(.down)
        remote.press(.down)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["Deployment"].waitForExistence(timeout:6))
        XCTAssertTrue(app.buttons["2D"].exists)
        snapshot("Waterloo")
        remote.press(.right)
        remote.press(.select)
        XCTAssertTrue(app.buttons["3D"].waitForExistence(timeout:4))
        remote.press(.select)
        XCTAssertTrue(app.buttons["2D"].waitForExistence(timeout:4))
        remote.press(.menu)
        XCTAssertTrue(app.buttons["Maps and terrain"].waitForExistence(timeout:8))
        if app.buttons["History of the World"].hasFocus {remote.press(.down)}
        if !app.buttons["Maps and terrain"].hasFocus {remote.press(.right)}
        remote.press(.select)
        XCTAssertTrue(app.buttons["Sites"].waitForExistence(timeout:8))
        sleep(2)
        XCTAssertTrue(app.buttons["2D"].exists)
        snapshot("Regional")
        remote.press(.menu)
        XCTAssertTrue(app.buttons["Discovering the World"].waitForExistence(timeout:8))
        if app.buttons["History of the World"].hasFocus {remote.press(.right)}
        if !app.buttons["Discovering the World"].hasFocus {remote.press(.up)}
        remote.press(.select)
        sleep(2)
        snapshot("Discovery")
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["MAPHISTORY   /   DISCOVERING THE WORLD"].waitForExistence(timeout:8))
        XCTAssertTrue(app.buttons["1784"].waitForExistence(timeout:5))
        sleep(2)
        snapshot("Globe")
        remote.press(.down)
        remote.press(.down)
        if !app.buttons["1784"].hasFocus {remote.press(.right)}
        XCTAssertTrue(app.buttons["1784"].hasFocus)
        remote.press(.select)
        XCTAssertTrue(app.buttons["1847"].waitForExistence(timeout:5))
        sleep(2)
        snapshot("Sharpe")
        remote.press(.select)
        XCTAssertTrue(app.buttons["Relief"].waitForExistence(timeout:5))
        sleep(2)
        snapshot("Modern")
    }
}
