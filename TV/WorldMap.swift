import SwiftUI

/// Base maps of the atlas. Bounds are west, south, east and north in degrees.
struct Chart: Identifiable, Equatable {
    let id,credit: String
    let name: [String]
    var meridian=0.0
    var bounds: [Double]?
    /// Drawn as lines over the relief instead of a scan.
    var vector=false
    static let relief=Chart(id:"",credit:"Natural Earth · MapHistory",name:["Relief only","Nur Relief"])
    static let period=Chart(id:"period",credit:"MapHistory",name:["All maps of the visible years","Alle Karten der sichtbaren Jahre"],vector:true)
    static let sheets=[
        Chart(id:"roberts1784",credit:"Henry Roberts · 1784",name:["1784 · Roberts","1784 · Roberts"],meridian:150),
        Chart(id:"sharpe1847",credit:"Lowry & Sharpe · 1847",name:["1847 · Lowry & Sharpe","1847 · Lowry & Sharpe"]),
        Chart(id:"spruner500",credit:"Karl von Spruner",name:["c. 500 · Spruner","ca. 500 · Spruner"],bounds:[-24,25,66,72]),
        Chart(id:"janvier1762",credit:"Jean Janvier · 1762 · David Rumsey Map Collection",name:["1762 · Janvier","1762 · Janvier"],bounds:[-34,28,76,74]),
        Chart(id:"europe1812",credit:"Andriveau-Goujon · David Rumsey Map Collection",name:["1812 · Andriveau-Goujon","1812 · Andriveau-Goujon"],bounds:[-24,28,56,66]),
        Chart(id:"sduk1844",credit:"SDUK · 1844",name:["1844 · SDUK","1844 · SDUK"],bounds:[-34,28,72,74]),
        Chart(id:"rand1912",credit:"Rand McNally · 1912 · Library of Congress",name:["1912 · Rand McNally","1912 · Rand McNally"],bounds:[-34,28,74,74])]
    static func named(_ id:String)->Chart {all.first { $0.id==id } ?? relief}
    private static let all=[relief,period]+sheets+AtlasData.charts.flatMap(\.charts)

    func image(detail:Bool)->UIImage? {
        switch id {
        case _ where vector || id.isEmpty: nil
        case "sharpe1847": Bundle.main.path(forResource:id,ofType:"webp").flatMap { UIImage(contentsOfFile:$0) }
        // Keep the sharper sheets within the memory of the smallest Apple TV.
        default: CollectionFiles.image(detail && bounds != nil ? id+"-detail.webp":id+".webp",limit:6144)
        }
    }
}

struct WorldView: Equatable {
    var lon=31.0,lat=27.0,zoom=1.0
    var flat=false
    var tilt=0.0
}

/// Places geographic points on the screen, matching the vertex shader in Earth.metal.
struct WorldProjection {
    let size:CGSize
    let view:WorldView
    let gain:Double
    private let sine,cosine,squash,origin:Double
    let radius:Double

    init(size:CGSize,view:WorldView,gain:Double) {
        self.size=size;self.view=view;self.gain=gain
        let phi=view.lat*Double.pi/180
        sine=sin(phi);cosine=cos(phi)
        squash=cos(view.tilt*Double.pi/180)
        origin=Self.naturalEarth(0,phi).y
        radius=(view.flat ? min(size.width/5.6,size.height/2.95):min(size.width,size.height)*0.46)*view.zoom
    }
    static func naturalEarth(_ lambda:Double,_ phi:Double)->CGPoint {
        let a=phi*phi,b=a*a
        return CGPoint(x:lambda*(0.8707-0.131979*a+b*(-0.013791+b*(0.003971*a-0.001529*b))),
                       y:phi*(1.007226+a*(0.015085+b*(-0.044475+0.028874*a-0.005916*b))))
    }
    func point(_ p:Position)->CGPoint? {
        var dx=(p.x-view.lon)*Double.pi/180
        let y=p.y*Double.pi/180
        if view.flat {
            dx=atan2(sin(dx),cos(dx))
            let q=Self.naturalEarth(dx,y)
            return CGPoint(x:size.width/2+q.x*radius,y:size.height/2-(q.y-origin)*squash*radius)
        }
        if sin(y)*sine+cos(y)*cosine*cos(dx)<0 {return nil}
        let dem=Elevation.globe
        let r=radius*(1+(dem?.height(0.5+p.x/360,0.5-p.y/180) ?? 0)*(dem?.relief ?? 0)*gain)
        return CGPoint(x:size.width/2+cos(y)*sin(dx)*r,y:size.height/2+(sine*cos(y)*cos(dx)-cosine*sin(y))*r)
    }
    /// Close up, the mesh covers only the view: its width and height in radians and two derivatives of the flat map.
    var patch:SIMD4<Float>? {
        guard view.zoom>60 else {return nil}
        let phi=view.lat*Double.pi/180,a=phi*phi,b=a*a
        let first=view.flat ? 1.007226+a*(0.045255+b*(-0.311325+0.259866*a-0.065076*b)):1
        let second=view.flat ? phi*(0.09051+b*(-1.86795+a*2.078928-b*0.65076)):0
        let tall=size.height/radius/first/squash*1.2
        let polar=abs(phi)+tall/2
        guard polar<1.4 else {return nil}
        let wide=size.width/radius*1.2/(view.flat ? Self.naturalEarth(1,polar).x:cos(polar))
        return SIMD4(Float(wide),Float(tall),Float(first),Float(second))
    }
    func visible(_ p:CGPoint,margin:CGFloat=0)->Bool {
        p.x > -margin && p.y > -margin && p.x<size.width+margin && p.y<size.height+margin
    }
    func path(_ points:[Position])->Path {
        var path=Path(),last:CGPoint?
        for p in points {
            guard let q=point(p) else {last=nil;continue}
            if let last,abs(q.x-last.x)<radius*2 {path.addLine(to:q)} else {path.move(to:q)}
            last=q
        }
        return path
    }
}

/// The camera above the globe or world map. It glides to new places.
@MainActor @Observable
final class WorldCamera {
    private(set) var view=WorldView()
    @ObservationIgnored private var flight:(from:WorldView,to:WorldView,time:Double,duration:Double)?
    @ObservationIgnored var radius=500.0
    /// Closest zoom at a longitude and latitude.
    @ObservationIgnored var limit:(Double,Double)->Double={ _,_ in 240 }

    var target:WorldView {flight?.to ?? view}
    var closest:Double {limit(target.lon,target.lat)}
    var flying:Bool {flight != nil}
    /// True while a stick or a journey moves the view from frame to frame.
    private(set) var steered=false
    func settle(since before:WorldView) {
        let now=flight==nil && view != before
        if now != steered {steered=now}
    }
    func set(flat:Bool) {view.flat=flat;flight=nil}
    func set(tilt:Double) {view.tilt=tilt}
    func jump(lon:Double,lat:Double,zoom:Double?=nil) {
        flight=nil
        view.lon=lon;view.lat=lat
        if let zoom {view.zoom=zoom}
    }
    /// Keeps a moving traveller in the middle. A flight under way bends towards the new place and ends there.
    func follow(lon:Double,lat:Double) {
        guard var f=flight else {return jump(lon:lon,lat:lat)}
        f.to.lon=f.from.lon+remainder(lon-f.from.lon,360)
        f.to.lat=lat
        flight=f
    }
    func fly(lon:Double,lat:Double,zoom:Double,duration:Double?=nil) {
        var to=view
        to.lon=view.lon+remainder(lon-view.lon,360)
        to.lat=min(90,max(-90,lat))
        // Moving on from a region with a closer zoom keeps the scale.
        to.zoom=min(max(limit(to.lon,to.lat),view.zoom),max(1,zoom))
        if UIAccessibility.isReduceMotionEnabled {view=to;return normalize()}
        flight=(view,to,0,duration ?? min(1.1,0.35+hypot(to.lon-view.lon,to.lat-view.lat)*0.006))
    }
    /// One press of the remote moves by about a fifth of the visible map.
    func nudge(_ dx:Double,_ dy:Double) {
        let to=target,step=(to.flat ? 34.0:22.0)/to.zoom
        fly(lon:to.lon+dx*step/max(0.3,cos(to.lat*Double.pi/180)),lat:to.lat-dy*step,zoom:to.zoom,duration:0.3)
    }
    func zoom(by factor:Double) {let to=target;fly(lon:to.lon,lat:to.lat,zoom:to.zoom*factor,duration:0.35)}

    func advance(_ dt:Double,_ input:PadInput) {
        if input.move != .zero || input.zoom != 0 {
            flight=nil
            var next=view
            next.zoom=min(max(limit(view.lon,view.lat),view.zoom),max(1,view.zoom*exp(input.zoom*dt*1.6)))
            let degrees=900*dt/radius*180/Double.pi
            next.lon+=input.move.dx*degrees/max(0.3,cos(view.lat*Double.pi/180))
            next.lat=min(90,max(-90,view.lat-input.move.dy*degrees))
            if next != view {view=next;normalize()}
        }else if var f=flight {
            f.time+=dt
            let t=min(1,f.time/f.duration),u=t*t*(3-2*t)
            view.lon=f.from.lon+(f.to.lon-f.from.lon)*u
            view.lat=f.from.lat+(f.to.lat-f.from.lat)*u
            view.zoom=f.from.zoom*pow(f.to.zoom/f.from.zoom,u)
            flight=t<1 ? f:nil
            if t>=1 {normalize()}
        }
    }
    private func normalize() {view.lon=remainder(view.lon,360)}
}

struct WorldMap: View {
    let camera:WorldCamera
    let chart:Chart
    let opacity,gain:Double
    var tone:BattleTone?
    /// True while the engine draws something over the relief or an old map.
    var drawn=false
    let marks:(inout GraphicsContext,WorldProjection)->Void
    @State private var sheet:UIImage?
    private let relief=GlobeRelief.shared

    private var sharp:Bool {chart.bounds != nil && camera.view.zoom>3.5}
    var body: some View {
        let view=camera.view
        ZStack {
            RadialGradient(colors:[Color(hex:"#1c4f57"),Color(hex:"#0a2229")],center:.center,startRadius:20,endRadius:1100)
            GeometryReader { geo in
                if relief.ready,let dem=Elevation.globe {
                    let projection=WorldProjection(size:geo.size,view:view,gain:gain)
                    WorldMesh(sheet:sheet,relief:relief,version:relief.version,dem:dem,projection:projection,chart:sheet==nil ? .relief:chart,opacity:opacity,tone:tone)
                    if drawn,let picture=DrawnMap.shared.picture(view,flying:camera.flying) {DrawnPicture(picture:picture,projection:projection)}
                    Canvas { ctx,_ in marks(&ctx,projection) }
                        .accessibilityHidden(true)
                        .onChange(of:projection.radius,initial:true) {camera.radius=projection.radius}
                } else {
                    ProgressView().frame(width:geo.size.width,height:geo.size.height)
                }
            }
        }
        .task {await relief.load()}
        .task(id:chart.id+(sharp ? "+":"")) {
            let chart=chart,sharp=sharp
            if !sharp {sheet=nil}
            let next=await Task.detached {chart.image(detail:sharp)}.value
            if !Task.isCancelled {sheet=next}
        }
    }
}

private struct WorldMesh: UIViewRepresentable {
    let sheet:UIImage?
    let relief:GlobeRelief
    let version:Int
    let dem:Elevation
    let projection:WorldProjection
    let chart:Chart
    let opacity:Double
    let tone:BattleTone?
    func makeUIView(context:Context)->MeshView {MeshView()}
    func updateUIView(_ view:MeshView,context:Context) {
        let p=projection,rad=Float.pi/180,scale=max(1,view.contentScaleFactor)
        relief.request(p,scale:scale)
        let sheet=SIMD4(cos(Float(p.view.tilt)*rad),Float(opacity),Float(chart.meridian/360),chart.id.isEmpty ? 0:chart.bounds==nil ? 1:2)
        let b=chart.bounds ?? [0,0,360,180]
        let bounds=SIMD4(Float((b[0]+b[2])/720+0.5),Float(0.5-(b[1]+b[3])/360),Float((b[2]-b[0])/360),Float((b[3]-b[1])/180))
        // Pixels for each degree and for each point of the web map, which is seen from closer up.
        let near=p.patch
        let detail=SIMD4(Float(p.radius*scale)*rad,Float(1.5*scale),near==nil ? 0:1,Float(p.gain))
        // Seen from close up, tiles count from the middle of the view, which keeps their places exact.
        let spots=near==nil ? relief.spots:relief.places.map { $0.z<0 ? SIMD4(0,0,-1,0):SIMD4(Float(remainder($0.x-p.view.lon,360)),Float($0.y-p.view.lat),Float($0.z),Float($0.w)) }
        let focus=SIMD4(Float(p.view.lon)*rad,Float(p.view.lat)*rad,p.view.flat ? 1:0,Float(dem.relief*p.gain))
        let ground=tone?.globe ?? [],colours=(0..<4).map { ground.isEmpty ? SIMD3<Float>.zero:ground[$0] }
        let extra:[Float]=[ground.isEmpty ? 0:1,tone?.id==BattleTone.original.id ? 0.88:1,0,0]
        view.show(MeshScene(pipeline:"world",images:[self.sheet,nil,nil],textures:relief.textures,spots:spots,dem:dem,columns:near==nil ? 720:120,rows:near==nil ? 360:80) { size,cols,rows in
            [SIMD4(cols,rows,Float(2*p.radius/size.width),Float(2*p.radius/size.height)),focus,sheet,bounds,detail,near ?? .zero]+zip(colours,extra).map { SIMD4($0,$1) }
        })
    }
}
