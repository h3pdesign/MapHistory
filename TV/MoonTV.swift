import SwiftUI

/// What the section on the Moon opens with: a flight, which may start at once, or one of the globes with a part of the list.
struct MoonStart: Hashable {
    var mission:String?
    var fly=false
    var view="moon"
    var list="moon"
    init(mission:String?=nil,fly:Bool=false,view:String="moon",list:String="moon") {self.mission=mission;self.fly=fly;self.view=view;self.list=list}
    /// From a link of the website, such as "#moon?mission=apollo11&fly".
    init?(link:String) {
        guard link.hasPrefix("#moon"),let parts=URLComponents(string:String(link.dropFirst()))?.queryItems ?? .some([]) else {return nil}
        func part(_ name:String)->String? {parts.first { $0.name==name }?.value}
        mission=part("mission");fly=parts.contains { $0.name=="fly" }
        view=part("view") ?? view;list=part("list") ?? list
    }
}

/// The flights to the Moon and the first ones around the Earth, public/moon/missions.json, with words from src/moon.js.
struct MoonData: Decodable, Sendable {
    /// Texts or numbers in one list, as the website writes them down.
    enum Mixed:Decodable,Sendable {
        case number(Double),text(String)
        init(from decoder:Decoder) throws {
            let c=try decoder.singleValueContainer()
            if let n=try? c.decode(Double.self) {self = .number(n)} else {self=try .text(c.decode(String.self))}
        }
        var number:Double {if case .number(let n)=self {n} else {0}}
        var text:String {if case .text(let t)=self {t} else {""}}
    }
    struct Pad:Decodable,Sendable {let at:[Double];let n:[String];let y:String;let p:[String]}
    struct Mission:Decodable,Sendable,Identifiable {
        let id,g:String
        let n:[String]
        /// Launch, arrival and end.
        let a:String
        let b,z:String?
        let pad,rocket:String
        let o:String?
        let src,t,p:[String]
        let at,orbit,down:[Double]?
        let crew:[String]?
        let f:[[String]]?
        let s:[[Mixed]]?
        let e:[Mixed]
        let pic:Int?
        var year:String {String(a.prefix(4))}
        var lands:Bool {at != nil && g != "crash"}
    }
    struct Group:Decodable,Sendable {let id:String;let name:[String]}
    struct Words:Decodable,Sendable {let groups:[Group];let rockets:[String:[String]]}
    let pads:[String:Pad]
    let missions:[Mission]
    static let shared:MoonData?=CollectionFiles.read("moon/missions")
    static let words:Words?=CollectionFiles.read("moon/words")
    /// The region with the launch sites and the first satellites.
    static let area="ŏ"
    static let lists:[(id:String,name:[String])]=[("moon",["Moon","Mond"]),("people",["People","Menschen"]),("early",["1957–1963","1957–1963"]),("now",["Since 2013","Seit 2013"]),("all",["All","Alle"])]
    func mission(_ id:String)->Mission? {missions.first { $0.id==id }}
    /// The flight that an event of the history section tells of.
    func mission(year:Int,title:String)->Mission? {missions.first { Int($0.e[0].number)==year && $0.e.last?.text==title }}
    func list(_ id:String)->[Mission] {
        missions.filter { m in
            switch id {
            case "moon": m.at != nil || ["round","probe"].contains(m.g)
            case "people": ["walk","round","mercury","vostok"].contains(m.g)
            case "early": (Int(m.year) ?? 0)<1964
            case "now": (Int(m.year) ?? 0)>2012
            default: true
            }
        }
    }
    static func moment(_ text:String,_ tr:Lang)->String {
        let parts=text.split(separator:" "),day=parts[0].split(separator:"-").compactMap { Int($0) }
        var calendar=Calendar(identifier:.gregorian)
        calendar.timeZone = .gmt
        guard day.count==3,let date=calendar.date(from:DateComponents(year:day[0],month:day[1],day:day[2],hour:12)) else {return text}
        let said=date.formatted(Date.FormatStyle(locale:tr.locale,timeZone:.gmt).day().month(.wide).year())
        return parts.count>1 ? tr("\(said), \(parts[1]) UTC","\(said), \(parts[1]) Uhr UTC"):said
    }
    static func degrees(_ at:[Double],_ tr:Lang)->String {
        func said(_ v:Double,_ plus:String,_ minus:String)->String {abs(v).formatted(.number.precision(.fractionLength(0...3)).locale(tr.locale))+"° "+(v<0 ? minus:plus)}
        return said(at[1],"N","S")+", "+said(at[0],tr("E","O"),"W")
    }
}

/// The globes, landing sites and flights. The pictures come from the code of the website, see src/tv/moon.js.
@MainActor @Observable final class MoonModel {
    let data:MoonData
    private(set) var current:MoonData.Mission?
    private(set) var list:String
    private(set) var state=MoonState()
    private(set) var frame=0
    private(set) var pace=1.0
    var craft=true {didSet {show()}}
    var routes=true {didSet {show()}}
    var names=true {didSet {show()}}
    @ObservationIgnored private(set) var shot:MoonShot?
    @ObservationIgnored private var size=CGSize.zero
    @ObservationIgnored private var said=""
    @ObservationIgnored private var busy=false
    @ObservationIgnored private var want=(x:0.0,y:0.0,zoom:0.0)

    init(_ data:MoonData,_ start:MoonStart) {
        self.data=data
        current=start.mission.flatMap(data.mission)
        list=start.list
        if let m=current,!data.list(list).contains(where:{ $0.id==m.id }) {list="all"}
    }
    var found:[MoonData.Mission] {data.list(list)}

    private func act(_ name:String,_ value:Any=NSNull()) {
        guard let text=try? JSONSerialization.data(withJSONObject:[name,value]) else {return}
        DrawnMap.shared.sceneAct(.moon,String(decoding:text,as:UTF8.self))
    }
    /// Tells the size of the stage, in the lengths of the web page: there a name is 13 points high, on a television 21.
    func stage(_ next:CGSize,_ density:Double,german:Bool) {
        guard next.width>0,next.height>0 else {return}
        let k=1.6,order="{\"w\":\((next.width/k).rounded()),\"h\":\((next.height/k).rounded()),\"ratio\":\(k*min(density,1.5)),\"still\":\(UIAccessibility.isReduceMotionEnabled),\"german\":\(german)}"
        guard order != said else {return}
        said=order
        DrawnMap.shared.scene(.moon,order)
    }
    func begin(_ start:MoonStart) {
        act("shown",shown)
        show()
        if let m=current {
            if start.fly {fly(m)} else {settle(m)}
        }else {act("view",[start.view,NSNull()])}
        #if DEBUG
        if let view=UserDefaults.standard.string(forKey:"near"),let m=current {near(view,m)}
        #endif
    }
    private var shown:[String] {
        var ids=found.map(\.id)
        if let id=current?.id,!ids.contains(id) {ids.append(id)}
        return ids
    }
    private func show() {act("show",["craft":craft,"routes":routes,"names":names])}
    private func settle(_ m:MoonData.Mission) {go(m.at != nil ? "site":m.orbit != nil ? "earth":"journey")}

    func open(_ m:MoonData.Mission) {
        let flying=state.flying
        current=m
        act("shown",shown)
        if flying {fly(m)} else {settle(m)}
    }
    func choose(_ id:String) {
        list=id
        act("shown",shown)
        if id=="early",state.mode=="moon" {go("earth")}
        if id=="moon",state.mode=="earth" {go("moon")}
    }
    func overview() {
        let mode=state.mode
        current=nil
        act("shown",shown)
        go(["earth","journey"].contains(mode) ? mode:"moon")
    }
    func beside(_ by:Int)->MoonData.Mission? {
        let all=found
        guard let i=all.firstIndex(where:{ $0.id==current?.id }),all.indices.contains(i+by) else {return nil}
        return all[i+by]
    }
    func go(_ view:String) {
        // All journeys hold no flight that stays near the Earth.
        let id=view=="journey" && current?.orbit != nil ? nil:current?.id
        act("view",[view,id ?? NSNull()] as [Any])
    }
    func look(_ m:MoonData.Mission,_ spot:[MoonData.Mixed]) {
        act("view",["site",m.id,["look":[spot[0].number,spot[1].number],"siteD":m.id=="apollo17" ? 0.0022:0.0028]] as [Any])
    }
    /// Goes to where the craft or the rocket stands in its true size.
    func near(_ view:String,_ m:MoonData.Mission) {act("near",[view,m.id])}
    /// The relief of the Earth has changed, or is there for the first time.
    func redraw(again:Bool=false) {
        if again {act("again")}
        frame+=1
    }
    func fly(_ m:MoonData.Mission) {act("play",[m.id,0,true] as [Any]);act("pace",pace)}
    func land(_ m:MoonData.Mission) {go(m.orbit != nil ? "earth":m.at != nil ? "site":"moon")}
    func pause() {act("pause")}
    func halt() {act("pause",true)}
    func again() {act("seek",0);act("pause",false)}
    func skip(_ seconds:Double) {act("skip",seconds)}
    func faster() {pace=pace==1 ? 2:pace==2 ? 0.5:1;act("pace",pace)}
    func home() {want=(0,0,0);act("home")}

    /// Every press moves a little further. The way is spread over some pictures.
    func turn(_ x:Double,_ y:Double) {want.x+=x;want.y+=y}
    func zoom(_ by:Double) {want.zoom+=by}
    func tick(_ dt:Double,_ input:PadInput) {
        want.x-=(input.move.dx+input.turn.dx)*dt*420;want.y-=(input.move.dy+input.turn.dy)*dt*420
        want.zoom+=input.zoom*dt*1.5
        guard !busy,!said.isEmpty else {return}
        let k=1-exp(-dt*9),step=(x:want.x*k,y:want.y*k,zoom:want.zoom*k)
        want=(want.x-step.x,want.y-step.y,want.zoom-step.zoom)
        if abs(want.x)+abs(want.y)<0.05 {want.x=0;want.y=0}
        if abs(want.zoom)<0.0005 {want.zoom=0}
        busy=true
        Task {
            if let next=await DrawnMap.shared.sceneFrame(.moon,step.x,step.y,step.zoom) {
                shot=next
                #if DEBUG
                // A share of a flight to look at.
                if next.state.flying,!state.flying,let share=UserDefaults.standard.string(forKey:"share").flatMap(Double.init) {act("pause",true);act("seek",share)}
                #endif
                if next.state != state {state=next.state}
                frame+=1
            }
            busy=false
        }
    }
}

/// The section on the Moon: a list of flights, both globes, the landing sites from close up and the flights in 3D.
struct MoonTV: View {
    let start:MoonStart
    @State private var model:MoonModel?
    @State private var full=false
    @State private var begun=false
    @Environment(\.displayScale) private var density
    @Environment(Pages.self) private var pages
    @AppStorage("languageDE") private var de=Lang.preferred
    @FocusState private var focused:String?
    private var tr:Lang {Lang(de:de)}
    init(start:MoonStart) {
        self.start=start
        _model=State(initialValue:MoonData.shared.map { MoonModel($0,start) })
    }
    var body: some View {
        if let model {
            Workspace(full:full) {
                if let m=model.current {page(model,m)} else {overview(model)}
            } stage: {stage(model)} dock: {
                if model.state.flying {player(model)} else {views(model)}
            }
            .onExitCommand(perform:full || model.current != nil ? {
                if full {close()} else {back(model)}
            }:nil)
            .onFrame(full:full,turns:true) { dt,input in
                if input.toggleFull {full.toggle()}
                model.tick(dt,input)
            }
            .onPlayPauseCommand {if model.state.flying {model.pause()}}
            .onAppear {
                Music.shared.set(.init(area:"A",from:1919,to:2026))
                #if DEBUG
                if UserDefaults.standard.bool(forKey:"full") {full=true}
                #endif
                if start.fly {full=true}
            }
            .task {await GlobeRelief.shared.load()}
            .onChange(of:GlobeRelief.shared.ready) {model.redraw(again:true)}
            .onChange(of:GlobeRelief.shared.version) {model.redraw()}
            .onChange(of:model.state.going) {UIApplication.shared.isIdleTimerDisabled=model.state.going}
            .onDisappear {
                UIApplication.shared.isIdleTimerDisabled=false
                DrawnMap.shared.sceneRest(.moon)
            }
        }else {ContentUnavailableView(tr("Flights not available","Flüge nicht verfügbar"),systemImage:"exclamationmark.triangle")}
    }
    private func close() {
        full=false
        Task {try? await Task.sleep(for:.milliseconds(80));focused=model?.state.flying==true ? "play":"full"}
    }
    private func back(_ model:MoonModel) {
        let last=model.current?.id
        model.overview()
        Task {try? await Task.sleep(for:.milliseconds(80));focused=last}
    }
    private func fly(_ model:MoonModel,_ m:MoonData.Mission) {model.fly(m);full=true}

    // The stage -----------------------------------------------------------------
    private func stage(_ model:MoonModel)->some View {
        ZStack {
            Color(hex:"#05070c")
            MoonView(shot:model.shot,frame:model.frame)
        }
        .onGeometryChange(for:CGSize.self) {$0.size} action: { size in
            model.stage(size,density,german:de)
            if !begun {begun=true;model.begin(start)}
            sized=size
        }
        .onChange(of:de) {model.stage(sized,density,german:de)}
        .overlay(alignment:.bottom) {
            if full {
                VStack(spacing:22) {
                    if model.state.flying,let m=model.current {caption(model,m)}
                    Hint(text:hint(model))
                }.padding(.horizontal,90)
            }
        }
        .mapRemote(full) {model.turn(-$0*70,-$1*60)} select: {
            if model.state.flying {model.pause()} else {model.zoom(0.45)}
        } hold: {model.zoom(model.state.flying ? 0.45:-0.45)} exit: {close()}
        .accessibilityElement(children:.contain).accessibilityLabel(tr("Globes of the Moon and the Earth","Globen von Mond und Erde")).accessibilityValue(model.frame>0 ? model.state.mode:"").accessibilityIdentifier("moonStage")
    }
    @State private var sized=CGSize.zero
    private func hint(_ model:MoonModel)->String {
        if GamePads.shared.connected {return tr("Sticks turn · Triggers zoom · Y closes","Sticks drehen · Trigger zoomen · Y schließt")}
        return model.state.flying ? tr("Select pauses · Arrows turn · Hold goes closer · Back shows the text","Auswählen hält an · Pfeile drehen · Halten geht näher heran · Zurück zeigt den Text"):
            tr("Arrows turn · Select goes closer · Hold goes back · Back closes","Pfeile drehen · Auswählen geht näher heran · Halten geht zurück · Zurück schließt")
    }
    /// The date of a part of the flight, as phaseText of src/moon.js has it.
    private func when(_ m:MoonData.Mission,_ phase:String)->String {
        switch phase {
        case "launch","arc": MoonData.moment(m.a,tr)
        case "descent","crash","surface","loop": MoonData.moment(m.b ?? m.a,tr)
        case "down": m.z.map { MoonData.moment($0,tr) } ?? tr(m.n)
        default: tr(m.n)
        }
    }
    private func caption(_ model:MoonModel,_ m:MoonData.Mission)->some View {
        VStack(alignment:.leading,spacing:12) {
            HStack(alignment:.firstTextBaseline,spacing:24) {
                Text(model.state.name.isEmpty ? tr(m.n):tr(model.state.name)).font(.story(38)).accessibilityIdentifier("moonPhase")
                Text(when(m,model.state.phase)).font(.copy).opacity(0.8)
                Spacer()
                if !model.state.going {Image(systemName:"pause.fill")}
            }
            bar(model,.white)
        }.foregroundStyle(.white).shadow(color:.black,radius:8)
    }
    private func bar(_ model:MoonModel,_ tone:Color)->some View {
        Capsule().fill(tone.opacity(0.25)).frame(height:8).overlay(alignment:.leading) {
            GeometryReader { room in Capsule().fill(tone).frame(width:room.size.width*model.state.share) }
        }.accessibilityHidden(true)
    }
    private func views(_ model:MoonModel)->some View {
        VStack(alignment:.leading,spacing:16) {
            HStack(spacing:14) {
                ForEach([("moon","moon.fill",tr("Moon","Mond")),("earth","globe.europe.africa.fill",tr("Earth","Erde")),("journey","point.topleft.down.to.point.bottomright.curvepath",tr("Journeys","Reisen")),("site","scope",tr("Landing site","Landeplatz"))],id:\.0) { id,icon,name in
                    if id != "site" || model.current?.at != nil {
                        Button {model.go(id)} label: {Label(name,systemImage:icon)}.buttonStyle(.tv(on:model.state.mode==id)).accessibilityIdentifier("view "+id)
                    }
                }
                Spacer()
                Button {full=true} label: {Label(tr("Turn","Drehen"),systemImage:"rotate.3d")}.buttonStyle(.tv(.prominent)).focused($focused,equals:"full").accessibilityIdentifier("turnMoon")
            }
            HStack(spacing:14) {
                toggle(tr("Spacecraft","Raumschiffe"),model.craft) {model.craft.toggle()}
                toggle(tr("Routes","Bahnen"),model.routes) {model.routes.toggle()}
                toggle(tr("Names","Namen"),model.names) {model.names.toggle()}
                Text(note(model.state.mode)).font(.system(size:20)).foregroundStyle(Color.quiet).lineLimit(2).padding(.leading,10)
            }
        }
    }
    private func toggle(_ name:String,_ on:Bool,_ run:@escaping ()->Void)->some View {
        Button(action:run) {Label(name,systemImage:on ? "checkmark.circle.fill":"circle")}.buttonStyle(.tv(on:on)).accessibilityValue(on ? "1":"0")
    }
    private func note(_ mode:String)->String {
        switch mode {
        case "earth": tr("Triangles are launch sites, dots are landings on the Earth.","Dreiecke sind Startplätze, Punkte sind Landungen auf der Erde.")
        case "journey": tr("All flights to the Moon. The distance is shortened, courses are simplified.","Alle Flüge zum Mond. Der Abstand ist verkürzt, die Bahnen sind vereinfacht.")
        case "site": tr("The finest grain of the ground is made up.","Die feinste Körnung des Bodens ist erfunden.")
        default: tr("Each point is a place where people or machines came down.","Jeder Punkt ist ein Ort, an dem Menschen oder Maschinen ankamen.")
        }
    }
    private func player(_ model:MoonModel)->some View {
        VStack(alignment:.leading,spacing:16) {
            if let m=model.current {
                HStack(alignment:.firstTextBaseline,spacing:20) {
                    Text(model.state.name.isEmpty ? tr(m.n):tr(model.state.name)).font(.label).accessibilityIdentifier("moonPhase")
                    Text(when(m,model.state.phase)).font(.small).foregroundStyle(Color.quiet)
                }
                bar(model,.accent)
                HStack(spacing:14) {
                    IconButton(title:tr("Back a little","Etwas zurück"),icon:"gobackward.5") {model.skip(-5)}
                    Button {model.pause()} label: {Image(systemName:model.state.going ? "pause.fill":"play.fill").frame(width:44)}
                        .buttonStyle(.tv(.prominent)).focused($focused,equals:"play").accessibilityLabel(model.state.going ? tr("Pause","Anhalten"):tr("Play","Abspielen")).accessibilityIdentifier("playMoon")
                    IconButton(title:tr("On a little","Etwas weiter"),icon:"goforward.5") {model.skip(5)}
                    IconButton(title:tr("From the beginning","Von vorn"),icon:"arrow.counterclockwise") {model.again()}
                    Button(tr.number(model.pace,digits:model.pace<1 ? 1:0)+"×") {model.faster()}.buttonStyle(.tv).accessibilityLabel(tr("Speed","Tempo"))
                    Spacer()
                    Button(tr("End","Beenden")) {model.land(m)}.buttonStyle(.tv).accessibilityIdentifier("endFlight")
                    Button {full=true} label: {Label(tr("Full screen","Vollbild"),systemImage:"arrow.up.left.and.arrow.down.right")}.buttonStyle(.tv)
                }
            }
        }
    }

    // The list -----------------------------------------------------------------
    private func overview(_ model:MoonModel)->some View {
        VStack(alignment:.leading,spacing:16) {
            HStack {
                Text(tr("The Moon","Der Mond")).font(.story(44))
                Spacer()
                MusicButton(tr:tr)
            }
            Flow(spacing:10) {
                ForEach(MoonData.lists,id:\.id) { item in
                    Button(tr(item.name)) {model.choose(item.id)}.buttonStyle(.tv(on:model.list==item.id)).accessibilityIdentifier("list "+item.id)
                }
            }.focusSection()
            ScrollView {
                LazyVStack(alignment:.leading,spacing:4) {
                    ForEach(MoonData.words?.groups ?? [],id:\.id) { group in
                        let all=model.found.filter { $0.g==group.id }
                        if !all.isEmpty {
                            Heading(text:tr(group.name))
                            ForEach(all) { m in
                                Button {
                                    model.open(m)
                                    focused="fly"
                                } label: {
                                    HStack(spacing:12) {
                                        VStack(alignment:.leading,spacing:2) {
                                            Text(tr(m.n))
                                            Text((m.o=="lost" && m.g != "crash" ? tr("not reached · ","nicht erreicht · "):"")+tr(m.t)).font(.system(size:20)).opacity(0.75).lineLimit(1)
                                        }
                                        Spacer(minLength:0)
                                        Text(m.year).font(.small).monospacedDigit().opacity(0.8)
                                    }
                                }.buttonStyle(.tv(.row)).focused($focused,equals:m.id).accessibilityLabel(tr(m.n)+", "+m.year).accessibilityIdentifier("flight "+m.id)
                            }
                        }
                    }
                    Heading(text:tr("How exact is this?","Wie genau ist das?"))
                    ForEach(Self.exact,id:\.self) { text in Reading {Text(tr(text))} }
                }.padding(.horizontal,8).padding(.vertical,10).padding(.bottom,50)
            }.padding(.horizontal,-8).focusSection()
        }
    }
    private static let exact=[
        ["The landing sites come from pictures of the Lunar Reconnaissance Orbiter, on which most landers can be seen. Exceptions are Luna 9, Luna 13 and some crash sites, known to a few kilometres. The drives of Apollo 17 follow a survey of 2019. The walks of Apollo 12 and 14 follow the footpaths where the pictures show them. The other ways join measured stations and are drawn by hand in between. All of these are dashed.",
         "Die Landeplätze stammen aus Aufnahmen des Lunar Reconnaissance Orbiter, auf denen die meisten Lander zu sehen sind. Ausnahmen sind Luna 9, Luna 13 und einige Absturzstellen, die nur auf wenige Kilometer genau bekannt sind. Die Fahrten von Apollo 17 folgen einer Vermessung von 2019. Die Wege von Apollo 12 und 14 folgen den Fußspuren, wo die Aufnahmen sie zeigen. Die übrigen Wege verbinden gemessene Stationen und sind dazwischen von Hand gezeichnet. Sie alle sind gestrichelt."],
        ["In the flights both globes have their true sizes, but the way between them is about seven times too short, and rockets, craft and heights are enlarged. Only close to the ground do craft, rockets and launch pads have their true size. The course is a simplified drawing, not a calculation. The finest grain and the small craters of the ground up close are made up, as is the way in which the pieces lie at the places of impact. Craft and pads are simplified models. Where they stand on the sharp pictures of Apollo 11 to 17, the real craft and its shadow have been painted over.",
         "In den Flügen haben beide Kugeln ihre wahre Größe, doch der Weg dazwischen ist etwa siebenmal zu kurz, und Raketen, Raumschiffe und Höhen sind vergrößert. Nur ganz nah am Boden haben Raumschiffe, Raketen und Startrampen ihre wahre Größe. Die Bahn ist eine vereinfachte Zeichnung, keine Berechnung. Die feinste Körnung und die kleinen Krater des Bodens ganz nah sind erfunden, ebenso die Lage der Trümmer an den Aufschlagstellen. Raumschiffe und Rampen sind vereinfachte Modelle. Wo sie auf den scharfen Aufnahmen von Apollo 11 bis 17 stehen, sind das echte Raumschiff und sein Schatten übermalt."],
        ["Pictures of the Moon: NASA, GSFC, Arizona State University, USGS. Heights: LOLA and LROC, NASA. Valley of Apollo 17: Haase and others 2019. Ground around the launch sites: © ESA WorldCover project, contains modified Copernicus Sentinel data 2021 (CC BY 4.0), changed; in Florida with aerial photographs of NOAA, changed. Photographs: NASA.",
         "Bilder des Mondes: NASA, GSFC, Arizona State University, USGS. Höhen: LOLA und LROC, NASA. Tal von Apollo 17: Haase und andere 2019. Boden um die Startplätze: © ESA-WorldCover-Projekt, enthält veränderte Copernicus-Sentinel-Daten 2021 (CC BY 4.0), bearbeitet; in Florida mit Luftbildern der NOAA, bearbeitet. Fotos: NASA."]]

    // One flight -----------------------------------------------------------------
    private func page(_ model:MoonModel,_ m:MoonData.Mission)->some View {
        VStack(alignment:.leading,spacing:16) {
            HStack(spacing:12) {
                Button {back(model)} label: {Label(tr("All flights","Alle Flüge"),systemImage:"list.bullet")}.buttonStyle(.tv).accessibilityIdentifier("allFlights")
                Spacer()
                IconButton(title:tr("Previous flight","Voriger Flug"),icon:"chevron.left") {model.beside(-1).map(model.open)}.disabled(model.beside(-1)==nil)
                IconButton(title:tr("Next flight","Nächster Flug"),icon:"chevron.right") {model.beside(1).map(model.open)}.disabled(model.beside(1)==nil).accessibilityIdentifier("nextFlight")
            }.focusSection()
            ScrollView {
                VStack(alignment:.leading,spacing:14) {
                    Text(tr(MoonData.words?.groups.first { $0.id==m.g }?.name ?? [""])).font(.caption24).foregroundStyle(Color.accent)
                    Text(tr(m.n)).font(.story(44)).fixedSize(horizontal:false,vertical:true).accessibilityIdentifier("flightName")
                    Text(tr(m.t)).font(.copy).fixedSize(horizontal:false,vertical:true)
                    Button {fly(model,m)} label: {Label(tr("Watch the flight","Flug ansehen"),systemImage:"play.fill")}
                        .buttonStyle(.tv(.prominent)).focused($focused,equals:"fly").accessibilityIdentifier("fly")
                    if m.at != nil {
                        Button {model.near("site",m)} label: {
                            Label(m.g=="crash" || ["luna2","ranger7"].contains(m.id) ? tr("The wreck close up","Das Wrack ganz nah"):tr("The craft close up","Das Raumschiff ganz nah"),systemImage:"cube")
                        }.buttonStyle(.tv).accessibilityIdentifier("craftNear")
                    }
                    if m.pic != nil {
                        VStack(alignment:.leading,spacing:6) {
                            MoonPhoto(id:m.id).accessibilityLabel(tr("Photograph of ","Foto zu ")+tr(m.n))
                            Text("NASA").font(.system(size:19)).foregroundStyle(Color.quiet)
                        }
                    }
                    Reading {
                        Text(tr(m.p))
                        if let crew=m.crew {Text((crew.count>1 ? tr("Crew: ","Besatzung: "):tr("On board: ","An Bord: "))+crew.joined(separator:", ")).fontWeight(.semibold)}
                    }
                    Reading {
                        ForEach(facts(model,m),id:\.0) { name,value in
                            HStack(alignment:.firstTextBaseline,spacing:14) {
                                Text(name).foregroundStyle(Color.quiet).frame(width:190,alignment:.leading)
                                Text(value).frame(maxWidth:.infinity,alignment:.leading)
                            }.accessibilityElement(children:.combine)
                        }
                    }
                    if let spots=m.s,spots.count>1 {
                        Heading(text:tr("At the landing site","Am Landeplatz"))
                        ForEach(spots.indices,id:\.self) { i in
                            Button(tr([spots[i][2].text,spots[i][3].text])) {model.look(m,spots[i])}.buttonStyle(.tv(.row)).accessibilityIdentifier("station")
                        }
                    }
                    if let pad=model.data.pads[m.pad] {
                        Heading(text:tr("Launch site","Startplatz"))
                        Reading {Text(tr(pad.p))}
                        Button {model.go("earth")} label: {Label(tr("Show on the Earth","Auf der Erde zeigen"),systemImage:"globe.europe.africa.fill")}.buttonStyle(.tv)
                        Button {model.near("earth",m)} label: {Label(tr("The launch pad close up","Die Startrampe ganz nah"),systemImage:"flag")}.buttonStyle(.tv).accessibilityIdentifier("padNear")
                        Button {pages.open(.history(area:MoonData.area))} label: {Label(tr("In the history globe","Im Geschichtsglobus"),systemImage:"clock.arrow.circlepath")}.buttonStyle(.tv)
                    }
                    Reading {Text(tr("Source: ","Quelle: ")+m.src.joined(separator:" · ")).font(.system(size:21)).foregroundStyle(Color.quiet)}
                }.padding(.horizontal,8).padding(.vertical,10).padding(.bottom,50)
            }.padding(.horizontal,-8).focusSection().id(m.id)
        }
        .onAppear {focused="fly"}
    }
    private func facts(_ model:MoonModel,_ m:MoonData.Mission)->[(String,String)] {
        var rows=[(tr("Launch","Start"),MoonData.moment(m.a,tr))]
        if let pad=model.data.pads[m.pad] {rows.append((tr("From","Von"),tr(pad.n)))}
        rows.append((tr("Rocket","Rakete"),tr(MoonData.words?.rockets[m.rocket] ?? [m.rocket])))
        let near=["round","probe"].contains(m.g)
        if let b=m.b,m.at != nil || near {
            rows.append((m.at==nil ? tr("At the Moon","Am Mond"):m.g=="crash" || ["luna2","ranger7"].contains(m.id) ? tr("Impact","Aufschlag"):tr("Landing","Landung"),MoonData.moment(b,tr)))
        }
        if let at=m.at {rows.append((tr("Place on the Moon","Ort auf dem Mond"),MoonData.degrees(at,tr)))}
        if let z=m.z {rows.append((m.down != nil ? tr("Back on the Earth","Zurück auf der Erde"):tr("End","Ende"),MoonData.moment(z,tr)))}
        if let o=m.orbit {
            let low=tr.number(o[0]),high=tr.number(o[1])
            rows.append((tr("Orbit","Umlaufbahn"),o[3]>0 ? tr("\(low) to \(high) km high","\(low) bis \(high) km hoch"):tr("up to \(high) km high","bis \(high) km hoch")))
        }
        return rows+(m.f ?? []).map { (tr([$0[0],$0[1]]),tr([$0[2],$0[3]])) }
    }
}

private struct MoonPhoto: View {
    let id:String
    @State private var picture:UIImage?
    var body: some View {
        Color.tint.frame(height:300).overlay {if let picture {Image(uiImage:picture).resizable().scaledToFill()}}.clipShape(RoundedRectangle(cornerRadius:14))
            .task(id:id) {
                let file="moon/photos/"+id+".webp"
                picture=await Task.detached {CollectionFiles.image(file,limit:1100)}.value
            }
    }
}
