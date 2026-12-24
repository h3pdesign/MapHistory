import SwiftUI

@main
struct MapHistoryTV: App {
    @Environment(\.scenePhase) private var phase
    var body: some Scene {
        WindowGroup {CollectionHome().preferredColorScheme(.light)}
            .onChange(of:phase,initial:true) {if phase == .active {Music.shared.resume()} else if phase == .background {Music.shared.pause()}}
    }
}
