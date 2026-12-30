import SwiftUI
import simd

/// Which two models the comparison begins with. Links such as #compare?a=iowa&b=titanic.
struct CompareStart: Hashable {
    var a,b:String?
    init(a:String?=nil,b:String?=nil) {self.a=a;self.b=b}
    init?(link:String) {
        guard link=="#compare" || link.hasPrefix("#compare?") else {return nil}
        let asked=URLComponents(string:"?"+(link.split(separator:"?").dropFirst().first ?? ""))?.queryItems ?? []
        self.init(a:asked.first { $0.name=="a" }?.value,b:asked.first { $0.name=="b" }?.value)
    }
}

/// The published sizes of all models, packed by scripts/tv-models.mjs from src/compareData.js.
struct CompareData: Decodable, Sendable {
    struct Group:Decodable,Sendable,Identifiable {let id:String;let name:[String]}
    struct Size:Decodable,Sendable {
        /// Nothing stands for a ship.
        let g:String?
        /// Length, width and height in metres, where they were published.
        let s:[Double?]
        /// 1: the length lies between the perpendiculars. 2: the size is estimated.
        let n:Int?
    }
    /// A rocket or a spacecraft, which the register does not have.
    struct Space:Decodable,Sendable {let id:String;let name:[String];let kind:String;let type:[String];let picture:String;let note:[String]?;let source:String?}
    let groups:[Group]
    let pairs:[[String]]
    let sizes:[String:Size]
    let space:[Space]
    static let shared:CompareData?=CollectionFiles.read("compare")
}

struct CompareItem: Identifiable, Sendable, Equatable {
    let id,group,kind,picture:String
    let name,type:[String]
    let year:Int?
    let size:[Double?]
    var between=false,rough=false,known=false
    var note:[String]?
    var source:String?
    /// The ship of the register, or nothing for a rocket or a spacecraft.
    var ship:ShipData.Ship?
    static func ==(a:CompareItem,b:CompareItem)->Bool {a.id==b.id}
    var night:Bool {group=="space"}
    @MainActor var route:Destination {
        if ship != nil {return .ships(.init(ship:id))}
        var start=ModelsStart()
        start.space=id
        return .models(start)
    }
    @MainActor func stand()->ShipStand? {
        guard let ship else {return ShipStand(land:id)}
        return ship.land==true ? ShipStand(land:id):ShipStand(ship.own==true ? "own-"+id:ship.model)
    }
    func about(_ tr:Lang)->String {[tr(type),year.map { ArtData.year($0,nil,tr) }].compactMap { $0 }.filter { !$0.isEmpty }.joined(separator:" · ")}
}

/// One measure in metres: whether it was published, and that of the model where it differs. As measuresOf() of src/compareData.js.
struct CompareMeasure {
    let metres:Double
    let sure:Bool
    var model:Double?
    static func all(_ item:CompareItem,_ box:[Double])->[CompareMeasure?] {
        (0..<3).map { k in
            // Soldiers take up as much room as their arms do, so only their height is told.
            if item.group=="units",k != 2 {return nil}
            guard let given=item.size[k],given>0 else {return CompareMeasure(metres:box[k],sure:k==2 && item.kind=="launcher")}
            return CompareMeasure(metres:given,sure:!item.rough,model:abs(box[k]/given-1)>0.05 ? box[k]:nil)
        }
    }
    static func text(_ m:Double,_ tr:Lang)->String {number(m,m<10 ? 2:1,tr)+" m"}
    static func number(_ v:Double,_ digits:Int,_ tr:Lang)->String {
        v.formatted(.number.precision(.fractionLength(0...digits)).locale(Locale(identifier:tr.de ? "de":"en")))
    }
}

/// Two models at one scale: which they are, how they are seen, and where each stands in its half of the picture.
@MainActor @Observable final class CompareStage {
    enum Look:String,CaseIterable {
        case over,side,above,front
        var name:[String] {switch self {case .over: ["Overview","Übersicht"];case .side: ["Side","Seite"];case .above: ["Above","Oben"];case .front: ["Front","Vorn"]}}
        var angle:Double {self == .over ? 28:self == .front ? 90:0}
        var height:Double {self == .over ? 16:self == .above ? 89.9:self == .side ? 3:4}
    }
    /// A model in its half of the picture.
    struct Half {
        let item:CompareItem
        let stand:ShipStand
        /// Metres for one unit of the model, and its true measures.
        let stretch:SIMD3<Double>
        let box:[Double]
        /// The corners of the model with its stand, in metres.
        let low,high:SIMD3<Double>
        /// Where a person of 1.75 m stands beside it, in shares of the picture, and how tall in points.
        var person=CGPoint.zero,tall=0.0
        var middle:SIMD3<Double> {(low+high)/2}
        /// Half of the room it needs across and up, from one angle or all the way round.
        func reach(_ a:Double,_ e:Double,round:Bool)->SIMD2<Double> {
            let h=(high-low)/2,r=(h.x*h.x+h.z*h.z).squareRoot()
            return round ? SIMD2(r,abs(h.y*cos(e))+r*sin(e)):SIMD2(abs(h.x*cos(a))+abs(h.z*sin(a)),h.y*cos(e)+(abs(h.x*sin(a))+abs(h.z*cos(a)))*sin(e))
        }
    }
    private(set) var pair:[CompareItem]=[]
    private(set) var halves:[Half]=[]
    private(set) var busy=true
    private(set) var failed=false
    /// The view that was chosen, until the models are turned.
    private(set) var look:Look?=Look.over
    /// One above the other, and the share of the first.
    private(set) var stacked=true
    private(set) var share=0.5
    /// Points of one metre.
    private(set) var metre=1.0
    @ObservationIgnored var room=CGSize(width:1100,height:760) {didSet {if room != oldValue {arrange()}}}
    @ObservationIgnored private var now=(angle:28.0,height:16.0,zoom:1.0,metre:0.0)
    @ObservationIgnored private var want=(angle:28.0,height:16.0,zoom:1.0)
    @ObservationIgnored private var shift=SIMD2<Double>.zero
    @ObservationIgnored private var turn=0
    @ObservationIgnored private static let man=1.75

    func show(_ a:CompareItem,_ b:CompareItem,_ tr:Lang) async {
        turn+=1
        let mine=turn
        pair=[a,b];busy=true;failed=false
        var made:[Half]=[]
        for item in [a,b] {
            if let old=halves.first(where:{ $0.item==item }) {made.append(old);continue}
            guard let stand=item.stand() else {if mine==turn {failed=true;busy=false};return}
            await stand.build(title:tr(item.name),sub:item.about(tr),bare:true)
            guard mine==turn,!Task.isCancelled else {return}
            guard let f=stand.parts?.facts else {failed=true;busy=false;return}
            made.append(Self.half(item,stand,f))
        }
        halves=made
        busy=false
        choose(.over)
        arrange()
        now=(want.angle,want.height,1,0)
    }
    private static func half(_ item:CompareItem,_ stand:ShipStand,_ f:StandParts.Facts)->Half {
        var stretch=SIMD3(repeating:1/(f.metre ?? 1)),box=f.real ?? [f.length,f.beam,f.box[4]-f.box[1]]
        if item.ship != nil,item.ship?.land != true {
            // Some ships borrow the model of a sister or of their type. Where the size of the very ship was published, the model is drawn out to it.
            if let l=item.size[0].map({ $0/f.length }),!item.rough,!item.between {
                let w=item.size[1].map { $0/f.beam } ?? 1,x=abs(l-1)>0.01 ? l:1,z=item.kind != "submarine" && abs(w-1)>0.03 ? w:1
                stretch=SIMD3(x,(x*z).squareRoot(),z)
            }
            box=[f.length*stretch.x,f.beam*stretch.z,f.box[4]*stretch.y]
        }
        let edge=f.lip*1.7,b=f.box
        let low=SIMD3(min(b[0],f.from-edge),min(b[1],-f.sea-f.high),min(b[2],-f.wide/2-edge)),high=SIMD3(max(b[3],f.to+edge),b[4],max(b[5],f.wide/2+edge))
        return Half(item:item,stand:stand,stretch:stretch,box:box,low:low*stretch,high:high*stretch)
    }
    /// Beside each other or one above the other, whichever shows them larger.
    private func arrange() {
        guard halves.count==2 else {return}
        let e=Look.over.height * .pi/180,r=halves.map { $0.reach(0,e,round:true) }
        func part(_ a:Double,_ b:Double)->Double {min(0.76,max(0.24,a/(a+b)))}
        let across=part(r[0].x,r[1].x),up=part(r[0].y,r[1].y)
        let row=fit(r,false,across),column=fit(r,true,up)
        stacked=column>=row;share=stacked ? up:across
    }
    /// The points of a metre with which both models fit into their halves.
    private func fit(_ r:[SIMD2<Double>],_ stacked:Bool,_ share:Double)->Double {
        zip(r,[share,1-share]).map { r,s in
            let w=room.width*(stacked ? 1:s),h=room.height*(stacked ? s:1)
            return min((w-90)/2/(r.x+0.9),(h-70)/2/r.y)
        }.min() ?? 1
    }
    func size(_ i:Int)->CGSize {
        let s=i==0 ? share:1-share
        return CGSize(width:room.width*(stacked ? 1:s),height:room.height*(stacked ? s:1))
    }
    func choose(_ next:Look) {
        look=next;shift = .zero
        want=(now.angle+remainder(next.angle-now.angle,360),next.height,1)
    }
    func turn(_ by:Double,_ up:Double) {
        look=nil
        want.angle+=by;want.height=min(89.9,max(0,want.height+up))
    }
    func zoom(by k:Double) {want.zoom=min(12,max(1,want.zoom*k));if want.zoom==1 {shift = .zero}}
    var closest:Bool {want.zoom>=11.9}
    /// Moves along both models by the same share of each. False where they end.
    func move(_ x:Double,_ y:Double)->Bool {
        guard want.zoom>1.05 else {return false}
        let to=simd_clamp(shift+SIMD2(x,-y)/want.zoom*1.4,SIMD2(repeating:-1),SIMD2(repeating:1)),gone=simd_distance(to,shift)
        shift=to
        return gone>0.02
    }
    func tick(_ dt:Double,_ input:PadInput) {
        guard halves.count==2 else {return}
        if input.move != .zero || input.turn != .zero || input.zoom != 0 {
            let near=want.zoom>1.15,by=near ? input.turn:CGVector(dx:input.turn.dx+input.move.dx,dy:input.turn.dy+input.move.dy)
            if by != .zero {turn(by.dx*dt*70,-by.dy*dt*45)}
            if near,input.move != .zero {_=move(input.move.dx*dt*2,input.move.dy*dt*2)}
            zoom(by:exp(input.zoom*dt*1.6))
        }
        let k=UIAccessibility.isReduceMotionEnabled ? 1:1-exp(-dt*6)
        now.angle+=(want.angle-now.angle)*k;now.height+=(want.height-now.height)*k;now.zoom*=pow(want.zoom/now.zoom,k)
        let whole=fit(halves.map { $0.reach(want.angle * .pi/180,want.height * .pi/180,round:look==nil || look == .over) },stacked,share)
        if now.metre==0 {now.metre=whole}
        now.metre*=pow(whole/now.metre,k)
        let scale=now.metre*now.zoom,a=now.angle * .pi/180,e=now.height * .pi/180
        if abs(metre-scale)>scale*1e-4 {metre=scale}
        let towards=SIMD3(sin(a)*cos(e),sin(e),cos(a)*cos(e)),right=SIMD3(cos(a),0,-sin(a)),above=simd_cross(towards,right)
        for i in halves.indices {
            let half=halves[i],room=size(i),r=half.reach(a,e,round:false),free=max(0,1-1/now.zoom)
            let middle=half.middle+(right*r.x*shift.x+above*r.y*shift.y)*free
            half.stand.compare(middle,towards,wide:room.width/scale,tall:room.height/scale,half.stretch,dt)
            let foot=SIMD3(half.low.x-0.6,half.low.y,half.high.z+0.2)-middle
            let person=CGPoint(x:room.width/2+simd_dot(foot,right)*scale,y:room.height/2-simd_dot(foot,above)*scale),tall=Self.man*cos(e)*scale
            if person != half.person {halves[i].person=person}
            if tall != half.tall {halves[i].tall=tall}
        }
    }
    /// The longest of the round lengths that fits below the picture.
    var ruler:Double {[0.1,0.2,0.5,1,2,5,10,20,50,100,200,500].last { $0*metre<=min(260,room.width*0.3) } ?? 0.1}

    var measures:[[CompareMeasure?]] {halves.map { CompareMeasure.all($0.item,$0.box) }}
    /// How much larger one is, as sentence() of src/compare.js.
    func sentence(_ tr:Lang)->String {
        guard halves.count==2 else {return ""}
        let words=[["long","lang"],["wide","breit"],["high","hoch"]],all=measures
        func text(_ m:Double)->String {CompareMeasure.text(m,tr)}
        // The largest measure tells how big a thing is: a ship by its length, a rocket or a man by the height.
        let big=halves.indices.map { i->(k:Int,m:Double) in
            let item=halves[i].item,m=all[i],space=item.group=="space"
            if item.group=="units" {return (2,m[2]?.metres ?? 0)}
            let k=(space ? [2,1,0]:[0,2,1]).reduce(space ? 2:0) { a,b in (m[b]?.metres ?? 0)>(m[a]?.metres ?? 0)*(space ? 1.3:1.02) ? b:a }
            return (k,m[k]?.metres ?? 0)
        }
        // What a soldier carries says little about his size.
        if let n=halves.firstIndex(where:{ $0.item.group != "units" }),halves[1-n].item.group=="units" {
            let (k,m)=big[n],name=tr(halves[n].item.name),men=CompareMeasure.number(m/Self.man,m<17 ? 1:0,tr)
            return tr("\(name) is \(text(m)) \(words[k][0]). That is \(men) times the height of a person of 1.75 m.","\(name) ist \(text(m)) \(words[k][1]). Das ist \(men)-mal die Größe eines Menschen von 1,75 m.")
        }
        let i=big[0].m>=big[1].m ? 0:1,a=big[i],b=big[1-i],x=tr(halves[i].item.name),y=tr(halves[1-i].item.name)
        guard b.m>0 else {return ""}
        let k=a.m/b.m,times=CompareMeasure.number(k,k<10 ? 1:0,tr)
        if a.k==b.k {
            return k<1.05 ? tr("\(x) and \(y) are about equally \(words[a.k][0]).","\(x) und \(y) sind etwa gleich \(words[a.k][1])."):
                tr("\(x) is \(times) times as \(words[a.k][0]) as \(y).","\(x) ist \(times)-mal so \(words[a.k][1]) wie \(y).")
        }
        return tr("\(x) is \(text(a.m)) \(words[a.k][0]), \(y) \(text(b.m)) \(words[b.k][0])","\(x) ist \(text(a.m)) \(words[a.k][1]), \(y) \(text(b.m)) \(words[b.k][1])")
            + (k<1.05 ? ".":tr(". That is \(times) to 1.",". Das ist \(times) zu 1."))
    }
}

/// All models that can be compared, chosen by group and words.
@MainActor @Observable final class CompareList {
    @ObservationIgnored private var all:[(item:CompareItem,names:[String],words:String)]=[]
    @ObservationIgnored private(set) var places:[String:Int]=[:]
    private(set) var parts:[WallPart<CompareItem>]=[]
    private(set) var count=0
    private(set) var ready=false
    var group="" {didSet {if group != oldValue {filter()}}}
    var query="" {didSet {if query != oldValue {filter()}}}
    static let most=60
    func item(_ id:String?)->CompareItem? {id.flatMap { places[$0] }.map { all[$0].item }}

    func load() async {
        guard !ready else {return}
        all=await Task.detached { Self.read() }.value
        places=Dictionary(uniqueKeysWithValues:all.indices.map { (all[$0].item.id,$0) })
        ready=true
        filter()
    }
    nonisolated private static func read()->[(item:CompareItem,names:[String],words:String)] {
        guard let data=CompareData.shared,let register=ShipData.shared else {return []}
        let groups=Dictionary(uniqueKeysWithValues:data.groups.map { ($0.id,$0.name) }),kinds=Dictionary(uniqueKeysWithValues:register.kinds.map { ($0.id,$0) })
        let ships=register.ships.compactMap { s->CompareItem? in
            guard let size=data.sizes[s.id] else {return nil}
            return CompareItem(id:s.id,group:size.g ?? "ships",kind:s.kind,picture:s.file,name:s.name,type:s.type ?? kinds[s.kind]?.one ?? [""],year:s.from,size:size.s,between:size.n==1,rough:size.n==2,known:s.common != true && s.story != nil,ship:s)
        }
        let space=data.space.map { s in CompareItem(id:s.id,group:"space",kind:s.kind,picture:s.picture,name:s.name,type:s.type,year:nil,size:data.sizes[s.id]?.s ?? [nil,nil,nil],note:s.note,source:s.source) }
        return (ships+space).map { e in
            let names=e.name.map(ShipData.plain)
            return (e,names,(names+[ShipData.plain((e.type+(kinds[e.kind]?.name ?? [])+(groups[e.group] ?? [])+[e.year.map(String.init) ?? ""]).joined(separator:" "))]).joined(separator:" "))
        }
    }
    private func filter() {
        guard ready else {return}
        let text=ShipData.plain(query.trimmingCharacters(in:.whitespaces))
        func rank(_ e:(item:CompareItem,names:[String],words:String))->Int {
            if !text.isEmpty {
                if e.names.contains(text) {return 0}
                if e.names.contains(where:{ $0.hasPrefix(text) }) {return 1}
            }
            return e.item.known || e.item.group != "ships" ? 2:3
        }
        let found=all.filter { (group.isEmpty || $0.item.group==group) && Archive.matches($0.words,text) }.map { (rank($0),$0.item) }
        count=found.count
        var best:[CompareItem]=[]
        for r in 0...3 where best.count<Self.most {best+=found.lazy.filter { $0.0==r }.prefix(Self.most-best.count).map(\.1)}
        parts=[WallPart(id:"compare",items:best)]
    }
}

/// Any two models of the atlas side by side at their true size. Port of src/compare.js.
struct CompareTV: View {
    let start:CompareStart
    @State private var stage=CompareStage()
    @State private var list=CompareList()
    @State private var ids:[String]=[]
    /// Which of the two is being chosen.
    @State private var slot:Int?
    @State private var full=false
    @State private var hold=StandHold.turn
    @FocusState private var turning:Bool
    @FocusState private var card:Int?
    @Environment(Pages.self) private var pages
    @AppStorage("languageDE") private var de=Lang.preferred
    private var tr:Lang {Lang(de:de)}

    var body: some View {
        ZStack {
            page.opacity(slot==nil ? 1:0).accessibilityHidden(slot != nil)
            if let slot {
                ComparePicker(list:list,slot:slot,tr:tr) { item in
                    ids[slot]=item.id
                    close(slot)
                }.onExitCommand {
                    close(slot)
                }
            }
        }
        .foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
        .onFrame(full:full,turns:true) { dt,input in
            if input.toggleFull,slot==nil {full.toggle()}
            stage.tick(dt,input)
        }
        .onAppear {Music.shared.set(.init(area:"P",from:1700,to:1800))}
        .task {
            await list.load()
            guard ids.isEmpty,let first=CompareData.shared?.pairs.first,first.count==2 else {return}
            let a=list.item(start.a),b=list.item(start.b)
            // One model alone meets the other one of the first pair, a small thing the large one and a large thing the small one.
            if let a,b==nil {ids=[a.id,(a.size[0] ?? 0)>100 || a.id==first[1] ? first[0]:first[1]]}
            else {ids=[a?.id ?? first[0],b?.id ?? first[1]]}
        }
        .task(id:ids+[tr.de ? "de":"en"]) {
            guard ids.count==2,let a=list.item(ids[0]),let b=list.item(ids[1]) else {return}
            await stage.show(a,b,tr)
        }
    }
    /// Back to the page. Its card takes the focus once it can be seen again.
    private func close(_ slot:Int) {
        self.slot=nil
        Task {
            for _ in 0..<10 {
                try? await Task.sleep(for:.milliseconds(100))
                if card==slot {return}
                card=slot
            }
        }
    }
    private var page:some View {
        VStack(alignment:.leading,spacing:full ? 0:22) {
            if !full {bar}
            HStack(alignment:.top,spacing:44) {
                CompareScene(stage:stage,full:full,tr:tr)
                    .clipShape(RoundedRectangle(cornerRadius:full ? 0:20))
                    .overlay(alignment:.bottom) {if full {StandHint(hold:hold,tr:tr)}}
                    .mapRemote(full) { x,y in
                        if hold == .turn || !stage.move(x*0.28,y*0.28) {stage.turn(-x*20,y * -9)}
                    } select: {
                        if stage.closest {stage.choose(.over)} else {stage.zoom(by:1.6)}
                    } hold: {stage.zoom(by:1/1.6)} exit: {
                        full=false
                        turning=true
                    }
                    .accessibilityElement(children:.contain).accessibilityLabel(tr("Two models at one scale","Zwei Modelle in einem Maßstab")).accessibilityValue(stage.busy ? "0":"1").accessibilityIdentifier("compareModels")
                if !full {
                    ScrollView {VStack(alignment:.leading,spacing:18) {side}.padding(14)}.frame(width:640).focusSection()
                }
            }
        }.padding(.horizontal,full ? 0:90).padding(.vertical,full ? 0:50)
    }
    private var bar:some View {
        HStack(spacing:16) {
            Text(tr("Compare sizes","Größen vergleichen")).font(.story(42)).lineLimit(1).fixedSize()
            Spacer(minLength:0)
            ForEach(CompareStage.Look.allCases,id:\.self) { look in
                Button(tr(look.name)) {stage.choose(look)}.buttonStyle(.tv(on:stage.look==look)).accessibilityIdentifier("look "+look.rawValue)
            }
            Button {hold = .move;full=true;stage.zoom(by:2.2)} label: {Label(tr("Close up","Aus der Nähe"),systemImage:"arrow.up.and.down.and.arrow.left.and.right")}.buttonStyle(.tv).accessibilityIdentifier("closeUp")
            Button {hold = .turn;full=true} label: {Label(tr("Turn the models","Modelle drehen"),systemImage:"rotate.3d")}
                .buttonStyle(.tv(.prominent)).focused($turning).accessibilityIdentifier("turnBoth")
        }.focusSection()
    }
    @ViewBuilder private var side:some View {
        ForEach(Array(stage.pair.enumerated()),id:\.offset) { i,item in
            Button {slot=i} label: {CompareCard(item:item,second:i==1,tr:tr)}
                .buttonStyle(CoverButton()).focused($card,equals:i).accessibilityIdentifier("compare \(i)")
        }
        Button {ids.reverse()} label: {Label(tr("Swap the two","Beide tauschen"),systemImage:"arrow.up.arrow.down")}.buttonStyle(.tv).disabled(ids.count != 2).accessibilityIdentifier("swap")
        if stage.failed {Text(tr("The models could not be shown here.","Die Modelle können hier nicht gezeigt werden.")).font(.copy)}
        if !stage.busy,stage.halves.count==2 {
            Text(stage.sentence(tr)).font(.system(size:28,weight:.medium)).lineSpacing(5).fixedSize(horizontal:false,vertical:true).accessibilityIdentifier("compareSay")
            CompareTable(halves:stage.halves,measures:stage.measures,tr:tr)
            CompareNotes(items:stage.pair,tr:tr)
            ForEach(stage.pair) { item in
                Button {pages.open(item.route)} label: {Text(tr("The page of: ","Zur Seite von: ")+tr(item.name)).lineLimit(1).frame(maxWidth:.infinity,alignment:.leading)}.buttonStyle(.tv(.row)).accessibilityIdentifier("compareOpen "+item.id)
            }
        }
        Heading(text:tr("More pairs","Weitere Paare"))
        ForEach(CompareData.shared?.pairs ?? [],id:\.self) { pair in
            if let a=list.item(pair[0]),let b=list.item(pair[1]) {
                Button {ids=pair} label: {ComparePair(a:a,b:b,tr:tr)}.buttonStyle(CoverButton()).accessibilityIdentifier("pair "+pair.joined(separator:" "))
            }
        }
    }
}

/// Both models, each in its half, with a person beside each and a ruler for both.
private struct CompareScene: View {
    let stage:CompareStage
    let full:Bool
    let tr:Lang
    var body: some View {
        GeometryReader { room in
            ZStack(alignment:.topLeading) {
                RadialGradient(colors:[Color(hex:"#f8faf9"),Color(hex:"#dfe8e8")],center:UnitPoint(x:0.5,y:0.3),startRadius:0,endRadius:900)
                if stage.halves.count==2 {
                    let layout=stage.stacked ? AnyLayout(VStackLayout(spacing:0)):AnyLayout(HStackLayout(spacing:0))
                    layout {
                        ForEach(Array(stage.halves.enumerated()),id:\.element.item.id) { i,half in
                            CompareHalf(half:half,tr:tr).frame(width:stage.size(i).width,height:stage.size(i).height).clipped()
                        }
                    }.opacity(stage.busy ? 0.35:1)
                    CompareRuler(length:stage.ruler,metre:stage.metre,tr:tr).padding(full ? 60:24).frame(maxWidth:.infinity,maxHeight:.infinity,alignment:.bottomLeading)
                }
                if stage.busy {
                    Text(tr("Building the models","Modelle werden gebaut")).font(.copy).padding(.horizontal,26).padding(.vertical,14).background(.white.opacity(0.88),in:Capsule())
                        .frame(maxWidth:.infinity,maxHeight:.infinity)
                }
            }
            .onAppear {stage.room=room.size}
            .onChange(of:room.size) {stage.room=$1}
        }
    }
}
private struct CompareHalf: View {
    let half:CompareStage.Half
    let tr:Lang
    var body: some View {
        StandPicture(stand:half.stand,frame:half.stand.frame)
            .overlay(alignment:.topLeading) {
                ComparePerson(tall:half.tall).position(x:half.person.x,y:half.person.y-half.tall/2)
            }
            .overlay(alignment:.topLeading) {
                Text(tr(half.item.name)).font(.system(size:24,weight:.semibold)).lineLimit(1).padding(.horizontal,18).padding(.vertical,8).background(.white.opacity(0.8),in:Capsule()).padding(20)
            }
    }
}
/// A plain figure of 1.75 m. A very small one is marked, or nobody would find it.
private struct ComparePerson: View {
    let tall:Double
    private static let orange=Color(hex:"#e0662f")
    var body: some View {
        Image(systemName:"figure.stand").resizable().scaledToFit().frame(height:max(1,tall)).foregroundStyle(Self.orange)
            .overlay(alignment:.bottom) {
                if tall<22 {Circle().strokeBorder(Self.orange,lineWidth:2).frame(width:30,height:30).offset(y:(30-max(1,tall))/2)}
            }.accessibilityHidden(true)
    }
}
private struct CompareRuler: View {
    let length,metre:Double
    let tr:Lang
    var body: some View {
        VStack(alignment:.leading,spacing:6) {
            Text(CompareMeasure.number(length,1,tr)+" m").font(.system(size:22,weight:.medium)).monospacedDigit()
            Rectangle().frame(width:length*metre,height:3)
                .overlay(alignment:.leading) {Rectangle().frame(width:3,height:14)}.overlay(alignment:.trailing) {Rectangle().frame(width:3,height:14)}
        }.padding(14).background(.white.opacity(0.7),in:RoundedRectangle(cornerRadius:10)).accessibilityHidden(true)
    }
}
private struct ComparePicture: View {
    let item:CompareItem
    var body: some View {
        RadialGradient(colors:item.night ? [Color(hex:"#2c405c"),Color(hex:"#131d2c")]:[Color(hex:"#f8faf9"),Color(hex:"#dfe8e8")],center:UnitPoint(x:0.5,y:0.3),startRadius:0,endRadius:300)
            .aspectRatio(1.5,contentMode:.fit).overlay {DrawingImage(file:item.picture,size:432,ground:.clear)}
    }
}
private struct CompareCard: View {
    let item:CompareItem
    let second:Bool
    let tr:Lang
    var body: some View {
        HStack(spacing:20) {
            ComparePicture(item:item).frame(width:210,height:140)
            VStack(alignment:.leading,spacing:4) {
                Text(second ? tr("Second model","Zweites Modell"):tr("First model","Erstes Modell")).font(.system(size:20)).foregroundStyle(Color.accent)
                Text(tr(item.name)).font(.system(size:26,weight:.semibold)).lineLimit(2).minimumScaleFactor(0.8)
                Text(item.about(tr)).font(.system(size:20)).foregroundStyle(Color.quiet).lineLimit(1).minimumScaleFactor(0.8)
                Label(tr("Change","Ändern"),systemImage:"chevron.right").font(.system(size:20)).foregroundStyle(Color.accent)
            }.multilineTextAlignment(.leading).padding(.trailing,14)
            Spacer(minLength:0)
        }.accessibilityElement(children:.combine)
    }
}
private struct ComparePair: View {
    let a,b:CompareItem
    let tr:Lang
    var body: some View {
        HStack(spacing:16) {
            HStack(spacing:0) {ComparePicture(item:a);ComparePicture(item:b)}.frame(width:270,height:90)
            Text(tr("\(tr(a.name)) and \(tr(b.name))","\(tr(a.name)) und \(tr(b.name))")).font(.system(size:23,weight:.medium)).lineLimit(3).multilineTextAlignment(.leading).minimumScaleFactor(0.8)
            Spacer(minLength:0)
        }.accessibilityElement(children:.combine)
    }
}
private struct CompareTable: View {
    let halves:[CompareStage.Half]
    let measures:[[CompareMeasure?]]
    let tr:Lang
    var body: some View {
        Reading {
            Grid(alignment:.topLeading,horizontalSpacing:20,verticalSpacing:14) {
                GridRow {
                    Color.clear.frame(width:1,height:1)
                    ForEach(halves,id:\.item.id) {Text(tr($0.item.name)).font(.system(size:22,weight:.semibold)).lineLimit(2).frame(maxWidth:.infinity,alignment:.leading)}
                }
                ForEach(0..<3,id:\.self) { k in
                    GridRow {
                        Text([tr("Length","Länge"),tr("Width or span","Breite oder Spannweite"),tr("Height","Höhe")][k]).font(.system(size:22)).foregroundStyle(Color.quiet).frame(width:150,alignment:.leading)
                        ForEach(Array(halves.enumerated()),id:\.element.item.id) { i,half in cell(half.item,measures[i][k],k) }
                    }
                }
            }
        }
    }
    private func cell(_ item:CompareItem,_ m:CompareMeasure?,_ k:Int)->some View {
        VStack(alignment:.leading,spacing:2) {
            Text(m.map { CompareMeasure.text($0.metres,tr) } ?? "–").font(.system(size:26,weight:.medium)).monospacedDigit()
            if let m,case let words=notes(item,m,k),!words.isEmpty {Text(words).font(.system(size:19)).foregroundStyle(Color.quiet)}
        }.frame(maxWidth:.infinity,alignment:.leading).accessibilityElement(children:.combine)
    }
    private func notes(_ item:CompareItem,_ m:CompareMeasure,_ k:Int)->String {
        let first=m.sure ? (k==0 && item.between ? tr("between the perpendiculars","zwischen den Loten"):""):
            m.model != nil || item.rough && k != 2 ? tr("estimated","geschätzt"):tr("estimated, from the model","geschätzt, nach dem Modell")
        return [first,m.model.map { tr("model: ","Modell: ")+CompareMeasure.text($0,tr) } ?? ""].filter { !$0.isEmpty }.joined(separator:", ")
    }
}
private struct CompareNotes: View {
    let items:[CompareItem]
    let tr:Lang
    private var notes:[String] {
        var all=[tr("Heights of ships are measured from the water to the top of the masts. The orange figure is a person of 1.75 m. The picture has no perspective, so near and far things keep the same scale.","Die Höhe von Schiffen gilt vom Wasser bis zu den Mastspitzen. Die orange Figur ist ein Mensch von 1,75 m. Das Bild hat keine Perspektive, deshalb behalten nahe und ferne Dinge denselben Maßstab.")]
        if items.contains(where:{ $0.group=="units" }) {all.append(tr("The height of soldiers counts everything they carry, such as spears, flags and plumes, and their horses.","Die Höhe der Soldaten zählt alles mit, was sie tragen, etwa Speere, Fahnen und Federbüsche, und ihre Pferde."))}
        if items.contains(where:{ $0.group=="ordnance" }) {all.append(tr("The height of torpedoes, bombs and shells counts the wooden chocks they lie on.","Die Höhe von Torpedos, Bomben und Granaten zählt die Holzklötze mit, auf denen sie liegen."))}
        if items.contains(where:{ $0.kind=="tank" }) {all.append(tr("The published length of some tanks leaves out the gun. The model then shows it with the gun, and with its aerials.","Die veröffentlichte Länge mancher Panzer gilt ohne die Kanone. Das Modell zeigt ihn dann mit Kanone und mit Antennen."))}
        for item in items where item.kind=="craft" {
            let name=tr(item.name)
            all.append(item.note.map { name+": "+tr($0)+". "+tr("Source: ","Quelle: ")+(item.source ?? "") } ??
                tr("\(name): no source for the size has been added yet, so its scale is estimated.","\(name): Für die Größe fehlt noch eine Quelle, der Maßstab ist geschätzt."))
        }
        return all
    }
    var body: some View {
        Reading {ForEach(notes,id:\.self) {Text($0).font(.system(size:21)).foregroundStyle(Color.quiet)}}
    }
}

/// Chooses one of the two models.
private struct ComparePicker: View {
    @Bindable var list:CompareList
    let slot:Int
    let tr:Lang
    let pick:(CompareItem)->Void
    @FocusState private var focused:String?
    var body: some View {
        VStack(alignment:.leading,spacing:18) {
            Text(slot==0 ? tr("Choose the first model","Erstes Modell wählen"):tr("Choose the second model","Zweites Modell wählen")).font(.story(42))
            HStack(spacing:14) {
                SearchField(prompt:tr("Ship, aircraft, tank, soldier, rocket","Schiff, Flugzeug, Panzer, Soldat, Rakete"),text:$list.query).frame(width:640)
                Choice(title:tr("Kind of model","Art des Modells"),value:$list.group,options:[("",tr("All","Alle"))]+(CompareData.shared?.groups ?? []).map { ($0.id,tr($0.name)) }).frame(width:640)
                Spacer(minLength:0)
            }.focusSection()
            ScrollViewReader { scroll in ScrollView {
                TileWall<CompareItem,CompareTile>.start
                if list.count==0 {Text(tr("No model matches. Try another word.","Kein Modell passt dazu. Versuchen Sie es mit einem anderen Wort.")).font(.copy).foregroundStyle(Color.quiet).padding(.top,40)}
                TileWall(parts:list.parts,tr:tr,focused:$focused,scroll:scroll) { item,_ in pick(item) } tile: {CompareTile(item:$0,tr:tr)}
                    .padding(.horizontal,90).padding(.top,14)
                if list.count>CompareList.most {
                    Text(tr("\(tr.number(list.count)) models match. Type more of the name to find the others.","\(tr.number(list.count)) Modelle passen. Geben Sie mehr vom Namen ein, um die übrigen zu finden.")).font(.copy).foregroundStyle(Color.quiet).padding(40)
                }
            }.padding(.horizontal,-90).focusSection()}
        }.padding(.horizontal,90).padding(.top,50)
        .defaultFocus($focused,(list.parts.first?.items.first).map { TileWall<CompareItem,CompareTile>.key("compare",$0.id) })
    }
}
private struct CompareTile: View {
    let item:CompareItem
    let tr:Lang
    var body: some View {
        VStack(alignment:.leading,spacing:4) {
            ComparePicture(item:item).clipShape(RoundedRectangle(cornerRadius:10))
            Text(tr(item.name)).font(.system(size:22,weight:.semibold)).lineLimit(1).minimumScaleFactor(0.75).padding(.top,6)
            Text(item.about(tr)).font(.system(size:19)).foregroundStyle(Color.quiet).lineLimit(1).minimumScaleFactor(0.75)
        }.padding(14).frame(maxWidth:.infinity,alignment:.leading).accessibilityElement(children:.combine)
    }
}
