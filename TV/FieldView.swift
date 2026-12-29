import MetalKit
import SwiftUI

/// The picture of a land battle in its landscape. The shaders in Field.metal come from the website.
struct FieldPicture: UIViewRepresentable {
    let scene:FieldScene
    /// The printed plan.
    let image:UIImage?
    let frame:Int
    func makeUIView(context:Context)->FieldCanvas {FieldCanvas()}
    func updateUIView(_ view:FieldCanvas,context:Context) {view.show(scene,image)}
}

final class FieldCanvas: MTKView {
    private struct Mesh {let points,index:MTLBuffer;let count:Int}
    private enum Kind {case solid,shadow,over,ready}
    /// What belongs to one battlefield.
    private struct Land {
        let meshes:[Int:Mesh]
        let ground,index,placed,shades:MTLBuffer
        let heights,cover,clear:MTLTexture?
        let photo,flags:MTLTexture?
    }
    private var scene:FieldScene?
    private var image:UIImage?
    private var land:Land?
    private var chart,painted,noise,blank:MTLTexture?
    /// How bright the paper of the plan is.
    private var paper:Float=0.8
    /// The relief for which the ground was painted, and that of the last picture.
    private var paintedFor:Float = -1,lastRise:Float = -1
    private var pipelines:[String:MTLRenderPipelineState]=[:]
    private var near,far,stain:MTLDepthStencilState?
    private var drops,flakes:MTLBuffer?
    private lazy var models=GunModels()
    private let queue:MTLCommandQueue?
    private var slow=1.0/60,last=0.0,counted = -30
    private static let drops=1400

    init() {
        let device=MTLCreateSystemDefaultDevice()
        queue=device?.makeCommandQueue()
        super.init(frame:.zero,device:device)
        isPaused=true
        enableSetNeedsDisplay=true
        autoResizeDrawable=false
        colorPixelFormat = .bgra8Unorm
        depthStencilPixelFormat = .depth32Float_stencil8
        sampleCount=4
        isUserInteractionEnabled=false
        // The signs over the troops appear together with the picture.
        presentsWithTransaction=true
        func depth(_ compare:MTLCompareFunction,_ write:Bool,once:Bool=false)->MTLDepthStencilState? {
            let d=MTLDepthStencilDescriptor()
            d.depthCompareFunction=compare
            d.isDepthWriteEnabled=write
            if once {
                // Where shadows cross, the ground darkens only once.
                let s=MTLStencilDescriptor()
                s.stencilCompareFunction = .notEqual
                s.depthStencilPassOperation = .replace
                d.frontFaceStencil=s;d.backFaceStencil=s
            }
            return device?.makeDepthStencilState(descriptor:d)
        }
        near=depth(.lessEqual,true);far=depth(.lessEqual,false);stain=depth(.lessEqual,false,once:true)
        if let kits:SeaPlan.Kits=CollectionFiles.read("sea/kits"),let data=CollectionFiles.data("sea/noise.rgba"),data.count==4*kits.noise*kits.noise {
            noise=texture(data,kits.noise,kits.noise)
        }
        blank=texture(Data(count:4),1,1)
        drops=buffer((0..<Self.drops).flatMap { _ in
            let p=(0..<3).map { _ in Float.random(in:0..<1) }
            return p+[0]+p+[1]
        })
        flakes=buffer((0..<Self.drops*4).map { $0%4==3 ? 0:Float.random(in:0..<1) })
    }
    required init(coder:NSCoder) {fatalError("FieldCanvas is created in code")}

    private func buffer(data:Data)->MTLBuffer? {data.isEmpty ? nil:data.withUnsafeBytes { device?.makeBuffer(bytes:$0.baseAddress!,length:$0.count) }}
    private func buffer<T>(_ values:[T])->MTLBuffer? {values.isEmpty ? nil:values.withUnsafeBytes { device?.makeBuffer(bytes:$0.baseAddress!,length:$0.count) }}
    private func texture(_ data:Data,_ w:Int,_ h:Int,_ format:MTLPixelFormat = .rgba8Unorm,bytes:Int=4,mips:Bool=true)->MTLTexture? {
        let mips=mips && w>1,d=MTLTextureDescriptor.texture2DDescriptor(pixelFormat:format,width:w,height:h,mipmapped:mips)
        d.storageMode = .shared
        d.usage=mips ? [.shaderRead,.renderTarget]:.shaderRead
        guard let made=device?.makeTexture(descriptor:d) else {return nil}
        data.withUnsafeBytes { made.replace(region:MTLRegionMake2D(0,0,w,h),mipmapLevel:0,withBytes:$0.baseAddress!,bytesPerRow:bytes*w) }
        if mips {smaller(made)}
        return made
    }
    private func smaller(_ texture:MTLTexture) {
        guard let command=queue?.makeCommandBuffer(),let blit=command.makeBlitCommandEncoder() else {return}
        blit.generateMipmaps(for:texture)
        blit.endEncoding()
        command.commit()
    }
    /// The shaders of the website read pictures from their lower edge.
    private func texture(_ p:FieldModel.Picture)->MTLTexture? {
        var turned=Data(capacity:p.data.count)
        for y in (0..<p.height).reversed() {turned.append(p.data[4*p.width*y..<4*p.width*(y+1)])}
        return texture(turned,p.width,p.height)
    }
    private func texture(_ image:CGImage,_ format:MTLPixelFormat = .rgba8Unorm)->MTLTexture? {
        let w=image.width,h=image.height
        guard let space=CGColorSpace(name:CGColorSpace.sRGB),let ctx=CGContext(data:nil,width:w,height:h,bitsPerComponent:8,bytesPerRow:4*w,space:space,bitmapInfo:CGImageAlphaInfo.noneSkipLast.rawValue) else {return nil}
        ctx.translateBy(x:0,y:Double(h));ctx.scaleBy(x:1,y:-1)
        ctx.draw(image,in:CGRect(x:0,y:0,width:w,height:h))
        guard let bytes=ctx.data else {return nil}
        return texture(Data(bytesNoCopy:bytes,count:4*w*h,deallocator:.none),w,h,format)
    }
    private static func paper(_ image:CGImage)->Float {
        guard let space=CGColorSpace(name:CGColorSpace.sRGB),let ctx=CGContext(data:nil,width:80,height:60,bitsPerComponent:8,bytesPerRow:320,space:space,bitmapInfo:CGImageAlphaInfo.noneSkipLast.rawValue) else {return 0.8}
        ctx.draw(image,in:CGRect(x:0,y:0,width:80,height:60))
        guard let p=ctx.data?.assumingMemoryBound(to:UInt8.self) else {return 0.8}
        let all=(0..<4800).map { (Float(p[4*$0])*0.2126+Float(p[4*$0+1])*0.7152+Float(p[4*$0+2])*0.0722)/255 }.sorted()
        return all[Int(4800*0.82)]
    }
    /// The relief for the shaders: its share of the whole, and how deep a place lies below the land around it. As heightTexture() in src/battleLand.js.
    private func heights(_ dem:Elevation)->MTLTexture? {
        let nx=dem.grid.nx,ny=dem.grid.ny,r=max(2,Int((Double(nx)/16).rounded())),level=dem.levels.map { Float($0)/65535 }
        func blur(_ from:[Float],_ across:Bool)->[Float] {
            var to=from
            let (n,m,sn,sm)=across ? (nx,ny,1,nx):(ny,nx,nx,1)
            for j in 0..<m {
                func at(_ i:Int)->Float {from[j*sm+max(0,min(n-1,i))*sn]}
                var sum:Float=0
                for i in -r...r {sum+=at(i)}
                for i in 0..<n {to[j*sm+i*sn]=sum/Float(2*r+1);sum+=at(i+r+1)-at(i-r)}
            }
            return to
        }
        let wide=blur(blur(blur(blur(level,true),false),true),false)
        var data=[Int16](repeating:0,count:2*nx*ny)
        for i in level.indices {
            data[2*i]=Int16(level[i]*32767)
            data[2*i+1]=Int16(max(-1,min(1,(wide[i]-level[i])*7+(0.35-level[i])*0.6))*32767)
        }
        return texture(data.withUnsafeBytes { Data($0) },nx,ny,.rg16Snorm,mips:false)
    }
    private func made(_ scene:FieldScene)->Land? {
        guard let model=scene.model,let ground=buffer(model.ground.points),let index=buffer(model.ground.index),
              let placed=buffer(data:model.placed) ?? buffer([Float](repeating:0,count:7)),let shades=buffer(data:model.shades) ?? buffer([Float](repeating:0,count:4)) else {return nil}
        let d=MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.r8Unorm,width:FieldScene.clearing,height:scene.clearRows,mipmapped:false)
        d.storageMode = .shared
        d.usage = .shaderRead
        return Land(meshes:model.meshes.compactMapValues { m in
            guard let p=buffer(data:m.points),let i=buffer(data:m.index) else {return nil}
            return Mesh(points:p,index:i,count:i.length/4)
        },ground:ground,index:index,placed:placed,shades:shades,heights:heights(scene.dem),cover:texture(model.cover),clear:device?.makeTexture(descriptor:d),photo:model.photo.flatMap { texture($0) },flags:scene.colours.flatMap { texture($0,.rgba8Unorm_srgb) })
    }
    private func pipeline(_ name:String,_ kind:Kind = .solid)->MTLRenderPipelineState? {
        if let ready=pipelines[name] {return ready}
        guard let device,let library=device.makeDefaultLibrary() else {return nil}
        let d=MTLRenderPipelineDescriptor(),c=d.colorAttachments[0]!
        d.vertexFunction=library.makeFunction(name:"field::\(name)::\(name)Vertex")
        d.fragmentFunction=library.makeFunction(name:"field::\(name)::\(name)Ink")
        c.pixelFormat=name=="paint" ? .rgba8Unorm:colorPixelFormat
        if kind != .solid {
            c.isBlendingEnabled=true
            c.sourceRGBBlendFactor=kind == .ready ? .one:.sourceAlpha;c.sourceAlphaBlendFactor = .zero
            c.destinationRGBBlendFactor = .oneMinusSourceAlpha;c.destinationAlphaBlendFactor = .one
        }
        if name != "paint" {
            d.depthAttachmentPixelFormat=depthStencilPixelFormat
            d.stencilAttachmentPixelFormat=depthStencilPixelFormat
            d.rasterSampleCount=sampleCount
        }
        pipelines[name]=try? device.makeRenderPipelineState(descriptor:d)
        return pipelines[name]
    }

    func show(_ next:FieldScene,_ picture:UIImage?) {
        if scene !== next {scene=next;land=nil;paintedFor = -1;counted = -30}
        if land==nil {land=made(next)}
        if image !== picture {
            image=picture
            chart=picture?.cgImage.flatMap { texture($0) }
            if let sheet=picture?.cgImage {paper=Self.paper(sheet)}
        }
        fit()
        setNeedsDisplay()
    }
    /// Sets the size of the picture and what it shows by the pace of the last ones.
    private func fit() {
        let now=CACurrentMediaTime(),took=now-last
        last=now
        // A pause is no slow picture, and the first ones after a change do not count.
        if took<0.5 {
            counted+=1
            if counted>0 {slow=slow*0.96+took*0.04}
        }
        if counted>40,slow>0.036,FieldScene.step<FieldScene.steps.count-1 {FieldScene.step+=1;counted = -20;slow=1.0/60}
        let k=min(FieldScene.steps[FieldScene.step].pixels,Double(contentScaleFactor)),size=CGSize(width:(bounds.width*k).rounded(),height:(bounds.height*k).rounded())
        if size.width>0,size.height>0,drawableSize != size {drawableSize=size}
    }

    private static let sheet:[Float]=[-1,-1,0,0,0, 1,-1,0,1,0, 1,1,0,1,1, -1,-1,0,0,0, 1,1,0,1,1, -1,1,0,0,1]
    private static let quad:[Float]=[-1,-1,0,1,-1,0,1,1,0,-1,-1,0,1,1,0,-1,1,0]
    private static let box:[Float]=[(0,1),(0,-1),(1,1),(1,-1),(2,1),(2,-1)].flatMap { axis,sign in
        [(-1,-1),(1,-1),(1,1),(-1,-1),(1,1),(-1,1)].flatMap { a,b in
            var p=[Float](repeating:0,count:3)
            p[axis]=Float(sign);p[(axis+1)%3]=Float(a);p[(axis+2)%3]=Float(b)
            return p
        }
    }

    /// Fields, woods, sand and snow, painted once into a picture. Again when the relief changes, because steep ground is rock.
    private func paint(_ command:MTLCommandBuffer,_ light:FieldLight,_ land:Land) {
        let w=2048,h=Int((Float(w)*light.size.y/light.size.x).rounded())
        if painted?.width != w || painted?.height != h {
            let d=MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.rgba8Unorm,width:w,height:h,mipmapped:true)
            d.storageMode = .private
            d.usage=[.shaderRead,.renderTarget]
            painted=device?.makeTexture(descriptor:d)
        }
        let pass=MTLRenderPassDescriptor()
        pass.colorAttachments[0].texture=painted
        pass.colorAttachments[0].loadAction = .dontCare
        pass.colorAttachments[0].storeAction = .store
        guard let painted,let p=pipeline("paint"),let e=command.makeRenderCommandEncoder(descriptor:pass) else {return}
        var light=light
        e.setRenderPipelineState(p)
        e.setVertexBytes(Self.sheet,length:4*Self.sheet.count,index:0)
        e.setVertexBytes(&light,length:MemoryLayout<FieldLight>.stride,index:2);e.setFragmentBytes(&light,length:MemoryLayout<FieldLight>.stride,index:2)
        for (i,t) in [noise,land.heights,blank,blank,land.cover,blank,land.photo ?? blank].enumerated() {e.setFragmentTexture(t,index:i)}
        e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:6)
        e.endEncoding()
        if let blit=command.makeBlitCommandEncoder() {blit.generateMipmaps(for:painted);blit.endEncoding()}
    }

    override func draw(_ rect:CGRect) {
        guard let scene,let model=scene.model,let land,let sight=scene.sight,scene.frame>0,bounds.width>0,drawableSize.width>0,let command=queue?.makeCommandBuffer() else {return}
        var light=scene.light
        light.paper=paper;light.ratio=Float(drawableSize.height/720)
        // While the relief grows or shrinks, the ground keeps its last picture.
        if paintedFor<0 || paintedFor != light.rise && lastRise==light.rise {paint(command,light,land);paintedFor=light.rise}
        else if paintedFor != light.rise {scene.ask()}
        lastRise=light.rise
        scene.clear.withUnsafeBytes { land.clear?.replace(region:MTLRegionMake2D(0,0,FieldScene.clearing,scene.clearRows),mipmapLevel:0,withBytes:$0.baseAddress!,bytesPerRow:FieldScene.clearing) }
        guard let pass=currentRenderPassDescriptor,let drawable=currentDrawable else {command.commit();return}
        pass.stencilAttachment.loadAction = .clear
        pass.stencilAttachment.storeAction = .dontCare
        pass.depthAttachment.storeAction = .dontCare
        guard let e=command.makeRenderCommandEncoder(descriptor:pass) else {return}
        let step=FieldScene.steps[FieldScene.step],length=MemoryLayout<FieldLight>.stride
        func set() {e.setVertexBytes(&light,length:length,index:2);e.setFragmentBytes(&light,length:length,index:2)}
        func use(_ name:String,_ kind:Kind = .solid)->Bool {
            guard let p=pipeline(name,kind) else {return false}
            e.setRenderPipelineState(p)
            return true
        }
        set()
        for (i,t) in [noise,land.heights,land.clear].enumerated() {e.setVertexTexture(t,index:i)}
        for (i,t) in [noise,land.heights,land.clear,chart ?? blank,land.cover,painted ?? blank,blank,land.flags ?? blank].enumerated() {e.setFragmentTexture(t,index:i)}
        func lay(_ mesh:Int,_ each:MTLBuffer,_ from:Int,_ n:Int) {
            guard n>0,let m=land.meshes[mesh] else {return}
            e.setVertexBuffer(m.points,offset:0,index:0)
            e.setVertexBuffer(each,offset:from,index:1)
            e.drawIndexedPrimitives(type:.triangle,indexCount:m.count,indexType:.uint32,indexBuffer:m.index,indexBufferOffset:0,instanceCount:n)
        }
        // Everything solid: things on the ground first, since they hide a part of it.
        e.setDepthStencilState(near)
        var men:[(bin:FieldScene.Bin,level:Int,rows:MTLBuffer,afloat:Bool)]=[]
        if use("man") {
            for bin in scene.bins {
                for l in 0..<3 {
                    guard let rows=buffer(bin.rows[l]) else {continue}
                    men.append((bin,l,rows,bin.afloat))
                }
            }
            for afloat in [false,true] where men.contains(where:{ $0.afloat==afloat }) {
                light.buoy=afloat ? 1:0;set()
                for m in men where m.afloat==afloat {lay(m.bin.levels[m.level].mesh,m.rows,0,m.bin.rows[m.level].count/11)}
            }
            light.buoy=0;set()
        }
        // Six numbers for each flag
        let flags=scene.flags.enumerated().compactMap { i,row in buffer(row).map { (mesh:model.flags.forms[i],rows:$0,n:row.count/6) } }
        if !flags.isEmpty,use("banner") {for f in flags {lay(f.mesh,f.rows,0,f.n)}}
        let guns=scene.guns.filter { !$0.row.isEmpty }
        if !guns.isEmpty,use("gun") {
            for gun in guns {
                guard let corners=models.buffer(gun.model,device) else {continue}
                e.setVertexBuffer(corners,offset:0,index:0)
                e.setVertexBytes(gun.row,length:32,index:1)
                e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:corners.length/16)
            }
        }
        if use("house") {
            for s in scene.squares where !model.squares[s.i].tree {
                let q=model.squares[s.i]
                lay(q.near,land.placed,28*q.from,q.count)
            }
            if scene.figures {for w in model.works {lay(w.mesh,land.placed,28*w.from,w.count)}}
        }
        if use("tree") {
            for s in scene.squares where model.squares[s.i].tree {
                let q=model.squares[s.i]
                lay(s.near ? q.near:q.plain,land.placed,28*q.from,scene.standing(q.count))
            }
        }
        if use("land") {
            let coarse=step.plain || scene.zoom<2.4
            e.setVertexBuffer(land.ground,offset:0,index:0)
            let k=Double(light.model[0][0]),up=Double(light.model[1][1])
            for t in model.ground.tiles {
                let low=t.low*SIMD3(k,up,k),high=t.high*SIMD3(k,up,k)
                guard sight.sees((low+high)/2,simd_distance(low,high)/2) else {continue}
                let part=coarse ? t.plain:t.fine
                e.drawIndexedPrimitives(type:.triangle,indexCount:part.count,indexType:.uint32,indexBuffer:land.index,indexBufferOffset:4*part.from)
            }
        }
        if use("around"),let m=land.meshes[model.around] {
            e.setVertexBuffer(m.points,offset:0,index:0)
            e.drawIndexedPrimitives(type:.triangle,indexCount:m.count,indexType:.uint32,indexBuffer:m.index,indexBufferOffset:0)
        }
        e.setDepthStencilState(far)
        if use("sky") {
            e.setVertexBytes(Self.box,length:4*Self.box.count,index:0)
            e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:36)
        }
        // Shadows on the ground
        e.setDepthBias(-4,slopeScale:-2,clamp:0)
        if !guns.isEmpty,use("patch",.over) {
            e.setVertexBytes(Self.quad,length:4*Self.quad.count,index:0)
            e.setVertexBytes(guns.flatMap(\.row),length:32*guns.count,index:1)
            e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:6,instanceCount:guns.count)
        }
        e.setDepthStencilState(stain)
        e.setStencilReferenceValue(1)
        if step.dark {
            if use("treeShadow",.over) {
                for s in scene.squares where model.squares[s.i].tree {
                    let q=model.squares[s.i]
                    lay(q.dark,land.shades,16*q.shade,scene.standing(q.edge))
                }
            }
            if use("houseShadow",.over) {
                for s in scene.squares where !model.squares[s.i].tree {
                    let q=model.squares[s.i]
                    lay(q.dark,land.shades,16*q.shade,q.edge)
                }
                if scene.figures {for w in model.works {lay(w.dark,land.shades,16*w.shade,w.count)}}
            }
        }
        if !step.lone,!men.isEmpty,use("manShadow",.over) {
            for afloat in [false,true] where men.contains(where:{ $0.afloat==afloat }) {
                light.buoy=afloat ? 1:0;set()
                for m in men where m.afloat==afloat {lay(m.bin.levels[m.level].dark,m.rows,0,m.bin.rows[m.level].count/11)}
            }
            light.buoy=0;set()
        }
        if !step.lone,!flags.isEmpty,use("bannerShadow",.over) {for f in flags {lay(f.mesh,f.rows,0,f.n)}}
        e.setDepthBias(0,slopeScale:0,clamp:0)
        e.setDepthStencilState(far)
        if scene.figures || !scene.plan.fires.isEmpty,let each=buffer(scene.smoke),use("smoke",.ready) {
            e.setVertexBytes(Self.quad,length:4*Self.quad.count,index:0)
            e.setVertexBuffer(each,offset:0,index:1)
            e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:6,instanceCount:FieldScene.puffs)
        }
        if light.rain>0.02,use("rain",.over) {
            e.setVertexBuffer(drops,offset:0,index:0)
            e.drawPrimitives(type:.line,vertexStart:0,vertexCount:2*Self.drops)
        }
        if light.flakes>0.02,use("snow",.over) {
            e.setVertexBuffer(flakes,offset:0,index:0)
            e.drawPrimitives(type:.point,vertexStart:0,vertexCount:Self.drops)
        }
        e.endEncoding()
        command.commit()
        command.waitUntilScheduled()
        drawable.present()
    }
}
