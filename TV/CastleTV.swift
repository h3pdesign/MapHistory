import SwiftUI

/// A castle in 3D: its building stages, sights and cuts, and its story.
struct CastleTV: View {
    @State private var scene:CastleScene?
    @State private var full=false
    @State private var tab=0
    @AppStorage("languageDE") private var de=Lang.preferred
    private var tr:Lang {Lang(de:de)}
    private let id:String
    /// The part that the museum of castles sent us to.
    private let part:String?
    init(_ id:String,part:String?=nil) {self.id=id;self.part=part}

    var body: some View {
        Workspace(full:full) {
            VStack(alignment:.leading,spacing:14) {
                PageTitle(title:scene.map { tr($0.plan.name) } ?? "3D",note:scene.map { note($0) } ?? "",tr:tr)
                HStack(spacing:10) {
                    ForEach(Array([tr("Sights","Umsehen"),tr("View","Ansicht"),tr("Story","Geschichte")].enumerated()),id:\.offset) { i,name in
                        Button(name) {tab=i}.buttonStyle(.tv(on:tab==i))
                    }
                }
                if let scene {
                    switch tab {
                    case 1: CastleSettings(scene:scene,tr:tr) {full=true}
                    case 2: CastleStory(plan:scene.plan,stage:scene.stage,tr:tr)
                    default: CastleSights(scene:scene,tr:tr)
                    }
                }else {Text(tr("Castle unavailable","Burg nicht verfügbar"))}
            }
        } stage: {
            CastleField(scene:scene,crosshair:full && scene?.turning==false,tr:tr)
                .overlay(alignment:.topTrailing) {
                    if let scene,let i=scene.chosen,let item=scene.model?.items[i] {CastleCard(scene:scene,item:item,interactive:!full,tr:tr).padding(28).padding(.top,full ? 30:0)}
                    else if let part=scene?.part {
                        Card {
                            Text(tr(part.name)).font(.story(32)).accessibilityIdentifier("castlePart")
                            Text(tr(part.text)).font(.small).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)
                        }.frame(width:500).padding(28).padding(.top,full ? 30:0)
                    }
                }
                .overlay(alignment:.bottom) {if full {Hint(text:hint)}}
                .mapRemote(full) { x,y in scene?.turn(x*18,-y*8) } select: {
                    guard let scene,!scene.pick() else {return}
                    if scene.closest {scene.reset()} else {scene.zoom(by:1.6)}
                } hold: {scene?.zoom(by:1/1.6)} exit: {
                    // Beside the picture, the card of a palace leads to its page.
                    if let scene,let i=scene.chosen {if scene.model?.items[i].castle==nil {scene.select(nil)} else {full=false}} else {full=false}
                }
        } dock: {
            if let scene {CastleDock(scene:scene,tr:tr)}
        }
        .onFrame(full:full,turns:true) { dt,input in
            if input.toggleFull {full.toggle()}
            scene?.tick(dt,input)
        }
        .onAppear {
            if scene==nil {scene=CastleScene(id);if let part {scene?.show(part:part)}}
            scene?.open()
            if let plan=scene?.plan {Music.shared.set(Music.Scene(area:"U",from:plan.years[0],to:plan.years.last!))}
            #if DEBUG
            // Checks can open a view directly, for example with -sight 2 -year 1260 -cut 0 -names YES -full YES.
            let check=UserDefaults.standard
            if check.object(forKey:"year") != nil {scene?.choose(check.integer(forKey:"year"))}
            if check.object(forKey:"sight") != nil {scene?.look(check.integer(forKey:"sight"))}
            if check.object(forKey:"cut") != nil,let scene {scene.open(scene.plan.cuts[check.integer(forKey:"cut")])}
            if check.bool(forKey:"names") {scene?.names=true}
            if check.bool(forKey:"turn") {scene?.turning=true}
            if check.object(forKey:"tab") != nil {tab=check.integer(forKey:"tab")}
            if check.bool(forKey:"full") {full=true}
            #endif
        }
        .onDisappear {scene?.turning=false}
        .onPlayPauseCommand {scene?.turning.toggle()}
    }
    private func note(_ scene:CastleScene)->String {
        let plan=scene.plan
        return tr(plan.place)+" · "+(plan.stages.count>1 ? "\(tr.when(scene.stage)) · "+tr(scene.stage.name):plan.years[0]==plan.years.last! ? "\(plan.years[0])":"\(plan.years[0])–\(plan.years.last!)")
    }
    private var hint:String {
        GamePads.shared.connected ?
            tr("Left stick turns · Right stick moves · Triggers zoom · A selects · Y closes","Linker Stick dreht · Rechter Stick bewegt · Trigger zoomen · A wählt aus · Y schließt"):
            tr("Arrows turn · Select a part or go closer · Hold to go back · Play to turn by itself","Pfeile drehen · Teil wählen oder näher heran · Halten geht zurück · Play dreht von selbst")
    }
}

private struct CastleField: View {
    let scene:CastleScene?
    let crosshair:Bool
    let tr:Lang
    @State private var cover:UIImage?
    var body: some View {
        ZStack {
            Color(hex:scene?.plan.air[1] ?? "#dfe3dd")
            if let scene {
                let frame=scene.frame,ready=scene.model != nil && frame>0
                if !ready,let cover {Image(uiImage:cover).resizable().scaledToFill().frame(minWidth:0,minHeight:0).blur(radius:6)}
                CastlePicture(scene:scene,frame:frame).opacity(ready ? 1:0)
                Canvas { ctx,size in
                    if frame>0,scene.names {names(&ctx,size,scene)}
                    if crosshair,ready {drawCrosshair(&ctx,size)}
                }.accessibilityHidden(true)
                if scene.failed {Card {Text(tr("The castle could not be built.","Die Burg ließ sich nicht bauen."))}}
                else if !ready {
                    Card {HStack(spacing:20) {ProgressView();Text(tr("The castle is being built…","Die Burg wird gebaut …")).font(.copy)}}
                }
            }
        }
        .task(id:scene?.plan.id) {
            guard let file=scene?.plan.picture else {return}
            cover=await Task.detached {CollectionFiles.image(file,limit:960)}.value
        }
    }
    /// The nearest name wins where two would touch.
    private func names(_ ctx:inout GraphicsContext,_ size:CGSize,_ scene:CastleScene) {
        var boxes:[CGRect]=[]
        for m in scene.marks(tr) {
            let name=ctx.resolve(Text(m.text).font(.custom("HelveticaNeue-Light",fixedSize:19)).foregroundStyle(m.item==scene.chosen ? Color.white:Color.black)),s=name.measure(in:CGSize(width:500,height:60))
            let box=CGRect(x:m.at.x-s.width/2-14,y:m.at.y-s.height-14,width:s.width+28,height:s.height+10)
            guard box.minX>4,box.maxX<size.width-4,box.minY>8,box.maxY<size.height-8,!boxes.contains(where:{ $0.insetBy(dx:-4,dy:-4).intersects(box) }) else {continue}
            boxes.append(box)
            ctx.fill(Path(roundedRect:box,cornerRadius:box.height/2),with:.color(m.item==scene.chosen ? .accent:.white.opacity(0.84)))
            ctx.draw(name,at:CGPoint(x:box.midX,y:box.midY))
        }
    }
}

private struct CastleSights: View {
    let scene:CastleScene
    let tr:Lang
    var body: some View {
        ScrollView {
            // Not lazy: a lazy stack would mix up the sights and the cuts, which are both counted from 0.
            VStack(alignment:.leading,spacing:6) {
                let plan=scene.plan
                if plan.stages.count>1 {
                    Heading(text:tr("Building stages","Bauphasen"))
                    ForEach(plan.stages,id:\.year) { s in
                        Button {scene.choose(s.year)} label: {
                            HStack(alignment:.firstTextBaseline,spacing:16) {
                                Text(tr.when(s)).font(.small).monospacedDigit().frame(width:s.when==nil ? 70:170,alignment:.leading).opacity(0.75)
                                Text(tr(s.name))
                                Spacer(minLength:0)
                            }
                        }.buttonStyle(.tv(.row,on:scene.year==s.year))
                    }
                }
                Heading(text:tr("Look around","Umsehen"))
                Button {scene.reset()} label: {row(tr(plan.all))}.buttonStyle(.tv(.row))
                ForEach(plan.sights.indices,id:\.self) { i in
                    Button {scene.look(i)} label: {row(tr(plan.sights[i].name))}.buttonStyle(.tv(.row,on:scene.sight==i))
                }
                if !plan.cuts.isEmpty {
                    Heading(text:tr("Cut open","Aufgeschnitten"))
                    ForEach(plan.cuts.indices,id:\.self) { i in
                        let on=scene.cut?.name==plan.cuts[i].name
                        Button {scene.open(on ? nil:plan.cuts[i])} label: {row(tr(plan.cuts[i].name))}.buttonStyle(.tv(.row,on:on))
                    }
                }
            }.padding(.vertical,8).padding(.horizontal,14).padding(.bottom,60)
        }.padding(.horizontal,-14)
    }
    private func row(_ name:String)->some View {Text(name).frame(maxWidth:.infinity,alignment:.leading)}
}

private struct CastleSettings: View {
    @Bindable var scene:CastleScene
    let tr:Lang
    let start:()->Void
    @AppStorage("languageDE") private var de=Lang.preferred
    var body: some View {
        ScrollView {
            VStack(alignment:.leading,spacing:12) {
                Button(action:start) {Label(tr("Full screen","Vollbild"),systemImage:"arrow.up.left.and.arrow.down.right")}.buttonStyle(.tv)
                Switch(title:tr("Names","Namen"),on:$scene.names)
                Switch(title:tr("Turn by itself","Von selbst drehen"),on:$scene.turning)
                HStack(spacing:12) {
                    IconButton(title:tr("Zoom in","Vergrößern"),icon:"plus") {scene.zoom(by:1.4)}
                    IconButton(title:tr("Zoom out","Verkleinern"),icon:"minus") {scene.zoom(by:1/1.4)}
                    IconButton(title:tr("Turn left","Nach links drehen"),icon:"rotate.left") {scene.turn(-25,0)}
                    IconButton(title:tr("Turn right","Nach rechts drehen"),icon:"rotate.right") {scene.turn(25,0)}
                }.padding(.top,6)
                HStack(spacing:12) {
                    IconButton(title:tr("Look from higher up","Von weiter oben"),icon:"arrow.up.to.line") {scene.turn(0,9)}
                    IconButton(title:tr("Look from lower down","Von weiter unten"),icon:"arrow.down.to.line") {scene.turn(0,-9)}
                    IconButton(title:tr("Reset view","Ansicht zurücksetzen"),icon:"arrow.counterclockwise") {scene.reset()}
                }
                if scene.cut != nil {
                    Heading(text:tr("Place of the cut","Lage des Schnitts"))
                    HStack(spacing:12) {
                        IconButton(title:tr("Move the cut back","Schnitt zurück"),icon:"chevron.left") {scene.move(cut:-scene.plan.reach*0.02)}
                        IconButton(title:tr("Move the cut on","Schnitt vor"),icon:"chevron.right") {scene.move(cut:scene.plan.reach*0.02)}
                        Button(tr("Close","Schließen")) {scene.open(nil)}.buttonStyle(.tv)
                    }
                }
                Heading(text:tr("Language","Sprache"))
                Button(de ? "English":"Deutsch") {de.toggle()}.buttonStyle(.tv)
            }.padding(.vertical,8).padding(.horizontal,14).padding(.bottom,60)
        }.padding(.horizontal,-14)
    }
}

private struct CastleStory: View {
    let plan:CastlePlan
    let stage:CastlePlan.Stage
    let tr:Lang
    var body: some View {
        ScrollView {
            LazyVStack(alignment:.leading,spacing:8) {
                Reading {Text(tr(plan.text)).font(.label)}
                Reading {Text("\(tr.when(stage)) · "+tr(stage.name)).fontWeight(.semibold);Text(tr(stage.text))}
                ForEach(plan.story.indices,id:\.self) { i in Reading {Text(tr(plan.story[i]))} }
                CountryMap(id:plan.id,de:tr.de)
                NavigationLink(value:plan.onMap) {Label(plan.map.plan ? tr("Ground plan on the map","Grundriss auf der Karte"):tr("Show on the map","Auf der Karte zeigen"),systemImage:plan.map.plan ? "square.dashed":"mappin.and.ellipse").frame(maxWidth:.infinity,alignment:.leading)}
                    .buttonStyle(.tv(.row)).accessibilityIdentifier("groundPlan")
                Heading(text:tr("How exact is this?","Wie genau ist das?"))
                Reading {
                    Text(tr(plan.about))
                    Text(tr("The land further away follows the Copernicus elevation model. Its fields and trees are only indicated.","Das Gelände weiter draußen folgt dem Höhenmodell Copernicus. Felder und Bäume sind dort nur angedeutet."))
                }
                Reading {Text((plan.sources.map { tr($0) }+["Copernicus GLO-30 · © DLR e.V. 2010–2014, © Airbus Defence and Space GmbH 2014–2018, provided under COPERNICUS by the European Union and ESA. All rights reserved."]).joined(separator:" · "))}
                let same=CastlePlan.all.filter { c in c.id != plan.id && (plan.region==true ? c.within==plan.id:plan.within != nil && (c.within==plan.within || c.id==plan.within)) }.sorted { $0.region==true && $1.region != true }
                if !same.isEmpty {
                    Heading(text:tr("In the same landscape","In derselben Landschaft"))
                    ForEach(same) { c in NavigationLink(value:Destination.castle(c.id)) {Text(tr(c.name)).frame(maxWidth:.infinity,alignment:.leading)}.buttonStyle(.tv(.row)).accessibilityIdentifier("same "+c.id) }
                }
                Heading(text:tr("More castles in 3D","Weitere Burgen in 3D"))
                let near=CastlePlan.all.filter { c in c.id != plan.id && c.place==plan.place && !same.contains { $0.id==c.id } },others=near+CastlePlan.all.filter { c in c.id != plan.id && !near.contains { $0.id==c.id } && !same.contains { $0.id==c.id } }
                ForEach(others.prefix(5)) { c in NavigationLink(value:Destination.castle(c.id)) {Text(tr(c.name)).frame(maxWidth:.infinity,alignment:.leading)}.buttonStyle(.tv(.row)) }
                NavigationLink(value:Destination.models(.init(group:"castles"))) {Text(tr("All castles in 3D","Alle Burgen in 3D")).frame(maxWidth:.infinity,alignment:.leading)}.buttonStyle(.tv(.row))
            }.padding(.vertical,8).padding(.horizontal,14).padding(.bottom,60)
        }.padding(.horizontal,-14)
    }
}

/// The country around a castle with coast, rivers, borders and towns of today, drawn like the small map of src/castleWhere.js.
private struct CountryMap: View {
    let id:String
    let de:Bool
    private struct Words:Decodable {
        struct Name:Decodable {let kind:String;let x,y:Double;let side,text:String}
        struct Side:Decodable {let dots:[[Double]];let names:[Name]}
        let land,river,wide,lake,border,open:String
        let en,de:Side
    }
    private static let size=CGSize(width:330,height:210)
    @State private var words:Words?
    var body: some View {
        Canvas { ctx,size in
            let k=size.width/Self.size.width,scale=CGAffineTransform(scaleX:k,y:k)
            let water=Color(hex:"#cbdde6"),ground=Color(hex:"#f6f8f7")
            ctx.fill(Path(CGRect(origin:.zero,size:size)),with:.color(water))
            guard let words else {return}
            func path(_ d:String)->Path {Path(CGPath.svg(d)).applying(scale)}
            func line(_ d:String,_ ink:Color,_ width:Double,dash:[CGFloat]=[]) {ctx.stroke(path(d),with:.color(ink),style:StrokeStyle(lineWidth:width*k,lineCap:.round,lineJoin:.round,dash:dash.map { $0*k }))}
            ctx.fill(path(words.land),with:.color(ground));line(words.land,Color(hex:"#8fa9b5"),0.7)
            line(words.river,Color(hex:"#9dc0d1"),0.7);line(words.wide,Color(hex:"#9dc0d1"),1.2)
            ctx.fill(path(words.lake),with:.color(water));line(words.lake,Color(hex:"#8fb0c0"),0.5)
            line(words.border,.quiet.opacity(0.75),0.9);line(words.open,.quiet.opacity(0.75),0.9,dash:[2.5,2.5])
            func dot(_ x:Double,_ y:Double,_ r:Double)->Path {Path(ellipseIn:CGRect(x:(x-r)*k,y:(y-r)*k,width:2*r*k,height:2*r*k))}
            let side=de ? words.de:words.en
            for d in side.dots {ctx.fill(dot(d[0],d[1],1.9),with:.color(.ink))}
            for n in side.names {
                let country=n.kind=="country",text=Text(n.text).font(.system(size:(country ? 9:10.5)*k,weight:n.kind=="town" ? .medium:.semibold)).kerning(country ? 0.9*k:0)
                let anchor=n.side=="middle" ? UnitPoint.center:n.side=="end" ? .trailing:.leading,at=CGPoint(x:n.x*k,y:(n.y-3.7)*k)
                for (x,y) in [(-1.0,0.0),(1,0),(0,-1),(0,1),(-0.7,-0.7),(0.7,0.7),(0.7,-0.7),(-0.7,0.7)] {ctx.draw(text.foregroundStyle(ground),at:CGPoint(x:at.x+x*k,y:at.y+y*k),anchor:anchor)}
                ctx.draw(text.foregroundStyle(country ? Color.quiet:.ink),at:at,anchor:anchor)
            }
            let x=Self.size.width/2,y=Self.size.height/2
            ctx.fill(dot(x,y,11),with:.color(.accent.opacity(0.24)))
            ctx.fill(dot(x,y,6.5),with:.color(.white));ctx.fill(dot(x,y,4.5),with:.color(.accent))
        }
        .aspectRatio(Self.size,contentMode:.fit).clipShape(RoundedRectangle(cornerRadius:12))
        .overlay {RoundedRectangle(cornerRadius:12).strokeBorder(Color.edge,lineWidth:1.5)}
        .accessibilityHidden(true)
        .task(id:id) {let name="castles/"+id+"-where";words=await Task.detached {CollectionFiles.read(name) as Words?}.value}
    }
}

private struct CastleCard: View {
    let scene:CastleScene
    let item:CastleModel.Item
    let interactive:Bool
    let tr:Lang
    var body: some View {
        Card(tone:.accent) {
            Text(tr(item.name)).font(.story(32))
            if let text=item.text {Text(tr(text)).font(.small).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)}
            if interactive {
                HStack {
                    if let id=item.castle {NavigationLink(value:Destination.castle(id)) {Label(tr("Go there","Dorthin"),systemImage:"arrow.right")}.buttonStyle(.tv(.prominent)).accessibilityIdentifier("palace")}
                    Spacer()
                    IconButton(title:tr("Close","Schließen"),icon:"xmark") {scene.select(nil)}
                }
            }
        }.frame(width:500).focusSection()
    }
}

private struct CastleDock: View {
    let scene:CastleScene
    let tr:Lang
    var body: some View {
        let plan=scene.plan,stages=plan.stages.count>1
        VStack(alignment:.leading,spacing:14) {
            HStack(spacing:14) {
                IconButton(title:stages ? tr("Previous stage","Vorherige Bauphase"):tr("Previous sight","Vorherige Ansicht"),icon:"backward.end.fill") {stages ? scene.step(-1):scene.next(-1)}
                Button {scene.turning.toggle()} label: {Image(systemName:scene.turning ? "pause.fill":"play.fill").frame(width:44)}
                    .buttonStyle(.tv(.prominent)).accessibilityLabel(scene.turning ? "Pause":tr("Turn by itself","Von selbst drehen"))
                IconButton(title:stages ? tr("Next stage","Nächste Bauphase"):tr("Next sight","Nächste Ansicht"),icon:"forward.end.fill") {stages ? scene.step(1):scene.next(1)}
                ModelSoundButton(kind:"castle",id:scene.plan.id,tr:tr)
                Text(stages ? "\(tr.when(scene.stage)) · "+tr(scene.stage.name):scene.sight.map { tr(plan.sights[$0].name) } ?? tr(plan.all)).font(.story(32)).lineLimit(1).minimumScaleFactor(0.7)
            }
            Text(tr(stages ? scene.stage.text:plan.text)).font(.small).foregroundStyle(Color.quiet).lineLimit(2,reservesSpace:true)
        }.frame(maxWidth:.infinity,alignment:.leading)
    }
}
