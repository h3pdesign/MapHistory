import SwiftUI

/// Aoristic dating of the Danish register. Port of src/researchData.js.
enum Aoristic {
    static let period=(-4000,-1701)
    static let slices=(0..<23).map { (-4000+$0*100,-3901+$0*100) }
    private static func years(_ a:Int,_ b:Int)->Double {
        func whole(_ y:Int)->Int {y<0 ? y+1:y}
        return Double(whole(b)-whole(a)+1)
    }
    /// Share of a dating interval that falls inside a slice.
    static func weight(_ from:Int,_ to:Int,_ slice:(Int,Int))->Double {
        let a=max(from,slice.0),b=min(to,slice.1)
        return a>b ? 0:years(a,b)/years(from,to)
    }
    static func relevant(_ from:Int,_ to:Int,_ limit:Int)->Bool {from<=to && to-from<=limit && weight(from,to,period)>=0.5}
}

struct Study: Decodable {
    struct Entry:Decodable,Identifiable {let id:String;let title:[String];let register:Bool}
    struct Find:Decodable {let group:Int;let basis:Int?;let evidence:String?;let type:String;let name:[String];let from,to:Int}
    struct Record:Decodable {
        let id,label,ref:String
        let named,vague:Bool
        let u,v,lon,lat:Double
        let accuracy:Double?
        let cited:Int
        let dates:[[String]]
        let finds:[Find]
    }
    let region:Region
    let relief:Relief.Shape
    let register,coastal:Bool
    let low,high:Double
    let undated:Int
    let cited,sources:[String]
    let sites:[Record]
    static let all:[Entry]=CollectionFiles.read("studies") ?? []
}

@MainActor @Observable
private final class ResearchModel {
    struct Item:Identifiable {
        let record:Study.Record
        let label:String
        let group:Int
        let weights:[Double]
        let used:[Study.Find]
        /// Strongest basis overall, and the basis of the record that sets the weight of each slice.
        let basis:Int?
        let sliceBasis:[Int?]
        var id:String {record.id}
    }
    static let groups:[(name:[String],color:Color)]=[
        (["Burial","Bestattung"],Color(hex:"#eb6834")),(["Settlement","Siedlung"],Color(hex:"#2a78d6")),
        (["Ritual","Ritual und Deponierung"],Color(hex:"#1baf7a")),(["Stray finds","Einzelfunde"],Color(hex:"#5f6368")),
        (["Other or unspecified","Sonstige oder unbestimmt"],Color(hex:"#80868b"))]
    static let bases=[["Radiocarbon","C14-Datierung"],["Other dating evidence","Andere Datierung (z. B. Keramik)"],["Typological frame","Typologischer Rahmen"]]
    static let bar=Color(hex:"#33506b"),pale=Color(hex:"#b9c3cc")

    let camera=SheetCamera()
    private(set) var region:Region?
    private(set) var dem:Elevation?
    private(set) var study:Study?
    private(set) var relief:Relief?
    private(set) var hasBases=false
    private(set) var hasVague=false
    var total:Int {study?.sites.count ?? 0}
    var hidden=Set<Int>() {didSet {filter()}}
    var hiddenBases=Set<Int>() {didSet {filter()}}
    var vague=true {didSet {filter()}}
    var limit=2500 {didSet {filter()}}
    var tinted=true
    var query=""
    var contours=false
    var gain=6.0 {didSet {camera.set(gain:gain)}}
    private(set) var items:[Item]=[]
    private(set) var sums:[Double]=[]
    private(set) var assumed:[Double]=[]
    var slice = -1
    var playing=false
    var selected:String?
    @ObservationIgnored private var elapsed=0.0

    var chosen:Item? {items.first { $0.id==selected }}
    var listed:[Item] {items.filter { Archive.matches(Archive.normalize($0.label+" "+$0.record.ref),query) }}

    func open(_ id:String) {
        guard region?.id != id,let data:Study=CollectionFiles.read("research-"+id) else {return}
        let raised=region != nil && camera.raised
        region=data.region;dem=data.region.elevation;study=data;relief=nil;selected=nil;playing=false;slice = -1
        hasBases=data.sites.contains { $0.finds.contains { $0.basis != nil } }
        hasVague=data.sites.contains(where:\.vague)
        hidden=[];hiddenBases=[];vague=true
        gain=min(20,max(2,(0.022*data.region.depth*max(1,data.region.aspect)/(data.high-data.low)).rounded()))
        camera.open(aspect:data.region.aspect,gain:gain,raised:raised)
        filter()
        // The finer grid takes longer to load, so it replaces the overview once it is there.
        Task {
            let fine=await Task.detached {Relief(id,data.relief)}.value
            if region?.id==id {relief=fine}
        }
    }
    /// Closer views of the flat map carry a finer contour interval.
    var interval:Double {
        guard let step=region?.step else {return 0}
        let zoom=camera.view.zoom
        guard relief != nil,!camera.raised,zoom>=2.5 else {return step}
        return min(step,max(5,niceStep(step*12/(zoom<6 ? 2:zoom<14 ? 4:8),12)))
    }
    private func filter() {
        items=(study?.sites ?? []).compactMap { s in
            if !vague,s.vague {return nil}
            let used=s.finds.filter { f in !hidden.contains(f.group) && !(f.basis.map(hiddenBases.contains) ?? false) && Aoristic.relevant(f.from,f.to,limit) }
            guard let first=used.first else {return nil}
            let label=s.named ? s.label:[first.type,s.ref].filter { !$0.isEmpty }.joined(separator:" · ")
            let shares=Aoristic.slices.map { slice in used.map { Aoristic.weight($0.from,$0.to,slice) } }
            let best=shares.map { row in row.indices.max { row[$0]<row[$1] || (row[$0]==row[$1] && $0>$1) }! }
            return Item(record:s,label:label,group:used.map(\.group).min()!,weights:zip(shares,best).map { $0[$1] },used:used,
                        basis:used.compactMap(\.basis).min(),sliceBasis:best.map { used[$0].basis })
        }
        func sum(_ keep:(Study.Find)->Bool)->[Double] {
            let finds=items.flatMap(\.used).filter(keep)
            return Aoristic.slices.map { slice in finds.reduce(0) { $0+Aoristic.weight($1.from,$1.to,slice) } }
        }
        sums=sum { _ in true }
        assumed=sum { $0.basis==2 }
    }
    func basis(_ item:Item)->Int? {slice<0 ? item.basis:item.sliceBasis[slice]}
    var tint:[Double] {tinted ? study.map { [$0.low,$0.high] } ?? []:[]}
    func level(_ item:Item)->Int {
        guard slice>=0 else {return 2}
        let w=item.weights[slice]
        return w>=0.15 ? 2:w>=0.05 ? 1:0
    }
    func step(_ by:Int) {playing=false;slice=min(22,max(0,slice+by))}
    func toggle() {
        playing.toggle();elapsed=0
        if playing,slice<0 || slice==22 {slice=0}
    }
    func tick(_ dt:Double,_ input:PadInput) {
        if input.step != 0 {step(input.step)}
        if playing {
            elapsed+=dt
            if elapsed>0.9 {elapsed=0;if slice<22 {slice+=1} else {playing=false}}
        }
        camera.advance(dt,input)
    }
    func choose(_ item:Item) {
        selected=item.id
        camera.center(item.record.u,item.record.v,zoom:4)
    }
    func pick(in size:CGSize)->Bool {
        guard let dem else {return false}
        let view=camera.target
        func gap(_ i:Item)->Double {
            let p=view.project(i.record.u,i.record.v,in:size,on:dem)
            return hypot(p.x-size.width/2,p.y-size.height/2)
        }
        let shown=slice<0 ? items:items.filter { $0.weights[slice]>0 }
        guard let best=shown.map({ ($0.id,gap($0)) }).min(by:{ $0.1<$1.1 }),best.1<40 else {return false}
        selected=best.0
        return true
    }
}

struct ResearchTV: View {
    var start=Study.all.first?.id ?? ""
    @State private var model=ResearchModel()
    @State private var full=false
    @State private var tab=0
    @State private var stage=CGSize(width:1300,height:700)
    @AppStorage("languageDE") private var de=Lang.preferred
    private var tr:Lang {Lang(de:de)}

    var body: some View {
        Workspace(full:full) {
            VStack(alignment:.leading,spacing:14) {
                HStack {
                    VStack(alignment:.leading,spacing:4) {
                        Text(tr("Site map","Fundkarte")).font(.system(size:36,weight:.bold))
                        Text(tr("PhD project · Social Spaces and Structures","Promotionsprojekt · Soziale Räume und Strukturen")).font(.small).foregroundStyle(Color.quiet).lineLimit(1).minimumScaleFactor(0.7)
                    }
                    Spacer()
                    IconButton(title:tr("Full screen","Vollbild"),icon:"arrow.up.left.and.arrow.down.right") {full=true}
                }
                NavigationLink(value:Destination.questions) {
                    HStack {Label(tr("Research questions","Forschungsfragen"),systemImage:"questionmark.circle");Spacer(minLength:0);Image(systemName:"chevron.right")}
                }.buttonStyle(.tv(.row))
                HStack(spacing:10) {
                    ForEach(Array([tr("Map","Karte"),tr("Sites","Orte"),tr("Summary","Auswertung"),tr("Method","Methode")].enumerated()),id:\.offset) { i,name in
                        Button(name) {tab=i}.buttonStyle(.tv(on:tab==i))
                    }
                }.minimumScaleFactor(0.7)
                switch tab {
                case 1: ResearchSites(model:model,tr:tr)
                case 2: ResearchSummary(model:model,tr:tr)
                case 3: ResearchMethod(study:model.study,tr:tr)
                default: ResearchSettings(model:model,tr:tr)
                }
            }
        } stage: {
            ResearchMap(model:model,crosshair:full)
                .onGeometryChange(for:CGSize.self) { $0.size } action: { stage=$0 }
                .overlay(alignment:.topTrailing) {
                    if let item=model.chosen {ResearchCard(model:model,item:item,tr:tr,interactive:!full).padding(28).padding(.top,full ? 30:0)}
                }
                .overlay(alignment:.bottomLeading) {
                    if let region=model.region {SheetKey(camera:model.camera,depth:region.depth,size:stage,tr:tr).padding(24).padding(.leading,full ? 50:0).padding(.bottom,full ? 36:0)}
                }
                .overlay(alignment:.bottom) {
                    if full {Hint(text:model.slice>=0 ? sliceName(model.slice,tr):tr("Arrows move · Select a site or zoom in · Hold to zoom out · Play to start","Pfeile bewegen · Fundplatz wählen oder vergrößern · Halten verkleinert · Play startet"))}
                }
                .mapRemote(full) { model.camera.nudge($0,$1) } select: {
                    if !model.pick(in:stage) {model.camera.zoom(by:1.7)}
                } hold: {model.camera.zoom(by:1/1.7)} exit: {
                    if model.selected != nil {model.selected=nil} else {full=false}
                }
        } dock: {
            ResearchDock(model:model,tr:tr)
        }
        .onFrame(full:full,turns:model.camera.raised) { dt,input in
            if input.toggleFull {full.toggle()}
            model.tick(dt,input)
        }
        .onAppear {if model.region==nil {model.open(start)}}
        .onDisappear {model.playing=false}
        .onPlayPauseCommand {model.toggle()}
    }
}

private func sliceName(_ i:Int,_ tr:Lang)->String {
    i<0 ? "4000–1701"+tr(" BCE"," v. Chr."):"\(-Aoristic.slices[i].0)–\(-Aoristic.slices[i].1)"+tr(" BCE"," v. Chr.")
}
private func spanName(_ a:Int,_ b:Int,_ tr:Lang)->String {
    a<0 && b<0 ? "\(-a)–\(-b)"+tr(" BCE"," v. Chr."):tr.year(a)+" – "+tr.year(b)
}
/// Triangle, square, diamond and circle repeat the colour of each group.
private func groupShape(_ group:Int,_ p:CGPoint,_ r:Double)->Path {
    Path { path in
        switch group {
        case 0: path.addLines([CGPoint(x:p.x,y:p.y-r*1.2),CGPoint(x:p.x+r*1.12,y:p.y+r*0.8),CGPoint(x:p.x-r*1.12,y:p.y+r*0.8)]);path.closeSubpath()
        case 1: path.addRect(CGRect(x:p.x-r*0.9,y:p.y-r*0.9,width:r*1.8,height:r*1.8))
        case 3:
            let a=r*1.05,b=r*0.38
            path.addLines([(-b,-a),(b,-a),(b,-b),(a,-b),(a,b),(b,b),(b,a),(-b,a),(-b,b),(-a,b),(-a,-b),(-b,-b)].map { CGPoint(x:p.x+$0.0,y:p.y+$0.1) })
            path.closeSubpath()
        case 2: path.addLines([CGPoint(x:p.x,y:p.y-r*1.3),CGPoint(x:p.x+r*1.3,y:p.y),CGPoint(x:p.x,y:p.y+r*1.3),CGPoint(x:p.x-r*1.3,y:p.y)]);path.closeSubpath()
        default: path.addEllipse(in:CGRect(x:p.x-r,y:p.y-r,width:2*r,height:2*r))
        }
    }
}

/// The outline shows how a site is dated: black if measured, broken if only assumed from its type.
/// A white base separates overlapping symbols and keeps tints independent of the relief.
@MainActor private func drawSymbols(_ ctx:inout GraphicsContext,_ points:[CGPoint],group:Int,radius r:Double,level:Int=2,basis:Int?=nil) {
    var edge=Path(),core=Path()
    for p in points {
        edge.addPath(groupShape(group,p,basis==2 ? r*1.1:r))
        core.addPath(groupShape(group,p,basis==2 ? r*0.5:r))
    }
    let color=ResearchModel.groups[group].color
    ctx.stroke(edge,with:.color(.white.opacity(0.85)),lineWidth:4.5)
    ctx.fill(edge,with:.color(.white.opacity(0.85)))
    ctx.fill(core,with:.color(color.opacity([0.22,0.55,0.95][level])))
    ctx.stroke(edge,with:.color(basis==0 ? Color(hex:"#191919"):color),style:StrokeStyle(lineWidth:1.9,dash:basis==2 ? [3.2,2.4]:[]))
}
private func drawVague(_ ctx:inout GraphicsContext,_ points:[CGPoint],radius:Double) {
    var path=Path()
    for p in points {path.addEllipse(in:CGRect(x:p.x-radius-6,y:p.y-radius-6,width:2*radius+12,height:2*radius+12))}
    ctx.stroke(path,with:.color(Color(hex:"#191919")),style:StrokeStyle(lineWidth:1.5,dash:[2.4,3.2]))
}

private struct ResearchMap: View {
    let model:ResearchModel
    let crosshair:Bool
    @AppStorage(BattleTone.key) private var tone=""
    private struct Batch:Hashable {let level,group:Int;let basis:Int?}
    var body: some View {
        ZStack {
            Color(hex:"#f4f5f4")
            if let dem=model.dem {
                let view=model.camera.view
                TerrainModel(image:nil,dem:dem,camera:view,layers:TerrainLayers(contours:model.contours ? model.interval:0,coastal:model.study?.coastal ?? true,paper:.research,tint:model.tint,tone:.named(tone)),relief:model.relief)
                Canvas { ctx,size in
                    // One path for each colour, weight and basis keeps 1,800 symbols fast.
                    let radius=model.items.count>800 ? 5.0:model.items.count>250 ? 6.5:8
                    var batches:[Batch:[CGPoint]]=[:],vague:[CGPoint]=[]
                    for item in model.items {
                        if model.slice>=0,item.weights[model.slice]<=0 {continue}
                        let p=view.project(item.record.u,item.record.v,in:size,on:dem)
                        guard p.x > -20,p.y > -20,p.x<size.width+20,p.y<size.height+20 else {continue}
                        batches[Batch(level:model.level(item),group:item.group,basis:model.basis(item)),default:[]].append(p)
                        if item.record.vague {vague.append(p)}
                    }
                    // Assumed frames and weakly dated sites go underneath.
                    func rank(_ b:Batch)->Int {(b.level+(b.basis==2 ? 0:3))*8-b.group}
                    for (key,points) in batches.sorted(by:{ rank($0.key)<rank($1.key) }) {
                        drawSymbols(&ctx,points,group:key.group,radius:radius,level:key.level,basis:key.basis)
                    }
                    drawVague(&ctx,vague,radius:radius)
                    if let r=model.chosen?.record {
                        let p=view.project(r.u,r.v,in:size,on:dem),ring=Path(ellipseIn:CGRect(x:p.x-20,y:p.y-20,width:40,height:40))
                        ctx.stroke(ring,with:.color(.white),lineWidth:8);ctx.stroke(ring,with:.color(.ink),lineWidth:4)
                    }
                    if crosshair {drawCrosshair(&ctx,size)}
                }.accessibilityHidden(true)
            }
        }
    }
}

private struct GroupMark: View {
    let group:Int
    var basis:Int?=nil
    var level=2
    var vague=false
    var body: some View {
        Canvas { ctx,size in
            let p=CGPoint(x:size.width/2,y:size.height/2)
            drawSymbols(&ctx,[p],group:group,radius:vague ? 6:9,level:level,basis:basis)
            if vague {drawVague(&ctx,[p],radius:6)}
        }.frame(width:34,height:34)
    }
}

private struct ResearchSettings: View {
    @Bindable var model:ResearchModel
    let tr:Lang
    @AppStorage("languageDE") private var de=Lang.preferred
    var body: some View {
        ScrollView {
            VStack(alignment:.leading,spacing:12) {
                Choice(title:tr("Region","Region"),value:Binding(get:{model.region?.id ?? ""},set:model.open),options:Study.all.map { ($0.id,tr($0.title)+($0.register ? tr(" · Danish register"," · Dänisches Register"):"")) })
                Heading(text:tr("Sites","Fundplätze"))
                ForEach(ResearchModel.groups.indices,id:\.self) { g in
                    toggle(GroupMark(group:g),tr(ResearchModel.groups[g].name),on:!model.hidden.contains(g)) {model.hidden.formSymmetricDifference([g])}
                }
                if model.hasBases {
                    Heading(text:tr("Dating basis","Datierungsgrundlage"))
                    ForEach(0..<3,id:\.self) { b in
                        toggle(GroupMark(group:4,basis:b),tr(ResearchModel.bases[b]),on:!model.hiddenBases.contains(b)) {model.hiddenBases.formSymmetricDifference([b])}
                    }
                }
                if model.hasVague {
                    toggle(GroupMark(group:4,vague:true),tr("Location only ± 5 km or worse","Lage nur auf ± 5 km oder gröber"),on:model.vague) {model.vague.toggle()}
                }
                Choice(title:tr("Longest dating interval","Längste Datierungsspanne"),value:$model.limit,options:[500,1000,1500,2500].map { ($0,tr.number($0)+tr(" years"," Jahre")) })
                Text(tr.number(model.items.count)+tr(" of "," von ")+tr.number(model.total)+tr(" sites meet the dating rule"," Fundplätzen erfüllen die Datierungsregel")).font(.small).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)
                if model.slice>=0 {
                    Heading(text:tr("Aoristic weight","Aoristisches Gewicht"))
                    HStack(spacing:22) {
                        ForEach(Array(["< 5 %","5–15 %","≥ 15 %"].enumerated()),id:\.offset) { i,text in
                            HStack(spacing:6) {GroupMark(group:4,level:i);Text(text)}
                        }
                    }.font(.small)
                }
                Heading(text:tr("Terrain","Gelände"))
                Choice(title:tr("View","Ansicht"),value:Binding(get:{model.camera.raised},set:{model.camera.set(raised:$0)}),options:[(false,tr("Map","Karte")),(true,tr("3D terrain","3D-Gelände"))])
                Choice(title:tr("Relief","Überhöhung"),value:$model.gain,options:Set([1,2,3,4,6,8,10,12,15,20,Int(model.gain)]).sorted().map { (Double($0),"\($0)×") }).disabled(!model.camera.raised)
                Switch(title:tr("Elevation tints","Höhenstufen")+(model.study.map { " · \(Int($0.low))–\(Int($0.high)) m" } ?? ""),on:$model.tinted)
                TonePicker(tr:tr).disabled(!model.tinted)
                Switch(title:tr("Contour lines","Höhenlinien")+" · \(Int(model.interval)) m",on:$model.contours)
                HStack(spacing:12) {
                    IconButton(title:tr("Zoom in","Vergrößern"),icon:"plus") {model.camera.zoom(by:1.5)}
                    IconButton(title:tr("Zoom out","Verkleinern"),icon:"minus") {model.camera.zoom(by:1/1.5)}
                    IconButton(title:tr("Reset view","Ansicht zurücksetzen"),icon:"arrow.counterclockwise") {model.camera.reset()}
                    Button(de ? "English":"Deutsch") {de.toggle()}.buttonStyle(.tv)
                }.padding(.top,6)
            }.padding(.vertical,8).padding(.horizontal,14).padding(.bottom,60)
        }.padding(.horizontal,-14)
    }
    private func toggle(_ mark:GroupMark,_ title:String,on:Bool,_ action:@escaping ()->Void)->some View {
        Button(action:action) {
            HStack(spacing:14) {
                mark
                Text(title)
                Spacer(minLength:0)
                Image(systemName:on ? "checkmark.circle.fill":"circle")
            }
        }.buttonStyle(.tv(.row)).accessibilityValue(on ? "1":"0")
    }
}

private struct ResearchSites: View {
    @Bindable var model:ResearchModel
    let tr:Lang
    var body: some View {
        let listed=model.listed
        ScrollView {
            LazyVStack(alignment:.leading,spacing:8) {
                SearchField(prompt:tr("Search sites","Fundplätze suchen"),text:$model.query)
                Text(tr.number(listed.count)+" "+tr("sites","Fundplätze")).font(.small).foregroundStyle(Color.quiet)
                ForEach(listed) { item in
                    Button {model.choose(item)} label: {
                        HStack(spacing:14) {GroupMark(group:item.group,basis:model.basis(item));Text(item.label);Spacer(minLength:0)}
                    }.buttonStyle(.tv(.row,on:model.selected==item.id))
                }
            }.padding(.vertical,8).padding(.horizontal,14).padding(.bottom,60)
        }.padding(.horizontal,-14)
    }
}

private struct ResearchSummary: View {
    let model:ResearchModel
    let tr:Lang
    private func count(_ key:(Study.Find)->String)->[(String,Int)] {
        var totals:[String:Int]=[:]
        for item in model.items {for f in item.used {totals[key(f),default:0]+=1}}
        return totals.sorted { ($1.value,$0.key)<($0.value,$1.key) }.prefix(12).map { ($0.key,$0.value) }
    }
    var body: some View {
        ScrollView {
            VStack(alignment:.leading,spacing:8) {
                table(tr("Records by category","Einträge nach Kategorie"),count { tr(ResearchModel.groups[$0.group].name) })
                if model.hasBases {table(tr("Records by dating basis","Einträge nach Datierungsgrundlage"),count { $0.basis.map { tr(ResearchModel.bases[$0]) } ?? tr("Not stated","Nicht angegeben") })}
                table(tr("Records by dating interval","Einträge nach Datierungsspanne"),count { spanName($0.from,$0.to,tr) })
                table(tr("Most frequent types","Häufigste Arten"),count { tr($0.name) })
            }.padding(.vertical,8).padding(.horizontal,14).padding(.bottom,60)
        }.padding(.horizontal,-14)
    }
    private func table(_ title:String,_ rows:[(String,Int)])->some View {
        Reading {
            Text(title).font(.label)
            ForEach(rows,id:\.0) { name,n in
                HStack(alignment:.firstTextBaseline) {Text(name);Spacer();Text(tr.number(n)).monospacedDigit()}
            }
        }
    }
}

private struct ResearchMethod: View {
    let study:Study?
    let tr:Lang
    var body: some View {
        ScrollView {
            VStack(alignment:.leading,spacing:8) {
                ForEach(Array(([
                    tr("A record counts if at least half of its dating interval lies in 4000–1701 BCE and the interval is no longer than the chosen limit.","Ein Eintrag zählt, wenn mindestens die Hälfte seiner Datierungsspanne in 4000–1701 v. Chr. liegt und die Spanne die gewählte Grenze nicht überschreitet."),
                    tr("The aoristic weight is the share of the dating interval within a 100-year slice. It assumes that every year is equally likely. It is not a probability of use.","Das aoristische Gewicht ist der Anteil der Datierungsspanne, der in eine Zeitscheibe von 100 Jahren fällt. Es setzt voraus, dass jedes Jahr gleich wahrscheinlich ist. Es ist keine Nutzungswahrscheinlichkeit."),
                    tr("With several records at a site, the largest weight counts on the map. The chart adds all records.","Bei mehreren Einträgen an einem Fundplatz zählt auf der Karte das größte Gewicht. Das Diagramm summiert alle Einträge."),
                    tr("Density on the map also reflects survey intensity, building work and preservation.","Die Dichte auf der Karte hängt auch von Prospektion, Bautätigkeit und Erhaltung ab."),
                    tr("Terrain · Copernicus DEM GLO-30, surface model, 30 m. Water · Copernicus water body mask, modern lakes and rivers. Main light from the north-west, with softer light from west and north. Its strength adapts to the scale. Modern coastline and modern surface. Prehistoric shorelines differ.","Gelände · Copernicus DEM GLO-30, Oberflächenmodell, 30 m. Wasser · Copernicus-Wassermaske, heutige Seen und Flüsse. Hauptlicht aus Nordwesten, weicheres Licht aus Westen und Norden. Die Stärke passt sich dem Maßstab an. Heutige Küste und heutige Oberfläche. Vorgeschichtliche Küsten verliefen anders."),
                    tr("Black outlines mark radiocarbon dates. Broken outlines mark a typological frame: a range assumed for the type of monument, not a measurement. The chart shows both parts separately.","Schwarze Umrisse stehen für C14-Daten. Gestrichelte Umrisse stehen für einen typologischen Rahmen, also eine für den Denkmaltyp angenommene Spanne und keine Messung. Das Diagramm zeigt beide Anteile getrennt."),
                    tr("A dotted ring marks a location known only to about 5 km or worse. The symbol stands for a district.","Ein gepunkteter Ring kennzeichnet eine Lage, die nur auf etwa 5 km oder gröber bekannt ist. Das Symbol steht dann für eine Gegend.")
                ]+((study?.undated ?? 0)>0 ? [tr("Sites without a date","Fundplätze ohne Datierung")+" · \(study!.undated)"]:[])+(study?.sources ?? [])).enumerated()),id:\.offset) { _,text in Reading {Text(text)} }
            }.padding(.vertical,8).padding(.horizontal,14).padding(.bottom,60)
        }.padding(.horizontal,-14)
    }
}

private struct Bars: View {
    let values:[Double]
    var assumed:[Double]=[]
    let slice:Int
    var body: some View {
        Canvas { ctx,size in
            let top=max(1e-9,values.max() ?? 0),cell=size.width/Double(values.count)
            for (i,v) in values.enumerated() {
                let h=(size.height-2)*v/top
                let open=assumed.isEmpty ? 0:(size.height-2)*assumed[i]/top,color=slice<0 || slice==i ? ResearchModel.bar:ResearchModel.pale
                ctx.fill(Path(CGRect(x:Double(i)*cell+1.5,y:size.height-h+open,width:cell-3,height:h-open)),with:.color(color))
                if open>1 {ctx.stroke(Path(CGRect(x:Double(i)*cell+2.5,y:size.height-h+1,width:cell-5,height:open-1)),with:.color(color),style:StrokeStyle(lineWidth:1.5,dash:[5,3]))}
            }
            ctx.fill(Path(CGRect(x:0,y:size.height-1.5,width:size.width,height:1.5)),with:.color(.edge))
        }.accessibilityHidden(true)
    }
}

private struct ResearchCard: View {
    let model:ResearchModel
    let item:ResearchModel.Item
    let tr:Lang
    let interactive:Bool
    var body: some View {
        let group=ResearchModel.groups[item.group]
        Card(tone:group.color) {
            Text(tr(group.name)+(item.record.ref.isEmpty ? "":" · "+item.record.ref)).font(.caption24).foregroundStyle(group.color)
            Text(item.label).font(.story(32)).fixedSize(horizontal:false,vertical:true)
            Text(tr.position(Position(x:item.record.lon,y:item.record.lat),digits:4)+(item.record.accuracy.map { " · ± "+($0>=1000 ? tr.number($0/1000)+" km":tr.number($0)+" m") } ?? "")).font(.small).foregroundStyle(Color.quiet)
            ForEach(Array(item.used.prefix(5).enumerated()),id:\.offset) { _,f in
                VStack(alignment:.leading,spacing:1) {
                    Text(tr(f.name)).font(.copy).lineLimit(2)
                    Text(spanName(f.from,f.to,tr)+(f.basis.map { " · "+tr(ResearchModel.bases[$0]) } ?? "")).font(.small).foregroundStyle(Color.quiet)
                }
            }
            if item.used.count>5 {Text("+ \(item.used.count-5)").font(.small).foregroundStyle(Color.quiet)}
            if !item.record.dates.isEmpty {
                VStack(alignment:.leading,spacing:3) {
                    Text(tr("Radiocarbon dates, uncalibrated","C14-Daten, unkalibriert")).font(.label)
                    ForEach(item.record.dates.prefix(4),id:\.self) { Text($0[0]+" · "+$0[1]).monospacedDigit() }
                    if item.record.dates.count>4 {Text("+ \(item.record.dates.count-4)")}
                }.font(.small)
            }
            Text(tr("Aoristic weight","Aoristisches Gewicht")+" · 4000–1701"+tr(" BCE"," v. Chr.")).font(.small)
            Bars(values:item.weights,slice:model.slice).frame(height:60)
            if let study=model.study,study.cited.indices.contains(item.record.cited) {
                Text(study.register ? "Fund og Fortidsminder · SLKS · CC0":study.cited[item.record.cited]).font(.system(size:19)).foregroundStyle(Color.quiet).lineLimit(2)
            }
            if interactive {
                HStack {Spacer();IconButton(title:tr("Close","Schließen"),icon:"xmark") {model.selected=nil}}
            }
        }.frame(width:500).focusSection()
    }
}

private struct ResearchDock: View {
    let model:ResearchModel
    let tr:Lang
    var body: some View {
        VStack(alignment:.leading,spacing:12) {
            HStack(spacing:12) {
                IconButton(title:tr("Previous time slice","Vorherige Zeitscheibe"),icon:"backward.end.fill") {model.step(-1)}
                Button {model.toggle()} label: {Image(systemName:model.playing ? "pause.fill":"play.fill").frame(width:44)}.buttonStyle(.tv(.prominent)).accessibilityLabel(model.playing ? "Pause":tr("Play","Abspielen"))
                IconButton(title:tr("Next time slice","Nächste Zeitscheibe"),icon:"forward.end.fill") {model.step(1)}
                Button(tr("Whole period","Gesamter Zeitraum")) {model.playing=false;model.slice = -1}.buttonStyle(.tv(on:model.slice<0))
                Text(sliceName(model.slice,tr)).font(.system(size:28,weight:.semibold)).monospacedDigit().padding(.leading,12)
                Spacer()
                if model.slice>=0,!model.sums.isEmpty {Text(tr.number(model.sums[model.slice],digits:1)).font(.label).monospacedDigit()}
            }
            Text(tr("Aoristic sum: expected number of records per slice","Aoristische Summe: erwartete Zahl der Einträge je Zeitscheibe")).font(.small).foregroundStyle(Color.quiet)
            Bars(values:model.sums.isEmpty ? [0]:model.sums,assumed:model.assumed,slice:model.slice).frame(height:120)
            HStack {
                ForEach([4000,3500,3000,2500,2000],id:\.self) { y in
                    Text(verbatim:"\(y)").frame(maxWidth:.infinity,alignment:.leading)
                }
            }.font(.system(size:19)).foregroundStyle(Color.quiet).padding(.trailing,-150)
        }
    }
}
