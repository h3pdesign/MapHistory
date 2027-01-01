import MapKit
import SwiftUI

/// A castle, a site, a battle or the other events of a town, with its way from the person.
struct NearPlace: Identifiable, Hashable {
    enum Kind: String, CaseIterable {
        case castle, battle, site, event
        var name: String {
            switch self {
            case .castle: tr("Castles", "Burgen")
            case .battle: tr("Battles", "Schlachten")
            case .site: tr("Sites", "Stätten")
            case .event: tr("Other events", "Weitere Ereignisse")
            }
        }
        var tint: Color {
            switch self {
            case .castle: .brown
            case .battle: .red
            case .site: .green
            case .event: .blue
            }
        }
        var symbol: String {
            switch self {
            case .castle: "building.columns.fill"
            case .battle: "flag.fill"
            case .site: "mountain.2.fill"
            case .event: "clock.fill"
            }
        }
    }
    let id: String
    let kind: Kind
    let longitude, latitude: Double
    let name, note, text: String
    var events: [Event] = []
    let kilometres, bearing: Double

    var spot: CLLocationCoordinate2D { CLLocationCoordinate2D(latitude: latitude, longitude: longitude) }
    /// Such as "3.2 km · NE".
    var way: String {
        let winds = isGerman ? ["N", "NO", "O", "SO", "S", "SW", "W", "NW"] : ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]
        let far = Measurement(value: kilometres, unit: UnitLength.kilometers).formatted(.measurement(width: .abbreviated, usage: .road))
        return far + " · " + winds[Int((bearing / 45).rounded()) % 8]
    }
}

/// What lies around a point. Castles and sites come from scripts/near.mjs, events from the database.
struct Surroundings {
    static let reach = 100.0
    /// Degrees of the squares in which scripts/near.mjs packs the places.
    private static let square = 5.0
    let longitude, latitude: Double

    private struct Row: Decodable {
        let kind: String
        let at: [Double]
        let name, note: [String]
        let text: [String]?
    }

    private func way(to lon: Double, _ lat: Double) -> (kilometres: Double, bearing: Double) {
        let rad = Double.pi / 180, turn = (lon - longitude) * rad, a = latitude * rad, b = lat * rad
        let h = pow(sin((b - a) / 2), 2) + cos(a) * cos(b) * pow(sin(turn / 2), 2)
        let angle = atan2(sin(turn) * cos(b), cos(a) * sin(b) - sin(a) * cos(b) * cos(turn)) / rad
        return (12742 * asin(min(1, sqrt(h))), (angle + 360).truncatingRemainder(dividingBy: 360))
    }
    private var box: (west: Double, east: Double, south: Double, north: Double) {
        let tall = Self.reach / 111, wide = tall / max(0.05, cos(latitude * .pi / 180))
        return (longitude - wide, longitude + wide, latitude - tall, latitude + tall)
    }

    /// Castles and sites from the squares that the circle touches.
    func places() -> [NearPlace] {
        func squares(_ from: Double, _ to: Double) -> ClosedRange<Int> { Int((from / Self.square).rounded(.down))...Int((to / Self.square).rounded(.down)) }
        let box = self.box, language = isGerman ? 1 : 0, around = Int(360 / Self.square)
        var found: [NearPlace] = []
        for column in squares(box.west, box.east) {
            // East of 180 degrees the squares of the west begin.
            let x = ((column + around / 2) % around + around) % around - around / 2
            for y in squares(box.south, box.north) {
                guard let file = Bundle.main.url(forResource: "\(x)_\(y)", withExtension: "json", subdirectory: "Near"),
                      let data = try? Data(contentsOf: file), let rows = try? JSONDecoder().decode([Row].self, from: data) else { continue }
                for (index, row) in rows.enumerated() {
                    let way = self.way(to: row.at[0], row.at[1])
                    guard way.kilometres <= Self.reach, let kind = NearPlace.Kind(rawValue: row.kind) else { continue }
                    found.append(NearPlace(id: "\(x)_\(y)_\(index)", kind: kind, longitude: row.at[0], latitude: row.at[1], name: row.name[language],
                                           note: row.note[language], text: row.text?[language] ?? "", kilometres: way.kilometres, bearing: way.bearing))
                }
            }
        }
        return found
    }

    /// Each battle, wreck and dig for itself, all others of a town together. The same rule as `settled` and `eventPlaces` in src/nearData.js.
    @MainActor func events() -> [NearPlace] {
        let box = self.box
        let rows = Archive.read("""
            latitude BETWEEN \(box.south) AND \(box.north) AND longitude BETWEEN \(box.west) AND \(box.east) AND category <> 'x'
            AND instr(groups_text, 'œ') = 0 AND instr(groups_text, 'Þ') = 0
            AND place_en NOT LIKE '%unknown%' AND place_en NOT LIKE '%uncertain%' AND instr(place_en, '?') = 0
            """)
        var found: [NearPlace] = [], towns: [String: [Event]] = [:]
        func add(_ kind: NearPlace.Kind, _ events: [Event], name: String, note: String) {
            let way = self.way(to: events[0].longitude, events[0].latitude)
            guard way.kilometres <= Self.reach else { return }
            found.append(NearPlace(id: "event\(events[0].id)", kind: kind, longitude: events[0].longitude, latitude: events[0].latitude,
                                   name: name, note: note, text: "", events: events, kilometres: way.kilometres, bearing: way.bearing))
        }
        for event in rows {
            if event.marks.contains(where: { "zű".contains($0) }) {
                add(.site, [event], name: event.title, note: event.date)
            } else if event.topic == "b" {
                add(.battle, [event], name: event.title, note: event.date)
            } else {
                towns[event.place, default: []].append(event)
            }
        }
        for (place, events) in towns {
            add(.event, events, name: place, note: events.count == 1 ? events[0].title : tr("\(events.count) events", "\(events.count) Ereignisse"))
        }
        return found
    }
}

/// The nearest places on a map.
struct NearChart: Hashable {
    let longitude, latitude: Double
    let places: [NearPlace]

    /// All of the places.
    var region: MKCoordinateRegion { around(min(Surroundings.reach, max(2, places.last?.kilometres ?? 10))) }

    /// The neighbourhood, and at least the nearest place: farther out the markers hide each other and the person.
    var start: MKCoordinateRegion { around(max(15, places.first?.kilometres ?? 0)) }

    private func around(_ kilometres: Double) -> MKCoordinateRegion {
        let wide = kilometres * 2100
        return MKCoordinateRegion(center: CLLocationCoordinate2D(latitude: latitude, longitude: longitude), latitudinalMeters: wide, longitudinalMeters: wide)
    }
}

struct NearChartView: View {
    let chart: NearChart
    @State private var chosen: String?
    /// Places whose markers cover each other at the tapped spot, the nearest to it first.
    @State private var group: [String] = []
    /// Degrees of latitude that the map shows.
    @State private var span = 0.3

    private var place: NearPlace? { chart.places.first { $0.id == chosen } }

    var body: some View {
        Map(initialPosition: .region(chart.start), selection: $chosen) {
            UserAnnotation()
            ForEach(chart.places) { place in
                Marker(place.name, systemImage: place.kind.symbol, coordinate: place.spot).tint(place.kind.tint).tag(place.id)
            }
        }
        .mapStyle(.standard(pointsOfInterest: .excludingAll))
        .onMapCameraChange { span = $0.region.span.latitudeDelta }
        .onChange(of: chosen) {
            if let place, !group.contains(place.id) { group = covered(by: place) } else if chosen == nil { group = [] }
        }
        // Not an inset of the safe area, which would fit the map anew with each tap.
        .overlay(alignment: .bottom) {
            if let place {
                HStack(spacing: 4) {
                    if place.events.count == 1 {
                        NavigationLink(value: place.events[0]) { label(place) }
                    } else {
                        NavigationLink(value: place) { label(place) }
                    }
                    if group.count > 1 {
                        Button(tr("Next place here", "Nächster Ort hier"), systemImage: "chevron.right", action: leaf).labelStyle(.iconOnly).fixedSize()
                    }
                }
                .buttonStyle(.borderedProminent)
            }
        }
        .navigationTitle(tr("Map", "Karte"))
    }

    private func covered(by place: NearPlace) -> [String] {
        func far(_ other: NearPlace) -> Double { hypot((other.longitude - place.longitude) * cos(place.latitude * .pi / 180), other.latitude - place.latitude) }
        // The markers are larger beside the small screen than on a phone.
        return chart.places.filter { far($0) < span * 0.12 }.sorted { ($0.id == place.id ? -1 : far($0)) < ($1.id == place.id ? -1 : far($1)) }.map(\.id)
    }

    /// The next of the markers that cover each other. The chosen one comes to the front.
    private func leaf() {
        guard let at = group.firstIndex(where: { $0 == chosen }) else { return }
        chosen = group[(at + 1) % group.count]
    }

    private func label(_ place: NearPlace) -> some View {
        VStack(spacing: 0) {
            Text(place.name).font(.footnote.weight(.semibold)).lineLimit(1)
            Text(place.way).font(.caption2)
        }
        .accessibilityElement(children: .combine)
    }
}

struct NearView: View {
    @State private var locator = Locator()
    @State private var places: [NearPlace]?
    @State private var kind: NearPlace.Kind?
    @State private var middle = CLLocationCoordinate2D()

    private var shown: [NearPlace] { Array((places ?? []).filter { kind == nil || $0.kind == kind }.prefix(60)) }

    var body: some View {
        Group {
            if places != nil {
                list
            } else if locator.state == .denied {
                hint(tr("Location is off", "Ortung ist aus"), "location.slash",
                     tr("Allow Orbiseum under Settings, Privacy, Location Services.", "Erlauben Sie Orbiseum in den Einstellungen unter Datenschutz, Ortungsdienste."))
            } else if locator.state == .missing {
                hint(tr("No location", "Kein Standort"), "location.slash", tr("Try again outdoors.", "Versuchen Sie es im Freien noch einmal."))
            } else {
                ProgressView(tr("Finding you …", "Standort wird gesucht …"))
            }
        }
        .navigationTitle(tr("Near me", "In der Nähe"))
        .onAppear { if locator.state == .idle { locator.ask() } }
        .task(id: locator.state) {
            guard case let .found(longitude, latitude) = locator.state else { return }
            let here = Surroundings(longitude: longitude, latitude: latitude)
            // Where thousands of old stones stand, reading them takes a moment.
            let still = await Task.detached { here.places() }.value
            guard !Task.isCancelled else { return }
            middle = CLLocationCoordinate2D(latitude: latitude, longitude: longitude)
            places = (still + here.events()).sorted { ($0.kilometres, $0.id) < ($1.kilometres, $1.id) }
        }
    }

    private var list: some View {
        List {
            if !shown.isEmpty {
                let chart = NearChart(longitude: middle.longitude, latitude: middle.latitude, places: shown)
                NavigationLink(value: chart) {
                    Map(position: .constant(.region(chart.region)), interactionModes: []) {
                        UserAnnotation()
                        ForEach(chart.places) { place in
                            Annotation("", coordinate: place.spot) { Circle().fill(place.kind.tint).stroke(.white, lineWidth: 1).frame(width: 8, height: 8) }
                        }
                    }
                    .mapStyle(.standard(pointsOfInterest: .excludingAll))
                    .allowsHitTesting(false)
                    .frame(height: 110)
                }
                .clipShape(.rect(cornerRadius: 12))
                .listRowInsets(EdgeInsets())
                .accessibilityLabel(tr("Map", "Karte"))
            }
            Picker(tr("Show", "Zeigen"), selection: $kind) {
                Text(tr("Everything", "Alles")).tag(NearPlace.Kind?.none)
                ForEach(NearPlace.Kind.allCases, id: \.self) { Text($0.name).tag(NearPlace.Kind?.some($0)) }
            }
            .pickerStyle(.navigationLink)
            if shown.isEmpty {
                Text(tr("Nothing within 100 km yet.", "Im Umkreis von 100 km ist noch nichts verzeichnet.")).foregroundStyle(.secondary)
            }
            ForEach(shown) { place in
                if place.events.count == 1 {
                    NavigationLink(value: place.events[0]) { NearRow(place: place) }
                } else {
                    NavigationLink(value: place) { NearRow(place: place) }
                }
            }
            Button(tr("Update", "Aktualisieren"), systemImage: "location") { locator.ask() }.disabled(locator.state == .waiting)
            Text(tr("Straight-line distances. Megaliths: © OpenStreetMap contributors, Wikidata, National Monuments Service, Historic England.",
                    "Entfernungen als Luftlinie. Megalithen: © OpenStreetMap-Mitwirkende, Wikidata, National Monuments Service, Historic England."))
                .font(.caption2).foregroundStyle(.secondary).listRowBackground(Color.clear)
        }
    }

    private func hint(_ title: String, _ symbol: String, _ text: String) -> some View {
        ContentUnavailableView {
            Label(title, systemImage: symbol)
        } description: {
            Text(text)
        } actions: {
            Button(tr("Try again", "Noch einmal")) { locator.ask() }
        }
    }
}

struct NearRow: View {
    let place: NearPlace
    var body: some View {
        VStack(alignment: .leading, spacing: 3) {
            Label(place.way, systemImage: place.kind.symbol).font(.footnote.weight(.semibold)).foregroundStyle(.tint).labelStyle(CompactLabel())
            Text(place.name).font(.system(.headline, design: .serif))
            Text(place.note).font(.footnote).foregroundStyle(.secondary).lineLimit(2)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
    }
}

struct NearPlaceView: View {
    let place: NearPlace
    var body: some View {
        List {
            NearRow(place: place).listRowBackground(Color.clear)
            if !place.text.isEmpty { Text(place.text).listRowBackground(Color.clear) }
            ForEach(place.events) { event in
                NavigationLink(value: event) { EventRow(event: event) }
            }
            Map(initialPosition: .region(MKCoordinateRegion(center: place.spot, span: MKCoordinateSpan(latitudeDelta: 0.05, longitudeDelta: 0.05))), interactionModes: []) {
                Marker(place.name, systemImage: place.kind.symbol, coordinate: place.spot)
            }
            .frame(height: 120)
            .clipShape(.rect(cornerRadius: 12))
            .listRowInsets(EdgeInsets())
            .accessibilityLabel(place.name)
            Button(tr("Directions", "Route"), systemImage: "arrow.triangle.turn.up.right.diamond") {
                let item = MKMapItem(placemark: MKPlacemark(coordinate: place.spot))
                item.name = place.name
                item.openInMaps(launchOptions: [MKLaunchOptionsDirectionsModeKey: MKLaunchOptionsDirectionsModeDefault])
            }
        }
    }
}
