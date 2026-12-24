import AVFoundation
import SwiftUI

/// Music for the whole app. One switch turns it on everywhere, and the choice stays for the next visit.
@MainActor @Observable
final class Music {
    static let shared=Music()
    private static let key="musicOn"
    private(set) var on=UserDefaults.standard.bool(forKey:key)
    private(set) var title="The British Grenadiers · US Army Strings"
    @ObservationIgnored private var player:AVAudioPlayer?
    func toggle() {
        on.toggle()
        UserDefaults.standard.set(on,forKey:Self.key)
        if on {resume()} else {player?.setVolume(0,fadeDuration:0.4);Task {try? await Task.sleep(for:.seconds(0.4));if !on {player?.pause()}}}
    }
    /// Starts or goes on, for example after the app was in the background.
    func resume() {
        guard on else {return}
        player=player ?? (try? AVAudioPlayer(contentsOf:CollectionFiles.url("grenadiers.mp3")))
        player?.numberOfLoops = -1
        player?.volume=0.4
        player?.play()
    }
    func pause() {player?.pause()}
}

struct MusicButton: View {
    let tr:Lang
    /// With words on the start page, as a symbol elsewhere.
    var wide=false
    var body: some View {
        let music=Music.shared,name=music.on ? tr("Music on","Musik an"):tr("Music off","Musik aus")
        Button {music.toggle()} label: {
            HStack(spacing:12) {
                Image(systemName:music.on ? "speaker.wave.2.fill":"speaker.slash.fill").frame(width:34)
                if wide {Text(name)}
            }
        }.buttonStyle(.tv(on:music.on)).accessibilityLabel(name).accessibilityIdentifier("music")
    }
}
