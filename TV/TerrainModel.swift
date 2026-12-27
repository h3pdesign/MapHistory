import MetalKit
import SwiftUI

/// A normalized elevation grid that drives both the Metal mesh and the marks above it.
final class Elevation: Sendable {
    struct Grid: Decodable { let nx,ny:Int; let min,max,depth:Double }
    let grid:Grid
    let levels:[UInt16]

    init?(_ name:String,_ grid:Grid) {
        guard let data=CollectionFiles.data(name+".levels"),data.count==2*grid.nx*grid.ny else {return nil}
        self.grid=grid
        levels=data.withUnsafeBytes { raw in (0..<grid.nx*grid.ny).map { UInt16(littleEndian:raw.loadUnaligned(fromByteOffset:2*$0,as:UInt16.self)) } }
    }
    private init(grid:Grid,levels:[UInt16]) {self.grid=grid;self.levels=levels}

    /// World relief. Each stored level is 32 metres and depth is the radius of the Earth.
    static let globe:Elevation? = {
        guard let image=UIImage(contentsOfFile:CollectionFiles.url("earth-height.png").path)?.cgImage else {return nil}
        let w=image.width,h=image.height
        var bytes=[UInt8](repeating:0,count:w*h)
        let ok=bytes.withUnsafeMutableBytes { raw -> Bool in
            guard let context=CGContext(data:raw.baseAddress,width:w,height:h,bitsPerComponent:8,bytesPerRow:w,space:CGColorSpaceCreateDeviceGray(),bitmapInfo:0) else {return false}
            context.draw(image,in:CGRect(x:0,y:0,width:w,height:h))
            return true
        }
        return ok ? Elevation(grid:Grid(nx:w,ny:h,min:0,max:8160,depth:6371000),levels:bytes.map { UInt16($0)*257 }):nil
    }()

    /// Height of the full range as a share of the map's depth, before exaggeration.
    var relief:Double {(grid.max-grid.min)/grid.depth}

    func height(_ u:Double,_ v:Double)->Double {
        let x=min(1,max(0,u))*Double(grid.nx-1),y=min(1,max(0,v))*Double(grid.ny-1)
        let a=Int(x),b=min(a+1,grid.nx-1),row=Int(y),dx=x-Double(a),dy=y-Double(row)
        func sample(_ j:Int)->Double {
            let k=j*grid.nx
            return Double(levels[k+a])*(1-dx)+Double(levels[k+b])*dx
        }
        return (sample(row)*(1-dy)+sample(min(row+1,grid.ny-1))*dy)/65535
    }
    func metres(_ u:Double,_ v:Double)->Double {grid.min+height(u,v)*(grid.max-grid.min)}
}

/// Finer heights and water of a study region, which only the shader needs.
final class Relief: Sendable {
    struct Shape: Decodable,Sendable {let nx,ny:Int;let unit:Double}
    let shape:Shape
    let heights:[Int16]
    let water:[UInt8]

    init?(_ name:String,_ shape:Shape) {
        let n=shape.nx*shape.ny
        guard let packed=try? Data(contentsOf:CollectionFiles.url(name+".relief")),
              let data=try? (packed as NSData).decompressed(using:.zlib),data.length==3*n else {return nil}
        self.shape=shape
        let raw=data.bytes.assumingMemoryBound(to:UInt8.self),nx=shape.nx
        heights=[Int16](unsafeUninitializedCapacity:n) { out,count in
            var last:Int16=0
            for i in 0..<n {
                if i%nx==0 {last=0}
                last=last &+ Int16(bitPattern:UInt16(raw[i])|UInt16(raw[n+i])<<8)
                out[i]=last
            }
            count=n
        }
        water=[UInt8](UnsafeBufferPointer(start:raw+2*n,count:n))
    }
}

/// View of a regional sheet. A pitch of zero is the flat map.
struct TerrainCamera: Equatable {
    var center=CGPoint(x:0.5,y:0.5)
    var aspect=1.0
    var zoom=1.0
    var pitch=0.60
    var yaw=0.0
    var gain=1.0

    func scale(_ size:CGSize)->Double {
        let w=aspect*abs(cos(yaw))+abs(sin(yaw))
        let h=(abs(cos(yaw))+aspect*abs(sin(yaw)))*cos(pitch)+0.23*sin(pitch)
        return min(size.width/w,size.height/h)*zoom
    }
    func project(_ u:Double,_ v:Double,in size:CGSize,on dem:Elevation)->CGPoint {
        let x=(u-center.x)*aspect,y=v-center.y
        let z=pitch==0 ? 0:(dem.height(u,v)-dem.height(center.x,center.y))*dem.relief*gain
        let k=scale(size)
        return CGPoint(x:size.width/2+k*(x*cos(yaw)-y*sin(yaw)),
                       y:size.height/2+k*((x*sin(yaw)+y*cos(yaw))*cos(pitch)-z*sin(pitch)))
    }
    /// Move the centre by a share of the visible width, following the current turn of the map.
    mutating func pan(_ dx:Double,_ dy:Double) {
        let a=yaw,step=1/zoom
        center.x=min(1,max(0,center.x+(dx*cos(a)+dy*sin(a))*step/max(1,aspect)))
        center.y=min(1,max(0,center.y+(dy*cos(a)-dx*sin(a))*step))
    }
}

/// Layers above the bare terrain, named as in the web viewer.
/// Map colours for all battles, the research relief and the globe of History of the World. Each one maps the scan from ink to paper and keeps part of its own colour,
/// so printed troop positions stay readable. Port of src/battles/tones.js.
struct BattleTone: Equatable,Identifiable {
    let id:String
    let name:[String]
    let paper,ink:SIMD3<Float>
    /// Share of the printed colour that stays. With -1 the scan keeps its colours and the paper colour only darkens it.
    let share:Float
    let desk:[Color]
    /// Row of the elevation tints for the research relief in Earth.metal.
    let land:Float
    /// Globe of History of the World: land in shade and light, then deep and shallow sea. Empty keeps its colours.
    var globe:[SIMD3<Float>]=[]
    /// The printed colours, a little darker.
    static let original=BattleTone(id:"original",name:["Original colours","Originalfarben"],paper:[0.88,0.88,0.88],ink:.zero,share:-1,desk:[Color(hex:"#ddd4c0"),Color(hex:"#aea07f")],land:4)
    /// The scan as it is, for the original map.
    static let untouched=BattleTone(id:"untouched",name:original.name,paper:.one,ink:.zero,share:-1,desk:[Color(hex:"#eee6d4"),Color(hex:"#c0b392")],land:1)
    /// The first one is the default.
    static let all=[
        original,
        BattleTone(id:"green",name:["Green","Grün"],paper:[0.73,0.84,0.69],ink:[0.05,0.19,0.13],share:0.6,desk:[Color(hex:"#dfeade"),Color(hex:"#a3bba6")],land:0,globe:[[0.13,0.27,0.19],[0.75,0.85,0.68],[0.10,0.25,0.25],[0.36,0.57,0.53]]),
        BattleTone(id:"parchment",name:["Parchment","Pergament"],paper:[0.98,0.94,0.85],ink:[0.22,0.17,0.12],share:0.6,desk:[Color(hex:"#eee6d4"),Color(hex:"#c0b392")],land:1,globe:[[0.36,0.28,0.19],[0.88,0.82,0.69],[0.25,0.35,0.35],[0.56,0.66,0.61]]),
        BattleTone(id:"blue",name:["Blue","Blau"],paper:[0.74,0.83,0.89],ink:[0.08,0.14,0.22],share:0.55,desk:[Color(hex:"#e0e9ee"),Color(hex:"#a5b8c4")],land:2,globe:[[0.21,0.30,0.38],[0.75,0.82,0.87],[0.08,0.19,0.30],[0.32,0.51,0.63]]),
        BattleTone(id:"grey",name:["Grey","Grau"],paper:[0.91,0.91,0.9],ink:[0.13,0.14,0.15],share:0.45,desk:[Color(hex:"#ececea"),Color(hex:"#bcbfbd")],land:3,globe:[[0.29,0.30,0.30],[0.83,0.83,0.81],[0.23,0.27,0.29],[0.52,0.57,0.59]])]
    static let key="battleTone"
    /// Rivers on the coloured globe, in the notation of the web page.
    static var river:String? {
        let ground=named(UserDefaults.standard.string(forKey:key) ?? "").globe
        guard let sea=ground.last else {return nil}
        return "#"+[sea.x,sea.y,sea.z].map { String(format:"%02x",Int(($0*0.8*255).rounded())) }.joined()
    }
    static func named(_ id:String)->BattleTone {all.first { $0.id==id } ?? all[0]}
}

private struct BattleToned: ViewModifier {
    let active:Bool
    @AppStorage(BattleTone.key) private var tone=""
    func body(content:Content)->some View {
        let t=BattleTone.named(tone)
        content.colorEffect(ShaderLibrary.battleTone(.float3(t.paper.x,t.paper.y,t.paper.z),.float3(t.ink.x,t.ink.y,t.ink.z),.float(t.share),.float(1.1)),isEnabled:active)
    }
}
extension View {
    /// Shows a battle picture in the chosen map colour.
    func battleToned(_ active:Bool=true)->some View {modifier(BattleToned(active:active))}
}

/// Choice of the map colour, shared by the battles, the research map and History of the World.
struct TonePicker: View {
    let tr:Lang
    @AppStorage(BattleTone.key) private var tone=""
    var body: some View {
        Choice(title:tr("Map colours","Kartenfarbe"),value:Binding(get:{BattleTone.named(tone).id},set:{tone=$0}),options:BattleTone.all.map { ($0.id,tr($0.name)) })
    }
}

struct TerrainLayers: Equatable {
    enum Paper:Float { case terrain=0,battle,research,plate,plain }
    var opacity=1.0
    var modern=0.0
    var shade=true
    var contours=0.0
    var coastal=true
    var paper=Paper.terrain
    /// Lowest and highest metre of the elevation tints, for the research relief.
    var tint:[Double]=[]
    var tone=BattleTone.untouched
}

/// The camera above a regional sheet, shared by the terrain, battle and research maps.
@MainActor @Observable
final class SheetCamera {
    private(set) var view=TerrainCamera()
    @ObservationIgnored private var flight:(from:TerrainCamera,to:TerrainCamera,time:Double,duration:Double)?
    @ObservationIgnored private var home=TerrainCamera()
    static let zooms=0.8...24.0
    static let turn = -Double.pi/16
    /// The view of a landscape: how far it looks down from upright, and from which side.
    private static let lowPitch=0.94,lowYaw=0.3
    /// In a landscape the eye may go down to the ground.
    private(set) var landscape=false

    var target:TerrainCamera {flight?.to ?? view}
    var raised:Bool {target.pitch>0}
    func open(aspect:Double,gain:Double,raised:Bool=true) {
        home=TerrainCamera(aspect:aspect,pitch:raised ? 0.62:0,yaw:raised ? Self.turn:0,gain:gain)
        landscape=false
        view=home
        flight=nil
    }
    func fly(_ duration:Double=0.45,_ change:(inout TerrainCamera)->Void) {
        var to=target
        change(&to)
        to.zoom=min(Self.zooms.upperBound,max(Self.zooms.lowerBound,to.zoom))
        if UIAccessibility.isReduceMotionEnabled {view=to;flight=nil;return}
        flight=(view,to,0,duration)
    }
    /// Keeps to a part of the sheet that moves, once a flight has ended.
    func track(_ center:CGPoint,zoom:Double) {
        guard flight==nil else {return}
        var next=view
        next.center=center;next.zoom=min(Self.zooms.upperBound,max(Self.zooms.lowerBound,zoom))
        if next != view {view=next}
    }
    func reset() {fly { $0.center=home.center;$0.zoom=1;$0.yaw=$0.pitch==0 ? 0:home.yaw;if landscape {$0.pitch=home.pitch} }}
    /// The whole field from the side, with its troops in the middle.
    func set(landscape center:CGPoint) {
        landscape=true
        home.center=center;home.pitch=Self.lowPitch;home.yaw=Self.lowYaw
        view=TerrainCamera(center:center,aspect:view.aspect,pitch:home.pitch,yaw:home.yaw,gain:target.gain)
        flight=nil
    }
    func set(raised:Bool) {
        if landscape {
            // The landscape is another kind of picture, so that nothing can fly from one to the other.
            landscape=false
            home=TerrainCamera(aspect:view.aspect,pitch:raised ? 0.62:0,yaw:raised ? Self.turn:0,gain:target.gain)
            view=home;flight=nil
            return
        }
        home.yaw=raised ? Self.turn:0
        home.pitch=raised ? 0.62:0
        fly(0.6) { $0.pitch=raised ? 0.62:0;$0.yaw=raised ? Self.turn:0 }
    }
    func set(gain:Double) {home.gain=gain;fly { $0.gain=gain }}
    func zoom(by k:Double) {fly { $0.zoom*=k }}
    func turn(by angle:Double) {fly { $0.yaw+=angle }}
    func nudge(_ dx:Double,_ dy:Double) {fly(0.3) { $0.pan(dx*0.18,dy*0.18) }}
    func center(_ u:Double,_ v:Double,zoom:Double) {fly { $0.center=CGPoint(x:u,y:v);$0.zoom=max($0.zoom,zoom) }}

    func advance(_ dt:Double,_ input:PadInput) {
        if input.move != .zero || input.turn != .zero || input.zoom != 0 {
            var next=target
            next.pan(input.move.dx*dt*0.7,input.move.dy*dt*0.7)
            next.zoom=min(Self.zooms.upperBound,max(Self.zooms.lowerBound,next.zoom*exp(input.zoom*dt*1.6)))
            if next.pitch>0 {
                next.yaw+=input.turn.dx*dt*1.6
                next.pitch=min(landscape ? 1.45:1.2,max(0.12,next.pitch+input.turn.dy*dt))
            }
            flight=nil
            if next != view {view=next}
        }else if var f=flight {
            f.time+=dt
            let t=min(1,f.time/f.duration),u=t*t*(3-2*t)
            func mix(_ a:Double,_ b:Double)->Double {a+(b-a)*u}
            view.center=CGPoint(x:mix(f.from.center.x,f.to.center.x),y:mix(f.from.center.y,f.to.center.y))
            view.zoom=f.from.zoom*pow(f.to.zoom/f.from.zoom,u)
            view.pitch=t<1 ? mix(f.from.pitch,f.to.pitch):f.to.pitch
            view.yaw=mix(f.from.yaw,f.to.yaw)
            view.gain=mix(f.from.gain,f.to.gain)
            flight=t<1 ? f:nil
        }
    }
}

/// Group points of a sheet that lie closer than the given size, in order of importance.
func flatClusters(_ points:[CGPoint],size:Double)->[[Int]] {
    var cells:[SIMD2<Int>:[Int]]=[:],groups:[[Int]]=[]
    for (i,p) in points.enumerated() {
        let key=SIMD2(Int(p.x/size),Int(p.y/size))
        var best:Int?,near=size
        for a in -1...1 {for b in -1...1 {
            for g in cells[key &+ SIMD2(a,b)] ?? [] {
                let q=points[groups[g][0]],gap=hypot(q.x-p.x,q.y-p.y)
                if gap<near {near=gap;best=g}
            }
        }}
        if let best {groups[best].append(i);continue}
        cells[key,default:[]].append(groups.count)
        groups.append([i])
    }
    return groups
}

/// Round distances and contour steps to 1, 2 or 5 times a power of ten.
func niceStep(_ span:Double,_ count:Double)->Double {
    let raw=span/count,k=pow(10,floor(log10(raw)))
    return ([1,2,5,10].first { $0*k>=raw } ?? 10)*k
}

/// Scale bar and north arrow of a sheet.
struct SheetKey: View {
    let camera:SheetCamera
    let depth:Double
    let size:CGSize
    let tr:Lang
    var body: some View {
        let view=camera.view,k=view.scale(size)/depth,metres=niceStep(230/k,2.5)
        HStack(alignment:.bottom,spacing:22) {
            VStack(alignment:.leading,spacing:4) {
                Text(metres>=1000 ? tr.number(metres/1000)+" km":tr.number(metres)+" m")
                Rectangle().fill(Color.ink).frame(width:max(1,metres*k),height:5)
            }
            VStack(spacing:0) {
                Image(systemName:"location.north.fill")
                Text("N")
            }.rotationEffect(.radians(view.yaw))
        }
        .font(.system(size:19,weight:.semibold)).foregroundStyle(Color.ink)
        .padding(.horizontal,16).padding(.vertical,10).background(.white.opacity(0.88),in:RoundedRectangle(cornerRadius:12))
        .accessibilityHidden(true)
    }
}

/// Marks the centre of the map, where the remote selects.
func drawCrosshair(_ ctx:inout GraphicsContext,_ size:CGSize) {
    let c=CGPoint(x:size.width/2,y:size.height/2)
    var path=Path(ellipseIn:CGRect(x:c.x-22,y:c.y-22,width:44,height:44))
    for (dx,dy) in [(1.0,0.0),(-1,0),(0,1),(0,-1)] {
        path.move(to:CGPoint(x:c.x+dx*14,y:c.y+dy*14));path.addLine(to:CGPoint(x:c.x+dx*32,y:c.y+dy*32))
    }
    ctx.stroke(path,with:.color(.black.opacity(0.45)),lineWidth:6)
    ctx.stroke(path,with:.color(.white),lineWidth:3)
}

struct TerrainModel: UIViewRepresentable {
    let image:UIImage?
    var modern:UIImage?
    let dem:Elevation
    let camera:TerrainCamera
    var layers=TerrainLayers()
    /// Draws the sharp relief of the research map once it is loaded.
    var relief:Relief?
    /// Guns above the terrain of a land battle.
    var guns:[GunMark]=[]

    func makeUIView(context:Context)->MeshView {MeshView()}
    func updateUIView(_ view:MeshView,context:Context) {
        let c=camera,l=layers,dem=dem,grid=dem.grid,shape=relief?.shape,pen=Float(max(1,view.contentScaleFactor)*1.5)
        // Low country needs a stronger light than hills.
        let spread=max(1,(l.tint.last ?? grid.max)-(l.tint.first ?? grid.min)),stress=6*min(1.6,max(0.7,pow(250/spread,0.4)))
        let mips=shape.map { floor(log2(Double(max($0.nx,$0.ny))))+1 } ?? 1
        let cover=l.paper == .research ? (l.tint.first ?? 0,l.tint.last ?? 0):(image==nil ? 0:l.opacity,modern==nil ? 0:l.modern)
        view.show(MeshScene(pipeline:relief==nil ? "terrain":"research",images:[image,modern,nil],relief:relief,dem:dem,columns:min(grid.nx-1,720),rows:min(grid.ny-1,720),uniforms:{ size,cols,rows in
            let k=c.scale(size),rise=dem.relief*c.gain
            return [SIMD4(cols,rows,Float(2*k/size.width),Float(2*k/size.height)),
                    SIMD4(Float(c.center.x),Float(c.center.y),Float(c.aspect),c.pitch==0 ? 0:Float(rise)),
                    SIMD4(Float(c.pitch),Float(c.yaw),Float(dem.height(c.center.x,c.center.y)),Float(l.paper == .research ? 6*dem.relief:rise)),
                    SIMD4(Float(cover.0),Float(cover.1),l.shade ? 1:0,l.paper.rawValue),
                    SIMD4(Float(grid.min),Float(grid.max),Float(l.contours),l.coastal ? 1:0),
                    // The 1852 paper is darker than the Waterloo sheet.
                    SIMD4(l.tone.paper*(l.paper == .plate && l.tone.share>=0 ? 1.12:1),l.tone.share),SIMD4(l.tone.ink,l.tone.land),
                    SIMD4(Float(grid.depth*c.aspect),Float(grid.depth),Float((shape?.unit ?? 0)*32767),pen),
                    SIMD4(Float(stress),Float(c.gain),Float(grid.max),Float(mips))]
        },guns:guns.map { gun in (gun.model,{ c.place(gun,in:$0,on:dem) }) }))
    }
}

struct MeshScene {
    let pipeline:String
    let images:[UIImage?]
    var relief:Relief?
    /// Ready textures of the globe from the fourth slot on, and the places of its tiles.
    var textures:[MTLTexture?]=[]
    var spots:[SIMD4<Float>]=[]
    let dem:Elevation
    let columns,rows:Int
    let uniforms:(CGSize,Float,Float)->[SIMD4<Float>]
    /// The guns above the terrain: the model and its place on a screen of a size.
    var guns:[(model:String,place:(CGSize)->GunPlace)]=[]
}

/// Draws one scene when something changes. Nothing runs between updates.
final class MeshView: MTKView {
    private var scene:MeshScene?
    private var textures:[MTLTexture?]=[nil,nil,nil]
    private var heights:MTLTexture?
    private var detail:[MTLTexture?]=[]
    private var pipelines:[String:MTLRenderPipelineState]=[:]
    private let queue:MTLCommandQueue?
    private var depth:MTLDepthStencilState?
    private lazy var models=GunModels()
    private lazy var blank:MTLTexture? = {
        let desc=MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.rgba8Unorm,width:1,height:1,mipmapped:false)
        let texture=device?.makeTexture(descriptor:desc)
        texture?.replace(region:MTLRegionMake2D(0,0,1,1),mipmapLevel:0,withBytes:[UInt8](repeating:0,count:4),bytesPerRow:4)
        return texture
    }()

    init() {
        let device=MTLCreateSystemDefaultDevice()
        queue=device?.makeCommandQueue()
        super.init(frame:.zero,device:device)
        isPaused=true
        enableSetNeedsDisplay=true
        isOpaque=false
        backgroundColor = .clear
        clearColor=MTLClearColorMake(0,0,0,0)
        depthStencilPixelFormat = .depth32Float
        sampleCount=4
        isUserInteractionEnabled=false
        // The picture appears together with the names and routes that SwiftUI draws over it. Otherwise they shake against each other.
        presentsWithTransaction=true
        let d=MTLDepthStencilDescriptor()
        d.depthCompareFunction = .less
        d.isDepthWriteEnabled=true
        depth=device?.makeDepthStencilState(descriptor:d)
    }
    required init(coder:NSCoder) {fatalError("MeshView is created in code")}

    private func pipeline(_ name:String)->MTLRenderPipelineState? {
        if let ready=pipelines[name] {return ready}
        guard let device,let library=device.makeDefaultLibrary() else {return nil}
        let d=MTLRenderPipelineDescriptor()
        d.vertexFunction=library.makeFunction(name:name=="research" ? "terrainVertex":name+"Vertex")
        d.fragmentFunction=library.makeFunction(name:name+"Ink")
        d.colorAttachments[0].pixelFormat=colorPixelFormat
        d.depthAttachmentPixelFormat=depthStencilPixelFormat
        d.rasterSampleCount=sampleCount
        pipelines[name]=try? device.makeRenderPipelineState(descriptor:d)
        return pipelines[name]
    }

    // Normalize WebP and JPEG byte order and alpha before uploading. Some
    // scans decode as RGBX, whose unused byte is not a valid alpha channel.
    private func texture(_ image:CGImage)->MTLTexture? {
        let w=image.width,h=image.height
        guard let device,let space=CGColorSpace(name:CGColorSpace.sRGB),
              let ctx=CGContext(data:nil,width:w,height:h,bitsPerComponent:8,bytesPerRow:4*w,
                                space:space,bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue),
              let bytes=ctx.data else {return nil}
        ctx.draw(image,in:CGRect(x:0,y:0,width:w,height:h))
        let desc=MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.rgba8Unorm,width:w,height:h,mipmapped:true)
        desc.storageMode = .shared
        desc.usage = .shaderRead
        guard let texture=device.makeTexture(descriptor:desc),let command=queue?.makeCommandBuffer(),
              let blit=command.makeBlitCommandEncoder() else {return nil}
        texture.replace(region:MTLRegionMake2D(0,0,w,h),mipmapLevel:0,withBytes:bytes,bytesPerRow:4*w)
        blit.generateMipmaps(for:texture)
        blit.endEncoding()
        command.commit()
        return texture
    }

    private func texture<T>(_ format:MTLPixelFormat,_ shape:Relief.Shape,_ values:[T],_ stride:Int)->MTLTexture? {
        let desc=MTLTextureDescriptor.texture2DDescriptor(pixelFormat:format,width:shape.nx,height:shape.ny,mipmapped:true)
        desc.storageMode = .shared
        // Generating the smaller copies renders into them.
        desc.usage=[.shaderRead,.renderTarget]
        guard let texture=device?.makeTexture(descriptor:desc),let command=queue?.makeCommandBuffer(),
              let blit=command.makeBlitCommandEncoder() else {return nil}
        values.withUnsafeBytes {
            texture.replace(region:MTLRegionMake2D(0,0,shape.nx,shape.ny),mipmapLevel:0,withBytes:$0.baseAddress!,bytesPerRow:stride*shape.nx)
        }
        blit.generateMipmaps(for:texture)
        blit.endEncoding()
        command.commit()
        return texture
    }

    func show(_ next:MeshScene) {
        if scene?.dem !== next.dem {
            let grid=next.dem.grid
            let desc=MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.r16Unorm,width:grid.nx,height:grid.ny,mipmapped:false)
            desc.usage = .shaderRead
            desc.storageMode = .shared
            heights=device?.makeTexture(descriptor:desc)
            next.dem.levels.withUnsafeBytes {
                heights?.replace(region:MTLRegionMake2D(0,0,grid.nx,grid.ny),mipmapLevel:0,withBytes:$0.baseAddress!,bytesPerRow:2*grid.nx)
            }
        }
        if scene?.relief !== next.relief {
            detail=next.relief.map { r in
                [texture(.r16Snorm,r.shape,r.heights,2),texture(.r8Unorm,r.shape,r.water,1)]
            } ?? []
        }
        for (i,image) in next.images.enumerated() where scene==nil || scene?.images[i] !== image {
            textures[i]=image?.cgImage.flatMap(texture)
        }
        scene=next
        setNeedsDisplay()
    }

    override func layoutSubviews() {
        super.layoutSubviews()
        setNeedsDisplay()
    }

    override func draw(_ rect:CGRect) {
        let size=bounds.size
        guard size.width>0,size.height>0,let scene,let heights,let pipeline=pipeline(scene.pipeline),let depth,
              let pass=currentRenderPassDescriptor,let drawable=currentDrawable,
              let command=queue?.makeCommandBuffer(),let encoder=command.makeRenderCommandEncoder(descriptor:pass) else {return}
        let uniforms=scene.uniforms(size,Float(scene.columns),Float(scene.rows))
        let length=MemoryLayout<SIMD4<Float>>.stride*uniforms.count
        // The guns get the nearest tenth of the depth, so that the terrain never covers them.
        let port=MTLViewport(originX:0,originY:0,width:Double(drawable.texture.width),height:Double(drawable.texture.height),znear:0,zfar:1)
        var back=port,front=port
        back.znear=0.1;front.zfar=0.1
        encoder.setViewport(back)
        encoder.setRenderPipelineState(pipeline)
        encoder.setDepthStencilState(depth)
        encoder.setVertexBytes(uniforms,length:length,index:0)
        encoder.setFragmentBytes(uniforms,length:length,index:0)
        encoder.setVertexTexture(heights,index:0)
        for i in 0..<3 {encoder.setFragmentTexture(textures[i] ?? blank,index:i)}
        for (i,texture) in detail.enumerated() {encoder.setFragmentTexture(texture ?? blank,index:i+1)}
        encoder.setFragmentTexture(heights,index:3)
        for (i,texture) in scene.textures.enumerated() {encoder.setFragmentTexture(texture,index:4+i)}
        if !scene.spots.isEmpty {encoder.setFragmentBytes(scene.spots,length:MemoryLayout<SIMD4<Float>>.stride*scene.spots.count,index:1)}
        encoder.drawPrimitives(type:.triangleStrip,vertexStart:0,vertexCount:scene.rows*(2*scene.columns+4))
        if !scene.guns.isEmpty,let ink=self.pipeline("gun") {
            encoder.setRenderPipelineState(ink)
            encoder.setViewport(front)
            for gun in scene.guns {
                guard let corners=models.buffer(gun.model,device) else {continue}
                var place=gun.place(size)
                encoder.setVertexBytes(&place,length:MemoryLayout<GunPlace>.stride,index:0)
                encoder.setFragmentBytes(&place,length:MemoryLayout<GunPlace>.stride,index:0)
                encoder.setVertexBuffer(corners,offset:0,index:1)
                encoder.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:corners.length/16)
            }
        }
        encoder.endEncoding()
        command.commit()
        command.waitUntilScheduled()
        drawable.present()
    }
}
