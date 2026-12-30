import MetalKit
import SwiftUI

/// The picture of a 3D sea battle. The shaders in Sea.metal come from the website.
struct SeaPicture: UIViewRepresentable {
    let scene:SeaScene
    let frame:Int
    func makeUIView(context:Context)->SeaCanvas {SeaCanvas()}
    func updateUIView(_ view:SeaCanvas,context:Context) {view.show(scene)}
}

/// A ship of the register on her stand.
struct StandPicture: UIViewRepresentable {
    let stand:ShipStand
    let frame:Int
    func makeUIView(context:Context)->SeaCanvas {SeaCanvas()}
    func updateUIView(_ view:SeaCanvas,context:Context) {view.show(stand)}
}

final class SeaCanvas: MTKView {
    private struct Mesh {let points,index:MTLBuffer;let count:Int}
    private struct Kit {let hull:Mesh;let rope:MTLBuffer?;let ropes:Int;let facts:MTLBuffer}
    private enum Blend {case none,over,light,ready,most}
    private var scene:SeaScene?
    private var stand:ShipStand?
    /// What belongs to the stand of a ship: her name plate, the shadow on the table and the meshes and pictures.
    private struct Booth {
        var meshes:[String:Mesh]=[:],pictures:[String:MTLTexture]=[:]
        var rope:MTLBuffer?
        var ropes=0,shaded=false
        /// The parts of an invention that can be used, see src/tv/invention.js.
        var loose:MTLBuffer?
        var plate:[Float]=[],table:[Float]=[]
    }
    private var booth:Booth?
    private var cast:MTLTexture?
    private var stock:[SeaScene.Berth:Kit]=[:]
    /// Steel ships that no battle has shown yet.
    private var plates:[SeaScene.Berth:SeaPlan.Kit]=[:]
    private var pipelines:[String:MTLRenderPipelineState]=[:]
    private var water,cloth,coast:Mesh?
    private var noise,sheet,shoal,marks,shade,blank:MTLTexture?
    private var rain:MTLBuffer?
    private var near,far,free:MTLDepthStencilState?
    private let queue:MTLCommandQueue?
    /// Pixels for each point. A slow device gets a smaller picture rather than a lower frame rate.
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
        isUserInteractionEnabled=false
        // The names over the ships appear together with the picture.
        presentsWithTransaction=true
        func depth(_ compare:MTLCompareFunction,_ write:Bool)->MTLDepthStencilState? {
            let d=MTLDepthStencilDescriptor()
            d.depthCompareFunction=compare
            d.isDepthWriteEnabled=write
            return device?.makeDepthStencilState(descriptor:d)
        }
        near=depth(.less,true);far=depth(.less,false);free=depth(.always,false)
        load()
    }
    required init(coder:NSCoder) {fatalError("SeaCanvas is created in code")}

    // Models and pictures -----------------------------------------------------------------

    /// Files that load() has read ahead.
    private var ahead:[String:Data]=[:]
    private func buffer(_ file:String)->MTLBuffer? {
        guard var data=ahead[file] ?? CollectionFiles.data(file) else {return nil}
        if file.hasSuffix(".hull") {data=Self.hull(data)}
        if file.hasSuffix(".index") {data=Self.steps(data)}
        return data.withUnsafeBytes { raw in raw.baseAddress.flatMap { device?.makeBuffer(bytes:$0,length:raw.count) } }
    }
    /// The corners of a hull, which scripts/tv-sea.mjs packs byte by byte: the first bytes of all corners, then the second ones.
    private static func hull(_ data:Data)->Data {
        let each=56,n=data.count/each
        var made=Data(count:data.count)
        made.withUnsafeMutableBytes { (to:UnsafeMutableRawBufferPointer) in
            data.withUnsafeBytes { from in
                for k in 0..<each {for i in 0..<n {to[i*each+k]=from[k*n+i]}}
            }
        }
        return made
    }
    /// An index, packed as the distance from the one before.
    private static func steps(_ data:Data)->Data {
        var made=data
        made.withUnsafeMutableBytes { (raw:UnsafeMutableRawBufferPointer) in
            let list=raw.bindMemory(to:Int32.self)
            var last:Int32=0
            for i in list.indices {last&+=list[i];list[i]=last}
        }
        return made
    }
    private func buffer(data:Data)->MTLBuffer? {data.withUnsafeBytes { raw in raw.baseAddress.flatMap { device?.makeBuffer(bytes:$0,length:raw.count) } }}
    private func buffer<T>(_ values:[T])->MTLBuffer? {
        values.isEmpty ? nil:values.withUnsafeBytes { device?.makeBuffer(bytes:$0.baseAddress!,length:$0.count) }
    }
    private func mesh(_ points:String,_ index:String)->Mesh? {
        guard let p=buffer(points),let i=buffer(index) else {return nil}
        return Mesh(points:p,index:i,count:i.length/4)
    }
    private func picture(_ file:String,_ w:Int,_ h:Int,_ format:MTLPixelFormat = .rgba8Unorm,flipped:Bool=false)->MTLTexture? {
        guard var data=ahead[file] ?? CollectionFiles.data(file),data.count==4*w*h else {return nil}
        if flipped {
            var turned=Data(capacity:data.count)
            for y in (0..<h).reversed() {turned.append(data[4*w*y..<4*w*(y+1)])}
            data=turned
        }
        return texture(data,w,h,format)
    }
    private func texture(_ data:Data,_ w:Int,_ h:Int,_ format:MTLPixelFormat = .rgba8Unorm)->MTLTexture? {
        let d=MTLTextureDescriptor.texture2DDescriptor(pixelFormat:format,width:w,height:h,mipmapped:w>1)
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
    private func target(_ size:Int,_ format:MTLPixelFormat)->MTLTexture? {
        let d=MTLTextureDescriptor.texture2DDescriptor(pixelFormat:format,width:size,height:size,mipmapped:false)
        d.storageMode = .private
        d.usage=[.shaderRead,.renderTarget]
        return device?.makeTexture(descriptor:d)
    }
    private func load() {
        guard let kits:SeaPlan.Kits=CollectionFiles.read("sea/kits") else {return}
        var files=["water.mesh","water.index","flag.mesh","flag.index","noise.rgba","flags.rgba"]
        for k in kits.kits where k.steel != true && k.own != true {files+=[".hull",".index",".rope"].map { k.name+String(k.detail)+$0 }}
        ahead=CollectionFiles.data(files.map { "sea/"+$0 })
        defer {ahead=[:]}
        for k in kits.kits {
            let berth=SeaScene.Berth(name:k.name,detail:k.detail,steel:k.steel==true)
            if k.steel==true || k.own==true {plates[berth]=k} else {stock[berth]=made(k)}
        }
        water=mesh("sea/water.mesh","sea/water.index")
        cloth=mesh("sea/flag.mesh","sea/flag.index")
        noise=picture("sea/noise.rgba",kits.noise,kits.noise)
        // The web reads this picture from its lower edge.
        sheet=picture("sea/flags.rgba",kits.flags[0],kits.flags[1],.rgba8Unorm_srgb,flipped:true)
        blank=texture(Data(count:4),1,1)
        marks=target(1024,.rgba8Unorm)
        shade=target(2048,.depth32Float)
        rain=buffer((0..<1400).flatMap { _ in
            let p=(0..<3).map { _ in Float.random(in:0..<1) }
            return p+[0]+p+[1]
        })
    }
    private func made(_ k:SeaPlan.Kit)->Kit? {
        let file="sea/"+k.name+String(k.detail),rope=buffer(file+".rope"),steel=k.steel==true
        var facts:[Float]=steel ? [Float](repeating:0,count:25)+[Float(k.length),0,0,Float(k.top ?? 0)]:[]
        if !steel {
            for i in 0..<5 {facts+=k.pivots[3*i..<3*i+3].map(Float.init)+[0]}
            facts+=k.ports.map(Float.init)+[k.length,k.waist,k.upper,0].map(Float.init)
        }
        // Pitch, then pad to the next float4 boundary for the two steel hull vectors.
        facts+=[Float(k.pitch ?? 3.5),0,0]
        for v in [k.deckBreaks ?? .zero,k.scuttles ?? .zero] {facts+=[v.x,v.y,v.z,v.w]}
        guard let hull=mesh(file+".hull",file+".index"),let list=buffer(facts) else {return nil}
        return Kit(hull:hull,rope:rope,ropes:(rope?.length ?? 0)/(steel ? 16:20),facts:list)
    }
    /// The model of a ship. Those of steel and those with their own measurements are many, so each is read when it is first seen.
    private func kit(_ berth:SeaScene.Berth)->Kit? {
        var whole=berth
        whole.half=false
        if let ready=stock[whole] {return ready}
        guard let k=plates.removeValue(forKey:whole),let ready=made(k) else {return nil}
        stock[whole]=ready
        return ready
    }
    private func pipeline(_ name:String,_ blend:Blend = .none,_ colour:MTLPixelFormat = .bgra8Unorm,ink:Bool=true,depth:Bool=true,samples:Int=4)->MTLRenderPipelineState? {
        let key="\(name) \(blend)"+(ink ? "":"-shadow")
        if let ready=pipelines[key] {return ready}
        guard let device,let library=device.makeDefaultLibrary() else {return nil}
        let d=MTLRenderPipelineDescriptor()
        d.vertexFunction=library.makeFunction(name:"sea::\(name)::\(name)Vertex")
        if ink {
            d.fragmentFunction=library.makeFunction(name:"sea::\(name)::\(name)Ink")
            let c=d.colorAttachments[0]!
            c.pixelFormat=colour
            if blend != .none {
                c.isBlendingEnabled=true
                let from:MTLBlendFactor=blend == .over || blend == .light ? .sourceAlpha:.one,to:MTLBlendFactor=blend == .light || blend == .most ? .one:.oneMinusSourceAlpha
                c.sourceRGBBlendFactor=from;c.sourceAlphaBlendFactor=blend == .most ? .one:.zero
                c.destinationRGBBlendFactor=to;c.destinationAlphaBlendFactor = .one
                if blend == .most {c.rgbBlendOperation = .max;c.alphaBlendOperation = .max}
            }
        }
        if depth {d.depthAttachmentPixelFormat = .depth32Float}
        d.rasterSampleCount=samples
        pipelines[key]=try? device.makeRenderPipelineState(descriptor:d)
        return pipelines[key]
    }

    // Drawing ----------------------------------------------------------------------------------

    func show(_ next:ShipStand) {
        if stand !== next {stand=next;booth=nil}
        if booth==nil || next.added != nil,let parts=next.parts {
            var made=booth ?? Booth()
            let new=booth==nil ? parts:next.added ?? parts
            made.shaded=false
            next.added=nil
            for (name,part) in new.meshes where name != "live" {
                guard let points=buffer(data:part.points) else {continue}
                if let index=part.index,let list=buffer(data:index) {made.meshes[name]=Mesh(points:points,index:list,count:index.count/4)}
                else if parts.facts?.items != nil || parts.facts?.skin != nil {if name=="ship" {made.loose=points}}
                else {made.rope=points;made.ropes=part.points.count/24}
            }
            for (name,image) in new.pictures {made.pictures[name]=texture(image)}
            // Both pictures of the ground lie flat or upright, with the place in the picture beside each corner.
            if let f=parts.facts {
                let p=f.plate,x=Float(p[0]),y=Float(p[1]),z=Float(p[2]),a=Float(p[3]/2),b=Float(p[4]/2)
                made.plate=[x-a,y-b,z,0,0,x+a,y-b,z,1,0,x+a,y+b,z,1,1,x-a,y-b,z,0,0,x+a,y+b,z,1,1,x-a,y+b,z,0,1]
                let c=Float(f.long*0.71),d=Float(f.wide),h=Float(-f.sea-f.high)
                made.table=[x-c,h,d,0,0,x+c,h,d,1,0,x+c,h,-d,1,1,x-c,h,d,0,0,x+c,h,-d,1,1,x-c,h,-d,0,1]
            }
            booth=made
        }
        // Sheets of an invention that were painted anew
        for (name,image) in next.fresh {booth?.pictures[name]=texture(image)}
        next.fresh=[:]
        next.stage=bounds.size
        fit()
        setNeedsDisplay()
    }
    /// The parts of an invention, each with the numbers that src/tv/invention.js gives for it: three rows of its place, colour and light.
    private func parts(_ e:MTLRenderCommandEncoder,_ stand:ShipStand,_ booth:Booth,_ items:[StandParts.Facts.Item],_ rank:Int?) {
        guard let loose=booth.loose,stand.live.count>=items.count*20+8 else {return}
        e.setVertexBuffer(loose,offset:0,index:0)
        let lamp=Array(stand.live[(items.count*20)..<(items.count*20+8)])
        for (i,item) in items.enumerated() where rank.map({ $0==item.rank }) ?? (item.rank==0) {
            let own=stand.live[i*20..<i*20+20]
            guard own[own.startIndex+15]>0 else {continue}
            if rank != nil,let picture=item.picture {e.setFragmentTexture(booth.pictures[picture] ?? blank,index:5)}
            e.setVertexBytes(Array(own)+lamp,length:112,index:1)
            e.drawPrimitives(type:.triangle,vertexStart:item.from,vertexCount:item.count)
        }
    }
    /// An animal, whose corners follow up to three bones, or the parts of a body. Clear ones come last.
    private func skin(_ e:MTLRenderCommandEncoder,_ stand:ShipStand,_ booth:Booth,_ parts:[StandParts.Facts.Skin],clear:Bool) {
        guard !stand.live.isEmpty,let bones=buffer(stand.live) else {return}
        e.setVertexBuffer(bones,offset:0,index:1)
        var last=""
        for part in parts where stand.live.count>=part.row*20+20 && stand.live[part.row*20+15]>=0 && (stand.live[part.row*20+19]<0.95)==clear {
            let name=part.mesh ?? "skin"
            guard let mesh=booth.meshes[name] else {continue}
            if name != last {e.setVertexBuffer(mesh.points,offset:0,index:0);last=name}
            e.setVertexBufferOffset(80*part.row,index:1)
            e.drawIndexedPrimitives(type:.triangle,indexCount:part.count==0 ? mesh.count:part.count,indexType:.uint32,indexBuffer:mesh.index,indexBufferOffset:4*part.from)
        }
    }
    /// A picture whose rows run upwards, as the shaders of the web read it.
    private func texture(_ image:CGImage)->MTLTexture? {
        let w=image.width,h=image.height
        guard let space=CGColorSpace(name:CGColorSpace.sRGB),let ctx=CGContext(data:nil,width:w,height:h,bitsPerComponent:8,bytesPerRow:4*w,space:space,bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue) else {return nil}
        ctx.translateBy(x:0,y:Double(h));ctx.scaleBy(x:1,y:-1)
        ctx.draw(image,in:CGRect(x:0,y:0,width:w,height:h))
        return ctx.data.flatMap { texture(Data(bytes:$0,count:4*w*h),w,h,.rgba8Unorm_srgb) }
    }
    private func draw(_ stand:ShipStand,_ booth:Booth,_ facts:StandParts.Facts) {
        guard let pass=currentRenderPassDescriptor,let drawable=currentDrawable,let command=queue?.makeCommandBuffer() else {return}
        var light=stand.light
        if stand.night {light.sunColour*=0.03;light.zenith*=0.05;light.horizon*=0.05;light.rain=1}
        func set(_ e:MTLRenderCommandEncoder,_ view:simd_float4x4,scale:Double=1) {
            var view=view
            light.scale=Float(scale);light.span=Float(facts.length)
            light.hull=SIMD4(Float(facts.length),Float(facts.beam),stand.passage,facts.dry ? 0:1+stand.way)
            let length=MemoryLayout<SeaLight>.stride
            e.setVertexBytes(&light,length:length,index:2);e.setFragmentBytes(&light,length:length,index:2)
            e.setVertexBytes(&view,length:64,index:4)
        }
        let spec=stand.spec,berth=spec.model.map { SeaScene.Berth(name:$0,detail:2,steel:spec.steel==true) },kit=berth.flatMap { kit($0) }
        let items=facts.items,hull=booth.meshes["ship"] ?? kit?.hull,name=facts.skin != nil ? "skin":items != nil ? "used":kit==nil ? "stand":spec.steel==true ? "steel":"hull",guns=stand.guns,ranges=stand.ranges
        var row=(spec.row ?? []).map(Float.init)
        if spec.steel==true,let guns,row.count>9 {row[8]=Float(guns.aim);row[9]=Float(guns.trained)}
        func ship(_ e:MTLRenderCommandEncoder,_ view:simd_float4x4,ink:Bool=true) {
            if let items {parts(e,stand,booth,items,ink ? 0:nil);return}
            if let own=facts.skin {skin(e,stand,booth,own,clear:false);return}
            guard let hull else {return}
            e.setVertexBuffer(hull.points,offset:0,index:0)
            if let kit {
                e.setVertexBytes(row,length:4*row.count,index:1)
                e.setVertexBuffer(kit.facts,offset:0,index:3)
            }
            if ranges.isEmpty {
                e.drawIndexedPrimitives(type:.triangle,indexCount:hull.count,indexType:.uint32,indexBuffer:hull.index,indexBufferOffset:0,instanceCount:1)
                return
            }
            // Barrels, wheels, rockets and propellers have places of their own.
            for part in ranges where part.count>0 {
                var place=view*part.place
                e.setVertexBytes(&place,length:64,index:4)
                e.drawIndexedPrimitives(type:.triangle,indexCount:part.count,indexType:.uint32,indexBuffer:hull.index,indexBufferOffset:4*part.from,instanceCount:1)
            }
            var view=view
            e.setVertexBytes(&view,length:64,index:4)
        }
        // While she stands still, her shadow is drawn once.
        if self.booth?.shaded != true || guns?.moved==true || stand.moved {
            stand.moved=false
            if cast==nil {cast=target(4096,.depth32Float)}
            let below=MTLRenderPassDescriptor()
            below.depthAttachment.texture=cast
            below.depthAttachment.loadAction = .clear
            below.depthAttachment.storeAction = .store
            if let p=pipeline(name,ink:false,samples:1),let e=command.makeRenderCommandEncoder(descriptor:below) {
                e.setDepthStencilState(near)
                e.setRenderPipelineState(p)
                set(e,stand.shadowView)
                ship(e,stand.shadowView,ink:false)
                e.endEncoding()
                self.booth?.shaded=guns?.moved != true
            }
        }
        guard let e=command.makeRenderCommandEncoder(descriptor:pass) else {return}
        let view=light.projection*light.view,scale=min(2.4,max(0.16,facts.length/34))
        e.setFrontFacing(.counterClockwise)
        set(e,view,scale:scale)
        for (i,t) in [noise,cast,marks,blank,sheet,booth.pictures["side"] ?? blank,booth.pictures["cloth"] ?? blank].enumerated() {e.setFragmentTexture(t,index:i)}
        func flat(_ name:String,_ corners:[Float],_ size:Int,_ blend:Blend = .none) {
            guard !corners.isEmpty,let p=pipeline(name,blend) else {return}
            e.setRenderPipelineState(p)
            e.setVertexBytes(corners,length:4*corners.count,index:0)
            e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:corners.count/size)
        }
        e.setDepthStencilState(free)
        flat("ground",Self.corners,3)
        flat("shadow",booth.table,5,.over)
        e.setDepthStencilState(near)
        let fixedView=light.view
        let movingView=view*stand.shipMotion
        if stand.way>0 {
            light.view=fixedView*stand.shipMotion
            set(e,movingView,scale:scale)
        }
        if let p=pipeline(name) {
            e.setRenderPipelineState(p)
            if let kit {e.setFragmentBuffer(kit.facts,offset:0,index:3)}
            ship(e,movingView)
        }
        if let rope=booth.rope ?? kit?.rope,let p=pipeline(kit==nil ? "line":spec.steel==true ? "stay":"rope") {
            e.setRenderPipelineState(p)
            e.setVertexBuffer(rope,offset:0,index:0)
            e.drawPrimitives(type:.line,vertexStart:0,vertexCount:kit?.ropes ?? booth.ropes)
        }
        let flags=(spec.flags ?? []).flatMap { $0.map(Float.init) }
        if let cloth,!flags.isEmpty,let p=pipeline("flag") {
            e.setRenderPipelineState(p)
            e.setVertexBuffer(cloth.points,offset:0,index:0)
            e.setVertexBytes(flags,length:4*flags.count,index:1)
            e.drawIndexedPrimitives(type:.triangle,indexCount:cloth.count,indexType:.uint32,indexBuffer:cloth.index,indexBufferOffset:0,instanceCount:flags.count/6)
        }
        light.view=fixedView
        set(e,view,scale:facts.length/22)
        for part in ["stand","water"] {
            guard let mesh=booth.meshes[part],let p=pipeline(part=="water" ? "resin":part) else {continue}
            e.setRenderPipelineState(p)
            e.setVertexBuffer(mesh.points,offset:0,index:0)
            e.drawIndexedPrimitives(type:.triangle,indexCount:mesh.count,indexType:.uint32,indexBuffer:mesh.index,indexBufferOffset:0)
        }
        e.setFragmentTexture(booth.pictures["plate"] ?? blank,index:5)
        flat("card",booth.plate,5)
        // The panes of a car come after all that is seen through them.
        if let glass=facts.glass,let hull,let p=pipeline("pane",.over) {
            set(e,view,scale:scale)
            e.setFragmentTexture(booth.pictures["side"] ?? blank,index:5)
            e.setDepthStencilState(far)
            e.setRenderPipelineState(p)
            e.setVertexBuffer(hull.points,offset:0,index:0)
            e.drawIndexedPrimitives(type:.triangle,indexCount:glass.count,indexType:.uint32,indexBuffer:hull.index,indexBufferOffset:4*glass.from,instanceCount:1)
        }
        if let own=facts.skin,own.count>1,let p=pipeline("skin",.over) {
            set(e,view,scale:scale)
            e.setDepthStencilState(far)
            e.setRenderPipelineState(p)
            skin(e,stand,booth,own,clear:true)
        }
        // What shines, glass and halos of an invention, one after the other
        if let items {
            set(e,view,scale:scale)
            e.setDepthStencilState(far)
            for (rank,blend) in [(1,Blend.ready),(2,.over),(3,.ready)] where items.contains(where:{ $0.rank==rank }) {
                guard let p=pipeline("used",blend) else {continue}
                e.setRenderPipelineState(p)
                parts(e,stand,booth,items,rank)
            }
        }
        if let guns,guns.busy,let each=buffer(guns.smoke),let p=pipeline("cloud",.ready) {
            if stand.way>0 {light.view=fixedView*stand.shipMotion;set(e,movingView,scale:scale)}
            e.setDepthStencilState(far)
            e.setRenderPipelineState(p)
            e.setVertexBytes(Self.corners,length:4*Self.corners.count,index:0)
            e.setVertexBuffer(each,offset:0,index:1)
            e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:6,instanceCount:StandGuns.puffs)
        }
        e.endEncoding()
        command.commit()
        command.waitUntilScheduled()
        drawable.present()
    }

    func show(_ next:SeaScene) {
        if scene !== next {
            scene=next
            let file="battle-"+next.id
            coast=next.plan.coast ? mesh(file+".coast",file+".coastindex"):nil
            shoal=next.plan.shoal.count==2 ? picture(file+".shoal",next.plan.shoal[0],next.plan.shoal[1]):nil
        }
        next.stage=bounds.size
        fit()
        setNeedsDisplay()
    }
    /// Sets the size of the picture by the pace of the last ones.
    private func fit() {
        let now=CACurrentMediaTime()
        if last>0 {slow=slow*0.95+min(0.1,now-last)*0.05}
        last=now
        if slow>0.034,ratio>0.9 {ratio=max(0.9,ratio*0.8);slow=1.0/60}
        let k=min(ratio,Double(contentScaleFactor)),size=CGSize(width:(bounds.width*k).rounded(),height:(bounds.height*k).rounded())
        if size.width>0,size.height>0,drawableSize != size {drawableSize=size}
    }

    private static let corners:[Float]=[-1,-1,0,1,-1,0,1,1,0,-1,-1,0,1,1,0,-1,1,0]
    /// The beam of a searchlight along z, from the lamp to a circle of radius 1.
    private static let cone:[Float]=(0..<24).flatMap { i in
        func edge(_ i:Int,_ r:Float,_ z:Float)->[Float] {let turn=Float(i)*Float.pi/12;return [r*cos(turn),r*sin(turn),z]}
        let a=edge(i,0.06,0),b=edge(i,1,1),c=edge(i+1,0.06,0),d=edge(i+1,1,1)
        return [a,b,c,c,b,d].flatMap { $0 }
    }
    private static let box:[Float]=[(0,1),(0,-1),(1,1),(1,-1),(2,1),(2,-1)].flatMap { axis,sign in
        [(-1,-1),(1,-1),(1,1),(-1,-1),(1,1),(-1,1)].flatMap { a,b in
            var p=[Float](repeating:0,count:3)
            p[axis]=Float(sign);p[(axis+1)%3]=Float(a);p[(axis+2)%3]=Float(b)
            return p
        }
    }

    override func draw(_ rect:CGRect) {
        if let stand {
            if let booth,let facts=stand.parts?.facts,bounds.width>0,drawableSize.width>0 {draw(stand,booth,facts)}
            return
        }
        guard let scene,let water,let cloth,let marks,let shade,bounds.width>0,drawableSize.width>0,
              let pass=currentRenderPassDescriptor,let drawable=currentDrawable,let command=queue?.makeCommandBuffer() else {return}
        var light=scene.light
        let length=MemoryLayout<SeaLight>.stride
        func set(_ e:MTLRenderCommandEncoder,_ view:simd_float4x4) {
            var view=view
            e.setVertexBytes(&light,length:length,index:2);e.setFragmentBytes(&light,length:length,index:2)
            e.setVertexBytes(&view,length:64,index:4)
        }
        // Foam and dark water around the hulls, seen from above
        let above=MTLRenderPassDescriptor()
        above.colorAttachments[0].texture=marks
        above.colorAttachments[0].loadAction = .clear
        above.colorAttachments[0].storeAction = .store
        if let e=command.makeRenderCommandEncoder(descriptor:above) {
            if let each=buffer(scene.wakes),let p=pipeline("wake",.most,.rgba8Unorm,depth:false,samples:1) {
                e.setRenderPipelineState(p)
                set(e,light.view)
                e.setVertexBytes(Self.corners,length:4*Self.corners.count,index:0)
                e.setVertexBuffer(each,offset:0,index:1)
                e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:6,instanceCount:scene.wakes.count/8)
            }
            e.endEncoding()
        }
        let berths=scene.berths.compactMap { berth,rows -> (SeaScene.Berth,Kit,MTLBuffer,Int)? in
            guard let kit=kit(berth),let each=buffer(rows) else {return nil}
            return (berth,kit,each,rows.count/berth.numbers)
        }
        func hulls(_ e:MTLRenderCommandEncoder,steel:Bool,shadow:Bool) {
            for (berth,kit,each,n) in berths where berth.steel==steel && (!shadow || berth.detail>0 && !berth.half) {
                e.setVertexBuffer(kit.hull.points,offset:0,index:0)
                e.setVertexBuffer(each,offset:0,index:1)
                e.setVertexBuffer(kit.facts,offset:0,index:3)
                if !shadow {e.setFragmentBuffer(kit.facts,offset:0,index:3)}
                e.drawIndexedPrimitives(type:.triangle,indexCount:kit.hull.count,indexType:.uint32,indexBuffer:kit.hull.index,indexBufferOffset:0,instanceCount:n)
            }
        }
        let below=MTLRenderPassDescriptor()
        below.depthAttachment.texture=shade
        below.depthAttachment.loadAction = .clear
        below.depthAttachment.storeAction = .store
        if let view=scene.shadowView,let e=command.makeRenderCommandEncoder(descriptor:below) {
            e.setDepthStencilState(near)
            set(e,view)
            for steel in [false,true] where berths.contains(where:{ $0.0.steel==steel }) {
                guard let p=pipeline(steel ? "steel":"hull",ink:false,samples:1) else {continue}
                e.setRenderPipelineState(p)
                hulls(e,steel:steel,shadow:true)
            }
            e.endEncoding()
        }

        guard let e=command.makeRenderCommandEncoder(descriptor:pass) else {return}
        e.setFrontFacing(.counterClockwise)
        e.setDepthStencilState(near)
        set(e,light.projection*light.view)
        for (i,t) in [noise,shade,marks,shoal ?? blank,sheet].enumerated() {e.setFragmentTexture(t,index:i)}
        for steel in [false,true] where berths.contains(where:{ $0.0.steel==steel }) {
            guard let p=pipeline(steel ? "steel":"hull"),let lines=pipeline(steel ? "stay":"rope") else {continue}
            e.setRenderPipelineState(p)
            hulls(e,steel:steel,shadow:false)
            e.setRenderPipelineState(lines)
            for (berth,kit,each,n) in berths where berth.steel==steel {
                guard let rope=kit.rope else {continue}
                e.setVertexBuffer(rope,offset:0,index:0)
                e.setVertexBuffer(each,offset:0,index:1)
                e.setVertexBuffer(kit.facts,offset:0,index:3);e.setFragmentBuffer(kit.facts,offset:0,index:3)
                e.drawPrimitives(type:.line,vertexStart:0,vertexCount:kit.ropes,instanceCount:n)
            }
        }
        func solid(_ name:String,_ mesh:Mesh,_ each:MTLBuffer?=nil,_ n:Int=1) {
            guard let p=pipeline(name) else {return}
            e.setRenderPipelineState(p)
            e.setVertexBuffer(mesh.points,offset:0,index:0)
            if let each {e.setVertexBuffer(each,offset:0,index:1)}
            e.drawIndexedPrimitives(type:.triangle,indexCount:mesh.count,indexType:.uint32,indexBuffer:mesh.index,indexBufferOffset:0,instanceCount:n)
        }
        if let coast {solid("coast",coast)}
        if let each=buffer(scene.flags) {solid("flag",cloth,each,scene.flags.count/6)}
        solid("water",water)
        e.setDepthStencilState(far)
        if let p=pipeline("sky") {
            e.setRenderPipelineState(p)
            e.setVertexBytes(Self.box,length:4*Self.box.count,index:0)
            e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:36)
        }
        if let each=buffer(scene.smoke),let p=pipeline("smoke",.ready) {
            e.setRenderPipelineState(p)
            e.setVertexBytes(Self.corners,length:4*Self.corners.count,index:0)
            e.setVertexBuffer(each,offset:0,index:1)
            e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:6,instanceCount:scene.puffs)
        }
        if let each=buffer(scene.arrows),let p=pipeline("arrow") {
            e.setRenderPipelineState(p)
            e.setVertexBytes([Float(0),1],length:8,index:0)
            e.setVertexBuffer(each,offset:0,index:1)
            e.drawPrimitives(type:.line,vertexStart:0,vertexCount:2,instanceCount:scene.arrows.count/8)
        }
        if let each=buffer(scene.beams),let p=pipeline("beam",.light) {
            e.setRenderPipelineState(p)
            e.setVertexBytes(Self.cone,length:4*Self.cone.count,index:0)
            e.setVertexBuffer(each,offset:0,index:1)
            e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:Self.cone.count/3,instanceCount:scene.beams.count/8)
        }
        if let dots=buffer(scene.lanterns),let p=pipeline("lantern",.light) {
            e.setRenderPipelineState(p)
            e.setVertexBuffer(dots,offset:0,index:0)
            e.drawPrimitives(type:.point,vertexStart:0,vertexCount:scene.lanterns.count/4)
        }
        if light.rain>0.02,let p=pipeline("rain",.over) {
            e.setRenderPipelineState(p)
            e.setVertexBuffer(rain,offset:0,index:0)
            e.drawPrimitives(type:.line,vertexStart:0,vertexCount:2800)
        }
        e.endEncoding()
        command.commit()
        command.waitUntilScheduled()
        drawable.present()
    }
}
