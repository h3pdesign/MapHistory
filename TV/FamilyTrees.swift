import Foundation
import JavaScriptCore
import Observation

/// The rulers of Europe and their relatives, public/genealogy/genealogy.json. The format is explained in scripts/genealogy.py.
struct Genealogy: Decodable, Sendable {
    /// One reign in the list of a throne.
    struct Reign:Decodable,Sendable {
        let person:String
        let from:Int
        let to,house:Int?
        init(from decoder:any Decoder) throws {
            var row=try decoder.unkeyedContainer()
            person=try row.decode(String.self);from=try row.decode(Int.self);to=try row.decodeIfPresent(Int.self)
            _=try row.decode(String.self)
            house=try row.decodeIfPresent(Int.self)
        }
    }
    struct Throne:Decodable,Sendable,Identifiable {let id:String;let name:[String];let area:String;let rulers:[Reign]}
    struct Person:Decodable,Sendable {
        /// Name, birth, death, father, mother, children, places of birth and death, events.
        let n:String
        let de,b,d,f,m:String?
        let c:[String]?
        let p,q:Int?
        let e:[Int]?
        /// Sex, whether the parentage is disputed, and what historians dispute, in both languages.
        let s:String?
        let z:Int?
        let x:[String]?
        /// Language, name in it, further names for the search.
        let l:[String]?
        var others:[String] {Array((l ?? []).dropFirst())}
        var own:String? {others.first}
        func name(_ tr:Lang)->String {tr(n,de ?? n)}
    }
    struct Place:Decodable,Sendable {
        let name:[String],lon,lat:Double
        init(from decoder:any Decoder) throws {
            var row=try decoder.unkeyedContainer()
            name=[try row.decode(String.self),try row.decode(String.self)];lon=try row.decode(Double.self);lat=try row.decode(Double.self)
        }
    }
    /// An event that names a person, found in the archive by its year and English title.
    struct Mention:Decodable,Sendable {
        let year:Int,title:[String],areas:String
        init(from decoder:any Decoder) throws {
            var row=try decoder.unkeyedContainer()
            year=try row.decode(Int.self);title=[try row.decode(String.self),try row.decode(String.self)];areas=try row.decode(String.self)
        }
    }
    let thrones:[Throne]
    let houses:[[String]]
    let people:[String:Person]
    let places:[Place]
    let events:[Mention]
}

/// Who stands in a tree and where, from src/familyTree.js.
struct FamilyDrawing: Decodable, Sendable {
    /// A number of children: in marriage, outside it, or open where the other parent or a marriage is unknown.
    struct Count:Decodable,Sendable {let kind:String;let n,doubt:Int}
    /// Husband, wife or lover of a ruler. Without a name the other parent is unknown, or the children came before the marriage.
    struct Union:Decodable,Sendable {let kind:String;let who:String?;let before:Bool?;let others:Int;let count:Count}
    struct Box:Decodable,Sendable {let id:String;let x,y:Double;let high:Double?;let rows:[Union]?;let counts:[Count]?;let outside:Bool?}
    struct Line:Decodable,Sendable {let kind:String;let points:[[Double]];let lover:Bool?}
    var width=0.0,height=0.0
    var boxes:[Box]=[]
    var lines:[Line]=[]
}
/// Portraits from Wikimedia Commons with their authors and licences, packed by scripts/portraits.py.
struct Portraits: Decodable, Sendable {
    struct Portrait:Decodable,Sendable {
        let file,author:String
        let licence:Int
        init(from decoder:any Decoder) throws {
            var row=try decoder.unkeyedContainer()
            file=try row.decode(String.self);author=try row.decode(String.self);licence=try row.decode(Int.self)
        }
    }
    /// Name and address of each licence.
    let licences:[[String]]
    let people:[String:Portrait]
    func credit(_ id:String,_ tr:Lang)->String? {
        guard let own=people[id] else {return nil}
        let licence=licences[own.licence],name=switch licence[0] {
        case "Public domain": tr("Public domain","Gemeinfrei")
        case "No restrictions": tr("No restrictions","Ohne Einschränkung")
        default: licence[0]
        }
        let address=licence[1].replacing(/^https?:\/\//,with:"")
        return ([own.author,name]+(licence[0].hasPrefix("CC") ? [address]:[])+["commons.wikimedia.org/wiki/File:"+own.file]).filter { !$0.isEmpty }.joined(separator:" · ")
    }
}
struct Couple: Decodable, Sendable {let partner:String?;let first,last:Int?;let children:[String];let lover:Bool?;let counts:[FamilyDrawing.Count]}
/// The children of a person, and how many of them have no box.
struct ChildSum: Decodable, Sendable {let married,outside,open,doubt,apart:Int}

/// Runs the layout of the website, packed by scripts/tv-collections.mjs. After loading it is used on the main thread only.
private final class FamilyLayout: @unchecked Sendable {
    private let js:JSContext
    private let family:JSValue
    init?(_ text:String) {
        guard let js=JSContext(),let code=try? String(contentsOf:CollectionFiles.url("familyTree.js"),encoding:.utf8) else {return nil}
        js.exceptionHandler={ _,error in NSLog("Family trees: %@",error?.toString() ?? "") }
        js.evaluateScript(code)
        guard let family=js.objectForKeyedSubscript("family"),family.isObject else {return nil}
        self.js=js;self.family=family
        family.invokeMethod("load",withArguments:[text])
    }
    func ask<T:Decodable>(_ name:String,_ argument:Any...)->T? {
        family.invokeMethod(name,withArguments:argument)?.toString().flatMap { try? JSONDecoder().decode(T.self,from:Data($0.utf8)) }
    }
}

/// What the page of the family trees shows.
@MainActor @Observable final class FamilyTrees {
    /// What to open: a person, a throne, or the rulers of a year in a region of the map.
    struct Start:Hashable {var person,throne,area:String?;var year:Int?}
    struct View:Equatable {
        /// Without a throne, or when `family` is set, the relatives of `root`.
        var family:Bool,throne:String,root:String
    }
    struct Rule {let throne:Genealogy.Throne;let from:Int;let to,house:Int?}
    struct Row:Identifiable {let id:String;let lands:[[String]];let from:Int?;let to:Int?;let throne:String?}
    static let years=324...Calendar(identifier:.gregorian).component(.year,from:.now)

    private(set) var data:Genealogy?
    /// The trees also work without pictures.
    private(set) var portraits:Portraits?
    private(set) var failed=false
    private(set) var view=View(family:false,throne:"",root:"")
    private(set) var drawing=FamilyDrawing()
    private(set) var rows:[Row]=[]
    /// How many people a search has found. The list shows the first of them.
    private(set) var hits=0
    private(set) var trail:[(view:View,person:String)]=[]
    /// The person on the card.
    var person=""
    private(set) var year=1700
    var query="" {didSet {if query != oldValue {list()}}}
    @ObservationIgnored private var layout:FamilyLayout?
    @ObservationIgnored private var tones:[String?]=[]
    @ObservationIgnored private var reigns:[String:[Rule]]=[:]
    @ObservationIgnored private var index:[(id:String,terms:String)]=[]
    @ObservationIgnored private var archive:[String:Int]=[:]

    private struct Loaded:Sendable {let data:Genealogy;let portraits:Portraits?;let layout:FamilyLayout;let index:[(id:String,terms:String)];let archive:[String:Int]}
    nonisolated private static func read()->Loaded? {
        guard let text=CollectionFiles.text("genealogy/genealogy.json"),let layout=FamilyLayout(text),
              let data=try? JSONDecoder().decode(Genealogy.self,from:Data(text.utf8)) else {return nil}
        var lands:[String:[String]]=[:]
        for throne in data.thrones {for reign in throne.rulers {lands[reign.person,default:[]]+=throne.name}}
        // Rulers first, then in the order of birth.
        let index=data.people.map { id,p in (id:id,terms:Archive.normalize(([p.n,p.de ?? ""]+(p.others)+(lands[id] ?? [])).joined(separator:" ")),rank:lands[id]==nil ? 1:0,born:Self.year(p.b) ?? 9999) }
            .sorted { ($0.rank,$0.born,$0.id)<($1.rank,$1.born,$1.id) }.map { (id:$0.id,terms:$0.terms) }
        let events=((try? Archive.events()) ?? []).map { ("\($0.year) \($0.title[0])",$0.id) }
        return Loaded(data:data,portraits:CollectionFiles.read("genealogy/portraits"),layout:layout,index:index,archive:Dictionary(events,uniquingKeysWith:{ a,_ in a }))
    }
    func load(_ start:Start) async {
        guard data==nil else {return}
        guard let read=await Task.detached(operation:{ Self.read() }).value else {failed=true;return}
        layout=read.layout;index=read.index;archive=read.archive
        for throne in read.data.thrones {
            for r in throne.rulers {reigns[r.person,default:[]].append(Rule(throne:throne,from:r.from,to:r.to,house:r.house))}
        }
        tones=layout?.ask("tones") ?? []
        portraits=read.portraits
        data=read.data
        year=min(Self.years.upperBound,max(Self.years.lowerBound,start.year ?? year))
        open(start)
    }
    private func open(_ start:Start) {
        guard let data else {return}
        let asked=data.thrones.first { $0.id==start.throne }
        if let id=start.person,data.people[id] != nil {
            let own=reigns[id]?.first?.throne
            return show(View(family:asked==nil,throne:(asked ?? own ?? data.thrones[0]).id,root:id),keep:false)
        }
        func ruled(_ t:Genealogy.Throne)->Bool {!rulers(t).isEmpty}
        let near=data.thrones.filter { $0.area==start.area }
        let throne=asked ?? near.first(where:ruled) ?? near.first ?? data.thrones.first { $0.id=="france" && ruled($0) } ?? data.thrones.first(where:ruled) ?? data.thrones[0]
        show(View(family:false,throne:throne.id,root:(rulers(throne).first ?? throne.rulers[0]).person),keep:false)
    }

    // The tree -----------------------------------------------------------------
    /// Shows a tree with its root on the card. In the tree of a throne the root is only the person to look at.
    func show(_ next:View,keep:Bool=true) {
        guard data != nil else {return}
        if keep,next != view {trail.append((view,person))}
        let same=next.family==view.family && (next.family ? next.root==view.root:next.throne==view.throne) && !drawing.boxes.isEmpty
        view=next;person=next.root
        if !same {drawing=(next.family ? layout?.ask("ofPerson",next.root):layout?.ask("ofThrone",next.throne)) ?? FamilyDrawing()}
        if let reign=reigns[person]?.first(where:{ $0.throne.id==next.throne }),year<reign.from || year>reign.to ?? .max {year=max(Self.years.lowerBound,reign.from)}
        list()
    }
    func back() {
        guard let last=trail.popLast() else {return}
        show(last.view,keep:false)
        person=last.person
    }
    /// Somebody in the tree is found there, anybody else opens with the own family.
    func visit(_ id:String) {
        if !view.family,drawing.boxes.contains(where:{ $0.id==id }) {person=id;return}
        show(View(family:true,throne:reigns[id]?.first?.throne.id ?? view.throne,root:id))
    }
    func showFamily(_ id:String) {show(View(family:true,throne:view.throne,root:id))}
    func showThrone(_ throne:String,_ id:String?=nil) {
        guard let throne=data?.thrones.first(where:{ $0.id==throne }) else {return}
        show(View(family:false,throne:throne.id,root:id ?? (rulers(throne).first ?? throne.rulers[0]).person))
    }
    var throne:Genealogy.Throne? {data?.thrones.first { $0.id==view.throne }}
    var spot:Int? {drawing.boxes.firstIndex { $0.id==person }}
    /// The next box in a direction, also when it does not lie straight ahead.
    func neighbour(of i:Int,_ dx:Double,_ dy:Double)->Int? {
        guard drawing.boxes.indices.contains(i) else {return nil}
        let own=drawing.boxes[i]
        return drawing.boxes.indices.compactMap { j->(Int,Double)? in
            let x=drawing.boxes[j].x-own.x,y=drawing.boxes[j].y-own.y
            if dy != 0 {return y*dy>30 ? (j,abs(y)+max(0,abs(x)-106)*0.6+abs(x)*0.02):nil}
            return x*dx>30 && abs(y)<50 ? (j,abs(x)+abs(y)):nil
        }.min { $0.1<$1.1 }?.0
    }

    // The list -----------------------------------------------------------------
    /// Who ruled in the chosen year. In the year of a change only the new ruler counts, as in src/familyTree.js.
    private func rulers(_ throne:Genealogy.Throne)->[Genealogy.Reign] {
        let found=throne.rulers.filter { $0.from<=year && $0.to ?? .max>=year },rest=found.filter { $0.to != year }
        return rest.isEmpty ? Array(found.suffix(1)):rest
    }
    func move(years by:Int) {
        query=""
        year=min(Self.years.upperBound,max(Self.years.lowerBound,year+by))
        list()
    }
    private func list() {
        guard let data else {return}
        if !query.trimmingCharacters(in:.whitespaces).isEmpty {
            let found=index.filter { Archive.matches($0.terms,query) }
            hits=found.count
            rows=found.prefix(80).map { found in
                let own=reigns[found.id] ?? []
                var lands:[[String]]=[]
                for r in own where !lands.contains(r.throne.name) {lands.append(r.throne.name)}
                return Row(id:found.id,lands:lands,from:nil,to:nil,throne:own.first?.throne.id)
            }
            return
        }
        // One line for each ruler, also for one who held several thrones.
        var order:[String]=[],found:[String:[(Genealogy.Throne,Genealogy.Reign)]]=[:]
        for throne in data.thrones {
            for reign in rulers(throne) {
                if found[reign.person]==nil {order.append(reign.person)}
                found[reign.person,default:[]].append((throne,reign))
            }
        }
        rows=order.map { id in
            let own=found[id]!,ends=own.map(\.1.to)
            return Row(id:id,lands:own.map(\.0.name),from:own.map(\.1.from).min(),to:ends.contains(nil) ? nil:ends.compactMap(\.self).max(),
                       throne:(own.first { $0.0.id==view.throne } ?? own[0]).0.id)
        }
    }

    // A person -----------------------------------------------------------------
    func rules(_ id:String)->[Rule] {reigns[id] ?? []}
    /// The colour of a house, or of the house from which a ruler came.
    func tone(house:Int?)->String? {house.flatMap { tones.indices.contains($0) ? tones[$0]:nil }}
    func tone(_ id:String)->String? {tone(house:reigns[id]?.first { $0.house != nil }?.house)}
    func couples(_ id:String)->[Couple] {layout?.ask("couples",id) ?? []}
    /// Who stands in a line of a ruler's box.
    func other(_ row:FamilyDrawing.Union,of id:String,_ tr:Lang)->String {
        if let who=row.who {return data?.people[who]?.name(tr) ?? ""}
        if row.before==true {return tr("before marriage","vor der Ehe")}
        return data?.people[id]?.s=="f" ? tr("father unknown","Vater unbekannt"):tr("mother unknown","Mutter unbekannt")
    }
    func told(_ row:FamilyDrawing.Union,of id:String,_ tr:Lang)->String {other(row,of:id,tr)+", "+row.count.told(tr)}
    /// A box in words, for VoiceOver.
    func told(_ box:FamilyDrawing.Box,_ tr:Lang)->String {
        var words=[data?.people[box.id]?.name(tr) ?? "",life(box.id,tr)]
        for row in box.rows ?? [] {words.append(told(row,of:box.id,tr))}
        for count in box.counts ?? [] {words.append(count.told(tr))}
        return words.joined(separator:", ")
    }
    func sum(_ id:String)->ChildSum? {layout?.ask("sum",id)}
    func siblings(_ id:String)->[String] {
        var found:[String]=[]
        for parent in [data?.people[id]?.f,data?.people[id]?.m].compactMap(\.self) {
            for child in data?.people[parent]?.c ?? [] where child != id && !found.contains(child) {found.append(child)}
        }
        return found
    }
    func events(_ id:String)->[(id:Int,mention:Genealogy.Mention)] {
        (data?.people[id]?.e ?? []).compactMap { i in
            guard let event=data?.events[i],let number=archive["\(event.year) \(event.title[0])"] else {return nil}
            return (number,event)
        }
    }
    /// The years of rule, or of the life of somebody who never ruled.
    func span(_ id:String)->(Int,Int)? {
        let own=rules(id),p=data?.people[id],now=Self.years.upperBound
        guard let from=own.first?.from ?? Self.year(p?.b),let to=own.map({ $0.to ?? now }).max() ?? Self.year(p?.d) else {return nil}
        return (from,to)
    }
    /// The regions ruled, then the themes that share most events with a person.
    func themes(_ id:String)->[AtlasData.Area] {
        var count:[(area:String,n:Int)]=[]
        func add(_ area:String,_ n:Int) {
            if let i=count.firstIndex(where:{ $0.area==area }) {count[i].n+=n} else {count.append((area,n))}
        }
        for own in rules(id) where !count.contains(where:{ $0.area==own.throne.area }) {add(own.throne.area,99)}
        for (_,event) in events(id) {for area in event.areas where !"AUMn9z".contains(area) {add(String(area),1)}}
        return count.enumerated().sorted { ($1.element.n,$0.offset)<($0.element.n,$1.offset) }.compactMap { AtlasData.area($0.element.area) }.prefix(7).map(\.self)
    }

    // Words --------------------------------------------------------------------
    nonisolated static func year(_ date:String?)->Int? {date.flatMap { Int($0.replacing("~",with:"").split(separator:"-")[0]) }}
    static func years(_ from:Int,_ to:Int?,_ tr:Lang)->String {to.map { from==$0 ? String(from):"\(from)–\($0)" } ?? tr("since ","seit ")+String(from)}
    private static func short(_ date:String,_ tr:Lang)->String {(date.hasPrefix("~") ? tr("c. ","um "):"")+String(year(date) ?? 0)}
    func life(_ id:String,_ tr:Lang)->String {
        guard let p=data?.people[id] else {return ""}
        switch (p.b,p.d) {
        case let (b?,d?): let from=Self.short(b,tr),to=Self.short(d,tr);return from==to ? from:from+"–"+to
        case let (b?,nil): return tr("born ","geb. ")+Self.short(b,tr)
        case let (nil,d?): return tr("died ","gest. ")+Self.short(d,tr)
        default: return ""
        }
    }
    /// A date in words. The month comes from the calendar of the reader, the day stays as it was written.
    static func date(_ text:String,_ tr:Lang)->String {
        let parts=text.replacing("~",with:"").split(separator:"-").compactMap { Int($0) }
        var words=String(parts.first ?? 0)
        if parts.count>1,(1...12).contains(parts[1]) {
            var calendar=Calendar(identifier:.gregorian)
            calendar.locale=tr.locale
            words=calendar.monthSymbols[parts[1]-1]+" "+words
            if parts.count>2 {words=tr("\(parts[2]) ","\(parts[2]). ")+words}
        }
        return (text.hasPrefix("~") ? tr("c. ","um "):"")+words
    }
}

extension FamilyDrawing.Count {
    var text:String {[n>0 || doubt==0 ? (n==0 ? "–":String(n)):"",doubt>0 ? "\(doubt)?":""].filter { !$0.isEmpty }.joined(separator:"+")}
    func told(_ tr:Lang)->String {
        let where_=switch kind {case "married": tr("in marriage","in der Ehe");case "outside": tr("outside marriage","außerhalb der Ehe");default: tr("with the other parent or a marriage unknown","mit unbekanntem anderem Elternteil oder ungeklärter Ehe")}
        let all=[n>0 ? "\(n) "+where_:"",doubt>0 ? "\(doubt) "+tr("disputed","umstritten"):""].filter { !$0.isEmpty }
        return all.isEmpty ? tr("no children known","keine Kinder bekannt"):tr("Children: ","Kinder: ")+all.joined(separator:", ")
    }
}

/// The rulers and relatives that an event names, for its card.
enum FamilyLinks {
    struct Person:Decodable,Sendable,Identifiable {let id:String;let name:[String]}
    private static let all:[String:[Person]]=CollectionFiles.read("rulers") ?? [:]
    static func of(_ event:Event)->[Person] {all[String(event.id)] ?? []}
}
