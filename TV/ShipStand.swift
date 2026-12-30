import SwiftUI
import simd

/// What src/tv/stand.js makes for a ship: corners of the meshes, the painted pictures and her measures.
struct StandParts: @unchecked Sendable {
    struct Mesh {let points:Data;let index:Data?}
    struct Facts:Decodable {
        let length,beam,mid,from,to,long,wide,sea,high,lip:Double
        /// Smallest and largest x, y and z of the ship.
        let box:[Double]
        let dry:Bool
        /// An aircraft: she hangs over a small foot, and no water is near.
        let air:Bool?
        /// A tank, a gun or soldiers on a floor of earth.
        let land:Bool?
        /// How many units of the model make a metre, as small things stand enlarged, and its true length, width and height.
        let metre:Double?
        let real:[Double]?
        /// Middle, width and height of the name plate.
        let plate:[Double]
        /// The guns of a tank, a gun or an aircraft, or those of a ship built from plans with the corners that run in.
        let battery:StandGuns.Battery?
        let side:[StandGuns.Side]?
        let runs:[StandGuns.Run]?
        let still:Int?
        /// Propellers with their axles, at the end of the index. Those of a car or a train on the ground stand still until its engine runs.
        let props:[Prop]?
        let parked:Bool?
        /// An airship whose frame, gas cells and rooms can be shown.
        let opens:Bool?
        struct Prop:Decodable {let at,way:[Double];let from,count:Int}
        /// Of a car or a train: what stands still, the panes, and the wheels and rods with their places on the way of one round.
        let fixed:[Part]?
        let glass:Part?
        let moves:[Move]?
        /// How fast she rolls, in metres a second.
        let pace:Double?
        /// The parts of an invention in the order in which they are drawn: solid, shining, glass and halos.
        let items:[Item]?
        /// Of an animal or the human body: the parts of its skin, each with the first of its bones. The places of the bones come for each picture.
        let skin:[Skin]?
        struct Skin:Decodable {let from,count,row:Int;let mesh:String?}
        /// Little of it moves, so its shadow is drawn once.
        let steady:Bool?
        /// From where it is seen first: angle, height and size.
        let look:[Double]?
        struct Part:Decodable {let from,count:Int}
        struct Item:Decodable {let from,count,rank:Int;let picture:String?}
        struct Move:Decodable {let from,count:Int;let round:Double;let places:[Double]}
    }
    var meshes:[String:Mesh]=[:]
    var pictures:[String:CGImage]=[:]
    var facts:Facts?
}

/// A ship of the register as a model on a stand, which people can turn. Port of src/shipStage.js.
@MainActor @Observable final class ShipStand {
    /// Packed by scripts/tv-sea.mjs: a vessel of the expeditions by her name, an ocean liner by her size and form, or a model of the battles with the numbers of her place.
    struct Spec:Decodable {
        let name,model:String?
        let steel:Bool?
        let row:[Double]?
        let flags:[[Double]]?
        let length,beam,wide:Double?
        let box:[Double]?
        let size:[Double]?
        let form:[String:String]?
        /// The file with her guns.
        var arms:String?
        /// An aircraft of the bombing war.
        var plane:String?
        /// A Zeppelin of src/airships.js.
        var airship:String?
        /// A tank, a gun or a unit of src/land.
        var land:String?
        /// An aircraft of src/earlyPlaneModel.js.
        var early:String?
    }
    private static let specs:[String:Spec]=CollectionFiles.read("sea/stands") ?? [:]
    private static let hours=(CollectionFiles.read("sea/kits") as SeaPlan.Kits?)?.hours ?? []

    let spec:Spec
    /// The guns, if she has any that can fire.
    private(set) var guns:StandGuns?
    /// Until when the guns are being loaded again.
    private(set) var loading=false
    @ObservationIgnored private var loaded=0.0
    private(set) var parts:StandParts?
    private(set) var frame=0
    /// The covering of an airship is seen through.
    private(set) var inside=false
    private(set) var opening=false
    @ObservationIgnored private var named:(title:String,sub:String,year:Int?)?
    @ObservationIgnored private(set) var light=SeaLight()
    @ObservationIgnored private(set) var shadowView=matrix_identity_float4x4
    @ObservationIgnored var stage=CGSize(width:900,height:700)
    @ObservationIgnored private var turning = !UIAccessibility.isReduceMotionEnabled
    @ObservationIgnored private var angle=28.0
    @ObservationIgnored private var height=13.0
    @ObservationIgnored private var zoom=0.9
    @ObservationIgnored private var want=(angle:28.0,height:13.0,zoom:0.9)
    @ObservationIgnored private var time=2.0
    /// Lets the propellers run fast while the engine is heard.
    @ObservationIgnored var driven=false
    @ObservationIgnored private var spin=0.0
    @ObservationIgnored private(set) var passage:Float=0
    @ObservationIgnored private(set) var way:Float=0
    @ObservationIgnored private(set) var shipMotion=matrix_identity_float4x4
    /// Where the parts of an invention are now, and its sheets that were painted anew.
    @ObservationIgnored private(set) var live:[Float]=[]
    @ObservationIgnored var fresh:[String:CGImage]=[:]
    @ObservationIgnored var moved=false
    /// The light in the room is switched off, so that one sees what glows by itself.
    var night=false {didSet {moved=true}}
    /// What came after the first time, such as another layer of the body.
    @ObservationIgnored var added:StandParts?
    /// The place that the view goes to: how far it lies from the middle, and where it is now.
    @ObservationIgnored private var aim:SIMD3<Double>?
    @ObservationIgnored private var place:SIMD3<Double>?
    /// How far a model close up was moved from there, and the height of the picture at that place.
    @ObservationIgnored private var shift=SIMD3<Double>.zero
    @ObservationIgnored private var span=0.0
    @ObservationIgnored private var first=(angle:28.0,height:13.0,zoom:0.9)
    @ObservationIgnored private var turned=0.0
    @ObservationIgnored private var gone=0.0
    /// What is drawn in places of its own: the parts that fire, and the propellers.
    var ranges:[StandGuns.Range] {
        if let f=parts?.facts,let fixed=f.fixed {
            let rest=matrix_identity_float4x4
            return fixed.map { StandGuns.Range(from:$0.from,count:$0.count,place:rest) }+(f.props ?? []).map(placed)+(f.moves ?? []).map(placed)
        }
        let armed=guns?.ranges ?? []
        guard let props=parts?.facts?.props,let first=props.map(\.from).min() else {return armed}
        return (armed.isEmpty ? [StandGuns.Range(from:0,count:first,place:matrix_identity_float4x4)]:armed)+props.map(placed)
    }
    private func placed(_ p:StandParts.Facts.Prop)->StandGuns.Range {
        let at=SIMD3(p.at[0],p.at[1],p.at[2]),turn=simd_double4x4(simd_quatd(angle:turned,axis:simd_normalize(SIMD3(p.way[0],p.way[1],p.way[2]))))
        var there=matrix_identity_double4x4,back=there
        there.columns.3=SIMD4(at,1);back.columns.3=SIMD4(-at,1)
        return StandGuns.Range(from:p.from,count:p.count,place:View3D.single(there*turn*back))
    }
    /// Between two of the places that src/tv/stand.js worked out.
    private func placed(_ m:StandParts.Facts.Move)->StandGuns.Range {
        let n=m.places.count/6,at=(gone/m.round-(gone/m.round).rounded(.down))*Double(n),i=min(n-1,Int(at)),k=at-Double(i),j=(i+1)%n
        let v=(0..<6).map { Float(m.places[i*6+$0]*(1-k)+m.places[j*6+$0]*k) }
        return StandGuns.Range(from:m.from,count:m.count,place:simd_float4x4(columns:(SIMD4(v[0],v[1],0,0),SIMD4(v[2],v[3],0,0),SIMD4(0,0,1,0),SIMD4(v[4],v[5],0,1))))
    }

    convenience init?(_ model:String) {
        guard let spec=Self.specs[model] else {return nil}
        self.init(spec)
    }
    convenience init?(plane:String) {self.init(Spec(name:nil,model:nil,steel:nil,row:nil,flags:nil,length:nil,beam:nil,wide:nil,box:nil,size:nil,form:nil,plane:plane))}
    convenience init?(airship:String) {self.init(Spec(name:nil,model:nil,steel:nil,row:nil,flags:nil,length:nil,beam:nil,wide:nil,box:nil,size:nil,form:nil,airship:airship))}
    convenience init?(land:String) {self.init(Spec(name:nil,model:nil,steel:nil,row:nil,flags:nil,length:nil,beam:nil,wide:nil,box:nil,size:nil,form:nil,land:land))}
    convenience init?(early:String) {self.init(Spec(name:nil,model:nil,steel:nil,row:nil,flags:nil,length:nil,beam:nil,wide:nil,box:nil,size:nil,form:nil,early:early))}
    /// An invention of src/tv/invention.js, whose parts come later.
    static func invention()->ShipStand? {ShipStand(Spec(name:nil,model:nil,steel:nil,row:nil,flags:nil,length:nil,beam:nil,wide:nil,box:nil,size:nil,form:nil))}
    /// What is new of an invention. The first time all of it comes.
    func take(_ new:StandParts) {
        for (name,image) in new.pictures {fresh[name]=image}
        if let data=new.meshes["live"]?.points {
            live=data.withUnsafeBytes { Array($0.bindMemory(to:Float.self)) }
            if (new.facts ?? parts?.facts)?.steady != true {moved=true}
        }
        guard let f=new.facts else {return}
        if let look=f.look,look.count==3 {
            first=(look[0],look[1],min(1.4,0.94*look[2]))
            want=first
            if parts==nil {(angle,height,zoom)=first}
        }
        var all=new
        if let old=parts {
            all.meshes.merge(old.meshes) { new,_ in new }
            all.pictures.merge(old.pictures) { new,_ in new }
            added=new
        }
        set(up:all,f)
    }
    private init?(_ spec:Spec) {
        self.spec=spec
        // Late morning with few clouds, as the register of the website has it.
        let up=36*Double.pi/180,a=142*Double.pi/180,wind=252*Double.pi/180
        let i=Self.hours.lastIndex { $0.height<=36 } ?? 0
        guard !Self.hours.isEmpty else {return nil}
        let low=Self.hours[i],high=Self.hours[min(i+1,Self.hours.count-1)],k=high.height>low.height ? (36-low.height)/(high.height-low.height):0
        let c=zip(low.colours.flatMap { $0 },high.colours.flatMap { $0 }).map { SIMD2($0,$1) }.map { Float($0.x+($0.y-$0.x)*k) }
        light.sun=SIMD3(Float(sin(a)*cos(up)),Float(sin(up)),Float(-cos(a)*cos(up)))
        light.zenith=SIMD3(c[0],c[1],c[2]);light.horizon=SIMD3(c[3],c[4],c[5]);light.sunColour=SIMD3(c[6],c[7],c[8])
        light.cloud=0.18;light.haze=0;light.swell=0.28;light.exposure=0.92
        light.wind=SIMD2(Float(-sin(wind)),Float(cos(wind)))
    }
    /// Shows what lies below the covering of an airship, or closes her again. The model stays in its place until the other one is made.
    func look() async {
        guard !opening,parts?.facts?.opens==true,let named else {return}
        opening=true
        inside.toggle()
        await build(title:named.title,sub:named.sub,year:named.year)
        inside=parts?.facts?.glass != nil
        opening=false
    }
    /// Has the stand made, with the name of the ship on its plate.
    func build(title:String,sub:String,year:Int?=nil,bare:Bool=false,battery:GunSound.Battery?=nil) async {
        var order:[String:Any]=["title":title,"sub":sub]
        if let plane=spec.plane {order["plane"]=plane}
        else if let airship=spec.airship {order["airship"]=airship}
        else if let early=spec.early {order["early"]=early}
        else if let land=spec.land {order["land"]=land}
        else if let form=spec.form {order["size"]=spec.size;order["form"]=form}
        else if let name=spec.name {order["name"]=name}
        else {order["length"]=spec.length;order["beam"]=spec.beam;order["wide"]=spec.wide;order["box"]=spec.box}
        if inside {order["inside"]=true}
        // Without rails or a ruler, so that the measures are those of the thing alone
        if bare {order["bare"]=true}
        named=(title,sub,year)
        guard let data=try? JSONSerialization.data(withJSONObject:order),let text=String(data:data,encoding:.utf8),
              let made=await DrawnMap.shared.stand(text),let f=made.facts,!Task.isCancelled else {return}
        if parts != nil {added=made}
        set(up:made,f,year,battery)
    }
    private func set(up made:StandParts,_ f:StandParts.Facts,_ year:Int?=nil,_ battery:GunSound.Battery?=nil) {
        let air=f.air==true,tall=f.box[4],middle=SIMD3(f.mid,air ? 0:tall*0.42,0)
        let reach=(air ? f.length*0.62:simd_length(SIMD3(f.land==true ? max(f.long,f.box[3]-f.box[0])/2:f.long/2,tall*0.55,f.land==true ? max(f.wide,f.box[5]-f.box[2])/2:f.wide/2)))*1.04
        let sun=SIMD3(Double(light.sun.x),Double(light.sun.y),Double(light.sun.z)),cast=View3D.flat(reach,1,reach*4)*View3D.look(middle+sun*reach*2,middle)
        shadowView=View3D.single(cast)
        light.shadowFrom=View3D.single(simd_double4x4(SIMD4(0.5,0,0,0),SIMD4(0,-0.5,0,0),SIMD4(0,0,1,0),SIMD4(0.5,0.5,0,1))*cast)
        light.shadowOn=1
        if let year {
            guns=StandGuns(f,arms:spec.arms.flatMap { CollectionFiles.read("sea/"+$0) },year:year,model:spec.land,deck:battery)
            // Smoke drifts slowly past a model on the ground, however large it is.
            if f.battery != nil {light.wind=SIMD2(Float(-f.length*0.012),Float(f.length*0.004))}
        }
        parts=made
    }
    /// Fires the guns, those of a ship on the side that is seen.
    func fire() {
        guard let guns,!loading else {return}
        loaded=time+guns.fire(time,seen:light.eye.z<0 ? -1:1)
        loading=true
    }
    /// Goes near a part: its place, how near, the angle and the height. Without them, back to the whole.
    func aim(_ at:[Double]) {
        guard at.count==6 else {aim=nil;reset();return}
        turning=false
        aim=SIMD3(at[0],at[1],at[2]);shift = .zero
        want=(angle+remainder(at[4]-angle,360),at[5],at[3])
    }
    func turn(_ by:Double,_ up:Double) {
        turning=false
        want.angle+=by;want.height=min(83,max(-1.5,want.height+up))
    }
    /// Moves the eye along a model that was brought closer, by shares of the height of the picture. False where the model ends.
    @discardableResult func move(_ dx:Double,_ dy:Double)->Bool {
        guard let f=parts?.facts else {return false}
        turning=false
        let a=angle*Double.pi/180,e=height*Double.pi/180,towards=SIMD3(sin(a)*cos(e),sin(e),cos(a)*cos(e)),right=SIMD3(cos(a),0,-sin(a)),above=simd_cross(towards,right)
        let step=(right*dx-above*dy)*span,to=held(shift+step,f),gone=simd_distance(to,shift)
        shift=to
        return gone>simd_length(step)*0.15
    }
    /// The closer, the further it moves; from afar it stands in the middle. As moveZoomed in src/trackpad.js.
    private func held(_ to:SIMD3<Double>,_ f:StandParts.Facts)->SIMD3<Double> {
        let free=max(0,min(1,1.5*(1-1/want.zoom))),from=aim ?? middle(f),b=f.box
        return simd_clamp(to,simd_min(SIMD3(b[0],b[1],b[2])-from,.zero)*free,simd_max(SIMD3(b[3],b[4],b[5])-from,.zero)*free)
    }
    private func middle(_ f:StandParts.Facts)->SIMD3<Double> {SIMD3(f.mid,(f.box[4]-f.sea-f.high)*0.47,0)}
    /// Ease through a three-quarter view and draw a little nearer at mid-shot.
    func tour(_ progress:Double) {
        turning=false
        guard !UIAccessibility.isReduceMotionEnabled else {return}
        let t=max(0,min(1,progress)),rise=sin(t * .pi)
        want=(first.angle+125*t*t*(3-2*t),min(83,first.height+13*rise),first.zoom*(1+0.15*rise))
    }
    @ObservationIgnored private var lastArrow=0.0
    /// The arrows of the remote. Close up they move along the model, and turn it where it ends.
    func steer(_ x:Double,_ y:Double,around:Bool) {
        // Keep the single click precise and limit queued momentum during a long press.
        let now=ProcessInfo.processInfo.systemUptime,step=min(1,max(0.18,(now-lastArrow)*5))
        lastArrow=now
        if !around || !move(x*0.28*step,y*0.28*step) {
            if x*(want.angle-angle)>0 {want.angle=angle}
            if y*(want.height-height)>0 {want.height=height}
            turn(-x*20*step,y * -9*step)
        }
    }
    /// Near enough to move along it.
    func approach() {turning=false;want.zoom=max(want.zoom,2.2)}
    func zoom(by k:Double) {turning=false;want.zoom=min(aim==nil ? 6:12,max(0.6,want.zoom*k))}
    func reset() {
        want=(angle+remainder(first.angle-angle,360),first.height,first.zoom)
        shift = .zero
        turning = !UIAccessibility.isReduceMotionEnabled
    }
    #if DEBUG
    @ObservationIgnored private var frozen=false
    /// Fires and stops the time so many seconds later, for a photograph.
    func rehearse(_ seconds:Double) {
        fire()
        for _ in 0..<Int(seconds*60) {time+=1.0/60;guns?.tick(time)}
        frozen=true
    }
    #endif
    var closest:Bool {want.zoom>=5.9}

    func tick(_ dt:Double,_ input:PadInput) {
        guard let f=parts?.facts else {return}
        let still=UIAccessibility.isReduceMotionEnabled
        if input.move != .zero || input.turn != .zero || input.zoom != 0 {
            // The left stick turns. The right one moves along a model that was brought closer, and turns it too from afar.
            let near=want.zoom>1.15,by=near ? input.turn:CGVector(dx:input.turn.dx+input.move.dx,dy:input.turn.dy+input.move.dy)
            turn(by.dx*dt*70,-by.dy*dt*45)
            if near,input.move != .zero {move(input.move.dx*dt*0.9,input.move.dy*dt*0.9)}
            zoom(by:exp(input.zoom*dt*1.6))
        }
        #if DEBUG
        let dt=frozen ? 0:dt
        #endif
        if !still || guns?.busy==true || loading {time+=min(0.05,dt)}
        if loading,time>=loaded {loading=false}
        if let guns {
            guns.tick(time)
            light.shot=guns.shot;light.flash=guns.flash;light.flashAt=guns.flashAt
        }
        if turning {want.angle+=4.2*dt}
        // The hull moves in the tracking view while the wood and plate stay still.
        if f.air != true,f.land != true,!f.dry,parts?.meshes["water"] != nil {
            let elapsed=Float(min(0.05,dt))
            way=still ? 0:way+((driven ? 1:0)-way)*(1-exp(-elapsed*1.7))
            if !driven && way<0.002 {way=0}
            passage+=way*elapsed*0.12
            let phase=Float(time)*1.52,span=Float(f.length)
            let roll=simd_quatf(angle:0.038*way*sin(phase*0.79),axis:SIMD3(1,0,0))
            let pitch=simd_quatf(angle:0.009*way*sin(phase+0.6),axis:SIMD3(0,0,1))
            shipMotion=simd_float4x4(roll*pitch)
            shipMotion.columns.3=SIMD4(span*0.013*way,span*0.002*way*sin(phase),0,1)
        }
        if f.props != nil,!still {
            let past=min(0.05,dt),parked=f.parked==true
            spin+=((driven ? 1:0)-spin)*min(1,past*0.9)
            gone+=past*spin*(f.pace ?? 0)
            turned=(turned+past*((parked ? 0:1.4)+(parked ? 9:22)*spin)).truncatingRemainder(dividingBy:2*Double.pi)
        }
        let k=still ? 1:1-exp(-dt*6)
        angle+=(want.angle-angle)*k;height+=(want.height-height)*k;zoom*=pow(want.zoom/zoom,k)
        shift=held(shift,f)
        let centre=middle(f),aspect=max(0.1,stage.width/max(1,stage.height)),field=27*Double.pi/180
        let middle=(place ?? centre)+((aim ?? centre)+shift-(place ?? centre))*k
        place=middle
        let far=distance(f,centre,aspect,tan(field/2)*0.96)/zoom,a=angle*Double.pi/180,e=height*Double.pi/180
        span=2*far*tan(field/2)
        let eye=middle+SIMD3(sin(a)*cos(e),sin(e),cos(a)*cos(e))*far
        light.projection=View3D.single(View3D.perspective(field,aspect,f.length*0.01,f.length*30))
        light.view=View3D.single(View3D.look(eye,middle))
        light.eye=SIMD3(Float(eye.x),Float(eye.y),Float(eye.z));light.time=Float(time)
        frame+=1
    }
    /// One of two models at the same scale, seen without perspective: a picture so many metres wide and tall around middle. stretch are the metres of one unit of the model.
    func compare(_ middle:SIMD3<Double>,_ towards:SIMD3<Double>,wide:Double,tall:Double,_ stretch:SIMD3<Double>,_ dt:Double) {
        guard let f=parts?.facts else {return}
        if !UIAccessibility.isReduceMotionEnabled {time+=min(0.05,dt)}
        let far=simd_length(SIMD3(f.long,f.length,f.beam)*stretch)*2+20,near=far*0.02,deep=far*2
        let eye=middle+towards*far
        light.projection=View3D.single(simd_double4x4(SIMD4(2/wide,0,0,0),SIMD4(0,2/tall,0,0),SIMD4(0,0,1/(near-deep),0),SIMD4(0,0,near/(near-deep),1)))
        light.view=View3D.single(View3D.look(eye,middle)*simd_double4x4(diagonal:SIMD4(stretch,1)))
        // What shines is seen from the same side everywhere.
        let from=(middle+towards*far*20)/stretch
        light.eye=SIMD3(Float(from.x),Float(from.y),Float(from.z));light.time=Float(time)
        frame+=1
    }
    /// The distance from which the whole model fits into the picture, as she stands at first.
    private func distance(_ f:StandParts.Facts,_ middle:SIMD3<Double>,_ aspect:Double,_ tall:Double)->Double {
        let a=28*Double.pi/180,e=first.height*Double.pi/180,towards=SIMD3(sin(a)*cos(e),sin(e),cos(a)*cos(e)),right=SIMD3(cos(a),0,-sin(a)),above=simd_cross(towards,right)
        let low = -f.sea-f.high,top=f.box[4],rig=f.beam*1.25,l=f.length,edge=f.lip*2.6
        func far(_ corners:[SIMD3<Double>])->Double {
            corners.reduce(l*0.4) { far,p in
                let q=p-middle,d=simd_dot(q,towards)
                return max(far,abs(simd_dot(q,right))/(tall*aspect)+d,abs(simd_dot(q,above))/tall+d)
            }
        }
        if f.air==true {
            let b=f.box,foot=[-1.0,1].flatMap { x in [-1.0,1].map { SIMD3(x*l*0.18,low,$0*l*0.11) } }
            // The wings are to stay in the picture all the way round.
            let round=max(l,f.beam)/2*(1+1/pow(tall*aspect,2)).squareRoot()
            return max(round,far([SIMD3(b[0],0,0),SIMD3(b[3],0,0),SIMD3(b[0],b[4],0)]+foot))
        }
        if f.land==true {
            // What stands on the base may reach beyond it, and all of it is to stay in the picture all the way round.
            let b=f.box,out=[SIMD3(f.from,low,f.wide/2),SIMD3(f.from,low,-f.wide/2),SIMD3(f.to,low,f.wide/2),SIMD3(f.to,low,-f.wide/2)].map { SIMD3($0.x*1.05,$0.y,$0.z*1.08) }
                + [b[0],b[3]].flatMap { x in [b[2],b[5]].map { SIMD3(x,top*0.8,$0) } } + [SIMD3(0,top,0)]
            return stride(from:0.0,to:360,by:20).map { turn in
                let c=cos(turn * .pi/180),s=sin(turn * .pi/180)
                return far(out.map { SIMD3($0.x*c+$0.z*s,$0.y,$0.z*c-$0.x*s) })
            }.max() ?? l*3
        }
        var corners=[SIMD3(f.box[0],top*0.35,0),SIMD3(f.box[3],top*0.35,0),SIMD3(-l*0.25,top*0.97,0),SIMD3(l*0.22,top,0)]
        for x in [f.from-edge,f.to+edge] {for z in [f.wide/2+edge,-f.wide/2-edge] {corners.append(SIMD3(x,low,z))}}
        for x in [-l*0.25,l*0.22] {for z in [rig,-rig] {corners.append(SIMD3(x,top*0.55,min(1.6*f.wide,z)))}}
        return far(corners)
    }
}

/// The button that shows the frame, the gas cells and the rooms of an airship.
struct LookInside:View {
    let stand:ShipStand?
    let tr:Lang
    var body:some View {
        if let stand,stand.parts?.facts?.opens==true {
            Button {Task {await stand.look()}} label: {
                Label(stand.inside ? tr("Close the covering","Hülle schließen"):tr("Look inside","Blick ins Innere"),systemImage:stand.inside ? "cube.fill":"cube.transparent").opacity(stand.opening ? 0.45:1)
            }.buttonStyle(.tv).accessibilityValue(stand.inside && !stand.opening ? "1":"0").accessibilityIdentifier("lookInside")
        }
    }
}
/// How the remote handles a model that fills the screen.
enum StandHold {case turn,move}

/// The button that goes close to a model, where the arrows move along it.
struct CloseUp:View {
    let stand:ShipStand?
    @Binding var full:Bool
    @Binding var hold:StandHold
    let tr:Lang
    var body:some View {
        Button {hold = .move;full=true;stand?.approach()} label: {Label(tr("Close up","Aus der Nähe"),systemImage:"arrow.up.and.down.and.arrow.left.and.right")}
            .buttonStyle(.tv).disabled(stand==nil).accessibilityIdentifier("closeUp")
    }
}
struct StandHint:View {
    let hold:StandHold
    var fires=false
    let tr:Lang
    var body:some View {
        Hint(text:(fires ? tr("Play fires · ","Wiedergabe feuert · "):"")+(GamePads.shared.connected ?
            tr("Left stick turns · Right stick moves close up · Triggers zoom · Y closes","Linker Stick dreht · Rechter Stick bewegt aus der Nähe · Trigger zoomen · Y schließt"):
            hold == .turn ? tr("Arrows turn · Select goes closer · Hold goes back · Back closes","Pfeile drehen · Auswählen geht näher heran · Halten geht zurück · Zurück schließt"):
            tr("Arrows move along the model and turn it at its end · Select goes closer · Hold goes back · Back closes","Pfeile bewegen am Modell entlang und drehen es am Ende · Auswählen geht näher heran · Halten geht zurück · Zurück schließt")))
    }
}
extension View {
    /// The remote turns the model, brings it closer and moves it.
    func standRemote(_ full:Bool,_ hold:StandHold,_ stand:ShipStand?,exit:@escaping ()->Void)->some View {
        mapRemote(full) {stand?.steer($0,$1,around:hold == .move)} select: {
            guard let stand else {return}
            if !stand.closest {stand.zoom(by:1.5)} else {stand.reset();if hold == .move {stand.approach()}}
        } hold: {stand?.zoom(by:1/1.5)} exit: {exit()}
    }
}
