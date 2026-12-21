import SwiftUI

@main
struct MapHistoryTV: App {
    var body: some Scene {
        WindowGroup { CollectionHome().preferredColorScheme(.dark) }
    }
}

private struct Earth: View {
    let center: Position
    let flat: Bool
    let chart:Int
    let zoom: Double
    let entries: [Entry]
    let selected: Int
    let paths: [[Position]]
    nonisolated private static func map(_ chart:Int)->UIImage? {
        if chart==2 {return CollectionFiles.image("roberts1784.webp",limit:6144)}
        let name=chart==1 ? "sharpe1847":"earth-relief"
        return Bundle.main.path(forResource:name,ofType:"webp").flatMap { UIImage(contentsOfFile:$0) }
    }
    @State private var image:UIImage?
    var body: some View {
        GeometryReader { geo in
            let size=geo.size
            let rad=Double.pi/180
            let cy=center.y*rad
            if let image {
                if !flat,let dem=Elevation.globe {
                    TerrainModel(image:image,dem:dem,camera:TerrainCamera(center:CGPoint(x:center.x*rad,y:cy),zoom:zoom,globe:true,chart:chart))
                } else {
                    Rectangle().fill(.white)
                        .colorEffect(ShaderLibrary.atlasEarth(
                            .float2(size),.float2(Float(center.x*rad),Float(cy)),.float(Float(zoom)),
                            .float(flat ? 1:0),.float(Float(chart)),.image(Image(uiImage:image))))
                }
            }
            Canvas { ctx, size in
                let radius=min(size.width,size.height)*0.46*zoom
                func project(_ p: Position) -> CGPoint? {
                    let dx=(p.x-center.x)*rad, y=p.y*rad
                    let x1: Double, y1: Double
                    if flat {
                        x1=atan2(sin(dx),cos(dx))/Double.pi
                        y1=(cy-y)/Double.pi
                    } else {
                        if sin(y)*sin(cy)+cos(y)*cos(cy)*cos(dx)<0 { return nil }
                        x1=cos(y)*sin(dx)
                        y1=sin(cy)*cos(y)*cos(dx)-cos(cy)*sin(y)
                    }
                    let grid=flat ? nil:Elevation.globe
                    let r=radius*(1+(grid?.height(0.5+p.x/360,0.5-p.y/180) ?? 0)*(grid?.grid.rise ?? 0))
                    return CGPoint(x:size.width/2+x1*r,y:size.height/2+y1*r)
                }
                for points in paths {
                    var path=Path()
                    var last: CGPoint?
                    for p in points {
                        guard let point=project(p) else {last=nil;continue}
                        if let last,abs(point.x-last.x)<radius {path.addLine(to:point)}
                        else {path.move(to:point)}
                        last=point
                    }
                    let mode = points.first?.mode ?? "sea"
                    let land = mode == "land" || mode == "polar"
                    let dash: [CGFloat] = land ? [14,8] : mode == "port" ? [2,5] : []
                    ctx.stroke(path,with:.color(.white),style:StrokeStyle(lineWidth:6,dash:dash))
                    ctx.stroke(path,with:.color(land ? .brown : .indigo),style:StrokeStyle(lineWidth:3,dash:dash))
                }
                func marker(_ p: Position, active: Bool) {
                    guard let point=project(p) else {return}
                    let r: Double = active ? 14 : 6
                    let circle=Path(ellipseIn:CGRect(x:point.x-r,y:point.y-r,width:2*r,height:2*r))
                    ctx.fill(circle,with:.color(active ? .orange : .teal))
                    ctx.stroke(circle,with:.color(.white),lineWidth:active ? 4 : 2)
                }
                for e in entries {marker(e.position,active:false)}
                if entries.indices.contains(selected){marker(entries[selected].position,active:true)}
            }
        }.clipped()
        .task(id:chart){
            image=nil
            let id=chart
            let next=await Task.detached {Earth.map(id)}.value
            if !Task.isCancelled {image=next}
        }
    }
}

struct AtlasTV: View {
    let discovery: Bool
    @State private var area="E"
    @State private var selected=0
    @State private var entries=[Entry]()
    @State private var routes=[[Position]]()
    @State private var voyages=[Voyage]()
    @State private var voyage: Voyage?
    @State private var chooser=false
    @State private var playing=false
    @State private var full=false
    @State private var flat=false
    @State private var chart=2
    @State private var zoom=1.0
    @State private var failed=false
    @AppStorage("languageDE") private var de=Locale.preferredLanguages.first?.hasPrefix("de")==true
    private let keys=["E","G","R","M","U",""]
    private var names: [String] {
        de ? ["Ägypten","Griechische Welt","Römische Welt","Mittelmeer","Europa","Alle Regionen"] :
             ["Egypt","Greek world","Roman world","Mediterranean","Europe","All regions"]
    }
    private func tr(_ en:String,_ german:String) -> String {de ? german : en}
    private var current: Entry? {entries.indices.contains(selected) ? entries[selected] : nil}
    private func load() {
        playing=false
        selected=0
        failed=false
        do {
            voyages=try Archive.voyages(de:de)
            if discovery {
                voyage=voyages.first{$0.id==voyage?.id} ?? voyages.first
            }
            (entries,routes)=try Archive.load(area:area,voyage:voyage?.id,de:de)
            failed=entries.isEmpty
        } catch {failed=true}
    }
    private func step(_ delta:Int) {
        guard !entries.isEmpty else {return}
        selected=(selected+delta+entries.count)%entries.count
    }
    private func toggle() {
        if selected==entries.count-1 && !playing {selected=0}
        playing.toggle()
    }
    private var heading: String {
        voyage?.title ?? names[keys.firstIndex(of:area) ?? 0]
    }
    var body: some View {
        ZStack {
            RadialGradient(colors:[Color(red:0.11,green:0.31,blue:0.34),Color(red:0.025,green:0.09,blue:0.14)],center:.center,startRadius:20,endRadius:1500).ignoresSafeArea()
            HStack(spacing:45){
                if !full { controls.frame(width:690) }
                Earth(center:current?.position ?? Position(x:30,y:28),flat:flat,chart:chart,zoom:zoom,entries:entries,selected:selected,paths:routes)
                    .overlay(alignment:.bottom){
                        if full,let e=current {
                            Text(e.date+"   ·   "+e.title).font(.headline).padding().background(.ultraThinMaterial,in:Capsule())
                        }
                    }
            }.padding(.horizontal,full ? 0:20)
            if full {Color.clear.contentShape(Rectangle()).focusable()
                .onMoveCommand { direction in
                    switch direction {
                    case .left: step(-1)
                    case .right: step(1)
                    case .up: zoom=min(10,zoom*1.5)
                    case .down: zoom=max(1,zoom/1.5)
                    default: break
                    }
                }
                .onExitCommand { full=false }
                .onTapGesture {full=false}
            }
        }
        .onAppear {
            load()
            if discovery {chooser=true}
        }
        .onDisappear {playing=false}
        .onPlayPauseCommand {toggle()}
        .task(id:playing) {
            guard playing else {return}
            while !Task.isCancelled {
                do {try await Task.sleep(for:.seconds(6))}catch{return}
                if selected+1>=entries.count {playing=false;return}
                step(1)
            }
        }
        .sheet(isPresented:$chooser) {
            List {
                if !discovery {
                    Section(tr("History of the World","Weltgeschichte")){
                        ForEach(keys.indices,id:\.self) { i in
                            Button(names[i]){area=keys[i];voyage=nil;load();chooser=false}
                        }
                    }
                } else {
                    Section("Discovering the World"){
                        ForEach(voyages){ item in
                            Button {voyage=item;load();chooser=false} label:{
                                VStack(alignment:.leading){
                                    Text(item.date+" · "+item.title)
                                    Text(item.people).font(.caption)
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    private var controls: some View {
        VStack(alignment:.leading,spacing:22){
            Text("MAPHISTORY   /   "+(voyage==nil ? tr("WORLD HISTORY","WELTGESCHICHTE"):"DISCOVERING THE WORLD"))
                .font(.system(size:23,weight:.semibold)).tracking(3).foregroundStyle(.mint)
            Button {playing=false;chooser=true} label:{
                Label(heading,systemImage:"list.bullet").lineLimit(1).minimumScaleFactor(0.65)
            }
            if failed { Text(tr("Archive unavailable","Archiv nicht verfügbar")) }
            if let e=current {
                VStack(alignment:.leading,spacing:16){
                    Text([e.date,e.place].filter{!$0.isEmpty}.joined(separator:"   ·   ")).foregroundStyle(.yellow)
                    Text(e.title).font(.system(size:56,weight:.medium,design:.serif)).lineLimit(3).minimumScaleFactor(0.65)
                    Text(e.note).font(.system(size:32)).lineSpacing(5).lineLimit(7).minimumScaleFactor(0.74)
                    Text(URL(string:e.source)?.host ?? e.source).font(.system(size:22)).foregroundStyle(.secondary).lineLimit(1)
                }.frame(height:420,alignment:.leading)
                ProgressView(value:Double(selected+1),total:Double(entries.count)).tint(.mint)
                HStack(spacing:24) {
                    Button {step(-1)} label:{Image(systemName:"backward.end.fill")}
                    Button {toggle()} label:{Image(systemName:playing ? "pause.fill":"play.fill")}
                    Button {step(1)} label:{Image(systemName:"forward.end.fill")}
                    Text("\(selected+1) / \(entries.count)").font(.caption).monospacedDigit()
                }
                HStack(spacing:24){
                    Button {flat.toggle()} label:{Image(systemName:flat ? "globe":"map")}
                    Button(["Relief","1847","1784"][chart]){chart=(chart+2)%3}
                    Button {zoom=zoom>=4 ? 1:zoom*2} label:{Text("\(Int(zoom))×")}
                    Button {full=true} label:{Image(systemName:"arrow.up.left.and.arrow.down.right")}
                    Button(de ? "EN":"DE"){de.toggle();load()}
                }
                Text(["Natural Earth · MapHistory","Lowry & Sharpe · 1847","Henry Roberts · 1784"][chart]+(chart==0 ? "":tr(" · Modern polar relief"," · Modernes Polarrelief"))).font(.system(size:20)).foregroundStyle(.secondary)
            }
        }
    }
}
