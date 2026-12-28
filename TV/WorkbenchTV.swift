import SwiftUI

/// What lies on a bench of the open laboratory and what can be done there. Made by src/tv/workshop.js.
struct DeskState: Decodable, Equatable, Sendable {
    typealias Control=TableState.Control
    struct Story:Decodable,Equatable,Sendable {
        let small:String?
        let name,text:String
        let formula:Formula?
        let tasks:[String]
        /// The name of the discovery in the science section.
        let entry:String?
        static func ==(a:Self,b:Self)->Bool {a.name==b.name && a.text==b.text && a.tasks==b.tasks}
    }
    struct Notes:Decodable,Equatable,Sendable {
        let head:[String]
        let rows:[[String]]
        let keys:[Control]
        let graph:Bool?
        let fit:String?
    }
    struct Fact:Decodable,Equatable,Sendable {let name:String;let rows:[[String]]}
    let bar,starts,shelf,parts,settings,around:[Control]
    let part:String?
    let story:Story
    let save:Control
    let notes:Notes?
    let facts:[Fact]
}
struct DeskReadings:Decodable,Equatable,Sendable {var told="";var list:[[String]]=[]}

@MainActor @Observable private final class DeskModel {
    static let wide=1040.0
    private static let points=660.0
    let bench:ScienceData.Bench
    private(set) var image:CGImage?
    private(set) var desk:DeskState?
    private(set) var readings=DeskReadings()
    /// Pictures of the tools, and the graphs, by name.
    private(set) var pictures:[String:CGImage]=[:]
    private(set) var lost=false
    private(set) var steering=false
    private(set) var held=false
    private(set) var pointer=CGPoint(x:0.5,y:0.5)
    @ObservationIgnored private var busy=false
    @ObservationIgnored private var open=false
    @ObservationIgnored private var ahead=CGVector.zero
    init(_ bench:ScienceData.Bench) {self.bench=bench}
    private var kept:String {"lab."+bench.id}
    func open(_ tr:Lang,_ preset:String?) {
        open=true;lost=false;desk=nil;steering=false;held=false
        var order:[String:Any]=["kind":"bench","id":bench.id,"german":tr.de,"wide":Self.points,"high":Self.points*0.625,"dense":Self.wide/Self.points]
        order["preset"]=preset;order["saved"]=UserDefaults.standard.string(forKey:kept)
        send(order) {DrawnMap.shared.table($0)}
    }
    func close() {
        guard open else {return}
        open=false
        DrawnMap.shared.tableClose()
    }
    private func send(_ order:[String:Any],_ done:(String)->Void) {
        if let data=try? JSONSerialization.data(withJSONObject:order),let text=String(data:data,encoding:.utf8) {done(text)}
    }
    private func act(_ act:String) {send(["act":act,"x":pointer.x,"y":pointer.y]) {DrawnMap.shared.tableAct($0)}}
    func press(_ key:Int) {send(["key":key]) {DrawnMap.shared.tableAct($0)}}
    func slide(_ c:TableState.Control,_ way:Double) {
        guard let low=c.low,let high=c.high,let value=c.value,let step=c.step else {return}
        send(["key":c.key,"value":min(high,max(low,value+way*max(step,((high-low)/40/step).rounded()*step)))]) {DrawnMap.shared.tableAct($0)}
    }
    func point() {steering=true;ahead = .zero}
    func steer(_ dx:Double,_ dy:Double) {ahead.dx+=dx;ahead.dy+=dy}
    func select() {act(held ? "release":"grab")}
    func leave() {if held {act("release")};steering=false}
    func tick(_ dt:Double,_ input:PadInput) {
        guard open else {return}
        if steering {
            steer(input.move.dx*dt*0.6,-input.move.dy*dt*0.6)
            let k=min(1,dt*14),dx=ahead.dx*k,dy=ahead.dy*k
            ahead.dx-=dx;ahead.dy-=dy
            if abs(dx)+abs(dy)>1e-5 {
                pointer=CGPoint(x:min(1,max(0,pointer.x+dx)),y:min(1,max(0,pointer.y+dy*1.6)))
                if held {act("drag")}
            }
        }
        guard !busy else {return}
        busy=true
        Task {
            let shot=await DrawnMap.shared.tableFrame()
            busy=false
            guard open else {return}
            if let made=shot.image {image=made}
            for one in shot.insets ?? [] {pictures[one.name]=one.image}
            if let new=shot.desk {desk=new}
            if let new=shot.readings,new != readings {readings=new}
            if shot.held != held {held=shot.held}
            if let setup=shot.keep {UserDefaults.standard.set(setup,forKey:kept)}
            if shot.lost {lost=true}
        }
    }
}

/// A bench of the open laboratory: instruments from a shelf are set up, moved and measured.
struct WorkbenchTV: View {
    @State private var id:String
    @State private var preset:String?
    @AppStorage("languageDE") private var de=Lang.preferred
    init(id:String,preset:String?=nil) {_id=State(initialValue:id);_preset=State(initialValue:preset)}
    var body: some View {
        let tr=Lang(de:de)
        Group {
            if let data=ScienceData.shared,let at=data.benches.firstIndex(where:{ $0.id==id }) {
                BenchPage(bench:data.benches[at],preset:preset,data:data,at:at,tr:tr) { way in
                    guard data.benches.indices.contains(at+way) else {return}
                    preset=nil;id=data.benches[at+way].id
                }.id(id)
            }else {ContentUnavailableView(tr("This bench is not available","Dieser Tisch ist nicht verfügbar"),systemImage:"exclamationmark.triangle")}
        }.foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
    }
}

private struct BenchPage: View {
    enum Tab:String,CaseIterable {case start,shelf,settings,notes,facts}
    let bench:ScienceData.Bench
    let preset:String?
    let data:ScienceData
    let at:Int
    let tr:Lang
    let step:(Int)->Void
    @State private var model:DeskModel
    @State private var tab=Tab.start
    @FocusState private var focused:Int?
    init(bench:ScienceData.Bench,preset:String?,data:ScienceData,at:Int,tr:Lang,step:@escaping (Int)->Void) {
        self.bench=bench;self.preset=preset;self.data=data;self.at=at;self.tr=tr;self.step=step
        _model=State(initialValue:DeskModel(bench))
    }
    private func title(_ tab:Tab)->String {
        switch tab {
        case .start: tr("Start","Start")
        case .shelf: tr("Shelf","Regal")
        case .settings: tr("Settings","Regler")
        case .notes: tr("Notes","Notizen")
        case .facts: tr("Values","Werte")
        }
    }
    var body: some View {
        VStack(alignment:.leading,spacing:20) {
            header.disabled(model.steering)
            HStack(alignment:.top,spacing:44) {
                VStack(alignment:.leading,spacing:14) {
                    picture.frame(width:DeskModel.wide,height:DeskModel.wide*0.625)
                    HStack(spacing:12) {
                        Button {model.point()} label: {Label(tr("Move parts","Teile bewegen"),systemImage:"hand.point.up.left")}.buttonStyle(.tv(.prominent)).focused($focused,equals:-1).accessibilityIdentifier("deskPoint")
                        ForEach(model.desk?.bar ?? []) {bar($0)}
                    }.disabled(model.steering).focusSection()
                    if !model.readings.list.isEmpty {
                        HStack(alignment:.top,spacing:34) {
                            ForEach(model.readings.list.indices,id:\.self) { i in
                                let one=model.readings.list[i]
                                VStack(alignment:.leading,spacing:2) {
                                    Text(one.first ?? "").font(.system(size:18)).foregroundStyle(Color.quiet)
                                    Text(one.last ?? "").font(.system(size:25,weight:.semibold)).monospacedDigit()
                                }.lineLimit(1).minimumScaleFactor(0.6).accessibilityElement(children:.combine)
                            }
                        }.accessibilityIdentifier("deskReadings")
                    }
                    if !model.readings.told.isEmpty {Text(model.readings.told).font(.system(size:22)).lineLimit(2).minimumScaleFactor(0.8).accessibilityIdentifier("deskTold")}
                }.frame(width:DeskModel.wide,alignment:.leading)
                VStack(alignment:.leading,spacing:10) {
                    Flow(spacing:8) {
                        ForEach(Tab.allCases.filter { $0 != .facts || model.desk?.facts.isEmpty==false },id:\.self) { one in
                            Button(title(one)) {tab=one}.buttonStyle(.tv(on:tab==one)).accessibilityIdentifier("desk "+one.rawValue)
                        }
                    }.focusSection()
                    ScrollView {
                        if let desk=model.desk {
                            VStack(alignment:.leading,spacing:14) {
                                switch tab {
                                case .start: starts(desk)
                                case .shelf: shelf(desk)
                                case .settings: settings(desk)
                                case .notes: notes(desk)
                                case .facts: facts(desk)
                                }
                            }.padding(14).padding(.bottom,40).frame(maxWidth:.infinity,alignment:.leading)
                        }
                    }.id(tab).padding(-14).focusSection()
                }.disabled(model.steering)
            }
        }
        .padding(.horizontal,90).padding(.top,46).frame(maxWidth:.infinity,maxHeight:.infinity,alignment:.topLeading)
        .onAppear {model.open(tr,preset);Music.shared.set(.init(area:ScienceData.area,from:1700,to:1800))}
        .onDisappear {model.close()}
        .onChange(of:tr.de) {model.open(tr,preset)}
        .onFrame(full:model.steering) { dt,input in model.tick(dt,input) }
        .onChange(of:model.desk==nil) { _,none in if !none,focused==nil {focused = -1} }
    }
    private var header:some View {
        HStack(alignment:.top,spacing:20) {
            VStack(alignment:.leading,spacing:4) {
                Text(tr(bench.name)).font(.story(44)).accessibilityAddTraits(.isHeader).accessibilityIdentifier("deskName")
                Text(tr(bench.text)).font(.system(size:25)).foregroundStyle(Color.quiet)
            }.lineLimit(1).minimumScaleFactor(0.7)
            Spacer()
            Text("\(at+1) / \(data.benches.count)").font(.small).monospacedDigit().foregroundStyle(Color.quiet).padding(.top,18)
            IconButton(title:tr("Previous bench","Voriger Tisch"),icon:"chevron.left") {step(-1)}.disabled(at==0)
            IconButton(title:tr("Next bench","Nächster Tisch"),icon:"chevron.right") {step(1)}.disabled(at+1>=data.benches.count).accessibilityIdentifier("nextBench")
        }.focusSection()
    }
    private var picture:some View {
        ZStack {
            Color(hex:"#0e191d")
            if let image=model.image {Image(decorative:image,scale:1).resizable()}
            else if model.lost {Text(tr("This bench could not be opened.","Dieser Tisch ließ sich nicht öffnen.")).foregroundStyle(.white)}
            if model.steering {
                GeometryReader { room in
                    Image(systemName:model.held ? "hand.draw.fill":"plus.circle").font(.system(size:model.held ? 44:54,weight:.light)).foregroundStyle(.white).shadow(color:.black,radius:4)
                        .position(x:model.pointer.x*room.size.width,y:model.pointer.y*room.size.height)
                }
            }
        }
        .clipShape(RoundedRectangle(cornerRadius:18))
        .overlay(alignment:.bottom) {
            if model.steering {Hint(text:model.held ? tr("Arrows move the part · Select lets go","Pfeile bewegen das Teil · Auswählen lässt los"):tr("Arrows move · Select takes a part or its round handle · Back ends","Pfeile bewegen · Auswählen nimmt ein Teil oder seinen runden Griff · Zurück beendet")).padding(.bottom,-20)}
        }
        .mapRemote(model.steering) {model.steer($0*0.04,$1*0.04)} select: {model.select()} hold: {} exit: {
            model.leave()
            if model.desk?.part != nil {tab = .settings}
            Task {try? await Task.sleep(for:.milliseconds(60));focused = -1}
        }
        .accessibilityElement(children:.ignore).accessibilityLabel(tr(bench.name)).accessibilityIdentifier("deskPicture")
    }

    @ViewBuilder private func bar(_ c:TableState.Control)->some View {
        if c.kind=="choice" {
            HStack(spacing:4) {ForEach(c.keys ?? [],id:\.key) { key in Button(key.name) {model.press(key.key)}.buttonStyle(.tv(on:key.on==true)).focused($focused,equals:key.key)} }.accessibilityLabel(tr("Pace of time","Tempo der Zeit"))
        }else {
            let write=c.icon?.hasPrefix("pencil")==true
            Button {model.press(c.key);if write {tab = .notes}} label: {
                if write {Label(c.name,systemImage:c.icon ?? "")}else {Image(systemName:c.icon ?? "circle").frame(minWidth:30,minHeight:30)}
            }.buttonStyle(.tv).focused($focused,equals:c.key).disabled(c.off==true).accessibilityLabel(c.name).accessibilityIdentifier("desk "+(c.icon ?? ""))
        }
    }
    @ViewBuilder private func starts(_ desk:DeskState)->some View {
        VStack(alignment:.leading,spacing:10) {
            if let small=desk.story.small {Text(small).font(.system(size:20)).foregroundStyle(Color.quiet)}
            Text(desk.story.name).font(.story(32)).accessibilityIdentifier("deskStory")
            Text(desk.story.text).font(.system(size:22)).lineSpacing(3)
            if let formula=desk.story.formula {FormulaView(formula:formula,size:30).padding(.vertical,6).frame(maxWidth:.infinity).accessibilityElement(children:.ignore).accessibilityLabel(formula.spoken)}
            ForEach(desk.story.tasks.indices,id:\.self) { i in
                HStack(alignment:.firstTextBaseline,spacing:12) {Text("\(i+1)").font(.system(size:22,weight:.bold)).foregroundStyle(Color.accent);Text(desk.story.tasks[i]).font(.system(size:22)).lineSpacing(3)}
            }
            if let entry=desk.story.entry {NavigationLink(value:Destination.science(.init(entry:entry))) {Label(tr("About this discovery","Zu dieser Entdeckung"),systemImage:"book")}.buttonStyle(.tv).accessibilityIdentifier("deskEntry")}
        }.fixedSize(horizontal:false,vertical:true)
        Text(tr("Known experiments","Bekannte Versuche")).font(.story(28)).padding(.top,8)
        ForEach(desk.starts) { c in
            Button {model.press(c.key)} label: {
                HStack(spacing:16) {Text(c.small ?? "").font(.system(size:19)).monospacedDigit().opacity(0.7).frame(width:84,alignment:.leading);Text(c.name).lineLimit(2).multilineTextAlignment(.leading);Spacer(minLength:0)}
            }.buttonStyle(.tv(.row,on:c.on==true)).focused($focused,equals:c.key).accessibilityIdentifier("deskStart")
        }
        Button {model.press(desk.save.key)} label: {Label(desk.save.name,systemImage:"square.and.arrow.down")}.buttonStyle(.tv).padding(.top,6).accessibilityIdentifier("deskSave")
    }
    @ViewBuilder private func shelf(_ desk:DeskState)->some View {
        Text(tr("Select puts it on the table.","Auswählen legt es auf den Tisch.")).font(.system(size:21)).foregroundStyle(Color.quiet)
        LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:14,alignment:.top),count:3),spacing:14) {
            ForEach(desk.shelf) { c in
                Button {model.press(c.key)} label: {
                    VStack(spacing:0) {
                        ZStack {Color(hex:"#14232a");if let icon=model.pictures[c.small ?? ""] {Image(decorative:icon,scale:1).resizable().aspectRatio(contentMode:.fit)}}.frame(height:118)
                        Text(c.name).font(.system(size:19,weight:.semibold)).lineLimit(2,reservesSpace:true).minimumScaleFactor(0.8).multilineTextAlignment(.center).padding(10).frame(maxWidth:.infinity)
                    }
                }.buttonStyle(CoverButton()).focused($focused,equals:c.key).accessibilityLabel(c.name).accessibilityIdentifier("deskTool")
            }
        }
        if let part=desk.part {Text(tr("Chosen: ","Gewählt: ")+part).font(.system(size:21)).foregroundStyle(Color.quiet)}
    }
    @ViewBuilder private func settings(_ desk:DeskState)->some View {
        if desk.parts.isEmpty {Text(tr("The table is empty. Take something from the shelf.","Der Tisch ist leer. Nimm etwas aus dem Regal.")).font(.system(size:22)).foregroundStyle(Color.quiet)}
        else {
            Text(tr("Parts on the table","Teile auf dem Tisch")).font(.system(size:20)).foregroundStyle(Color.quiet)
            Flow(spacing:8) {ForEach(desk.parts) { c in Button(c.name) {model.press(c.key)}.buttonStyle(.tv(on:c.on==true)).focused($focused,equals:c.key).accessibilityIdentifier("deskPart") }}
        }
        if let part=desk.part {
            Text(part).font(.story(30)).padding(.top,6).accessibilityIdentifier("deskChosen")
            ForEach(desk.settings.filter { $0.kind != "button" }) {control($0)}
            Flow(spacing:8) {ForEach(desk.settings.filter { $0.kind=="button" }) {control($0)}}
        }
        if !desk.around.isEmpty {
            Text(tr("Surroundings","Umgebung")).font(.story(30)).padding(.top,8)
            ForEach(desk.around) {control($0)}
        }
    }
    @ViewBuilder private func control(_ c:TableState.Control)->some View {
        switch c.kind {
        case "slider": SlideRow(control:c,tr:tr) {model.slide(c,$0)}.focused($focused,equals:c.key)
        case "choice":
            VStack(alignment:.leading,spacing:8) {
                Text(c.name).font(.system(size:20)).foregroundStyle(Color.quiet)
                Flow(spacing:8) {
                    ForEach(c.keys ?? [],id:\.key) { key in
                        Button(key.name) {model.press(key.key)}.buttonStyle(.tv(on:key.on==true)).focused($focused,equals:key.key).accessibilityAddTraits(key.on==true ? .isSelected:[])
                    }
                }
            }
        default:
            Button {model.press(c.key)} label: {if let icon=c.icon {Label(c.name,systemImage:icon)}else {Text(c.name)}}.buttonStyle(.tv(on:c.on==true)).focused($focused,equals:c.key)
        }
    }
    @ViewBuilder private func notes(_ desk:DeskState)->some View {
        if let course=model.pictures["course"] {
            Text(tr("Course in time","Verlauf in der Zeit")).font(.story(28))
            Image(course,scale:1,label:Text(tr("Course in time","Verlauf in der Zeit"))).resizable().aspectRatio(contentMode:.fit)
        }
        Text(tr("My measurements","Meine Messungen")).font(.story(28))
        if let notes=desk.notes {
            // Not more than four columns side by side, so that they can be read.
            ForEach(Array(stride(from:0,to:notes.head.count,by:4)),id:\.self) { from in
                let part=from..<min(notes.head.count,from+4)
                Grid(alignment:.trailing,horizontalSpacing:18,verticalSpacing:8) {
                    GridRow(alignment:.bottom) {Text("");ForEach(part,id:\.self) {Text(notes.head[$0]).font(.system(size:17)).foregroundStyle(Color.quiet).multilineTextAlignment(.trailing)}}
                    ForEach(notes.rows.indices.suffix(10),id:\.self) { i in
                        GridRow {Text("\(i+1)").foregroundStyle(Color.quiet);ForEach(part,id:\.self) {Text(notes.rows[i][$0]).monospacedDigit().lineLimit(1).minimumScaleFactor(0.6)}}.font(.system(size:22))
                    }
                }.frame(maxWidth:.infinity,alignment:.leading)
            }.accessibilityIdentifier("deskNotes")
            if notes.graph==true,let graph=model.pictures["graph"] {Image(graph,scale:1,label:Text(tr("Graph of the measurements","Diagramm der Messungen"))).resizable().aspectRatio(contentMode:.fit).accessibilityIdentifier("deskGraph")}
            if let fit=notes.fit {Text(fit).font(.system(size:24,weight:.semibold)).monospacedDigit()}
            ForEach(notes.keys) {control($0)}
        }else {
            Text(tr("Set something, write down the readings, change one setting and write them down again. From two rows on a graph shows how they depend on each other.","Stell etwas ein, schreib die Messwerte auf, ändere eine Einstellung und schreib sie wieder auf. Ab zwei Zeilen zeigt ein Diagramm, wie sie zusammenhängen.")).font(.system(size:22)).lineSpacing(3).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)
        }
    }
    @ViewBuilder private func facts(_ desk:DeskState)->some View {
        ForEach(desk.facts.indices,id:\.self) { i in
            Reading {
                Text(desk.facts[i].name).font(.system(size:24,weight:.semibold))
                ForEach(desk.facts[i].rows.indices,id:\.self) { k in
                    HStack(alignment:.firstTextBaseline) {Text(desk.facts[i].rows[k].first ?? "").foregroundStyle(Color.quiet);Spacer();Text(desk.facts[i].rows[k].last ?? "").monospacedDigit()}.font(.system(size:21))
                }
            }
        }
    }
}
