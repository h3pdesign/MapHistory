import SwiftUI

/// What the register of ships opens with: a ship, or a choice of them.
struct ShipStart: Hashable {
    var ship:String?
    var period=""
    var stories=false
    /// A ship drawn in detail, such as "resolution".
    var detail:String?
}

/// Every ship of the expeditions and sea battles, packed by scripts/tv-collections.mjs from public/ships.
struct ShipData: Decodable, Sendable {
    struct Named:Decodable,Sendable,Identifiable {let id:String;let name:[String];let one:[String]?}
    struct Period:Decodable,Sendable,Identifiable {let id:String;let from,to:Int;let name:[String]}
    struct Voyage:Decodable,Sendable,Identifiable {let id:String;let years:[String];let people:String;let text:[String]}
    struct Fight:Decodable,Sendable,Identifiable {
        let id:String
        /// Ships of this type, on the page of a type.
        let count:Int?
        let leader,fate,losses:[String]?
        let guns:Int?
    }
    struct Entry:Decodable,Sendable {let date,text:[String]}
    /// What a ship carries, line by line, and where that is known from.
    struct Arms:Decodable,Sendable {
        struct Line:Decodable,Sendable {let count:String;let what:[String];let place:[String]?}
        let lines:[Line]
        let note:[String]
    }
    struct Days:Decodable,Sendable {let event:Int;let name:[String]}
    struct Ship:Decodable,Sendable,Identifiable,Equatable {
        let id:String
        let name:[String]
        let country,kind,model:String
        let from:Int
        let to,guns,men:Int?
        /// A page for all ships of a type whose names are not known.
        let common:Bool?
        let type,story,about,built,size,rig,crew,fate,look:[String]?
        let voyager,liner,steel:Bool?
        /// The place of its guns in the list of all.
        let armed:Int?
        /// Its years are those from the commissioning to the end, not only those of this atlas.
        let dated:Bool?
        let link:String?
        let days:Days?
        let voyages:[Voyage]?
        let battles:[Fight]?
        /// Parts or all of the story still lack a source.
        let unsure:String?
        let history:[Entry]?
        let sources:[String]
        static func ==(a:Ship,b:Ship)->Bool {a.id==b.id}
        var file:String {"ships/"+model+".webp"}

        func years(_ tr:Lang)->String {
            func year(_ y:Int)->String {ArtData.year(y,nil,tr)}
            guard let to,to != from else {return year(from)}
            return from<0 && to<0 ? "\(-from)–"+year(to):year(from)+" – "+year(to)
        }
        func sort(_ tr:Lang)->String {type.map { tr($0) } ?? ShipData.shared?.kind(kind)?.one.map { tr($0) } ?? ""}
        func strength(_ tr:Lang)->String {
            men.map { tr("about \(tr.number($0)) men","etwa \(tr.number($0)) Mann") } ?? guns.map { tr("\(tr.number($0)) guns","\(tr.number($0)) Kanonen") } ?? ShipData.shared?.kind(kind)?.one.map { tr($0) } ?? ""
        }
    }
    let periods:[Period]
    let kinds,countries:[Named]
    let ships:[Ship]
    let arms:[Arms]
    static let shared:ShipData?=CollectionFiles.read("ships/register")
    private static let places=Dictionary(uniqueKeysWithValues:(shared?.ships ?? []).enumerated().map { ($1.id,$0) })

    /// Letters without marks, as people type them.
    static func plain(_ s:String)->String {
        [("ø","o"),("æ","ae"),("ł","l"),("ʻ",""),("’",""),("'","")].reduce(Archive.normalize(s)) { $0.replacingOccurrences(of:$1.0,with:$1.1) }
    }
    func kind(_ id:String)->Named? {kinds.first { $0.id==id }}
    func country(_ id:String)->[String] {countries.first { $0.id==id }?.name ?? ["",""]}
    func ship(_ id:String)->Ship? {Self.places[id].map { ships[$0] }}
    /// The ship of a battle by her name there. Ships without a name of their own only have a page for their type.
    func ship(named name:String,in battle:String)->Ship? {
        func bare(_ s:String)->String {
            Self.plain(s).replacingOccurrences(of:"^(hms|uss|sms|css) ",with:"",options:.regularExpression).replacingOccurrences(of:" \\((wreck|wrack)\\)$",with:"",options:.regularExpression)
        }
        let wanted=bare(name)
        return ships.first { ship in ship.common != true && ship.battles?.contains { $0.id==battle } == true && bare(ship.name[0])==wanted }
    }
}

/// The ships that the register shows, chosen as src/shipRegister.js does it on the website.
@MainActor @Observable final class ShipWall {
    @ObservationIgnored private var words:[String:String]=[:]
    @ObservationIgnored private var all:[ShipData.Ship]=[]
    private(set) var found:[ShipData.Ship]=[]
    private(set) var ready=false
    var period="" {didSet {filter()}}
    var kind="" {didSet {filter()}}
    var country="" {didSet {filter()}}
    var stories=false {didSet {filter()}}
    var query="" {didSet {if query != oldValue {filter()}}}
    /// The ship whose page is open. Without one the wall shows.
    private(set) var current:ShipData.Ship?
    /// The ship whose drawings are open. That page lies over the wall and over the page of the ship.
    var detail:String?
    var place:Int? {current.flatMap { found.firstIndex(of:$0) }}

    func load(_ start:ShipStart) async {
        guard !ready else {return}
        let (ships,words)=await Task.detached { Self.read() }.value
        all=ships;self.words=words
        period=start.period;stories=start.stories
        ready=true
        filter()
        current=start.ship.flatMap { ShipData.shared?.ship($0) }
        detail=start.detail
    }
    nonisolated private static func read()->([ShipData.Ship],[String:String]) {
        guard let data=ShipData.shared else {return ([],[:])}
        let battles=Dictionary(BattleInfo.all.map { ($0.id,$0.name) },uniquingKeysWith:{ a,_ in a })
        let words=data.ships.map { s in
            var words=s.name+(data.kind(s.kind).map { $0.name+($0.one ?? []) } ?? [])+data.country(s.country)+(s.type ?? [])+[String(s.from),s.to.map(String.init) ?? ""]+(s.built ?? [])
            for v in s.voyages ?? [] {words+=[v.people]+v.text}
            for b in s.battles ?? [] {words+=(battles[b.id] ?? [])+(b.leader ?? [])}
            return (s.id,ShipData.plain(words.joined(separator:" ")))
        }
        return (data.ships,Dictionary(uniqueKeysWithValues:words))
    }
    private func filter() {
        guard ready else {return}
        let wanted=ShipData.plain(query),within=ShipData.shared?.periods.first { $0.id==period }
        found=all.filter { s in
            (kind.isEmpty || s.kind==kind) && (country.isEmpty || s.country==country) && (!stories || s.story != nil)
                && (within.map { s.from<=$0.to && (s.to ?? s.from)>=$0.from } ?? true) && Archive.matches(words[s.id] ?? "",wanted)
        }
    }
    func open(_ ship:ShipData.Ship) {current=ship}
    func step(_ by:Int) {
        if let i=place,found.indices.contains(i+by) {current=found[i+by]}
    }
    func overview() {current=nil}
}
