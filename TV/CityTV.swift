import SwiftUI

/// An ancient city in 3D: its buildings, houses and streets through its periods.
struct CityTV: View {
    @State private var scene:CityScene?
    @State private var full=false
    @State private var tab=0
    @Environment(\.tale) private var tale
    @AppStorage("languageDE") private var de=Lang.preferred
    private var tr:Lang {Lang(de:de)}
    private let id:String
    /// The year and the place to begin with.
    private let year,sight:Int?
    init(_ id:String,year:Int?=nil,sight:Int?=nil) {self.id=id;self.year=year;self.sight=sight}

    var body: some View {
        Workspace(full:full || tale != nil) {
            VStack(alignment:.leading,spacing:14) {
                PageTitle(title:scene.map { tr($0.plan.name)+" · 3D" } ?? "3D",note:scene.map { Self.dated($0.now.year,tr)+" · "+tr($0.now.name) } ?? "",tr:tr)
                HStack(spacing:10) {
                    ForEach(Array([tr("Periods","Zeiten"),tr("Places","Orte"),tr("View","Ansicht"),"Info"].enumerated()),id:\.offset) { i,name in
                        Button(name) {tab=i}.buttonStyle(.tv(on:tab==i))
                    }
                }
                if let scene {
                    switch tab {
                    case 1: CitySights(scene:scene,tr:tr)
                    case 2: CitySettings(scene:scene,tr:tr) {full=true}
                    case 3: CityInfo(plan:scene.plan,tr:tr)
                    default: CityPeriods(scene:scene,tr:tr)
                    }
                }else {Text(tr("City unavailable","Stadt nicht verfügbar"))}
            }
        } stage: {
            CityField(scene:scene,crosshair:full && scene?.playing==false,tr:tr)
                .overlay(alignment:.topTrailing) {
                    if let scene,let i=scene.selected,let row=scene.row(i) {CityCard(scene:scene,item:scene.plan.items[i],row:row,interactive:!full,tr:tr).padding(28).padding(.top,full ? 30:0)}
                }
                .overlay(alignment:.bottom) {
                    if full,let scene {Hint(text:scene.playing ? tr(scene.plan.name)+" "+tr("around","um")+" "+Self.dated(scene.now.year,tr)+" · "+tr(scene.now.name):hint)}
                }
                .mapRemote(full) { x,y in
                    // Close to the ground the arrows move, from afar they turn the city.
                    scene?.nudge(x,y)
                } select: {
                    guard let scene,!scene.pick() else {return}
                    if scene.closest {scene.reset()} else {scene.zoom(by:1.7)}
                } hold: {scene?.zoom(by:1/1.7)} exit: {
                    if scene?.selected != nil {scene?.select(nil)} else {full=false}
                }
        } dock: {
            if let scene {CityDock(scene:scene,tr:tr)}
        }
        .onFrame(full:full,turns:true) { dt,input in
            if input.toggleFull {full.toggle()}
            scene?.tick(dt,input)
        }
        .onAppear {
            let new=scene==nil
            if new {scene=CityScene(id)}
            scene?.open()
            if new,let scene {
                if let year,let i=scene.plan.periods.firstIndex(where:{ $0.year==year }) {scene.choose(i)}
                if let sight,scene.plan.sights.indices.contains(sight) {scene.look(scene.plan.sights[sight])}
            }
            if let plan=scene?.plan {Music.shared.set(Music.Scene(area:["rome":"R","athens":"G"][plan.id] ?? "U",from:plan.periods[0].year,to:plan.periods.last!.year))}
            #if DEBUG
            // Checks can open a moment directly, for example with -phase 3 -sight 2 -play YES -full YES.
            let check=UserDefaults.standard
            if check.object(forKey:"phase") != nil {scene?.choose(check.integer(forKey:"phase"))}
            if check.object(forKey:"sight") != nil,let scene {scene.look(scene.plan.sights[check.integer(forKey:"sight")])}
            if check.bool(forKey:"play") {scene?.toggle()}
            if check.bool(forKey:"full") {full=true}
            #endif
        }
        .onChange(of:tale,initial:true) { _,next in if let next,next.kind=="city",let year=next.years?.first {scene?.tell(year,next.place)} }
        .onDisappear {scene?.close()}
        .onPlayPauseCommand {scene?.toggle()}
    }
    static func dated(_ year:Int,_ tr:Lang)->String {year<0 ? "\(-year)"+tr(" BCE"," v. Chr."):"\(year)"+tr(" CE"," n. Chr.")}
    private var hint:String {
        GamePads.shared.connected ?
            tr("Right stick moves · Left stick turns · Triggers zoom · A selects · Y closes","Rechter Stick bewegt · Linker Stick dreht · Trigger zoomen · A wählt aus · Y schließt"):
            tr("Arrows move · Select a building or go closer · Hold to go back · Play to start","Pfeile bewegen · Bauwerk wählen oder näher heran · Halten geht zurück · Play startet")
    }
}

private struct CityField: View {
    let scene:CityScene?
    let crosshair:Bool
    let tr:Lang
    var body: some View {
        ZStack {
            Color(hex:scene?.plan.haze ?? "#d5dfe2")
            if let scene {
                let frame=scene.frame
                CityPicture(scene:scene,frame:frame).opacity(scene.stage==nil ? 0:1)
                Canvas { ctx,size in
                    if frame>0,scene.names {names(&ctx,size,scene)}
                    if crosshair {drawCrosshair(&ctx,size)}
                }.accessibilityHidden(true)
                if scene.failed {Text(tr("The 3D view could not be opened.","Die 3D-Ansicht ließ sich nicht öffnen."))}
                else if scene.stage==nil {
                    VStack(spacing:20) {ProgressView();Text(tr("Building the city…","Die Stadt entsteht …")).font(.copy)}
                }
            }
        }
    }
    private func names(_ ctx:inout GraphicsContext,_ size:CGSize,_ scene:CityScene) {
        var boxes:[CGRect]=[],said:Set<String>=[]
        for m in scene.marks(tr) {
            if boxes.count>28 {break}
            guard !said.contains(m.text) else {continue}
            let light=scene.plan.light==true,stream=m.look==4,district=m.look==2,font=Font.system(size:stream ? 30:district ? 23:21,weight:stream ? .bold:.semibold,design:light ? .default:.serif)
            let name=stream ? Text(m.text).font(font).italic().kerning(9):district && !light ? Text(m.text).font(font).italic():Text(m.text).font(font)
            let s=ctx.resolve(name).measure(in:CGSize(width:500,height:60)),at=CGPoint(x:m.at.x,y:m.at.y-m.up)
            let box=CGRect(x:at.x-s.width/2-6,y:at.y-s.height/2+2,width:s.width+12,height:s.height-4)
            guard box.minX>4,box.maxX<size.width-4,box.minY>8,box.maxY<size.height-4,!boxes.contains(where:{ $0.intersects(box) }) else {continue}
            boxes.append(box);said.insert(m.text)
            ctx.opacity=m.seen
            if m.up>0,!light {ctx.stroke(Path { $0.move(to:CGPoint(x:at.x,y:at.y+s.height/2-3));$0.addLine(to:m.at) },with:.color(Color(hex:"#33211a").opacity(0.6)),lineWidth:1.5)}
            for (dx,dy) in [(-2.0,0.0),(2,0),(0,-2),(0,2),(1.4,1.4),(-1.4,-1.4),(1.4,-1.4),(-1.4,1.4)] {ctx.draw(name.foregroundStyle(light ? Color(hex:"#1d1a12").opacity(0.6):Color(hex:"#fdf8eb").opacity(0.75)),at:CGPoint(x:at.x+dx,y:at.y+dy))}
            if light {ctx.draw(name.foregroundStyle(Color(hex:m.look==3 ? "#8ff0dc":m.look==1 ? "#ffe08a":"#ffffff")),at:at);continue}
            ctx.draw(name.foregroundStyle(Color(hex:m.look==3 ? "#0b5c52":m.look==1 ? "#9a3412":district ? "#5b3416":"#2b1c14")),at:at)
        }
    }
}

private struct CityPeriods: View {
    let scene:CityScene
    let tr:Lang
    var body: some View {
        ScrollView {
            LazyVStack(alignment:.leading,spacing:6) {
                ForEach(scene.plan.periods.indices,id:\.self) { i in
                    let p=scene.plan.periods[i]
                    Button {scene.choose(i)} label: {
                        HStack(alignment:.firstTextBaseline,spacing:16) {
                            Text(CityTV.dated(p.year,tr)).font(.small).monospacedDigit().frame(width:140,alignment:.leading).opacity(0.75)
                            Text(tr(p.name))
                            Spacer(minLength:0)
                        }
                    }.buttonStyle(.tv(.row,on:scene.period==i))
                }
            }.padding(.vertical,8).padding(.horizontal,14).padding(.bottom,60)
        }.padding(.horizontal,-14)
    }
}

private struct CitySights: View {
    let scene:CityScene
    let tr:Lang
    var body: some View {
        ScrollView {
            LazyVStack(alignment:.leading,spacing:6) {
                ForEach(scene.plan.sights.indices,id:\.self) { i in
                    Button(tr(scene.plan.sights[i].name)) {scene.look(scene.plan.sights[i])}.buttonStyle(.tv(.row))
                }
            }.padding(.vertical,8).padding(.horizontal,14).padding(.bottom,60)
        }.padding(.horizontal,-14)
    }
}

private struct CitySettings: View {
    @Bindable var scene:CityScene
    let tr:Lang
    let start:()->Void
    @AppStorage("languageDE") private var de=Lang.preferred
    var body: some View {
        ScrollView {
            VStack(alignment:.leading,spacing:12) {
                Button(action:start) {Label(tr("Full screen","Vollbild"),systemImage:"arrow.up.left.and.arrow.down.right")}.buttonStyle(.tv)
                Switch(title:tr("Names","Namen"),on:$scene.names)
                HStack(spacing:12) {
                    IconButton(title:tr("Zoom in","Vergrößern"),icon:"plus") {scene.zoom(by:1.5)}
                    IconButton(title:tr("Zoom out","Verkleinern"),icon:"minus") {scene.zoom(by:1/1.5)}
                    IconButton(title:tr("Turn left","Nach links drehen"),icon:"rotate.left") {scene.turn(-25,0)}
                    IconButton(title:tr("Turn right","Nach rechts drehen"),icon:"rotate.right") {scene.turn(25,0)}
                }.padding(.top,6)
                HStack(spacing:12) {
                    IconButton(title:tr("Look from higher up","Von weiter oben"),icon:"arrow.up.to.line") {scene.turn(0,-0.15)}
                    IconButton(title:tr("Look from lower down","Von weiter unten"),icon:"arrow.down.to.line") {scene.turn(0,0.15)}
                    IconButton(title:tr("Reset view","Ansicht zurücksetzen"),icon:"arrow.counterclockwise") {scene.reset()}
                }
                Heading(text:tr("Language","Sprache"))
                Button(de ? "English":"Deutsch") {de.toggle()}.buttonStyle(.tv)
            }.padding(.vertical,8).padding(.horizontal,14).padding(.bottom,60)
        }.padding(.horizontal,-14)
    }
}

private struct CityInfo: View {
    let plan:CityPlan
    let tr:Lang
    var body: some View {
        ScrollView {
            VStack(alignment:.leading,spacing:8) {
                let text=plan.about[tr.de ? 1:0]
                ForEach(text.indices,id:\.self) { i in Reading {i==0 ? Text(text[i]).font(.label):Text(text[i])} }
                Reading {Text((plan.credit+["© OpenStreetMap contributors (ODbL)"]).joined(separator:" · "))}
                Reading {Text("Copernicus GLO-30 · © DLR e.V. 2010–2014, © Airbus Defence and Space GmbH 2014–2018, provided under COPERNICUS by the European Union and ESA. All rights reserved.")}
            }.padding(.vertical,8).padding(.horizontal,14).padding(.bottom,60)
        }.padding(.horizontal,-14)
    }
}

private struct CityCard: View {
    let scene:CityScene
    let item:CityPlan.Item
    let row:CityPlan.Row
    let interactive:Bool
    let tr:Lang
    var body: some View {
        Card(tone:.accent) {
            Text(tr(item.name)).font(.story(32))
            VStack(alignment:.leading,spacing:8) {
                if let dates=item.dates {Text(tr(dates)).fontWeight(.semibold)}
                if let text=item.text {Text(tr(text))}
                if let height=row.height {
                    let metres=height.formatted(.number.precision(.fractionLength(0...1)).locale(Locale(identifier:tr.de ? "de":"en")))
                    if let s=row.source {Text(tr("About \(metres) m high","Etwa \(metres) m hoch")+" · "+scene.plan.sources[s][0])}
                    else {Text(tr("About \(metres) m high, estimated","Etwa \(metres) m hoch, geschätzt"))}
                }
            }.font(.small).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)
            if interactive {
                HStack {
                    Button(tr("Go there","Hingehen")) {scene.look(item:row.item)}.buttonStyle(.tv)
                    Spacer()
                    IconButton(title:tr("Close","Schließen"),icon:"xmark") {scene.select(nil)}
                }
            }
        }.frame(width:500).focusSection()
    }
}

private struct CityDock: View {
    let scene:CityScene
    let tr:Lang
    var body: some View {
        let last=scene.plan.periods.count-1
        VStack(alignment:.leading,spacing:14) {
            HStack(spacing:14) {
                IconButton(title:tr("Previous period","Vorherige Zeit"),icon:"backward.end.fill") {scene.step(-1)}
                Button {scene.toggle()} label: {Image(systemName:scene.playing ? "pause.fill":scene.period==last ? "arrow.counterclockwise":"play.fill").frame(width:44)}
                    .buttonStyle(.tv(.prominent)).accessibilityLabel(scene.playing ? "Pause":tr("Play the development","Entwicklung abspielen"))
                IconButton(title:tr("Next period","Nächste Zeit"),icon:"forward.end.fill") {scene.step(1)}
                ModelSoundButton(kind:"city",id:scene.plan.id,tr:tr)
                ProgressView(value:Double(scene.period),total:Double(max(1,last))).tint(.accent)
                Text("\(scene.period+1) / \(last+1)").font(.small).monospacedDigit()
            }
            Text(tr(scene.plan.name)+" "+tr("around","um")+" "+CityTV.dated(scene.now.year,tr)+" · "+tr(scene.now.name)).font(.story(32)).lineLimit(1).minimumScaleFactor(0.7)
        }
    }
}
