#if os(visionOS)
import SwiftUI
import RealityKit

/// The same measured spacecraft as the atlas comparison, bundled only on visionOS.
@MainActor @Observable
final class SpatialExhibits {
    static let space = "spatial-exhibits"
    struct Item: Decodable, Identifiable {
        let id: String
        let name, measure: [String]
        let source: URL
        let width, height, depth: Float
        func title(_ de: Bool) -> String { name[de && name.count > 1 ? 1 : 0] }
    }
    let items = (try? read("catalogue", as: [Item].self)) ?? []
    var first = "sputnik1"
    var second = "vanguard1"
    var lifeSize = true
    var active = false
    var failed = false
    var selection: [Item] {
        [first, second].compactMap { key in items.first { $0.id == key } }
    }

    private static func read<T: Decodable>(_ name: String, as type: T.Type) throws -> T {
        guard let file = Bundle.main.url(forResource: name, withExtension: "json", subdirectory: "Spatial")
            else { throw CocoaError(.fileNoSuchFile) }
        return try JSONDecoder().decode(type, from: Data(contentsOf: file))
    }

    private struct Shape: Decodable {
        let points, normals: [Float]
        let triangles, faces: [UInt32]
        let palette: [Int]
    }
    func model(_ item: Item) throws -> ModelEntity {
        let shape = try Self.read(item.id, as: Shape.self)
        func vectors(_ data: [Float]) -> [SIMD3<Float>] {
            stride(from: 0, to: data.count, by: 3).map { SIMD3(data[$0], data[$0+1], data[$0+2]) }
        }
        var mesh = MeshDescriptor(name: item.id)
        mesh.positions = .init(vectors(shape.points))
        mesh.normals = .init(vectors(shape.normals))
        mesh.primitives = .triangles(shape.triangles)
        mesh.materials = .perFace(shape.faces)
        let paints = shape.palette.map { rgb -> SimpleMaterial in
            func channel(_ shift: Int) -> CGFloat { CGFloat((rgb >> shift) & 255) / 255 }
            let tint = UIColor(red: channel(16), green: channel(8), blue: channel(0), alpha: 1)
            return SimpleMaterial(color: tint, roughness: 0.53, isMetallic: false)
        }
        return try ModelEntity(mesh: MeshResource.generate(from: [mesh]), materials: paints)
    }
}

struct ExhibitRoom: View {
    let exhibits: SpatialExhibits
    @Environment(\.dismissImmersiveSpace) private var close
    var body: some View {
        RealityView { content in
            do {
                let items = exhibits.selection
                let scale: Float = exhibits.lifeSize ? 1 : 0.2
                let gap: Float = 0.3
                let width = items.reduce(Float.zero) { $0 + $1.width * scale }
                let depth = items.map(\.depth).max() ?? 0
                let height = items.map(\.height).max() ?? 0
                var left = -(width + gap * Float(items.count - 1)) / 2
                // Keep both models on one horizontal plane. The mixed space's
                // origin is at floor level. Miniatures sit at table height.
                let base = max(0, 1.05 - height * scale / 2)
                for item in items {
                    let model = try exhibits.model(item)
                    model.scale = SIMD3(repeating: scale)
                    model.position = [left + item.width * scale / 2, base, -1.35 - depth * scale / 2]
                    left += item.width * scale + gap
                    content.add(model)
                }
            } catch {
                exhibits.failed = true
                await close()
            }
        }
        .onAppear { exhibits.active = true }
        .onDisappear { exhibits.active = false }
    }
}

struct ExhibitControl: View {
    let language: String
    private var de: Bool { language == "de" }
    private func tr(_ texts: [String]) -> String { MapSession.text(texts, in: language) }
    @Environment(SpatialExhibits.self) private var exhibits
    @Environment(\.openImmersiveSpace) private var open
    @Environment(\.dismissImmersiveSpace) private var close
    @State private var choosing = false
    @State private var busy = false
    private var title: String { tr(["Spatial exhibits", "Modelle im Raum", "Modèles dans l’espace", "Modelos en el espacio", "Modeller i rummet"]) }
    private var failure: String { tr(["The exhibition space couldn’t open.", "Der Ausstellungsraum konnte nicht geöffnet werden.", "L’espace d’exposition n’a pas pu s’ouvrir.", "No se pudo abrir el espacio de exposición.", "Udstillingsrummet kunne ikke åbnes."]) }

    var body: some View {
        @Bindable var exhibits = exhibits
        Button {
            if exhibits.active {
                busy = true
                Task { await close(); busy = false }
            } else { choosing = true }
        } label: {
            if exhibits.active {
                Label(tr(["End walkaround", "Rundgang beenden", "Terminer la visite", "Terminar el recorrido", "Afslut rundgang"]), systemImage: "xmark")
            } else { Label(title, systemImage: "cube.transparent") }
        }
        .disabled(busy).glassBackgroundEffect()
        .sheet(isPresented: $choosing) { options }
        .alert(failure, isPresented: $exhibits.failed) { Button("OK") {} }
    }

    private var options: some View {
        @Bindable var exhibits = exhibits
        return VStack(alignment: .leading, spacing: 18) {
            Text(title).font(.title)
            Text(tr(["Move the window aside. Leave enough clear space to view the models from all sides.", "Verschiebe das Fenster zur Seite. Lass genug Platz, um die Modelle von allen Seiten anzusehen.", "Déplacez la fenêtre sur le côté. Laissez assez de place pour voir les modèles de tous les côtés.", "Aparta la ventana a un lado. Deja espacio suficiente para ver los modelos por todos los lados.", "Flyt vinduet til side. Sørg for plads nok til at se modellerne fra alle sider."]))
                .fixedSize(horizontal: false, vertical: true)
            Picker(tr(["Exhibit", "Modell", "Modèle", "Modelo", "Model"]), selection: $exhibits.first) {
                ForEach(exhibits.items) { Text($0.title(de)).tag($0.id) }
            }
            .onChange(of: exhibits.first) { _, value in
                if exhibits.second == value { exhibits.second = "" }
            }
            Picker(tr(["Compare with", "Vergleichen mit", "Comparer avec", "Comparar con", "Sammenlign med"]), selection: $exhibits.second) {
                Text(tr(["None", "Kein Vergleich", "Aucun", "Ninguno", "Ingen"])).tag("")
                ForEach(exhibits.items.filter { $0.id != exhibits.first }) { Text($0.title(de)).tag($0.id) }
            }
            Picker(tr(["Scale", "Maßstab", "Échelle", "Escala", "Målestok"]), selection: $exhibits.lifeSize) {
                Text(tr(["Life size 1:1", "Originalgröße 1:1", "Grandeur nature 1:1", "Tamaño real 1:1", "Naturlig størrelse 1:1"])).tag(true)
                Text(tr(["Miniature 1:5", "Miniatur 1:5", "Miniature 1:5", "Miniatura 1:5", "Miniature 1:5"])).tag(false)
            }.pickerStyle(.segmented)
            ForEach(exhibits.selection) { item in
                Link(item.title(de) + " · " + item.measure[de ? 1 : 0], destination: item.source)
            }
            HStack {
                Button(tr(["Cancel", "Abbrechen", "Annuler", "Cancelar", "Annuller"])) { choosing = false }
                Spacer()
                Button(tr(["View in room", "Im Raum ansehen", "Voir dans la pièce", "Ver en la habitación", "Se i rummet"])) {
                    busy = true
                    choosing = false
                    Task {
                        switch await open(id: SpatialExhibits.space) {
                        case .opened, .userCancelled: break
                        default: exhibits.failed = true
                        }
                        busy = false
                    }
                }
                .buttonStyle(.borderedProminent).disabled(exhibits.selection.isEmpty || busy)
            }
        }.padding(36).frame(width: 650)
    }
}
#endif
