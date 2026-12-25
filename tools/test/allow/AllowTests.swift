import XCTest

final class AllowTests: XCTestCase {
    func testAllow() {
        XCUIApplication(bundleIdentifier: "art.pureeye.hindieasy").activate()
        let allow = XCUIApplication(bundleIdentifier: "com.apple.springboard").buttons["Allow"]
        XCTAssertTrue(allow.waitForExistence(timeout: 120), "the iPhone did not ask")
        allow.tap()
    }

    func testTurn() {
        XCUIApplication(bundleIdentifier: "art.pureeye.hindieasy").activate()
        XCUIDevice.shared.orientation = .landscapeLeft
        sleep(3)
    }
}
