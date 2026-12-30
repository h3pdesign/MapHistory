import SwiftUI

/// An experiment or an exhibit of the science section, by the names in src/scienceLabs.js and src/exhibits/list.js.
struct TableStart: Hashable {
    var kind="lab"
    let id:String
    /// The part of the body to begin with.
    var part:String?
    init(kind:String="lab",id:String,part:String?=nil) {self.kind=kind;self.id=id;self.part=part}
    init?(link:String) {
        guard link.hasPrefix("#science?lab="),case let id=String(link.dropFirst(13).prefix(while:{ $0 != "&" })),
              ScienceData.shared?.tables.contains(where:{ $0.kind=="lab" && $0.id==id })==true else {return nil}
        self.id=id
    }
}
/// What stands beside the picture: sliders, buttons, choices, grips, readings and a sentence on what is to be seen. Made by src/tv/table.js.
struct TableState: Decodable, Equatable, Sendable {
    struct Key:Decodable,Equatable,Sendable {let key:Int;let name:String;let on,off:Bool?}
    struct Control:Decodable,Equatable,Sendable,Identifiable {
        let kind:String
        let key:Int
        let name:String
        let shown,text:String?
        let low,high,step,value:Double?
        let on,off,main:Bool?
        /// It works as long as it is held down.
        let hold:Bool?
        let keys:[Key]?
        /// On a bench of the open laboratory: a symbol, and a short text or the name of a picture.
        let icon,small:String?
        var id:Int {key}
    }
    var told:String?
    var controls:[Control]?
    var readings:[[String]]?
    /// Whether the picture itself can be pressed.
    var point:Bool?
    /// Of an instrument: its drawing is seen instead of the model. Of a scene in space: it can be turned.
    var flat,turns:Bool?
    /// Of things put together: what came out.
    var mix:MixOutcome?
}
struct TableShot: @unchecked Sendable {
    let image:CGImage?
    let state:TableState?
    let tones:[Tone]
    /// Middle and size of each grip as shares of the width of the picture, by its key.
    let grips:[Int:[Double]]
    let lost:Bool
    /// What stands beside an invention: the view through a lens, a screen, or a sheet to draw on.
    struct Inset {let name:String;let round,draw:Bool;let image:CGImage}
    /// Only what is new: the parts of an invention, and what stands beside it.
    let parts:StandParts
    let insets:[Inset]?
    /// Where the view goes on a model.
    let aim:[Double]?
    /// Of a bench of the open laboratory: what is on the page, a setup to keep, and whether the pointer holds a part.
    let desk:DeskState?
    let readings:DeskReadings?
    let keep:String?
    let held:Bool
    /// Whether the light around an element is off, if that has changed.
    let night:Bool?
    /// What stands in space, such as planets or a molecule, see src/tv/space.js.
    let scene:MoonShot?
    init(_ said:[AnyHashable:Any],image:CGImage?,parts:StandParts,insets:[Inset]?,scene:MoonShot?=nil) {
        self.scene=scene;self.image=image;self.parts=parts;self.insets=insets
        state=(said["state"] as? String).flatMap { try? JSONDecoder().decode(TableState.self,from:Data($0.utf8)) }
        tones=(said["tones"] as? [[String:Any]] ?? []).map(Tone.init)
        grips=Dictionary((said["grips"] as? [[Double]] ?? []).map { (Int($0[0]),Array($0.dropFirst())) },uniquingKeysWith:{ a,_ in a })
        aim=said["aim"] as? [Double]
        desk=(said["desk"] as? String).flatMap { try? JSONDecoder().decode(DeskState.self,from:Data($0.utf8)) }
        readings=(said["readings"] as? String).flatMap { try? JSONDecoder().decode(DeskReadings.self,from:Data($0.utf8)) }
        keep=said["keep"] as? String
        held=said["held"] as? Bool ?? false
        night=said["night"] as? Bool
        lost=said["lost"] as? Bool ?? false
    }
}

@MainActor @Observable final class TableModel {
    /// What the remote moves in the picture: a grip, or a pointer that presses.
    enum Hand:Equatable {case grip(Int),pointer,turn}
    private(set) var image:CGImage?
    private(set) var state=TableState()
    private(set) var grips:[Int:[Double]]=[:]
    private(set) var lost=false
    private(set) var hand:Hand?
    private(set) var pointer=CGPoint(x:0.5,y:0.5)
    private(set) var insets:[TableShot.Inset]=[]
    /// What stands in space, and the number of its last picture.
    private(set) var scene:MoonShot?
    private(set) var scenes=0
    /// The model of an invention.
    let stand:ShipStand?
    /// Height of the picture for its width.
    let shape:Double
    @ObservationIgnored private var busy=false
    @ObservationIgnored private var open=false
    /// The one table that is laid. A page that leads to another one disappears only after that has opened its own,
    /// and must not take the news that are meant for it.
    private static weak var laid:TableModel?
    /// The way that is still to go, so that single steps of the remote become one movement.
    @ObservationIgnored private var ahead=CGVector.zero
    @ObservationIgnored private let table:ScienceData.Table
    // The website draws on about this many points. A television is seen from farther away, so they are few and dense.
    private static let wide=660.0,high=412.0

    private let part:String?

    init(_ table:ScienceData.Table,part:String?=nil) {
        self.table=table;self.part=part
        stand=["invention","object","element","animal","body","life"].contains(table.kind) || table.model==true ? ShipStand.invention():nil
        shape=table.staged ? 320.0/480:Self.high/Self.wide
    }
    func open(_ tr:Lang) {
        let wide=table.staged ? 480:Self.wide
        open=true;lost=false;state=TableState();hand=nil;Self.laid=self
        var order:[String:Any]=["kind":table.kind,"id":table.study ?? table.id,"title":tr(table.name),"sub":table.when.map { tr($0) } ?? "","german":tr.de,"wide":wide,"high":Self.high,"dense":TablePage.wide/wide]
        order["preset"]=part
        send(order) {DrawnMap.shared.table($0)}
    }
    func close() {
        guard open else {return}
        open=false
        guard Self.laid === self else {return}
        DrawnMap.shared.tableClose()
        ToneSound.shared.stop()
    }
    private func act(_ act:String,_ key:Int?=nil,value:Any?=nil,x:Double=0,y:Double=0) {
        var order:[String:Any]=["act":act,"x":x,"y":y]
        order["key"]=key;order["value"]=value
        send(order) {DrawnMap.shared.tableAct($0)}
    }
    private func send(_ order:[String:Any],_ done:(String)->Void) {
        if let data=try? JSONSerialization.data(withJSONObject:order),let text=String(data:data,encoding:.utf8) {done(text)}
    }
    func hold(_ key:Int,_ down:Bool) {act(down ? "down":"up",key)}
    func press(_ key:Int) {act("press",key)}
    func write(_ key:Int,_ text:String) {act("write",key,value:text)}
    /// A slider goes over its whole length in about twenty presses, but never by less than one step.
    func slide(_ c:TableState.Control,_ way:Double) {
        guard let low=c.low,let high=c.high,let value=c.value,let step=c.step else {return}
        let by=max(step,((high-low)/20/step).rounded()*step)
        act("slide",c.key,value:min(high,max(low,value+way*by)))
    }
    func take(_ new:Hand) {
        hand=new;ahead = .zero
        if case .grip(let key)=new {act("take",key)}
    }
    func letGo() {
        if case .grip(let key)=hand {act("drop",key)}
        hand=nil
    }
    func steer(_ dx:Double,_ dy:Double) {
        if hand == .turn {
            if stand==nil {act("turn",x:dx*180,y:dy*110)} else {stand?.turn(-dx*440,-dy*200)}
        }else {ahead.dx+=dx;ahead.dy+=dy}
    }
    /// Away from the model by one step.
    func farther() {
        if stand==nil {act("away")} else {stand?.zoom(by:1/1.5)}
    }
    func select() {
        switch hand {
        case .pointer: act("point",x:pointer.x,y:pointer.y)
        case .turn where stand==nil: act("near")
        case .turn: if stand?.closest==true {stand?.reset()} else {stand?.zoom(by:1.5)}
        default: letGo()
        }
    }
    func tick(_ dt:Double,_ input:PadInput) {
        guard open,Self.laid === self else {return}
        stand?.tick(dt,input)
        if hand == .turn,stand==nil,input.move != .zero {steer(input.move.dx*dt*0.5,-input.move.dy*dt*0.5)}
        if let hand,hand != .turn {
            steer(input.move.dx*dt*0.7,-input.move.dy*dt*0.7)
            let k=min(1,dt*14),dx=ahead.dx*k,dy=ahead.dy*k
            ahead.dx-=dx;ahead.dy-=dy
            if abs(dx)+abs(dy)>1e-5 {
                switch hand {
                case .grip(let key): act("move",key,x:dx,y:dy)
                case .pointer: pointer=CGPoint(x:min(1,max(0,pointer.x+dx)),y:min(1,max(0,pointer.y+dy/(stand==nil ? shape:1))))
                case .turn: break
                }
            }
        }
        guard !busy else {return}
        busy=true
        Task {
            // Another page may have opened its table since the frame began.
            guard Self.laid === self else {busy=false;return}
            let shot=await DrawnMap.shared.tableFrame()
            busy=false
            guard open else {return}
            if let made=shot.image {image=made}
            if let new=shot.insets {insets=new}
            if let new=shot.scene {scene=new;scenes+=1}
            stand?.take(shot.parts)
            if let night=shot.night {stand?.night=night}
            if let aim=shot.aim {stand?.aim(aim)}
            if let new=shot.state,new != state {state=new}
            if shot.grips != grips {grips=shot.grips}
            if shot.lost {lost=true}
            for tone in shot.tones {ToneSound.shared.play(tone)}
        }
    }
}

/// The page of an experiment, with the way to the one before and after it in its hall.
struct TableTV: View {
    @State private var start:TableStart
    @AppStorage("languageDE") private var de=Lang.preferred
    init(start:TableStart) {_start=State(initialValue:start)}
    var body: some View {
        let tr=Lang(de:de)
        Group {
            let list=start.kind=="invention" ? ScienceData.inventions:start.kind=="object" ? ScienceData.objects:start.kind=="element" || start.kind=="chemistry" ? ScienceData.chemistry:start.kind=="lab" || start.kind=="exhibit" ? ScienceData.shared?.tables ?? []:ScienceData.biology
            if start.kind=="mix",let data=ScienceData.shared,let table=MixShelf.table(start.id,tr) {TablePage(table:table,data:data,place:(0,1),tr:tr) {_ in}}
            else if let data=ScienceData.shared,let i=list.firstIndex(where:{ $0.kind==start.kind && $0.id==start.id }) {
                let table=list[i],near=list.filter { $0.halls[0]==table.halls[0] },at=near.firstIndex { $0.kind==table.kind && $0.id==table.id } ?? 0
                TablePage(table:table,data:data,place:(at,near.count),tr:tr,part:start.part) { way in
                    guard near.indices.contains(at+way) else {return}
                    start=TableStart(kind:near[at+way].kind,id:near[at+way].id)
                }.id(table.kind+table.id)
            }else {ContentUnavailableView(tr("This experiment is not available","Dieses Experiment ist nicht verfügbar"),systemImage:"exclamationmark.triangle")}
        }.foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
    }
}

struct TablePage: View {
    static let wide=1130.0
    let table:ScienceData.Table
    let data:ScienceData
    let place:(at:Int,count:Int)
    let tr:Lang
    let step:(Int)->Void
    @State private var model:TableModel
    @FocusState private var focused:Int?
    /// The control that takes the focus again.
    @State private var last:Int?
    @State private var writing:(key:Int,text:String)?
    init(table:ScienceData.Table,data:ScienceData,place:(Int,Int),tr:Lang,part:String?=nil,step:@escaping (Int)->Void) {
        self.table=table;self.data=data;self.place=(place.0,place.1);self.tr=tr;self.step=step
        _model=State(initialValue:TableModel(table,part:part))
    }
    private var steering:Bool {model.hand != nil}
    private var above:Bool {["body","life","element"].contains(table.kind)}

    var body: some View {
        let high=min(table.kind=="mix" ? 610:706,Self.wide*model.shape)
        VStack(alignment:.leading,spacing:22) {
            header.disabled(steering)
            HStack(alignment:.top,spacing:50) {
                VStack(alignment:.leading,spacing:16) {
                    picture.frame(width:high/model.shape,height:high)
                    if let readings=model.state.readings,!readings.isEmpty {
                        HStack(alignment:.top,spacing:40) {
                            ForEach(readings.indices,id:\.self) { i in
                                VStack(alignment:.leading,spacing:2) {
                                    Text(readings[i].first ?? "").font(.system(size:19)).foregroundStyle(Color.quiet)
                                    Text(readings[i].last ?? "").font(.system(size:27,weight:.semibold)).monospacedDigit().minimumScaleFactor(0.6)
                                }.lineLimit(1).accessibilityElement(children:.combine)
                            }
                        }.accessibilityIdentifier("tableReadings")
                    }
                    if let facts=table.facts {ElementFacts(facts:facts,tr:tr)}
                    if let mix=model.state.mix {MixText(mix:mix)}
                }.frame(width:table.kind=="mix" ? high/model.shape:Self.wide,alignment:.leading)
                VStack(alignment:.leading,spacing:14) {
                    // On a model the text stands above the buttons, which can be many.
                    if above,let told=model.state.told,!told.isEmpty {
                        let lines=told.split(separator:"\n",maxSplits:1)
                        VStack(alignment:.leading,spacing:6) {
                            if lines.count>1 {Text(lines[0]).font(.system(size:30,weight:.semibold))}
                            Text(lines.last ?? "").font(.system(size:23)).lineSpacing(3)
                        }.frame(maxWidth:.infinity,minHeight:190,alignment:.topLeading).fixedSize(horizontal:false,vertical:true).accessibilityElement(children:.combine).accessibilityIdentifier("tableTold")
                    }
                ScrollView {
                    VStack(alignment:.leading,spacing:16) {
                        ForEach(model.state.controls ?? []) {control($0)}
                        if model.stand?.parts != nil && model.state.flat != true || model.state.turns==true {
                            Button {last = -2;model.take(.turn)} label: {Label(tr("Turn the model","Modell drehen"),systemImage:"rotate.3d")}
                                .buttonStyle(.tv).focused($focused,equals:-2).accessibilityIdentifier("turnTable")
                        }
                        if model.state.point==true {
                            Button {last = -1;model.take(.pointer)} label: {Label(model.stand==nil ? tr("Point at the picture","Auf das Bild zeigen"):tr("Draw","Zeichnen"),systemImage:"hand.point.up.left")}
                                .buttonStyle(.tv).focused($focused,equals:-1).accessibilityIdentifier("tablePoint")
                        }
                        if let text=table.text,model.state.told != tr(text) {Text(tr(text)).font(.system(size:24)).lineSpacing(5).fixedSize(horizontal:false,vertical:true).padding(.top,8).accessibilityIdentifier("tableText")}
                        if let mix=model.state.mix {MixFacts(mix:mix,tr:tr)}
                        if table.deeds != nil {ElementChemistry(table:table,tr:tr)}
                        if let lines=table.lines {ElementLines(lines:lines,tr:tr)}
                        if let links=table.links {MuseumLinks(links:links,tr:tr)}
                        if !above,let told=model.state.told,!told.isEmpty,told != tr(table.ask) {Text(told).font(.system(size:24)).lineSpacing(4).fixedSize(horizontal:false,vertical:true).padding(.top,8).accessibilityIdentifier("tableTold")}
                        if let note=table.note {Text(tr(note)).font(.system(size:20)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)}
                    }.padding(14).frame(maxWidth:.infinity,alignment:.leading)
                }.padding(-14).focusSection().disabled(steering)
                .overlay(alignment:.bottom) {
                    if let hand=model.hand,hand != .turn {Hint(text:hand == .pointer ? tr("Arrows move · Select presses · Back ends","Pfeile bewegen · Auswählen drückt · Zurück beendet"):tr("Arrows move · Select lets go","Pfeile bewegen · Auswählen lässt los"))}
                }
                }
            }
        }
        .padding(.horizontal,90).padding(.top,50).frame(maxWidth:.infinity,maxHeight:.infinity,alignment:.topLeading)
        .onAppear {if table.kind=="mix" {MixChoice.shared.set(MixShelf.things(table.id).map(\.id))};model.open(tr);Music.shared.set(table.kind=="object" ? .init(area:"N",from:1800,to:1815):.init(area:ScienceData.area,from:1700,to:1800))}
        .onDisappear {model.close()}
        .onChange(of:tr.de) {model.open(tr)}
        .onFrame(full:steering) { dt,input in model.tick(dt,input) }
        .onChange(of:model.state.controls==nil) { _,none in
            // The first thing to use takes the focus once it is there.
            if !none,focused==nil {focused=model.state.controls?.first.map { $0.keys?.first?.key ?? $0.key }}
        }
        .onChange(of:model.stand?.parts==nil) { _,none in
            // An object that is only turned has no controls.
            if !none,(table.kind=="object" || table.kind=="invention"),focused==nil,model.state.controls?.isEmpty != false {focused = -2}
        }
        .alert(writing.flatMap { w in model.state.controls?.first { $0.key==w.key }?.name } ?? "",isPresented:Binding(get:{writing != nil},set:{ if !$0 {writing=nil} })) {
            TextField("",text:Binding(get:{writing?.text ?? ""},set:{writing?.text=$0}))
            Button("OK") {if let writing {model.write(writing.key,writing.text)};writing=nil}
        }
    }
    private var effect:String? {
        switch table.kind {
        case "body","life","element":return table.kind
        case "animal":
            // Match the water and flight poses of the animal models.
            switch table.id {
            case "mochadick","ichthyosaur","plesiosaur","megalodon","seacow","bluewhale","coelacanth","orca":return "swim"
            case "pteranodon","quetzalcoatlus","archaeopteryx":return "fly"
            default:return "animal"
            }
        case "object":
            switch table.id {
            case "column":return "stone"
            case "chappe","camp-bed":return "machine"
            case "star","eagle","iron-cross":return "element"
            default:return "wood"
            }
        case "invention":return "machine"
        default:return table.model==true ? "machine":nil
        }
    }
    private var header:some View {
        HStack(alignment:.top,spacing:20) {
            VStack(alignment:.leading,spacing:4) {
                Text(tr(table.name)).font(.story(44)).accessibilityAddTraits(.isHeader).accessibilityIdentifier("tableName")
                Text(tr(table.ask)).font(.system(size:26)).foregroundStyle(Color.quiet)
            }.lineLimit(1).minimumScaleFactor(0.7)
            Spacer()
            if place.count>1 {
            Text("\(place.at+1) / \(place.count)").font(.small).monospacedDigit().foregroundStyle(Color.quiet).padding(.top,18)
            IconButton(title:table.kind=="element" ? tr("Previous element","Voriges Element"):table.kind=="invention" ? tr("Previous invention","Vorige Erfindung"):tr("Previous experiment","Voriges Experiment"),icon:"chevron.left") {step(-1)}.disabled(place.at==0)
            IconButton(title:table.kind=="element" ? tr("Next element","Nächstes Element"):table.kind=="invention" ? tr("Next invention","Nächste Erfindung"):tr("Next experiment","Nächstes Experiment"),icon:"chevron.right") {step(1)}.disabled(place.at+1>=place.count).accessibilityIdentifier("nextTable")
            }
            if table.sound==true {
                Button {GunSound.shared.toggle()} label: {Label(tr("Sound","Ton"),systemImage:GunSound.shared.on ? "speaker.wave.2":"speaker.slash").labelStyle(.iconOnly)}.buttonStyle(.tv).accessibilityValue(GunSound.shared.on ? "1":"0")
            }else if let effect {
                ModelSoundButton(kind:effect,id:table.id,tr:tr)
            }
            if table.kind=="mix" {
                NavigationLink(value:Destination.museum("chemistry",view:"mix")) {Label(tr("Take something else","Etwas anderes nehmen"),systemImage:"plus.square.on.square")}.buttonStyle(.tv).accessibilityIdentifier("mixShelf")
            }
            if let event=table.event {
                if table.kind=="animal" {
                    NavigationLink(value:Destination.history(area:"A",event:event)) {Label(tr("On the map","Auf der Karte"),systemImage:"map")}.buttonStyle(.tv).accessibilityIdentifier("tableEntry")
                }else if let engine=table.engine {
                    NavigationLink(value:Destination.inventions(.init(kind:"specials",engine:engine))) {Label(tr("See it at work","In Bewegung sehen"),systemImage:"play.circle")}.buttonStyle(.tv).accessibilityIdentifier("tableEntry")
                }else {NavigationLink(value:Destination.inventions(.init(kind:table.special==true ? "specials":"inventions",event:event))) {Label(tr("The invention","Die Erfindung"),systemImage:"book")}.buttonStyle(.tv).accessibilityIdentifier("tableEntry")}
            }
            if let entry=table.entries.first.map({ data.entries[$0] }) {
                NavigationLink(value:Destination.science(.init(entry:"\(entry.year) \(entry.name[0])"))) {Label(tr("The discovery","Die Entdeckung"),systemImage:"book")}.buttonStyle(.tv).accessibilityIdentifier("tableEntry")
            }
        }.focusSection()
    }
    private var picture:some View {
        ZStack {
            if let stand=model.stand,model.state.flat != true {machine(stand)}
            else if let scene=model.scene {MoonView(shot:scene,frame:model.scenes,ground:(14,25,29)).overlay(alignment:.bottom) {if model.hand == .turn {turning}}}
            else {RadialGradient(colors:[Color(hex:["lab","chemistry","mix"].contains(table.kind) ? "#0e191d":"#2b3a3f"),Color(hex:["lab","chemistry","mix"].contains(table.kind) ? "#0e191d":"#141e22")],center:UnitPoint(x:0.5,y:0.3),startRadius:0,endRadius:640)}
            if let image=model.image,model.stand==nil || model.state.flat==true {Image(decorative:image,scale:1).resizable()}
            else if model.lost {Text(tr("This experiment could not be opened.","Dieses Experiment ließ sich nicht öffnen.")).foregroundStyle(.white)}
            GeometryReader { room in
                let w=room.size.width
                ForEach(model.grips.sorted { $0.key<$1.key },id:\.key) { key,at in
                    let on=model.hand == .grip(key) || model.hand==nil && focused==key
                    Circle().strokeBorder(Color.white.opacity(on ? 1:0.35),lineWidth:on ? 5:2).frame(width:at[2]*w,height:at[2]*w).position(x:at[0]*w,y:at[1]*w)
                }
                if model.hand == .pointer,model.stand==nil {
                    Image(systemName:"plus.circle").font(.system(size:54,weight:.light)).foregroundStyle(.white).shadow(color:.black,radius:4).position(x:model.pointer.x*w,y:model.pointer.y*room.size.height)
                }
            }
        }
        .clipShape(RoundedRectangle(cornerRadius:18))
        .mapRemote(steering) {model.steer($0*0.045,$1*0.045)} select: {
            let ends=model.hand != .pointer && model.hand != .turn
            model.select()
            if ends {again()}
        } hold: {if model.hand == .turn {model.farther()}} exit: {model.letGo();again()}
        .accessibilityElement(children:steering ? .contain:.ignore).accessibilityLabel(tr(table.name)).accessibilityIdentifier("tablePicture")
    }
    /// The model of an invention, and what is seen beside it.
    private func machine(_ stand:ShipStand)->some View {
        ZStack(alignment:.topTrailing) {
            RadialGradient(colors:stand.night ? [Color(hex:"#1b2226"),Color(hex:"#0b0f12")]:[Color(hex:"#f8faf9"),Color(hex:"#dfe8e8")],center:UnitPoint(x:0.5,y:0.3),startRadius:0,endRadius:900)
            if stand.parts != nil {StandPicture(stand:stand,frame:stand.frame)}
            else if let picture=table.picture,!model.lost {DrawingImage(file:picture,size:432,ground:.clear)}
            HStack(alignment:.top,spacing:14) {
                ForEach(model.insets.indices,id:\.self) { i in
                    let inset=model.insets[i],drawing=inset.draw && model.hand == .pointer,high=drawing ? 560.0:inset.image.width>inset.image.height*2 ? 170:210.0
                    VStack(spacing:6) {
                        Image(decorative:inset.image,scale:1).resizable().aspectRatio(contentMode:.fit).frame(height:high)
                            .overlay {
                                if drawing {
                                    GeometryReader { room in
                                        Image(systemName:"plus.circle").font(.system(size:44,weight:.light)).foregroundStyle(Color.accent).position(x:model.pointer.x*room.size.width,y:model.pointer.y*room.size.height)
                                    }
                                }
                            }
                            .clipShape(RoundedRectangle(cornerRadius:inset.round ? high/2:10)).overlay {RoundedRectangle(cornerRadius:inset.round ? high/2:10).strokeBorder(Color(hex:"#d8b765"),lineWidth:4)}
                        if inset.name.count<40 {Text(inset.name).font(.system(size:18)).foregroundStyle(Color.ink)}
                    }.accessibilityElement(children:.ignore).accessibilityLabel(inset.name)
                }
            }.padding(18)
        }.overlay(alignment:.bottom) {
            if model.hand == .turn {turning}
        }
    }
    private var turning:some View {
        Hint(text:tr("Arrows turn · Select goes closer · Hold goes back · Back ends","Pfeile drehen · Auswählen geht näher heran · Halten geht zurück · Zurück beendet")).padding(.bottom,-22)
    }
    private func again() {
        Task {
            try? await Task.sleep(for:.milliseconds(60))
            focused=last
        }
    }
    @ViewBuilder private func control(_ c:TableState.Control)->some View {
        switch c.kind {
        case "slider": SlideRow(control:c,tr:tr) {model.slide(c,$0)}.focused($focused,equals:c.key).disabled(c.off==true)
        case "choice":
            VStack(alignment:.leading,spacing:8) {
                if !c.name.isEmpty {Text(c.name).font(.system(size:20)).foregroundStyle(Color.quiet)}
                Flow(spacing:10) {
                    ForEach(c.keys ?? [],id:\.key) { key in
                        Button(key.name) {model.press(key.key)}.buttonStyle(.tv(on:key.on==true)).focused($focused,equals:key.key).disabled(key.off==true).accessibilityAddTraits(key.on==true ? .isSelected:[])
                    }
                }
            }
        case "grip":
            Button {last=c.key;model.take(.grip(c.key))} label: {Label(c.name,systemImage:"hand.draw")}.buttonStyle(.tv(.row)).focused($focused,equals:c.key).accessibilityIdentifier("tableGrip")
        case "button" where c.hold==true:
            Button(c.name) {}.buttonStyle(HoldStyle(main:c.main==true) {model.hold(c.key,$0)}).focused($focused,equals:c.key).disabled(c.off==true).accessibilityIdentifier("tableHold")
        case "button":
            Button(c.name) {model.press(c.key)}.buttonStyle(.tv(c.main==true ? .prominent:.plain,on:c.on==true)).focused($focused,equals:c.key).disabled(c.off==true).accessibilityIdentifier("tableButton")
        case "field":
            Button {writing=(c.key,c.text ?? "")} label: {
                HStack {Text(c.name);Spacer();Text(c.text ?? "").fontWeight(.semibold).lineLimit(1)}
            }.buttonStyle(.tv(.row)).focused($focused,equals:c.key)
        default: Text(c.name).font(.system(size:21)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)
        }
    }
}

/// A button that tells when it is pressed and when it is let go, such as a telegraph key.
private struct HoldStyle: ButtonStyle {
    let main:Bool
    let hold:(Bool)->Void
    func makeBody(configuration:Configuration)->some View {
        TVButton(look:main ? .prominent:.plain,on:configuration.isPressed).makeBody(configuration:configuration).onChange(of:configuration.isPressed) { _,down in hold(down) }
    }
}
/// A slider for the remote: left and right move it while it has the focus.
struct SlideRow: View {
    let control:TableState.Control
    let tr:Lang
    let move:(Double)->Void
    var body: some View {
        let low=control.low ?? 0,high=control.high ?? 1,share=high>low ? ((control.value ?? low)-low)/(high-low):0
        Button {} label: {
            VStack(alignment:.leading,spacing:12) {
                HStack(spacing:14) {
                    Text(control.name).lineLimit(2).minimumScaleFactor(0.8)
                    Spacer(minLength:8)
                    Text(control.shown ?? "").fontWeight(.semibold).monospacedDigit().lineLimit(1)
                }
                HStack(spacing:12) {
                    Image(systemName:"chevron.left").opacity(share>0 ? 1:0.25)
                    GeometryReader { room in
                        Capsule().fill(.foreground.opacity(0.25)).overlay(alignment:.leading) {Capsule().fill(.foreground).frame(width:max(8,room.size.width*share))}
                    }.frame(height:8)
                    Image(systemName:"chevron.right").opacity(share<1 ? 1:0.25)
                }.font(.system(size:18,weight:.bold))
            }
        }.buttonStyle(.tv(.row))
            .onMoveCommand { way in if way == .left {move(-1)} else if way == .right {move(1)} }
            .accessibilityLabel(control.name).accessibilityValue(control.shown ?? "").accessibilityIdentifier("tableSlider")
    }
}

/// A formula as nested lists, which src/formula.js takes apart. The first word of a list says how the rest stands.
indirect enum Formula: Decodable, Sendable {
    case text(String),part(String,[Formula])
    init(from decoder:Decoder) throws {
        if let text=try? decoder.singleValueContainer().decode(String.self) {self = .text(text);return}
        var list=try decoder.unkeyedContainer(),rest:[Formula]=[]
        let tag=try list.decode(String.self)
        while !list.isAtEnd {rest.append(try list.decode(Formula.self))}
        self = .part(tag,rest)
    }
    /// For those who hear the page.
    var spoken:String {
        switch self {
        case .text(let text): text
        case .part("mfrac",let p) where p.count==2: "("+p[0].spoken+") / ("+p[1].spoken+")"
        case .part("msqrt",let p): "√("+p.map(\.spoken).joined()+")"
        case .part("msup",let p) where p.count==2: p[0].spoken+"^"+p[1].spoken
        case .part("mspace",_): " "
        case .part(_,let p): p.map(\.spoken).joined()
        }
    }
}
struct FormulaView: View {
    let formula:Formula
    var size=34.0
    var body: some View {AnyView(Self.lay(formula,size)).fixedSize()}
    @MainActor private static func lay(_ f:Formula,_ size:Double)->any View {
        func view(_ f:Formula,_ size:Double)->AnyView {AnyView(lay(f,size))}
        func font(_ size:Double)->Font {.system(size:size,design:.serif)}
        guard case .part(let tag,let parts)=f else {
            if case .text(let text)=f {return Text(text).font(font(size))}
            return EmptyView()
        }
        let small=size*0.68
        switch tag {
        case "mfrac" where parts.count==2:
            return VStack(spacing:size*0.12) {
                // Above and below draw the same line, so that it is as long as the longer of them.
                view(parts[0],size*0.86).overlay(alignment:.bottom) {Rectangle().frame(height:max(1.5,size*0.05)).offset(y:size*0.02+max(1.5,size*0.05))}
                view(parts[1],size*0.86).overlay(alignment:.top) {Rectangle().frame(height:max(1.5,size*0.05)).offset(y:-size*0.1)}
            }.padding(.horizontal,size*0.1).alignmentGuide(.firstTextBaseline) { $0[VerticalAlignment.center]+size*0.28 }
        case "msqrt":
            return HStack(alignment:.firstTextBaseline,spacing:0) {
                Text("√").font(font(size*1.05))
                HStack(alignment:.firstTextBaseline,spacing:0) {ForEach(parts.indices,id:\.self) {view(parts[$0],size)}}.overlay(alignment:.top) {Rectangle().frame(height:max(1.5,size*0.05))}
            }
        case "msup" where parts.count==2:
            return HStack(alignment:.firstTextBaseline,spacing:0) {view(parts[0],size);view(parts[1],small).alignmentGuide(.firstTextBaseline) { $0[.firstTextBaseline]+size*0.4 }}
        case "msub" where parts.count==2:
            return HStack(alignment:.firstTextBaseline,spacing:0) {view(parts[0],size);view(parts[1],small).alignmentGuide(.firstTextBaseline) { $0[.firstTextBaseline]-size*0.18 }}
        case "msubsup" where parts.count==3:
            return HStack(alignment:.firstTextBaseline,spacing:0) {
                view(parts[0],size)
                ZStack(alignment:.leadingFirstTextBaseline) {
                    view(parts[1],small).alignmentGuide(.firstTextBaseline) { $0[.firstTextBaseline]-size*0.22 }
                    view(parts[2],small).alignmentGuide(.firstTextBaseline) { $0[.firstTextBaseline]+size*0.42 }
                }
            }
        case "mspace": return Color.clear.frame(width:size*0.17,height:1)
        case "mi":
            // Letters lean, names such as sin do not.
            if case .text(let text)?=parts.first {return Text(text).font(font(size)).italic(text.count==1)}
            return EmptyView()
        case "mo":
            if case .text(let text)?=parts.first {return Text(text).font(font(size)).padding(.horizontal,"()[],.!|".contains(text) ? 0:size*0.14)}
            return EmptyView()
        default: return HStack(alignment:.firstTextBaseline,spacing:0) {ForEach(parts.indices,id:\.self) {view(parts[$0],size)}}
        }
    }
}
