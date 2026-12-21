import SwiftUI
import MetalKit

// One normalized elevation grid drives both the Metal mesh and its SwiftUI pins.
final class Elevation: Sendable {
    struct Grid: Decodable { let nx,ny:Int; let rise:Double }
    let grid:Grid
    let bytes:Data
    init?(_ name:String,_ grid:Grid) {
        guard let data=try? Data(contentsOf:CollectionFiles.url(name+".gray")),
              data.count==grid.nx*grid.ny else {return nil}
        self.grid=grid
        bytes=data
    }
    private init(grid:Grid,data:Data){self.grid=grid;self.bytes=data}
    static let globe:Elevation? = {
        guard let image=UIImage(contentsOfFile:CollectionFiles.url("earth-height.png").path)?.cgImage else {return nil}
        let w=image.width,h=image.height
        var data=Data(count:w*h)
        let ok=data.withUnsafeMutableBytes { raw -> Bool in
            guard let context=CGContext(data:raw.baseAddress,width:w,height:h,bitsPerComponent:8,bytesPerRow:w,space:CGColorSpaceCreateDeviceGray(),bitmapInfo:0) else {return false}
            context.draw(image,in:CGRect(x:0,y:0,width:w,height:h))
            return true
        }
        // 32 metres per level, with gentle exaggeration for the TV screen.
        return ok ? Elevation(grid:Grid(nx:w,ny:h,rise:3*8160/6371000),data:data):nil
    }()
    static let waterloo:Elevation? = {
        guard let grid:Grid=CollectionFiles.read("battleGrid") else {return nil}
        return Elevation("waterloo",grid)
    }()
    func height(_ u:Double,_ v:Double)->Double {
        let x=min(1,max(0,u))*Double(grid.nx-1),y=min(1,max(0,v))*Double(grid.ny-1)
        let a=Int(x),b=min(a+1,grid.nx-1),row=Int(y),dx=x-Double(a),dy=y-Double(row)
        func sample(_ j:Int)->Double {
            let k=j*grid.nx
            return Double(bytes[k+a])*(1-dx)+Double(bytes[k+b])*dx
        }
        return (sample(row)*(1-dy)+sample(min(row+1,grid.ny-1))*dy)/255
    }
}

struct TerrainCamera: Equatable {
    var center=CGPoint(x:0.5,y:0.5)
    var aspect=1.0
    var zoom=1.0
    var pitch=0.60
    var yaw=0.0
    var globe=false
    var chart=0

    func scale(_ size:CGSize)->Double {
        if globe {return min(size.width,size.height)*0.46*zoom}
        let w=aspect*abs(cos(yaw))+abs(sin(yaw))
        let h=(abs(cos(yaw))+aspect*abs(sin(yaw)))*cos(pitch)+0.13
        return min(size.width/w,size.height/h)*zoom
    }
    func project(_ u:Double,_ v:Double,in size:CGSize,on dem:Elevation)->CGPoint {
        let x=(u-center.x)*aspect,y=v-center.y
        let z=(dem.height(u,v)-dem.height(center.x,center.y))*dem.grid.rise
        let k=scale(size)
        return CGPoint(x:size.width/2+k*(x*cos(yaw)-y*sin(yaw)),
                       y:size.height/2+k*((x*sin(yaw)+y*cos(yaw))*cos(pitch)-z*sin(pitch)))
    }
}

struct TerrainModel:UIViewRepresentable {
    let image:UIImage
    let dem:Elevation
    let camera:TerrainCamera

    func makeUIView(context:Context)->MeshView {MeshView(frame:.zero,device:MTLCreateSystemDefaultDevice())}
    func updateUIView(_ view:MeshView,context:Context){view.update(self)}
}

final class MeshView: MTKView {
    private var model:TerrainModel?
    private var ink:MTLTexture?, heights:MTLTexture?
    private lazy var polarRelief:MTLTexture? = {
        guard let file=Bundle.main.url(forResource:"earth-relief",withExtension:"webp"),
              let source=CGImageSourceCreateWithURL(file as CFURL,nil),
              let image=CGImageSourceCreateThumbnailAtIndex(source,0,[
                kCGImageSourceCreateThumbnailFromImageAlways:true,
                kCGImageSourceThumbnailMaxPixelSize:2048
              ] as CFDictionary) else {return nil}
        return texture(image)
    }()
    private lazy var queue=device?.makeCommandQueue()
    private lazy var depth:MTLDepthStencilState? = {
        let d=MTLDepthStencilDescriptor()
        d.depthCompareFunction = .less
        d.isDepthWriteEnabled=true
        return device?.makeDepthStencilState(descriptor:d)
    }()
    private lazy var pipeline:MTLRenderPipelineState? = {
        guard let device,let library=device.makeDefaultLibrary() else {return nil}
        let d=MTLRenderPipelineDescriptor()
        d.vertexFunction=library.makeFunction(name:"terrainVertex")
        d.fragmentFunction=library.makeFunction(name:"terrainInk")
        d.colorAttachments[0].pixelFormat=colorPixelFormat
        d.depthAttachmentPixelFormat=depthStencilPixelFormat
        return try? device.makeRenderPipelineState(descriptor:d)
    }()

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

    func update(_ next:TerrainModel) {
        guard let device else {return}
        if model==nil {
            isPaused=true
            enableSetNeedsDisplay=true
            isOpaque=false
            backgroundColor = .clear
            clearColor=MTLClearColorMake(0,0,0,0)
            depthStencilPixelFormat = .depth32Float
            isUserInteractionEnabled=false
        }
        if model?.dem !== next.dem {
            let grid=next.dem.grid
            let desc=MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.r8Unorm,width:grid.nx,height:grid.ny,mipmapped:false)
            desc.usage = .shaderRead
            desc.storageMode = .shared
            heights=device.makeTexture(descriptor:desc)
            next.dem.bytes.withUnsafeBytes { buf in
                if let p=buf.baseAddress {
                    heights?.replace(region:MTLRegionMake2D(0,0,grid.nx,grid.ny),mipmapLevel:0,withBytes:p,bytesPerRow:grid.nx)
                }
            }
        }
        if model?.image !== next.image,let cg=next.image.cgImage {
            ink=texture(cg)
        } else if model?.camera==next.camera && model?.dem===next.dem {return}
        model=next
        setNeedsDisplay()
    }

    override func draw(_ rect:CGRect) {
        let size=bounds.size
        guard size.width>0,size.height>0,let model,let ink,let heights,let pipeline,let depth,
              let pass=currentRenderPassDescriptor,let drawable=currentDrawable,
              let command=queue?.makeCommandBuffer(),let encoder=command.makeRenderCommandEncoder(descriptor:pass) else {return}
        let c=model.camera,grid=model.dem.grid,k=c.scale(size)
        let cols=min(grid.nx-1,720),rows=min(grid.ny-1,c.globe ? 360:720)
        let reference=c.globe ? 0:model.dem.height(c.center.x,c.center.y)
        var uniforms=(SIMD4<Float>(Float(cols),Float(rows),Float(2*k/size.width),Float(2*k/size.height)),
                      SIMD4<Float>(Float(c.center.x),Float(c.center.y),Float(c.aspect),Float(grid.rise)),
                      SIMD4<Float>(Float(c.pitch),Float(c.yaw),Float(reference),c.globe ? Float(1+c.chart):0))
        encoder.setRenderPipelineState(pipeline)
        encoder.setDepthStencilState(depth)
        encoder.setVertexBytes(&uniforms,length:MemoryLayout.size(ofValue:uniforms),index:0)
        encoder.setVertexTexture(heights,index:0)
        encoder.setFragmentTexture(ink,index:0)
        encoder.setFragmentTexture(c.globe && c.chart>0 ? polarRelief ?? ink:ink,index:1)
        // Each row is a strip, joined by two repeated vertices at either end.
        encoder.drawPrimitives(type:.triangleStrip,vertexStart:0,vertexCount:rows*(2*cols+4))
        encoder.endEncoding()
        command.present(drawable)
        command.commit()
    }
}
