import SwiftUI
import ImageIO
import os

enum CollectionFiles {
    static func url(_ file:String) -> URL {
        Bundle.main.bundleURL.appendingPathComponent("Collections").appendingPathComponent(file)
    }
    /// Kinds of files that scripts/tv-collections.mjs packs. Keep the two lists the same.
    private static let packed:Set=["json","levels","course","coast","coastindex","shoal","hull","rope","mesh","index","rgba"]
    static func data(_ file:String) -> Data? {
        let from=url(file)
        guard let data=try? Data(contentsOf:from) else {return nil}
        guard packed.contains(from.pathExtension) else {return data}
        return try? (data as NSData).decompressed(using:.zlib) as Data
    }
    /// Reads many files at once, on all cores.
    static func data(_ files:[String]) -> [String:Data] {
        let read=OSAllocatedUnfairLock(initialState:[String:Data]())
        DispatchQueue.concurrentPerform(iterations:files.count) { i in
            guard let next=data(files[i]) else {return}
            read.withLock { $0[files[i]]=next }
        }
        return read.withLock { $0 }
    }
    static func text(_ file:String) -> String? {data(file).flatMap { String(data:$0,encoding:.utf8) }}
    static func read<T:Decodable>(_ name:String) -> T? {
        guard let data=Self.data(name+".json") else {return nil}
        do {return try JSONDecoder().decode(T.self,from:data)}
        catch {
            assertionFailure("\(name).json: \(error)")
            return nil
        }
    }
    static func image(_ file:String,limit:Int=4096) -> UIImage? {image(at:url(file),limit:limit)}
    static func image(at url:URL,limit:Int) -> UIImage? {
        guard let source=CGImageSourceCreateWithURL(url as CFURL,nil),
              let image=CGImageSourceCreateThumbnailAtIndex(source,0,[
                kCGImageSourceCreateThumbnailFromImageAlways:true,
                kCGImageSourceThumbnailMaxPixelSize:limit,
                kCGImageSourceShouldCacheImmediately:true
              ] as CFDictionary) else {return nil}
        return UIImage(cgImage:image)
    }
}

/// A place in the app that the start page or another view can open directly.
enum Destination: Hashable {
    case heritage(HeritageStart),history(area:String,chart:String="",query:String="",event:Int?=nil,look:AtlasModel.Look?=nil),story(String,step:Int=0),bench(String,preset:String?=nil),astronomer(String),napoleon(String),slaveTrade(String),enlightenment(String),warPiece(String),piece(String,String),stone(String,String),site(String),cityTable(String),leaders(String?=nil),leader(String),writer(String,work:Int?=nil),inventions(InventionStart=InventionStart()),rulers(FamilyTrees.Start),art(ArtStart),ships(ShipStart),models(ModelsStart),compare(CompareStart),moon(MoonStart),orders(OrdersStart),lineage(LineageStart),raids(RaidsStart),zeppelins(ZeppelinStart),aviation(AviationStart),wars(WarsStart),navies(NaviesStart),armies(ArmiesStart),historians(HistoriansStart),civilisations(CivStart),science(ScienceStart),expeditions(String?),journey(String),battles,battle(String,phase:Double?=nil),city(String,year:Int?=nil,sight:Int?=nil),castle(String,part:String?=nil),maps(String?),research(String?),questions,search(String),laboratory(String?),table(TableStart),museum(String,view:String?=nil)

    /// A page that a link of the website names, such as #moon?mission=apollo11 or #worldwars?war=2.
    init?(link:String) {
        if let page=Self.newer(link) {self=page;return}
        if let start=MoonStart(link:link) {self = .moon(start);return}
        if let start=ShipStart(link:link) {self = .ships(start);return}
        if let start=ModelsStart(link:link) {self = .models(start);return}
        if let start=CompareStart(link:link) {self = .compare(start);return}
        if link.hasPrefix("#history?area=ĉ&raids="),case let plane=String(link.dropFirst("#history?area=ĉ&raids=".count)),RaidsData.shared?.planes.contains(where:{ $0.id==plane })==true {self = .raids(.init(view:"aircraft",plane:plane));return}
        // The page of a battle, with the phase to begin with, such as #bismarck-3d?phase=3.
        let parts=link.dropFirst().split(separator:"?",maxSplits:1).map(String.init)
        if let id=parts.first,id.hasSuffix("-3d"),BattleInfo.all.contains(where:{ $0.id==id.dropLast(3) }) {
            let phase=URLComponents(string:"?"+(parts.dropFirst().first ?? ""))?.queryItems?.first { $0.name=="phase" }?.value
            self = .battle(String(id.dropLast(3)),phase:phase.flatMap(Double.init));return
        }
        if let start=HistoriansStart(link:link) {self = .historians(start);return}
        if let start=CivStart(link:link) {self = .civilisations(start);return}
        if let start=TableStart(link:link) {self = .table(start);return}
        if let start=ScienceStart(link:link) {self = .science(start);return}
        if let start=ZeppelinStart(link:link) {self = .zeppelins(start);return}
        if let start=AviationStart(link:link) {self = .aviation(start);return}
        if link=="#forster" {self = .expeditions(nil);return}
        if link.hasPrefix("#castles?castle="),case let id=link.dropFirst(16).prefix(while:{ $0 != "&" }),CastlePlan.all.contains(where:{ $0.id==id }) {self = .castle(String(id));return}
        if link.hasPrefix("#castles?part="),case let id=String(link.dropFirst(14)),let castle=CastlePlan.all.first(where:{ $0.parts.contains { $0.id==id } }) {self = .castle(castle.id,part:id);return}
        if link=="#castles" || link.hasPrefix("#castles?hall=") {self = .museum("castles");return}
        if link.hasPrefix("#forster?route=") {self = .journey(String(link.dropFirst(15)));return}
        if let id=parts.first,BattleInfo.all.contains(where:{ $0.id==id }) {self = .battle(id);return}
        switch link {
        case "#battles": self = .battles;return
        case "#fleets": if let hunt=AtlasData.hunts.first {self = hunt.route;return}
        case "#maps": self = .maps(nil);return
        case "#research": self = .research(nil);return
        case "#genealogy": self = .rulers(.init());return
        case "#art": self = .art(.init());return
        case "#music": self = .art(.init(mode:"musician"));return
        default: break
        }
        if link.hasPrefix("#fleets?war="),let hunt=AtlasData.hunts.first(where:{ $0.id==link.dropFirst(12) }) {self = hunt.route;return}
        if link=="#history?inventions" {self = .inventions();return}
        if link.hasPrefix("#history?specials="),case let id=String(link.dropFirst(18)),EngineData.of(id) != nil {self = .inventions(.init(kind:"specials",engine:id));return}
        if link.hasPrefix("#history?area="),let area=link.dropFirst(14).split(separator:"&").first {self = .history(area:String(area).removingPercentEncoding ?? String(area));return}
        if link.hasSuffix("-3d"),case let id=String(link.dropFirst().dropLast(3)),CityPlan.all.contains(where:{ $0.id==id }) {self = .city(id);return}
        let second=link.hasSuffix("war=2")
        if link.hasPrefix("#worldwars") {self = .wars(.init(view:second ? "2":"1"));return}
        if link.hasPrefix("#armies") {self = .armies(.init(war:link.components(separatedBy:"war=").dropFirst().first ?? "2"));return}
        if link.hasPrefix("#navies") {self = .navies(.init(war:link.components(separatedBy:"war=").dropFirst().first ?? "2"));return}
        return nil
    }

    /// The pages of the museums, such as #writers?writer=fontane or #biology?organ=heart.
    private static func newer(_ link:String)->Destination? {
        let parts=link.split(separator:"?",maxSplits:1).map(String.init),asked=URLComponents(string:"?"+(parts.dropFirst().first ?? ""))?.queryItems ?? []
        func value(_ name:String)->String? {asked.first { $0.name==name }?.value}
        func has(_ name:String)->Bool {asked.contains { $0.name==name }}
        switch parts.first ?? "" {
        case "#story": return value("id").map { .story($0) }
        case "#writers": return value("writer").map { .writer($0) } ?? .museum("writers")
        case "#napoleon": return value("piece").map { .napoleon($0) } ?? .museum("napoleon")
        case "#slavetrade": return value("piece").map { .slaveTrade($0) } ?? .museum("slavetrade")
        case "#instruments": return value("instrument").map { .piece("instruments",$0) } ?? .museum("instruments")
        case "#everyday": return value("home").map { .piece("everyday",$0) } ?? .museum("everyday")
        case "#spaceflight": return value("item").map { .piece("spaceflight",$0) } ?? .museum("spaceflight",view:value("hall").map { "halls/"+$0 })
        case "#battlefields": return value("battle").map { .battle($0) } ?? .museum("battles")
        case "#germany","#denmark","#antiquity","#egypt","#writing","#money","#myths","#medicine","#americas","#islam","#chinajapan":
            let id=String(parts[0].dropFirst())
            return value("piece").map { .piece(id,$0) } ?? .museum(id,view:value("hall").map { "halls/"+$0 })
        case "#heritage":
            return .heritage(.init(at:value("at").map { $0.split(separator:",").compactMap { Double($0) } },period:value("period"),kind:value("kind")))
        case "#leaders": return value("journey").map { .leader($0) } ?? .leaders()
        case "#sites": return value("site").map { .site($0) } ?? .museum("sites",view:value("hall").map { "halls/"+$0 })
        case "#cities": return value("city").map { .cityTable($0) } ?? .museum("cities",view:value("hall").map { "halls/"+$0 })
        case "#rulers": return .museum("rulers")
        case "#aufklaerung":
            for kind in ["person","work","journey"] {if let id=value(kind) {return .enlightenment(kind+"/"+id)}}
            if has("schiller") {return .museum("enlightenment",view:"schiller"+(value("play").map { "/plays/"+$0 } ?? ""))}
            return .museum("enlightenment",view:["revolution","circle"].first(where:has))
        case "#biology":
            if let id=value("animal") {return .table(.init(kind:"animal",id:id))}
            if let id=value("organ") {return .table(.init(kind:"body",id:"body",part:id))}
            return .museum("biology",view:value("part"))
        case "#chemistry":
            if let id=value("element") {return .table(.init(kind:"element",id:id))}
            if let id=value("lab") {return .table(.init(kind:"chemistry",id:id))}
            return .museum("chemistry",view:value("part"))
        case "#worldwars":
            if let id=value("piece") {return .warPiece(id)}
            return value("war")==nil ? .wars(.init()):nil
        case "#science":
            if let id=value("astronomer") {return .astronomer(id)}
            if has("astronomers") {return .museum("astronomers")}
            // A culture alone has halls of its own. Together with a field it stays a filter.
            if has("cultures") {return .museum("cultures")}
            if let id=value("culture"),!has("field"),!has("entry") {return .museum("cultures",view:id)}
            return has("bench") ? .laboratory("open"):nil
        case "#art","#music":
            let mode=parts[0]=="#music" ? "musician":"artist"
            if let id=value("person") {return .art(.init(mode:mode,person:id))}
            if let id=value("depth") {return .art(.init(mode:"depth",depth:id))}
            if value("show")=="depth" {return .art(.init(mode:"depth"))}
            return value("work").map { .art(.init(work:$0)) }
        case "#maps":
            if let id=value("region") {return .maps(id)}
            return has("all") ? .museum("maps"):nil
        case "#genealogy": return value("person").map { .rulers(.init(person:$0)) }
        case "#history": if value("specials")=="running" {return .inventions(.init(kind:"specials"))}
            return link.hasSuffix("&orders=cards") ? .museum("orders"):nil
        default: return nil
        }
    }

    @MainActor @ViewBuilder var page:some View {
        switch self {
        case .history(let area,let chart,let query,let event,let look): AtlasTV(area:area,chart:chart,query:query,event:event,look:look)
        case .story(let id,let step): StoryTV(id:id,step:step).id(id)
        case .inventions(let start): InventionsPage(start:start)
        case .rulers(let start): FamilyTV(start:start)
        case .art(let start): ArtTV(start:start)
        case .ships(let start): ShipsTV(start:start)
        case .models(let start): ModelsTV(start:start)
        case .compare(let start): CompareTV(start:start)
        case .moon(let start): MoonTV(start:start)
        case .orders(let start): OrdersTV(start:start)
        case .lineage(let start): LineageTV(start:start)
        case .raids(let start): RaidsTV(start:start)
        case .zeppelins(let start): ZeppelinsTV(start:start)
        case .aviation(let start): AviationTV(start:start)
        case .wars(let start): WarsTV(start:start)
        case .navies(let start): NaviesTV(start:start)
        case .armies(let start): ArmiesTV(start:start)
        case .historians(let start): HistoriansTV(start:start)
        case .civilisations(let start): CivilisationsTV(start:start)
        case .science(let start): ScienceTV(start:start)
        case .laboratory(let hall): LaboratoryTV(hall:hall)
        case .astronomer(let id): AstronomerTV(id:id)
        case .napoleon(let id): NapoleonTV(id:id)
        case .warPiece(let id): NapoleonTV(id:id,wars:true)
        case .piece(let museum,let id): NapoleonTV(id:id,country:museum)
        case .stone(let museum,let id): StoneTV(museum:museum,id:id)
        case .site(let id): SiteTV(id:id)
        case .cityTable(let id): CityTableTV(id:id)
        case .leaders(let view): LeadersTV(view:view)
        case .heritage(let start): HeritageTV(start:start)
        case .leader(let id): LeaderTV(id:id)
        case .slaveTrade(let id): SlaveTradeTV(id:id)
        case .enlightenment(let open): EnlightenmentTV(open:open)
        case .writer(let id,let work): WriterTV(id:id,work:work)
        case .bench(let id,let preset): WorkbenchTV(id:id,preset:preset)
        case .table(let start): TableTV(start:start)
        case .museum(let id,let view): MuseumTV(id:id,view:view)
        case .expeditions(let type): AtlasTV(journeys:type)
        case .journey(let id): AtlasTV(journeys:"",trip:id)
        case .battles: BattlesTV()
        case .battle(let id,let phase): if let battle=BattleInfo.all.first(where:{ $0.id==id }) {BattleTV(battle,phase:phase)}
        case .castle(let id,let part): CastleTV(id,part:part)
        case .city(let id,let year,let sight): NeedsPro(title:CityPlan.title(id)) {CityTV(id,year:year,sight:sight)}
        case .maps(let id): RegionalTV(start:id)
        case .research(let id): if let id {ResearchTV(start:id)} else {ResearchTV()}
        case .questions: QuestionsTV()
        case .search(let query): SearchTV(query)
        }
    }
}

/// What scripts/tv-collections.mjs takes over from the start page of the website.
struct StartData: Decodable, Sendable {
    struct War:Decodable,Sendable {let name,short:[String];let tone:String;let ids:[String]}
    struct Journeys:Decodable,Sendable {
        struct Row:Decodable,Sendable {let id,years:String;let name:[String]}
        let name:[String];let tone:String;let rows:[Row]
    }
    let entries:Int
    let wars:[War]
    let journeys:[Journeys]
    struct Tale:Decodable,Sendable {let event:Int;let name:[String]}
    /// The ships drawn in detail.
    let details:[Journeys.Row]
    let liners:[Journeys.Row]
    /// Models that fire.
    let firing:[Journeys.Row]
    /// Battles by their ids.
    let seaBattles:[String]
    /// Models of the register, by their place there.
    struct Model:Decodable,Sendable {let id:String;let years,name:[String]}
    let register:[Model]
    /// What happened to three of the liners, on the map.
    let linerEvents:[Tale]
    /// Figures for the top of the page, from scripts/counts.mjs.
    let models,museums,castles,plans,relatives:Int
    static let shared:StartData?=CollectionFiles.read("start")
}

/// The sections of the start page, in the order and with the entries of the website (src/start.js).
struct Section: Identifiable {
    struct Entry:Identifiable {
        let title:[String]
        var years:[String]?=nil
        let route:Destination
        /// An engine that runs in the picture of its section.
        var engine:EngineData.Engine?=nil
        var id:Destination {route}
        var pro:Bool {if case .city=route {true} else {false}}
    }
    /// A coloured group of entries. One of them is open.
    struct Tab {let name:[String];let tone:String;let entries:[Entry]}
    let id:String
    var kicker:[String]?=nil
    let title:[String]
    var lead:[String]?=nil
    let text:[String]
    let route:Destination
    let entries:[Entry]
    /// Six portraits in place of a picture of its own.
    var faces:[String]=[]
    var tabs:[Tab]=[]
    /// The group that is open at the start.
    var first=0

    @MainActor static let all:[Section]=[history,stories,museums,atelier,engines,cities,castles,expeditions,moon,register,firing,seaBattles,fleets,liners,details,zeppelins,aviation,historians]+lineages+[orders,science,civilisations,wars,raids,battles,maps,genealogy,enlightenment,art,music,weimar,inventions,research]

    @MainActor private static var history:Section {
        let sheets:[(String,String,String)]=[("spruner500","c. 500 CE","Spruner"),("janvier1762","1762","Janvier"),("europe1812","1812","Andriveau-Goujon"),("sduk1844","1844","SDUK"),("rand1912","1912","Rand McNally")]
        let wide=AtlasData.groups[0].areas.map { Entry(title:$0.name,route:.history(area:$0.id)) }
        let cities=CityPlan.all.map { Entry(title:CityPlan.title($0.id),route:.city($0.id)) }
        let groups=AtlasData.groups.dropFirst().map { group in
            Tab(name:group.name,tone:group.tone ?? "#116654",entries:group.areas.map { Entry(title:$0.name,years:$0.time.map(Self.years),route:.history(area:$0.id)) })
        }
        let maps=Tab(name:["Old maps","Alte Karten"],tone:"#5d6470",entries:sheets.map { sheet in
            Entry(title:["Europe "+sheet.1,"Europa "+Lang(de:true).date(sheet.1)],years:[sheet.2,sheet.2],route:.history(area:"U",chart:sheet.0))
        })
        return Section(id:"history",title:["History of the World","Weltgeschichte"],
                       text:["Battles, politics, nature, inventions, people and culture on a globe with a timeline.","Schlachten, Politik, Natur, Erfindungen, Menschen und Kultur auf einem Globus mit Zeitleiste."],
                       route:.history(area:"A"),entries:[Entry(title:["All inventions","Alle Erfindungen"],route:.inventions())]+cities+wide,tabs:groups+[maps])
    }
    /// Years of a theme, such as "221 BCE – 220" or "1839 to today", as spanText() of src/start.js writes them.
    private static func years(_ span:[Int])->[String] {
        let (from,to)=(span[0],span[1])
        return [Lang(de:false),Lang(de:true)].map { tr in
            func before(_ y:Int)->String {(y <= -10000 ? tr.number(-y):String(-y))+tr(" BCE"," v. Chr.")}
            let first=from<0 ? before(from):String(from)
            if to>=2020 {return first+tr(" to today"," bis heute")}
            return from<0 && to<0 ? String(-from)+"–"+before(to):from<0 ? first+" – "+String(to):from==to ? first:"\(from)–\(to)"
        }
    }
    /// The museums of the website, src/museums.js.
    private static var stories:Section {
        Section(id:"stories",title:["Guided stories","Geführte Geschichten"],
                text:["Short tours through the maps, battles, ships, cities and works of the atlas. Each moves on by itself.","Kurze Touren durch die Karten, Schlachten, Schiffe, Städte und Werke des Atlas. Jede läuft von selbst weiter."],
                route:.story(Story.all.first?.id ?? ""),entries:Story.all.map { Entry(title:$0.name,years:["\($0.minutes) minutes","\($0.minutes) Minuten"],route:.story($0.id)) })
    }
    private static var museums:Section {
        Section(id:"museums",title:["The museums","Die Museen"],
                text:["Walk through them, from hall to hall.","Gehen Sie hindurch, von Saal zu Saal."],
                route:.museum("rulers"),entries:[
                    Entry(title:["Rulers and historians","Herrscher und Historiker"],route:.museum("rulers",view:"rome")),Entry(title:["Shoguns","Shōgune"],route:.museum("rulers",view:"shoguns")),
                    Entry(title:["Daily life in a monastery","Alltag im Kloster"],route:.museum("orders",view:"day")),
                    Entry(title:["The human body","Der menschliche Körper"],route:.museum("biology",view:"body")),Entry(title:["Beginning of life","Beginn des Lebens"],route:.museum("biology",view:"life")),
                    Entry(title:["Chemistry laboratory","Chemisches Labor"],route:.museum("chemistry",view:"lab")),
                    Entry(title:["Fontane’s room","Fontanes Zimmer"],route:.museum("writers",view:"fontane")),
                    Entry(title:["The march on Moscow","Der Marsch nach Moskau"],route:.museum("napoleon",view:"march")),
                    Entry(title:["Schiller’s room","Schillers Zimmer"],route:.museum("enlightenment",view:"schiller")),
                    Entry(title:["The great astronomers","Die großen Astronomen"],route:.museum("astronomers")),
                    Entry(title:["Reading inscriptions","Inschriften lesen"],route:.museum("antiquity",view:"extra")),Entry(title:["From mastaba to pyramid","Von der Mastaba zur Pyramide"],route:.museum("egypt",view:"extra")),Entry(title:["Myths on the map","Mythen auf der Karte"],route:.museum("myths",view:"extra")),
                    Entry(title:["Open laboratory","Offenes Labor"],route:.laboratory("open")),Entry(title:["Science: please touch","Wissenschaft zum Anfassen"],route:.laboratory(nil)),Entry(title:["Inventions to use","Erfindungen zum Benutzen"],route:.laboratory("inventions"))])
    }
    @MainActor private static var expeditions:Section {
        let journeys=[Entry(title:["Cook and Forster","Cook und Forster"],route:.expeditions("cook")),Entry(title:["All expeditions","Alle Expeditionen"],route:.expeditions("")),Entry(title:["The leaders","Die Leiter"],route:.leaders()),Entry(title:["In numbers","In Zahlen"],route:.leaders("numbers"))]
        let types=AtlasModel.kinds.dropFirst().map { Entry(title:$0.name,route:.expeditions($0.id)) }
        let groups=(StartData.shared?.journeys ?? []).map { group in
            Tab(name:group.name,tone:group.tone,entries:group.rows.map { Entry(title:$0.name,years:[$0.years,Lang(de:true).date($0.years)],route:.journey($0.id)) })
        }
        return Section(id:"expeditions",title:["Discovering the World","Discovering the World"],
                       text:["Voyages by sea, river, land, ice and air. Follow a journey stop by stop or compare several.","Reisen über See, Flüsse, Land, Eis und durch die Luft. Einer Reise von Station zu Station folgen oder mehrere vergleichen."],
                       route:.expeditions(nil),entries:journeys+types,tabs:groups,first:4)
    }
    private static var battles:Section {
        // Wars with few battles share a group.
        let wars=StartData.shared?.wars ?? [],battle=Dictionary(uniqueKeysWithValues:BattleInfo.all.map { ($0.id,$0) })
        func entries(_ ids:[String])->[Entry] {ids.compactMap { battle[$0] }.map { Entry(title:$0.name,years:[$0.yearText(Lang(de:false)),$0.yearText(Lang(de:true))],route:.battle($0.id)) }}
        let late=wars.filter { (battle[$0.ids[0]]?.year ?? 0)>1865 },years=late.flatMap(\.ids).compactMap { battle[$0]?.year }
        var groups=wars.filter { w in !late.contains { $0.ids==w.ids } }.map { Tab(name:$0.short,tone:$0.tone,entries:entries($0.ids)) }
        if let from=years.min(),let to=years.max() {groups.append(Tab(name:["\(from)–\(to)","\(from)–\(to)"],tone:late[0].tone,entries:entries(late.flatMap(\.ids))))}
        return Section(id:"battles",title:["Battles","Schlachten"],
                text:["Old plans, real terrain and the open sea, animated phase by phase.","Alte Pläne, echtes Gelände und offene See, Phase für Phase animiert."],
                route:.battles,entries:[Entry(title:["All battles","Alle Schlachten"],route:.battles)],tabs:groups,first:3)
    }
    private static var orders:Section {
        let data=OrdersData.shared
        return Section(id:"orders",title:["Monks, nuns and knights","Mönche, Nonnen und Ritter"],
                text:["\(data?.orders.count ?? 0) Christian orders with their habits, rules and ways of life, each in its own colour and with its houses on the map.","\(data?.orders.count ?? 0) christliche Orden mit Ordenskleid, Regel und Lebensweise, jeder in eigener Farbe und mit seinen Häusern auf der Karte."],
                route:.orders(.init()),entries:[
                    Entry(title:["All orders","Alle Orden"],route:.orders(.init())),Entry(title:["Family tree","Stammbaum"],route:.orders(.init(view:"tree"))),
                    Entry(title:["Differences","Unterschiede"],route:.orders(.init(view:"ways"))),Entry(title:["On the map","Auf der Karte"],route:.history(area:OrdersData.area))]
                    + ["benedictines","cistercians","knightstemplar","franciscans","jesuits"].compactMap { id in
                        data?.orders.first { $0.id==id }.map { Entry(title:$0.name,route:.orders(.init(order:id))) }
                    })
    }
    /// The people of an office, one section for each, as src/startLineages.js has them.
    private static var lineages:[Section] {
        LineageIndex.all.compactMap { line in
            line.start.map { start in
                Section(id:"lineage-"+line.file,title:start.name,text:start.text,route:.lineage(.init(file:line.file)),
                        entries:start.views.map { Entry(title:$0.name,route:.lineage(.init(file:line.file,view:$0.id))) }+[Entry(title:["On the map","Auf der Karte"],route:.history(area:line.area))]
                            + start.people.map { Entry(title:$0.name,years:$0.years,route:.lineage(.init(file:line.file,person:$0.key))) },
                        faces:start.people.prefix(6).map { "lineages/"+line.file+"/"+$0.key+"-s.webp" })
            }
        }
    }
    private static var wars:Section {
        Section(id:"worldwars",title:["Museum of the World Wars","Museum der Weltkriege"],
                text:["A museum with 22 halls, from the road to war to the memorials: photographs, how the fronts moved day by day, how many died, and the way to every theme.","Ein Museum mit 22 Sälen, vom Weg in den Krieg bis zu den Denkmälern: Fotografien, wie sich die Fronten Tag für Tag verschoben, wie viele starben und der Weg zu jedem Thema."],
                route:.wars(.init()),entries:[
                    Entry(title:["The course of the First","Verlauf des Ersten"],route:.wars(.init(view:"1"))),Entry(title:["The course of the Second","Verlauf des Zweiten"],route:.wars(.init(view:"2"))),
                    Entry(title:["The dead","Die Toten"],route:.wars(.init(view:"dead"))),Entry(title:["All themes","Alle Themen"],route:.wars(.init(view:"themes")))]
                    + (WarsData.shared?.start ?? []).map { Entry(title:$0.name,years:[$0.years,$0.years],route:$0.goal.route) })
    }
    private static var liners:Section {
        Section(id:"liners",title:["Famous ocean liners","Berühmte Ozeanliner"],
                text:["From the first steamers of 1838 to the Queen Mary 2: their lines, ports and wrecks on the map, and the ships as models to turn.","Von den ersten Dampfern von 1838 bis zur Queen Mary 2: ihre Linien, Häfen und Wracks auf der Karte und die Schiffe als Modelle zum Drehen."],
                route:.history(area:"ł"),entries:[Entry(title:["On the map","Auf der Karte"],route:.history(area:"ł"))]
                    + (StartData.shared?.linerEvents ?? []).map { Entry(title:["The loss of the "+$0.name[0],"Der Untergang der "+$0.name[1]],route:.history(area:"ł",event:$0.event)) }
                    + (StartData.shared?.liners ?? []).map { Entry(title:$0.name,years:[$0.years,$0.years],route:.ships(.init(ship:$0.id))) })
    }
    private static var firing:Section {
        let models=StartData.shared?.firing ?? []
        return Section(id:"firing",title:["Fire the guns","Feuer frei"],
                text:["Turn a model and press Fire: a broadside rolls from bow to stern, turrets swing round, barrels run back and rockets leave their rails, with flash, smoke and thunder.","Drehen Sie ein Modell und drücken Sie auf Feuern: Eine Breitseite rollt vom Bug zum Heck, Türme schwenken, Rohre laufen zurück und Raketen verlassen ihre Schienen, mit Blitz, Rauch und Donner."],
                route:.ships(.init(ship:models.first?.id)),entries:models.map { Entry(title:$0.name,years:[$0.years,$0.years],route:.ships(.init(ship:$0.id))) }
                    + [Entry(title:["All cannons","Alle Kanonen"],route:.ships(.init(kind:"cannon"))),Entry(title:["All tanks","Alle Panzer"],route:.ships(.init(kind:"tank"))),Entry(title:["All ships","Alle Schiffe"],route:.ships(.init(part:"ships")))])
    }
    private static var seaBattles:Section {
        let battle=Dictionary(uniqueKeysWithValues:BattleInfo.all.map { ($0.id,$0) })
        return Section(id:"seabattles",title:["Sea battles in 3D","Seeschlachten in 3D"],
                text:["New: the hunt for the Bismarck, from the Denmark Strait and the Swordfish in the gale to the last battle. Sail along in the greatest battles at sea since Salamis, with the thunder of the guns.","Neu: die Jagd auf die Bismarck, von der Dänemarkstraße über die Swordfish im Sturm bis zum letzten Gefecht. Fahren Sie mit in den größten Seeschlachten seit Salamis, mit dem Donner der Geschütze."],
                route:.battle("bismarck"),entries:(StartData.shared?.seaBattles ?? []).compactMap { battle[$0] }.map { Entry(title:$0.name,years:[$0.yearText(Lang(de:false)),$0.yearText(Lang(de:true))],route:.battle($0.id)) }
                    + [Entry(title:["All battles","Alle Schlachten"],route:.battles),Entry(title:["The navies compared","Die Flotten im Vergleich"],route:.navies(.init()))])
    }
    private static var fleets:Section {
        let wars=AtlasData.hunts.filter { $0.name != nil }
        return Section(id:"fleets",title:["Fleets in motion","Flotten in Bewegung"],
                text:["The great squadrons of the Seven Years’ War, at anchor or at sea, day by day, with the names and guns of their ships. Play the war, or choose another voyage.","Die großen Geschwader des Siebenjährigen Krieges, vor Anker oder auf See, Tag für Tag, mit Namen und Kanonen ihrer Schiffe. Spielen Sie den Krieg ab, oder wählen Sie eine andere Fahrt."],
                route:wars.first?.route ?? .battles,entries:wars.map { Entry(title:$0.name ?? $0.label ?? ["",""],route:$0.route) })
    }
    private static var details:Section {
        Section(id:"details",title:["Famous ships in full detail","Berühmte Schiffe in allen Einzelheiten"],
                text:["Ten ships cut open: rigging, every deck, cabins and guns, redrawn from original plans. Choose a part to learn what it was for and how sure it is.","Zehn Schiffe aufgeschnitten: Takelage, jedes Deck, Kammern und Geschütze, neu gezeichnet nach Originalplänen. Wählen Sie ein Teil und erfahren Sie, wozu es diente und wie sicher es belegt ist."],
                route:.ships(.init(detail:"resolution")),entries:(StartData.shared?.details ?? []).map { Entry(title:$0.name,years:[$0.years,$0.years],route:.ships(.init(detail:$0.id))) }
                    + [Entry(title:["All ships","Alle Schiffe"],route:.ships(.init(part:"ships")))])
    }
    private static var enlightenment:Section {
        let times:[(Int,Int,[String])]=[(1740,1758,["Voltaire and the king","Voltaire und der König"]),(1751,1772,["Encyclopédie and salons","Encyclopédie und Salons"]),
                                        (1770,1783,["Reform and revolt","Reform und Aufstand"]),(1784,1804,["What is Enlightenment?","Was ist Aufklärung?"])]
        return Section(id:"enlightenment",title:["The Enlightenment","Die Aufklärung"],
                       text:["Kant, Lessing, Voltaire and 76 others: where they lived, met and quarrelled.","Kant, Lessing, Voltaire und 76 andere: wo sie lebten, sich trafen und stritten."],
                       route:.history(area:"ą"),entries:times.map { time in Entry(title:time.2,years:["\(time.0)–\(time.1)","\(time.0)–\(time.1)"],route:.history(area:"ą",look:.init(from:time.0,to:time.1))) })
    }
    private static var science:Section {
        let data=ScienceData.shared
        return Section(id:"science",title:["Science and discoveries","Wissenschaft und Entdeckungen"],
                text:["387 discoveries and inventions in time, with pictures and sources: plants, animals, medicine, stars and numbers, and over a hundred by Greeks and Romans.","387 Entdeckungen und Erfindungen in der Zeit, mit Bildern und Quellen: Pflanzen, Tiere, Medizin, Sterne und Zahlen, und über hundert von Griechen und Römern."],
                route:.science(.init()),entries:[
                    Entry(title:["Plants","Pflanzen"],route:.science(.init(field:"plants"))),Entry(title:["Animals","Tiere"],route:.science(.init(field:"animals"))),
                    Entry(title:["Greeks","Griechen"],route:.science(.init(culture:"greek"))),Entry(title:["Romans","Römer"],route:.science(.init(culture:"roman"))),
                    Entry(title:["On the map","Auf der Karte"],route:.history(area:ScienceData.area))]
                    + (data?.start ?? []).compactMap { data?.entries[$0] }.map { Entry(title:$0.name,years:$0.when,route:.science(.init(entry:"\($0.year) \($0.name[0])"))) })
    }
    private static var civilisations:Section {
        Section(id:"civilisations",title:["Civilisations and their technology","Kulturen und ihre Technik"],
                text:["Who could write, sail or cast iron, and since when? 21 civilisations side by side: what arose on the spot and what came from elsewhere.","Wer konnte schreiben, segeln oder Eisen gießen, und seit wann? 21 Kulturen nebeneinander: was vor Ort entstand und was von anderswo kam."],
                route:.civilisations(.init()),entries:(CivData.shared?.techs ?? []).filter { ["writing","numbers","wheel","iron","paper"].contains($0.id) }.map { Entry(title:$0.name,route:.civilisations(.init(view:"tech",tech:$0.id))) })
    }
    private static var historians:Section {
        let data=HistoriansData.shared
        return Section(id:"historians",title:["Greek and Roman historians","Griechische und römische Historiker"],
                text:["49 writers from Hecataeus to Procopius: their lives and works, the journeys they made, and what they say about the events on the map.","49 Autoren von Hekataios bis Prokop: ihr Leben und ihre Werke, ihre Reisen und was sie über die Ereignisse auf der Karte sagen."],
                route:.historians(.init()),entries:[
                    Entry(title:["Journeys","Reisen"],route:.historians(.init(view:"journeys"))),Entry(title:["Passages","Textstellen"],route:.historians(.init(view:"references"))),
                    Entry(title:["Timeline","Zeitleiste"],route:.historians(.init(view:"time"))),Entry(title:["On the map","Auf der Karte"],route:.history(area:HistoriansData.area))]
                    + (data?.start ?? []).compactMap { id in data?.people.first { $0.id==id } }.map { Entry(title:$0.short,years:$0.dates,route:.historians(.init(person:$0.id))) })
    }
    private static var aviation:Section {
        let data=AviationData.shared
        return Section(id:"aviation",title:["Early aviation","Frühe Luftfahrt"],
                text:["From the first gliding flights to armchairs over the ocean in 1939: 36 aircraft as models to turn, pioneers such as Lindbergh and Amelia Earhart, 35 makers and airlines, and their flights on the map.","Von den ersten Gleitflügen bis zum Lehnsessel über dem Ozean 1939: 36 Flugzeuge als Modelle zum Drehen, Pioniere wie Lindbergh und Amelia Earhart, 35 Hersteller und Fluglinien und ihre Flüge auf der Karte."],
                route:.aviation(.init()),entries:[
                    Entry(title:["On the map","Auf der Karte"],route:.history(area:AviationData.area)),Entry(title:["All aircraft","Alle Flugzeuge"],route:.aviation(.init())),
                    Entry(title:["Pioneers","Pioniere"],route:.aviation(.init(view:"pioneers"))),Entry(title:["Lindbergh","Lindbergh"],route:.aviation(.init(item:"lindbergh"))),
                    Entry(title:["Airlines","Fluglinien"],route:.aviation(.init(view:"airlines"))),Entry(title:["Makers","Hersteller"],route:.aviation(.init(view:"makers")))]
                    + (data?.start ?? []).map { Entry(title:$0.name,years:[String($0.year),String($0.year)],route:.aviation(.init(item:$0.id))) })
    }
    private static var zeppelins:Section {
        let data=ZeppelinData.shared
        return Section(id:"zeppelins",title:["Zeppelins","Zeppeline"],
                text:["Fly along with the giants of the air: 20 flights over the landscape in 3D, 46 airships as models and the people behind them.","Mitfliegen mit den Riesen der Luft: 20 Fahrten über die Landschaft in 3D, 46 Luftschiffe als Modelle und die Menschen dahinter."],
                route:.zeppelins(.init()),entries:[
                    Entry(title:["All airships","Alle Luftschiffe"],route:.zeppelins(.init(list:"ships"))),Entry(title:["The people","Die Menschen"],route:.zeppelins(.init(list:"people"))),
                    Entry(title:["On the map","Auf der Karte"],route:.history(area:ZeppelinData.area))]
                    + (data?.start ?? []).map { Entry(title:$0.name,years:[String($0.year),String($0.year)],route:.zeppelins(.init(item:$0.id))) })
    }
    private static var raids:Section {
        let data=RaidsData.shared
        return Section(id:"raids",title:["Germany’s cities in the bombing war","Deutschlands Städte im Bombenkrieg"],
                text:["The great raids of 1940 to 1945 on the map, and how much of each city lay in ruins at the end.","Die großen Angriffe von 1940 bis 1945 auf der Karte, und wie viel von jeder Stadt am Ende in Trümmern lag."],
                route:.raids(.init()),entries:RaidsData.views.map { Entry(title:$0.id=="cities" ? ["All cities","Alle Städte"]:$0.name,route:.raids(.init(view:$0.id))) }
                    + [Entry(title:["On the map","Auf der Karte"],route:.history(area:RaidsData.area))]
                    + (data?.start ?? []).compactMap { key in
                        data?.cities.first { $0.key==key }.map { Entry(title:$0.name,years:$0.homes,route:.raids(.init(view:"cities",city:key))) }
                    })
    }
    private static var atelier:Section {
        Section(id:"atelier",title:["Watch artists paint","Künstlern beim Malen zusehen"],
                text:["In the studio the picture grows stroke by stroke. Beside it, chapters with maps tell the story of artist and work.","Im Atelier wächst das Bild Strich für Strich. Daneben erzählen Kapitel mit Karten die Geschichte von Künstler und Werk."],
                route:.art(.init(mode:"atelier")),entries:[Entry(title:["All \(Atelier.all.count) paintings","Alle \(Atelier.all.count) Gemälde"],route:.art(.init(mode:"atelier"))),Entry(title:["Into the depth of six paintings","In die Tiefe von sechs Gemälden"],route:.art(.init(mode:"depth")))]
                    + ["leonardo-mona-lisa","vermeer-girl-with-a-pearl-earring","rembrandt-the-night-watch","friedrich-wanderer-above-the-sea-of-fog"].compactMap { id in
                        Atelier.of(id).map { Entry(title:$0.title,route:.art(.init(mode:"atelier",paint:id))) }
                    })
    }
    private static var art:Section {
        Section(id:"art",title:["Art","Kunst"],
                text:["Paintings, sculptures and their artists, from ancient Greece to 1860.","Gemälde, Skulpturen und ihre Künstler, vom antiken Griechenland bis 1860."],
                route:.art(.init()),entries:[
                    Entry(title:["Artworks","Kunstwerke"],route:.art(.init())),Entry(title:["All artists","Alle Künstler"],route:.art(.init(mode:"artist"))),
                    Entry(title:["Leonardo da Vinci","Leonardo da Vinci"],route:.art(.init(person:"leonardo"))),Entry(title:["Works on the map","Werke auf der Karte"],route:.history(area:ArtData.mark))])
    }
    private static var register:Section {
        Section(id:"register",title:["Ships, aircraft and armies","Schiffe, Flugzeuge und Armeen"],
                text:["Thousands of ships, 177 aircraft, 46 airships, 37 trains, 28 cars, 116 tanks and armoured cars, 150 guns and engines of war since antiquity, 110 units of soldiers and 76 torpedoes, bombs and shells, each a model to turn, with facts and sources.","Tausende Schiffe, 177 Flugzeuge, 46 Luftschiffe, 37 Züge, 28 Autos, 116 Panzer und Spähwagen, 150 Geschütze seit der Antike, 110 Einheiten von Soldaten und 76 Torpedos, Bomben und Granaten, alle als Modelle zum Drehen, mit Fakten und Quellen."],
                route:.ships(.init()),entries:[
                    Entry(title:["Whole register","Ganzes Register"],route:.ships(.init())),Entry(title:["Ships","Schiffe"],route:.ships(.init(part:"ships"))),
                    Entry(title:["Aircraft","Flugzeuge"],route:.ships(.init(part:"planes"))),Entry(title:["Airships","Luftschiffe"],route:.ships(.init(part:"airships"))),
                    Entry(title:["Trains","Züge"],route:.ships(.init(part:"trains"))),Entry(title:["Cars","Autos"],route:.ships(.init(part:"cars"))),
                    Entry(title:["Tanks","Panzer"],route:.ships(.init(kind:"tank"))),Entry(title:["Cannons","Kanonen"],route:.ships(.init(kind:"cannon"))),
                    Entry(title:["Greeks","Griechen"],route:.ships(.init(kind:"greek"))),Entry(title:["Romans","Römer"],route:.ships(.init(kind:"roman"))),
                    Entry(title:["All soldiers","Alle Soldaten"],route:.ships(.init(part:"units"))),Entry(title:["All models of the atlas","Alle Modelle des Atlas"],route:.models(.init())),
                    Entry(title:["Compare the sizes of two models","Zwei Modelle in der Größe vergleichen"],route:.compare(.init()))]
                    + (StartData.shared?.register ?? []).map { Entry(title:$0.name,years:$0.years,route:.ships(.init(ship:$0.id))) })
    }
    private static var moon:Section {
        Section(id:"moon",title:["The Moon","Der Mond"],
                text:["Every landing on the Moon, the first satellites and Mercury, with rockets that fly in 3D.","Jede Landung auf dem Mond, die ersten Satelliten und Mercury, mit Raketen, die in 3D fliegen."],
                route:.moon(.init()),entries:[
                    Entry(title:["Apollo 11","Apollo 11"],route:.moon(.init(mission:"apollo11"))),Entry(title:["Artemis II","Artemis II"],route:.moon(.init(mission:"artemis2"))),
                    Entry(title:["All journeys to the Moon","Alle Reisen zum Mond"],route:.moon(.init(view:"journey"))),Entry(title:["First satellites and Mercury","Erste Satelliten und Mercury"],route:.moon(.init(view:"earth",list:"early"))),
                    Entry(title:["Launch sites on the globe","Startplätze auf dem Globus"],route:.history(area:MoonData.area))])
    }
    private static var music:Section {
        Section(id:"music",title:["Music","Musik"],
                text:["Composers and musicians with portraits, main works and music to hear.","Komponisten und Musiker mit Bildnissen, Hauptwerken und Hörproben."],
                route:.art(.init(mode:"musician")),entries:[Entry(title:["All musicians","Alle Musiker"],route:.art(.init(mode:"musician")))]+[
                    ("Johann Sebastian Bach","bach"),("Wolfgang Amadeus Mozart","mozart"),("Ludwig van Beethoven","beethoven")].map { Entry(title:[$0.0,$0.0],route:.art(.init(person:$0.1))) })
    }
    private static var inventions:Section {
        Section(id:"inventions",title:["Inventions and inventors","Erfindungen und Erfinder"],
                text:["Drawings of inventions, the people behind them and the fairs that showed them.","Erfindungen in Zeichnungen, ihre Köpfe und die Ausstellungen, die sie zeigten."],
                route:.inventions(),entries:[
                    Entry(title:["Inventions","Erfindungen"],route:.inventions()),Entry(title:["German inventors","Deutsche Erfinder"],route:.inventions(.init(kind:"inventors"))),
                    Entry(title:["World’s fairs","Weltausstellungen"],route:.inventions(.init(kind:"fairs"))),Entry(title:["Steam, diesel, rockets","Dampf, Diesel, Raketen"],route:.inventions(.init(kind:"specials"))),Entry(title:["Works on the map","Werke auf der Karte"],route:.history(area:"ŝ"))])
    }
    private static var weimar:Section {
        let times:[(Int,Int,[String])]=[(1775,1788,["The court of the Muses","Der Musenhof"]),(1789,1795,["Goethe finds Schiller","Goethe findet Schiller"]),
                                        (1796,1805,["Romantics in Jena","Romantiker in Jena"]),(1816,1832,["Visitors for old Goethe","Besuch beim alten Goethe"])]
        return Section(id:"weimar",title:["Goethe, Schiller and their circle","Goethe, Schiller und ihr Kreis"],
                       text:["Who met whom, where and when: poets, thinkers and scholars, with their stories.","Wer wen wo und wann traf: Dichter, Denker und Gelehrte, mit ihren Geschichten."],
                       route:.history(area:"ŵ"),entries:times.map { time in Entry(title:time.2,years:["\(time.0)–\(time.1)","\(time.0)–\(time.1)"],route:.history(area:"ŵ",look:.init(from:time.0,to:time.1))) })
    }
    private static var engines:Section {
        Section(id:"engines",title:["Machines at work","Maschinen in Bewegung"],
                text:["Machines that changed the world, cut open and running, from Watt to Diesel. Slow them down, turn them by hand, or follow a tour from part to part.","Maschinen, die die Welt veränderten, aufgeschnitten und in Bewegung, von Watt bis Diesel. Machen Sie sie langsamer, drehen Sie sie von Hand oder folgen Sie einem Rundgang von Teil zu Teil."],
                route:.inventions(.init(kind:"specials")),entries:(EngineData.shared?.engines ?? []).map { Entry(title:$0.kind,years:[String($0.year),String($0.year)],route:.inventions(.init(kind:"specials",engine:$0.id)),engine:$0) })
    }
    private static var cities:Section {
        Section(id:"cities",title:["Cities in 3D","Städte in 3D"],
                text:["Fly over three great cities as they once stood, down to the single house, and watch them grow through the years.","Fliegen Sie über drei große Städte, wie sie einst standen, bis hinab zum einzelnen Haus, und sehen Sie zu, wie sie über die Jahre wachsen."],
                route:.city(CityPlan.all.first?.id ?? "rome"),entries:CityPlan.all.map { Entry(title:$0.name,years:years($0.years),route:.city($0.id)) })
    }
    private static var castles:Section {
        let all=CastlePlan.all
        return Section(id:"castles",title:["Castles in 3D","Burgen in 3D"],
                text:["Walk around castles and palaces rebuilt from official surveys and measured plans. Krak, Bodiam and Conwy can also be seen in several years and cut open.","Gehen Sie um Burgen und Schlösser herum, nachgebaut aus amtlichen Vermessungen und Plänen. Krak, Bodiam und Conwy lassen sich auch in mehreren Jahren zeigen und aufschneiden."],
                route:.models(.init(group:"castles")),entries:[Entry(title:["Museum of castles and palaces","Museum der Burgen und Schlösser"],route:.museum("castles")),Entry(title:["The map of castles","Die Karte der Burgen"],route:.history(area:"ã")),Entry(title:["All \(all.count) castles in 3D","Alle \(all.count) Burgen in 3D"],route:.models(.init(group:"castles")))]
                    + all.prefix(6).map { Entry(title:$0.name,years:years($0.years),route:.castle($0.id)) })
    }
    private static var maps:Section {
        Section(id:"maps",title:["Regional maps in 3D","Regionale Karten in 3D"],
                text:["Old map sheets on terrain, archaeological sites and measuring.","Alte Kartenblätter auf Gelände, archäologische Fundorte und Messen."],
                route:.maps(nil),entries:Region.all.map { Entry(title:$0.title,route:.maps($0.id)) })
    }
    private static var research:Section {
        let results=[Entry(title:["Questions and findings","Fragen und Befunde"],route:.questions),Entry(title:["Map of dated sites","Karte datierter Fundorte"],route:.research(nil)),Entry(title:["Heat map of Danish sites","Dichtekarte dänischer Fundstellen"],route:.heritage(.init()))]
        return Section(id:"research",kicker:["Research · PhD project","Forschung · Promotionsprojekt"],title:["Social Spaces and Structures","Soziale Räume und Strukturen"],
                       lead:["How did social hierarchy become established in the Neolithic?","Wie etablierte sich soziale Hierarchie in der Jungsteinzeit?"],
                       text:["The dissertation follows social differences between 4000 and 1701 BCE. Dated sites and test questions examine it with open data.","Die Dissertation verfolgt soziale Unterschiede zwischen 4000 und 1701 v. Chr. Datierte Fundorte und Prüffragen untersuchen sie mit offenen Daten."],
                       route:.research(nil),entries:results+Study.all.filter { !$0.register }.map { Entry(title:$0.title,route:.research($0.id)) })
    }
    private static var genealogy:Section {
        let thrones:[(String,[String])]=[("england",["England","England"]),("scotland",["Scotland","Schottland"]),("france",["France","Frankreich"]),("empire",["Holy Roman Empire and Germany","Reich und Deutschland"]),
                                         ("austria",["Austria","Österreich"]),("denmark",["Denmark","Dänemark"]),("sweden",["Sweden","Schweden"]),("spain",["Spain","Spanien"]),
                                         ("russia",["Russia","Russland"]),("poland",["Poland","Polen"]),("hungary",["Hungary","Ungarn"]),("byzantium",["Byzantium","Byzanz"])]
        return Section(id:"genealogy",title:["Rulers and family trees","Herrscher und Stammbäume"],
                       text:["Who ruled Europe from 324 to today, with parents, marriages and children. Every ruler leads to events and maps of the time.","Wer Europa von 324 bis heute regierte, mit Eltern, Ehen und Kindern. Jeder Herrscher führt zu Ereignissen und Karten seiner Zeit."],
                       route:.rulers(.init()),entries:thrones.map { Entry(title:$0.1,route:.rulers(.init(throne:$0.0))) })
    }
}

/// The open pages. Everything opens on this one path, because links and single destinations of their own get in each other's way.
@MainActor @Observable final class Pages {
    var path:[Destination]
    init(_ path:[Destination]) {self.path=path}
    func open(_ page:Destination) {path.append(page)}
}

struct CollectionHome: View {
    #if DEBUG
    private static func ordered(_ order:String)->ShipStart {
        var start=ShipStart()
        start.order=order
        return start
    }
    #endif
    /// Debug builds can open an entry directly, for example with -open maps/3 or -open battles/nile.
    private static var start:[Destination] {
        #if DEBUG
        let parts=(UserDefaults.standard.string(forKey:"open") ?? "").split(separator:"/")
        if parts.first=="inventions",UserDefaults.standard.string(forKey:"region")==nil {return [.inventions(.init(kind:parts.count>1 ? String(parts[1]):"inventions",person:UserDefaults.standard.string(forKey:"person")))]}
        if parts.first=="engines",parts.count>1 {return [.inventions(.init(kind:"specials",engine:String(parts[1])))]}
        if parts.first=="compare" {return [.compare(.init(a:parts.count>1 ? String(parts[1]):nil,b:parts.count>2 ? String(parts[2]):nil))]}
        if parts.first=="models" {return [.models(.init(group:parts.count>1 && parts[1] != "all" ? String(parts[1]):"",order:parts.count>2 ? String(parts[2]):"group"))]}
        if parts.first=="genealogy" {return [.rulers(.init(person:UserDefaults.standard.string(forKey:"person"),throne:parts.count>1 ? String(parts[1]):nil))]}
        if parts.first=="art" {return [.art(.init(mode:parts.count>1 ? String(parts[1]):"works",work:UserDefaults.standard.string(forKey:"work"),person:UserDefaults.standard.string(forKey:"person"),paint:UserDefaults.standard.string(forKey:"paint"),depth:UserDefaults.standard.string(forKey:"depth")))]}
        if parts.first=="search" {return [.search(parts.count>1 ? String(parts[1]):"")]}
        if parts.first=="moon" {return [.moon(.init(mission:UserDefaults.standard.string(forKey:"mission"),fly:UserDefaults.standard.bool(forKey:"fly"),view:parts.count>1 ? String(parts[1]):"moon",list:UserDefaults.standard.string(forKey:"list") ?? "moon"))]}
        if parts.first=="orders" {return [.orders(.init(view:parts.count>1 ? String(parts[1]):"cards",order:UserDefaults.standard.string(forKey:"order")))]}
        if parts.first=="lineage" {return [.lineage(.init(file:parts.count>1 ? String(parts[1]):"rome",view:parts.count>2 ? String(parts[2]):"cards",person:UserDefaults.standard.string(forKey:"person")))]}
        if parts.first=="raids" {return [.raids(.init(view:parts.count>1 ? String(parts[1]):"cities",city:UserDefaults.standard.string(forKey:"city"),plane:UserDefaults.standard.string(forKey:"plane")))]}
        if parts.first=="zeppelins" {return [.zeppelins(.init(list:parts.count>1 ? String(parts[1]):"flights",item:parts.count>2 ? String(parts[2]):nil,fly:UserDefaults.standard.bool(forKey:"fly")))]}
        if parts.first=="aviation" {return [.aviation(.init(view:parts.count>1 ? String(parts[1]):"aircraft",item:parts.count>2 ? String(parts[2]):nil))]}
        if parts.first=="worldwars",parts.count>2 {return [.warPiece(String(parts[2]))]}
        if parts.first=="worldwars" {return [.wars(.init(view:parts.count>1 ? String(parts[1]):"halls"))]}
        if parts.first=="navies" {return [.navies(.init(war:parts.count>2 ? String(parts[2]):"2",view:parts.count>1 ? String(parts[1]):"fleets"))]}
        if parts.first=="armies" {return [.armies(.init(war:parts.count>2 ? String(parts[2]):"2",view:parts.count>1 ? String(parts[1]):"strength"))]}
        if parts.first=="historians" {
            let word=parts.count>1 ? String(parts[1]):"cards"
            return [.historians(HistoriansStart(link:"#historians="+word) ?? .init())]
        }
        if ["lab","exhibit","invention","animal","body","life","touch","object","element","chemistry","mix"].contains(parts.first),parts.count>1 {return [.table(.init(kind:String(parts[0]),id:String(parts[1])))]}
        if parts.first=="museum",parts.count>1 {return [.museum(String(parts[1]),view:parts.count>2 ? String(parts[2]):nil)]}
        if parts.first=="writer",parts.count>1 {return [.writer(String(parts[1]),work:parts.count>2 ? Int(parts[2]):nil)]}
        if parts.first=="heritage" {
            return [.heritage(.init(at:UserDefaults.standard.string(forKey:"at")?.split(separator:",").compactMap { Double($0) },period:UserDefaults.standard.string(forKey:"period"),kind:UserDefaults.standard.string(forKey:"kind")))]
        }
        if parts.first=="leaders" {return [.leaders(parts.count>1 ? String(parts[1]):nil)]}
        if parts.first=="leader",parts.count>1 {return [.leader(String(parts[1]))]}
        if parts.first=="journey",parts.count>1 {return [.journey(String(parts[1]))]}
        if parts.first=="piece",parts.count>2 {return [.piece(String(parts[1]),String(parts[2]))]}
        if parts.first=="stone",parts.count>2 {return [.stone(String(parts[1]),String(parts[2]))]}
        if parts.first=="site",parts.count>1 {return [.site(String(parts[1]))]}
        if parts.first=="citytable",parts.count>1 {return [.cityTable(String(parts[1]))]}
        if parts.first=="napoleon",parts.count>1 {return [.napoleon(String(parts[1]))]}
        if parts.first=="slavetrade",parts.count>1 {return [.slaveTrade(String(parts[1]))]}
        if parts.first=="enlightenment",parts.count>2 {return [.enlightenment(parts[1]+"/"+parts[2])]}
        if parts.first=="astronomer",parts.count>1 {return [.astronomer(String(parts[1]))]}
        if parts.first=="bench",parts.count>1 {return [.bench(String(parts[1]),preset:parts.count>2 ? String(parts[2]):nil)]}
        if parts.first=="story",parts.count>1 {return [.story(String(parts[1]),step:parts.count>2 ? (Int(parts[2]) ?? 1)-1:0)]}
        if parts.first=="laboratory" {return [.laboratory(parts.count>1 ? String(parts[1]):nil)]}
        if parts.first=="science" {return [.science(.init(field:parts.count>1 && parts[1] != "all" ? String(parts[1]):"",culture:parts.count>2 ? String(parts[2]):"",entry:UserDefaults.standard.string(forKey:"entry")))]}
        if parts.first=="civilisations" {return [.civilisations(.init(view:parts.count>1 ? String(parts[1]):"table",tech:parts.count>2 ? String(parts[2]):nil))]}
        if parts.first=="ships" {return [.ships(parts.last=="detail" ? .init(detail:parts.count>2 ? String(parts[1]):"resolution"):parts.count>2 && parts[1]=="part" ? .init(part:String(parts[2])):parts.count>2 && parts[1]=="order" ? Self.ordered(String(parts[2])):.init(ship:parts.count>1 ? String(parts[1]):nil))]}
        if let section=Section.all.first(where:{ $0.id==parts.first ?? "" }) {
            guard parts.count>1 else {return [section.route]}
            if section.id=="castles" {return [.castle(String(parts[1]),part:parts.count>2 ? String(parts[2]):nil)]}
            return [section.id=="battles" ? .battle(String(parts[1])):CityPlan.all.contains(where:{ $0.id==parts[1] }) ? .city(String(parts[1])):Int(parts[1]).map { section.entries[$0].route } ?? section.route]
        }
        #endif
        return []
    }
    @AppStorage("languageDE") private var de=Lang.preferred
    @State private var credits=false
    @State private var privacy=false
    @State private var pro=false
    @State private var pages=Pages(CollectionHome.start)
    @State private var look=ColourLook.now.id
    private var tr:Lang {Lang(de:de)}
    private static let sources=[
        "github.com/h3pdesign/Orbiseum · README · Sources, licences and map alignment",
        "Copernicus GLO-30 · produced using Copernicus WorldDEM-30 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018 provided under COPERNICUS by the European Union and ESA. All rights reserved.",
        "Globe relief · Terrain Tiles, registry.opendata.aws/terrain-tiles, among others SRTM, GMTED2010, ETOPO1 and EU-DEM. Shorelines · GSHHG, Wessel and Smith, LGPL. Rivers and land cover · Natural Earth.",
        "Ancient Egypt · monuments, river and lakes: © OpenStreetMap contributors, through Overture Maps, ODbL 1.0. Smaller sites: Pleiades datasets 4.1, CC BY 3.0. Flood plain: Terrain Tiles. Coast: GSHHG. Sites from all periods appear together.",
        "Roman Empire · roads: Itiner-e, de Soto, Pažout, Brughmans et al. 2025, CC BY 4.0. Places: Pleiades datasets 4.1, CC BY 3.0. Provinces, frontier and walls: Ancient World Mapping Center, ODbL 1.0. Coast: Natural Earth. Simplified and partly shortened. Province borders are reconstructions.",
        "Sounds · USC Optical Sound Effects Library, CC0. National Park Service. United States Navy Band. Work With Sounds: K. Gutkowski, J. Blaschke, M. Widzicka, T. Nilsson, T. Ahola, CC BY 4.0. Gravity Sound, CC BY 4.0. D. Lawrence and stephan, PDSounds. Tvabutzku1234, CC0. Shortened and changed.",
        "World atlas · Natural Earth II. Henry Roberts, 1784. Lowry & Sharpe, 1847. Karl von Spruner, c. 500. SDUK, 1844. Rand McNally, 1912, Library of Congress.",
        "Jean Janvier, 1762 · Andriveau-Goujon, 1812 · scans © Cartography Associates, David Rumsey Map Collection. Stonehenge, c. 1890–1900 · Library of Congress.",
        "Napoleonic battles · A. K. Johnston, Atlas to Alison’s History of Europe, Edinburgh 1852. Scans © Cartography Associates, David Rumsey Map Collection. Waterloo · J. W. Haweis, 1908.",
        "Rivoli, Pyramids, Friedland, Aspern-Essling, Vitoria, Ligny · drawn for this map with data of OpenStreetMap and Overture Maps, ODbL. Dresden, Lützen · Saxon Meilenblätter, 1780–1806, HTW Dresden.",
        "Railways · © OpenHistoricalMap contributors, CC0, partly ODbL 1.0 with © OpenStreetMap contributors, some CC BY. Stations: Wikidata, CC0. The packed railways are available under the ODbL 1.0.",
        "Gravelotte, Sedan · Carte de l’état-major 1:40,000, 1820–1866. IGN, Licence Ouverte.",
        "D-Day · drawn for this map with data of OpenStreetMap and Overture Maps, ODbL. Omaha Beach · Carte de France 1:50,000, about 1950. IGN, Licence Ouverte.",
        "Battles of the American Civil War · survey maps by army engineers, 1861–1892. Library of Congress, Geography and Map Division, public domain.",
        "Aarhus Vandværk · O. Jørgensen, 1922 · AarhusWiki. Århus Bygrunde · A. Hecht, 1858 · Klimadatastyrelsen. Cropped and georeferenced · creativecommons.org/licenses/by/4.0/",
        "Århus 1873 · scan by Sten Porse · Wikimedia Commons. Cropped and georeferenced · creativecommons.org/licenses/by-sa/3.0/",
        "Aarhus nye Turistforening, 1915 · AarhusWiki. P. H. Resen, 1670 · Atlas Danicus. Frems Amtskort · Generalstabens Topografiske Afdeling. US Army Map Service · 1958, 1962.",
        "Rügen · Friedrich von Hagenow, 1829 · Gustav Müller, 1890s–1900s. © OpenStreetMap contributors · openstreetmap.org/copyright · ODbL. Wikidata · CC0. OpenFreeMap · © OpenMapTiles.",
        "Study regions · Hotham, The Megalith Highway 2026 (© OpenStreetMap contributors, ODbL). p3k14c, Bird et al. 2022. XRONOS, Roe et al. 2025. © Historic England 2026, contains Ordnance Survey data © Crown copyright and database right 2026. Bilotti 2024, Riksantikvarieämbetet.",
        "Fund og Fortidsminder, Slots- og Kulturstyrelsen. Coordinates are approximate. Site records do not grant access.",
        "Ice of both poles · HadISST © British Crown Copyright, Met Office, Open Government Licence. TermPicks, CC BY 4.0. Greene et al. 2022, MIT. © OpenStreetMap contributors, ODbL.",
        "Portraits of the travellers · Wikimedia Commons, with author and licence beside each picture.",
        "Rulers and family trees · Wikidata, CC0. Portraits: Wikimedia Commons, with author and licence beside each picture. Cover: portraits in the public domain.",
        "Art and music · Wikidata, CC0. Pictures: Wikimedia Commons, with author and licence below each picture.",
        "Goethe, Schiller and their circle · Wikidata, CC0. Deutsche Biographie. Portraits: Wikimedia Commons, with author and licence at each person.",
        "The Moon · pictures and heights: Lunar Reconnaissance Orbiter, NASA, GSFC, Arizona State University, USGS. Valley of Apollo 17: Haase and others, 2019. Photographs: NASA.",
        "Music · The British Grenadiers: US Army Strings. US Marine Band and discs of 1910 to 1923 from the National Jukebox, Library of Congress. Old notes from the music21 corpus, sounds from MuseScore General, MIT licence. New pieces: Orbiseum. Their melodies are invented and are no evidence of how a period sounded."
    ]
    var body: some View {
        NavigationStack(path:$pages.path) {
            ScrollView {
                VStack(alignment:.leading,spacing:44) {
                    StartHeader(tr:tr,credits:$credits,pro:$pro,choose:{ ColourLook.choose($0);look=$0 }) {pages.open(.search($0))}
                    ForEach(Section.all) { section in
                        if section.id=="museums" {MuseumsRow(section:section,tr:tr)} else {SectionRow(section:section,tr:tr)}
                    }.padding(.horizontal,90)
                    HStack(spacing:30) {
                        Button(tr("Privacy policy","Datenschutz")) {privacy=true}.buttonStyle(.tv).accessibilityIdentifier("privacy")
                        Text("© 2026 Hilthart Pedersen").font(.small).foregroundStyle(Color.quiet)
                        Spacer()
                    }.padding(.horizontal,90).focusSection()
                }.padding(.bottom,56)
            }
            .foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
            .onAppear {Music.shared.set(.start)}
            .navigationDestination(for:Destination.self) { $0.page }
        }
        .id(look)
        .environment(pages)
        .sheet(isPresented:$credits) {
            ScrollView {
                VStack(alignment:.leading,spacing:8) {
                    Text(tr("Sources","Quellen")).font(.system(size:44,weight:.bold)).padding(16)
                    Reading {Text(tr("© 2026 Hilthart Pedersen · design, texts and code. The maps, data and pictures named below belong to their own rights holders.","© 2026 Hilthart Pedersen · Gestaltung, Texte und Code. Für die unten genannten Karten, Daten und Bilder gelten die Rechte ihrer jeweiligen Inhaber."))}
                    ForEach(Self.sources,id:\.self) { source in Reading {Text(source)} }
                }.frame(maxWidth:1300)
            }.foregroundStyle(Color.ink).padding(60)
        }
        .fullScreenCover(isPresented:$pro) {ProTV {pro=false}}
        .sheet(isPresented:$privacy) {PrivacyPolicy(tr:tr)}
    }
}

/// The privacy policy of the website, public/privacy.html.
private struct PrivacyPolicy: View {
    struct Part:Decodable {let title:String;let text:[String]}
    struct Policy:Decodable {let title,date:String;let parts:[Part]}
    private static let policies:[Policy]=CollectionFiles.read("privacy") ?? []
    let tr:Lang
    var body: some View {
        ScrollView {
            VStack(alignment:.leading,spacing:8) {
                if Self.policies.count==2 {
                    let policy=Self.policies[tr.de ? 1:0]
                    Text(policy.title).font(.system(size:44,weight:.bold)).padding(16)
                    Reading {Text(policy.date)}
                    ForEach(policy.parts.indices,id:\.self) { i in
                        Reading {
                            if !policy.parts[i].title.isEmpty {Text(policy.parts[i].title).font(.label)}
                            ForEach(policy.parts[i].text,id:\.self) {Text($0)}
                        }
                    }
                    Reading {Text("orbiseum.com/privacy.html")}
                }
            }.frame(maxWidth:1300)
        }.foregroundStyle(Color.ink).padding(60)
    }
}

/// Header picture with the search of the history archive and key figures.
private struct StartHeader: View {
    let tr:Lang
    @Binding var credits:Bool
    @Binding var pro:Bool
    let choose:(String)->Void
    let search:(String)->Void
    private static let entries=StartData.shared?.entries ?? 0
    @State private var query=""
    @State private var picture:UIImage?
    @AppStorage("languageDE") private var de=Lang.preferred
    var body: some View {
        VStack(alignment:.leading,spacing:20) {
            HStack(spacing:16) {
                Text("Orbiseum").font(.system(size:32,weight:.bold))
                Spacer()
                MusicButton(tr:tr,wide:true)
                Menu {
                    Picker(tr("Colours","Farben"),selection:Binding(get:{ColourLook.now.id},set:choose)) {ForEach(ColourLook.all) { Text(tr($0.name)).tag($0.id) }}.pickerStyle(.inline)
                    Button("Orbiseum Pro") {pro=true}
                    Button(de ? "English":"Deutsch") {de.toggle()}
                } label: {Label(tr("Settings","Einstellungen"),systemImage:"gearshape")}.menuStyle(.button).buttonStyle(.tv).accessibilityIdentifier("looks").accessibilityValue(tr(ColourLook.now.name))
                Button("Orbiseum Pro") {pro=true}.buttonStyle(.tv).accessibilityIdentifier("pro")
                Button(tr("Sources","Quellen")) {credits=true}.buttonStyle(.tv)
            }.focusSection()
            Text(tr("World history in maps and museums","Die Weltgeschichte auf Karten und in Museen")).font(.story(60)).padding(.top,24)
            Text(tr("Follow events, expeditions and battles across globes, historical maps and real terrain.","Ereignisse, Expeditionen und Schlachten auf Globen, historischen Karten und echtem Gelände verfolgen.")).font(.copy).foregroundStyle(Color.quiet)
            HStack(alignment:.center,spacing:56) {
                SearchField(prompt:tr("Event, ship, battle, person","Ereignis, Schiff, Schlacht"),text:$query)
                    .onSubmit {
                        let text=query.trimmingCharacters(in:.whitespaces)
                        if !text.isEmpty {search(text)}
                    }.frame(width:620)
            }.focusSection()
            // The figures of the website, with the map sheets of the app.
            HStack(alignment:.top,spacing:34) {
                figure(tr.number(Self.entries),tr("events and journeys","Ereignisse und Reisen"))
                figure(tr.number(BattleInfo.all.count),tr("animated battles","animierte Schlachten"))
                figure(tr.number(Region.all.reduce(0) { $0+$1.layers.count }),tr("regional map sheets","regionale Kartenblätter"))
                if let n=StartData.shared {
                    figure(tr.number(n.models),tr("ships, vehicles and armies","Schiffe, Fahrzeuge und Armeen"))
                    figure(tr.number(n.museums),tr("museums","Museen"))
                    figure(tr.number(n.castles),tr("castles in 3D","Burgen in 3D"))
                    figure(tr.number(n.plans),tr("plans of cities and buildings","Pläne von Städten und Bauten"))
                    figure(tr.number(n.relatives),tr("people in family trees","Menschen in Stammbäumen"))
                }
            }.padding(.top,8)
        }
        .padding(.horizontal,90).padding(.top,50).padding(.bottom,40)
        .background {
            ZStack {
                if let picture {Color.clear.overlay {Image(uiImage:picture).resizable().scaledToFill()}.clipped()}
                LinearGradient(colors:[Color.surface.opacity(0.94),Color.surface.opacity(0.86),Color.surface.opacity(0.35)],startPoint:.leading,endPoint:.trailing)
                // The figures reach far to the right, where the map would show through them.
                LinearGradient(colors:[Color.surface.opacity(0),Color.surface.opacity(0.8)],startPoint:.center,endPoint:.bottom)
            }
        }
        .task {picture=await Task.detached {CollectionFiles.image("start-header.webp",limit:1920)}.value}
    }
    private func figure(_ value:String,_ name:String)->some View {
        VStack(alignment:.leading,spacing:2) {
            Text(value).font(.system(size:32,weight:.bold)).monospacedDigit()
            Text(name).font(.system(size:18)).lineLimit(1).minimumScaleFactor(0.8)
        }.accessibilityElement(children:.combine)
    }
}

/// The museums, each with its picture and what it shows, and below them the way straight into some of their rooms.
private struct MuseumsRow: View {
    let section:Section
    let tr:Lang
    private var cards:[(card:MuseumCard,page:Destination)] {MuseumCard.all.compactMap { card in card.page.map {(card,$0)} }}
    var body: some View {
        VStack(alignment:.leading,spacing:16) {
            Text(tr(section.title)).font(.story(42)).accessibilityAddTraits(.isHeader)
            Text(tr(section.text)).font(.copy).foregroundStyle(Color.quiet)
            // Not a lazy grid: its cards would not be there yet when the focus comes from a tall section above, and the focus would pass over all museums.
            Grid(alignment:.topLeading,horizontalSpacing:26,verticalSpacing:26) {
                ForEach(Array(stride(from:0,to:cards.count,by:4)),id:\.self) { row in
                    GridRow {
                        ForEach(cards[row..<min(row+4,cards.count)],id:\.card.id) { card,page in
                            NavigationLink(value:page) {MuseumTile(card:card,tr:tr)}.buttonStyle(CoverButton()).accessibilityLabel(tr(card.name)).accessibilityIdentifier("museum "+card.id)
                        }
                    }
                }
            }.focusSection()
            Text(tr("Straight into a room","Direkt in einen Raum")).font(.label).padding(.top,12)
            Flow(spacing:14) {
                ForEach(section.entries) { entry in NavigationLink(tr(entry.title),value:entry.route).buttonStyle(.tv).accessibilityIdentifier("museums-entry") }
            }.focusSection()
        }
    }
}
/// A museum of src/museums.js.
struct MuseumCard: Decodable, Sendable, Identifiable {
    let id,picture:String
    let name,text:[String]
    static let all:[MuseumCard]=CollectionFiles.read("museums/list") ?? []
    @MainActor var page:Destination? {
        switch id {
        case "art": .art(.init())
        case "science": .science(.init())
        case "inventions": .inventions()
        case "ships": .ships(.init())
        case "battlefields": .museum("battles")
        case "worldwars": .wars(.init(view:"halls"))
        default: .museum(id)
        }
    }
}
private struct MuseumTile: View {
    let card:MuseumCard
    let tr:Lang
    var body: some View {
        VStack(alignment:.leading,spacing:0) {
            FilledPicture(file:card.picture,size:960).aspectRatio(1.6,contentMode:.fit)
                .overlay { Rectangle().strokeBorder(Color(red:0.91,green:0.79,blue:0.57).opacity(0.65),lineWidth:1) }
                .padding(4).background(Color(red:0.19,green:0.14,blue:0.11))
            VStack(alignment:.leading,spacing:6) {
                Text(tr(card.name)).font(.system(size:25,weight:.semibold)).lineLimit(2,reservesSpace:true).minimumScaleFactor(0.85)
                Text(tr(card.text)).font(.system(size:19)).foregroundStyle(Color.quiet).lineLimit(4,reservesSpace:true)
            }.multilineTextAlignment(.leading).padding(16).frame(maxWidth:.infinity,alignment:.leading)
        }
    }
}

private struct SectionRow: View {
    let section:Section
    let tr:Lang
    @State private var cover:UIImage?
    @State private var open:Int?
    /// The engine of the button that had the focus last runs in the picture.
    @State private var engine:EngineData.Engine?
    @State private var seen=false
    @FocusState private var near:Destination?
    var body: some View {
        HStack(alignment:.top,spacing:48) {
            NavigationLink(value:section.route) {
                Color.tint.frame(width:480,height:270).overlay {
                    if let engine=engine ?? section.entries.first?.engine {EngineCover(engine:engine,seen:seen).id(engine.id)}
                    else if let cover {Image(uiImage:cover).resizable().scaledToFill().battleToned(section.id=="battles")}
                    else if !section.faces.isEmpty {
                        VStack(spacing:0) {ForEach([0,3],id:\.self) { from in HStack(spacing:0) {
                            ForEach(section.faces.dropFirst(from).prefix(3),id:\.self) { file in Color.clear.frame(width:160,height:135).overlay(alignment:.top) {DrawingImage(file:file,size:220,ground:.clear).frame(width:160,height:160)}.clipped() }
                        }}}
                    }
                }.clipped()
            }.buttonStyle(CoverButton()).accessibilityLabel(tr(section.title)).accessibilityIdentifier(section.id)
            VStack(alignment:.leading,spacing:10) {
                if let kicker=section.kicker {Text(tr(kicker)).font(.caption24).foregroundStyle(Color.accent)}
                Text(tr(section.title)).font(.story(42))
                if let lead=section.lead {Text(tr(lead)).font(.label)}
                Text(tr(section.text)).font(.copy).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)
                list(section.entries).padding(.top,10)
                if !section.tabs.isEmpty {
                    let i=min(open ?? section.first,section.tabs.count-1),tab=section.tabs[i]
                    Flow(spacing:12) {
                        ForEach(section.tabs.indices,id:\.self) { n in
                            Button {open=n} label: {HStack(spacing:12) {Text(tr(section.tabs[n].name));Text("\(section.tabs[n].entries.count)").font(.small).opacity(0.75)}}
                                .buttonStyle(TabButton(tone:Color(hex:section.tabs[n].tone),on:n==i)).accessibilityAddTraits(n==i ? .isSelected:[]).accessibilityIdentifier(section.id+"-tab")
                        }
                    }.padding(.top,18).focusSection()
                    list(tab.entries,tone:Color(hex:tab.tone)).padding(.top,4)
                }
            }.frame(maxWidth:.infinity,alignment:.leading)
        }.focusSection()
        .onScrollVisibilityChange(threshold:0.2) {seen=$0}
        .onChange(of:near) {if let next=section.entries.first(where:{ $0.route==near })?.engine {engine=next}}
        .task {
            guard cover==nil,section.entries.first?.engine==nil else {return}
            let file="start-"+section.id+".webp"
            cover=await Task.detached {CollectionFiles.image(file,limit:1100)}.value
        }
    }
    private func list(_ entries:[Section.Entry],tone:Color?=nil)->some View {
        Flow(spacing:14) {
            ForEach(entries) { entry in
                NavigationLink(value:entry.route) {
                    HStack(spacing:12) {
                        if let tone {Circle().fill(tone).frame(width:12,height:12)}
                        Text(tr(entry.title))
                        if let years=entry.years {Text(tr(years)).font(.small).opacity(0.7)}
                        if entry.pro {ProMark()}
                    }
                }.buttonStyle(.tv).focused($near,equals:entry.route).accessibilityIdentifier(section.id+"-entry")
            }
        }.focusSection()
    }
}

/// The button of a coloured group: filled while the group is open.
private struct TabButton: ButtonStyle {
    let tone:Color
    let on:Bool
    func makeBody(configuration:Configuration)->some View {Face(tone:tone,on:on,configuration:configuration)}
    private struct Face: View {
        let tone:Color
        let on:Bool
        let configuration:Configuration
        @Environment(\.isFocused) private var focused
        var body: some View {
            let shape=Capsule()
            configuration.label.font(.label).lineLimit(1)
                .foregroundStyle(on || focused ? .white:tone)
                .padding(.horizontal,24).frame(minHeight:58)
                .background(on || focused ? tone:tone.opacity(0.1),in:shape)
                .overlay {shape.strokeBorder(focused ? Color.white:tone.opacity(on ? 1:0.4),lineWidth:focused ? 4:1.5)}
                .shadow(color:.black.opacity(focused ? 0.35:0),radius:12,y:6)
                .scaleEffect(configuration.isPressed ? 0.98:focused ? 1.06:1)
                .animation(.easeOut(duration:0.15),value:focused)
        }
    }
}
