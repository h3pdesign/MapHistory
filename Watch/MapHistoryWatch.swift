import MapKit
import SQLite3
import SwiftUI

/// The watch app inside the iPhone app: an event for each day, and the great events of history along the crown.
@main
struct MapHistoryWatchApp: App {
    var body: some Scene {
        WindowGroup { HomeView().tint(Color(red: 0.949, green: 0.635, blue: 0.518)) }
    }
}

struct Event: Identifiable, Hashable {
    let id: Int
    let year: Int
    let isApproximate: Bool
    let topic: String
    let longitude, latitude: Double
    let title, place, text, source: String
    /// The regions and kinds, a letter for each, as in the index of the website.
    let marks: String

    var date: String {
        let number = abs(year).formatted(.number.grouping(.never))
        return (isApproximate ? tr("c. ", "ca. ") : "") + number + (year < 0 ? tr(" BCE", " v. Chr.") : tr(" CE", " n. Chr."))
    }
    var symbol: String {
        switch topic {
        case "b": "flag.fill"
        case "p": "building.columns.fill"
        case "n": "leaf.fill"
        case "i": "lightbulb.fill"
        case "l": "person.fill"
        case "d": "star.fill"
        case "x": "safari.fill"
        case "c": "paintpalette.fill"
        default: "mappin"
        }
    }
}

let isGerman = Locale.preferredLanguages.first?.hasPrefix("de") == true
func tr(_ english: String, _ german: String) -> String { isGerman ? german : english }

/// The highlights of the event database of the website, in order of time.
@MainActor
enum Archive {
    static let events = read("highlight = 1")

    /// The same event all day, and another one tomorrow.
    static var today: Event? {
        guard !events.isEmpty else { return nil }
        let day = Calendar.current.dateComponents([.day], from: Date(timeIntervalSinceReferenceDate: 0), to: .now).day ?? 0
        return events[abs(day) * 1009 % events.count]
    }

    /// The first event of a year or after it.
    static func index(from year: Int) -> Int { events.firstIndex { $0.year >= year } ?? max(events.count - 1, 0) }

    /// The events that fulfil a condition in SQL, in order of time.
    static func read(_ condition: String) -> [Event] {
        guard let file = Bundle.main.url(forResource: "events", withExtension: "sqlite") else { return [] }
        var database: OpaquePointer?, statement: OpaquePointer?
        defer { sqlite3_finalize(statement); sqlite3_close(database) }
        let language = isGerman ? "de" : "en"
        let query = """
            SELECT id, year, approximate, category, longitude, latitude, title_\(language), place_\(language), description_\(language), source, groups_text
            FROM events WHERE \(condition) ORDER BY year, id
            """
        guard sqlite3_open_v2(file.path, &database, SQLITE_OPEN_READONLY, nil) == SQLITE_OK,
              sqlite3_prepare_v2(database, query, -1, &statement, nil) == SQLITE_OK else { return [] }
        func text(_ column: Int32) -> String { sqlite3_column_text(statement, column).map { String(cString: $0) } ?? "" }
        var events: [Event] = []
        while sqlite3_step(statement) == SQLITE_ROW {
            events.append(Event(id: Int(sqlite3_column_int64(statement, 0)), year: Int(sqlite3_column_int64(statement, 1)),
                                isApproximate: sqlite3_column_int(statement, 2) == 1, topic: text(3),
                                longitude: sqlite3_column_double(statement, 4), latitude: sqlite3_column_double(statement, 5),
                                title: text(6), place: text(7), text: text(8), source: text(9), marks: text(10)))
        }
        return events
    }
}

enum Page: Hashable { case timeline, near }

struct HomeView: View {
    @Environment(\.scenePhase) private var phase
    @State private var today = Archive.today
    @State private var path = NavigationPath()

    var body: some View {
        NavigationStack(path: $path) {
            List {
                if let today {
                    Section(tr("Discover today", "Heute entdecken")) {
                        NavigationLink(value: today) { EventRow(event: today) }
                    }
                }
                Section {
                    NavigationLink(value: Page.near) { Label(tr("Near me", "In der Nähe"), systemImage: "location.fill") }
                    NavigationLink(value: Page.timeline) { Label(tr("Timeline", "Zeitleiste"), systemImage: "clock.arrow.circlepath") }
                    Button { Archive.events.randomElement().map { path.append($0) } } label: { Label(tr("Surprise me", "Zufälliges Ereignis"), systemImage: "shuffle") }
                }
            }
            .navigationTitle("Orbiseum")
            // Every page goes through the path, because events do not open from a page outside it.
            .navigationDestination(for: Page.self) { page in
                switch page {
                case .timeline: ChronicleView()
                case .near: NearView()
                }
            }
            .navigationDestination(for: NearChart.self) { NearChartView(chart: $0) }
            .navigationDestination(for: NearPlace.self) { NearPlaceView(place: $0) }
            .navigationDestination(for: Event.self) { EventView(event: $0) }
        }
        #if DEBUG
        // Screenshots open the page directly with -near YES.
        .onAppear { if path.isEmpty, UserDefaults.standard.bool(forKey: "near") { path.append(Page.near) } }
        #endif
        // A new day can begin while the app rests in the background.
        .onChange(of: phase) { if phase == .active { today = Archive.today } }
    }
}

struct EventRow: View {
    let event: Event
    var body: some View {
        VStack(alignment: .leading, spacing: 3) {
            Label(event.date, systemImage: event.symbol).font(.footnote.weight(.semibold)).foregroundStyle(.tint).labelStyle(CompactLabel())
            Text(event.title).font(.system(.headline, design: .serif))
            Text(event.place).font(.footnote).foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
    }
}

struct CompactLabel: LabelStyle {
    func makeBody(configuration: Configuration) -> some View {
        HStack(spacing: 5) { configuration.icon; configuration.title }
    }
}

/// Turning the crown walks from event to event, the buttons below leap a century.
struct ChronicleView: View {
    @AppStorage("chronicle") private var saved = -1
    @State private var position = 0.0
    @FocusState private var isFocused: Bool
    private let events = Archive.events

    private var index: Int { min(max(Int(position.rounded()), 0), max(events.count - 1, 0)) }

    var body: some View {
        Group {
            if events.isEmpty {
                ContentUnavailableView(tr("No events", "Keine Ereignisse"), systemImage: "clock")
            } else {
                NavigationLink(value: events[index]) { EventRow(event: events[index]) }
                    .buttonStyle(.plain)
                    .frame(maxHeight: .infinity)
                    .padding(.horizontal, 6)
                    .focusable()
                    .focused($isFocused)
                    .digitalCrownRotation($position, from: 0, through: Double(events.count - 1), by: 1, sensitivity: .low)
                    // In the tint of the app the arrows would vanish on buttons of the same colour.
                    .toolbar {
                        ToolbarItemGroup(placement: .bottomBar) {
                            Button(tr("Back a century", "Ein Jahrhundert zurück"), systemImage: "backward.fill") { leap(-100) }.tint(nil)
                            Spacer()
                            Button(tr("On a century", "Ein Jahrhundert weiter"), systemImage: "forward.fill") { leap(100) }.tint(nil)
                        }
                    }
            }
        }
        .navigationTitle(tr("Timeline", "Zeitleiste"))
        .onAppear {
            // The first visit begins in Classical Greece.
            position = Double(saved < 0 ? Archive.index(from: -500) : min(saved, events.count - 1))
            isFocused = true
        }
        .onChange(of: index) { saved = index }
    }

    private func leap(_ years: Int) {
        let target = Archive.index(from: events[index].year + years)
        // Before the first cities a century can hold no event, and a leap still has to move.
        position = Double(years < 0 ? max(min(target, index - 1), 0) : min(max(target, index + 1), events.count - 1))
    }
}

struct EventView: View {
    let event: Event
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 10) {
                EventRow(event: event)
                Text(event.text).font(.body)
                Map(initialPosition: .region(MKCoordinateRegion(center: spot, span: MKCoordinateSpan(latitudeDelta: 14, longitudeDelta: 14))), interactionModes: []) {
                    Marker(event.place, systemImage: event.symbol, coordinate: spot)
                }
                .frame(height: 120)
                .clipShape(.rect(cornerRadius: 12))
                .accessibilityLabel(event.place)
                if !event.source.isEmpty { Text(tr("Source: ", "Quelle: ") + event.source).font(.caption2).foregroundStyle(.secondary) }
            }
            .padding(.horizontal, 4)
        }
    }
    private var spot: CLLocationCoordinate2D { CLLocationCoordinate2D(latitude: event.latitude, longitude: event.longitude) }
}
