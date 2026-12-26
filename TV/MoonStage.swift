import MetalKit
import SwiftUI

/// What src/tv/moon.js says about a picture: the view, and the flight that plays.
struct MoonState: Equatable, Sendable {
    var mode="moon",flying=false,going=false,share=0.0,phase="",name:[String]=[]
}
/// One picture of the globes: what to draw, and the sheet with the names.
struct MoonShot: @unchecked Sendable {
    let numbers:[Float]
    let solids:[Int:MoonStock.Solid]
    let pictures:[Int:MTLTexture]
    let names:MTLTexture?
    let state:MoonState
}

/// The models and pictures of the globes, kept by the thread of the map code. They come from src/tv/moon.js.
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
                            share:said["share"] as? Double ?? 0,phase:said["phase"] as? String ?? "",name:said["name"] as? [String] ?? [])
        return MoonShot(numbers:numbers,solids:solids,pictures:pictures,names:sheets[turn],state:state)
    }
    static func texture(_ file:String)->MTLTexture? {
        guard let device,let image=CollectionFiles.image(file)?.cgImage,let space=CGColorSpace(name:CGColorSpace.sRGB) else {return nil}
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

struct MoonView: UIViewRepresentable {
    let stage:MoonModel
    let frame:Int
    func makeUIView(context:Context)->MoonCanvas {MoonCanvas()}
    func updateUIView(_ view:MoonCanvas,context:Context) {
        guard view.shown != frame,let shot=stage.shot else {return}
        view.shown=frame
        view.shot=shot
        view.setNeedsDisplay()
    }
}

/// Draws the list that src/tv/moon.js writes.
final class MoonCanvas: MTKView {
    private enum Kind:Int {case solid,plain,moon,sea,air,site,line,stars}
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
            guard let kind=Kind(rawValue:Int(item[0])),var solid=shot.solids[Int(item[1])] else {continue}
            let flags=Int(item[3]),names:(String,String)
            switch kind {
            case .solid: names=("body","paint")
            case .plain: names=("body","plain")
            case .moon: names=("body","moon")
            case .sea: names=("body","sea")
            case .air: names=("body","air")
            case .site: names=("body","site")
            case .line: names=("stroke","ink")
            case .stars: names=("star","shine")
            }
            if [.moon,.sea,.site].contains(kind) {
                guard let picture=shot.pictures[Int(item[2])] else {continue}
                e.setFragmentTexture(picture,index:0)
            }
            guard let p=pipeline(names.0,names.1,flags&1) else {continue}
            e.setRenderPipelineState(p)
            e.setDepthStencilState(depth(flags))
            e.setCullMode(kind == .air ? .front:flags>>3==0 && kind != .line && kind != .stars ? .back:.none)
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
            var has=SIMD4<Int32>(solid.normals==nil ? 0:1,Int32(solid.tones),solid.places==nil ? 0:1,0)
            e.setVertexBytes(&has,length:16,index:6)
            if kind == .line {
                let n=Int(item[27])
                if n>0 {e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:6,instanceCount:n)}
            }else if kind == .stars {e.drawPrimitives(type:.point,vertexStart:0,vertexCount:solid.count)}
            else if let index=solid.index {e.drawIndexedPrimitives(type:.triangle,indexCount:solid.count,indexType:.uint32,indexBuffer:index,indexBufferOffset:0)}
            else {e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:solid.count)}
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
