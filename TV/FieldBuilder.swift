import CoreGraphics
import Foundation
import JavaScriptCore
import UIKit
import simd

/// Light, weather and dress of the land battles in 3D, packed by scripts/tv-fields.mjs from src/battles/scenes.js.
struct FieldPlans: Decodable, Sendable {
    /// Sun height in degrees, then the colours of the zenith, the horizon and the sun.
    struct Hour:Decodable,Sendable {
        let height:Double
        let colours:[Double]
        init(from decoder:Decoder) throws {
            var row=try decoder.unkeyedContainer(),all:[Double]=[]
            height=try row.decode(Double.self)
            while !row.isAtEnd {all+=try row.decode([Double].self)}
            colours=all
        }
    }
    struct Plan:Decodable,Sendable {
        /// Phase, height and bearing of the sun, cloud, swell, haze; and phase, cloud, haze, mist, rain, snowfall.
        let sky,weather:[[Double]]
        let wind,ice,snow,shore:Double
        /// Grass, stubble, ploughed earth, floor of the woods, rock.
        let season:[[Double]]
        let dry,photo,dust,modern,old:Bool
        /// From, to, x, y and size.
        let fires:[[Double]]
        let colours:[[Double]]
        let coats:[[[Double]]]
        let pikes,flags:[Bool]
        let paint:[String]
    }
    let hours:[Hour]
    /// Places of the men of a unit by shape and number: forward, to the right, and the way a man looks in quarter turns.
    let ranks:[String:[[Double]]]
    let battles:[String:Plan]
    static let all:FieldPlans?=CollectionFiles.read("fields")
}

/// Woods, villages and figures of a battlefield, ready to be drawn.
struct FieldModel: Sendable {
    /// A form: its corners and their order in the list of data.
    struct Mesh:Sendable {let points,index:Data}
    struct Level:Decodable,Sendable {let mesh,dark,room:Int}
    /// Trees or houses in a square of the plan. from and count name them in the list of all, shade and edge those with a shadow.
    struct Square:Decodable,Sendable {
        let tree:Bool
        let near,plain,dark,from,count,shade,edge:Int
        let reach:Double
        /// West, north, east, south.
        let box:[Double]
    }
    /// The flags of a battle: their names in the order of the picture, the forms, and for each unit its form and place in the picture.
    struct Flags:Decodable,Sendable {
        let sheet:[String]
        let forms:[Int]
        let of:[[Int]?]
        var across:Int {max(1,min(4,sheet.count))}
        var down:Int {max(1,(sheet.count+3)/4)}
    }
    struct Work:Decodable,Sendable {let mesh,dark,from,count,shade:Int}
    fileprivate struct Words:Decodable {let around:Int;let squares:[Square];let works:[Work];let figures:[String:[Level]];let flags:Flags;let placed:Int}
    let around:Int
    let squares:[Square]
    let works:[Work]
    let figures:[String:[Level]]
    let flags:Flags
    /// By the number of the list in which the corners stand.
    let meshes:[Int:Mesh]
    /// Seven numbers for each tree and house, and four for each shadow.
    let placed,shades:Data
    /// The ground: eight numbers for each corner, and squares of it at two levels with the lowest and highest corner of each.
    let ground:Ground
    /// The pictures of the land with rows from south to north, as the shaders of the website read them.
    let cover:Picture
    let photo:Picture?

    struct Picture:Sendable {
        let width,height:Int
        /// Rows from north to south.
        let data:Data
        init?(_ file:String,width:Int?=nil,height:Int?=nil) {
            guard let image=CollectionFiles.image(file)?.cgImage,let space=CGColorSpace(name:CGColorSpace.sRGB) else {return nil}
            let w=width ?? image.width,h=height ?? image.height
            guard let ctx=CGContext(data:nil,width:w,height:h,bitsPerComponent:8,bytesPerRow:4*w,space:space,bitmapInfo:CGImageAlphaInfo.noneSkipLast.rawValue) else {return nil}
            ctx.draw(image,in:CGRect(x:0,y:0,width:w,height:h))
            guard let from=ctx.data else {return nil}
            self.width=w;self.height=h;data=Data(bytes:from,count:4*w*h)
        }
        /// One colour of a place on the plan of 1200 by height.
        func read(_ x:Double,_ y:Double,_ high:Double,_ k:Int)->UInt8 {
            let i=min(width-1,max(0,Int(x/1200*Double(width)))),j=min(height-1,max(0,Int(y/high*Double(height))))
            return data[(j*width+i)*4+k]
        }
    }
    struct Ground:Sendable {
        struct Tile:Sendable {
            /// First index and number of indices, for every corner and for every second one.
            let fine,plain:(from:Int,count:Int)
            let low,high:SIMD3<Double>
        }
        let points:[Float],index:[UInt32],tiles:[Tile]
    }
}

/// Builds a battlefield with the code of the website, src/tv/fields.js.
enum FieldBuilder {
    /// Its program and all it needed are gone from memory again afterwards.
    static func make(_ id:String,height:Double,dem:Elevation,plan:FieldPlans.Plan,kinds:[String],units:[(army:Int,name:String)]) async->FieldModel? {
        await Task.detached(priority:.userInitiated) {
            guard let cover=FieldModel.Picture(id+"-land.webp") else {return nil}
            let photo=plan.photo ? FieldModel.Picture(id+"-ground.webp"):nil
            // The trees of an air photo are read from a smaller copy, as the website does.
            let small=plan.photo ? FieldModel.Picture(id+"-ground.webp",width:1200,height:Int(height.rounded())):nil
            guard let (words,data)=autoreleasepool(invoking:{ build(id,height,cover,small,kinds,plan.paint,units.map { [$0.army,$0.name] }) }) else {return nil}
            var meshes:[Int:FieldModel.Mesh]=[:]
            for i in stride(from:0,to:words.placed,by:2) {meshes[i]=FieldModel.Mesh(points:data[i],index:data[i+1])}
            return FieldModel(around:words.around,squares:words.squares,works:words.works,figures:words.figures,flags:words.flags,meshes:meshes,placed:data[words.placed],shades:data[words.placed+1],
                              ground:ground(dem,height),cover:cover,photo:photo)
        }.value
    }
    private static func build(_ id:String,_ height:Double,_ cover:FieldModel.Picture,_ photo:FieldModel.Picture?,_ kinds:[String],_ colours:[String],_ units:[[Any]])->(FieldModel.Words,[Data])? {
        guard let source=CollectionFiles.text("fields.js"),let js=JSContext(),let ref=js.jsGlobalContextRef else {return nil}
        js.exceptionHandler={ _,error in NSLog("Fields: %@ %@",error?.toString() ?? "",error?.objectForKeyedSubscript("stack")?.toString() ?? "") }
        js.evaluateScript(source)
        func picture(_ p:FieldModel.Picture)->JSValue? {
            let bytes=UnsafeMutableRawPointer.allocate(byteCount:max(1,p.data.count),alignment:16)
            p.data.copyBytes(to:bytes.assumingMemoryBound(to:UInt8.self),count:p.data.count)
            guard let list=JSObjectMakeTypedArrayWithBytesNoCopy(ref,kJSTypedArrayTypeUint8Array,bytes,p.data.count,{ bytes,_ in bytes?.deallocate() },nil,nil),
                  let made=JSValue(newObjectIn:js) else {return nil}
            made.setObject(JSValue(jsValueRef:list,in:js),forKeyedSubscript:"data" as NSString)
            made.setObject(p.width,forKeyedSubscript:"width" as NSString);made.setObject(p.height,forKeyedSubscript:"height" as NSString)
            return made
        }
        guard let land=picture(cover),let none=JSValue(nullIn:js),
              let made=js.objectForKeyedSubscript("fields")?.invokeMethod("build",withArguments:[id,height,land,photo.flatMap(picture) ?? none,kinds,colours,units]),made.isObject,
              let words=made.objectForKeyedSubscript("words").toString().data(using:.utf8),let list=made.objectForKeyedSubscript("data") else {return nil}
        let data=(0..<Int(list.objectForKeyedSubscript("length").toInt32())).map { i->Data in
            guard let object=JSValueToObject(ref,list.objectAtIndexedSubscript(i).jsValueRef,nil),let from=JSObjectGetTypedArrayBytesPtr(ref,object,nil) else {return Data()}
            return Data(bytes:from+JSObjectGetTypedArrayByteOffset(ref,object,nil),count:JSObjectGetTypedArrayByteLength(ref,object,nil))
        }
        do {return (try JSONDecoder().decode(FieldModel.Words.self,from:words),data)}
        catch {NSLog("Fields: %@",String(describing:error));return nil}
    }
    /// The relief as in src/terrain.js: metres above its lowest place, with directions for a map that is not exaggerated. Cut into squares as in src/battleTerrain.js.
    private static func ground(_ dem:Elevation,_ height:Double)->FieldModel.Ground {
        let nx=dem.grid.nx,ny=dem.grid.ny,span=Float(dem.grid.max-dem.grid.min),unit=height/dem.grid.depth
        let dx=Float(1200/unit/Double(nx-1)),dy=Float(dem.grid.depth/Double(ny-1))
        let h=dem.levels.map { Float($0)/65535*span }
        var points=[Float](repeating:0,count:nx*ny*8)
        for j in 0..<ny {for i in 0..<nx {
            let k=j*nx+i,a=max(0,i-1),b=min(nx-1,i+1),c=max(0,j-1),d=min(ny-1,j+1)
            let side=simd_normalize(SIMD3((h[j*nx+a]-h[j*nx+b])/(Float(b-a)*dx),1,(h[c*nx+i]-h[d*nx+i])/(Float(d-c)*dy)))
            let row=[(Float(i)/Float(nx-1)-0.5)*dx*Float(nx-1),h[k],(Float(j)/Float(ny-1)-0.5)*dy*Float(ny-1),side.x,side.y,side.z,Float(i)/Float(nx-1),1-Float(j)/Float(ny-1)]
            for n in 0..<8 {points[k*8+n]=row[n]}
        }}
        var index:[UInt32]=[],tiles:[FieldModel.Ground.Tile]=[]
        let size=70
        for y in stride(from:0,to:ny-1,by:size) {for x in stride(from:0,to:nx-1,by:size) {
            let right=min(nx-1,x+size),low=min(ny-1,y+size)
            var least=SIMD3<Double>(repeating:.infinity),most = -least
            for j in y...low {for i in x...right {
                let p=SIMD3(Double(points[(j*nx+i)*8]),Double(h[j*nx+i]),Double(points[(j*nx+i)*8+2]))
                least=simd_min(least,p);most=simd_max(most,p)
            }}
            let parts=[1,2].map { step->(from:Int,count:Int) in
                let xs=Array(stride(from:x,to:right,by:step))+[right],ys=Array(stride(from:y,to:low,by:step))+[low],from=index.count
                for j in 1..<ys.count {for i in 1..<xs.count {
                    let a=UInt32(ys[j-1]*nx+xs[i-1]),b=UInt32(ys[j-1]*nx+xs[i]),c=UInt32(ys[j]*nx+xs[i-1]),d=UInt32(ys[j]*nx+xs[i])
                    index.append(contentsOf:[a,c,b,b,c,d])
                }}
                return (from,index.count-from)
            }
            tiles.append(.init(fine:parts[0],plain:parts[1],low:least,high:most))
        }}
        return .init(points:points,index:index,tiles:tiles)
    }
}
