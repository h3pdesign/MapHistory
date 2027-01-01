import CoreGraphics
import Foundation
import JavaScriptCore
import simd

extension Lang {
    /// A stage that lasts a day or a month has words of its own, all others show their year.
    func when(_ s:CastlePlan.Stage)->String {s.when.map { self($0) } ?? String(s.year)}
}
/// The words and views of a castle, packed by scripts/tv-castles.mjs.
struct CastlePlan: Decodable, Sendable, Identifiable {
    /// The camera stands at a bearing and a height in degrees from a place, and looks at it.
    struct View:Decodable,Sendable {let at:[Double];let from,up,far:Double}
    struct Stage:Decodable,Sendable {let year:Int;let name,text:[String];let when:[String]?}
    struct Sight:Decodable,Sendable {let name:[String];let at:[Double];let from,up,far:Double;let year:Int?;let sun:[Double]?}
    struct Cut:Decodable,Sendable {let name:[String];let way:[Double];let place:Double;let look:View}
    /// A part that the museum of castles explains, and the sight or cut that shows it.
    struct Part:Decodable,Sendable {let id:String;let name,text:[String];let sight,cut:Int?}
    struct Soil:Decodable,Sendable {let uGrass,uDry,uSoil,uRock,uTree,uPath,uWater:String}
    struct Sea:Decodable,Sendable {let y:Double;let ink:String;let surf:Float?}
    let id:String
    let name,place:[String]
    let years:[Int]
    let text:[String]
    let usual:Int
    let stages:[Stage]
    let home:View
    let sights:[Sight]
    let cuts:[Cut]
    let parts:[Part]
    let story:[[String]]
    let about:[String]
    /// Whether its walls come from an official survey.
    let measured:Bool
    let sources:[[String]]
    let reach,farthest,bright,haze,fields,side:Double
    let air:[String]
    let sun:[Double]
    let shade,field:[Double]?
    /// How far one may move: west, north, east, south.
    let pan:[Double]?
    let soil:Soil
    let sea:Sea?
    let cutStone,cutEarth:[String]?
    /// A whole landscape with other castles in it, see CastleRegion.
    let region:Bool?
    /// The words for the whole of it, where it is no castle.
    let whole:[String]?
    /// The view of the history map with its ground plan, or of its surroundings where there is none. from: the year from which the map shows it.
    struct Spot:Decodable,Sendable {let area:String;let at:[Double];let from:Int?;let span:[Int]?;let plan:Bool}
    let map:Spot
    /// The history map at this place, in the years that show it.
    var onMap:Destination {
        var years=AtlasData.area(map.area)?.years ?? [1000,2000]
        years[1]=max(years[1],map.from ?? years[1])
        if let span=map.span,span[0]>years[1] || span[1]<years[0] {years=span}
        return .history(area:map.area,look:.init(from:years[0],to:years[1],at:map.at))
    }
    var all:[String] {whole ?? (region==true && !measured ? ["Overview","Überblick"]:["Whole castle","Ganze Burg"])}
    /// The landscape that it stands in.
    var land:String? {region==true ? id:within}
    /// The landscape that this castle also stands in.
    let within:String?
    var picture:String {"models/start-castle-"+id+".webp"}
    static let all:[CastlePlan]=CollectionFiles.read("castles") ?? []
}

/// A castle ready to be drawn.
struct CastleModel: Sendable {
    /// castle: the id of another castle that this is.
    struct Item:Decodable,Sendable {let name:[String];let text:[String]?;var castle:String?}
    struct Mark:Sendable {let from,to,item:Int;let low,high:SIMD3<Float>}
    /// Triangles of some years. Rooms and what stands in them only show where the castle is cut open.
    struct Part:Sendable {
        let solid,room,loose:Bool
        let years:ClosedRange<Double>
        let count:Int
        let at,side,wall,ink:Data
        let marks:[Mark]
        /// Only in a landscape: how many triangles are at least of a size, the largest first, and the space they fill.
        var steps:[Int]?
        var box:(low:SIMD3<Float>,high:SIMD3<Float>)?
        func shows(_ year:Int)->Bool {years.contains(Double(year))}
    }
    /// The ground of some years: a grid of lines, with sides and a bottom, so that it can be cut.
    struct Land:Sendable {
        let years:ClosedRange<Double>
        let heights:[Float]
        let at,side:[Float]
        let index:[UInt32]
    }
    let parts:[Part]
    let items:[Item]
    let lines:[Double]
    let lands:[Land]
    /// What lies around, seen from above: red for ways, green for water, blue for woods.
    let plan:Data?
    var region:CastleRegion?
    static let planSize=2048

    /// The same castle in its landscape.
    func within(_ region:CastleRegion)->CastleModel {
        let from=items.count
        let others=region.parts.map { p in
            CastleModel.Part(solid:p.solid,room:p.room,loose:p.loose,years:p.years,count:p.count,at:p.at,side:p.side,wall:p.wall,ink:p.ink,marks:p.marks.map { .init(from:$0.from,to:$0.to,item:$0.item+from,low:$0.low,high:$0.high) },steps:p.steps,box:p.box)
        }
        return CastleModel(parts:parts+others,items:items+region.items,lines:lines,lands:[region.land],plan:plan,region:region)
    }

    func land(_ year:Int)->Int {lands.firstIndex { $0.years.contains(Double(year)) } ?? 0}
    func ground(_ land:Int,_ x:Double,_ z:Double)->Double {
        if let region {return region.ground(x,z)}
        let n=lines.count
        func place(_ v:Double)->(Int,Double) {
            var a=0,b=n-1
            while b-a>1 {let m=(a+b)/2;if lines[m]<=v {a=m} else {b=m}}
            return (a,max(0,min(1,(v-lines[a])/(lines[a+1]-lines[a]))))
        }
        let (i,a)=place(x),(j,b)=place(z),h=lands[land].heights
        func at(_ i:Int,_ j:Int)->Double {Double(h[j*n+i])}
        return (at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b
    }
}

/// Builds a castle with the code of the website, src/tv/castles.js.
enum CastleBuilder {
    /// What a survey says of the ground around a castle.
    struct Around:Decodable {let areas:[[[[Double]]]];let lines:[Line];let trees:[[Double]]}
    /// [width, points]
    struct Line:Decodable {
        let width:Double
        let points:[[Double]]
        init(from decoder:Decoder) throws {
            var list=try decoder.unkeyedContainer()
            width=try list.decode(Double.self);points=try list.decode([[Double]].self)
        }
    }
    private struct Words:Decodable {
        struct Part:Decodable {let part:String;let span:[Double];let loose:Bool;let count:Int;let marks:[[Int]]}
        struct Land:Decodable {let from,last:Double}
        let parts:[Part]
        let items:[CastleModel.Item]
        let lines:[Double]
        let lands:[Land]
        let around:Around?
        /// Only of a castle that was built beforehand: the length of each piece of its data.
        let sizes:[Int]?
    }
    /// Its program and all it needed are gone from memory again afterwards.
    static func make(_ id:String) async->CastleModel? {
        await Task.detached(priority:.userInitiated) {
            let raw=autoreleasepool { ready(id) ?? build(id) }
            return raw.flatMap { finish($0.0,$0.1) }
        }.value
    }
    /// A castle that was built beforehand, see build() in scripts/tv-castles.mjs.
    private static func ready(_ id:String)->(Words,[Data])? {
        guard let words:Words=CollectionFiles.read("castles/"+id+"-made"),let sizes=words.sizes,let all=CollectionFiles.data("castles/"+id+"-made.hull"),all.count==sizes.reduce(0,+) else {return nil}
        var from=all.startIndex
        return (words,sizes.map { size in
            defer {from+=size}
            return Data(all[from..<from+size])
        })
    }
    private static func build(_ id:String)->(Words,[Data])? {
        guard let source=CollectionFiles.text("builder.js"),let land=CollectionFiles.data("castles/"+id+".hull"),let js=JSContext(),let ref=js.jsGlobalContextRef else {return nil}
        js.exceptionHandler={ _,error in NSLog("Castles: %@ %@",error?.toString() ?? "",error?.objectForKeyedSubscript("stack")?.toString() ?? "") }
        js.evaluateScript(source)
        // The castle is there when this call returns, since nothing in it waits for anything.
        js.objectForKeyedSubscript("castles")?.invokeMethod("prepare",withArguments:[id])
        let bytes=UnsafeMutableRawPointer.allocate(byteCount:max(1,land.count),alignment:16)
        land.copyBytes(to:bytes.assumingMemoryBound(to:UInt8.self),count:land.count)
        guard let buffer=JSObjectMakeArrayBufferWithBytesNoCopy(ref,bytes,land.count,{ bytes,_ in bytes?.deallocate() },nil,nil),
              let made=js.objectForKeyedSubscript("castles")?.invokeMethod("build",withArguments:[id,JSValue(jsValueRef:buffer,in:js) as Any]),made.isObject,
              let words=made.objectForKeyedSubscript("words").toString().data(using:.utf8),let list=made.objectForKeyedSubscript("data") else {return nil}
        let data=(0..<Int(list.objectForKeyedSubscript("length").toInt32())).map { i->Data in
            guard let object=JSValueToObject(ref,list.objectAtIndexedSubscript(i).jsValueRef,nil),let from=JSObjectGetTypedArrayBytesPtr(ref,object,nil) else {return Data()}
            return Data(bytes:from+JSObjectGetTypedArrayByteOffset(ref,object,nil),count:JSObjectGetTypedArrayByteLength(ref,object,nil))
        }
        do {return (try JSONDecoder().decode(Words.self,from:words),data)}
        catch {NSLog("Castles: %@",String(describing:error));return nil}
    }
    private static func finish(_ words:Words,_ data:[Data])->CastleModel? {
        let from=words.parts.count*4,n=words.lines.count
        guard data.count>=from+words.lands.count else {return nil}
        let parts=words.parts.enumerated().map { i,p in
            let at=data[i*4]
            let marks=at.withUnsafeBytes { raw in
                let v=raw.bindMemory(to:Float.self)
                return p.marks.map { m->CastleModel.Mark in
                    var low=SIMD3<Float>(repeating:.infinity),high = -low
                    for k in stride(from:m[0]*9,to:min(m[1]*9,v.count-2),by:3) {let q=SIMD3(v[k],v[k+1],v[k+2]);low=simd_min(low,q);high=simd_max(high,q)}
                    return .init(from:m[0],to:m[1],item:m[2],low:low,high:high)
                }
            }
            return CastleModel.Part(solid:p.part=="solid",room:p.part=="room",loose:p.loose,years:p.span[0]...p.span[1],count:p.count,at:at,side:data[i*4+1],wall:data[i*4+2],ink:data[i*4+3],marks:marks)
        }
        let lands=words.lands.enumerated().map { i,l in
            soil(words.lines,data[from+i].withUnsafeBytes { Array($0.bindMemory(to:Float.self)) },n,l.from...l.last)
        }
        return CastleModel(parts:parts,items:words.items,lines:words.lines,lands:lands,plan:words.around.flatMap { plan($0,data.last!) })
    }
    /// The land as in src/castles/view.js.
    private static func soil(_ lines:[Double],_ h:[Float],_ n:Int,_ years:ClosedRange<Double>)->CastleModel.Land {
        let x=lines.map(Float.init),low=(h.min() ?? 0)-300
        var at:[Float]=[],side:[Float]=[],index:[UInt32]=[]
        at.reserveCapacity((n*n+4*n)*3);side.reserveCapacity((n*n+4*n)*3);index.reserveCapacity(n*n*6)
        for j in 0..<n {for i in 0..<n {
            let k=j*n+i,a=max(0,i-1),b=min(n-1,i+1),c=max(0,j-1),d=min(n-1,j+1)
            let s=simd_normalize(SIMD3(-(h[j*n+b]-h[j*n+a])/(x[b]-x[a]),1,-(h[d*n+i]-h[c*n+i])/(x[d]-x[c])))
            at+=[x[i],h[k],x[j]];side+=[s.x,s.y,s.z]
            if i<n-1,j<n-1 {
                let p=k,q=k+1,r=k+n,s=k+n+1
                for v in abs(h[p]-h[s])<abs(h[q]-h[r]) ? [p,r,s,p,s,q]:[p,r,q,q,r,s] {index.append(UInt32(v))}
            }
        }}
        let rim=(0..<n).map { $0 }+(1..<n).map { $0*n+n-1 }+(0..<n-1).reversed().map { (n-1)*n+$0 }+(1..<n-1).reversed().map { $0*n },base=n*n,mid=base+rim.count
        for k in rim {at+=[at[k*3],low,at[k*3+2]];side+=[0,1,0]}
        at+=[0,low,0];side+=[0,1,0]
        for (i,k) in rim.enumerated() {
            let m=(i+1)%rim.count
            for v in [k,rim[m],base+i,rim[m],base+m,base+i,base+i,base+m,mid] {index.append(UInt32(v))}
        }
        return .init(years:years,heights:h,at:at,side:side,index:index)
    }
    /// Port of plan() in src/castles/survey.js.
    static func plan(_ around:Around,_ paved:Data,_ size:Int=CastleModel.planSize)->Data? {
        let side=500.0,k=Double(size)/side,wide=Int(Double(paved.count).squareRoot())
        guard let g=CGContext(data:nil,width:size,height:size,bitsPerComponent:8,bytesPerRow:size*4,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue) else {return nil}
        g.setFillColor(red:0,green:0,blue:0,alpha:1);g.fill(CGRect(x:0,y:0,width:size,height:size))
        g.setBlendMode(.plusLighter)
        var ways=[UInt8](repeating:0,count:wide*wide*4)
        for (i,on) in paved.enumerated() where on != 0 {ways[i*4]=255;ways[i*4+3]=255}
        if let from=CGDataProvider(data:Data(ways) as CFData),let image=CGImage(width:wide,height:wide,bitsPerComponent:8,bitsPerPixel:32,bytesPerRow:wide*4,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGBitmapInfo(rawValue:CGImageAlphaInfo.premultipliedLast.rawValue),provider:from,decode:nil,shouldInterpolate:true,intent:.defaultIntent) {
            g.draw(image,in:CGRect(x:0,y:0,width:size,height:size))
        }
        // From here on z runs down the picture.
        g.translateBy(x:Double(size)/2,y:Double(size)/2);g.scaleBy(x:k,y:-k)
        g.setLineCap(.round);g.setLineJoin(.round)
        func points(_ list:[[Double]])->[CGPoint] {list.map { CGPoint(x:$0[0],y:$0[1]) }}
        g.setFillColor(red:0,green:1,blue:0,alpha:1);g.setStrokeColor(red:0,green:1,blue:0,alpha:1)
        for area in around.areas {for ring in area where ring.count>2 {g.addLines(between:points(ring));g.closePath()}}
        g.fillPath(using:.evenOdd)
        for line in around.lines where line.points.count>1 {g.setLineWidth(line.width);g.addLines(between:points(line.points));g.strokePath()}
        g.setFillColor(red:0,green:0,blue:1,alpha:1)
        for t in around.trees {let r=t[2]*0.32;g.fillEllipse(in:CGRect(x:t[0]-r,y:t[1]-r,width:r*2,height:r*2))}
        return g.data.map { Data(bytes:$0,count:size*size*4) }
    }
}
