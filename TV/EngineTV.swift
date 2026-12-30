import SwiftUI

/// The running engines with their words, packed by scripts/tv-engines.mjs from src/engines.
struct EngineData: Decodable, Sendable {
    struct Part:Decodable,Sendable,Identifiable {let id:String;let name,text:[String]}
    /// A step of the tour: middle and width of the view, the parts in focus, and the speed.
    struct Step:Decodable,Sendable {
        let view:[Double]
        let parts:[String]
        let speed:Double
        let name,text:[String]
        /// Whether it starts from a place of its own.
        let jumps:Bool
    }
    struct Speed:Decodable,Sendable {let value:Double;let name:[String]}
    struct Load:Decodable,Sendable {let name:[String];let most,least:Double;let unit:String}
    struct Colour:Decodable,Sendable {let colour:String;let name:[String]}
    struct Gauge:Decodable,Sendable {let name,unit:[String];let digits:Int}
    struct Chart:Decodable,Sendable {
        struct Mark:Decodable,Sendable {let at:Double;let name:String;let line:[String]?}
        let highest:Double
        let unit:String
        /// An open curve runs along time or place. The area below it is filled.
        let open:Bool
        let marks:[Mark]
        let words:[[String]]
        let about:[String]
    }
    struct Engine:Decodable,Sendable,Identifiable {
        let id,model:String
        let event,year:Int
        let name,kind:[String]
        let words,picture:String
        /// The drawing among the specials that shows the engine too.
        let drawing:String?
        /// The part of the drawing for a small picture: left, top, width and height.
        let cut:[Double]
        /// What turning by hand does.
        let hand:[String]
        let intro,note,more:[String]
        let sources:[String]
        let speed:Double
        let speeds:[Speed]
        let load:Load
        let key:[Colour]
        let gauges:[Gauge]
        let chart:Chart
        let parts:[Part]
        let tour:[Step]
    }
    let name,text:[String]
    let engines:[Engine]
    static let shared:EngineData?=CollectionFiles.read("engines")
    static func of(_ id:String)->Engine? {shared?.engines.first { $0.id==id }}
    static func of(event:Int)->Engine? {shared?.engines.first { $0.event==event }}
}

/// A running engine with its view, speed and tour, as show() in src/engines/page.js has it.
@MainActor @Observable final class EngineModel {
    let engine:EngineData.Engine
    /// Height of a view for its width.
    private static let shape=565.0/960
    private(set) var drawing:EngineDrawing?
    /// Counts the pictures. The drawing and the diagram follow it.
    private(set) var frame=0
    @ObservationIgnored private(set) var now:EngineFrame?
    @ObservationIgnored private(set) var loop:[[Double]]=[]
    private(set) var phrase=["",""]
    private(set) var gauges:[Double]=[]
    private(set) var load=0.0
    private(set) var playing=true
    private(set) var guided=false
    private(set) var step=0
    private(set) var picked:String?
    var speed:Double
    var numbers=true
    @ObservationIgnored private(set) var view:[Double]
    @ObservationIgnored private var goal:[Double]?
    @ObservationIgnored private var busy=false
    @ObservationIgnored private let runner=EngineRunner()
    /// A picture of the start page: a part of the drawing alone.
    let cover:Bool
    @ObservationIgnored private var still=false
    /// What the next picture has to follow besides the clock.
    @ObservationIgnored private var turned:Double?
    @ObservationIgnored private var jumped:Int?
    @ObservationIgnored private var loaded:Double?
    @ObservationIgnored private var first=true
    @ObservationIgnored private var left=0.0
    @ObservationIgnored private var slow=0.0
    /// What the text of the open step says, for the time that it stays.
    @ObservationIgnored private var tr=Lang(de:false)

    init(_ engine:EngineData.Engine,cover:Bool=false) {
        self.engine=engine;self.cover=cover
        speed=engine.speed
        view=cover ? [engine.cut[0]+engine.cut[2]/2,engine.cut[1]+engine.cut[3]/2,engine.cut[2]]:engine.tour[0].view
    }
    private var whole:[Double] {engine.tour[0].view}
    var part:EngineData.Part? {engine.parts.first { $0.id==picked }}
    var focus:Set<String> {Set(picked.map { [$0] } ?? engine.tour[step].parts)}
    var turn:Double {now?.turn ?? 0}

    func open(_ tr:Lang) async {
        self.tr=tr
        still=UIAccessibility.isReduceMotionEnabled
        if drawing==nil {playing = !still}
        guard let rows=await runner.open(engine.id,german:tr.de,cover:cover),!Task.isCancelled else {return}
        drawing=EngineDrawing(rows)
        assert(drawing != nil,"No drawing of "+engine.id)
        first=true
        if load>0 || now != nil {loaded=load}
    }
    func play(_ on:Bool) {
        playing=on
        if !on {guided=false}
    }
    func go(_ i:Int) {
        step=max(0,min(engine.tour.count-1,i))
        picked=nil
        let next=engine.tour[step]
        aim(next.view)
        speed=next.speed
        if next.jumps {jumped=i;turned=nil}
        // As long as its text takes to read: see src/readingTime.js.
        left=max(9,3+0.06*Double(tr(next.text).count))
    }
    /// A step chosen by hand ends the tour that plays.
    func manual(_ i:Int) {guided=false;go(i)}
    func guide() {
        guided.toggle()
        if guided {playing=true;go(step==engine.tour.count-1 ? 0:step)}
    }
    func pick(_ id:String?) {
        picked=picked==id ? nil:id
        guided=false
        frame+=1
        // A part beside the view would not be seen.
        if let i=engine.parts.firstIndex(where:{ $0.id==picked }),let at=now?.signs[i],abs(at[0]-view[0])>view[2]*0.45 || abs(at[1]-view[1])>view[2]*Self.shape*0.45 {all()}
    }
    func turn(by share:Double) {
        play(false)
        let to=(turned ?? turn)+share
        turned=to-to.rounded(.down);jumped=nil
    }
    func load(by:Double) {
        load=max(engine.load.least,min(engine.load.most,load+by))
        loaded=load
    }

    // The view -----------------------------------------------------------------
    private func aim(_ to:[Double]) {
        let w=max(70,min(whole[2],to[2])),free=(whole[2]-w)/2,room=free*Self.shape
        goal=[max(whole[0]-free,min(whole[0]+free,to[0])),max(whole[1]-room,min(whole[1]+room,to[1])),w]
        if still {view=goal ?? view;goal=nil;frame+=1}
    }
    func zoom(_ by:Double) {
        let from=goal ?? view
        aim([from[0],from[1],from[2]*by])
    }
    func move(_ x:Double,_ y:Double) {
        let from=goal ?? view
        aim([from[0]+x*from[2],from[1]+y*from[2],from[2]])
    }
    func all() {aim(whole)}
    var closest:Bool {(goal ?? view)[2]<=71}

    /// The next picture of a cover.
    func run(_ dt:Double) {
        guard drawing != nil,!busy,!still else {return}
        busy=true
        Task {
            let shown=drawing
            if let next=await runner.moves("{\"by\":\(min(0.05,dt)),\"speed\":\(speed),\"brief\":true}"),shown===drawing {
                shown?.change(next.changes)
                frame+=1
            }
            busy=false
        }
    }

    func tick(_ dt:Double,_ input:PadInput) {
        let dt=min(0.1,dt)
        if input.move != .zero {move(input.move.dx*dt*0.7,input.move.dy*dt*0.7)}
        if input.zoom != 0 {zoom(exp(-input.zoom*dt*1.4))}
        if input.step != 0 {manual(picked==nil ? step+input.step:step)}
        if let to=goal {
            let f=1-exp(-dt*4)
            view=zip(view,to).map { $0+($1-$0)*f }
            if abs(view[2]-to[2])<0.4,hypot(view[0]-to[0],view[1]-to[1])<0.4 {view=to;goal=nil}
            frame+=1
        }
        if guided {
            left-=dt
            if left<=0 {if step<engine.tour.count-1 {go(step+1)} else {guided=false}}
        }
        slow+=dt
        guard drawing != nil,!busy,playing || first || turned != nil || jumped != nil || loaded != nil else {return}
        var order="{\"by\":\(playing ? dt:0),\"speed\":\(speed)"
        if let turned {order+=",\"to\":\(turned)"}
        if let jumped {order+=",\"step\":\(jumped)"}
        if let loaded {order+=",\"load\":\(loaded)"}
        first=false;turned=nil;jumped=nil;loaded=nil;busy=true
        Task {
            let shown=drawing
            if let next=await runner.frame(order+"}"),shown===drawing {
                shown?.change(next.changes)
                now=next
                if let last=next.loop {loop=last}
                if phrase != next.phrase {phrase=next.phrase}
                if load != next.load,loaded==nil {load=next.load}
                if slow>0.12 || !playing || gauges.isEmpty {slow=0;gauges=next.gauges}
                frame+=1
            }
            busy=false
        }
    }
}

/// The page of a running engine: a drawing that moves, with a guided tour, all parts, gauges and an indicator diagram.
struct EngineTV: View {
    let engine:EngineData.Engine
    /// The way back, with its words.
    let last:String
    let back:()->Void
    let invention:()->Void
    let drawing:(()->Void)?
    let map:()->Void
    @State private var model:EngineModel
    @State private var tab="tour"
    @State private var full=false
    @AppStorage("languageDE") private var de=Lang.preferred
    @FocusState private var focused:String?
    private var tr:Lang {Lang(de:de)}
    init(engine:EngineData.Engine,last:String,back:@escaping ()->Void,invention:@escaping ()->Void,drawing:(()->Void)?,map:@escaping ()->Void) {
        self.engine=engine;self.last=last;self.back=back;self.invention=invention;self.drawing=drawing;self.map=map
        _model=State(initialValue:EngineModel(engine))
    }
    private static let tabs=[("tour",["Tour","Rundgang"]),("parts",["Parts","Teile"]),("gauges",["Gauges","Werte"]),("more",["More","Mehr"])]

    var body: some View {
        Workspace(full:full) {
            VStack(alignment:.leading,spacing:14) {
                HStack {
                    Button(action:back) {Label(last,systemImage:"arrow.left")}.buttonStyle(.tv).focused($focused,equals:"back")
                    Spacer()
                    MusicButton(tr:tr)
                }.focusSection()
                Text(tr(engine.name)).font(.story(38)).fixedSize(horizontal:false,vertical:true).accessibilityAddTraits(.isHeader)
                HStack(spacing:8) {
                    ForEach(Self.tabs,id:\.0) { id,name in
                        Button(tr(name)) {tab=id;if id != "parts",model.picked != nil {model.pick(nil)}}.buttonStyle(.tv(on:tab==id)).lineLimit(1).fixedSize().accessibilityIdentifier("engineTab "+id)
                    }
                }.frame(maxWidth:.infinity,alignment:.leading).focusSection()
                switch tab {
                case "parts": parts
                case "gauges": gauges
                case "more": more
                default: tour
                }
            }
        } stage: {stage} dock: {dock}
        .onExitCommand(perform:full ? {close()}:back)
        .onFrame(full:full,turns:true) { dt,input in
            if input.toggleFull {if full {close()} else {full=true}}
            model.tick(dt,input)
        }
        .onPlayPauseCommand {model.play(!model.playing)}
        .onAppear {
            Music.shared.set(.init(area:"ŝ",from:engine.year,to:engine.year))
            focus("guide")
            #if DEBUG
            if let i=UserDefaults.standard.string(forKey:"step").flatMap(Int.init) {model.go(i)}
            if let id=UserDefaults.standard.string(forKey:"part") {tab="parts";model.pick(id)}
            if let id=UserDefaults.standard.string(forKey:"list") {tab=id}
            if UserDefaults.standard.bool(forKey:"full") {full=true}
            #endif
        }
        .task(id:de) {await model.open(tr)}
        .onChange(of:model.guided) {UIApplication.shared.isIdleTimerDisabled=model.guided}
        .onDisappear {
            UIApplication.shared.isIdleTimerDisabled=false
        }
    }
    private func close() {full=false;focus("full")}
    private func focus(_ id:String) {Task {try? await Task.sleep(for:.milliseconds(80));focused=id}}

    // The drawing -----------------------------------------------------------------
    private var stage:some View {
        ZStack {
            Color(hex:"#f8f4ea")
            if let drawing=model.drawing {EngineSheet(model:model,drawing:drawing,foot:full ? 290:0)}
            else {DrawingImage(file:engine.picture,size:1200,ground:.clear)}
        }
        .overlay(alignment:.topLeading) {
            Text(tr(model.phrase)).font(.system(size:24,weight:.semibold)).padding(.horizontal,20).padding(.vertical,10)
                .background(.white.opacity(0.92),in:RoundedRectangle(cornerRadius:12)).padding(.leading,full ? 80:24).padding(.top,full ? 50:44).opacity(model.phrase[0].isEmpty ? 0:1).accessibilityHidden(true)
        }
        .overlay(alignment:.bottom) {
            if full {
                VStack(spacing:22) {
                    VStack(alignment:.leading,spacing:8) {
                        Text(tr(model.part?.name ?? step.name)).font(.story(34))
                        Text(tr(model.part?.text ?? step.text)).font(.copy).fixedSize(horizontal:false,vertical:true)
                    }
                    .foregroundStyle(.white).frame(maxWidth:.infinity,alignment:.leading).padding(.horizontal,34).padding(.vertical,22)
                    .background(Color(hex:"#0a1018").opacity(0.78),in:RoundedRectangle(cornerRadius:22))
                    Hint(text:GamePads.shared.connected ? tr("Sticks move · Triggers zoom · L1/R1 previous and next step · Y closes","Sticks bewegen · Trigger zoomen · L1/R1 voriger und nächster Schritt · Y schließt"):
                        tr("Arrows move · Select goes closer · Hold goes back · Play stops the engine · Back closes","Pfeile bewegen · Auswählen geht näher heran · Halten geht zurück · Wiedergabe hält die Maschine an · Zurück schließt"))
                }.padding(.horizontal,90)
            }
        }
        .mapRemote(full) {model.move($0*0.16,$1*0.16)} select: {
            if model.closest {model.all()} else {model.zoom(0.7)}
        } hold: {model.zoom(1/0.7)} exit: {close()}
        .accessibilityElement(children:.contain).accessibilityLabel(tr("Moving drawing of the engine","Bewegte Zeichnung der Maschine"))
        .accessibilityValue(model.drawing==nil || model.gauges.isEmpty ? "":"\(model.playing ? "runs":"rests") \(model.step) \(model.picked ?? "") \(model.phrase[0])").accessibilityIdentifier("engineStage")
    }
    private var step:EngineData.Step {engine.tour[model.step]}
    private var dock:some View {
        VStack(alignment:.leading,spacing:14) {
            Flow(spacing:24) {
                ForEach(engine.key,id:\.colour) { k in
                    HStack(spacing:10) {
                        RoundedRectangle(cornerRadius:4).fill(Color(hex:k.colour)).stroke(Color.ink.opacity(0.4)).frame(width:20,height:20)
                        Text(tr(k.name))
                    }.font(.system(size:20)).foregroundStyle(Color.quiet)
                }
            }
            HStack(spacing:12) {
                Button {model.play(!model.playing)} label: {Image(systemName:model.playing ? "pause.fill":"play.fill").frame(width:44)}
                    .buttonStyle(.tv(.prominent)).accessibilityLabel(model.playing ? tr("Stop","Anhalten"):tr("Start","Starten")).accessibilityIdentifier("enginePlay")
                IconButton(title:tr(engine.hand)+tr(": back",": zurück"),icon:"arrow.counterclockwise") {model.turn(by:-1.0/48)}
                IconButton(title:tr(engine.hand)+tr(": on",": weiter"),icon:"arrow.clockwise") {model.turn(by:1.0/48)}.accessibilityIdentifier("engineTurn")
                Choice(title:tr("Speed","Tempo"),value:$model.speed,options:engine.speeds.map { ($0.value,tr($0.name)) },shown:engine.speeds.first { $0.value==model.speed }.map { tr($0.name) } ?? "")
                Rectangle().fill(Color.hairline).frame(width:1,height:44)
                IconButton(title:tr("Less: ","Weniger: ")+tr(engine.load.name),icon:"minus") {model.load(by:-bit)}.disabled(model.load<=engine.load.least)
                VStack(spacing:0) {
                    Text(tr(engine.load.name)).font(.system(size:18)).foregroundStyle(Color.quiet).lineLimit(1).minimumScaleFactor(0.7)
                    Text(tr.number(model.load)+engine.load.unit).font(.label).monospacedDigit().accessibilityIdentifier("engineLoad")
                }.frame(minWidth:120)
                IconButton(title:tr("More: ","Mehr: ")+tr(engine.load.name),icon:"plus") {model.load(by:bit)}.disabled(model.load>=engine.load.most).accessibilityIdentifier("engineMore")
                Spacer(minLength:0)
                IconButton(title:tr("Numbers of the parts","Nummern der Teile"),icon:"number",on:model.numbers) {model.numbers.toggle()}
                Button {full=true} label: {Label(tr("Full screen","Vollbild"),systemImage:"arrow.up.left.and.arrow.down.right")}.buttonStyle(.tv).lineLimit(1).fixedSize().focused($focused,equals:"full").accessibilityIdentifier("engineFull")
            }
        }
    }
    private var bit:Double {max(1,((engine.load.most-engine.load.least)/10).rounded())}

    // The words -----------------------------------------------------------------
    private func words(_ name:String,_ text:String)->some View {
        VStack(alignment:.leading,spacing:10) {
            Text(name).font(.story(30)).fixedSize(horizontal:false,vertical:true).accessibilityIdentifier("engineTitle")
            Text(text).font(.system(size:24)).lineSpacing(3).fixedSize(horizontal:false,vertical:true)
        }.frame(maxWidth:.infinity,minHeight:290,alignment:.topLeading).padding(18).background(Color.tint,in:RoundedRectangle(cornerRadius:14))
    }
    @ViewBuilder private var tour:some View {
        words(tr(step.name),tr(step.text))
        HStack(spacing:10) {
            IconButton(title:tr("Previous step","Voriger Schritt"),icon:"chevron.left") {model.manual(model.step-1)}.disabled(model.step==0)
            Button {model.guide()} label: {Label(model.guided ? tr("Pause tour","Rundgang anhalten"):tr("Play tour","Rundgang abspielen"),systemImage:model.guided ? "pause.fill":"play.fill").frame(maxWidth:.infinity)}
                .buttonStyle(.tv(.prominent)).focused($focused,equals:"guide").accessibilityIdentifier("engineGuide")
            IconButton(title:tr("Next step","Nächster Schritt"),icon:"chevron.right") {model.manual(model.step+1)}.disabled(model.step==engine.tour.count-1).accessibilityIdentifier("engineNext")
        }.focusSection()
        ScrollViewReader { scroll in
            ScrollView {
                LazyVStack(spacing:4) {
                    ForEach(Array(engine.tour.enumerated()),id:\.offset) { i,step in
                        Button {model.manual(i)} label: {Text(tr(step.name)).frame(maxWidth:.infinity,alignment:.leading)}
                            .buttonStyle(.tv(.row,on:i==model.step)).id(i).accessibilityIdentifier("engineStep \(i)")
                    }
                }.padding(.bottom,60).padding(.horizontal,4)
            }.focusSection()
            .onChange(of:model.step) {if focused != nil {withAnimation {scroll.scrollTo(model.step,anchor:.center)}}}
        }
    }
    @ViewBuilder private var parts:some View {
        if let part=model.part {words(tr(part.name),tr(part.text))}
        else {words(tr("All parts","Alle Teile"),tr("Choose a part. The drawing shows where it is, and the text tells what it does.","Wählen Sie ein Teil. Die Zeichnung zeigt, wo es ist, und der Text erklärt, was es tut."))}
        ScrollView {
            LazyVStack(spacing:4) {
                ForEach(Array(engine.parts.enumerated()),id:\.element.id) { i,part in
                    Button {model.pick(part.id)} label: {
                        HStack(spacing:14) {
                            Text(verbatim:String(i+1)).font(.system(size:19,weight:.semibold)).monospacedDigit().frame(width:38,height:38).overlay {Circle().stroke(lineWidth:2)}
                            Text(tr(part.name))
                            Spacer(minLength:0)
                        }
                    }.buttonStyle(.tv(.row,on:model.picked==part.id)).accessibilityIdentifier("enginePart "+part.id)
                }
            }.padding(.bottom,60).padding(.horizontal,4)
        }.focusSection()
    }
    private var gauges:some View {
        ScrollView {
            VStack(alignment:.leading,spacing:12) {
                Reading {
                    ForEach(Array(engine.gauges.enumerated()),id:\.offset) { i,gauge in
                        HStack(alignment:.firstTextBaseline) {
                            Text(tr(gauge.name)).foregroundStyle(Color.quiet)
                            Spacer(minLength:12)
                            Text(model.gauges.indices.contains(i) ? tr.number(model.gauges[i],digits:gauge.digits):"").font(.system(size:28,weight:.semibold)).monospacedDigit()
                            Text(tr(gauge.unit)).font(.system(size:20)).foregroundStyle(Color.quiet)
                        }.accessibilityElement(children:.combine)
                    }
                }.accessibilityIdentifier("engineGauges")
                Heading(text:tr("Diagram","Diagramm"))
                EngineChart(model:model,chart:engine.chart,tr:tr).frame(height:290)
                Reading {Text(tr(engine.chart.about)).foregroundStyle(Color.quiet)}
            }.padding(.bottom,60)
        }.focusSection()
    }
    private var more:some View {
        ScrollView {
            VStack(alignment:.leading,spacing:12) {
                Reading {Text(tr(engine.intro))}
                NavigationLink(value:Destination.table(.init(kind:"invention",id:engine.model))) {Label(tr("View in 3D","In 3D ansehen"),systemImage:"cube")}.buttonStyle(.tv(.prominent)).accessibilityIdentifier("engineModel")
                Button(action:invention) {Label(tr("About the invention","Zur Erfindung"),systemImage:"lightbulb")}.buttonStyle(.tv).accessibilityIdentifier("engineInvention")
                if let drawing {Button(action:drawing) {Label(tr(engine.more),systemImage:"compass.drawing")}.buttonStyle(.tv).accessibilityIdentifier("engineDrawing")}
                Button(action:map) {Label(tr("Show on the map","Auf der Karte zeigen"),systemImage:"mappin.and.ellipse")}.buttonStyle(.tv)
                Reading {
                    Text(tr(engine.note))
                    Text(tr("Sources: ","Quellen: ")+engine.sources.joined(separator:" · "))
                }.font(.system(size:21)).foregroundStyle(Color.quiet)
            }.padding(.bottom,60)
        }.focusSection()
    }
}

/// A canvas that paints again for each picture. The painter itself stays the same while the engine moves, and SwiftUI may then keep the old picture,
/// so the number of the picture is part of what it compares and is read while it paints.
private struct EngineCanvas: View {
    let frame:Int
    let paint:(inout GraphicsContext,CGSize)->Void
    var body: some View {
        Canvas(opaque:false,rendersAsynchronously:false) { [frame] ctx,size in
            // Never true. It keeps the number in the painter.
            guard frame>=0 else {return}
            paint(&ctx,size)
        }
    }
}
/// Draws the engine as it stands, with numbers that keep their size.
private struct EngineSheet: View {
    let model:EngineModel
    let drawing:EngineDrawing
    /// Room at the lower edge that the text covers.
    let foot:Double
    var body: some View {
        EngineCanvas(frame:model.frame) { ctx,size in
            let view=model.view,k=model.cover ? max(size.width/view[2],size.height/model.engine.cut[3]):min(size.width/view[2],(size.height-foot)/(view[2]*565/960)),focus=model.cover ? []:model.focus
            let turn=CGAffineTransform(translationX:size.width/2,y:(size.height-foot)/2).scaledBy(x:k,y:k).translatedBy(x:-view[0],y:-view[1])
            var sheet=ctx
            sheet.concatenate(turn)
            drawing.draw(&sheet,focus:focus)
            guard model.numbers,!model.cover,let signs=model.now?.signs else {return}
            let accent=Color(hex:"#116654"),r=17.0
            for (i,part) in model.engine.parts.enumerated() where signs.indices.contains(i) && signs[i].count==2 {
                let at=CGPoint(x:signs[i][0],y:signs[i][1]).applying(turn),on=focus.contains(part.id),circle=Path(ellipseIn:CGRect(x:at.x-r,y:at.y-r,width:2*r,height:2*r))
                var mark=ctx
                mark.opacity=focus.isEmpty || on ? 1:0.35
                mark.fill(circle,with:.color(on ? accent:.white));mark.stroke(circle,with:.color(accent),lineWidth:2.5)
                mark.draw(Text(verbatim:String(i+1)).font(.system(size:19,weight:.semibold)).foregroundStyle(on ? .white:accent),at:at)
            }
        }.accessibilityHidden(true)
    }
}
/// An engine that runs in a small picture, as on the start page of the website. The picture stays until the drawing is ready, and rests out of view.
struct EngineCover: View {
    let engine:EngineData.Engine
    let seen:Bool
    @State private var model:EngineModel
    @State private var clock=FrameClock()
    @State private var skipped=0.0
    init(engine:EngineData.Engine,seen:Bool) {self.engine=engine;self.seen=seen;_model=State(initialValue:EngineModel(engine,cover:true))}
    var body: some View {
        ZStack {
            if let drawing=model.drawing {
                Color(hex:"#f8f4ea")
                EngineSheet(model:model,drawing:drawing,foot:0)
            }else {DrawingImage(file:engine.picture,size:700,ground:.clear)}
        }
        .task(id:seen) {
            clock.stop()
            guard seen,!UIAccessibility.isReduceMotionEnabled else {return}
            if model.drawing==nil {await model.open(Lang(de:false))}
            guard !Task.isCancelled else {return}
            // Thirty pictures a second are enough at this size.
            clock.tick={ dt in
                skipped+=dt
                if skipped>0.03 {model.run(skipped);skipped=0}
            }
            clock.start()
        }
        .onDisappear {clock.stop()}
    }
}
/// The diagram of an indicator: pressure in the cylinder against the place of the piston.
private struct EngineChart: View {
    let model:EngineModel
    let chart:EngineData.Chart
    let tr:Lang
    var body: some View {
        EngineCanvas(frame:model.frame) { ctx,size in
            let left=52.0,right=size.width-8,top=16.0,foot=size.height-40,hot=Color(hex:"#b23c12"),pale=Color(hex:"#ee8650")
            func place(_ p:[Double])->CGPoint {CGPoint(x:left+p[0]*(right-left),y:foot-p[1]/chart.highest*(foot-top))}
            func line(_ points:[[Double]])->Path {Path { path in path.addLines(points.map(place)) }}
            func write(_ words:String,_ at:CGPoint,_ anchor:UnitPoint) {ctx.draw(Text(words).font(.system(size:19)).foregroundStyle(Color.quiet),at:at,anchor:anchor)}
            ctx.stroke(Path { p in p.addLines([CGPoint(x:left,y:top-10),CGPoint(x:left,y:foot),CGPoint(x:right,y:foot)]) },with:.color(Color.quiet.opacity(0.6)),lineWidth:2)
            for mark in chart.marks {
                let y=place([0,mark.at]).y
                if let words=mark.line {
                    ctx.stroke(Path { p in p.move(to:CGPoint(x:left,y:y));p.addLine(to:CGPoint(x:right,y:y)) },with:.color(.quiet),style:StrokeStyle(lineWidth:1.5,dash:[6,6]))
                    write(tr(words),CGPoint(x:right,y:y-3),.bottomTrailing)
                }
                if !mark.name.isEmpty {write(mark.name,CGPoint(x:left-8,y:y),.trailing)}
            }
            write(chart.unit,CGPoint(x:0,y:top-14),.topLeading)
            write(tr(chart.words[0]),CGPoint(x:left,y:foot+8),.topLeading);write(tr(chart.words[1]),CGPoint(x:right,y:foot+8),.topTrailing)
            var loop=line(model.loop)
            var area=loop
            if chart.open,let from=model.loop.first,let to=model.loop.last {area.addLine(to:place([to[0],0]));area.addLine(to:place([from[0],0]))}
            else {loop.closeSubpath()}
            area.closeSubpath()
            ctx.fill(area,with:.color(pale.opacity(0.2)));ctx.stroke(loop,with:.color(pale.opacity(0.55)),lineWidth:2.5)
            guard let now=model.now else {return}
            ctx.stroke(line(now.trace),with:.color(hot),style:StrokeStyle(lineWidth:4,lineJoin:.round))
            let dot=place(now.at)
            ctx.fill(Path(ellipseIn:CGRect(x:dot.x-7,y:dot.y-7,width:14,height:14)),with:.color(hot))
        }.accessibilityElement().accessibilityLabel(tr("Diagram","Diagramm")).accessibilityIdentifier("engineChart")
    }
}
