import Foundation
import simd

private let rad=Double.pi/180
private func clamp(_ v:Double,_ a:Double=0,_ b:Double=1)->Double {max(a,min(b,v))}
private func mix(_ a:Double,_ b:Double,_ k:Double)->Double {a+(b-a)*k}
private func ease(_ k:Double)->Double {let k=clamp(k);return k*k*(3-2*k)}
private func some()->Double {.random(in:0..<1)}
private func r()->Double {.random(in:-0.5..<0.5)}

/// Aircraft over a sea battle that plays in scenes. Port of src/airWing.js, where the orders are described.
/// Where a plane is depends only on the time, so the picture can be turned back.
@MainActor
final class AirWing {
    struct Flight:Decodable {
        let from,to:Double
        let kind,act:String
        let count:Int
        /// The length of the aircraft, their ship and their target.
        let size:Double
        let home,target:Int?
        let at,every,bearing,high,apart,flak:Double?
        let wide,speed,deck,aside,turn:Double?
        /// Where torpedoes hit, from -0.5 at the stern to 0.5 at the bow.
        let along:Double?
        let fore:Bool?
        let hits:[Int]?
        let down:[[Double]]?
    }
    typealias Way=@MainActor (Double)->SIMD3<Double>
    typealias Puffer=(SeaScene.Puff,SIMD3<Double>,SIMD3<Double>,Double,Double,Double,Double)->Void
    private struct Loose {let kind:String;let from,to:Double;let at:Way}
    private struct Run {let from:Double;let at,go:SIMD3<Double>;let until:Double}
    private struct Strike {let s:Double;let at:SIMD3<Double>;let right:Bool;let target:Int;var run:Run?}
    private struct Lost {let from,s:Double;let at:SIMD3<Double>}
    private struct Plane {
        var way:Way
        /// On deck: where the ship points, and how far the plane has turned into her own way.
        var mark:(@MainActor (Double)->(heading:Double,free:Double))?
        var loose:Loose?
        var strike:Strike?
        var gone=Double.infinity
        var lost:Lost?
        var seed=0.0
    }
    private struct Wing {let from,to,long:Double;let kind,act:String;let planes:[Plane];let flak:Bool;let at:Double}
    private struct Key:Hashable {let ship,scene:Int}

    private let flights:[Flight],ships:[SeaPlan.Ship],seconds:[Double]
    private let ship:@MainActor (Int,Double)->SIMD3<Double>?
    private var tables:[Key:[SIMD3<Double>]]=[:],made:[Int:[Wing]]=[:]

    /// ship: the place of a ship, x, z and heading. seconds: how long each scene lasts.
    init(_ flights:[Flight],ships:[SeaPlan.Ship],seconds:[Double],ship:@escaping @MainActor (Int,Double)->SIMD3<Double>?) {
        self.flights=flights;self.ships=ships;self.seconds=seconds;self.ship=ship
    }

    private static func odd(_ a:Int,_ b:Int)->Double {
        let v=sin(Double(a)*127.1+Double(b)*311.7+1.7)*43758.5453
        return v-floor(v)
    }
    /// A smooth way through places at given seconds.
    private static func track(_ p:[(s:Double,at:SIMD3<Double>)])->Way {
        let n=p.count,slope=p.indices.map { i->SIMD3<Double> in
            let a=p[max(0,i-1)],b=p[min(n-1,i+1)]
            if i==0 || i==n-1 {return (b.at-a.at)/(b.s-a.s)}
            let h=p[i].s-a.s,k=b.s-p[i].s
            return ((p[i].at-a.at)/h*k+(b.at-p[i].at)/k*h)/(h+k)
        }
        return { s in
            if s<=p[0].s {return p[0].at+slope[0]*(s-p[0].s)}
            if s>=p[n-1].s {return p[n-1].at+slope[n-1]*(s-p[n-1].s)}
            var i=1
            while p[i].s<s {i+=1}
            let a=p[i-1],b=p[i],h=b.s-a.s,k=(s-a.s)/h,k2=k*k,k3=k2*k
            let from=a.at*(2*k3-3*k2+1)+slope[i-1]*(h*(k3-2*k2+k)),to=b.at*(3*k2-2*k3)+slope[i]*(h*(k3-k2))
            return from+to
        }
    }
    /// The way of a ship in a scene, kept for every two seconds.
    private func place(_ i:Int,_ t:Double)->SIMD3<Double> {
        let many=90,k=Int(floor(t+1e-9)),key=Key(ship:i,scene:k)
        if tables[key]==nil {
            var last=SIMD3<Double>.zero
            tables[key]=(0...many).map { n in
                last=ship(i,min(Double(k)+Double(n)/Double(many),Double(k)+0.9999)) ?? last
                return last
            }
        }
        let list=tables[key]!,f=clamp((t-Double(k))*Double(many),0,Double(many)-0.001),n=Int(f),a=list[n],b=list[n+1],q=f-Double(n),before=n>0 ? list[n-1]:a,after=n+2<list.count ? list[n+2]:b
        // A curve without corners, because planes that circle or stand on deck go with their ship.
        func way(_ a:Double,_ b:Double,_ before:Double,_ after:Double)->Double {
            let bend=1.5*(a-b)+(after-before)/2,sweep=before-2.5*a+2*b-after/2
            return a+q*((b-before)/2+q*(sweep+q*bend))
        }
        return SIMD3(way(a.x,b.x,before.x,after.x),way(a.y,b.y,before.y,after.y),a.z+remainder(b.z-a.z,360)*q)
    }
    /// The flights of a scene, worked out when it is first shown.
    private func scene(_ t:Double)->[Wing] {
        let k=Int(floor(t+1e-9))
        if let ready=made[k] {return ready}
        var list:[Wing]=[]
        for (w,f) in flights.enumerated() where Int(floor(f.from+1e-6))==k {
            if let wing=raise(f,w,after:list.last) {list.append(wing)}
        }
        made[k]=list
        return list
    }
    private func raise(_ f:Flight,_ w:Int,after before:Wing?)->Wing? {
        let n=f.count,scene=Int(floor(f.from+1e-6)),long=seconds.indices.contains(scene) ? seconds[scene]:180,end=(f.to-f.from)*long
        let at=f.at ?? 60,every=f.every ?? 5,bearing=f.bearing ?? 0,high=f.high ?? 1300,wide=f.wide ?? 900,hits=f.hits ?? []
        func phase(_ s:Double)->Double {min(f.from+s/long,Double(scene)+0.9999)}
        var planes:[Plane]=[]
        for k in 0..<n {
            let odd={ (c:Int) in Self.odd(w*17+k,c) },jig={ (c:Int) in Self.odd(w*17+k,c)-0.5 },row=Double(k)
            var p:Plane
            switch f.act {
            case "dive","crash":
                guard let target=f.target else {return nil}
                let hit=at+row*every+jig(1)*1.4,aim=place(target,phase(hit)),ship=ships[target],b=(bearing+180+jig(2)*36)*rad,d=SIMD2(sin(b),-cos(b)),h=aim.z*rad,right=hits.contains(k)
                let along=right ? (0.5-0.24-odd(3)*0.52)*ship.length*0.8:jig(3)*ship.length*1.1
                let off=right ? jig(4)*ship.beam*0.4:(jig(4)>0 ? 1:-1)*(ship.beam*0.5+18+odd(5)*60)
                let mark=SIMD3(aim.x+sin(h)*along+cos(h)*off,right ? ship.deck:0,aim.y-cos(h)*along+sin(h)*off)
                func point(_ t:Double,_ back:Double,_ high:Double,_ side:Double=0)->(s:Double,at:SIMD3<Double>) {
                    (t,SIMD3(mark.x-d.x*back-d.y*side,high,mark.z-d.y*back+d.x*side))
                }
                let strike=Strike(s:hit,at:mark,right:right,target:target)
                if f.act=="dive" {
                    let way=Self.track([point(hit-45,3100+row*20,high+90),point(hit-14,600,high),point(hit-11.5,430,high-60),point(hit-3.2,115,330),point(hit-0.6,-40,110),point(hit+1.6,-210,52),
                        point(hit+7,-700,48,jig(6)*260),point(hit+30,-2700,90,jig(6)*1500)])
                    let free=hit-3.1
                    p=Plane(way:way,loose:Loose(kind:"bomb",from:free,to:hit) { s in
                        let a=way(free),q=(s-free)/(hit-free)
                        return SIMD3(mix(a.x,mark.x,q),mix(a.y-2,mark.y,q*(0.75+0.25*q)),mix(a.z,mark.z,q))
                    },strike:strike)
                }else {
                    p=Plane(way:Self.track([point(hit-42,3000,high),point(hit-12,980,high*0.8,jig(6)*80),point(hit-5,380,high*0.32,jig(6)*30),point(hit,0,mark.y)]),strike:strike,gone:hit)
                }
            case "torpedo":
                guard let target=f.target else {return nil}
                let middle=row-Double(n-1)/2,drop=at+abs(middle)*0.8+jig(1)*2,run=38.0,aim=place(target,phase(drop+run)),near=place(target,phase(drop+12)),ship=ships[target]
                let b=(bearing+180)*rad,d=SIMD2(sin(b),-cos(b)),side=middle*(f.apart ?? 95)+jig(2)*30,right=hits.contains(k),h=aim.z*rad,hand:Double=side<0 ? -1:1
                let along=right ? (f.along ?? 0.2-odd(3)*0.4)*ship.length:hand*(ship.length*0.6+30+odd(5)*150)
                let mark=SIMD3(aim.x+sin(h)*along,0,aim.y-cos(h)*along),start=SIMD2(near.x-d.x*820-d.y*side,near.y-d.y*820+d.x*side),speed=f.speed ?? 66
                func point(_ t:Double,_ ahead:Double,_ high:Double,_ wide:Double=0)->(s:Double,at:SIMD3<Double>) {
                    (t,SIMD3(start.x+d.x*ahead-d.y*wide,high,start.y+d.y*ahead+d.x*wide))
                }
                let way=Self.track([point(drop-60,-60*speed,150+jig(4)*30),point(drop-24,-24*speed,48+jig(4)*8),point(drop-5,-5*speed,26),point(drop,0,24),point(drop+7,7*speed,30),
                    point(drop+13,13*speed,58+jig(5)*16,hand*25),point(drop+24,24*speed,62,hand*260),point(drop+60,58*speed,150,hand*1500)])
                let trail=Run(from:drop+1.5,at:SIMD3(start.x,0.2,start.y),go:SIMD3(mark.x-start.x,0,mark.z-start.y)/run,until:right ? run:run+16)
                p=Plane(way:way,loose:Loose(kind:"torpedo",from:drop,to:drop+1.6) { s in
                    let q=(s-drop)/1.6
                    return SIMD3(start.x+d.x*60*q,24-22*q*q,start.y+d.y*60*q)
                },strike:Strike(s:drop+run,at:mark,right:right,target:target,run:trail))
            case "patrol":
                guard let home=f.home else {return nil}
                let three=Double(k%3),turn=(f.speed ?? 90)/wide,first=bearing*rad+Double(k/3)*1.6-three*0.05*900/wide,r=wide+three*26+jig(1)*20,up=high+three*9+jig(2)*40
                p=Plane(way:{ [unowned self] s in
                    let c=place(home,phase(clamp(s,0,end))),a=first+turn*s
                    return SIMD3(c.x+sin(a)*r,up+sin(s*0.3+row)*5,c.y-cos(a)*r)
                })
            case "chase":
                guard let before,!before.planes.isEmpty else {return nil}
                let prey=before.planes[k%before.planes.count].way,late=2.6+jig(1),aside=jig(2)*40,hand:Double=jig(3)>0 ? 1:-1,above=14+jig(4)*10
                p=Plane(way:{ s in
                    let a=prey(s-late),b=prey(s-late-0.5),dx=a.x-b.x,dz=a.z-b.z,l=max(1e-6,hypot(dx,dz)),past=max(0,s-(at+row*2)),off=aside+pow(past,1.6)*2.2*hand
                    return SIMD3(a.x-dz/l*off,a.y+above+past*7,a.z+dx/l*off)
                })
            case "over":
                guard let home=f.home else {return nil}
                let c=place(home,phase(at)),b=(bearing+180)*rad,d=SIMD2(sin(b),-cos(b)),rank=Double((k+1)/2),apart=f.apart ?? 34,side=(k%2==1 ? 1:-1)*rank*apart+(f.aside ?? 0),speed=f.speed ?? 85
                p=Plane(way:{ s in
                    let go=(s-at)*speed-rank*apart*0.8
                    return SIMD3(c.x+d.x*go-d.y*side,high+sin(s*0.5+row*1.7)*3-rank*3,c.y+d.y*go+d.x*side)
                })
            default:
                // On deck: two abreast behind the one that goes first, or in the places of `rows`.
                guard let home=f.home,let flight=ships[home].flight else {return nil}
                let fore=flight[0],aft=flight[1],deck=flight[2],size=f.size,stay=f.act=="parked",rank=Double(k/2)*size*0.92
                let spot=stay && f.fore==true ? fore-size*0.7-rank:max(aft+size*0.6,(f.deck ?? mix(fore,aft,0.52))-rank)
                let beside=(k%2==1 ? 1:-1)*min(flight[3]*0.24,9)*(f.wide==1 ? 0:1),go=at+row*every,push=3.4,reach=fore-spot,off=sqrt(2*reach/push),turn=f.turn ?? 1
                p=Plane(way:{ [unowned self] s in
                    let c=place(home,phase(clamp(s,0,end))),run=stay ? 0:max(0,s-go),fast=push*off,h=c.z*rad,air=max(0,run-off)
                    let ahead=spot+(run<off ? 0.5*push*run*run:reach+fast*(run-off)+pow(min(run-off,12),2)*0.7),z=beside*(1-ease(run/off))+turn*pow(max(0,air-7),2)*1.5
                    let climb = -sin(clamp(air/3.4)*Double.pi)*2.4+pow(max(0,air-1.6),1.25)*3.4*min(1,air/5)+1.1*ease(air/1.2)
                    return SIMD3(c.x+sin(h)*ahead+cos(h)*z,deck-1.1+(air>0 ? climb:0),c.y-cos(h)*ahead+sin(h)*z)
                },mark:{ [unowned self] s in (place(home,phase(clamp(s,0,end))).z*rad,stay ? 0:ease((s-go-off*0.8)/2.6)) })
            }
            if let down=f.down?.last(where:{ Int($0[0])==k }),let strike=p.strike {
                // Shot down: she keeps her speed and falls into the sea.
                let torpedo=f.act=="torpedo",s0=(torpedo ? strike.run?.from ?? strike.s:strike.s)-down[1],own=p.way,a=own(s0),speed=(own(s0+0.1)-a)*10,fall=8.5,vy=min(speed.y,torpedo ? 5:speed.y)
                let time=(vy+sqrt(vy*vy+2*fall*max(1,a.y)))/fall
                let way:Way={ s in s<s0 ? own(s):SIMD3(a.x+speed.x*(s-s0),a.y+vy*(s-s0)-fall/2*(s-s0)*(s-s0),a.z+speed.z*(s-s0)) }
                p.way=way;p.gone=s0+time;p.lost=Lost(from:s0,s:s0+time,at:way(s0+time));p.strike=nil;p.loose=nil
            }
            p.seed=Self.odd(w,k)*9
            planes.append(p)
        }
        return Wing(from:f.from,to:min(f.to,Double(scene)+1),long:long,kind:f.kind,act:f.act,planes:planes,flak:(f.flak ?? 1) != 0 && ["dive","torpedo","crash"].contains(f.act),at:at)
    }
    private static func facing(_ a:SIMD3<Double>,_ b:SIMD3<Double>,_ roll:Double=0)->simd_quatd {
        let d=b-a,l=hypot(d.x,d.z)
        return simd_quatd(angle:-atan2(d.z,d.x),axis:SIMD3(0,1,0))*simd_quatd(angle:atan2(d.y,l==0 ? 1e-6:l),axis:SIMD3(0,0,1))*simd_quatd(angle:roll,axis:SIMD3(1,0,0))
    }
    /// Planes that carry their torpedo in sight: where it hangs, from the point between the wheels.
    private static let slung=["swordfish":SIMD3(1.9,1.35,0)]
    /// Hands every plane, bomb and torpedo in the air at t to add.
    func draw(_ t:Double,_ add:(String,SIMD3<Double>,simd_quatd)->Void) {
        for w in scene(t) where t>=w.from && t<w.to {
            let s=(t-w.from)*w.long
            for p in w.planes {
                if s<p.gone {
                    let at=p.way(s)
                    let deck=p.mark?(s)
                    var turned:simd_quatd?
                    if (deck?.free ?? 1)>0 {
                        let c=p.way(s-0.7),e=p.way(s+0.7),v1=at-c,v2=e-at,turn=atan2(v1.x*v2.z-v1.z*v2.x,v1.x*v2.x+v1.z*v2.z)/0.7,speed=hypot(v2.x,v2.z)/0.7
                        var roll=clamp(atan(turn*speed/9.81),-1.2,1.2)
                        if let lost=p.lost,s>lost.from {roll=(s-lost.from)*(p.seed>4.5 ? 1.1:-1.1)}
                        turned=Self.facing(p.way(s-0.35),p.way(s+0.35),roll)
                    }
                    if let deck,deck.free<1 {
                        let still=Self.facing(at,at+SIMD3(sin(deck.heading),0,-cos(deck.heading)))
                        turned=turned.map { simd_slerp(still,$0,deck.free) } ?? still
                    }
                    if let turned {
                        add(w.kind,at,turned)
                        if let hold=Self.slung[w.kind],s<p.loose?.from ?? .infinity {add("torpedo",at+turned.act(hold),turned)}
                    }
                }
                if let l=p.loose,s>=l.from,s<l.to {add(l.kind,l.at(s),Self.facing(l.at(s-0.05),l.at(s+0.05)))}
            }
        }
    }
    /// The whole numbers above a and up to b.
    private static func steps(_ a:Double,_ b:Double)->Range<Int> {
        let first=Int(floor(a))+1,last=Int(floor(b))
        return first<=last ? first..<last+1:0..<0
    }
    /// Smoke, splashes and fire between two times. clock turns a time into that of the smoke.
    func effects(_ from:Double,_ to:Double,clock:(Double)->Double,eye:SIMD3<Double>,boom:((GunSound.Shot,Double)->Void)?,_ puff:Puffer) {
        for w in scene(to) where to>=w.from && from<w.to {
            let a=(max(from,w.from)-w.from)*w.long,b=(min(to,w.to)-w.from)*w.long
            func when(_ s:Double)->Double {clock(w.from+s/w.long)}
            func within(_ s:Double)->Bool {s>a && s<=b}
            for p in w.planes {
                if let k=p.strike,within(k.s) {
                    let c=when(k.s),torpedo=w.act=="torpedo",size=torpedo ? 1.5:1.0,m=k.at
                    if k.right {
                        for _ in 0..<16 {puff(.fire,m+SIMD3(r()*9,1+some()*6,r()*9),SIMD3(r()*26,9+some()*24,r()*26),c+some()*0.2,1+some(),4,17)}
                        puff(.flash,m+SIMD3(0,4,0),SIMD3(0,5,0),c,0.5,9,52)
                        for i in 0..<14 {let i=Double(i);puff(.dark,m+SIMD3(r()*12,4+i*1.4,r()*12),SIMD3(r()*14,12+i*1.6,r()*14),c+0.15+some()*0.5,14+some()*9,5,26)}
                    }
                    if k.right==torpedo {
                        for j in 0..<16 {let j=Double(j);puff(.splash,SIMD3(m.x+r()*9*size,0.5,m.z+r()*9*size),SIMD3(r()*5,(12+j*2)*sqrt(size),r()*5),c,5,5*size,(15-j*0.6)*size)}
                    }
                    if !torpedo || k.right {boom?(k.right ? .blast:.guns(cal:0.2,count:1,over:0),hypot(m.x-eye.x,m.z-eye.z)*0.4)}
                }
                if let run=p.strike?.run {
                    for i in Self.steps(max(0,a-run.from)*3,min(run.until,b-run.from)*3) {let s=Double(i)/3;puff(.smoke,run.at+run.go*s,.zero,when(run.from+s),9,1.4,3.6)}
                }
                if let lost=p.lost {
                    for i in Self.steps(max(0,a-lost.from)*9,(min(lost.s,b)-lost.from)*9) {
                        let s=lost.from+Double(i)/9,q=p.way(s)
                        if i%2 != 0 {puff(.fire,q,.zero,when(s),0.5,1.6,3.2)}
                        puff(.dark,q,.zero,when(s),7+some()*4,1.4,8)
                    }
                    if within(lost.s) {
                        for j in 0..<9 {puff(.splash,SIMD3(lost.at.x+r()*5,0.4,lost.at.z+r()*5),SIMD3(r()*7,6+Double(j)*2,r()*7),when(lost.s),3.6,2.4,7)}
                        for _ in 0..<6 {puff(.dark,SIMD3(lost.at.x+r()*6,2,lost.at.z+r()*6),SIMD3(0,3,0),when(lost.s)+0.2,12,2,13)}
                    }
                }
                // Tracer of the fighters
                if w.act=="chase" {
                    let s=floor(b*7)/7
                    if s>a,s<w.at+6,sin(s*1.3+p.seed*5)>0.2 {let q=p.way(s),g=(p.way(s+0.1)-q)*10;puff(.ember,q+g*0.06,g*4.4,when(s),0.45,0.35,0.2)}
                }
                // Bursts of the guns below around a plane that attacks
                if w.flak,let end=p.strike?.s ?? p.lost?.s {
                    for i in Self.steps(a*1.1+p.seed,b*1.1+p.seed) {
                        let s=(Double(i)-p.seed)/1.1
                        guard s<=p.gone,end-s<=42,s<=end+9 else {continue}
                        let q=p.way(s),at=SIMD3(q.x+r()*190,max(14,q.y+r()*110),q.z+r()*190)
                        puff(.flash,at,.zero,when(s),0.22,2,9);puff(.dark,at,SIMD3(0,-2,0),when(s),6+some()*4,2,8.5)
                        if let k=p.strike {
                            let c=place(k.target,w.from+s/w.long),ship=ships[k.target],h=c.z*rad,l=r()*ship.length*0.7,side=r()*ship.beam
                            puff(.flash,SIMD3(c.x+sin(h)*l+cos(h)*side,ship.deck+2,c.y-cos(h)*l+sin(h)*side),SIMD3(0,14,0),when(s)-0.3,0.2,1,5)
                        }
                    }
                }
            }
        }
    }
}
