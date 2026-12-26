import SwiftUI
import MetalKit
import Accelerate

/// Relief of the globe from scripts/earth.py: overviews of the world and sharper tiles for the current view.
/// Every tile stacks two grey pictures, shaded relief above and the distance to the shore below.
@MainActor @Observable
final class GlobeRelief {
    static let shared=GlobeRelief()
    nonisolated static let tile=1080,full=1084,slots=20

    private struct Level: Decodable {let size,west,north:Double;let tiles:Set<String>}
    private struct Tile {let name:String;let west,north,size,far:Double}
    /// Counts the changes, so the map redraws when a tile arrives.
    private(set) var version=0
    private(set) var ready=false
    /// Cover, shade, shore, sea and the shared tiles, in the order of the shader.
    @ObservationIgnored private(set) var textures:[MTLTexture?]=[]
    /// West, north and size in degrees of the tile in each slot, and how far it has faded in. A size below zero marks an empty one.
    @ObservationIgnored private(set) var places=[SIMD4<Double>](repeating:SIMD4(0,0,-1,0),count:slots)
    var spots:[SIMD4<Float>] {places.map { SIMD4<Float>($0) }}
    @ObservationIgnored private var levels:[Level]=[]
    @ObservationIgnored private var held=[String](repeating:"",count:slots)
    @ObservationIgnored private var needed:[Tile]=[]
    @ObservationIgnored private var asked=Set<String>()
    @ObservationIgnored private var missing=Set<String>()
    @ObservationIgnored private var loading=false

    private struct Pixels: Sendable {let width,height,channels:Int;let bytes:[UInt8]}
    nonisolated private static func read(_ name:String,grey:Bool=true)->Pixels? {
        guard let image=UIImage(contentsOfFile:CollectionFiles.url("earth/"+name+".webp").path)?.cgImage,
              let space=CGColorSpace(name:CGColorSpace.sRGB) else {return nil}
        let w=image.width,h=image.height
        // Decode as colour and keep one channel. A grey context would change the values.
        guard let ctx=CGContext(data:nil,width:w,height:h,bitsPerComponent:8,bytesPerRow:4*w,space:space,bitmapInfo:CGImageAlphaInfo.noneSkipLast.rawValue),
              let data=ctx.data else {return nil}
        ctx.draw(image,in:CGRect(x:0,y:0,width:w,height:h))
        if !grey {return Pixels(width:w,height:h,channels:4,bytes:[UInt8](UnsafeRawBufferPointer(start:data,count:4*w*h)))}
        let bytes=[UInt8](unsafeUninitializedCapacity:w*h) { out,count in
            var from=vImage_Buffer(data:data,height:UInt(h),width:UInt(w),rowBytes:4*w)
            var to=vImage_Buffer(data:out.baseAddress!,height:UInt(h),width:UInt(w),rowBytes:w)
            vImageExtractChannel_ARGB8888(&from,&to,0,vImage_Flags(kvImageNoFlags))
            count=w*h
        }
        return Pixels(width:w,height:h,channels:1,bytes:bytes)
    }

    func load() async {
        guard !ready,!loading,let device=MTLCreateSystemDefaultDevice(),let queue=device.makeCommandQueue() else {return}
        loading=true
        defer {loading=false}
        levels=CollectionFiles.read("earth/index") ?? []
        Task.detached(priority:.utility) {Rivers.prepare()}
        async let cover=Task.detached {Self.read("cover",grey:false)}.value
        async let shade=Task.detached {Self.read("shade")}.value
        async let shore=Task.detached {Self.read("shore")}.value
        async let sea=Task.detached {Self.read("sea")}.value
        var made:[MTLTexture?]=[]
        for pixels in await [cover,shade,shore,sea] {
            guard let p=pixels else {return}
            let desc=MTLTextureDescriptor.texture2DDescriptor(pixelFormat:p.channels==4 ? .rgba8Unorm:.r8Unorm,width:p.width,height:p.height,mipmapped:true)
            desc.storageMode = .shared
            desc.usage=[.shaderRead,.renderTarget]
            guard let texture=device.makeTexture(descriptor:desc),let command=queue.makeCommandBuffer(),let blit=command.makeBlitCommandEncoder() else {return}
            texture.replace(region:MTLRegionMake2D(0,0,p.width,p.height),mipmapLevel:0,withBytes:p.bytes,bytesPerRow:p.channels*p.width)
            blit.generateMipmaps(for:texture)
            blit.endEncoding()
            command.commit()
            made.append(texture)
        }
        let desc=MTLTextureDescriptor()
        desc.textureType = .type2DArray
        desc.pixelFormat = .r8Unorm
        desc.width=Self.full
        desc.height=2*Self.full
        desc.arrayLength=Self.slots
        desc.storageMode = .shared
        desc.usage = .shaderRead
        made.append(device.makeTexture(descriptor:desc))
        textures=made
        ready=true
    }

    /// Tiles of the level that matches the screen, nearest first, then the next coarser ones.
    func request(_ projection:WorldProjection,scale:Double) {
        guard ready else {return}
        let deg=180/Double.pi,density=projection.radius*scale/deg,view=projection.view
        guard density>=19,!levels.isEmpty else {needed=[];return}
        let level=levels.firstIndex { Double(Self.tile)/$0.size>=density*0.8 } ?? levels.count-1
        func half(_ x:Double)->Double {(view.flat ? x/2/projection.radius:asin(min(1,x/2/projection.radius)))*deg}
        let tall=half(projection.size.height),polar=min(89,abs(view.lat)+tall)
        let wide=min(180,half(projection.size.width)*1.05/max(0.05,cos(polar/deg)))
        var found:[Tile]=[]
        // Finer levels cover only some regions, so go on until three have tiles here.
        var used=0
        for k in stride(from:level,through:0,by:-1) where used<3 {
            let l=levels[k],around=Int((360/l.size).rounded())
            func row(_ v:Double)->Int {Int(((l.north-v)/l.size).rounded(.down))}
            let start=Int(((view.lon-wide-l.west)/l.size).rounded(.down))
            let end=min(start+around-1,Int(((view.lon+wide-l.west)/l.size).rounded(.down)))
            var near:[Tile]=[]
            for y in row(min(90,view.lat+tall))...row(max(-89.99,view.lat-tall)) {
                for column in start...max(start,end) {
                    let x=((column%around)+around)%around
                    guard l.tiles.contains("\(x)-\(y)") else {continue}
                    let dx=(l.west+(Double(column)+0.5)*l.size-view.lon)*cos(view.lat/deg),dy=l.north-(Double(y)+0.5)*l.size-view.lat
                    let left=l.west+Double(x)*l.size
                    near.append(Tile(name:"\(k)-\(x)-\(y)",west:left<180 ? left:left-360,north:l.north-Double(y)*l.size,size:l.size,far:hypot(dx,dy)))
                }
            }
            guard !near.isEmpty else {continue}
            found+=near.sorted { $0.far<$1.far }.prefix(used==0 ? 12:4)
            used+=1
        }
        needed=Array(found.prefix(Self.slots))
        fetch()
    }
    /// A tile that src/tv/zeppelins.js asks for.
    struct Wanted:Decodable,Sendable {let name:String;let west,north,size:Double}
    /// The tiles below an airship, the most important first.
    func request(_ wanted:[Wanted]) {
        guard ready else {return}
        needed=wanted.prefix(Self.slots).map { Tile(name:$0.name,west:$0.west,north:$0.north,size:$0.size,far:0) }
        fetch()
    }
    private func fetch() {
        for tile in needed {
            guard asked.count<3 else {return}
            let name=tile.name
            if held.contains(name) || asked.contains(name) || missing.contains(name) {continue}
            asked.insert(name)
            Task {
                let pixels=await Task.detached(priority:.userInitiated) {Self.read(name)}.value
                asked.remove(name)
                if let pixels,pixels.width==Self.full,pixels.height==2*Self.full {place(tile,pixels)} else {missing.insert(name)}
                fetch()
            }
        }
    }
    private func place(_ tile:Tile,_ pixels:Pixels) {
        let names=Set(needed.map(\.name))
        guard names.contains(tile.name),
              let slot=held.firstIndex(of:"") ?? held.firstIndex(where:{ !names.contains($0) }) else {return}
        let used=places[slot].z>0
        held[slot]=tile.name
        places[slot]=SIMD4(0,0,-1,0)
        if used {version+=1}
        Task {
            // Pictures under way may still read the old tile.
            if used {try? await Task.sleep(for:.milliseconds(80))}
            guard held[slot]==tile.name,let atlas=textures.last ?? nil else {return}
            atlas.replace(region:MTLRegionMake2D(0,0,pixels.width,pixels.height),mipmapLevel:0,slice:slot,withBytes:pixels.bytes,bytesPerRow:pixels.width,bytesPerImage:0)
            // A new tile fades in over the coarser one below it.
            for step in 1...12 {
                guard held[slot]==tile.name else {return}
                places[slot]=SIMD4(tile.west,tile.north,tile.size,Double(step)/12)
                version+=1
                if step<12 {try? await Task.sleep(for:.milliseconds(25))}
            }
        }
    }
}

/// Rivers of Natural Earth. They appear by rank while zooming in.
enum Rivers {
    private struct River: Decodable {
        let rank:Double
        let lines:[[Position]]
        let west,east,south,north:Double
        init(from decoder:Decoder) throws {
            var c=try decoder.unkeyedContainer()
            rank=try c.decode(Double.self)
            lines=try c.decode([[[Double]]].self).map { $0.map { Position(x:$0[0],y:$0[1]) } }
            let all=lines.joined()
            west=all.map(\.x).min() ?? 0;east=all.map(\.x).max() ?? 0
            south=all.map(\.y).min() ?? 0;north=all.map(\.y).max() ?? 0
        }
    }
    private static let all:[River]=CollectionFiles.read("earth/rivers") ?? []

    /// Reads the file ahead of the first drawing.
    static func prepare() {_=all.count}

    static func draw(_ ctx:inout GraphicsContext,_ projection:WorldProjection,color:Color) {
        let view=projection.view,deg=180/Double.pi,most=2+2.6*log2(view.zoom)
        let reach=min(90,hypot(projection.size.width,projection.size.height)/2/projection.radius*deg*(view.flat ? 1.6:1.2))
        let wide=reach/max(0.2,cos(min(80,abs(view.lat)+reach)/deg))
        // One path for each rank keeps the drawing quick.
        var paths:[(rank:Double,path:Path)]=[]
        for river in all {
            if river.rank>most {break}
            if river.north<view.lat-reach || river.south>view.lat+reach {continue}
            if abs(remainder((river.west+river.east)/2-view.lon,360))-(river.east-river.west)/2>wide {continue}
            if paths.last?.rank != river.rank {paths.append((river.rank,Path()))}
            for line in river.lines {paths[paths.count-1].path.addPath(projection.path(line))}
        }
        for (rank,path) in paths {
            ctx.stroke(path,with:.color(color.opacity(0.85*min(1,most-rank+0.25))),style:StrokeStyle(lineWidth:1.5*min(2.2,0.55+0.16*(most-rank)),lineCap:.round,lineJoin:.round))
        }
    }
}
