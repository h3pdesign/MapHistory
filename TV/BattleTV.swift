import SwiftUI

struct BattleInfo: Decodable,Identifiable {
    let id:String
    /// A battle between ships, which has no terrain.
    let sea:Bool?
    /// A sea battle of a war beside the Napoleonic ones.
    let apart:Bool?
    let year:Int
    /// Longitude and latitude of the battlefield.
    let at:[Double]
    /// More places of the same battle whose events open it.
    let near:[[Double]]?
    let name,date,place,sides,outcome:[String]
    func yearText(_ tr:Lang)->String {year<0 ? tr("\(-year) BC","\(-year) v. Chr."):String(year)}
    static let all:[BattleInfo]=CollectionFiles.read("battles") ?? []
    /// The animated battle that an event of History of the World describes. Port of battleOf in src/battles/index.js.
    static func of(_ event:Event)->BattleInfo? {
        guard event.category=="b" || event.category=="w" else {return nil}
        return all.first { battle in
            battle.year==event.year && ([battle.at]+(battle.near ?? [])).contains { here($0,event) }
        }
    }
    private static func here(_ p:[Double],_ event:Event)->Bool {hypot((p[0]-event.position.x)*0.65,p[1]-event.position.y)<0.06}
    /// The phase in which the battle begins for an event of hers, if it is not the first.
    func phase(of event:Event)->Double? {near?.first { Self.here($0,event) }.flatMap { $0.count>2 ? $0[2]:nil }}
}

struct Battle: Decodable {
    struct Army:Decodable {let name:[String];let command:[String]?;let color:String}
    struct Phase:Decodable {let time,name,note:[String]}
    struct Troop:Decodable {
        let army:Int
        let type,code:String
        let kind,name,leader:[String]
        let path:[[Double]]
        let until:Double
        let square:[Double]?
        let strength,loss:Int?
        let losses:[Int]?
        let lossText,scope:[String]?
        let areas:[[String]]
        /// A ship at every step of time: x, y and heading.
        let track:[Double]?
        let struck,since,weight:Double?
        let label,fate:[String]?
        /// The model that stands for a battery in 3D.
        let gun:String?
        let battery:GunSound.Battery?
        func course(_ t:Double)->(at:CGPoint,heading:Double)? {
            guard let track,t>=(since ?? 0),t<=until else {return nil}
            let n=track.count/3,k=t*Double(Sea.steps),i=min(n-1,Int(k)),j=min(n-1,i+1),u=min(1,k-Double(i))
            guard i>=0 else {return nil}
            func mix(_ c:Int)->Double {track[3*i+c]+(track[3*j+c]-track[3*i+c])*u}
            let turn=(track[3*j+2]-track[3*i+2]+540).truncatingRemainder(dividingBy:360)-180
            return (CGPoint(x:mix(0),y:mix(1)),track[3*i+2]+turn*u)
        }
        func position(_ t:Double)->CGPoint? {
            if track != nil {return course(t)?.at}
            guard t>=0,t<=until,let a=path.last(where:{ $0[0]<=t }) else {return nil}
            guard let b=path.first(where:{ $0[0]>t }) else {return CGPoint(x:a[1],y:a[2])}
            let u=(t-a[0])/(b[0]-a[0])
            return CGPoint(x:a[1]+u*(b[1]-a[1]),y:a[2]+u*(b[2]-a[2]))
        }
        func inSquare(_ t:Double)->Bool {square.map { t>=$0[0] && t<$0[1] } ?? false}
    }
    struct Place:Decodable {let x,y,drop:Double;let name:[String]}
    /// What moves a unit of a land battle and is heard.
    struct Engine:Decodable {let unit:Int;let slot:PassingSound.Slot;let id,drive:String;let until:Double?}
    struct Clash:Decodable {
        struct Unit:Decodable {let unit:Int;let from:Double}
        let from,to,x,y:Double
        let name:[String]
        let units:[Unit]
    }
    /// cal is the calibre of the guns in metres.
    struct Fire:Decodable {let from,to,cal:Double;let unit:Int;let x,y:Double;let target:Int?}
    /// The printed ships show only at the moment of the plan. Later clean paper covers them, except for the boxes to keep.
    struct Sea:Decodable {
        static let steps=20
        let printed:Double
        let keep:[[Double]]
        /// What to show of a wide sea: time, centre and width in units of the plan. Without it, the whole plan.
        let frames:[[Double]]?
        /// Size of the ships against that on other plans.
        let ink:Double?
        /// The strength of a ship is the men on board, not her guns.
        let men:Bool?
        func frame(_ t:Double)->(x:Double,y:Double,wide:Double)? {
            guard let frames,let last=frames.last else {return nil}
            guard let j=frames.firstIndex(where:{ $0[0]>t }) else {return (last[1],last[2],last[3])}
            let b=frames[j]
            guard j>0 else {return (b[1],b[2],b[3])}
            let a=frames[j-1],k=(t-a[0])/(b[0]-a[0]),s=k*k*(3-2*k)
            return (a[1]+(b[1]-a[1])*s,a[2]+(b[2]-a[2])*s,a[3]*pow(b[3]/a[3],s))
        }
    }
    /// The ground that an army has taken. Between two stages one outline grows into the next.
    struct Held:Decodable {
        struct Stage:Decodable {let at:Double;let points:[[Double]]}
        let army:Int
        let stages:[Stage]
        func outline(_ t:Double)->[CGPoint] {
            guard let a=stages.last(where:{ $0.at<=t }) else {return []}
            let b=stages.first { $0.at>t } ?? a,k=b.at>a.at ? (t-a.at)/(b.at-a.at):0
            return zip(a.points,b.points).map { CGPoint(x:$0[0]+($1[0]-$0[0])*k,y:$0[1]+($1[1]-$0[1])*k) }
        }
    }
    struct Notes:Decodable {let strength,loss:[String]}
    let start,gain,height:Double
    /// old: before gunpowder, so nothing is fired.
    let campaign,music,old:Bool
    let sea:Sea?
    let image:String
    let grid:Elevation.Grid
    let sources:[[String]]
    let armies:[Army]
    let phases:[Phase]
    let troops:[Troop]
    let places:[Place]
    let clashes:[Clash]
    let engines:[Engine]?
    let fire:[Fire]
    let held:[Held]
    let totals:[[[String]]]
    let notes:Notes

    func activity(_ i:Int,_ t:Double)->(moving:CGPoint?,fight:Clash?,firing:Bool) {
        let unit=troops[i]
        var moving:CGPoint?
        if let now=unit.position(t),let next=unit.position(min(unit.until,t+0.001)),sea==nil ? next != now:hypot(next.x-now.x,next.y-now.y)>0.008 {moving=next}
        let fight=t>=unit.struck ?? .infinity ? nil:clashes.first { c in t>=c.from && t<c.to && c.units.contains { $0.unit==i && t>=$0.from } }
        return (moving,fight,fire.contains { $0.unit==i && t>=$0.from && t<$0.to })
    }
}

@MainActor @Observable
final class BattleModel {
    enum Markers:Int,CaseIterable {case activity,commanders,troops,losses}
    let camera=SheetCamera()
    private(set) var info:BattleInfo
    private(set) var battle:Battle?
    private(set) var dem:Elevation?
    /// The ships and the water of a sea battle in 3D.
    private(set) var scene:SeaScene?
    /// Troops and weather of a land battle in its landscape, once somebody wants to see it.
    private(set) var field:FieldScene?
    enum Ground:String {case land,terrain,plan}
    /// The printed plan on its relief comes first. Who prefers the landscape gets it in the next battle too.
    var ground:Ground {camera.landscape ? .land:camera.raised ? .terrain:.plan}
    private static let kept="battleGround"
    var models=UserDefaults.standard.object(forKey:"battleModels") as? Bool ?? true {
        didSet {UserDefaults.standard.set(models,forKey:"battleModels");field?.figures=models}
    }
    /// Sea battles open in 3D. The choice stays from battle to battle.
    var deep=true {didSet {if deep {original=false}}}
    var names=true
    /// The map keeps to the fleets of a wide sea until it is moved.
    @ObservationIgnored private var following=true
    @ObservationIgnored var stage=CGSize.zero
    private(set) var progress=0.0
    var playing=false
    var speed=1.0
    var selected:Int?
    var markers=Markers.activity
    var actions=true
    var original=false {didSet {if original {playing=false;selected=nil;if sailing {deep=false}}}}
    var contours=false
    var gain=4.0 {didSet {camera.set(gain:gain)}}

    /// The phase to begin with.
    @ObservationIgnored private var first:Double?
    init(_ info:BattleInfo,phase:Double?=nil) {self.info=info;first=phase}
    var sailing:Bool {deep && scene != nil && ProStore.shared.hasPro}
    /// The landscape is on the screen, not the plan.
    var landscape:Bool {camera.landscape && !original && field != nil}
    func show(_ next:Ground) {
        if next != .land {
            UserDefaults.standard.removeObject(forKey:Self.kept)
            field=nil
            camera.set(raised:next == .terrain)
            return
        }
        guard let battle,let dem,battle.sea==nil,ProStore.shared.hasPro,field != nil || (FieldScene(info.id,battle,dem).map { field=$0;return true } ?? false),let field else {return}
        UserDefaults.standard.set(next.rawValue,forKey:Self.kept)
        original=false
        field.figures=models
        // The view opens on the middle of the troops.
        let path=battle.troops.flatMap(\.path),n=Double(max(1,path.count)),x=path.reduce(0) { $0+$1[1] }/n/1200,y=path.reduce(0) { $0+$1[2] }/n/battle.height
        camera.set(landscape:CGPoint(x:0.5+(x-0.5)*0.65,y:0.5+(y-0.5)*0.65))
        Task {await field.prepare()}
    }
    var time:Double {progress+(battle?.start ?? 0)}
    var phase:Int {Int(progress)}
    var end:Double {Double((battle?.phases.count ?? 1)-1)}

    func open(_ next:BattleInfo?=nil) {
        let raised=ProStore.shared.hasPro && (battle==nil || battle?.sea != nil || camera.raised)
        if let next {info=next}
        else if battle != nil {return}
        playing=false;progress=0;selected=nil;original=false;following=true
        battle=CollectionFiles.read("battle-"+info.id)
        guard let battle else {return}
        dem=Elevation("battle-"+info.id,battle.grid)
        scene=battle.sea==nil ? nil:SeaScene(info.id)
        scene?.boom={GunSound.shared.play($0,$1)}
        scene?.engine={PassingSound.shared.hear($0)}
        camera.open(aspect:1200/battle.height,gain:battle.gain,raised:raised && battle.sea==nil)
        gain=battle.gain
        field=nil
        if raised,battle.sea==nil,UserDefaults.standard.string(forKey:Self.kept)==Ground.land.rawValue {show(.land)}
        if let start=first {progress=min(end,max(0,start));first=nil}
        #if DEBUG
        // A moment and a closer view for a look from the command line.
        if UserDefaults.standard.object(forKey:"moment") != nil {progress=min(end,UserDefaults.standard.double(forKey:"moment"))}
        if UserDefaults.standard.object(forKey:"closer") != nil {
            let at=(UserDefaults.standard.string(forKey:"at") ?? "").split(separator:",").compactMap { Double($0) }
            camera.fly(0.1) { if at.count==2 {$0.center=CGPoint(x:at[0]/1200,y:at[1]/battle.height)};$0.zoom=UserDefaults.standard.double(forKey:"closer") }
        }
        #endif
        Music.shared.set(Music.Scene(area:battle.sea==nil ? "w":"n",from:info.year,to:info.year,first:battle.music ? "grenadiers":nil,
                                     sides:battle.sea==nil ? nil:info.sides[0]))
    }
    func close() {playing=false;GunSound.shared.stop()}
    /// Shows the battle in 3D once Pro is unlocked, and on the plan when the trial has run out.
    func unlock(_ on:Bool) {
        if on {original=false;deep=true}
        if battle?.sea==nil {if on,UserDefaults.standard.string(forKey:Self.kept)==Ground.land.rawValue {show(.land)} else {field=nil;camera.set(raised:on)}}
    }
    /// Select a formation or ship. In 3D the camera goes to the ship.
    func select(_ i:Int?) {
        selected=i
        if sailing,let i {scene?.look(ship:i)}
    }
    func seek(_ value:Double) {
        playing=false;original=false;progress=min(end,max(0,value))
        // A phase from the list brings the view back to the fleets.
        if value==value.rounded() {following=true;watch(flying:true)}
    }
    /// Shows the part of a wide sea where the fleets are.
    private func watch(flying:Bool=false) {
        guard following,!sailing,!original,let battle,let frame=battle.sea?.frame(time),stage.height>0 else {return}
        let whole=TerrainCamera(aspect:1200/battle.height).scale(stage)
        let at=CGPoint(x:frame.x/1200,y:frame.y/battle.height),zoom=min(stage.width,stage.height*1.35)/frame.wide*battle.height/whole
        if flying {camera.fly { $0.center=at;$0.zoom=zoom }} else {camera.track(at,zoom:zoom)}
    }
    func step(_ by:Int) {seek(by>0 ? floor(progress)+1:ceil(progress)-1)}
    func toggle() {
        original=false
        if !playing,progress>=end {progress=0}
        playing.toggle()
    }
    func tick(_ dt:Double,_ input:PadInput) {
        if input.step != 0 {step(input.step)}
        let before=time
        if playing {
            progress=min(end,progress+dt*speed/(battle?.sea==nil ? 5.5:sailing ? (scene?.plan.pace ?? 24000)/1000:9))
            if progress>=end {playing=false}
        }
        GunSound.shared.hear(playing,year:info.year,waves:sailing)
        if playing,!sailing {gunfire(before)}
        if sailing,let scene {scene.tick(dt,input,time:time,playing:playing)}
        else {
            if input.move != .zero || input.turn != .zero || input.zoom != 0 {following=false}
            watch()
            camera.advance(dt,input)
            if landscape,let field,let dem {
                field.tick(dt,time:time,playing:playing,pace:5.5/speed,camera:camera.view,stage:stage,contours:contours ? max(1,niceStep(dem.grid.max-dem.grid.min,12)):0,
                           tone:BattleTone.named(UserDefaults.standard.string(forKey:BattleTone.key) ?? ""))
            }
        }
    }
    @ObservationIgnored private var listened=0.0
    @ObservationIgnored private var nearest:[PassingSound.Slot:String]=[:]
    /// The guns on the map are heard in step with the shots that leave each battery. Port of gunfire() in src/waterloo.js.
    private func gunfire(_ from:Double) {
        let t=time,sound=GunSound.shared
        guard sound.on,let battle,t>from,t-from<=0.2,info.year>=1300,stage.width>0 else {return}
        // Where a place is heard: how far, and from which side
        func ear(_ p:CGPoint)->(Double,Double)? {
            project(p,in:stage).map { q in
                let x=(q.x/stage.width-0.5)*2,y=(q.y/stage.height-0.5)*2
                return (GunSound.distance(x,y,camera.view.zoom),x*0.7)
            }
        }
        // Tanks, aircraft and ships of a land battle, asked eight times a second.
        let now=CACurrentMediaTime()
        if let moving=battle.engines,!moving.isEmpty,now-listened>=0.12 {
            listened=now
            var near:[PassingSound.Slot:PassingSound.Near]=[:],least:[PassingSound.Slot:Double]=[:]
            for m in moving {
                let unit=battle.troops[m.unit]
                guard t<m.until ?? .infinity,let at=unit.position(t),let (far,pan)=ear(at) else {continue}
                // Tanks are heard while they roll.
                if m.slot == .land,let was=unit.position(max(unit.path[0][0],t-0.02)),hypot(at.x-was.x,at.y-was.y)<0.05 {continue}
                // The one heard before stays when another is about as near.
                let d=far*(nearest[m.slot]==m.id ? 0.7:1)
                if d<least[m.slot] ?? 1100 {least[m.slot]=d;near[m.slot]=PassingSound.Near(id:m.id,drive:m.drive,far:far,pan:pan)}
            }
            nearest=near.mapValues(\.id)
            PassingSound.shared.hear(near)
        }
        func beats(_ rate:Double,_ shift:Double)->Bool {floor(t*rate+shift)>floor(from*rate+shift)}
        // The dot of a barrage leaves its battery four times in each phase.
        if beats(4,0),!battle.old {
            for (n,fire) in battle.fire.filter({ t>=$0.from && t<$0.to }).shuffled().prefix(4).enumerated() {
                guard let at=battle.troops[fire.unit].position(t),let (far,pan)=ear(at) else {continue}
                Task {
                    if n>0 {try? await Task.sleep(for:.milliseconds(n*140))}
                    sound.play(.guns(cal:fire.cal,count:3,over:0.9,model:battle.troops[fire.unit].gun,naval:battle.sea != nil,battery:battle.troops[fire.unit].battery),far,pan:pan)
                }
            }
        }
        if battle.sea==nil,!battle.old {
            for (i,clash) in battle.clashes.enumerated() where t>=clash.from && t<clash.to && beats(5,Double(i)*0.37) {
                if let (far,pan)=ear(CGPoint(x:clash.x,y:clash.y)) {sound.play(.muskets,far,pan:pan)}
            }
        }
    }
    func nudge(_ dx:Double,_ dy:Double) {
        if sailing {scene?.turn(dx*15,-dy*7)} else {following=false;camera.nudge(dx,dy)}
    }
    func zoom(by k:Double) {
        if sailing {scene?.zoom(by:k)} else {following=false;camera.zoom(by:k)}
    }
    func reset() {
        if sailing {scene?.follow()} else if battle?.sea?.frames != nil {following=true;watch(flying:true)} else {camera.reset()}
    }
    func project(_ p:CGPoint,in size:CGSize)->CGPoint? {
        guard let battle,let dem else {return nil}
        if landscape,let field {return field.project(p,up:FieldSight(camera.view,size,battle.height,dem).man*0.6,camera.view,in:size)}
        return camera.view.project(p.x/1200,p.y/battle.height,in:size,on:dem)
    }
    /// Select the formation under the crosshair, or clear the selection.
    func pick(in size:CGSize)->Bool {
        guard let battle,!original else {return false}
        if sailing {
            guard let i=scene?.pick(in:size),i != selected else {return false}
            select(i)
            return true
        }
        let gaps=battle.troops.enumerated().compactMap { i,unit -> (Int,Double)? in
            guard let raw=unit.position(time),let p=project(raw,in:size) else {return nil}
            return (i,hypot(p.x-size.width/2,p.y-size.height/2))
        }
        guard let best=gaps.min(by:{ $0.1<$1.1 }),best.1<56 else {return false}
        selected=best.0
        return true
    }
}

/// All battles of the theme, as cards.
struct BattlesTV: View {
    @AppStorage("languageDE") private var de=Lang.preferred
    private var tr:Lang {Lang(de:de)}
    var body: some View {
        ScrollView {
            VStack(alignment:.leading,spacing:14) {
                HStack(alignment:.firstTextBaseline,spacing:24) {
                    Text(tr("Battles","Schlachten")).font(.system(size:44,weight:.bold))
                    Text(verbatim:"\(BattleInfo.all.first?.yearText(tr) ?? "1794")–\(BattleInfo.all.last?.year ?? 1870)").font(.label).foregroundStyle(Color.quiet)
                    Spacer()
                    NavigationLink(value:Destination.museum("battles")) {Label(tr("Museum","Museum"),systemImage:"building.columns")}.buttonStyle(.tv).accessibilityIdentifier("museum")
                    MusicButton(tr:tr,wide:true)
                }
                Text(tr("Battles on printed plans, real terrain and the sea. Choose one to follow it phase by phase.","Schlachten auf gedruckten Plänen, echtem Gelände und See. Eine auswählen und Phase für Phase verfolgen.")).font(.copy).foregroundStyle(Color.quiet)
                TonePicker(tr:tr).frame(width:520).padding(.bottom,20)
                ForEach(StartData.shared?.wars ?? [],id:\.tone) { war in
                    Text(tr(war.name)).font(.story(36))
                    cards(war.ids).padding(.bottom,36)
                }
            }.padding(.horizontal,90).padding(.vertical,60)
        }.foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
            .onAppear {Music.shared.set(Music.Scene(area:"w",from:1800,to:1815))}
    }
    private func cards(_ ids:[String])->some View {
                LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:40,alignment:.top),count:3),spacing:44) {
                    ForEach(BattleInfo.all.filter { ids.contains($0.id) }) { battle in
                        NavigationLink(value:Destination.battle(battle.id)) {
                            CoverCard(image:battle.id+"-thumb.webp",kicker:tr(battle.date),title:tr(battle.name),text:[tr(battle.place),tr(battle.outcome)],toned:true)
                        }.buttonStyle(CoverButton()).accessibilityLabel(tr(battle.name))
                    }
                }.focusSection()
    }
}

struct BattleTV: View {
    @State private var model:BattleModel
    @State private var full=false
    @State private var tab=0
    @State private var stage=CGSize(width:1300,height:700)
    @State private var image:UIImage?
    @State private var pro=false
    @Environment(\.tale) private var tale
    @AppStorage("languageDE") private var de=Lang.preferred
    private var tr:Lang {Lang(de:de)}

    init(_ battle:BattleInfo,phase:Double?=nil) {_model=State(initialValue:BattleModel(battle,phase:phase))}

    var body: some View {
        Workspace(full:full || tale != nil) {
            VStack(alignment:.leading,spacing:14) {
                PageTitle(title:tr(model.info.name),note:tr(model.info.date)+" · "+tr(model.info.place),tr:tr)
                HStack(spacing:10) {
                    ForEach(Array([tr("Phases","Phasen"),model.battle?.sea==nil ? tr("Units","Truppen"):tr("Ships","Schiffe"),tr("Map","Karte"),"Info"].enumerated()),id:\.offset) { i,name in
                        Button(name) {tab=i}.buttonStyle(.tv(on:tab==i))
                    }
                }
                if let battle=model.battle {
                    switch tab {
                    case 1: UnitList(model:model,battle:battle,tr:tr)
                    case 2: BattleSettings(model:model,tr:tr,pro:$pro) {full=true}
                    case 3: BattleSources(model:model,battle:battle,tr:tr)
                    default: PhaseList(model:model,battle:battle,tr:tr)
                    }
                }else {Text(tr("Battle unavailable","Schlacht nicht verfügbar"))}
            }
        } stage: {
            Battlefield(model:model,image:image,crosshair:full && (!model.playing || model.sailing && model.scene?.follows==false),tr:tr)
                .onGeometryChange(for:CGSize.self) { $0.size } action: { stage=$0;model.stage=$0 }
                .overlay(alignment:.topTrailing) {
                    if let battle=model.battle,let i=model.selected {
                        UnitCard(model:model,battle:battle,index:i,tr:tr,interactive:!full).padding(28).padding(.top,full ? 30:0)
                    }
                }
                .overlay(alignment:.bottom) {
                    if full {
                        if model.playing || model.progress>0,let phase=model.battle?.phases[model.phase] {
                            Hint(text:tr(phase.time)+" · "+tr(phase.name))
                        }else {Hint(text:hint)}
                    }
                }
                .mapRemote(full) { model.nudge($0,$1) } select: {
                    if !model.pick(in:stage) {
                        if model.sailing {
                            if model.scene?.closest==true {model.reset()} else {model.zoom(by:1.7)}
                        }else if model.camera.target.zoom>=SheetCamera.zooms.upperBound*0.99 {model.reset()} else {model.zoom(by:1.7)}
                    }
                } hold: {model.zoom(by:1/1.7)} exit: {
                    if model.selected != nil {model.selected=nil} else {full=false}
                }
        } dock: {
            if let battle=model.battle {BattleDock(model:model,battle:battle,tr:tr)}
        }
        .onFrame(full:full,turns:model.sailing || model.camera.raised) { dt,input in
            if input.toggleFull {full.toggle()}
            model.tick(dt,input)
        }
        .onAppear {
            model.open()
            #if DEBUG
            // Checks can open a moment directly, for example with -phase 7.5 -play YES -full YES.
            let check=UserDefaults.standard
            if check.object(forKey:"phase") != nil {model.seek(check.double(forKey:"phase"))}
            if check.object(forKey:"deep") != nil {model.deep=check.bool(forKey:"deep")}
            if check.bool(forKey:"play") {model.playing=true}
            if check.bool(forKey:"full") {full=true}
            #endif
        }
        // A guided story plays the battle from one of its phases on.
        .onChange(of:tale,initial:true) { _,next in if let next,next.kind=="battle" {model.seek(next.phase ?? 0);model.playing=true} }
        .onDisappear {model.close()}
        .onChange(of:ProStore.shared.hasPro) {_,has in model.unlock(has)}
        .fullScreenCover(isPresented:$pro) {ProTV(title:model.info.name.map { $0+" · 3D" }) {pro=false}}
        .onPlayPauseCommand {model.toggle()}
        .task(id:model.battle?.image) {
            image=nil
            guard let file=model.battle?.image else {return}
            let next=await Task.detached {CollectionFiles.image(file)}.value
            if !Task.isCancelled {image=next}
        }
    }
    private var hint:String {
        if model.sailing {
            return GamePads.shared.connected ?
                tr("Right stick moves · Left stick turns · Triggers zoom · A selects a ship · Y closes","Rechter Stick bewegt · Linker Stick dreht · Trigger zoomen · A wählt ein Schiff · Y schließt"):
                tr("Arrows turn · Select a ship or go closer · Hold to go back · Play to start","Pfeile drehen · Schiff wählen oder näher heran · Halten geht zurück · Play startet")
        }
        return GamePads.shared.connected ?
            tr("Right stick moves · Left stick turns · Triggers zoom · A selects · Y closes","Rechter Stick bewegt · Linker Stick dreht · Trigger zoomen · A wählt aus · Y schließt"):
            tr("Arrows move · Select a unit or zoom in · Hold to zoom out · Play to start","Pfeile bewegen · Einheit wählen oder vergrößern · Halten verkleinert · Play startet")
    }
}

private struct Battlefield: View {
    let model:BattleModel
    let image:UIImage?
    let crosshair:Bool
    let tr:Lang
    @AppStorage(BattleTone.key) private var tone=""
    private static let badge=CGSize(width:62,height:28),mark=CGSize(width:32,height:15)
    /// Where the names of places stood in the last picture: at their place, above or below. No entry means no room.
    /// And how far from its unit each full sign stood, and when a sign shrank last.
    private final class Spots {var at:[Int:CGFloat]=[:],grown:[Int:CGVector]=[:],shrunk:[Int:Double]=[:]}
    @State private var spots=Spots()
    var body: some View {
        let colours=model.original ? BattleTone.untouched:BattleTone.named(tone)
        ZStack {
            EllipticalGradient(colors:colours.desk)
            if let battle=model.battle,model.sailing,let scene=model.scene {
                let frame=scene.frame
                SeaPicture(scene:scene,frame:frame)
                if frame>0,scene.veil>0 {Color.black.opacity(scene.veil)}
                Canvas { ctx,size in
                    if frame>0 {names(&ctx,size,battle,scene)}
                    if crosshair {drawCrosshair(&ctx,size)}
                }.accessibilityHidden(true)
            }else if let battle=model.battle,let dem=model.dem,model.landscape,let field=model.field {
                let frame=field.frame
                if field.ready {
                    FieldPicture(scene:field,image:image,frame:frame)
                    Canvas { ctx,size in
                        // The signs belong to the picture that is drawn below them.
                        if frame>0,let sight=field.sight,sight.size==size {
                            draw(&ctx,size,battle,[:],{ FieldScene.project(CGPoint(x:$0,y:$1),sight,model.camera.view,dem,battle.height) },sight)
                        }
                        if crosshair {drawCrosshair(&ctx,size)}
                    }.accessibilityHidden(true)
                }else {ProgressView()}
            }else if let battle=model.battle,let dem=model.dem {
                let view=model.camera.view,guns=model.original ? [:]:battle.guns(model.time,view)
                TerrainModel(image:image,dem:dem,camera:view,layers:TerrainLayers(
                    shade:view.pitch>0,contours:model.contours ? max(1,niceStep(dem.grid.max-dem.grid.min,12)):0,coastal:false,paper:model.original ? .plain:battle.campaign ? .battle:.plate,tone:colours),guns:guns.sorted { $0.key<$1.key }.map(\.value))
                Canvas { ctx,size in
                    func point(_ x:Double,_ y:Double)->CGPoint {view.project(x/1200,y/battle.height,in:size,on:dem)}
                    if !model.original {draw(&ctx,size,battle,guns,point)}
                    if crosshair {drawCrosshair(&ctx,size)}
                }.accessibilityHidden(true)
            }
            if image==nil,!model.sailing {ProgressView()}
        }
    }
    private func draw(_ ctx:inout GraphicsContext,_ size:CGSize,_ battle:Battle,_ guns:[Int:GunMark],_ point:(Double,Double)->CGPoint,_ sight:FieldSight?=nil) {
        let t=model.time,colors=battle.armies.map { Color(hex:$0.color) }
        if let sea=battle.sea {
            var paper=Path()
            func box(_ x:Double,_ y:Double,_ w:Double,_ h:Double) {paper.addLines([point(x,y),point(x+w,y),point(x+w,y+h),point(x,y+h)]);paper.closeSubpath()}
            box(9,9,1182,battle.height-18)
            for k in sea.keep {box(k[0],k[1],k[2],k[3])}
            // The scan multiplies its own paper with the chosen one.
            let tone=BattleTone.named(tone).paper,bare=tone.x==tone.y && tone.y==tone.z ? SIMD3<Float>(0.965,0.937,0.878):.one,c=tone*bare
            ctx.fill(paper,with:.color(Color(red:Double(c.x),green:Double(c.y),blue:Double(c.z)).opacity(min(1,abs(t-sea.printed)*3))),style:FillStyle(eoFill:true))
        }
        ground(&ctx,battle,t,colors,point)
        let wide=battle.sea?.frames != nil
        for unit in battle.troops {
            guard let a=unit.position(t-0.35),let b=unit.position(t),hypot(a.x-b.x,a.y-b.y)>(battle.sea==nil ? 20:wide ? 1:6) else {continue}
            var path=Path()
            path.move(to:point(a.x,a.y))
            // Over a wide sea the way of the last minutes bends.
            if wide {for back in [0.28,0.21,0.14,0.07] {if let p=unit.position(t-back) {path.addLine(to:point(p.x,p.y))}}}
            path.addLine(to:point(b.x,b.y))
            ctx.stroke(path,with:.color(.white.opacity(0.7)),style:StrokeStyle(lineWidth:6,dash:[9,7]))
            ctx.stroke(path,with:.color(colors[unit.army]),style:StrokeStyle(lineWidth:4,dash:[9,7]))
        }
        if model.actions {
            for fire in battle.fire where t>=fire.from && t<fire.to {
                guard let raw=battle.troops[fire.unit].position(t) else {continue}
                let end=fire.target.flatMap { battle.troops[$0].position(t) } ?? CGPoint(x:fire.x,y:fire.y),a=point(raw.x,raw.y),b=point(end.x,end.y),k=(t*4).truncatingRemainder(dividingBy:1),u=k<0 ? k+1:k
                var line=Path()
                line.move(to:a)
                // In the landscape a shot flies in a curve.
                let top=sight.map { _ in CGPoint(x:(a.x+b.x)/2,y:(a.y+b.y)/2-hypot(a.x-b.x,a.y-b.y)*0.22) }
                if let top {line.addQuadCurve(to:b,control:top)} else {line.addLine(to:b)}
                let ball=top.map { c in CGPoint(x:(1-u)*(1-u)*a.x+2*u*(1-u)*c.x+u*u*b.x,y:(1-u)*(1-u)*a.y+2*u*(1-u)*c.y+u*u*b.y) } ?? CGPoint(x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u)
                ctx.stroke(line,with:.color(Color(hex:"#5b3a00").opacity(0.8)),style:StrokeStyle(lineWidth:7,dash:[12,8]))
                ctx.stroke(line,with:.color(.gold),style:StrokeStyle(lineWidth:4,dash:[12,8]))
                ctx.fill(Path(ellipseIn:CGRect(x:ball.x-8,y:ball.y-8,width:16,height:16)),with:.color(Color(hex:"#7a2500")))
            }
            for clash in battle.clashes where t>=clash.from && t<clash.to {
                let r=25+4*sin(t*22)
                var p=point(clash.x,clash.y)
                // Above the heads of those who fight there
                if let sight {p.y-=sight.man*3.9/sight.point}
                let ring=Path(ellipseIn:CGRect(x:p.x-r,y:p.y-r,width:2*r,height:2*r))
                ctx.fill(ring,with:.color(Color(hex:"#ffcf5c").opacity(0.55)))
                ctx.stroke(ring,with:.color(Color(hex:"#c63709")),lineWidth:3)
                var swords=Path()
                for s in [-1.0,1] {
                    swords.move(to:CGPoint(x:p.x-s*12,y:p.y-12));swords.addLine(to:CGPoint(x:p.x+s*10,y:p.y+10))
                    swords.move(to:CGPoint(x:p.x+s*3,y:p.y+11));swords.addLine(to:CGPoint(x:p.x+s*11,y:p.y+3))
                }
                ctx.stroke(swords,with:.color(Color(hex:"#8f1d00")),style:StrokeStyle(lineWidth:3.5,lineCap:.round))
            }
        }
        // The room of each gun, and the place of its sign above it.
        var stands:[CGRect]=[],lifted:[Int:CGPoint]=[:]
        for (i,gun) in guns {
            guard let raw=battle.troops[i].position(t) else {continue}
            let at=point(raw.x,raw.y),l=gun.length
            stands.append(CGRect(x:at.x-l*0.52,y:at.y-l*0.5,width:l*1.04,height:l*0.84))
            lifted[i]=CGPoint(x:at.x,y:at.y-l*0.5-Self.badge.height/2-2)
        }
        if let sight {
            for (i,unit) in battle.troops.enumerated() {
                guard let raw=unit.position(t) else {continue}
                let at=point(raw.x,raw.y)
                guard at.x > -200,at.x<size.width+200,at.y > -200,at.y<size.height+300 else {continue}
                lifted[i]=CGPoint(x:at.x,y:at.y-FieldScene.tall(unit.type,sight)/sight.point-Self.badge.height/2-4)
            }
        }
        let signs=battle.sea==nil ? badges(ctx,battle,t,stands,lifted,point):[:]
        var taken=signs.values.map { $0.box.insetBy(dx:-4,dy:-3) }+stands
        for (i,place) in battle.places.enumerated() {
            let p=point(place.x,place.y)
            let label=ctx.resolve(Text(tr(place.name)).font(.system(size:19,weight:.semibold)).foregroundStyle(Color.ink)),s=label.measure(in:size)
            var box=CGRect(x:p.x-s.width/2-7,y:p.y-s.height/2-2,width:s.width+14,height:s.height+4).offsetBy(dx:0,dy:model.camera.raised ? place.drop:0)
            if battle.sea==nil {
                // A name keeps clear of the units and of other names. Where there is no room it waits until the map is zoomed.
                let was=spots.at[i],step=box.height+3
                let spot=[0,-step,step].map { $0/step }.sorted { ($0==was ? 0:1)<($1==was ? 0:1) }.first { side in
                    // It needs some room to appear, so that it does not flicker.
                    let more=side==was ? 0.0:-5,next=box.offsetBy(dx:0,dy:side*step).insetBy(dx:more,dy:more)
                    return !taken.contains { $0.intersects(next) }
                }
                spots.at[i]=spot
                guard let spot else {continue}
                box=box.offsetBy(dx:0,dy:spot*step)
                taken.append(box)
            }
            ctx.fill(Path(roundedRect:box,cornerRadius:6),with:.color(.white.opacity(0.72)))
            ctx.draw(label,at:CGPoint(x:box.midX,y:box.midY))
        }
        if battle.campaign {directions(&ctx,t,colors,point)}
        if battle.sea != nil {ships(&ctx,size,battle,t,colors,point)} else {units(&ctx,battle,t,colors,signs,lifted,point)}
    }
    private static let bows:[String:(Double,Double)]=["Three-decker":(11,3.2),"Two-decker":(9.6,2.8),"Frigate or brig":(7.4,2.1),"Gunboat or boat":(4.6,1.5),"Hulk or battery":(7.6,2.7),"Fort":(7,5),"Battleship":(12,2.7),"Battlecruiser":(13,2.4),"Aircraft carrier":(13,2.6),"Cruiser":(9,1.5),"Destroyer or torpedo boat":(6,0.95),"Ironclad":(9,2.6),"Steamer":(7,1.8),
        "Trireme":(6.6,1.1),"Great galley":(8,1.7),"Light galley":(5.4,1),"Galley":(7.4,1.1),"Flagship galley":(8.8,1.5),"Galleass":(9.2,2.2),"Galleon":(9,2.7),"Merchant ship":(7,2.4),"Light vessel":(5,1.6),"Panokseon":(6.8,2.4),"Atakebune":(7,2.2),"Sekibune":(5.6,1.4)]
    /// Ships that row show their oars.
    private static let rowers:Set=["Trireme","Great galley","Light galley","Galley","Flagship galley","Galleass","Panokseon","Atakebune","Sekibune"]
    /// Steel ships have turrets instead of masts.
    private static let turrets:[String:[Double]]=["Battleship":[0.66,0.44,-0.44,-0.66],"Battlecruiser":[0.62,0.4,-0.6],"Aircraft carrier":[],"Cruiser":[0.6,-0.62],"Destroyer or torpedo boat":[],"Ironclad":[0.3],"Steamer":[]]
    /// Ships from above with their heading, and as many names as fit, the most important first.
    /// The names of the nearest ships in 3D, the most important first.
    private func names(_ ctx:inout GraphicsContext,_ size:CGSize,_ battle:Battle,_ scene:SeaScene) {
        func weight(_ i:Int)->Double {i==model.selected ? 99:battle.troops[i].weight ?? 0}
        var boxes:[CGRect]=[]
        for i in battle.troops.indices.sorted(by:{ weight($0)==weight($1) ? $0<$1:weight($0)>weight($1) }) where model.names || i==model.selected {
            guard let place=scene.label(i,in:size),place.far<2600 || i==model.selected,size.width>0,
                  place.at.x>0,place.at.x<size.width,place.at.y>12 else {continue}
            let ship=battle.troops[i],name=Text(ship.label.map { tr($0) } ?? caption(ship)).font(.system(size:24,weight:.semibold)),s=ctx.resolve(name).measure(in:CGSize(width:400,height:50))
            let spots=[14.0,40].map { CGPoint(x:place.at.x,y:max(s.height/2,place.at.y-$0)) }
            func box(_ p:CGPoint)->CGRect {CGRect(x:p.x-s.width/2-3,y:p.y-s.height/2+3,width:s.width+6,height:s.height-6)}
            guard let spot=spots.first(where:{ p in !boxes.contains { $0.intersects(box(p)) } }) ?? (i==model.selected ? spots[0]:nil) else {continue}
            boxes.append(box(spot))
            for (dx,dy) in [(-1.5,0.0),(1.5,0),(0,-1.5),(0,1.5)] {ctx.draw(name.foregroundStyle(.black.opacity(0.5)),at:CGPoint(x:spot.x+dx,y:spot.y+dy))}
            ctx.draw(name.foregroundStyle(i==model.selected ? Color.gold:.white),at:spot)
        }
    }
    private func ships(_ ctx:inout GraphicsContext,_ size:CGSize,_ battle:Battle,_ t:Double,_ colors:[Color],_ point:(Double,Double)->CGPoint) {
        let o=point(0,0),unit=point(1200,0),k=hypot(unit.x-o.x,unit.y-o.y)/1200,yaw=model.camera.view.yaw
        // About the same size on every scale, but never longer than the room between two ships allows.
        let ink=min(1.3,max(0.5,1.8/k))*k*(battle.sea?.ink ?? 1)
        var boxes:[CGRect]=[],here:[Int:CGPoint]=[:]
        for (i,ship) in battle.troops.enumerated() {
            guard let (raw,heading)=ship.course(t),let (a,b)=Self.bows[ship.type] else {continue}
            let at=point(raw.x,raw.y),turn=(heading-90)*Double.pi/180+yaw,color=colors[ship.army],down=t>=ship.struck ?? .infinity
            guard at.x > -60,at.y > -60,at.x<size.width+60,at.y<size.height+60 else {continue}
            here[i]=at
            boxes.append(CGRect(x:at.x-(abs(cos(turn))*a+2.5)*ink,y:at.y-(abs(sin(turn))*a+2.5)*ink,width:2*(abs(cos(turn))*a+2.5)*ink,height:2*(abs(sin(turn))*a+2.5)*ink))
            var hull=Path(),masts=Path()
            if Self.rowers.contains(ship.type) {
                hull.addLines([(-1,0),(-0.8,-1),(0.6,-1),(1,0),(0.6,1),(-0.8,1)].map { CGPoint(x:a*$0.0,y:b*$0.1) })
                for x in [-0.62,-0.36,-0.1,0.16,0.42] {for side in [-1.0,1] {masts.move(to:CGPoint(x:a*x,y:side*b));masts.addLine(to:CGPoint(x:a*x,y:side*(b+1.7)))}}
            }else {
                hull.move(to:CGPoint(x:-a,y:-b*0.72))
                hull.addQuadCurve(to:CGPoint(x:a*0.35,y:-b),control:CGPoint(x:-a*0.3,y:-b*1.1));hull.addQuadCurve(to:CGPoint(x:a,y:0),control:CGPoint(x:a*0.8,y:-b*0.7))
                hull.addQuadCurve(to:CGPoint(x:a*0.35,y:b),control:CGPoint(x:a*0.8,y:b*0.7));hull.addQuadCurve(to:CGPoint(x:-a,y:b*0.72),control:CGPoint(x:-a*0.3,y:b*1.1))
            }
            hull.closeSubpath()
            if let turrets=Self.turrets[ship.type] {for x in turrets {masts.move(to:CGPoint(x:a*x-1,y:0));masts.addLine(to:CGPoint(x:a*x+1,y:0))}}
            else if !Self.rowers.contains(ship.type),ship.type != "Hulk or battery",ship.type != "Fort" {for x in [0.42,-0.05,-0.55] {masts.move(to:CGPoint(x:a*x,y:-b*1.5));masts.addLine(to:CGPoint(x:a*x,y:b*1.5))}}
            let place=CGAffineTransform(scaleX:ink,y:ink).concatenating(CGAffineTransform(rotationAngle:turn)).concatenating(CGAffineTransform(translationX:at.x,y:at.y))
            let shape=hull.applying(place)
            if i==model.selected {ctx.stroke(shape,with:.color(.gold),lineWidth:9)}
            // The deck is pale once the flag is down.
            ctx.fill(shape,with:.color(down ? Color(hex:"#f3ecd9"):color));ctx.stroke(shape,with:.color(down ? color:.white),lineWidth:down ? 2.5:1.5)
            ctx.stroke(masts.applying(place),with:.color(down ? color:.white.opacity(0.8)),lineWidth:1.5)
        }
        let order=here.keys.sorted { a,b in
            let x=(a==model.selected ? 99:battle.troops[a].weight ?? 0),y=(b==model.selected ? 99:battle.troops[b].weight ?? 0)
            return x==y ? a<b:x>y
        }
        for i in order {
            let at=here[i]!,ship=battle.troops[i],text=model.markers == .activity ? ship.label.map { tr($0) } ?? caption(ship):caption(ship)
            let name=Text(text).font(.system(size:21,weight:.semibold)),s=ctx.resolve(name).measure(in:CGSize(width:400,height:50)),gap=7*ink
            let spots=[CGPoint(x:at.x,y:at.y-gap-s.height/2),CGPoint(x:at.x,y:at.y+gap+s.height/2),CGPoint(x:at.x+gap+s.width/2,y:at.y),CGPoint(x:at.x-gap-s.width/2,y:at.y)]
            guard let spot=spots.first(where:{ p in !boxes.contains { $0.intersects(CGRect(x:p.x-s.width/2,y:p.y-s.height/2+3,width:s.width,height:s.height-6)) } }) else {continue}
            boxes.append(CGRect(x:spot.x-s.width/2,y:spot.y-s.height/2+3,width:s.width,height:s.height-6))
            for (dx,dy) in [(-2.0,0.0),(2,0),(0,-2),(0,2)] {ctx.draw(name.foregroundStyle(.white.opacity(0.85)),at:CGPoint(x:spot.x+dx,y:spot.y+dy))}
            ctx.draw(name.foregroundStyle(Color(hex:"#1d2b2f")),at:spot)
        }
    }
    /// The approach before Waterloo and the pursuit after it lead off the plan.
    /// Areas of the same army overlap without getting darker.
    private func ground(_ ctx:inout GraphicsContext,_ battle:Battle,_ t:Double,_ colors:[Color],_ point:(Double,Double)->CGPoint) {
        for army in battle.armies.indices {
            var areas:[Path]=[]
            for held in battle.held where held.army==army {
                let corners=held.outline(t).map { point($0.x,$0.y) }
                guard let last=corners.last,let first=corners.first else {continue}
                var path=Path()
                path.move(to:CGPoint(x:(last.x+first.x)/2,y:(last.y+first.y)/2))
                for (i,p) in corners.enumerated() {
                    let q=corners[(i+1)%corners.count]
                    path.addQuadCurve(to:CGPoint(x:(p.x+q.x)/2,y:(p.y+q.y)/2),control:p)
                }
                path.closeSubpath()
                areas.append(path)
            }
            if areas.isEmpty {continue}
            var pale=ctx
            pale.opacity=0.3
            pale.drawLayer { layer in
                for area in areas {
                    layer.fill(area,with:.color(colors[army]))
                    layer.stroke(area,with:.color(colors[army]),lineWidth:3)
                }
            }
        }
    }
    private func directions(_ ctx:inout GraphicsContext,_ t:Double,_ colors:[Color],_ point:(Double,Double)->CGPoint) {
        guard t<0 || t>13 else {return}
        let names=t<0 ? [tr("Genappe road","Straße nach Genappe"),tr("Wavre approach","Aus Wavre")]:[tr("French retreat","Französischer Rückzug"),tr("Prussian pursuit","Preußische Verfolgung")]
        for i in 0..<2 {
            let x=t<0 ? (i==1 ? 1080-(t+2)*45:562):(i==1 ? 640.0:524)
            let y=t<0 ? (i==1 ? 350:600-(t+2)*45):440+(t-13)*79-Double(i)*47
            let from=point(x,y),to=t<0 ? (i==1 ? point(x-10,y):point(x,y-10)):point(x,y+10)
            var arrow=Path()
            arrow.move(to:CGPoint(x:34,y:0))
            for (a,b) in [(6.0,-18.0),(6,-8),(-32,-8),(-32,8),(6,8),(6,18)] {arrow.addLine(to:CGPoint(x:a,y:b))}
            arrow.closeSubpath()
            let angle=atan2(to.y-from.y,to.x-from.x)
            let placed=arrow.applying(CGAffineTransform(rotationAngle:angle).concatenating(CGAffineTransform(translationX:from.x,y:from.y)))
            ctx.fill(placed,with:.color(colors[i+1]));ctx.stroke(placed,with:.color(.white),lineWidth:2)
            let label=ctx.resolve(Text(names[i]).font(.system(size:20,weight:.semibold)).foregroundStyle(colors[i+1])),s=label.measure(in:CGSize(width:500,height:60))
            let box=CGRect(x:from.x-s.width/2-8,y:from.y-62,width:s.width+16,height:s.height+4)
            ctx.fill(Path(roundedRect:box,cornerRadius:6),with:.color(.white.opacity(0.88)))
            ctx.draw(label,at:CGPoint(x:box.midX,y:box.midY))
        }
    }
    /// A unit on the map. A small sign is a plain mark without the code of the unit.
    private struct Sign {var box:CGRect,small=false}
    private static func around(_ columns:Int,_ rows:Int,_ w:Double,_ h:Double)->[CGVector] {
        (-rows...rows).flatMap { y in (-columns...columns).map { CGVector(dx:Double($0)*w,dy:Double(y)*h) } }.sorted { hypot($0.dx,$0.dy)<hypot($1.dx,$1.dy) }
    }
    private static let nudges=around(3,6,18,9),near=around(2,4,32,16).filter { hypot($0.dx,$0.dy)<68 }
    /// In 3D every unit has a small mark at its place. It grows to the full sign where that covers no other unit, the
    /// strongest units first, so zooming in names more and more of them. As placeSigns() in src/waterloo.js.
    private func crowd(_ battle:Battle,_ t:Double,_ at:[Int:CGPoint],_ wide:[Int:Double],_ stands:[CGRect])->[Int:Sign] {
        var signs:[Int:Sign]=[:]
        func box(_ i:Int,_ by:CGVector,_ size:CGSize)->CGRect {CGRect(x:at[i]!.x+by.dx-size.width/2,y:at[i]!.y+by.dy-size.height/2,width:size.width,height:size.height)}
        func hit(_ box:CGRect,_ gap:Double,_ own:Int)->Bool {
            let more=box.insetBy(dx:-gap,dy:-gap)
            return stands.contains { $0.intersects(more) } || signs.contains { $0.key != own && $0.value.box.intersects(more) }
        }
        let order=at.keys.sorted()
        for i in order {
            let spot=Self.nudges.first { !hit(box(i,$0,Self.mark),1.5,i) } ?? .zero
            signs[i]=Sign(box:box(i,spot,Self.mark),small:true)
        }
        func rank(_ i:Int)->(Int,Int,Int) {(i==model.selected ? 1:0,spots.grown[i]==nil ? 0:1,battle.troops[i].strength ?? 0)}
        for i in order.sorted(by:{ rank($0) != rank($1) ? rank($0)>rank($1):$0<$1 }) {
            let was=spots.grown[i],size=CGSize(width:wide[i]!,height:Self.badge.height)
            func free(_ by:CGVector)->Bool {
                // Long labels, such as the names of the commanders, only move up and down.
                (model.markers == .activity || by.dx==0) && !hit(box(i,by,size),by==was ? 0:model.playing && was==nil ? 10:6,i)
            }
            // While the battle plays, a sign that has shrunk rests for a while and then needs more room to grow, so that it does not flicker.
            let rests=model.playing && was==nil && abs(t-(spots.shrunk[i] ?? -9))<0.4
            let spot=was.flatMap { free($0) ? $0:nil } ?? (rests ? nil:Self.near.first(where:free)) ?? (i==model.selected ? .zero:nil)
            if was != nil,spot==nil {spots.shrunk[i]=t}
            spots.grown[i]=spot
            if let spot {signs[i]=Sign(box:box(i,spot,size))}
        }
        return signs
    }
    /// Where the signs of the units stand.
    private func badges(_ ctx:GraphicsContext,_ battle:Battle,_ t:Double,_ stands:[CGRect],_ lifted:[Int:CGPoint],_ point:(Double,Double)->CGPoint)->[Int:Sign] {
        var boxes:[CGRect]=[],placed:[Int:Sign]=[:],spread:[Int:CGPoint]=[:],wide:[Int:Double]=[:]
        let flags=model.markers == .activity
        for (i,unit) in battle.troops.enumerated() {
            guard let raw=unit.position(t) else {continue}
            if model.landscape,lifted[i]==nil {continue}
            let at=point(raw.x,raw.y),label=ctx.resolve(Text(caption(unit)).font(.system(size:18,weight:.bold)))
            let glyph=flags && (unit.type != "Infantry" || unit.inSquare(t))
            let w=max(Self.badge.width,label.measure(in:CGSize(width:400,height:50)).width+(glyph ? 42:20)),h=Self.badge.height
            if model.camera.raised {spread[i]=lifted[i] ?? at;wide[i]=w;continue}
            // Keep the unit anchored. Move only overlapping badges and draw a leader back to the position.
            var box=CGRect(x:at.x-w/2,y:at.y-h/2,width:w,height:h)
            search: for n in 0..<battle.troops.count*2 {
                let dy=Double(n%2==1 ? 1:-1)*Double((n+1)/2)*(h+3)
                for dx in flags ? [0,-w-3,w+3]:[0] {
                    let next=CGRect(x:at.x-w/2+dx,y:at.y-h/2+dy,width:w,height:h)
                    if !boxes.contains(where:{ $0.intersects(next.insetBy(dx:-1,dy:-1)) }) {box=next;break search}
                }
            }
            boxes.append(box);placed[i]=Sign(box:box)
        }
        return model.camera.raised ? crowd(battle,t,spread,wide,stands):placed
    }
    private func units(_ ctx:inout GraphicsContext,_ battle:Battle,_ t:Double,_ colors:[Color],_ signs:[Int:Sign],_ lifted:[Int:CGPoint],_ point:(Double,Double)->CGPoint) {
        let flags=model.markers == .activity
        // The lines back to the positions go below all signs.
        for (i,sign) in signs.sorted(by:{ $0.key<$1.key }) {
            let box=sign.box
            guard let raw=battle.troops[i].position(t) else {continue}
            let at=lifted[i] ?? point(raw.x,raw.y),color=colors[battle.troops[i].army]
            if box.midX != at.x || box.midY != at.y {
                var line=Path()
                line.move(to:at);line.addLine(to:CGPoint(x:box.midX,y:box.midY))
                ctx.stroke(line,with:.color(color),lineWidth:3)
                ctx.fill(Path(ellipseIn:CGRect(x:at.x-5,y:at.y-5,width:10,height:10)),with:.color(color))
            }
        }
        for (i,unit) in battle.troops.enumerated() {
            guard let raw=unit.position(t),let sign=signs[i] else {continue}
            let box=sign.box
            let at=point(raw.x,raw.y),color=colors[unit.army],active=i==model.selected
            let label=ctx.resolve(Text(caption(unit)).font(.system(size:18,weight:.bold)).foregroundStyle(.white))
            let glyph=(flags || sign.small) && (unit.type != "Infantry" || unit.inSquare(t))
            let shape=Path(roundedRect:box,cornerRadius:4)
            if active {ctx.fill(Path(roundedRect:box.insetBy(dx:-6,dy:-6),cornerRadius:9),with:.color(.gold))}
            ctx.fill(shape,with:.color(color))
            ctx.stroke(shape,with:.color(.white),lineWidth:sign.small ? 1.5:2)
            if sign.small {
                if glyph {
                    ctx.drawLayer { layer in
                        layer.translateBy(x:box.midX,y:box.midY);layer.scaleBy(x:0.6,y:0.6)
                        insigniaMark(&layer,unit.inSquare(t) ? "Square":unit.type,.zero)
                    }
                }
            }else if glyph {insignia(&ctx,unit.inSquare(t) ? "Square":unit.type,CGPoint(x:box.minX+17,y:box.midY))}
            if !sign.small {ctx.draw(label,at:CGPoint(x:box.midX+(glyph ? 12:0),y:box.midY))}
            guard flags else {continue}
            let state=battle.activity(i,t)
            if !sign.small,let next=state.moving {
                let to=point(next.x,next.y)
                let arrow=Path { $0.addLines([CGPoint(x:14,y:0),CGPoint(x:-9,y:-9),CGPoint(x:-5,y:0),CGPoint(x:-9,y:9)]);$0.closeSubpath() }
                    .applying(CGAffineTransform(rotationAngle:atan2(to.y-at.y,to.x-at.x)).concatenating(CGAffineTransform(translationX:box.maxX,y:box.minY-3)))
                ctx.fill(arrow,with:.color(Color(hex:"#163d39")));ctx.stroke(arrow,with:.color(.white),lineWidth:1.5)
            }
            if state.fight != nil || state.firing {
                let wide=sign.small ? 10.0:15,dot=Path(ellipseIn:CGRect(x:box.minX-wide/2,y:box.minY-wide/2,width:wide,height:wide))
                ctx.fill(dot,with:.color(state.fight != nil ? Color(hex:"#c63709"):.gold));ctx.stroke(dot,with:.color(.white),lineWidth:sign.small ? 1.5:2)
            }
        }
    }
    private func insignia(_ ctx:inout GraphicsContext,_ type:String,_ p:CGPoint) {insigniaMark(&ctx,type,p)}
    private func caption(_ unit:Battle.Troop)->String {
        switch model.markers {
        case .activity: unit.code
        case .commanders: BattleText.surname(unit.track==nil ? tr(unit.leader):tr(unit.leader).components(separatedBy:" · ").last ?? "")
        case .troops: unit.strength.map(tr.number) ?? "—"
        case .losses: unit.loss.map(tr.number) ?? unit.lossText.map { tr($0) } ?? "—"
        }
    }
}

private func insigniaMark(_ ctx:inout GraphicsContext,_ type:String,_ p:CGPoint) {
    var path=Path()
    switch type {
    case "Cavalry": path.move(to:CGPoint(x:p.x-9,y:p.y+8));path.addLine(to:CGPoint(x:p.x+9,y:p.y-8))
    case "Archers":
        path.move(to:CGPoint(x:p.x-4,y:p.y-9));path.addQuadCurve(to:CGPoint(x:p.x-4,y:p.y+9),control:CGPoint(x:p.x+11,y:p.y))
        path.move(to:CGPoint(x:p.x-10,y:p.y));path.addLine(to:CGPoint(x:p.x+10,y:p.y))
    case "Square": path.addRect(CGRect(x:p.x-7,y:p.y-7,width:14,height:14))
    case "Artillery":
        path.move(to:CGPoint(x:p.x-11,y:p.y-2));path.addLine(to:CGPoint(x:p.x+10,y:p.y-2))
        for x in [-6.0,5] {path.addEllipse(in:CGRect(x:p.x+x-3.5,y:p.y,width:7,height:7))}
    case "Airborne":
        path.move(to:CGPoint(x:p.x-10,y:p.y-1));path.addQuadCurve(to:CGPoint(x:p.x+10,y:p.y-1),control:CGPoint(x:p.x,y:p.y-16));path.closeSubpath()
        path.move(to:CGPoint(x:p.x-10,y:p.y-1));path.addLine(to:CGPoint(x:p.x,y:p.y+9));path.addLine(to:CGPoint(x:p.x+10,y:p.y-1))
    case "Armour": path.addRoundedRect(in:CGRect(x:p.x-11,y:p.y-6,width:22,height:12),cornerSize:CGSize(width:6,height:6))
    case "Ships":
        path.move(to:CGPoint(x:p.x-12,y:p.y+1));path.addLine(to:CGPoint(x:p.x+12,y:p.y+1));path.addLine(to:CGPoint(x:p.x+7,y:p.y+8));path.addLine(to:CGPoint(x:p.x-7,y:p.y+8));path.closeSubpath()
        path.move(to:CGPoint(x:p.x,y:p.y+1));path.addLine(to:CGPoint(x:p.x,y:p.y-9))
    default: return
    }
    ctx.stroke(path,with:.color(.white),lineWidth:2.4)
}

private enum BattleText {
    static func surname(_ leader:String)->String {
        let name=leader.components(separatedBy:" · ")[0].components(separatedBy:" (")[0]
        return name.replacing(/^(Gen |General |Lt Col |Oberstleutnant |Prince (of )?|Major |Marshal |Archduke |Grand Duke |Crown Prince |Marschall |Fürst |Erzherzog |Großfürst |Kronprinz |Erbprinz (von )?)/,with:"")
    }
}

// Panels ------------------------------------------------------------------------

private struct PhaseList: View {
    let model:BattleModel
    let battle:Battle
    let tr:Lang
    /// Battles of several days have times with dates, which need a line of their own.
    private var dated:Bool {battle.phases.contains { tr($0.time).count>8 }}
    private var layout:AnyLayout {dated ? AnyLayout(VStackLayout(alignment:.leading,spacing:2)):AnyLayout(HStackLayout(alignment:.firstTextBaseline,spacing:16))}
    var body: some View {
        ScrollViewReader { proxy in
            ScrollView {
                LazyVStack(alignment:.leading,spacing:6) {
                    Text(tr("Approximate times","Ungefähre Zeiten")).font(.small).foregroundStyle(Color.quiet)
                    ForEach(battle.phases.indices,id:\.self) { i in
                        Button {model.seek(Double(i))} label: {
                            layout {
                                Text(tr(battle.phases[i].time)).font(.small).monospacedDigit().frame(width:dated ? nil:92,alignment:.leading).opacity(0.75)
                                Text(tr(battle.phases[i].name))
                            }.frame(maxWidth:.infinity,alignment:.leading)
                        }.buttonStyle(.tv(.row,on:model.phase==i)).id(i)
                    }
                }.padding(.vertical,8).padding(.horizontal,14).padding(.bottom,60)
            }.padding(.horizontal,-14)
            .onChange(of:model.phase) { _,i in withAnimation {proxy.scrollTo(i,anchor:.center)} }
        }
    }
}

private struct UnitList: View {
    let model:BattleModel
    let battle:Battle
    let tr:Lang
    var body: some View {
        ScrollView {
            LazyVStack(alignment:.leading,spacing:6) {
                ForEach(battle.armies.indices,id:\.self) { a in
                    Heading(text:tr(battle.armies[a].name))
                    ForEach(battle.troops.indices.filter { battle.troops[$0].army==a },id:\.self) { i in
                        let unit=battle.troops[i]
                        Button {model.select(model.selected==i ? nil:i)} label: {
                            HStack(spacing:14) {
                                Text(unit.code).font(.system(size:19,weight:.bold)).foregroundStyle(.white).frame(width:66,height:32)
                                    .background(Color(hex:battle.armies[a].color),in:RoundedRectangle(cornerRadius:4))
                                    .overlay {RoundedRectangle(cornerRadius:4).strokeBorder(.white,lineWidth:1.5)}
                                Text(tr(unit.name))
                                Spacer(minLength:0)
                            }
                        }.buttonStyle(.tv(.row,on:model.selected==i))
                    }
                }
            }.padding(.vertical,8).padding(.horizontal,14).padding(.bottom,60)
        }.padding(.horizontal,-14)
    }
}

/// What the camera shows in a 3D sea battle, with names and sounds.
private struct SeaSettings: View {
    @Bindable var model:BattleModel
    let scene:SeaScene
    let tr:Lang
    @State private var view = -2
    var body: some View {
        Choice(title:tr("Camera","Kamera"),value:Binding(get:{scene.follows ? -1:view},set:{ i in
            view=i
            guard i>=0 else {return scene.follow()}
            scene.look(scene.plan.views[i])
            model.selected=scene.plan.views[i].ship
        }),options:[(-1,tr("Follow the battle","Der Schlacht folgen"))]+scene.plan.views.enumerated().map { i,v in
            (i,v.name.map { tr($0) } ?? v.ship.flatMap { model.battle?.troops[$0].name }.map { tr($0) } ?? "")
        }+(scene.follows || view>=0 ? []:[(-2,tr("Free view","Freie Ansicht"))]))
        Switch(title:tr("Ship names","Schiffsnamen"),on:$model.names)
    }
}
private struct BattleSettings: View {
    @Bindable var model:BattleModel
    let tr:Lang
    @Binding var pro:Bool
    let start:()->Void
    @AppStorage("languageDE") private var de=Lang.preferred
    var body: some View {
        ScrollView {
            VStack(alignment:.leading,spacing:12) {
                Button(action:start) {Label(tr("Full screen","Vollbild"),systemImage:"arrow.up.left.and.arrow.down.right")}.buttonStyle(.tv)
                Choice(title:tr("Battle","Schlacht"),value:Binding(get:{model.info.id},set:{ id in model.open(BattleInfo.all.first { $0.id==id }) }),
                       options:BattleInfo.all.map { ($0.id,$0.yearText(tr)+" · "+tr($0.name)) })
                if !ProStore.shared.hasPro {
                    Button {pro=true} label: {Label {HStack(spacing:12) {Text(tr("Show in 3D","In 3D zeigen"));ProMark()}} icon: {Image(systemName:"rotate.3d")}}.buttonStyle(.tv)
                }else if model.battle?.sea==nil {
                    Choice(title:tr("View","Ansicht"),value:Binding(get:{model.ground},set:{model.show($0)}),options:[(.land,tr("Landscape","Landschaft")),(.terrain,tr("3D terrain","3D-Gelände")),(.plan,tr("2D map","2D-Karte"))])
                    if model.landscape {Switch(title:tr("Models","Modelle"),on:$model.models)}
                }
                if ProStore.shared.hasPro,let scene=model.scene {
                    Choice(title:tr("View","Ansicht"),value:$model.deep,options:[(true,tr("3D sea","3D-See")),(false,tr("2D map","2D-Karte"))])
                    if model.deep {SeaSettings(model:model,scene:scene,tr:tr)}
                }
                Switch(title:model.battle?.sea==nil ? tr("Sound of the guns","Geschützdonner"):tr("Sea and guns","See und Geschütze"),on:Binding(get:{GunSound.shared.on},set:{ _ in GunSound.shared.toggle() }))
                if !model.sailing {
                TonePicker(tr:tr)
                Choice(title:tr("Markers","Symbole"),value:$model.markers,options:[
                    (.activity,tr("Activity","Aktivität")),(.commanders,tr("Commanders","Befehlshaber")),(.troops,model.battle?.sea==nil ? tr("Troops","Truppenstärke"):model.battle?.sea?.men==true ? tr("Men","Männer"):tr("Guns","Geschütze")),(.losses,tr("Casualties","Verluste"))])
                if let note {Text(note).font(.small).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)}
                if model.battle?.sea==nil {Choice(title:tr("Relief","Überhöhung"),value:$model.gain,options:[1,4,8,12,16].map { (Double($0),"\($0)×") }).disabled(!model.camera.raised)}
                if model.battle?.sea==nil {Switch(title:tr("Contours","Höhenlinien"),on:$model.contours)}
                Switch(title:tr("Battle actions","Kampfhandlungen"),on:$model.actions)
                if !model.landscape {Switch(title:tr("Original map","Originalkarte"),on:$model.original)}
                }
                HStack(spacing:12) {
                    IconButton(title:tr("Zoom in","Vergrößern"),icon:"plus") {model.zoom(by:1.5)}
                    IconButton(title:tr("Zoom out","Verkleinern"),icon:"minus") {model.zoom(by:1/1.5)}
                    IconButton(title:tr("Turn left","Nach links drehen"),icon:"rotate.left") {if model.sailing {model.nudge(-1.5,0)} else {model.camera.turn(by:-Double.pi/8)}}.disabled(!model.sailing && !model.camera.raised)
                    IconButton(title:tr("Turn right","Nach rechts drehen"),icon:"rotate.right") {if model.sailing {model.nudge(1.5,0)} else {model.camera.turn(by:Double.pi/8)}}.disabled(!model.sailing && !model.camera.raised)
                    IconButton(title:tr("Reset view","Ansicht zurücksetzen"),icon:"arrow.counterclockwise") {model.reset()}
                }.padding(.top,6)
                Heading(text:tr("Language","Sprache"))
                Button(de ? "English":"Deutsch") {de.toggle()}.buttonStyle(.tv)
            }.padding(.vertical,8).padding(.horizontal,14).padding(.bottom,60)
        }.padding(.horizontal,-14)
    }
    private var note:String? {
        switch model.markers {
        case .activity: nil
        case .commanders: tr("Initial command or assault leader","Anfänglicher Befehlshaber oder Angriffsleiter")
        case .troops: model.battle.map { tr($0.notes.strength) }
        case .losses: model.battle.map { tr($0.notes.loss) }
        }
    }
}

private struct BattleSources: View {
    let model:BattleModel
    let battle:Battle
    let tr:Lang
    var body: some View {
        ScrollView {
            VStack(alignment:.leading,spacing:8) {
                Reading {
                    Text(tr("Map legend","Legende")).font(.label)
                    ForEach(battle.armies.indices,id:\.self) { i in
                        HStack(spacing:12) {
                            RoundedRectangle(cornerRadius:4).fill(Color(hex:battle.armies[i].color)).frame(width:46,height:24)
                            Text(tr(battle.armies[i].name)+(battle.armies[i].command.map { " · "+tr($0) } ?? ""))
                        }
                    }
                    if battle.sea != nil {if battle.troops.contains(where:{ $0.struck != nil }) {Text(tr("A pale deck means that the flag is struck.","Ein helles Deck bedeutet: Flagge gestrichen."))}}
                    else {ForEach([("Cavalry",["Cavalry","Kavallerie"]),("Artillery",["Artillery","Artillerie"]),("Square",["Square","Karree"]),("Archers",["Archers","Bogenschützen"]),("Airborne",["Airborne","Luftlandetruppen"]),("Armour",["Armour","Panzer"]),("Ships",["Ships","Schiffe"])].filter { kind in ["Cavalry","Artillery","Square"].contains(kind.0) || battle.troops.contains { $0.type==kind.0 } },id:\.0) { type,name in
                        HStack(spacing:12) {
                            Canvas { ctx,size in insigniaMark(&ctx,type,CGPoint(x:size.width/2,y:size.height/2)) }.frame(width:46,height:24).background(Color.night,in:RoundedRectangle(cornerRadius:4))
                            Text(tr(name))
                        }
                    }
                    if !battle.held.isEmpty {Text(tr("Pale area · ground held","Blasse Fläche · gehaltenes Gebiet"))}
                    Text(tr("Arrow · moving    Red dot · engaging    Gold dot · firing    Crossed swords · fighting","Pfeil · bewegt sich    Roter Punkt · im Gefecht    Goldener Punkt · feuert    Schwerter · Kampf"))}
                }
                if !battle.totals.isEmpty {
                    Reading {
                        Text(tr("Forces and losses","Stärken und Verluste")).font(.label)
                        ForEach(battle.totals.indices,id:\.self) { i in
                            VStack(alignment:.leading,spacing:2) {
                                Text(tr(battle.totals[i][0])).fontWeight(.semibold).foregroundStyle(Color(hex:battle.armies[i].color))
                                Text(tr("Strength","Stärke")+" · "+tr(battle.totals[i][1]))
                                Text(tr("Losses","Verluste")+" · "+tr(battle.totals[i][2]))
                            }.padding(.top,4)
                        }
                    }
                }
                ForEach(battle.sources.indices,id:\.self) { i in Reading {Text(tr(battle.sources[i]))} }
            }.padding(.vertical,8).padding(.horizontal,14).padding(.bottom,60)
        }.padding(.horizontal,-14)
    }
}

private struct UnitCard: View {
    let model:BattleModel
    let battle:Battle
    let index:Int
    let tr:Lang
    let interactive:Bool
    @Environment(Pages.self) private var pages
    var body: some View {
        let unit=battle.troops[index],army=battle.armies[unit.army],color=Color(hex:army.color),t=model.time
        let state=battle.activity(index,t)
        let doing=[t>=unit.struck ?? .infinity ? tr("Flag struck","Flagge gestrichen"):nil,state.moving != nil ? tr("Moving","In Bewegung"):nil,
                   state.fight.map { tr("Engaging","Im Gefecht")+" · "+tr($0.name) } ?? (state.firing ? tr("Firing","Feuert"):nil)].compactMap { $0 }
        Card(tone:color) {
            Text(tr(army.name)+" · "+(unit.inSquare(t) ? tr("Square","Karree"):tr(unit.kind))).font(.caption24).foregroundStyle(color)
            Text(unit.code+" · "+tr(unit.name)).font(.story(34)).fixedSize(horizontal:false,vertical:true)
            Text(tr(unit.leader)).font(.copy)
            Text(unit.position(t)==nil ? tr("Not on the map in this phase","In dieser Phase nicht auf der Karte"):doing.isEmpty ? tr("Holding","Hält Position"):doing.joined(separator:" · ")).font(.label).foregroundStyle(Color.accent)
            VStack(alignment:.leading,spacing:4) {
                if let scope=unit.scope {Text(tr(scope))}
                Text((battle.campaign ? tr("Campaign strength","Feldzugsstärke"):battle.sea==nil ? tr("Strength","Stärke"):battle.sea?.men==true ? tr("Men on board","Männer an Bord"):tr("Guns","Geschütze"))+" "+(unit.strength.map(tr.number) ?? "—"))
                Text((battle.campaign ? (unit.army==2 ? tr("Losses on 18 June","Verluste am 18. Juni"):tr("Campaign losses","Feldzugsverluste")):tr("Losses","Verluste"))+" "+(unit.loss.map(tr.number) ?? unit.lossText.map { tr($0) } ?? "—"))
                if let losses=unit.losses,losses.count==3 {
                    Text("\(tr.number(losses[0])) \(tr("killed","gefallen")) · \(tr.number(losses[1])) \(tr("wounded","verwundet")) · \(tr.number(losses[2])) \(tr("missing","vermisst"))")
                }
                if let losses=unit.losses,losses.count==2 {Text("\(tr.number(losses[0])) \(tr("killed","gefallen")) · \(tr.number(losses[1])) \(tr("wounded","verwundet"))")}
                if let fate=unit.fate {Text(tr(fate))}
                if let command=army.command {Text((battle.sea==nil ? tr("Army command","Oberbefehl"):tr("Fleet command","Flottenführung"))+" · "+tr(command))}
                if !unit.areas.isEmpty {Text(tr("Actions","Einsätze")+" · "+unit.areas.map { tr($0) }.joined(separator:" / "))}
            }.font(.small).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)
            if interactive {
                HStack {
                    if battle.sea != nil,let ship=ShipData.shared?.ship(named:unit.name[0],in:model.info.id) {
                        Button {pages.open(.ships(.init(ship:ship.id)))} label: {Label(tr("About the ship","Zum Schiff"),systemImage:"sailboat")}.buttonStyle(.tv).accessibilityIdentifier("aboutShip")
                    }
                    Spacer()
                    IconButton(title:tr("Close","Schließen"),icon:"xmark") {model.selected=nil}
                }
            }
        }.frame(width:500).focusSection()
    }
}

private struct BattleDock: View {
    @Bindable var model:BattleModel
    let battle:Battle
    let tr:Lang
    var body: some View {
        let phase=battle.phases[model.phase]
        VStack(alignment:.leading,spacing:14) {
            HStack(spacing:14) {
                IconButton(title:tr("Previous phase","Vorherige Phase"),icon:"backward.end.fill") {model.step(-1)}
                Button {model.toggle()} label: {Image(systemName:model.playing ? "pause.fill":model.progress>=model.end ? "arrow.counterclockwise":"play.fill").frame(width:44)}
                    .buttonStyle(.tv(.prominent)).accessibilityLabel(model.playing ? "Pause":tr("Play","Abspielen"))
                IconButton(title:tr("Next phase","Nächste Phase"),icon:"forward.end.fill") {model.step(1)}
                ProgressView(value:model.progress,total:max(1,model.end)).tint(.accent)
                Text("\(model.phase+1) / \(battle.phases.count)").font(.small).monospacedDigit()
                Choice(title:tr("Speed","Tempo"),value:$model.speed,options:[(0.5,"½×"),(1,"1×"),(2,"2×"),(4,"4×")]).frame(width:220)
            }
            VStack(alignment:.leading,spacing:8) {
                Text(tr(phase.time)+" · "+tr(phase.name)).font(.story(32)).lineLimit(1).minimumScaleFactor(0.7)
                Text(tr(phase.note)).font(.copy).lineLimit(3).minimumScaleFactor(0.8)
            }.frame(height:142,alignment:.top)
        }
    }
}
