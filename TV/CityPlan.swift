import Foundation
import simd

/// A city in 3D as scripts/tv-cities.mjs packs it. All places are in metres from the middle: x to the east, z to the south.
struct CityPlan:Decodable,Sendable {
    struct Ground:Decodable,Sendable {let nx,ny:Int;let x,z:Double;let far:Bool}
    struct Sight:Decodable,Sendable {let name:[String];let at:[Double];let far,turn:Double;let first,when:Int?;let tilt:Double?}
    /// Where guided stories stand, by the longitude and latitude of their steps.
    let places:[String:[Double]]?
    struct Item:Decodable,Sendable {
        let name:[String]
        let kind:String
        let rank:Int?
        let bridge:Bool?
        /// The river of the city.
        let main:Bool?
        let spot:[Double]
        /// The year it was built.
        let from:Int?
        /// Each part is its outline, followed by its yards.
        let parts:[[[Double]]]
        let ways:[[Double]]
        let dates,text:[String]?
        var lines:Bool {"rwq".contains(kind)}
        var district:Bool {kind=="j"}
    }
    struct Row:Decodable,Sendable {
        let item,solid:Int
        /// Where the name stands. Without it the item has no name on the picture.
        let top:Double?
        let paved:Bool
        let height:Double?
        let source:Int?
    }
    struct Clearing:Decodable,Sendable {let ink:String;let ring:[Double]}
    struct Period:Decodable,Sendable {
        let year:Int
        let name:[String]
        let style:Int
        let rows:[Row]
        let town:[Double]
        let clear:[Clearing]
    }
    let id:String
    let name:[String]
    let usual:Int
    let about:[[String]]
    let credit:[String]
    let sources:[[String]]
    let streams:[String:Double]
    let green:String
    /// The middle, from which the city grows.
    let middle:[Double]
    let fog:[Double]
    let haze:String
    /// Steps of a place in one metre.
    let grid:Double
    /// Houses along known streets with fields around them. Its names are light.
    let town,fields,light:Bool?
    let river:Double
    let ground:Ground
    let sights:[Sight]
    /// First corner, corners of the walls and of the columns.
    let solids:[[Int]]
    let items:[Item]
    let periods:[Period]

    /// A city on the start page.
    struct Entry:Decodable,Sendable {let id:String;let name,text:[String];let years:[Int]}
    static let all:[Entry]=CollectionFiles.read("cities") ?? []
    static func title(_ id:String)->[String] {(all.first { $0.id==id }?.name ?? ["City","Stadt"]).map { $0+" in 3D" }}
    static func file(_ name:String)->Data? {
        guard let packed=try? Data(contentsOf:CollectionFiles.url("cities/"+name)) else {return nil}
        return try? (packed as NSData).decompressed(using:.zlib) as Data
    }
    static func numbers(_ name:String)->[Int16] {
        guard let data=file(name) else {return []}
        return data.withUnsafeBytes { Array($0.bindMemory(to:Int16.self)) }
    }
}

typealias Flat=SIMD2<Double>
func corners(_ ring:[Double])->[Flat] {stride(from:0,to:ring.count-1,by:2).map { Flat(ring[$0],ring[$0+1]) }}
func inside(_ ring:[Flat],_ x:Double,_ z:Double)->Bool {
    var odd=false,j=ring.count-1
    for i in ring.indices {
        let a=ring[i],b=ring[j]
        if (a.y>z) != (b.y>z),x<(b.x-a.x)*(z-a.y)/(b.y-a.y)+a.x {odd.toggle()}
        j=i
    }
    return odd
}

/// The heights of the ground, along the same triangles as its mesh.
struct CityLand:Sendable {
    let nx,ny:Int
    let x1,z1:Double
    let heights:[Float]
    init(_ ground:CityPlan.Ground,_ file:String) {
        nx=ground.nx;ny=ground.ny;x1=ground.x;z1=ground.z
        let read=CityPlan.numbers(file)
        heights=read.count==nx*ny ? read.map { Float($0)/20 }:[Float](repeating:0,count:ground.nx*ground.ny)
    }
    func at(_ x:Double,_ z:Double)->Double {
        let u=max(0,min(Double(nx)-1.001,(x+x1)/(2*x1)*Double(nx-1))),v=max(0,min(Double(ny)-1.001,(z+z1)/(2*z1)*Double(ny-1)))
        let i=Int(u),j=Int(v),a=u-Double(i),b=v-Double(j),n=j*nx+i
        func h(_ k:Int)->Double {Double(heights[k])}
        return a+b<=1 ? h(n)*(1-a-b)+h(n+1)*a+h(n+nx)*b:h(n+nx+1)*(a+b-1)+h(n+1)*(1-b)+h(n+nx)*(1-a)
    }
    /// Places and directions of the ground, six numbers each.
    func mesh(far:Bool)->[Float] {
        var out=[Float](repeating:0,count:nx*ny*6)
        let dx=2*x1/Double(nx-1),dz=2*z1/Double(ny-1)
        func lift(_ i:Int,_ j:Int)->Float {
            let h=heights[j*nx+i]
            if far {return h}
            // Without a wide country around it the ground runs out level.
            let e=min(1,min(x1-abs(Double(i)*dx-x1),z1-abs(Double(j)*dz-z1))/600)
            return 2.1+(h-2.1)*Float(e*e*(3-2*e))
        }
        for j in 0..<ny {
            for i in 0..<nx {
                let k=(j*nx+i)*6,l=max(0,i-1),r=min(nx-1,i+1),u=max(0,j-1),d=min(ny-1,j+1)
                let side=simd_normalize(SIMD3<Float>((lift(l,j)-lift(r,j))/Float(Double(r-l)*dx),1,(lift(i,u)-lift(i,d))/Float(Double(d-u)*dz)))
                out[k]=Float(Double(i)*dx-x1);out[k+1]=lift(i,j);out[k+2]=Float(Double(j)*dz-z1)
                out[k+3]=side.x;out[k+4]=side.y;out[k+5]=side.z
            }
        }
        return out
    }
    var index:[UInt32] {
        var out:[UInt32]=[]
        out.reserveCapacity((nx-1)*(ny-1)*6)
        for j in 0..<ny-1 {
            for i in 0..<nx-1 {
                let a=UInt32(j*nx+i),b=a+UInt32(nx)
                out+=[a,b,a+1,b,b+1,a+1]
            }
        }
        return out
    }
}

/// The random numbers of the website, so that the same houses get the same colours.
struct Chance {
    private var seed:UInt32
    init(_ seed:UInt32) {self.seed=seed}
    mutating func next()->Double {
        seed=seed &+ 0x6d2b79f5
        var t=(seed^(seed>>15)) &* (1|seed)
        t=(t &+ ((t^(t>>7)) &* (61|t)))^t
        return Double(t^(t>>14))/4294967296
    }
}

/// The smallest rectangle around a ring: its middle, the direction of its long side, length and width.
struct Frame {
    var x,z,ux,uz,l,w:Double
    init(x:Double,z:Double,ux:Double,uz:Double,l:Double,w:Double) {self.x=x;self.z=z;self.ux=ux;self.uz=uz;self.l=l;self.w=w}
    init?(_ ring:[Flat]) {
        var best:(area:Double,ux:Double,uz:Double,a0:Double,a1:Double,b0:Double,b1:Double)?
        for i in ring.indices {
            let d=ring[(i+1)%ring.count]-ring[i],l=simd_length(d)
            if l<0.5 {continue}
            let ux=d.x/l,uz=d.y/l
            var a0=Double.infinity,a1 = -a0,b0=a0,b1 = -a0
            for p in ring {let a=p.x*ux+p.y*uz,b = -p.x*uz+p.y*ux;a0=min(a0,a);a1=max(a1,a);b0=min(b0,b);b1=max(b1,b)}
            if best==nil || (a1-a0)*(b1-b0)<best!.area-0.01 {best=((a1-a0)*(b1-b0),ux,uz,a0,a1,b0,b1)}
        }
        guard let f=best else {return nil}
        let a=(f.a0+f.a1)/2,b=(f.b0+f.b1)/2
        self.init(x:a*f.ux-b*f.uz,z:a*f.uz+b*f.ux,ux:f.ux,uz:f.uz,l:f.a1-f.a0,w:f.b1-f.b0)
        if l<w {self=Frame(x:x,z:z,ux:-uz,uz:ux,l:w,w:l)}
    }
    func put(_ a:Double,_ b:Double,_ y:Double)->SIMD3<Double> {SIMD3(x+a*ux-b*uz,y,z+a*uz+b*ux)}
}

/// Houses and trees, built on the device from their places. Port of house() and tree() in src/cityModel.js.
struct CityWalls {
    /// 28 bytes, as the graphics card reads them.
    struct Corner {
        var x,y,z:Float
        var side:(Int8,Int8,Int8)
        var kind:UInt8
        var ink:(UInt8,UInt8,UInt8)
        var tall:UInt8
        var u,v:Float
    }
    typealias P=SIMD3<Double>
    typealias Ink=(UInt8,UInt8,UInt8)
    private static let plain=0,windows=1,tiles=3,house=16
    private(set) var corners:[Corner]=[]

    private static func ink(_ hex:String)->Ink {
        let n=Int(hex,radix:16) ?? 0
        return ink([Double(n>>16)/255,Double(n>>8&255)/255,Double(n&255)/255])
    }
    private static func ink(_ c:[Double])->Ink {
        let l=c.map { UInt8((255*($0<=0.04045 ? $0/12.92:pow(($0+0.055)/1.055,2.4))).rounded()) }
        return (l[0],l[1],l[2])
    }
    private static let limed=["e9dfc8","e3d3b3","dcc8a2","eee4d0","d8bd95"].map(ink)
    private static let walls=["e3cfa8","dcc096","d3ab7c","e8dabd","cf9f78","d9b58c","c98f68"].map(ink)
    private static let roofs=["b26a4a","a86143","ba7752","9d5b41","b87350","a96d50"].map(ink)
    private static let thatch=["9a8253","8a7449"].map(ink)
    private static let fronts=["d9cbaa","cdbb95","e0d4b8","c9b592","d3c09a","bfa98a"].map(ink)
    private static let northern=["a4583f","96503a","b0674a","8b4b39","a9614a","9c6a50","7f5445","b57355"].map(ink)
    private static let slates=["6f7780","7d858c","666c74"].map(ink),brick=ink("c08a63"),dim=ink("4d3d30")
    private static let wood=ink("8b6b48"),terrace=ink("cdb78f")
    private static let cypress=ink([0.24,0.34,0.2]),crown=[ink([0.3,0.41,0.22]),ink([0.33,0.45,0.24])],bush=[ink([0.37,0.48,0.28]),ink([0.42,0.53,0.31])]

    private mutating func tri(_ a:P,_ b:P,_ c:P,_ ink:Ink,_ kind:Int=0,_ tall:Double=0,_ s:Flat = .zero,_ t:Flat = .zero,_ u:Flat = .zero) {
        let n=simd_cross(b-a,c-a),l=simd_length(n)
        guard l>1e-9 else {return}
        let side=(Int8((n.x/l*127).rounded()),Int8((n.y/l*127).rounded()),Int8((n.z/l*127).rounded()))
        for (p,q) in [(a,s),(b,t),(c,u)] {
            corners.append(Corner(x:Float(p.x),y:Float(p.y),z:Float(p.z),side:side,kind:UInt8(kind),ink:ink,tall:UInt8((tall*25).rounded()),u:Float(q.x),v:Float(q.y)))
        }
    }
    private mutating func quad(_ a:P,_ b:P,_ c:P,_ d:P,_ ink:Ink,_ kind:Int=0,_ wide:Double=1,_ high:Double=1,_ from:Double=0,_ left:Double=0) {
        var tall=0.0
        if kind>0 {
            let t=simd_length(d-a)/(high-from),w=simd_length(b-a)/wide,k=t/w
            tall=max(0.05,min(9.5,k.isFinite && k != 0 ? k:1))
        }
        tri(a,b,c,ink,kind,tall,Flat(left,from),Flat(left+wide,from),Flat(left+wide,high))
        tri(a,c,d,ink,kind,tall,Flat(left,from),Flat(left+wide,high),Flat(left,high))
    }
    private mutating func box(_ f:Frame,_ a0:Double,_ a1:Double,_ b0:Double,_ b1:Double,_ y0:Double,_ y1:Double,_ ink:Ink,roof:Bool=true,top:Ink?=nil) {
        func p(_ a:Double,_ b:Double,_ y:Double)->P {f.put(a,b,y)}
        quad(p(a0,b1,y0),p(a1,b1,y0),p(a1,b1,y1),p(a0,b1,y1),ink)
        quad(p(a1,b0,y0),p(a0,b0,y0),p(a0,b0,y1),p(a1,b0,y1),ink)
        quad(p(a1,b1,y0),p(a1,b0,y0),p(a1,b0,y1),p(a1,b1,y1),ink)
        quad(p(a0,b0,y0),p(a0,b1,y0),p(a0,b1,y1),p(a0,b0,y1),ink)
        if roof {quad(p(a0,b1,y1),p(a1,b1,y1),p(a1,b0,y1),p(a0,b0,y1),top ?? ink)}
    }
    private mutating func gable(_ f:Frame,_ a0:Double,_ a1:Double,_ b0:Double,_ b1:Double,_ y:Double,_ rise:Double,_ roof:Ink,_ end:Ink) {
        func p(_ a:Double,_ b:Double,_ h:Double)->P {f.put(a,b,h)}
        let mid=(b0+b1)/2,slope=hypot((b1-b0)/2,rise)
        quad(p(a0,b1,y),p(a1,b1,y),p(a1,mid,y+rise),p(a0,mid,y+rise),roof,Self.tiles,a1-a0,slope)
        quad(p(a1,b0,y),p(a0,b0,y),p(a0,mid,y+rise),p(a1,mid,y+rise),roof,Self.tiles,a1-a0,slope)
        tri(p(a1,b1,y),p(a1,b0,y),p(a1,mid,y+rise),end)
        tri(p(a0,b0,y),p(a0,b1,y),p(a0,mid,y+rise),end)
    }
    private mutating func hip(_ f:Frame,_ a0:Double,_ a1:Double,_ b0:Double,_ b1:Double,_ y:Double,_ rise:Double,_ roof:Ink) {
        func p(_ a:Double,_ b:Double,_ h:Double)->P {f.put(a,b,h)}
        let mid=(b0+b1)/2,half=(b1-b0)/2,slope=hypot(half,rise),l=p(a0+half,mid,y+rise),r=p(a1-half,mid,y+rise)
        quad(p(a0,b1,y),p(a1,b1,y),r,l,roof,Self.tiles,a1-a0,slope)
        quad(p(a1,b0,y),p(a0,b0,y),l,r,roof,Self.tiles,a1-a0,slope)
        tri(p(a1,b1,y),p(a1,b0,y),r,roof,Self.tiles,0,.zero,Flat(b1-b0,0),Flat(half,slope))
        tri(p(a0,b0,y),p(a0,b1,y),l,roof,Self.tiles,0,.zero,Flat(b1-b0,0),Flat(half,slope))
    }
    private mutating func drum(_ x:Double,_ z:Double,_ r0:Double,_ r1:Double,_ y0:Double,_ y1:Double,_ ink:Ink,_ n:Int) {
        let first=corners.count
        func p(_ i:Int,_ r:Double,_ y:Double)->P {let t=Double(i)/Double(n)*2*Double.pi;return P(x+r*cos(t),y,z-r*sin(t))}
        for i in 0..<n {
            if r1<0.01 {tri(p(i,r0,y0),p(i+1,r0,y0),P(x,y1,z),ink)}
            else {quad(p(i,r0,y0),p(i+1,r0,y0),p(i+1,r1,y1),p(i,r1,y1),ink)}
        }
        guard n>5 else {return}
        // Rounds off the light.
        for i in first..<corners.count {
            let u=Double(corners[i].x)-x,v=Double(corners[i].z)-z,l=hypot(u,v)
            if l<0.01 {continue}
            let up=Double(corners[i].side.1),flat=max(0,127*127-up*up).squareRoot()
            corners[i].side.0=Int8((u/l*flat).rounded());corners[i].side.2=Int8((v/l*flat).rounded())
        }
    }

    struct Home:Sendable {
        let x,z,ux,uz,l,w,h,tint,shape:Double
        init(_ n:ArraySlice<Int16>,_ grid:Double) {
            let v=n.map(Double.init)
            x=v[0]/grid;z=v[1]/grid;ux=v[2]/32000;uz=v[3]/32000;l=v[4]/100;w=v[5]/100;h=v[6]/100;tint=v[7]/32000;shape=v[8]/32000
        }
    }
    struct Plant:Sendable {
        let x,z,h,kind:Double
        init(_ n:ArraySlice<Int16>,_ grid:Double) {let v=n.map(Double.init);x=v[0]/grid;z=v[1]/grid;h=v[2]/100;kind=v[3]/32000}
    }

    /// A narrow house of a northern city: high roof, its ridge or its gable to the street, chimneys on the walls between neighbours.
    private mutating func townhouse(_ f:Frame,_ q:Home,_ low:Double,_ y:Double,near:Bool) {
        let h=q.h,tint=q.tint,wall=Self.fronts[Int(tint*97)%Self.fronts.count],roof=q.shape>0.8 ? Self.slates[Int(tint*31)%3]:Self.northern[Int(tint*61)%Self.northern.count]
        let turned=q.shape<0.38 && f.w>f.l,g=turned ? Frame(x:f.x,z:f.z,ux:-f.uz,uz:f.ux,l:f.w,w:f.l):f,l=g.l,w=g.w,rise=min(6.5,w*0.46),floor=h/max(1,(h/3.1).rounded())
        func face(_ a:Double,_ b:Double,_ c:Double,_ d:Double,_ long:Double,_ m:inout CityWalls) {
            func p(_ a:Double,_ b:Double,_ y:Double)->P {g.put(a*l/2,b*w/2,y)}
            m.quad(p(a,b,low),p(c,d,low),p(c,d,y+h),p(a,b,y+h),wall,near ? Self.house:Self.windows,max(1,(long/2.6).rounded()),h/floor,(low-y)/floor,Double(Int(tint*50)*7))
        }
        face(-1,1,1,1,l,&self);face(1,-1,-1,-1,l,&self);face(1,1,1,-1,w,&self);face(-1,-1,-1,1,w,&self)
        let over=near ? 0.4:0
        gable(g,-l/2,l/2,-w/2-over,w/2+over,y+h,rise,roof,wall)
        if !near {return}
        for s in tint<0.5 ? [-1.0]:[-1,1] {box(g,s*(l/2-0.45)-0.4,s*(l/2-0.45)+0.4,-w*0.12,w*0.04,y+h+rise*0.5,y+h+rise+1.5,Self.brick)}
        // Windows in the roof
        guard l>5,!turned else {return}
        let n=l>8 ? 2:1
        for s in [-1.0,1] {
            for i in 0..<n {
                let a=(Double(i)-Double(n-1)/2)*l*0.42,b=s*w*0.33,q=y+h+rise*0.2,c=b+s*0.03
                box(g,a-0.65,a+0.65,min(b,b-s*1.6),max(b,b-s*1.6),q,q+1.6,wall,top:roof)
                quad(g.put(a-s*0.4,c,q+0.3),g.put(a+s*0.4,c,q+0.3),g.put(a+s*0.4,c,q+1.35),g.put(a-s*0.4,c,q+1.35),Self.dim)
            }
        }
    }
    /// style: 0 huts, 1 low houses around a yard as in Greece, 2 those of Rome, 3 narrow houses with high roofs. near adds everything that shows from close by.
    mutating func add(_ q:Home,_ land:CityLand,_ style:Int,near:Bool) {
        let huts=style==0,greek=style==1,bay=greek ? 5:3.2,skin=greek ? Self.windows:Self.house
        let f=Frame(x:q.x,z:q.z,ux:q.ux,uz:q.uz,l:q.l,w:q.w),l=q.l,w=q.w,h=q.h,tint=q.tint,shape=q.shape
        let at=[(-0.5,-0.5),(0.5,-0.5),(0.5,0.5),(-0.5,0.5)].map { a,b in let p=f.put(a*l,b*w,0);return land.at(p.x,p.z) }
        let y=(at.max()!+at.min()!)/2,low=at.min()!-1
        if style==3 {return townhouse(f,q,low,y,near:near)}
        let ink=greek ? Self.limed[Int(tint*97)%Self.limed.count]:Self.walls[Int(tint*97)%Self.walls.count]
        let roof=huts ? Self.thatch[Int(tint*31)%2]:Self.roofs[Int(tint*61)%Self.roofs.count]
        let rise=huts ? h*0.5:min(l,w)*0.2,floor=h/max(1,(h/3.4).rounded()),over=0.6
        func front(_ p0:P,_ p1:P,_ h1:Double,_ long:Double,_ m:inout CityWalls) {
            m.quad(p0,p1,P(p1.x,y+h1,p1.z),P(p0.x,y+h1,p0.z),ink,skin,max(1,(long/bay).rounded()),h1/floor,(low-y)/floor,Double(Int(tint*50)*7))
        }
        func block(_ a0:Double,_ a1:Double,_ b0:Double,_ b1:Double,_ h1:Double,_ m:inout CityWalls) {
            func p(_ a:Double,_ b:Double)->P {f.put(a,b,low)}
            front(p(a0,b1),p(a1,b1),h1,a1-a0,&m);front(p(a1,b0),p(a0,b0),h1,a1-a0,&m);front(p(a1,b1),p(a1,b0),h1,b1-b0,&m);front(p(a0,b0),p(a0,b1),h1,b1-b0,&m)
        }
        func balcony(_ m:inout CityWalls) {
            if huts || !near || h<9 || (tint*13).truncatingRemainder(dividingBy:1)>0.42 {return}
            let s=tint<0.5 ? 1.0:-1,b=s*w/2,q=y+floor
            m.box(f,-l*0.42,l*0.42,min(b,b+s),max(b,b+s),q,q+1.1,Self.wood)
        }
        if !huts,greek ? w>9.5 && shape<0.8:w>17 && shape<0.62 {
            // A block around a yard, its roofs sloping to both sides.
            let d=w*0.27
            func ring(_ e:Double,_ t:Double)->[P] {[(-1.0,-1.0),(1,-1),(1,1),(-1,1)].map { a,b in f.put(a*(l/2-e),b*(w/2-e),t) }}
            let o=ring(0,low)
            if !near {
                let top=ring(0,y+h),n=ring(d,y+h+0.8),yard=ring(d,y)
                for i in 0..<4 {
                    let j=(i+1)%4,long=i%2==1 ? w:l
                    front(o[j],o[i],h,long,&self)
                    quad(top[j],top[i],n[i],n[j],roof,Self.tiles,long,d)
                    quad(yard[i],yard[j],n[j],n[i],ink,Self.windows,max(1,((long-2*d)/3.2).rounded()),h/floor)
                }
                return
            }
            let eave=ring(-over,y+h-0.15),top=ring(d*0.5,y+h+d*0.22),yard=ring(d,y+h-0.15),n=ring(d,y)
            for i in 0..<4 {
                let j=(i+1)%4,long=i%2==1 ? w:l
                front(o[j],o[i],h,long,&self)
                quad(eave[j],eave[i],top[i],top[j],roof,Self.tiles,long,d*0.6);quad(yard[i],yard[j],top[j],top[i],roof,Self.tiles,long,d*0.6)
                quad(n[i],n[j],yard[j],yard[i],ink,skin,max(1,((long-2*d)/3.2).rounded()),h/floor,0,3)
            }
            return balcony(&self)
        }
        func cover(_ a0:Double,_ a1:Double,_ b0:Double,_ b1:Double,_ h1:Double,_ up:Double,_ m:inout CityWalls) {
            if shape>0.8 {m.hip(f,a0-over,a1+over,b0-over,b1+over,y+h1-0.12,up,roof)}
            else {m.gable(f,a0-over,a1+over,b0-over,b1+over,y+h1-0.12,up,roof,ink)}
        }
        if huts {
            box(f,-l/2,l/2,-w/2,w/2,low,y+h,ink,roof:false)
            return gable(f,-l/2-0.5,l/2+0.5,-w/2-0.5,w/2+0.5,y+h,rise,roof,ink)
        }
        if !near {
            block(-l/2,l/2,-w/2,w/2,h,&self)
            return gable(f,-l/2,l/2,-w/2,w/2,y+h,rise,roof,ink)
        }
        if l>11,shape<0.45 {
            // A lower wing at one end.
            let cut=(shape<0.22 ? 1:-1)*l*0.12,a=(-l/2,cut),b=(cut,l/2),(big,small)=cut>0 ? (a,b):(b,a),h2=max(3.2,h-floor*(1+Double(Int(tint*2))))
            block(big.0,big.1,-w/2,w/2,h,&self);cover(big.0,big.1,-w/2,w/2,h,rise,&self)
            block(small.0,small.1,-w*0.44,w*0.44,h2,&self);cover(small.0,small.1,-w*0.44,w*0.44,h2,rise*0.9,&self)
        }else if shape>0.93,w>10,w<17 {
            // A flat roof with a parapet and a room on it.
            block(-l/2,l/2,-w/2,w/2,h+0.9,&self)
            quad(f.put(-l/2,w/2,y+h),f.put(l/2,w/2,y+h),f.put(l/2,-w/2,y+h),f.put(-l/2,-w/2,y+h),Self.terrace)
            box(f,-l*0.3,l*0.05,-w*0.28,w*0.12,y+h,y+h+2.8,ink,roof:false)
            gable(f,-l*0.3-0.4,l*0.05+0.4,-w*0.28-0.4,w*0.12+0.4,y+h+2.8,1.2,roof,ink)
        }else {block(-l/2,l/2,-w/2,w/2,h,&self);cover(-l/2,l/2,-w/2,w/2,h,rise,&self)}
        balcony(&self)
    }
    mutating func add(_ t:Plant,_ land:CityLand,near:Bool) {
        let x=t.x,z=t.z,h=t.h,y=land.at(x,z)-0.3
        if !near {
            let pine=t.kind>=0.35 && t.kind<0.6
            return drum(x,z,t.kind<0.35 ? h*0.13:h*0.36,0,pine ? y+h*0.66:y+h*0.1,y+h*0.95,t.kind<0.35 ? Self.cypress:pine ? Self.crown[1]:Self.bush[1],4)
        }
        if t.kind<0.35 {drum(x,z,h*0.13,0,y,y+h,Self.cypress,5)}
        else if t.kind<0.6 {
            drum(x,z,h*0.03,h*0.03,y,y+h*0.7,Self.wood,3);drum(x,z,h*0.12,h*0.42,y+h*0.66,y+h*0.76,Self.crown[0],6);drum(x,z,h*0.42,0,y+h*0.76,y+h,Self.crown[1],6)
        }else {drum(x,z,h*0.2,h*0.34,y,y+h*0.4,Self.bush[0],6);drum(x,z,h*0.34,0,y+h*0.4,y+h*0.85,Self.bush[1],6)}
    }
}

/// The houses and trees of a square of 700 metres.
struct CityBlock:Sendable {
    static let size=700.0
    let x,z:Double
    var homes:[CityWalls.Home]=[]
    var plants:[CityWalls.Plant]=[]
    /// The bodies of the houses, then the trees. ends: where the corners of each house stop.
    struct Walls:Sendable {let corners:[CityWalls.Corner];let ends:[Int]}
    func walls(_ land:CityLand,_ style:Int,near:Bool)->Walls {
        var out=CityWalls(),ends:[Int]=[]
        for h in homes {out.add(h,land,style,near:near);ends.append(out.corners.count)}
        for p in plants {out.add(p,land,near:near)}
        return Walls(corners:out.corners,ends:ends)
    }
    static func all(_ file:String,_ grid:Double)->[CityBlock] {
        struct Key:Hashable {let i,j:Int}
        var squares:[Key:CityBlock]=[:]
        func key(_ x:Double,_ z:Double)->Key {Key(i:Int(floor(x/size)),j:Int(floor(z/size)))}
        func empty(_ k:Key)->CityBlock {CityBlock(x:(Double(k.i)+0.5)*size,z:(Double(k.j)+0.5)*size)}
        let a=CityPlan.numbers(file+".houses"),b=CityPlan.numbers(file+".trees")
        for i in stride(from:0,to:a.count-8,by:9) {let h=CityWalls.Home(a[i..<i+9],grid),k=key(h.x,h.z);squares[k,default:empty(k)].homes.append(h)}
        for i in stride(from:0,to:b.count-3,by:4) {let p=CityWalls.Plant(b[i..<i+4],grid),k=key(p.x,p.z);squares[k,default:empty(k)].plants.append(p)}
        return Array(squares.values)
    }
}
