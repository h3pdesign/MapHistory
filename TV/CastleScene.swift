import SwiftUI
import simd

/// What the shaders in Castle.metal know about the view.
struct CastleLight {
    var view=matrix_identity_float4x4,shadow=matrix_identity_float4x4,above=matrix_identity_float4x4
    var eye=SIMD3<Float>.zero,sun=SIMD3<Float>.zero,high=SIMD3<Float>.zero,low=SIMD3<Float>.zero
    var grass=SIMD3<Float>.zero,dry=SIMD3<Float>.zero,soil=SIMD3<Float>.zero,rock=SIMD3<Float>.zero,tree=SIMD3<Float>.zero,path=SIMD3<Float>.zero,water=SIMD3<Float>.zero
    var field=SIMD4<Float>.zero,cut=SIMD4<Float>.zero
    var fields:Float=1,around:Float=0,haze:Float=0,bright:Float=1,off:Float=0.12
    var middle=SIMD2<Float>.zero
    /// Middle and size of the picture of a landscape. Far away there is none.
    var frame=SIMD4<Float>(1e9,1e9,1,1)
    var rim:Float=1

    /// A colour such as "#8fb4d6" as light.
    static func ink(_ hex:String)->SIMD3<Float> {
        let n=Int(hex.dropFirst(),radix:16) ?? 0
        func light(_ v:Int)->Float {let c=Float(v&255)/255;return c<=0.04045 ? c/12.92:pow((c+0.055)/1.055,2.4)}
        return SIMD3(light(n>>16),light(n>>8),light(n))
    }
}

/// A castle in 3D: its building stage, the camera, names, cuts and the choice of a part. Port of castleStage() in src/castles/view.js.
@MainActor @Observable
final class CastleScene {
    struct Pose {
        var at=SIMD3<Double>.zero
        var from=0.0,up=20.0,far=300.0
        init(_ at:[Double],_ from:Double,_ up:Double,_ far:Double) {self.at=SIMD3(at[0],at[1],at[2]);self.from=from;self.up=up;self.far=far}
        init(_ v:CastlePlan.View) {self.init(v.at,v.from,v.up,v.far)}
        var eye:SIMD3<Double> {at+CastleScene.way(from,up)*far}
        func towards(_ b:Pose,_ k:Double)->Pose {
            var p=self
            p.at+=(b.at-at)*k;p.far*=pow(b.far/far,k)
            p.from+=remainder(b.from-from,360)*k;p.up+=(b.up-up)*k
            return p
        }
    }
    struct Name {let item:Int;let text:String;let at:CGPoint}
    /// From the middle to a bearing and a height, in degrees.
    nonisolated static func way(_ from:Double,_ up:Double)->SIMD3<Double> {
        let a=from*Double.pi/180,b=up*Double.pi/180
        return SIMD3(sin(a)*cos(b),sin(b),-cos(a)*cos(b))
    }

    let plan:CastlePlan
    private(set) var model:CastleModel?
    private(set) var failed=false
    private(set) var year:Int
    private(set) var cut:CastlePlan.Cut?
    /// Where the open cut lies now, in metres.
    private(set) var place=0.0
    /// The castle turns by itself.
    var turning=false
    var names=false {didSet {changed=true}}
    private(set) var chosen:Int?
    /// The sight that the view has gone to last.
    private(set) var sight:Int?
    private(set) var frame=0
    @ObservationIgnored private var pose:Pose
    @ObservationIgnored private var want:Pose
    @ObservationIgnored private var flight:(from:Pose,time:Double)?
    @ObservationIgnored private var sun:[Double]
    @ObservationIgnored private var changed=true
    @ObservationIgnored private var labels:[(item:Int,at:SIMD3<Double>)]=[]
    @ObservationIgnored private var through=matrix_identity_double4x4
    @ObservationIgnored private var land=0
    @ObservationIgnored private(set) var light=CastleLight()
    /// Shadows and heights belong to a year, a sun and a cut.
    @ObservationIgnored private(set) var version=0
    @ObservationIgnored private(set) var still=0.0
    @ObservationIgnored var size=CGSize(width:1300,height:700) {didSet {if size != oldValue {changed=true}}}
    @ObservationIgnored private var building=false
    /// Middle and reach of the light, which follows the eye through a landscape.
    @ObservationIgnored private var lit:[Double]

    init?(_ id:String) {
        guard let plan=CastlePlan.all.first(where:{ $0.id==id }) else {return nil}
        self.plan=plan
        year=plan.usual;sun=plan.sun
        lit=plan.shade ?? [0,0,plan.reach*1.25]
        pose=Pose(plan.home);want=pose
        light.high=CastleLight.ink(plan.air[0]);light.low=CastleLight.ink(plan.air[1])
        let s=plan.soil
        light.grass=CastleLight.ink(s.uGrass);light.dry=CastleLight.ink(s.uDry);light.soil=CastleLight.ink(s.uSoil);light.rock=CastleLight.ink(s.uRock)
        light.tree=CastleLight.ink(s.uTree);light.path=CastleLight.ink(s.uPath);light.water=CastleLight.ink(s.uWater)
        light.fields=Float(plan.fields);light.haze=Float(plan.haze);light.bright=Float(plan.bright)
        spread(plan.field ?? [0,0,plan.reach*2,plan.reach*2])
        shine()
    }
    /// Where the heights lie that dim the light from the sky: middle and size.
    private func spread(_ f:[Double]) {
        light.field=SIMD4(Float(f[0]),Float(f[1]),Float(f[2]),Float(f[3]))
        // From 500 metres above, north at the top.
        light.above=View3D.single(simd_double4x4(SIMD4(2/f[2],0,0,0),SIMD4(0,0,-1/999,0),SIMD4(0,-2/f[3],0,0),SIMD4(-2*f[0]/f[2],2*f[1]/f[3],499/999,1)))
    }
    /// Light and shadow follow the eye from palace to palace, see update() in src/castles/regionView.js.
    private func roam() {
        let far=simd_length(pose.eye-pose.at),size=min(1100,max(plan.reach*1.25,far*0.62))
        guard simd_length(SIMD2(pose.at.x-lit[0],pose.at.z-lit[1]))>lit[2]*0.35 || size>lit[2]*1.5 || size<lit[2]*0.6 else {return}
        lit=[pose.at.x,pose.at.z,size]
        let f=plan.field ?? [0,0,plan.reach*2,plan.reach*2]
        spread([lit[0],lit[1],f[2],f[3]])
        shine()
    }
    var stage:CastlePlan.Stage {plan.stages.first { $0.year==year } ?? plan.stages[0]}
    var eye:SIMD3<Double> {SIMD3(Double(light.eye.x),Double(light.eye.y),Double(light.eye.z))}
    /// Whether the cut is seen from its open side. From behind there is nothing to fill.
    var opened:Bool {cut != nil && simd_dot(SIMD4(light.eye,1),light.cut)<0}

    func open() {
        guard model==nil,!building else {return}
        building=true
        Task {
            let name=plan.land,id=plan.id
            async let land=name==nil ? nil:CastleRegion.load(name!,around:id)
            var made=await CastleBuilder.make(id)
            @MainActor func show(_ model:CastleModel) {
                if let region=model.region {light.frame=region.grounds[0].frame}
                self.model=model
                light.around=model.plan==nil ? 0:Float(plan.side)
                settle()
            }
            // A palace shows at once, and its neighbours join it as soon as they are there.
            if plan.region != true,let made {building=false;show(made)}
            if name != nil {
                if let region=await land {made=made?.within(region)} else if plan.region==true {made=nil}
            }
            building=false
            guard let made else {failed=true;return}
            if model==nil || made.region != nil {show(made)}
        }
    }

    // What shows ----------------------------------------------------------------------------

    private func shine() {
        let c=lit,to=SIMD3(c[0],0,c[1]),way=Self.way(sun[0],sun[1]),deep=max(900,c[2]*3)
        light.sun=SIMD3<Float>(way)
        light.shadow=View3D.single(View3D.flat(c[2],min(300,deep-c[2]*2),max(1500,deep+c[2]*2))*View3D.look(to+way*deep,to))
        version+=1;changed=true
    }
    private func settle() {
        guard let model else {return}
        land=model.land(year)
        var boxes:[Int:(low:SIMD3<Float>,high:SIMD3<Float>)]=[:],same:[String:Int]=[:]
        for p in model.parts where p.solid && p.shows(year) {
            for m in p.marks {
                let i=same[model.items[m.item].name[0],default:m.item]
                same[model.items[m.item].name[0]]=i
                let b=boxes[i] ?? (m.low,m.high)
                boxes[i]=(simd_min(b.low,m.low),simd_max(b.high,m.high))
            }
        }
        labels=boxes.sorted { $0.key<$1.key }.map { i,b in (i,SIMD3(Double(b.low.x+b.high.x)/2,Double(b.high.y)+1.5,Double(b.low.z+b.high.z)/2)) }
        version+=1;changed=true
    }
    func choose(_ y:Int) {
        guard y != year else {return}
        year=y;chosen=nil
        settle()
    }
    func step(_ by:Int) {
        guard let i=plan.stages.firstIndex(where:{ $0.year==year }) else {return}
        choose(plan.stages[max(0,min(plan.stages.count-1,i+by))].year)
    }
    func open(_ next:CastlePlan.Cut?,moves:Bool=true) {
        cut=next;chosen=nil
        if let next {slice(next.place)} else {light.cut = .zero}
        if moves {sight=nil;fly(Pose(next?.look ?? plan.home))}
        version+=1;changed=true
    }
    private func slice(_ at:Double) {
        guard let cut else {return}
        place=max(-plan.reach*0.8,min(plan.reach*0.8,at))
        light.cut=SIMD4(Float(-cut.way[0]),0,Float(-cut.way[1]),Float(place))
    }
    func move(cut by:Double) {slice(place+by);chosen=nil;version+=1;changed=true}
    func select(_ i:Int?) {chosen=i;changed=true}

    // Camera --------------------------------------------------------------------------------

    private func fly(_ to:Pose) {
        want=held(to)
        flight=UIAccessibility.isReduceMotionEnabled ? nil:(pose,0)
        if flight==nil {pose=want}
        changed=true
    }
    func look(_ i:Int) {
        let s=plan.sights[i]
        turning=false
        if cut != nil {open(nil,moves:false)}
        if let y=s.year {choose(y)}
        sun=s.sun ?? plan.sun
        shine()
        sight=i
        fly(Pose(s.at,s.from,s.up,s.far))
    }
    /// The part of a castle that the view shows just now.
    var part:CastlePlan.Part? {plan.parts.first { $0.sight != nil ? $0.sight==sight && cut==nil:cut != nil && plan.cuts[$0.cut!].name==cut?.name }}
    func show(part id:String) {
        guard let p=plan.parts.first(where:{ $0.id==id }) else {return}
        if let i=p.sight {look(i)}else if let i=p.cut {open(plan.cuts[i])}
    }
    func next(_ by:Int) {
        guard !plan.sights.isEmpty else {return}
        look(((sight ?? (by>0 ? -1:0))+by+plan.sights.count)%plan.sights.count)
    }
    func reset() {
        if cut != nil {open(nil,moves:false)}
        sun=plan.sun;shine()
        chosen=nil;sight=nil
        fly(Pose(plan.home))
    }
    func zoom(by k:Double) {var p=want;p.far/=k;fly(p)}
    func turn(_ from:Double,_ up:Double) {var p=want;p.from+=from;p.up+=up;fly(p)}
    var closest:Bool {want.far<14}
    private func held(_ p:Pose)->Pose {
        var p=p
        p.far=max(6,min(model?.region != nil ? 4200:plan.farthest,p.far));p.up=max(0.6,min(88,p.up))
        let pan=plan.pan ?? [-900,-900,900,900]
        // 200 metres stay between the eye and the end of a landscape.
        let r=model?.region?.grounds[0],w=r.map { $0.x+200 } ?? pan[0],e=r.map { $0.x+$0.wide-200 } ?? pan[2],n=r.map { $0.z+200 } ?? pan[1],s=r.map { $0.z+$0.deep-200 } ?? pan[3]
        if plan.region != true || r != nil {p.at.x=max(w,min(e,p.at.x));p.at.z=max(n,min(s,p.at.z))}
        return p
    }

    func tick(_ dt:Double,_ input:PadInput) {
        guard let model else {return}
        if input.step != 0 {plan.stages.count>1 ? step(input.step):next(input.step)}
        var moved=false
        if input.move != .zero || input.turn != .zero || input.zoom != 0 {
            flight=nil;moved=true;sight=nil
            var p=pose
            let a=p.from*Double.pi/180,k=p.far*dt*0.6
            p.at+=SIMD3(-cos(a),0,-sin(a))*(input.move.dx*k)+SIMD3(sin(a),0,-cos(a))*(input.move.dy*k)
            p.from+=input.turn.dx*dt*70;p.up-=input.turn.dy*dt*45
            p.far*=exp(-input.zoom*dt*1.6)
            pose=held(p);want=pose
        }else if let f=flight {
            let time=f.time+min(0.06,dt),t=min(1,time/1.6)
            pose=f.from.towards(want,t*t*t*(t*(t*6-15)+10))
            flight=t<1 ? (f.from,time):nil
            moved=true
        }else if turning {
            pose.from-=dt*5;want=pose
            moved=true
        }
        still=moved || changed ? 0:still+dt
        // Nothing is drawn while nothing changes. Once the view rests, one last picture is as sharp as it can be.
        let rested=still>0.12 && still-dt<=0.12
        guard moved || changed || rested else {return}
        changed=false
        if model.region != nil {roam()}
        var eye=pose.eye
        eye.y=max(eye.y,model.ground(land,eye.x,eye.z)+1.7)
        let near=max(0.3,min(8,simd_length(eye-pose.at)*0.03)),aspect=max(0.1,size.width/max(1,size.height))
        through=View3D.perspective(38*Double.pi/180,aspect,near,30000)*View3D.look(eye,pose.at)
        light.view=View3D.single(through);light.eye=SIMD3<Float>(eye)
        frame &+= 1
    }
    /// How many corners of a part are drawn. From afar those are left out that would be smaller than a third of a point.
    func count(_ p:CastleModel.Part)->Int {
        guard let steps=p.steps,let box=p.box else {return p.count}
        let far=max(30,Double(simd_length(SIMD3<Float>(eye)-(box.low+box.high)/2)-simd_length(box.high-box.low)*0.3)),pixel=2*tan(19*Double.pi/180)/max(1,size.height)
        return 3*steps[max(0,min(63,Int((log2(pow(far*pixel,2)*0.3+1e-9)*2).rounded())+42))]
    }
    /// Whether a box can be in the picture.
    func sees(_ low:SIMD3<Float>,_ high:SIMD3<Float>)->Bool {
        let m=light.view.transpose
        for plane in [m[3]+m[0],m[3]-m[0],m[3]+m[1],m[3]-m[1]] {
            let far=SIMD3(plane.x>0 ? high.x:low.x,plane.y>0 ? high.y:low.y,plane.z>0 ? high.z:low.z)
            if simd_dot(plane,SIMD4(far,1))<0 {return false}
        }
        return true
    }
    /// Whether a box throws a shadow into the light, which reaches only part of a landscape.
    func lights(_ low:SIMD3<Float>,_ high:SIMD3<Float>)->Bool {
        let r=Float(lit[2]*1.5),x=Float(lit[0]),z=Float(lit[1])
        return high.x>x-r && low.x<x+r && high.z>z-r && low.z<z+r
    }
    /// The way back from the picture into the world.
    var back:simd_float4x4 {View3D.single(through.inverse)}

    // Names and choice ----------------------------------------------------------------------

    /// The names of the parts, the nearest first.
    func marks(_ tr:Lang)->[Name] {
        guard let model else {return []}
        let eye=eye
        return labels.compactMap { l->(Name,Double)? in
            let q=through*SIMD4(l.at,1)
            guard q.w>1,abs(q.x)<q.w,abs(q.y)<q.w,cut==nil || simd_dot(SIMD4<Float>(SIMD4(l.at,1)),light.cut)>=0 else {return nil}
            return (Name(item:l.item,text:tr(model.items[l.item].name),at:CGPoint(x:(q.x/q.w+1)*size.width/2,y:(1-q.y/q.w)*size.height/2)),simd_length(l.at-eye))
        }.sorted { $0.1<$1.1 }.map(\.0)
    }
    /// The part of the castle in the middle of the picture. Says whether there is another one than before.
    func pick()->Bool {
        guard let model else {return false}
        let eye=eye,go=simd_normalize(pose.at-eye),a=SIMD3<Float>(eye),d=SIMD3<Float>(go),cut=light.cut
        // Up to where the ground does not hide it.
        var far=0.0
        while far<3000 {let p=eye+go*far,free=p.y-model.ground(land,p.x,p.z);if free<0,cut==SIMD4.zero || simd_dot(SIMD4<Float>(SIMD4(p,1)),cut)>=0 {break};far+=max(0.3,free*0.3)}
        var best=Float(far)+0.4,found:Int?,size=Int.max
        for p in model.parts where !p.loose && p.shows(year) && (p.solid || cut != .zero) {
            p.at.withUnsafeBytes { raw in
                let v=raw.bindMemory(to:Float.self)
                func corner(_ i:Int)->SIMD3<Float> {SIMD3(v[i],v[i+1],v[i+2])}
                var hit:Int?
                for t in 0..<p.count/3 {
                    let o=corner(t*9),e=corner(t*9+3)-o,f=corner(t*9+6)-o,h=simd_cross(d,f),k=simd_dot(e,h)
                    guard abs(k)>1e-9 else {continue}
                    let s=a-o,u=simd_dot(s,h)/k
                    guard u>=0,u<=1 else {continue}
                    let q=simd_cross(s,e),w=simd_dot(d,q)/k
                    guard w>=0,u+w<=1 else {continue}
                    let far=simd_dot(f,q)/k
                    guard far>0,far<best,cut == .zero || simd_dot(SIMD4(a+d*far,1),cut)>=(-0.01) else {continue}
                    best=far;hit=t
                }
                guard let hit else {return}
                found=nil;size=Int.max
                for m in p.marks where hit>=m.from && hit<m.to && m.to-m.from<size {found=m.item;size=m.to-m.from}
            }
        }
        guard let found,found != chosen else {return false}
        select(found)
        return true
    }
}
