import MetalKit
import SwiftUI

/// The picture of a castle in 3D. The paint of its walls in Castle.metal comes from the website.
struct CastlePicture: UIViewRepresentable {
    let scene:CastleScene
    let frame:Int
    func makeUIView(context:Context)->CastleCanvas {CastleCanvas()}
    func updateUIView(_ view:CastleCanvas,context:Context) {view.show(scene)}
}

final class CastleCanvas: MTKView {
    private struct Part {let at,side,wall,ink:MTLBuffer}
    private struct Soil {let at,side,index:MTLBuffer}
    private struct Fill {var ink,line,across:SIMD4<Float>}
    private static let shadeSize=4096,heightSize=640
    private let queue:MTLCommandQueue?
    private var library:MTLLibrary?
    private var pipelines:[String:MTLRenderPipelineState]=[:],depths:[String:MTLDepthStencilState]=[:]
    private weak var scene:CastleScene?
    private var castle=""
    private var parts:[Part]=[],soils:[Soil]=[]
    private var plan,heights,shade,shadeHeights:MTLTexture?
    private var version = -1
    private var ratio=1.5,slow=1.0/60,last=0.0

    init() {
        let device=MTLCreateSystemDefaultDevice()
        queue=device?.makeCommandQueue()
        super.init(frame:.zero,device:device)
        library=device?.makeDefaultLibrary()
        isPaused=true
        enableSetNeedsDisplay=true
        autoResizeDrawable=false
        colorPixelFormat = .bgra8Unorm
        depthStencilPixelFormat = .depth32Float_stencil8
        sampleCount=4
        #if !targetEnvironment(simulator)
        // The depth is never read afterwards.
        depthStencilStorageMode = .memoryless
        #endif
        isUserInteractionEnabled=false
        // The names over the castle move together with the picture.
        presentsWithTransaction=true
        shade=target(.depth32Float,Self.shadeSize)
        heights=target(.r16Float,Self.heightSize,small:true)
        shadeHeights=target(.depth32Float,Self.heightSize)
    }
    required init(coder:NSCoder) {fatalError("CastleCanvas is created in code")}

    private func target(_ format:MTLPixelFormat,_ size:Int,small:Bool=false)->MTLTexture? {
        let d=MTLTextureDescriptor.texture2DDescriptor(pixelFormat:format,width:size,height:size,mipmapped:small)
        d.storageMode = .private
        d.usage=[.shaderRead,.renderTarget]
        return device?.makeTexture(descriptor:d)
    }
    private func buffer(_ data:Data)->MTLBuffer? {data.withUnsafeBytes { raw in raw.baseAddress.flatMap { device?.makeBuffer(bytes:$0,length:raw.count) } }}
    private func buffer<T>(_ list:[T])->MTLBuffer? {list.withUnsafeBytes { raw in raw.baseAddress.flatMap { device?.makeBuffer(bytes:$0,length:raw.count) } }}

    /// ink: whether it paints. Counting and wiping at a cut do not.
    private func pipeline(_ vertex:String,_ fragment:String?,_ format:MTLPixelFormat?=nil,ink:Bool=true,clear:Bool=false,shadow:Bool=false)->MTLRenderPipelineState? {
        let key=vertex+(fragment ?? "")+(ink ? "":"-")
        if let ready=pipelines[key] {return ready}
        guard let device,let library else {return nil}
        let d=MTLRenderPipelineDescriptor()
        d.vertexFunction=library.makeFunction(name:"castle::"+vertex)
        d.fragmentFunction=fragment.flatMap { library.makeFunction(name:"castle::"+$0) }
        if shadow {
            if let format {d.colorAttachments[0].pixelFormat=format}
            d.depthAttachmentPixelFormat = .depth32Float
        }else {
            let c=d.colorAttachments[0]!
            c.pixelFormat=colorPixelFormat
            if !ink {c.writeMask=[]}
            if clear {
                c.isBlendingEnabled=true
                c.sourceRGBBlendFactor = .sourceAlpha;c.destinationRGBBlendFactor = .oneMinusSourceAlpha
                c.sourceAlphaBlendFactor = .zero;c.destinationAlphaBlendFactor = .one
            }
            d.rasterSampleCount=sampleCount
            d.depthAttachmentPixelFormat=depthStencilPixelFormat;d.stencilAttachmentPixelFormat=depthStencilPixelFormat
        }
        do {pipelines[key]=try device.makeRenderPipelineState(descriptor:d)}
        catch {NSLog("Castles: %@ %@",key,String(describing:error))}
        return pipelines[key]
    }
    private struct Count {var test=MTLCompareFunction.always,does=MTLStencilOperation.keep,read:UInt32=255,write:UInt32=255}
    private func depth(_ compare:MTLCompareFunction,write:Bool,_ count:Count?=nil)->MTLDepthStencilState? {
        let key="\(compare.rawValue) \(write) \(count.map { "\($0.test.rawValue) \($0.does.rawValue) \($0.read) \($0.write)" } ?? "")"
        if let ready=depths[key] {return ready}
        let d=MTLDepthStencilDescriptor()
        d.depthCompareFunction=compare;d.isDepthWriteEnabled=write
        if let count {
            let s=MTLStencilDescriptor()
            s.stencilCompareFunction=count.test;s.depthStencilPassOperation=count.does;s.readMask=count.read;s.writeMask=count.write
            d.frontFaceStencil=s;d.backFaceStencil=s
        }
        depths[key]=device?.makeDepthStencilState(descriptor:d)
        return depths[key]
    }

    private func open(_ scene:CastleScene,_ model:CastleModel) {
        castle=scene.plan.id
        parts=model.parts.compactMap { p in
            guard let at=buffer(p.at),let side=buffer(p.side),let wall=buffer(p.wall),let ink=buffer(p.ink) else {return nil}
            return Part(at:at,side:side,wall:wall,ink:ink)
        }
        soils=model.lands.compactMap { l in
            guard let at=buffer(l.at),let side=buffer(l.side),let index=buffer(l.index) else {return nil}
            return Soil(at:at,side:side,index:index)
        }
        if parts.count != model.parts.count || soils.count != model.lands.count {parts=[];soils=[]}
        let size=model.plan==nil ? 1:CastleModel.planSize,d=MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.rgba8Unorm,width:size,height:size,mipmapped:size>1)
        d.usage=[.shaderRead,.renderTarget]
        plan=device?.makeTexture(descriptor:d)
        (model.plan ?? Data(count:4)).withUnsafeBytes { plan?.replace(region:MTLRegionMake2D(0,0,size,size),mipmapLevel:0,withBytes:$0.baseAddress!,bytesPerRow:4*size) }
        if size>1,let plan,let command=queue?.makeCommandBuffer(),let blit=command.makeBlitCommandEncoder() {
            blit.generateMipmaps(for:plan);blit.endEncoding();command.commit()
        }
        version = -1
    }
    func show(_ next:CastleScene) {
        scene=next
        guard let model=next.model else {return}
        if castle != next.plan.id {open(next,model)}
        if bounds.width>0,next.size != bounds.size {next.size=bounds.size}
        // While it moves, the picture gets coarser on a slow device.
        let now=CACurrentMediaTime()
        if next.still==0 {
            if last>0,now-last<0.2 {slow=slow*0.9+(now-last)*0.1}
            last=now
            if slow>0.030,ratio>0.75 {ratio=max(0.75,ratio*0.8);slow=1.0/60}
        }else {last=0}
        let k=min(next.still>0 ? 1.5:ratio,Double(contentScaleFactor)),size=CGSize(width:(bounds.width*k).rounded(),height:(bounds.height*k).rounded())
        if size.width>0,size.height>0,drawableSize != size {drawableSize=size}
        setNeedsDisplay()
    }

    override func draw(_ rect:CGRect) {
        guard let scene,let model=scene.model,!parts.isEmpty,scene.frame>0,bounds.width>0,drawableSize.width>0,
              let pass=currentRenderPassDescriptor,let drawable=currentDrawable,let command=queue?.makeCommandBuffer() else {return}
        var light=scene.light
        let size=MemoryLayout<CastleLight>.stride,cut=scene.cut != nil,soil=soils[model.land(scene.year)]
        // What stands in this year, and whether it shows without a cut.
        let shown=zip(model.parts,parts).filter { $0.0.shows(scene.year) && ($0.0.solid || cut) }

        func draw(_ e:MTLRenderCommandEncoder,_ p:(CastleModel.Part,Part),painted:Bool=false) {
            e.setVertexBuffer(p.1.at,offset:0,index:1)
            if painted {for (i,b) in [p.1.side,p.1.wall,p.1.ink].enumerated() {e.setVertexBuffer(b,offset:0,index:i+2)}}
            e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:p.0.count)
        }
        func ground(_ e:MTLRenderCommandEncoder) {
            e.setVertexBuffer(soil.at,offset:0,index:1);e.setVertexBuffer(soil.side,offset:0,index:2)
            e.drawIndexedPrimitives(type:.triangle,indexCount:soil.index.length/4,indexType:.uint32,indexBuffer:soil.index,indexBufferOffset:0)
        }
        func plain(_ depth:MTLTexture?,_ colour:MTLTexture?=nil)->MTLRenderPassDescriptor {
            let d=MTLRenderPassDescriptor()
            d.depthAttachment.texture=depth;d.depthAttachment.loadAction = .clear;d.depthAttachment.storeAction=colour==nil ? .store:.dontCare
            if let colour {d.colorAttachments[0].texture=colour;d.colorAttachments[0].loadAction = .clear;d.colorAttachments[0].storeAction = .store}
            return d
        }
        // Shadows and heights are only drawn again for another year, sun or cut.
        if version != scene.version,let shade,let heights {
            version=scene.version
            if let p=pipeline("castleShade",cut ? "castleShadeCut":nil,shadow:true),let e=command.makeRenderCommandEncoder(descriptor:plain(shade)) {
                e.setRenderPipelineState(p);e.setDepthStencilState(depth(.less,write:true));e.setFrontFacing(.counterClockwise)
                e.setVertexBytes(&light,length:size,index:0);e.setFragmentBytes(&light,length:size,index:0)
                // The sides turned away from the sun throw the shadow, so that none falls on the wall itself.
                for s in shown {e.setCullMode(s.0.solid ? .front:.none);draw(e,s)}
                e.setCullMode(.front);ground(e)
                e.endEncoding()
            }
            if let p=pipeline("castleAbove","castleHeight",.r16Float,shadow:true),let e=command.makeRenderCommandEncoder(descriptor:plain(shadeHeights,heights)) {
                e.setRenderPipelineState(p);e.setDepthStencilState(depth(.less,write:true));e.setCullMode(.none)
                e.setVertexBytes(&light,length:size,index:0)
                for s in shown where s.0.solid && !s.0.loose {draw(e,s)}
                ground(e)
                e.endEncoding()
            }
            if let blit=command.makeBlitCommandEncoder() {blit.generateMipmaps(for:heights);blit.endEncoding()}
        }
        guard let e=command.makeRenderCommandEncoder(descriptor:pass) else {return}
        e.setFrontFacing(.counterClockwise)
        e.setVertexBytes(&light,length:size,index:0);e.setFragmentBytes(&light,length:size,index:0)
        e.setFragmentTexture(shade,index:0);e.setFragmentTexture(heights,index:1);e.setFragmentTexture(plan,index:2)
        func use(_ p:MTLRenderPipelineState?,_ d:MTLDepthStencilState?,_ cull:MTLCullMode=MTLCullMode.none)->Bool {
            guard let p,let d else {return false}
            e.setRenderPipelineState(p);e.setDepthStencilState(d);e.setCullMode(cull)
            return true
        }

        let opened=scene.opened,(x,z)=scene.cut.map { ($0.way[0],$0.way[1]) } ?? (0,0),place=scene.place
        let corners:[SIMD2<Double>]=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]
        let sheet=corners.flatMap { c->[Float] in
            let wide=c.x*3e4
            return [Float(x*place-z*wide),Float(c.y*3e4),Float(z*place+x*wide)]
        }
        func plane() {e.setVertexBytes(sheet,length:sheet.count*4,index:1);e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:6)}
        /// Marks what was counted at the cut, see src/castles/view.js: 128 for a room, 64 for stone, the six bits below count.
        func mark(_ test:MTLCompareFunction,_ ref:UInt32,_ mask:UInt32,_ painted:MTLRenderPipelineState?=nil) {
            guard use(painted ?? pipeline("castleBare",nil,ink:false),depth(.always,write:false,Count(test:test,does:.replace,read:mask))) else {return}
            e.setStencilReferenceValue(ref)
            plane()
        }
        /// Counts the faces behind the cut: into a body and out of it again.
        func tally(_ mask:UInt32,_ body:()->Void) {
            for (cull,does) in [(MTLCullMode.front,MTLStencilOperation.incrementWrap),(.back,.decrementWrap)] {
                guard use(pipeline("castleBare",nil,ink:false),depth(.greater,write:false,Count(does:does,write:mask)),cull) else {return}
                body()
            }
        }
        if opened {
            if use(pipeline("castleBare",nil,ink:false),depth(.always,write:true)) {plane()}
            let bodies=shown.filter { !$0.0.loose }
            tally(255) {for s in bodies where s.0.room {draw(e,s)}}
            mark(.notEqual,128,127)
            tally(63) {for s in bodies where s.0.solid {draw(e,s)}}
            mark(.equal,128,128)
            tally(63) {for s in bodies where !s.0.solid && !s.0.room {draw(e,s)}}
            mark(.notEqual,64,63)
            tally(63) {ground(e)}
            mark(.equal,128,128)
            if use(pipeline("castleWipe",nil,ink:false),depth(.always,write:true)) {e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:3)}
        }
        let deep=depth(.less,write:true)
        if use(pipeline("castleStone",cut ? "castleStoneCut":"castleStoneInk"),deep,.back) {for s in shown where s.0.solid {draw(e,s,painted:true)}}
        if cut,use(pipeline("castleStone","castleRoomCut"),deep) {for s in shown where !s.0.solid {draw(e,s,painted:true)}}
        if use(pipeline("castleGround",cut ? "castleGroundCut":"castleGroundInk"),deep,.back) {ground(e)}
        if let sea=scene.plan.sea,use(pipeline("castleBare","castleSea"),deep) {
            let r:Float=12700,y=Float(sea.y),square:[Float]=[-r,y,-r,-r,y,r,r,y,r,-r,y,-r,r,y,r,r,y,-r]
            var ink=CastleLight.ink(sea.ink)
            e.setVertexBytes(square,length:square.count*4,index:1);e.setFragmentBytes(&ink,length:16,index:1)
            e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:6)
        }
        if use(pipeline("castleSky","castleSkyInk"),depth(.lessEqual,write:false)) {
            var back=scene.back
            e.setVertexBytes(&back,length:64,index:0);e.setVertexBytes(&light,length:size,index:1)
            e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:3)
            e.setVertexBytes(&light,length:size,index:0)
        }
        if let chosen=scene.chosen,use(pipeline("castleBare","castleGlow",clear:true),depth(.lessEqual,write:false)) {
            e.setDepthBias(-2,slopeScale:-2,clamp:0)
            for s in shown {
                e.setVertexBuffer(s.1.at,offset:0,index:1)
                for m in s.0.marks where m.item==chosen {e.drawPrimitives(type:.triangle,vertexStart:m.from*3,vertexCount:(m.to-m.from)*3)}
            }
            e.setDepthBias(0,slopeScale:0,clamp:0)
        }
        if opened {
            func fill(_ look:[String]) {
                var f=Fill(ink:SIMD4(CastleLight.ink(look[0]),1),line:SIMD4(CastleLight.ink(look[1]),1),across:SIMD4(Float(z),0,Float(x),Float(look[2]) ?? 1))
                e.setFragmentBytes(&f,length:MemoryLayout<Fill>.stride,index:1)
            }
            let hatch=pipeline("castleBare","castleFill")
            fill(scene.plan.cutStone ?? ["#cdb48c","#7b5a36","1.1"]);mark(.equal,192,64,hatch)
            fill(scene.plan.cutEarth ?? ["#8d7355","#4f3d2a","3.4"]);mark(.notEqual,128,63,hatch)
        }
        e.endEncoding()
        command.commit()
        command.waitUntilScheduled()
        drawable.present()
    }
}
