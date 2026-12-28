import MetalKit
import SwiftUI

/// The paintings one can step into, from src/depths through scripts/tv-depths.mjs.
struct DepthData: Decodable, Sendable {
    struct Layer:Decodable,Sendable {let name,file:String;let whole,soft,light,flat:Bool}
    struct Light:Decodable,Sendable {let sun,candle:[Double]?;let strength,fill,fall,reach:Double;let tint:String}
    /// Someone who can be sent to another place of the picture.
    struct Walk:Decodable,Sendable {let layer:String;let from,to,near:[Double];let size:Double}
    /// The other spot beside a flat picture.
    struct Aside:Decodable,Sendable {let yaw,pitch,x,y,lens:Double}
    struct Step:Decodable,Sendable {
        let title,text:[String]
        let detail,done,word:[String]?
        let state:[Double],yaw,pitch,zoom,aside:Double
        let goal:[Double]?
        let tools:[String]
    }
    struct Lesson:Decodable,Sendable,Identifiable {
        let id,work:String
        let title,artist,theme:[String]
        let size,eye,near:[Double],far:Double
        let layers:[Layer],flat:Bool
        let light:Light?
        let pivot,tear:Double,beyond,horizon:Bool
        let fog:String,wall:String?
        let lines:[[[Double]]]
        let walk:Walk?,aside:Aside?
        let yaw,pitch,zoom:[Double]
        let steps:[Step]
        var tall:Double {size[1]/size[0]}
    }
    /// Its place in the state is below 0 for the way past the picture.
    struct Slider:Decodable,Sendable {let name,low,high:[String];let least,most:Double;let at:Int}
    struct Switch:Decodable,Sendable {let name:[String];let at:Int}
    let lessons:[Lesson],sliders:[String:Slider],switches:[String:Switch]
    static let shared:DepthData?=CollectionFiles.read("art/depths")
    static func of(_ id:String)->Lesson? {shared?.lessons.first { $0.id==id }}
}

/// The numbers of the stage, in the order of scripts/tv-depths.mjs.
enum DepthKey {static let open=0,stretch=1,glow=2,clay=3,map=4,haze=5,even=6,walk=7,giant=8,lines=9,cone=10,sun=11,candle=13}
struct DepthSight: Equatable {
    var yaw=0.0,pitch=0.0,zoom=1.0,x=0.0,y=0.0,lens=1.0
    func mixed(_ b:DepthSight,_ k:Double)->DepthSight {
        func m(_ a:Double,_ b:Double)->Double {a+(b-a)*k}
        return DepthSight(yaw:m(yaw,b.yaw),pitch:m(pitch,b.pitch),zoom:m(zoom,b.zoom),x:m(x,b.x),y:m(y,b.y),lens:m(lens,b.lens))
    }
    func distance(_ b:DepthSight)->Double {max(abs(yaw-b.yaw),abs(pitch-b.pitch),abs(zoom-b.zoom),abs(x-b.x),abs(y-b.y),abs(lens-b.lens))}
}
struct DepthShot: Equatable {var state:[Double];var sight=DepthSight();var word=""}

struct DepthView: UIViewRepresentable {
    let lesson:DepthData.Lesson
    let shot:DepthShot
    let ready:@MainActor ()->Void
    func makeUIView(context:Context)->DepthCanvas {DepthCanvas(lesson,ready)}
    func updateUIView(_ view:DepthCanvas,context:Context) {
        guard view.shot != shot else {return}
        view.shot=shot;view.setNeedsDisplay()
    }
}

final class DepthCanvas: MTKView {
    typealias V3=SIMD3<Double>
    private struct World {
        var camera=matrix_identity_float4x4,lamp=matrix_identity_float4x4
        var eye=SIMD4<Float>.zero,shape=SIMD4<Float>.zero,look=SIMD4<Float>.zero,fog=SIMD4<Float>.zero,first=SIMD4<Float>.zero,at=SIMD4<Float>.zero,tint=SIMD4<Float>.zero,light=SIMD4<Float>.zero,screen=SIMD4<Float>.zero
    }
    private struct Place {var from=SIMD4<Float>.zero,go=SIMD4<Float>(1,1,0,1),shift=SIMD4<Float>.zero}
    private struct Mark {var camera:simd_float4x4;var tone=SIMD4<Float>.zero,size=SIMD4<Float>.zero}
    private struct Layer:@unchecked Sendable {let about:DepthData.Layer;let corners,index:MTLBuffer;let count:Int;let paint:MTLTexture;let unlit,ways:MTLTexture?}
    private struct Pipes {let whole,cutout,soft,litWhole,litCutout,bar,line,ball,glow,word:MTLRenderPipelineState;let cast:MTLRenderPipelineState}

    var shot:DepthShot
    private let lesson:DepthData.Lesson
    private let queue:MTLCommandQueue?
    private var pipes:Pipes?
    private var layers:[Layer]=[]
    private var solid,seen,open:MTLDepthStencilState?
    private var sun,flame:MTLTexture?
    /// The state for which the shadows were drawn.
    private var cast:[Double]=[]
    private var words:(text:String,picture:MTLTexture,points:[SIMD4<Float>],uv:[SIMD2<Float>])?
    private static let shadow=MTLPixelFormat.depth32Float

    init(_ lesson:DepthData.Lesson,_ ready:@escaping @MainActor ()->Void) {
        self.lesson=lesson
        shot=DepthShot(state:lesson.steps[0].state)
        let device=MTLCreateSystemDefaultDevice()
        queue=device?.makeCommandQueue()
        super.init(frame:.zero,device:device)
        isPaused=true
        enableSetNeedsDisplay=true
        // The website mixes its colours as they are shown, so the shaders encode them and the picture has no space of its own.
        colorPixelFormat = .bgra8Unorm
        depthStencilPixelFormat = .depth32Float
        sampleCount=4
        clearColor=MTLClearColor(red:0x1d/255.0,green:0x18/255.0,blue:0x14/255.0,alpha:1)
        isUserInteractionEnabled=false
        guard let device else {return}
        func state(_ compare:MTLCompareFunction,_ write:Bool)->MTLDepthStencilState? {
            let d=MTLDepthStencilDescriptor()
            d.depthCompareFunction=compare;d.isDepthWriteEnabled=write
            return device.makeDepthStencilState(descriptor:d)
        }
        solid=state(.lessEqual,true);seen=state(.lessEqual,false);open=state(.always,false)
        do {pipes=try pipelines(device)} catch {print("Depth:",error)}
        if let light=lesson.light {
            let d=MTLTextureDescriptor.texture2DDescriptor(pixelFormat:Self.shadow,width:light.sun != nil ? 2048:4,height:light.sun != nil ? 2048:4,mipmapped:false)
            d.usage=[.renderTarget,.shaderRead];d.storageMode = .private
            sun=device.makeTexture(descriptor:d)
            let c=MTLTextureDescriptor.textureCubeDescriptor(pixelFormat:Self.shadow,size:light.candle != nil ? 1024:4,mipmapped:false)
            c.usage=[.renderTarget,.shaderRead];c.storageMode = .private
            flame=device.makeTexture(descriptor:c)
        }
        Task { [weak self] in
            let made=await Task.detached(priority:.userInitiated) { Self.read(lesson,device) }.value
            self?.layers=made
            self?.setNeedsDisplay()
            ready()
        }
    }
    required init(coder:NSCoder) {fatalError("DepthCanvas is created in code")}

    private func pipelines(_ device:MTLDevice) throws->Pipes? {
        guard let library=device.makeDefaultLibrary() else {return nil}
        func make(_ v:String,_ f:String,mixed:Bool=false,cut:Bool=false) throws->MTLRenderPipelineState {
            let d=MTLRenderPipelineDescriptor()
            d.vertexFunction=library.makeFunction(name:"depth::"+v);d.fragmentFunction=library.makeFunction(name:"depth::"+f)
            d.rasterSampleCount=sampleCount
            d.depthAttachmentPixelFormat=depthStencilPixelFormat
            d.isAlphaToCoverageEnabled=cut;d.isAlphaToOneEnabled=cut
            if let c=d.colorAttachments[0] {
                c.pixelFormat=colorPixelFormat
                c.isBlendingEnabled=mixed
                c.sourceRGBBlendFactor = .one;c.sourceAlphaBlendFactor = .one
                c.destinationRGBBlendFactor = .oneMinusSourceAlpha;c.destinationAlphaBlendFactor = .oneMinusSourceAlpha
            }
            return try device.makeRenderPipelineState(descriptor:d)
        }
        let c=MTLRenderPipelineDescriptor()
        c.vertexFunction=library.makeFunction(name:"depth::shade");c.fragmentFunction=library.makeFunction(name:"depth::cast")
        c.depthAttachmentPixelFormat=Self.shadow
        return try Pipes(whole:make("corner","whole"),cutout:make("corner","cutout",cut:true),soft:make("corner","soft",mixed:true),litWhole:make("corner","litWhole"),litCutout:make("corner","litCutout",cut:true),
                         bar:make("bar","tone",mixed:true),line:make("stroke","tone",mixed:true),ball:make("round","ball"),glow:make("round","glow",mixed:true),word:make("word","written",mixed:true),
                         cast:device.makeRenderPipelineState(descriptor:c))
    }

    // The layers --------------------------------------------------------------------
    nonisolated private static func read(_ lesson:DepthData.Lesson,_ device:MTLDevice)->[Layer] {
        guard let queue=device.makeCommandQueue() else {return []}
        return lesson.layers.compactMap { l in
            guard let image=Atelier.picture(l.file),let paint=Pixels(image.width,image.height,image) else {return nil}
            let base=String(l.file.dropLast(5))
            // The outline is read before the colours are spread beyond it.
            guard let (corners,index)=mesh(lesson,l,image,l.flat ? nil:Atelier.picture(base+"-q.png")),!index.isEmpty else {return nil}
            func more(_ end:String)->MTLTexture? {
                guard l.light,let image=Atelier.picture(base+end),let p=Pixels(image.width,image.height,image) else {return nil}
                spread(p)
                return texture(p,.rgba8Unorm,device,queue)
            }
            spread(paint)
            guard let a=device.makeBuffer(bytes:corners,length:corners.count*4),let b=device.makeBuffer(bytes:index,length:index.count*4),let colours=texture(paint,.rgba8Unorm_srgb,device,queue) else {return nil}
            return Layer(about:l,corners:a,index:b,count:index.count,paint:colours,unlit:more("-c.webp"),ways:more("-n.webp"))
        }
    }
    nonisolated private static func texture(_ p:Pixels,_ format:MTLPixelFormat,_ device:MTLDevice,_ queue:MTLCommandQueue)->MTLTexture? {
        let d=MTLTextureDescriptor.texture2DDescriptor(pixelFormat:format,width:p.w,height:p.h,mipmapped:true)
        guard let made=device.makeTexture(descriptor:d),let command=queue.makeCommandBuffer(),let blit=command.makeBlitCommandEncoder() else {return nil}
        p.fill(made)
        blit.generateMipmaps(for:made);blit.endEncoding()
        command.commit();command.waitUntilCompleted()
        return made
    }
    /// Colours as they are painted, not darkened towards the edge, and a few points of them past the edge.
    nonisolated private static func spread(_ p:Pixels) {
        let n=p.w*p.h,d=p.data
        var edge:[Int]=[],known=[Bool](repeating:true,count:n)
        for i in 0..<n {
            let a=Int(d[i*4+3])
            if a==255 {continue}
            if a<24 {known[i]=false;continue}
            for k in 0..<3 {d[i*4+k]=UInt8(min(255,(Int(d[i*4+k])*255+a/2)/a))}
        }
        for i in 0..<n where !known[i] {
            let x=i%p.w,y=i/p.w
            if (x>0 && known[i-1]) || (x<p.w-1 && known[i+1]) || (y>0 && known[i-p.w]) || (y<p.h-1 && known[i+p.w]) {edge.append(i)}
        }
        for _ in 0..<6 {
            var next:Set<Int>=[],made:[(Int,[UInt8])]=[]
            for i in edge where !known[i] {
                let x=i%p.w,y=i/p.w
                var sum=[0,0,0],count=0
                for j in [x>0 ? i-1 : -1,x<p.w-1 ? i+1 : -1,y>0 ? i-p.w : -1,y<p.h-1 ? i+p.w : -1] where j>=0 {
                    if known[j] {for k in 0..<3 {sum[k]+=Int(d[j*4+k])};count+=1} else {next.insert(j)}
                }
                if count>0 {made.append((i,sum.map { UInt8($0/count) }))}
            }
            for (i,c) in made {for k in 0..<3 {d[i*4+k]=c[k]};known[i]=true}
            edge=Array(next)
        }
    }
    /// The net of a layer: for each corner its place in the picture and its nearness.
    nonisolated private static func mesh(_ lesson:DepthData.Lesson,_ l:DepthData.Layer,_ image:CGImage,_ nearness:CGImage?)->(corners:[Float],index:[UInt32])? {
        let tall=lesson.tall,over=l.whole && lesson.beyond ? 0.3:0
        let wide=l.flat ? 2:Int((300*(1+2*over)).rounded()),deep=l.flat ? 2:Int((300*(tall+2*over*tall)).rounded())
        var corners:[Float]=[],q=[Double](repeating:1,count:wide*deep),solid=[Bool](repeating:true,count:wide*deep)
        corners.reserveCapacity(wide*deep*3)
        let low=lesson.near[0],high=lesson.near[1]
        guard let near=nearness.map({ Pixels($0.width,$0.height,$0) }) ?? Pixels(1,1) else {return nil}
        let mask=l.whole ? nil:Pixels(wide,deep,image)
        func read(_ x:Int,_ y:Int)->Double {let i=(y*near.w+x)*4;return Double(Int(near.data[i])*256+Int(near.data[i+1]))/65535}
        for j in 0..<deep {
            for i in 0..<wide {
                let k=j*wide+i,u=Double(i)/Double(wide-1)*(1+2*over)-over,v=Double(j)/Double(deep-1)*(1+2*over)-over
                if nearness != nil {
                    let x=min(1,max(0,u))*Double(near.w)-0.5,y=min(1,max(0,v))*Double(near.h)-0.5
                    let x0=min(near.w-2,max(0,Int(x.rounded(.down)))),y0=min(near.h-2,max(0,Int(y.rounded(.down)))),a=x-Double(x0),b=y-Double(y0)
                    let top=read(x0,y0)*(1-a)+read(x0+1,y0)*a,low_=read(x0,y0+1)*(1-a)+read(x0+1,y0+1)*a
                    q[k]=low+(high-low)*(top*(1-b)+low_*b)
                }
                if let mask {solid[k]=mask.data[k*4+3]>3}
                corners+=[Float(u),Float(v),Float(q[k])]
            }
        }
        var index:[UInt32]=[]
        index.reserveCapacity((wide-1)*(deep-1)*6)
        for j in 0..<deep-1 {
            for i in 0..<wide-1 {
                let a=j*wide+i,b=a+1,c=a+wide,d=c+1,most=max(q[a],q[b],q[c],q[d]),least=min(q[a],q[b],q[c],q[d])
                if !l.whole && !l.light && most-least>lesson.tear*most {continue}
                if solid[a] || solid[b] || solid[c] || solid[d] {index+=[UInt32(a),UInt32(c),UInt32(b),UInt32(b),UInt32(c),UInt32(d)]}
            }
        }
        return (corners,index)
    }

    // One picture -------------------------------------------------------------------
    private static func colour(_ hex:String)->V3 {
        let n=Int(hex.dropFirst(),radix:16) ?? 0
        return V3(Double(n>>16&255),Double(n>>8&255),Double(n&255))/255
    }
    private static func linear(_ c:V3)->V3 {V3(pow((c.x+0.055)/1.055,2.4),pow((c.y+0.055)/1.055,2.4),pow((c.z+0.055)/1.055,2.4))}
    private static func f(_ v:V3,_ w:Double)->SIMD4<Float> {SIMD4(Float(v.x),Float(v.y),Float(v.z),Float(w))}
    private static func smooth(_ v:Double,_ a:Double,_ b:Double)->Double {let t=min(1,max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
    private static func matrix(_ rows:[SIMD4<Double>])->simd_float4x4 {
        simd_float4x4(rows:rows.map { SIMD4<Float>($0) })
    }
    private static func way(_ yaw:Double,_ pitch:Double)->V3 {
        let a=yaw*Double.pi/180,b=pitch*Double.pi/180
        return V3(sin(a)*cos(b),sin(b),cos(a)*cos(b))
    }
    private static func sunWay(_ a:Double,_ h:Double)->V3 {way(a,h)}
    /// The viewer walks round a point behind the canvas. The lens is shifted, as on an old camera, so that the picture stands upright in the middle.
    private func sight()->(camera:simd_float4x4,right:V3,up:V3) {
        let s=shot.state,v=shot.sight,far=lesson.far*s[DepthKey.stretch],tall=lesson.tall,middle = -far*lesson.pivot
        let hub=V3(v.x,v.y,middle),back=Self.way(v.yaw,v.pitch),at=hub+back * -middle*v.zoom
        let right=simd_normalize(simd_cross(V3(0,1,0),back)),up=simd_cross(back,right)
        let w=Double(max(1,bounds.width)),h=Double(max(1,bounds.height)),room=1.13,tallest=max(tall*room,room*h/w)
        let near=0.02,distant=400.0,top=near*tallest/2/far*v.lens,wide=2*top*w/h,scale=h/tallest
        let ex=lesson.eye[0]/lesson.size[0],ey=lesson.eye[1]/lesson.size[0],keep=max(0,1-hypot(v.x,v.y)*4)
        let l = -wide/2+(0.5-ex)*scale*keep/w*wide,t=top+(ey-tall/2)*scale*keep/h*2*top
        let lens=Self.matrix([SIMD4(2*near/wide,0,(2*l+wide)/wide,0),SIMD4(0,2*near/(2*top),(2*t-2*top)/(2*top),0),SIMD4(0,0,distant/(near-distant),near*distant/(near-distant)),SIMD4(0,0,-1,0)])
        let turn=Self.matrix([SIMD4(right,-simd_dot(right,at)),SIMD4(up,-simd_dot(up,at)),SIMD4(back,-simd_dot(back,at)),SIMD4(0,0,0,1)])
        return (lens*turn,right,up)
    }
    override func draw(_ rect:CGRect) {
        guard let pipes,!layers.isEmpty,bounds.width>0,let command=queue?.makeCommandBuffer() else {return}
        let s=shot.state,open=s[DepthKey.open],stretch=s[DepthKey.stretch],far=lesson.far,tall=lesson.tall,W=lesson.size[0]
        let (camera,right,up)=sight()
        let tilt=hypot(shot.sight.yaw,shot.sight.pitch)
        var world=World()
        world.camera=camera
        world.eye=SIMD4(Float(lesson.eye[0]/W),Float(lesson.eye[1]/W),Float(tall),Float(far))
        world.shape=SIMD4(Float(open),Float(stretch),Float(far*stretch),Float(far/lesson.near[0]*stretch))
        world.look=SIMD4(Float(s[DepthKey.clay]),Float(s[DepthKey.map]),Float(s[DepthKey.haze]),Float(min(1,max(0,tilt/9-0.1))*open))
        world.fog=Self.f(Self.linear(Self.colour(lesson.fog)),1)
        var candle=V3.zero,shift=V3.zero
        if let light=lesson.light {
            let glow=s[DepthKey.glow],changed=min(1,abs(1-glow)*5)
            let share,moved:Double
            if let sun=light.sun {
                let first=Self.sunWay(sun[0],sun[1]),now=Self.sunWay(s[DepthKey.sun],s[DepthKey.sun+1]),turned=acos(min(1,max(-1,simd_dot(first,now))))*180/Double.pi
                share=Self.smooth(turned,4,40);moved=max(Self.smooth(turned,0,14),changed)
                world.first=Self.f(first,1);world.at=Self.f(now,light.strength*glow)
                world.lamp=Self.fromSun(now,V3(0,0,-far*1.5),light.reach)
            }else {
                let c=light.candle ?? [0,0,0],first=V3(c[0],c[1],c[2])
                candle=V3(s[DepthKey.candle],s[DepthKey.candle+1],s[DepthKey.candle+2])
                let away=simd_distance(candle,first)
                share=Self.smooth(away,0.02,0.35);moved=max(Self.smooth(away,0,0.1),changed)
                world.first=Self.f(first,0);world.at=Self.f(candle,light.strength*glow)
                shift=(candle-first)*open
            }
            world.tint=Self.f(Self.linear(Self.colour(light.tint)),light.fill)
            world.light=SIMD4(Float(share),Float(moved),Float(light.sun != nil ? 1:min(1,0.1+glow*0.9)),Float(light.fall))
            world.screen.z=Float(light.strength)
        }
        func place(_ l:Layer)->Place {
            var p=Place()
            if let go=lesson.walk,go.layer==l.about.name,s[DepthKey.walk]>0 {
                let small=1/(1+s[DepthKey.walk]*(1/go.size-1)),r=(1-small)/(1-go.size),fx=go.from[0]/W,fy=go.from[1]/W
                p.from=SIMD4(Float(fx),Float(fy),Float(fx+(go.to[0]/W-fx)*r),Float(fy+(go.to[1]/W-fy)*r))
                p.go=SIMD4(Float(small+(1-small)*s[DepthKey.giant]),Float(go.near[0]+(go.near[1]-go.near[0])*r),1,1)
            }
            if l.about.name=="candle" {p.shift=Self.f(shift,0);p.go.w=Float(0.08+0.92*min(1,s[DepthKey.glow]))}
            if l.about.name==lesson.wall {p.shift.w=Float(s[DepthKey.even])}
            return p
        }
        if lesson.light != nil {shadows(command,world,place)}
        guard let pass=currentRenderPassDescriptor,let drawable=currentDrawable,let e=command.makeRenderCommandEncoder(descriptor:pass) else {return}
        e.setFrontFacing(.counterClockwise)
        e.setVertexBytes(&world,length:MemoryLayout<World>.stride,index:1);e.setFragmentBytes(&world,length:MemoryLayout<World>.stride,index:1)
        e.setFragmentTexture(sun,index:3);e.setFragmentTexture(flame,index:4)
        for l in layers.filter({ !$0.about.soft })+layers.filter(\.about.soft) {
            var p=place(l)
            let lit=l.about.light && l.unlit != nil && l.ways != nil
            e.setRenderPipelineState(l.about.whole ? (lit ? pipes.litWhole:pipes.whole):l.about.soft ? pipes.soft:lit ? pipes.litCutout:pipes.cutout)
            e.setDepthStencilState(l.about.soft ? seen:solid)
            e.setCullMode(l.about.whole && !lesson.flat ? .back:.none)
            e.setVertexBuffer(l.corners,offset:0,index:0)
            e.setVertexBytes(&p,length:MemoryLayout<Place>.stride,index:2);e.setFragmentBytes(&p,length:MemoryLayout<Place>.stride,index:2)
            e.setFragmentTexture(l.paint,index:0);e.setFragmentTexture(l.unlit,index:1);e.setFragmentTexture(l.ways,index:2)
            e.drawIndexedPrimitives(type:.triangle,indexCount:l.count,indexType:.uint32,indexBuffer:l.index,indexBufferOffset:0)
        }
        e.setCullMode(.none)
        marks(e,pipes,camera,right,up,candle,tilt)
        e.endEncoding()
        command.present(drawable)
        command.commit()
    }
    private func marks(_ e:MTLRenderCommandEncoder,_ pipes:Pipes,_ camera:simd_float4x4,_ right:V3,_ up:V3,_ candle:V3,_ tilt:Double) {
        let s=shot.state,stretch=s[DepthKey.stretch],far=lesson.far,W=lesson.size[0],tall=lesson.tall,ex=lesson.eye[0]/W,ey=lesson.eye[1]/W
        var mark=Mark(camera:camera)
        let scale=Double(bounds.width)/1100
        mark.size=SIMD4(Float(bounds.width),Float(bounds.height),2,0)
        func set(_ tone:V3,_ alpha:Double) {
            mark.tone=Self.f(tone,alpha)
            e.setVertexBytes(&mark,length:MemoryLayout<Mark>.stride,index:1);e.setFragmentBytes(&mark,length:MemoryLayout<Mark>.stride,index:1)
        }
        func round(_ at:V3,_ size:Double,_ pipe:MTLRenderPipelineState,_ depth:MTLDepthStencilState?) {
            var v=[Self.f(at,size),Self.f(right,0),Self.f(up,0)]
            e.setRenderPipelineState(pipe);e.setDepthStencilState(depth)
            e.setVertexBytes(&v,length:48,index:0)
            e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:6)
        }
        let gold=Self.colour("#ffcf5c")
        if s[DepthKey.cone]>0.01 {set(gold,1);round(.zero,0.028,pipes.ball,solid)}
        if lesson.light?.candle != nil,s[DepthKey.glow]>0.02 {set(gold,1);round(candle,0.17*sqrt(s[DepthKey.glow]),pipes.glow,open)}
        if !shot.word.isEmpty,let aside=lesson.aside {
            if words?.text != shot.word {words=write(shot.word,aside)}
            if let words {
                set(gold,1)
                e.setRenderPipelineState(pipes.word);e.setDepthStencilState(open)
                e.setVertexBuffer(device?.makeBuffer(bytes:words.points,length:words.points.count*16),offset:0,index:0)
                e.setVertexBuffer(device?.makeBuffer(bytes:words.uv,length:words.uv.count*8),offset:0,index:2)
                e.setFragmentTexture(words.picture,index:0)
                e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:words.points.count)
            }
        }
        // From the side the frame would hide what it holds.
        let alpha=1-0.75*min(1,max(0,tilt/14-0.2))*(lesson.flat ? 0:s[DepthKey.open]),b=0.022,z = -far*stretch
        let l = -ex,r=1-ex,t=ey,u=ey-tall
        e.setRenderPipelineState(pipes.bar);e.setDepthStencilState(solid)
        for (x,y,w,h,tone) in [((l+r)/2,t+b/2,1+2*b,b,"#8a6a35"),((l+r)/2,u-b/2,1+2*b,b,"#5b4321"),(l-b/2,(t+u)/2,b,tall,"#8a6a35"),(r+b/2,(t+u)/2,b,tall,"#5b4321")] {
            set(Self.colour(tone),alpha)
            let points=Self.box(V3(x,y,z),V3(w,h,b))
            e.setVertexBytes(points,length:points.count*4,index:0)
            e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:points.count/3)
        }
        func on(_ x:Double,_ y:Double,_ d:Double)->V3 {V3((x/W-ex)*d,(ey-y/W)*d,-far*d*stretch)}
        func strokes(_ points:[V3],_ tone:String,_ width:Double,_ alpha:Double) {
            guard !points.isEmpty else {return}
            let flat=points.flatMap { [Float($0.x),Float($0.y),Float($0.z)] }
            mark.size.z=Float(width*scale)
            set(Self.colour(tone),alpha)
            e.setRenderPipelineState(pipes.line);e.setDepthStencilState(open)
            e.setVertexBytes(flat,length:flat.count*4,index:0)
            e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:6,instanceCount:points.count/2)
        }
        let reach=s[DepthKey.lines],d=0.996
        // Lines of the picture lie on the canvas and grow towards the point where they meet.
        if reach>0.01 {strokes(lesson.lines.flatMap { [on($0[0][0],$0[0][1],d),on($0[0][0]+($0[1][0]-$0[0][0])*reach,$0[0][1]+($0[1][1]-$0[0][1])*reach,d)] },"#ffcf5c",2.4,1)}
        if reach>0.98,lesson.horizon {
            let H=lesson.size[1],x=lesson.eye[0],y=lesson.eye[1]
            strokes([on(0,y,d),on(W,y,d),on(x,y-H*0.035,d),on(x,y+H*0.035,d)],"#7fd4ff",2,1)
        }
        if s[DepthKey.cone]>0.01 {strokes([[0,0],[W,0],[W,lesson.size[1]],[0,lesson.size[1]]].flatMap { [V3.zero,on($0[0],$0[1],1)] },"#ffe2a0",1.3,0.75*s[DepthKey.cone])}
    }
    private static func box(_ c:V3,_ s:V3)->[Float] {
        var out:[Float]=[]
        for axis in 0..<3 {
            let a=(axis+1)%3,b=(axis+2)%3
            for side in [-0.5,0.5] {
                for (u,v) in [(-0.5,-0.5),(0.5,-0.5),(-0.5,0.5),(-0.5,0.5),(0.5,-0.5),(0.5,0.5)] {
                    var p=c
                    p[axis]+=side*s[axis];p[a]+=u*s[a];p[b]+=v*s[b]
                    out+=[Float(p.x),Float(p.y),Float(p.z)]
                }
            }
        }
        return out
    }

    // Shadows -----------------------------------------------------------------------
    private static func fromSun(_ way:V3,_ target:V3,_ reach:Double)->simd_float4x4 {
        let at=way*4+target,right=simd_normalize(simd_cross(V3(0,1,0),way)),up=simd_cross(way,right),near=0.1,far=9.0
        return matrix([SIMD4(right/reach,-simd_dot(right,at)/reach),SIMD4(up/reach,-simd_dot(up,at)/reach),SIMD4(-way/(far-near),(simd_dot(way,at)-near)/(far-near)),SIMD4(0,0,0,1)])
    }
    private func shadows(_ command:MTLCommandBuffer,_ world:World,_ place:(Layer)->Place) {
        let s=shot.state,now=[s[DepthKey.open],s[DepthKey.stretch]]+s[DepthKey.sun...]
        guard now != cast,let pipes else {return}
        cast=now
        var world=world
        func pass(_ target:MTLTexture,_ slice:Int,_ lamp:simd_float4x4) {
            let d=MTLRenderPassDescriptor()
            d.depthAttachment.texture=target;d.depthAttachment.slice=slice
            d.depthAttachment.loadAction = .clear;d.depthAttachment.storeAction = .store;d.depthAttachment.clearDepth=1
            guard let e=command.makeRenderCommandEncoder(descriptor:d) else {return}
            var lamp=lamp
            e.setRenderPipelineState(pipes.cast);e.setDepthStencilState(solid)
            e.setVertexBytes(&world,length:MemoryLayout<World>.stride,index:1);e.setVertexBytes(&lamp,length:64,index:3)
            for l in layers where l.about.light && !l.about.whole {
                var p=place(l)
                e.setVertexBuffer(l.corners,offset:0,index:0);e.setVertexBytes(&p,length:MemoryLayout<Place>.stride,index:2)
                e.setFragmentTexture(l.paint,index:0)
                e.drawIndexedPrimitives(type:.triangle,indexCount:l.count,indexType:.uint32,indexBuffer:l.index,indexBufferOffset:0)
            }
            e.endEncoding()
        }
        if lesson.light?.sun != nil {
            if let sun {pass(sun,0,world.lamp)}
        }else if let flame {
            let at=V3(s[DepthKey.candle],s[DepthKey.candle+1],s[DepthKey.candle+2]),near=0.03,far=8.0
            // The six sides of a cube around the flame: to the right, up and ahead.
            let sides:[(V3,V3,V3)]=[(V3(0,0,-1),V3(0,1,0),V3(1,0,0)),(V3(0,0,1),V3(0,1,0),V3(-1,0,0)),(V3(1,0,0),V3(0,0,-1),V3(0,1,0)),(V3(1,0,0),V3(0,0,1),V3(0,-1,0)),(V3(1,0,0),V3(0,1,0),V3(0,0,1)),(V3(-1,0,0),V3(0,1,0),V3(0,0,-1))]
            for (i,(right,up,ahead)) in sides.enumerated() {
                let k=far/(far-near)
                pass(flame,i,Self.matrix([SIMD4(right,-simd_dot(right,at)),SIMD4(up,-simd_dot(up,at)),SIMD4(ahead*k,-simd_dot(ahead,at)*k-near*k),SIMD4(ahead,-simd_dot(ahead,at))]))
            }
        }
    }

    // A word of one's own -------------------------------------------------------------
    /// Distorted like the skull: each point lies where the look from the spot meets the canvas.
    private func write(_ text:String,_ aside:DepthData.Aside)->(text:String,picture:MTLTexture,points:[SIMD4<Float>],uv:[SIMD2<Float>])? {
        guard let device,let queue,let p=Pixels(1024,480) else {return nil}
        let fonts={ (size:Double)->UIFont in UIFont(name:"Georgia-Bold",size:size) ?? .boldSystemFont(ofSize:size) }
        let full=(text as NSString).size(withAttributes:[.font:fonts(330)]).width,font=fonts(min(330,330*960/max(1,full)))
        UIGraphicsPushContext(p.context)
        p.context.translateBy(x:0,y:480);p.context.scaleBy(x:1,y:-1)
        let size=(text as NSString).size(withAttributes:[.font:font]),at=CGPoint(x:512-size.width/2,y:245-size.height/2)
        (text as NSString).draw(at:at,withAttributes:[.font:font,.strokeColor:UIColor(Color(hex:"#1c150c")),.strokeWidth:16/font.pointSize*100])
        (text as NSString).draw(at:at,withAttributes:[.font:font,.foregroundColor:UIColor(Color(hex:"#efe4c8"))])
        UIGraphicsPopContext()
        guard let picture=Self.texture(p,.rgba8Unorm,device,queue) else {return nil}
        let far=lesson.far,way=Self.way(aside.yaw,aside.pitch),middle=V3(0.06,-0.31,-far),eye=V3(aside.x,aside.y,-far)+way*far
        let side=simd_normalize(simd_cross(V3(0,1,0),way)),up=simd_cross(way,side)
        func corner(_ x:Double,_ y:Double)->SIMD4<Float> {
            let to=middle+side*(x*0.09)+up*(y*0.042)-eye,k=(-far+0.002-eye.z)/to.z
            return Self.f(V3(eye.x+to.x*k,eye.y+to.y*k,-far+0.002),1)
        }
        var points:[SIMD4<Float>]=[],uv:[SIMD2<Float>]=[]
        for j in 0..<30 {
            for i in 0..<90 {
                for (a,b) in [(0,0),(1,0),(0,1),(0,1),(1,0),(1,1)] {
                    let x=Double(i+a)/90,y=Double(j+b)/30
                    points.append(corner(x-0.5,0.5-y));uv.append(SIMD2(Float(x),Float(y)))
                }
            }
        }
        return (text,picture,points,uv)
    }
}
