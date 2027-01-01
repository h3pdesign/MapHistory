import MapKit
import SwiftUI

/// The places of the page "History near you" on Apple Maps, see src/appleMap.js.
struct NearMap: Decodable, Identifiable {
    struct Link: Decodable, Hashable {
        let name, note, to: String
    }
    struct Place: Decodable, Identifiable {
        let id: Int
        let kind, name, note, far: String
        let lon, lat: Double
        let links: [Link]

        var spot: CLLocationCoordinate2D { CLLocationCoordinate2D(latitude: lat, longitude: lon) }
        var symbol: String {
            switch kind {
            case "castle": "building.columns.fill"
            case "battle": "flag.fill"
            case "site": "mountain.2.fill"
            default: "clock.fill"
            }
        }
        var tint: Color {
            switch kind {
            case "castle": .brown
            case "battle": .red
            case "site": .green
            default: .blue
            }
        }
    }
    let title, note: String
    let lon, lat, kilometres: Double
    /// Whether the middle is where the person stands, not a place they typed.
    let here: Bool
    let places: [Place]
    var id: String { title }
}

/// The part of the map that lies behind the places on the page.
struct NearPicture: Decodable {
    let id: Int
    let lon, lat, kilometres: Double
    let dark: Bool

    /// A square in Mercator's projection. The page places its dots by the same rule, see `onMap` in src/nearData.js.
    @MainActor func draw() async throws -> Data? {
        let middle = MKMapPoint(CLLocationCoordinate2D(latitude: lat, longitude: lon))
        let side = 2 * kilometres * MKMapRect.world.width / (2 * .pi * 6371 * cos(lat * .pi / 180))
        let options = MKMapSnapshotter.Options()
        options.mapRect = MKMapRect(x: middle.x - side / 2, y: middle.y - side / 2, width: side, height: side)
        options.size = CGSize(width: 360, height: 360)
        let look = MKStandardMapConfiguration(elevationStyle: .flat, emphasisStyle: .muted)
        look.pointOfInterestFilter = .excludingAll
        options.preferredConfiguration = look
        options.traitCollection = UITraitCollection {
            $0.userInterfaceStyle = dark ? .dark : .light
            $0.displayScale = 3
        }
        return try await MKMapSnapshotter(options: options).start().image.jpegData(compressionQuality: 0.85)
    }
}

struct NearMapScreen: View {
    let map: NearMap
    let german: Bool
    let open: (String) -> Void
    @Environment(\.dismiss) private var dismiss
    @State private var position: MapCameraPosition
    @State private var chosen: Int?
    @State private var satellite = false

    init(map: NearMap, german: Bool, open: @escaping (String) -> Void) {
        self.map = map
        self.german = german
        self.open = open
        let wide = map.kilometres * 2100
        _position = State(initialValue: .region(MKCoordinateRegion(center: CLLocationCoordinate2D(latitude: map.lat, longitude: map.lon),
                                                                   latitudinalMeters: wide, longitudinalMeters: wide)))
    }

    private var place: NearMap.Place? { map.places.first { $0.id == chosen } }

    var body: some View {
        NavigationStack {
            Map(position: $position, selection: $chosen) {
                if map.here { UserAnnotation() }
                ForEach(map.places) { place in
                    Marker(place.name, systemImage: place.symbol, coordinate: place.spot).tint(place.tint).tag(place.id)
                }
            }
            .mapStyle(satellite ? .hybrid(elevation: .realistic, pointsOfInterest: .excludingAll) : .standard(elevation: .realistic, pointsOfInterest: .excludingAll))
            .mapControls {
                MapCompass()
                MapScaleView()
            }
            .safeAreaInset(edge: .bottom) {
                if let place {
                    card(place)
                } else if !map.note.isEmpty {
                    Text(map.note).font(.footnote).padding(.horizontal, 14).padding(.vertical, 8).background(.regularMaterial, in: .capsule).padding(.bottom, 8)
                }
            }
            .navigationTitle(map.title)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button(german ? "Schließen" : "Close", systemImage: "xmark") { dismiss() }
                }
                ToolbarItem(placement: .primaryAction) {
                    Toggle(german ? "Satellit" : "Satellite", systemImage: "globe.europe.africa.fill", isOn: $satellite)
                }
            }
        }
    }

    private func card(_ place: NearMap.Place) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            VStack(alignment: .leading, spacing: 3) {
                Label(place.far, systemImage: place.symbol).font(.footnote.weight(.semibold)).foregroundStyle(.secondary)
                Text(place.name).font(.system(.title3, design: .serif))
                Text(place.note).font(.subheadline).foregroundStyle(.secondary)
            }
            .accessibilityElement(children: .combine)
            if place.links.count > 1 {
                ScrollView {
                    LazyVStack(alignment: .leading, spacing: 0) {
                        ForEach(place.links, id: \.self) { link in
                            Button { show(link) } label: {
                                VStack(alignment: .leading, spacing: 1) {
                                    Text(link.note).font(.caption).foregroundStyle(.secondary)
                                    Text(link.name).font(.subheadline).multilineTextAlignment(.leading)
                                }
                                .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
                                .contentShape(.rect)
                            }
                            .buttonStyle(.plain)
                        }
                    }
                }
                .frame(maxHeight: 170)
            }
            HStack(spacing: 10) {
                if place.links.count == 1 {
                    Button(german ? "Öffnen" : "Open") { show(place.links[0]) }.buttonStyle(.borderedProminent)
                }
                Button(german ? "Route" : "Directions", systemImage: "arrow.triangle.turn.up.right.diamond") {
                    let item = MKMapItem(placemark: MKPlacemark(coordinate: place.spot))
                    item.name = place.name
                    item.openInMaps(launchOptions: [MKLaunchOptionsDirectionsModeKey: MKLaunchOptionsDirectionsModeDefault])
                }
                .buttonStyle(.bordered)
            }
        }
        .padding(16)
        .frame(maxWidth: 480, alignment: .leading)
        .background(.regularMaterial, in: .rect(cornerRadius: 18))
        .padding(12)
    }

    private func show(_ link: NearMap.Link) {
        dismiss()
        open(link.to)
    }
}
