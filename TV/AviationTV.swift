import SwiftUI

/// What the section on early aviation opens with: the view "aircraft", "pioneers", "airlines" or "makers", or one of their entries.
struct AviationStart: Hashable {
    var view="aircraft"
    var item:String?
    init(view:String="aircraft",item:String?=nil) {self.view=view;self.item=item}
    /// Links such as #history?area=ă&aviation=dc3 or #history?area=ă&aviation=makers.
    init?(link:String) {
        guard link.hasPrefix("#history?"),let word=link.split(separator:"&").first(where:{ $0.hasPrefix("aviation=") })?.dropFirst(9) else {return nil}
        let name=word.isEmpty ? "aircraft":String(word)
        if AviationData.views.contains(where:{ $0.0==name }) {self.init(view:name)} else {self.init(item:name)}
    }
}

/// The aircraft, pioneers, makers and airlines, packed by scripts/tv-aviation.mjs.
struct AviationData: Decodable, Sendable {
    struct Group:Decodable,Sendable {let id:String;let name:[String]}
    struct Start:Decodable,Sendable {let id:String;let year:Int;let name:[String]}
    struct Fact:Decodable,Sendable {let name,text:[String]}
    struct Moment:Decodable,Sendable {let event,year:Int}
    struct Craft:Decodable,Sendable,Identifiable {
        let id,group:String
        let year:Int
        let name,role,text,firms,sources:[String]
        let span:[String]?
        let event:Moment?
        /// A journey in Discovering the World.
        let trip:String?
        let facts:[Fact]
        var file:String {"aviation/planes/"+id+".webp"}
    }
    struct Firm:Decodable,Sendable,Identifiable {
        /// Kind M is a maker, A an airline, P a pioneer with the year of the great flight.
        let id,kind:String
        let home:String?
        let name,years,land,text,craft,sources:[String]
        /// Years of birth and death of a pioneer, the journey in Discovering the World and its picture.
        let lives,trip,picture:String?
        let credit:[String]?
        let event:Moment?
        /// Longitude and latitude of its home on the map, and the years to show there.
        let place:[Double]?
        let span:[Int]
    }
    enum Page:Equatable {
        case craft(Craft),firm(Firm)
        var id:String {switch self {case .craft(let p): p.id;case .firm(let f): f.id}}
        var name:[String] {switch self {case .craft(let p): p.name;case .firm(let f): f.name}}
        static func ==(a:Page,b:Page)->Bool {a.id==b.id}
    }
    let groups:[Group]
    let start:[Start]
    let craft:[Craft]
    let firms,people:[Firm]
    static let area="ă"
    static let shared:AviationData?=CollectionFiles.read("aviation/index")
    static let views=[("aircraft",["Aircraft as models","Flugzeuge als Modelle"]),("pioneers",["Pioneers and records","Pioniere und Rekorde"]),("airlines",["Airlines","Fluglinien"]),("makers",["Makers","Hersteller"])]
    func page(_ id:String)->Page? {craft.first { $0.id==id }.map(Page.craft) ?? (firms+people).first { $0.id==id }.map(Page.firm)}
    /// The pages of a view in their order.
    func list(_ view:String)->[Page] {
        if view=="aircraft" {return groups.flatMap { g in craft.filter { $0.group==g.id }.map(Page.craft) }}
        if view=="pioneers" {return people.map(Page.firm)}
        return firms.filter { $0.kind==(view=="airlines" ? "A":"M") }.map(Page.firm)
    }
    static func view(of page:Page)->String {
        switch page {
        case .craft: "aircraft"
        case .firm(let f): f.kind=="P" ? "pioneers":f.kind=="A" ? "airlines":"makers"
        }
    }
}

/// Early aviation: the aircraft from Lilienthal to the clippers as models, the pioneers, the makers and the first airlines.
struct AviationTV: View {
    let start:AviationStart
    private let data=AviationData.shared
    @State private var view:String
    @State private var open:AviationData.Page?
    @State private var full=false
    @State private var stand:ShipStand?
    @Environment(Pages.self) private var pages
    @AppStorage("languageDE") private var de=Lang.preferred
    @FocusState private var focused:String?
    private var tr:Lang {Lang(de:de)}

    init(start:AviationStart) {
        self.start=start
        let page=start.item.flatMap { AviationData.shared?.page($0) }
        _open=State(initialValue:page)
        _view=State(initialValue:page.map(AviationData.view) ?? start.view)
    }

    var body: some View {
        ZStack {
            // The wall stays below an open page, so that it stands where it was.
            wall.opacity(open==nil ? 1:0).accessibilityHidden(open != nil)
            if let open {page(open)}
        }
        .foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
        .onExitCommand(perform:open != nil && !full ? { back() }:nil)
        .onAppear {
            Music.shared.set(.init(area:AviationData.area,from:1900,to:1939))
            if open != nil {focus(first)}
            #if DEBUG
            if UserDefaults.standard.bool(forKey:"full"),first=="turn" {full=true}
            #endif
        }
    }
    /// The button that takes the focus on a page.
    private var first:String {
        if case .some(.craft)=open {return "turn"}
        return "all"
    }
    private func focus(_ id:String?) {
        Task {try? await Task.sleep(for:.milliseconds(80));focused=id}
    }
    private func back() {
        let last=open?.id
        if let open {view=AviationData.view(of:open)}
        open=nil
        focus(last)
    }
    private func visit(_ page:AviationData.Page) {
        open=page
        focus(first)
    }
    private func step(_ by:Int)->AviationData.Page? {
        let all=open.flatMap { data?.list(AviationData.view(of:$0)) } ?? []
        guard let i=all.firstIndex(where:{ $0==open }),all.indices.contains(i+by) else {return nil}
        return all[i+by]
    }

    // The walls -----------------------------------------------------------------
    private var wall:some View {
        VStack(alignment:.leading,spacing:22) {
            HStack(alignment:.firstTextBaseline,spacing:24) {
                Text(tr("Early aviation","Frühe Luftfahrt")).font(.story(48))
                ForEach(AviationData.views,id:\.0) { id,name in
                    Button(tr(name)) {view=id}.buttonStyle(.tv(on:view==id)).accessibilityIdentifier("aviation "+id)
                }
                Spacer(minLength:0)
                Button {pages.open(.history(area:AviationData.area))} label: {Label(tr("On the map","Auf der Karte"),systemImage:"mappin.and.ellipse")}.buttonStyle(.tv).accessibilityIdentifier("aviationMap")
                MusicButton(tr:tr)
            }.focusSection()
            // Made anew after a page. Kept out of sight, these buttons would no longer report their focus to VoiceOver.
            .id(open==nil)
            ScrollView {
                VStack(alignment:.leading,spacing:22) {
                    Text(lead).font(.copy).foregroundStyle(Color.quiet).frame(maxWidth:1300,alignment:.leading)
                    if view=="aircraft" {
                        ForEach(data?.groups ?? [],id:\.id) { group in
                            Text(tr(group.name)).font(.story(34)).accessibilityAddTraits(.isHeader)
                            LazyVGrid(columns:columns(5),alignment:.leading,spacing:28) {
                                ForEach((data?.craft ?? []).filter { $0.group==group.id }) {tile($0)}
                            }.focusSection()
                        }
                        Reading {
                            Text(tr("The shapes are simplified. Length and span follow the sources, other measures were read from drawings and photographs by eye. Paint and letters show a typical aircraft. The swastikas that German aircraft carried from 1935 are left out.","Die Formen sind vereinfacht. Länge und Spannweite folgen den Quellen, andere Maße sind nach Zeichnungen und Fotos geschätzt. Anstrich und Buchstaben zeigen ein typisches Flugzeug. Die Hakenkreuze, die deutsche Flugzeuge ab 1935 trugen, fehlen."))
                                .font(.small).foregroundStyle(Color.quiet)
                        }
                    }else {
                        LazyVGrid(columns:columns(4),alignment:.leading,spacing:28) {
                            ForEach(data?.list(view) ?? [],id:\.id) { page in if case .firm(let f)=page {tile(f)} }
                        }.focusSection()
                    }
                }.padding(.horizontal,90).padding(.top,14).padding(.bottom,60)
            }.padding(.horizontal,-90).focusSection().id(view)
        }.padding(.horizontal,90).padding(.top,50)
    }
    private var lead:String {
        switch view {
        case "pioneers": tr("Men and women who dared to be the first, in the order of their great flights. Several paid with their lives.","Männer und Frauen, die sich als Erste trauten, in der Reihenfolge ihrer großen Flüge. Mehrere bezahlten mit dem Leben.")
        case "airlines": tr("Who sold the first tickets, in the order of their founding. Below each are its aircraft.","Wer die ersten Flugscheine verkaufte, in der Reihenfolge der Gründung. Darunter stehen die Flugzeuge.")
        case "makers": tr("Bicycle makers, professors and a timber merchant: who built the first working aircraft.","Fahrradbauer, Professoren und ein Holzhändler: wer die ersten brauchbaren Flugzeuge baute.")
        default: tr("From the glider on which Otto Lilienthal learned to fly to the clippers that crossed the oceans in 1939. Choose one to turn its model.","Vom Gleiter, auf dem Otto Lilienthal fliegen lernte, bis zu den Clippern, die 1939 die Ozeane überquerten. Wählen Sie ein Flugzeug, um sein Modell zu drehen.")
        }
    }
    private func columns(_ n:Int)->[GridItem] {Array(repeating:GridItem(.flexible(),spacing:28,alignment:.top),count:n)}
    private func tile(_ p:AviationData.Craft)->some View {
        Button {visit(.craft(p))} label: {
            VStack(alignment:.leading,spacing:4) {
                RadialGradient(colors:[Color(hex:"#f8faf9"),Color(hex:"#dfe8e8")],center:UnitPoint(x:0.5,y:0.3),startRadius:0,endRadius:300)
                    .aspectRatio(1.5,contentMode:.fit).overlay {DrawingImage(file:p.file,size:432,ground:.clear)}
                    .clipShape(RoundedRectangle(cornerRadius:10))
                Text(tr(p.name)).font(.system(size:22,weight:.semibold)).lineLimit(1).minimumScaleFactor(0.8).padding(.top,6)
                Text("\(p.year) · "+tr(p.role)).font(.system(size:19)).foregroundStyle(Color.quiet).lineLimit(2,reservesSpace:true)
            }.padding(14).frame(maxWidth:.infinity,alignment:.leading)
        }.buttonStyle(CoverButton()).focused($focused,equals:p.id).accessibilityLabel(tr(p.name)+", \(p.year)").accessibilityIdentifier("craft "+p.id)
    }
    private func tile(_ f:AviationData.Firm)->some View {
        Button {visit(.firm(f))} label: {
            VStack(alignment:.leading,spacing:4) {
                Text(tr(f.years)).font(.caption24).foregroundStyle(Color.accent)
                Text(tr(f.name)).font(.system(size:26,weight:.semibold)).lineLimit(1).minimumScaleFactor(0.7)
                Text(tr(f.land)).font(.system(size:20)).foregroundStyle(Color.quiet)
                HStack(spacing:8) {
                    ForEach(f.craft.prefix(3).compactMap(craft)) { p in DrawingImage(file:p.file,size:240,ground:.clear).frame(width:112,height:75) }
                }.frame(height:75)
            }.padding(18).frame(maxWidth:.infinity,alignment:.leading)
        }.buttonStyle(CoverButton()).focused($focused,equals:f.id).accessibilityLabel(tr(f.name)+", "+tr(f.years)).accessibilityIdentifier("firm "+f.id)
    }
    private func craft(_ id:String)->AviationData.Craft? {data?.craft.first { $0.id==id }}

    // A page -----------------------------------------------------------------
    private func page(_ page:AviationData.Page)->some View {
        VStack(alignment:.leading,spacing:full ? 0:26) {
            if !full {bar(page)}
            HStack(alignment:.top,spacing:50) {
                switch page {
                case .craft(let p): model(p)
                case .firm(let f): cover(f)
                }
                if !full {
                    ScrollView {
                        VStack(alignment:.leading,spacing:16) {
                            switch page {
                            case .craft(let p): text(p)
                            case .firm(let f): text(f)
                            }
                        }.padding(14)
                    }.frame(width:720).focusSection().id(page.id)
                }
            }
            // From every button above, the way down leads into the text.
            .focusSection()
        }
        .padding(.horizontal,full ? 0:90).padding(.vertical,full ? 0:50).background(Color.surface)
        .onFrame(full:full,turns:true) { dt,input in
            if input.toggleFull,case .craft=page {full.toggle()}
            stand?.tick(dt,input)
        }
        .task(id:page.id+(de ? " de":"")) {
            stand=nil
            guard case .craft(let p)=page else {return}
            let next=ShipStand(early:p.id)
            await next?.build(title:tr(p.name),sub:([String(p.year)]+(p.span.map { [tr($0)] } ?? [])).joined(separator:" · "))
            guard !Task.isCancelled else {return}
            stand=next?.parts==nil ? nil:next
        }
    }
    private func bar(_ page:AviationData.Page)->some View {
        HStack(spacing:24) {
            Button(action:back) {Label(AviationData.view(of:page)=="aircraft" ? tr("All aircraft","Alle Flugzeuge"):AviationData.view(of:page)=="pioneers" ? tr("All pioneers","Alle Pioniere"):AviationData.view(of:page)=="airlines" ? tr("All airlines","Alle Fluglinien"):tr("All makers","Alle Hersteller"),systemImage:"square.grid.2x2")}
                .buttonStyle(.tv).focused($focused,equals:"all").accessibilityIdentifier("allAviation")
            Spacer()
            if let before=step(-1) {Button {visit(before)} label: {Label(tr(before.name),systemImage:"chevron.left")}.buttonStyle(.tv).lineLimit(1)}
            if let next=step(1) {Button {visit(next)} label: {Label(tr(next.name),systemImage:"chevron.right")}.buttonStyle(.tv).lineLimit(1).accessibilityIdentifier("nextAviation")}
            switch page {
            case .craft:
                Button {full=true} label: {Label(tr("Turn the model","Modell drehen"),systemImage:"rotate.3d")}
                    .buttonStyle(.tv(.prominent)).focused($focused,equals:"turn").accessibilityIdentifier("turnCraft")
            case .firm(let f):
                if let at=f.place {
                    Button {pages.open(.history(area:AviationData.area,look:.init(from:f.span[0],to:f.span[1],at:at+[14])))} label: {Label(tr("Show on the map","Auf der Karte zeigen"),systemImage:"mappin.and.ellipse")}
                        .buttonStyle(.tv(.prominent)).accessibilityIdentifier("firmOnMap")
                }
            }
        }.focusSection()
    }
    private func model(_ p:AviationData.Craft)->some View {
        ZStack {
            RadialGradient(colors:[Color(hex:"#f8faf9"),Color(hex:"#dfe8e8")],center:UnitPoint(x:0.5,y:0.3),startRadius:0,endRadius:900)
            // The picture stays until the model stands.
            if let stand {StandPicture(stand:stand,frame:stand.frame)}
            else {DrawingImage(file:p.file,size:528,ground:.clear)}
        }
        .clipShape(RoundedRectangle(cornerRadius:full ? 0:20))
        .overlay(alignment:.bottom) {
            if full {
                Hint(text:GamePads.shared.connected ? tr("Sticks turn · Triggers zoom · Y closes","Sticks drehen · Trigger zoomen · Y schließt"):
                    tr("Arrows turn · Select goes closer · Hold goes back · Back closes","Pfeile drehen · Auswählen geht näher heran · Halten geht zurück · Zurück schließt"))
            }
        }
        .mapRemote(full) {stand?.turn(-$0*20,$1 * -9)} select: {
            if stand?.closest==true {stand?.reset()} else {stand?.zoom(by:1.5)}
        } hold: {stand?.zoom(by:1/1.5)} exit: {
            stand?.reset()
            full=false
            focus("turn")
        }
        .accessibilityElement(children:.contain).accessibilityLabel(tr("Model: ","Modell: ")+tr(p.name)).accessibilityValue(stand==nil ? "0":"1").accessibilityIdentifier("craftModel")
    }
    /// The aircraft of a maker or airline, the first of them large.
    private func cover(_ f:AviationData.Firm)->some View {
        ZStack {
            RadialGradient(colors:[Color(hex:"#f8faf9"),Color(hex:"#dfe8e8")],center:UnitPoint(x:0.5,y:0.3),startRadius:0,endRadius:900)
            if let file=f.picture {
                VStack(spacing:16) {
                    DrawingImage(file:file,size:900,ground:.clear).frame(maxWidth:900,maxHeight:660)
                    if let credit=f.credit {Text(tr(credit)).font(.system(size:19)).foregroundStyle(Color.quiet).multilineTextAlignment(.center)}
                }.padding(30)
            }else if let first=f.craft.first.flatMap(craft) {
                VStack(spacing:10) {
                    DrawingImage(file:first.file,size:528,ground:.clear).frame(maxWidth:900,maxHeight:600)
                    Text(tr(first.name)).font(.small).foregroundStyle(Color.quiet)
                }
            }else {Text(tr(f.name)).font(.story(64)).multilineTextAlignment(.center).padding(60)}
        }.clipShape(RoundedRectangle(cornerRadius:20)).accessibilityHidden(true)
    }
    @ViewBuilder private func text(_ p:AviationData.Craft)->some View {
        Text("\(p.year) · "+tr(p.role)).font(.caption24).foregroundStyle(Color.accent)
        Text(tr(p.name)).font(.story(46)).fixedSize(horizontal:false,vertical:true).accessibilityIdentifier("aviationName")
        Reading {Text(tr(p.text))}
        Reading {ForEach(p.facts.indices,id:\.self) {fact(tr(p.facts[$0].name),tr(p.facts[$0].text))}}
        if p.event != nil || p.trip != nil {
            Flow(spacing:12) {
                if let event=p.event {moment(event)}
                if let trip=p.trip {journey(trip)}
            }.focusSection()
        }
        let flyers=(data?.people ?? []).filter { $0.craft.contains(p.id) }
        if !flyers.isEmpty {
            Heading(text:tr("Flown by","Geflogen von"))
            ForEach(flyers) { f in
                Button {visit(.firm(f))} label: {
                    HStack {Text(tr(f.name));Spacer();Text(tr(f.years)).font(.small).opacity(0.8)}
                }.buttonStyle(.tv(.row)).accessibilityIdentifier("to "+f.id)
            }
        }
        let makers=p.firms.compactMap { id in data?.firms.first { $0.id==id } }
        if !makers.isEmpty {
            Heading(text:tr("Makers and airlines","Hersteller und Fluglinien"))
            ForEach(makers) { f in
                Button {visit(.firm(f))} label: {
                    HStack {Text(tr(f.name));Spacer();Text(f.kind=="M" ? tr("Maker","Hersteller"):tr("Airline","Fluglinie")).font(.small).opacity(0.8)}
                }.buttonStyle(.tv(.row)).accessibilityIdentifier("to "+f.id)
            }
        }
        sources(p.sources)
    }
    @ViewBuilder private func text(_ f:AviationData.Firm)->some View {
        Text(f.kind=="P" ? [f.lives,tr(f.land)].compactMap { $0 }.joined(separator:" · "):tr(f.years)).font(.caption24).foregroundStyle(Color.accent)
        Text(tr(f.name)).font(.story(46)).fixedSize(horizontal:false,vertical:true).accessibilityIdentifier("aviationName")
        Reading {Text(tr(f.text))}
        if f.kind != "P" {
            Reading {
                fact(tr("Kind","Art"),f.kind=="M" ? tr("Aircraft maker","Flugzeughersteller"):tr("Airline","Fluglinie"))
                fact(tr("Country","Land"),tr(f.land))
                fact(tr("Home","Sitz"),f.home ?? "")
            }
        }
        if f.event != nil || f.trip != nil {
            Flow(spacing:12) {
                if let event=f.event {moment(event)}
                if let trip=f.trip {journey(trip)}
            }.focusSection()
        }
        let own=f.craft.compactMap(craft)
        if !own.isEmpty {
            Heading(text:f.kind=="P" ? tr("Aircraft","Flugzeuge"):f.kind=="M" ? tr("Its aircraft","Ihre Flugzeuge"):tr("Aircraft it flew","Flugzeuge der Linie"))
            LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:16,alignment:.top),count:3),alignment:.leading,spacing:16) {
                ForEach(own) { p in
                    Button {visit(.craft(p))} label: {
                        VStack(alignment:.leading,spacing:6) {
                            DrawingImage(file:p.file,size:432,ground:.clear).frame(height:120)
                            Text(tr(p.name)).font(.system(size:20,weight:.semibold)).lineLimit(1).minimumScaleFactor(0.7)
                        }.padding(10).frame(maxWidth:.infinity,alignment:.leading)
                    }.buttonStyle(CoverButton()).accessibilityLabel(tr(p.name)).accessibilityIdentifier("own "+p.id)
                }
            }.focusSection()
        }
        sources(f.sources)
    }
    private func moment(_ m:AviationData.Moment)->some View {
        Button {pages.open(.history(area:"A",event:m.event))} label: {Label("\(m.year) · "+tr("Its moment in history","Der Moment in der Geschichte"),systemImage:"clock")}.buttonStyle(.tv).accessibilityIdentifier("aviationEvent")
    }
    private func journey(_ trip:String)->some View {
        Button {pages.open(.journey(trip))} label: {Label(tr("Follow the flight stop by stop","Den Flug Station für Station verfolgen"),systemImage:"globe.europe.africa.fill")}.buttonStyle(.tv).accessibilityIdentifier("craftTrip")
    }
    private func fact(_ label:String,_ value:String)->some View {
        HStack(alignment:.firstTextBaseline,spacing:16) {
            Text(label).foregroundStyle(Color.quiet).frame(width:210,alignment:.leading)
            Text(value).frame(maxWidth:.infinity,alignment:.leading)
        }.accessibilityElement(children:.combine)
    }
    @ViewBuilder private func sources(_ all:[String])->some View {
        Heading(text:tr("Sources","Quellen"))
        Reading {ForEach(all,id:\.self) {Text($0)}}
    }
}
