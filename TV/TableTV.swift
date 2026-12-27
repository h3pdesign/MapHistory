import SwiftUI

/// An experiment or an exhibit of the science section, by the names in src/scienceLabs.js and src/exhibits/list.js.
struct TableStart: Hashable {
    var kind="lab"
    let id:String
    init(kind:String="lab",id:String) {self.kind=kind;self.id=id}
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
        let keys:[Key]?
        var id:Int {key}
    }
    var told:String?
    var controls:[Control]?
    var readings:[[String]]?
    /// Whether the picture itself can be pressed.
    var point:Bool?
}
struct TableShot: @unchecked Sendable {
    let image:CGImage?
    let state:TableState?
    let tones:[Tone]
    /// Middle and size of each grip as shares of the width of the picture, by its key.
    let grips:[Int:[Double]]
    let lost:Bool
    init(_ said:[AnyHashable:Any],image:CGImage?) {
        self.image=image
        state=(said["state"] as? String).flatMap { try? JSONDecoder().decode(TableState.self,from:Data($0.utf8)) }
        tones=(said["tones"] as? [[String:Any]] ?? []).map(Tone.init)
        grips=Dictionary((said["grips"] as? [[Double]] ?? []).map { (Int($0[0]),Array($0.dropFirst())) },uniquingKeysWith:{ a,_ in a })
        lost=said["lost"] as? Bool ?? false
    }
}

@MainActor @Observable final class TableModel {
    /// What the remote moves in the picture: a grip, or a pointer that presses.
    enum Hand:Equatable {case grip(Int),pointer}
    private(set) var image:CGImage?
    private(set) var state=TableState()
    private(set) var grips:[Int:[Double]]=[:]
    private(set) var lost=false
    private(set) var hand:Hand?
    private(set) var pointer=CGPoint(x:0.5,y:0.5)
    /// Height of the picture for its width.
    let shape:Double
    @ObservationIgnored private var busy=false
    @ObservationIgnored private var open=false
    /// The way that is still to go, so that single steps of the remote become one movement.
    @ObservationIgnored private var ahead=CGVector.zero
    @ObservationIgnored private let table:ScienceData.Table
    // The website draws on about this many points. A television is seen from farther away, so they are few and dense.
    private static let wide=660.0,high=412.0

    init(_ table:ScienceData.Table) {
        self.table=table
        shape=table.kind=="lab" ? Self.high/Self.wide:320.0/480
    }
    func open(_ tr:Lang) {
        let wide=table.kind=="lab" ? Self.wide:480
        open=true;lost=false;state=TableState();hand=nil
        DrawnMap.shared.table("{\"kind\":\"\(table.kind)\",\"id\":\"\(table.id)\",\"german\":\(tr.de),\"wide\":\(wide),\"high\":\(Self.high),\"dense\":\(TablePage.wide/wide)}")
    }
    func close() {
        guard open else {return}
        open=false
        DrawnMap.shared.tableClose()
        ToneSound.shared.stop()
    }
    private func act(_ act:String,_ key:Int?=nil,value:Any?=nil,x:Double=0,y:Double=0) {
        var order:[String:Any]=["act":act,"x":x,"y":y]
        order["key"]=key;order["value"]=value
        guard let data=try? JSONSerialization.data(withJSONObject:order),let text=String(data:data,encoding:.utf8) else {return}
        DrawnMap.shared.tableAct(text)
    }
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
    func steer(_ dx:Double,_ dy:Double) {ahead.dx+=dx;ahead.dy+=dy}
    func select() {
        if hand == .pointer {act("point",x:pointer.x,y:pointer.y)} else {letGo()}
    }
    func tick(_ dt:Double,_ input:PadInput) {
        guard open else {return}
        if let hand {
            steer(input.move.dx*dt*0.7,-input.move.dy*dt*0.7)
            let k=min(1,dt*14),dx=ahead.dx*k,dy=ahead.dy*k
            ahead.dx-=dx;ahead.dy-=dy
            if abs(dx)+abs(dy)>1e-5 {
                switch hand {
                case .grip(let key): act("move",key,x:dx,y:dy)
                case .pointer: pointer=CGPoint(x:min(1,max(0,pointer.x+dx)),y:min(1,max(0,pointer.y+dy/shape)))
                }
            }
        }
        guard !busy else {return}
        busy=true
        Task {
            let shot=await DrawnMap.shared.tableFrame()
            busy=false
            guard open else {return}
            if let made=shot.image {image=made}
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
            if let data=ScienceData.shared,let i=data.tables.firstIndex(where:{ $0.kind==start.kind && $0.id==start.id }) {
                let table=data.tables[i],near=data.tables.filter { $0.halls[0]==table.halls[0] },at=near.firstIndex { $0.kind==table.kind && $0.id==table.id } ?? 0
                TablePage(table:table,data:data,place:(at,near.count),tr:tr) { way in
                    guard near.indices.contains(at+way) else {return}
                    start=TableStart(kind:near[at+way].kind,id:near[at+way].id)
                }.id(table.kind+table.id)
            }else {ContentUnavailableView(tr("This experiment is not available","Dieses Experiment ist nicht verfügbar"),systemImage:"exclamationmark.triangle")}
        }.foregroundStyle(Color.ink).background(.white).ignoresSafeArea()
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
    init(table:ScienceData.Table,data:ScienceData,place:(Int,Int),tr:Lang,step:@escaping (Int)->Void) {
        self.table=table;self.data=data;self.place=(place.0,place.1);self.tr=tr;self.step=step
        _model=State(initialValue:TableModel(table))
    }
    private var steering:Bool {model.hand != nil}

    var body: some View {
        let high=min(706,Self.wide*model.shape)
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
                }.frame(width:Self.wide,alignment:.leading)
                ScrollView {
                    VStack(alignment:.leading,spacing:16) {
                        ForEach(model.state.controls ?? []) {control($0)}
                        if model.state.point==true {
                            Button {last = -1;model.take(.pointer)} label: {Label(tr("Point at the picture","Auf das Bild zeigen"),systemImage:"hand.point.up.left")}
                                .buttonStyle(.tv).focused($focused,equals:-1).accessibilityIdentifier("tablePoint")
                        }
                        if let told=model.state.told,!told.isEmpty,told != tr(table.ask) {Text(told).font(.system(size:24)).lineSpacing(4).fixedSize(horizontal:false,vertical:true).padding(.top,8).accessibilityIdentifier("tableTold")}
                    }.padding(14).frame(maxWidth:.infinity,alignment:.leading)
                }.padding(-14).focusSection().disabled(steering)
                .overlay(alignment:.bottom) {
                    if let hand=model.hand {Hint(text:hand == .pointer ? tr("Arrows move · Select presses · Back ends","Pfeile bewegen · Auswählen drückt · Zurück beendet"):tr("Arrows move · Select lets go","Pfeile bewegen · Auswählen lässt los"))}
                }
            }
        }
        .padding(.horizontal,90).padding(.top,50).frame(maxWidth:.infinity,maxHeight:.infinity,alignment:.topLeading)
        .onAppear {model.open(tr);Music.shared.set(.init(area:ScienceData.area,from:1700,to:1800))}
        .onDisappear {model.close()}
        .onChange(of:tr.de) {model.open(tr)}
        .onFrame(full:steering) { dt,input in model.tick(dt,input) }
        .onChange(of:model.state.controls==nil) { _,none in
            // The first thing to use takes the focus once it is there.
            if !none,focused==nil {focused=model.state.controls?.first.map { $0.keys?.first?.key ?? $0.key }}
        }
        .alert(writing.flatMap { w in model.state.controls?.first { $0.key==w.key }?.name } ?? "",isPresented:Binding(get:{writing != nil},set:{ if !$0 {writing=nil} })) {
            TextField("",text:Binding(get:{writing?.text ?? ""},set:{writing?.text=$0}))
            Button("OK") {if let writing {model.write(writing.key,writing.text)};writing=nil}
        }
    }
    private var header:some View {
        HStack(alignment:.top,spacing:20) {
            VStack(alignment:.leading,spacing:4) {
                Text(tr(table.name)).font(.story(44)).accessibilityAddTraits(.isHeader).accessibilityIdentifier("tableName")
                Text(tr(table.ask)).font(.system(size:26)).foregroundStyle(Color.quiet)
            }.lineLimit(1).minimumScaleFactor(0.7)
            Spacer()
            Text("\(place.at+1) / \(place.count)").font(.small).monospacedDigit().foregroundStyle(Color.quiet).padding(.top,18)
            IconButton(title:tr("Previous experiment","Voriges Experiment"),icon:"chevron.left") {step(-1)}.disabled(place.at==0)
            IconButton(title:tr("Next experiment","Nächstes Experiment"),icon:"chevron.right") {step(1)}.disabled(place.at+1>=place.count).accessibilityIdentifier("nextTable")
            if table.sound==true {
                Button {GunSound.shared.toggle()} label: {Label(tr("Sound","Ton"),systemImage:GunSound.shared.on ? "speaker.wave.2":"speaker.slash").labelStyle(.iconOnly)}.buttonStyle(.tv).accessibilityValue(GunSound.shared.on ? "1":"0")
            }
            if let entry=table.entries.first.map({ data.entries[$0] }) {
                NavigationLink(value:Destination.science(.init(entry:"\(entry.year) \(entry.name[0])"))) {Label(tr("The discovery","Die Entdeckung"),systemImage:"book")}.buttonStyle(.tv).accessibilityIdentifier("tableEntry")
            }
        }.focusSection()
    }
    private var picture:some View {
        ZStack {
            RadialGradient(colors:[Color(hex:table.kind=="lab" ? "#0e191d":"#2b3a3f"),Color(hex:table.kind=="lab" ? "#0e191d":"#141e22")],center:UnitPoint(x:0.5,y:0.3),startRadius:0,endRadius:640)
            if let image=model.image {Image(decorative:image,scale:1).resizable()}
            else if model.lost {Text(tr("This experiment could not be opened.","Dieses Experiment ließ sich nicht öffnen.")).foregroundStyle(.white)}
            GeometryReader { room in
                let w=room.size.width
                ForEach(model.grips.sorted { $0.key<$1.key },id:\.key) { key,at in
                    let on=model.hand == .grip(key) || model.hand==nil && focused==key
                    Circle().strokeBorder(Color.white.opacity(on ? 1:0.35),lineWidth:on ? 5:2).frame(width:at[2]*w,height:at[2]*w).position(x:at[0]*w,y:at[1]*w)
                }
                if model.hand == .pointer {
                    Image(systemName:"plus.circle").font(.system(size:54,weight:.light)).foregroundStyle(.white).shadow(color:.black,radius:4).position(x:model.pointer.x*w,y:model.pointer.y*room.size.height)
                }
            }
        }
        .clipShape(RoundedRectangle(cornerRadius:18))
        .mapRemote(steering) {model.steer($0*0.045,$1*0.045)} select: {
            let ends=model.hand != .pointer
            model.select()
            if ends {again()}
        } hold: {} exit: {model.letGo();again()}
        .accessibilityElement(children:steering ? .contain:.ignore).accessibilityLabel(tr(table.name)).accessibilityIdentifier("tablePicture")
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

/// A slider for the remote: left and right move it while it has the focus.
private struct SlideRow: View {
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
