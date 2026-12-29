import SwiftUI
import simd

private let rad=Double.pi/180
private func clamp(_ v:Double,_ a:Double=0,_ b:Double=1)->Double {max(a,min(b,v))}
private func mix(_ a:Double,_ b:Double,_ k:Double)->Double {a+(b-a)*k}
/// From one angle towards another, the short way.
private func turned(_ from:Double,_ to:Double,_ k:Double)->Double {from+remainder(to-from,2*Double.pi)*k}
private func some()->Double {.random(in:0..<1)}

/// What the shaders read. The fields and their order are those of Light in Field.metal.
struct FieldLight {
    var projection=matrix_identity_float4x4,view=matrix_identity_float4x4,model=matrix_identity_float4x4
    var turn=matrix_identity_float3x3
    var sun=SIMD3<Float>(0,1,0),sunColour=SIMD3<Float>.zero,zenith=SIMD3<Float>.zero,horizon=SIMD3<Float>.zero,eye=SIMD3<Float>.zero,flashAt=SIMD3<Float>(0,0,1),paperTone=SIMD3<Float>.one,inkTone=SIMD3<Float>.zero
    var season=(SIMD3<Float>.zero,SIMD3<Float>.zero,SIMD3<Float>.zero,SIMD3<Float>.zero,SIMD3<Float>.zero)
    var wind=SIMD2<Float>.zero,size=SIMD2<Float>.one,grid=SIMD2<Float>.one,planFrom=SIMD2<Float>.zero,planSize=SIMD2<Float>.one,cells=SIMD2<Float>.one
    var time:Float=0,cloud:Float=0,haze:Float=0,flash:Float=0,rise:Float=1,mist:Float=0,light:Float=0,snow:Float=0,dry:Float=0,ice:Float=0,shore:Float=0,field:Float=14,paper:Float=0.8,real:Float=0
    var toneColour:Float = -1,dim:Float=1,sharpen:Float=0,detail:Float=1,contours:Float=0,interval:Float=10,metres:Float=1,low:Float=0,buoy:Float=0,rain:Float=0,flakes:Float=0,ratio:Float=1,exposure:Float=1.12
}

/// Where the eye stands over a battlefield. One unit is one of the 1200 of the plan, east is +x, south +z. The picture and the signs above it share it.
struct FieldSight {
    let eye,target:SIMD3<Double>
    let project,view,through:simd_double4x4
    let size:CGSize
    /// Units for each point of the screen, at the place in view.
    let point,near:Double
    /// Height of a man and length of a gun. They are drawn far larger than they were, and grow more slowly than the land on going nearer.
    let man,gun:Double
    private static let angle=30*rad

    init(_ camera:TerrainCamera,_ size:CGSize,_ height:Double,_ dem:Elevation) {
        let w=max(1,size.width),h=max(1,size.height),half=tan(Self.angle/2),rise=dem.relief*camera.gain*height
        // The whole field fits when the zoom is 1.
        let far=max(1200*0.47/half/(w/h),height*0.36/half)/max(0.05,camera.zoom),up=max(0.001,camera.pitch)
        let at=SIMD3((camera.center.x-0.5)*1200,dem.height(camera.center.x,camera.center.y)*rise,(camera.center.y-0.5)*height)
        point=2*far*half/h
        // Sizes on the screen are those of a browser window, about 720 points high.
        let large=h/720
        man=min(70,6*pow(camera.zoom,0.74))*large*point
        gun=min(190,24*pow(camera.zoom,0.62))*large*point
        var from=at+SIMD3(sin(up)*sin(camera.yaw),cos(up),sin(up)*cos(camera.yaw))*far
        from.y=max(from.y,dem.height(from.x/1200+0.5,from.z/height+0.5)*rise+man*1.6)
        eye=from;target=at;self.size=size
        near=max(0.5,simd_distance(from,at)*0.02)
        project=View3D.perspective(Self.angle,w/h,near,12000);view=View3D.look(from,at);through=project*view
    }
    /// A place on the screen. What lies behind the eye lands far outside.
    func screen(_ p:SIMD3<Double>)->CGPoint {
        let q=through*SIMD4(p,1),deep=max(q.w,near)
        return CGPoint(x:(q.x/deep+1)*size.width/2,y:(1-q.y/deep)*size.height/2+(q.w<near ? 1e4:0))
    }
    func sees(_ at:SIMD3<Double>,_ radius:Double)->Bool {
        let m=through.transpose
        for plane in [m[3]+m[0],m[3]-m[0],m[3]+m[1],m[3]-m[1],m[2]] {
            let long=simd_length(SIMD3(plane.x,plane.y,plane.z))
            if simd_dot(SIMD3(plane.x,plane.y,plane.z),at)+plane.w < -radius*long {return false}
        }
        return true
    }
}

/// Troops, fire, light and weather of a land battle in its landscape. Port of src/battleTerrain.js.
@MainActor @Observable
final class FieldScene {
    enum Puff:Float {case smoke,flash,splash,fire,dark,ember,dust}
    /// What a slow device goes without, step by step: fewer pixels first, then shadows and fine forms, then trees.
    struct Step {let pixels:Double;var plain=false,dark=true,share=1.0,lone=false}
    static let steps=[Step(pixels:1.4),Step(pixels:1),Step(pixels:1,plain:true,dark:false),Step(pixels:0.8,plain:true,dark:false,share:0.5),Step(pixels:0.65,plain:true,dark:false,share:0.25,lone:true)]
    /// How far down this device had to go. The next battle begins there.
    static var step=0
    static let puffs=2600,clearing=160
    /// The figures of one kind at three levels: eleven numbers for each.
    struct Bin {let levels:[FieldModel.Level],afloat:Bool;var rows:[[Float]]=[[],[],[]]}
    struct Gun {let model:String;var row:[Float]}
    private struct State {let at,toward:CGPoint;let moving,fight,square:Bool}
    private struct Unit {
        let type:String
        let army,n:Int
        var yaw:Double?=nil
        var at:[SIMD3<Double>],step:Double,salvo:Double
        var aim=0.0,pace=0.0,seen=0.0,kick=0.0,shape="",place=SIMD3<Double>.zero,front:[SIMD3<Double>]=[],out=false
        /// Numbers of the bins.
        var foot = -1,flag = -1,pike = -1,own = -1,boat = -1,horses:[Int]=[]
    }

    let id:String
    let plan:FieldPlans.Plan
    let height:Double
    @ObservationIgnored let dem:Elevation
    @ObservationIgnored private let battle:Battle
    @ObservationIgnored private let hours:[FieldPlans.Hour]
    @ObservationIgnored private let ranks:[String:[SIMD3<Double>]]
    @ObservationIgnored private let kinds:[String]
    /// Woods, villages and figures. Nil until they are built.
    @ObservationIgnored private(set) var model:FieldModel?
    private(set) var ready=false
    /// Counts the pictures, so that the view and the names over it are drawn together.
    private(set) var frame=0
    @ObservationIgnored private(set) var light=FieldLight()
    @ObservationIgnored private(set) var bins:[Bin]=[]
    @ObservationIgnored private(set) var guns:[Gun]=[]
    /// The flags of each form: six numbers for each.
    @ObservationIgnored private(set) var flags:[[Float]]=[]
    /// The picture of all flags.
    @ObservationIgnored private(set) var colours:CGImage?
    @ObservationIgnored private(set) var smoke=[Float](repeating:0,count:puffs*12)
    @ObservationIgnored private(set) var clear:[UInt8]
    @ObservationIgnored let clearRows:Int
    /// The squares of trees and houses in view, and whether each is near.
    @ObservationIgnored private(set) var squares:[(i:Int,near:Bool)]=[]
    @ObservationIgnored private(set) var sight:FieldSight?
    var zoom:Double {seen?.zoom ?? 1}
    /// Troops, guns and their fire.
    @ObservationIgnored var figures=true {didSet {if figures != oldValue {asked=true;lastT=nil}}}
    @ObservationIgnored private var units:[Unit]=[]
    @ObservationIgnored private var states:[State?]=[]
    @ObservationIgnored private var clock=100.0
    @ObservationIgnored private var lastT:Double?
    @ObservationIgnored private var next=0
    @ObservationIgnored private var beat=0.0
    @ObservationIgnored private var landing:[(at:Double,x:Double,z:Double,big:Double)]=[]
    @ObservationIgnored private var touched=0.0
    @ObservationIgnored private var waited=0.0
    @ObservationIgnored private var seen:TerrainCamera?
    @ObservationIgnored private var asked=true
    @ObservationIgnored private var share=1.0
    @ObservationIgnored private var boats=false

    init?(_ id:String,_ battle:Battle,_ dem:Elevation) {
        guard let plans=FieldPlans.all,let plan=plans.battles[id] else {return nil}
        self.id=id;self.plan=plan;self.battle=battle;self.dem=dem;height=battle.height;hours=plans.hours
        ranks=plans.ranks.mapValues { $0.map { SIMD3($0[0],$0[1],$0.count>2 ? $0[2]:0) } }
        clearRows=Int((Double(Self.clearing)*battle.height/1200).rounded())
        clear=[UInt8](repeating:0,count:Self.clearing*clearRows)
        let boats=battle.troops.contains { $0.type=="Ships" }
        var kinds:Set<String>=boats ? ["boat"]:[]
        for unit in battle.troops {kinds.insert(unit.type=="Cavalry" ? "horse\(unit.army)":unit.type=="Armour" ? "tank":unit.type=="Ships" ? "ship":unit.type=="Archers" ? "bow\(unit.army)":"foot\(unit.army)")}
        self.kinds=kinds.sorted();self.boats=boats
        units=battle.troops.enumerated().map { i,u in
            let n=u.type=="Ships" ? 2:u.type=="Armour" || u.type=="Artillery" ? 5:u.type=="Cavalry" ? 16:36
            return Unit(type:u.type,army:u.army,n:n,at:Array(repeating:.zero,count:n),step:Double(i)*1.7,salvo:1+Double(i)*0.37)
        }
        guns=battle.troops.compactMap { $0.gun.map { Gun(model:$0,row:[]) } }
        let season=plan.season.map { SIMD3<Float>($0.map(Float.init)) }
        guard season.count==5 else {return nil}
        light.season=(season[0],season[1],season[2],season[3],season[4])
        light.wind=SIMD2(Float(-sin(plan.wind*rad)),Float(cos(plan.wind*rad)))
        light.size=SIMD2(1200,Float(battle.height));light.grid=SIMD2(Float(dem.grid.nx),Float(dem.grid.ny))
        light.planFrom = -light.size/2;light.planSize=light.size
        light.snow=Float(plan.snow);light.ice=Float(plan.ice);light.shore=Float(plan.shore);light.dry=plan.dry ? 1:0
        light.field=Float(clamp(190*battle.height/dem.grid.depth,7,26))
        light.metres=Float(dem.grid.max-dem.grid.min);light.low=Float(dem.grid.min)
        // Only the plan of Waterloo is an old scan that has to be sharpened.
        light.sharpen=battle.campaign ? 1:0
    }
    func prepare() async {
        guard model==nil,let made=await FieldBuilder.make(id,height:height,dem:dem,plan:plan,kinds:kinds,units:battle.troops.map { ($0.army,$0.name[0]) }) else {return}
        colours=await DrawnMap.shared.flags(made.flags.sheet)
        flags=made.flags.forms.map { _ in [] }
        light.cells=SIMD2(Float(made.flags.across),Float(made.flags.down))
        var number:[String:Int]=[:]
        for (key,levels) in made.figures.sorted(by:{ $0.key<$1.key }) {number[key]=bins.count;bins.append(Bin(levels:levels,afloat:key=="ship" || key=="boat"))}
        for i in units.indices {
            let a=units[i].army
            units[i].foot=number[units[i].type=="Archers" ? "bow\(a)":"foot\(a)"] ?? -1;units[i].flag=number["flag\(a)"] ?? units[i].foot;units[i].pike=number["pike\(a)"] ?? units[i].foot
            units[i].own=number[units[i].type=="Armour" ? "tank":"ship"] ?? -1;units[i].boat=number["boat"] ?? -1
            units[i].horses=(0..<3).map { number["horse\(a)\($0)"] ?? -1 }
        }
        light.real=made.photo==nil ? 0:1
        model=made;ready=true;asked=true
    }

    // Where things stand ------------------------------------------------------------------

    private var rise:Double {Double(light.rise)}
    private func ground(_ x:Double,_ z:Double)->Double {dem.height(x/1200+0.5,z/height+0.5)*rise}
    private func spot(_ p:CGPoint)->SIMD3<Double> {
        let x=p.x-600,z=p.y-height/2
        return SIMD3(x,ground(x,z),z)
    }
    private func wet(_ x:Double,_ z:Double)->Bool {(model?.cover.read(x+600,z+height/2,height,2) ?? 0)>128}
    /// A place of the plan on the screen, and up units above the ground.
    func project(_ p:CGPoint,up:Double=0,_ camera:TerrainCamera,in size:CGSize)->CGPoint {
        Self.project(p,up:up,FieldSight(camera,size,height,dem),camera,dem,height)
    }
    static func project(_ p:CGPoint,up:Double=0,_ sight:FieldSight,_ camera:TerrainCamera,_ dem:Elevation,_ height:Double)->CGPoint {
        sight.screen(SIMD3(p.x-600,dem.height(p.x/1200,p.y/height)*dem.relief*camera.gain*height+up,p.y-height/2))
    }
    /// How high a unit stands, for the sign above it.
    static func tall(_ type:String,_ sight:FieldSight)->Double {type=="Artillery" ? sight.gun*0.55:sight.man*(type=="Cavalry" ? 1.9:type=="Ships" ? 2.4:1.3)}

    /// What a unit does now: where it stands and where it looks. Port of unitState() in src/waterloo.js.
    private func state(_ i:Int,_ t:Double)->State? {
        let unit=battle.troops[i]
        guard let at=unit.position(t) else {return nil}
        let next=unit.position(min(unit.until,t+0.01)) ?? at,dx=next.x-at.x,dy=next.y-at.y,speed=hypot(dx,dy)*100
        let fight=battle.clashes.first { c in t>=c.from && t<c.to && c.units.contains { $0.unit==i && t>=$0.from } }
        var toward:CGPoint?
        if unit.type=="Ships" {toward=speed>4 ? next:CGPoint(x:at.x+60,y:at.y+22)}
        else if unit.type=="Artillery" {
            // A battery points where it fires, or where it fires next or fired last.
            func wait(_ f:Battle.Fire)->Double {t<f.from ? f.from-t:t>=f.to ? t-f.to+0.01:0}
            toward=battle.fire.filter { $0.unit==i }.min { wait($0)<wait($1) }.map { CGPoint(x:$0.x,y:$0.y) }
        }else if let fight,speed<30,hypot(fight.x-at.x,fight.y-at.y)>9 {toward=CGPoint(x:fight.x,y:fight.y)}
        else if speed>2 {toward=next}
        if toward==nil {
            var near=1e9
            for other in battle.troops where other.army != unit.army {
                guard let p=other.position(t) ?? other.path.first.map({ CGPoint(x:$0[1],y:$0[2]) }) else {continue}
                let far=hypot(p.x-at.x,p.y-at.y)
                if far<near {near=far;toward=p}
            }
        }
        return State(at:at,toward:toward ?? CGPoint(x:at.x+1,y:at.y),moving:speed>1.5,fight:fight != nil,square:unit.inSquare(t))
    }

    // Light and weather ---------------------------------------------------------------------

    private func keyed(_ rows:[[Double]],_ t:Double)->[Double] {
        guard let i=rows.firstIndex(where:{ $0[0]>t }) else {return Array(rows.last!.dropFirst())}
        if i==0 {return Array(rows[0].dropFirst())}
        let a=rows[i-1],b=rows[i],k=(t-a[0])/(b[0]-a[0])
        return (1..<a.count).map { mix(a[$0],b[$0],k) }
    }
    private func lightUp(_ t:Double) {
        let now=keyed(plan.sky,t),up=now[0],cloud=now[2],c=keyed(hours.map { [$0.height]+$0.colours },up),air=keyed(plan.weather,t)
        let grey=max(0,(cloud-0.45)/0.55),strength=0.25+0.75*max(0.35,min(1,(up+12)/30)),dark=clamp((-up-5)/8)
        func dull(_ i:Int,_ to:[Double])->SIMD3<Float> {SIMD3((0..<3).map { Float(mix(c[i+$0],to[$0]*strength,grey*0.85)) })}
        let e=max(up,4)*rad,a=now[1]*rad
        light.sun=SIMD3(Float(sin(a)*cos(e)),Float(sin(e)),Float(-cos(a)*cos(e)))
        light.sunColour=SIMD3((6..<9).map { Float(c[$0]*(1-0.8*grey)) })
        light.zenith=dull(0,[0.25,0.29,0.33]);light.horizon=dull(3,[0.46,0.51,0.53])
        light.cloud=Float(cloud)
        light.haze=Float(now[4]+min(0.5,Double(battle.clashes.count { t>=$0.from && t<$0.to })*0.09))
        light.mist=Float(air[2]);light.rain=Float(air[3]);light.flakes=Float(air[4])
        // Nights are lighter than they were, so that the map can be read.
        light.light=Float(0.05+0.13*dark)
    }

    // Troops -----------------------------------------------------------------------------------

    private func march(_ t:Double,_ dt:Double,_ jumped:Bool,_ sight:FieldSight,_ playing:Bool) {
        let man=sight.man,gun=sight.gun,close=man/sight.point,gunPoints=gun/sight.point,step=Self.steps[Self.step],w=Self.clearing,h=clearRows
        for k in clear.indices {clear[k]=0}
        for b in bins.indices {for l in 0..<3 {bins[b].rows[l].removeAll(keepingCapacity:true)}}
        for g in guns.indices {guns[g].row=[]}
        for f in flags.indices {flags[f].removeAll(keepingCapacity:true)}
        guard figures else {
            for i in units.indices {units[i].yaw=nil;units[i].out=false}
            return
        }
        let reachOut=simd_distance(sight.eye,sight.target)
        var battery = -1
        for i in units.indices {
            if battle.troops[i].gun != nil {battery+=1}
            guard let s=states[i] else {units[i].yaw=nil;units[i].seen=0;units[i].out=false;continue}
            var v=units[i]
            defer {units[i]=v}
            let here=spot(s.at),there=spot(s.toward),want=atan2(there.z-here.z,there.x-here.x),fresh=v.yaw==nil || jumped
            let yaw=fresh ? want:turned(v.yaw ?? want,want,1-exp(-dt*2.6)),soft=fresh ? 1:1-exp(-dt*3)
            v.yaw=yaw;v.place=here;v.out=true
            v.pace+=((s.moving && playing ? 1:0)-v.pace)*soft
            let ship=v.type=="Ships",horse=v.type=="Cavalry",tank=v.type=="Armour",crew=v.type=="Artillery",bows=v.type=="Archers",foot=v.type=="Infantry" || v.type=="Airborne" || bows
            let afloat=boats && !ship && wet(here.x,here.z),pikes=plan.pikes.indices.contains(v.army) && plan.pikes[v.army]
            let shape=ship || afloat ? "boats":tank ? "tanks":horse ? (s.moving && !s.fight ? "trot":"horse"):crew ? "crew":s.square ? "square":plan.modern || bows ? "open":pikes || plan.old ? "block":s.moving && !s.fight ? "column":"line"
            let n=afloat ? 4:v.n
            guard let places=ranks[shape+String(n)],places.count>=n else {continue}
            let scale=crew ? gun/3.1:ship ? man*0.95:afloat ? man*0.8:man
            let aim=s.fight && !afloat && (foot ? v.pace<0.6:horse) ? 1.0:0
            v.aim+=(aim-v.aim)*soft
            v.step+=dt*(horse ? 9.5:7.5)*(0.35+0.65*v.pace)
            v.seen=min(1,fresh ? 1:v.seen+dt*2)
            let far=simd_distance(sight.eye,here),inView=sight.sees(here,man*14)
            let level = !step.plain && close>17 && far<reachOut*1.7 ? 0:close>9 && !step.plain ? 1:2,c=cos(yaw),q=sin(yaw)
            v.front.removeAll(keepingCapacity:true)
            let coats=plan.coats.indices.contains(v.army) ? plan.coats[v.army]:[],army=plan.colours[v.army]
            // The man who carries the flag
            let bearer=plan.modern || bows || afloat || shape=="square" ? -1:horse || shape=="block" ? n/2:shape=="line" ? 17:shape=="column" ? 3:-1
            let flagged=plan.flags.indices.contains(v.army) && plan.flags[v.army] ? bearer:-1,flag=model?.flags.of.indices.contains(i)==true ? model?.flags.of[i]:nil
            for k in 0..<n {
                var p=v.at[k]
                let to=places[k],hurry=hypot(to.x-p.x,to.y-p.y),go=fresh || v.shape.isEmpty ? 1:1-exp(-dt*(1.5+Double(k*7%5)*0.25))
                p.x+=(to.x-p.x)*go;p.y+=(to.y-p.y)*go;p.z=turned(p.z,to.z*Double.pi/2,go)
                v.at[k]=p
                let seed=Double((i*37+k*101)%997)/997,jx=(seed-0.5)*0.16,jz=((seed*13).truncatingRemainder(dividingBy:1)-0.5)*0.14
                let lx=(p.x+jx)*scale,lz=(p.y+jz)*scale,x=here.x+c*lx-q*lz,z=here.z+q*lx+c*lz,look=yaw+p.z
                if foot,!afloat,shape=="square" || shape=="open" || p.x>=places[0].x-0.3 {v.front.append(SIMD3(x,z,look))}
                guard inView else {continue}
                if k==bearer,let flag {
                    let c=cos(look),q=sin(look),tall=scale*v.seen,a=horse ? 0.05:0.1,b=horse ? 0.17:0.03
                    flags[flag[0]].append(contentsOf:[Float(x+(c*a-q*b)*tall),Float(z+(q*a+c*b)*tall),Float(tall),horse ? 2.85:2.4,Float(flag[1]),Float((Double(i)*0.37).truncatingRemainder(dividingBy:1))])
                }
                let kind=ship || tank ? v.own:afloat ? v.boat:horse ? v.horses[(k*5+i)%3]:foot && k==flagged ? v.flag:foot && pikes && k%8>1 && k%8<7 ? v.pike:v.foot
                guard kind>=0,bins[kind].rows[level].count<11*bins[kind].levels[level].room else {continue}
                // A rank does not fall down to its aim in the same instant.
                let ready=crew ? 0:clamp(v.aim*1.6-seed*0.6),pace=afloat || ship || tank ? 0:max(v.pace,go<1 ? min(1,hurry*2):0)
                let tall=(crew ? gun/3.3:scale)*v.seen,stride=v.step+(shape=="open" || horse ? seed*6.28:Double(k%2)*0.12)
                let ink=coats.isEmpty ? army:coats[Int(seed*97)%coats.count]
                bins[kind].rows[level].append(contentsOf:[Float(x),Float(z),Float(look),Float(tall),Float(stride),Float(pace),Float(ready),Float(seed),Float(ink[0]),Float(ink[1]),Float(ink[2])])
            }
            v.shape=shape
            if battle.troops[i].gun != nil {
                v.kick=max(0,v.kick-dt*1.4)
                if sight.sees(here,gun),gunPoints>2 {guns[battery].row=[here.x,here.y,here.z,yaw,gun*v.seen,v.kick*v.kick,0,0].map(Float.init)}
            }
            // Trees make room.
            let reach=scale*(foot ? 6.5:7),r=(reach/1200*Double(w)).rounded(.up)+1,mx=(here.x/1200+0.5)*Double(w),mz=(here.z/height+0.5)*Double(h)
            let rows=max(0,Int(mz-r))..<max(max(0,Int(mz-r)),min(h,Int(mz+r)+1)),columns=max(0,Int(mx-r))..<max(max(0,Int(mx-r)),min(w,Int(mx+r)+1))
            for a in rows {for b in columns {
                let free=255*clamp(1.7-hypot((Double(b)+0.5-mx)/Double(w)*1200,(Double(a)+0.5-mz)/Double(h)*height)/reach*1.2)
                if free>Double(clear[a*w+b]) {clear[a*w+b]=UInt8(free)}
            }}
        }
    }

    // Shots, smoke, dust and fire between two moments of the clock ----------------------------------

    private func puff(_ kind:Puff,_ at:SIMD3<Double>,_ go:SIMD3<Double>,_ birth:Double,_ life:Double,_ small:Double,_ big:Double) {
        let o=next*12
        smoke[o]=Float(at.x);smoke[o+1]=Float(at.y);smoke[o+2]=Float(at.z);smoke[o+3]=Float(birth)
        smoke[o+4]=Float(go.x);smoke[o+5]=Float(go.y);smoke[o+6]=Float(go.z);smoke[o+7]=Float(life)
        smoke[o+8]=kind.rawValue;smoke[o+9]=Float(small);smoke[o+10]=Float(big);smoke[o+11]=Float(some())
        next=(next+1)%Self.puffs
    }
    private func fight(_ t:Double,_ from:Double,_ to:Double,_ pace:Double,_ sight:FieldSight) {
        let dt=to-from,man=sight.man,gun=sight.gun,big=man/5,modern=plan.modern
        guard dt>0 else {return}
        let before=floor(beat)
        beat+=dt/pace*4
        if floor(beat)>before {
            for shot in battle.fire where t>=shot.from && t<shot.to {
                let v=units[shot.unit],ship=v.type=="Ships"
                guard v.yaw != nil,v.out else {continue}
                let there=spot(CGPoint(x:shot.x,y:shot.y)),yaw=atan2(there.z-v.place.z,there.x-v.place.x),dx=cos(yaw),dz=sin(yaw),out=ship ? man*3:gun*0.5,at=to+some()*0.25
                let mouth=SIMD3(v.place.x+dx*out,v.place.y+(ship ? man*0.9:gun*0.22),v.place.z+dz*out),bore=ship ? man*1.1:gun*0.3
                units[shot.unit].kick=1
                puff(.flash,mouth,SIMD3(dx*bore*3,bore*0.2,dz*bore*3),at,0.2,bore*0.35,bore*1.5)
                for k in 0..<4 {
                    let k=Double(k)
                    puff(modern && !ship ? .dust:.smoke,mouth+SIMD3(dx,0,dz)*(bore*k*0.5),SIMD3(dx*bore*(4.5-k)+(some()-0.5)*bore,bore*(0.3+some()*0.4),dz*bore*(4.5-k)+(some()-0.5)*bore),
                         at+k*0.03,modern ? 4:10+some()*9,bore*0.4,bore*(1.7+some()*1.4))
                }
                landing.append((to+pace*0.25,there.x+(some()-0.5)*man*5,there.z+(some()-0.5)*man*5,ship ? 2.2:modern ? 1.5:1))
            }
        }
        for hit in landing where hit.at<=to {
            let y=ground(hit.x,hit.z),r=man*0.55*hit.big
            if wet(hit.x,hit.z) {
                for n in 0..<5 {
                    let n=Double(n)
                    puff(.splash,SIMD3(hit.x+(some()-0.5)*r,y+0.2,hit.z+(some()-0.5)*r),SIMD3(0,4+n*1.6*sqrt(big),0),hit.at,1.9,r*0.35,r*(1.1-n*0.12))
                }
            }else {
                puff(.flash,SIMD3(hit.x,y+r*0.5,hit.z),SIMD3(0,1,0),hit.at,0.16,r*0.5,r*1.6)
                for n in 0..<4 {puff(n>0 && !modern ? .dust:.dark,SIMD3(hit.x,y+r*0.4,hit.z),SIMD3((some()-0.5)*r*2,r*(2.2+some()*2),(some()-0.5)*r*2),hit.at,1.6+some()*2.4,r*0.4,r*(1.4+some()))}
            }
        }
        landing.removeAll { $0.at<=to }
        for i in units.indices {
            guard let yaw=units[i].yaw,units[i].out,let s=states[i] else {continue}
            let v=units[i]
            if s.fight,!v.front.isEmpty,v.shape != "boats" {
                units[i].salvo-=dt
                if modern {
                    if some()<dt*7,let m=v.front.randomElement() {
                        let q=man*0.62
                        puff(.flash,SIMD3(m.x+cos(m.z)*q,ground(m.x,m.y)+man*0.76,m.y+sin(m.z)*q),.zero,to,0.09,man*0.05,man*0.22)
                    }
                    if some()<dt*0.8,let m=v.front.randomElement() {
                        let q=man*3.4*(1+some())
                        puff(.dust,SIMD3(m.x+cos(yaw)*q,ground(m.x,m.y)+man*0.2,m.y+sin(yaw)*q),SIMD3(0,man*0.8,0),to,2+some()*2,man*0.2,man*1.1)
                    }
                }else if units[i].salvo<0,!plan.old {
                    // A volley runs along the front, and its smoke hangs before the line.
                    units[i].salvo=2.6+some()*2.6
                    for (k,m) in v.front.enumerated() {
                        let dx=cos(m.z),dz=sin(m.z),q=man*0.95,at=to+Double(k)*0.035+some()*0.12,from=SIMD3(m.x+dx*q,ground(m.x,m.y)+man*0.8,m.y+dz*q)
                        puff(.flash,from,SIMD3(dx*man,0,dz*man),at,0.13,man*0.06,man*0.3)
                        if k%2==0 {puff(.smoke,from,SIMD3(dx*man*(1.6+some()),man*0.12,dz*man*(1.6+some())),at,7+some()*9,man*0.16,man*(1+some()*0.9))}
                    }
                }
            }
            // Hooves and tracks raise dust, in snow a white one.
            if v.type=="Cavalry" || v.type=="Armour",v.pace>0.4,plan.dust || plan.snow>0,some()<dt*7 {
                puff(plan.snow>0 ? .smoke:.dust,SIMD3(v.place.x-cos(yaw)*man*2+(some()-0.5)*man*4,v.place.y+man*0.15,v.place.z-sin(yaw)*man*2+(some()-0.5)*man*4),
                     SIMD3((some()-0.5)*man*0.5,man*0.25,(some()-0.5)*man*0.5),to,2.4+some()*2.6,man*0.3,man*(1.2+some()))
            }
        }
        let wind=light.wind
        for f in plan.fires where t>=f[0] && t<=f[1] {
            let at=spot(CGPoint(x:f[2],y:f[3])),r=5*f[4]
            if some()<dt*9 {puff(.fire,at+SIMD3((some()-0.5)*r*2,r*0.25,(some()-0.5)*r*2),SIMD3(0,r*0.3,0),to-some()*dt,0.9+some()*0.8,r*0.18,r*0.5)}
            if some()<dt*3.2 {puff(.dark,at+SIMD3((some()-0.5)*r*1.6,r*0.5,(some()-0.5)*r*1.6),SIMD3(Double(wind.x)*2,r*0.9,Double(wind.y)*2),to-some()*dt,11+some()*9,r*0.45,r*(2+some()*1.6))}
        }
        // Powder smoke lies over a place where men have fought for long.
        if !modern,!plan.old {
            for c in battle.clashes where t>=c.from && t<c.to && some()<dt*1.6 {
                let at=spot(CGPoint(x:c.x+(some()-0.5)*34,y:c.y+(some()-0.5)*34))
                puff(.smoke,at+SIMD3(0,man*0.5,0),SIMD3((some()-0.5)*3,0.4,(some()-0.5)*3),to-some()*dt,14+some()*10,man*0.6,man*(2.2+some()*1.6))
            }
        }
    }

    /// The next picture is drawn even if nothing moves.
    func ask() {asked=true}
    /// pace is the time of a phase in seconds.
    func tick(_ dt:Double,time t:Double,playing:Bool,pace:Double,camera:TerrainCamera,stage:CGSize,contours:Double,tone:BattleTone) {
        guard let model,stage.width>0,stage.height>0 else {return}
        let still=UIAccessibility.isReduceMotionEnabled,moved=camera != seen || lastT != t || asked
        touched=moved || playing ? 0:touched+dt
        waited+=dt
        // At rest the picture needs only half as many frames, and none once nobody has touched it for a while.
        if !moved,!playing,still || touched>45 || waited<0.03 {return}
        let step=min(0.1,waited)
        waited=0;asked=false;seen=camera
        if !still || playing {clock+=step}
        let jumped=lastT.map { abs(t-$0)>0.35 || t<$0-1e-6 } ?? true
        let rise=dem.relief*camera.gain*height,unit=height/dem.grid.depth
        light.rise=Float(max(0.001,rise))
        light.model=simd_float4x4(diagonal:SIMD4(Float(unit),Float(unit*camera.gain),Float(unit),1))
        let sight=FieldSight(camera,stage,height,dem)
        self.sight=sight
        light.projection=View3D.single(sight.project);light.view=View3D.single(sight.view)
        light.eye=SIMD3<Float>(sight.eye);light.time=Float(clock)
        light.contours=contours>0 ? 1:0;light.interval=Float(max(1,contours))
        light.toneColour=tone.share;light.dim=tone.share<0 ? tone.paper.x:1
        light.paperTone=tone.paper*(battle.campaign ? 1:1.12);light.inkTone=tone.ink
        light.detail=Self.steps[Self.step].plain ? 0:1
        lightUp(t)
        states=battle.troops.indices.map { state($0,t) }
        march(t,step,jumped,sight,playing)
        if jumped {
            for i in stride(from:0,to:smoke.count,by:12) {smoke[i+3] = -1e6;smoke[i+7]=0}
            landing=[]
            // What has burned and fired in the last seconds is already in the air.
            if figures {for k in stride(from:55.0,to:0,by:-1) {fight(t,clock-k*0.2,clock-(k-1)*0.2,pace,sight)}}
        }else if figures,!still || playing {fight(t,clock-step,clock,pace,sight)}
        squares.removeAll(keepingCapacity:true)
        let plain=Self.steps[Self.step].plain
        for (i,s) in model.squares.enumerated() {
            let b=s.box,middle=SIMD3((b[0]+b[2])/2,rise/2,(b[1]+b[3])/2)
            guard sight.sees(middle,hypot(b[2]-b[0],b[3]-b[1])/2+rise/2+14) else {continue}
            let dx=max(b[0]-sight.eye.x,0,sight.eye.x-b[2]),dz=max(b[1]-sight.eye.z,0,sight.eye.z-b[3])
            squares.append((i,!plain && simd_length(SIMD3(dx,sight.eye.y,dz))<s.reach))
        }
        // Trees go one after the other, not at once.
        share=max(Self.steps[Self.step].share,share-0.02)
        lastT=t
        frame+=1
    }
    /// How many of so many trees stand.
    func standing(_ n:Int)->Int {Int((Double(n)*share).rounded(.up))}
}
