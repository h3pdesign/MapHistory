import SwiftUI

/// What the section on the Zeppelins opens with: the list "flights", "ships" or "people", or one of their entries.
struct ZeppelinStart: Hashable {
    var list="flights"
    var item:String?
    var fly=false
    init(list:String="flights",item:String?=nil,fly:Bool=false) {self.list=list;self.item=item;self.fly=fly}
    /// Links such as #zeppelins?list=ships or #zeppelins?flight=africa1917&fly.
    init?(link:String) {
        guard link.hasPrefix("#zeppelins") else {return nil}
        let asked=URLComponents(string:"?"+(link.split(separator:"?").dropFirst().first ?? ""))?.queryItems ?? []
        func value(_ name:String)->String? {asked.first { $0.name==name }?.value}
        self.init(list:value("list") ?? (value("ship") != nil ? "ships":value("person") != nil ? "people":"flights"),item:value("flight") ?? value("ship") ?? value("person"),fly:asked.contains { $0.name=="fly" })
    }
}

/// The flights, airships and people, packed by scripts/tv-zeppelins.mjs.
struct ZeppelinData: Decodable, Sendable {
    struct Group:Decodable,Sendable {let id:String;let name:[String]}
    struct Camera:Decodable,Sendable {let id:String;let name,long:[String]}
    struct Start:Decodable,Sendable {let id:String;let year:Int;let name:[String]}
    struct Fact:Decodable,Sendable {let name,text:[String]}
    struct Moment:Decodable,Sendable {let when,text:[String]}
    struct Stop:Decodable,Sendable {let name,when,text:[String]}
    struct Item:Decodable,Sendable,Identifiable {
        let id,source:String
        let name:[String]
        let lead,text,years,length:[String]?
        let picture,credit,group,ship,year,journey:String?
        let km,long:Double?
        let told:[Stop]?
        struct Mooring:Decodable,Sendable {let name,text:[String]}
        /// How the airship was held at the stops of a flight.
        let held:[Mooring]?
        let life:[Moment]?
        let facts:[Fact]
        /// The engines of an airship.
        let drive:ShipData.Drive?
        var small:[String] {years ?? year.map { [$0,$0] } ?? ["",""]}
        /// A photograph, or the model of the ship.
        var cover:String? {picture ?? ship.map { "zeppelins/ships/"+$0+".webp" }}
    }
    let groups:[Group]
    let cameras:[Camera]
    let start:[Start]
    let flights,ships,people:[Item]
    static let area="ž"
    static let shared:ZeppelinData?=CollectionFiles.read("zeppelins/index")
    static let lists=[("flights",["Flyovers","Rundflüge"]),("ships",["Airships","Luftschiffe"]),("people",["People","Menschen"])]
    /// The colours of src/zeppelins/scene.js, darker for white ground.
    static let tones=["early":"#b98500","airline":"#2f8f58","war":"#c0432f","ocean":"#2c74b8","others":"#a8427a","today":"#7d55b0"]
    func list(_ id:String)->[Item] {id=="ships" ? ships:id=="people" ? people:flights}
    func home(_ item:String)->String? {Self.lists.map(\.0).first { list($0).contains { $0.id==item } }}
}

/// The flyovers and models. The pictures come from the code of the website, see src/tv/zeppelins.js.
@MainActor @Observable final class ZeppelinModel {
    let data:ZeppelinData
    private(set) var list:String
    private(set) var current:ZeppelinData.Item?
    private(set) var state=MoonState()
    private(set) var frame=0
    private(set) var pace=1.0
    private(set) var stand:ShipStand?
    var clouds=true {didSet {show()}}
    var line=true {didSet {show()}}
    var names=true {didSet {show()}}
    @ObservationIgnored private(set) var shot:MoonShot?
    @ObservationIgnored private var said=""
    @ObservationIgnored private var busy=false
    @ObservationIgnored private var want=(x:0.0,y:0.0,zoom:0.0)

    init(_ data:ZeppelinData,_ start:ZeppelinStart) {
        self.data=data
        let home=start.item.flatMap(data.home) ?? (ZeppelinData.lists.contains { $0.0==start.list } ? start.list:"flights")
        list=home
        current=data.list(home).first { $0.id==start.item }
    }
    /// Whether the globe is on the stage. The airships have a stand there.
    var globe:Bool {list != "ships"}
    var stop:ZeppelinData.Stop? {
        guard state.flying,let told=current?.told,let i=Int(state.phase),told.indices.contains(i) else {return nil}
        return told[i]
    }

    private func act(_ name:String,_ value:Any=NSNull()) {
        guard let text=try? JSONSerialization.data(withJSONObject:[name,value]) else {return}
        DrawnMap.shared.sceneAct(.zeppelins,String(decoding:text,as:UTF8.self))
    }
    /// Tells the size of the stage, in the lengths of the web page: there a name is 13 points high, on a television 21.
    func stage(_ next:CGSize,_ density:Double,german:Bool) {
        guard next.width>0,next.height>0 else {return}
        let k=1.6,order="{\"w\":\((next.width/k).rounded()),\"h\":\((next.height/k).rounded()),\"ratio\":\(k*min(density,1.5)),\"still\":\(UIAccessibility.isReduceMotionEnabled),\"german\":\(german)}"
        guard order != said else {return}
        said=order
        DrawnMap.shared.scene(.zeppelins,order)
    }
    private func show() {act("show",["clouds":clouds,"line":line,"names":names])}
    /// Shows on the globe what belongs to the open page.
    func settle() {
        guard globe else {return}
        act("view",list=="flights" ? current?.id ?? NSNull():NSNull())
    }
    func open(_ item:ZeppelinData.Item) {
        let flying=state.flying && globe
        current=item
        if let home=data.home(item.id) {list=home}
        if flying,list=="flights" {fly(item)} else {settle()}
    }
    func choose(_ id:String) {list=id;current=nil;settle()}
    func overview() {current=nil;settle()}
    func beside(_ by:Int)->ZeppelinData.Item? {
        let all=data.list(list)
        guard let i=all.firstIndex(where:{ $0.id==current?.id }),all.indices.contains(i+by) else {return nil}
        return all[i+by]
    }
    func fly(_ item:ZeppelinData.Item) {
        list="flights";current=item
        act("play",[item.id,0,true] as [Any]);act("pace",pace)
    }
    func pause() {act("pause")}
    func halt() {act("pause",true)}
    func again() {act("seek",0);act("pause",false)}
    func leap(_ by:Int) {act("stop",by)}
    func faster() {pace=pace==1 ? 2:pace==2 ? 0.5:1;act("pace",pace)}
    func camera(_ id:String) {act("camera",id)}
    func nextCamera() {
        let all=data.cameras.map(\.id)
        camera(all[((all.firstIndex(of:state.camera) ?? 0)+1)%all.count])
    }
    func redraw(all:Bool=false) {act(all ? "again":"redraw")}

    /// Every press moves a little further. The way is spread over some pictures.
    func turn(_ x:Double,_ y:Double) {want.x+=x;want.y+=y}
    func zoom(_ by:Double) {want.zoom+=by}
    func tick(_ dt:Double,_ input:PadInput) {
        guard globe else {
            stand?.driven=MotorSound.shared.running != nil && MotorSound.shared.running==current?.id
            stand?.tick(dt,input)
            return
        }
        want.x-=(input.move.dx+input.turn.dx)*dt*420;want.y-=(input.move.dy+input.turn.dy)*dt*420
        want.zoom+=input.zoom*dt*1.5
        guard !busy,!said.isEmpty else {return}
        let k=1-exp(-dt*9),step=(x:want.x*k,y:want.y*k,zoom:want.zoom*k)
        want=(want.x-step.x,want.y-step.y,want.zoom-step.zoom)
        if abs(want.x)+abs(want.y)<0.05 {want.x=0;want.y=0}
        if abs(want.zoom)<0.0005 {want.zoom=0}
        busy=true
        Task {
            if let next=await DrawnMap.shared.sceneFrame(.zeppelins,step.x,step.y,step.zoom) {
                shot=next
                #if DEBUG
                // A share of a flight to look at.
                if next.state.flying,!state.flying,let share=UserDefaults.standard.string(forKey:"share").flatMap(Double.init) {
                    act("pause",true);act("seek",share)
                    if let look=UserDefaults.standard.string(forKey:"look") {act("camera",look)}
                }
                #endif
                if next.state != state {state=next.state}
                frame+=1
            }
            busy=false
        }
    }
    func build(_ tr:Lang) async {
        stand=nil
        guard list=="ships",let ship=current else {return}
        let next=ShipStand(airship:ship.id)
        await next?.build(title:tr(ship.name),sub:tr(ship.small)+" · "+tr(ship.length ?? ["",""]))
        guard !Task.isCancelled else {return}
        #if DEBUG
        if UserDefaults.standard.bool(forKey:"inside") {await next?.look()}
        #endif
        stand=next?.parts==nil ? nil:next
    }
}

/// The section on the Zeppelins: flights to follow over the relief of the Earth, the airships as models and life stories.
struct ZeppelinsTV: View {
    let start:ZeppelinStart
    @State private var model:ZeppelinModel?
    @State private var full=false
    @State private var begun=false
    @State private var sized=CGSize.zero
    @Environment(\.displayScale) private var density
    @AppStorage("languageDE") private var de=Lang.preferred
    @FocusState private var focused:String?
    @Environment(\.scenePhase) private var phase
    private let relief=GlobeRelief.shared
    private var tr:Lang {Lang(de:de)}
    init(start:ZeppelinStart) {
        self.start=start
        _model=State(initialValue:ZeppelinData.shared.map { ZeppelinModel($0,start) })
    }
    var body: some View {
        if let model {
            Workspace(full:full) {
                if let item=model.current {page(model,item)} else {overview(model)}
            } stage: {
                if model.globe {globe(model)} else if let ship=model.current {hall(model,ship)} else {wall(model)}
            } dock: {
                if !model.globe {hallDock(model)} else if model.state.flying {player(model)} else {globeDock(model)}
            }
            .onExitCommand(perform:full || model.current != nil ? {
                if full {close()} else {back(model)}
            }:nil)
            .onFrame(full:full,turns:true) { dt,input in
                if input.toggleFull,model.globe || model.current != nil {full.toggle()}
                model.tick(dt,input)
            }
            .onPlayPauseCommand {if model.state.flying,model.globe {model.pause()}}
            .onAppear {
                Music.shared.set(.init(area:ZeppelinData.area,from:1900,to:1939))
                #if DEBUG
                if UserDefaults.standard.bool(forKey:"full") {full=true}
                #endif
                if model.current != nil {focus(model.list=="flights" ? "fly":model.list=="ships" ? "full":"all")}
            }
            .task {await relief.load()}
            .task(id:(model.globe ? "":model.current?.id ?? "")+(de ? " de":"")) {await model.build(tr)}
            .onChange(of:model.state.going) {UIApplication.shared.isIdleTimerDisabled=model.state.going}
            .onChange(of:model.current?.id) {MotorSound.shared.silence()}
            .onChange(of:GunSound.shared.on) {if !$1 {MotorSound.shared.silence()}}
            .onChange(of:phase) {if $1 != .active {MotorSound.shared.silence()}}
            .onDisappear {
                MotorSound.shared.silence()
                UIApplication.shared.isIdleTimerDisabled=false
                DrawnMap.shared.sceneRest(.zeppelins)
            }
        }else {ContentUnavailableView(tr("Airships not available","Luftschiffe nicht verfügbar"),systemImage:"exclamationmark.triangle")}
    }
    private func close() {
        full=false
        if model?.globe==false {model?.stand?.reset()}
        focus(model?.globe==true && model?.state.flying==true ? "play":"full")
    }
    private func focus(_ id:String?) {
        Task {try? await Task.sleep(for:.milliseconds(80));focused=id}
    }
    private func back(_ model:ZeppelinModel) {
        let last=model.current?.id
        model.overview()
        focus(last)
    }
    private func open(_ model:ZeppelinModel,_ item:ZeppelinData.Item) {
        model.open(item)
        focus(model.list=="flights" ? "fly":model.list=="ships" ? "full":"all")
    }
    private func fly(_ model:ZeppelinModel,_ item:ZeppelinData.Item) {model.fly(item);full=true}

    // The stage -----------------------------------------------------------------
    private func globe(_ model:ZeppelinModel)->some View {
        ZStack {
            Color(hex:"#05070c")
            MoonView(shot:model.shot,frame:model.frame)
        }
        .onGeometryChange(for:CGSize.self) {$0.size} action: { size in
            model.stage(size,density,german:de)
            if !begun {
                begun=true
                model.settle()
                if start.fly,let item=model.current,item.told != nil {fly(model,item)}
            }
            sized=size
        }
        .onChange(of:de) {model.stage(sized,density,german:de)}
        .onChange(of:relief.ready,initial:true) {if relief.ready {model.redraw(all:true)}}
        .onChange(of:relief.version) {model.redraw()}
        .overlay(alignment:.bottom) {
            if full {
                VStack(spacing:22) {
                    if model.state.flying {caption(model)}
                    Hint(text:hint(model.state.flying))
                }.padding(.horizontal,90)
            }
        }
        .mapRemote(full) {model.turn(-$0*70,-$1*60)} select: {
            if model.state.flying {model.pause()} else {model.zoom(0.45)}
        } hold: {
            if model.state.flying {model.nextCamera()} else {model.zoom(-0.45)}
        } exit: {close()}
        .accessibilityElement(children:.contain).accessibilityLabel(tr("Globe with the flights of the airships","Globus mit den Fahrten der Luftschiffe"))
        .accessibilityValue(model.frame>0 ? model.state.mode+" "+model.state.camera:"").accessibilityIdentifier("zeppelinStage")
    }
    private func hint(_ flying:Bool)->String {
        if GamePads.shared.connected {return flying ? tr("Sticks turn · Triggers zoom · Hold A changes the view · Y closes","Sticks drehen · Trigger zoomen · A halten wechselt den Blick · Y schließt"):tr("Sticks turn · Triggers zoom · Y closes","Sticks drehen · Trigger zoomen · Y schließt")}
        return flying ? tr("Select pauses · Arrows turn · Hold changes the view · Back shows the text","Auswählen hält an · Pfeile drehen · Halten wechselt den Blick · Zurück zeigt den Text"):
            tr("Arrows turn · Select goes closer · Hold goes back · Back closes","Pfeile drehen · Auswählen geht näher heran · Halten geht zurück · Zurück schließt")
    }
    private func travelled(_ model:ZeppelinModel)->String {
        let km=model.current?.km ?? 0,now=(km*model.state.way).rounded()
        return tr("\(tr.number(now)) of \(tr.number(km)) km","\(tr.number(now)) von \(tr.number(km)) km")
    }
    private func caption(_ model:ZeppelinModel)->some View {
        VStack(alignment:.leading,spacing:10) {
            if let stop=model.stop {
                HStack(alignment:.firstTextBaseline,spacing:24) {
                    Text(tr(stop.name)).font(.story(38)).accessibilityIdentifier("zeppelinStop")
                    Text(tr(stop.when)).font(.copy).opacity(0.85)
                    Spacer()
                    if !model.state.going {Image(systemName:"pause.fill")}
                    Text(travelled(model)).font(.small).monospacedDigit().opacity(0.85)
                }
                Text(tr(stop.text)).font(.copy).fixedSize(horizontal:false,vertical:true)
            }
            bar(model,.white)
        }
        .foregroundStyle(.white).padding(.horizontal,34).padding(.vertical,24)
        .background(Color(hex:"#0a1018").opacity(0.62),in:RoundedRectangle(cornerRadius:22))
    }
    private func bar(_ model:ZeppelinModel,_ tone:Color)->some View {
        Capsule().fill(tone.opacity(0.25)).frame(height:8).overlay(alignment:.leading) {
            GeometryReader { room in Capsule().fill(tone).frame(width:room.size.width*model.state.share) }
        }.accessibilityHidden(true)
    }
    private func toggle(_ name:String,_ on:Bool,_ run:@escaping ()->Void)->some View {
        Button(action:run) {Label(name,systemImage:on ? "checkmark.circle.fill":"circle")}.buttonStyle(.tv(on:on)).accessibilityValue(on ? "1":"0")
    }
    private func globeDock(_ model:ZeppelinModel)->some View {
        HStack(spacing:14) {
            toggle(tr("Names","Namen"),model.names) {model.names.toggle()}
            Text(tr("The places, days and times are from the sources. Between them the way is drawn by hand.","Orte, Tage und Uhrzeiten stammen aus den Quellen. Dazwischen ist der Weg von Hand gezeichnet.")).font(.system(size:20)).foregroundStyle(Color.quiet).lineLimit(2).padding(.leading,10)
            Spacer()
            NavigationLink(value:Destination.history(area:ZeppelinData.area)) {Label(tr("On the map","Auf der Karte"),systemImage:"mappin.and.ellipse")}.buttonStyle(.tv)
            Button {full=true} label: {Label(tr("Turn","Drehen"),systemImage:"rotate.3d")}.buttonStyle(.tv(.prominent)).focused($focused,equals:"full").accessibilityIdentifier("turnZeppelins")
        }
    }
    private func player(_ model:ZeppelinModel)->some View {
        VStack(alignment:.leading,spacing:14) {
            HStack(alignment:.firstTextBaseline,spacing:20) {
                if let stop=model.stop {
                    Text(tr(stop.name)).font(.label).accessibilityIdentifier("zeppelinStop")
                    Text(tr(stop.when)).font(.small).foregroundStyle(Color.quiet)
                }
                Spacer()
                Text(travelled(model)).font(.small).monospacedDigit().foregroundStyle(Color.quiet)
            }
            if let stop=model.stop {Text(tr(stop.text)).font(.small).lineLimit(3,reservesSpace:true)}
            bar(model,.accent)
            HStack(spacing:14) {
                IconButton(title:tr("The stop before","Eine Station zurück"),icon:"backward.end.fill") {model.leap(-1)}
                Button {model.pause()} label: {Image(systemName:model.state.going ? "pause.fill":"play.fill").frame(width:44)}
                    .buttonStyle(.tv(.prominent)).focused($focused,equals:"play").accessibilityLabel(model.state.going ? tr("Pause","Anhalten"):tr("Play","Abspielen")).accessibilityIdentifier("playZeppelin")
                IconButton(title:tr("The next stop","Eine Station weiter"),icon:"forward.end.fill") {model.leap(1)}
                IconButton(title:tr("From the beginning","Von vorn"),icon:"arrow.counterclockwise") {model.again()}
                Button(tr.number(model.pace,digits:model.pace<1 ? 1:0)+"×") {model.faster()}.buttonStyle(.tv).accessibilityLabel(tr("Speed","Tempo"))
                Spacer()
                Button(tr("End","Beenden")) {model.settle();focus("fly")}.buttonStyle(.tv).accessibilityIdentifier("endZeppelin")
                Button {full=true} label: {Label(tr("Full screen","Vollbild"),systemImage:"arrow.up.left.and.arrow.down.right")}.buttonStyle(.tv).focused($focused,equals:"full")
            }.focusSection()
            HStack(spacing:12) {
                ForEach(model.data.cameras,id:\.id) { c in
                    Button(tr(c.name)) {model.camera(c.id)}.buttonStyle(.tv(on:model.state.camera==c.id)).accessibilityLabel(tr(c.long)).accessibilityIdentifier("camera "+c.id)
                }
                Spacer()
                toggle(tr("Clouds","Wolken"),model.clouds) {model.clouds.toggle()}
                toggle(tr("Line","Linie"),model.line) {model.line.toggle()}
            }.focusSection()
        }
    }

    // The airships -----------------------------------------------------------------
    private func wall(_ model:ZeppelinModel)->some View {
        ScrollView {
            LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:18),count:5),spacing:18) {
                ForEach(model.data.ships) { s in
                    Button {open(model,s)} label: {
                        VStack(alignment:.leading,spacing:3) {
                            DrawingImage(file:"zeppelins/ships/"+s.id+".webp",size:300,ground:.clear).frame(height:118)
                            Text(tr(s.name)).font(.system(size:21,weight:.semibold)).lineLimit(1).minimumScaleFactor(0.7)
                            Text((s.year ?? "")+", "+tr(s.length ?? ["",""])).font(.system(size:18)).opacity(0.75)
                        }.frame(maxWidth:.infinity,alignment:.leading)
                    }.buttonStyle(.tv(.row)).accessibilityIdentifier("wall "+s.id)
                }
            }
            .padding(.horizontal,32).padding(.vertical,40)
        }.frame(maxHeight:.infinity).background(Color(hex:"#eef3f3")).focusSection()
    }
    private func hall(_ model:ZeppelinModel,_ ship:ZeppelinData.Item)->some View {
        ZStack {
            RadialGradient(colors:[Color(hex:"#f8faf9"),Color(hex:"#dfe8e8")],center:UnitPoint(x:0.5,y:0.3),startRadius:0,endRadius:900)
            // The picture stays until the model stands.
            if let stand=model.stand {StandPicture(stand:stand,frame:stand.frame)}
            else {DrawingImage(file:"zeppelins/ships/"+ship.id+".webp",size:528,ground:.clear)}
        }
        .overlay(alignment:.bottom) {
            if full {
                Hint(text:GamePads.shared.connected ? tr("Sticks turn · Triggers zoom · Y closes","Sticks drehen · Trigger zoomen · Y schließt"):
                    tr("Arrows turn · Select goes closer · Hold goes back · Back closes","Pfeile drehen · Auswählen geht näher heran · Halten geht zurück · Zurück schließt"))
            }
        }
        .mapRemote(full) {model.stand?.turn(-$0*20,$1 * -9)} select: {
            if model.stand?.closest==true {model.stand?.reset()} else {model.stand?.zoom(by:1.5)}
        } hold: {model.stand?.zoom(by:1/1.5)} exit: {close()}
        .accessibilityElement(children:.contain).accessibilityLabel(tr("Model of ","Modell von ")+tr(ship.name)).accessibilityValue(model.stand==nil ? "0":"1").accessibilityIdentifier("airshipModel")
    }
    private static let note=["The models follow published measures and photographs. The ships of 1936 to 1940 carried swastikas on their tail fins. The models leave them out.","Die Modelle folgen veröffentlichten Maßen und Fotografien. Die Schiffe von 1936 bis 1940 trugen Hakenkreuze auf den Leitwerken. Die Modelle zeigen sie nicht."]
    private func hallDock(_ model:ZeppelinModel)->some View {
        HStack(spacing:14) {
            Text(tr(model.current == nil ? Self.note:MotorSound.shared.running != nil ? model.current?.drive?.words ?? ["",""]:model.stand?.inside==true ? ["The covering is clear. The rings, gas cells, tanks and rooms below it are simplified.","Die Hülle ist durchsichtig. Ringe, Gaszellen, Tanks und Räume darunter sind vereinfacht."]:["",""]))
                .font(.system(size:20)).foregroundStyle(Color.quiet).lineLimit(2).accessibilityIdentifier("airshipNote")
            Spacer()
            if let ship=model.current {
                if let drive=ship.drive,model.stand != nil {
                    let moving=MotorSound.shared.running==ship.id
                    Button {if moving {MotorSound.shared.stop()} else {MotorSound.shared.start(ship.id,drive)}} label: {
                        Label(moving ? tr("Stop","Stopp"):tr("Engine","Motor"),systemImage:moving ? "stop.fill":"gearshape")
                    }.buttonStyle(.tv).accessibilityValue(moving ? "1":"0").accessibilityIdentifier("runMotor")
                }
                LookInside(stand:model.stand,tr:tr)
                Button {full=true} label: {Label(tr("Turn the model","Modell drehen"),systemImage:"rotate.3d")}.buttonStyle(.tv(.prominent)).focused($focused,equals:"full").accessibilityIdentifier("turnAirship")
            }
        }.frame(minHeight:66)
    }

    // The list -----------------------------------------------------------------
    private func overview(_ model:ZeppelinModel)->some View {
        VStack(alignment:.leading,spacing:16) {
            HStack {
                Text(tr("Zeppelins","Zeppeline")).font(.story(44))
                Spacer()
                MusicButton(tr:tr)
            }
            HStack(spacing:10) {
                ForEach(ZeppelinData.lists,id:\.0) { id,name in
                    Button(tr(name)) {model.choose(id)}.buttonStyle(.tv(on:model.list==id)).accessibilityIdentifier("zeppelins "+id)
                }
            }.frame(maxWidth:.infinity,alignment:.leading).focusSection()
            ScrollView {
                LazyVStack(alignment:.leading,spacing:4) {
                    let all=model.data.list(model.list)
                    if model.list=="people" {rows(model,all)}
                    else {
                        ForEach(model.data.groups,id:\.id) { group in
                            let own=all.filter { $0.group==group.id }
                            if !own.isEmpty {
                                HStack(spacing:12) {
                                    Circle().fill(Color(hex:ZeppelinData.tones[group.id] ?? "#666666")).frame(width:16,height:16)
                                    Heading(text:tr(group.name))
                                }
                                rows(model,own)
                            }
                        }
                    }
                    Heading(text:tr("How exact is this?","Wie genau ist das?"))
                    ForEach(Self.exact,id:\.self) { text in Reading {Text(tr(text))} }
                }.padding(.horizontal,8).padding(.vertical,10).padding(.bottom,50)
            }.padding(.horizontal,-8).focusSection()
        }
    }
    private func rows(_ model:ZeppelinModel,_ items:[ZeppelinData.Item])->some View {
        ForEach(items) { item in
            Button {open(model,item)} label: {
                HStack(spacing:14) {
                    if model.list=="people",let file=item.picture {DrawingImage(file:file,size:120,ground:.clear).frame(width:58,height:70).clipShape(RoundedRectangle(cornerRadius:6))}
                    VStack(alignment:.leading,spacing:2) {
                        Text(tr(item.name))
                        if let lead=item.lead {Text(tr(lead)).font(.system(size:20)).opacity(0.75).lineLimit(1)}
                    }
                    Spacer(minLength:0)
                    Text(tr(item.small)).font(.small).monospacedDigit().opacity(0.8)
                }
            }.buttonStyle(.tv(.row)).focused($focused,equals:item.id).accessibilityLabel(tr(item.name)+", "+tr(item.small)).accessibilityIdentifier("zeppelin "+item.id)
        }
    }
    private static let exact=[
        ["The ship, her height and the mountains are drawn much larger than they were. Clouds and the finest grain of the ground are made up. Day and night follow the time of the place; on journeys of many weeks it stays day.",
         "Schiff, Höhe und Berge sind viel größer gezeichnet, als sie waren. Wolken und die feinste Körnung des Bodens sind erfunden. Tag und Nacht folgen der Ortszeit; auf Reisen von vielen Wochen bleibt es Tag."],
        ["The reports of the raids often contradict each other. Photographs: H. Vissering, “Zeppelin” (1922), and Library of Congress.",
         "Die Berichte über die Angriffe widersprechen sich oft. Fotografien: H. Vissering, „Zeppelin“ (1922), und Library of Congress."]
    ]

    // A page -----------------------------------------------------------------
    private func page(_ model:ZeppelinModel,_ item:ZeppelinData.Item)->some View {
        VStack(alignment:.leading,spacing:16) {
            HStack(spacing:12) {
                Button {back(model)} label: {Label(tr("All","Alle"),systemImage:"list.bullet")}.buttonStyle(.tv).focused($focused,equals:"all").accessibilityIdentifier("allZeppelins")
                Spacer()
                if let before=model.beside(-1) {IconButton(title:tr(before.name),icon:"chevron.left") {model.open(before)}}
                if let next=model.beside(1) {IconButton(title:tr(next.name),icon:"chevron.right") {model.open(next)}}
            }.focusSection()
            ScrollView {
                VStack(alignment:.leading,spacing:16) {
                    Text(model.data.groups.first { $0.id==item.group }.map { tr($0.name) } ?? tr(item.small)).font(.caption24).foregroundStyle(Color.accent)
                    Text(tr(item.name)).font(.story(40)).fixedSize(horizontal:false,vertical:true).accessibilityIdentifier("zeppelinName")
                    if let lead=item.lead {Text(tr(lead)).font(.copy.weight(.semibold)).fixedSize(horizontal:false,vertical:true)}
                    if item.told != nil {
                        Flow(spacing:12) {
                            Button {fly(model,item)} label: {Label(tr("Follow the flight","Mitfliegen"),systemImage:"play.fill")}.buttonStyle(.tv(.prominent)).focused($focused,equals:"fly").accessibilityIdentifier("flyZeppelin")
                            if let journey=item.journey {NavigationLink(value:Destination.journey(journey)) {Label(tr("As an expedition","Als Expedition"),systemImage:"globe.europe.africa.fill")}.buttonStyle(.tv)}
                        }.focusSection()
                    }
                    if let file=item.told != nil ? item.cover:item.picture {
                        DrawingImage(file:file,size:528,ground:.clear).frame(maxWidth:.infinity).frame(height:item.told==nil && item.long==nil ? 360:290)
                        if let credit=item.credit {Text(credit).font(.system(size:18)).foregroundStyle(Color.quiet)}
                    }
                    if let text=item.text {Reading {Text(tr(text))}}
                    if let ship=item.ship,let s=model.data.ships.first(where:{ $0.id==ship }) {
                        Heading(text:tr("The ship","Das Schiff"))
                        Button {open(model,s)} label: {HStack {Text(tr(s.name));Spacer();Text(tr(s.length ?? ["",""])).font(.small).opacity(0.8)}}.buttonStyle(.tv(.row)).accessibilityIdentifier("shipOfFlight")
                    }
                    if let held=item.held,!held.isEmpty {
                        Heading(text:tr("How she was held","So wurde sie gehalten"))
                        ForEach(held,id:\.text) { stop in
                            Reading {Text("\(Text(tr(stop.name)+".").fontWeight(.semibold)) \(tr(stop.text))").fixedSize(horizontal:false,vertical:true)}
                        }
                    }
                    let own=model.data.flights.filter { $0.ship==item.id }
                    if !own.isEmpty {
                        Heading(text:tr("Follow her flights","Fahrten zum Mitfliegen"))
                        ForEach(own) { f in
                            Button {fly(model,f)} label: {HStack {Label(tr(f.name),systemImage:"play.fill");Spacer();Text(tr(f.small)).font(.small).opacity(0.8)}}.buttonStyle(.tv(.row))
                        }
                    }
                    if let long=item.long {
                        size(tr(item.name),long,.accent)
                        size("Airbus A380",72.7,.quiet)
                    }
                    if item.long != nil {Text(tr(Self.note)).font(.system(size:20)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true).padding(.horizontal,16)}
                    if !item.facts.isEmpty {
                        Reading {
                            ForEach(item.facts.indices,id:\.self) { i in
                                HStack(alignment:.firstTextBaseline,spacing:12) {
                                    Text(tr(item.facts[i].name)).foregroundStyle(Color.quiet).frame(width:178,alignment:.leading)
                                    Text(tr(item.facts[i].text)).frame(maxWidth:.infinity,alignment:.leading)
                                }.accessibilityElement(children:.combine)
                            }
                        }
                    }
                    if let life=item.life {
                        Heading(text:tr("Life story","Lebenslauf"))
                        ForEach(life.indices,id:\.self) { i in
                            Reading {Text(tr(life[i].when)).font(.caption24).foregroundStyle(Color.accent);Text(tr(life[i].text))}
                        }
                    }
                    Text(tr("Source: ","Quelle: ")+item.source).font(.system(size:20)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)
                }.padding(.horizontal,8).padding(.vertical,10).padding(.bottom,50)
            }.padding(.horizontal,-8).focusSection().id(item.id)
        }
    }
    /// The length of a ship beside that of an airliner. 245 metres fill the line.
    private func size(_ name:String,_ long:Double,_ tone:Color)->some View {
        VStack(alignment:.leading,spacing:6) {
            Text(name+", "+tr.number(long,digits:1)+" m").font(.system(size:20))
            Capsule().fill(tone).frame(width:510*long/245,height:12)
        }.accessibilityElement(children:.combine)
    }
}
