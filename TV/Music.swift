import AVFoundation
import SwiftUI

/// Background music that follows the period and theme on the screen. One switch counts for the whole app and stays for the next visit.
/// Port of src/music.js with its pieces.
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
        func shared(_ low:Int,_ high:Int)->Int {min(span[1],high)-max(span[0],low)}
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

    private(set) var on=UserDefaults.standard.bool(forKey:key)
    private(set) var piece:Piece?
    @ObservationIgnored private var scene=Scene.start
    /// The pieces heard so far, so that one sea battle or expedition after another begins with another piece.
    @ObservationIgnored private var heard:[String]=[]
    @ObservationIgnored private var player:AVAudioPlayer?
    @ObservationIgnored private var change:Task<Void,Never>?

    static func named(_ id:String)->Piece? {pieces.first { $0.id==id }}
    static func file(_ piece:Piece)->URL {CollectionFiles.url(piece.file ?? "music/"+piece.id+".mp3")}

    /// Pieces for a region and its visible years, the best first.
    static func choose(_ scene:Scene)->[Piece] {
        // A piece fits well when its years and the visible ones cover much of each other.
        func fit(_ p:Piece)->Double {Double(p.shared(scene.from,scene.to)+1)/Double(max(p.span[1],scene.to)-min(p.span[0],scene.from)+1)}
        func best(_ list:[Piece])->[Piece] {
            list.filter { $0.shared(scene.from,scene.to)>=0 }.sorted { a,b in a.id==scene.first ? b.id != scene.first:b.id==scene.first ? false:fit(a)>fit(b) }
        }
        var own=best(pieces.filter { $0.areas.contains(scene.area) })
        if let sides=scene.sides {
            let theirs=own.filter { $0.nations?.contains { sides.contains($0) }==true },alone=theirs.filter { $0.alone==true }
            own=alone.isEmpty ? theirs+own.filter { $0.nations==nil }:alone
        }else if scene.area=="n" {own.removeAll { $0.alone==true }}
        if scene.area=="x" {
            own=own.filter { $0.places?.contains { scene.places.contains($0) }==true }+own.filter { $0.places==nil }
        }
        if !own.isEmpty {return own}
        let wide=best(pieces.filter { $0.general==true })
        return wide.isEmpty ? pieces.filter { $0.id=="modern" }:wide
    }

    private func opening(_ list:[Piece])->Piece? {
        guard scene.sides != nil || scene.area=="x" else {return list.first}
        return list.min { (heard.lastIndex(of:$0.id) ?? -1)<(heard.lastIndex(of:$1.id) ?? -1) }
    }

    func toggle() {
        on.toggle()
        UserDefaults.standard.set(on,forKey:Self.key)
        change?.cancel()
        if on {resume()} else {player?.pause()}
    }
    /// Says what is on the screen. A piece that still fits goes on, another follows when the view rests.
    func set(_ next:Scene) {
        guard next != scene else {return}
        scene=next
        change?.cancel()
        guard on else {return}
        change=Task {
            try? await Task.sleep(for:.seconds(1.5))
            guard !Task.isCancelled else {return}
            let list=Self.choose(scene)
            guard !list.contains(where:{ $0.id==piece?.id }),let first=opening(list) else {return}
            player?.setVolume(0,fadeDuration:0.7)
            try? await Task.sleep(for:.seconds(0.7))
            if !Task.isCancelled {start(first)}
        }
    }
    /// Starts or goes on, for example after the app was in the background.
    func resume() {
        guard on else {return}
        let list=Self.choose(scene)
        if let player,let piece,list.contains(where:{ $0.id==piece.id }) {
            player.volume=Self.volume(piece)
            player.play()
        }else if let first=opening(list) {start(first)}
    }
    func pause() {player?.pause()}
    func next() {
        guard on else {return}
        change?.cancel()
        let list=Self.choose(scene)
        guard !list.isEmpty else {return}
        start(list[((list.firstIndex { $0.id==piece?.id } ?? -1)+1)%list.count])
    }
    private static func volume(_ piece:Piece)->Float {Float(0.4*(piece.gain ?? 1))}
    private func start(_ next:Piece) {
        player?.stop()
        piece=next
        heard.append(next.id)
        player=try? AVAudioPlayer(contentsOf:Self.file(next))
        player?.delegate=self
        player?.volume=Self.volume(next)
        player?.play()
    }
}
extension Music:AVAudioPlayerDelegate {
    nonisolated func audioPlayerDidFinishPlaying(_ player:AVAudioPlayer,successfully flag:Bool) {
        Task { @MainActor in next() }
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
