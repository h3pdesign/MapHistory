import simd
import SwiftUI

/// The register of Danish sites as numbers, from public/heritage through scripts/tv-heritage.mjs.
struct HeritageData: Sendable {
    struct Named:Decodable,Sendable {let id:String;let name:[String]}
    struct Kind:Decodable,Sendable {let name:[String];let danish:String?}
    struct Town:Decodable,Sendable {let rank:Int;let at:[Double];let name:[String]}
    struct Map:Decodable,Sendable {
        let date:String,frame,area:[Double],ramp:[Double],kinds,eras:[Named],types:[Kind],spans:[[Int?]],towns:[Town]
    }
    struct Find:Hashable,Sendable {let type,span,kind,era:Int}
    /// A shape of the land with the box it fills, in metres from the corner of the frame.
    struct Shape:@unchecked Sendable {let path:CGPath;let box:CGRect}
    let map:Map
    let count,places:Int
    let x,y,set,id,place,first,entries:[Int32]
    let kept:[Bool]
    let sea,waters,abroad,frontier:[Shape]

    func finds(_ i:Int)->[Find] {finds(set:Int(set[i]))}
    func finds(set s:Int)->[Find] {
        (Int(first[s])..<Int(first[s+1])).map { let e=Int(entries[$0]);return Find(type:e&511,span:e>>9&8191,kind:e>>22&15,era:e>>26&15) }
    }
    static func read()->HeritageData? {
        guard let map:Map=CollectionFiles.read("heritage/map"),let sites=CollectionFiles.data("heritage/sites.mesh"),let land=CollectionFiles.data("heritage/land.mesh") else {return nil}
        let n=sites.withUnsafeBytes { Array($0.bindMemory(to:Int32.self)) },count=Int(n[0]),sets=Int(n[1]),entries=Int(n[2])
        guard n.count==4+6*count+sets+1+entries else {return nil}
        var at=4
        func take(_ long:Int)->[Int32] {defer {at+=long};return Array(n[at..<at+long])}
        func summed(_ long:Int)->[Int32] {
            var all=take(long),sum:Int32=0
            for i in all.indices {sum+=all[i];all[i]=sum}
            return all
        }
        let x=summed(count),y=summed(count),set=take(count),id=summed(count),kept=take(count).map { $0==1 },place=take(count),first=take(sets+1),list=take(entries)
        let groups=land.withUnsafeBytes { raw->[[Shape]] in
            let p=raw.bindMemory(to:Float32.self)
            var k=0
            return (0..<4).map { group in
                let lines=Int(p[k]);k+=1
                return (0..<lines).map { _ in
                    let points=Int(p[k]);k+=1
                    let path=CGMutablePath()
                    path.addLines(between:(0..<points).map { CGPoint(x:Double(p[k+$0*2]),y:Double(p[k+$0*2+1])) })
                    if group != 3 {path.closeSubpath()}
                    k+=points*2
                    return Shape(path:path,box:path.boundingBoxOfPath)
                }
            }
        }
        return HeritageData(map:map,count:count,places:Int(n[3]),x:x,y:y,set:set,id:id,place:place,first:first,entries:list,kept:kept,sea:groups[0],waters:groups[1],abroad:groups[2],frontier:groups[3])
    }
}

/// UTM of zone 32 on the ellipsoid GRS80, in which the register gives its places. Krüger's series, right to a millimetre in Denmark.
enum Utm {
    static let n=1/(2*298.257222101-1),A=6378137/(1+n)*(1+n*n/4+n*n*n*n/64)*0.9996
    static func metres(_ lon:Double,_ lat:Double)->SIMD2<Double> {
        let f=lat*Double.pi/180,l=(lon-9)*Double.pi/180,k=2*sqrt(n)/(1+n),t=sinh(atanh(sin(f))-k*atanh(k*sin(f))),a=atan2(t,cos(l)),b=atanh(sin(l)/sqrt(1+t*t))
        var x=b,y=a
        for (j,c) in [n/2-2*n*n/3+5*n*n*n/16,13*n*n/48-3*n*n*n/5,61*n*n*n/240].enumerated() {let m=Double(2*j+2);x+=c*cos(m*a)*sinh(m*b);y+=c*sin(m*a)*cosh(m*b)}
        return SIMD2(500000+A*x,A*y)
    }
    static func degrees(_ p:SIMD2<Double>)->(lon:Double,lat:Double) {
        let a=p.y/A,b=(p.x-500000)/A
        var x=b,y=a
        for (j,c) in [n/2-2*n*n/3+37*n*n*n/96,n*n/48+n*n*n/15,17*n*n*n/480].enumerated() {let m=Double(2*j+2);y-=c*sin(m*a)*cosh(m*b);x-=c*cos(m*a)*sinh(m*b)}
        let u=asin(sin(y)/cosh(x))
        var f=u
        for (j,c) in [2*n-2*n*n/3-2*n*n*n,7*n*n/3-8*n*n*n/5,56*n*n*n/15].enumerated() {f+=c*sin(Double(2*j+2)*u)}
        return (9+atan2(sinh(x),cos(y))*180/Double.pi,f*180/Double.pi)
    }
}

/// The records of a period and a kind, counted.
struct HeritageCount: @unchecked Sendable {
    static let cell=1000.0,radius=10,curve=0.6
    let chosen:[Int32],shown:[Bool]
    let w,h,locations:Int
    let values:[Float]
    let top:Double
    let kinds,eras:[Int:Int]
    let picture:CGImage?

    init(_ data:HeritageData,kind:Int?,era:Int?) {
        let sets=data.first.count-1,none=(kind:data.map.kinds.firstIndex { $0.id=="Other sites" } ?? 0,era:data.map.eras.firstIndex { $0.id=="Undated" } ?? 0)
        var fits=[Bool](repeating:false,count:sets),often=[Int](repeating:0,count:sets),kinds:[Int:Int]=[:],eras:[Int:Int]=[:]
        for s in data.set {often[Int(s)]+=1}
        // The same find must be of this kind and from this period.
        for s in 0..<sets {
            var k=0,e=0,fit=false
            let a=Int(data.first[s]),b=Int(data.first[s+1])
            for j in a..<max(b,a+1) {
                let entry=b>a ? Int(data.entries[j]):none.kind<<22|none.era<<26,own=entry>>22&15,time=entry>>26&15
                if era==nil || era==time {k|=1<<own}
                if kind==nil || kind==own {e|=1<<time}
                if (era==nil || era==time) && (kind==nil || kind==own) {fit=true}
            }
            fits[s]=fit
            for i in 0..<16 {
                if k>>i&1==1 {kinds[i,default:0]+=often[s]}
                if e>>i&1==1 {eras[i,default:0]+=often[s]}
            }
        }
        self.kinds=kinds;self.eras=eras
        let area=data.map.area,w=Int(((area[2]-area[0])/Self.cell).rounded(.up)),h=Int(((area[3]-area[1])/Self.cell).rounded(.up))
        var chosen:[Int32]=[],shown=[Bool](repeating:false,count:data.count),counted=[Bool](repeating:false,count:data.places),from=[Int32](repeating:0,count:(w+1)*h),places=0
        for i in 0..<data.count where fits[Int(data.set[i])] {
            chosen.append(Int32(i));shown[i]=true
            let p=Int(data.place[i])
            if counted[p] {continue}
            counted[p]=true;places+=1
            let c=Int(((Double(data.x[i])-area[0])/Self.cell).rounded(.down)),r=Int(((Double(data.y[i])-area[1])/Self.cell).rounded(.down))
            if c>=0,r>=0,c<w,r<h {from[r*(w+1)+c+1]+=1}
        }
        // Each row as a running total, so that a line of the circle is one subtraction.
        for r in 0..<h {for c in 1...w {from[r*(w+1)+c]+=from[r*(w+1)+c-1]}}
        var values=[Float](repeating:0,count:w*h)
        from.withUnsafeBufferPointer { from in
            values.withUnsafeMutableBufferPointer { values in
                for d in -Self.radius...Self.radius {
                    let reach=Int(Double(Self.radius*Self.radius-d*d).squareRoot())
                    for r in max(0,-d)..<min(h,h-d) {
                        let row=(r+d)*(w+1)
                        for c in 0..<w {values[r*w+c]+=Float(from[row+min(w,c+reach+1)]-from[row+max(0,c-reach)])}
                    }
                }
            }
        }
        // Only the densest half percent of the inhabited cells lies above the end of the colours.
        let sorted=values.filter { $0>0 }.sorted(),top=max(4,Self.rounded(sorted.isEmpty ? 0:Double(sorted[min(sorted.count-1,Int(Double(sorted.count)*0.995))])))
        let ramp=data.map.ramp
        if let p=Pixels(w,h) {
            for r in 0..<h {
                for c in 0..<w {
                    let f=min(1,pow(Double(values[r*w+c])/top,Self.curve))*Double(ramp.count/3-1),i=min(ramp.count/3-2,Int(f)),o=((h-1-r)*w+c)*4
                    for k in 0..<3 {p.data[o+k]=UInt8((ramp[i*3+k]+(ramp[i*3+3+k]-ramp[i*3+k])*(f-Double(i))).rounded())}
                    p.data[o+3]=255
                }
            }
            picture=p.context.makeImage()
        }else {picture=nil}
        self.chosen=chosen;self.shown=shown;self.w=w;self.h=h;self.values=values;self.top=top;locations=places
    }
    /// Two digits are enough for a scale.
    private static func rounded(_ n:Double)->Double {
        let step=pow(10,max(0,floor(log10(max(1,n)))-1))
        return (n/step).rounded()*step
    }
    var ticks:[Int] {[0,0.25,0.5,0.75,1].map { Int(Self.rounded(top*pow($0,1/Self.curve))) }}
    func around(_ p:SIMD2<Double>,_ area:[Double])->Int {
        let c=Int(((p.x-area[0])/Self.cell).rounded(.down)),r=Int(((p.y-area[1])/Self.cell).rounded(.down))
        return c<0 || r<0 || c>=w || r>=h ? 0:Int(values[r*w+c])
    }
}

/// The middle of the map in metres and the metres in a point of the screen.
struct HeritageSight: Equatable, Sendable {var at:SIMD2<Double>,m:Double}

/// The map as a picture, painted away from the screen. While the view moves, the last one is shifted and stretched.
struct HeritagePicture: @unchecked Sendable {
    let image:CGImage
    let sight:HeritageSight,size:CGSize
    /// The record nearest to the middle, if one lies close enough to be chosen.
    let nearest:Int?
    /// From here on single sites can be told apart.
    static let single=110.0,closest=1.5

    static func paint(_ data:HeritageData,_ count:HeritageCount,_ v:HeritageSight,_ size:CGSize,_ scale:Double,heat:Bool,dots:Bool)->HeritagePicture? {
        let W=Int(size.width*scale),H=Int(size.height*scale),frame=data.map.frame,area=data.map.area
        guard let p=Pixels(W,H) else {return nil}
        let c=p.context,s=scale/v.m
        func tone(_ hex:String) {c.setFillColor(UIColor(Color(hex:hex)).cgColor)}
        tone("#f6efd9");c.fill(CGRect(x:0,y:0,width:W,height:H))
        // From here on metres from the corner of the frame. The first row of the picture lies in the north.
        c.translateBy(x:Double(W)/2-(v.at.x-frame[0])*s,y:Double(H)/2-(v.at.y-frame[1])*s);c.scaleBy(x:s,y:s)
        let seen=CGRect(x:v.at.x-frame[0]-size.width/2*v.m,y:v.at.y-frame[1]-size.height/2*v.m,width:size.width*v.m,height:size.height*v.m)
        if heat,let picture=count.picture {c.draw(picture,in:CGRect(x:area[0]-frame[0],y:area[1]-frame[1],width:Double(count.w)*HeritageCount.cell,height:Double(count.h)*HeritageCount.cell))}
        func add(_ shapes:[HeritageData.Shape]) {for shape in shapes where shape.box.intersects(seen) {c.addPath(shape.path)}}
        tone("#e3e4df")
        for shape in data.abroad where shape.box.intersects(seen) {c.addPath(shape.path);c.fillPath()}
        c.setStrokeColor(UIColor(Color(hex:"#5f6b6e")).cgColor);c.setLineWidth(1.8*v.m);c.setLineDash(phase:0,lengths:[8*v.m,5*v.m])
        add(data.frontier);c.strokePath()
        // The sea is everything but land: it covers the density outside the coast.
        tone("#cfdde2")
        c.addRect(seen.insetBy(dx:-10*v.m,dy:-10*v.m));add(data.sea);c.fillPath(using:.evenOdd)
        add(data.waters);c.fillPath()
        var nearest:Int?,limit=26*v.m
        let near=min(1,max(0,log(400/v.m)/log(400/25))),d=(1.4+near*7.6)*(1+near*0.5)*scale,strength=(0.13+0.82*min(1,near*1.6))*min(1,0.6+near*4),k=Int((d/2).rounded(.up))
        // Seen as a whole, the country fills a television at 400 metres a point. There the dots are faint, so that the density shows through.
        // A dot once as cover and colour, then laid over the map for each record.
        let side=2*k+1
        var cover=[Double](repeating:0,count:side*side),rim=cover
        for j in 0..<side {
            for i in 0..<side {
                let far=hypot(Double(i-k),Double(j-k)),a=min(1,max(0,d/2-far+0.5)),r=min(1,max(0,far-d/2*0.62+0.5))
                cover[j*side+i]=a*strength;rim[j*side+i]=d>=6*scale ? r:0
            }
        }
        let west=v.at.x-Double(W)/2/s,north=v.at.y+Double(H)/2/s
        if dots {
            data.x.withUnsafeBufferPointer { xs in
                data.y.withUnsafeBufferPointer { ys in
                    for i in count.chosen {
                        let x=Double(xs[Int(i)]),y=Double(ys[Int(i)]),a=Int((x-west)*s),b=Int((north-y)*s)
                        if a < -k || b < -k || a>=W+k || b>=H+k {continue}
                        for j in max(0,k-b)..<max(max(0,k-b),min(side,H-b+k)) {
                            for n in max(0,k-a)..<max(max(0,k-a),min(side,W-a+k)) {
                                let q=cover[j*side+n]
                                if q<=0 {continue}
                                let o=((b+j-k)*W+a+n-k)*4,r=rim[j*side+n]
                                p.data[o]=UInt8(Double(p.data[o])*(1-q)+(13+(255-13)*r)*q)
                                p.data[o+1]=UInt8(Double(p.data[o+1])*(1-q)+(64+(252-64)*r)*q)
                                p.data[o+2]=UInt8(Double(p.data[o+2])*(1-q)+(61+(242-61)*r)*q)
                            }
                        }
                        let far=hypot(x-v.at.x,y-v.at.y)
                        if v.m<=single,far<limit {limit=far;nearest=Int(i)}
                    }
                }
            }
        }
        return c.makeImage().map { HeritagePicture(image:$0,sight:v,size:size,nearest:nearest) }
    }
}

struct HeritageStart: Hashable {var at:[Double]?;var period,kind:String?}

@MainActor @Observable final class HeritageModel {
    private(set) var data:HeritageData?
    private(set) var count:HeritageCount?
    private(set) var picture:HeritagePicture?
    private(set) var sight=HeritageSight(at:.zero,m:1000)
    private(set) var failed=false
    var kind:Int? {didSet {if kind != oldValue {recount()}}}
    var era:Int? {didSet {if era != oldValue {recount()}}}
    var heat=true {didSet {stale=true}}
    var dots=true {didSet {stale=true}}
    /// The records at the chosen point, and the one that is open.
    private(set) var open:[Int]=[]
    private(set) var turn=0
    @ObservationIgnored var size=CGSize.zero {didSet {if size != oldValue {resized(oldValue)}}}
    @ObservationIgnored var scale=1.0
    @ObservationIgnored private var goal=HeritageSight(at:.zero,m:1000)
    @ObservationIgnored private var stale=true
    @ObservationIgnored private var painting=false
    @ObservationIgnored private var counting:Task<Void,Never>?
    @ObservationIgnored private var refs:[Substring]=[]
    private var still:Bool {UIAccessibility.isReduceMotionEnabled}
    static let edge=1.25

    func load(_ start:HeritageStart) async {
        guard data==nil else {return}
        guard let read=await Task.detached(priority:.userInitiated,operation:{ HeritageData.read() }).value else {failed=true;return}
        era=start.period.flatMap { id in read.map.eras.firstIndex { $0.id==id } }
        kind=start.kind.flatMap { id in read.map.kinds.firstIndex { $0.id==id } }
        data=read
        home();sight=goal
        if let at=start.at,at.count==3 {goal=HeritageSight(at:Utm.metres(at[1],at[0]),m:at[2]);bound();sight=goal}
        recount()
    }
    private func recount() {
        guard let data else {return}
        counting?.cancel()
        let (kind,era)=(kind,era)
        counting=Task {
            let made=await Task.detached(priority:.userInitiated) { HeritageCount(data,kind:kind,era:era) }.value
            guard !Task.isCancelled else {return}
            count=made;stale=true
            if let i=open.first,!made.shown[i] {close()}
        }
    }
    var frame:[Double] {data?.map.frame ?? [0,0,1,1]}
    var widest:Double {widest(size)}
    private func widest(_ s:CGSize)->Double {max((frame[2]-frame[0])/max(1,s.width-30),(frame[3]-frame[1])/max(1,s.height-30))}
    private func resized(_ old:CGSize) {
        guard data != nil else {return}
        // Who saw the whole country goes on seeing all of it.
        if goal.m>=widest(old)*0.999 {home();sight=goal} else {bound()}
        stale=true
    }
    private func bound() {
        goal.m=max(HeritagePicture.closest,min(widest,goal.m))
        goal.at.x=max(frame[0],min(frame[2],goal.at.x));goal.at.y=max(frame[1],min(frame[3],goal.at.y))
    }
    func home() {goal=HeritageSight(at:SIMD2((frame[0]+frame[2])/2,(frame[1]+frame[3])/2),m:widest)}
    var whole:Bool {sight.m>=widest*0.98}
    var nearest:Bool {sight.m<=HeritagePicture.closest*1.02}
    func zoom(_ k:Double) {goal.m/=k;bound()}
    func move(_ x:Double,_ y:Double) {goal.at+=SIMD2(x,-y)*goal.m*size.width*0.09;bound()}
    func go(_ town:HeritageData.Town) {close();goal=HeritageSight(at:SIMD2(town.at[0],town.at[1]),m:40);bound()}
    func select() {
        if !open.isEmpty,open.count>1 {turn=(turn+1)%open.count;return}
        if open.isEmpty,let i=picture?.nearest,let data,let count,picture?.sight==sight {
            open=[i]+count.chosen.map(Int.init).filter { $0 != i && data.place[$0]==data.place[i] };turn=0
            goal.at=SIMD2(Double(data.x[i]),Double(data.y[i]))
        }else {close();zoom(2)}
    }
    func close() {open=[];turn=0}
    var record:Int? {open.indices.contains(turn) ? open[turn]:nil}
    func number(_ i:Int)->String {
        struct Refs:Decodable {let all:String}
        if refs.isEmpty,let read:Refs=CollectionFiles.read("heritage/refs") {refs=read.all.split(separator:"\n",omittingEmptySubsequences:false)}
        return refs.indices.contains(i) ? String(refs[i]):""
    }
    /// The find that made a record part of the choice.
    func leading(_ i:Int)->HeritageData.Find? {
        let list=data?.finds(i) ?? []
        return list.first { (kind==nil || kind==$0.kind) && (era==nil || era==$0.era) } ?? list.first
    }
    func tick(_ dt:Double,_ input:PadInput) {
        guard let data,let count,size.width>1 else {return}
        if input.move != .zero {
            let far:Double=goal.m*size.width*0.6*dt
            goal.at.x+=Double(input.move.dx)*far;goal.at.y-=Double(input.move.dy)*far;bound()
        }
        if input.zoom != 0 {zoom(exp(input.zoom*1.6*dt))}
        if input.step != 0,!open.isEmpty {turn=(turn+input.step+open.count)%open.count}
        if sight != goal {
            let k=still ? 1:1-exp(-dt/0.12)
            let m:Double=sight.m*pow(goal.m/sight.m,k),at:SIMD2<Double>=sight.at+(goal.at-sight.at)*k
            var next=HeritageSight(at:at,m:m)
            if abs(next.m/goal.m-1)<0.001,simd_distance(next.at,goal.at)<0.3*goal.m {next=goal}
            sight=next
        }
        guard !painting,stale || picture?.sight != sight else {return}
        painting=true;stale=false
        // A little more than the screen shows, so that there is something at the edge while the map moves.
        let (v,room,scale,heat,dots)=(sight,CGSize(width:size.width*Self.edge,height:size.height*Self.edge),scale,heat,dots)
        Task {
            let made=await Task.detached(priority:.userInitiated) { HeritagePicture.paint(data,count,v,room,scale,heat:heat,dots:dots) }.value
            if let made {picture=made}
            painting=false
        }
    }
}

struct HeritageTV: View {
    let start:HeritageStart
    @State private var model=HeritageModel()
    @State private var full=false
    @Environment(\.displayScale) private var scale
    @AppStorage("languageDE") private var de=Lang.preferred
    @FocusState private var focused:String?
    private var tr:Lang {Lang(de:de)}

    var body: some View {
        Workspace(full:full) {panel} stage: {stage} dock: {dock}
            .onExitCommand(perform:full || !model.open.isEmpty ? { back() }:nil)
            .onFrame(full:full) { dt,input in
                if input.toggleFull {if full {leave()} else {full=true}}
                model.tick(dt,input)
            }
            .onAppear {
                Music.shared.set(.init(area:"A",from:-1700,to:-500))
                focus("map")
                #if DEBUG
                if UserDefaults.standard.bool(forKey:"full") {full=true}
                #endif
            }
            .task {await model.load(start)}
    }
    private func back() {if !model.open.isEmpty {model.close()} else {leave()}}
    private func leave() {full=false;focus("map")}
    private func focus(_ id:String) {Task {try? await Task.sleep(for:.milliseconds(80));focused=id}}
    private func year(_ y:Int)->String {tr.number(abs(y))+(y<0 ? tr(" BCE"," v. Chr."):tr(" CE"," n. Chr."))}
    private func plain(_ y:Int)->String {y<0 ? year(y):String(y)+tr(" CE"," n. Chr.")}
    private func span(_ f:HeritageData.Find)->String {
        guard let s=model.data?.map.spans[f.span] else {return ""}
        switch (s[0],s[1]) {
        case (nil,nil): return tr("undated","undatiert")
        case (let a?,let b) where a <= -250000: return b==1066 ? tr("prehistoric, no closer date","vorgeschichtlich, nicht näher datiert"):tr("before ","vor ")+(b.map(plain) ?? "?")
        case (let a,let b): return a==b ? a.map(plain) ?? "?":(a.map(plain) ?? "?")+" – "+(b.map(plain) ?? "?")
        }
    }
    private func name(_ i:Int)->String {
        guard let f=model.leading(i),let type=model.data?.map.types[f.type] else {return tr("Site without details","Fundstelle ohne Angaben")}
        return type.name[0].isEmpty ? tr("Unspecified","Ohne Angabe"):tr(type.name)
    }

    // The choice ---------------------------------------------------------------------
    private var panel:some View {
        VStack(alignment:.leading,spacing:14) {
            HStack {
                Text(tr("Known sites in Denmark","Bekannte Fundstellen in Dänemark")).font(.story(36)).fixedSize(horizontal:false,vertical:true).accessibilityAddTraits(.isHeader)
                Spacer(minLength:8)
                MusicButton(tr:tr)
            }.focusSection()
            ScrollView {
                VStack(alignment:.leading,spacing:14) {
                    if let map=model.data?.map,let count=model.count {
                        Choice(title:tr("Period","Zeit"),value:$model.era,options:[(nil,tr("All periods","Alle Zeiten"))]+map.eras.indices.filter { count.eras[$0] != nil || $0==model.era }.map { ($0,tr(map.eras[$0].name)+" (\(tr.number(count.eras[$0] ?? 0)))") }).accessibilityIdentifier("heritageEra")
                        Choice(title:tr("Kind of site","Art"),value:$model.kind,options:[(nil,tr("All kinds","Alle Arten"))]+map.kinds.indices.filter { count.kinds[$0] != nil || $0==model.kind }.sorted { (count.kinds[$0] ?? 0)>(count.kinds[$1] ?? 0) }.map { ($0,tr(map.kinds[$0].name)+" (\(tr.number(count.kinds[$0] ?? 0)))") }).accessibilityIdentifier("heritageKind")
                        Text(tr("\(tr.number(count.chosen.count)) records at \(tr.number(count.locations)) locations","\(tr.number(count.chosen.count)) Einträge an \(tr.number(count.locations)) Orten")).font(.system(size:25,weight:.semibold)).accessibilityIdentifier("heritageCount")
                        Switch(title:tr("Density","Dichte"),on:$model.heat)
                        Switch(title:tr("Single sites","Einzelne Fundstellen"),on:$model.dots)
                    }
                    Reading {
                        Text(tr("Every dot is an entry in the national register of finds and monuments, from the Ice Age to modern times. Go closer to choose one.","Jeder Punkt ist ein Eintrag im nationalen Register der Funde und Denkmäler, von der Eiszeit bis in die Neuzeit. Gehen Sie näher heran, um einen auszuwählen."))
                        Text(tr("The colour counts different locations within 10 km of each point. The scale follows the chosen period and kind.","Die Farbe zählt verschiedene Orte im Umkreis von 10 km. Die Skala richtet sich nach der gewählten Zeit und Art."))
                    }
                    Reading {
                        Text(tr("How to read it","So ist sie zu lesen")).font(.system(size:25,weight:.semibold)).foregroundStyle(Color.ink)
                        Text(tr("Dense areas are not simply where most people lived. They also show where museums searched, where roads and houses were built, and where ploughing spared the monuments.","Dichte Gebiete sind nicht einfach die am stärksten bewohnten. Sie zeigen auch, wo Museen gesucht haben, wo Straßen und Häuser gebaut wurden und wo der Pflug die Denkmäler verschont hat."))
                        Text(tr("Many sites have only a broad date. Positions are those of the register and can be approximate. Sites on the sea bed are dots without colour.","Viele Fundstellen sind nur grob datiert. Die Lage ist die des Registers und kann ungenau sein. Fundstellen am Meeresgrund sind Punkte ohne Farbe."))
                        Text(tr("Protected monuments may be visited with care. Digging and searching with a detector there are forbidden.","Geschützte Denkmäler darf man achtsam besuchen. Graben und Sondeln sind dort verboten."))
                    }
                    Reading {
                        Text(tr("Source","Quelle")).font(.system(size:25,weight:.semibold)).foregroundStyle(Color.ink)
                        Text("Fund og Fortidsminder, Slots- og Kulturstyrelsen, \(model.data?.map.date ?? ""). kulturarv.slks.dk")
                    }
                }.padding(.horizontal,12).padding(.vertical,8).padding(.bottom,50)
            }.padding(.horizontal,-12)
        }
    }
    private var dock:some View {
        HStack(spacing:14) {
            Button {full=true} label: {Label(tr("Move over the map","Über die Karte gehen"),systemImage:"arrow.up.left.and.arrow.down.right")}.buttonStyle(.tv(.prominent)).focused($focused,equals:"map").accessibilityIdentifier("heritageFull")
            IconButton(title:tr("Zoom out","Verkleinern"),icon:"minus") {model.zoom(1/1.6)}.disabled(model.whole)
            IconButton(title:tr("Zoom in","Vergrößern"),icon:"plus") {model.zoom(1.6)}.disabled(model.nearest).accessibilityIdentifier("heritageIn")
            Button(tr("All of Denmark","Ganz Dänemark")) {model.close();model.home()}.buttonStyle(.tv).disabled(model.whole).accessibilityIdentifier("heritageHome")
            if let towns=model.data?.map.towns {
                Menu {
                    ForEach(towns.sorted { tr($0.name).localizedCompare(tr($1.name)) == .orderedAscending },id:\.at) { town in Button(tr(town.name)) {model.go(town)} }
                } label: {Label(tr("Go to a town","Zu einer Stadt"),systemImage:"mappin.and.ellipse")}.menuStyle(.button).buttonStyle(.tv).accessibilityIdentifier("heritageTowns")
            }
            Spacer(minLength:0)
        }
    }

    // The map ------------------------------------------------------------------------
    private var stage:some View {
        GeometryReader { room in
            let v=model.sight
            ZStack {
                Color(hex:"#cfdde2")
                if let p=model.picture {
                    let k=p.sight.m/v.m
                    Image(decorative:p.image,scale:1).resizable().frame(width:p.size.width*k,height:p.size.height*k)
                        .position(x:room.size.width/2+(p.sight.at.x-v.at.x)/v.m,y:room.size.height/2-(p.sight.at.y-v.at.y)/v.m)
                    Canvas { ctx,size in names(&ctx,size,v) }
                }else if model.failed {
                    Text(tr("The sites could not be read.","Die Fundstellen ließen sich nicht lesen.")).font(.copy)
                }else {
                    VStack(spacing:16) {ProgressView();Text(tr("229,550 records are being read …","229.550 Einträge werden gelesen …")).font(.small)}
                }
            }
            .onChange(of:room.size,initial:true) {model.scale=scale;model.size=room.size}
        }
        .overlay(alignment:.topLeading) {if model.heat,let count=model.count {legend(count).padding(.leading,full ? 80:24).padding(.top,full ? 50:36)}}
        .overlay(alignment:.trailing) {if let i=model.record {card(i).padding(.trailing,full ? 80:64).padding(.vertical,44)}}
        .overlay(alignment:.bottom) {
            if full {
                Hint(text:GamePads.shared.connected ? tr("Sticks move · Triggers zoom · A selects a site · Y closes","Sticks bewegen · Trigger zoomen · A wählt eine Fundstelle · Y schließt"):
                    tr("Arrows move · Select a site or zoom in · Hold to zoom out · Back closes","Pfeile bewegen · Fundstelle auswählen oder vergrößern · Halten zum Verkleinern · Zurück schließt"))
            }
        }
        .mapRemote(full) {model.move($0,$1)} select: {model.select()} hold: {model.close();model.zoom(0.5)} exit: {back()}
        .accessibilityElement(children:.contain).accessibilityLabel(tr("Map of the sites","Karte der Fundstellen")).accessibilityValue(told).accessibilityIdentifier("heritageStage")
    }
    /// What lies in the middle: from afar a number, close by the site.
    private var told:String {
        guard let count=model.count,let data=model.data else {return ""}
        if model.sight.m<=HeritagePicture.single {return model.picture?.nearest.map(name) ?? tr("No site in the middle","Keine Fundstelle in der Mitte")}
        return tr("\(tr.number(count.around(model.sight.at,data.map.area))) locations within 10 km of the middle","\(tr.number(count.around(model.sight.at,data.map.area))) Orte im Umkreis von 10 km um die Mitte")
    }
    private func names(_ ctx:inout GraphicsContext,_ size:CGSize,_ v:HeritageSight) {
        guard let map=model.data?.map else {return}
        let near=model.widest/v.m,paper=Color(hex:"#fffdf5").opacity(0.9),ink=Color(hex:"#1d2a2b")
        var taken=[CGRect(x:0,y:0,width:full ? 520:470,height:full ? 190:176)]
        func write(_ text:String,_ at:CGPoint,_ font:Font) {
            for (x,y) in [(-2.0,0.0),(2,0),(0,-2),(0,2),(-1.4,-1.4),(1.4,1.4),(-1.4,1.4),(1.4,-1.4)] {ctx.draw(Text(text).font(font).foregroundStyle(paper),at:CGPoint(x:at.x+x,y:at.y+y),anchor:.leading)}
            ctx.draw(Text(text).font(font).foregroundStyle(ink),at:at,anchor:.leading)
        }
        for town in map.towns where town.rank<=(near<2 ? 0:near<5 ? 1:2) {
            let x=size.width/2+(town.at[0]-v.at.x)/v.m,y=size.height/2-(town.at[1]-v.at.y)/v.m
            guard x > -20,y>0,x<size.width+20,y<size.height else {continue}
            let font=Font.system(size:town.rank==0 ? 23:22,weight:.semibold),wide=ctx.resolve(Text(tr(town.name)).font(font)).measure(in:CGSize(width:600,height:60))
            let box=CGRect(x:x-8,y:y-wide.height/2,width:wide.width+22,height:wide.height)
            if taken.contains(where:{ $0.intersects(box) }) {continue}
            taken.append(box)
            let dot=Path(ellipseIn:CGRect(x:x-4,y:y-4,width:8,height:8))
            ctx.stroke(dot,with:.color(paper),lineWidth:5);ctx.fill(dot,with:.color(ink))
            write(tr(town.name),CGPoint(x:x+12,y:y),font)
        }
        let step=[1e5,5e4,2e4,1e4,5e3,2e3,1e3,500,200,100,50].first { $0/v.m<=190 } ?? 50,left=full ? 90.0:28,foot=size.height-(full ? 62:26)
        let bar=Path { $0.move(to:CGPoint(x:left,y:foot));$0.addLine(to:CGPoint(x:left+step/v.m,y:foot)) }
        ctx.stroke(bar,with:.color(paper),lineWidth:8);ctx.stroke(bar,with:.color(ink),lineWidth:3)
        write(step>=1000 ? "\(Int(step/1000)) km":"\(Int(step)) m",CGPoint(x:left,y:foot-20),.system(size:20,weight:.medium))
        if full || model.record != nil {
            let c=CGPoint(x:size.width/2,y:size.height/2),chosen=model.record != nil || model.picture?.nearest != nil && v.m<=HeritagePicture.single,r=v.m>HeritagePicture.single ? 10000/v.m:20.0
            let ring=Path(ellipseIn:CGRect(x:c.x-r,y:c.y-r,width:2*r,height:2*r))
            ctx.stroke(ring,with:.color(paper),lineWidth:8);ctx.stroke(ring,with:.color(chosen || v.m>HeritagePicture.single ? Color(hex:"#0b5c4d"):ink.opacity(0.6)),lineWidth:3.5)
            if model.record==nil {
                let font=Font.system(size:22,weight:.semibold)
                write(told,CGPoint(x:c.x+r+14,y:c.y),font)
            }
        }
    }
    private func legend(_ count:HeritageCount)->some View {
        let ramp=model.data?.map.ramp ?? [],colours=(0..<ramp.count/3).map { Color(red:ramp[$0*3]/255,green:ramp[$0*3+1]/255,blue:ramp[$0*3+2]/255) }
        return VStack(alignment:.leading,spacing:6) {
            Text(tr("Different locations within 10 km","Verschiedene Orte im Umkreis von 10 km")).font(.system(size:20,weight:.semibold))
            LinearGradient(colors:colours,startPoint:.leading,endPoint:.trailing).frame(height:16).clipShape(RoundedRectangle(cornerRadius:4))
            HStack(spacing:0) {
                ForEach(Array(count.ticks.enumerated()),id:\.offset) { i,n in
                    if i>0 {Spacer(minLength:0)}
                    Text(tr.number(n)+(i==4 ? "+":"")).font(.system(size:18)).monospacedDigit()
                }
            }
        }.foregroundStyle(Color(hex:"#1d2a2b")).frame(width:390).padding(16).background(Color(hex:"#fffdf5").opacity(0.94),in:RoundedRectangle(cornerRadius:14))
    }
    private func card(_ i:Int)->some View {
        let data=model.data,list=data?.finds(i) ?? [],where_=data.map { Utm.degrees(SIMD2(Double($0.x[i]),Double($0.y[i]))) } ?? (0,0),number=model.number(i),n=tr.locale
        return VStack(alignment:.leading,spacing:12) {
            Text(name(i)).font(.story(34)).fixedSize(horizontal:false,vertical:true).accessibilityIdentifier("heritageSite")
            ForEach(Array(list.prefix(5).enumerated()),id:\.offset) { _,f in
                if let type=data?.map.types[f.type],let era=data?.map.eras[f.era] {
                    VStack(alignment:.leading,spacing:2) {
                        Text(type.name[0].isEmpty ? tr("Unspecified","Ohne Angabe"):tr(type.name)).font(.system(size:24,weight:.semibold))+Text(type.danish.map { "  "+$0 } ?? "").font(.system(size:21).italic())
                        Text(tr(era.name)+" · "+span(f)).font(.system(size:21)).foregroundStyle(Color.quiet)
                    }
                }
            }
            if list.count>5 {Text(tr("and \(list.count-5) more in the record","und \(list.count-5) weitere im Eintrag")).font(.system(size:21))}
            if data?.kept[i]==true {Label(tr("Protected monument","Geschütztes Denkmal"),systemImage:"checkmark.shield").font(.system(size:22)).foregroundStyle(Color.accent)}
            VStack(alignment:.leading,spacing:2) {
                if !number.isEmpty {Text(tr("Site no. ","Nr. ")+number)}
                Text(where_.1.formatted(.number.precision(.fractionLength(5)).locale(n))+"°, "+where_.0.formatted(.number.precision(.fractionLength(5)).locale(n))+"°")
                Text("kulturarv.slks.dk/lokaliteter/"+String(data?.id[i] ?? 0))
            }.font(.system(size:20)).foregroundStyle(Color.quiet)
            if model.open.count>1 {
                Text(tr("\(model.turn+1) of \(model.open.count) at this point. Select shows the next.","\(model.turn+1) von \(model.open.count) an diesem Punkt. Auswählen zeigt den nächsten.")).font(.system(size:21,weight:.medium)).foregroundStyle(Color.accent)
            }
        }
        .foregroundStyle(Color.ink).frame(width:480,alignment:.leading).padding(26).background(Color.surface,in:RoundedRectangle(cornerRadius:20)).shadow(color:.black.opacity(0.25),radius:16,y:6)
    }
}
