import SwiftUI
import simd

/// What the shaders in City.metal know about the view.
struct CityLight {
    var view=matrix_identity_float4x4,shadow=matrix_identity_float4x4
    var eye=SIMD3<Float>.zero,haze=SIMD3<Float>.zero
    var near=SIMD4<Float>(0,0,1,0)
    var fog=SIMD2<Float>.zero,half=SIMD2<Float>.zero
    var reach:Float=1
}

/// What the shaders know about rising buildings. Times are in seconds.
struct CityRise {
    var clock:Float=0,spread:Float=0,start:Float=0,depth:Float=0
    var middle=SIMD2<Float>.zero
    var course:Float=0
}

/// How the city fills up after a step forward in time: the monuments one after another, the houses from the middle outwards.
struct CityGrowth {
    /// How long one building takes.
    static let climb=0.9
    var clock=99.0,spread=0.0
    /// When each new monument starts, from 0 to 1.
    var starts:[Int:Double]=[:]
    /// The same for the houses of each square, below zero for those on ground where houses stood before.
    var homes:[[Float]]=[]
    var running:Bool {clock<spread+Self.climb}
    /// How much of an item has risen.
    func risen(_ item:Int)->Double {
        guard running,let start=starts[item] else {return 1}
        return max(0,min(1,(clock-start*spread)/Self.climb))
    }

    init() {}
    /// Port of order() and newHouses() in src/cityView.js.
    init(_ plan:CityPlan,_ fresh:[Int],_ old:[CityBlock],_ new:[CityBlock]) {
        func away(_ x:Double,_ z:Double)->Double {hypot(x-plan.middle[0],z-plan.middle[1])}
        func far(_ i:Int)->Double {away(plan.items[i].spot[0],plan.items[i].spot[1])}
        let order=fresh.sorted { (plan.items[$0].from ?? 0,far($0))<(plan.items[$1].from ?? 0,far($1)) }
        for (n,i) in order.enumerated() {starts[i]=Double(n)/Double(max(1,order.count-1))}
        struct Cell:Hashable {let i,j:Int}
        func cell(_ h:CityWalls.Home)->Cell {Cell(i:Int(floor(h.x/14)),j:Int(floor(h.z/14)))}
        var held:Set<Cell>=[]
        for b in old {for h in b.homes {let c=cell(h);for i in -1...1 {for j in -1...1 {held.insert(Cell(i:c.i+i,j:c.j+j))}}}}
        var most=1.0,count=0
        homes=new.map { $0.homes.map { h in
            if held.contains(cell(h)) {return -1}
            let d=away(h.x,h.z)
            most=max(most,d);count+=1
            return Float(d)
        } }
        homes=zip(homes,new).map { list,block in zip(list,block.homes).map { d,h in d<0 ? -1:d/Float(most)*0.9+Float(h.tint)*0.1 } }
        guard count+order.count>0 else {return}
        spread=count>40 ? 2.1:min(2.1,Double(order.count+count-1)*0.16)
        clock=0
    }
}

/// A period of a city, ready to be drawn.
struct CityStage:Sendable {
    let index:Int
    let land:CityLand
    let ground:[Float]
    let blocks:[CityBlock]
    /// The plain bodies of all houses, one list for each block.
    let far:[CityBlock.Walls]
    let painter:CityGround
    let sheet,gardens:Data?
    static let width=3072
    static func height(_ g:CityPlan.Ground)->Int {Int((Double(width)*g.z/g.x).rounded())}

    static func make(_ plan:CityPlan,_ index:Int)->CityStage {
        let file="\(plan.id)-\(index)",period=plan.periods[index],land=CityLand(plan.ground,file+".heights"),blocks=CityBlock.all(file,plan.grid),painter=CityGround(plan,period,blocks.flatMap(\.homes)),g=plan.ground
        return CityStage(index:index,land:land,ground:land.mesh(far:g.far),blocks:blocks,far:blocks.map { $0.walls(land,period.style,near:false) },painter:painter,
                         sheet:painter.paint(width:width,height:height(g),x0:-g.x,z0:-g.z,scale:Double(width)/(2*g.x),near:false),
                         gardens:painter.gardenSheet())
    }
}

/// A city in 3D: its period, the camera, names and the choice of a building.
@MainActor @Observable
final class CityScene {
    /// The camera looks at a place from a distance. bearing is the direction of the look, clockwise from north, down the angle from straight above.
    struct Pose {
        var at=SIMD3<Double>.zero
        var distance=4300.0,bearing=20.0,down=0.88
        var eye:SIMD3<Double> {
            let a=bearing*Double.pi/180
            return at+SIMD3(-sin(a)*sin(down),cos(down),cos(a)*sin(down))*distance
        }
        func towards(_ b:Pose,_ k:Double)->Pose {
            var p=self
            p.at+=(b.at-at)*k;p.distance*=pow(b.distance/distance,k)
            p.bearing+=remainder(b.bearing-bearing,360)*k;p.down+=(b.down-down)*k
            return p
        }
    }
    struct Mark {let item:Int;let text:String;let at:CGPoint;let up:Double;let look:Int;let seen:Double}

    let id:String
    let plan:CityPlan
    private(set) var stage:CityStage?
    /// The period asked for. The picture follows as soon as it is built.
    private(set) var period:Int
    private(set) var playing=false
    private(set) var failed=false
    var names=true
    private(set) var selected:Int?
    private(set) var frame=0
    /// Items that are new in this period, and those of the period before that are gone.
    private(set) var fresh:Set<Int>=[]
    @ObservationIgnored private var gone:[CityPlan.Row]=[]
    @ObservationIgnored private(set) var growth=CityGrowth()
    /// How long the picture of the period before still lies over this one, from 1 to 0.
    @ObservationIgnored private var fading=0.0
    var veil:Double {fading*fading*(3-2*fading)}
    @ObservationIgnored private var pose=Pose()
    @ObservationIgnored private var want=Pose()
    @ObservationIgnored private var flight:(from:Pose,time:Double)?
    @ObservationIgnored private var ready:[Int:CityStage]=[:]
    @ObservationIgnored private var building:Set<Int>=[]
    @ObservationIgnored private var rest=0.0
    @ObservationIgnored private var through=matrix_identity_double4x4
    @ObservationIgnored private(set) var light=CityLight()
    @ObservationIgnored private(set) var still=0.0
    @ObservationIgnored var size=CGSize(width:1300,height:700)
    @ObservationIgnored private var boxes:[Int:(low:Flat,high:Flat,rings:[[Flat]])]=[:]

    init?(_ id:String) {
        guard let plan:CityPlan=CollectionFiles.read("cities/"+id),!plan.periods.isEmpty else {return nil}
        self.id=id;self.plan=plan
        period=plan.periods.firstIndex { $0.year==plan.usual } ?? plan.periods.count-1
        pose=goal(plan.sights[0]);want=pose
    }
    /// The colour of the air far away.
    var haze:SIMD3<Float> {
        let n=Int(plan.haze.dropFirst(),radix:16) ?? 0
        return SIMD3(Float(n>>16),Float(n>>8&255),Float(n&255))/255
    }
    var target:SIMD3<Double> {pose.at}
    var distance:Double {pose.distance}
    var eye:SIMD3<Double> {pose.eye}
    var now:CityPlan.Period {plan.periods[period]}
    var shown:CityPlan.Period? {stage.map { plan.periods[$0.index] }}

    // Periods -------------------------------------------------------------------------------

    func open() {build(period)}
    func close() {playing=false;ready=[:]}
    private func build(_ i:Int) {
        guard plan.periods.indices.contains(i),ready[i]==nil,!building.contains(i),stage?.index != i else {return}
        building.insert(i)
        let plan=plan
        Task {
            let made=await Task.detached(priority:.userInitiated) {CityStage.make(plan,i)}.value
            building.remove(i)
            guard made.sheet != nil else {failed=true;return}
            ready[i]=made
        }
    }
    func choose(_ i:Int) {playing=false;go(i)}
    private func go(_ i:Int) {
        guard plan.periods.indices.contains(i) else {return}
        period=i;rest=0
        build(i)
    }
    func step(_ by:Int) {choose(max(0,min(plan.periods.count-1,period+by)))}
    func toggle() {
        playing.toggle()
        guard playing else {return}
        go(period>=plan.periods.count-1 ? 0:period+1)
    }
    private func show(_ next:CityStage) {
        let last=stage,before=last.map { plan.periods[$0.index] },moves=last != nil && !UIAccessibility.isReduceMotionEnabled
        stage=next
        // Only this period and the next stay in memory.
        ready=ready.filter { $0.key==next.index+1 }
        let rows=plan.periods[next.index].rows
        fresh=[]
        if let before,before.year<plan.periods[next.index].year {
            let old=Set(before.rows.map(\.item)),called=Set(before.rows.map { plan.items[$0.item].name[0] }.filter { !$0.isEmpty })
            fresh=Set(rows.map(\.item).filter { !old.contains($0) && !called.contains(plan.items[$0].name[0]) })
        }
        growth=CityGrowth()
        if moves,let last,let before,before.year<plan.periods[next.index].year {
            growth=CityGrowth(plan,rows.filter { $0.solid>=0 && fresh.contains($0.item) }.map(\.item),last.blocks,next.blocks)
        }
        fading=moves ? 1:0
        let here=Set(rows.map(\.item))
        gone=moves ? before!.rows.filter { !here.contains($0.item) }:[]
        if let i=selected,!rows.contains(where:{ $0.item==i }) {selected=nil}
        boxes=[:]
        for r in rows where r.top != nil && r.solid>=0 {
            let rings=plan.items[r.item].parts.compactMap { $0.first.map(corners) }
            guard !rings.isEmpty else {continue}
            var low=rings[0][0],high=low
            for p in rings.joined() {low=min(low,p);high=max(high,p)}
            boxes[r.item]=(low,high,rings)
        }
    }

    // Camera --------------------------------------------------------------------------------

    private func ground(_ x:Double,_ z:Double)->Double {stage?.land.at(x,z) ?? 20}
    private func goal(_ s:CityPlan.Sight)->Pose {
        let x=s.at[0],z=s.at[1]
        return Pose(at:SIMD3(x,ground(x,z)+6,z),distance:s.far,bearing:s.turn,down:s.tilt ?? (s.far>2500 ? 0.88:1.02))
    }
    private func fly(_ to:Pose) {want=to;flight=UIAccessibility.isReduceMotionEnabled ? nil:(pose,0);if flight==nil {pose=to}}
    func look(_ s:CityPlan.Sight) {
        if let first=s.first,now.year<first,let i=plan.periods.firstIndex(where:{ $0.year==plan.usual }) {choose(i)}
        if let when=s.when,now.year != when,let i=plan.periods.firstIndex(where:{ $0.year==when }) {choose(i)}
        fly(goal(s))
    }
    /// A place of a guided story in its year, as #rome-3d?year=-44&at=12.4755,41.8950 opens it on the website.
    func tell(_ year:Int,_ place:String?) {
        selected=nil
        choose(plan.periods.lastIndex { $0.year<=year } ?? 0)
        guard let at=place.flatMap({ plan.places?[$0] }) else {return reset()}
        fly(Pose(at:SIMD3(at[0],ground(at[0],at[1])+6,at[1]),distance:650,bearing:plan.sights[0].turn,down:1.02))
    }
    func look(item i:Int) {
        guard let box=boxes[i] else {return}
        let c=(box.low+box.high)/2,wide=simd_length(box.high-box.low)
        var p=want
        p.at=SIMD3(c.x,ground(c.x,c.y)+6,c.y);p.distance=max(160,min(1100,wide*2.2));p.down=1.05
        fly(p)
    }
    func reset() {selected=nil;fly(goal(plan.sights[0]))}
    func zoom(by k:Double) {var p=want;p.distance=max(70,min(9000,p.distance/k));fly(p)}
    func turn(_ bearing:Double,_ down:Double) {var p=want;p.bearing+=bearing;p.down=max(0.02,min(1.5,p.down+down));fly(p)}
    func nudge(_ dx:Double,_ dy:Double) {
        let a=want.bearing*Double.pi/180,k=want.distance*0.16
        var p=want
        p.at+=SIMD3(cos(a),0,sin(a))*(dx*k)-SIMD3(sin(a),0,-cos(a))*(dy*k)
        fly(held(p))
    }
    var closest:Bool {want.distance<130}
    private func held(_ p:Pose)->Pose {
        var p=p
        let g=plan.ground
        p.at.x=max(-g.x*0.9,min(g.x*0.9,p.at.x));p.at.z=max(-g.z*0.9,min(g.z*0.9,p.at.z))
        p.at.y=ground(p.at.x,p.at.z)+6
        return p
    }

    // One picture ---------------------------------------------------------------------------

    func tick(_ dt:Double,_ input:PadInput) {
        if stage?.index != period,let next=ready[period] {show(next)}
        if playing,stage?.index==period {
            rest+=dt
            if period<plan.periods.count-1 {
                build(period+1)
                if rest>5.4 {go(period+1)}
            }else if rest>1 {playing=false}
        }
        if input.step != 0 {step(input.step)}
        let before=pose
        if input.move != .zero || input.turn != .zero || input.zoom != 0 {
            flight=nil
            let a=pose.bearing*Double.pi/180,k=pose.distance*dt*0.75
            var p=pose
            p.at+=SIMD3(cos(a),0,sin(a))*(input.move.dx*k)-SIMD3(sin(a),0,-cos(a))*(input.move.dy*k)
            p.bearing+=input.turn.dx*dt*70;p.down=max(0.02,min(1.5,p.down+input.turn.dy*dt*0.7))
            p.distance=max(70,min(9000,p.distance*exp(-input.zoom*dt*1.6)))
            let y=p.at.y
            p=held(p)
            // The view follows the hills gently.
            p.at.y=y+(p.at.y-y)*(1-exp(-dt*6))
            pose=p;want=p
        }else if let f=flight {
            let time=f.time+dt,k=min(1,time/0.9)
            pose=f.from.towards(want,k*k*(3-2*k))
            flight=k<1 ? (f.from,time):nil
        }
        let moved=simd_length(pose.eye-before.eye)+simd_length(pose.at-before.at)>0.001
        still=moved ? 0:still+dt
        // The first picture after building takes long. The city does not leap over it.
        if growth.running {growth.clock+=min(0.05,dt)}
        // The old picture does not fit the city once the view moves.
        fading=max(0,fading-min(0.05,dt)/1.2*(moved ? 6:1))
        var eye=pose.eye
        eye.y=max(eye.y,ground(eye.x,eye.z)+14)
        let near=max(2,pose.distance/60),aspect=max(0.1,size.width/max(1,size.height))
        through=View3D.perspective(38*Double.pi/180,aspect,near,40000)*View3D.look(eye,pose.at)
        light.view=View3D.single(through);light.eye=SIMD3<Float>(eye)
        light.haze=haze;light.fog=SIMD2(Float(plan.fog[0]),Float(plan.fog[1]));light.half=SIMD2(Float(plan.ground.x),Float(plan.ground.z))
        frame &+= 1
    }
    /// The view of the sun around the place in view.
    static func shadow(_ at:SIMD3<Double>,_ reach:Double)->simd_float4x4 {
        let to=SIMD3(at.x,20,at.z),from=to+simd_normalize(SIMD3(-0.62,0.68,0.46))*6000
        return View3D.single(View3D.flat(reach,100,13000)*View3D.look(from,to))
    }
    /// Whether a ball may be in the picture.
    func sees(_ c:SIMD3<Double>,_ r:Double)->Bool {
        let t=through.transpose
        for p in [t[3]+t[0],t[3]-t[0],t[3]+t[1],t[3]-t[1],t[2]] {
            let l=simd_length(SIMD3(p.x,p.y,p.z))
            if simd_dot(SIMD3(p.x,p.y,p.z),c)+p.w < -r*l {return false}
        }
        return true
    }

    // Names and choice ----------------------------------------------------------------------

    private func screen(_ p:SIMD3<Double>)->CGPoint? {
        let q=through*SIMD4(p.x,p.y,p.z,1)
        guard q.w>1,abs(q.x)<q.w,abs(q.y)<q.w else {return nil}
        return CGPoint(x:(q.x/q.w+1)*size.width/2,y:(1-q.y/q.w)*size.height/2)
    }
    /// Names that may show, the most important first.
    func marks(_ tr:Lang)->[Mark] {
        guard let shown else {return []}
        let far=pose.distance,eye=pose.eye,light=plan.light==true,reach=[14000.0,light ? 9500:4200,light ? 3200:1900,900,500,300]
        var found:[(Mark,Double)]=[]
        for (r,left) in shown.rows.map({ ($0,false) })+(fading>0 ? gone:[]).map({ ($0,true) }) {
            guard let top=r.top else {continue}
            let item=plan.items[r.item],rank=min(5,item.rank ?? 5),new=fresh.contains(r.item)
            if item.district ? far<900:item.lines && far>1500 {continue}
            // The river has wide letters of its own on a city with light names.
            let stream=light && item.main==true
            let away=simd_length(SIMD3(item.spot[0],top,item.spot[1])-eye)
            if !item.district,away>reach[rank],!(new && rank<3 && away<9000),r.item != selected {continue}
            guard let at=screen(SIMD3(item.spot[0],top+(item.district ? 14:3),item.spot[1])) else {continue}
            found.append((Mark(item:r.item,text:tr(item.name),at:at,up:item.district || stream ? 0:24,look:r.item==selected ? 3:stream ? 4:item.district ? 2:new ? 1:0,seen:left ? veil:growth.risen(r.item)),
                          Double(rank)*2500+away+(item.district ? 1500:0)-(new ? 9000:0)-(r.item==selected ? 90000:0)))
        }
        return found.sorted { $0.1<$1.1 }.map(\.0)
    }
    func row(_ item:Int)->CityPlan.Row? {shown?.rows.first { $0.item==item }}
    func select(_ i:Int?) {selected=i}
    /// The building in the middle of the picture.
    func pick()->Bool {
        let eye=pose.eye,go=simd_normalize(pose.at-eye)
        var best:(Int,Double)?
        var t=0.0
        while t<9000 {
            let p=eye+go*t
            if p.y<ground(p.x,p.z)-2 {break}
            for r in shown?.rows ?? [] {
                guard let top=r.top,p.y<top+1,let b=boxes[r.item],p.x>b.low.x,p.x<b.high.x,p.z>b.low.y,p.z<b.high.y,b.rings.contains(where:{ inside($0,p.x,p.z) }) else {continue}
                let size=(b.high.x-b.low.x)*(b.high.y-b.low.y)
                if size<best?.1 ?? .infinity {best=(r.item,size)}
            }
            if best != nil {break}
            t+=max(2,(p.y-ground(p.x,p.z)-60)*0.5)
        }
        guard let i=best?.0,i != selected else {return false}
        selected=i
        return true
    }
}

/// Matrices with the depth from 0 to 1 that Metal wants.
enum View3D {
    static func perspective(_ angle:Double,_ aspect:Double,_ near:Double,_ far:Double)->simd_double4x4 {
        let f=1/tan(angle/2)
        return simd_double4x4(SIMD4(f/aspect,0,0,0),SIMD4(0,f,0,0),SIMD4(0,0,far/(near-far),-1),SIMD4(0,0,far*near/(near-far),0))
    }
    static func flat(_ reach:Double,_ near:Double,_ far:Double)->simd_double4x4 {
        simd_double4x4(SIMD4(1/reach,0,0,0),SIMD4(0,1/reach,0,0),SIMD4(0,0,1/(near-far),0),SIMD4(0,0,near/(near-far),1))
    }
    static func look(_ eye:SIMD3<Double>,_ to:SIMD3<Double>)->simd_double4x4 {
        let z=simd_normalize(eye-to),x=simd_normalize(simd_cross(SIMD3(0,1,0),z)),y=simd_cross(z,x)
        return simd_double4x4(SIMD4(x.x,y.x,z.x,0),SIMD4(x.y,y.y,z.y,0),SIMD4(x.z,y.z,z.z,0),SIMD4(-simd_dot(x,eye),-simd_dot(y,eye),-simd_dot(z,eye),1))
    }
    static func single(_ m:simd_double4x4)->simd_float4x4 {simd_float4x4(SIMD4<Float>(m[0]),SIMD4<Float>(m[1]),SIMD4<Float>(m[2]),SIMD4<Float>(m[3]))}
}
