import MetalKit
import SwiftUI

/// The 3 x 3 matrix, row by row, that takes the unit square to four corners: top left, top right, bottom right, bottom left.
enum Perspective {
    typealias Point=SIMD2<Double>
    static func toCorners(_ c:[Point])->[Double] {
        let d=c[0]-c[1]+c[2]-c[3],a=c[1].x-c[2].x,b=c[3].x-c[2].x,e=c[1].y-c[2].y,f=c[3].y-c[2].y,det=a*f-b*e
        let g=(d.x*f-b*d.y)/det,h=(a*d.y-d.x*e)/det
        return [c[1].x-c[0].x+g*c[1].x,c[3].x-c[0].x+h*c[3].x,c[0].x,c[1].y-c[0].y+g*c[1].y,c[3].y-c[0].y+h*c[3].y,c[0].y,g,h,1]
    }
    static func inverse(_ m:[Double])->[Double] {
        let (a,b,c,d,e,f)=(m[0],m[1],m[2],m[3],m[4],m[5]),(g,h,i)=(m[6],m[7],m[8])
        let A=e*i-f*h,B=f*g-d*i,C=d*h-e*g,det=a*A+b*B+c*C
        return [A,c*h-b*i,b*f-c*e,B,a*i-c*g,c*d-a*f,C,b*g-a*h,a*e-b*d].map { $0/det }
    }
    static func times(_ m:[Double],_ n:[Double])->[Double] {
        (0..<9).map { i in m[i-i%3]*n[i%3]+m[i-i%3+1]*n[i%3+3]+m[i-i%3+2]*n[i%3+6] }
    }
    static func applied(_ m:[Double],_ p:Point)->Point {
        let w=m[6]*p.x+m[7]*p.y+m[8]
        return Point((m[0]*p.x+m[1]*p.y+m[2])/w,(m[3]*p.x+m[4]*p.y+m[5])/w)
    }
}

/// What the studio looks like at one moment.
struct StudioShot {
    /// The painting on the stage in points, and 1 when only the painting is in sight.
    var corners:[SIMD2<Double>]=[]
    var close=0.0
    var move=SIMD2<Double>.zero
    var picture:MTLTexture?
}

struct StudioView: UIViewRepresentable {
    let scene:Atelier.Scene
    let folder:String
    let shot:StudioShot
    func makeUIView(context:Context)->StudioCanvas {StudioCanvas(scene,folder)}
    func updateUIView(_ view:StudioCanvas,context:Context) {view.shot=shot;view.setNeedsDisplay()}
}

final class StudioCanvas: MTKView {
    private struct Piece {
        var place=matrix_identity_float3x3
        var tone=SIMD3<Float>(1,1,1)
        var fall=SIMD2<Float>(1,1),size=SIMD2<Float>(1,1),shoulder=SIMD2<Float>.zero,elbow=SIMD2<Float>.zero,tip=SIMD2<Float>.zero,move=SIMD2<Float>.zero
        var width:Float=0,alpha:Float=1,masked:Float=0,pad:Float=0
    }
    private struct Pair:@unchecked Sendable {let room,front:MTLTexture?}
    var shot=StudioShot()
    private let studio:Atelier.Scene
    private let queue:MTLCommandQueue?
    private var pipeline:MTLRenderPipelineState?
    private var room,front:MTLTexture?

    init(_ scene:Atelier.Scene,_ folder:String) {
        studio=scene
        let device=MTLCreateSystemDefaultDevice()
        queue=device?.makeCommandQueue()
        super.init(frame:.zero,device:device)
        isPaused=true
        enableSetNeedsDisplay=true
        colorPixelFormat = .bgra8Unorm
        sampleCount=4
        clearColor=MTLClearColor(red:0.09,green:0.075,blue:0.063,alpha:1)
        isUserInteractionEnabled=false
        // The brush over it appears together with the picture.
        presentsWithTransaction=true
        guard let device,let library=device.makeDefaultLibrary() else {return}
        let d=MTLRenderPipelineDescriptor()
        d.vertexFunction=library.makeFunction(name:"studio::corner");d.fragmentFunction=library.makeFunction(name:"studio::paint")
        d.rasterSampleCount=4
        let c=d.colorAttachments[0]
        c?.pixelFormat = .bgra8Unorm
        c?.isBlendingEnabled=true
        c?.sourceRGBBlendFactor = .one;c?.sourceAlphaBlendFactor = .one
        c?.destinationRGBBlendFactor = .oneMinusSourceAlpha;c?.destinationAlphaBlendFactor = .oneMinusSourceAlpha
        pipeline=try? device.makeRenderPipelineState(descriptor:d)
        let flat=scene.quad==nil
        Task { [weak self] in
            let read=await Task.detached { Pair(room:Self.texture(folder+"room.webp",device),front:flat ? nil:Self.texture(folder+"front.webp",device)) }.value
            self?.room=read.room;self?.front=read.front
            self?.setNeedsDisplay()
        }
    }
    required init(coder:NSCoder) {fatalError("StudioCanvas is created in code")}

    nonisolated private static func texture(_ file:String,_ device:MTLDevice)->MTLTexture? {
        guard let image=Atelier.picture(file),let pixels=Pixels(image.width,image.height,image) else {return nil}
        let d=MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.rgba8Unorm,width:pixels.w,height:pixels.h,mipmapped:true)
        guard let texture=device.makeTexture(descriptor:d),let command=device.makeCommandQueue()?.makeCommandBuffer(),let blit=command.makeBlitCommandEncoder() else {return nil}
        pixels.fill(texture)
        blit.generateMipmaps(for:texture)
        blit.endEncoding()
        command.commit()
        command.waitUntilCompleted()
        return texture
    }
    override func draw(_ rect:CGRect) {
        guard let pipeline,let room,let picture=shot.picture,shot.corners.count==4,bounds.width>0,
              let pass=currentRenderPassDescriptor,let drawable=currentDrawable,let command=queue?.makeCommandBuffer(),let e=command.makeRenderCommandEncoder(descriptor:pass) else {return}
        e.setRenderPipelineState(pipeline)
        e.setFragmentTexture(front ?? room,index:1)
        let c=studio.canvas ?? [0,0,1,1],quad=studio.quad ?? [[c[0],c[1]],[c[0]+c[2],c[1]],[c[0]+c[2],c[1]+c[3]],[c[0],c[1]+c[3]]]
        let onStage=Perspective.toCorners(shot.corners),screen:[Double]=[2/Double(bounds.width),0,-1,0,-2/Double(bounds.height),1,0,0,1]
        let around=Perspective.times(onStage,Perspective.inverse(Perspective.toCorners(quad.map { SIMD2($0[0],$0[1]) })))
        let shot=shot,studio=studio
        func pair(_ v:[Double])->SIMD2<Float> {SIMD2(Float(v[0]),Float(v[1]))}
        func lay(_ texture:MTLTexture,_ place:[Double],_ change:(inout Piece)->Void) {
            let m=Perspective.times(screen,place).map(Float.init)
            var s=Piece()
            s.place=simd_float3x3(SIMD3(m[0],m[3],m[6]),SIMD3(m[1],m[4],m[7]),SIMD3(m[2],m[5],m[8]))
            change(&s)
            e.setVertexBytes(&s,length:MemoryLayout<Piece>.stride,index:0);e.setFragmentBytes(&s,length:MemoryLayout<Piece>.stride,index:0)
            e.setFragmentTexture(texture,index:0)
            e.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:56*56*6)
        }
        let there=Float(min(1,max(0,(0.62-shot.close)/0.4)))
        func bend(_ s:inout Piece) {
            s.size=pair(studio.size);s.alpha=there
            guard let arm=studio.arm else {return}
            s.shoulder=pair(arm.points[0]);s.elbow=pair(arm.points[1]);s.tip=pair(arm.points[2])
            s.move=SIMD2(Float(shot.move.x),Float(shot.move.y));s.width=Float(arm.width)
        }
        if there>0 {lay(room,around) {bend(&$0)}}
        lay(picture,onStage) { s in
            func dim(_ v:Double)->Float {Float(v+(1-v)*shot.close)}
            if let t=studio.tone {s.tone=SIMD3(dim(t[0]),dim(t[1]),dim(t[2]))}
            if let f=studio.fall {s.fall=SIMD2(dim(f[0]),dim(f[1]))}
        }
        // Whatever stands before the canvas.
        if there>0,front != nil {lay(room,around) {bend(&$0);$0.masked=1}}
        e.endEncoding()
        command.commit()
        command.waitUntilScheduled()
        drawable.present()
    }
}
