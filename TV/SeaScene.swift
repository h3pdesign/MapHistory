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
        let battery:GunSound.Battery?
        let scale,length,beam,height,deck:Double
        let army,look,colours:Int
        /// A hulk has no masts but a pole for signals, a wreck has nothing, a bare ship only her lower masts.
        let big,schooner,hulk,wreck,bare:Bool
        let until,since,struck,blast:Double?
        let sinking,fire:[Double]?
        /// When a mast falls: bowsprit, fore, main, mizen and the three topmasts.
        let masts:[Double?]
        let lead:Int?
        let label:[String]
        let ports,ensign,staff:[Double]
        let tops,jacks:[[Double]]
        /// The deck of a low ship is awash, so the sea is not left out inside her hull.
        /// A steel ship has funnels (place, height, width) and trains her main guns: place, bearing, reach, length in front of the centre and size.
        let steel,small,german,stands,low:Bool?
        let funnels,barrels:[[Double]]?
        /// The height of her flag.
        let flagSize:Double?
        /// The flight deck of a carrier: its fore and aft end, height and width.
        let flight:[Double]?
        /// A ship of oars or a galleon. She fights with arrows, with arquebuses (shot), with guns over the bow, or with these and broadsides (all).
        /// She may set her sails for a time only (from, to, how much) and rows gently while held alongside another ship.
        let arms:String?
        let oared,sails,oars,ancient:Bool?
        let sailing,held:[[Double]]?
        let banner,own:Int?
        let tower,bow:[Double]?
    }
    /// A phase of a battle over a wide sea, a few minutes in waters of its own. Some ships are left out there.
    struct Scene:Decodable {
        let away:[Int]
        /// Seconds of the battle that it shows.
        let long:Double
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
        let steel:Bool?
        /// A single ship with her own measurements.
        let own:Bool?
        let top:Double?
        /// Metres from port to port, where they are not those of the types.
        let pitch:Double?
        let deckBreaks,scuttles:SIMD4<Float>?
    }
    struct Kits:Decodable {
        let kits:[Kit]
        let hours:[Hour]
        let flags:[Int]
        let noise:Int
    }
    let step,start,gale,wind:Double
    /// Phase and bearing where the wind goes round. Sails follow it, waves and smoke keep `wind`.
    let winds:[[Double]]
    let approach,flight,size:[Double]
    let anchored,lanterns,coast:Bool
    let shoal,nations,ensigns:[Int]
    let jack:Int
    let waves,sky,guns:[[Double]]
    let moon:[[Double]]?
    /// A night without a moon has neither disc nor glitter.
    let moonless:Bool
    let ships:[Ship]
    let shots,views:[Shot]
    let scenes:[Scene]
    /// Thousandths of a second for each phase at normal speed.
    let pace:Double
    /// Searchlights: from, to, the ship that has the lamp and the one it has found.
    let beams:[[Double]]
    /// Two ships of oars that meet: from, to and their numbers.
    let rams:[[Double]]
    /// Pots of fire fly with the arrows.
    let fireArrows:Bool
    /// Aircraft, in battles that play in scenes.
    let planes:[AirWing.Flight]
    /// Ships that burn oil make little smoke.
    let oil:Bool
    /// How much of its scene a ship that has blown up takes to sink.
    let founder:Double
    /// Star shells: from, to and the ship behind which they hang.
    let stars:[[Double]]
    /// What is heard: the orders for src/tv/motors.js, which of them belongs to each ship, and to each kind of aircraft.
    let drives:[String]
    let sounds:[Int?]
    let motors:[String:Int]
    private enum CodingKeys:CodingKey {case drives,sounds,motors,planes,oil,founder,stars,scenes,pace,beams,rams,fireArrows,step,start,gale,wind,winds,approach,flight,size,anchored,lanterns,coast,shoal,nations,ensigns,jack,waves,sky,guns,moon,ships,shots,views}
    init(from decoder:Decoder) throws {
        let c=try decoder.container(keyedBy:CodingKeys.self)
        step=try c.decode(Double.self,forKey:.step);start=try c.decode(Double.self,forKey:.start)
        gale=try c.decode(Double.self,forKey:.gale);wind=try c.decode(Double.self,forKey:.wind)
        winds=try c.decodeIfPresent([[Double]].self,forKey:.winds) ?? []
        approach=try c.decode([Double].self,forKey:.approach);flight=try c.decode([Double].self,forKey:.flight);size=try c.decode([Double].self,forKey:.size)
        anchored=try c.decode(Bool.self,forKey:.anchored);lanterns=try c.decode(Bool.self,forKey:.lanterns);coast=try c.decode(Bool.self,forKey:.coast)
        shoal=try c.decodeIfPresent([Int].self,forKey:.shoal) ?? [];nations=try c.decode([Int].self,forKey:.nations);ensigns=try c.decode([Int].self,forKey:.ensigns)
        jack=try c.decode(Int.self,forKey:.jack)
        waves=try c.decode([[Double]].self,forKey:.waves);sky=try c.decode([[Double]].self,forKey:.sky);guns=try c.decode([[Double]].self,forKey:.guns)
        scenes=try c.decodeIfPresent([Scene].self,forKey:.scenes) ?? [];pace=try c.decodeIfPresent(Double.self,forKey:.pace) ?? 24000
        planes=try c.decodeIfPresent([AirWing.Flight].self,forKey:.planes) ?? [];oil=try c.decodeIfPresent(Bool.self,forKey:.oil) ?? false
        founder=try c.decodeIfPresent(Double.self,forKey:.founder) ?? 0.32;stars=try c.decodeIfPresent([[Double]].self,forKey:.stars) ?? []
        beams=try c.decodeIfPresent([[Double]].self,forKey:.beams) ?? []
        drives=try c.decodeIfPresent([String].self,forKey:.drives) ?? [];sounds=try c.decodeIfPresent([Int?].self,forKey:.sounds) ?? []
        motors=try c.decodeIfPresent([String:Int].self,forKey:.motors) ?? [:]
        rams=try c.decodeIfPresent([[Double]].self,forKey:.rams) ?? [];fireArrows=try c.decodeIfPresent(Bool.self,forKey:.fireArrows) ?? false
        moonless=(try? c.decode(Bool.self,forKey:.moon))==false
        moon=moonless ? nil:try c.decodeIfPresent([[Double]].self,forKey:.moon)
        ships=try c.decode([Ship].self,forKey:.ships);shots=try c.decode([Shot].self,forKey:.shots);views=try c.decode([Shot].self,forKey:.views)
    }
}

/// What the shaders read. The fields and their order are those of Light in Sea.metal.
struct SeaLight {
    var projection=matrix_identity_float4x4,view=matrix_identity_float4x4,shadowFrom=matrix_identity_float4x4
    var sun=SIMD3<Float>(0,1,0),sunColour=SIMD3<Float>.zero,zenith=SIMD3<Float>.zero,horizon=SIMD3<Float>.zero,eye=SIMD3<Float>.zero,flashAt=SIMD3<Float>(0,0,1)
    var waves=(SIMD4<Float>.zero,SIMD4<Float>.zero,SIMD4<Float>.zero,SIMD4<Float>.zero,SIMD4<Float>.zero,SIMD4<Float>.zero)
    var marksAt=SIMD4<Float>(0,0,0.001,0),shoalAt=SIMD4<Float>.zero,hull=SIMD4<Float>.zero
    /// The salvo of a ship on her stand, see src/shipModel.js and src/steelShip.js. In the battles no gun runs back.
    var shot=SIMD4<Float>(-1,0,0,0)
    var wind=SIMD2<Float>.zero
    var time:Float=0,cloud:Float=0,haze:Float=0,swell:Float=1,flash:Float=0,shadowOn:Float=0,rain:Float=0
    var scale:Float=1,span:Float=1,exposure:Float=1.05
}

/// Ships, weather, gunfire and camera of a 3D sea battle. Port of src/seaView.js and src/fleet.js.
@MainActor @Observable
final class SeaScene {
    struct Ship {
        var i=0
        var at=SIMD3<Double>.zero
        var heading=0.0,brace=0.0,full=0.0
        var turn=simd_quatd(ix:0,iy:0,iz:0,r:1)
        /// Not sinking. The sea is left out inside the hull.
        var afloat=true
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
    /// One kind of ship at one level of detail, with 24 numbers for each ship, or 12 for one of steel. Half ships cast no shadow.
    struct Berth:Hashable {
        let name:String
        let detail:Int
        var steel=false,half=false
        var numbers:Int {steel ? 12:24}
    }
    let puffs:Int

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
    /// Searchlights: the lamp with its strength, and the ship in the light.
    @ObservationIgnored private(set) var beams:[Float]=[]
    /// How far the picture is dark, between two scenes.
    @ObservationIgnored private(set) var veil=0.0
    /// Where the turrets of a ship point, and how far they have come round.
    @ObservationIgnored private var trained:[(aim:Double,k:Double)]
    @ObservationIgnored private var cutAt = -9.0
    @ObservationIgnored private(set) var smoke=[Float](repeating:0,count:0)
    /// Arrows in flight, with eight numbers each. Empty until the first is loosed.
    @ObservationIgnored private(set) var arrows:[Float]=[]
    @ObservationIgnored private var nock=0
    private static let quiver=(0..<4000*8).map { $0%8==3 ? Float(-1e6):0 }
    @ObservationIgnored private(set) var shadowView:simd_float4x4?
    @ObservationIgnored var stage=CGSize(width:1300,height:700)
    @ObservationIgnored var boom:((GunSound.Shot,Double)->Void)?
    /// Eight times a second while the battle plays: the ship and the aircraft nearest to the ear.
    @ObservationIgnored var engine:(([PassingSound.Slot:PassingSound.Near])->Void)?
    @ObservationIgnored private var heard:(plane:(kind:String,d:Double)?,ship:Int)=(nil,-1)
    @ObservationIgnored private var heardAt=0.0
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
    @ObservationIgnored private var air:AirWing?

    init?(_ id:String) {
        guard let plan:SeaPlan=CollectionFiles.read("battle-"+id+".sea"),let kits:SeaPlan.Kits=CollectionFiles.read("sea/kits"),
              let data=CollectionFiles.data("battle-"+id+".course") else {return nil}
        self.id=id;self.plan=plan;self.kits=kits
        course=data.withUnsafeBytes { Array($0.bindMemory(to:Float.self)) }
        steps=course.count/3/max(1,plan.ships.count)
        puffs=plan.scenes.isEmpty ? 2400:6000
        smoke=[Float](repeating:0,count:puffs*12)
        trained=plan.ships.map { _ in (0,0) }
        guard steps>1 else {return nil}
        let guns=plan.guns
        hits=plan.ships.indices.map { i in guns.filter { Int($0[3])==i }.map { ($0[0],$0[1]) } }
        began=plan.ships.indices.map { i in guns.filter { Int($0[2])==i || Int($0[3])==i }.map { $0[0] }.min() ?? .infinity }
        self.guns=guns.enumerated().map { i,g in (g[0],g[1],Int(g[2]),Int(g[3]),4+(Double(i)*2.37).truncatingRemainder(dividingBy:3.5),(Double(i)*3.71).truncatingRemainder(dividingBy:7)) }
        let w=plan.waves.map { SIMD4<Float>($0.map(Float.init)) }
        if w.count==6 {light.waves=(w[0],w[1],w[2],w[3],w[4],w[5])}
        light.wind=SIMD2(Float(-sin(plan.wind*rad)),Float(cos(plan.wind*rad)))
        light.shoalAt=SIMD4(0,0,Float(1/plan.size[0]),Float(1/plan.size[1]))
        if !plan.planes.isEmpty {air=AirWing(plan.planes,ships:plan.ships,seconds:plan.scenes.map(\.long)) { [weak self] i,t in self?.place(i,t) }}
    }

    // Where the ships are ---------------------------------------------------------

    /// A smooth curve through the stored places of a ship: x, z and heading.
    private func place(_ i:Int,_ t:Double)->SIMD3<Double>? {
        guard t<=plan.ships[i].until ?? .infinity,t>=plan.ships[i].since ?? -1 else {return nil}
        let n=plan.ships.count
        var first=0,s=0.0,last=steps-1
        if plan.scenes.isEmpty {s=clamp((t-plan.start)/plan.step,0,Double(steps)-1.001)}
        else {
            // Each scene has its own rows, with one before and one after it.
            let scene=scene(t),rows=steps/plan.scenes.count
            if plan.scenes[scene].away.contains(i) {return nil}
            first=scene*rows;last=first+rows-1
            s=Double(first+1)+clamp((t-Double(scene))/plan.step,0,Double(rows)-3.001)
        }
        let f=Int(s),k=s-Double(f),k2=k*k,k3=k2*k
        let share=[(-k3+2*k2-k)/2,(3*k3-5*k2+2)/2,(-3*k3+4*k2+k)/2,(k3-k2)/2]
        var out=SIMD3<Double>.zero
        for r in 0..<4 {
            let o=(min(last,max(first,f-1+r))*n+i)*3
            out+=SIMD3(Double(course[o]),Double(course[o+1]),Double(course[o+2]))*share[r]
        }
        return out
    }
    private func scene(_ t:Double)->Int {max(0,min(plan.scenes.count-1,Int(floor(t))))}
    /// A little earlier, but in the same scene.
    private func before(_ t:Double,_ by:Double)->Double {max(plan.scenes.isEmpty ? 0:Double(scene(t)),t-by)}
    private func speed(_ i:Int,_ t:Double)->Double {
        let from=before(t,0.02)
        guard let a=place(i,from),let b=place(i,max(from+0.02,t)) else {return 0}
        return hypot(a.x-b.x,a.y-b.y)/0.02
    }
    /// How hard a ship rows: ahead, astern or not at all.
    private func effort(_ s:Ship,_ t:Double)->Double {
        let ship=plan.ships[s.i],from=before(t,0.02)
        if t>ship.struck ?? .infinity || t>ship.sinking?[0] ?? .infinity {return 0}
        guard let a=place(s.i,from),let b=place(s.i,max(from+0.02,t)) else {return 0}
        let held=ship.held?.contains { t>$0[0] && t<$0[1] } ?? false
        return clamp(((b.x-a.x)*sin(s.heading*rad)-(b.y-a.y)*cos(s.heading*rad))/1.6,-1,1)*(held ? 0.25:1)
    }
    /// Height of the water that a ship feels. Short waves do not move it.
    private func swell(_ x:Double,_ z:Double,_ size:Double)->Double {
        plan.waves.prefix(3).reduce(0) { h,w in h+w[3]*size*sin((w[0]*x+w[1]*z)*w[2]-sqrt(9.81*w[2])*clock) }
    }
    private func harm(_ i:Int,_ t:Double)->Double {
        clamp(hits[i].reduce(0) { $0+max(0,min(t,$1.1)-$1.0) }*0.11)
    }
    private func fall(_ ship:SeaPlan.Ship,_ m:Int,_ t:Double)->Double {
        if ship.hulk {return ship.wreck ? 2:3}
        if ship.bare,m>3 {return 2}
        guard let at=ship.masts[m],t>=at else {return 0}
        // Falls, trails alongside for a while and is then cut away.
        return min(1,(t-at)/0.09)+clamp((t-at-0.5)/0.3)
    }
    private func wind(_ t:Double)->Double {
        guard let was=plan.winds.last(where:{ $0[0]<=t }) ?? plan.winds.first else {return plan.wind}
        guard let next=plan.winds.first(where:{ $0[0]>t }) else {return was[1]}
        return was[1]+swing(was[1],next[1])*(t-was[0])/(next[0]-was[0])
    }
    private func state(_ i:Int,_ t:Double,_ size:Double)->Ship? {
        guard let p=place(i,t) else {return nil}
        let ship=plan.ships[i],x=p.x,z=p.y,h=p.z,s=sin(h*rad),c=cos(h*rad),long=ship.length*0.36,wide=ship.beam*0.45,fort=ship.model==nil
        func wave(_ f:Double,_ r:Double)->Double {fort ? 0:swell(x+s*f+c*r,z-c*f+s*r,size)}
        let bow=wave(long,0),aft=wave(-long,0),right=wave(0,wide),left=wave(0,-wide)
        let sink=ship.sinking.map { ease((t-$0[0])/($0[1]-$0[0])) } ?? 0
        // Wind on the sails: how far the yards are braced round and how well the sails fill.
        let from=swing(h,wind(t)),side=clamp(from/14,-1,1)*clamp((180-abs(from))/14),brace=clamp((180-abs(from))*0.5,0,40)*clamp(from/14,-1,1)
        let full=clamp(cos((from+180+brace)*rad)*1.25,-0.25,1)
        // A turning ship leans outwards.
        let lean=fort ? 0:clamp(swing(place(i,before(t,0.01))?.z ?? h,h)*0.012,-0.05,0.05)
        // Some ships roll over or go down by one end.
        let over=ship.sinking.flatMap { $0.count>3 ? $0[2]:nil } ?? 0,down=ship.sinking.flatMap { $0.count>3 ? $0[3]:nil } ?? 0
        let lost=over != 0 || down != 0 ? ship.sinking.map { clamp((t-$0[0])/($0[1]-$0[0])) } ?? 0:0
        let roll=atan2(right-left,2*wide)*0.75-side*0.02*(1+size*0.4)-lean+(lost>0 ? over*rad*ease(lost*1.5):sink*0.2)
        let pitch=atan2(bow-aft,2*long)*0.85+(lost>0 ? down*rad*ease(lost*1.3):sink*0.05)
        let depth=lost>0 ? ease((lost-0.3)/0.7)*(ship.deck+ship.beam*0.7+ship.length*0.5*abs(sin(down*rad))):sink*(ship.sinking.flatMap { $0.count>4 ? $0[4]:nil } ?? (ship.ancient==true ? 2.6:5))
        let turn=simd_quatd(angle:(90-h)*rad,axis:SIMD3(0,1,0))*simd_quatd(angle:pitch,axis:SIMD3(0,0,1))*simd_quatd(angle:roll,axis:SIMD3(1,0,0))
        return Ship(i:i,at:SIMD3(x,(bow+aft+right+left)/4*0.85-depth,z),heading:h,brace:brace,full:full,turn:turn,afloat:sink==0 && ship.low != true)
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
        let lit=plan.moonless ? clamp((height+9)/5):1
        light.sunColour=SIMD3((6..<9).map { Float(c[$0]*(1-0.8*grey)*lit) })
        light.zenith=dull(0,[0.25,0.29,0.33]);light.horizon=dull(3,[0.46,0.51,0.53])
        light.cloud=Float(cloud);light.haze=Float(now[4]);light.swell=Float(size)
        return (size,grey,clamp((-height-5)/8))
    }

    // Gunfire -------------------------------------------------------------------------

    private func puff(_ kind:Puff,_ at:SIMD3<Double>,_ go:SIMD3<Double>,_ birth:Double,_ life:Double,_ small:Double,_ big:Double) {
        let o=next*12
        let row=[at.x,at.y,at.z,birth,go.x,go.y,go.z,life,Double(kind.rawValue),small,big,.random(in:0..<1)]
        for k in 0..<12 {smoke[o+k]=Float(row[k])}
        next=(next+1)%puffs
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
        if sound {boom?(.guns(cal:p.battery?.cal ?? clamp(p.length/350,0.07,0.17),count:min(4,count),over:1.6,naval:true,battery:p.battery),far)}
    }
    /// Ships of oars: arrows and javelins, fire pots where the battle has them, arquebuses, or the guns over the bow of a galley.
    private func missiles(_ g:Int,_ when:Double,_ eye:SIMD3<Double>,_ sound:Bool) {
        let gun=guns[g]
        guard let a=ships[gun.a],let b=ships[gun.b] else {return}
        let p=plan.ships[gun.a],q=plan.ships[gun.b],dx=b.at.x-a.at.x,dz=b.at.z-a.at.z,gap=max(0.1,hypot(dx,dz)),far=hypot(a.at.x-eye.x,a.at.z-eye.z)
        guard far<=2600 else {return}
        if p.arms=="bow" || p.arms=="all" {
            let count=far>1000 ? 2:4,ahead=SIMD3(sin(a.heading*rad),0,-cos(a.heading*rad)),bow=p.bow ?? [p.length*0.45,p.deck]
            if (dx*ahead.x+dz*ahead.z)/gap>0.35 {
                for k in 0..<count {
                    let out=a.point([bow[0]+1,bow[1],(Double(k)-Double(count-1)/2)*0.8]),late=when+Double(k)*0.12
                    puff(.flash,out,ahead*7,late,0.2,0.7,3.2);puff(.smoke,out,ahead*(13+some()*7),late,16+some()*12,1.4,9+some()*8)
                }
                if gap>60 {for j in 0..<4 {puff(.splash,SIMD3(b.at.x+(some()-0.5)*30,0.3,b.at.z+(some()-0.5)*30),SIMD3(0,8+Double(j)*2.5,0),when+1.1,2.2,0.5,1.6-Double(j)*0.3)}}
                if sound {boom?(.guns(cal:p.battery?.cal ?? 0.13,count:min(3,count),over:Double(count)*0.12,naval:true,battery:p.battery),far)}
                if p.arms=="bow",gap>90 {return}
            }else if p.arms=="all" {return}
        }
        guard gap<=170 else {return}
        if sound,p.arms != "arrows",far<900 {boom?(.muskets,far)}
        let fire=plan.fireArrows && (when/7).truncatingRemainder(dividingBy:1)<0.5
        for k in 0..<(far>900 ? 5:18) {
            let from=a.point([(some()-0.5)*p.length*0.75,p.deck+1.5,(some()-0.5)*p.beam*0.6]),to=b.point([(some()-0.5)*q.length*0.95,q.deck+0.4,(some()-0.5)*q.beam*1.6]),late=when+some()*1.6
            if p.arms=="arrows" {
                shoot(from,to,late,0.5+gap*(0.012+some()*0.008))
                if fire,k%5==0 {
                    let flight=1+gap*0.014
                    puff(.ember,from,(to-from)/flight+SIMD3(0,4.9*flight,0),late,flight*1.1,0.45,0.5)
                }
                continue
            }
            // Muskets: a small flash and a thread of smoke
            if k%2==0 {
                let go=SIMD3(dx/gap*4,0.6,dz/gap*4)
                if far<700 {puff(.flash,from,go,late,0.12,0.2,0.7)}
                puff(.smoke,from,go,late,7+some()*6,0.4,3+some()*2.5)
            }
            if p.arms=="shot",k%3==0 {shoot(from,to,late,0.5+gap*0.014)}
        }
    }
    /// An arrow from a point to a point in a high or flat curve, by the time of flight. Port of src/seaArrows.js.
    private func shoot(_ a:SIMD3<Double>,_ b:SIMD3<Double>,_ birth:Double,_ flight:Double) {
        guard clock-birth<flight else {return}
        if arrows.isEmpty {arrows=Self.quiver}
        let v=(b-a)/flight+SIMD3(0,4.9*flight,0),o=nock*8
        for (k,n) in [a.x,a.y,a.z,birth,v.x,v.y,v.z,flight].enumerated() {arrows[o+k]=Float(n)}
        nock=(nock+1)%(arrows.count/8)
    }
    /// A ram strikes home: spray and splinters where two ships of oars meet.
    private func impact(_ t:Double,_ from:Double,_ to:Double) {
        for r in plan.rams where t>=r[0] && t<=min(r[1],r[0]+0.1) {
            guard let a=ships[Int(r[2])],let b=ships[Int(r[3])] else {continue}
            let s=sin(a.heading*rad),c=cos(a.heading*rad),k=plan.ships[a.i].length*0.55*((b.at.x-a.at.x)*s-(b.at.z-a.at.z)*c>0 ? 1:-1)
            let first=Int(floor(from*4))+1,last=Int(floor(to*4))
            guard first<=last else {continue}
            for n in first...last {
                for _ in 0..<5 {
                    puff(.splash,SIMD3(a.at.x+s*k+(some()-0.5)*5,0.4,a.at.z-c*k+(some()-0.5)*5),SIMD3((some()-0.5)*5,4+some()*6,(some()-0.5)*5),Double(n)/4,1.8,0.5,1.5)
                }
            }
        }
    }
    /// One gun of every turret that bears, then the shells raise columns of water round the target.
    private func salvo(_ g:Int,_ when:Double,_ eye:SIMD3<Double>,_ sound:Bool) {
        let gun=guns[g]
        guard clock-when<=16,let a=ships[gun.a],let b=ships[gun.b] else {return}
        let p=plan.ships[gun.a],q=plan.ships[gun.b],dx=b.at.x-a.at.x,dz=b.at.z-a.at.z,gap=max(1,hypot(dx,dz)),aim=atan2(dx,-dz)-a.heading*rad
        let far=hypot(a.at.x-eye.x,a.at.z-eye.z),near=hypot(b.at.x-eye.x,b.at.z-eye.z),go=SIMD3(dx/gap,0.12,dz/gap)
        let bearing=(p.barrels ?? []).filter { abs(remainder(aim-$0[3],2*Double.pi))<$0[4] },big=bearing.first?[6] ?? 1
        for (k,m) in bearing.prefix(6).enumerated() {
            let at=a.point([m[0]+cos(aim)*m[5],m[1]+m[5]*0.07,m[2]+sin(aim)*m[5]]),late=when+Double(k)*0.09
            if far<7000 {puff(.flash,at,go*14,late,0.34,4*big,20*big)}
            for n in 0..<(far<1600 ? 3:1) {
                let n=Double(n)
                puff(.smoke,at+go*(n*7*big),go*((46-9*n)*big),late+0.03,9+some()*7,5*big,(26+some()*16)*big)
            }
        }
        if near<6500,clock-when<7 {
            let size=max(0.45,big),h=b.heading*rad
            for k in 0..<(big>0.7 ? 4:2) {
                let over=(some()-0.45)*(130+q.length*0.5),off=(some()-0.5)*q.length*0.9,x=b.at.x+dx/gap*over+sin(h)*off,z=b.at.z+dz/gap*over-cos(h)*off,late=when+2.2+Double(k)*0.12+some()*0.2
                for j in 0..<9 {
                    let j=Double(j)
                    puff(.splash,SIMD3(x+(some()-0.5)*3,1,z+(some()-0.5)*3),SIMD3((some()-0.5)*2,(9+j*2.6)*sqrt(size),(some()-0.5)*2),late,4.2,3.4*size,(9.5-j*0.6)*size)
                }
            }
            if some()<0.16 {
                let at=b.point([(some()-0.5)*q.length*0.6,q.deck+2,(some()-0.5)*q.beam*0.5])
                puff(.flash,at,SIMD3(0,6,0),when+2.3,0.5,4,18*size)
                for j in 0..<3 {puff(.dark,at,SIMD3(go.x*4,9+Double(j)*4,go.z*4),when+2.35,7+some()*4,4,20*size)}
            }
        }
        if sound,!bearing.isEmpty {
            // Column 7 is the catalogue bore, zero for a torpedo tube. Preserve
            // both primary and secondary guns when limiting the salvo to four.
            let mounts=bearing.map { $0.count>7 ? $0[7]:$0[6]*0.4 }.filter { $0>0 }.sorted(by:>)
            guard let main=mounts.first else {return}
            let bores=mounts.count<=4 ? mounts:(0..<4).map { mounts[($0*(mounts.count-1)+1)/3] }
            boom?(.guns(cal:main,count:bores.count,over:0.35,naval:true,battery:p.battery,bores:bores),far*0.6)
        }
    }
    /// Coal smoke from the funnels.
    private func steam(_ t:Double,_ from:Double,_ to:Double,_ eye:SIMD3<Double>) {
        for (i,ship) in plan.ships.enumerated() {
            guard let funnels=ship.funnels,!funnels.isEmpty,let s=ships[i] else {continue}
            let d=hypot(s.at.x-eye.x,s.at.z-eye.z)
            guard d<=(plan.oil ? 1500:4600) else {continue}
            let speed=speed(i,t)
            guard ease(speed/90)>=0.2 else {continue}
            let often=d<1300 ? 6.5:d<2600 ? 2.6:1,wide=d<1300 ? 1:d<2600 ? 1.5:2.2,shift=(Double(i)*0.37).truncatingRemainder(dividingBy:1),fast=speed/plan.pace*1000
            let aft=SIMD3(-sin(s.heading*rad)*fast,0,cos(s.heading*rad)*fast),small=ship.small==true ? 0.6:1
            let a=Int(floor(from*often+shift))+1,b=Int(floor(to*often+shift))
            guard a<=b else {continue}
            for k in a...b {
                // Smoke of the last moments starts where the ship was then, so that it trails evenly at any frame rate.
                let f=funnels[k%funnels.count],born=mix(from,to,some())
                puff(.dark,s.point([f[0],f[1]+1,f.count>3 ? f[3]:0])+aft*(to-born),SIMD3(0,5+some()*2,0),born,(8+some()*5)*(plan.oil ? 0.3:1),f[2]*(plan.oil ? 0.4:0.75)*wide,(18+some()*9)*small*wide*(plan.oil ? 0.3:1))
            }
        }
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
        if sound {boom?(.blast,hypot(x-eye.x,z-eye.z)*0.3)}
    }
    private func fight(_ t:Double,_ from:Double,_ to:Double,_ sound:Bool) {
        let eye=pose.eye
        for (i,g) in guns.enumerated() where t>=g.from && t<g.to {
            let a=Int(floor((from+g.shift)/g.period))+1,b=Int(floor((to+g.shift)/g.period))
            guard a<=b else {continue}
            for k in a...b {
                let when=Double(k)*g.period-g.shift
                if plan.ships[g.a].steel==true {salvo(i,when,eye,sound)} else {
                    if plan.ships[g.a].arms != nil {missiles(i,when,eye,sound)}
                    if plan.ships[g.a].arms==nil || plan.ships[g.a].arms=="all" {broadside(i,when,t,eye,sound)}
                }
            }
        }
        steam(t,max(from,to-14),to,eye)
        impact(t,max(from,to-1),to)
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
        if !plan.scenes.isEmpty {
            // The camera glides from one view of a phase to the next and cuts between the phases.
            let k=scene(t),own=plan.shots.filter { Int(floor($0.t ?? 0))==k }
            guard let n=own.firstIndex(where:{ ($0.t ?? 0)>t }),n>0 else {return own.isEmpty ? pose:seen(own.first { ($0.t ?? 0)>t } == nil ? own.last!:own[0],t)}
            let a=own[n-1],b=own[n]
            return seen(a,t).towards(seen(b,t),ease((t-(a.t ?? 0))/((b.t ?? 1)-(a.t ?? 0))))
        }
        let i=plan.shots.firstIndex { ($0.t ?? 0)>t } ?? plan.shots.count,a=seen(plan.shots[max(0,i-1)],t)
        // A fourth number marks a cut: no gliding over miles of water.
        guard i<plan.shots.count,(plan.shots[i].view?.count ?? 0)<4 else {return a}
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
        want=Pose(at:SIMD3(p.x,ship.height*0.3,p.y),distance:ship.length*(ship.steel==true ? 1.7:3.3),bearing:side,pitch:ship.steel==true ? 9:7)
        tracked=(i,SIMD3(p.x,0,p.y))
    }
    func zoom(by k:Double) {free();want.distance=clamp(want.distance/k,28,most)}
    func turn(_ bearing:Double,_ pitch:Double) {
        free()
        want.bearing+=bearing;want.pitch=clamp(want.pitch+pitch,1.5,87)
    }
    /// The camera keeps within this distance.
    private var most:Double {plan.scenes.isEmpty ? 8500:12000}
    var widest:Bool {want.distance>=most*0.988}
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
                p.distance=clamp(p.distance*exp(-input.zoom*dt*1.6),28,most)
            }
            apply(&pose);apply(&want)
            if input.move != .zero {tracked=nil}
        }
        if follows {
            want=shot(t)
            if !still {want.bearing+=(plan.scenes.isEmpty ? 5:2)*sin(clock*0.07)}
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
        if follows,plan.shots.contains(where:{ ($0.view?.count ?? 0)>3 && (lastT<($0.t ?? 0)) != (t<($0.t ?? 0)) }) {placed=false}
        let cut = !plan.scenes.isEmpty && scene(t) != scene(lastT)
        if cut {
            cutAt=clock
            if follows {placed=false}
            else if lastT>=0,tracked.flatMap({ ships[$0.ship] })==nil,let first=plan.shots.first(where:{ Int(floor($0.t ?? 0))==scene(t) }) {
                // A free view stays with the battle when the scene changes.
                tracked=nil
                pose.at=seen(first,t).at;want.at=pose.at
            }
        }
        let left=floor(t)+1-t
        veil=plan.scenes.isEmpty || !playing || still ? 0:1-min(1,0.05+(clock-cutAt)/0.7,t<Double(plan.scenes.count-1) ? 0.05+left/0.02:1)
        steer(t,dt,playing,input)
        var eye=pose.eye
        eye.y=max(eye.y,swell(eye.x,eye.z,size)+3.2)
        let target=pose.at,far=simd_distance(eye,target)
        let aspect=max(0.1,stage.width/max(1,stage.height)),near=clamp(far*0.012,0.6,30)
        let project=View3D.perspective(36*rad,aspect,near,40000),view=View3D.look(eye,target)
        through=project*view
        light.projection=View3D.single(project);light.view=View3D.single(view)
        light.eye=SIMD3(Float(eye.x),Float(eye.y),Float(eye.z));light.time=Float(clock)
        light.rain=Float(ease((t-plan.gale-0.15)/0.4))
        // A jump in time clears the air and lets the smoke of the last half minute rise at once.
        let jumped=lastT<0 || cut || t<lastT-0.001 || t>lastT+0.25
        if jumped {
            for i in stride(from:0,to:smoke.count,by:12) {smoke[i+3] = -1e6;smoke[i+7]=0}
            if !arrows.isEmpty {arrows=Self.quiver}
            fight(t,clock-45,clock,false)
        }else {fight(t,clock-(still ? 0:dt),clock,true)}
        if let air {
            let long=plan.scenes[scene(t)].long
            air.effects(jumped ? max(floor(t),t-45/long):lastT,t,clock:{ self.clock-(t-$0)*long },eye:eye,boom:jumped ? nil:boom,puff)
        }
        stars(t,clock-(jumped ? 1:still ? 0:dt),clock,eye)
        light.flash=0
        for (i,ship) in plan.ships.enumerated() {
            guard let blast=ship.blast,t>=blast,let at=place(i,blast-0.002) else {continue}
            if !jumped,lastT<blast {booms[i]=clock;explode(at.x,at.y,clock,true)}
            else if jumped {booms[i]=nil;if t<blast+plan.founder+0.03 {explode(at.x,at.y,clock-9,false)}}
            let glare=1.2*exp(-(clock-(booms[i] ?? -1e6))*2.2)
            if glare>0.001 {light.flash=Float(glare);light.flashAt=SIMD3(Float(at.x),Float(at.y),6000)}
        }
        // A burning ship lights the night around her.
        if dark>0 {
            for (i,ship) in plan.ships.enumerated() {
                guard let fire=ship.fire,let s=ships[i],t>fire[0],t<min(ship.blast ?? 99,fire[1]+0.05),light.flash<0.05 else {continue}
                light.flash=Float(dark*(plan.scenes.isEmpty ? 0.9:0.45)*ease((t-fire[0])/(fire[1]-fire[0])*1.6)*(0.85+0.15*sin(clock*9)*sin(clock*5.3)))
                light.flashAt=SIMD3(Float(s.at.x),Float(s.at.z),85)
            }
        }
        for star in plan.stars where dark>0 && t>=star[0] && t<star[1] && light.flash<0.05 {
            guard let s=ships[Int(star[2])] else {continue}
            light.flash=Float(dark*(0.06+0.01*sin(clock*7)*sin(clock*4.3)));light.flashAt=SIMD3(Float(s.at.x),Float(s.at.z),260)
        }
        lastT=t
        for i in plan.ships.indices where plan.ships[i].steel==true {train(i,t,dt,jumped)}
        fleet(t,eye,target,far,size,dark,playing)
        var plane:(kind:String,d:Double,near:Double,at:SIMD3<Double>)?
        air?.draw(t) { kind,at,turn in
            let d=simd_distance(at,eye),q=turn.vector
            // The one heard before stays when another is about as near.
            let near=d*(heard.plane?.kind==kind ? 0.7:1)
            if near<min(700,plane?.near ?? 700),plan.motors[kind] != nil {plane=(kind,d,near,at)}
            guard d<9000 else {return}
            berths[Berth(name:kind,detail:d<240 ? 2:d<900 ? 1:0,steel:true),default:[]]+=[at.x,at.y,at.z,0,q.x,q.y,q.z,q.w,0,0,0,0].map(Float.init)
        }
        if playing,let engine {
            let now=CACurrentMediaTime()
            if now-heardAt>=0.12 {listen(plane.map { ($0.kind,$0.d,$0.at) },eye,now-heardAt,jumped,engine);heardAt=now}
        }
        wrecks(t);search(t,dark)
        // One shadow map around the ship or place in view
        shadowView=nil;light.shadowOn=0
        if far<900,storm<0.7 {
            let reach=clamp(far*0.62,75,240),texel=2*reach/2048
            let middle=SIMD3((target.x/texel).rounded()*texel,20,(target.z/texel).rounded()*texel),sun=SIMD3(Double(light.sun.x),Double(light.sun.y),Double(light.sun.z))
            let cast=View3D.flat(reach,1,900)*View3D.look(middle+sun*450,middle)
            shadowView=View3D.single(cast)
            // From the picture of the sun to a place in the map, whose rows run downwards.
            light.shadowFrom=View3D.single(simd_double4x4(SIMD4(0.5,0,0,0),SIMD4(0,-0.5,0,0),SIMD4(0,0,1,0),SIMD4(0.5,0.5,0,1))*cast)
            light.shadowOn=1
        }
        frame+=1
    }

    /// Which aircraft and which ship is nearest to the ear. Port of listen() in src/seaView.js.
    private func listen(_ plane:(kind:String,d:Double,at:SIMD3<Double>)?,_ eye:SIMD3<Double>,_ past:Double,_ jumped:Bool,_ engine:([PassingSound.Slot:PassingSound.Near])->Void) {
        func side(_ p:SIMD3<Double>)->Double {
            let q=through*SIMD4(p,1)
            return clamp(q.x/max(1e-6,abs(q.w)),-1,1)*0.7
        }
        var near:[PassingSound.Slot:PassingSound.Near]=[:]
        if let plane,let i=plan.motors[plane.kind] {
            // The pitch rises while an aircraft comes and falls as it goes.
            var tune=1.0
            if let was=heard.plane,was.kind==plane.kind,!jumped,past<0.5,abs(was.d-plane.d)<250*past {tune=clamp(1+(was.d-plane.d)/past/340,0.86,1.18)}
            near[.air]=PassingSound.Near(id:"air-"+plane.kind,drive:plan.drives[i],far:plane.d,pan:side(plane.at),tune:tune)
        }
        heard.plane=plane.map { ($0.kind,$0.d) }
        // Of two ships at about the same distance the one heard before stays.
        let order=ships.compactMap { $0 }.map { (s:$0,d:simd_distance($0.at+SIMD3(0,15,0),eye)) }
        var next = -1
        if let first=order.min(by:{ $0.d<$1.d }) {
            let last=order.first { $0.s.i==heard.ship },ship=last.map { $0.d<first.d*1.3 } == true ? last ?? first:first
            if ship.d<420,ship.s.afloat,plan.sounds.indices.contains(ship.s.i),let i=plan.sounds[ship.s.i] {
                next=ship.s.i
                near[.sea]=PassingSound.Near(id:id+"-\(next)",drive:plan.drives[i],far:ship.d*0.55,pan:side(ship.s.at)*0.6/0.7)
            }
        }
        heard.ship=next
        engine(near)
    }

    /// Turrets follow the ship they fire at, or are about to, slowly.
    private func train(_ i:Int,_ t:Double,_ dt:Double,_ jumped:Bool) {
        guard let s=ships[i] else {return}
        var foe:Ship?
        for g in guns where g.a==i && t>g.from-0.12 && t<g.to+0.03 {if let b=ships[g.b],foe==nil || t<g.to {foe=b}}
        var now=trained[i]
        if let foe {
            let a=atan2(foe.at.x-s.at.x,s.at.z-foe.at.z)-s.heading*rad
            now.aim=jumped || now.k<0.02 ? a:now.aim+remainder(a-now.aim,2*Double.pi)*(1-exp(-dt*1.6))
        }
        let on=foe==nil ? 0.0:1
        now.k=jumped ? on:mix(now.k,on,1-exp(-dt*1.2))
        trained[i]=now
    }

    private func fleet(_ t:Double,_ eye:SIMD3<Double>,_ target:SIMD3<Double>,_ far:Double,_ size:Double,_ dark:Double,_ playing:Bool) {
        for k in berths.keys {berths[k]?.removeAll(keepingCapacity:true)}
        flags.removeAll(keepingCapacity:true);lanterns.removeAll(keepingCapacity:true);beams.removeAll(keepingCapacity:true);wakes.removeAll(keepingCapacity:true)
        light.marksAt=SIMD4(Float(target.x),Float(target.z),Float(1/clamp(far*2.6,420,5200)),0)
        let planes=Self.planes(through),gale=plan.gale
        func flag(_ s:Ship,_ p:[Double],_ size:Double,_ cell:Int,_ seed:Double,_ turn:Double?=nil) {
            let q=s.point(p)
            flags+=[Float(q.x),Float(q.y),Float(q.z),Float(size),Float(Double(cell)+(turn.map { 0.02+0.45*$0 } ?? 0)),Float(seed)]
        }
        let order=ships.compactMap { $0 }.map { (s:$0,d:simd_distance($0.at+SIMD3(0,15,0),eye)) }.sorted { $0.d<$1.d }
        var fine=7
        for (s,d) in order {
            let i=s.i,ship=plan.ships[i],british=ship.army==0
            // Sails and wake follow the way a ship makes, where a battle has ships at anchor.
            let going=plan.anchored ? ease(speed(i,t)/90):1
            if ship.model != nil {
                let pace=playing ? 1:0.75,slow=1-0.65*ease((t-began[i]+0.1)/0.4)*ease((gale-0.6-t)/0.4),h=s.heading*rad
                wakes+=[Float(s.at.x),Float(s.at.z),Float(sin(h)),Float(-cos(h)),Float(ship.length),Float(ship.beam),Float(mix(0.6*pace*slow*going,0.3,ease((t-gale-0.2)/0.4))),Float(clamp(size*0.5)+(s.afloat ? 2:0))]
            }
            let steel=ship.steel==true,round=steel ? ship.length*0.6:ship.height*1.1
            let middle=SIMD4(s.at.x,s.at.y+ship.height*0.4,s.at.z,1),visible=planes.allSatisfy { simd_dot($0,middle) > -round }
            guard visible || hypot(s.at.x-target.x,s.at.z-target.z)<(steel ? 330:230) else {continue}
            var detail=d<1500 ? 1:0
            if d<(steel ? 750:520),visible,fine>0 {detail=2;fine-=1}
            if steel,let model=ship.model {
                let q=s.turn.vector,(aim,k)=trained[i]
                if detail==0,d<2600 {detail=1}
                berths[Berth(name:model,detail:detail,steel:true),default:[]]+=[s.at.x,s.at.y,s.at.z,0,q.x,q.y,q.z,q.w,aim,k,min(1,harm(i,t)*1.6),0].map(Float.init)
                guard d<4200 else {continue}
                let colours=plan.ensigns[ship.army],seed=Double(i)*1.7,small=ship.small==true,german=ship.german==true,size=ship.flagSize ?? (small ? 2.4:4.6)
                // A ship under steam makes her own wind, so her flags stream aft unless she lies still. As streaming() in src/seaView.js, the fraction holds the direction.
                let go=1.8*going,x=Double(light.wind.x)-sin(s.heading*rad)*go,z=Double(light.wind.y)+cos(s.heading*rad)*go
                var turn=atan2(z,x)/Double.pi/2;turn-=floor(turn)
                flag(s,ship.ensign,size,colours,seed,turn)
                if d<1500,!small,!german {flag(s,ship.jacks[0],size*0.6,plan.jack,seed+1,turn)}
                if let m=ship.lead {flag(s,[ship.tops[m][0],ship.tops[m][1]+0.6],size*0.7,german ? colours:ship.colours,seed+3,turn)}
                continue
            }
            if ship.oared==true,let model=ship.model {
                let down=(0..<7).map { fall(ship,$0,t) },q=s.turn.vector,sailor=ship.sails==true
                let up=ship.sailing.map { $0.map { ($0.count>2 ? $0[2]:1)*ease((t-$0[0])/0.12)*ease(($0[1]-t)/0.12) }.max() ?? 0 } ?? (sailor ? 0.85:0)
                let sails=up*(ship.struck.map { t>$0+0.2 } ?? false ? 0.35:1)*(plan.anchored ? 0.25+0.75*going:1),rows=ship.oars==true ? effort(s,t):0
                let set=sailor ? [sails*mix(1,0.55,ease((t-began[i])/0.3)),sails,0,rows]:[sails,0,Double(i)*1.7,rows]
                let row:[Double]=[s.at.x,s.at.y,s.at.z,Double(plan.nations[ship.army])+ship.scale/2,q.x,q.y,q.z,q.w,
                    s.brace*rad,s.full,Double(ship.look),harm(i,t)*(ship.ancient==true ? 0.7:1)]+down+[sails]+set
                berths[Berth(name:model,detail:detail),default:[]]+=row.map(Float.init)
                guard let cell=ship.banner,cell>=0,d<=4200,t<ship.struck ?? .infinity else {continue}
                let seed=Double(i)*1.7,big=sailor ? ship.length*0.1:3.2
                flag(s,ship.tower ?? ship.ensign,big,cell,seed)
                if d<1800,down[2]==0,down[5]==0 {flag(s,[ship.tops[1][0],ship.tops[1][1]+0.4],big*(ship.lead==nil ? 0.6:1),cell,seed+1)}
                if ship.lead != nil,down[1]==0,down[4]==0 {flag(s,[ship.tops[0][0],ship.tops[0][1]+0.4],big*0.9,ship.own ?? cell,seed+2)}
                continue
            }
            let fought=ease((t-began[i]+0.25)/0.4),storm=ease((t-gale)/0.6),running=t>plan.flight[0] && !british && ship.struck==nil && t<plan.flight[1]
            // Under steam the sails stay furled.
            let set=ship.funnels==nil ? going:0
            let course=british ? (1-fought)*(1-storm):running ? 0.8:0.06
            let top=mix(1,0.42,storm)*(ship.struck.map { t>$0+0.3 } ?? false ? 0.75:1),gallant=(british ? 1-fought*0.9:0.8*(1-fought))*(1-storm)
            let extra=british && !ship.schooner ? ease((t-plan.approach[0])/0.4)*(1-ease((t-min(began[i],plan.approach[1])+0.45)/0.3)):0
            let down=(0..<7).map { fall(ship,$0,t) }
            if let model=ship.model {
                let q=s.turn.vector
                let row:[Double]=[s.at.x,s.at.y,s.at.z,Double(plan.nations[ship.army])+ship.scale/2,q.x,q.y,q.z,q.w,
                    s.brace*rad,s.full,Double(ship.look),harm(i,t),down[0],down[1],down[2],down[3],down[4],down[5],down[6],mix(british ? 0.9:0.8,0.25,max(storm,fought*0.5))*set,
                    course*set,top*set,gallant*set,extra*set]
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

    /// Steel ships that blew up break in two and go down. Some stand on the bottom with bow and stern out of the water.
    private func wrecks(_ t:Double) {
        for (i,ship) in plan.ships.enumerated() {
            guard ship.steel==true,let model=ship.model,let blast=ship.blast,t>=blast,t<=(ship.stands==true ? floor(blast)+1:blast+plan.founder),let p=place(i,blast-0.002),
                  plan.scenes.isEmpty || scene(t)==scene(blast) else {continue}
            let stands=ship.stands==true,k=ease((t-blast)/(stands ? 0.2:plan.founder-0.02)),s=sin(p.z*rad),c=cos(p.z*rad)
            for half in [1.0,-1] {
                let up=half*k*(stands ? 66:48)*rad,arm=ship.length*0.25*half
                let turn=simd_quatd(angle:(90-p.z)*rad,axis:SIMD3(0,1,0))*simd_quatd(angle:up,axis:SIMD3(0,0,1))*simd_quatd(angle:k*0.3*half,axis:SIMD3(1,0,0))
                let deep=stands ? ship.length*0.02*k:-ship.length*0.62*k*k,side=arm*(1-0.25*k),v=turn.act(SIMD3(arm,0,0)),q=turn.vector
                berths[Berth(name:model,detail:1,steel:true,half:true),default:[]]+=[p.x+s*side-v.x,deep-v.y,p.y-c*side-v.z,half,q.x,q.y,q.z,q.w,0,0,1,0].map(Float.init)
            }
        }
    }
    /// Star shells hang on parachutes behind the ship they light up, a new one every nine seconds.
    private func stars(_ t:Double,_ from:Double,_ to:Double,_ eye:SIMD3<Double>) {
        for star in plan.stars where t>=star[0] && t<star[1] {
            guard let s=ships[Int(star[2])] else {continue}
            let x=s.at.x-eye.x,z=s.at.z-eye.z,l=max(1e-6,hypot(x,z)),dx=x/l,dz=z/l
            for k in stride(from:Int(floor(from*10))+1,through:Int(floor(to*10)),by:1) {
                let now=Double(k)/10
                for n in Int(floor(now/9))-3...Int(floor(now/9)) {
                    let age=now-Double(n)*9,side=sin(Double(n)*2.4)*520,far=620+sin(Double(n)*4.1)*180
                    let at=SIMD3(s.at.x+dx*far-dz*side,330-age*5.2,s.at.z+dz*far+dx*side)
                    puff(.flash,at,.zero,now,0.24,15,11)
                    if k%4==0 {puff(.smoke,at,SIMD3(0,2,0),now,9,3,12)}
                }
            }
        }
    }
    private func search(_ t:Double,_ dark:Double) {
        guard dark>0 else {return}
        for b in plan.beams where t>=b[0] && t<b[1] {
            guard let p=ships[Int(b[2])],let q=ships[Int(b[3])],let lamp=plan.ships[p.i].funnels?.first else {continue}
            let from=p.point([lamp[0],plan.ships[p.i].deck+9,0])
            beams+=[from.x,from.y,from.z,dark,q.at.x,6,q.at.z,0].map(Float.init)
            if light.flash<0.05 {light.flash=Float(0.5*dark);light.flashAt=SIMD3(Float(q.at.x),Float(q.at.z),60)}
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

    /// Left, right, lower, upper and near side of the view, with the inside positive.
    private static func planes(_ m:simd_double4x4)->[SIMD4<Double>] {
        let t=m.transpose
        return [t[3]+t[0],t[3]-t[0],t[3]+t[1],t[3]-t[1],t[2]].map { $0/simd_length(SIMD3($0.x,$0.y,$0.z)) }
    }
}
