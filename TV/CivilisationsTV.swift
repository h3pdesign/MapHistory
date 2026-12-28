import SwiftUI

/// What the comparison of civilisations opens with: "table", "tech", "cards" or "notes", a technology, or a civilisation.
struct CivStart: Hashable {
    var view="table"
    var tech:String?
    var civ:String?
    init(view:String="table",tech:String?=nil,civ:String?=nil) {self.view=view;self.tech=tech;self.civ=civ}
    /// Links such as #civilisations?tech=iron or #civilisations?civ=rome.
    init?(link:String) {
        guard link.hasPrefix("#civilisations") else {return nil}
        let items=URLComponents(string:"?"+(link.split(separator:"?").dropFirst().first ?? ""))?.queryItems ?? []
        func value(_ name:String)->String? {items.first { $0.name==name }?.value}
        self.init(view:value("tech") != nil ? "tech":value("civ") != nil ? "cards":"table",tech:value("tech"),civ:value("civ"))
    }
}

/// Packed by scripts/tv-civilisations.mjs from public/civilisations.
struct CivData: Decodable, Sendable {
    struct Event:Decodable,Sendable {let event:Int;let name:[String]}
    struct Civ:Decodable,Sendable {let id,area:String;let span:[Int];let at:[Double];let name,text,dates:[String];let inventions:[Event]}
    struct Place:Decodable,Sendable {let id:String;let at:[Double];let name:[String]}
    struct Tech:Decodable,Sendable {let id,icon:String;let name,text:[String]}
    struct Cell:Decodable,Sendable {
        let civ,tech,origin:String
        let from:[String]
        let text,when:[String]?
        let year,source:Int?
        let event:Event?
        var key:String {civ+" "+tech}
        var dated:Bool {origin != "none" && origin != "known"}
    }
    struct Year:Decodable,Sendable {let year:Int;let name:[String]}
    let civs:[Civ]
    let places:[Place]
    let techs:[Tech]
    let cells:[Cell]
    let years:[Year]
    let sources:[String]
    static let shared:CivData?=CollectionFiles.read("civilisations/index")
    static let symbols=["Anvil":"hammer.fill","Bomb":"flame","Calculator":"number","CircleDot":"circle.circle","Coins":"centsign.circle","Droplets":"drop","Hammer":"hammer","HeartPulse":"cross.case","Landmark":"building.columns","MoonStar":"moon.stars","Newspaper":"newspaper","PenLine":"pencil.line","Ship":"sailboat","Wheat":"leaf"]
    func symbol(_ tech:Tech)->String {Self.symbols[tech.icon] ?? "gearshape"}
    func name(_ id:String,_ tr:Lang)->String {tr(civs.first { $0.id==id }?.name ?? places.first { $0.id==id }?.name ?? [id])}
    func at(_ id:String)->[Double] {civs.first { $0.id==id }?.at ?? places.first { $0.id==id }?.at ?? [0,0]}
    func origin(_ cell:Cell,_ tr:Lang)->String {
        let from=cell.from.map { name($0,tr) }.formatted(.list(type:.and).locale(tr.locale))
        return switch cell.origin {
        case "own": tr("Arose here, as far as we know","Entstand hier, soweit bekannt")
        case "from": tr("Came from ","Kam aus ")+from
        case "mixed": from.isEmpty ? tr("Origin debated, or own steps on older foundations","Herkunft umstritten oder eigene Schritte auf älteren Grundlagen"):tr("Own steps on foundations from ","Eigene Schritte auf Grundlagen aus ")+from
        case "none": tr("Did without it","Kam ohne aus")
        default: tr("Known here long before","Hier schon lange zuvor bekannt")
        }
    }
    func tell(_ cell:Cell,_ tr:Lang)->String {
        if let text=cell.text {return tr(text)}
        let from=cell.from.first.map { name($0,tr) } ?? ""
        return tr("When this civilisation began, people in the region had long known it. See \(from).","Als diese Kultur begann, kannte man es in der Region schon lange. Siehe \(from).")
    }
}

private let homegrown=Color(hex:"#116654"),brought=Color(hex:"#a0522d")
/// Filled where a technology arose, half filled where that is debated, a ring where it came from elsewhere.
private struct OriginMark: View {
    let origin:String
    var size=16.0
    var body: some View {
        ZStack {
            switch origin {
            case "own": Circle().fill(homegrown)
            case "mixed":
                Circle().fill(.white)
                Circle().fill(homegrown).mask(alignment:.leading) {Rectangle().frame(width:size/2)}
                Circle().strokeBorder(homegrown,lineWidth:2.5)
            case "from": Circle().fill(.white);Circle().strokeBorder(brought,lineWidth:3)
            case "known": Circle().strokeBorder(Color.quiet,style:StrokeStyle(lineWidth:2.5,dash:[3,3]))
            default: Capsule().fill(Color.quiet).frame(height:3)
            }
        }.frame(width:size,height:size).accessibilityHidden(true)
    }
}
private struct OriginKey: View {
    let origins:[(String,String)]
    var body: some View {
        Flow(spacing:24) {
            ForEach(origins,id:\.0) { origin,name in HStack(spacing:10) {OriginMark(origin:origin);Text(name)} }
        }.font(.system(size:20)).foregroundStyle(Color.quiet)
    }
}

struct CivilisationsTV: View {
    let start:CivStart
    private let data=CivData.shared
    @State private var view:String?
    @State private var tech:String?
    /// The civilisation whose step stands out on the map.
    @State private var chosen:String?
    @AppStorage("languageDE") private var de=Lang.preferred
    private var tr:Lang {Lang(de:de)}
    var body: some View {
        Group {
            if let data {
                let shown=view ?? start.view
                VStack(alignment:.leading,spacing:18) {
                    HStack(alignment:.firstTextBaseline,spacing:24) {
                        Text(tr("Civilisations and their technology","Kulturen und ihre Technik")).font(.story(48))
                        Text(tr("\(data.civs.count) civilisations","\(data.civs.count) Kulturen")).font(.small).foregroundStyle(Color.quiet)
                        Spacer()
                        NavigationLink(value:Destination.inventions()) {Label(tr("All inventions","Alle Erfindungen"),systemImage:"lightbulb")}.buttonStyle(.tv)
                        MusicButton(tr:tr)
                    }.focusSection()
                    HStack(spacing:14) {
                        ForEach([("table",tr("Side by side","Nebeneinander")),("tech",tr("One technology","Eine Technologie")),("cards",tr("The civilisations","Die Kulturen")),("notes",tr("How to read this","So liest man es"))],id:\.0) { id,name in
                            Button(name) {view=id}.buttonStyle(.tv(on:shown==id)).accessibilityIdentifier("civ "+id)
                        }
                    }.frame(maxWidth:.infinity,alignment:.leading).focusSection()
                    switch shown {
                    case "tech": TechPage(data:data,tr:tr,tech:Binding(get:{tech ?? start.tech ?? "writing"},set:{tech=$0}),chosen:$chosen)
                    case "cards": CivCards(data:data,tr:tr,first:start.civ) {open($0)}
                    case "notes": Notes(data:data,tr:tr)
                    default: CivTable(data:data,tr:tr) {open($0)}
                    }
                }.padding(.horizontal,90).padding(.top,50)
            }else {ContentUnavailableView(tr("Overview not available","Übersicht nicht verfügbar"),systemImage:"exclamationmark.triangle")}
        }
        .frame(maxWidth:.infinity,maxHeight:.infinity,alignment:.top).foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
        .onAppear {Music.shared.set(.init(area:"A",from:-3000,to:500))}
    }
    private func open(_ cell:CivData.Cell) {tech=cell.tech;chosen=cell.dated ? cell.civ:nil;view="tech"}
}

/// Who knew what since when. The field in focus is told below the table.
private struct CivTable: View {
    let data:CivData
    let tr:Lang
    let open:(CivData.Cell)->Void
    /// The step in time, or nothing for all dates.
    @State private var at:Int?
    @State private var playing=false
    @State private var told:CivData.Cell?
    @FocusState private var focused:String?
    private static let names=215.0
    var body: some View {
        let cells=Dictionary(data.cells.map { ($0.key,$0) },uniquingKeysWith:{ a,_ in a })
        VStack(alignment:.leading,spacing:12) {
            HStack(spacing:12) {
                IconButton(title:tr("Earlier","Früher"),icon:"backward.end.fill") {step(-1)}.disabled(at==0)
                Button {if at==nil {at=0};playing.toggle()} label: {Image(systemName:playing ? "pause.fill":"play.fill")}.buttonStyle(.tv(.prominent))
                    .accessibilityLabel(playing ? "Pause":tr("Play through time","Zeit ablaufen lassen")).accessibilityIdentifier("civPlay")
                IconButton(title:tr("Later","Später"),icon:"forward.end.fill") {step(1)}.disabled(at==nil)
                Text(at.map { tr(data.years[$0].name) } ?? tr("All dates","Alle Daten")).font(.label).monospacedDigit().frame(width:200,alignment:.leading).accessibilityIdentifier("civYear")
                OriginKey(origins:[("own",tr("Arose here","Hier entstanden")),("mixed",tr("Debated, or own steps","Umstritten oder eigene Schritte")),("from",tr("Came from elsewhere","Von anderswo")),("known",tr("Known long before","Schon lange bekannt")),("none",tr("Did without it","Kam ohne aus"))])
            }.frame(maxWidth:.infinity,alignment:.leading).focusSection()
            HStack(alignment:.bottom,spacing:0) {
                Color.clear.frame(width:Self.names,height:1)
                ForEach(data.techs,id:\.id) { tech in
                    VStack(spacing:5) {
                        Image(systemName:data.symbol(tech)).font(.system(size:22)).foregroundStyle(Color.accent)
                        Text(tr(tech.name)).font(.system(size:16,weight:.semibold)).lineLimit(2).minimumScaleFactor(0.65).multilineTextAlignment(.center)
                    }.frame(maxWidth:.infinity)
                }
            }.frame(height:72,alignment:.bottom)
            ScrollView {
                VStack(spacing:0) {
                    ForEach(data.civs,id:\.id) { civ in
                        HStack(spacing:0) {
                            Text(tr(civ.name)).font(.system(size:20,weight:.semibold)).lineLimit(2).minimumScaleFactor(0.7).frame(width:Self.names,alignment:.leading)
                            ForEach(data.techs,id:\.id) { tech in
                                if let cell=cells[civ.id+" "+tech.id] {field(cell)} else {Color.clear.frame(maxWidth:.infinity,maxHeight:1)}
                            }
                        }.frame(height:52).overlay(alignment:.top) {Rectangle().fill(Color.hairline).frame(height:1.5)}
                    }
                }.padding(.vertical,6)
            }.focusSection()
            Group {
                if let told {
                    VStack(alignment:.leading,spacing:5) {
                        HStack(spacing:14) {
                            Text(tr(data.techs.first { $0.id==told.tech }?.name ?? [""])+" · "+data.name(told.civ,tr)).font(.system(size:24,weight:.semibold)).accessibilityIdentifier("civStory")
                            OriginMark(origin:told.origin)
                            Text((told.dated ? told.when.map { tr($0)+". " } ?? "":"")+data.origin(told,tr)).font(.system(size:21)).foregroundStyle(Color.quiet).lineLimit(1).minimumScaleFactor(0.7)
                        }
                        Text(data.tell(told,tr)).font(.system(size:22)).lineLimit(3).minimumScaleFactor(0.85)
                    }
                }else {
                    Text(tr("Each date is the first that we can prove, most of them rounded. A new find can move it. An empty field only means that we have no sure date with a source. Choose a date to see the technology around the world.","Jedes Datum ist das erste, das sich belegen lässt, meist gerundet. Ein neuer Fund kann es verschieben. Ein leeres Feld heißt nur, dass uns ein sicheres Datum mit Quelle fehlt. Wähle ein Datum, um die Technologie rund um die Welt zu sehen.")).font(.system(size:22)).foregroundStyle(Color.quiet)
                }
            }.padding(.horizontal,22).padding(.vertical,12).frame(maxWidth:.infinity,minHeight:136,alignment:.leading).background(Color.tint,in:RoundedRectangle(cornerRadius:14)).padding(.bottom,40)
        }
        .onChange(of:focused) { _,now in if let now {told=cells[now]} }
        .task(id:playing) {
            while playing,let i=at {
                try? await Task.sleep(for:.milliseconds(650))
                guard !Task.isCancelled,playing else {return}
                if i+1<data.years.count-1 {at=i+1} else {at=nil}
            }
            playing=false
        }
    }
    private func step(_ by:Int) {
        playing=false
        let next=(at ?? data.years.count-1)+by
        at=next>=data.years.count-1 ? nil:max(0,next)
    }
    private func field(_ cell:CivData.Cell)->some View {
        let later=at.map { !cell.dated && cell.origin=="none" || (cell.year ?? -99999)>data.years[$0].year } ?? false,on=focused==cell.key
        let year=cell.year ?? 0
        let text=cell.origin=="none" ? tr("without","ohne"):cell.origin=="known" ? tr("known","bekannt"):year<100 ? tr.year(year):String(year)
        return Button {open(cell)} label: {
            HStack(spacing:5) {
                OriginMark(origin:cell.origin,size:13)
                Text(text).font(.system(size:17)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.6)
            }.padding(.horizontal,5).frame(maxWidth:.infinity).frame(height:42)
                .background(on ? Color.accent.opacity(0.18):.clear,in:RoundedRectangle(cornerRadius:9))
                .overlay {if on {RoundedRectangle(cornerRadius:9).strokeBorder(Color.accent,lineWidth:3)}}
                .opacity(later && !on ? 0.12:1)
        }.buttonStyle(PlainField()).focused($focused,equals:cell.key).focusEffectDisabled()
            .accessibilityLabel("\(data.name(cell.civ,tr)), \(tr(data.techs.first { $0.id==cell.tech }?.name ?? [""])): \(text)").accessibilityIdentifier("cell "+cell.key)
    }
}
private struct PlainField: ButtonStyle {
    func makeBody(configuration:Configuration)->some View {configuration.label.foregroundStyle(Color.ink).contentShape(Rectangle())}
}

/// One technology on the map of the world, step by step.
private struct TechPage: View {
    let data:CivData
    let tr:Lang
    @Binding var tech:String
    @Binding var chosen:String?
    @State private var near=false
    @State private var playing=false
    @State private var picture:UIImage?
    @FocusState private var focused:String?
    private static let size=CGSize(width:1080,height:540)
    private struct Point:Encodable {let at:[Double];let name,origin:String;let from:[[Double]];let lit,chosen:Bool}
    private struct Order:Encodable {let points:[Point];let near:Bool;let wide,high,dense:Double}
    private var steps:[CivData.Cell] {data.cells.filter { $0.tech==tech && $0.dated }.enumerated().sorted { ($0.element.year ?? 0,$0.offset)<($1.element.year ?? 0,$1.offset) }.map(\.element)}
    var body: some View {
        let steps=steps,at=steps.firstIndex { $0.civ==chosen },without=data.cells.filter { $0.tech==tech && $0.origin=="none" }
        VStack(alignment:.leading,spacing:16) {
            ScrollViewReader { scroll in
                ScrollView(.horizontal) {
                    HStack(spacing:10) {
                        ForEach(data.techs,id:\.id) { one in
                            Button {playing=false;chosen=nil;tech=one.id} label: {Label(tr(one.name),systemImage:data.symbol(one))}.buttonStyle(.tv(on:one.id==tech)).id(one.id).accessibilityIdentifier("tech "+one.id)
                        }
                    }.padding(.horizontal,90).padding(.vertical,12)
                }.scrollIndicators(.hidden).padding(.horizontal,-90).padding(.vertical,-12).focusSection().onAppear {scroll.scrollTo(tech,anchor:.center)}
            }
            Text(tr(data.techs.first { $0.id==tech }?.text ?? [""])).font(.system(size:23)).foregroundStyle(Color.quiet).lineLimit(3).minimumScaleFactor(0.8).frame(maxWidth:.infinity,alignment:.leading)
            HStack(alignment:.top,spacing:44) {
                VStack(alignment:.leading,spacing:14) {
                    Color(hex:"#c3d6da").frame(width:Self.size.width,height:Self.size.height).overlay {if let picture {Image(uiImage:picture).resizable()} else {ProgressView()}}
                        .clipShape(RoundedRectangle(cornerRadius:16)).accessibilityElement().accessibilityLabel(tr("Map of the world","Weltkarte")).accessibilityValue(picture==nil ? "0":"1").accessibilityIdentifier("techMap")
                    HStack(spacing:12) {
                        Button {
                            if !playing,at==nil || at==steps.count-1 {chosen=steps.first?.civ}
                            playing.toggle()
                        } label: {Image(systemName:playing ? "pause.fill":"play.fill")}.buttonStyle(.tv(.prominent)).accessibilityLabel(playing ? "Pause":tr("Follow it step by step","Schritt für Schritt verfolgen")).accessibilityIdentifier("techPlay")
                        Button(tr("World","Welt")) {near=false}.buttonStyle(.tv(on:!near))
                        Button(tr("Near East","Naher Osten")) {near=true}.buttonStyle(.tv(on:near))
                        OriginKey(origins:[("own",tr("Arose here","Hier entstanden")),("mixed",tr("Debated","Umstritten")),("from",tr("Came along the arrow","Kam auf dem Weg des Pfeils"))])
                    }.frame(maxWidth:.infinity,alignment:.leading).focusSection()
                    if !without.isEmpty {
                        Text(tr("Did without it: ","Kamen ohne aus: ")+without.map { data.name($0.civ,tr) }.formatted(.list(type:.and).locale(tr.locale))+".").font(.system(size:20)).foregroundStyle(Color.quiet).lineLimit(2)
                    }
                }.frame(width:Self.size.width)
                ScrollViewReader { scroll in
                    ScrollView {
                        VStack(alignment:.leading,spacing:8) {ForEach(steps,id:\.civ) {row($0)}}.padding(12).padding(.bottom,60)
                    }.focusSection()
                    .onChange(of:chosen,initial:true) { _,now in if let now {withAnimation {scroll.scrollTo(now,anchor:.top)}} }
                    .id(tech)
                }
            }
        }
        .task {
            // A date chosen in the table goes on in the list beside the map.
            guard let chosen else {return}
            try? await Task.sleep(for:.milliseconds(80))
            focused=chosen
        }
        .task(id:"\(tech) \(chosen ?? "") \(near) \(tr.de)") {
            let points=steps.enumerated().map { i,cell in Point(at:data.at(cell.civ),name:data.name(cell.civ,tr),origin:cell.origin,from:cell.from.map(data.at),lit:at.map { i<=$0 } ?? true,chosen:i==at) }
            let k=1.35
            guard let order=try? JSONEncoder().encode(Order(points:points,near:near,wide:Self.size.width/k,high:Self.size.height/k,dense:2*k)) else {return}
            let made=await DrawnMap.shared.technology(String(decoding:order,as:UTF8.self))
            if !Task.isCancelled,let made {picture=UIImage(cgImage:made)}
        }
        .task(id:"\(playing) \(chosen ?? "")") {
            guard playing,let at else {return}
            // As long as its text takes to read: see src/readingTime.js.
            try? await Task.sleep(for:.milliseconds(3000+60*data.tell(steps[at],tr).count))
            guard !Task.isCancelled,playing else {return}
            if at+1<steps.count {chosen=steps[at+1].civ} else {playing=false}
        }
    }
    @ViewBuilder private func row(_ cell:CivData.Cell)->some View {
        let on=chosen==cell.civ
        Button {playing=false;chosen=on ? nil:cell.civ} label: {
            HStack(spacing:14) {
                Text(cell.when.map { tr($0) } ?? "").font(.system(size:19)).monospacedDigit().opacity(0.75).lineLimit(1).minimumScaleFactor(0.7).frame(width:155,alignment:.leading)
                OriginMark(origin:cell.origin)
                Text(data.name(cell.civ,tr)).frame(maxWidth:.infinity,alignment:.leading)
            }
        }.buttonStyle(.tv(.row,on:on)).id(cell.civ).focused($focused,equals:cell.civ).accessibilityIdentifier("step "+cell.civ)
        if on {
            VStack(alignment:.leading,spacing:8) {
                Text(data.origin(cell,tr)).font(.system(size:20,weight:.semibold)).foregroundStyle(Color.quiet)
                Text(data.tell(cell,tr)).font(.system(size:23)).lineSpacing(3)
                if let source=cell.source {Text(tr("Source: ","Quelle: ")+data.sources[source]).font(.system(size:18)).foregroundStyle(Color.quiet)}
            }.fixedSize(horizontal:false,vertical:true).padding(.horizontal,16)
            if let event=cell.event {
                NavigationLink(value:Destination.history(area:"A",event:event.event)) {Label(tr(event.name),systemImage:"mappin").frame(maxWidth:.infinity,alignment:.leading)}.buttonStyle(.tv(.row)).accessibilityIdentifier("techEvent")
            }
        }
    }
}

/// The civilisations with their time, what arose there, inventions and the way to their maps.
private struct CivCards: View {
    let data:CivData
    let tr:Lang
    let first:String?
    let open:(CivData.Cell)->Void
    private static let from = -8000.0,to=1900.0
    var body: some View {
        ScrollViewReader { scroll in
            ScrollView {
                VStack(alignment:.leading,spacing:0) {
                    Text(tr("From the Near East by way of Africa and Europe to Asia, the Americas and the Pacific. The bar shows their time between 8000 BCE and today.","Vom Nahen Osten über Afrika und Europa nach Asien, Amerika und in den Pazifik. Der Balken zeigt ihre Zeit zwischen 8000 v. Chr. und heute.")).font(.system(size:22)).foregroundStyle(Color.quiet).padding(.bottom,18)
                    ForEach(data.civs,id:\.id) {row($0).id($0.id)}
                }.padding(.horizontal,90).padding(.bottom,70)
            }.padding(.horizontal,-90).focusSection()
            .onAppear {if let first {scroll.scrollTo(first,anchor:.top)}}
        }
    }
    private func row(_ civ:CivData.Civ)->some View {
        HStack(alignment:.top,spacing:50) {
            VStack(alignment:.leading,spacing:8) {
                Text(tr(civ.dates)).font(.system(size:20)).foregroundStyle(Color.quiet).monospacedDigit()
                Text(tr(civ.name)).font(.story(32)).accessibilityAddTraits(.isHeader)
                GeometryReader { room in
                    let at={ (y:Int) in max(0,(Double(y)-Self.from)/(Self.to-Self.from))*room.size.width }
                    Capsule().fill(Color.hairline)
                    Capsule().fill(Color.accent).frame(width:max(10,at(civ.span[1])-at(civ.span[0]))).offset(x:at(civ.span[0]))
                }.frame(height:10).accessibilityHidden(true)
                Text(tr(civ.text)).font(.system(size:23)).fixedSize(horizontal:false,vertical:true)
            }.frame(width:600,alignment:.leading)
            VStack(alignment:.leading,spacing:12) {
                techs("own",tr("Arose here","Hier entstanden"),civ)
                techs("mixed",tr("Own steps on older foundations","Eigene Schritte auf älteren Grundlagen"),civ)
                if !civ.inventions.isEmpty {
                    Text(tr("Inventions","Erfindungen")).font(.system(size:20,weight:.semibold)).foregroundStyle(Color.quiet)
                    Flow(spacing:10) {ForEach(civ.inventions,id:\.event) { e in NavigationLink(value:Destination.history(area:"A",event:e.event)) {Label(tr(e.name),systemImage:"lightbulb")}.buttonStyle(.tv) }}
                }
                NavigationLink(value:Destination.history(area:civ.area)) {Label(tr("Map and events","Karte und Ereignisse"),systemImage:"mappin.and.ellipse")}.buttonStyle(.tv(.prominent)).accessibilityIdentifier("civMap "+civ.id)
            }.frame(maxWidth:.infinity,alignment:.leading)
        }.padding(.vertical,24).overlay(alignment:.top) {Rectangle().fill(Color.hairline).frame(height:1.5)}.focusSection()
    }
    @ViewBuilder private func techs(_ origin:String,_ title:String,_ civ:CivData.Civ)->some View {
        let own=data.cells.filter { $0.civ==civ.id && $0.origin==origin }
        if !own.isEmpty {
            HStack(spacing:10) {OriginMark(origin:origin);Text(title)}.font(.system(size:20,weight:.semibold)).foregroundStyle(Color.quiet)
            Flow(spacing:10) {
                ForEach(own,id:\.key) { cell in
                    if let tech=data.techs.first(where:{ $0.id==cell.tech }) {Button {open(cell)} label: {Label(tr(tech.name),systemImage:data.symbol(tech))}.buttonStyle(.tv)}
                }
            }
        }
    }
}

private struct Notes: View {
    let data:CivData
    let tr:Lang
    var body: some View {
        ScrollView {
            VStack(alignment:.leading,spacing:22) {
                Reading {Text(tr("The page does not rank anyone. People solved the tasks that their land set them: the Inca built roads for llamas and runners, not for carts, and Polynesians crossed an ocean without metal. What counts as the beginning is also a choice: a single early find, or the time when something became common.","Die Seite stellt keine Rangfolge auf. Menschen lösten die Aufgaben, die ihr Land ihnen stellte: Die Inka bauten Straßen für Lamas und Läufer, nicht für Wagen, und Polynesier überquerten einen Ozean ohne Metall. Auch was als Anfang gilt, ist eine Entscheidung: ein einzelner früher Fund oder die Zeit, in der etwas üblich wurde."))}
                Reading {Text(tr("An arrow links two of the regions on this page. The real way often led through many hands, and the point of a civilisation stands for a large area.","Ein Pfeil verbindet zwei Regionen dieser Seite. Der wirkliche Weg führte oft durch viele Hände, und der Punkt einer Kultur steht für ein großes Gebiet."))}
                Heading(text:tr("All \(data.sources.count) sources","Alle \(data.sources.count) Quellen"))
                let sources=data.sources.sorted()
                ForEach(Array(stride(from:0,to:sources.count,by:15)),id:\.self) { i in Reading {ForEach(sources[i..<min(sources.count,i+15)],id:\.self) {Text($0)}} }
            }.padding(.horizontal,90).padding(.bottom,70).frame(maxWidth:1600,alignment:.leading)
        }.padding(.horizontal,-90).focusSection()
    }
}
