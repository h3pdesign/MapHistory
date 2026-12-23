import SwiftUI

/// Base maps of the atlas. Bounds are west, south, east and north in degrees.
struct Chart: Identifiable, Equatable {
    let id,credit: String
    let name: [String]
    var meridian=0.0
    var bounds: [Double]?
    static let relief=Chart(id:"",credit:"Natural Earth · MapHistory",name:["Relief only","Nur Relief"])
    static let all=[relief,
        Chart(id:"roberts1784",credit:"Henry Roberts · 1784",name:["1784 · Roberts","1784 · Roberts"],meridian:150),
        Chart(id:"sharpe1847",credit:"Lowry & Sharpe · 1847",name:["1847 · Lowry & Sharpe","1847 · Lowry & Sharpe"]),
        Chart(id:"spruner500",credit:"Karl von Spruner",name:["c. 500 · Spruner","ca. 500 · Spruner"],bounds:[-24,25,66,72]),
        Chart(id:"janvier1762",credit:"Jean Janvier · 1762 · David Rumsey Map Collection",name:["1762 · Janvier","1762 · Janvier"],bounds:[-34,28,76,74]),
        Chart(id:"europe1812",credit:"Andriveau-Goujon · David Rumsey Map Collection",name:["1812 · Andriveau-Goujon","1812 · Andriveau-Goujon"],bounds:[-24,28,56,66]),
        Chart(id:"sduk1844",credit:"SDUK · 1844",name:["1844 · SDUK","1844 · SDUK"],bounds:[-34,28,72,74]),
        Chart(id:"rand1912",credit:"Rand McNally · 1912 · Library of Congress",name:["1912 · Rand McNally","1912 · Rand McNally"],bounds:[-34,28,74,74])]
    static func named(_ id:String)->Chart {all.first { $0.id==id } ?? relief}

    func image(detail:Bool)->UIImage? {
        switch id {
        case "": nil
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
    static let zooms=1.0...40.0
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

/// Outlines of the land, thinned for each zoom so that drawing stays quick.
enum Coast {
    private static let rings:[[Position]]={
        let raw=(try? JSONDecoder().decode([[Double]].self,from:Data(contentsOf:CollectionFiles.url("coast.json")))) ?? []
        return raw.map { r in stride(from:0,to:r.count-1,by:2).map { Position(x:r[$0],y:r[$0+1]) } }
    }()
    private typealias Box=(west:Double,east:Double,south:Double,north:Double)
    private static func box(_ r:[Position])->Box {(r.map(\.x).min() ?? 0,r.map(\.x).max() ?? 0,r.map(\.y).min() ?? 0,r.map(\.y).max() ?? 0)}
    private static let fine=rings.map { ($0,box($0)) }
    private static let coarse=fine.compactMap { ring,b->([Position],Box)? in
        guard max(b.east-b.west,b.north-b.south)>0.6 else {return nil}
        var out:[Position]=[]
        for p in ring where out.last.map({ hypot($0.x-p.x,$0.y-p.y)>0.3 }) ?? true {out.append(p)}
        if let first=ring.first {out.append(first)}
        return (out,b)
    }
    static func path(_ projection:WorldProjection)->Path {
        let view=projection.view,reach=projection.size.width/projection.radius*180/Double.pi*0.62
        let wide=reach/max(0.2,cos(min(80,abs(view.lat)+reach/2)*Double.pi/180)),all=reach>70 || view.flat && view.zoom<2.5
        var path=Path()
        for (ring,box) in view.zoom<5 ? coarse:fine {
            if !all {
                if box.north<view.lat-reach || box.south>view.lat+reach {continue}
                let middle=remainder((box.west+box.east)/2-view.lon,360)
                if abs(middle)-(box.east-box.west)/2>wide {continue}
            }
            var points=ring
            if !all,ring.count>200 {
                points=[]
                // Skip long stretches that lie outside the view.
                for p in ring {
                    let near=abs(p.y-view.lat)<reach && abs(remainder(p.x-view.lon,360))<wide
                    if near {points.append(p)}
                    else if !points.isEmpty {path.addPath(projection.path(points));points=[]}
                }
            }
            if points.count>1 {path.addPath(projection.path(points))}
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

    var target:WorldView {flight?.to ?? view}
    func set(flat:Bool) {view.flat=flat;flight=nil}
    func set(tilt:Double) {view.tilt=tilt}
    func jump(lon:Double,lat:Double,zoom:Double?=nil) {
        flight=nil
        view.lon=lon;view.lat=lat
        if let zoom {view.zoom=zoom}
    }
    func fly(lon:Double,lat:Double,zoom:Double,duration:Double?=nil) {
        var to=view
        to.lon=view.lon+remainder(lon-view.lon,360)
        to.lat=min(90,max(-90,lat))
        to.zoom=min(WorldView.zooms.upperBound,max(WorldView.zooms.lowerBound,zoom))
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
            next.zoom=min(WorldView.zooms.upperBound,max(WorldView.zooms.lowerBound,view.zoom*exp(input.zoom*dt*1.6)))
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

/// Six sharper relief tiles around the centre of the view.
private struct ReliefTiles: Equatable {
    var column=0,row=0
    init?(_ view:WorldView) {
        guard view.zoom>2.2 else {return nil}
        column=((Int(((view.lon+180)/36-1).rounded(.down))%10)+10)%10
        row=min(3,max(0,Int(((0.5-view.lat/180)*5-1).rounded())))
    }
    func image()->UIImage? {
        let size=1080
        guard let space=CGColorSpace(name:CGColorSpace.sRGB),
              let ctx=CGContext(data:nil,width:3*size,height:2*size,bitsPerComponent:8,bytesPerRow:0,space:space,bitmapInfo:CGImageAlphaInfo.noneSkipLast.rawValue) else {return nil}
        for y in 0..<2 {
            for x in 0..<3 {
                guard let tile=UIImage(contentsOfFile:CollectionFiles.url("earth-\((column+x)%10)-\(row+y).webp").path)?.cgImage else {return nil}
                ctx.draw(tile,in:CGRect(x:x*size,y:(1-y)*size,width:size,height:size))
            }
        }
        return ctx.makeImage().map { UIImage(cgImage:$0) }
    }
}

struct WorldMap: View {
    let camera:WorldCamera
    let chart:Chart
    let opacity,gain:Double
    var tone:BattleTone?
    let marks:(inout GraphicsContext,WorldProjection)->Void
    @State private var relief:UIImage?
    @State private var sheet:UIImage?
    @State private var tiles:UIImage?
    @State private var tileOrigin:ReliefTiles?

    private var sharp:Bool {chart.bounds != nil && camera.view.zoom>3.5}
    var body: some View {
        let view=camera.view
        ZStack {
            RadialGradient(colors:[Color(hex:"#1c4f57"),Color(hex:"#0a2229")],center:.center,startRadius:20,endRadius:1100)
            GeometryReader { geo in
                if let relief,let dem=Elevation.globe {
                    let projection=WorldProjection(size:geo.size,view:view,gain:gain)
                    WorldMesh(images:[sheet,relief,tiles],dem:dem,projection:projection,chart:sheet==nil ? .relief:chart,opacity:opacity,tone:tone,
                              tiles:tiles==nil ? nil:tileOrigin.map { (Double($0.column),Double($0.row)) })
                    Canvas { ctx,_ in marks(&ctx,projection) }
                        .accessibilityHidden(true)
                        .onChange(of:projection.radius,initial:true) {camera.radius=projection.radius}
                } else {
                    ProgressView().frame(width:geo.size.width,height:geo.size.height)
                }
            }
        }
        .task {
            relief=await Task.detached {Bundle.main.path(forResource:"earth-relief",ofType:"webp").flatMap { UIImage(contentsOfFile:$0) }}.value
        }
        .task(id:chart.id+(sharp ? "+":"")) {
            let chart=chart,sharp=sharp
            if !sharp {sheet=nil}
            let next=await Task.detached {chart.image(detail:sharp)}.value
            if !Task.isCancelled {sheet=next}
        }
        .task(id:ReliefTiles(view)) {
            guard let next=ReliefTiles(camera.view),next != tileOrigin else {return}
            do {try await Task.sleep(for:.milliseconds(160))}catch{return}
            let image=await Task.detached {next.image()}.value
            if !Task.isCancelled,let image {tiles=image;tileOrigin=next}
        }
    }
}

private struct WorldMesh: UIViewRepresentable {
    let images:[UIImage?]
    let dem:Elevation
    let projection:WorldProjection
    let chart:Chart
    let opacity:Double
    let tone:BattleTone?
    let tiles:(Double,Double)?
    func makeUIView(context:Context)->MeshView {MeshView()}
    func updateUIView(_ view:MeshView,context:Context) {
        let p=projection,rad=Float.pi/180
        let sheet=SIMD4(cos(Float(p.view.tilt)*rad),Float(opacity),Float(chart.meridian/360),chart.id.isEmpty ? 0:chart.bounds==nil ? 1:2)
        let b=chart.bounds ?? [0,0,360,180]
        let bounds=SIMD4(Float((b[0]+b[2])/720+0.5),Float(0.5-(b[1]+b[3])/360),Float((b[2]-b[0])/360),Float((b[3]-b[1])/180))
        let detail=SIMD4(Float(tiles?.0 ?? 0),Float(tiles?.1 ?? 0),tiles==nil ? 0:1,Float(p.gain))
        let focus=SIMD4(Float(p.view.lon)*rad,Float(p.view.lat)*rad,p.view.flat ? 1:0,Float(dem.relief*p.gain))
        let ground=tone?.globe ?? [],colours=(0..<4).map { ground.isEmpty ? SIMD3<Float>.zero:ground[$0] }
        // The web shader measures the scale in its own smaller pixels.
        let extra:[Float]=[ground.isEmpty ? 0:1,tone?.id==BattleTone.original.id ? 0.88:1,Float(p.radius/1.5),0]
        view.show(MeshScene(pipeline:"world",images:images,dem:dem,columns:720,rows:360) { size,cols,rows in
            [SIMD4(cols,rows,Float(2*p.radius/size.width),Float(2*p.radius/size.height)),focus,sheet,bounds,detail]+zip(colours,extra).map { SIMD4($0,$1) }
        })
    }
}
