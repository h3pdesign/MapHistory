import AVFoundation
import SwiftUI

/// Background music that follows the period and theme on the screen. One switch counts for the whole app and stays for the next visit.
/// The original score accompanies exploration. Historical recordings remain available to exhibits by name.
@MainActor @Observable
final class Music:NSObject {
    struct Piece:Decodable,Identifiable {
        let id:String
        let name,about:[String]
        let span:[Int]
        /// Regions with this music, by the letters of the regions. x stands for the expeditions, w for the battles of Napoleon.
        let areas:String
        let general:Bool?
        /// For a sea battle: the piece plays only where one of these names stands among the two sides. Alone keeps music of other countries out.
        let nations:[String]?
        let alone:Bool?
        /// On an expedition the piece plays only where the journey names one of these places.
        let places:[String]?
        let file:String?
        let gain:Double?
    }
    struct Scene:Equatable {
        var area="A",from=1919,to=2026
        /// A battle can name its own piece.
        var first:String?
        /// Who fights in a sea battle, in English.
        var sides:String?
        /// The words of an expedition, among them its places.
        var places:Set<String>=[]
        static let start=Scene(),stones=Scene(area:"m",from:-4000,to:-1700)
    }
    static let shared=Music()
    private static let key="musicOn"
    private static let pieces:[Piece]=CollectionFiles.read("pieces") ?? []
    private static let score:[Piece]=CollectionFiles.read("score") ?? []

    private(set) var on=UserDefaults.standard.bool(forKey:key)
    private(set) var piece:Piece?
    @ObservationIgnored private var scene=Scene.start
    @ObservationIgnored private var lead:String?
    @ObservationIgnored private var paused=false
    @ObservationIgnored private var recordPlaying=false
    private var audible:Bool {on && !paused && !recordPlaying}
    @ObservationIgnored private var player:AVAudioPlayer?
    @ObservationIgnored private var change:Task<Void,Never>?

    static func named(_ id:String)->Piece? {pieces.first { $0.id==id }}
    static func file(_ piece:Piece)->URL {CollectionFiles.url(piece.file ?? "music/"+piece.id+".mp3")}

    /// The area's theme comes first, then the remaining tracks in catalogue order.
    static func choose(_ scene:Scene)->[Piece] {
        let year=(scene.from+scene.to)/2
        let theme=score.first { $0.areas.contains(scene.area) }
        let period=score.first { $0.span.count==2 && $0.span[0]<=year && year<=$0.span[1] }
        guard let first=theme ?? period ?? score.first else {return []}
        return [first]+score.filter { $0.id != first.id }
    }
    func toggle() {
        on.toggle()
        UserDefaults.standard.set(on,forKey:Self.key)
        if on {continueScore()} else {quiet()}
    }
    /// A manually selected track survives changes within the same theme.
    func set(_ next:Scene) {
        guard next != scene else {return}
        scene=next
        guard audible else {return}
        change?.cancel()
        guard let first=Self.choose(scene).first,first.id != lead else {return}
        change=Task {
            try? await Task.sleep(for:.seconds(1.5))
            if !Task.isCancelled,audible {start(first)}
        }
    }
    func pause() {paused=true;quiet()}
    func resume() {paused=false;continueScore()}
    func record(_ playing:Bool) {
        recordPlaying=playing
        if playing {quiet()} else {continueScore()}
    }
    private func quiet() {
        change?.cancel()
        guard let player,player.isPlaying else {return}
        player.setVolume(0,fadeDuration:0.14)
        change=Task {
            try? await Task.sleep(for:.milliseconds(150))
            if !Task.isCancelled {player.pause()}
        }
    }
    private func continueScore() {
        guard audible else {return}
        change?.cancel()
        guard let first=Self.choose(scene).first else {return}
        if let player,let piece,first.id==lead {
            if !player.isPlaying {player.volume=0;player.play()}
            player.setVolume(Self.volume(piece),fadeDuration:0.36)
        }else {start(first)}
    }
    func next() {
        guard audible else {return}
        change?.cancel()
        let list=Self.choose(scene)
        guard !list.isEmpty else {return}
        start(list[((list.firstIndex { $0.id==piece?.id } ?? -1)+1)%list.count])
    }
    private static func volume(_ piece:Piece)->Float {Float(min(1,max(0,0.34*(piece.gain ?? 1))))}
    private func start(_ next:Piece) {
        guard let fresh=try? AVAudioPlayer(contentsOf:Self.file(next)) else {return}
        fresh.volume=0;fresh.delegate=self
        guard fresh.play() else {return}
        if let old=player,old.isPlaying {
            old.delegate=nil
            old.setVolume(0,fadeDuration:0.42)
            Task {
                try? await Task.sleep(for:.milliseconds(450))
                old.stop()
            }
        }
        player=fresh;piece=next;lead=Self.choose(scene).first?.id
        fresh.setVolume(Self.volume(next),fadeDuration:0.52)
    }
}
extension Music:AVAudioPlayerDelegate {
    nonisolated func audioPlayerDidFinishPlaying(_ player:AVAudioPlayer,successfully flag:Bool) {
        let finished=ObjectIdentifier(player)
        Task { @MainActor in
            guard let current=self.player,ObjectIdentifier(current)==finished else {return}
            next()
        }
    }
}

/// The music switch, and once it is on, a button for the next piece.
struct MusicButton: View {
    let tr:Lang
    /// With words on the start page, as symbols elsewhere.
    var wide=false
    var body: some View {
        let music=Music.shared,name=music.on ? tr("Music on","Musik an"):tr("Music off","Musik aus")
        HStack(spacing:10) {
            if music.on {
                Button {music.next()} label: {
                    HStack(spacing:12) {
                        Image(systemName:"forward.end.fill")
                        if wide,let piece=music.piece {Text(tr(piece.name))}
                    }
                }.buttonStyle(.tv).accessibilityLabel(tr("Next piece","Nächstes Stück")).accessibilityIdentifier("nextPiece")
            }
            Button {music.toggle()} label: {
                HStack(spacing:12) {
                    Image(systemName:music.on ? "speaker.wave.2.fill":"speaker.slash.fill").frame(width:34)
                    if wide {Text(name)}
                }
            }.buttonStyle(.tv(on:music.on)).accessibilityLabel(name).accessibilityIdentifier("music")
        }
    }
}

/// Title of a page with the music switch. The piece that plays stands below.
struct PageTitle: View {
    let title:String
    var note=""
    let tr:Lang
    var body: some View {
        HStack(alignment:.top,spacing:12) {
            VStack(alignment:.leading,spacing:4) {
                Text(title).font(.system(size:36,weight:.bold)).foregroundStyle(Color.ink).lineLimit(1).minimumScaleFactor(0.6)
                if !note.isEmpty {Text(note).lineLimit(1).minimumScaleFactor(0.7)}
                if Music.shared.on,let piece=Music.shared.piece {
                    HStack(spacing:8) {Image(systemName:"music.note").accessibilityHidden(true);Text(tr(piece.name)).lineLimit(1)}
                        .accessibilityElement(children:.combine).accessibilityLabel(tr(piece.name))
                }
            }.font(.small).foregroundStyle(Color.quiet)
            Spacer(minLength:0)
            MusicButton(tr:tr)
        }.foregroundStyle(Color.ink).focusSection()
    }
}
