import MetalKit
import SwiftUI

/// What src/tv/moon.js or src/tv/zeppelins.js says about a picture: the view, and the flight that plays.
struct MoonState: Equatable, Sendable {
    var mode="moon",flying=false,going=false,share=0.0,phase="",name:[String]=[]
    /// Of a flyover: the part of the way that lies behind, and where the picture is taken from.
    var way=0.0,camera=""
}
/// One picture of the globes: what to draw, and the sheet with the names.
struct MoonShot: @unchecked Sendable {
    let numbers:[Float]
    let solids:[Int:MoonStock.Solid]
    let pictures:[Int:MTLTexture]
    let names:MTLTexture?
    let state:MoonState
}

/// The models and pictures of the globes, kept by the thread of the map code. They come from src/tv/moon.js and src/tv/zeppelins.js.
final class MoonStock {
    struct Solid:@unchecked Sendable {
        let points:MTLBuffer
        let normals,colours,places,index:MTLBuffer?
        let count,tones:Int
    }
    static let device=MTLCreateSystemDefaultDevice()
    var numbers:[Float]=[]
    var pictures:[Int:MTLTexture]=[:]
    private var solids:[Int:Solid]=[:]
    // The screen may still show the last sheets while the next one is written.
    private var sheets=[MTLTexture?](repeating:nil,count:4)
    private var turn=0

    func add(_ id:Int,_ points:Data,_ normals:Data?,_ colours:Data?,_ places:Data?,_ index:Data?) {
        func buffer(_ data:Data?)->MTLBuffer? {
            data.flatMap { d in d.isEmpty ? nil:d.withUnsafeBytes { Self.device?.makeBuffer(bytes:$0.baseAddress!,length:$0.count) } }
        }
        guard let made=buffer(points) else {return}
        let corners=points.count/12
        solids[id]=Solid(points:made,normals:buffer(normals),colours:buffer(colours),places:buffer(places),index:buffer(index),count:index.map { $0.count/4 } ?? corners,tones:(colours?.count ?? 0)/4/max(1,corners))
    }
    func forget(_ id:Int) {solids[id]=nil}
    func shot(_ said:[AnyHashable:Any],_ canvas:MapCanvas)->MoonShot? {
        guard let device=Self.device,!numbers.isEmpty else {return nil}
        turn=(turn+1)%sheets.count
        if let id=said["labels"] as? Int {sheets[turn]=canvas.copy(id,sheets[turn],device)}
        let state=MoonState(mode:said["mode"] as? String ?? "",flying:said["flying"] as? Bool ?? false,going:said["going"] as? Bool ?? false,
                            share:said["share"] as? Double ?? 0,phase:said["phase"] as? String ?? "",name:said["name"] as? [String] ?? [],
                            way:said["way"] as? Double ?? 0,camera:said["camera"] as? String ?? "")
        return MoonShot(numbers:numbers,solids:solids,pictures:pictures,names:sheets[turn],state:state)
    }
    static func texture(_ file:String)->MTLTexture? {
        CollectionFiles.image(file)?.cgImage.flatMap(texture)
    }
    static func texture(_ image:CGImage)->MTLTexture? {
        guard let device,let space=CGColorSpace(name:CGColorSpace.sRGB) else {return nil}
        let w=image.width,h=image.height,d=MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.rgba8Unorm_srgb,width:w,height:h,mipmapped:true)
        d.usage=[.shaderRead,.renderTarget]
        guard let ctx=CGContext(data:nil,width:w,height:h,bitsPerComponent:8,bytesPerRow:4*w,space:space,bitmapInfo:CGImageAlphaInfo.noneSkipLast.rawValue),
              let made=device.makeTexture(descriptor:d),let command=device.makeCommandQueue()?.makeCommandBuffer(),let blit=command.makeBlitCommandEncoder() else {return nil}
        ctx.draw(image,in:CGRect(x:0,y:0,width:w,height:h))
        guard let data=ctx.data else {return nil}
        made.replace(region:MTLRegionMake2D(0,0,w,h),mipmapLevel:0,withBytes:data,bytesPerRow:4*w)
        blit.generateMipmaps(for:made)
        blit.endEncoding()
        command.commit()
        return made
    }
}

/// The round piece of the Earth below an airship: how far out its points lie, from 0 to 1, and where around the middle. TV/Zeppelin.metal gives them their places.
enum EarthPiece {
    struct Mesh:@unchecked Sendable {let spots,index:MTLBuffer;let count:Int}
    static let ground=disc(230,300),veil=disc(70,140)
    nonisolated(unsafe) static let heights:MTLTexture?={
        guard let g=Elevation.globe else {return nil}
        let d=MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.r16Unorm,width:g.grid.nx,height:g.grid.ny,mipmapped:false)
        let made=MoonStock.device?.makeTexture(descriptor:d)
        g.levels.withUnsafeBytes { made?.replace(region:MTLRegionMake2D(0,0,g.grid.nx,g.grid.ny),mipmapLevel:0,withBytes:$0.baseAddress!,bytesPerRow:2*g.grid.nx) }
        return made
    }()
    private static func disc(_ rings:Int,_ parts:Int)->Mesh? {
        var spots:[SIMD2<Float>]=[],index:[UInt32]=[]
        for r in 0...rings {
            for p in 0...parts {
                spots.append(SIMD2(Float(r)/Float(rings),Float(p)/Float(parts)*2 * .pi))
                if r>0,p>0 {
                    let a=UInt32(r*(parts+1)+p),row=UInt32(parts)
                    index += [a,a-1,a-row-2,a,a-row-2,a-row-1]
                }
            }
        }
        guard let device=MoonStock.device,let s=device.makeBuffer(bytes:spots,length:8*spots.count),let i=device.makeBuffer(bytes:index,length:4*index.count) else {return nil}
        return Mesh(spots:s,index:i,count:index.count)
    }
}

struct MoonView: UIViewRepresentable {
    let shot:MoonShot?
    let frame:Int
    /// Red, green and blue behind everything.
    var ground=(5.0,7.0,12.0)
    func makeUIView(context:Context)->MoonCanvas {
        let view=MoonCanvas()
        view.clearColor=MTLClearColor(red:ground.0/255,green:ground.1/255,blue:ground.2/255,alpha:1)
        return view
    }
    func updateUIView(_ view:MoonCanvas,context:Context) {
        guard view.shown != frame,let shot else {return}
        view.shown=frame
        view.shot=shot
        view.setNeedsDisplay()
    }
}

/// Draws the list that src/tv/writer.js writes.
final class MoonCanvas: MTKView {
    private enum Kind:Int {case solid,plain,moon,sea,air,site,line,stars,coat,earth,veil,sky,square,matter,dust,thread}
    private static let first=24,record=32
    var shot:MoonShot?
    var shown = -1
    private let queue:MTLCommandQueue?
    private var pipelines:[String:MTLRenderPipelineState]=[:]
    private var depths:[Int:MTLDepthStencilState]=[:]
    private var library:MTLLibrary?
    private var ball:MoonStock.Solid?

    init() {
        let device=MoonStock.device
        queue=device?.makeCommandQueue()
        super.init(frame:.zero,device:device)
        library=device?.makeDefaultLibrary()
        isPaused=true
        enableSetNeedsDisplay=true
        autoResizeDrawable=false
        colorPixelFormat = .bgra8Unorm
        depthStencilPixelFormat = .depth32Float
        depthStencilStorageMode = .memoryless
        sampleCount=4
        // #05070c
        clearColor=MTLClearColor(red:5/255,green:7/255,blue:12/255,alpha:1)
        clearDepth=0
        isUserInteractionEnabled=false
        ball=Self.globe()
    }
    required init(coder:NSCoder) {fatalError("MoonCanvas is created in code")}

    /// A fine globe of radius 1, as SphereGeometry of three.js makes it.
    private static func globe()->MoonStock.Solid? {
        let wide=384,high=192
        var points:[Float]=[],places:[Float]=[],index:[UInt32]=[]
        points.reserveCapacity(3*(wide+1)*(high+1))
        for r in 0...high {
            let v=Double(r)/Double(high),b=v*Double.pi
            for c in 0...wide {
                let u=Double(c)/Double(wide),a=u*2*Double.pi
                points += [Float(-cos(a)*sin(b)),Float(cos(b)),Float(sin(a)*sin(b))]
                places += [Float(u),Float(1-v)]
                if r<high,c<wide {
                    let k=UInt32(r*(wide+1)+c),n=UInt32(wide+1)
                    index += [k,k+n,k+1,k+1,k+n,k+n+1]
                }
            }
        }
        func buffer<T>(_ list:[T])->MTLBuffer? {list.withUnsafeBytes { MoonStock.device?.makeBuffer(bytes:$0.baseAddress!,length:$0.count) }}
        guard let made=buffer(points) else {return nil}
        return .init(points:made,normals:nil,colours:nil,places:buffer(places),index:buffer(index),count:index.count,tones:0)
    }
    private func pipeline(_ vertex:String,_ fragment:String,_ blend:Int)->MTLRenderPipelineState? {
        let key=fragment+String(blend)
        if let ready=pipelines[key] {return ready}
        let d=MTLRenderPipelineDescriptor()
        d.vertexFunction=library?.makeFunction(name:"luna::"+vertex);d.fragmentFunction=library?.makeFunction(name:"luna::"+fragment)
        d.rasterSampleCount=sampleCount
        d.depthAttachmentPixelFormat=depthStencilPixelFormat
        let c=d.colorAttachments[0]
        c?.pixelFormat=colorPixelFormat
        c?.isBlendingEnabled=true
        // 0 covers what lies below, 1 adds light, 2 is a sheet whose colours hold their opacity already.
        c?.sourceRGBBlendFactor=blend==2 ? .one:.sourceAlpha
        c?.destinationRGBBlendFactor=blend==1 ? .one:.oneMinusSourceAlpha
        c?.sourceAlphaBlendFactor = .zero;c?.destinationAlphaBlendFactor = .one
        let made=try? device?.makeRenderPipelineState(descriptor:d)
        pipelines[key]=made
        return made
    }
    /// Near things have the larger depth. 2 writes it, 4 tests it.
    private func depth(_ flags:Int)->MTLDepthStencilState? {
        if let ready=depths[flags&6] {return ready}
        let d=MTLDepthStencilDescriptor()
        d.depthCompareFunction=flags&4>0 ? .greaterEqual:.always
        d.isDepthWriteEnabled=flags&2>0
        let made=device?.makeDepthStencilState(descriptor:d)
        depths[flags&6]=made
        return made
    }
    /// A texture for ships' parts without a covering, which the shader does not read.
    private lazy var blank:MTLTexture?=device?.makeTexture(descriptor:.texture2DDescriptor(pixelFormat:.r8Unorm,width:1,height:1,mipmapped:false))
    /// The numbers that follow the records, see src/tv/zeppelins.js.
    private func earth(_ shot:MoonShot,_ e:MTLRenderCommandEncoder) {
        let at=Self.first+Self.record*Int(shot.numbers[0])
        guard shot.numbers.count>=at+64 else {return}
        shot.numbers.withUnsafeBytes {
            e.setVertexBytes($0.baseAddress!+4*at,length:256,index:7);e.setFragmentBytes($0.baseAddress!+4*at,length:256,index:7)
        }
    }
    /// The Earth below an airship, the clouds and the sky, with the relief of the history globe.
    private func landscape(_ kind:Kind,_ item:[Float],_ shot:MoonShot,_ e:MTLRenderCommandEncoder) {
        let relief=GlobeRelief.shared,names=kind == .sky ? ("dome","heaven"):kind == .veil ? ("roof","veil"):("land","soil")
        guard let p=pipeline(names.0,names.1,0),relief.ready || kind == .sky else {return}
        e.setRenderPipelineState(p)
        e.setDepthStencilState(depth(Int(item[3])))
        e.setCullMode(.none)
        e.setVertexBytes(item,length:4*Self.record,index:1);e.setFragmentBytes(item,length:4*Self.record,index:1)
        earth(shot,e)
        if kind == .sky {e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:3);return}
        guard let mesh=kind == .veil ? EarthPiece.veil:EarthPiece.ground else {return}
        if kind == .earth {
            e.setVertexTexture(EarthPiece.heights,index:0)
            for (i,t) in relief.textures.enumerated() {e.setFragmentTexture(t,index:i+1)}
            e.setFragmentBytes(relief.spots,length:16*relief.spots.count,index:8)
        }
        e.setVertexBuffer(mesh.spots,offset:0,index:2)
        e.drawIndexedPrimitives(type:.triangle,indexCount:mesh.count,indexType:.uint32,indexBuffer:mesh.index,indexBufferOffset:0)
    }
    override func draw(_ rect:CGRect) {
        guard let shot,bounds.width>0,let ball else {return}
        // A sharper picture than this is not worth the time it takes.
        let ratio=min(traitCollection.displayScale,1.5),size=CGSize(width:(bounds.width*ratio).rounded(),height:(bounds.height*ratio).rounded())
        if drawableSize != size {drawableSize=size}
        guard let pass=currentRenderPassDescriptor,let drawable=currentDrawable,let command=queue?.makeCommandBuffer(),let e=command.makeRenderCommandEncoder(descriptor:pass) else {return}
        // Texts of the map code count from a sheet of this size.
        let wide=Double(shot.numbers[1])
        var scene=Array(shot.numbers[0..<20])
        scene[16]=Float(size.width/max(1,wide))
        e.setVertexBytes(scene,length:80,index:0);e.setFragmentBytes(scene,length:80,index:0)
        e.setFrontFacing(.counterClockwise)
        let count=Int(shot.numbers[0])
        for i in 0..<count {
            let at=Self.first+Self.record*i
            var item=Array(shot.numbers[at..<at+Self.record])
            guard let kind=Kind(rawValue:Int(item[0])) else {continue}
            if [.earth,.veil,.sky].contains(kind) {
                landscape(kind,item,shot,e)
                continue
            }
            guard var solid=shot.solids[Int(item[1])] else {continue}
            let flags=Int(item[3]),names:(String,String)
            switch kind {
            case .solid: names=("body","paint")
            case .plain: names=("body","plain")
            case .moon: names=("body","moon")
            case .sea: names=("body",GlobeRelief.shared.ready ? "world":"sea")
            case .square: names=("body","square")
            case .air: names=("body","air")
            case .site: names=("body","site")
            case .line: names=("stroke","ink")
            case .stars: names=("star","shine")
            case .matter: names=("bodies","matter")
            case .dust: names=("dust","mote")
            case .thread: names=("stroke","ink")
            default: names=("body","coat")
            }
            if [.moon,.sea,.site,.square].contains(kind) {
                guard let picture=shot.pictures[Int(item[2])] else {continue}
                e.setFragmentTexture(picture,index:0)
            }
            if kind == .coat {
                if item[2]>0,shot.pictures[Int(item[2])]==nil {item[2]=0}
                e.setFragmentTexture(shot.pictures[Int(item[2])] ?? blank,index:0)
                earth(shot,e)
            }
            if kind == .matter {
                // Many alike are drawn at once, each at its own place.
                if item[27]>0 {
                    guard let places=shot.solids[Int(item[27])] else {continue}
                    e.setVertexBuffer(places.points,offset:0,index:7)
                }else {
                    var still=matrix_identity_float4x4
                    e.setVertexBytes(&still,length:64,index:7)
                }
                if item[31]>0,shot.pictures[Int(item[2])]==nil {item[31]=0}
                e.setFragmentTexture(item[31]>0 ? shot.pictures[Int(item[2])]:blank,index:0)
            }
            if names.1=="world" {
                // The Earth of the history globe, from the same pictures.
                let relief=GlobeRelief.shared
                for (i,t) in relief.textures.enumerated() {e.setFragmentTexture(t,index:i+1)}
                e.setFragmentBytes(relief.spots,length:16*relief.spots.count,index:8)
            }
            guard let p=pipeline(names.0,names.1,flags&1) else {continue}
            e.setRenderPipelineState(p)
            e.setDepthStencilState(depth(flags))
            e.setCullMode(kind == .air ? .front:flags>>3==0 && ![.line,.stars,.dust,.thread].contains(kind) ? .back:.none)
            e.setDepthBias(kind == .site ? item[29]*8:0,slopeScale:kind == .site ? item[29]:0,clamp:0)
            if kind == .moon || kind == .sea {
                // The website's globes are turned and sized in the model. The Moon has the radius 1 and looks the other way.
                let r=kind == .moon ? Float(-1):shot.solids[Int(item[1])].map { $0.points.contents().assumingMemoryBound(to:Float.self)[1] } ?? 1
                for k in 0..<3 {item[4+k]*=r;item[8+k]*=abs(r);item[12+k]*=r}
                if kind == .moon {item[24] = -item[24];item[26] = -item[26]}
                solid=ball
            }
            e.setVertexBytes(item,length:4*Self.record,index:1);e.setFragmentBytes(item,length:4*Self.record,index:1)
            e.setVertexBuffer(solid.points,offset:0,index:2)
            e.setVertexBuffer(solid.normals ?? solid.points,offset:0,index:3)
            e.setVertexBuffer(solid.colours ?? solid.points,offset:0,index:4)
            e.setVertexBuffer(solid.places ?? solid.points,offset:0,index:5)
            var has=SIMD4<Int32>(solid.normals==nil ? 0:1,Int32(solid.tones),solid.places==nil ? 0:1,kind == .thread ? 1:0)
            e.setVertexBytes(&has,length:16,index:6)
            if kind == .line || kind == .thread {
                let n=Int(item[27])
                if n>0 {e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:6,instanceCount:n)}
            }else if kind == .stars || kind == .dust {e.drawPrimitives(type:.point,vertexStart:0,vertexCount:solid.count)}
            else {
                let many=kind == .matter ? Int(item[26]):1
                if many<1 {continue}
                if let index=solid.index {e.drawIndexedPrimitives(type:.triangle,indexCount:solid.count,indexType:.uint32,indexBuffer:index,indexBufferOffset:0,instanceCount:many)}
                else {e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:solid.count,instanceCount:many)}
            }
        }
        if let sheet=shot.names,let p=pipeline("cover","names",2) {
            e.setRenderPipelineState(p)
            e.setDepthStencilState(depth(0))
            e.setCullMode(.none)
            e.setFragmentTexture(sheet,index:0)
            e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:3)
        }
        e.endEncoding()
        command.present(drawable)
        // What this picture uses stays until it is on the screen.

        command.addCompletedHandler { _ in _=shot }
        command.commit()
    }
}
