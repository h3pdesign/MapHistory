import SwiftUI
import simd

private let rad=Double.pi/180
private func clamp(_ v:Double,_ a:Double=0,_ b:Double=1)->Double {max(a,min(b,v))}
private func ease(_ k:Double)->Double {let k=clamp(k);return k*k*(3-2*k)}
private func mix(_ a:Double,_ b:Double,_ k:Double)->Double {a+(b-a)*k}
/// The short way from one heading to another, in degrees.
private func swing(_ a:Double,_ b:Double)->Double {remainder(b-a,360)}

/// A sea battle in metres, packed by scripts/tv-sea.mjs. East is +x, south is +z.
struct SeaPlan: Decodable {
    struct Ship:Decodable {
        let model:String?
        let scale,length,beam,height,deck:Double
        let army,look,colours:Int
        let big,schooner,hulk:Bool
        let until,struck,blast:Double?
        let sinking,fire:[Double]?
        /// When a mast falls: bowsprit, fore, main, mizen and the three topmasts.
        let masts:[Double?]
        let lead:Int?
        let label:[String]
        let ports,ensign,staff:[Double]
        let tops,jacks:[[Double]]
    }
    /// A ship or a place, and the view of it: distance, bearing and height in degrees.
    struct Shot:Decodable {
        let t:Double?
        let ship:Int?
        let x,z:Double?
        let name:[String]?
        let view:[Double]?
    }
    struct Hour:Decodable {
        let height:Double
        let colours:[[Double]]
        init(from decoder:Decoder) throws {
            var row=try decoder.unkeyedContainer(),colours:[[Double]]=[]
            height=try row.decode(Double.self)
            while !row.isAtEnd {colours.append(try row.decode([Double].self))}
            self.colours=colours
        }
    }
    struct Kit:Decodable {
        let name:String
        let detail:Int
        let pivots,ports:[Double]
        let length,waist,upper:Double
    }
    struct Kits:Decodable {
        let kits:[Kit]
        let hours:[Hour]
        let flags:[Int]
        let noise:Int
    }
    let step,start,gale,wind:Double
    let approach,flight,size:[Double]
    let anchored,lanterns,coast:Bool
    let shoal,nations,ensigns:[Int]
    let jack:Int
    let waves,sky,guns:[[Double]]
    let moon:[[Double]]?
    let ships:[Ship]
    let shots,views:[Shot]
    private enum CodingKeys:CodingKey {case step,start,gale,wind,approach,flight,size,anchored,lanterns,coast,shoal,nations,ensigns,jack,waves,sky,guns,moon,ships,shots,views}
    init(from decoder:Decoder) throws {
        let c=try decoder.container(keyedBy:CodingKeys.self)
        step=try c.decode(Double.self,forKey:.step);start=try c.decode(Double.self,forKey:.start)
        gale=try c.decode(Double.self,forKey:.gale);wind=try c.decode(Double.self,forKey:.wind)
        approach=try c.decode([Double].self,forKey:.approach);flight=try c.decode([Double].self,forKey:.flight);size=try c.decode([Double].self,forKey:.size)
        anchored=try c.decode(Bool.self,forKey:.anchored);lanterns=try c.decode(Bool.self,forKey:.lanterns);coast=try c.decode(Bool.self,forKey:.coast)
        shoal=try c.decodeIfPresent([Int].self,forKey:.shoal) ?? [];nations=try c.decode([Int].self,forKey:.nations);ensigns=try c.decode([Int].self,forKey:.ensigns)
        jack=try c.decode(Int.self,forKey:.jack)
        waves=try c.decode([[Double]].self,forKey:.waves);sky=try c.decode([[Double]].self,forKey:.sky);guns=try c.decode([[Double]].self,forKey:.guns)
        moon=try c.decodeIfPresent([[Double]].self,forKey:.moon)
        ships=try c.decode([Ship].self,forKey:.ships);shots=try c.decode([Shot].self,forKey:.shots);views=try c.decode([Shot].self,forKey:.views)
    }
}

/// What the shaders read. The fields and their order are those of Light in Sea.metal.
struct SeaLight {
    var projection=matrix_identity_float4x4,view=matrix_identity_float4x4,shadowFrom=matrix_identity_float4x4
    var sun=SIMD3<Float>(0,1,0),sunColour=SIMD3<Float>.zero,zenith=SIMD3<Float>.zero,horizon=SIMD3<Float>.zero,eye=SIMD3<Float>.zero,flashAt=SIMD3<Float>(0,0,1)
    var waves=(SIMD4<Float>.zero,SIMD4<Float>.zero,SIMD4<Float>.zero,SIMD4<Float>.zero,SIMD4<Float>.zero,SIMD4<Float>.zero)
    var marksAt=SIMD4<Float>(0,0,0.001,0),shoalAt=SIMD4<Float>.zero
    var wind=SIMD2<Float>.zero
    var time:Float=0,cloud:Float=0,haze:Float=0,swell:Float=1,flash:Float=0,shadowOn:Float=0,rain:Float=0
}

/// Ships, weather, gunfire and camera of a 3D sea battle. Port of src/seaView.js and src/fleet.js.
@MainActor @Observable
final class SeaScene {
    struct Ship {
        var i=0
        var at=SIMD3<Double>.zero
        var heading=0.0,brace=0.0,full=0.0
        var turn=simd_quatd(ix:0,iy:0,iz:0,r:1)
        func point(_ p:[Double])->SIMD3<Double> {at+turn.act(SIMD3(p[0],p[1],p.count>2 ? p[2]:0))}
    }
    /// The point in view and where it is seen from, in metres and degrees.
    struct Pose {
        var at=SIMD3<Double>.zero
        var distance=1000.0,bearing=0.0,pitch=20.0
        func towards(_ b:Pose,_ k:Double)->Pose {
            Pose(at:at+(b.at-at)*k,distance:exp(mix(log(distance),log(b.distance),k)),bearing:bearing+swing(bearing,b.bearing)*k,pitch:mix(pitch,b.pitch,k))
        }
        var eye:SIMD3<Double> {
            let a=bearing*rad,e=pitch*rad
            return at+SIMD3(-sin(a)*cos(e),sin(e),cos(a)*cos(e))*distance
        }
    }
    enum Puff:Float {case smoke,flash,splash,fire,dark,ember}
    /// One kind of ship at one level of detail, with 24 numbers for each ship.
    struct Berth:Hashable {let name:String;let detail:Int}
    static let puffs=2400

    let plan:SeaPlan
    let id:String
    @ObservationIgnored let kits:SeaPlan.Kits
    @ObservationIgnored private let course:[Float]
    @ObservationIgnored private let steps:Int
    @ObservationIgnored private let hits:[[(Double,Double)]]
    @ObservationIgnored private let began:[Double]
    @ObservationIgnored private let guns:[(from:Double,to:Double,a:Int,b:Int,period:Double,shift:Double)]

    /// Counts the pictures, so that the view and the names over it are drawn together.
    private(set) var frame=0
    /// True while the camera follows the battle.
    private(set) var follows=true
    @ObservationIgnored private(set) var light=SeaLight()
    @ObservationIgnored private(set) var berths:[Berth:[Float]]=[:]
    @ObservationIgnored private(set) var flags:[Float]=[]
    @ObservationIgnored private(set) var lanterns:[Float]=[]
    @ObservationIgnored private(set) var wakes:[Float]=[]
    @ObservationIgnored private(set) var smoke=[Float](repeating:0,count:SeaScene.puffs*12)
    @ObservationIgnored private(set) var shadowView:simd_float4x4?
    @ObservationIgnored var stage=CGSize(width:1300,height:700)
    @ObservationIgnored var boom:((Double,Bool)->Void)?
    @ObservationIgnored private var ships:[Ship?]=[]
    @ObservationIgnored private var pose=Pose()
    @ObservationIgnored private var want=Pose()
    @ObservationIgnored private var tracked:(ship:Int,at:SIMD3<Double>)?
    @ObservationIgnored private var placed=false
    @ObservationIgnored private var clock=100.0
    @ObservationIgnored private var lastT = -1.0
    @ObservationIgnored private var next=0
    @ObservationIgnored private var booms:[Int:Double]=[:]
    @ObservationIgnored private var through=matrix_identity_double4x4
    @ObservationIgnored private var time=0.0

    init?(_ id:String) {
        guard let plan:SeaPlan=CollectionFiles.read("battle-"+id+".sea"),let kits:SeaPlan.Kits=CollectionFiles.read("sea/kits"),
              let data=try? Data(contentsOf:CollectionFiles.url("battle-"+id+".course")) else {return nil}
        self.id=id;self.plan=plan;self.kits=kits
        course=data.withUnsafeBytes { Array($0.bindMemory(to:Float.self)) }
        steps=course.count/3/max(1,plan.ships.count)
        guard steps>1 else {return nil}
        let guns=plan.guns
        hits=plan.ships.indices.map { i in guns.filter { Int($0[3])==i }.map { ($0[0],$0[1]) } }
        began=plan.ships.indices.map { i in guns.filter { Int($0[2])==i || Int($0[3])==i }.map { $0[0] }.min() ?? .infinity }
        self.guns=guns.enumerated().map { i,g in (g[0],g[1],Int(g[2]),Int(g[3]),4+(Double(i)*2.37).truncatingRemainder(dividingBy:3.5),(Double(i)*3.71).truncatingRemainder(dividingBy:7)) }
        let w=plan.waves.map { SIMD4<Float>($0.map(Float.init)) }
        if w.count==6 {light.waves=(w[0],w[1],w[2],w[3],w[4],w[5])}
        light.wind=SIMD2(Float(-sin(plan.wind*rad)),Float(cos(plan.wind*rad)))
        light.shoalAt=SIMD4(0,0,Float(1/plan.size[0]),Float(1/plan.size[1]))
    }

    // Where the ships are ---------------------------------------------------------

    /// A smooth curve through the stored places of a ship: x, z and heading.
    private func place(_ i:Int,_ t:Double)->SIMD3<Double>? {
        guard t<=plan.ships[i].until ?? .infinity else {return nil}
        let n=plan.ships.count,s=clamp((t-plan.start)/plan.step,0,Double(steps)-1.001),f=Int(s),k=s-Double(f),k2=k*k,k3=k2*k
        let share=[(-k3+2*k2-k)/2,(3*k3-5*k2+2)/2,(-3*k3+4*k2+k)/2,(k3-k2)/2]
        var out=SIMD3<Double>.zero
        for r in 0..<4 {
            let o=(min(steps-1,max(0,f-1+r))*n+i)*3
            out+=SIMD3(Double(course[o]),Double(course[o+1]),Double(course[o+2]))*share[r]
        }
        return out
    }
    private func speed(_ i:Int,_ t:Double)->Double {
        guard let a=place(i,max(0,t-0.02)),let b=place(i,t) else {return 0}
        return hypot(a.x-b.x,a.y-b.y)/0.02
    }
    /// Height of the water that a ship feels. Short waves do not move it.
    private func swell(_ x:Double,_ z:Double,_ size:Double)->Double {
        plan.waves.prefix(3).reduce(0) { h,w in h+w[3]*size*sin((w[0]*x+w[1]*z)*w[2]-sqrt(9.81*w[2])*clock) }
    }
    private func harm(_ i:Int,_ t:Double)->Double {
        clamp(hits[i].reduce(0) { $0+max(0,min(t,$1.1)-$1.0) }*0.11)
    }
    private func fall(_ ship:SeaPlan.Ship,_ m:Int,_ t:Double)->Double {
        if ship.hulk {return 2}
        guard let at=ship.masts[m],t>=at else {return 0}
        // Falls, trails alongside for a while and is then cut away.
        return min(1,(t-at)/0.09)+clamp((t-at-0.5)/0.3)
    }
    private func state(_ i:Int,_ t:Double,_ size:Double)->Ship? {
        guard let p=place(i,t) else {return nil}
        let ship=plan.ships[i],x=p.x,z=p.y,h=p.z,s=sin(h*rad),c=cos(h*rad),long=ship.length*0.36,wide=ship.beam*0.45,fort=ship.model==nil
        func wave(_ f:Double,_ r:Double)->Double {fort ? 0:swell(x+s*f+c*r,z-c*f+s*r,size)}
        let bow=wave(long,0),aft=wave(-long,0),right=wave(0,wide),left=wave(0,-wide)
        let sink=ship.sinking.map { ease((t-$0[0])/($0[1]-$0[0])) } ?? 0
        // Wind on the sails: how far the yards are braced round and how well the sails fill.
        let from=swing(h,plan.wind),side=clamp(from/14,-1,1)*clamp((180-abs(from))/14),brace=clamp((180-abs(from))*0.5,0,40)*clamp(from/14,-1,1)
        let full=clamp(cos((from+180+brace)*rad)*1.25,-0.25,1)
        // A turning ship leans outwards.
        let lean=fort ? 0:clamp(swing(place(i,max(0,t-0.01))?.z ?? h,h)*0.012,-0.05,0.05)
        let roll=atan2(right-left,2*wide)*0.75-side*0.02*(1+size*0.4)-lean+sink*0.2
        let pitch=atan2(bow-aft,2*long)*0.85+sink*0.05
        let turn=simd_quatd(angle:(90-h)*rad,axis:SIMD3(0,1,0))*simd_quatd(angle:pitch,axis:SIMD3(0,0,1))*simd_quatd(angle:roll,axis:SIMD3(1,0,0))
        return Ship(i:i,at:SIMD3(x,(bow+aft+right+left)/4*0.85-sink*5,z),heading:h,brace:brace,full:full,turn:turn)
    }

    // Light and weather -------------------------------------------------------------

    private func keyed(_ rows:[[Double]],_ t:Double)->[Double] {
        guard let i=rows.firstIndex(where:{ $0[0]>t }) else {return Array(rows.last!.dropFirst())}
        if i==0 {return Array(rows[0].dropFirst())}
        let a=rows[i-1],b=rows[i],k=(t-a[0])/(b[0]-a[0])
        return (1..<a.count).map { mix(a[$0],b[$0],k) }
    }
    private func weather(_ t:Double)->(size:Double,storm:Double,dark:Double) {
        let now=keyed(plan.sky,t),height=now[0],cloud=now[2],size=now[3]
        let c=keyed(kits.hours.map { [$0.height]+$0.colours.flatMap { $0 } },height)
        let grey=max(0,(cloud-0.45)/0.55),strength=0.25+0.75*max(0.35,min(1,(height+12)/30))
        func dull(_ i:Int,_ to:[Double])->SIMD3<Float> {SIMD3((0..<3).map { Float(mix(c[i+$0],to[$0]*strength,grey*0.85)) })}
        let night=height < -9 ? plan.moon.map { keyed($0,t) }:nil
        let up=max(night?[0] ?? height,4)*rad,a=(night?[1] ?? now[1])*rad
        light.sun=SIMD3(Float(sin(a)*cos(up)),Float(sin(up)),Float(-cos(a)*cos(up)))
        light.sunColour=SIMD3((6..<9).map { Float(c[$0]*(1-0.8*grey)) })
        light.zenith=dull(0,[0.25,0.29,0.33]);light.horizon=dull(3,[0.46,0.51,0.53])
        light.cloud=Float(cloud);light.haze=Float(now[4]);light.swell=Float(size)
        return (size,grey,clamp((-height-5)/8))
    }

    // Gunfire -------------------------------------------------------------------------

    private func puff(_ kind:Puff,_ at:SIMD3<Double>,_ go:SIMD3<Double>,_ birth:Double,_ life:Double,_ small:Double,_ big:Double) {
        let o=next*12
        let row=[at.x,at.y,at.z,birth,go.x,go.y,go.z,life,Double(kind.rawValue),small,big,.random(in:0..<1)]
        for k in 0..<12 {smoke[o+k]=Float(row[k])}
        next=(next+1)%Self.puffs
    }
    private func some()->Double {.random(in:0..<1)}
    private func broadside(_ g:Int,_ when:Double,_ t:Double,_ eye:SIMD3<Double>,_ sound:Bool) {
        let gun=guns[g]
        guard let a=ships[gun.a],let b=ships[gun.b] else {return}
        let p=plan.ships[gun.a],dx=b.at.x-a.at.x,dz=b.at.z-a.at.z,gap=max(0.1,hypot(dx,dz)),s=sin(a.heading*rad),c=cos(a.heading*rad)
        let side=dx*c+dz*s>0 ? 1.0:-1.0,ahead=(dx*s-dz*c)/gap,far=hypot(a.at.x-eye.x,a.at.z-eye.z),grow=far>1100 ? 1.6:1
        let count=max(1,Int(((far>2600 ? 2:far>1100 ? 4:10)*(1-0.5*harm(gun.a,t))).rounded()))
        for k in 0..<count {
            let f=(Double(k)+0.5)/Double(count),out=a.point([(0.36-0.78*f)*p.length,p.ports[k%p.ports.count],side*p.beam*0.5])
            let late=when+f*1.5+some()*0.25,skew=clamp(ahead,-0.5,0.5)*side
            func push(_ q:Double)->Double {q*(9+some()*6)*min(1,gap/30)}
            let go=SIMD3(push(c*side+s*skew),0.6+some(),push(s*side-c*skew))
            if far<1800 {puff(.flash,out,go*0.6,late,0.22,0.8,3.4*grow)}
            puff(.smoke,out,go,late,26+some()*22,1.3*grow,(12+some()*13)*grow)
        }
        if gap>70,far<1500 {
            for _ in 0..<3 {
                let off=(some()-0.5)*60,over=(some()-0.4)*50,q=SIMD3(b.at.x+dx/gap*over-dz/gap*off,0.3,b.at.z+dz/gap*over+dx/gap*off),late=when+0.9+some()*1.4
                for j in 0..<3 {puff(.splash,q,SIMD3(some()-0.5,9+Double(j)*3+some()*2,some()-0.5),late,2.2,0.5,1.7-Double(j)*0.3)}
            }
        }
        if sound {boom?(far,false)}
    }
    private func burn(_ s:Ship,_ when:Double,_ strength:Double) {
        let p=plan.ships[s.i]
        for _ in 0..<2 {
            puff(.fire,s.point([(0.42-some()*0.6)*p.length,p.deck+some()*4,(some()-0.5)*p.beam*0.6]),SIMD3(0,2+some()*3,0),when,1+some(),1.2*strength,4.2*strength)
        }
        puff(.dark,s.point([(0.35-some()*0.5)*p.length,p.deck+6,0]),SIMD3(0,4,0),when,16+some()*8,3,17*strength)
    }
    private func explode(_ x:Double,_ z:Double,_ when:Double,_ sound:Bool) {
        for _ in 0..<42 {
            let a=some()*6.28,r=some()
            puff(.fire,SIMD3(x+cos(a)*r*14,4+some()*16,z+sin(a)*r*14),SIMD3(cos(a)*r*34,20+some()*50,sin(a)*r*34),when+some()*0.4,1.2+some()*1.5,6,24)
        }
        for _ in 0..<70 {
            let a=some()*6.28,r=8+some()*30
            puff(.ember,SIMD3(x,8,z),SIMD3(cos(a)*r,22+some()*42,sin(a)*r),when+some()*0.2,4+some()*4,0.5,0.3+some()*0.9)
        }
        for k in 0..<46 {
            let a=some()*6.28,r=some()*20,up=Double(k)
            puff(k%3==0 ? .smoke:.dark,SIMD3(x+cos(a)*r,6+up*1.6,z+sin(a)*r),SIMD3(cos(a)*16,14+up*0.7,sin(a)*16),when+0.3+some(),30+some()*14,9,34)
        }
        let eye=pose.eye
        if sound {boom?(hypot(x-eye.x,z-eye.z)*0.3,true)}
    }
    private func fight(_ t:Double,_ from:Double,_ to:Double,_ sound:Bool) {
        let eye=pose.eye
        for (i,g) in guns.enumerated() where t>=g.from && t<g.to {
            let a=Int(floor((from+g.shift)/g.period))+1,b=Int(floor((to+g.shift)/g.period))
            if a<=b {for k in a...b {broadside(i,Double(k)*g.period-g.shift,t,eye,sound)}}
        }
        for (i,ship) in plan.ships.enumerated() {
            guard let fire=ship.fire,let s=ships[i],t>=fire[0],t<=fire[1]+0.05 else {continue}
            let a=Int(floor(from*5))+1,b=Int(floor(to*5))
            if a<=b {for k in a...b {burn(s,Double(k)/5,0.6+0.6*ease((t-fire[0])/(fire[1]-fire[0])))}}
        }
    }

    // Camera -----------------------------------------------------------------------------

    private func seen(_ shot:SeaPlan.Shot,_ t:Double)->Pose {
        let v=shot.view ?? [600,0,10]
        var at=SIMD3(shot.x ?? 0,0,shot.z ?? 0)
        if let i=shot.ship {
            let ship=plan.ships[i],p=place(i,t) ?? place(i,min(t,min(ship.blast ?? 99,ship.until ?? 99)-0.001)) ?? .zero
            at=SIMD3(p.x,ship.height*0.3,p.y)
        }
        return Pose(at:at,distance:v[0],bearing:v[1],pitch:v[2])
    }
    private func shot(_ t:Double)->Pose {
        let i=plan.shots.firstIndex { ($0.t ?? 0)>t } ?? plan.shots.count,a=seen(plan.shots[max(0,i-1)],t)
        guard i<plan.shots.count else {return a}
        return a.towards(seen(plan.shots[i],t),ease((t-(plan.shots[i].t ?? 0)+0.32)/0.32))
    }
    func follow() {follows=true;tracked=nil}
    private func free() {
        guard follows else {return}
        follows=false;want=pose;tracked=nil
    }
    /// Go to a view of the list.
    func look(_ view:SeaPlan.Shot) {
        if let i=view.ship,view.view==nil {return look(ship:i)}
        free();tracked=nil
        want=seen(view,time)
    }
    /// Go to a ship and stay with her, on the side that the sun lights.
    func look(ship i:Int) {
        guard let p=place(i,time) else {return}
        free()
        let sun=atan2(Double(-light.sun.x),Double(light.sun.z)),ship=plan.ships[i]
        let side=[p.z-128,p.z+128,p.z-52,p.z+52].max { cos($0*rad-sun)<cos($1*rad-sun) } ?? 0
        want=Pose(at:SIMD3(p.x,ship.height*0.3,p.y),distance:ship.length*3.3,bearing:side,pitch:7)
        tracked=(i,SIMD3(p.x,0,p.y))
    }
    func zoom(by k:Double) {free();want.distance=clamp(want.distance/k,28,8500)}
    func turn(_ bearing:Double,_ pitch:Double) {
        free()
        want.bearing+=bearing;want.pitch=clamp(want.pitch+pitch,1.5,87)
    }
    var widest:Bool {want.distance>=8400}
    var closest:Bool {!follows && want.distance<60}

    private func steer(_ t:Double,_ dt:Double,_ playing:Bool,_ input:PadInput) {
        let still=UIAccessibility.isReduceMotionEnabled
        if input.move != .zero || input.turn != .zero || input.zoom != 0 {
            free()
            let a=pose.bearing*rad,k=pose.distance*dt*0.8,east=SIMD3(cos(a),0,sin(a)),north=SIMD3(sin(a),0,-cos(a))
            let step=east*(input.move.dx*k)-north*(input.move.dy*k)
            func apply(_ p:inout Pose) {
                p.at+=step;p.bearing+=input.turn.dx*dt*70
                p.pitch=clamp(p.pitch-input.turn.dy*dt*45,1.5,87)
                p.distance=clamp(p.distance*exp(-input.zoom*dt*1.6),28,8500)
            }
            apply(&pose);apply(&want)
            if input.move != .zero {tracked=nil}
        }
        if follows {
            want=shot(t)
            if !still {want.bearing+=5*sin(clock*0.07)}
        }else if let ship=tracked,let p=place(ship.ship,t) {
            let now=SIMD3(p.x,0,p.y),by=now-ship.at
            pose.at+=by;want.at+=by
            tracked=(ship.ship,now)
        }
        pose=placed && !still ? pose.towards(want,1-exp(-dt*(follows ? playing ? 2.6:3.2:4.5))):want
        placed=true
    }

    // One picture ---------------------------------------------------------------------------

    func tick(_ dt:Double,_ input:PadInput,time t:Double,playing:Bool) {
        let still=UIAccessibility.isReduceMotionEnabled
        clock+=still ? 0:dt
        time=t
        let (size,storm,dark)=weather(t)
        ships=plan.ships.indices.map { state($0,t,size) }
        steer(t,dt,playing,input)
        var eye=pose.eye
        eye.y=max(eye.y,swell(eye.x,eye.z,size)+3.2)
        let target=pose.at,far=simd_distance(eye,target)
        let aspect=max(0.1,stage.width/max(1,stage.height)),near=clamp(far*0.012,0.6,30)
        let project=Self.perspective(36*rad,aspect,near,40000),view=Self.lookAt(eye,target)
        through=project*view
        light.projection=Self.single(project);light.view=Self.single(view)
        light.eye=SIMD3(Float(eye.x),Float(eye.y),Float(eye.z));light.time=Float(clock)
        light.rain=Float(ease((t-plan.gale-0.15)/0.4))
        // A jump in time clears the air and lets the smoke of the last half minute rise at once.
        let jumped=lastT<0 || t<lastT-0.001 || t>lastT+0.25
        if jumped {
            for i in stride(from:0,to:smoke.count,by:12) {smoke[i+3] = -1e6;smoke[i+7]=0}
            fight(t,clock-45,clock,false)
        }else {fight(t,clock-(still ? 0:dt),clock,true)}
        light.flash=0
        for (i,ship) in plan.ships.enumerated() {
            guard let blast=ship.blast,t>=blast,let at=place(i,blast-0.002) else {continue}
            if !jumped,lastT<blast {booms[i]=clock;explode(at.x,at.y,clock,true)}
            else if jumped,t<blast+0.35 {explode(at.x,at.y,clock-9,false);booms[i]=nil}
            let glare=1.2*exp(-(clock-(booms[i] ?? -1e6))*2.2)
            if glare>0.001 {light.flash=Float(glare);light.flashAt=SIMD3(Float(at.x),Float(at.y),6000)}
        }
        // A burning ship lights the night around her.
        if dark>0 {
            for (i,ship) in plan.ships.enumerated() {
                guard let fire=ship.fire,let s=ships[i],t>fire[0],t<min(ship.blast ?? 99,fire[1]+0.05),light.flash<0.05 else {continue}
                light.flash=Float(dark*0.9*ease((t-fire[0])/(fire[1]-fire[0])*1.6)*(0.85+0.15*sin(clock*9)*sin(clock*5.3)))
                light.flashAt=SIMD3(Float(s.at.x),Float(s.at.z),85)
            }
        }
        lastT=t
        fleet(t,eye,target,far,size,dark,playing)
        // One shadow map around the ship or place in view
        shadowView=nil;light.shadowOn=0
        if far<900,storm<0.7 {
            let reach=clamp(far*0.62,75,240),texel=2*reach/2048
            let middle=SIMD3((target.x/texel).rounded()*texel,20,(target.z/texel).rounded()*texel),sun=SIMD3(Double(light.sun.x),Double(light.sun.y),Double(light.sun.z))
            let cast=Self.flat(reach,1,900)*Self.lookAt(middle+sun*450,middle)
            shadowView=Self.single(cast)
            // From the picture of the sun to a place in the map, whose rows run downwards.
            light.shadowFrom=Self.single(simd_double4x4(SIMD4(0.5,0,0,0),SIMD4(0,-0.5,0,0),SIMD4(0,0,1,0),SIMD4(0.5,0.5,0,1))*cast)
            light.shadowOn=1
        }
        frame+=1
    }

    private func fleet(_ t:Double,_ eye:SIMD3<Double>,_ target:SIMD3<Double>,_ far:Double,_ size:Double,_ dark:Double,_ playing:Bool) {
        for k in berths.keys {berths[k]?.removeAll(keepingCapacity:true)}
        flags.removeAll(keepingCapacity:true);lanterns.removeAll(keepingCapacity:true);wakes.removeAll(keepingCapacity:true)
        light.marksAt=SIMD4(Float(target.x),Float(target.z),Float(1/clamp(far*2.6,420,5200)),0)
        let planes=Self.planes(through),gale=plan.gale
        func flag(_ s:Ship,_ p:[Double],_ size:Double,_ cell:Int,_ seed:Double) {
            let q=s.point(p)
            flags+=[Float(q.x),Float(q.y),Float(q.z),Float(size),Float(cell),Float(seed)]
        }
        let order=ships.compactMap { $0 }.map { (s:$0,d:simd_distance($0.at+SIMD3(0,15,0),eye)) }.sorted { $0.d<$1.d }
        var fine=7
        for (s,d) in order {
            let i=s.i,ship=plan.ships[i],british=ship.army==0
            // Sails and wake follow the way a ship makes, where a battle has ships at anchor.
            let going=plan.anchored ? ease(speed(i,t)/90):1
            if ship.model != nil {
                let pace=playing ? 1:0.75,slow=1-0.65*ease((t-began[i]+0.1)/0.4)*ease((gale-0.6-t)/0.4),h=s.heading*rad
                wakes+=[Float(s.at.x),Float(s.at.z),Float(sin(h)),Float(-cos(h)),Float(ship.length),Float(ship.beam),Float(mix(0.6*pace*slow*going,0.3,ease((t-gale-0.2)/0.4))),Float(clamp(size*0.5))]
            }
            let middle=SIMD4(s.at.x,s.at.y+ship.height*0.4,s.at.z,1),visible=planes.allSatisfy { simd_dot($0,middle) > -ship.height*1.1 }
            guard visible || hypot(s.at.x-target.x,s.at.z-target.z)<230 else {continue}
            var detail=d<1500 ? 1:0
            if d<520,visible,fine>0 {detail=2;fine-=1}
            let fought=ease((t-began[i]+0.25)/0.4),storm=ease((t-gale)/0.6),running=t>plan.flight[0] && !british && ship.struck==nil && t<plan.flight[1]
            let course=british ? (1-fought)*(1-storm):running ? 0.8:0.06
            let top=mix(1,0.42,storm)*(ship.struck.map { t>$0+0.3 } ?? false ? 0.75:1),gallant=(british ? 1-fought*0.9:0.8*(1-fought))*(1-storm)
            let extra=british && !ship.schooner ? ease((t-plan.approach[0])/0.4)*(1-ease((t-min(began[i],plan.approach[1])+0.45)/0.3)):0
            let down=(0..<7).map { fall(ship,$0,t) }
            if let model=ship.model {
                let q=s.turn.vector
                let row:[Double]=[s.at.x,s.at.y,s.at.z,Double(plan.nations[ship.army])+ship.scale/2,q.x,q.y,q.z,q.w,
                    s.brace*rad,s.full,Double(ship.look),harm(i,t),down[0],down[1],down[2],down[3],down[4],down[5],down[6],mix(british ? 0.9:0.8,0.25,max(storm,fought*0.5))*going,
                    course*going,top*going,gallant*going,extra*going]
                berths[Berth(name:model,detail:detail),default:[]]+=row.map(Float.init)
            }
            if dark>0.1,british,plan.lanterns,ship.big {
                for k in 0..<4 {
                    let p=s.point([ship.ensign[0]-1+Double(k)*1.3,ship.ensign[1]+2.4])
                    lanterns+=[Float(p.x),Float(p.y),Float(p.z),Float(dark)]
                }
            }
            guard d<=4200,t<ship.struck ?? .infinity else {continue}
            let seed=Double(i)*1.7,colours=plan.ensigns[ship.army]
            flag(s,down[ship.tops.count>2 ? 3:2]>0 ? ship.staff:ship.ensign,ship.length*0.115,colours,seed)
            if british,d<1500,ship.big {
                if down[1]==0 {flag(s,ship.jacks[0],ship.length*0.05,plan.jack,seed+1)}
                if down[2]==0,down[5]==0 {flag(s,ship.jacks[1],ship.length*0.05,plan.jack,seed+2)}
            }
            // An admiral's flag flies at the main, a vice-admiral's at the fore, a rear-admiral's at the mizen.
            if let m=ship.lead,m<ship.tops.count,down[m+1]==0,down[m+4]==0 {
                flag(s,[ship.tops[m][0],ship.tops[m][1]+0.3],ship.length*0.055,british ? ship.colours:colours,seed+3)
            }
        }
    }

    // Names and choice ---------------------------------------------------------------------

    private func screen(_ p:SIMD3<Double>,_ size:CGSize)->CGPoint? {
        let q=through*SIMD4(p.x,p.y,p.z,1)
        guard q.w>0.5 else {return nil}
        return CGPoint(x:(q.x/q.w+1)*size.width/2,y:(1-q.y/q.w)*size.height/2)
    }
    /// Where the name of a ship goes, and how far she is.
    func label(_ i:Int,in size:CGSize)->(at:CGPoint,far:Double)? {
        guard ships.indices.contains(i),let s=ships[i],let p=screen(s.at+SIMD3(0,plan.ships[i].height*1.06,0),size) else {return nil}
        return (p,hypot(s.at.x-Double(light.eye.x),s.at.z-Double(light.eye.z)))
    }
    func pick(in size:CGSize)->Int? {
        var best:(Int,Double)?
        for s in ships.compactMap({ $0 }) {
            guard let low=screen(s.at,size),let high=screen(s.at+SIMD3(0,plan.ships[s.i].height,0),size) else {continue}
            let x=size.width/2,y=size.height/2,tall=low.y-high.y,k=clamp((low.y-y)/max(tall,1)),off=hypot(x-mix(low.x,high.x,k),y-mix(low.y,high.y,k))
            let reach=max(tall*0.52*(1-0.4*k),30),d=hypot(s.at.x-Double(light.eye.x),s.at.z-Double(light.eye.z))*(0.5+off/reach)
            if off<reach,d<best?.1 ?? .infinity {best=(s.i,d)}
        }
        return best?.0
    }

    // Matrices, with the depth from 0 to 1 that Metal wants ---------------------------------

    private static func perspective(_ angle:Double,_ aspect:Double,_ near:Double,_ far:Double)->simd_double4x4 {
        let f=1/tan(angle/2)
        return simd_double4x4(SIMD4(f/aspect,0,0,0),SIMD4(0,f,0,0),SIMD4(0,0,far/(near-far),-1),SIMD4(0,0,far*near/(near-far),0))
    }
    private static func flat(_ reach:Double,_ near:Double,_ far:Double)->simd_double4x4 {
        simd_double4x4(SIMD4(1/reach,0,0,0),SIMD4(0,1/reach,0,0),SIMD4(0,0,1/(near-far),0),SIMD4(0,0,near/(near-far),1))
    }
    private static func lookAt(_ eye:SIMD3<Double>,_ to:SIMD3<Double>)->simd_double4x4 {
        let z=simd_normalize(eye-to),x=simd_normalize(simd_cross(SIMD3(0,1,0),z)),y=simd_cross(z,x)
        return simd_double4x4(SIMD4(x.x,y.x,z.x,0),SIMD4(x.y,y.y,z.y,0),SIMD4(x.z,y.z,z.z,0),SIMD4(-simd_dot(x,eye),-simd_dot(y,eye),-simd_dot(z,eye),1))
    }
    private static func single(_ m:simd_double4x4)->simd_float4x4 {simd_float4x4(SIMD4<Float>(m[0]),SIMD4<Float>(m[1]),SIMD4<Float>(m[2]),SIMD4<Float>(m[3]))}
    /// Left, right, lower, upper and near side of the view, with the inside positive.
    private static func planes(_ m:simd_double4x4)->[SIMD4<Double>] {
        let t=m.transpose
        return [t[3]+t[0],t[3]-t[0],t[3]+t[1],t[3]-t[1],t[2]].map { $0/simd_length(SIMD3($0.x,$0.y,$0.z)) }
    }
}
