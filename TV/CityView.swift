import MetalKit
import SwiftUI

/// The picture of a city in 3D. The patterns of its walls in City.metal come from the website.
struct CityPicture: UIViewRepresentable {
    let scene:CityScene
    let frame:Int
    func makeUIView(context:Context)->CityCanvas {CityCanvas()}
    func updateUIView(_ view:CityCanvas,context:Context) {view.show(scene)}
}

final class CityCanvas: MTKView {
    /// A square of houses. near is built while the camera is close.
    private final class Block {
        let block:CityBlock
        let far:MTLBuffer?
        let height:Double
        var near:MTLBuffer?
        var building=false
        /// When the houses start to rise, and the same for each of their corners.
        var starts:[Float]=[]
        var farBirths,nearBirths:MTLBuffer?
        init(_ block:CityBlock,_ far:MTLBuffer?,_ height:Double) {self.block=block;self.far=far;self.height=height}
    }
    private struct Solid {let first,walls,thin:Int;let middle:SIMD3<Double>;let radius:Double}
    private static let corner=28
    private let queue:MTLCommandQueue?
    private var pipelines:[String:MTLRenderPipelineState]=[:]
    private var deep:MTLDepthStencilState?
    private weak var scene:CityScene?
    private var city="",stage = -1
    private var solids:MTLBuffer?,river:MTLBuffer?,country:MTLBuffer?,beyond:MTLBuffer?,ground:MTLBuffer?,index:MTLBuffer?
    private var parts:[Solid]=[]
    private var blocks:[Block]=[]
    private var sheet,close,shade,blank,gardens:MTLTexture?
    /// Middle and half width of the sharp sheet, and what the shadow covers.
    private var patch=SIMD4<Float>(0,0,1,0),painting=false
    private var shaded:(at:SIMD3<Double>,reach:Double)?,stale=true
    /// The period in the buffers, how far it has filled up, and how deep its new monuments start.
    private var made:CityStage?,growth=CityGrowth(),depths:[Int:Float]=[:],shadowed=0.0
    /// The picture of the period before.
    private var old:MTLTexture?
    private var ratio=1.5,slow=1.0/60,last=0.0

    init() {
        let device=MTLCreateSystemDefaultDevice()
        queue=device?.makeCommandQueue()
        super.init(frame:.zero,device:device)
        isPaused=true
        enableSetNeedsDisplay=true
        autoResizeDrawable=false
        colorPixelFormat = .bgra8Unorm
        depthStencilPixelFormat = .depth32Float
        sampleCount=4
        clearColor=MTLClearColor(red:0.8353,green:0.8745,blue:0.8863,alpha:1)
        isUserInteractionEnabled=false
        // The names over the city appear together with the picture.
        presentsWithTransaction=true
        let d=MTLDepthStencilDescriptor()
        d.depthCompareFunction = .less
        d.isDepthWriteEnabled=true
        deep=device?.makeDepthStencilState(descriptor:d)
        let t=MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.depth32Float,width:4096,height:4096,mipmapped:false)
        t.storageMode = .private
        t.usage=[.shaderRead,.renderTarget]
        shade=device?.makeTexture(descriptor:t)
        blank=texture(Data(count:4),1,1)
    }
    required init(coder:NSCoder) {fatalError("CityCanvas is created in code")}

    private func buffer<T>(_ values:[T])->MTLBuffer? {
        values.isEmpty ? nil:values.withUnsafeBytes { device?.makeBuffer(bytes:$0.baseAddress!,length:$0.count) }
    }
    private func buffer(_ file:String)->MTLBuffer? {
        guard let data=CityPlan.file(file),!data.isEmpty else {return nil}
        return data.withUnsafeBytes { device?.makeBuffer(bytes:$0.baseAddress!,length:$0.count) }
    }
    /// plain: the numbers as they are, for sheets with their own transparency.
    private func texture(_ data:Data,_ w:Int,_ h:Int,plain:Bool=false)->MTLTexture? {
        let d=MTLTextureDescriptor.texture2DDescriptor(pixelFormat:plain ? .rgba8Unorm:.rgba8Unorm_srgb,width:w,height:h,mipmapped:w>1)
        d.storageMode = .shared
        d.usage=[.shaderRead,.renderTarget]
        guard let made=device?.makeTexture(descriptor:d) else {return nil}
        data.withUnsafeBytes { made.replace(region:MTLRegionMake2D(0,0,w,h),mipmapLevel:0,withBytes:$0.baseAddress!,bytesPerRow:4*w) }
        if w>1,let command=queue?.makeCommandBuffer(),let blit=command.makeBlitCommandEncoder() {
            blit.generateMipmaps(for:made)
            blit.endEncoding()
            command.commit()
        }
        return made
    }
    private func births(_ block:Block,_ ends:[Int],_ count:Int)->MTLBuffer? {
        guard block.starts.contains(where:{ $0>=0 }),block.starts.count==ends.count else {return nil}
        var list=[UInt8](repeating:0,count:count*2),from=0
        for (n,end) in ends.enumerated() {
            let start=block.starts[n]
            if start>=0 {
                let a=UInt8(max(0,min(255,start*255)).rounded()),b=UInt8(min(255,(block.block.homes[n].h*1.4+5).rounded(.up)))
                for i in from..<end {list[i*2]=a;list[i*2+1]=b}
            }
            from=end
        }
        return buffer(list)
    }
    private func pipeline(_ name:String,shadow:Bool=false)->MTLRenderPipelineState? {
        let key=name+(shadow ? "Shadow":"")
        if let ready=pipelines[key] {return ready}
        guard let device,let library=device.makeDefaultLibrary() else {return nil}
        let d=MTLRenderPipelineDescriptor()
        // Fields need a colour of their own on the same shapes.
        let shape=["cityField":"cityWall","cityMeadow":"cityGround"][name] ?? name
        d.vertexFunction=library.makeFunction(name:"city::"+shape+(shadow ? "Shadow":""))
        if !shadow {
            d.fragmentFunction=library.makeFunction(name:"city::"+(name=="cityHome" ? "cityWall":name)+"Ink")
            let c=d.colorAttachments[0]!
            c.pixelFormat=colorPixelFormat
            if name=="cityVeil" {
                c.isBlendingEnabled=true
                c.sourceRGBBlendFactor = .sourceAlpha;c.destinationRGBBlendFactor = .oneMinusSourceAlpha
                c.sourceAlphaBlendFactor = .zero;c.destinationAlphaBlendFactor = .one
            }
            d.rasterSampleCount=4
        }
        d.depthAttachmentPixelFormat = .depth32Float
        pipelines[key]=try? device.makeRenderPipelineState(descriptor:d)
        return pipelines[key]
    }

    // What there is to draw ---------------------------------------------------------------------

    private func open(_ scene:CityScene) {
        city=scene.id;stage = -1;made=nil;old=nil
        solids=buffer(scene.id+".solid")
        river=scene.plan.town==true ? buffer(scene.id+".river"):nil
        let air=scene.haze
        clearColor=MTLClearColor(red:Double(air.x),green:Double(air.y),blue:Double(air.z),alpha:1)
        country=scene.plan.ground.far ? buffer(scene.id+".country"):nil
        parts=scene.plan.solids.map { row in
            guard let raw=solids?.contents() else {return Solid(first:0,walls:0,thin:0,middle:.zero,radius:0)}
            var low=SIMD3<Float>(repeating:.infinity),high = -low
            for i in stride(from:row[0],to:row[0]+row[1]+row[2],by:3) {
                let p=(raw+i*Self.corner).assumingMemoryBound(to:Float.self),q=SIMD3(p[0],p[1],p[2])
                low=min(low,q);high=max(high,q)
            }
            return Solid(first:row[0],walls:row[1],thin:row[2],middle:SIMD3<Double>((low+high)/2),radius:Double(simd_length(high-low)/2)+6)
        }
        // A plain disc under everything, to the horizon
        let hex=Int((scene.plan.ground.far ? scene.plan.haze:"#a9b07c").dropFirst(),radix:16) ?? 0
        let light=[hex>>16,hex>>8&255,hex&255].map { v->UInt8 in let c=Double(v)/255;return UInt8((255*(c<=0.04045 ? c/12.92:pow((c+0.055)/1.055,2.4))).rounded()) }
        let y:Float=scene.plan.ground.far ? -3:2
        var disc:[CityWalls.Corner]=[]
        for i in 0..<48 {
            for (r,k) in [(Float(0),i),(60000,i+1),(60000,i)] {
                let a=Float(k)/48*2*Float.pi
                disc.append(CityWalls.Corner(x:r*cos(a),y:y,z:r*sin(a),side:(0,127,0),kind:0,ink:(light[0],light[1],light[2]),tall:0,u:0,v:0))
            }
        }
        beyond=buffer(disc)
    }
    private func build(_ next:CityStage,_ scene:CityScene) {
        let g=scene.plan.ground
        stage=next.index;made=next;growth=scene.growth
        ground=buffer(next.ground)
        if index==nil || index!.length != (g.nx-1)*(g.ny-1)*24 {index=buffer(next.land.index)}
        blocks=zip(next.blocks,next.far).map { block,far in Block(block,buffer(far.corners),next.land.at(block.x,block.z)) }
        depths=[:];shadowed=0
        if growth.running {
            for (i,b) in blocks.enumerated() where i<growth.homes.count {
                b.starts=growth.homes[i]
                b.farBirths=births(b,next.far[i].ends,next.far[i].corners.count)
            }
            // A new monument starts as deep as it stands above the ground.
            for r in scene.plan.periods[next.index].rows where r.solid>=0 && growth.starts[r.item] != nil {
                guard let raw=solids?.contents() else {break}
                let s=parts[r.solid]
                var most=0.0
                for i in s.first..<s.first+s.walls+s.thin {
                    let p=(raw+i*Self.corner).assumingMemoryBound(to:Float.self)
                    most=max(most,Double(p[1])-next.land.at(Double(p[0]),Double(p[2])))
                }
                depths[r.item]=Float(most+2)
            }
        }
        if let data=next.sheet {sheet=texture(data,CityStage.width,CityStage.height(g),plain:scene.plan.town==true)}
        gardens=next.gardens.flatMap { texture($0,CityGround.gardens,CityGround.gardens,plain:true) }
        patch.w=0;stale=true
    }
    /// Draws the ground around the place in view sharply once the view rests.
    private func sharpen(_ scene:CityScene,_ next:CityStage) {
        let at=scene.target,far=scene.distance,half=max(150,min(700,far*0.95))
        if far>1500 {patch.w=0;return}
        guard !painting,scene.still>0.14 else {return}
        if patch.w>0,hypot(at.x-Double(patch.x),at.z-Double(patch.y))<Double(patch.z)*0.3,half<Double(patch.z)*1.3,half>Double(patch.z)*0.55 {return}
        painting=true
        let painter=next.painter,index=next.index,plain=scene.plan.town==true
        Task {
            let data=await Task.detached(priority:.userInitiated) {painter.paint(width:2048,height:2048,x0:at.x-half,z0:at.z-half,scale:2048/(2*half),near:true)}.value
            painting=false
            guard let data,stage==index else {return}
            close=texture(data,2048,2048,plain:plain)
            patch=SIMD4(Float(at.x),Float(at.z),Float(half),1)
        }
    }
    /// Houses near the camera get their details. Those left behind lose them.
    private func refine(_ scene:CityScene,_ next:CityStage) {
        let eye=scene.eye,style=scene.plan.periods[next.index].style
        // The houses of a town stand so close that fewer of them can have every part.
        let reach=scene.plan.town==true ? 700.0:1200
        var busy=blocks.contains { $0.building }
        for b in blocks {
            let away=simd_length(SIMD3(b.block.x-eye.x,eye.y-30,b.block.z-eye.z))-350
            if b.near != nil,away>reach*1.25 {b.near=nil;b.nearBirths=nil;stale=true}
            else if b.near==nil,!busy,away<reach,scene.sees(SIMD3(b.block.x,b.height,b.block.z),560) {
                busy=true;b.building=true
                let block=b.block,land=next.land
                Task {
                    let made=await Task.detached(priority:.userInitiated) {block.walls(land,style,near:true)}.value
                    b.near=buffer(made.corners);b.building=false;stale=true
                    b.nearBirths=growth.running ? births(b,made.ends,made.corners.count):nil
                }
            }
        }
    }

    func show(_ next:CityScene) {
        if city != next.id {open(next)}
        scene=next
        if let made=next.stage {
            if stage != made.index {
                if next.veil>0 {keep(next)}
                build(made,next)
            }
            let grew=growth.running
            growth=next.growth
            if grew,!growth.running {
                stale=true
                for b in blocks {b.starts=[];b.farBirths=nil;b.nearBirths=nil}
            }else if grew,growth.clock-shadowed>0.1 {shadowed=growth.clock;stale=true}
            if next.veil<=0 {old=nil}
            sharpen(next,made)
            refine(next,made)
        }
        let now=CACurrentMediaTime()
        if last>0 {slow=slow*0.95+min(0.1,now-last)*0.05}
        last=now
        if slow>0.034,ratio>0.9 {ratio=max(0.9,ratio*0.8);slow=1.0/60}
        if bounds.width>0,next.size != bounds.size {next.size=bounds.size}
        let k=min(ratio,Double(contentScaleFactor)),size=CGSize(width:(bounds.width*k).rounded(),height:(bounds.height*k).rounded())
        if size.width>0,size.height>0,drawableSize != size {drawableSize=size}
        setNeedsDisplay()
    }

    override func draw(_ rect:CGRect) {
        guard let scene,made != nil,bounds.width>0,drawableSize.width>0,
              let pass=currentRenderPassDescriptor,let drawable=currentDrawable,let command=queue?.makeCommandBuffer() else {return}
        paint(scene,pass,command)
        command.commit()
        command.waitUntilScheduled()
        drawable.present()
    }
    /// Draws the period in the buffers once more, to lie over the next one while it fades.
    private func keep(_ scene:CityScene) {
        guard made != nil,drawableSize.width>0,let command=queue?.makeCommandBuffer() else {return}
        func target(_ format:MTLPixelFormat,samples:Int)->MTLTexture? {
            let d=MTLTextureDescriptor.texture2DDescriptor(pixelFormat:format,width:Int(drawableSize.width),height:Int(drawableSize.height),mipmapped:false)
            d.storageMode = .private
            d.usage=samples>1 ? .renderTarget:[.shaderRead,.renderTarget]
            if samples>1 {d.textureType = .type2DMultisample;d.sampleCount=samples}
            return device?.makeTexture(descriptor:d)
        }
        guard let many=target(colorPixelFormat,samples:4),let depth=target(.depth32Float,samples:4),let one=target(colorPixelFormat,samples:1) else {return}
        let pass=MTLRenderPassDescriptor()
        pass.colorAttachments[0].texture=many
        pass.colorAttachments[0].resolveTexture=one
        pass.colorAttachments[0].loadAction = .clear
        pass.colorAttachments[0].storeAction = .multisampleResolve
        pass.colorAttachments[0].clearColor=clearColor
        pass.depthAttachment.texture=depth
        pass.depthAttachment.loadAction = .clear
        pass.depthAttachment.storeAction = .dontCare
        paint(scene,pass,command,veil:false)
        command.commit()
        old=one
    }
    private func paint(_ scene:CityScene,_ pass:MTLRenderPassDescriptor,_ command:MTLCommandBuffer,veil:Bool=true) {
        guard let made,let shade,let ground,let index else {return}
        let rows=scene.plan.periods[made.index].rows.filter { $0.solid>=0 }
        // Columns are too thin to be seen from far away.
        let thin=scene.distance<3000,rising=growth.running
        let reach=min(4800,max(260,scene.distance*0.95)),at=scene.target
        if let s=shaded,!stale,hypot(at.x-s.at.x,at.z-s.at.z)<s.reach*0.25,reach<s.reach*1.35,reach>s.reach*0.6 {}else {shaded=(at,reach);stale=true}
        var light=scene.light
        light.near=patch
        light.shadow=CityScene.shadow(shaded!.at,shaded!.reach)
        light.reach=Float(shaded!.reach)
        let size=MemoryLayout<CityLight>.stride

        func walls(_ e:MTLRenderCommandEncoder,shadow:Bool) {
            guard let p=pipeline("cityWall",shadow:shadow),let home=pipeline("cityHome",shadow:shadow) else {return}
            e.setRenderPipelineState(p)
            let level=CityRise(clock:Float(growth.clock),spread:Float(growth.spread),middle:SIMD2(Float(scene.plan.middle[0]),Float(scene.plan.middle[1])))
            func set(_ rise:CityRise) {var rise=rise;e.setVertexBytes(&rise,length:MemoryLayout<CityRise>.stride,index:2)}
            set(level)
            if let solids {
                e.setCullMode(.none)
                e.setVertexBuffer(solids,offset:0,index:0)
                for r in rows {
                    let s=parts[r.solid],start=rising ? growth.starts[r.item]:nil
                    if shadow ? hypot(s.middle.x-shaded!.at.x,s.middle.z-shaded!.at.z)>shaded!.reach*1.5+s.radius:!scene.sees(s.middle,s.radius) {continue}
                    if let start {
                        var rise=level
                        rise.start=Float(start);rise.depth=depths[r.item] ?? 0;rise.course="wq".contains(scene.plan.items[r.item].kind) ? 1:0
                        set(rise)
                    }
                    e.drawPrimitives(type:.triangle,vertexStart:s.first,vertexCount:s.walls+(thin ? s.thin:0))
                    if start != nil {set(level)}
                }
            }
            e.setCullMode(shadow ? .none:.back)
            for b in blocks {
                guard let list=b.near ?? b.far else {continue}
                if shadow ? hypot(b.block.x-shaded!.at.x,b.block.z-shaded!.at.z)>shaded!.reach*1.5+500:!scene.sees(SIMD3(b.block.x,b.height,b.block.z),560) {continue}
                let births=rising ? (b.near==nil ? b.farBirths:b.nearBirths):nil
                e.setRenderPipelineState(births==nil ? p:home)
                if let births {e.setVertexBuffer(births,offset:0,index:3)}
                e.setVertexBuffer(list,offset:0,index:0)
                e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:list.length/Self.corner)
            }
            e.setRenderPipelineState(p)
        }
        func floor(_ e:MTLRenderCommandEncoder,shadow:Bool) {
            guard let p=pipeline(scene.plan.town==true && !shadow ? "cityMeadow":"cityGround",shadow:shadow) else {return}
            e.setRenderPipelineState(p)
            e.setCullMode(.none)
            e.setVertexBuffer(ground,offset:0,index:0)
            e.drawIndexedPrimitives(type:.triangle,indexCount:index.length/4,indexType:.uint32,indexBuffer:index,indexBufferOffset:0)
        }
        // Shadows are drawn again only when the view has moved to another part or scale.
        if stale {
            stale=false
            let below=MTLRenderPassDescriptor()
            below.depthAttachment.texture=shade
            below.depthAttachment.loadAction = .clear
            below.depthAttachment.storeAction = .store
            if let e=command.makeRenderCommandEncoder(descriptor:below) {
                e.setDepthStencilState(deep)
                e.setVertexBytes(&light,length:size,index:1)
                walls(e,shadow:true)
                floor(e,shadow:true)
                e.endEncoding()
            }
        }
        guard let e=command.makeRenderCommandEncoder(descriptor:pass) else {return}
        e.setFrontFacing(.counterClockwise)
        e.setDepthStencilState(deep)
        e.setVertexBytes(&light,length:size,index:1);e.setFragmentBytes(&light,length:size,index:1)
        for (i,t) in [shade,sheet ?? blank,close ?? blank,gardens ?? blank].enumerated() {e.setFragmentTexture(t,index:i)}
        walls(e,shadow:false)
        // The wide country and the disc have plain colours.
        e.setCullMode(.none)
        let wall=pipeline("cityWall"),field=scene.plan.fields==true ? pipeline("cityField"):wall
        for (plain,look) in [(river,wall),(country,field),(beyond,wall)] {
            guard let plain,let look else {continue}
            e.setRenderPipelineState(look)
            e.setVertexBuffer(plain,offset:0,index:0)
            e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:plain.length/Self.corner)
        }
        floor(e,shadow:false)
        if veil,let old,scene.veil>0,let p=pipeline("cityVeil") {
            var left=Float(scene.veil)
            e.setRenderPipelineState(p)
            e.setFragmentBytes(&left,length:4,index:0)
            e.setFragmentTexture(old,index:0)
            e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:3)
        }
        e.endEncoding()
    }
}
