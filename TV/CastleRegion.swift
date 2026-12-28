import CoreGraphics
import Foundation
import simd

/// The landscape that several castles share, packed by scripts/tv-regions.mjs: land, waters, woods, houses and the palaces in it.
struct CastleRegion: Sendable {
    /// Squares of a wood. The first `broad` trees are broad ones, the others conifers.
    struct Wood:Decodable,Sendable {let broad,count:Int;let low,high:[Float]}
    /// A tree 1 high.
    struct Form:Sendable {let count:Int;let at,side,wall,ink:Data}
    /// A piece of the land. spot: the palace whose close ground it is, ground: the one of `grounds` whose picture it bears.
    struct Piece:Sendable {let from,count:Int;let spot:Int?;let ground:Int;let low,high:SIMD3<Float>}
    struct Spot:Sendable {let x,z,step:Double;let n:Int;let heights:[Float];let plan:Data?}
    /// Half the side of the square around a palace that its own survey covers, REACH in src/castles/region.js.
    static let near=246.0,planSize=1024
    /// The heights of a land and its ways, waters and woods from above, as in CastleModel.
    struct Ground:Sendable {
        let x,z,step:Double
        let cols,rows:Int
        let heights:[Float]
        var picture:Data?
        var size=(wide:1,high:1)
        var wide:Double {Double(cols-1)*step}
        var deep:Double {Double(rows-1)*step}
        var frame:SIMD4<Float> {SIMD4(Float(x+wide/2),Float(z+deep/2),Float(wide),Float(deep))}
        func inside(_ px:Double,_ pz:Double)->Double {min(px-x,x+wide-px,pz-z,z+deep-pz)}
    }
    /// The whole land, and finer ones within it.
    let grounds:[Ground]
    let spots:[Spot]
    let land:CastleModel.Land
    let pieces:[Piece]
    let woods:[Wood]
    let trees,inks:Data
    let forms:[Form]
    let parts:[CastleModel.Part]
    let items:[CastleModel.Item]

    func ground(_ px:Double,_ pz:Double)->Double {
        func between(_ h:[Float],_ n:Int,_ m:Int,_ u:Double,_ v:Double)->Double {
            let u=max(0,min(Double(n)-1.001,u)),v=max(0,min(Double(m)-1.001,v)),i=Int(u),j=Int(v),a=u-Double(i),b=v-Double(j),k=j*n+i
            return (Double(h[k])*(1-a)+Double(h[k+1])*a)*(1-b)+(Double(h[k+n])*(1-a)+Double(h[k+n+1])*a)*b
        }
        for s in spots where abs(px-s.x)<Self.near && abs(pz-s.z)<Self.near {return between(s.heights,s.n,s.n,(px-s.x+Self.near)/s.step,(pz-s.z+Self.near)/s.step)}
        func height(_ g:Ground)->Double {between(g.heights,g.cols,g.rows,(px-g.x)/g.step,(pz-g.z)/g.step)}
        // A finer land passes into the one around it over 40 metres.
        return grounds.dropFirst().reduce(height(grounds[0])) { y,g in
            let t=max(0,min(1,g.inside(px,pz)/40))
            return t<=0 ? y:height(g)*t+y*(1-t)
        }
    }

    // Reading ----------------------------------------------------------------------------

    private struct Words:Decodable {
        struct Body:Decodable {let id:String?;let name:[String]?;let since:Double?;let count:Int;let at,wall:[[Double]];let side,ink:Int;let steps:[Int]?;let marks:[[Int]]?;let items:[CastleModel.Item]?}
        struct Soil:Decodable {let count:Int;let at:[[Double]];let side,index:Int;let inset:Int?}
        struct Grid:Decodable {let cols,rows:Int;let step,x,z:Double;let paint:Paint}
        struct Spot:Decodable {let x,z,step:Double;let n,h,paved:Int;let land:Soil;let around:CastleBuilder.Around?}
        struct Shape:Decodable {let count,at,side,wall,ink:Int}
        struct Way:Decodable {let wide:Double;let at:[Double]}
        struct Paint:Decodable {let ways:[Way];let waters,islands,woods:[[Double]];let courts:[[Double]]?;let lawns:[[[Double]]]?}
        /// Where each castle lies, seen from the first one.
        let places:[String:[Double]]
        let palaces,houses:[Body]
        let grids:[Grid]
        let soils:[Soil]
        let spots:[Spot]
        let woods:[Wood]
        let trees:Int
        let forms:[Shape]
    }
    /// Takes one list after the other from the file.
    private struct Lists {
        let data:Data
        var from=0
        mutating func take(_ bytes:Int)->Data {defer {from+=bytes};return data.subdata(in:from..<min(data.count,from+bytes))}
        mutating func numbers<T>(_ count:Int,_ kind:T.Type)->[T] {
            let bytes=take(count*MemoryLayout<T>.stride)
            return [T](unsafeUninitializedCapacity:count) { list,n in n=bytes.copyBytes(to:list)/MemoryLayout<T>.stride }
        }
        /// Whole numbers of 16 bits: value = low + step * number.
        mutating func close(_ count:Int,_ ranges:[[Double]])->[Float] {
            let every=ranges.count,raw=numbers(count*every,UInt16.self),low=ranges.map { Float($0[0]) },step=ranges.map { Float($0[1]) }
            return [Float](unsafeUninitializedCapacity:raw.count) { list,n in
                for i in raw.indices {let k=i%every;list[i]=low[k]+step[k]*Float(raw[i])}
                n=raw.count
            }
        }
    }
    /// castle: the one that the app builds itself. It stands in the middle, and is left out here.
    static func load(_ name:String,around castle:String) async->CastleRegion? {
        await Task.detached(priority:.userInitiated) {
            guard let words:Words=CollectionFiles.read("castles/"+name+"-region"),let data=CollectionFiles.data("castles/"+name+"-region.mesh") else {return nil}
            return CastleRegion(words,Lists(data:data),castle)
        }.value
    }
    private init?(_ words:Words,_ file:Lists,_ castle:String) {
        guard let middle=words.places[castle] else {NSLog("Castles: %@ is not in the landscape",castle);return nil}
        /// The first numbers of places, seen from the castle in the middle.
        func moved(_ ranges:[[Double]])->[[Double]] {zip(ranges,middle).map { [$0[0]-$1,$0[1]] }}
        var file=file,parts:[CastleModel.Part]=[],items:[CastleModel.Item]=[]
        func body(_ b:Words.Body) {
            let space=moved(b.at)
            let at=file.close(b.count,space),side=file.take(b.count*4),wall=file.close(b.count,b.wall),ink=file.take(b.count*4)
            if b.id==castle {return}
            let low=SIMD3<Float>(SIMD3(space[0][0],space[1][0],space[2][0])),high=low+SIMD3<Float>(SIMD3(b.at[0][1],b.at[1][1],b.at[2][1])*65535)
            var marks:[CastleModel.Mark]=[]
            if let id=b.id,let name=b.name {
                marks=[.init(from:0,to:b.count/3,item:items.count,low:low,high:high)]
                items.append(.init(name:name,text:nil,castle:id))
            }else if let own=b.marks,let things=b.items {
                // The buildings of a park, each with the space that it fills.
                marks=own.map { m in
                    var a=SIMD3<Float>(repeating:.infinity),z = -a
                    for k in stride(from:m[0]*9,to:m[1]*9,by:3) {let q=SIMD3(at[k],at[k+1],at[k+2]);a=simd_min(a,q);z=simd_max(z,q)}
                    return .init(from:m[0],to:m[1],item:items.count+m[2],low:a,high:z)
                }
                items+=things
            }
            parts.append(.init(solid:true,room:false,loose:false,years:(b.since ?? -1e4)...1e4,count:b.count,at:at.withUnsafeBytes { Data($0) },side:side,wall:wall.withUnsafeBytes { Data($0) },ink:ink,marks:marks,steps:b.steps,box:(low,high)))
        }
        words.palaces.forEach(body);words.houses.forEach(body)
        var grounds=words.grids.map { g in
            var sum:Int32=0
            return Ground(x:g.x-middle[0],z:g.z-middle[2],step:g.step,cols:g.cols,rows:g.rows,heights:file.numbers(g.cols*g.rows,Int16.self).map { sum+=Int32($0);return Float(sum)/10-Float(middle[1]) })
        }
        func home(_ x:Double,_ z:Double)->Int {grounds.indices.last { $0==0 || grounds[$0].inside(x,z)>0 } ?? 0}
        var at:[Float]=[],side:[Float]=[],index:[UInt32]=[],pieces:[Piece]=[]
        func soil(_ s:Words.Soil,_ spot:Int?,_ ground:Int) {
            let first=UInt32(at.count/3),from=index.count
            let space=moved(s.at)
            at+=file.close(s.count,space)
            let n=file.numbers(s.count*4,Int8.self)
            for i in stride(from:0,to:n.count,by:4) {side+=[Float(n[i])/127,Float(n[i+1])/127,Float(n[i+2])/127]}
            index+=file.numbers(s.index,UInt32.self).map { $0+first }
            let low=SIMD3<Float>(SIMD3(space[0][0],space[1][0],space[2][0]))
            pieces.append(.init(from:from,count:s.index,spot:spot,ground:ground,low:low,high:low+SIMD3<Float>(SIMD3(s.at[0][1],s.at[1][1],s.at[2][1])*65535)))
        }
        for s in words.soils {soil(s,nil,(s.inset ?? -1)+1)}
        spots=words.spots.enumerated().map { i,s in
            let h=file.numbers(s.h,Float.self).map { $0-Float(middle[1]) },x=s.x-middle[0],z=s.z-middle[2]
            soil(s.land,i,home(x,z))
            return Spot(x:x,z:z,step:s.step,n:s.n,heights:h,plan:s.around.flatMap { CastleBuilder.plan($0,file.take(s.paved),Self.planSize) })
        }
        land=CastleModel.Land(years:-1e4...1e4,heights:[],at:at,side:side,index:index)
        self.pieces=pieces
        woods=words.woods.map { w in
            func near(_ v:[Float])->[Float] {zip(v,middle).map { $0-Float($1) }}
            return Wood(broad:w.broad,count:w.count,low:near(w.low),high:near(w.high))
        }
        var high=file.numbers(words.trees*4,Float.self)
        for i in stride(from:0,to:high.count,by:4) {for k in 0..<3 {high[i+k]-=Float(middle[k])}}
        trees=high.withUnsafeBytes { Data($0) };inks=file.take(words.trees*4)
        forms=words.forms.map { f in Form(count:f.count,at:file.take(f.at*4),side:file.take(f.side),wall:file.take(f.wall*4),ink:file.take(f.ink)) }
        guard file.from==file.data.count else {NSLog("Castles: the landscape has %d of %d bytes",file.data.count,file.from);return nil}
        self.parts=parts;self.items=items
        for (i,g) in words.grids.enumerated() {
            let wide=i==0 ? 4096:3072,high=Int((Double(wide)*grounds[i].deep/grounds[i].wide).rounded())
            grounds[i].size=(wide,high);grounds[i].picture=Self.paint(g.paint,grounds[i],spots,trees,wide,high,middle)
        }
        self.grounds=grounds
    }
    /// Port of picture() in src/castles/regionView.js.
    private static func paint(_ paint:Words.Paint,_ g:Ground,_ spots:[Spot],_ trees:Data,_ wide:Int,_ high:Int,_ middle:[Double])->Data? {
        let k=Double(wide)/g.wide
        guard let c=CGContext(data:nil,width:wide,height:high,bitsPerComponent:8,bytesPerRow:wide*4,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue) else {return nil}
        c.setFillColor(red:0,green:0,blue:0,alpha:1);c.fill(CGRect(x:0,y:0,width:wide,height:high))
        // From here on z runs down the picture.
        c.translateBy(x:0,y:Double(high));c.scaleBy(x:k,y:-k);c.translateBy(x:-g.x,y:-g.z)
        c.setLineCap(.round);c.setLineJoin(.round)
        func points(_ at:[Double])->[CGPoint] {stride(from:0,to:at.count-1,by:2).map { CGPoint(x:at[$0]-middle[0],y:at[$0+1]-middle[2]) }}
        func fill(_ rings:[[Double]]) {for ring in rings where ring.count>4 {c.addLines(between:points(ring));c.closePath()};c.fillPath()}
        if let courts=paint.courts {
            c.setFillColor(red:1,green:0,blue:0,alpha:1)
            for ring in courts {fill([ring])}
            c.setFillColor(red:0,green:0,blue:0,alpha:1)
            for rings in paint.lawns ?? [] {
                for ring in rings where ring.count>4 {c.addLines(between:points(ring));c.closePath()}
                c.fillPath(using:.evenOdd)
            }
            fill(paint.woods)
        }
        c.setFillColor(red:0,green:1,blue:0,alpha:1);fill(paint.waters)
        c.setFillColor(red:0,green:0,blue:0,alpha:1);fill(paint.islands)
        c.setBlendMode(.plusLighter)
        c.setFillColor(red:0,green:0,blue:120/255,alpha:1);fill(paint.woods)
        c.setStrokeColor(red:1,green:0,blue:0,alpha:1)
        for way in paint.ways where way.at.count>2 {c.setLineWidth(max(way.wide,1.5/k));c.addLines(between:points(way.at));c.strokePath()}
        c.setFillColor(red:0,green:0,blue:180/255,alpha:1)
        trees.withUnsafeBytes { raw in
            let t=raw.bindMemory(to:Float.self)
            for i in stride(from:0,to:t.count,by:4) {
                let x=Double(t[i]),z=Double(t[i+2]),r=Double(t[i+3])*0.3
                if spots.contains(where:{ abs(x-$0.x)<near && abs(z-$0.z)<near }) {continue}
                c.fillEllipse(in:CGRect(x:x-r,y:z-r,width:r*2,height:r*2))
            }
        }
        return c.data.map { Data(bytes:$0,count:wide*high*4) }
    }
}
