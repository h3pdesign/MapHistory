import SwiftUI
import simd

/// The guns of a model on its stand: flash, smoke, recoil, trained turrets and rockets that fly off. Port of src/firing.js,
/// battery() of src/planeStage.js and the salvos of src/shipStage.js.
@MainActor final class StandGuns {
    /// A gun, an aircraft or a tank, as src/tv/stand.js packs it. Places are metres of the stand, calibres those of the model.
    struct Battery:Decodable {
        struct Muzzle:Decodable {let at,way:[Double];let cal:Double;let kind:String;let part:Int?;let arm:String?}
        struct Part:Decodable {let kind:String;let run,r:Double;let way,at:[Double]}
        let grow:Double
        let tankSpeed:Double?
        /// It stands on the ground and rocks when it fires.
        let footed:Bool
        /// The point about which the model turns.
        let origin:[Double]
        /// Part, first index and how many. The body has no part, and the ground is -1.
        let ranges:[[Int?]]
        let muzzles:[Muzzle]
        let parts:[Part]
    }
    /// A gun of a broadside.
    struct Side:Decodable {let at,way:[Double];let cal:Double;let home:[Double]}
    /// The corners of a gun that runs in.
    struct Run:Decodable {let home:[Double];let from,count:Int}
    struct Turret:Decodable {let x,z,dir,reach,cal:Double;let light:Bool;let mouths:[[Double]]}
    /// Packed by scripts/tv-sea.mjs for each kind of ship of the battles.
    struct Arms:Decodable {let side:[Side]?;let turrets:[Turret]?}
    /// Triangles that are drawn in a place of their own.
    struct Range {let from,count:Int;let place:simd_float4x4}
    private struct Round {let part:Int?;let when,cal:Double;let rocket:Bool}
    private struct Bang {let when,cal,loud:Double;let rocket:Bool;var arm:String?;var gun:GunSound.Gun?}
    private struct Salvo {let from,side,aim,trained,turning,start:Double;var fired=false,done=false}
    private typealias Point=SIMD3<Double>

    static let puffs=1500
    /// Twelve numbers for each puff, as the smoke of the sea battles has them.
    private(set) var smoke=[Float](repeating:0,count:puffs*12)
    /// Seconds since the first shot, and what the shader of the ship needs to know of the salvo.
    private(set) var shot=SIMD4<Float>(-1,0,0,0)
    /// Bearing of the target, and how far the turrets are trained.
    private(set) var aim=0.0,trained=0.0
    /// What was moved with the last picture, so that the shadow is cast again.
    private(set) var moved=false
    /// Brightness of the flashes, and the place of the brightest with the reach of its light.
    private(set) var flash:Float=0
    private(set) var flashAt=SIMD3<Float>(0,0,1)
    private let battery:Battery?
    private let side:[Side],runs:[Run],turrets:[Turret]
    private let still:Int
    private let limit,size,water,reach:Double
    private let black:Bool
    private let model:String?
    private let deck:GunSound.Battery?
    private var next=0
    private var flashes:[(when:Double,strength:Double,at:Point)]=[]
    private var rounds:[Round]=[]
    private var bangs:[Bang]=[]
    private var salvo:Salvo?
    private var over=0.0,until=0.0,now=0.0

    /// Nothing for a model without guns. The year tells which powder they burn.
    init?(_ facts:StandParts.Facts,arms:Arms?,year:Int,model:String?,deck:GunSound.Battery?) {
        self.model=model;self.deck=deck
        battery=facts.battery
        side=facts.side ?? arms?.side ?? [];runs=facts.runs ?? [];turrets=arms?.turrets ?? [];still=facts.still ?? 0
        guard battery != nil || !side.isEmpty || !turrets.isEmpty else {return nil}
        size=facts.length
        limit=size*(battery==nil ? 0.18:0.42)
        water=battery==nil ? facts.wide/2:0
        reach=battery==nil ? max(facts.beam*0.4,size*0.05):size*0.16
        black = !side.isEmpty || year<(battery==nil ? 1892:1888)
        // No puff is in the air at first.
        for i in 0..<Self.puffs {smoke[i*12+3] = -1e6}
        GunSound.shared.ready(black:black)
        if let battery {
            for m in battery.muzzles where m.cal>0 && m.kind != "rocket" {
                GunSound.shared.prepare(m.cal,model:model,arm:m.arm,tankSpeed:battery.tankSpeed)
            }
        }
    }
    var busy:Bool {now<over || now<until || salvo.map { !$0.done || !$0.fired } == true || shot.x>=0 && shot.x<5}

    // Firing ---------------------------------------------------------------------------

    /// Fires all guns, those of a ship on the side that is seen. Gives back the seconds until they can fire again.
    func fire(_ time:Double,seen:Double)->Double {
        now=time
        GunSound.shared.ready(black:black)
        if let battery {return fire(battery)}
        let turning=turrets.isEmpty ? 0.02:trained>0.99 && aim*seen>0 ? 0.05:2
        salvo=Salvo(from:time,side:seen,aim:trained>0 ? aim:seen*1.45,trained:trained,turning:turning,start:time+turning+0.05)
        shot.x = -1
        let both=turrets.contains { $0.light } && turrets.contains { !$0.light }
        return turning+(turrets.isEmpty ? 4.6:both ? 4.5:2.6)
    }
    private func fire(_ b:Battery)->Double {
        let flying=b.muzzles.contains { $0.kind=="rocket" }
        // Heavy guns first, machine guns last
        let order=b.muzzles.enumerated().sorted { p,q in
            let a=p.element.kind=="mg" ? 1:0,c=q.element.kind=="mg" ? 1:0
            if a != c {return a<c}
            if !flying,p.element.cal != q.element.cal {return p.element.cal>q.element.cal}
            return p.offset<q.offset
        }.map(\.element)
        let rockets=order.count { $0.kind=="rocket" },guns=order.count { $0.kind=="gun" }
        var t=now+0.05
        rounds=[]
        for m in order {
            let at=Self.point(m.at),way=Self.point(m.way),mg=m.kind=="mg",burst=m.kind=="burst",rocket=m.kind=="rocket"
            let count=mg ? 9:burst ? m.cal<0.02 ? 16:8:1,pause=mg ? 0.085:m.cal<0.02 ? 0.07:m.cal<0.03 ? 0.09:0.17
            // Barrels of one kind fire together when they fire fast. Others take turns.
            let from=burst || mg ? t+Double(rounds.count%4)*0.03:t
            for i in 0..<count {
                let when=from+Double(i)*pause+(i>0 ? .random(in:0...0.012):0)
                rounds.append(Round(part:m.part,when:when,cal:m.cal,rocket:rocket))
                if rocket {launch(at,way,m.cal*b.grow,when)} else {burn(at,way,m.cal*b.grow,when,black:black && !burst,small:count>1)}
                bangs.append(Bang(when:when,cal:m.cal,loud:count>1 ? mg ? 0.28:0.5:rockets>0 ? 0.6:1,rocket:rocket,arm:m.arm))
            }
            if rocket {t+=max(0.14,min(0.7,5/Double(rockets)))}
            else if m.kind=="gun" {t+=guns>4 ? 0.13:0.75}
        }
        over=(rounds.map(\.when).max() ?? now)+(rolling ? 3.4:rockets>0 ? 3:1.8)
        return over-now
    }
    /// A gun without cylinders rolls back on its wheels.
    private var rolling:Bool {battery?.parts.contains { $0.kind=="wheel" }==true && battery?.parts.contains { $0.kind=="slide" } != true}
    private static func delay(_ x:Double,_ y:Double,_ shot:SIMD4<Float>)->Double {
        let f=sin(x*3.7+y*5.3)*43.7
        return max(0,(Double(shot.z)-x)*Double(shot.w))+(f-floor(f))*0.25
    }
    private func salute(_ s:Salvo) {
        var list:[(at:Point,way:Point,cal:Double,after:Double)]=[]
        if turrets.isEmpty {
            let xs=side.map { $0.home[0] },first=xs.max() ?? 0,long=first-(xs.min() ?? 0)
            shot=SIMD4(0,Float(s.side),Float(first),Float(min(0.05,1.5/(long==0 ? 1:long))))
            list=side.filter { $0.way[2]*s.side>=0 || $0.way[0]>0.5 }.map { (Self.point($0.at),Self.point($0.way),$0.cal,Self.delay($0.home[0],$0.home[1],shot)) }
        }else {
            let xs=turrets.map(\.x),first=xs.max() ?? 0,long=first-(xs.min() ?? 0),both=turrets.contains { $0.light } && turrets.contains { !$0.light },to=s.side*1.45
            shot=SIMD4(0,both ? 1.7:0,Float(first),Float(min(0.012,1.3/(long==0 ? 1:long))))
            for g in turrets {
                let want=remainder(to-g.dir,2*Double.pi)
                guard abs(want)<=g.reach+0.1 else {continue}
                let a=g.dir+min(g.reach,max(-g.reach,want)),c=cos(a),n=sin(a),after=Self.delay(g.x,0,shot)+(both && g.light ? 1.7:0)
                for m in g.mouths {list.append((Point(g.x+c*m[0]-n*m[2],m[1],g.z+n*m[0]+c*m[2]),Point(c*0.997,0.07,n*0.997),g.cal,after))}
            }
        }
        for g in list {burn(g.at,g.way,g.cal,s.start+g.after,black:black,rich:list.count>24 ? 0.27:list.count>8 ? 0.4:0.6)}
        // Many guns at once are heard as a few that are louder.
        let step=max(1,Int((Double(list.count)/16).rounded(.up))),loud=0.75/min(6,Double(list.count)/3+1).squareRoot()
        let largest=turrets.map(\.cal).max() ?? 0
        for (i,g) in list.sorted(by:{ $0.at.y<$1.at.y }).enumerated() where i%step==0 {
            let cal=deck?.bore(g.cal,largest) ?? g.cal
            bangs.append(Bang(when:s.start+g.after,cal:cal,loud:loud,rocket:false,gun:deck?.gun(i,list.count)))
        }
    }

    // Each picture ---------------------------------------------------------------------

    func tick(_ time:Double) {
        now=time
        moved=now<over
        if var s=salvo {
            if !turrets.isEmpty,!s.done {
                // The turrets come round, wait for the smoke to clear, and go back.
                func ease(_ k:Double)->Double {let k=min(1,max(0,k));return k*k*(3-2*k)}
                let back=ease((now-s.start-9)/3.5),on=ease((now-s.from)/s.turning)
                aim=s.aim+(s.side*1.45-s.aim)*on;trained=max(s.trained,on)*(1-back)
                s.done=back>=1
                moved=on<1 || back>0
            }else {s.done=true}
            if !s.fired,now>=s.start {s.fired=true;salute(s)}
            if s.fired {shot.x=Float(now-s.start)}
            salvo=s
        }
        for b in bangs where b.when<=now {GunSound.shared.single(b.cal,b.loud,rocket:b.rocket,model:model,arm:b.arm,naval:battery==nil,tankSpeed:battery?.tankSpeed,gun:b.gun)}
        bangs.removeAll { $0.when<=now }
        flashes.removeAll { now-$0.when>0.7 }
        var sum=0.0,best=0.0
        for f in flashes where now>=f.when {
            let k=f.strength*exp(-(now-f.when)*11)
            sum+=k
            if k>best {best=k;flashAt=SIMD3(Float(f.at.x),Float(f.at.z),Float(reach))}
        }
        flash=Float(min(3.2,sum))
    }
    /// How far a gun has run back, 0 to 1, some seconds after its shot: out at once, held, then slowly forward again.
    private static func runBack(_ s:Double,_ out:Double,_ held:Double,_ home:Double)->Double {
        if s<=0 {return 0}
        if s<out {return 1-pow(1-s/out,2)}
        if s<out+held {return 1}
        guard s<out+held+home else {return 0}
        let k=(s-out-held)/home
        return 1-k*k*(3-2*k)
    }
    /// What moves, each with its place. Empty for a model that is drawn as a whole.
    var ranges:[Range] {
        if !runs.isEmpty {
            return [Range(from:0,count:still,place:matrix_identity_float4x4)]+runs.map { run in
                var z=0.0
                if run.home[2]*Double(shot.y)>0,shot.x>=0 {
                    let s=Double(shot.x)-Self.delay(run.home[0],run.home[1],shot)
                    func ramp(_ a:Double,_ b:Double)->Double {let k=min(1,max(0,(s-a)/(b-a)));return k*k*(3-2*k)}
                    z = -(run.home[2]<0 ? -1:1)*ramp(0,0.1)*(1-ramp(2.4,3.7))*1.1
                }
                return Range(from:run.from,count:run.count,place:Self.shift(Point(0,0,z)))
            }
        }
        guard let battery else {return []}
        var back=0.0,rock=0.0
        for r in rounds where !r.rocket && now>r.when {
            let q=now-r.when
            back=max(back,Self.runBack(q,0.28,0.9,1.9));rock+=min(1,r.cal*8)*exp(-q*4.2)*sin(q*13)
        }
        let roll=rolling ? size*0.05*back:0,o=Self.point(battery.origin)
        let gun=Self.shift(o+Point(-roll,0,0))*Self.turn(battery.footed ? rock*0.011:0)*Self.shift(-o)
        return battery.ranges.compactMap { row in
            guard let from=row[1],let count=row[2] else {return nil}
            guard let i=row[0] else {return Range(from:from,count:count,place:gun)}
            guard i>=0 else {return Range(from:from,count:count,place:matrix_identity_float4x4)}
            let p=battery.parts[i],mine=rounds.filter { $0.part==i }
            var own=matrix_identity_float4x4
            switch p.kind {
            case "stay": own=Self.shift(Point(roll,0,0))
            case "wheel": own=Self.shift(Self.point(p.at))*Self.turn(roll/p.r)*Self.shift(-Self.point(p.at))
            case "slide":
                let k=mine.map { r in r.cal<0.06 ? Self.runBack(now-r.when,0.03,0,0.1):Self.runBack(now-r.when,0.09,0.05,0.95) }.max() ?? 0
                own=Self.shift(Self.point(p.way) * -(p.run*k))
            case "rocket":
                // A new one lies in its place once all are gone.
                if let first=mine.first,now<over {
                    let s=now-first.when
                    if s>1.1 {return nil}
                    own=Self.shift(Self.point(p.way)*flight(s))
                }
            default: break
            }
            return Range(from:from,count:count,place:gun*own)
        }
    }
    private func flight(_ s:Double)->Double {s<=0 ? 0:size*2.6*s*s}
    private static func point(_ p:[Double])->Point {Point(p[0],p[1],p[2])}
    private static func shift(_ p:SIMD3<Double>)->simd_float4x4 {
        var m=matrix_identity_float4x4
        m.columns.3=SIMD4(Float(p.x),Float(p.y),Float(p.z),1)
        return m
    }
    /// About the axis that points across the model.
    private static func turn(_ a:Double)->simd_float4x4 {simd_float4x4(simd_quatf(angle:Float(a),axis:SIMD3(0,0,1)))}

    // Smoke and fire -------------------------------------------------------------------

    private func puff(_ kind:SeaScene.Puff,_ at:Point,_ go:Point,_ birth:Double,_ life:Double,_ small:Double,_ big:Double) {
        for (k,v) in [at.x,at.y,at.z,birth,go.x,go.y,go.z,life,Double(kind.rawValue),small,big,.random(in:0..<1)].enumerated() {smoke[next*12+k]=Float(v)}
        next=(next+1)%Self.puffs
    }
    private func about(_ v:Double)->Point {v==0 ? .zero:Point(.random(in:-v...v),.random(in:-v...v),.random(in:-v...v))}
    private func note(_ when:Double,_ strength:Double,_ at:Point,_ life:Double=1.5) {
        flashes.append((when,strength,at))
        until=max(until,when+life+0.6)
    }
    /// One round. rich is 1 for a gun that fires alone, less where many fire.
    private func burn(_ at:Point,_ way:Point,_ cal:Double,_ when:Double,black:Bool,small:Bool=false,rich:Double=1) {
        func along(_ d:Double,_ off:Double=0)->Point {at+way*d+about(off)}
        func go(_ v:Double,_ off:Double=0)->Point {way*v+about(off)}
        let flash=min(limit*0.8,small ? cal*26:black ? 0.7+cal*22:cal*44),cloud=min(limit,small ? cal*30:black ? 2+cal*50:cal*75)
        let life=black ? Double.random(in:8...13):Double.random(in:3.5...6)*min(1.8,max(0.7,cloud/4))
        // The jet of fire: bright at the mouth, longer and redder ahead of it
        for i in 0..<(small ? 1:4) {
            let i=Double(i)
            puff(.flash,along(flash*(0.12+i*0.24)),go(flash*(1.5+i)),when+i*0.012,small ? 0.07:0.16+0.05*i+min(0.16,cal*0.4),flash*0.16,flash*(small ? 0.5:0.62-0.1*i))
        }
        if small {
            if Bool.random() {puff(.smoke,at,go(cloud*1.5),when,.random(in:0.7...1.3),cloud*0.15,cloud*0.7)}
            return note(when,cal*4,at)
        }
        for i in 0..<(black ? 2:1) {
            let i=Double(i)
            puff(.fire,along(flash*(0.15+i*0.3)),go(flash*2),when+0.03,0.3+i*0.12,flash*0.12,flash*0.34)
        }
        // Glowing grains of powder
        for _ in 0..<(black ? 7:3) {puff(.ember,along(flash*0.2),go(.random(in:3...10)*flash.squareRoot(),flash*0.8),when,.random(in:0.3...0.9),flash*0.018,flash*0.012)}
        // A jet of smoke that swells to a cloud: the first puffs are thrown far, the last hang at the mouth.
        let n=Int(((black ? 15:9)*rich).rounded(.up))
        for i in 0..<n {
            let f=n>1 ? Double(i)/Double(n-1):0.5
            puff(.smoke,along(cloud*0.12*f,cloud*0.03),go(cloud*(0.12+1.75*f),cloud*(0.1+0.22*f)),when+0.03+(1-f)*0.12,life * .random(in:0.7...1.1),
                 cloud*(0.07+0.05*f),cloud * .random(in:0.2...0.34)*(1.15-0.3*f)*(rich<1 ? 1.9:1))
        }
        if water>0,cal>0.18 {
            // The blast of a big gun whips up the sea below its mouth.
            for _ in 0..<9 {
                var p=along(.random(in:0.3...2.4)*cal*26,cal*7)
                p.y=0.2;p.z=min(max(p.z,-water+cal*14),water-cal*14)
                puff(.splash,p,Point(way.x*cal*8+Double.random(in:-1...1),Double.random(in:1.2...3.4)*(cal*4).squareRoot(),.random(in:-1...1)),when + .random(in:0.05...0.3),.random(in:0.8...1.5),cal*2,cal*9)
            }
        }
        note(when,min(2.4,max(0.5,cal*6)),at,life)
    }
    /// A rocket: fire behind it as it leaves, and the trail that it draws.
    private func launch(_ at:Point,_ way:Point,_ cal:Double,_ when:Double) {
        let wide=min(limit*0.25,max(0.12,cal*9))
        for i in 0..<16 {
            let s=Double(i*i)*0.0045,p=at+way*(flight(s)-cal*8),back=way * -(wide*(i<4 ? 7:2.5))+about(wide*0.4)
            puff(i<9 ? .fire:.flash,p,back,when+s,0.22,wide*0.3,wide*0.8)
            puff(.smoke,p,back,when+s+0.03,.random(in:2.4...5),wide*0.5,wide * .random(in:1.8...3))
        }
        note(when,1.2,at,5)
    }
}
