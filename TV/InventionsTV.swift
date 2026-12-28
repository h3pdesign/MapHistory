import SwiftUI

/// Which wall opens at the start, and whose page.
struct InventionStart: Hashable {
    var kind="inventions"
    var person:String?
    /// The event of a machine among the specials.
    var event:Int?
    /// One of the engines that run.
    var engine:String?
}
/// How an invention works and, for major ones, what followed.
enum InventionDetails {
    private static let all:[String:[[String]]]=CollectionFiles.read("inventions/details") ?? [:]
    static func of(_ event:Event)->[[String]] {all[String(event.id)] ?? []}
    static func heading(_ i:Int,_ tr:Lang)->String {i>0 ? tr("What followed","Was daraus wurde"):tr("How it works","So funktioniert es")}
}
/// The inventors with their life, and the world's fairs, from public/inventors through scripts/tv-collections.mjs.
struct InventorData: Decodable, Sendable {
    struct Group:Decodable,Sendable {let id,tone:String;let name:[String]}
    struct Home:Decodable,Hashable,Sendable {let years:String;let name:[String]}
    struct Entry:Decodable,Hashable,Sendable {let event:Int;let years:String;let name,text:[String]}
    /// `key` is the work as the map code knows it.
    struct Work:Decodable,Hashable,Sendable {let years:String;let name,text:[String];let key:String}
    struct Link:Decodable,Hashable,Sendable {let person,years:String;let name,text:[String]}
    struct Person:Decodable,Sendable {
        let id,group:String
        let name:[String]
        let dates:String
        let text:[String]
        /// The second part of the life.
        let more:[String]?
        let picture:ArtData.Picture?
        let homes:[Home],events:[Entry],works:[Work],links:[Link],sources:[String]
        var file:String? {picture==nil ? nil:"art/people/"+id+".webp"}
    }
    struct Fair:Decodable,Sendable {
        let event:Int
        let name:[String]
        let first,last:String
        let millions:Double
        let file:String?
        let picture:ArtData.Picture?
        func visits(_ tr:Lang)->String? {
            guard millions>0 else {return nil}
            let n=millions.formatted(.number.precision(.fractionLength(0...1)).locale(Locale(identifier:tr.de ? "de":"en")))
            return tr("\(n) million visits","\(n) Mio. Besuche")
        }
        /// The days on which it opened and closed.
        func days(_ tr:Lang)->String? {
            let parse=Date.ISO8601FormatStyle(timeZone:.gmt).year().month().day()
            guard let a=try? parse.parse(first),let b=try? parse.parse(last) else {return nil}
            var style=Date.FormatStyle(date:.long,time:.omitted,locale:Locale(identifier:tr.de ? "de_DE":"en_GB"))
            style.timeZone = .gmt
            return a.formatted(style)+" – "+b.formatted(style)
        }
    }
    let groups:[Group],people:[Person],fairs:[Fair]
    /// The region of the map with the inventors, and that of the fairs.
    static let area="ŝ",fairArea="ŷ"
    static let shared:InventorData?=CollectionFiles.read("inventors")
    /// Who made the invention or took part in the event.
    static func people(of event:Event)->[Person] {
        guard event.groups.contains(area) else {return []}
        return shared?.people.filter { $0.events.contains { $0.event==event.id } } ?? []
    }
}

/// A technical drawing with its origin and the parts that it names.
struct TechnicalDrawing: Decodable, Hashable, Sendable {
    struct Part:Decodable,Hashable,Sendable {let mark:String;let text:[String]}
    let file,kind,licence:String
    let title,credit:[String]
    let parts:[Part]
    func caption(_ tr:Lang)->String {
        let kind=kind=="original" ? tr("Original drawing","Originalzeichnung"):kind=="print" ? tr("Later engraving","Späterer Stich"):tr("Redrawn","Neu gezeichnet")
        return [kind,tr(credit),licence=="Public domain" ? tr("Public domain","Gemeinfrei"):licence].filter { !$0.isEmpty }.joined(separator:" · ")
    }
}
/// The specials on steam engine, diesel engine and rockets, and the original drawings of other inventions by their event.
struct DrawingData: Decodable, Sendable {
    struct Machine:Decodable,Sendable {
        let event:Int
        let name,text:[String]
        let person:String?
        let drawing:TechnicalDrawing
    }
    struct Special:Decodable,Sendable,Identifiable {
        /// `area` is its region of the map.
        let id,area:String
        let name,text:[String]
        let machines:[Machine]
    }
    let specials:[Special],plates:[String:[TechnicalDrawing]]
    static let shared:DrawingData?=CollectionFiles.read("drawings")
    /// Whether an event has a page among the specials.
    static func holds(_ event:Event)->Bool {shared?.specials.contains { event.groups.contains($0.area) && $0.machines.contains { $0.event==event.id } } ?? false}
    static func plates(of event:Int)->[TechnicalDrawing] {shared?.plates[String(event)] ?? []}
}

/// Inventions, inventors, world's fairs and specials, chosen by period, subject and words, as src/inventionGallery.js does it on the website.
@MainActor @Observable final class InventionWall {
    struct Subject:Decodable,Sendable,Identifiable {let id:String;let name:[String]}
    struct Period:Decodable,Sendable {let from,to:Int?;let name:[String]}
    struct Item:Identifiable,Sendable {
        enum What:Sendable {case invention(Event),person(InventorData.Person),fair(InventorData.Fair,Event),engine(EngineData.Engine,Event),machine(DrawingData.Machine,Event,area:String)}
        let what:What
        let subject,words:String
        var id:String {switch what {case .invention(let e): "invention \(e.id)";case .person(let p): "inventor "+p.id;case .fair(_,let e): "fair \(e.id)";case .engine(let e,_): "engine "+e.id;case .machine(_,let e,_): "machine \(e.id)"}}
        var name:[String] {switch what {case .invention(let e): e.title;case .person(let p): p.name;case .fair(let f,_): f.name;case .engine(let e,_): e.name;case .machine(let m,_,_): m.name}}
        var event:Event? {switch what {case .invention(let e),.fair(_,let e),.engine(_,let e),.machine(_,let e,_): e;case .person: nil}}
    }
    /// The walls in their order. A further one needs an entry here, its items in `read` and a page.
    static let kinds:[(id:String,name:[String],count:[String])]=[
        ("inventions",["Inventions","Erfindungen"],["inventions","Erfindungen"]),
        ("inventors",["Inventors","Erfinder"],["inventors and industrialists","Erfinder und Industrielle"]),
        ("fairs",["World’s fairs","Weltausstellungen"],["world’s fairs","Weltausstellungen"]),
        ("specials",["Steam, diesel, rockets","Dampf, Diesel, Raketen"],["machines","Maschinen"])]
    /// Name and introduction above some of the specials. The engines that run come first.
    struct Head:Sendable {let id:String;let name,text:[String]}
    private nonisolated static let heads=(EngineData.shared.map { [Head(id:"running",name:$0.name,text:$0.text)] } ?? [])+(DrawingData.shared?.specials ?? []).map { Head(id:$0.id,name:$0.name,text:$0.text) }
    private struct File:Decodable,Sendable {
        struct Row:Decodable,Sendable {let id:Int;let subject,words:String}
        let subjects:[Subject],periods:[Period],items:[Row]
    }
    private struct Wall:Sendable {var subjects:[Subject]=[],periods:[Period]=[],items:[Item]=[],counts:[String:Int]=[:]}
    @ObservationIgnored private var walls:[String:Wall]=[:]
    @ObservationIgnored private var events:[Int:Event]=[:]
    private var wall=Wall()
    var subjects:[Subject] {wall.subjects}
    var periods:[Period] {wall.periods}
    var counts:[String:Int] {wall.counts}
    private(set) var found:[Item]=[]
    /// The specials stand one below the other, each with its name and introduction. Other walls have a single group without one.
    var groups:[(head:Head?,items:[Item])] {
        guard kind=="specials" else {return [(nil,found)]}
        return Self.heads.map { s in (s,found.filter { $0.subject==s.id }) }.filter { !$0.1.isEmpty }
    }
    var kind="inventions" {didSet {if kind != oldValue {enter()}}}
    var period:Int? {didSet {filter()}}
    var subject="" {didSet {filter()}}
    var query="" {didSet {if query != oldValue {filter()}}}
    /// The item that is open. Without one the wall shows.
    private(set) var current:Item?
    private var trail:[(kind:String,item:Item)]=[]
    var last:Item? {trail.last?.item}
    var place:Int? {current.flatMap { c in found.firstIndex { $0.id==c.id } }}

    func load(_ start:InventionStart) async {
        guard walls.isEmpty else {return}
        (walls,events)=await Task.detached(operation:{ Self.read() }).value
        kind=start.kind
        enter()
        if let person=start.person {current=wall.items.first { $0.id=="inventor "+person }}
        if let event=start.event {current=wall.items.first { $0.event?.id==event && $0.subject != "running" }}
        if let engine=start.engine {current=wall.items.first { $0.id=="engine "+engine }}
    }
    nonisolated private static func read()->([String:Wall],[Int:Event]) {
        let events=Dictionary(uniqueKeysWithValues:((try? Archive.events()) ?? []).map { ($0.id,$0) })
        var walls:[String:Wall]=[:]
        func add(_ id:String,_ wall:Wall) {
            var wall=wall
            wall.counts=wall.items.reduce(into:[:]) { $0[$1.subject,default:0]+=1 }
            walls[id]=wall
        }
        if let file=CollectionFiles.read("inventions") as File? {
            add("inventions",Wall(subjects:file.subjects,periods:file.periods,items:file.items.compactMap { row in
                events[row.id].map { Item(what:.invention($0),subject:row.subject,words:$0.terms+" "+Archive.normalize(row.words)) }
            }))
        }
        if let data=InventorData.shared {
            add("inventors",Wall(subjects:data.groups.map { Subject(id:$0.id,name:$0.name) },items:data.people.map { p in
                let words=p.name+p.text+[p.dates]+p.works.flatMap(\.name)+p.homes.flatMap(\.name)
                return Item(what:.person(p),subject:p.group,words:Archive.normalize(words.joined(separator:" ")))
            }))
            add("fairs",Wall(items:data.fairs.compactMap { f in
                events[f.event].map { Item(what:.fair(f,$0),subject:"",words:$0.terms+" "+Archive.normalize(f.name.joined(separator:" "))) }
            }))
        }
        if let specials=DrawingData.shared?.specials {
            add("specials",Wall(subjects:heads.map { Subject(id:$0.id,name:$0.name) },items:(EngineData.shared?.engines ?? []).compactMap { e in
                events[e.event].map { Item(what:.engine(e,$0),subject:"running",words:$0.terms+" "+Archive.normalize((e.name+e.kind+[e.words]).joined(separator:" "))) }
            }+specials.flatMap { s in
                s.machines.compactMap { m in
                    events[m.event].map { Item(what:.machine(m,$0,area:s.area),subject:s.id,words:$0.terms+" "+Archive.normalize((s.name+m.name+m.text).joined(separator:" "))) }
                }
            }))
        }
        return (walls,events)
    }
    private func enter() {
        wall=walls[kind] ?? Wall()
        period=nil;subject="";query=""
        filter()
    }
    private func filter() {
        let span=period.map { wall.periods[$0] }
        found=wall.items.filter {
            (span==nil || $0.event.map { $0.year>=span?.from ?? .min && $0.year<=span?.to ?? .max } ?? true) && (subject.isEmpty || $0.subject==subject) && Archive.matches($0.words,query)
        }
    }
    func step(_ by:Int) {
        if let i=place,found.indices.contains(i+by) {trail=[];current=found[i+by]}
    }
    func open(_ item:Item) {current=item}
    /// Leads to an item of any wall and remembers the way back.
    func follow(_ id:String)->Bool {
        guard let to=walls.first(where:{ $0.value.items.contains { $0.id==id } }),let item=to.value.items.first(where:{ $0.id==id }) else {return false}
        if let current {trail.append((kind,current))}
        kind=to.key
        // The filters may have left it out.
        if !found.contains(where:{ $0.id==id }) {period=nil;subject="";query=""}
        current=item
        return true
    }
    func follow(_ event:Event)->Bool {follow("invention \(event.id)") || follow("fair \(event.id)")}
    func back() {
        let before=trail.popLast()
        if let before {kind=before.kind}
        current=before?.item
    }
    func event(_ id:Int)->Event? {events[id]}
    /// The special with the drawing of an engine.
    func drawing(of engine:EngineData.Engine)->String? {
        guard let file=engine.drawing else {return nil}
        return walls["specials"]?.items.first { if case .machine(let m,_,_)=$0.what {m.drawing.file==file} else {false} }?.id
    }
    func person(_ id:String)->InventorData.Person? {
        for case .person(let p) in (walls["inventors"]?.items ?? []).map(\.what) where p.id==id {return p}
        return nil
    }
    func ties(of event:Event)->[(event:Event,reason:[String])] {
        (Connections.of(event)?.ties ?? []).compactMap { tie in events[tie.id].map { ($0,tie.reason) } }.sorted { $0.0.year<$1.0.year }
    }
}

struct InventionsTV: View {
    @Bindable var wall:InventionWall
    var start=InventionStart()
    /// Shows an event on the map, in a region of its own if one is named.
    let show:(Event,String?)->Void
    /// Shows an inventor on the map, and one of the works if it is named.
    let person:(String,String?)->Void
    @AppStorage("languageDE") private var de=Lang.preferred
    @FocusState private var focused:String?
    private var tr:Lang {Lang(de:de)}

    var body: some View {
        ZStack {
            // The wall stays below an open item, so that it stands where it was.
            overview.opacity(wall.current==nil ? 1:0).disabled(wall.current != nil).accessibilityHidden(wall.current != nil)
            if let item=wall.current {
                if case .engine(let engine,let event)=item.what {
                    EngineTV(engine:engine,last:wall.last.map { tr($0.name) } ?? tr("Overview","Übersicht"),back:{ wall.back() },invention:{ if !wall.follow(event) {show(event,nil)} },
                             drawing:wall.drawing(of:engine).map { id in { _=wall.follow(id) } },map:{ show(event,nil) }).id(engine.id)
                }else {InventionPage(item:item,wall:wall,tr:tr,show:show,person:person)}
            }
        }
        .foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
        .onExitCommand(perform:wall.current==nil ? nil:{ wall.back() })
        .task {await wall.load(start)}
    }
    private var overview:some View {
        VStack(alignment:.leading,spacing:18) {
            let kind=InventionWall.kinds.first { $0.id==wall.kind }
            HStack(alignment:.firstTextBaseline,spacing:24) {
                Text(tr("Inventions and inventors","Erfindungen und Erfinder")).font(.story(48))
                Text("\(tr.number(wall.found.count)) \(tr(kind?.count ?? ["",""]))").font(.small).foregroundStyle(Color.quiet).monospacedDigit()
            }
            HStack(spacing:14) {
                ForEach(InventionWall.kinds,id:\.id) { kind in
                    Button(tr(kind.name)) {wall.kind=kind.id}.buttonStyle(.tv(on:wall.kind==kind.id)).accessibilityIdentifier("wall "+kind.id)
                }
                SearchField(prompt:tr("Search","Suchen"),text:$wall.query).frame(width:430).padding(.leading,16)
                if !wall.subjects.isEmpty {
                    Choice(title:tr("Subject","Gebiet"),value:$wall.subject,
                           options:[("",tr("All subjects","Alle Gebiete"))]+wall.subjects.map { ($0.id,tr($0.name)+" · \(wall.counts[$0.id] ?? 0)") }).frame(maxWidth:620)
                }
            }.focusSection()
            if !wall.periods.isEmpty {
                HStack(spacing:14) {
                    Button(tr("All years","Alle Jahre")) {wall.period=nil}.buttonStyle(.tv(on:wall.period==nil))
                    // The walls differ in their periods, so each button keeps its own.
                    ForEach(Array(wall.periods.enumerated()),id:\.offset) { i,period in
                        Button(tr(period.name)) {wall.period=i}.buttonStyle(.tv(on:wall.period==i))
                    }
                }.focusSection()
            }
            ScrollViewReader { scroll in
                ScrollView {
                    LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:28,alignment:.top),count:wall.kind=="fairs" ? 5:6),spacing:28) {
                        ForEach(wall.groups,id:\.head?.id) { group in
                            SwiftUI.Section {
                                ForEach(group.items) { item in
                                    Button {wall.open(item)} label: {InventionTile(item:item,tr:tr)}
                                        .buttonStyle(CoverButton()).focused($focused,equals:item.id).id(item.id)
                                        .accessibilityLabel(tr(item.name)).accessibilityIdentifier(item.id)
                                }
                            } header: {
                                if let head=group.head {
                                    VStack(alignment:.leading,spacing:8) {
                                        Text(tr(head.name)).font(.story(40)).accessibilityAddTraits(.isHeader)
                                        Text(tr(head.text)).font(.copy).foregroundStyle(Color.quiet).frame(maxWidth:1250,alignment:.leading).fixedSize(horizontal:false,vertical:true)
                                    }.frame(maxWidth:.infinity,alignment:.leading).padding(.top,14)
                                }
                            }
                        }
                    }.padding(.horizontal,90).padding(.top,20).padding(.bottom,60)
                }.padding(.horizontal,-90).focusSection()
                .onChange(of:wall.current?.id) { before,now in
                    guard now==nil,let before else {return}
                    scroll.scrollTo(before,anchor:.center)
                    // The tile takes the focus once the wall is there again.
                    Task {
                        try? await Task.sleep(for:.milliseconds(80))
                        focused=before
                    }
                }
            }
        }.padding(.horizontal,90).padding(.top,50)
    }
}

/// Drawings and portraits read in the background, kept while there is room.
@MainActor enum Drawings {
    private static let kept=NSCache<NSString,UIImage>()
    static func ready(_ file:String,_ size:Int)->UIImage? {kept.object(forKey:"\(file) \(size)" as NSString)}
    static func read(_ file:String,_ size:Int) async->UIImage? {
        if let image=ready(file,size) {return image}
        guard let image=await Task.detached(operation:{ CollectionFiles.image(file,limit:size) }).value else {return nil}
        kept.setObject(image,forKey:"\(file) \(size)" as NSString)
        return image
    }
}
struct DrawingImage: View {
    let file:String
    let size:Int
    var ground=Color.white
    @State private var image:UIImage?
    var body: some View {
        ground.overlay {if let image=image ?? Drawings.ready(file,size) {Image(uiImage:image).resizable().scaledToFit()}}
            .task(id:file) {
                image=Drawings.ready(file,size)
                let read=await Drawings.read(file,size)
                if !Task.isCancelled {image=read}
            }
    }
}
private struct InventionTile: View {
    let item:InventionWall.Item
    let tr:Lang
    var body: some View {
        VStack(alignment:.leading,spacing:4) {
            switch item.what {
            case .invention(let event):
                DrawingImage(file:"inventions/"+(Connections.of(event)?.picture ?? ""),size:480).aspectRatio(1.6,contentMode:.fit)
                words(event.date(tr)+" · "+tr(event.place))
            case .person(let person):
                portrait(person.file)
                words(person.dates)
            case .fair(let fair,let event):
                Color.tint.aspectRatio(1.4,contentMode:.fit).overlay {if let file=fair.file {DrawingImage(file:file,size:560,ground:.tint)}}.clipShape(RoundedRectangle(cornerRadius:10))
                words(fair.visits(tr) ?? tr(event.place))
            case .engine(let engine,let event):
                DrawingImage(file:engine.picture,size:480).aspectRatio(1.3,contentMode:.fit)
                words(event.date(tr)+" · "+tr(engine.kind))
            case .machine(let machine,let event,_):
                DrawingImage(file:machine.drawing.file,size:480).aspectRatio(1.3,contentMode:.fit)
                words(event.date(tr)+" · "+tr(event.place))
            }
        }.padding(14).frame(maxWidth:.infinity,alignment:.leading)
    }
    private func portrait(_ file:String?)->some View {
        Color.tint.aspectRatio(1,contentMode:.fit).overlay {
            if let file {DrawingImage(file:file,size:480,ground:.tint)} else {Image(systemName:"person").font(.system(size:60)).foregroundStyle(Color.quiet)}
        }.clipShape(RoundedRectangle(cornerRadius:10))
    }
    @ViewBuilder private func words(_ line:String)->some View {
        Text(tr(item.name)).font(.system(size:22,weight:.semibold)).lineLimit(2,reservesSpace:true).multilineTextAlignment(.leading)
        Text(line).font(.system(size:19)).foregroundStyle(Color.quiet).lineLimit(1)
    }
}

/// One item with its large picture, its text and what belongs together with it.
private struct InventionPage: View {
    let item:InventionWall.Item
    let wall:InventionWall
    let tr:Lang
    let show:(Event,String?)->Void
    let person:(String,String?)->Void
    @FocusState private var next:Bool
    /// An original drawing that takes the place of the picture.
    @State private var plate:TechnicalDrawing?
    var body: some View {
        VStack(alignment:.leading,spacing:30) {
            HStack(spacing:24) {
                Button {wall.back()} label: {
                    if let last=wall.last {Label(tr(last.name),systemImage:"arrow.left")}
                    else {Label(tr("Overview","Übersicht"),systemImage:"square.grid.2x2")}
                }.buttonStyle(.tv)
                if let i=wall.place {Text(verbatim:tr.number(i+1)+" / "+tr.number(wall.found.count)).font(.small).foregroundStyle(Color.quiet).monospacedDigit()}
                Spacer()
                let i=wall.place ?? 0
                Button {wall.step(-1)} label: {Label(tr("Previous","Zurück"),systemImage:"chevron.left")}.buttonStyle(.tv).disabled(i==0)
                Button {wall.step(1)} label: {Label(tr("Next","Weiter"),systemImage:"chevron.right")}.buttonStyle(.tv).disabled(i+1>=wall.found.count).focused($next).accessibilityIdentifier("nextInvention")
                Button {if case .person(let p)=item.what {person(p.id,nil)} else if case .machine(_,let event,let area)=item.what {show(event,area)} else if let event=item.event {show(event,nil)}} label: {
                    Label(tr("Show on the map","Auf der Karte zeigen"),systemImage:"mappin.and.ellipse")
                }.buttonStyle(.tv(.prominent)).accessibilityIdentifier("showOnMap")
            }.focusSection()
            HStack(alignment:.top,spacing:60) {
                VStack(alignment:.leading,spacing:10) {if let plate {technical(plate)} else {picture}}.frame(maxWidth:.infinity)
                ScrollView {
                    VStack(alignment:.leading,spacing:16) {
                        switch item.what {
                        case .invention(let event): about(event)
                        case .person(let person): life(person)
                        case .fair(let fair,let event): about(event,fair)
                        case .engine: EmptyView()
                        case .machine(let machine,let event,_): explain(machine,event)
                        }
                    }.padding(14)
                }.frame(width:item.event==nil ? 960:760).focusSection().id(item.id)
            }
        }.padding(.horizontal,90).padding(.vertical,50)
        .defaultFocus($next,true)
        .onAppear {next=true}
        .onChange(of:item.id) {plate=nil}
    }
    private func large(_ file:String,_ label:String)->some View {
        DrawingImage(file:file,size:1400).frame(maxWidth:.infinity,maxHeight:.infinity).accessibilityElement().accessibilityLabel(label)
    }
    private func small(_ text:String)->some View {Text(text).font(.system(size:20)).foregroundStyle(Color.quiet)}
    @ViewBuilder private func technical(_ drawing:TechnicalDrawing)->some View {
        large(drawing.file,tr("Drawing: ","Zeichnung: ")+tr(drawing.title))
        small(drawing.caption(tr))
    }
    @ViewBuilder private func parts(_ drawing:TechnicalDrawing)->some View {
        if !drawing.parts.isEmpty {
            heading(tr("In the drawing","In der Zeichnung"))
            ForEach(drawing.parts,id:\.self) { part in
                HStack(alignment:.firstTextBaseline,spacing:16) {
                    Text(part.mark).fontWeight(.semibold).frame(width:90,alignment:.leading)
                    Text(tr(part.text)).fixedSize(horizontal:false,vertical:true)
                }.font(.small).accessibilityElement(children:.combine)
            }
        }
    }
    /// Original drawings, each to be shown large instead of the picture.
    @ViewBuilder private func plates(_ all:[TechnicalDrawing])->some View {
        if !all.isEmpty {
            heading(tr("Original drawings","Originalzeichnungen"))
            ForEach(all,id:\.self) { drawing in
                Button {plate=plate==drawing ? nil:drawing} label: {
                    HStack(spacing:18) {
                        DrawingImage(file:drawing.file,size:300).frame(width:130,height:86).clipShape(RoundedRectangle(cornerRadius:8)).accessibilityHidden(true)
                        lines(tr(drawing.title),drawing.caption(tr))
                    }
                }.buttonStyle(.tv(.row)).accessibilityIdentifier("plate").accessibilityAddTraits(plate==drawing ? .isSelected:[])
            }
            if let plate,all.contains(plate) {parts(plate)}
        }
    }
    /// How a machine works, with the parts of its drawing and its event.
    @ViewBuilder private func explain(_ machine:DrawingData.Machine,_ event:Event)->some View {
        Text(event.date(tr)+" · "+tr(event.place)).font(.caption24).foregroundStyle(EventKind.named(event.category).color)
        Text(tr(machine.name)).font(.story(46)).fixedSize(horizontal:false,vertical:true)
        Text(tr(machine.text)).font(.system(size:29)).lineSpacing(6).fixedSize(horizontal:false,vertical:true)
        let known=event.groups.contains("9"),person=machine.person.flatMap(wall.person)
        if known || person != nil {
            Flow(spacing:12) {
                if known {Button(tr("About the invention","Zur Erfindung")) {if !wall.follow(event) {show(event,nil)}}.buttonStyle(.tv).accessibilityIdentifier("aboutInvention")}
                if let person {Button(tr("About the person","Zur Person")) {_=wall.follow("inventor "+person.id)}.buttonStyle(.tv).accessibilityIdentifier("aboutPerson")}
            }
        }
        if let engine=EngineData.shared?.engines.first(where:{ $0.drawing==machine.drawing.file }) {run(engine)}
        parts(machine.drawing)
        Text(tr(event.title)).font(.story(34)).padding(.top,16).fixedSize(horizontal:false,vertical:true)
        story(event)
    }
    private func heading(_ text:String)->some View {Text(text).font(.caption24).padding(.top,10)}
    private func run(_ engine:EngineData.Engine)->some View {
        Button {_=wall.follow("engine "+engine.id)} label: {Label(tr("See it at work","In Bewegung sehen"),systemImage:"play.circle")}.buttonStyle(.tv).accessibilityIdentifier("runEngine")
    }
    @ViewBuilder private var picture:some View {
        switch item.what {
        case .invention(let event):
            let more=Connections.of(event)
            large("inventions/"+(more?.picture ?? ""),tr("Drawing: ","Zeichnung: ")+tr(event.title))
            if let more {Text(more.caption(tr)).font(.small).foregroundStyle(Color.quiet)}
        case .person(let person):
            if let file=person.file,let credit=person.picture {
                large(file,tr("Picture: ","Bild: ")+tr(person.name))
                small(credit.credit(tr))
            }else {small(tr("No portrait with a clear licence was found.","Kein Bildnis mit klarer Lizenz gefunden."))}
            heading(tr("Stations","Stationen"))
            ForEach(person.homes.prefix(8),id:\.self) { home in
                HStack(alignment:.firstTextBaseline,spacing:16) {
                    Text(home.years).foregroundStyle(Color.quiet).monospacedDigit().frame(width:130,alignment:.leading)
                    Text(tr(home.name))
                }.font(.small).accessibilityElement(children:.combine)
            }
        case .fair(let fair,_):
            if let file=fair.file,let credit=fair.picture {
                large(file,tr("Picture: ","Bild: ")+tr(fair.name))
                small(credit.credit(tr))
            }
        case .engine: EmptyView()
        case .machine(let machine,_,_): technical(machine.drawing)
        }
    }
    @ViewBuilder private func about(_ event:Event,_ fair:InventorData.Fair?=nil)->some View {
        Text(event.date(tr)+" · "+tr(event.place)).font(.caption24).foregroundStyle(EventKind.named(event.category).color)
        Text(tr(event.title)).font(.story(46)).fixedSize(horizontal:false,vertical:true)
        if let fair {
            let line=[fair.days(tr),fair.visits(tr)].compactMap { $0 }
            if !line.isEmpty {Text(line.joined(separator:" · ")).font(.small).foregroundStyle(Color.quiet)}
        }
        story(event)
    }
    /// The text of an event, its drawings and what belongs together with it.
    @ViewBuilder private func story(_ event:Event)->some View {
        let ties=wall.ties(of:event),themes=AtlasModel.themes(of:event)
        Text(tr(event.note)).font(.system(size:29)).lineSpacing(6).fixedSize(horizontal:false,vertical:true)
        ForEach(Array(InventionDetails.of(event).enumerated()),id:\.offset) { i,text in
            heading(InventionDetails.heading(i,tr))
            Text(tr(text)).font(.system(size:29)).lineSpacing(6).fixedSize(horizontal:false,vertical:true)
        }
        small([event.source,URL(string:event.url)?.host()?.replacing(/^www\./,with:"") ?? ""].filter { !$0.isEmpty }.joined(separator:" · "))
        if let table=ScienceData.inventions.first(where:{ $0.event==event.id }) {
            NavigationLink(value:Destination.table(.init(kind:"invention",id:table.id))) {Label(tr("Use it as a 3D model","Als 3D-Modell benutzen"),systemImage:"hand.tap")}.buttonStyle(.tv(.prominent)).accessibilityIdentifier("useInvention")
        }
        if let engine=EngineData.of(event:event.id) {if case .machine=item.what {} else {run(engine)}}
        plates(DrawingData.plates(of:event.id))
        if DrawingData.holds(event),item.id != "machine \(event.id)" {
            Button {_=wall.follow("machine \(event.id)")} label: {Label(tr("Technical drawing","Technische Zeichnung"),systemImage:"compass.drawing")}.buttonStyle(.tv).accessibilityIdentifier("machine")
        }
        if !ties.isEmpty {
            heading(tr("Connected with","Verbunden mit"))
            ForEach(ties,id:\.event.id) { other,reason in
                // Another item of the walls opens here, any other event on the map.
                Button {if !wall.follow(other) {show(other,nil)}} label: {lines(tr(other.title)+" · "+other.date(tr),tr(reason))}.buttonStyle(.tv(.row))
            }
        }
        if !themes.isEmpty {
            heading(tr("Part of these themes","Teil dieser Themen"))
            Flow(spacing:12) {
                ForEach(themes) { theme in Button(tr(theme.name)) {show(event,theme.id)}.buttonStyle(.tv) }
            }
        }
    }
    private func lines(_ title:String,_ text:String)->some View {
        VStack(alignment:.leading,spacing:3) {
            Text(title)
            Text(text).font(.system(size:21)).opacity(0.75).fixedSize(horizontal:false,vertical:true)
        }.frame(maxWidth:.infinity,alignment:.leading)
    }
    /// The life of an inventor: inventions with their drawings, works and the people linked with them.
    @ViewBuilder private func life(_ p:InventorData.Person)->some View {
        let group=wall.subjects.first { $0.id==p.group }
        Text(p.dates+(group.map { " · "+tr($0.name) } ?? "")).font(.caption24).foregroundStyle(Color.accent)
        Text(tr(p.name)).font(.story(46)).fixedSize(horizontal:false,vertical:true)
        Text(tr(p.text)).font(.system(size:29)).lineSpacing(6).fixedSize(horizontal:false,vertical:true)
        if let more=p.more {Text(tr(more)).font(.system(size:29)).lineSpacing(6).fixedSize(horizontal:false,vertical:true)}
        if !p.events.isEmpty {
            heading(tr("Inventions and events","Erfindungen und Ereignisse"))
            ForEach(p.events,id:\.self) { entry in
                Button {if let event=wall.event(entry.event),!wall.follow(event) {show(event,nil)}} label: {
                    HStack(spacing:18) {
                        if let event=wall.event(entry.event),let file=Connections.of(event)?.picture {DrawingImage(file:"inventions/"+file,size:300).frame(width:130,height:86).clipShape(RoundedRectangle(cornerRadius:8)).accessibilityHidden(true)}
                        lines(entry.years+" · "+tr(entry.name),tr(entry.text))
                    }
                }.buttonStyle(.tv(.row)).accessibilityIdentifier("life \(entry.event)")
            }
        }
        plates(p.events.flatMap { DrawingData.plates(of:$0.event) })
        if !p.works.isEmpty {
            heading(tr("Workshops, works and laboratories","Werkstätten, Werke und Labore"))
            ForEach(p.works,id:\.self) { work in
                Button {person(p.id,work.key)} label: {
                    HStack(spacing:18) {
                        lines(work.years+" · "+tr(work.name),tr(work.text))
                        Image(systemName:"mappin.and.ellipse").font(.system(size:26))
                    }
                }.buttonStyle(.tv(.row))
            }
        }
        if !p.links.isEmpty {
            heading(tr("Linked with","Verbunden mit"))
            ForEach(p.links,id:\.self) { link in
                if let other=wall.person(link.person) {
                    Button {_=wall.follow("inventor "+other.id)} label: {
                        HStack(spacing:18) {
                            if let file=other.file {FaceImage(file:file,size:72)}
                            lines(tr(other.name)+" · "+tr(link.name)+" · "+link.years,tr(link.text))
                        }
                    }.buttonStyle(.tv(.row)).accessibilityIdentifier("linked "+other.id)
                }
            }
        }
        heading(tr("Sources","Quellen"))
        ForEach(p.sources,id:\.self) {small($0)}
    }
}
/// The walls opened from the start page. The map lies above them.
struct InventionsPage: View {
    var start=InventionStart()
    @State private var wall=InventionWall()
    @Environment(Pages.self) private var pages
    var body: some View {
        InventionsTV(wall:wall,start:start) { event,region in
            pages.open(.history(area:region ?? (event.groups.contains("9") ? "9":event.groups.contains(InventorData.fairArea) ? InventorData.fairArea:"A"),event:event.id))
        } person: { person,work in
            pages.open(.history(area:InventorData.area,look:.init(from:1871,to:1914,person:person,work:work)))
        }
    }
}
