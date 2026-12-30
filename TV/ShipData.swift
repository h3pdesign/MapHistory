import SwiftUI

/// What the register of ships opens with: a ship, or a choice of them.
struct ShipStart: Hashable {
    var ship:String?
    /// "ships", "arms" for tanks and guns, or "units" for soldiers.
    var part=""
    var period="",kind="",order="kind",query=""
    var stories=false
    /// A ship drawn in detail, such as "resolution".
    var detail:String?
    init(ship:String?=nil,period:String="",kind:String="",part:String="",stories:Bool=false,detail:String?=nil) {self.part=part;self.ship=ship;self.period=period;self.kind=kind;self.stories=stories;self.detail=detail}
    /// Links such as #ships?ship=bismarck, #ships?type=liner or #ships?special=resolution.
    init?(link:String) {
        guard link.hasPrefix("#ships") else {return nil}
        let asked=URLComponents(string:"?"+(link.split(separator:"?").dropFirst().first ?? ""))?.queryItems ?? []
        func value(_ name:String)->String? {asked.first { $0.name==name }?.value}
        self.init(ship:value("ship"),period:value("period") ?? "",kind:value("type") ?? "",part:value("part") ?? "",stories:asked.contains { $0.name=="stories" },detail:value("special"))
        order=value("order") ?? order;query=value("q") ?? ""
    }
}

/// Every ship of the expeditions and sea battles, the tanks, guns and units of soldiers, packed by scripts/tv-collections.mjs from public/ships and src/land.
struct ShipData: Decodable, Sendable {
    struct Named:Decodable,Sendable,Identifiable {let id:String;let name:[String];let one:[String]?}
    /// A part of the register with the kinds that belong to it.
    struct Part:Decodable,Sendable,Identifiable {let id:String;let name,kinds:[String]}
    struct Fact:Decodable,Sendable {let name,text:[String]}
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
        struct Line:Decodable,Sendable {let count:String;let what:[String];let place:[String]?;let level,each:Int?;let mixed:Bool?}
        let lines:[Line]
        /// Which bands its colours come from: shot or steel.
        let scale:String?
        let note:[String]
    }
    /// The number of guns, or the heaviest gun of a steel ship, with its band from 1 to 6.
    struct Badge:Decodable,Sendable {
        let level:Int
        let rank:Double
        let steel:Bool?
        let text:[String]
        var scale:String {steel==true ? "steel":"sail"}
    }
    struct Moment:Decodable,Sendable {let event,year:Int;let name:[String]}
    struct Days:Decodable,Sendable {let event:Int;let name:[String]}
    struct Ship:Decodable,Sendable,Identifiable,Equatable {
        let id:String
        let name:[String]
        let country,kind,model:String
        let from:Int
        let to,guns,men:Int?
        /// A page for all ships of a type whose names are not known.
        let common:Bool?
        let type,story,about,built,size,rig,crew,fate:[String]?
        /// How far the model can be trusted.
        let doubts:[String]
        /// Its themes in History of the World, by their marks, and its events by their place in the list of all.
        let themes:String?
        let events:[Int]?
        /// In metres.
        let length:Double?
        let voyager,liner,steel:Bool?
        /// Her model has her own length and beam.
        let own:Bool?
        /// The place of its engine, sails or oars in the list of all.
        let drive:Int?
        /// The place of its guns in the list of all.
        let armed:Int?
        let battery:GunSound.Battery?
        let badge:Badge?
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
        /// A tank, a gun or a unit of soldiers, with its facts, its events and the models of the same time.
        let land:Bool?
        /// Its group in the overview of all models.
        let group:String?
        let facts:[Fact]?
        let happened:[Moment]?
        let near:[String]?
        static func ==(a:Ship,b:Ship)->Bool {a.id==b.id}
        var file:String {"ships/"+model+".webp"}

        func years(_ tr:Lang)->String {
            func year(_ y:Int)->String {ArtData.year(y,nil,tr)}
            guard let to,to != from else {return year(from)}
            return from<0 && to<0 ? "\(-from)–"+year(to):year(from)+" – "+year(to)
        }
        func sort(_ tr:Lang)->String {type.map { tr($0) } ?? ShipData.shared?.kind(kind)?.one.map { tr($0) } ?? ""}
        func strength(_ tr:Lang)->String {
            if land==true {return sort(tr)}
            return men.map { tr("about \(tr.number($0)) men","etwa \(tr.number($0)) Mann") } ?? guns.map { tr("\(tr.number($0)) guns","\(tr.number($0)) Kanonen") } ?? ShipData.shared?.kind(kind)?.one.map { tr($0) } ?? ""
        }
    }
    /// What is heard of a vehicle.
    struct Drive:Decodable,Sendable {
        /// For src/tv/motors.js.
        let order:String
        let words:[String]
        /// An engine, not sails or oars.
        let engine:Bool
    }
    let periods:[Period]
    let parts:[Part]
    let kinds,countries:[Named]
    let ships:[Ship]
    let arms:[Arms]
    let drives:[Drive]
    let events:[Moment]
    let orders:[Named]
    /// The names of the colours of the guns, the heaviest first, by their scale.
    let bands:[String:[[String]]]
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
    /// The ships found, in groups or in one row, as `order` has it.
    private(set) var parts:[WallPart<ShipData.Ship>]=[]
    /// The halls with the ships found.
    private(set) var wing=MuseumData.Wing(halls:[])
    /// Whether the halls can show the choice. Another order, stories, bands of guns and periods belong to the gallery.
    var suits:Bool {order=="kind" && period.isEmpty && guns.isEmpty && !stories}
    /// The tile that was pressed last.
    var pressed:String?
    private(set) var ready=false
    var period="" {didSet {filter()}}
    var kind="" {didSet {filter()}}
    /// Ships, tanks and guns, or soldiers. Without a choice all of them show.
    var part="" {didSet {
        if !kind.isEmpty,let kinds=kinds,!kinds.contains(kind) {kind=""}
        filter()
    }}
    /// The kinds of the chosen part.
    var kinds:[String]? {ShipData.shared?.parts.first { $0.id==part }?.kinds}
    var country="" {didSet {filter()}}
    var theme="" {didSet {filter()}}
    var order="kind" {didSet {if order != oldValue {filter()}}}
    var tr=Lang(de:Lang.preferred) {didSet {if tr.de != oldValue.de {arrange()}}}
    var stories=false {didSet {filter()}}
    /// A band of guns, such as "sail6" for a hundred and more.
    var guns="" {didSet {filter()}}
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
        part=start.part;period=start.period;stories=start.stories;kind=start.kind;order=start.order;query=start.query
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
            for mark in s.themes ?? "" {words+=AtlasData.area(String(mark))?.name ?? []}
            if s.country=="germany",s.from>1919,s.steel==true {words.append("Kriegsmarine")}
            for v in s.voyages ?? [] {words+=[v.people]+v.text}
            for e in s.happened ?? [] {words+=e.name}
            for b in s.battles ?? [] {words+=(battles[b.id] ?? [])+(b.leader ?? [])}
            return (s.id,ShipData.plain(words.joined(separator:" ")))
        }
        return (data.ships,Dictionary(uniqueKeysWithValues:words))
    }
    private func filter() {
        guard ready else {return}
        let wanted=ShipData.plain(query),within=ShipData.shared?.periods.first { $0.id==period }
        let kinds=kinds,special=part==ShipHalls.special ? Set((ShipHalls.shared?.wonder ?? []).flatMap(\.models)):nil
        found=all.filter { s in
            (kinds?.contains(s.kind) != false) && (special?.contains(s.id) != false) && (kind.isEmpty || s.kind==kind) && (country.isEmpty || s.country==country) && (theme.isEmpty || s.themes?.contains(theme)==true) && (!stories || s.story != nil)
                && (guns.isEmpty || s.badge.map { $0.scale+String($0.level)==guns }==true)
                && (within.map { s.from<=$0.to && (s.to ?? s.from)>=$0.from } ?? true) && Archive.matches(words[s.id] ?? "",wanted)
        }
        if suits {wing=ShipHalls.shared?.wing(found,part:part,plain:query.isEmpty && kind.isEmpty && country.isEmpty && theme.isEmpty) ?? .init(halls:[])}
        arrange()
    }
    /// Takes back what the halls cannot show.
    func enterHalls() {
        stories=false;guns="";period="";order="kind"
    }
    /// Whether nothing is chosen, so that the ships drawn in detail stand above the wall.
    var plain:Bool {(part.isEmpty || part=="ships") && order=="kind" && query.isEmpty && kind.isEmpty && country.isEmpty && theme.isEmpty && period.isEmpty && guns.isEmpty && !stories}
    /// Leads from a chosen group back to all of them.
    var widen:(()->Void)? {
        if order=="kind",!kind.isEmpty {return { self.kind="" }}
        if order=="country",!country.isEmpty {return { self.country="" }}
        if order=="theme",!theme.isEmpty {return { self.theme="" }}
        if order=="period",!period.isEmpty {return { self.period="" }}
        return part.isEmpty ? nil:{ self.part="" }
    }
    /// The best known ships stand for their group.
    private static func fame(_ s:ShipData.Ship)->Int {
        (ShipDetail.of(s.id) != nil ? 1000:0)+(s.story != nil ? 100:0)+(s.battles?.count ?? 0)*10+min(9,s.history?.count ?? 0)-(s.common==true ? 500:0)
    }
    private func arrange() {
        guard ready,let data=ShipData.shared else {return}
        typealias Part=WallPart<ShipData.Ship>
        let tr=tr
        var groups:[(id:String,title:String,items:[ShipData.Ship],open:(()->Void)?)]=[]
        switch order {
        case "kind":
            let by=Dictionary(grouping:found,by:\.kind)
            groups=data.kinds.compactMap { k in by[k.id].map { (k.id,tr(k.name),$0,{ [weak self] in self?.kind=k.id }) } }
        case "country":
            let by=Dictionary(grouping:found,by:\.country),list=data.countries.compactMap { c in by[c.id].map { (c,$0) } }
            let large=list.filter { $0.1.count > 4 }.sorted { $0.1.count > $1.1.count },rest=list.filter { $0.1.count < 5 }
            // Countries with a few ships share the last group.
            let share = !large.isEmpty && rest.count > 1
            groups=(share ? large:list).map { c,ships in (c.id,tr(c.name),ships,{ [weak self] in self?.country=c.id }) }
            if share {groups.append(("other",tr("Other countries","Andere Länder"),rest.flatMap(\.1),nil))}
        case "theme":
            var by:[Character:[ShipData.Ship]]=[:]
            for s in found {for mark in s.themes ?? "" where theme.isEmpty || theme==String(mark) {by[mark,default:[]].append(s)}}
            groups=by.compactMap { mark,ships in AtlasData.area(String(mark)).map { (String(mark),tr($0.name),ships,{ [weak self] in self?.theme=String(mark) }) } }
                .sorted { ($1.items.count,$0.id)<($0.items.count,$1.id) }
        case "period":
            groups=data.periods.filter { period.isEmpty || $0.id==period }.compactMap { p in
                let ships=found.filter { $0.from<=p.to && ($0.to ?? $0.from)>=p.from }
                return ships.isEmpty ? nil:(p.id,tr(p.name),ships,{ [weak self] in self?.period=p.id })
            }
        case "year": parts=Part.headed(found) { Century.name($0.from,tr) };return
        case "name":
            let sorted=found.map { ($0,tr($0.name)) }.sorted { $0.1.localizedStandardCompare($1.1) == .orderedAscending }
            let heads=Dictionary(sorted.map { ($0.0.id,String(ShipData.plain($0.1).first { $0.isLetter } ?? "#").uppercased()) },uniquingKeysWith:{ a,_ in a })
            parts=Part.headed(sorted.map(\.0)) { heads[$0.id] ?? "" };return
        case "guns":
            let sorted=found.enumerated().sorted { ($1.element.badge?.rank ?? -1,$0.offset)<($0.element.badge?.rank ?? -1,$1.offset) }.map(\.element)
            parts=Part.headed(sorted) { GunBand.title($0,tr) };return
        case "length": parts=[Part(id:"length",items:found.filter { $0.length != nil }.sorted { ($0.length ?? 0)>($1.length ?? 0) })];return
        default: break
        }
        guard groups.count>1 else {parts=[Part(id:"all",items:found)];return}
        parts=Part.groups(groups.map { g in
            // Equal ships keep their order in time.
            let best=g.items.enumerated().map { (n:$0,fame:Self.fame($1),ship:$1) }.sorted { ($1.fame,$0.n)<($0.fame,$1.n) }.map(\.ship)
            return (g.id,g.title,best,g.open)
        })
    }
    func open(_ ship:ShipData.Ship) {current=ship}
    func step(_ by:Int) {
        if let i=place,found.indices.contains(i+by) {current=found[i+by]}
    }
    func overview() {current=nil}
}
