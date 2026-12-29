import SwiftUI

struct AtlasTV: View {
    @Environment(Pages.self) private var pages
    @State private var model:AtlasModel
    @State private var full=false
    @Environment(\.tale) private var tale
    @State private var tab=0
    @State private var wall=InventionWall()
    @State private var browsing=false
    @State private var stage=CGSize(width:1300,height:700)
    @AppStorage("languageDE") private var de=Lang.preferred
    @AppStorage("fullTime") private var timeline=true
    private var tr:Lang {Lang(de:de)}

    init(area:String,chart:String,query:String,event:Int?=nil,look:AtlasModel.Look?=nil) {_model=State(initialValue:AtlasModel(area:area,chart:chart,query:query,event:event,look:look))}
    /// Opens with any one journey. "cook" shows Cook and Forster, a type or an empty text the journeys of the archive.
    init(journeys:String?,trip:String?=nil) {_model=State(initialValue:AtlasModel(journeys:journeys,trip:trip))}

    var body: some View {
        Workspace(full:full || tale != nil,docked:tale==nil && timeline && !model.discovery && model.tour==nil && model.sail==nil) {
            VStack(alignment:.leading,spacing:14) {
                header
                if model.failed {
                    ContentUnavailableView(tr("Archive unavailable","Archiv nicht verfügbar"),systemImage:"exclamationmark.triangle")
                }else if tab==1 {
                    MapSettings(model:model,tr:tr)
                }else if model.tour != nil {
                    TourChapters(model:model,tr:tr)
                }else if model.sail != nil {
                    SailMoments(model:model,tr:tr)
                }else if model.discovery {
                    if tab==2 {ShownJourneys(model:model,tr:tr)} else {JourneyFinder(model:model,tr:tr)}
                }else {
                    EventBrowser(model:model,tr:tr) {model.playing=false;browsing=true}
                }
            }
        } stage: {
            AtlasMap(model:model,crosshair:full)
                .onGeometryChange(for:CGSize.self) { $0.size } action: { stage=$0 }
                .overlay(alignment:.bottomTrailing) {if !full,tale==nil {credit}}
                .overlay(alignment:.topTrailing) {card.padding(28).padding(.top,full ? 30:8)}
                .overlay(alignment:.bottom) {if full {Hint(text:hint)}}
                .mapRemote(full) { model.camera.nudge($0,$1) } select: {
                    let projection=WorldProjection(size:stage,view:model.camera.view,gain:model.gain)
                    if model.pick(projection) {return}
                    let closer={ @MainActor in if model.camera.target.zoom>=model.camera.closest*0.99 {model.home()} else {model.camera.zoom(by:model.camera.target.zoom>60 ? 2.5:1.7)} }
                    if model.chart.vector,!model.discovery {DrawnMap.shared.pick { hit in if hit {model.closeEvent()} else {closer()} }} else {closer()}
                } hold: {
                    model.camera.zoom(by:model.camera.target.zoom>100 ? 0.4:1/1.7)
                } exit: {full=false}
        } dock: {
            if model.tour != nil {TourPlayer(model:model,tr:tr)}
            else if model.sail != nil {SailPlayer(model:model,tr:tr)}
            else if model.discovery {StationDock(model:model,tr:tr)}
            else {EraDock(model:model,quiet:full,tr:tr)}
        }
        .onFrame(full:full) { dt,input in
            if browsing {return}
            if input.toggleFull {full.toggle()}
            model.tick(dt,input)
        }
        .onAppear {
            let fresh=model.events.isEmpty
            model.start()
            // A hunt needs its map first, everything else opens with the page.
            if fresh,let tale {model.tell(tale)}
            #if DEBUG
            if UserDefaults.standard.bool(forKey:"full") {full=true}
            #endif
        }
        .onChange(of:tale) { _,next in if let next,next.kind=="map" {model.tell(next)} }
        .onDisappear {model.playing=false;DrawnMap.shared.closeCard()}
        // A button of a map leads to another section.
        .onChange(of:model.linked) { _,page in
            guard let page else {return}
            model.linked=nil
            pages.open(page)
        }
        .onPlayPauseCommand {model.toggle()}
        .onExitCommand(perform:full || model.visiting ? nil:model.tour != nil ? { model.endTour() }:model.sail != nil ? { model.endSail() }:nil)
        .onChange(of:model.discovery) {tab=0}
        .fullScreenCover(isPresented:$browsing) {
            InventionsTV(wall:wall) { event,region in
                browsing=false
                model.visit(event,in:region)
            } person: { person,work in
                browsing=false
                model.show(inventor:person,work:work)
            }
        }
    }

    private var hint:String {
        GamePads.shared.connected ?
            tr("Sticks move · Triggers zoom · L1/R1 previous and next · A opens · Y closes","Sticks bewegen · Trigger zoomen · L1/R1 zurück und weiter · A öffnet · Y schließt"):
            tr("Arrows move · Select opens or zooms in · Hold to zoom out · Back to return","Pfeile bewegen · Auswahl öffnet oder vergrößert · Halten verkleinert · Zurück")
    }
    private var credit:some View {
        Text((model.chart.id.isEmpty ? "":(model.chart.vector && !DrawnMap.shared.credit.isEmpty ? DrawnMap.shared.credit:model.chart.credit)+" · ")+"Natural Earth"+(model.shown.isEmpty ? "":tr(" · Schematic routes"," · Schematische Routen")))
            .font(.system(size:19)).foregroundStyle(.white.opacity(0.9)).lineLimit(2).multilineTextAlignment(.trailing)
            .padding(.horizontal,14).padding(.vertical,6)
            .background(Color.night.opacity(0.65),in:RoundedRectangle(cornerRadius:14)).padding(16).padding(.leading,300)
    }
    private var header:some View {
        VStack(alignment:.leading,spacing:16) {
            PageTitle(title:model.discovery ? "Discovering the World":tr("History of the World","Weltgeschichte"),tr:tr)
            HStack(spacing:12) {
                Button(model.discovery ? tr("Journeys","Reisen"):tr("Events","Ereignisse")) {tab=0}.buttonStyle(.tv(on:tab==0))
                if model.discovery && model.tour==nil {
                    Button(tr("Shown","Gezeigt")) {tab=2}.buttonStyle(.tv(on:tab==2))
                }
                Button(tr("Map","Karte")) {tab=1}.buttonStyle(.tv(on:tab==1))
                Spacer(minLength:0)
                IconButton(title:tr("Full screen","Vollbild"),icon:"arrow.up.left.and.arrow.down.right") {full=true}
            }
        }
    }
    @ViewBuilder private var card:some View {
        if !model.discovery,let event=model.selected {
            EventCard(model:model,event:event,group:tale==nil ? model.group:[event],tr:tr,interactive:!full && tale==nil,room:stage.height-(full ? 170:60)) { model.choose($0,near:model.group,centre:false) } follow: {
                if let e=model.expeditions.first(where:{ $0.id==event.route }) {model.play([e])}
            } hunt: {model.play($0)} close: {model.closeEvent()}
        }else if full,let sail=model.sail {
            Card(tone:.night) {
                Text(SailPlayer.date(sail.time,sail.voyage,tr)).font(.caption24).monospacedDigit()
                Text(tr(sail.moment.name)).font(.story(36)).fixedSize(horizontal:false,vertical:true)
                Text(tr(sail.moment.text)).font(.copy).lineSpacing(4).fixedSize(horizontal:false,vertical:true)
            }.frame(width:560)
        }else if !model.discovery,let part=DrawnMap.shared.card {
            PlaceCard(part:part,tr:tr,interactive:!full)
        }else if !model.discovery,!full,tale==nil,model.sail==nil,!DrawnMap.shared.sheets.isEmpty {
            SheetsCard(sheets:DrawnMap.shared.sheets,tr:tr)
        }else if model.discovery,model.tour==nil,let i=model.station,model.stations.indices.contains(i) {
            let (route,stop)=model.stations[i]
            StopCard(stop:stop,journey:route.map { tr($0.expedition.title) } ?? tr("Georg Forster’s life","Georg Forsters Leben"),color:model.color(route?.id ?? "life"),tr:tr)
        }else if full,let tour=model.tour {
            let stop=tour.route.stops[tour.stop]
            StopCard(stop:stop,journey:tr(tour.route.expedition.title),color:tour.ink,tr:tr)
        }
    }
}

private struct AtlasMap: View {
    let model:AtlasModel
    let crosshair:Bool
    @AppStorage("languageDE") private var de=Lang.preferred
    @AppStorage(BattleTone.key) private var tone=""
    @Environment(\.displayScale) private var scale
    @State private var size=CGSize.zero
    @State private var harbour=Harbour()
    // Read here, so that a new size draws the map again.
    @AppStorage(ShipSize.key) private var shipSize=ShipSize.usual
    @AppStorage(ShipSize.lookKey) private var shipLook=ShipSize.deep
    var body: some View {
        let frame=model.frame(size:size,scale:scale,german:de) { model.sail==nil ? EventLayout(model,$0,german:de,crosshair:crosshair).boxes:[] }
        let tour=model.tour,sample=tour.map { $0.track.sample($0.time) }
        let routes=model.visibleRoutes,colors=Dictionary(uniqueKeysWithValues:routes.map { ($0.id,model.color($0.id)) })
        // Read here, so that the map is drawn again when a ship arrives.
        let _=(DrawnMap.shared.ships.count,shipSize,shipLook)
        let history = !model.discovery,groups=model.sail==nil ? model.ranked.count:0,station=model.station
        WorldMap(camera:model.camera,chart:model.chart,opacity:model.opacity,gain:model.gain,tone:history ? .named(tone):nil,drawn:frame != nil) { ctx,projection in
            if projection.view.zoom>1.8,!model.chart.vector,model.chart.id.isEmpty || model.opacity<0.3 {
                Rivers.draw(&ctx,projection,color:Color(hex:history ? BattleTone.river ?? "#2f7480":"#2f7480"))
            }
            func stroke(_ legs:[Leg],_ color:Color,_ full:Double) {
                let less=slim(projection,full),width=full*less
                for leg in legs {
                    let path=projection.path(leg.points)
                    ctx.stroke(path,with:.color(Color(hex:"#ffffe9").opacity(0.8)),style:StrokeStyle(lineWidth:width+3*less,lineCap:.round,lineJoin:.round,dash:leg.dash.map { $0*CGFloat(less) }))
                    ctx.stroke(path,with:.color(color),style:StrokeStyle(lineWidth:width,lineCap:.round,lineJoin:.round,dash:leg.dash.map { $0*CGFloat(less) }))
                }
            }
            if let tour,let sample {
                let whole=projection.path(tour.route.points),less=slim(projection,2.5)
                ctx.stroke(whole,with:.color(Color(hex:"#19373d").opacity(0.75)),style:StrokeStyle(lineWidth:5*less,dash:[7*less,10*less]))
                ctx.stroke(whole,with:.color(Color(hex:"#fff9de")),style:StrokeStyle(lineWidth:2.5*less,dash:[7*less,10*less]))
                stroke(sample.done,tour.ink,4.5)
                let p=projection.point(sample.location),vessel=tour.route.expedition.vessel(sample.mode,tour.stop+1) ?? (Self.wheels[tour.route.id]==nil ? Self.walkers[sample.mode]:nil),wide=100*ShipSize.of(projection)
                stops(ctx:&ctx,projection,tour.route.stops.enumerated().map { ($1,tour.ink,$0==tour.stop,$0>tour.stop) },names:true,
                      around:p.map { p in vessel.map { Harbour.box($0,p,wide) } ?? CGRect(x:p.x-23,y:p.y-23,width:46,height:46) })
                if let p {
                    if let vessel {
                        // The bow points where the journey goes. On a course straight up or down it stays as it was.
                        if let next=sample.next.flatMap(projection.point),abs(next.x-p.x)>abs(next.y-p.y)*0.35,abs(next.x-p.x)>=0.01 {harbour.left=next.x<p.x}
                        ship(&ctx,vessel,at:p,wide:wide,left:harbour.left)
                    }else {
                        let icon=sample.mode=="air" ? "airplane":["land","polar"].contains(sample.mode) ? Self.wheels[tour.route.id] ?? "figure.walk":"sailboat.fill"
                        mark(&ctx,at:p,size:46,color:tour.ink,icon:icon,ring:.gold)
                    }
                }
            }else {
                for route in routes {stroke(route.legs,colors[route.id] ?? .accent,routes.count>12 ? 2.5:3.5)}
                if history {
                    let layout=groups>0 ? EventLayout(model,projection,german:de,crosshair:crosshair):nil
                    _=fleet(&ctx,projection,routes,clear:(layout?.marks ?? []).map { CGRect(x:$0.p.x-$0.half,y:$0.p.y-$0.half,width:2*$0.half,height:2*$0.half) }+(layout?.names ?? []).map(\.box))
                    if let layout {events(&ctx,layout)}
                }else {
                    let all=model.stations
                    stops(ctx:&ctx,projection,all.enumerated().map { ($1.stop,colors[$1.route?.id ?? ""] ?? Color(hex:"#536375"),$0==station,false) },names:routes.count<4 || projection.view.zoom>2,fleet:routes)
                }
            }
            if crosshair {drawCrosshair(&ctx,projection.size)}
        }
        .onGeometryChange(for:CGSize.self) { $0.size } action: { size=$0 }
        .onChange(of:frame,initial:true) { _,frame in if let frame {DrawnMap.shared.draw(frame)} }
    }
    /// Journeys on wheels. All others over land and ice go on foot, with a flat walker of src/shipArt.js.
    private static let wheels=["pekingparis":"car.fill","stinnes":"car.fill","croisiere":"car.fill","hedin-1933":"car.fill","stevens":"bicycle","murphy":"bicycle"]
    private static let walkers=["land":"walker","polar":"icewalker"]
    /// A vessel above its place on the course.
    private func ship(_ ctx:inout GraphicsContext,_ name:String,at p:CGPoint,wide:Double,left:Bool) {
        guard let image=DrawnMap.shared.ship(name,left:left,wide:wide*scale) else {return}
        ctx.draw(Image(decorative:image,scale:1),in:Harbour.box(name,p,wide))
    }
    /// The ship of each journey on its route, where it covers no stop and no other ship. It keeps its place while it can.
    private func fleet(_ ctx:inout GraphicsContext,_ projection:WorldProjection,_ routes:[Route],clear taken:[CGRect])->[CGRect] {
        let wide=(routes.count>12 ? 34:52)*ShipSize.of(projection),room=CGRect(origin:.zero,size:projection.size).insetBy(dx:6,dy:6)
        var drawn:[CGRect]=[]
        for route in routes {
            for m in harbour.berths(route) {
                guard let p=projection.point(m.at) else {continue}
                let box=Harbour.box(m.name,p,wide).insetBy(dx:wide*0.03,dy:0)
                guard room.contains(box),!drawn.contains(where:{ $0.intersects(box) }),!taken.contains(where:{ $0.intersects(box) }) else {continue}
                ship(&ctx,m.name,at:p,wide:wide,left:projection.point(m.next).map { $0.x<p.x } ?? false)
                drawn.append(box)
                harbour.last[route.id]=m
                break
            }
        }
        return drawn
    }
    private func mark(_ ctx:inout GraphicsContext,at p:CGPoint,size:Double,color:Color,icon:String,ring:Color?=nil) {
        let box=CGRect(x:p.x-size/2,y:p.y-size/2,width:size,height:size)
        if let ring {ctx.fill(Path(ellipseIn:box.insetBy(dx:-6,dy:-6)),with:.color(ring))}
        ctx.fill(Path(ellipseIn:box.insetBy(dx:-2,dy:-2)),with:.color(.white))
        ctx.fill(Path(ellipseIn:box),with:.color(color))
        var image=ctx.resolve(Image(systemName:icon))
        image.shading = .color(.white)
        let k=size*0.58/max(image.size.width,image.size.height)
        ctx.draw(image,in:CGRect(x:p.x-image.size.width*k/2,y:p.y-image.size.height*k/2,width:image.size.width*k,height:image.size.height*k))
    }
    /// Groups show their count in a ring split by topic. Minor events are plain dots. Sizes follow the web at one and a half times.
    private func events(_ ctx:inout GraphicsContext,_ layout:EventLayout) {
        for m in layout.marks where !m.chosen {
            let kind=EventKind.named(m.event.category),size=2*m.half
            if m.group.items.count>1 {ring(&ctx,m.p,size,m.group)}
            else if m.event.importance==0 {dot(&ctx,m.p,size,kind.color)}
            else {mark(&ctx,at:m.p,size:size,color:kind.color,icon:kind.icon)}
        }
        if let s=layout.marks.first(where:\.chosen) {
            let kind=EventKind.named(s.event.category)
            mark(&ctx,at:s.p,size:2*s.half,color:kind.color,icon:kind.icon,ring:.gold)
        }
        for name in layout.names {
            let font=Font.system(size:EventLayout.letters,weight:name.bold ? .bold:.semibold)
            let halo=ctx.resolve(Text(name.text).font(font).foregroundStyle(Color(hex:"#f7fbf4").opacity(0.85))),at=CGPoint(x:name.box.midX,y:name.box.midY)
            for (dx,dy) in [(-2.0,0.0),(2,0),(0,-2),(0,2),(-1.4,-1.4),(1.4,1.4),(-1.4,1.4),(1.4,-1.4)] {ctx.draw(halo,at:CGPoint(x:at.x+dx,y:at.y+dy))}
            ctx.draw(Text(name.text).font(font).foregroundStyle(Color(hex:"#16302a")),at:at)
        }
    }
    private func dot(_ ctx:inout GraphicsContext,_ p:CGPoint,_ size:Double,_ color:Color) {
        let box=CGRect(x:p.x-size/2,y:p.y-size/2,width:size,height:size)
        ctx.fill(Path(ellipseIn:box),with:.color(.white))
        ctx.fill(Path(ellipseIn:box.insetBy(dx:2.2,dy:2.2)),with:.color(color))
    }
    private func ring(_ ctx:inout GraphicsContext,_ p:CGPoint,_ size:Double,_ group:Cluster) {
        func circle(_ r:Double)->Path {Path(ellipseIn:CGRect(x:p.x-r,y:p.y-r,width:2*r,height:2*r))}
        let r=size/2
        ctx.fill(circle(r+1.5),with:.color(.white))
        for part in group.mix {
            var slice=Path()
            slice.move(to:p)
            slice.addArc(center:p,radius:r,startAngle:.degrees(part.from*360-90),endAngle:.degrees(part.to*360-90),clockwise:false)
            ctx.fill(slice,with:.color(part.color))
        }
        ctx.fill(circle(r-5),with:.color(.white))
        let n=group.items.count
        ctx.draw(Text(n>999 ? "999+":"\(n)").font(.system(size:n>99 ? 15:17,weight:.bold)).foregroundStyle(Color.ink),at:p)
    }
    /// Stops with place names fitted around each other.
    private func stops(ctx:inout GraphicsContext,_ projection:WorldProjection,_ list:[(stop:Stop,color:Color,active:Bool,ahead:Bool)],names:Bool,fleet routes:[Route]=[],around ship:CGRect?=nil) {
        let placed=list.compactMap { item in projection.point(item.stop.position).flatMap { projection.visible($0) ? (item,$0):nil } }
        for (item,p) in placed.sorted(by:{ !$0.0.active && $1.0.active }) {
            // Small beads, so that the ships stand out. A stop ahead is hollow, the open one has a ring.
            let r=1.5*(names ? item.active ? 4.2:3.4:2)*ShipSize.stops(projection),dark=Color(hex:"#122e36"),pale=Color(hex:"#fffdf4")
            func bead(_ r:Double,_ color:Color) {ctx.fill(Path(ellipseIn:CGRect(x:p.x-r,y:p.y-r,width:2*r,height:2*r)),with:.color(color))}
            if item.active {bead(r+7.5,dark.opacity(0.7));bead(r+6,pale);bead(r+3.3,item.color);bead(r+0.6,pale)}
            else {bead(r+(names ? 3.6:2.1),dark.opacity(0.6));bead(r+(names ? 2.4:1.35),pale)}
            bead(item.active ? r-1.8:r,item.color)
            if item.ahead {bead(r-2.4,pale)}
        }
        var boxes=fleet(&ctx,projection,routes,clear:placed.map { CGRect(x:$0.1.x-6,y:$0.1.y-6,width:12,height:12) }),used=Set<String>()
        if let ship {boxes.append(ship)}
        for (item,p) in placed.sorted(by:{ $0.0.active && !$1.0.active }) where names || item.active {
            let name=(de ? item.stop.name[1]:item.stop.name[0]).components(separatedBy:" · ")[0]
            guard !used.contains(name) else {continue}
            let font=Font.system(size:item.active ? 24:20,weight:item.active ? .bold:.semibold)
            let label=ctx.resolve(Text(name).font(font).foregroundStyle(item.active ? Color(hex:"#ffe89a"):.white)),size=label.measure(in:projection.size)
            // Where the ship stands in the way, the name goes just beyond it.
            let beyond=ship.map { [($0.maxX+7,p.y-size.height/2),($0.minX-size.width-7,p.y-size.height/2)] } ?? []
            for (x,y) in [(p.x+17,p.y-size.height/2)]+(ship?.insetBy(dx:-20,dy:-20).contains(p)==true ? beyond:[])+[(p.x-size.width-17,p.y-size.height/2),(p.x-size.width/2,p.y-size.height-15),(p.x-size.width/2,p.y+15)] {
                let box=CGRect(x:x,y:y,width:size.width,height:size.height)
                if x<4 || box.maxX>projection.size.width-4 || y<4 || boxes.contains(where:{ $0.intersects(box.insetBy(dx:-6,dy:-3)) }) {continue}
                boxes.append(box);used.insert(name)
                var halo=ctx
                halo.addFilter(.shadow(color:Color(hex:"#122e36"),radius:3))
                halo.draw(label,in:box);halo.draw(label,in:box)
                break
            }
        }
    }
}

/// How large ships and stops are drawn. Port of src/shipSize.js, at one and a half times as everything on a television.
@MainActor
enum ShipSize {
    /// From the side (drawn) or with depth from ahead (solid).
    nonisolated static let lookKey="shipStyle",deep="solid"
    static var look:String {UserDefaults.standard.string(forKey:lookKey)=="drawn" ? "drawn":deep}
    /// Larger at first than on the website, because a television stands further away.
    nonisolated static let key="shipSize",usual=60.0,choices=[20.0,30,40,60,80,100,120,150,200]
    static var percent:Double {UserDefaults.standard.object(forKey:key)==nil ? usual:min(200,max(20,UserDefaults.standard.double(forKey:key)))}
    /// Both grow with the map, from small on the whole globe to about twice that close by.
    private static func near(_ p:WorldProjection)->Double {min(1.5,max(0.75,0.8*pow(p.radius/DrawnPicture.points/350,0.3)))}
    static func of(_ p:WorldProjection)->Double {DrawnPicture.points*percent/100*near(p)}
    static func stops(_ p:WorldProjection)->Double {sqrt(percent/60*near(p))}
}

/// How much thinner a journey of the given width is drawn from afar, as slim() in src/vectorMap.js.
private func slim(_ p:WorldProjection,_ width:Double)->Double {
    let size=p.radius/DrawnPicture.points*Double.pi/180
    return max(min(1,DrawnPicture.points*0.5/width),0.28+0.72*max(0,min(1,log2(size/4)/7)))
}

/// Where the ships of the shown journeys stand.
@MainActor
private final class Harbour {
    static func box(_ name:String,_ p:CGPoint,_ wide:Double)->CGRect {
        let tall=wide*Archive.shipShape
        return CGRect(x:p.x-wide/2,y:p.y-tall*Archive.keel(name),width:wide,height:tall)
    }
    /// The ship that sails has its bow to the left.
    var left=false
    var last:[String:Mooring]=[:]
    private var known:[String:[Mooring]]=[:]
    func berths(_ route:Route)->[Mooring] {
        let all=known[route.id] ?? Mooring.of(route)
        known[route.id]=all
        return (last[route.id].map { [$0] } ?? [])+all
    }
}

/// Where the events of a view and their names go. The drawn map keeps its own names clear of these boxes.
@MainActor
private struct EventLayout {
    struct Mark {let p:CGPoint,event:Event,group:Cluster,half,weight:Double,chosen:Bool}
    struct Name {let text:String,bold:Bool,box:CGRect}
    static let letters=19.0
    private static var sizes:[String:CGSize]=[:]
    private static func measure(_ text:String,_ bold:Bool)->CGSize {
        let key=(bold ? "b":"s")+text
        if let ready=sizes[key] {return ready}
        let size=(text as NSString).size(withAttributes:[.font:UIFont.systemFont(ofSize:letters,weight:bold ? .bold:.semibold)])
        sizes[key]=size
        return size
    }
    private(set) var marks:[Mark]=[]
    private(set) var names:[Name]=[]
    var boxes:[MapFrame.Box] {
        marks.map { MapFrame.Box(left:$0.p.x-$0.half-3,top:$0.p.y-$0.half-3,right:$0.p.x+$0.half+3,bottom:$0.p.y+$0.half+3) }
            + names.map { MapFrame.Box(left:$0.box.minX-4,top:$0.box.minY,right:$0.box.maxX+4,bottom:$0.box.maxY,text:$0.text) }
    }

    init(_ model:AtlasModel,_ projection:WorldProjection,german:Bool,crosshair:Bool) {
        guard !model.ranked.isEmpty else {return}
        let selected=model.selected,size=projection.size
        // Maps that tell who held the land by date write it at the top.
        let k=DrawnPicture.points,date=["ww1","ww2","stuart","roses","vietnam"].contains(model.chart.id) ? CGRect(x:size.width/2-135*k,y:0,width:270*k,height:58*k):CGRect.null
        for group in model.groups(projection).reversed() {
            let active=selected.flatMap { s in group.items.first { $0.id==s.id } },event=active ?? group.items[0],count=group.items.count
            guard let p=projection.point(active?.position ?? group.point),projection.visible(p,margin:30) else {continue}
            let wide=active != nil ? 40:count>1 ? 31+2.4*log2(Double(count)):[20.0,31,37][min(2,event.importance)]
            if active==nil,date.intersects(CGRect(x:p.x-wide/2,y:p.y-wide/2,width:wide,height:wide)) {continue}
            marks.append(Mark(p:p,event:event,group:group,half:wide/2,weight:active != nil ? 1e9:Double(event.importance)*1e4+Double(count),chosen:active != nil))
        }
        // Names of the places of the most important markers go wherever the text fits.
        var taken=marks.map { CGRect(x:$0.p.x-$0.half-3,y:$0.p.y-$0.half-3,width:2*$0.half+6,height:2*$0.half+6) }
        if !date.isNull {taken.append(date)}
        // Keep clear of the credit line.
        taken.append(CGRect(x:size.width-300,y:size.height-60,width:300,height:60))
        if crosshair {taken.append(CGRect(x:size.width/2-30,y:size.height/2-30,width:60,height:60))}
        for s in marks.sorted(by:{ $0.weight>$1.weight }) {
            if s.event.importance==0,projection.view.zoom<9,!s.chosen {continue}
            // Among the inventors a single invention goes by its own name.
            let named=model.area==InventorData.area && s.event.groups.contains("9") && (s.chosen || s.group.items.count==1),most=named ? 32:24
            let name=named ? s.event.title[german ? 1:0]:s.event.place[german ? 1:0].components(separatedBy:" · ")[0],short=name.count>most ? name.prefix(most-1)+"…":name
            guard !short.isEmpty else {continue}
            let bold=s.chosen || s.event.importance==2,t=Self.measure(short,bold)
            for (x,y) in [(s.p.x+s.half+8,s.p.y-t.height/2),(s.p.x-s.half-8-t.width,s.p.y-t.height/2),(s.p.x-t.width/2,s.p.y+s.half+4),(s.p.x-t.width/2,s.p.y-s.half-4-t.height)] {
                let box=CGRect(x:x,y:y,width:t.width,height:t.height),room=box.insetBy(dx:-4,dy:0)
                if room.minX<4 || room.maxX>size.width-4 || room.minY<4 || room.maxY>size.height-4 || taken.contains(where:{ $0.intersects(room) }) {continue}
                taken.append(room)
                names.append(Name(text:short,bold:bold,box:box))
                break
            }
        }
    }
}

// Panels ----------------------------------------------------------------------

struct SearchField: View {
    let prompt:String
    @Binding var text:String
    var body: some View {
        TextField(prompt,text:$text).font(.label).autocorrectionDisabled()
            .overlay {Capsule().strokeBorder(Color.edge,lineWidth:1.5).allowsHitTesting(false)}
            .overlay(alignment:.trailing) {Image(systemName:"magnifyingglass").foregroundStyle(.secondary).padding(.trailing,22).allowsHitTesting(false)}
            .accessibilityIdentifier("search")
    }
}

private struct EventBrowser: View {
    @Bindable var model:AtlasModel
    let tr:Lang
    let browse:()->Void
    var body: some View {
        ScrollViewReader { proxy in
            ScrollView {
                LazyVStack(alignment:.leading,spacing:10) {
                    Choice(title:tr("Region","Region"),value:$model.area,groups:AtlasData.groups.map { (tr($0.name),$0.areas.map { ($0.id,tr($0.name)) }) })
                    if let text=Introduction.of(model.area) {IntroductionView(model:model,introduction:text,tr:tr)}
                    if let related=AtlasData.area(model.area)?.related,!related.isEmpty {
                        Heading(text:tr("Related themes","Verwandte Themen"))
                        Flow(spacing:10) {
                            ForEach(related,id:\.id) { link in
                                Button {model.area=link.id} label: {
                                    HStack(spacing:8) {
                                        if link.side<0 {Image(systemName:"chevron.left").font(.system(size:18))}
                                        Text(tr(AtlasData.area(link.id)?.name ?? ["",""]))
                                        if link.side>0 {Image(systemName:"chevron.right").font(.system(size:18))}
                                    }
                                }.buttonStyle(.tv)
                            }
                        }
                    }
                    SearchField(prompt:tr("Event, person or place","Ereignis, Person oder Ort"),text:$model.eventQuery)
                    Flow(spacing:10) {
                        Button(tr("All","Alle")) {model.kind=""}.buttonStyle(.tv(on:model.kind.isEmpty))
                        ForEach(EventKind.all) { kind in
                            Button {model.kind=model.kind==kind.id ? "":kind.id} label: {
                                HStack(spacing:10) {Badge(icon:kind.icon,color:kind.color);Text(tr(kind.name))}
                            }.buttonStyle(.tv(on:model.kind==kind.id))
                        }
                    }.accessibilityElement(children:.contain).accessibilityLabel(tr("Topics","Themen"))
                    Switch(title:tr("Highlights only","Nur Höhepunkte"),on:$model.highlights)
                    Switch(title:tr("Inventions","Erfindungen"),on:$model.inventions).disabled(model.area=="9")
                    Button(action:browse) {Label(tr("Inventions, inventors, specials","Erfindungen, Erfinder, Specials"),systemImage:"square.grid.2x2")}.buttonStyle(.tv)
                    Switch(title:tr("Art and music","Kunst und Musik"),on:$model.arts).disabled(model.area==ArtData.mark)
                    if let year=model.rulingYear {
                        NavigationLink(value:Destination.rulers(.init(area:model.area,year:year))) {Label(tr("Rulers and family trees","Herrscher und Stammbäume"),systemImage:"crown")}.buttonStyle(.tv)
                    }
                    Text("\(tr.number(model.rows.count)) \(tr("events","Ereignisse")) · \(tr.number(model.placeCount)) \(tr("places","Orte"))").font(.small).foregroundStyle(Color.quiet).padding(.vertical,6)
                    ForEach(model.rows) { event in
                        Button {model.playing=false;model.choose(event)} label: {EventLine(event:event,tr:tr)}.buttonStyle(.tv(.row,on:model.selected?.id==event.id)).id(event.id)
                    }
                }.padding(.vertical,8).padding(.horizontal,14).padding(.bottom,60)
            }.padding(.horizontal,-14)
            .onChange(of:model.selected?.id) { _,id in
                // An event of the introduction stands beside it already, where the focus is.
                if let id,!model.chapterEvents.contains(where:{ $0.id==id }) {proxy.scrollTo(id,anchor:.center)}
            }
        }
    }
}

/// The colours of the Protestant and Catholic areas, as on the website.
private struct FaithKey: View {
    let protestant:Bool,catholic:Bool
    let tr:Lang
    private func tones(_ faith:AtlasData.Faith)->[Color] {
        if let tone=faith.tone {return [Color(hex:tone)]}
        let of={ (kind:Int) in AtlasData.faiths.first { $0.kind==kind }?.tone.map { Color(hex:$0) } }
        let pair=[protestant ? of(2):nil,catholic ? of(1):nil].map { $0 ?? .clear }
        return pair+pair
    }
    var body: some View {
        Flow(spacing:14) {
            ForEach(AtlasData.faiths.filter { $0.kind==1 ? catholic:$0.kind==5 || protestant },id:\.kind) { faith in
                HStack(spacing:10) {
                    HStack(spacing:0) {ForEach(Array(tones(faith).enumerated()),id:\.offset) {$0.element}}
                        .frame(width:22,height:14).clipShape(RoundedRectangle(cornerRadius:4))
                    Text(tr(faith.name))
                }.font(.small)
            }
        }.padding(.horizontal,16)
    }
}
private struct MapSettings: View {
    @Bindable var model:AtlasModel
    let tr:Lang
    @AppStorage("languageDE") private var de=Lang.preferred
    @AppStorage("fullTime") private var timeline=true
    @AppStorage(ShipSize.key) private var shipSize=ShipSize.usual
    @AppStorage(ShipSize.lookKey) private var shipLook=ShipSize.deep
    var body: some View {
        ScrollView {
            VStack(alignment:.leading,spacing:12) {
                Choice(title:tr("View","Ansicht"),value:Binding(get:{model.camera.view.flat},set:{model.camera.set(flat:$0);model.home()}),
                       options:[(false,tr("Globe","Globus")),(true,tr("World map","Weltkarte"))])
                Heading(text:tr("Base map","Kartengrundlage"))
                Choice(title:tr("Historical map","Historische Karte"),value:Binding(get:{model.chart.id},set:{ id in
                    model.choose(chart:id)
                    // The regional sheets would sit out of sight behind the globe.
                    if let b=model.chart.bounds,model.tour==nil,!model.chart.id.isEmpty,WorldProjection(size:CGSize(width:1,height:1),view:model.camera.view,gain:0).point(Position(x:(b[0]+b[2])/2,y:50))==nil {
                        model.camera.fly(lon:15,lat:48,zoom:3)
                    }
                }),groups:[("",[Chart.relief,.period].map { ($0.id,tr($0.name)) })]+(AtlasData.charts+[(name:["Old maps","Alte Karten"],charts:Chart.sheets)]).map { group in (tr(group.name),group.charts.map { ($0.id,tr($0.name)) }) })
                // The groups of the website's page "Layers", see src/historyPanel.js.
                if model.chart.vector {
                    if !model.discovery {Heading(text:tr("Routes and roads","Routen und Straßen"))}
                    Switch(title:tr("Routes","Routen"),on:$model.routes)
                    Switch(title:tr("Roads in Europe","Straßen in Europa"),on:$model.europeRoads)
                    Switch(title:tr("Roads elsewhere","Straßen anderswo"),on:$model.roads)
                    if !model.discovery {
                        Switch(title:tr("Railways","Eisenbahnen"),on:$model.rails)
                        Heading(text:tr("Places and monuments","Orte und Bauwerke"))
                        Switch(title:tr("Small towns","Kleine Orte"),on:$model.smallTowns)
                    }
                }
                Choice(title:tr("Ships and stops","Schiffe und Stationen"),value:$shipSize,options:ShipSize.choices.map { ($0,"\(Int($0)) %") })
                Choice(title:tr("Look of the ships","Aussehen der Schiffe"),value:$shipLook,options:[(ShipSize.deep,"3D"),("drawn",tr("From the side","Von der Seite"))])
                if model.iceYears != nil {
                    Switch(title:tr("Ice","Eis"),on:$model.ice)
                    if model.ice,let key=DrawnMap.shared.ice {MapPartView(part:key).padding(.horizontal,16)}
                }
                if model.chart.vector,!model.discovery {
                    if model.offersFaiths {
                        Heading(text:tr("Confessions","Konfessionen"))
                        Switch(title:tr("Protestant","Protestantisch"),on:$model.protestant)
                        Switch(title:tr("Catholic","Katholisch"),on:$model.catholic)
                        if model.protestant || model.catholic {FaithKey(protestant:model.protestant,catholic:model.catholic,tr:tr)}
                    }
                    if model.area==OrdersData.area {
                        NavigationLink(value:Destination.orders(.init())) {Label(tr("Overview of all orders","Übersicht aller Orden"),systemImage:"square.grid.2x2")}.buttonStyle(.tv(.prominent)).accessibilityIdentifier("allOrders")
                    }
                    if model.area==RaidsData.area {
                        NavigationLink(value:Destination.raids(.init())) {Label(tr("All cities and their destruction","Alle Städte und ihre Zerstörung"),systemImage:"square.grid.2x2")}.buttonStyle(.tv(.prominent)).accessibilityIdentifier("allRaids")
                        NavigationLink(value:Destination.raids(.init(view:"aircraft"))) {Label(tr("The aircraft as models","Die Flugzeuge als Modelle"),systemImage:"airplane")}.buttonStyle(.tv).accessibilityIdentifier("aircraft")
                    }
                    if let line=LineageIndex.all.first(where:{ $0.area==model.area }) {
                        NavigationLink(value:Destination.lineage(.init(file:line.file))) {Label(tr(line.button),systemImage:"person.3")}.buttonStyle(.tv(.prominent)).accessibilityIdentifier("lineage")
                    }
                    ForEach(AtlasData.area(model.area)?.pages ?? [],id:\.self) { page in
                        if page.count==3,let to=Destination(link:page[0]) {
                            NavigationLink(value:to) {Label(tr([page[1],page[2]]),systemImage:"square.grid.2x2")}.buttonStyle(.tv(.prominent)).accessibilityIdentifier("themePage")
                        }
                    }
                    if let panel=DrawnMap.shared.panel {MapPartView(part:panel)}
                }
                if !model.discovery {
                    TonePicker(tr:tr)
                    Switch(title:tr("Timeline in full screen","Zeitleiste im Vollbild"),on:$timeline)
                }
                Choice(title:tr("Opacity","Deckkraft"),value:$model.opacity,options:[0.25,0.5,0.6,0.75,1].map { ($0,"\(Int($0*100)) %") }).disabled(model.chart.id.isEmpty)
                Choice(title:tr("Relief","Überhöhung"),value:$model.gain,options:[0,1,2,3,4,6,8].map { (Double($0),"\($0)×") })
                if model.camera.view.flat {
                    Choice(title:tr("Tilt","Neigung"),value:Binding(get:{model.camera.view.tilt},set:{model.camera.set(tilt:$0)}),options:[0,15,30,45,55].map { (Double($0),"\($0)°") })
                }
                HStack(spacing:12) {
                    IconButton(title:tr("Zoom in","Vergrößern"),icon:"plus") {model.camera.zoom(by:1.5)}
                    IconButton(title:tr("Zoom out","Verkleinern"),icon:"minus") {model.camera.zoom(by:1/1.5)}
                    IconButton(title:tr("Reset view","Ansicht zurücksetzen"),icon:"arrow.counterclockwise") {model.home()}
                }.padding(.top,6)
                if !model.discovery {
                    Heading(text:tr("Expedition routes","Expeditionsrouten"))
                    HStack(spacing:12) {
                        Button(tr("Show all \(model.expeditions.count)","Alle \(model.expeditions.count) zeigen")) {model.show(model.expeditions)}.buttonStyle(.tv(on:model.shown.count>1))
                        Button(tr("Remove","Entfernen")) {model.clearRoutes()}.buttonStyle(.tv).disabled(model.shown.isEmpty)
                    }
                }
                Heading(text:tr("Language","Sprache"))
                Button(de ? "English":"Deutsch") {de.toggle()}.buttonStyle(.tv)
            }.padding(.vertical,8).padding(.horizontal,14).padding(.bottom,60)
        }.padding(.horizontal,-14)
    }
}

private struct JourneyFinder: View {
    @Bindable var model:AtlasModel
    let tr:Lang
    var body: some View {
        ScrollView {
            LazyVStack(alignment:.leading,spacing:10) {
                let n=model.selection.count
                HStack(spacing:12) {
                    Button {model.play(model.selection)} label: {Label(tr("Play","Abspielen")+" · \(n)",systemImage:"play.fill")}.buttonStyle(.tv(.prominent))
                    Button {model.show(model.selection)} label: {Label(tr("Show","Zeigen")+" · \(n)",systemImage:"map")}.buttonStyle(.tv)
                }.disabled(n==0)
                HStack(spacing:12) {
                    Button(tr("Select results","Treffer wählen")) {model.picked.formUnion(model.found.map(\.id))}.disabled(model.found.isEmpty)
                    Button(tr("Clear","Löschen")+" (\(model.picked.count))") {model.picked=[]}.disabled(model.picked.isEmpty)
                }.buttonStyle(.tv)
                SearchField(prompt:tr("Person, ship, place or year","Person, Schiff, Ort, Jahr"),text:$model.tripQuery)
                Choice(title:tr("Period","Epoche"),value:$model.period,options:AtlasModel.periods.indices.map { ($0,tr(AtlasModel.periods[$0].name)) })
                Choice(title:tr("Region","Region"),value:$model.tripArea,options:[(-1,tr("All regions","Alle Regionen"))]+Archive.areas.indices.map { ($0,tr(Archive.areas[$0])) })
                Choice(title:tr("Type","Art"),value:$model.tripKind,options:AtlasModel.kinds.map { ($0.id,tr($0.name)) })
                Text("\(model.found.count) / \(model.expeditions.count) \(tr("journeys","Reisen"))").font(.small).foregroundStyle(Color.quiet).padding(.vertical,6)
                ForEach(model.found) { trip in
                    let picked=model.picked.contains(trip.id)
                    HStack(spacing:8) {
                        Button {if picked {model.picked.remove(trip.id)} else {model.picked.insert(trip.id)}} label: {
                            Image(systemName:picked ? "checkmark.square.fill":"square").font(.system(size:28))
                        }.buttonStyle(.tv(.row,on:picked)).accessibilityLabel(tr("Select","Auswählen")+" "+tr(trip.people)+", "+tr(trip.title))
                        Button {model.play([trip])} label: {
                            HStack(spacing:14) {
                                if let about=trip.about,!about.picture.isEmpty {TravellerFace(picture:about.picture)}
                                VStack(alignment:.leading,spacing:3) {
                                    Text(tr(trip.people))
                                    Text(tr.date(trip.dates)+" · "+tr(trip.title)).font(.small).opacity(0.75)
                                }
                                Spacer(minLength:0)
                            }
                        }.buttonStyle(.tv(.row))
                    }
                }
            }.padding(.vertical,8).padding(.horizontal,14).padding(.bottom,60)
        }.padding(.horizontal,-14)
    }
}

/// The face of a traveller in the list of journeys.
private struct TravellerFace: View {
    let picture:String
    @State private var image:UIImage?
    var body: some View {
        Color.tint.frame(width:64,height:64)
            .overlay {if let image {Image(uiImage:image).resizable().scaledToFill()}}
            .clipShape(Circle()).accessibilityHidden(true)
            .task(id:picture) {
                let file="portraits/"+picture+"-s.webp"
                image=await Task.detached {CollectionFiles.image(file)}.value
            }
    }
}
/// Who travelled, and the main points of the journey.
private struct TravellerText: View {
    let about:Expedition.About
    let tr:Lang
    @State private var image:UIImage?
    var body: some View {
        Reading {
            if let image {
                Image(uiImage:image).resizable().scaledToFit().clipShape(shape)
                    .frame(maxWidth:.infinity,maxHeight:300,alignment:.leading).accessibilityLabel(tr(about.caption))
            }
            Text(tr(about.summary))
            let points=about.points[tr.de ? 1:0]
            ForEach(points.indices,id:\.self) { i in
                HStack(alignment:.firstTextBaseline,spacing:10) {Text(verbatim:"•");Text(points[i])}
            }
            if !about.picture.isEmpty {Text(about.credit(tr)).font(.system(size:19)).foregroundStyle(Color.quiet)}
        }
        .task(id:about.picture) {
            image=nil
            guard !about.picture.isEmpty else {return}
            let name=about.picture+".webp"
            // Without its background where there is such a picture.
            image=await Task.detached {CollectionFiles.image("leaders/cut/"+name) ?? CollectionFiles.image("portraits/"+name)}.value
        }
    }
    /// Old engravings in an oval, printed on white paper that would show at the corners.
    private static let ovals:Set<String>=["cabral","coryat","dio","hearne","polo"]
    private var shape:AnyShape {Self.ovals.contains(about.picture) ? AnyShape(Ellipse().inset(by:3)):AnyShape(RoundedRectangle(cornerRadius:12))}
}

private struct ShownJourneys: View {
    @Bindable var model:AtlasModel
    let tr:Lang
    private func binding(_ id:String)->Binding<Bool> {
        Binding(get:{!model.excluded.contains(id)},set:{if $0 {model.excluded.remove(id)} else {model.excluded.insert(id)}})
    }
    var body: some View {
        ScrollView {
            LazyVStack(alignment:.leading,spacing:10) {
                HStack(spacing:12) {
                    Button("Cook & Forster") {model.showCook()}
                    Button(tr("All \(model.expeditions.count)","Alle \(model.expeditions.count)")) {model.show(model.expeditions)}
                }.buttonStyle(.tv)
                if model.life {
                    Button(tr("Cook’s three voyages only","Nur Cooks drei Reisen")) {model.excluded=["rhein","russland","life"]}.buttonStyle(.tv)
                }
                if model.shown.count==1,let about=model.shown[0].expedition.about {TravellerText(about:about,tr:tr)}
                Text(tr("On the map","Auf der Karte")+" · \(model.visibleRoutes.count) / \(model.shown.count)").font(.small).foregroundStyle(Color.quiet).padding(.vertical,6)
                ForEach(model.shown) { route in
                    Switch(title:tr.date(route.expedition.dates)+" · "+tr(route.expedition.title),on:binding(route.id),color:model.color(route.id))
                }
                if model.life {Switch(title:tr("Places in Forster’s life","Lebensstationen Forsters"),on:binding("life"),color:model.color("life"))}
            }.padding(.vertical,8).padding(.horizontal,14).padding(.bottom,60)
        }.padding(.horizontal,-14)
    }
}

private struct TourChapters: View {
    let model:AtlasModel
    let tr:Lang
    var body: some View {
        if let tour=model.tour {
            ScrollViewReader { proxy in
                ScrollView {
                    LazyVStack(alignment:.leading,spacing:8) {
                        if tour.queue.count>1 {Text("\(tr("Expedition","Expedition")) \(tour.index+1) / \(tour.queue.count)").font(.small).foregroundStyle(Color.quiet)}
                        Text(tr(tour.route.expedition.title)).font(.story(32)).fixedSize(horizontal:false,vertical:true)
                        Text(tr(tour.route.expedition.people)).font(.small).foregroundStyle(Color.quiet)
                        if let about=tour.route.expedition.about {TravellerText(about:about,tr:tr)}
                        ForEach(Array(tour.route.stops.enumerated()),id:\.element.id) { i,stop in
                            Button {model.seek(Double(i))} label: {
                                VStack(alignment:.leading,spacing:2) {
                                    Text(tr.date(stop.date)).font(.small).opacity(0.75)
                                    Text(tr(stop.name))
                                }.frame(maxWidth:.infinity,alignment:.leading)
                            }.buttonStyle(.tv(.row,on:i==tour.stop)).id(i)
                        }
                    }.padding(.vertical,8).padding(.horizontal,14).padding(.bottom,60)
                }.padding(.horizontal,-14)
                .onChange(of:tour.stop) { _,i in withAnimation {proxy.scrollTo(i,anchor:.center)} }
            }
        }
    }
}

// Cards -------------------------------------------------------------------------

private struct EventCard: View {
    let model:AtlasModel
    let event:Event
    let group:[Event]
    let tr:Lang
    let interactive:Bool
    /// The height that the card may take.
    let room:Double
    let pick:(Event)->Void
    let follow:()->Void
    let hunt:(AtlasData.Hunt)->Void
    let close:()->Void
    var body: some View {
        let kind=EventKind.named(event.category)
        Card(tone:kind.color) {
            ViewThatFits(in:.vertical) {
                VStack(alignment:.leading,spacing:12) {parts()}
                // A smaller drawing often saves the scrolling, for which the remote needs a button further down.
                VStack(alignment:.leading,spacing:12) {parts(0.6)}
                ScrollView {VStack(alignment:.leading,spacing:12) {parts(0.6)}.padding(8)}.clipped().padding(-8)
            }
        }.frame(width:560).frame(maxHeight:max(300,room),alignment:.top).focusSection()
    }
    @ViewBuilder private func parts(_ share:Double=1)->some View {
        let kind=EventKind.named(event.category),i=group.firstIndex { $0.id==event.id } ?? 0,more=Connections.of(event)
            HStack(spacing:12) {
                Text([event.date(tr),tr(event.place),tr(kind.name)].filter { !$0.isEmpty }.joined(separator:" · ")).font(.caption24).foregroundStyle(kind.color)
                Spacer(minLength:0)
                if interactive {IconButton(title:tr("Close","Schließen"),icon:"xmark",action:close)}
            }
            let inventors=InventorData.people(of:event)
            HStack(spacing:12) {
                Text(tr(event.title)).font(.story(36)).fixedSize(horizontal:false,vertical:true)
                if !interactive,!inventors.isEmpty {
                    Spacer(minLength:0)
                    ForEach(inventors.prefix(3),id:\.id) { if let file=$0.file {FaceImage(file:file,size:84)} }
                }
            }
            // Above the text, so that the portraits show without scrolling.
            if interactive,!inventors.isEmpty {
                Flow(spacing:10) {
                    ForEach(inventors,id:\.id) { person in
                        Button {model.show(inventor:person.id)} label: {
                            HStack(spacing:12) {
                                if let file=person.file {FaceImage(file:file,size:56)}
                                Text(tr(person.name))
                            }
                        }.buttonStyle(.tv(on:false,wraps:true)).accessibilityIdentifier("inventor "+person.id)
                    }
                }.frame(maxWidth:.infinity,alignment:.leading).focusSection()
            }
            if let more,more.picture != nil {Drawing(more:more,title:tr(event.title),tr:tr,share:share)}
            let works=ArtData.shared?.items(of:event) ?? []
            if let first=works.first {Artwork(item:first,tr:tr,share:share)}
            Text(tr(event.note)).font(.copy).lineSpacing(4).fixedSize(horizontal:false,vertical:true)
            if interactive {
                ForEach(Array(InventionDetails.of(event).enumerated()),id:\.offset) { i,text in
                    Text(InventionDetails.heading(i,tr)).font(.caption24).padding(.top,4)
                    Text(tr(text)).font(.copy).lineSpacing(4).fixedSize(horizontal:false,vertical:true)
                }
            }
            Text([event.source,URL(string:event.url)?.host()?.replacing(/^www\./,with:"") ?? ""].filter { !$0.isEmpty }.joined(separator:" · ")).font(.system(size:19)).foregroundStyle(Color.quiet).lineLimit(1)
            if interactive,!event.route.isEmpty {
                Button(action:follow) {Label(tr("Follow the journey","Reise verfolgen"),systemImage:"play.fill")}.buttonStyle(.tv(.prominent)).padding(.top,6)
            }
            if interactive,let hunt=AtlasData.Hunt.of(event) {
                Button {self.hunt(hunt)} label: {Label(tr(hunt.label ?? ["",""]),systemImage:"play.fill")}.buttonStyle(.tv(.prominent)).padding(.top,6)
            }
            if interactive,let battle=BattleInfo.of(event) {
                NavigationLink(value:Destination.battle(battle.id,phase:battle.phase(of:event))) {Label(tr("Open the animated battle","Animierte Schlacht öffnen"),systemImage:"flag.2.crossed.fill")}.buttonStyle(.tv(.prominent)).padding(.top,6)
            }
            if interactive,event.groups.contains(MoonData.area),let flight=MoonData.shared?.mission(year:event.year,title:event.title[0]) {
                NavigationLink(value:Destination.moon(.init(mission:flight.id,fly:true))) {Label(tr("Watch the flight","Flug ansehen"),systemImage:"play.fill")}.buttonStyle(.tv(.prominent)).padding(.top,6).accessibilityIdentifier("moonFlight")
                if flight.lands {NavigationLink(value:Destination.moon(.init(mission:flight.id))) {Label(tr("Landing site","Landeplatz"),systemImage:"moon.fill")}.buttonStyle(.tv)}
            }
            if interactive,DrawingData.holds(event) {
                NavigationLink(value:Destination.inventions(.init(kind:"specials",event:event.id))) {Label(tr("Technical drawing","Technische Zeichnung"),systemImage:"compass.drawing")}.buttonStyle(.tv).padding(.top,6).accessibilityIdentifier("machine")
            }
            if interactive,!works.isEmpty {
                Text(tr("In Art and music","In Kunst und Musik")).font(.caption24).padding(.top,6)
                Flow(spacing:10) {
                    ForEach(works) { item in
                        NavigationLink(value:item.link) {Label(tr(item.name),systemImage:"paintpalette")}.buttonStyle(.tv(on:false,wraps:true)).accessibilityIdentifier("art "+item.id)
                    }
                }.frame(maxWidth:.infinity,alignment:.leading).focusSection()
            }
            if interactive {
                let rulers=FamilyLinks.of(event)
                if !rulers.isEmpty {
                    Text(tr("Family trees","Stammbäume")).font(.caption24).padding(.top,6)
                    Flow(spacing:10) {
                        ForEach(rulers) { person in
                            NavigationLink(value:Destination.rulers(.init(person:person.id))) {Label(tr(person.name),systemImage:"crown")}.buttonStyle(.tv(on:false,wraps:true)).accessibilityIdentifier("ruler "+person.id)
                        }
                    }.frame(maxWidth:.infinity,alignment:.leading).focusSection()
                }
                connected
            }
            if group.count>1 {
                Divider().padding(.vertical,4)
                HStack {
                    Text(tr("\(group.count) events here","\(group.count) Ereignisse hier")).font(.caption24)
                    Spacer()
                    Text(interactive ? "\(i+1) / \(group.count)":tr("\(i+1) / \(group.count) · Select shows the next","\(i+1) / \(group.count) · Auswahl zeigt das nächste")).font(.system(size:20)).monospacedDigit().foregroundStyle(Color.quiet)
                }
                if interactive {
                    ScrollViewReader { scroll in
                        ScrollView {
                            LazyVStack(spacing:4) {
                                ForEach(group) { other in
                                    Button {pick(other)} label: {row(other)}
                                        .buttonStyle(.tv(.row,on:other.id==event.id)).id(other.id)
                                        .accessibilityIdentifier("here \(other.id)")
                                }
                            }.padding(8)
                        }.frame(height:min(250,Double(group.count)*66+16))
                            .onChange(of:event.id,initial:true) {scroll.scrollTo(event.id,anchor:.center)}
                    }
                }else {
                    // The map keeps the remote in full screen, so show the neighbours of the open event.
                    let from=max(0,min(group.count-5,i-2))
                    ForEach(group[from..<min(group.count,from+5)]) { other in
                        row(other).padding(.horizontal,12).padding(.vertical,5)
                            .background(other.id==event.id ? Color.accent.opacity(0.14):.clear,in:RoundedRectangle(cornerRadius:8))
                    }
                }
            }
    }
    /// Events before and after this one, and the other regions of an invention.
    @ViewBuilder private var connected:some View {
        let ties=model.ties(of:event),themes=AtlasModel.themes(of:event,except:model.area)
        if !ties.isEmpty {
            Text(tr("Connected with","Verbunden mit")).font(.caption24).padding(.top,6)
            ForEach(ties,id:\.event.id) { other,reason in
                Button {model.visit(other)} label: {
                    VStack(alignment:.leading,spacing:3) {
                        row(other)
                        Text(tr(reason)).font(.system(size:20)).opacity(0.75).lineLimit(3).fixedSize(horizontal:false,vertical:true)
                    }
                }.buttonStyle(.tv(.row)).accessibilityIdentifier("tie \(other.id)")
            }
        }
        if !themes.isEmpty {
            Text(tr("Part of these themes","Teil dieser Themen")).font(.caption24).padding(.top,6)
            Flow(spacing:10) {
                ForEach(themes) { theme in
                    Button(tr(theme.name)) {model.visit(event,in:theme.id)}.buttonStyle(.tv(on:false,wraps:true))
                }
            }.frame(maxWidth:.infinity,alignment:.leading).focusSection()
        }
    }
    private func row(_ other:Event)->some View {
        HStack(spacing:12) {
            Circle().fill(EventKind.named(other.category).color).frame(width:12,height:12)
            Text(tr(other.title)).lineLimit(1)
            Spacer(minLength:8)
            Text(other.date(tr)).monospacedDigit().opacity(0.7).lineLimit(1).fixedSize()
        }.font(.system(size:21)).frame(maxWidth:.infinity,alignment:.leading)
    }
}

/// The drawing of an invention, with where it comes from.
private struct Drawing: View {
    let more:Connections
    let title:String
    let tr:Lang
    let share:Double
    /// The card is laid out often while the map moves, so the file is read once.
    @MainActor private static var last:(file:String,image:UIImage)?
    @MainActor private static func image(_ file:String)->UIImage? {
        if let last,last.file==file {return last.image}
        guard let image=CollectionFiles.image("inventions/"+file,limit:1000) else {return nil}
        last=(file,image)
        return image
    }
    var body: some View {
        VStack(alignment:.leading,spacing:4) {
            if let file=more.picture,let image=Self.image(file) {
                Image(uiImage:image).resizable().scaledToFit().frame(maxWidth:.infinity).frame(height:(more.patent==nil ? 190:260)*share)
                    .accessibilityLabel(tr("Drawing: ","Zeichnung: ")+title)
            }
            Text(more.caption(tr))
                .font(.system(size:19)).foregroundStyle(Color.quiet)
        }
    }
}

/// The picture of a work or a musician on the card of its event, with its author and licence.
private struct Artwork: View {
    let item:ArtItem
    let tr:Lang
    let share:Double
    var body: some View {
        if let picture=item.picture {
            VStack(alignment:.leading,spacing:4) {
                DrawingImage(file:picture.file,size:1000).frame(maxWidth:.infinity).frame(height:260*share)
                    .accessibilityElement().accessibilityLabel(tr("Picture: ","Bild: ")+tr(item.name))
                Text(picture.by.credit(tr)).font(.system(size:19)).foregroundStyle(Color.quiet)
            }
        }
    }
}

/// Card of a town or a route on the drawn map.
private struct PlaceCard: View {
    let part:MapPart
    let tr:Lang
    let interactive:Bool
    var body: some View {
        Card(tone:part.tone.map { Color(hex:$0) } ?? .accent) {
            if interactive {
                HStack {
                    Spacer()
                    IconButton(title:tr("Close","Schließen"),icon:"xmark") {DrawnMap.shared.closeCard()}
                }
            }
            MapPartView(part:part,interactive:interactive)
        }.frame(width:560).focusSection()
    }
}

/// Old maps and pictures of the ancient place in view. Some can be laid over its plan.
private struct SheetsCard: View {
    let sheets:[OldSheet]
    let tr:Lang
    @State private var large:OldSheet?
    var body: some View {
        Card(tone:.accent) {
            Heading(text:tr("Old maps and pictures","Alte Karten und Bilder"))
            ForEach(sheets) {SheetRow(sheet:$0,tr:tr,large:$large)}
        }
        .frame(width:560).focusSection()
        .fullScreenCover(item:$large) {OldPicture(file:$0.picture,words:OldPicture.named(tr($0.title),tr($0.year))+" · "+$0.credit)}
    }
}
private struct SheetRow: View {
    let sheet:OldSheet
    let tr:Lang
    @Binding var large:OldSheet?
    var body: some View {
        let on=DrawnMap.shared.laid==sheet.file
        Button {large=sheet} label: {
            HStack(spacing:16) {
                DrawingImage(file:sheet.small,size:300,ground:.clear).frame(width:130,height:96)
                VStack(alignment:.leading,spacing:3) {Text(tr(sheet.title));Text(tr(sheet.year)).font(.system(size:19)).opacity(0.75)}
            }.frame(maxWidth:.infinity,alignment:.leading)
        }.buttonStyle(.tv(.row)).accessibilityIdentifier("sheet "+sheet.file)
        if let off=sheet.off {
            Button {DrawnMap.shared.lay(sheet)} label: {Label(tr("Lay over the plan","Über den Plan legen"),systemImage:"square.2.layers.3d")}
                .buttonStyle(.tv(on:on)).accessibilityValue(on ? "1":"0").accessibilityIdentifier("lay "+sheet.file)
            if on {
                Choice(title:tr("Strength of the old map","Deckkraft der alten Karte"),value:Binding(get:{DrawnMap.shared.strength},set:{DrawnMap.shared.strength=$0}),options:[0.25,0.4,0.6,0.8,1].map { ($0,"\(Int($0*100)) %") })
                Text(tr("Known points lie up to about \(off) m off.","Bekannte Punkte liegen bis etwa \(off) m daneben.")).font(.system(size:20)).foregroundStyle(Color.quiet)
            }
        }
    }
}

private struct StopCard: View {
    let stop:Stop
    let journey:String
    let color:Color
    let tr:Lang
    var body: some View {
        Card(tone:color) {
            Text(tr.date(stop.date)+" · "+journey).font(.caption24).foregroundStyle(color)
            Text(tr(stop.name)).font(.story(36)).fixedSize(horizontal:false,vertical:true)
            Text(tr(stop.note)).font(.copy).lineSpacing(4).fixedSize(horizontal:false,vertical:true)
            Text([tr.position(stop.position,digits:2),URL(string:stop.source)?.host() ?? ""].filter { !$0.isEmpty }.joined(separator:" · ")).font(.system(size:19)).foregroundStyle(Color.quiet).lineLimit(1)
        }.frame(width:560)
    }
}

// Docks -------------------------------------------------------------------------

private struct Transport: View {
    let model:AtlasModel
    let tr:Lang
    var body: some View {
        HStack(spacing:12) {
            IconButton(title:tr("Previous","Zurück"),icon:"backward.end.fill") {model.step(-1)}
            Button {model.toggle()} label: {Image(systemName:model.playing ? "pause.fill":"play.fill").frame(width:44)}
                .buttonStyle(.tv(.prominent)).accessibilityLabel(model.playing ? "Pause":tr("Play","Abspielen"))
            IconButton(title:tr("Next","Weiter"),icon:"forward.end.fill") {model.step(1)}
        }
    }
}

private struct EraDock: View {
    let model:AtlasModel
    /// Without buttons, below the map in full screen.
    let quiet:Bool
    let tr:Lang
    var body: some View {
        VStack(alignment:.leading,spacing:12) {
            HStack(spacing:12) {
                Text(tr.year(model.span.0)+" – "+tr.year(model.span.1)).font(.system(size:28,weight:.semibold)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.7).layoutPriority(1)
                if let i=model.chapter,let text=Introduction.of(model.area) {
                    Text(tr(text.chapters[i].name)).font(.small).foregroundStyle(Color.quiet).lineLimit(1).padding(.leading,10).accessibilityIdentifier("chapter")
                }
                Spacer(minLength:8)
                if !quiet {
                    if model.range != nil {
                        Button(tr("All years","Alle Jahre")) {model.allYears()}.buttonStyle(.tv).fixedSize()
                        IconButton(title:tr("Earlier years","Frühere Jahre"),icon:"chevron.left") {model.shift(-0.4)}
                        IconButton(title:tr("Later years","Spätere Jahre"),icon:"chevron.right") {model.shift(0.4)}
                    }
                    IconButton(title:tr("Fewer years","Weniger Jahre"),icon:"plus.magnifyingglass") {model.shift(zoom:0.5)}
                    IconButton(title:tr("More years","Mehr Jahre"),icon:"minus.magnifyingglass") {model.shift(zoom:2)}.disabled(model.range==nil)
                    Transport(model:model,tr:tr).padding(.leading,14)
                }
            }
            EraLanes(ranked:model.ranked,span:model.span,selected:model.selected?.year,named:!quiet,tr:tr).frame(height:quiet ? 120:220)
            EraOverview(scope:model.scope,extent:model.extent,span:model.span).frame(height:36)
        }
    }
}

private struct RouteKey: View {
    let tr:Lang
    var body: some View {
        HStack(spacing:26) {
            ForEach([("sea",["Sea","See"]),("land",["Land or ice","Land oder Eis"]),("port",["Port","Hafen"]),("river",["River","Fluss"])],id:\.0) { mode,name in
                HStack(spacing:10) {
                    Path { $0.move(to:CGPoint(x:0,y:8));$0.addLine(to:CGPoint(x:54,y:8)) }
                        .stroke(Color.ink,style:StrokeStyle(lineWidth:4,lineCap:.round,dash:Leg(mode:mode,points:[]).dash)).frame(width:54,height:16)
                    Text(tr(name))
                }
            }
        }.font(.small).foregroundStyle(Color.quiet)
    }
}

private struct StationDock: View {
    let model:AtlasModel
    let tr:Lang
    var body: some View {
        VStack(alignment:.leading,spacing:16) {
            HStack(spacing:20) {
                Transport(model:model,tr:tr).disabled(model.stations.isEmpty)
                VStack(alignment:.leading,spacing:3) {
                    if let i=model.station,model.stations.indices.contains(i) {
                        Text(tr(model.stations[i].stop.name)).font(.label)
                        Text("\(tr("Station","Station")) \(i+1) / \(model.stations.count)").font(.small).foregroundStyle(Color.quiet)
                    }else {
                        Text(tr("Play the journeys, or step through their stations","Reisen abspielen oder Stationen einzeln ansehen")).font(.label)
                        Text("\(model.visibleRoutes.count) \(tr("journeys","Reisen")) · \(model.stations.count) \(tr("stations","Stationen"))").font(.small).foregroundStyle(Color.quiet)
                    }
                }.lineLimit(1).minimumScaleFactor(0.75)
                Spacer()
                IconButton(title:tr("Whole view","Gesamtansicht"),icon:"arrow.counterclockwise") {model.overview()}
            }
            RouteKey(tr:tr)
        }
    }
}

/// The moments of a voyage, as a list.
private struct SailMoments: View {
    let model:AtlasModel
    let tr:Lang
    var body: some View {
        if let sail=model.sail {
            ScrollViewReader { proxy in
                ScrollView {
                    LazyVStack(alignment:.leading,spacing:8) {
                        if let hunt=model.hunt {
                            Choice(title:tr("War or voyage","Krieg oder Fahrt"),value:Binding { hunt.id } set: { id in if id != hunt.id,let next=AtlasData.hunts.first(where:{ $0.id==id }) {model.play(next)} },
                                   options:AtlasData.hunts.compactMap { h in h.name.map { (h.id,tr($0)) } },shown:tr(hunt.name ?? sail.voyage.name)).accessibilityIdentifier("seaWar")
                        }else {Text(tr(sail.voyage.name)).font(.story(32)).fixedSize(horizontal:false,vertical:true)}
                        if let clock=sail.voyage.clock {Text(tr(clock)).font(.small).foregroundStyle(Color.quiet)}
                        ForEach(sail.voyage.moments.indices,id:\.self) { i in
                            let moment=sail.voyage.moments[i]
                            Button {model.seekMoment(i)} label: {
                                VStack(alignment:.leading,spacing:2) {
                                    Text(SailPlayer.date(moment.at,sail.voyage,tr,short:true)).font(.small).opacity(0.75)
                                    Text(tr(moment.name))
                                }.frame(maxWidth:.infinity,alignment:.leading)
                            }.buttonStyle(.tv(.row,on:i==sail.at)).id(i)
                        }
                    }.padding(.vertical,8).padding(.horizontal,14).padding(.bottom,60)
                }.padding(.horizontal,-14)
                .onChange(of:sail.at) { _,i in withAnimation {proxy.scrollTo(i,anchor:.center)} }
            }
        }
    }
}

/// Plays a hunt at sea by day and hour in place of the timeline, see src/dayPlayer.js.
private struct SailPlayer: View {
    @Bindable var model:AtlasModel
    let tr:Lang
    /// The clock of the campaign itself, so no time zone may change it.
    static func date(_ minutes:Double,_ voyage:Voyage,_ tr:Lang,short:Bool=false)->String {
        let day=Date.FormatStyle(locale:tr.locale,timeZone:.gmt).day().month(short ? .abbreviated:.wide),hour=Date.FormatStyle(locale:tr.locale,timeZone:.gmt).hour(.twoDigits(amPM:.omitted)).minute(.twoDigits)
        let date=Date(timeIntervalSince1970:minutes*60)
        if voyage.byDay==true {return date.formatted(day.year())}
        return date.formatted(short ? day:day.year())+", "+date.formatted(hour)
    }
    var body: some View {
        if let sail=model.sail {
            VStack(alignment:.leading,spacing:14) {
                HStack(spacing:14) {
                    Transport(model:model,tr:tr)
                    ProgressView(value:sail.part).tint(Color.accent)
                    // A moment that a sea battle shows leads to it.
                    if let scene=sail.moment.scene.flatMap(Destination.init(link:)) {
                        NavigationLink(value:scene) {Label(tr("See it in 3D","In 3D ansehen"),systemImage:"rotate.3d")}.buttonStyle(.tv(.prominent)).accessibilityIdentifier("huntScene")
                    }
                    Choice(title:tr("Speed","Tempo"),value:$model.speed,options:[(0.5,"½×"),(1,"1×"),(2,"2×"),(4,"4×")]).frame(width:220)
                    IconButton(title:tr("Back to the timeline","Zurück zur Zeitleiste"),icon:"xmark") {model.endSail()}
                }
                HStack(alignment:.top,spacing:36) {
                    VStack(alignment:.leading,spacing:8) {
                        Text(tr(sail.moment.name)).font(.story(32)).lineLimit(1).minimumScaleFactor(0.7)
                        Text(tr(sail.moment.text)).font(.copy).lineLimit(4).minimumScaleFactor(0.8)
                    }.frame(maxWidth:.infinity,alignment:.leading)
                    VStack(alignment:.leading,spacing:8) {
                        Text(Self.date(sail.time,sail.voyage,tr)).font(.label).foregroundStyle(Color.ink).monospacedDigit()
                        Text("\(sail.at+1) / \(sail.voyage.moments.count)")
                    }.font(.small).foregroundStyle(Color.quiet).frame(width:360,alignment:.leading)
                }.frame(height:170,alignment:.top)
            }
        }
    }
}

private struct TourPlayer: View {
    @Bindable var model:AtlasModel
    let tr:Lang
    var body: some View {
        if let tour=model.tour {
            let stop=tour.route.stops[tour.stop],sample=tour.track.sample(tour.time)
            VStack(alignment:.leading,spacing:14) {
                HStack(spacing:14) {
                    Transport(model:model,tr:tr)
                    ProgressView(value:tour.time,total:max(1,tour.end)).tint(tour.ink)
                    Choice(title:tr("Speed","Tempo"),value:$model.speed,options:[(0.5,"½×"),(1,"1×"),(2,"2×"),(4,"4×")]).frame(width:220)
                    IconButton(title:tr("Follow position","Position folgen"),icon:"location.fill",on:model.follow) {model.follow.toggle()}
                    IconButton(title:tr("Back to the atlas","Zurück zum Atlas"),icon:"xmark") {model.endTour()}
                }
                HStack(alignment:.top,spacing:36) {
                    VStack(alignment:.leading,spacing:8) {
                        Text(tr.date(stop.date)+" · "+tr(stop.name)).font(.story(32)).lineLimit(1).minimumScaleFactor(0.7)
                        Text(tr(stop.note)).font(.copy).lineLimit(4).minimumScaleFactor(0.8)
                    }.frame(maxWidth:.infinity,alignment:.leading)
                    VStack(alignment:.leading,spacing:8) {
                        Text("\(tour.stop+1) / \(tour.route.stops.count) · "+(tour.stop+1<tour.route.stops.count ? tr("Next","Weiter nach")+" "+tr(tour.route.stops[tour.stop+1].name):tr("Destination reached","Ziel erreicht")))
                        Text(tr.position(sample.location)+" · ≈ "+tr.number(sample.km)+" km").monospacedDigit()
                    }.font(.small).foregroundStyle(Color.quiet).frame(width:360,alignment:.leading)
                }.frame(height:170,alignment:.top)
            }
        }
    }
}
