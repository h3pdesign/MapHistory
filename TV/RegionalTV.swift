import SwiftUI

struct Region: Decodable,Identifiable {
    struct Sheet:Decodable {let file:String;let title,year:[String]}
    let id:String
    let title:[String]
    let nx,ny:Int
    let width,depth,min,max,gain:Double
    let bounds:[Double]
    let layers:[Sheet]
    static let all:[Region]=CollectionFiles.read("regions") ?? []

    var aspect:Double {width/depth}
    var elevation:Elevation? {Elevation(id,.init(nx:nx,ny:ny,min:min,max:max,depth:depth))}
    /// Contour interval in metres.
    var step:Double {Swift.max(1,niceStep(max-Swift.max(0,min),12))}
    func position(_ u:Double,_ v:Double)->Position {
        Position(x:bounds[0]+u*(bounds[2]-bounds[0]),y:bounds[3]-v*(bounds[3]-bounds[1]))
    }
}

/// Categories and periods of the site records, with the web app's colours and pictograms.
struct SiteSymbols: Decodable {
    struct Item:Decodable,Identifiable {let id:String;let title:[String];let color:String;let shape:String?}
    let categories,periods:[Item]
    static let shared:SiteSymbols=CollectionFiles.read("symbols") ?? SiteSymbols(categories:[],periods:[])
    static let colors=Dictionary(uniqueKeysWithValues:(shared.categories+shared.periods).map { ($0.id,Color(hex:$0.color)) })
    static let paths=Dictionary(uniqueKeysWithValues:shared.categories.map { ($0.id,path($0.shape ?? "")) })
    static func title(_ id:String)->[String] {(shared.categories+shared.periods).first { $0.id==id }?.title ?? [id]}

    /// The pictograms use absolute M, L, H, V, Q and Z commands on a 24-unit grid.
    private static func path(_ data:String)->Path {
        var path=Path(),at=CGPoint.zero
        for match in data.matches(of:/([MLHVQZ])([^MLHVQZ]*)/) {
            let n=match.output.2.split { " ,".contains($0) }.compactMap { Double($0) }
            switch match.output.1 {
            case "M" where n.count>1: at=CGPoint(x:n[0],y:n[1]);path.move(to:at)
            case "L" where n.count>1: at=CGPoint(x:n[0],y:n[1]);path.addLine(to:at)
            case "H" where n.count>0: at.x=n[0];path.addLine(to:at)
            case "V" where n.count>0: at.y=n[0];path.addLine(to:at)
            case "Q" where n.count>3: at=CGPoint(x:n[2],y:n[3]);path.addQuadCurve(to:at,control:CGPoint(x:n[0],y:n[1]))
            case "Z": path.closeSubpath()
            default: break
            }
        }
        return path
    }
}

struct Site: Decodable {
    struct Item:Decodable,Hashable {let category,type,period:String;let years:[Int]?}
    let x,y:Double
    let name,source,period:String
    let cultural:Bool
    let items:[Item]
    var category:String {items.first?.category ?? "Other sites"}
}

@MainActor @Observable
final class RegionalModel {
    enum Tool {case none,measure,pin}
    let camera=SheetCamera()
    private(set) var region:Region?
    private(set) var dem:Elevation?
    var sheet=0
    var layers=TerrainLayers()
    var gain=12.0 {didSet {camera.set(gain:gain)}}
    var sheetOnly=false {didSet {if sheetOnly {camera.set(raised:false)}}}

    @ObservationIgnored private var all:[Site]=[]
    @ObservationIgnored private var terms:[String]=[]
    private(set) var counts:[String:Int]=[:]
    var showSites=false
    var query="" {didSet {if query != oldValue {filter()}}}
    var period="" {didSet {filter()}}
    var hidden=Set<String>() {didSet {filter()}}
    private(set) var found:[Int]=[]
    private(set) var group:[Int]=[]
    private(set) var selected:Int?
    @ObservationIgnored private var points:[CGPoint]=[]
    @ObservationIgnored private var clusters:[Int:[[Int]]]=[:]

    var tool=Tool.none
    var ends:[CGPoint]=[]
    var pins:[CGPoint]=[]

    func open(_ next:Region) {
        region=next
        dem=next.elevation
        sheet=0;ends=[];pins=[];selected=nil;group=[];sheetOnly=false
        layers.contours=layers.contours>0 ? next.step:0
        all=(CollectionFiles.read(next.id) ?? []).filter(\.cultural)
        terms=all.map { Archive.normalize(([$0.name,$0.source]+$0.items.map(\.type)).joined(separator:" ")) }
        camera.open(aspect:next.aspect,gain:next.gain)
        gain=next.gain
        filter()
    }
    func site(_ i:Int)->Site {all[i]}
    private func filter() {
        let near=all.indices.filter { i in
            (period.isEmpty || all[i].items.contains { $0.period==period } || (all[i].items.isEmpty && period=="Undated")) && Archive.matches(terms[i],query)
        }
        counts=Dictionary(near.map { (all[$0].category,1) },uniquingKeysWith:+)
        found=near.filter { !hidden.contains(all[$0].category) }
        points=found.map { CGPoint(x:all[$0].x*camera.target.aspect,y:all[$0].y) }
        clusters=[:]
        if let selected,!found.contains(selected) {close()}
    }
    func groups(scale:Double)->[[Int]] {
        let step=Int((2*log2(44/scale)).rounded(.up))
        if let ready=clusters[step] {return ready}
        let made=flatClusters(points,size:pow(2,Double(step)/2)).map { $0.map { found[$0] } }
        clusters[step]=made
        return made
    }
    func choose(_ i:Int,in group:[Int]?=nil,centre:Bool=true) {
        selected=i
        self.group=group ?? [i]
        if centre {camera.center(all[i].x,all[i].y,zoom:5)}
    }
    func close() {selected=nil;group=[]}
    func step(_ by:Int) {
        guard let selected,let i=group.firstIndex(of:selected),group.indices.contains(i+by) else {return}
        self.selected=group[i+by]
    }
    var metres:Double? {
        guard let region,ends.count==2 else {return nil}
        return region.position(ends[0].x,ends[0].y).distance(to:region.position(ends[1].x,ends[1].y))*6371008.8
    }
    /// Act on whatever lies under the crosshair.
    func select(in size:CGSize) {
        let view=camera.target
        switch tool {
        case .measure:
            if ends.count==2 {ends=[]}
            ends.append(view.center)
        case .pin: pins.append(view.center)
        case .none:
            if showSites,let dem {
                let centre=CGPoint(x:size.width/2,y:size.height/2)
                func gap(_ g:[Int])->Double {
                    let p=view.project(all[g[0]].x,all[g[0]].y,in:size,on:dem)
                    return hypot(p.x-centre.x,p.y-centre.y)
                }
                if let best=groups(scale:view.scale(size)).min(by:{ gap($0)<gap($1) }),gap(best)<56 {
                    if best.count>8,view.zoom<SheetCamera.zooms.upperBound*0.9 {return camera.center(all[best[0]].x,all[best[0]].y,zoom:view.zoom*2)}
                    return choose(best[0],in:best,centre:false)
                }
            }
            if view.zoom>=SheetCamera.zooms.upperBound*0.99 {camera.reset()} else {camera.zoom(by:1.7)}
        }
    }
}

struct RegionalTV: View {
    /// A region, with the number of a sheet after a slash if another than the first is to be shown.
    var start:String?=nil
    @State private var model=RegionalModel()
    @State private var full=false
    @State private var tab=0
    @State private var stage=CGSize(width:1300,height:800)
    @State private var image:UIImage?
    @State private var modern:UIImage?
    @AppStorage("languageDE") private var de=Lang.preferred
    private var tr:Lang {Lang(de:de)}

    var body: some View {
        Workspace(full:full) {
            VStack(alignment:.leading,spacing:14) {
                PageTitle(title:tr("Maps and terrain","Karten und Gelände"),tr:tr)
                HStack(spacing:12) {
                    Button(tr("Map","Karte")) {tab=0}.buttonStyle(.tv(on:tab==0))
                    Button(tr("Sites","Fundorte")) {tab=1;model.showSites=true}.buttonStyle(.tv(on:tab==1))
                    Button(tr("Tools","Tools")) {tab=2}.buttonStyle(.tv(on:tab==2))
                    Spacer(minLength:0)
                    NavigationLink(value:Destination.museum("maps")) {Image(systemName:"building.columns")}.buttonStyle(.tv).accessibilityLabel(tr("All maps in halls","Alle Karten in Sälen")).accessibilityIdentifier("museum")
                    IconButton(title:tr("Full screen","Vollbild"),icon:"arrow.up.left.and.arrow.down.right") {model.tool = .none;full=true}
                }
                if model.region != nil {
                    switch tab {
                    case 1: SiteBrowser(model:model,tr:tr)
                    case 2: MapTools(model:model,tr:tr) {full=true}
                    default: SheetSettings(model:model,tr:tr)
                    }
                }else {Text(tr("Maps unavailable","Karten nicht verfügbar"))}
            }
        } stage: {
            RegionalMap(model:model,image:image,modern:modern,crosshair:full || model.tool != .none,tr:tr)
                .onGeometryChange(for:CGSize.self) { $0.size } action: { stage=$0 }
                .overlay(alignment:.topTrailing) {
                    if let i=model.selected,model.showSites {
                        SiteCard(model:model,site:model.site(i),tr:tr,interactive:!full).padding(28).padding(.top,full ? 30:8)
                    }
                }
                .overlay(alignment:.bottomLeading) {
                    if let region=model.region,!model.sheetOnly {SheetKey(camera:model.camera,depth:region.depth,size:stage,tr:tr).padding(24).padding(.leading,full ? 50:0).padding(.bottom,full ? 36:0)}
                }
                .overlay(alignment:.bottom) {if full {Hint(text:hint)}}
                .mapRemote(full) { model.camera.nudge($0,$1) } select: {model.select(in:stage)} hold: {model.camera.zoom(by:1/1.7)} exit: {
                    if model.selected != nil,model.tool == .none {model.close()} else {full=false;model.tool = .none}
                }
        } dock: {
            RegionalDock(model:model,tr:tr)
        }
        .onFrame(full:full,turns:model.camera.raised) { dt,input in
            if input.toggleFull {full.toggle();if !full {model.tool = .none}}
            if input.step != 0 {model.step(input.step)}
            model.camera.advance(dt,input)
        }
        .onAppear {Music.shared.set(.start);
            let wanted=(start ?? "").split(separator:"/")
            if model.region==nil,let first=Region.all.first(where:{ $0.id==wanted.first ?? "" }) ?? Region.all.first {
                model.open(first)
                if wanted.count>1,let sheet=Int(wanted[1]),first.layers.indices.contains(sheet) {model.sheet=sheet}
            }
        }
        .task(id:"\(model.region?.id ?? "")/\(model.sheet)") {
            guard let region=model.region else {return}
            image=nil
            let file=region.layers[model.sheet].file
            let next=await Task.detached {CollectionFiles.image(file,limit:6144)}.value
            if !Task.isCancelled {image=next}
        }
        .task(id:"\(model.region?.id ?? "")\(model.layers.modern>0)") {
            modern=nil
            guard let region=model.region,model.layers.modern>0 else {return}
            let next=await Task.detached {CollectionFiles.image(region.id+"-modern.webp")}.value
            if !Task.isCancelled {modern=next}
        }
    }
    private var hint:String {
        switch model.tool {
        case .measure: return model.ends.count==1 ? tr("Move to the second point and select","Zum zweiten Punkt bewegen und auswählen"):tr("Move to a point and select · Back to return","Zu einem Punkt bewegen und auswählen · Zurück")
        case .pin: return tr("Move to a place and select to add a pin · Back to return","Zu einem Ort bewegen und auswählen, um einen Pin zu setzen · Zurück")
        case .none:
            return GamePads.shared.connected ?
                tr("Right stick moves · Left stick turns · Triggers zoom · A opens · Y closes","Rechter Stick bewegt · Linker Stick dreht · Trigger zoomen · A öffnet · Y schließt"):
                tr("Arrows move · Select opens or zooms in · Hold to zoom out · Back to return","Pfeile bewegen · Auswahl öffnet oder vergrößert · Halten verkleinert · Zurück")
        }
    }
}

private struct RegionalMap: View {
    let model:RegionalModel
    let image,modern:UIImage?
    let crosshair:Bool
    let tr:Lang
    var body: some View {
        let view=model.camera.view
        ZStack {
            Color(hex:"#e8edea")
            if let dem=model.dem {
                TerrainModel(image:image,modern:model.sheetOnly ? nil:modern,dem:dem,camera:view,layers:shown)
                Canvas { ctx,size in
                    if model.showSites,!model.sheetOnly {sites(&ctx,size,view,dem)}
                    marks(&ctx,size,view,dem)
                    if crosshair {drawCrosshair(&ctx,size)}
                }.accessibilityHidden(true)
            }
            if image==nil {ProgressView()}
        }
    }
    private var shown:TerrainLayers {
        guard model.sheetOnly else {return model.layers}
        return TerrainLayers(opacity:1,shade:false)
    }
    private func sites(_ ctx:inout GraphicsContext,_ size:CGSize,_ view:TerrainCamera,_ dem:Elevation) {
        var chosen:(CGPoint,[Int])?
        for group in model.groups(scale:view.scale(size)).reversed() {
            let active=model.selected.map(group.contains) ?? false
            let site=model.site(active ? model.selected!:group[0]),p=view.project(site.x,site.y,in:size,on:dem)
            guard p.x > -30,p.y > -30,p.x<size.width+30,p.y<size.height+30 else {continue}
            if active {chosen=(p,group);continue}
            draw(&ctx,p,group,site,ring:nil)
        }
        if let (p,group)=chosen,let i=model.selected {draw(&ctx,p,group,model.site(i),ring:.gold)}
    }
    private func draw(_ ctx:inout GraphicsContext,_ p:CGPoint,_ group:[Int],_ site:Site,ring:Color?) {
        let mixed=group.count>1 && Set(group.map { model.site($0).category }).count>1 && ring==nil
        let r=group.count>1 ? min(24,15+2*log2(Double(group.count))):15.0
        func disc(_ r:Double,_ color:Color) {ctx.fill(Path(ellipseIn:CGRect(x:p.x-r,y:p.y-r,width:2*r,height:2*r)),with:.color(color))}
        if let ring {disc(r+8,ring)}
        disc(r+3.5,mixed ? .white:SiteSymbols.colors[site.period] ?? .ink)
        disc(r+1.5,.white)
        disc(r,mixed ? .night:SiteSymbols.colors[site.category] ?? .night)
        if mixed {
            ctx.draw(Text("\(group.count)").font(.system(size:18,weight:.bold)).foregroundStyle(.white),at:p)
        }else {
            let k=r/16
            let glyph=(SiteSymbols.paths[site.category] ?? Path()).applying(CGAffineTransform(translationX:-12,y:-12).concatenating(CGAffineTransform(a:k,b:0,c:0,d:k,tx:p.x,ty:p.y)))
            ctx.stroke(glyph,with:.color(.white),style:StrokeStyle(lineWidth:2.4*k,lineCap:.round,lineJoin:.round))
            if group.count>1 {
                let label=ctx.resolve(Text("\(group.count)").font(.system(size:16,weight:.semibold)).foregroundStyle(Color.ink)),w=label.measure(in:size200).width+12
                let box=CGRect(x:p.x+r*0.5,y:p.y-r-10,width:max(22,w),height:21)
                ctx.fill(Path(roundedRect:box,cornerRadius:10.5),with:.color(.white))
                ctx.draw(label,at:CGPoint(x:box.midX,y:box.midY))
            }
        }
    }
    private var size200:CGSize {CGSize(width:200,height:50)}
    private func marks(_ ctx:inout GraphicsContext,_ size:CGSize,_ view:TerrainCamera,_ dem:Elevation) {
        func label(_ text:String,_ p:CGPoint,_ color:Color) {
            let label=ctx.resolve(Text(text).font(.system(size:20,weight:.semibold)).foregroundStyle(.white)),s=label.measure(in:size)
            let box=CGRect(x:p.x-s.width/2-10,y:p.y-s.height-24,width:s.width+20,height:s.height+8)
            ctx.fill(Path(roundedRect:box,cornerRadius:8),with:.color(color))
            ctx.draw(label,at:CGPoint(x:box.midX,y:box.midY))
            let dot=Path(ellipseIn:CGRect(x:p.x-8,y:p.y-8,width:16,height:16))
            ctx.fill(dot,with:.color(color));ctx.stroke(dot,with:.color(.white),lineWidth:3)
        }
        let points=model.ends+(model.tool == .measure && model.ends.count==1 ? [view.center]:[])
        if points.count==2 {
            var path=Path()
            for i in 0...32 {
                let t=Double(i)/32,p=view.project(points[0].x+(points[1].x-points[0].x)*t,points[0].y+(points[1].y-points[0].y)*t,in:size,on:dem)
                if i==0 {path.move(to:p)} else {path.addLine(to:p)}
            }
            ctx.stroke(path,with:.color(.white),lineWidth:7)
            ctx.stroke(path,with:.color(.accent),style:StrokeStyle(lineWidth:4,dash:[12,7]))
        }
        for (i,p) in model.ends.enumerated() {label(i==0 ? "A":"B",view.project(p.x,p.y,in:size,on:dem),.accent)}
        for (i,p) in model.pins.enumerated() {label("\(i+1)",view.project(p.x,p.y,in:size,on:dem),Color(hex:"#b73722"))}
    }
}

private struct SheetSettings: View {
    @Bindable var model:RegionalModel
    let tr:Lang
    @AppStorage("languageDE") private var de=Lang.preferred
    var body: some View {
        if let region=model.region {
            ScrollView {
                VStack(alignment:.leading,spacing:12) {
                    Choice(title:tr("Region","Region"),value:Binding(get:{region.id},set:{ id in Region.all.first { $0.id==id }.map(model.open) }),
                           options:Region.all.map { ($0.id,tr($0.title)) })
                    Choice(title:tr("Sheet","Karte"),value:$model.sheet,options:region.layers.indices.map { ($0,tr(region.layers[$0].year)+" · "+tr(region.layers[$0].title)) })
                    Choice(title:tr("View","Ansicht"),value:Binding(get:{model.camera.raised},set:{model.sheetOnly=false;model.camera.set(raised:$0)}),
                           options:[(true,tr("3D terrain","3D-Gelände")),(false,tr("2D map","2D-Karte"))])
                    Heading(text:tr("Layers","Ebenen"))
                    Group {
                        Choice(title:tr("Historic map","Historische Karte"),value:$model.layers.opacity,options:[0,0.25,0.5,0.75,1].map { ($0,"\(Int($0*100)) %") })
                        Choice(title:tr("Modern map","Heutige Karte"),value:$model.layers.modern,options:[0,0.25,0.5,0.75,1].map { ($0,"\(Int($0*100)) %") })
                        Choice(title:tr("Relief","Überhöhung"),value:$model.gain,options:Array(Set([1,2,3,5,8,10,12,16,20,30,region.gain])).sorted().map { ($0,"\(Int($0))×") }).disabled(!model.camera.raised)
                        Switch(title:tr("Hillshading","Schummerung"),on:$model.layers.shade)
                        Switch(title:tr("Contours","Höhenlinien")+" · \(Int(region.step)) m",on:Binding(get:{model.layers.contours>0},set:{model.layers.contours=$0 ? region.step:0}))
                    }.disabled(model.sheetOnly)
                    Switch(title:tr("Sheet only","Nur das Kartenblatt"),on:$model.sheetOnly)
                    HStack(spacing:12) {
                        IconButton(title:tr("Zoom in","Vergrößern"),icon:"plus") {model.camera.zoom(by:1.5)}
                        IconButton(title:tr("Zoom out","Verkleinern"),icon:"minus") {model.camera.zoom(by:1/1.5)}
                        IconButton(title:tr("Turn left","Nach links drehen"),icon:"rotate.left") {model.camera.turn(by:-Double.pi/8)}.disabled(!model.camera.raised)
                        IconButton(title:tr("Turn right","Nach rechts drehen"),icon:"rotate.right") {model.camera.turn(by:Double.pi/8)}.disabled(!model.camera.raised)
                        IconButton(title:tr("Reset view","Ansicht zurücksetzen"),icon:"arrow.counterclockwise") {model.camera.reset()}
                    }.padding(.top,6)
                    Heading(text:tr("Language","Sprache"))
                    Button(de ? "English":"Deutsch") {de.toggle()}.buttonStyle(.tv)
                }.padding(.vertical,8).padding(.horizontal,14).padding(.bottom,60)
            }.padding(.horizontal,-14)
        }
    }
}

private struct SiteBrowser: View {
    @Bindable var model:RegionalModel
    let tr:Lang
    var body: some View {
        ScrollView {
            LazyVStack(alignment:.leading,spacing:10) {
                Switch(title:tr("Show sites","Fundorte zeigen"),on:$model.showSites)
                SearchField(prompt:tr("Name, type or number","Name, Art oder Nummer"),text:$model.query)
                Choice(title:tr("Period","Epoche"),value:$model.period,options:[("",tr("All periods","Alle Epochen"))]+SiteSymbols.shared.periods.map { ($0.id,tr($0.title)) })
                Heading(text:tr("Categories","Kategorien"))
                HStack(spacing:12) {
                    Button(tr("All","Alle")) {model.hidden=[]}
                    Button(tr("None","Keine")) {model.hidden=Set(SiteSymbols.shared.categories.map(\.id))}
                }.buttonStyle(.tv)
                ForEach(SiteSymbols.shared.categories.filter { model.counts[$0.id] != nil }) { c in
                    Switch(title:tr(c.title)+" · "+tr.number(model.counts[c.id] ?? 0),
                           on:Binding(get:{!model.hidden.contains(c.id)},set:{if $0 {model.hidden.remove(c.id)} else {model.hidden.insert(c.id)}}),color:Color(hex:c.color))
                }
                Text(tr.number(model.found.count)+" "+tr("sites","Fundorte")).font(.small).foregroundStyle(Color.quiet).padding(.vertical,6)
                ForEach(model.found,id:\.self) { i in
                    let site=model.site(i)
                    Button {model.showSites=true;model.choose(i)} label: {
                        VStack(alignment:.leading,spacing:3) {
                            Text(site.name)
                            Text(tr(SiteSymbols.title(site.period))+" · "+site.source).font(.small).opacity(0.75)
                        }.frame(maxWidth:.infinity,alignment:.leading)
                    }.buttonStyle(.tv(.row,on:model.selected==i))
                }
            }.padding(.vertical,8).padding(.horizontal,14).padding(.bottom,60)
        }.padding(.horizontal,-14)
    }
}

private struct MapTools: View {
    @Bindable var model:RegionalModel
    let tr:Lang
    let start:()->Void
    var body: some View {
        ScrollView {
            VStack(alignment:.leading,spacing:12) {
                Heading(text:tr("Distance","Entfernung"))
                if let metres=model.metres {Text(metres<1000 ? tr.number(metres)+" m":tr.number(metres/1000,digits:2)+" km").font(.system(size:40,weight:.semibold)).monospacedDigit()}
                HStack(spacing:12) {
                    Button {model.ends=[];model.tool = .measure;start()} label: {Label(tr("Measure two points","Zwei Punkte messen"),systemImage:"ruler")}
                    Button(tr("Clear","Löschen")) {model.ends=[]}.disabled(model.ends.isEmpty)
                }.buttonStyle(.tv)
                Heading(text:tr("Pins","Pins"))
                Button {model.tool = .pin;start()} label: {Label(tr("Add pins","Pins setzen"),systemImage:"mappin")}.buttonStyle(.tv)
                ForEach(Array(model.pins.enumerated()),id:\.offset) { i,p in
                    HStack(spacing:8) {
                        Button {model.camera.center(p.x,p.y,zoom:3)} label: {
                            VStack(alignment:.leading,spacing:3) {
                                Text("Pin \(i+1)")
                                Text(place(p)).font(.small).opacity(0.75)
                            }.frame(maxWidth:.infinity,alignment:.leading)
                        }.buttonStyle(.tv(.row))
                        IconButton(title:tr("Delete pin","Pin löschen"),icon:"trash") {model.pins.remove(at:i)}
                    }
                }
                Text(tr("Pins and measurements last until you change the region.","Pins und Messungen bleiben bis zum Wechsel der Region.")).font(.small).foregroundStyle(Color.quiet)
            }.padding(.vertical,8).padding(.horizontal,14).padding(.bottom,60)
        }.padding(.horizontal,-14)
    }
    private func place(_ p:CGPoint)->String {model.region.map { tr.position($0.position(p.x,p.y),digits:4) } ?? ""}
}

private struct SiteCard: View {
    let model:RegionalModel
    let site:Site
    let tr:Lang
    let interactive:Bool
    var body: some View {
        let color=SiteSymbols.colors[site.category] ?? .night
        var seen=Set<Site.Item>()
        let items=site.items.filter { seen.insert($0).inserted }
        Card(tone:color) {
            Text(tr(SiteSymbols.title(site.category))+" · "+tr(SiteSymbols.title(site.period))).font(.caption24).foregroundStyle(color)
            Text(site.name).font(.story(34)).fixedSize(horizontal:false,vertical:true)
            VStack(alignment:.leading,spacing:8) {
                ForEach(items.prefix(8),id:\.self) { item in
                    VStack(alignment:.leading,spacing:1) {
                        Text(item.type)
                        Text(tr(SiteSymbols.title(item.period))+(item.years.map { " · "+tr.year($0[0])+" – "+tr.year($0[1]) } ?? "")).font(.small).foregroundStyle(Color.quiet)
                    }
                }
                if items.count>8 {Text("+ \(items.count-8)").font(.small).foregroundStyle(Color.quiet)}
            }.font(.copy)
            Text(site.source).font(.system(size:19)).foregroundStyle(Color.quiet)
            if interactive || model.group.count>1 {
                HStack(spacing:12) {
                    if model.group.count>1 {
                        if interactive {IconButton(title:tr("Previous here","Vorheriger hier"),icon:"chevron.left") {model.step(-1)}}
                        Text("\((model.group.firstIndex(of:model.selected ?? -1) ?? 0)+1) / \(model.group.count)").font(.small).monospacedDigit()
                        if interactive {IconButton(title:tr("Next here","Nächster hier"),icon:"chevron.right") {model.step(1)}}
                    }
                    Spacer(minLength:0)
                    if interactive {IconButton(title:tr("Close","Schließen"),icon:"xmark") {model.close()}}
                }
            }
        }.frame(width:520).focusSection()
    }
}

private struct RegionalDock: View {
    let model:RegionalModel
    let tr:Lang
    var body: some View {
        if let region=model.region {
            let c=model.camera.view.center,height=model.dem?.metres(c.x,c.y) ?? 0,sheet=region.layers[model.sheet]
            HStack(alignment:.top,spacing:30) {
                VStack(alignment:.leading,spacing:4) {
                    Text(tr(region.title)+" · "+tr(sheet.title)+" · "+tr(sheet.year)).font(.label)
                    Text("Copernicus GLO-30 · SLKS · © OpenStreetMap contributors, ODbL · Wikidata · OpenMapTiles").font(.system(size:19)).foregroundStyle(Color.quiet)
                }.lineLimit(1).minimumScaleFactor(0.7)
                Spacer()
                VStack(alignment:.trailing,spacing:4) {
                    Text(tr.position(region.position(c.x,c.y),digits:4)).font(.label)
                    Text(tr("Elevation at the centre","Höhe in der Mitte")+" "+tr.number(height,digits:1)+" m").font(.small).foregroundStyle(Color.quiet)
                }.monospacedDigit()
            }
        }
    }
}
