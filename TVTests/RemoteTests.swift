import XCTest

/// Drives the app with the Siri Remote. -open jumps to an entry of the start page in debug builds.
@MainActor
final class RemoteTests: XCTestCase {
    private let remote=XCUIRemote.shared

    private func launch(_ entry:String="",_ more:[String]=[]) -> XCUIApplication {
        continueAfterFailure=false
        let app=XCUIApplication()
        app.launchArguments=["-languageDE","NO","-battleTone","original","-pro","YES","-open",entry]+(more.contains("-introduction") ? []:["-introduction","NO"])+(more.contains("-battleGround") ? []:["-battleGround","plan"])+more
        app.launch()
        return app
    }
    private func snapshot(_ name:String) {
        let item=XCTAttachment(screenshot:XCUIScreen.main.screenshot())
        item.name=name
        item.lifetime = .keepAlways
        add(item)
    }
    /// Walks the focus to an element. Long lists load their rows late, so it follows `direction` until the element exists.
    private func focus(_ element:XCUIElement,_ direction:XCUIRemote.Button,in app:XCUIApplication,steps:Int=35,line:UInt=#line) {
        let current=app.descendants(matching:.any).matching(NSPredicate(format:"hasFocus == true")).firstMatch
        XCTAssertTrue(current.waitForExistence(timeout:30),"Nothing has the focus",line:line)
        for _ in 0..<steps {
            guard element.exists else {remote.press(direction);continue}
            if element.hasFocus {return}
            // While a page scrolls, nothing may have the focus for a moment.
            guard current.waitForExistence(timeout:3) else {remote.press(direction);usleep(400_000);continue}
            let from=current.frame,to=element.frame
            // The focus of a menu lies on a part of its button.
            if to.contains(CGPoint(x:from.midX,y:from.midY)) {return}
            if to.minY>=from.maxY-4 {remote.press(.down)}
            else if to.maxY<=from.minY+4 {remote.press(.up)}
            else {remote.press(to.midX>from.midX ? .right:.left)}
            usleep(400_000)
        }
        XCTAssertTrue(element.exists && element.hasFocus,"No focus on \(element)",line:line)
    }

    func testStartPage() {
        let app=launch()
        focus(app.buttons["history"],.down,in:app)
        for section in ["atelier","expeditions","moon","register","firing","seabattles","liners","aviation","historians","lineage-rome","lineage-shoguns","orders","science","civilisations","worldwars","raids","battles","maps","genealogy","art","weimar","inventions","research"] {focus(app.buttons[section],.down,in:app)}
        focus(app.buttons["seabattles"],.up,in:app)
        sleep(1)
        snapshot("Sea battles on the start page")
        focus(app.buttons["genealogy"],.down,in:app)
        snapshot("Start page")
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["Rulers of France"].waitForExistence(timeout:30))
        remote.press(.menu)
        XCTAssertTrue(app.buttons["genealogy"].waitForExistence(timeout:15))
    }

    private func reaches(_ element:XCUIElement,_ value:String,_ seconds:Double)->Bool {
        XCTWaiter.wait(for:[expectation(for:NSPredicate(format:"value == %@",value),evaluatedWith:element)],timeout:seconds) == .completed
    }
    /// The page of a flight tells how the airship was held at its stops.
    func testMoorings() {
        let app=launch("zeppelins/flights/chicago1933")
        let ship=app.buttons["shipOfFlight"]
        XCTAssertTrue(ship.waitForExistence(timeout:30))
        focus(ship,.down,in:app)
        XCTAssertTrue(app.staticTexts["How she was held"].exists)
        for _ in 0..<3 {remote.press(.down);usleep(500_000)}
        snapshot("How she was held")
    }
    /// The start page leads to the models that fire. The Fire button and Play fire them, and the guns are loaded again.
    func testFiring() {
        var app=launch()
        focus(app.buttons["firing"],.down,in:app)
        sleep(1)
        snapshot("Fire the guns on the start page")
        for model in ["victory-1795","ru-katyusha","iowa","gb-32"] {
            app.terminate()
            app=launch("ships/"+model)
            let fire=app.buttons["fireGuns"]
            XCTAssertTrue(fire.waitForExistence(timeout:60),model)
            focus(fire,.left,in:app)
            XCTAssertEqual(fire.value as? String,"0",model)
            remote.press(.select)
            XCTAssertTrue(reaches(fire,"1",5),model+" does not fire")
            sleep(1)
            snapshot("Fire "+model)
            XCTAssertTrue(reaches(fire,"0",40),model+" is not loaded again")
        }
        remote.press(.playPause)
        XCTAssertTrue(reaches(app.buttons["fireGuns"],"1",5))
    }

    func testCivilisations() {
        let app=launch("civilisations")
        let iron=app.buttons["cell mesopotamia iron"]
        focus(app.buttons["cell mesopotamia farming"],.down,in:app)
        focus(iron,.right,in:app)
        XCTAssertTrue(app.staticTexts["civStory"].label.hasPrefix("Iron · Mesopotamia"))
        snapshot("Civilisations")
        remote.press(.select)
        XCTAssertTrue(app.descendants(matching:.any)["techMap"].firstMatch.waitForExistence(timeout:15))
        XCTAssertTrue(app.buttons["step mesopotamia"].waitForExistence(timeout:5))
        let step=XCTNSPredicateExpectation(predicate:NSPredicate(format:"hasFocus == true"),object:app.buttons["step mesopotamia"])
        XCTAssertEqual(XCTWaiter.wait(for:[step],timeout:5),.completed)
        snapshot("Iron around the world")
        focus(app.buttons["civ cards"],.up,in:app)
        remote.press(.select)
        focus(app.buttons["civMap mesopotamia"],.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["Events"].waitForExistence(timeout:30))
    }

    func testScience() {
        let app=launch("science")
        let count=app.staticTexts.matching(NSPredicate(format:"label ENDSWITH ' entries'")).firstMatch
        XCTAssertTrue(count.waitForExistence(timeout:30))
        let all=count.label
        let time=app.buttons["scienceTime"]
        focus(time,.down,in:app)
        let start=time.value as? String ?? ""
        for _ in 0..<4 {remote.press(.right)}
        XCTAssertTrue(time.hasFocus)
        let name=time.value as? String ?? ""
        XCTAssertNotEqual(name,start)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["entryName"].waitForExistence(timeout:10))
        XCTAssertEqual(app.staticTexts["entryName"].label,name)
        snapshot("Science entry")
        remote.press(.menu)
        XCTAssertTrue(app.staticTexts[all].waitForExistence(timeout:10))
        // The card of the entry has the focus again.
        XCTAssertTrue(app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'entry ' AND hasFocus == true")).firstMatch.waitForExistence(timeout:5))
        focus(app.buttons["field animals"],.up,in:app)
        remote.press(.select)
        XCTAssertFalse(app.staticTexts[all].waitForExistence(timeout:2))
        sleep(1)
        snapshot("Animals")
        // A door leads into the hall of the atoms.
        focus(app.buttons["field all"],.left,in:app)
        remote.press(.select)
        focus(app.buttons["door atoms"],.down,in:app)
        snapshot("Ten halls")
        remote.press(.select)
        XCTAssertTrue(app.buttons["door atoms"].waitForNonExistence(timeout:5))
        XCTAssertFalse(app.staticTexts[all].exists)
    }

    func testHistory() {
        let app=launch("history")
        focus(app.buttons["Battles"],.down,in:app)
        remote.press(.select)
        // The count stands below the topics and the switches, at first below the screen.
        focus(app.buttons["Art and music"],.down,in:app)
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label CONTAINS ' events · '")).firstMatch.waitForExistence(timeout:10))
        remote.press(.playPause)
        XCTAssertTrue(app.buttons["Pause"].waitForExistence(timeout:10))
        remote.press(.playPause)
        snapshot("History")
        focus(app.buttons["Full screen"],.up,in:app)
        remote.press(.select)
        let map=app.descendants(matching:.any)["fullMap"].firstMatch
        XCTAssertTrue(map.waitForExistence(timeout:10))
        // The timeline stays below the map, without its buttons.
        let years=app.staticTexts.matching(NSPredicate(format:"label CONTAINS ' – '")).firstMatch
        XCTAssertTrue(years.exists)
        XCTAssertFalse(app.buttons["Fewer years"].exists)
        remote.press(.right)
        remote.press(.select)
        snapshot("History full screen")
        remote.press(.menu)
        XCTAssertTrue(app.buttons["Full screen"].waitForExistence(timeout:10))
    }

    /// The introduction to a region follows the timeline, and its chapters move the timeline.
    func testIntroduction() {
        let app=launch("history",["-region","R","-introduction","YES"])
        let chapter=app.staticTexts["chapter"],next=app.buttons["Next chapter"]
        focus(next,.down,in:app)
        snapshot("Introduction")
        remote.press(.select)
        XCTAssertTrue(chapter.waitForExistence(timeout:10))
        let first=chapter.label
        remote.press(.select)
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"identifier == 'chapter' AND label != %@",first)).firstMatch.waitForExistence(timeout:10))
        snapshot("Chapter")
        // The first event below the chapter opens its card.
        remote.press(.down)
        sleep(1)
        remote.press(.select)
        XCTAssertTrue(app.buttons["Close"].waitForExistence(timeout:10))
        XCTAssertTrue(app.buttons["Next chapter"].exists,"The introduction stays in view")
        snapshot("Chapter event")
    }

    /// The website's own maps, drawn by its code. The Roman world opens with its map and the buttons that belong to it.
    func testRomanMap() {
        let app=launch("history",["-region","R"])
        let credit=app.staticTexts.matching(NSPredicate(format:"label CONTAINS 'Itiner-e'")).firstMatch
        XCTAssertTrue(credit.waitForExistence(timeout:30))
        sleep(2)
        snapshot("Roman Empire")
        focus(app.buttons["Map"],.up,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["Routes"].waitForExistence(timeout:10))
        let more=app.buttons["Show all 20"]
        focus(more,.down,in:app)
        remote.press(.select)
        let campaign=app.buttons.matching(NSPredicate(format:"label BEGINSWITH 'Trajan'")).firstMatch
        focus(campaign,.down,in:app)
        let years=app.staticTexts.matching(NSPredicate(format:"label CONTAINS ' – '")).firstMatch,before=years.label
        remote.press(.select)
        sleep(3)
        XCTAssertNotEqual(years.label,before)
        snapshot("Roman campaign")
    }

    /// Close up, a city shows its plan. In full screen the crosshair opens the card of a town.
    func testEgyptMap() {
        let app=launch("history",["-region","E","-at","31.13,29.976,7000"])
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label CONTAINS 'OpenStreetMap'")).firstMatch.waitForExistence(timeout:30))
        sleep(2)
        snapshot("Giza")
    }
    func testTownCard() {
        let app=launch("history",["-at","29.9,31.2,30","-find","zzz","-fullTime","NO"])
        focus(app.buttons["Full screen"],.up,in:app)
        remote.press(.select)
        XCTAssertTrue(app.descendants(matching:.any)["fullMap"].firstMatch.waitForExistence(timeout:10))
        // The timeline is switched off for full screen here.
        XCTAssertFalse(app.staticTexts.matching(NSPredicate(format:"label MATCHES '.*[0-9].* – .*[0-9].*'")).firstMatch.exists)
        sleep(4)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label CONTAINS 'Alexandria'")).firstMatch.waitForExistence(timeout:10))
        snapshot("Town card")
    }

    func testMusic() {
        let app=launch("",["-musicOn","NO"])
        focus(app.buttons["Music off"],.up,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["Music on"].waitForExistence(timeout:5))
        snapshot("Music")
        focus(app.buttons["history-entry"].firstMatch,.down,in:app)
        focus(app.buttons.matching(NSPredicate(format:"identifier == 'history-entry' AND label BEGINSWITH 'Egypt'")).firstMatch,.right,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["Fired Clay"].waitForExistence(timeout:20),"The music does not follow the region")
        snapshot("Music of Egypt")
        remote.press(.menu)
        focus(app.buttons["Music on"],.up,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["Music off"].waitForExistence(timeout:5))
    }

    /// Many events share the exact position of Alexandria, so all of them must open from the card and in full screen.
    func testSharedPlace() {
        let app=launch("history",["-find","Alexandria"])
        let first=app.buttons.matching(NSPredicate(format:"label CONTAINS 'Foundation of Alexandria'")).firstMatch
        focus(first,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label ENDSWITH ' events here'")).firstMatch.waitForExistence(timeout:10))
        snapshot("Events at one place")
        remote.press(.right)
        let rows=app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'here '"))
        focus(rows.element(boundBy:3),.up,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label BEGINSWITH '4 / '")).firstMatch.waitForExistence(timeout:10))
        snapshot("Another event at one place")
        remote.press(.left)
        focus(app.buttons["Full screen"],.up,in:app)
        remote.press(.select)
        XCTAssertTrue(app.descendants(matching:.any)["fullMap"].firstMatch.waitForExistence(timeout:10))
        var seen=Set<String>()
        let counter=app.staticTexts.matching(NSPredicate(format:"label CONTAINS 'Select shows the next'")).firstMatch
        XCTAssertTrue(counter.waitForExistence(timeout:10))
        for _ in 0..<4 {seen.insert(counter.label);remote.press(.select);sleep(1)}
        XCTAssertEqual(seen.count,4)
        snapshot("One place in full screen")
    }

    func testExpeditions() {
        let app=launch("expeditions/0")
        focus(app.buttons.matching(NSPredicate(format:"label BEGINSWITH 'Select Hanno'")).firstMatch,.down,in:app)
        remote.press(.select)
        focus(app.buttons["Play · 1"],.up,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["Pause"].waitForExistence(timeout:15))
        snapshot("Expedition")
        // The panel tells who travelled, and names author and licence of the picture.
        XCTAssertTrue(app.descendants(matching:.any).matching(NSPredicate(format:"label CONTAINS 'Picture: ' AND label CONTAINS 'Wikimedia Commons'")).firstMatch.waitForExistence(timeout:10))
        remote.press(.menu)
        XCTAssertTrue(app.buttons["Shown"].waitForExistence(timeout:10))
    }

    /// The travellers have German names in German, in the list and in the panel of the journey.
    func testGermanTravellers() {
        let app=launch("expeditions/0",["-languageDE","YES"])
        let row=app.buttons.matching(NSPredicate(format:"label CONTAINS 'Eudoxos von Kyzikos'")).firstMatch
        focus(row,.down,in:app)
        snapshot("German travellers")
        XCTAssertFalse(app.buttons.matching(NSPredicate(format:"label CONTAINS 'Eudoxus of Cyzicus'")).firstMatch.exists)
    }

    /// Journeys open with the expedition theme, then Next brings a historical piece of the time.
    func testJourneyMusic() {
        var app=launch("expeditions/0",["-musicOn","YES"])
        focus(app.buttons.matching(NSPredicate(format:"label BEGINSWITH 'Select Hanno'")).firstMatch,.down,in:app)
        remote.press(.select)
        focus(app.buttons["Show · 1"],.up,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["Soundings"].waitForExistence(timeout:10))
        snapshot("Hanno on the map")
        app.terminate()
        app=launch("expeditions/0",["-musicOn","YES","-journey","polo"])
        XCTAssertTrue(app.staticTexts["Soundings"].waitForExistence(timeout:15))
        // From the controls below the map to the panel first.
        for _ in 0..<5 {remote.press(.left);usleep(400_000)}
        focus(app.buttons["nextPiece"],.up,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["Across the steppe"].waitForExistence(timeout:10))
        snapshot("Marco Polo")
    }

    func testBattles() {
        let app=launch("battles/waterloo")
        focus(app.buttons.matching(NSPredicate(format:"label CONTAINS 'Hougoumont'")).firstMatch,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label CONTAINS 'Hougoumont'")).firstMatch.waitForExistence(timeout:10))
        remote.press(.playPause)
        XCTAssertTrue(app.buttons["Pause"].waitForExistence(timeout:10))
        snapshot("Waterloo")
        remote.press(.playPause)
        focus(app.buttons["Map"],.up,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons.matching(NSPredicate(format:"label CONTAINS 'Map colours'")).firstMatch.waitForExistence(timeout:10))
    }

    /// A land battle changes from the plan on its relief to the landscape and back.
    func testLandscape() {
        let app=launch("battles/waterloo")
        focus(app.buttons["Map"],.up,in:app)
        remote.press(.select)
        let view=app.buttons["View"]
        for (key,name) in [(XCUIRemote.Button.up,"Landscape"),(.down,"3D terrain")] {
            focus(view,.down,in:app)
            remote.press(.select)
            sleep(1)
            remote.press(key);remote.press(.select)
            let there=NSPredicate(format:"value == %@",name)
            XCTAssertEqual(XCTWaiter().wait(for:[XCTNSPredicateExpectation(predicate:there,object:view)],timeout:10),.completed,name)
            sleep(2)
            XCTAssertEqual(app.descendants(matching:.any).matching(NSPredicate(format:"label == 'Models' OR label BEGINSWITH 'Models,'")).firstMatch.exists,name=="Landscape")
            snapshot("Waterloo "+name)
        }
    }
    private func play(_ battles:[String]) {
        for id in battles {
            let app=launch("battles/"+id,["-battleGround","land","-full","YES","-phase","3.5","-play","YES"])
            sleep(5)
            XCTAssertEqual(app.state,.runningForeground,id)
            snapshot("Landscape "+id)
            app.terminate()
        }
    }
    func testLandscapes() {
        play(["lutzen","nordlingen","marengo","austerlitz","jena","eylau","wagram","salamanca","borodino","leipzig","waterloo","rivoli","pyramids","friedland","aspern","vitoria","dresden"])
    }
    func testLaterLandscapes() {
        play(["ligny","gravelotte","sedan","dday","omaha","bullrun","shiloh","antietam","fredericksburg","chancellorsville","vicksburg","gettysburg","chickamauga","chattanooga","wilderness","petersburg"])
    }

    /// Every battle of the website opens. In a debug build, data that the app cannot read stop it.
    private func open(_ battles:[String]) {
        for id in battles {
            let app=launch("battles/"+id)
            XCTAssertTrue(app.buttons["Phases"].waitForExistence(timeout:15),id)
            sleep(1)
            XCTAssertEqual(app.state,.runningForeground,id)
            app.terminate()
        }
    }
    func testLandBattles() {
        open(["lutzen","nordlingen","marengo","austerlitz","jena","eylau","wagram","salamanca","borodino","leipzig","waterloo",
                   "rivoli","pyramids","friedland","aspern","vitoria","dresden","ligny",
                   "gravelotte","sedan","dday","omaha"])
        open(["bullrun","shiloh","antietam","fredericksburg","chancellorsville","vicksburg","gettysburg","chickamauga",
                   "chattanooga","wilderness","petersburg"])
    }
    func testSeaBattles() {
        open(["june","genoa","cornwallis","groix","hyeres","audierne","stvincent","camperdown","nile",
                   "toryisland","maltaconvoy","guillaumetell","copenhagen","algeciras","gibraltar"])
    }
    func testLaterSeaBattles() {
        open(["puloaura","finisterre","trafalgar","ortegal","sandomingo","dardanelles","athos","zealandpoint","vsevolod",
                   "basqueroads","grandport","lissa","tamatave","pirano","lyngor"])
    }
    func testOtherSeaBattles() {
        open(["constellation","philadelphia","guerriere","macedonian","java","chesapeake","erie","essex","buceo","plattsburgh","borgne","penguin"])
    }

    /// The card of the Bismarck plays the hunt by day and hour, on the map of its region.
    func testHunt() {
        let app=launch("history",["-find","Suffolk sights"])
        let row=app.buttons.matching(NSPredicate(format:"label CONTAINS 'Bismarck' AND label CONTAINS '1941 CE'")).firstMatch
        focus(row,.down,in:app)
        remote.press(.select)
        let hunt=app.buttons["Follow the hunt"]
        XCTAssertTrue(hunt.waitForExistence(timeout:10))
        remote.press(.right)
        focus(hunt,.up,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["Pause"].waitForExistence(timeout:20))
        XCTAssertTrue(app.staticTexts["1 / 16"].exists)
        remote.press(.playPause)
        XCTAssertTrue(app.buttons["Back to the timeline"].exists)
        snapshot("Hunt")
        remote.press(.menu)
        XCTAssertTrue(app.buttons["Back to the timeline"].waitForNonExistence(timeout:10))
    }

    /// The fleets of the Seven Years' War play from the start page. The player offers the other wars and voyages, and the card of a battle opens its day.
    func testFleets() {
        let app=launch("fleets")
        XCTAssertTrue(app.buttons["Pause"].waitForExistence(timeout:30))
        XCTAssertTrue(app.staticTexts["1 / 27"].exists)
        remote.press(.playPause)
        let war=app.buttons["seaWar"]
        focus(war,.down,in:app)
        remote.press(.select)
        // The rows of a menu are cells. The first one has the focus.
        let lusitania=app.otherElements["Lusitania, 1915"]
        XCTAssertTrue(lusitania.waitForExistence(timeout:10))
        snapshot("The wars and voyages to choose from")
        for _ in 0..<3 {remote.press(.down);usleep(400_000)}
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["1 / 27"].waitForNonExistence(timeout:20))
        XCTAssertTrue(app.buttons["Pause"].waitForExistence(timeout:20))
        sleep(4)
        snapshot("The Lusitania")
        // The next one belongs to the same map.
        focus(war,.down,in:app)
        remote.press(.select)
        let doria=app.otherElements["Andrea Doria, 1956"]
        XCTAssertTrue(doria.waitForExistence(timeout:10))
        usleep(600_000)
        for _ in 0..<4 {remote.press(.down);usleep(400_000)}
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["1 / 9"].waitForExistence(timeout:20))
        sleep(3)
        snapshot("The Andrea Doria")
        remote.press(.menu)
        XCTAssertTrue(war.waitForNonExistence(timeout:10))
    }
    func testFleetsOnTheDay() {
        let app=launch("history",["-find","Quiberon"])
        let row=app.buttons.matching(NSPredicate(format:"label CONTAINS 'Quiberon' AND label CONTAINS '1759 CE'")).firstMatch
        focus(row,.down,in:app)
        remote.press(.select)
        let day=app.buttons["See the fleets on that day"]
        XCTAssertTrue(day.waitForExistence(timeout:10))
        remote.press(.right)
        focus(day,.up,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["18 / 27"].waitForExistence(timeout:20))
        XCTAssertTrue(app.buttons["Play"].exists)
        sleep(3)
        snapshot("The fleets on the day of the battle")
    }

    /// The siege of Dybbøl plays step by step from the panel of its map.
    func testSiege() {
        let app=launch("history",["-region","6"])
        let map=app.buttons["Map"]
        XCTAssertTrue(map.waitForExistence(timeout:15))
        focus(map,.right,in:app)
        remote.press(.select)
        let second=app.buttons["17 Apr"]
        XCTAssertTrue(second.waitForExistence(timeout:20))
        for _ in 0..<12 {remote.press(.down)}
        focus(second,.right,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label CONTAINS 'Third parallel'")).firstMatch.waitForExistence(timeout:10))
        sleep(3)
        snapshot("Siege")
    }

    /// The World Wars play from date to date by themselves.
    func testHeldLand() {playDates("2","Held land")}
    func testFirstWorldWar() {playDates("1","First World War")}
    private func playDates(_ region:String,_ name:String) {
        let app=launch("history",["-region",region])
        let map=app.buttons["Map"]
        XCTAssertTrue(map.waitForExistence(timeout:15))
        focus(map,.right,in:app)
        remote.press(.select)
        let play=app.buttons.matching(identifier:"▶ Play").firstMatch
        XCTAssertTrue(play.waitForExistence(timeout:20))
        for _ in 0..<4 {remote.press(.down);usleep(200_000)}
        focus(play,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["❚❚ Pause"].waitForExistence(timeout:5))
        sleep(7)
        snapshot(name)
        remote.press(.select)
        XCTAssertTrue(play.waitForExistence(timeout:5))
    }

    /// The railways are off at first. Their switch brings the lines, and with them buttons for years and great railways.
    func testRailways() {
        let app=launch("history",["-region","ä"])
        let map=app.buttons["Map"]
        XCTAssertTrue(map.waitForExistence(timeout:15))
        focus(map,.right,in:app)
        remote.press(.select)
        let rails=app.buttons["Railways"],year=app.buttons["1870"],years=app.staticTexts.matching(NSPredicate(format:"label CONTAINS ' – '")).firstMatch
        XCTAssertTrue(rails.waitForExistence(timeout:20))
        XCTAssertFalse(year.exists)
        focus(rails,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(year.waitForExistence(timeout:20))
        focus(year,.down,in:app)
        remote.press(.select)
        sleep(3)
        XCTAssertTrue(years.label.contains("1870"),years.label)
        snapshot("Railways")
        let play=app.buttons.matching(NSPredicate(format:"label BEGINSWITH 'Play 18'")).firstMatch
        focus(play,.left,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["Stop"].waitForExistence(timeout:5))
        sleep(4)
        XCTAssertFalse(years.label.contains("1870"),years.label)
        snapshot("Railways play")
    }

    /// Small towns are shown at first and leave the map with their switch.
    func testSmallTowns() {
        let app=launch("history",["-region","d","-years","1464,1486","-at","13.5,52,40"])
        let map=app.buttons["Map"]
        XCTAssertTrue(map.waitForExistence(timeout:15))
        focus(map,.right,in:app)
        remote.press(.select)
        let towns=app.buttons["Small towns"]
        XCTAssertTrue(towns.waitForExistence(timeout:20))
        focus(towns,.down,in:app)
        XCTAssertEqual(towns.value as? String,"1")
        remote.press(.select)
        sleep(2)
        XCTAssertEqual(towns.value as? String,"0")
        snapshot("Without small towns")
    }

    /// The Protestant and Catholic areas have a switch each, off at first and only offered in their time.
    func testFaiths() {
        let app=launch("history",["-region","T"])
        let map=app.buttons["Map"]
        XCTAssertTrue(map.waitForExistence(timeout:15))
        focus(map,.right,in:app)
        remote.press(.select)
        for name in ["Protestant","Catholic"] {
            let faith=app.buttons[name]
            XCTAssertTrue(faith.waitForExistence(timeout:20))
            focus(faith,.down,in:app)
            XCTAssertEqual(faith.value as? String,"0")
            remote.press(.select)
            sleep(3)
            XCTAssertEqual(faith.value as? String,"1")
            XCTAssertTrue(app.staticTexts[name=="Catholic" ? "Several side by side":"Lutheran"].exists)
            snapshot(name)
        }
    }

    /// The roads of Europe wait behind a switch of their own, the others show at first.
    func testRoads() {
        let app=launch("history",["-years","120,121"])
        let map=app.buttons["Map"]
        XCTAssertTrue(map.waitForExistence(timeout:15))
        focus(map,.right,in:app)
        remote.press(.select)
        let europe=app.buttons["Roads in Europe"],elsewhere=app.buttons["Roads elsewhere"]
        XCTAssertTrue(europe.waitForExistence(timeout:20))
        XCTAssertEqual(elsewhere.value as? String,"1")
        XCTAssertEqual(europe.value as? String,"0")
        focus(europe,.down,in:app)
        remote.press(.select)
        sleep(4)
        XCTAssertEqual(europe.value as? String,"1")
        snapshot("Roads in Europe")
    }

    /// The switches stand in the groups of the website, and the plans of castles in folded lists within a folded list.
    func testLayers() {
        let app=launch("history",["-years","1600,1650"])
        let map=app.buttons["Map"]
        XCTAssertTrue(map.waitForExistence(timeout:15))
        focus(map,.right,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["Places and monuments"].waitForExistence(timeout:20))
        focus(app.buttons["Protestant"],.down,in:app)
        snapshot("Groups")
        func starting(_ text:String)->XCUIElement {app.buttons.matching(NSPredicate(format:"label BEGINSWITH %@",text)).firstMatch}
        let castles=starting("Castles and palaces"),loire=starting("Castles of the Loire")
        XCTAssertTrue(castles.waitForExistence(timeout:10))
        focus(castles,.down,in:app)
        XCTAssertFalse(loire.exists)
        remote.press(.select)
        XCTAssertTrue(loire.waitForExistence(timeout:10))
        snapshot("Castles")
        let before=app.buttons.count
        focus(loire,.down,in:app)
        remote.press(.select)
        sleep(2)
        XCTAssertGreaterThan(app.buttons.count,before)
        snapshot("Castles of the Loire")
    }

    /// The ice of both poles has one switch with a key, in the history and over the journeys, there also on an old map.
    func testIce() {
        for (page,arguments) in [("history",["-years","1950,2020","-at","10,80,2"]),("expeditions/0",["-at","10,78,2"])] {
            let app=launch(page,arguments)
            let map=app.buttons["Map"]
            XCTAssertTrue(map.waitForExistence(timeout:15))
            focus(map,.right,in:app)
            remote.press(.select)
            let ice=app.buttons["Ice"]
            XCTAssertTrue(ice.waitForExistence(timeout:20))
            XCTAssertFalse(app.staticTexts["Ice shelf"].exists)
            focus(ice,.down,in:app)
            remote.press(.select)
            XCTAssertTrue(app.staticTexts["Ice shelf"].waitForExistence(timeout:20))
            XCTAssertEqual(ice.value as? String,"1")
            sleep(4)
            snapshot("Ice "+page)
            remote.press(.select)
            XCTAssertTrue(app.staticTexts["Ice shelf"].waitForNonExistence(timeout:10))
            app.terminate()
        }
    }

    /// The card of an invention has its drawing, and leads to a linked event and to another region.
    func testInvention() {
        let app=launch("history",["-find","Morse telegraph line"])
        let hit=app.buttons.matching(NSPredicate(format:"label BEGINSWITH 'Morse telegraph line'")).firstMatch
        focus(hit,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.images["Drawing: Morse telegraph line"].waitForExistence(timeout:10))
        snapshot("Invention")
        let tie=app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'tie '")).firstMatch
        let close=app.buttons["Close"]
        remote.press(.right)
        sleep(1)
        focus(close,.up,in:app)
        remote.press(.down)
        sleep(1)
        XCTAssertTrue(tie.hasFocus,"No focus on the first linked event")
        snapshot("Linked events")
        let name=tie.staticTexts.firstMatch.exists ? tie.staticTexts.firstMatch.label:tie.label
        remote.press(.select)
        sleep(3)
        XCTAssertFalse(app.images["Drawing: Morse telegraph line"].exists,name)
        XCTAssertTrue(close.exists)
        snapshot("Linked event open")
    }

    /// Works, an artist and the slide show, with the author and licence of every picture.
    func testArt() {
        let app=launch("art")
        let tiles=app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'work '"))
        XCTAssertTrue(tiles.firstMatch.waitForExistence(timeout:20))
        sleep(1)
        snapshot("Artworks")
        // Straight to the hall of Leonardo, Michelangelo and Raphael.
        focus(app.buttons["hall 6"],.down,in:app)
        remote.press(.select)
        sleep(2)
        remote.press(.down)
        sleep(1)
        let chosen=tiles.matching(NSPredicate(format:"hasFocus == true")).firstMatch
        XCTAssertTrue(chosen.exists)
        let name=chosen.identifier
        remote.press(.select)
        let credit=app.staticTexts.matching(NSPredicate(format:"label BEGINSWITH 'Picture: ' AND label CONTAINS 'Wikimedia Commons'")).firstMatch
        XCTAssertTrue(app.buttons["largeArt"].waitForExistence(timeout:10))
        XCTAssertTrue(credit.exists,"A picture without its author and licence")
        XCTAssertTrue(app.buttons["Show on the map"].exists)
        snapshot("One work")
        focus(app.buttons["artAuthor"],.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["Works"].waitForExistence(timeout:10))
        XCTAssertTrue(credit.exists)
        snapshot("One artist")
        remote.press(.menu)
        XCTAssertTrue(app.buttons["artAuthor"].waitForExistence(timeout:10))
        remote.press(.menu)
        sleep(1)
        XCTAssertTrue(app.buttons[name].hasFocus,"The wall has lost its place")
        // The first button above the wall has the focus, but the test tool does not see it there.
        for _ in 0..<8 where !app.buttons["slides"].hasFocus && tiles.matching(NSPredicate(format:"hasFocus == true")).firstMatch.exists {remote.press(.up);sleep(1)}
        focus(app.buttons["slides"],.up,in:app)
        remote.press(.select)
        let count=app.staticTexts["slideCount"]
        XCTAssertTrue(count.waitForExistence(timeout:10))
        XCTAssertTrue(credit.exists)
        let before=count.label
        focus(app.buttons["Next"],.right,in:app)
        remote.press(.select)
        sleep(1)
        XCTAssertNotEqual(count.label,before)
        snapshot("Slide show")
        remote.press(.menu)
        XCTAssertTrue(app.buttons["slides"].waitForExistence(timeout:10))
        sleep(1)
        XCTAssertFalse(count.exists)
    }

    /// The artist at work: chapters play, stop and turn, and Back leads to the page the painting was opened from.
    func testAtelier() {
        let app=launch("art/atelier")
        let work=app.buttons["work leonardo-mona-lisa"]
        XCTAssertTrue(work.waitForExistence(timeout:20))
        focus(work,.down,in:app)
        remote.press(.select)
        let chapter=app.staticTexts["chapter"],play=app.buttons["playAtelier"]
        XCTAssertTrue(chapter.waitForExistence(timeout:15))
        XCTAssertTrue(app.buttons.matching(NSPredicate(format:"identifier == 'playAtelier' AND label == 'Pause'")).firstMatch.waitForExistence(timeout:20),"The painting does not begin by itself")
        remote.press(.playPause)
        sleep(1)
        XCTAssertEqual(play.label,"Play")
        XCTAssertTrue(app.staticTexts["chapterDetail"].exists,"The words on the painting are missing")
        let first=chapter.label
        focus(app.buttons["nextChapter"],.right,in:app)
        remote.press(.select);remote.press(.select)
        sleep(4)
        XCTAssertNotEqual(chapter.label,first)
        XCTAssertTrue(app.staticTexts["3 / 8"].exists)
        snapshot("At the easel")
        remote.press(.menu)
        XCTAssertTrue(work.waitForExistence(timeout:10))
        XCTAssertFalse(chapter.exists)
    }

    /// Into the depth of a painting: a slider opens it, the one spot can be found with the arrows, and Back leads out again.
    func testDepth() {
        let app=launch("art/depth")
        let work=app.buttons["work leonardo-the-last-supper"]
        XCTAssertTrue(work.waitForExistence(timeout:20))
        focus(work,.down,in:app)
        remote.press(.select)
        let step=app.staticTexts["depthStep"],next=app.buttons["depthNext"],stage=app.descendants(matching:.any)["depthStage"].firstMatch,slider=app.buttons["depth open"]
        XCTAssertTrue(step.waitForExistence(timeout:15))
        XCTAssertTrue(NSPredicate(format:"value BEGINSWITH '0 0'").evaluate(with:stage) || stage.waitForExistence(timeout:15))
        sleep(3)
        XCTAssertEqual(slider.value as? String,"0")
        focus(slider,.up,in:app)
        for _ in 0..<4 {remote.press(.right);usleep(400_000)}
        XCTAssertEqual(slider.value as? String,"20")
        focus(next,.down,in:app)
        let first=step.label
        for _ in 0..<4 {remote.press(.select);usleep(500_000)}
        XCTAssertNotEqual(step.label,first)
        sleep(3)
        XCTAssertEqual(stage.value as? String,"-23 14")
        snapshot("Beside the spot")
        focus(app.buttons["depthLook"],.right,in:app)
        remote.press(.select);sleep(1)
        for _ in 0..<5 {remote.press(.right);usleep(250_000)}
        for _ in 0..<3 {remote.press(.down);usleep(250_000)}
        sleep(2)
        XCTAssertEqual(stage.value as? String,"0 0 found")
        snapshot("The one spot")
        remote.press(.menu)
        XCTAssertTrue(app.staticTexts["depthFound"].waitForExistence(timeout:10))
        remote.press(.menu)
        XCTAssertTrue(work.waitForExistence(timeout:10))
        XCTAssertFalse(step.exists)
    }

    /// The gates of the cultures lead into their halls, from there to an entry and back, and on into the next wing.
    func testCultures() {
        let app=launch("museum/cultures"),gate=app.buttons["gate greek"]
        XCTAssertTrue(gate.waitForExistence(timeout:40))
        XCTAssertEqual(app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'gate '")).count,13)
        focus(gate,.down,in:app)
        snapshot("Gates of the cultures")
        focus(app.buttons["gate egyptian"],.right,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["gates"].waitForExistence(timeout:10))
        XCTAssertTrue(app.staticTexts["1850 BCE – 1455 BCE"].waitForExistence(timeout:10))
        let piece=app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'exhibit '")).firstMatch
        focus(piece,.down,in:app)
        snapshot("Hall of the Egyptians")
        remote.press(.select);sleep(3)
        XCTAssertFalse(app.buttons["gates"].exists)
        // Back leads to the piece in its hall, not into the collection.
        remote.press(.menu)
        XCTAssertTrue(app.buttons["gates"].waitForExistence(timeout:10))
        focus(app.buttons["beside 2"],.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["1800 BCE – 350 BCE"].waitForExistence(timeout:10))
        remote.press(.menu)
        XCTAssertTrue(app.buttons["gate mesopotamian"].waitForExistence(timeout:10))
        sleep(1)
        XCTAssertTrue(app.buttons["gate mesopotamian"].hasFocus)
    }

    /// The sites of Denmark: a period changes the count, a town is reached, and close by a site opens its record.
    func testHeritage() {
        let app=launch("heritage",["-at","56.45,10.03,12"]),count=app.staticTexts["heritageCount"],stage=app.descendants(matching:.any)["heritageStage"].firstMatch
        XCTAssertTrue(count.waitForExistence(timeout:60))
        XCTAssertEqual(count.label,"229,550 records at 225,776 locations")
        focus(app.buttons["heritageFull"],.down,in:app)
        remote.press(.select);sleep(5)
        XCTAssertEqual(stage.value as? String,"Lost church")
        remote.press(.select)
        let site=app.staticTexts["heritageSite"]
        XCTAssertTrue(site.waitForExistence(timeout:10))
        XCTAssertEqual(site.label,"Lost church")
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label BEGINSWITH 'kulturarv.slks.dk/lokaliteter/'")).firstMatch.exists)
        snapshot("A site in Denmark")
        remote.press(.menu)
        XCTAssertFalse(site.waitForExistence(timeout:2))
        remote.press(.menu)
        XCTAssertTrue(app.buttons["heritageHome"].waitForExistence(timeout:10))
        focus(app.buttons["heritageHome"],.right,in:app)
        remote.press(.select);sleep(4)
        XCTAssertTrue((stage.value as? String)?.hasSuffix("locations within 10 km of the middle")==true,"\(stage.value ?? "")")
        let era=app.buttons["heritageEra"]
        focus(app.buttons["heritageFull"],.left,in:app)
        remote.press(.left);usleep(400_000)
        focus(era,.up,in:app)
        remote.press(.select);sleep(1)
        remote.press(.down);usleep(300_000);remote.press(.down);usleep(300_000);remote.press(.select);sleep(5)
        XCTAssertNotEqual(count.label,"229,550 records at 225,776 locations")
        snapshot("Sites of one period")
    }

    /// An aircraft lets hear her engine and a galley her oars, and both fall silent again.
    func testMotors() {
        for (id,name) in [("air-b17","Engine"),("air-me262","Engine"),("victory-1795","Under way"),("rail-mallard","Under way"),("car-beetle","Engine")] {
            let app=launch("ships/"+id),motor=app.buttons["runMotor"]
            XCTAssertTrue(motor.waitForExistence(timeout:30),id)
            XCTAssertEqual(motor.label,name)
            XCTAssertEqual(motor.value as? String,"0")
            focus(motor,.up,in:app)
            remote.press(.select)
            XCTAssertTrue(app.staticTexts["motorName"].waitForExistence(timeout:5),id)
            // It is still heard after the loops have been made.
            sleep(6)
            XCTAssertEqual(motor.value as? String,"1",id)
            snapshot("Engine "+id)
            remote.press(.select)
            XCTAssertTrue(app.staticTexts["motorName"].waitForNonExistence(timeout:5),id)
            XCTAssertEqual(motor.value as? String,"0",id)
        }
    }

    /// Experiments in space: the view turns, and a telescope has a model and a drawing of the light.
    func testSpaceLabs() {
        var app=launch("lab/planets")
        let sun=app.buttons["Sun at the centre"]
        XCTAssertTrue(sun.waitForExistence(timeout:40))
        sleep(3)
        snapshot("Planets")
        focus(sun,.up,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["tableTold"].waitForExistence(timeout:5))
        focus(app.buttons["turnTable"],.down,in:app)
        remote.press(.select)
        remote.press(.right);remote.press(.up);remote.press(.select)
        sleep(2)
        snapshot("Planets turned")
        remote.press(.menu)
        expectation(for:NSPredicate(format:"hasFocus == true"),evaluatedWith:app.buttons["turnTable"])
        waitForExpectations(timeout:10)
        app=launch("lab/telescope")
        let light=app.buttons["Path of the light"]
        XCTAssertTrue(light.waitForExistence(timeout:40))
        XCTAssertTrue(app.buttons["turnTable"].waitForExistence(timeout:20))
        sleep(2)
        snapshot("Telescope")
        focus(light,.up,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["turnTable"].waitForNonExistence(timeout:10))
        XCTAssertTrue(app.buttons["tableSlider"].firstMatch.exists)
        snapshot("Path of the light")
    }

    /// The laboratory: a slider changes an experiment, a grip is moved in an exhibit and let go, and both lead to their discovery.
    func testLaboratory() {
        var app=launch("laboratory/physics")
        XCTAssertTrue(app.buttons["table prism"].waitForExistence(timeout:20))
        snapshot("Laboratory")
        app=launch("lab/prism")
        let slider=app.buttons["tableSlider"].firstMatch
        XCTAssertTrue(slider.waitForExistence(timeout:30))
        focus(slider,.up,in:app)
        let before=slider.value as? String
        remote.press(.right);remote.press(.right)
        expectation(for:NSPredicate(format:"value != %@",before ?? ""),evaluatedWith:slider)
        waitForExpectations(timeout:10)
        snapshot("Prism")
        app=launch("exhibit/phases")
        let grip=app.buttons["tableGrip"].firstMatch
        XCTAssertTrue(grip.waitForExistence(timeout:30))
        focus(grip,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.descendants(matching:.any)["fullMap"].firstMatch.waitForExistence(timeout:5))
        for _ in 0..<4 {remote.press(.down)}
        XCTAssertTrue(app.staticTexts["tableTold"].waitForExistence(timeout:5))
        snapshot("Phases")
        remote.press(.select)
        XCTAssertTrue(app.descendants(matching:.any)["fullMap"].firstMatch.waitForNonExistence(timeout:5))
        focus(app.buttons["tableEntry"],.up,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["entryName"].waitForExistence(timeout:10))
    }

    /// Inventions as models: letters are enciphered, a slider makes a lamp glow, a telegraph key sounds as long as it is held, and the model turns.
    /// Every kind of exhibit leads to its page, and the monastery's plan and clock answer the remote.
    func testMuseums() {
        func visit(_ museum:String,_ exhibit:String,from way:XCUIRemote.Button = .down,shows:(XCUIApplication)->XCUIElement) {
            let app=launch("museum/"+museum),one=app.buttons["exhibit "+exhibit].firstMatch
            XCTAssertTrue(one.waitForExistence(timeout:30),museum)
            focus(one,way,in:app)
            snapshot(museum)
            remote.press(.select)
            XCTAssertTrue(shows(app).waitForExistence(timeout:20),museum+" leads on")
            sleep(4)
            snapshot(museum+" leads on")
        }
        visit("rulers/shoguns","yoritomo") { $0.buttons["museum"].firstMatch }
        visit("orders","maronites") { $0.buttons["museum"].firstMatch }
        visit("orders/houses","macarius") { $0.buttons["Full screen"].firstMatch }
        visit("maps","aarhus") { $0.buttons["museum"].firstMatch }
        var app=launch("museum/orders/built")
        let room=app.buttons["room 3"]
        XCTAssertTrue(room.waitForExistence(timeout:30))
        focus(app.buttons["pattern charterhouse"].firstMatch,.right,in:app)
        remote.press(.select)
        sleep(1)
        snapshot("A charterhouse")
        remote.press(.right)
        remote.press(.select)
        sleep(1)
        snapshot("A monastery of the East")
        app=launch("museum/orders/day")
        let clock=app.buttons["dayClock"]
        XCTAssertTrue(clock.waitForExistence(timeout:30))
        focus(clock,.down,in:app)
        let before=clock.value as? String
        for _ in 0..<44 {remote.press(.right)}
        XCTAssertNotEqual(before,clock.value as? String)
        snapshot("Evening in the monastery")
    }
    func testWorkbench() {
        var app=launch("laboratory/open")
        let motion=app.buttons["bench motion"].firstMatch
        XCTAssertTrue(motion.waitForExistence(timeout:30))
        focus(motion,.down,in:app)
        remote.press(.select)
        let point=app.buttons["deskPoint"].firstMatch,chosen=app.staticTexts["deskChosen"].firstMatch
        XCTAssertTrue(point.waitForExistence(timeout:30),"the bench came")
        let write=app.buttons["desk pencil.and.list.clipboard"].firstMatch
        focus(write,.right,in:app)
        remote.press(.select)
        let settings=app.buttons["desk settings"].firstMatch
        focus(settings,.right,in:app)
        remote.press(.select)
        XCTAssertTrue(chosen.waitForExistence(timeout:10),"the pendulum is chosen")
        let slider=app.buttons["tableSlider"].firstMatch,before=slider.value as? String
        focus(slider,.down,in:app)
        for _ in 0..<8 {remote.press(.left)}
        XCTAssertNotEqual(before,slider.value as? String)
        snapshot("The pendulum is shorter")
        // Left and right move the slider, so the way leads over the row above.
        focus(settings,.up,in:app)
        focus(app.buttons["deskPoint"].firstMatch,.left,in:app)
        focus(write,.right,in:app)
        remote.press(.select)
        XCTAssertTrue(app.images["deskGraph"].firstMatch.waitForExistence(timeout:10) || app.descendants(matching:.any)["deskGraph"].firstMatch.exists,"two rows make a graph")
        snapshot("Measurements with a graph")
        app=launch("bench/light/")
        XCTAssertTrue(app.buttons["deskPoint"].firstMatch.waitForExistence(timeout:30))
        let shelf=app.buttons["desk shelf"].firstMatch
        focus(shelf,.right,in:app)
        remote.press(.select)
        let tool=app.buttons["deskTool"].firstMatch
        XCTAssertTrue(tool.waitForExistence(timeout:10))
        focus(tool,.down,in:app)
        remote.press(.select)
        sleep(1)
        snapshot("The shelf of the light bench")
        // The pointer takes the block of glass in the middle and moves it.
        focus(app.buttons["deskPoint"].firstMatch,.left,in:app)
        remote.press(.select)
        sleep(1)
        remote.press(.select)
        for _ in 0..<4 {remote.press(.up)}
        sleep(1)
        snapshot("A part in the hand")
        remote.press(.select)
        remote.press(.menu)
        XCTAssertTrue(app.staticTexts["deskChosen"].firstMatch.waitForExistence(timeout:10),"the settings of the part are shown")
        snapshot("The settings of the part")
    }
    func testAstronomers() {
        var app=launch("museum/battles")
        let table=app.buttons["exhibit marathon"].firstMatch
        XCTAssertTrue(table.waitForExistence(timeout:60),"the halls of the battles")
        focus(table,.down,in:app)
        snapshot("Battles as table models")
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["Marathon"].firstMatch.waitForExistence(timeout:30))
        sleep(3)
        snapshot("The battle of a table")
        app=launch("museum/astronomers")
        XCTAssertTrue(app.buttons["exhibit eudoxus"].firstMatch.waitForExistence(timeout:60))
        snapshot("Rooms of the astronomers")
        app=launch("museum/astronomers/lines")
        let star=app.buttons["star aryabhata"].firstMatch,name=app.staticTexts["astronomerName"].firstMatch
        XCTAssertTrue(star.waitForExistence(timeout:60))
        focus(star,.right,in:app)
        snapshot("Who learned from whom")
        remote.press(.select)
        XCTAssertTrue(name.waitForExistence(timeout:10))
        XCTAssertEqual(name.label,"Aryabhata")
        app=launch("astronomer/galileo")
        let kin=app.buttons["kin kepler"].firstMatch
        XCTAssertTrue(kin.waitForExistence(timeout:30))
        // From the picture into the text, down to the people, then to the second of them
        for _ in 0..<2 {remote.press(.right)}
        focus(app.buttons["kin copernicus"].firstMatch,.down,in:app)
        focus(kin,.right,in:app)
        remote.press(.select)
        sleep(1)
        XCTAssertEqual(name.label,"Johannes Kepler")
        snapshot("From Galilei to Kepler")
        let work=app.buttons["astronomerWork"].firstMatch
        for _ in 0..<2 {remote.press(.right)}
        focus(work,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(name.waitForNonExistence(timeout:20),"the event opened")
        sleep(3)
        snapshot("An event of his life")
    }
    /// The battles of 1813 stand in a line, and each leads to the map or its table.
    func testCampaigns() {
        let app=launch("museum/napoleon")
        let hall=app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'hall ' AND label CONTAINS 'wars of liberation'")).firstMatch
        XCTAssertTrue(app.buttons["hall 1"].waitForExistence(timeout:20))
        for _ in 0..<24 where !(hall.exists && hall.hasFocus) {remote.press(.right);usleep(300_000)}
        XCTAssertTrue(hall.hasFocus)
        remote.press(.select);sleep(2)
        snapshot("The wars of liberation")
        for _ in 0..<4 where !app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'fight ' AND hasFocus == true")).firstMatch.exists {remote.press(.down);sleep(1)}
        let fight=app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'fight ' AND hasFocus == true")).firstMatch
        XCTAssertTrue(fight.exists)
        XCTAssertTrue(fight.label.contains("win"),fight.label)
        snapshot("The line of battles")
        remote.press(.select);sleep(4)
        XCTAssertFalse(fight.exists)
        snapshot("A battle of 1813")
    }
    /// The museum of the slave trade: from a hall to a chart whose numbers are told one by one, and the routes on the globe.
    func testSlaveTrade() {
        var app=launch("museum/slavetrade")
        XCTAssertTrue(app.buttons["hall 1"].waitForExistence(timeout:20))
        let exhibit=app.buttons["exhibit yardstick"]
        for _ in 0..<6 where !(exhibit.exists && exhibit.hasFocus) {remote.press(.down);usleep(600_000)}
        XCTAssertTrue(exhibit.hasFocus)
        snapshot("The first hall")
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["pieceName"].waitForExistence(timeout:10))
        focus(app.buttons["nextPiece"],.up,in:app)
        remote.press(.select);sleep(1)
        XCTAssertEqual(app.staticTexts["pieceName"].label,"How many people?")
        // From the row above the text, left leads to the chart.
        for _ in 0..<2 {remote.press(.left);sleep(1)}
        XCTAssertTrue(app.buttons["markNext"].hasFocus)
        remote.press(.select);sleep(1)
        XCTAssertTrue(app.staticTexts["markTold"].label.contains("12.5 million"),app.staticTexts["markTold"].label)
        remote.press(.select);sleep(1)
        XCTAssertTrue(app.staticTexts["markTold"].label.contains("Sahara"),app.staticTexts["markTold"].label)
        snapshot("A number told")
        remote.press(.menu);sleep(2)
        XCTAssertTrue(app.buttons["hall 1"].exists)
        app=launch("slavetrade/flows")
        XCTAssertTrue(app.buttons["side islamic"].waitForExistence(timeout:20))
        focus(app.buttons["side all"],.left,in:app)
        focus(app.buttons["side islamic"],.right,in:app)
        remote.press(.select);sleep(2)
        remote.press(.down);sleep(1)
        remote.press(.select);sleep(1)
        XCTAssertTrue(app.staticTexts["markTold"].label.contains("Timbuktu"),app.staticTexts["markTold"].label)
        snapshot("A route told")
    }
    func testEnlightenment() {
        var app=launch("museum/enlightenment")
        XCTAssertTrue(app.buttons["hall 1"].waitForExistence(timeout:20))
        app=launch("enlightenment/journey/flight")
        let travel=app.buttons["travel"],stop=app.staticTexts["stopName"]
        XCTAssertTrue(travel.waitForExistence(timeout:30))
        for _ in 0..<4 where !travel.hasFocus {remote.press(.left);usleep(700_000)}
        XCTAssertTrue(travel.hasFocus)
        XCTAssertTrue(stop.label.hasPrefix("1. Stuttgart"),stop.label)
        remote.press(.select)
        // The way goes on by itself to the next stop.
        let next=NSPredicate(format:"NOT (label BEGINSWITH '1.')")
        expectation(for:next,evaluatedWith:stop);waitForExpectations(timeout:15)
        snapshot("On the way")
        remote.press(.select);sleep(1)
        let before=stop.label
        focus(app.buttons["stopNext"],.right,in:app)
        remote.press(.select);sleep(1)
        XCTAssertNotEqual(stop.label,before)
        app=launch("museum/enlightenment/schiller")
        XCTAssertTrue(app.buttons["part plays"].waitForExistence(timeout:20))
        focus(app.buttons["part plays"],.right,in:app)
        remote.press(.select);sleep(3)
        focus(app.buttons["play robbers"],.down,in:app)
        focus(app.buttons["play intrigue"],.right,in:app)
        remote.press(.select);sleep(4)
        XCTAssertTrue(app.staticTexts["playTitle"].label.contains("Intrigue"),app.staticTexts["playTitle"].label)
        snapshot("The next play")
        app=launch("museum/enlightenment/circle")
        let year=app.staticTexts["circleYear"]
        XCTAssertTrue(year.waitForExistence(timeout:20))
        XCTAssertEqual(year.label,"1799")
        remote.press(.down);sleep(1)
        focus(app.buttons["yearNext"],.right,in:app)
        remote.press(.select);sleep(1)
        XCTAssertEqual(year.label,"1800")
        for _ in 0..<4 where !app.buttons["soul schiller"].hasFocus {remote.press(.down);sleep(1);if app.buttons["soul goethe"].hasFocus {remote.press(.right);sleep(1)}}
        remote.press(.select);sleep(1)
        XCTAssertTrue(app.staticTexts["soulName"].exists)
        snapshot("Whom they knew")
    }
    func testNapoleon() {
        var app=launch("museum/napoleon")
        let picture=app.buttons["exhibit letizia"].firstMatch,name=app.staticTexts["pieceName"].firstMatch
        XCTAssertTrue(picture.waitForExistence(timeout:60),"the halls")
        focus(picture,.down,in:app)
        snapshot("Hall of the young general")
        remote.press(.select)
        XCTAssertTrue(name.waitForExistence(timeout:20),"the page of a picture")
        app=launch("museum/napoleon")
        for (hall,first) in [(3,"delaroche-alps"),(6,"berthier"),(7,"larrey"),(12,"march")] {
            let button=app.buttons["hall \(hall)"].firstMatch
            XCTAssertTrue(app.buttons["hall 1"].firstMatch.waitForExistence(timeout:60))
            focus(button,.right,in:app)
            remote.press(.select)
            sleep(3)
            snapshot("Hall \(hall)")
            XCTAssertTrue(app.buttons["exhibit "+first].firstMatch.exists,"hall \(hall) is on the screen")
        }
        app=launch("museum/napoleon/march")
        let men=app.descendants(matching:.any)["marchMen"].firstMatch,last=app.buttons["marchStep 9"].firstMatch
        XCTAssertTrue(men.waitForExistence(timeout:60),"the march")
        focus(app.buttons["marchStep 1"].firstMatch,.down,in:app)
        focus(last,.right,in:app)
        remote.press(.select)
        sleep(2)
        XCTAssertTrue(men.label.contains("10,000"),men.label)
        snapshot("The march on Moscow")
        app=launch("object/chappe")
        let arm=app.buttons["tableButton"].firstMatch
        XCTAssertTrue(arm.waitForExistence(timeout:60),"the telegraph")
        XCTAssertTrue(arm.wait(for:\.hasFocus,toEqual:true,timeout:10))
        remote.press(.select)
        sleep(3)
        snapshot("The telegraph")
        for object in ["eagle","column","code","camp-bed","star"] {
            app=launch("object/"+object)
            let turn=app.buttons["turnTable"].firstMatch
            XCTAssertTrue(turn.waitForExistence(timeout:60),object)
            XCTAssertTrue(turn.wait(for:\.hasFocus,toEqual:true,timeout:10),object+" can be turned at once")
            snapshot("Object "+object)
        }
    }
    func testWriters() {
        var app=launch("museum/writers")
        let portrait=app.buttons["exhibit walther"].firstMatch,name=app.staticTexts["writerName"].firstMatch
        XCTAssertTrue(portrait.waitForExistence(timeout:60),"the halls")
        focus(portrait,.down,in:app)
        remote.press(.down)
        sleep(1)
        snapshot("The shelf of the first hall")
        let spine=app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'book ' AND hasFocus == true")).firstMatch
        XCTAssertTrue(spine.exists,"a book can be reached")
        remote.press(.select)
        XCTAssertTrue(name.waitForExistence(timeout:20),"the page of the writer")
        XCTAssertTrue(app.descendants(matching:.any)["bookFound"].firstMatch.waitForExistence(timeout:5),"the book is marked")
        app=launch("museum/writers")
        XCTAssertTrue(app.buttons["hall 1"].firstMatch.waitForExistence(timeout:60))
        focus(app.buttons["hall 7"].firstMatch,.right,in:app)
        remote.press(.select)
        sleep(3)
        snapshot("Hall 7")
        app=launch("museum/writers/fontane")
        let novels=app.buttons["fontane novels"].firstMatch
        XCTAssertTrue(novels.waitForExistence(timeout:60),"Fontane's room")
        focus(app.buttons["fontane life"].firstMatch,.down,in:app)
        focus(novels,.right,in:app)
        remote.press(.select)
        sleep(1)
        let title=app.staticTexts["novelTitle"].firstMatch,first=title.label
        snapshot("Novels")
        remote.press(.down)
        remote.press(.left)
        sleep(1)
        XCTAssertNotEqual(title.label,first,"another novel is told")
        focus(app.buttons["fontane truth"].firstMatch,.up,in:app)
        remote.press(.select)
        sleep(1)
        snapshot("The real Effi Briest")
        focus(app.buttons["fontane ballads"].firstMatch,.right,in:app)
        remote.press(.select)
        sleep(1)
        snapshot("Ballads")
        focus(app.buttons["fontane walks"].firstMatch,.right,in:app)
        remote.press(.select)
        sleep(1)
        let place=app.staticTexts["walkName"].firstMatch,start=place.label
        remote.press(.down)
        remote.press(.down)
        sleep(1)
        snapshot("Walks")
        XCTAssertNotEqual(place.label,start,"a pin tells its place")
        app=launch("writer/fontane")
        XCTAssertTrue(app.buttons["fontaneRoom"].firstMatch.waitForExistence(timeout:60))
        for _ in 0..<2 {remote.press(.right)}
        for _ in 0..<9 {remote.press(.down)}
        sleep(1)
        snapshot("Friends")
        for _ in 0..<7 {remote.press(.down)}
        sleep(1)
        snapshot("Places of a life")
    }
    func testChemistry() {
        var app=launch("museum/chemistry")
        let first=app.buttons["element H"].firstMatch
        XCTAssertTrue(first.waitForExistence(timeout:60),"the periodic table")
        XCTAssertEqual(app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'element '")).count,118)
        for mode in ["state","year","density","crust"] {
            let button=app.buttons["cabinet "+mode].firstMatch
            if mode=="state" {focus(app.buttons["cabinet halls"].firstMatch,.down,in:app)}
            focus(button,.right,in:app)
            remote.press(.select)
            sleep(1)
            snapshot("Periodic table by "+mode)
        }
        focus(app.buttons["cabinet year"].firstMatch,.left,in:app)
        remote.press(.select)
        let slider=app.buttons["cabinetSlider"].firstMatch
        focus(slider,.right,in:app)
        let before=slider.value as? String
        remote.press(.right)
        XCTAssertNotEqual(slider.value as? String,before,"the year moves")
        app=launch("museum/chemistry")
        XCTAssertTrue(first.waitForExistence(timeout:60))
        let cases=app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'element ' AND hasFocus == true")).firstMatch
        for _ in 0..<6 where !cases.exists {remote.press(.down)}
        XCTAssertTrue(cases.exists,"a case can be reached")
        remote.press(.select)
        XCTAssertTrue(app.descendants(matching:.any)["elementFacts"].firstMatch.waitForExistence(timeout:30),"the page of an element")
        snapshot("An element from the table")
        app=launch("element/U")
        let dark=app.buttons["Switch off the light"].firstMatch
        XCTAssertTrue(dark.waitForExistence(timeout:60),"uranium")
        sleep(2)
        focus(dark,.down,in:app)
        remote.press(.select)
        sleep(2)
        snapshot("Uranium in the dark")
        app=launch("element/Na")
        let atom=app.buttons["Atom"].firstMatch
        XCTAssertTrue(atom.waitForExistence(timeout:60),"sodium")
        sleep(2)
        focus(atom,.right,in:app)
        remote.press(.select)
        sleep(2)
        snapshot("The atom of sodium")
        for lab in ["flames","alkali"] {
            app=launch("chemistry/"+lab)
            sleep(5)
            snapshot("Experiment "+lab)
        }
    }
    /// Things from the shelf are put together, and a spark sets them off.
    func testCombine() {
        var app=launch("museum/chemistry/mix")
        let tab=app.buttons["shelf elements"].firstMatch
        XCTAssertTrue(tab.waitForExistence(timeout:60),"the shelf")
        focus(tab,.right,in:app)
        remote.press(.select)
        focus(app.buttons["take H"].firstMatch,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["chosen H"].firstMatch.waitForExistence(timeout:10),"hydrogen is on the table")
        snapshot("Hydrogen taken from the shelf")
        app=launch("mix/H,O")
        let title=app.staticTexts["mixTitle"].firstMatch,spark=app.buttons["Strike a spark"].firstMatch
        XCTAssertTrue(spark.waitForExistence(timeout:60),"the table")
        let before=title.label
        focus(spark,.down,in:app)
        remote.press(.select)
        sleep(4)
        XCTAssertNotEqual(title.label,before,"the spark sets it off")
        XCTAssertTrue(app.staticTexts["mixFormula"].firstMatch.exists)
        snapshot("Hydrogen and oxygen after the spark")
    }
    /// From what an element does with others to the table, and on to the shelf.
    func testElementDeeds() {
        let app=launch("element/Na"),title=app.staticTexts["mixTitle"].firstMatch
        let deed=app.buttons["deed"].firstMatch
        XCTAssertTrue(deed.waitForExistence(timeout:60),"what sodium does")
        let any=app.buttons.matching(NSPredicate(format:"identifier == 'deed' AND hasFocus == true")).firstMatch
        for _ in 0..<8 where !any.exists {remote.press(.down)}
        XCTAssertTrue(any.exists,"a row can be reached")
        snapshot("The row with the focus")
        remote.press(.select)
        sleep(4)
        snapshot("Where the row leads")
        XCTAssertTrue(title.waitForExistence(timeout:30),"it leads to the table")
        sleep(3)
        snapshot("Sodium and a partner")
        focus(app.buttons["mixShelf"].firstMatch,.up,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["putTogether"].firstMatch.waitForExistence(timeout:30),"back at the shelf with both")
        snapshot("The shelf with sodium")
    }
    /// The body as woman and man with its layers.
    func testBodies() {
        let app=launch("museum/biology/body"),body=app.buttons["table body"].firstMatch
        XCTAssertTrue(body.waitForExistence(timeout:30))
        focus(body,.down,in:app)
        remote.press(.select)
        let woman=app.buttons["Woman"].firstMatch
        XCTAssertTrue(woman.waitForExistence(timeout:30),"the body came")
        sleep(3)
        snapshot("The man in layers")
        focus(woman,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["Female organs"].firstMatch.waitForExistence(timeout:10))
        XCTAssertFalse(app.buttons["Male organs"].exists)
        sleep(3)
        snapshot("The woman in layers")
        XCTAssertFalse(app.buttons["Full body"].exists)
    }
    func testBiology() {
        var app=launch("museum/biology")
        let surus=app.buttons["exhibit surus"].firstMatch
        XCTAssertTrue(surus.waitForExistence(timeout:30))
        focus(surus,.down,in:app)
        remote.press(.select)
        let walk=app.buttons["Walk"].firstMatch
        XCTAssertTrue(walk.waitForExistence(timeout:30),"the elephant came")
        focus(walk,.down,in:app)
        remote.press(.select)
        focus(app.buttons["Beside a person"].firstMatch,.down,in:app)
        remote.press(.select)
        sleep(4)
        snapshot("The elephant walks beside a person")
        app=launch("museum/biology/body")
        let body=app.buttons["table body"].firstMatch
        XCTAssertTrue(body.waitForExistence(timeout:30))
        snapshot("The wing of the body")
        focus(body,.down,in:app)
        remote.press(.select)
        let muscles=app.buttons["Muscles"].firstMatch
        XCTAssertTrue(muscles.waitForExistence(timeout:30),"the body came")
        focus(muscles,.right,in:app)
        remote.press(.select)
        sleep(4)
        snapshot("The muscles")
        remote.press(.select)
        let told=app.descendants(matching:.any)["tableTold"].firstMatch,before=told.label
        focus(app.buttons["Skull"].firstMatch,.down,in:app)
        remote.press(.select)
        sleep(4)
        XCTAssertNotEqual(before,told.label)
        snapshot("The skull")
        app=launch("museum/biology/life")
        let womb=app.buttons["table womb"].firstMatch
        XCTAssertTrue(womb.waitForExistence(timeout:30))
        focus(womb,.down,in:app)
        snapshot("The wing on the beginning of life")
        remote.press(.select)
        let ovaries=app.buttons["Ovaries"].firstMatch
        XCTAssertTrue(ovaries.waitForExistence(timeout:30),"the model came")
        focus(ovaries,.down,in:app)
        remote.press(.select)
        sleep(4)
        snapshot("The ovaries")
        app=launch("life/egg")
        let step=app.buttons["tableSlider"].firstMatch
        XCTAssertTrue(step.waitForExistence(timeout:30))
        focus(step,.down,in:app)
        remote.press(.right)
        remote.press(.right)
        sleep(5)
        snapshot("Both nuclei meet")
        app=launch("touch/heart")
        XCTAssertTrue(app.buttons["tableGrip"].firstMatch.waitForExistence(timeout:30))
        sleep(2)
        snapshot("The heart to touch")
    }
    func testInventionModels() {
        var app=launch("invention/enigma")
        let encipher=app.buttons["Encipher"]
        XCTAssertTrue(encipher.waitForExistence(timeout:30))
        focus(encipher,.down,in:app)
        remote.press(.select)
        sleep(2)
        snapshot("Enigma at work")
        let turn=app.buttons["turnTable"]
        focus(turn,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.descendants(matching:.any)["fullMap"].firstMatch.waitForExistence(timeout:5))
        for _ in 0..<4 {remote.press(.right)}
        remote.press(.select)
        sleep(2)
        snapshot("Enigma turned")
        remote.press(.menu)
        XCTAssertTrue(app.descendants(matching:.any)["fullMap"].firstMatch.waitForNonExistence(timeout:5))
        focus(app.buttons["tableEntry"],.up,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["useInvention"].waitForExistence(timeout:15))
        app=launch("invention/bulb")
        let slider=app.buttons["tableSlider"].firstMatch
        XCTAssertTrue(slider.waitForExistence(timeout:30))
        focus(slider,.up,in:app)
        for _ in 0..<12 {remote.press(.right)}
        snapshot("Light bulb")
        app=launch("invention/morse")
        let key=app.buttons["tableHold"].firstMatch
        XCTAssertTrue(key.waitForExistence(timeout:30))
        focus(key,.down,in:app)
        remote.press(.select,forDuration:1)
        remote.press(.select)
        sleep(1)
        snapshot("Morse telegraph")
        app=launch("invention/xray")
        let on=app.buttons["Switch on"]
        XCTAssertTrue(on.waitForExistence(timeout:30))
        focus(on,.down,in:app)
        remote.press(.select)
        sleep(3)
        snapshot("X-ray")
    }

    /// The Christian orders: a card leads to its page, that to related orders and to the map, and Back returns step by step.
    func testMoon() {
        let app=launch("moon")
        let stage=app.descendants(matching:.any)["moonStage"].firstMatch
        XCTAssertTrue(stage.waitForExistence(timeout:30))
        expectation(for:NSPredicate(format:"value == 'moon'"),evaluatedWith:stage)
        waitForExpectations(timeout:40)
        snapshot("moon")
        let flight=app.buttons["flight apollo12"]
        focus(flight,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["flightName"].waitForExistence(timeout:10))
        expectation(for:NSPredicate(format:"value == 'site'"),evaluatedWith:stage)
        waitForExpectations(timeout:20)
        sleep(3)
        snapshot("moon site")
        focus(app.buttons["craftNear"],.down,in:app)
        remote.press(.select)
        sleep(5)
        snapshot("moon craft close up")
        focus(app.buttons["fly"],.down,in:app)
        remote.press(.select)
        let phase=app.staticTexts["moonPhase"].firstMatch
        XCTAssertTrue(phase.waitForExistence(timeout:20))
        let first=phase.label
        // The flight goes on by itself.
        expectation(for:NSPredicate(format:"label != %@",first),evaluatedWith:phase)
        waitForExpectations(timeout:60)
        remote.press(.right)
        sleep(2)
        snapshot("moon flight")
        remote.press(.menu)
        let end=app.buttons["endFlight"]
        XCTAssertTrue(end.waitForExistence(timeout:10))
        focus(end,.right,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["view earth"].waitForExistence(timeout:10))
        // Back leads to the list and not out of the section.
        remote.press(.menu)
        XCTAssertTrue(flight.waitForExistence(timeout:10))
        snapshot("moon list")
    }
    /// An event of the history section leads to its flight, which starts at once.
    func testMoonZoomOut() {
        let app=launch("moon")
        let stage=app.descendants(matching:.any)["moonStage"].firstMatch
        XCTAssertTrue(stage.waitForExistence(timeout:30))
        expectation(for:NSPredicate(format:"value == 'moon'"),evaluatedWith:stage)
        waitForExpectations(timeout:40)
        focus(app.buttons["flight apollo17"],.down,in:app)
        remote.press(.select)
        expectation(for:NSPredicate(format:"value == 'site'"),evaluatedWith:stage)
        waitForExpectations(timeout:20)
        sleep(3)
        focus(app.buttons["Turn"],.right,in:app)
        remote.press(.select)
        sleep(1)
        for _ in 0..<3 {remote.press(.select,forDuration:1);usleep(500_000)}
        sleep(1)
        snapshot("Landing site from far away")
        for _ in 0..<12 where stage.value as? String=="site" {remote.press(.select,forDuration:1);usleep(700_000)}
        sleep(2)
        XCTAssertEqual(stage.value as? String,"moon")
        snapshot("The whole Moon from a landing site")
    }
    func testMoonFromHistory() {
        let app=launch("history",["-region","ŏ","-event","1969 Apollo 11 lands on the Moon"])
        let link=app.buttons["moonFlight"]
        XCTAssertTrue(link.waitForExistence(timeout:40))
        snapshot("moon event")
        focus(link,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["moonPhase"].firstMatch.waitForExistence(timeout:40))
        snapshot("moon from event")
    }
    /// The emperors of Rome: a family tree, a page and back to the same box, then the consuls of a century and their map.
    /// The figures, the ratings and the comparison on the page of an emperor.
    func testRulerPage() {
        let app=launch("lineage/rome",["-person","augustus"])
        XCTAssertTrue(app.staticTexts["lineageName"].waitForExistence(timeout:30))
        let result=app.staticTexts["rulerResult"],war=app.buttons["weight 1"]
        XCTAssertTrue(result.waitForExistence(timeout:20))
        remote.press(.down)
        focus(war,.down,in:app)
        snapshot("The rating")
        let before=result.label
        remote.press(.select)
        sleep(1)
        XCTAssertNotEqual(result.label,before)
        focus(app.buttons["battle 0"],.down,in:app)
        snapshot("Life and battles")
        let faces=app.buttons["rated"]
        focus(faces,.down,in:app)
        let first=faces.label
        for _ in 0..<40 where faces.label != "Trajan" {remote.press(.right);usleep(250_000)}
        XCTAssertNotEqual(first,"Trajan")
        XCTAssertEqual(faces.label,"Trajan")
        snapshot("The comparison")
        focus(app.buttons["openRival"],.down,in:app)
        snapshot("The table of the comparison")
        remote.press(.select)
        sleep(2)
        XCTAssertEqual(app.staticTexts["lineageName"].label,"Trajan")
        snapshot("The page of the other")
    }
    /// A shogun with those before and after, a consul with a career and places, and one without marks.
    func testShogunAndConsulPages() {
        for (file,person,stop) in [("shoguns","yoshitane","heir "),("rome","q297783","career 0"),("rome","q2253","place 0 0")] {
            let app=launch("lineage/"+file,["-person",person,"-languageDE",stop=="place 0 0" ? "YES":"NO"])
            XCTAssertTrue(app.staticTexts["lineageName"].waitForExistence(timeout:30))
            sleep(3)
            remote.press(.down)
            let target=app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH %@",stop)).firstMatch
            focus(target,.down,in:app)
            sleep(1)
            snapshot(person+" "+stop)
        }
    }
    func testLineage() {
        let app=launch("lineage/rome")
        let tree=app.buttons["lineage tree"]
        XCTAssertTrue(tree.waitForExistence(timeout:30))
        focus(tree,.right,in:app)
        remote.press(.select)
        let nero=app.buttons["tree0 nero"]
        XCTAssertTrue(nero.waitForExistence(timeout:10))
        focus(nero,.down,in:app)
        remote.press(.select)
        let name=app.staticTexts["lineageName"]
        XCTAssertTrue(name.waitForExistence(timeout:10))
        XCTAssertEqual(name.label,"Nero")
        snapshot("An emperor")
        remote.press(.menu)
        sleep(2)
        XCTAssertTrue(nero.hasFocus)
        snapshot("Back at the family tree")
        // Up from a page's own box to the buttons above, where the focus was lost once.
        // The test does not always hear of the focus there, though the page shows it, so it goes by the box below.
        focus(app.buttons["tree0 augustus"],.up,in:app)
        remote.press(.up)
        sleep(1)
        snapshot("At the buttons above")
        remote.press(.select)
        let first=app.buttons["century 1"]
        XCTAssertTrue(first.waitForExistence(timeout:10))
        remote.press(.down)
        focus(first,.right,in:app)
        remote.press(.select)
        sleep(2)
        remote.press(.down)
        sleep(1)
        snapshot("Consuls of the first century")
        remote.press(.select)
        XCTAssertTrue(name.waitForExistence(timeout:10))
        snapshot("A consul")
        let map=app.buttons["lineageMap"]
        focus(map,.right,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["Map"].waitForExistence(timeout:20))
        focus(app.buttons["Map"],.right,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["lineage"].waitForExistence(timeout:10))
        snapshot("The map of the consul's years")
    }
    /// The bombing of Germany: from the cards to a town, to an aircraft whose model turns, back, and to the map with its film.
    func testRaids() {
        let app=launch("raids")
        let dessau=app.buttons["city Dessau"]
        XCTAssertTrue(dessau.waitForExistence(timeout:30))
        for _ in 0..<3 where !dessau.hasFocus {remote.press(.down)}
        focus(dessau,.right,in:app)
        remote.press(.select)
        let name=app.staticTexts["raidsName"]
        XCTAssertTrue(name.waitForExistence(timeout:10))
        XCTAssertEqual(name.label,"Dessau")
        remote.press(.menu)
        sleep(2)
        XCTAssertTrue(dessau.hasFocus)
        remote.press(.up)
        let aircraft=app.buttons["raids aircraft"]
        for _ in 0..<4 {remote.press(.left)}
        for _ in 0..<3 {remote.press(.right)}
        remote.press(.select)
        snapshot("At the aircraft")
        XCTAssertTrue(aircraft.exists)
        let plane=app.buttons["plane lancaster"]
        XCTAssertTrue(plane.waitForExistence(timeout:10))
        remote.press(.down)
        sleep(1)
        remote.press(.select)
        let model=app.otherElements["planeModel"]
        XCTAssertTrue(model.waitForExistence(timeout:10))
        expectation(for:NSPredicate(format:"value == '1'"),evaluatedWith:model)
        waitForExpectations(timeout:30)
        remote.press(.select)
        sleep(2)
        remote.press(.right)
        sleep(2)
        snapshot("The model alone")
        remote.press(.menu)
        sleep(1)
        remote.press(.menu)
        sleep(2)
        snapshot("Back at the aircraft")
        XCTAssertFalse(name.exists)
    }
    /// The World Wars: the next day on the map, a chapter with its event, and a theme.
    func testWarHalls() {
        var app=launch("worldwars")
        for (hall,first) in [(1,"suttner"),(8,nil),(18,nil),(21,nil)] as [(Int,String?)] {
            let button=app.buttons["hall \(hall)"]
            XCTAssertTrue(app.buttons["hall 1"].waitForExistence(timeout:30))
            if hall==1 {focus(button,.down,in:app)} else {focus(button,.right,in:app)}
            remote.press(.select);sleep(3)
            snapshot("Hall \(hall)")
            if let first {XCTAssertTrue(app.buttons["exhibit "+first].exists)}
        }
        app=launch("worldwars/piece/suttner")
        let name=app.staticTexts["pieceName"]
        XCTAssertTrue(name.waitForExistence(timeout:20))
        let before=name.label
        focus(app.buttons["nextPiece"],.up,in:app)
        remote.press(.select);sleep(2)
        XCTAssertNotEqual(name.label,before)
        snapshot("The next photograph")
        app=launch("worldwars/dead")
        for _ in 0..<4 {remote.press(.down);sleep(1)}
        snapshot("The dead by country")
    }
    func testWorldWars() {
        let app=launch("worldwars/1")
        let map=app.otherElements["warMap"],day=app.staticTexts["warDay"]
        XCTAssertTrue(day.waitForExistence(timeout:30))
        expectation(for:NSPredicate(format:"value == '1'"),evaluatedWith:map)
        waitForExpectations(timeout:30)
        let before=day.label
        focus(app.buttons["warPlay"],.down,in:app)
        remote.press(.right)
        remote.press(.select)
        sleep(2)
        XCTAssertNotEqual(day.label,before)
        remote.press(.left)
        remote.press(.select)
        sleep(9)
        snapshot("The war plays")
        remote.press(.select)
        for _ in 0..<5 where !app.buttons["warOpen"].hasFocus {remote.press(.right)}
        remote.press(.right)
        focus(app.buttons["chapter 1"],.down,in:app)
        remote.press(.select)
        sleep(1)
        remote.press(.down)
        sleep(1)
        snapshot("A chapter")
        remote.press(.select)
        XCTAssertTrue(app.buttons["Map"].waitForExistence(timeout:20))
        sleep(4)
        snapshot("An event of the chapter")
        remote.press(.menu)
        sleep(2)
        XCTAssertTrue(day.exists)
    }
    /// The historians: a page from the cards and back, a journey on the drawing, and the way from the map's panel to the overview.
    func testHistorians() {
        let app=launch("historians")
        let card=app.buttons["cards herodotus"],name=app.staticTexts["historianName"]
        XCTAssertTrue(card.waitForExistence(timeout:30))
        remote.press(.down)
        remote.press(.right)
        remote.press(.select)
        XCTAssertTrue(name.waitForExistence(timeout:10))
        let first=name.label
        remote.press(.left)
        remote.press(.select)
        sleep(1)
        XCTAssertNotEqual(name.label,first)
        snapshot("The next historian")
        remote.press(.menu)
        sleep(1)
        XCTAssertFalse(name.exists)
        remote.press(.select)
        XCTAssertTrue(name.waitForExistence(timeout:10))
        remote.press(.select)
        XCTAssertTrue(app.buttons["Map"].waitForExistence(timeout:20))
        sleep(8)
        snapshot("A historian on the map")
        remote.press(.menu)
        XCTAssertTrue(name.waitForExistence(timeout:10))
    }
    /// The page of a historian from top to bottom: figures, the years told, books, places, journey, and who used whom.
    func testHistorianPage() {
        for (id,part) in [("livy","allPassages"),("herodotus","historianJourney")] {
            let app=launch("historians/"+id)
            XCTAssertTrue(app.staticTexts["historianName"].waitForExistence(timeout:30))
            XCTAssertTrue(app.otherElements["historianTiles"].exists || app.descendants(matching:.any)["historianTiles"].firstMatch.exists)
            XCTAssertTrue(app.descendants(matching:.any)[part].firstMatch.exists)
            remote.press(.down);sleep(1)
            for n in 1...7 {snapshot(id+" \(n)");remote.press(.down);usleep(500_000);if n>2 {remote.press(.down);sleep(1)}}
        }
    }
    func testHistoriansJourneys() {
        let app=launch("historians/journeys")
        XCTAssertTrue(app.buttons["follow herodotus"].waitForExistence(timeout:30))
        remote.press(.down)
        sleep(1)
        snapshot("A journey on the drawing")
        XCTAssertTrue(app.staticTexts["journeyStops"].exists)
        remote.press(.select)
        sleep(12)
        snapshot("Following the journey")
    }
    /// The navies: from the table of who sank whom to the ships, and one of them by name.
    func testNavies() {
        let app=launch("navies/who")
        let disc=app.buttons["sank de uk"]
        XCTAssertTrue(disc.waitForExistence(timeout:30))
        remote.press(.down)
        focus(disc,.left,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["allLost"].waitForExistence(timeout:10))
        for _ in 0..<4 {remote.press(.down)}
        let ship=app.staticTexts["lostShip"]
        XCTAssertTrue(ship.waitForExistence(timeout:5))
        snapshot("German ships sunk by Britain")
    }
    /// The armies: from a general to the battles in which he led, and the strength of another war.
    func testArmiesCompared() {
        let app=launch("armies/generals/napoleon")
        let general=app.buttons["general davout"]
        XCTAssertTrue(general.waitForExistence(timeout:30))
        focus(general,.down,in:app)
        snapshot("Generals of Napoleon")
        remote.press(.select)
        XCTAssertTrue(app.buttons["allLandBattles"].waitForExistence(timeout:10))
        XCTAssertTrue(app.buttons["land wagram"].exists || app.buttons["land austerlitz"].exists)
        snapshot("Battles of a general")
        let war=app.buttons["armyWar 1"]
        focus(war,.up,in:app)
        remote.press(.select)
        sleep(1)
        focus(app.buttons["armies strength"],.down,in:app)
        remote.press(.select)
        sleep(1)
        snapshot("Armies of the First World War")
    }
    /// The panel of the raids leads to these pages, and the air war plays there.
    func testCities() {
        let app=launch("cities/paris")
        let year=app.buttons.matching(NSPredicate(format:"label CONTAINS '1789'")).firstMatch
        XCTAssertTrue(year.waitForExistence(timeout:30))
        focus(year,.down,in:app)
        remote.press(.select)
        let title=app.staticTexts.matching(NSPredicate(format:"label BEGINSWITH 'Paris around 1789'")).firstMatch
        XCTAssertTrue(title.waitForExistence(timeout:10))
        sleep(6)
        XCTAssertFalse(app.staticTexts["The 3D view could not be opened."].exists)
        focus(app.buttons["Places"],.up,in:app)
        remote.press(.select)
        let sight=app.buttons["Notre-Dame"]
        XCTAssertTrue(sight.waitForExistence(timeout:10))
        focus(sight,.down,in:app)
        remote.press(.select)
        sleep(4)
        snapshot("Notre-Dame")
    }
    /// A castle with building stages is cut open, and a part of it is chosen in full screen.
    func testCastles() {
        let app=launch("castles/krak")
        let year=app.buttons.matching(NSPredicate(format:"label CONTAINS 'Baybars'")).firstMatch
        XCTAssertTrue(year.waitForExistence(timeout:30))
        XCTAssertTrue(app.staticTexts["The castle is being built…"].waitForNonExistence(timeout:40))
        XCTAssertFalse(app.staticTexts["The castle could not be built."].exists)
        focus(year,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label BEGINSWITH '1271'")).firstMatch.waitForExistence(timeout:10))
        let cut=app.buttons["Along the castle"]
        for _ in 0..<25 where !(cut.exists && cut.hasFocus) {remote.press(.down);usleep(250_000)}
        XCTAssertTrue(cut.exists && cut.hasFocus)
        remote.press(.select)
        sleep(3)
        snapshot("Krak cut open")
        remote.press(.select)
        focus(app.buttons["View"],.up,in:app)
        remote.press(.select)
        let full=app.buttons["Full screen"]
        XCTAssertTrue(full.waitForExistence(timeout:10))
        focus(full,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(full.waitForNonExistence(timeout:10))
        sleep(2)
        remote.press(.select)
        sleep(2)
        snapshot("Krak in full screen")
    }
    /// The Colossus was built beforehand and is there at once.
    func testWonders() {
        let app=launch("castles/colossus"),building=app.staticTexts["The castle is being built…"]
        XCTAssertTrue(app.buttons["Story"].waitForExistence(timeout:30))
        XCTAssertTrue(building.waitForNonExistence(timeout:20))
        XCTAssertFalse(app.staticTexts["The castle could not be built."].exists)
        sleep(3)
        snapshot("The Colossus of Rhodes")
    }
    /// A single palace stands among its neighbours, and its story leads to the ground plan on the map.
    func testCastlePlan() {
        let app=launch("castles/sanssouci",["-names","YES"])
        let story=app.buttons["Story"]
        XCTAssertTrue(story.waitForExistence(timeout:60))
        sleep(14)
        snapshot("Sanssouci with its neighbours")
        focus(story,.right,in:app)
        remote.press(.select)
        let plan=app.buttons["groundPlan"]
        for _ in 0..<14 where !(plan.exists && plan.hasFocus) {remote.press(.down)}
        XCTAssertTrue(plan.hasFocus)
        snapshot("The country around Sanssouci")
        remote.press(.select)
        XCTAssertTrue(app.buttons["Events"].waitForExistence(timeout:60))
        sleep(12)
        snapshot("The ground plan on the map")
        remote.press(.menu)
        XCTAssertTrue(plan.waitForExistence(timeout:30))
    }

    /// The start page offers the colour looks of the website. The choice stays after a new start.
    func testLooks() {
        func choose(_ presses:Int)->XCUIApplication {
            let app=launch("")
            let looks=app.buttons["looks"]
            XCTAssertTrue(looks.waitForExistence(timeout:30))
            focus(looks,.right,in:app)
            remote.press(.select)
            sleep(2)
            // The menu begins on its first row.
            for _ in 0..<presses {remote.press(.down)}
            remote.press(.select)
            sleep(3)
            return app
        }
        let app=choose(1)
        XCTAssertEqual(app.buttons["looks"].value as? String,"Orbiseum green")
        snapshot("Start page in green")
        app.terminate()
        let again=launch("")
        XCTAssertTrue(again.buttons["looks"].waitForExistence(timeout:30))
        XCTAssertEqual(again.buttons["looks"].value as? String,"Orbiseum green")
        again.terminate()
        XCTAssertEqual(choose(0).buttons["looks"].value as? String,"Terracotta")
        snapshot("Start page in terracotta")
    }
    /// Every result of the search has a page, and those of the newer museums open it.
    func testSearchLinks() {
        let app=launch("search/lost links")
        let lost=app.staticTexts["lost"]
        XCTAssertTrue(lost.waitForExistence(timeout:60))
        XCTAssertEqual(lost.label,"0 lost ")
        for (words,group,page) in [("fontane","writers","Theodor Fontane"),("gallbladder","biology","Gallbladder"),("euphronios","art","Euphronios")] {
            app.terminate()
            let app=launch("search/"+words)
            let row=app.buttons["found "+group].firstMatch
            XCTAssertTrue(row.waitForExistence(timeout:60),words)
            focus(row,.down,in:app)
            remote.press(.select)
            XCTAssertTrue(app.descendants(matching:.any).matching(NSPredicate(format:"label BEGINSWITH %@",page)).firstMatch.waitForExistence(timeout:20),words)
            snapshot("Search for "+words)
        }
    }
    /// All palaces of Potsdam in one landscape: one of them is chosen in the middle of the picture, and leads to its own page.
    func testPotsdam() {
        let app=launch("castles/potsdam",["-sight","2"])
        XCTAssertTrue(app.staticTexts["The castle is being built…"].waitForNonExistence(timeout:60))
        XCTAssertFalse(app.staticTexts["The castle could not be built."].exists)
        XCTAssertTrue(app.buttons["Overview"].exists)
        sleep(3)
        // Full screen, a press on the palace, and back beside it.
        remote.press(.right)
        remote.press(.select)
        sleep(1)
        remote.press(.down)
        remote.press(.select)
        sleep(2)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["New Palace"].firstMatch.waitForExistence(timeout:10))
        snapshot("The New Palace in the landscape")
        remote.press(.playPause)
        sleep(2)
        remote.press(.playPause)
        // Beside the picture, the card leads to the page of the palace, and its story back to the park.
        remote.press(.menu)
        let palace=app.buttons["palace"]
        XCTAssertTrue(palace.waitForExistence(timeout:10))
        focus(palace,.right,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["The castle is being built…"].waitForNonExistence(timeout:60))
        XCTAssertFalse(app.staticTexts["The castle could not be built."].exists)
        XCTAssertFalse(app.buttons["Overview"].exists)
        remote.press(.right);remote.press(.right);remote.press(.select)
        let park=app.buttons["same potsdam"]
        focus(park,.down,in:app)
        snapshot("The way back to the park")
        remote.press(.select)
        XCTAssertTrue(app.buttons["Overview"].waitForExistence(timeout:20))
    }
    /// The museum of castles: a part of a castle in its hall, and a castle on its table.
    func testCastleMuseum() {
        let app=launch("museum/castles"),first=app.buttons["exhibit harlech"].firstMatch
        XCTAssertTrue(first.waitForExistence(timeout:30))
        focus(first,.down,in:app)
        snapshot("Parts of a castle")
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["castlePart"].waitForExistence(timeout:30))
        XCTAssertEqual(app.staticTexts["castlePart"].label,"Gatehouse")
        XCTAssertTrue(app.staticTexts["The castle is being built…"].waitForNonExistence(timeout:40))
        sleep(3)
        snapshot("The gatehouse of Harlech")
        remote.press(.menu)
        XCTAssertTrue(first.waitForExistence(timeout:10))
        let hall=app.buttons["hall 4"]
        for _ in 0..<4 where !hall.hasFocus {remote.press(.up);usleep(300_000)}
        focus(hall,.right,in:app)
        remote.press(.select)
        sleep(2)
        snapshot("The great age of castles")
        remote.press(.down)
        sleep(1)
        remote.press(.down)
        sleep(1)
        snapshot("A castle on its table")
        remote.press(.select)
        XCTAssertTrue(app.buttons["Story"].waitForExistence(timeout:20))
        // A cut shows a part too.
        let cut=launch("castles/bodiam/building")
        XCTAssertEqual(cut.staticTexts["castlePart"].waitForExistence(timeout:30) ? cut.staticTexts["castlePart"].label:"","Building site")
    }
    /// The museums of countries: from a hall to an exhibit, the borders, and straight to a hall by a link.
    func testCountryMuseums() {
        let app=launch("museum/germany"),first=app.buttons["exhibit nebra"].firstMatch
        XCTAssertTrue(first.waitForExistence(timeout:30))
        focus(first,.down,in:app)
        snapshot("The first hall of German history")
        remote.press(.select)
        XCTAssertEqual(app.staticTexts["pieceName"].waitForExistence(timeout:20) ? app.staticTexts["pieceName"].label:"","Nebra sky disc")
        app.terminate()
        let borders=launch("museum/germany/borders"),year=borders.staticTexts["borderYear"]
        XCTAssertTrue(year.waitForExistence(timeout:30))
        XCTAssertEqual(year.label,"843")
        focus(borders.buttons["border 3"],.down,in:borders)
        XCTAssertEqual(year.label,"1200")
        snapshot("The borders of 1200")
        focus(borders.buttons["borderHall"],.up,in:borders)
        remote.press(.select)
        XCTAssertTrue(borders.buttons["hall 4"].waitForExistence(timeout:10))
        sleep(2)
        snapshot("From the borders to the hall")
        let there=borders.buttons.matching(NSPredicate(format:"label BEGINSWITH %@","Hildegard")).firstMatch
        XCTAssertTrue(there.exists)
        XCTAssertLessThan(there.frame.minY,1080)
        borders.terminate()
        // The way from the bench to the pyramid.
        let egypt=launch("museum/egypt/extra"),tomb=egypt.staticTexts["tombTitle"]
        XCTAssertTrue(tomb.waitForExistence(timeout:30))
        XCTAssertEqual(tomb.label,"A bench of brick")
        focus(egypt.buttons["nextTomb"],.down,in:egypt)
        remote.press(.select)
        sleep(1)
        XCTAssertEqual(tomb.label,"The parts of a mastaba")
        snapshot("The parts of a mastaba")
    }
    /// An inscription word by word, painted red, and the guide to reading.
    func testInscriptions() {
        let app=launch("piece/antiquity/mainz"),read=app.buttons["readStone"]
        XCTAssertTrue(read.waitForExistence(timeout:30))
        focus(read,.down,in:app)
        remote.press(.select)
        let next=app.buttons["wordNext"],whole=app.staticTexts["wordWhole"]
        XCTAssertTrue(next.waitForExistence(timeout:20))
        focus(next,.right,in:app)
        remote.press(.select);usleep(400_000)
        XCTAssertEqual(whole.label,"in")
        remote.press(.select);usleep(400_000)
        XCTAssertEqual(whole.label,"h(onorem)")
        remote.press(.right);usleep(400_000)
        focus(app.buttons["paintLetters"],.up,in:app)
        remote.press(.select)
        sleep(1)
        snapshot("Letters painted red")
        app.terminate()
        let guide=launch("museum/antiquity/extra"),title=guide.staticTexts["lessonTitle"]
        XCTAssertTrue(title.waitForExistence(timeout:30))
        focus(guide.buttons["nextLesson"],.down,in:guide)
        remote.press(.select)
        sleep(1)
        XCTAssertEqual(title.label,"Spell the letters")
        snapshot("Spell the letters")
    }
    /// The ground plan of a site: another stage, a part of it, and moving the sheet.
    func testSites() {
        let app=launch("site/olympia"),name=app.staticTexts["siteName"]
        XCTAssertTrue(name.waitForExistence(timeout:30))
        let zeus=app.buttons["part Temple of Zeus"]
        focus(zeus,.down,in:app)
        remote.press(.select)
        XCTAssertEqual(app.staticTexts["partName"].waitForExistence(timeout:10) ? app.staticTexts["partName"].label:"","Temple of Zeus")
        sleep(1)
        snapshot("The temple of Zeus on the plan")
        // The temple was not there yet in the first stage. The bar below the plan is one press away.
        remote.press(.right);usleep(400_000)
        focus(app.buttons["closer"],.right,in:app)
        focus(app.buttons["stage 7"],.right,in:app)
        focus(app.buttons["stage 1"],.left,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["partName"].waitForNonExistence(timeout:10))
        snapshot("Olympia at the beginning")
        focus(app.buttons["movePlan"],.left,in:app)
        remote.press(.select)
        sleep(1)
        remote.press(.right);remote.press(.up)
        sleep(1)
        snapshot("Moving the plan")
        remote.press(.menu)
        XCTAssertTrue(name.waitForExistence(timeout:10))
    }
    /// Two models at one scale: another view, another model, both changed for a pair with a rocket, and the page of one of them.
    func testCompare() {
        let app=launch("compare"),stage=app.otherElements["compareModels"],say=app.staticTexts["compareSay"]
        XCTAssertTrue(say.waitForExistence(timeout:60))
        XCTAssertTrue(say.label.contains("times as long as Trireme"),say.label)
        focus(app.buttons["look above"],.right,in:app)
        remote.press(.select)
        sleep(2)
        snapshot("Two ships from above")
        focus(app.buttons["turnBoth"],.right,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["turnBoth"].waitForNonExistence(timeout:10))
        for _ in 0..<3 {remote.press(.right);remote.press(.down)}
        remote.press(.select)
        sleep(2)
        snapshot("Two ships turned and closer")
        remote.press(.menu)
        XCTAssertTrue(app.buttons["turnBoth"].waitForExistence(timeout:10))
        focus(app.buttons["compare 0"],.down,in:app)
        remote.press(.select)
        let tile=app.buttons.matching(NSPredicate(format:"hasFocus == true")).firstMatch
        XCTAssertTrue(app.staticTexts["Choose the first model"].waitForExistence(timeout:10))
        sleep(2)
        snapshot("Choosing a model")
        if !tile.exists || app.textFields["search"].hasFocus {remote.press(.down);sleep(1)}
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["Choose the first model"].waitForNonExistence(timeout:10))
        XCTAssertTrue(reaches(stage,"1",60))
        XCTAssertFalse(say.label.contains("Trireme, Greek"),say.label)
        focus(app.buttons["pair rocket-saturnv yamato"],.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"identifier == 'compareSay' AND label CONTAINS 'Saturn V'")).firstMatch.waitForExistence(timeout:60))
        sleep(2)
        snapshot("A rocket and a battleship")
        focus(app.buttons["compareOpen rocket-saturnv"],.up,in:app)
        remote.press(.select)
        let model=app.staticTexts["spaceModelName"]
        XCTAssertTrue(model.waitForExistence(timeout:15))
        XCTAssertEqual(model.label,"Saturn V")
        let sound=app.descendants(matching:.any)["modelSound"]
        XCTAssertTrue(reaches(sound,"0",5))
        remote.press(.playPause)
        XCTAssertTrue(reaches(sound,"1",5))
        XCTAssertTrue(reaches(sound,"0",8))
    }
    /// Old maps of an ancient place: beside its plan, large, and laid over the plan.
    func testOldMaps() {
        let app=launch("site/giza"),map=app.buttons["siteMap"]
        XCTAssertTrue(app.staticTexts["siteName"].waitForExistence(timeout:30))
        focus(map,.down,in:app)
        remote.press(.select)
        let sheet=app.buttons["sheet giza-1908"],lay=app.buttons["lay giza-1908"]
        XCTAssertTrue(sheet.waitForExistence(timeout:60))
        sleep(2)
        snapshot("An old map beside the plan")
        focus(lay,.right,in:app)
        remote.press(.select)
        XCTAssertTrue(reaches(lay,"1",10))
        sleep(3)
        snapshot("An old map over the plan")
        focus(sheet,.up,in:app)
        remote.press(.select)
        XCTAssertTrue(sheet.waitForNonExistence(timeout:10) || !sheet.isHittable)
        sleep(2)
        snapshot("An old map in full")
        remote.press(.menu)
        XCTAssertTrue(sheet.waitForExistence(timeout:10))
    }
    /// Close up the arrows move along a model.
    func testCloseUp() {
        let app=launch("ships/iowa"),near=app.buttons["closeUp"]
        XCTAssertTrue(near.waitForExistence(timeout:30))
        XCTAssertTrue(reaches(app.otherElements["shipModel"],"1",60))
        focus(near,.right,in:app)
        remote.press(.select)
        XCTAssertTrue(near.waitForNonExistence(timeout:10))
        sleep(2)
        snapshot("Close to a ship")
        remote.press(.select)
        for _ in 0..<4 {remote.press(.right);usleep(300_000)}
        sleep(2)
        snapshot("Moved along the ship")
        remote.press(.menu)
        XCTAssertTrue(near.waitForExistence(timeout:10))
    }
    /// A city on its table in another year, and from there into its streets in that year.
    func testCityTables() {
        let app=launch("citytable/rome"),year=app.staticTexts["tableYear"]
        XCTAssertTrue(year.waitForExistence(timeout:30))
        let first=year.label,earlier=app.buttons["table 2"]
        focus(earlier,.left,in:app)
        remote.press(.select)
        sleep(1)
        XCTAssertNotEqual(year.label,first)
        let shown=year.label
        snapshot("Rome on its table")
        focus(app.buttons["flyCity"],.up,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label CONTAINS %@",shown)).firstMatch.waitForExistence(timeout:60))
        snapshot("Rome in 3D in the same year")
    }
    /// The leaders of the expeditions: found by a word, the statistics, and the page of a journey.
    func testLeaders() {
        let app=launch("leaders"),count=app.staticTexts["leaderCount"]
        XCTAssertTrue(count.waitForExistence(timeout:30))
        XCTAssertTrue(app.buttons["greeter darwin"].exists)
        let all=count.label
        focus(app.buttons["onlyTold"],.down,in:app)
        remote.press(.select)
        sleep(1)
        XCTAssertNotEqual(count.label,all)
        remote.press(.down)
        sleep(1)
        snapshot("Leaders with crew and supplies")
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["leaderName"].waitForExistence(timeout:20))
        app.terminate()
        let numbers=launch("leaders/numbers"),name=numbers.staticTexts["timeName"]
        XCTAssertTrue(numbers.buttons["timeLine"].waitForExistence(timeout:30))
        focus(numbers.buttons["timeLine"],.down,in:numbers)
        let first=numbers.buttons["timeLine"].label
        remote.press(.right);remote.press(.right)
        sleep(1)
        XCTAssertNotEqual(numbers.buttons["timeLine"].label,first)
        XCTAssertFalse(name.exists && name.label.isEmpty)
        snapshot("The line of time")
        for part in ["best","far","store","home","animals","finds"] {
            focus(numbers.buttons["numbers "+part],.up,in:numbers)
            remote.press(.select)
            sleep(1)
            snapshot("Numbers: "+part)
        }
        numbers.terminate()
        let page=launch("leader/franklin")
        XCTAssertEqual(page.staticTexts["leaderName"].waitForExistence(timeout:30) ? page.staticTexts["leaderName"].label:"","John Franklin")
        focus(page.buttons["followJourney"],.right,in:page)
        remote.press(.select)
        XCTAssertTrue(page.staticTexts["leaderName"].waitForNonExistence(timeout:20))
        sleep(4)
        snapshot("Franklin on the globe")
    }
    /// The gallery of the castles leads to each of them.
    func testCastleGallery() {
        let app=launch("models/castles")
        XCTAssertTrue(app.staticTexts["modelCount"].waitForExistence(timeout:30))
        let first=app.buttons.matching(NSPredicate(format:"label BEGINSWITH 'Krak des Chevaliers'")).firstMatch
        XCTAssertTrue(first.waitForExistence(timeout:20))
        focus(first,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["Glacis and towers"].waitForExistence(timeout:20))
        remote.press(.menu)
        XCTAssertTrue(app.staticTexts["modelCount"].waitForExistence(timeout:10))
    }
    /// Whether the picture of an element changes by itself. What it says of itself is not enough: an engine once ran on while its drawing stood still.
    private func moves(_ element:XCUIElement,line:UInt=#line) {
        let before=element.screenshot().pngRepresentation
        for _ in 0..<10 {
            usleep(500_000)
            if element.screenshot().pngRepresentation != before {return}
        }
        XCTFail("The picture stands still",line:line)
    }
    /// Every machine runs, and so does its diagram.
    func testMachinesMove() {
        for id in ["rocket","bessemer","dynamo","turbine","benz","diesel"] {
            let app=launch("engines/\(id)-engine",["-list","gauges"])
            let stage=app.otherElements["engineStage"]
            XCTAssertTrue(stage.waitForExistence(timeout:30),id)
            expectation(for:NSPredicate(format:"value BEGINSWITH 'runs'"),evaluatedWith:stage)
            waitForExpectations(timeout:30)
            moves(stage)
            moves(app.images["engineChart"].exists ? app.images["engineChart"]:app.descendants(matching:.any)["engineChart"].firstMatch)
        }
    }
    /// The machine of the button in focus runs on the start page.
    func testMachinesAtStart() {
        let app=launch()
        let entries=app.buttons.matching(identifier:"engines-entry")
        focus(entries.element(boundBy:1),.down,in:app)
        let cover=app.buttons["engines"]
        XCTAssertTrue(cover.waitForExistence(timeout:20))
        sleep(2)
        moves(cover)
        snapshot("The machines on the start page")
        // Back from its page, past the wall, it runs again.
        remote.press(.select)
        XCTAssertTrue(app.otherElements["engineStage"].waitForExistence(timeout:30))
        remote.press(.menu)
        XCTAssertTrue(app.buttons["engine watt-engine"].waitForExistence(timeout:10))
        sleep(1)
        remote.press(.menu)
        XCTAssertTrue(cover.waitForExistence(timeout:20))
        sleep(2)
        moves(cover)
    }
    func testEngines() {
        let app=launch("engines/watt-engine")
        let stage=app.otherElements["engineStage"]
        XCTAssertTrue(stage.waitForExistence(timeout:30))
        func shows(_ words:String,_ time:Double=15) {
            expectation(for:NSPredicate(format:"value BEGINSWITH %@",words),evaluatedWith:stage)
            waitForExpectations(timeout:time)
        }
        shows("runs 0 ",30)
        // The engine runs by itself, so the phase of its round changes.
        let phase=stage.value as? String ?? ""
        expectation(for:NSPredicate(format:"value != %@",phase),evaluatedWith:stage)
        waitForExpectations(timeout:20)
        let guide=app.buttons["engineGuide"]
        XCTAssertTrue(guide.hasFocus)
        snapshot("Watt's engine")
        moves(stage)
        remote.press(.right)
        remote.press(.select)
        shows("runs 1 ")
        // The tour leads on by itself.
        remote.press(.left)
        sleep(1)
        XCTAssertTrue(guide.hasFocus)
        remote.press(.select)
        shows("runs 2 ",60)
        remote.press(.select)
        focus(app.buttons["engineTab parts"],.up,in:app)
        remote.press(.select)
        let part=app.buttons["enginePart fire"]
        XCTAssertTrue(part.waitForExistence(timeout:10))
        focus(part,.down,in:app)
        remote.press(.select)
        shows("runs 2 fire ")
        snapshot("One part")
        // By hand the engine stands still and turns only when asked.
        focus(app.buttons["enginePlay"],.right,in:app)
        remote.press(.select)
        shows("rests 2 ")
        let load=app.staticTexts["engineLoad"],before=load.label
        focus(app.buttons["engineMore"],.right,in:app)
        remote.press(.select)
        expectation(for:NSPredicate(format:"label != %@",before),evaluatedWith:load)
        waitForExpectations(timeout:10)
        focus(app.buttons["engineFull"],.right,in:app)
        remote.press(.select)
        sleep(2)
        remote.press(.select)
        sleep(2)
        snapshot("The engine alone")
        remote.press(.menu)
        sleep(1)
        XCTAssertTrue(app.buttons["engineFull"].hasFocus)
        remote.press(.menu)
        // Below lies the wall, where the engines stand first.
        XCTAssertTrue(app.buttons["engine watt-engine"].waitForExistence(timeout:10))
        sleep(1)
        XCTAssertTrue(app.buttons["engine watt-engine"].hasFocus)
        snapshot("The wall with the engines")
    }
    /// The flight over the North Pole goes over the pack ice of spring.
    func testPackIce() {
        let app=launch("zeppelins/flights/pole1926")
        let fly=app.buttons["flyZeppelin"]
        XCTAssertTrue(fly.waitForExistence(timeout:30))
        sleep(3)
        snapshot("The Arctic in spring")
        remote.press(.select)
        expectation(for:NSPredicate(format:"value == 'flight follow'"),evaluatedWith:app.otherElements["zeppelinStage"])
        waitForExpectations(timeout:30)
        sleep(12)
        snapshot("Over the pack ice")
    }
    func testZeppelins() {
        let app=launch("zeppelins")
        let first=app.buttons["zeppelin first1900"]
        XCTAssertTrue(first.waitForExistence(timeout:30))
        focus(first,.down,in:app)
        remote.press(.select)
        let fly=app.buttons["flyZeppelin"]
        XCTAssertTrue(fly.waitForExistence(timeout:10))
        sleep(2)
        XCTAssertTrue(fly.hasFocus)
        remote.press(.select)
        let stage=app.otherElements["zeppelinStage"]
        expectation(for:NSPredicate(format:"value == 'flight follow'"),evaluatedWith:stage)
        waitForExpectations(timeout:30)
        XCTAssertTrue(app.staticTexts["zeppelinStop"].waitForExistence(timeout:10))
        // Holding changes where the picture is taken from.
        remote.press(.select,forDuration:1)
        expectation(for:NSPredicate(format:"value == 'flight side'"),evaluatedWith:stage)
        waitForExpectations(timeout:10)
        remote.press(.menu)
        sleep(2)
        let play=app.buttons["playZeppelin"]
        XCTAssertTrue(play.hasFocus)
        snapshot("The player below the globe")
        focus(app.buttons["camera high"],.down,in:app)
        remote.press(.select)
        expectation(for:NSPredicate(format:"value == 'flight high'"),evaluatedWith:stage)
        waitForExpectations(timeout:10)
        remote.press(.menu)
        sleep(2)
        XCTAssertTrue(first.hasFocus)
        focus(app.buttons["zeppelins ships"],.up,in:app)
        remote.press(.select)
        let ship=app.buttons["wall lz3"]
        XCTAssertTrue(ship.waitForExistence(timeout:10))
        focus(ship,.right,in:app)
        snapshot("The wall of airships")
        remote.press(.select)
        let model=app.otherElements["airshipModel"]
        XCTAssertTrue(model.waitForExistence(timeout:10))
        expectation(for:NSPredicate(format:"value == '1'"),evaluatedWith:model)
        waitForExpectations(timeout:30)
        remote.press(.select)
        sleep(2)
        remote.press(.right)
        sleep(2)
        snapshot("The airship alone")
        remote.press(.menu)
        sleep(2)
        XCTAssertTrue(app.buttons["turnAirship"].hasFocus)
        // The covering turns clear and shows the frame, and the propellers run with the sound of the engines.
        let look=app.buttons["lookInside"]
        focus(look,.left,in:app)
        remote.press(.select)
        expectation(for:NSPredicate(format:"value == '1'"),evaluatedWith:look)
        waitForExpectations(timeout:30)
        sleep(1)
        XCTAssertTrue(look.hasFocus)
        snapshot("Below the covering of the airship")
        remote.press(.select)
        expectation(for:NSPredicate(format:"value == '0'"),evaluatedWith:look)
        waitForExpectations(timeout:30)
        let engine=app.buttons["runMotor"]
        focus(engine,.left,in:app)
        remote.press(.select)
        sleep(3)
        XCTAssertEqual(engine.value as? String,"1")
        remote.press(.select)
        sleep(1)
        XCTAssertEqual(engine.value as? String,"0")
    }
    func testRaidsMap() {
        let app=launch("history",["-region","ĉ"])
        let map=app.buttons["Map"]
        XCTAssertTrue(map.waitForExistence(timeout:30))
        focus(map,.right,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["allRaids"].waitForExistence(timeout:20))
        let play=app.buttons["▶ Play the air war"]
        focus(play,.down,in:app)
        snapshot("The panel of the raids")
        remote.press(.select)
        sleep(12)
        snapshot("The air war plays")
    }
    /// The panel of the U-boats ends with the ships hit and the boats lost in each year of both wars, as bars.
    func testUboats() {
        let app=launch("history",["-region","ŭ"])
        let map=app.buttons["Map"]
        XCTAssertTrue(map.waitForExistence(timeout:30))
        focus(map,.right,in:app)
        remote.press(.select)
        sleep(6)
        for _ in 0..<36 {remote.press(.down)}
        let bars=app.otherElements.matching(identifier:"yearBars")
        for _ in 0..<20 where bars.count<4 || !bars.element(boundBy:3).isHittable {for _ in 0..<2 {remote.press(.down)}}
        XCTAssertTrue(bars.element(boundBy:3).isHittable)
        sleep(1)
        snapshot("U-boats in numbers")
    }
    func testOrders() {
        let app=launch("orders")
        let card=app.buttons["order armenians"].exists ? app.buttons["order armenians"]:app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'order '")).firstMatch
        XCTAssertTrue(card.waitForExistence(timeout:20))
        focus(app.buttons["orders tree"],.right,in:app)
        remote.press(.select)
        let row=app.buttons["tree benedictines"]
        XCTAssertTrue(row.waitForExistence(timeout:10))
        focus(row,.down,in:app)
        snapshot("Family tree of the orders")
        remote.press(.select)
        let name=app.staticTexts["orderName"]
        XCTAssertTrue(name.waitForExistence(timeout:10))
        XCTAssertEqual(name.label,"Benedictines")
        focus(app.buttons["nextOrder"],.left,in:app)
        remote.press(.select)
        sleep(1)
        XCTAssertNotEqual(name.label,"Benedictines")
        focus(app.buttons["orderMap"],.right,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["Show all orders"].waitForExistence(timeout:40) || app.buttons["Map"].exists)
        sleep(6)
        snapshot("One order on the map")
        remote.press(.menu)
        XCTAssertTrue(name.waitForExistence(timeout:10))
        remote.press(.menu)
        XCTAssertTrue(app.buttons["orders ways"].waitForExistence(timeout:10))
        XCTAssertFalse(name.exists)
    }

    /// The page of a work leads to its painting.
    func testPaintingFromWork() {
        let app=launch("art/works",["-work","friedrich-wanderer-above-the-sea-of-fog"])
        let paint=app.buttons["paint"]
        XCTAssertTrue(paint.waitForExistence(timeout:20))
        focus(paint,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["chapter"].waitForExistence(timeout:15))
        remote.press(.menu)
        XCTAssertTrue(paint.waitForExistence(timeout:10))
    }

    func testMusicians() {
        let app=launch("art/musician",["-person","bach"])
        let recording=app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'listen '")).firstMatch
        XCTAssertTrue(recording.waitForExistence(timeout:20))
        focus(recording,.down,in:app)
        remote.press(.select)
        sleep(1)
        XCTAssertEqual(recording.value as? String,"1")
        XCTAssertTrue(app.staticTexts["Stations"].firstMatch.exists)
        snapshot("A musician")
        remote.press(.select)
        sleep(1)
        XCTAssertEqual(recording.value as? String,"0")
        let place=app.buttons.matching(identifier:"Show on the map").firstMatch
        focus(place,.down,in:app)
        remote.press(.select)
        // The event shows the musician with the credit and leads back to the section.
        let link=app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'art person '")).firstMatch
        XCTAssertTrue(link.waitForExistence(timeout:30))
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label BEGINSWITH 'Picture: '")).firstMatch.exists)
        snapshot("A piece of music on the map")
    }

    /// Works of art stay out of the other themes until their switch is on.
    func testArtOnTheMap() {
        let app=launch("history",["-region","5"])
        // The list builds its lines only when they come into view.
        focus(app.buttons["Art and music"],.down,in:app)
        let count=app.staticTexts.matching(NSPredicate(format:"label CONTAINS ' events · '")).firstMatch
        XCTAssertTrue(count.waitForExistence(timeout:30))
        func events()->Int {Int(count.label.components(separatedBy:" events").first?.filter(\.isNumber) ?? "") ?? 0}
        let before=events()
        remote.press(.select)
        sleep(1)
        XCTAssertGreaterThan(events(),before)
        snapshot("Art in the Renaissance")
    }

    /// The people around Goethe beside their map.
    func testWeimar() {
        let app=launch("history",["-region","ŵ"])
        XCTAssertTrue(app.buttons["Map"].waitForExistence(timeout:30))
        sleep(6)
        focus(app.buttons["Map"],.right,in:app)
        remote.press(.select)
        sleep(2)
        snapshot("People around Goethe")
        let person=app.buttons["Schiller"].firstMatch
        focus(person,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["Friedrich Schiller"].waitForExistence(timeout:10))
        sleep(2)
        snapshot("Friedrich Schiller")
        XCTAssertFalse(app.buttons["Events"].hasFocus)
        remote.press(.down)
        sleep(1)
        snapshot("Below Schiller")
        XCTAssertTrue(app.staticTexts["Met"].exists)
    }

    /// The coloured groups of the start page.
    func testStartGroups() {
        let app=launch()
        let tab=app.buttons.matching(NSPredicate(format:"identifier == 'history-tab' AND label BEGINSWITH 'Middle Ages'")).firstMatch
        // The groups stand lower than the picture, beside which the way down goes on to the next section.
        focus(app.buttons["history"],.down,in:app)
        remote.press(.right);usleep(400_000)
        focus(tab,.down,in:app)
        remote.press(.select)
        let entry=app.buttons.matching(NSPredicate(format:"identifier == 'history-entry' AND label BEGINSWITH 'Viking'")).firstMatch
        XCTAssertTrue(entry.waitForExistence(timeout:5))
        snapshot("Themes of the Middle Ages")
        let journeys=app.buttons.matching(NSPredicate(format:"identifier == 'expeditions-tab'")).firstMatch
        // The stories and the museums lie between them.
        focus(journeys,.down,in:app,steps:60)
        snapshot("Groups of expeditions")
        let journey=app.buttons.matching(NSPredicate(format:"identifier == 'expeditions-entry'")).element(boundBy:12)
        focus(journey,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["Pause"].waitForExistence(timeout:30),"The journey does not play")
        sleep(2)
        snapshot("A journey from the start page")
    }

    /// The wall of inventions opens from the list of events, filters by period, leads on to the next one and to the map.
    func testInventionWall() {
        let app=launch("history",["-region","9"])
        let browse=app.buttons["Inventions, inventors, specials"]
        XCTAssertTrue(app.buttons["Map"].waitForExistence(timeout:20))
        // It lies below the filters and is made as it comes into sight.
        focus(browse,.down,in:app,steps:90)
        remote.press(.select)
        let first=app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'invention '")).firstMatch
        XCTAssertTrue(first.waitForExistence(timeout:20))
        sleep(2)
        snapshot("Inventions")
        focus(app.buttons["1700–1799"],.down,in:app)
        remote.press(.select)
        sleep(2)
        // Past the row of the halls.
        remote.press(.down)
        sleep(1)
        remote.press(.down)
        sleep(1)
        XCTAssertTrue(app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'invention ' AND hasFocus == true")).firstMatch.exists)
        snapshot("Inventions of a period")
        remote.press(.select)
        XCTAssertTrue(app.buttons["Show on the map"].waitForExistence(timeout:5))
        sleep(1)
        let place=app.staticTexts.matching(NSPredicate(format:"label MATCHES '[0-9]+ / [0-9]+'")).firstMatch,before=place.label
        focus(app.buttons["nextInvention"],.up,in:app)
        remote.press(.select)
        sleep(1)
        XCTAssertNotEqual(place.label,before)
        snapshot("One invention")
        remote.press(.menu)
        sleep(1)
        XCTAssertTrue(app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'invention ' AND hasFocus == true")).firstMatch.exists,"The wall has lost its place")
        remote.press(.select)
        XCTAssertTrue(app.buttons["Show on the map"].waitForExistence(timeout:5))
        sleep(1)
        focus(app.buttons["Show on the map"],.right,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["Close"].waitForExistence(timeout:10))
        sleep(2)
        snapshot("Invention on the map")
    }

    /// From the start page, the map opens above the wall, and Back leads to the wall again.
    /// From the wall of the inventors to a life, an invention, a linked person, back, and to the map.
    func testInventors() {
        let app=launch("inventions/inventors")
        let first=app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'inventor '")).firstMatch
        XCTAssertTrue(first.waitForExistence(timeout:20))
        sleep(2)
        snapshot("Inventors")
        focus(first,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["Stations"].waitForExistence(timeout:10))
        sleep(1)
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label BEGINSWITH 'Picture: ' AND label CONTAINS 'Wikimedia Commons'")).firstMatch.exists)
        snapshot("One inventor")
        let entry=app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'life '")).firstMatch
        focus(entry,.down,in:app)
        remote.press(.select)
        sleep(2)
        XCTAssertFalse(app.staticTexts["Stations"].exists)
        snapshot("An invention of an inventor")
        remote.press(.menu)
        XCTAssertTrue(app.staticTexts["Stations"].waitForExistence(timeout:10))
        sleep(1)
        focus(app.buttons["showOnMap"],.up,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["Full screen"].waitForExistence(timeout:15))
        sleep(8)
        snapshot("An inventor on the map")
        remote.press(.menu)
        XCTAssertTrue(app.buttons["showOnMap"].waitForExistence(timeout:10))
    }

    /// The card of an invention shows its inventor. A press leaves only the inventor's own events on the map.
    func testInventorOfAnEvent() {
        let app=launch("history",["-region","ŝ","-event","1893 Diesel engine"])
        let person=app.buttons["inventor diesel"]
        XCTAssertTrue(person.waitForExistence(timeout:20))
        sleep(3)
        XCTAssertTrue(app.staticTexts["How it works"].firstMatch.exists)
        snapshot("Card with an inventor")
        focus(person,.right,in:app)
        remote.press(.select)
        sleep(6)
        snapshot("Only one inventor")
        XCTAssertFalse(person.exists)
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label BEGINSWITH '1858 CE'")).firstMatch.exists)
    }

    /// The museum of ships and vehicles: from the lobby into a wing, to a model in a drawer, and back to it.
    func testShipHalls() {
        let app=launch("ships",["-shipHalls","YES"])
        let enter=app.buttons["enter ships"]
        XCTAssertTrue(enter.waitForExistence(timeout:30))
        sleep(2)
        snapshot("Lobby of the ships")
        focus(enter,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(enter.waitForNonExistence(timeout:10))
        focus(app.buttons["hall 5"],.down,in:app)
        remote.press(.select)
        sleep(2)
        let drawer=app.buttons["drawer 5 1"]
        focus(drawer,.down,in:app)
        remote.press(.select)
        sleep(1)
        remote.press(.down)
        sleep(1)
        let chosen=app.buttons.matching(NSPredicate(format:"hasFocus == true")).firstMatch,ship=chosen.identifier
        XCTAssertNotNil(ship.range(of:"-"),"No ship in the drawer has the focus: "+ship)
        snapshot("A drawer")
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["shipName"].waitForExistence(timeout:10))
        remote.press(.menu)
        XCTAssertTrue(drawer.waitForExistence(timeout:10))
        sleep(1)
        XCTAssertTrue(app.buttons[ship].hasFocus,"The hall does not stand where it was")
    }

    /// Every museum has a picture on the start page, which leads into it.
    func testMuseumsAtStart() {
        let app=launch()
        let card=app.buttons["museum castles"]
        // The cards are made as they come into sight.
        for _ in 0..<30 where !(card.exists && card.isHittable) {remote.press(.down);sleep(1)}
        focus(card,.down,in:app)
        sleep(1)
        snapshot("Museums on the start page")
        remote.press(.select)
        XCTAssertTrue(app.buttons["gallery"].waitForExistence(timeout:20))
        sleep(1)
        snapshot("Entrance of the castles")
    }

    /// The register of ships: the wall, a ship on her stand, turning her, the next ship and the way to a voyage and back.
    func testShips() {
        let app=launch("ships",["-shipHalls","NO"])
        let period=app.buttons["ships discovery"]
        XCTAssertTrue(period.waitForExistence(timeout:30))
        focus(period,.down,in:app)
        remote.press(.select)
        sleep(1)
        focus(app.buttons["all sail"],.down,in:app)
        remote.press(.select)
        let ship=app.buttons["santamaria"]
        XCTAssertTrue(ship.waitForExistence(timeout:10))
        sleep(1)
        snapshot("Wall of ships")
        focus(ship,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["Santa María"].firstMatch.waitForExistence(timeout:10))
        let turn=app.buttons["turnShip"]
        focus(turn,.right,in:app)
        sleep(4)
        snapshot("A ship on her stand")
        remote.press(.select)
        for _ in 0..<4 {remote.press(.right)}
        remote.press(.select)
        sleep(2)
        XCTAssertFalse(turn.exists)
        snapshot("Turned and closer")
        remote.press(.menu)
        XCTAssertTrue(turn.waitForExistence(timeout:10))
        focus(app.buttons["voyage columbus"],.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label CONTAINS 'Atlantic'")).firstMatch.waitForExistence(timeout:20))
        sleep(3)
        snapshot("Her voyage")
        remote.press(.menu)
        XCTAssertTrue(turn.waitForExistence(timeout:15))
        focus(app.buttons["allShips"],.up,in:app)
        remote.press(.select)
        XCTAssertTrue(period.waitForExistence(timeout:10))
        sleep(1)
        XCTAssertTrue(ship.hasFocus,"The wall does not stand where it was")
    }
    /// The guns in colour: the ships of one band only, the order by guns, and the guns of a ship deck by deck.
    func testShipGuns() {
        let app=launch("ships/order/guns")
        let first=app.buttons["guns sail6"]
        XCTAssertTrue(first.waitForExistence(timeout:30))
        let heading=app.staticTexts.matching(NSPredicate(format:"label BEGINSWITH 'Guns under sail: 100'")).firstMatch
        XCTAssertTrue(heading.waitForExistence(timeout:10))
        focus(first,.down,in:app)
        focus(app.buttons["guns sail5"],.right,in:app)
        remote.press(.select)
        XCTAssertTrue(heading.waitForNonExistence(timeout:10))
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label BEGINSWITH 'Guns under sail: 80'")).firstMatch.exists)
        sleep(2)
        snapshot("Ships of 80 to 99 guns")
        remote.press(.select)
        XCTAssertTrue(heading.waitForExistence(timeout:10))
        app.terminate()
        for ship in ["vasa","bismarck"] {
            let app=launch("ships/"+ship)
            let last=app.descendants(matching:.any)["shipGuns"].firstMatch
            XCTAssertTrue(app.buttons["turnShip"].waitForExistence(timeout:30))
            XCTAssertTrue(app.descendants(matching:.any)["gunTotal"].firstMatch.waitForExistence(timeout:10))
            focus(app.buttons["shipDetail"],.down,in:app)
            for _ in 0..<3 where last.frame.minY>500 {remote.press(.down);sleep(1)}
            sleep(2)
            snapshot("The guns of "+ship)
            app.terminate()
        }
    }
    /// The register also holds tanks, guns and soldiers: a part of it, a unit on her base and one of the same time.
    func testArmies() {
        let app=launch("ships",["-shipHalls","NO"])
        let units=app.buttons["part units"]
        XCTAssertTrue(units.waitForExistence(timeout:30))
        focus(app.buttons["part all"],.up,in:app)
        focus(units,.right,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["hoplite-athens"].waitForExistence(timeout:10))
        XCTAssertFalse(app.buttons["santamaria"].exists)
        sleep(1)
        snapshot("Soldiers")
        focus(app.buttons["hoplite-athens"],.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["Athenian hoplite"].firstMatch.waitForExistence(timeout:10))
        let model=app.descendants(matching:.any)["shipModel"]
        for _ in 0..<20 where model.value as? String != "1" {sleep(1)}
        XCTAssertEqual(model.value as? String,"1","The model does not stand")
        sleep(2)
        snapshot("A unit on its base")
        focus(app.buttons["near hoplite-sparta"],.down,in:app)
        snapshot("Of the same time")
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["Spartan hoplite"].firstMatch.waitForExistence(timeout:10))
    }
    /// Early aviation: an aircraft to turn, an airline that flew it and the way back.
    func testAviation() {
        let app=launch("aviation")
        let wright=app.buttons["craft wright"]
        XCTAssertTrue(wright.waitForExistence(timeout:30))
        sleep(1)
        snapshot("Aircraft")
        focus(app.buttons["craft lilienthal"],.down,in:app)
        focus(wright,.right,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["aviationName"].waitForExistence(timeout:10))
        let model=app.descendants(matching:.any)["craftModel"]
        for _ in 0..<20 where model.value as? String != "1" {sleep(1)}
        XCTAssertEqual(model.value as? String,"1","The model does not stand")
        sleep(2)
        snapshot("Wright Flyer")
        focus(app.buttons["to wright"],.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["firmOnMap"].waitForExistence(timeout:10))
        remote.press(.menu)
        let makers=app.buttons["aviation makers"]
        XCTAssertTrue(makers.waitForExistence(timeout:10))
        for _ in 0..<3 {remote.press(.up);usleep(400_000)}
        focus(app.buttons["aviationMap"],.right,in:app)
        focus(makers,.left,in:app)
        snapshot("Makers")
        // The map leads back to the pages.
        focus(app.buttons["aviationMap"],.right,in:app)
        remote.press(.select)
        let map=app.buttons["Map"]
        XCTAssertTrue(map.waitForExistence(timeout:30))
        focus(map,.right,in:app)
        remote.press(.select)
        let pages=app.buttons["Airlines"].firstMatch
        XCTAssertTrue(pages.waitForExistence(timeout:30),"The map has no buttons for the pages")
        focus(pages,.down,in:app)
        sleep(2)
        snapshot("Early aviation on the map")
        remote.press(.select)
        XCTAssertTrue(app.buttons["firm klm"].waitForExistence(timeout:15),"The map does not open the airlines")
    }
    /// A pioneer leads to the aircraft, and that leads to the flight on the globe.
    func testPioneers() {
        let app=launch("aviation/pioneers")
        let wrights=app.buttons["firm wrights"]
        XCTAssertTrue(wrights.waitForExistence(timeout:30))
        snapshot("Pioneers")
        focus(app.buttons["firm lilienthal-otto"],.down,in:app)
        focus(wrights,.right,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["aviationName"].waitForExistence(timeout:10))
        focus(app.buttons["own wright"],.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["to wrights"].waitForExistence(timeout:10),"The aircraft does not name its pilots")
        app.terminate()
        let page=launch("aviation/pioneers/lindbergh")
        XCTAssertTrue(page.buttons["craftTrip"].waitForExistence(timeout:30))
        sleep(1)
        snapshot("Lindbergh")
        focus(page.buttons["craftTrip"],.down,in:page)
        remote.press(.select)
        XCTAssertTrue(page.staticTexts.matching(NSPredicate(format:"label CONTAINS 'Lindbergh'")).firstMatch.waitForExistence(timeout:30))
        sleep(4)
        snapshot("The flight to Paris")
    }
    /// All models: the aircraft from their group, a model on its own page and the way back to all kinds.
    func testModels() {
        let app=launch("models")
        let all=app.buttons["all planes"]
        XCTAssertTrue(app.staticTexts["modelCount"].waitForExistence(timeout:30))
        for _ in 0..<14 where !all.exists {remote.press(.down);usleep(400_000)}
        focus(all,.down,in:app)
        snapshot("Groups of models")
        remote.press(.select)
        let plane=app.buttons.matching(NSPredicate(format:"identifier CONTAINS 'air-eindecker'")).firstMatch
        XCTAssertTrue(plane.waitForExistence(timeout:10))
        sleep(1)
        XCTAssertTrue(plane.hasFocus,"The first of the group does not have the focus")
        XCTAssertGreaterThan(plane.frame.minY,app.frame.height*0.1,"The first of the group is above the page")
        remote.press(.select)
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label CONTAINS 'Fokker E.III'")).firstMatch.waitForExistence(timeout:20))
        sleep(4)
        snapshot("An aircraft from the overview")
        // Back leads by way of the register.
        remote.press(.menu)
        XCTAssertTrue(app.staticTexts["Ships, aircraft and armies"].waitForExistence(timeout:15))
        remote.press(.menu)
        XCTAssertTrue(plane.waitForExistence(timeout:15))
        remote.press(.menu)
        XCTAssertTrue(app.buttons["all ships"].waitForExistence(timeout:10),"Back does not lead to all kinds")
    }
    /// The events and themes of a ship lead to the map.
    func testShipEvents() {
        let app=launch("ships/bismarck")
        let event=app.buttons["shipEvent"].firstMatch
        XCTAssertTrue(app.buttons["turnShip"].waitForExistence(timeout:30))
        for _ in 0..<40 where !event.hasFocus {remote.press(.down);usleep(350_000)}
        XCTAssertTrue(event.hasFocus)
        sleep(1)
        snapshot("Events and themes of a ship")
        remote.press(.select)
        XCTAssertTrue(app.buttons["Full screen"].waitForExistence(timeout:25))
        sleep(6)
        // On the map of its own theme, not on the one of all times.
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label BEGINSWITH '1937'")).firstMatch.exists)
        snapshot("An event of the ship on the map")
        remote.press(.menu)
        XCTAssertTrue(event.waitForExistence(timeout:15))
        let theme=app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'shipTheme'")).firstMatch
        focus(theme,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["Full screen"].waitForExistence(timeout:25))
    }
    /// Cook's Resolution in detail: another sheet, a part from the list, the moving cut and the full screen.
    func testResolution() {
        let app=launch("ships/detail",["-shipHalls","NO"])
        XCTAssertTrue(app.staticTexts["resolution"].waitForExistence(timeout:30))
        focus(app.buttons["sheet cross"],.right,in:app)
        remote.press(.select)
        let place=app.staticTexts.matching(NSPredicate(format:"label CONTAINS 'feet from the after end'")).firstMatch
        XCTAssertTrue(place.waitForExistence(timeout:10))
        let before=place.label
        remote.press(.playPause)
        sleep(2)
        remote.press(.playPause)
        XCTAssertNotEqual(place.label,before,"The cut does not move")
        snapshot("Moving cross-section")
        let keel=app.buttons["part keel"]
        focus(app.buttons["resolution tab 0"],.down,in:app)
        focus(keel,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["partName"].waitForExistence(timeout:5))
        snapshot("A part of the ship")
        let full=app.buttons["sheetFull"]
        focus(full,.up,in:app)
        remote.press(.select)
        sleep(1)
        XCTAssertFalse(full.exists)
        remote.press(.down)
        sleep(1)
        remote.press(.select)
        remote.press(.select)
        sleep(2)
        snapshot("Full screen and closer")
        remote.press(.menu)
        XCTAssertTrue(full.waitForExistence(timeout:10))
        remote.press(.menu)
        XCTAssertTrue(app.buttons["ships discovery"].waitForExistence(timeout:10))
        snapshot("Wall with the special")
    }
    /// HMS Victory in detail from the register: a deck, the pen drawing, her second state and back to the wall.
    func testVictory() {
        let app=launch("ships",["-penDrawing","NO","-shipHalls","NO"])
        let special=app.buttons["shipSpecial victory-1795"]
        XCTAssertTrue(app.buttons["part all"].waitForExistence(timeout:30))
        // The large drawings stand below the filters, at first below the screen.
        focus(special,.down,in:app)
        remote.press(.select)
        let deck=app.buttons["sheet middle"]
        XCTAssertTrue(deck.waitForExistence(timeout:20))
        focus(deck,.right,in:app)
        remote.press(.select)
        sleep(2)
        snapshot("Middle gun deck")
        focus(app.buttons["sheet side"],.left,in:app)
        remote.press(.select)
        focus(app.buttons["banks"],.down,in:app)
        remote.press(.select)
        focus(app.buttons["pen"],.right,in:app)
        remote.press(.select)
        sleep(3)
        snapshot("Victory in 1765 as a pen drawing")
        remote.press(.menu)
        XCTAssertTrue(special.waitForExistence(timeout:10))
    }
    /// The search of the start page finds more than events, and each group leads to its own page.
    func testSearch() {
        var app=launch("search/bismarck")
        let battle=app.buttons["found battles"].firstMatch
        XCTAssertTrue(battle.waitForExistence(timeout:20))
        for group in ["themes","events"] {XCTAssertTrue(app.buttons["found "+group].firstMatch.exists)}
        focus(battle,.down,in:app)
        // The ships lie below the screen until the list moves.
        XCTAssertTrue(app.buttons["found models"].firstMatch.waitForExistence(timeout:5))
        remote.press(.select)
        XCTAssertTrue(app.buttons["Phases"].waitForExistence(timeout:30))
        remote.press(.menu)
        focus(app.buttons["all events"],.up,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["Full screen"].waitForExistence(timeout:20))
        snapshot("All events found")
        app=launch("search/qqqq")
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label BEGINSWITH 'Nothing found'")).firstMatch.waitForExistence(timeout:20))
    }

    /// The hunt for the Bismarck and the battles of a ship open from her page.
    func testShipLinks() {
        var app=launch("ships/bismarck")
        focus(app.buttons["shipDays"],.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["Full screen"].waitForExistence(timeout:20))
        sleep(4)
        snapshot("The hunt from the page of the ship")
        // The loss of the Hood leads to its scene in 3D.
        let hunt=app.buttons["Follow the hunt"],next=app.buttons["Next"]
        focus(hunt,.right,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["Back to the timeline"].waitForExistence(timeout:20))
        focus(next,.down,in:app)
        for _ in 0..<8 where !app.buttons["huntScene"].exists {remote.press(.select);sleep(1)}
        focus(app.buttons["huntScene"],.right,in:app)
        snapshot("The way to the scene")
        remote.press(.select)
        XCTAssertTrue(app.buttons["Phases"].waitForExistence(timeout:30))
        sleep(3)
        snapshot("The scene of the moment")
        app=launch("ships/victory-1795")
        focus(app.buttons["battle trafalgar"],.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["Phases"].waitForExistence(timeout:30))
        snapshot("Her battle")
    }

    /// The specials on steam, diesel and rockets: a page with its drawing, the way to the inventor and back, and the map.
    func testSpecials() {
        let app=launch("inventions/specials")
        let first=app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'machine '")).firstMatch
        XCTAssertTrue(app.staticTexts["Machines at work"].waitForExistence(timeout:20))
        sleep(2)
        snapshot("Specials")
        // The running machines stand above the drawings, which are made as they come into sight.
        for _ in 0..<5 where !first.exists {remote.press(.down);usleep(600_000)}
        XCTAssertTrue(first.waitForExistence(timeout:5))
        focus(first,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label BEGINSWITH 'Later engraving'")).firstMatch.waitForExistence(timeout:10))
        sleep(1)
        snapshot("One machine")
        focus(app.buttons["showOnMap"],.right,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["Full screen"].waitForExistence(timeout:15))
        let drawing=app.buttons["machine"]
        XCTAssertTrue(drawing.waitForExistence(timeout:10),"The card has no way to the drawing")
        sleep(3)
        snapshot("A machine on the map")
        // Into the card first, for its button can lie below the visible part.
        for _ in 0..<6 where !app.buttons["Close"].hasFocus && !drawing.hasFocus {remote.press(.right);usleep(400_000)}
        focus(drawing,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label BEGINSWITH 'Later engraving'")).firstMatch.waitForExistence(timeout:10))
    }
    /// The arrows and oars of the sea battles before the age of sail.
    func testGalleys() {
        let app=launch("battles/salamis",["-phase","4.7","-pro","YES"])
        XCTAssertTrue(app.staticTexts["Salamis"].waitForExistence(timeout:30))
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label CONTAINS '480 BC'")).firstMatch.exists)
        sleep(8)
        snapshot("Salamis")
        XCTAssertTrue(app.buttons["Phases"].exists)
    }
    func testFairs() {
        let app=launch("inventions/fairs")
        let first=app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'fair '")).firstMatch
        XCTAssertTrue(first.waitForExistence(timeout:20))
        sleep(2)
        snapshot("Fairs")
        focus(first,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label CONTAINS '1 May 1851'")).firstMatch.waitForExistence(timeout:10))
        sleep(1)
        snapshot("One fair")
        focus(app.buttons["showOnMap"],.right,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["Full screen"].waitForExistence(timeout:15))
        sleep(4)
        snapshot("A fair on the map")
    }

    func testInventionsFromStart() {
        let app=launch("inventions")
        let first=app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'invention '")).firstMatch
        XCTAssertTrue(first.waitForExistence(timeout:20))
        focus(first,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["Show on the map"].waitForExistence(timeout:5))
        sleep(1)
        focus(app.buttons["Show on the map"],.right,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["Full screen"].waitForExistence(timeout:15))
        sleep(3)
        snapshot("From the start page")
        remote.press(.menu)
        XCTAssertTrue(app.buttons["Show on the map"].waitForExistence(timeout:5))
    }

    /// The remote walks through a family tree, also to people who do not stand straight ahead, into the card and back.
    func testFamilyTree() {
        let app=launch("genealogy/england",["-person","Q38370"])
        func box(_ name:String)->XCUIElement {app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'person ' AND label BEGINSWITH %@",name)).firstMatch}
        func arrive(_ name:String,line:UInt=#line) {
            sleep(1)
            let own=app.buttons.matching(NSPredicate(format:"hasFocus == true")).firstMatch
            XCTAssertTrue(own.exists && own.label.hasPrefix(name),"The focus is on \(own.exists ? own.label:"nothing"), not on \(name)",line:line)
        }
        XCTAssertTrue(box("Henry VIII").waitForExistence(timeout:20))
        arrive("Henry VIII")
        remote.press(.down);arrive("Mary I")
        remote.press(.right);arrive("Elizabeth I")
        remote.press(.up);arrive("Henry VIII")
        // The father stands far to the side.
        remote.press(.up);arrive("Henry VII")
        remote.press(.down);sleep(1)
        snapshot("Family tree")
        // The box names his wives and lovers with the number of their children.
        XCTAssertTrue(box("Henry VIII").label.contains("in marriage"),box("Henry VIII").label)
        remote.press(.select)
        sleep(1)
        XCTAssertTrue(app.buttons["family"].hasFocus)
        remote.press(.menu);sleep(1)
        XCTAssertTrue(app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'person ' AND hasFocus == true")).firstMatch.exists,"Back did not lead to the tree")
        remote.press(.select);sleep(1)
        remote.press(.select);sleep(2)
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label BEGINSWITH 'Family of '")).firstMatch.exists)
        XCTAssertTrue(app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'person ' AND hasFocus == true")).firstMatch.exists)
        snapshot("Family")
        // It is the family of his sister Mary, who had no children with the king of France.
        XCTAssertTrue(box("Louis XII").label.contains("no children known"),box("Louis XII").label)
        remote.press(.menu);sleep(2)
        XCTAssertTrue(app.staticTexts["Rulers of England"].exists)
        // The list names the rulers of another year.
        let row=app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'ruler '")).firstMatch,before=row.label
        for _ in 0..<12 where !app.buttons["100 years"].hasFocus && !row.hasFocus {remote.press(.left);usleep(400_000)}
        focus(app.buttons["100 years"],.up,in:app)
        remote.press(.select);sleep(1)
        XCTAssertNotEqual(row.label,before)
        focus(row,.down,in:app)
        remote.press(.select);sleep(2)
        XCTAssertTrue(app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'person ' AND hasFocus == true")).firstMatch.exists)
        snapshot("Ruler of another year")
    }
    /// A story moves from step to step, lets people look around and leads on at its end.
    func testStories() {
        let app=launch("story/bismarck/2")
        let step=app.staticTexts["storyStep"],play=app.buttons["storyPlay"]
        XCTAssertTrue(step.waitForExistence(timeout:20))
        XCTAssertEqual(step.label,"Out of the Baltic")
        sleep(1)
        XCTAssertTrue(play.hasFocus)
        remote.press(.select);sleep(1)
        XCTAssertEqual(play.label,"Play on")
        focus(app.buttons["storyNext"],.right,in:app)
        // The ships sail on to the next moment on the same map.
        remote.press(.select);sleep(1)
        XCTAssertEqual(step.label,"A picture from the air")
        remote.press(.select);sleep(4)
        XCTAssertEqual(step.label,"The pride of the navy")
        XCTAssertTrue(app.descendants(matching:.any)["storyShip"].exists)
        snapshot("A ship in a story")
        focus(app.buttons["storyAround"],.right,in:app)
        remote.press(.select);sleep(3)
        XCTAssertTrue(app.staticTexts["shipName"].waitForExistence(timeout:10))
        for _ in 0..<3 where !step.exists {remote.press(.menu);sleep(2)}
        XCTAssertEqual(step.label,"The pride of the navy")
        XCTAssertEqual(play.label,"Play on")
    }
    func testStoryEnd() {
        let app=launch("story/augustus/13")
        let step=app.staticTexts["storyStep"]
        XCTAssertTrue(step.waitForExistence(timeout:20))
        focus(app.buttons["storyNext"],.right,in:app)
        remote.press(.select);sleep(1);remote.press(.select);sleep(4)
        XCTAssertEqual(step.label,"A city of marble")
        snapshot("The last step")
        XCTAssertTrue(app.buttons["storyFollowing"].hasFocus)
        remote.press(.select);sleep(3)
        XCTAssertEqual(step.label,"The ship")
        // By itself the story moves on.
        let next=app.staticTexts.matching(NSPredicate(format:"identifier == 'storyStep' AND label == 'Out of the Baltic'")).firstMatch
        XCTAssertTrue(next.waitForExistence(timeout:45))
        snapshot("The next story")
    }
    /// Lovers and their children stand apart from the marriages, and the card counts all children.
    func testLovers() {
        let app=launch("genealogy",["-person","Q38370"])
        func box(_ name:String)->XCUIElement {app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'person ' AND label BEGINSWITH %@",name)).firstMatch}
        XCTAssertTrue(box("Elizabeth Blount").waitForExistence(timeout:20))
        XCTAssertTrue(box("Elizabeth Blount").label.contains("1 outside marriage"),box("Elizabeth Blount").label)
        XCTAssertTrue(box("Jane Seymour").label.contains("1 in marriage"),box("Jane Seymour").label)
        sleep(1);remote.press(.select);sleep(1)
        for _ in 0..<9 {remote.press(.down);usleep(400_000)}
        XCTAssertTrue(app.staticTexts["Number of children"].exists)
        XCTAssertTrue(app.staticTexts["Outside marriage"].exists)
        snapshot("The card of Henry VIII")
    }
    /// An event leads to the family of its ruler, and from there an event leads to the map.
    func testRulersOnTheMap() {
        let app=launch("genealogy",["-person","Q346"])
        let mention=app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'event '")).firstMatch
        XCTAssertTrue(app.staticTexts["Louis IX of France"].firstMatch.waitForExistence(timeout:20))
        sleep(2)
        remote.press(.select);sleep(1)
        XCTAssertTrue(app.buttons["tree"].hasFocus)
        remote.press(.down);usleep(400_000)
        focus(app.buttons["Show these years on the map"].firstMatch,.right,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons["Full screen"].waitForExistence(timeout:15))
        sleep(4)
        snapshot("Years of a reign")
        remote.press(.menu);sleep(2)
        for _ in 0..<40 where !mention.exists || !mention.hasFocus {remote.press(.down);usleep(250_000)}
        XCTAssertTrue(mention.hasFocus)
        snapshot("Events of a ruler")
        remote.press(.select)
        XCTAssertTrue(app.buttons["Close"].waitForExistence(timeout:15))
        sleep(3)
        snapshot("Event of a ruler")
        let ruler=app.buttons.matching(NSPredicate(format:"identifier BEGINSWITH 'ruler '")).firstMatch
        XCTAssertTrue(ruler.exists)
        for _ in 0..<4 where !app.buttons["Close"].hasFocus && !ruler.hasFocus {remote.press(.right);usleep(400_000)}
        for _ in 0..<8 where !ruler.hasFocus {remote.press(.down);usleep(600_000)}
        XCTAssertTrue(ruler.hasFocus)
        remote.press(.select)
        sleep(4);snapshot("Back to the family")
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label BEGINSWITH 'Family of '")).firstMatch.waitForExistence(timeout:15))
    }

    /// The siege of Syracuse goes from step to step.
    func testSyracuse() {
        let app=launch("history",["-region","ü"])
        let map=app.buttons["Map"]
        XCTAssertTrue(map.waitForExistence(timeout:15))
        focus(map,.right,in:app)
        remote.press(.select)
        let step=app.buttons.matching(NSPredicate(format:"label BEGINSWITH '7. ' OR label == '7'")).firstMatch
        XCTAssertTrue(step.waitForExistence(timeout:20),app.buttons.allElementsBoundByIndex.map(\.label).joined(separator:"|"))
        for _ in 0..<4 {remote.press(.down);usleep(200_000)}
        focus(step,.right,in:app)
        remote.press(.select)
        XCTAssertTrue(app.buttons.matching(NSPredicate(format:"label BEGINSWITH 'Next: '")).firstMatch.waitForExistence(timeout:10))
        sleep(3)
        snapshot("Syracuse")
    }

    func testTrafalgar() {
        let app=launch("battles/trafalgar")
        remote.press(.playPause)
        sleep(38)
        remote.press(.playPause)
        focus(app.buttons["Ships"],.right,in:app)
        remote.press(.select)
        focus(app.buttons.matching(NSPredicate(format:"label CONTAINS 'HMS Temeraire'")).firstMatch,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label CONTAINS 'Capt Harvey'")).firstMatch.waitForExistence(timeout:10))
        snapshot("Trafalgar")
    }

    /// Skagerrak: every phase is a scene of its own in 3D, and the map keeps to the fleets until it is moved.
    func testSkagerrak() {
        let app=launch("battles/jutland",["-phase","2.9","-play","YES"])
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label CONTAINS 'Queen Mary'")).firstMatch.waitForExistence(timeout:25))
        sleep(3)
        remote.press(.playPause)
        snapshot("Skagerrak in 3D")
        focus(app.buttons["Ships"],.right,in:app)
        remote.press(.select)
        focus(app.buttons.matching(NSPredicate(format:"label CONTAINS 'HMS Ajax'")).firstMatch,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label CONTAINS 'Capt Baird'")).firstMatch.waitForExistence(timeout:10))
        app.terminate()
        let map=launch("battles/jutland",["-phase","8.4","-deep","NO","-full","YES"])
        sleep(4)
        snapshot("Skagerrak on the map")
        for press in [XCUIRemote.Button.left,.up] {remote.press(press);usleep(500_000)}
        remote.press(.menu)
        XCTAssertTrue(map.buttons["Phases"].waitForExistence(timeout:10))
    }

    /// Carriers and planes: the battle opens, plays and tells the fate of a ship.
    func testMidway() {
        let app=launch("battles/midway",["-phase","4.3","-play","YES"])
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label CONTAINS 'Kaga'")).firstMatch.waitForExistence(timeout:25))
        sleep(4)
        remote.press(.playPause)
        snapshot("Midway in 3D")
        focus(app.buttons["Ships"],.right,in:app)
        remote.press(.select)
        focus(app.buttons.matching(NSPredicate(format:"label CONTAINS 'Kaga'")).firstMatch,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label CONTAINS 'four bombs'")).firstMatch.waitForExistence(timeout:10))
    }

    /// The sea in 3D: full screen with the remote, then the flat map and back.
    func testSeaIn3D() {
        let app=launch("battles/nile",["-phase","6.8"])
        focus(app.buttons["Map"],.right,in:app)
        remote.press(.select)
        let view=app.buttons.matching(NSPredicate(format:"label CONTAINS 'View' OR label CONTAINS 'Ansicht'")).firstMatch
        XCTAssertTrue(view.waitForExistence(timeout:10))
        focus(app.buttons["Full screen"],.down,in:app)
        remote.press(.select)
        for press in [XCUIRemote.Button.left,.left,.up,.select,.right] {remote.press(press);usleep(500_000)}
        remote.press(.playPause)
        sleep(4)
        snapshot("The Nile in 3D")
        // Select may have opened the card of a ship. Back closes it first.
        remote.press(.menu)
        if !view.waitForExistence(timeout:3) {remote.press(.menu)}
        XCTAssertTrue(view.waitForExistence(timeout:10))
        focus(view,.down,in:app)
        remote.press(.select)
        // The open menu starts at the current choice, the flat map is next to it.
        XCTAssertTrue(app.descendants(matching:.any).matching(NSPredicate(format:"label == '2D map'")).firstMatch.waitForExistence(timeout:10))
        remote.press(.down)
        usleep(600_000)
        remote.press(.select)
        XCTAssertTrue(app.buttons.matching(NSPredicate(format:"label CONTAINS 'Map colours'")).firstMatch.waitForExistence(timeout:10))
        snapshot("The Nile on the map")
    }

    /// Rome in 3D: another period, a place, the play button, and a building chosen in full screen.
    func testCityIn3D() {
        let app=launch("history/rome")
        focus(app.buttons.matching(NSPredicate(format:"label CONTAINS 'Augustus'")).firstMatch,.down,in:app)
        remote.press(.select)
        focus(app.buttons["Places"],.up,in:app)
        remote.press(.select)
        focus(app.buttons["Colosseum"],.down,in:app)
        remote.press(.select)
        // The Colosseum came later than Augustus, so the period changes too.
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label CONTAINS 'Constantine'")).firstMatch.waitForExistence(timeout:10))
        focus(app.buttons["View"],.up,in:app)
        remote.press(.select)
        focus(app.buttons["Full screen"],.down,in:app)
        remote.press(.select)
        sleep(4)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["Colosseum"].waitForExistence(timeout:10))
        snapshot("Colosseum")
        remote.press(.menu)
        remote.press(.menu)
        XCTAssertTrue(app.buttons["Full screen"].waitForExistence(timeout:10))
        remote.press(.playPause)
        // One period is left after Constantine.
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label CONTAINS 'After the Empire'")).firstMatch.waitForExistence(timeout:10))
        snapshot("Rome plays")
    }

    func testPrivacy() {
        let app=launch("")
        focus(app.buttons["privacy"],.down,in:app,steps:80)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["Privacy policy"].waitForExistence(timeout:10))
        snapshot("Privacy")
    }

    func testMaps() {
        let app=launch("maps")
        focus(app.buttons["Sites"],.right,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["Categories"].waitForExistence(timeout:10))
        snapshot("Maps")
        focus(app.buttons["Tools"],.right,in:app)
        remote.press(.select)
        focus(app.buttons["Measure two points"],.down,in:app)
        remote.press(.select)
        remote.press(.select)
        for _ in 0..<3 {remote.press(.right)}
        sleep(1)
        remote.press(.select)
        snapshot("Measuring")
        remote.press(.menu)
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format:"label ENDSWITH ' km' OR label ENDSWITH ' m'")).firstMatch.waitForExistence(timeout:10))
    }

    func testResearch() {
        let app=launch("research")
        XCTAssertTrue(app.staticTexts["Site map"].waitForExistence(timeout:30))
        remote.press(.playPause)
        XCTAssertTrue(app.buttons["Pause"].waitForExistence(timeout:10))
        remote.press(.playPause)
        snapshot("Research")
        focus(app.buttons["Research questions"],.down,in:app)
        remote.press(.select)
        let question=app.buttons.matching(NSPredicate(format:"label BEGINSWITH 'F1 '")).firstMatch
        focus(question,.down,in:app)
        remote.press(.select)
        XCTAssertTrue(app.staticTexts["Limits"].waitForExistence(timeout:10))
        snapshot("Question")
    }

    /// Holds the sticks of a simulated controller. The map must move in full screen.
    func testController() {
        let app=launch("maps",["-padDemo","0.4,0,0.6,0,0.2"])
        focus(app.buttons["Full screen"],.right,in:app)
        let place=app.staticTexts.matching(NSPredicate(format:"label CONTAINS '° N' OR label CONTAINS '°N'")).firstMatch
        let before=place.exists ? place.label:""
        remote.press(.select)
        sleep(2)
        snapshot("Controller")
        remote.press(.menu)
        XCTAssertTrue(app.buttons["Full screen"].waitForExistence(timeout:10))
        XCTAssertNotEqual(place.label,before)
    }
}
