import SwiftUI

/// The page of an archaeological site: its ground plan in every stage, what each part was and what happened there. Packed by scripts/tv-sites.mjs from the website's src/siteMuseum.
struct SiteData: Decodable, Sendable {
    struct Part:Decodable,Sendable {
        let kind:String
        let rank:Int
        let from,to,sure:Int?
        let size:Double?
        /// The middle and half the width in metres.
        let at:[Double]?
        /// Paths in decimetres.
        let area,line:String?
        let name,dates,text:[String]?
        func stands(_ year:Int)->Bool {(from ?? .min)<=year && (to ?? .max)>=year}
    }
    struct Sure:Decodable,Sendable {let level:String;let why:[String]}
    struct Stage:Decodable,Sendable {let year:Int;let name:[String];let since:Int?;let sure:Sure?}
    struct Model:Decodable,Sendable {let picture:String;let name,years,go:[String]}
    struct Old:Decodable,Sendable,Identifiable {let picture,small,credit:String;let title,year:[String];var id:String {picture}}
    struct Event:Decodable,Sendable {let event:Int;let when,name,text:[String];let source:String}
    let id,area:String
    let land,name,about:[String]
    let note:[String]?
    let usual:Int
    let box,view:[Double]
    let model:Model?
    let stages:[Stage]
    let parts:[Part]
    let old:[Old]?
    let events:[Event]
}
/// The colours of src/siteMuseum/drawing.js.
private struct SiteLook: Decodable, Sendable {
    let fills,lines:[String:String]
    let built:String
    static let shared:SiteLook=CollectionFiles.read("museums/site-look") ?? SiteLook(fills:[:],lines:[:],built:"")
}

@MainActor @Observable
final class SiteModel {
    struct Shape:Sendable {let area,line:Path?;let bounds:CGRect}
    let data:SiteData
    @ObservationIgnored let shapes:[Shape]
    var stage:Int {didSet {if let chosen,!data.parts[chosen].stands(year) {self.chosen=nil}}}
    var chosen:Int?
    /// What the sheet shows, in metres: west, north, east, south.
    var box:[Double]
    var year:Int {data.stages[stage].year}
    private init(_ data:SiteData,_ shapes:[Shape]) {self.data=data;self.shapes=shapes;stage=min(data.usual,data.stages.count-1);box=data.box}
    static func read(_ id:String) async->SiteModel? {
        guard let (data,shapes)=await Task.detached(operation:{ ()->(SiteData,[Shape])? in
            guard let data:SiteData=CollectionFiles.read("museums/sites/"+id),!data.stages.isEmpty else {return nil}
            return (data,data.parts.map { part in
                let area=part.area.map { Path(CGPath.svg($0)) },line=part.line.map { Path(CGPath.svg($0)) }
                let both=[area,line].compactMap { $0?.boundingRect }
                return Shape(area:area,line:line,bounds:both.dropFirst().reduce(both.first ?? .null) { $0.union($1) })
            })
        }).value else {return nil}
        return SiteModel(data,shapes)
    }
    /// The parts with a name in this stage, the main ones first.
    var named:[Int] {
        data.parts.indices.filter { data.parts[$0].name != nil && data.parts[$0].stands(year) }.sorted { a,b in
            let p=data.parts[a],q=data.parts[b]
            return (p.rank,-(p.size ?? 0),a)<(q.rank,-(q.size ?? 0),b)
        }
    }
    /// Each name once.
    var listed:[Int] {
        var seen=Set<String>()
        return Array(named.filter { seen.insert(data.parts[$0].name![0]).inserted }.prefix(40))
    }
    func whole() {box=data.box;chosen=nil}
    func scale(_ by:Double) {
        let x=(box[0]+box[2])/2,y=(box[1]+box[3])/2,wide=(box[2]-box[0])*by
        guard wide>12,wide<(data.box[2]-data.box[0])*3 else {return}
        box=[x-(x-box[0])*by,y-(y-box[1])*by,x+(box[2]-x)*by,y+(box[3]-y)*by]
    }
    func move(_ x:Double,_ y:Double) {
        let dx=(box[2]-box[0])*x,dy=(box[3]-box[1])*y
        box=[box[0]+dx,box[1]+dy,box[2]+dx,box[3]+dy]
    }
    func pick(_ i:Int) {
        chosen=i
        guard let at=data.parts[i].at else {return}
        let far=max(40,at[2]*2.6,(data.box[2]-data.box[0])*(at[2]>0 ? 0.08:0.25))
        box=[at[0]-far,at[1]-far*0.7,at[0]+far,at[1]+far*0.7]
    }
    /// What lies in the middle of the sheet, the uppermost part first. The city and its waters do not count.
    func pickMiddle() {
        let at=CGPoint(x:(box[0]+box[2])*5,y:(box[1]+box[3])*5)
        chosen=data.parts.indices.last { i in
            let part=data.parts[i]
            guard part.name != nil,!"ghiFVLP".contains(part.kind),part.stands(year) else {return false}
            if shapes[i].area?.contains(at,eoFill:true)==true {return true}
            return part.area==nil && shapes[i].line==nil && part.at.map { hypot($0[0]*10-at.x,$0[1]*10-at.y)<(box[2]-box[0])*0.2 }==true
        }
    }
}

/// The sheet, drawn as src/siteMuseum/drawing.js does it.
private struct SiteSheet: View, Animatable {
    let model:SiteModel
    let year:Int
    let chosen:Int?
    let tr:Lang
    var west,north,east,south:Double
    init(model:SiteModel,tr:Lang) {
        self.model=model;self.tr=tr;year=model.year;chosen=model.chosen
        west=model.box[0];north=model.box[1];east=model.box[2];south=model.box[3]
    }
    nonisolated var animatableData:AnimatablePair<AnimatablePair<Double,Double>,AnimatablePair<Double,Double>> {
        get {.init(.init(west,north),.init(east,south))}
        set {west=newValue.first.first;north=newValue.first.second;east=newValue.second.first;south=newValue.second.second}
    }
    private static let paper=Color(hex:"#f5edda"),ink=Color(hex:"#33211a")
    var body: some View {
        Canvas { ctx,size in
            let look=SiteLook.shared,k=1.6,w=size.width,h=size.height,foot=46.0
            ctx.fill(Path(CGRect(origin:.zero,size:size)),with:.color(Self.paper))
            let metre=min(w*0.88/max(east-west,1),(h-foot-20)*0.94/max(south-north,1),14*k),mx=(west+east)/2,my=(north+south)/2,cy=(h-foot)/2
            let turn=CGAffineTransform(a:metre/10,b:0,c:0,d:metre/10,tx:w/2-mx*metre,ty:cy-my*metre)
            func spot(_ at:[Double])->CGPoint {CGPoint(x:(at[0]-mx)*metre+w/2,y:(at[1]-my)*metre+cy)}
            let sheet=CGRect(origin:.zero,size:size)
            for (i,part) in model.data.parts.enumerated() {
                let kind=part.kind
                // Columns and seats need room.
                guard part.stands(year),!(["P","F"].contains(kind) && metre<0.35*k),!(kind=="L" && metre<1.1*k),!(kind=="R" && metre<0.25*k) else {continue}
                let shape=model.shapes[i],fill=Color(hex:look.fills[kind] ?? look.fills["x"] ?? "#a98d62")
                if shape.area==nil,shape.line==nil {
                    guard part.name != nil,!"ja".contains(kind),let at=part.at else {continue}
                    let p=spot(at),dot=Path(ellipseIn:CGRect(x:p.x-6,y:p.y-6,width:12,height:12))
                    ctx.fill(dot,with:.color(i==chosen ? .accent:fill));ctx.stroke(dot,with:.color(Self.ink),lineWidth:1);continue
                }
                guard sheet.intersects(shape.bounds.applying(turn).insetBy(dx:-20,dy:-20)) else {continue}
                let dash:[CGFloat]=part.sure==2 ? [5,4]:[]
                if let area=shape.area?.applying(turn) {
                    ctx.fill(area,with:.color(i==chosen ? Color(hex:"#e0a030"):fill.opacity(kind=="j" ? 0.45:kind=="R" ? 0.7:1)),style:FillStyle(eoFill:true))
                    if look.built.contains(kind) || i==chosen {ctx.stroke(area,with:.color(Self.ink),style:StrokeStyle(lineWidth:i==chosen ? 3:1.1,lineJoin:.round,dash:dash))}
                    else if kind=="g" {ctx.stroke(area,with:.color(Color(hex:"#b89a63")),lineWidth:1.3)}
                }
                if let way=shape.line?.applying(turn),let tone=look.lines[kind] {
                    let thick=switch kind {
                    case "r": max(1,min(10,Double([14,8,5,4][min(3,max(0,part.rank))])*metre/k))
                    case "h": max(1.6,min(9,12*metre/k))
                    case "w": max(1.3,min(5,3.5*metre/k))
                    case "L","R": max(0.4,min(1.2,0.35*metre/k))
                    default: max(1.2,min(8,6*metre/k))
                    }
                    func style(_ more:Double=0)->StrokeStyle {StrokeStyle(lineWidth:(thick+more)*k,lineCap:.round,lineJoin:.round,dash:kind=="q" ? [11,5]:dash)}
                    if kind=="r" {ctx.stroke(way,with:.color(Color(hex:"#c9b386")),style:style(1))}
                    ctx.stroke(way,with:.color(i==chosen ? Color(hex:"#e0a030"):Color(hex:tone).opacity(kind=="L" ? 0.45:1)),style:style())
                }
            }
            names(&ctx,size,foot,metre,spot)
            // The scale and the north.
            ctx.fill(Path(CGRect(x:0,y:h-foot,width:w,height:foot)),with:.color(Self.paper))
            ctx.fill(Path(CGRect(x:0,y:h-foot,width:w,height:1.3)),with:.color(Self.ink))
            let long:Double=[5000.0,2000,1000,500,200,100,50,20,10].first(where:{ $0*metre<w/3.4 }) ?? 5,bar=long*metre
            ctx.fill(Path(CGRect(x:28,y:h-28,width:bar/2,height:9)),with:.color(Self.ink))
            ctx.stroke(Path(CGRect(x:28,y:h-28,width:bar,height:9)),with:.color(Self.ink),lineWidth:1.5)
            ctx.draw(Text(long>=1000 ? "\(Int(long/1000)) km":"\(Int(long)) m").font(.story(21)).foregroundStyle(Self.ink),at:CGPoint(x:42+bar,y:h-24),anchor:.leading)
            var arrow=Path();arrow.move(to:CGPoint(x:w-32,y:h-8));arrow.addLine(to:CGPoint(x:w-32,y:h-38));arrow.move(to:CGPoint(x:w-39,y:h-29));arrow.addLine(to:CGPoint(x:w-32,y:h-38));arrow.addLine(to:CGPoint(x:w-25,y:h-29))
            ctx.stroke(arrow,with:.color(Self.ink),lineWidth:2)
            ctx.draw(Text("N").font(.story(21)).foregroundStyle(Self.ink),at:CGPoint(x:w-52,y:h-24),anchor:.trailing)
        }
    }
    /// The names of the main parts, as many as find room. The chosen one comes first.
    private func names(_ ctx:inout GraphicsContext,_ size:CGSize,_ foot:Double,_ metre:Double,_ spot:([Double])->CGPoint) {
        var taken:[CGRect]=[]
        let all=model.named,order=(chosen.map { [$0] } ?? [])+all.filter { $0 != chosen }
        for i in order {
            let part=model.data.parts[i]
            guard let at=part.at,let name=part.name,taken.count<=15 || i==chosen else {continue}
            let p=spot(at),big=at[2]*metre>110,y=p.y+(big ? 0:min(at[2]*metre,48)+16)
            let text=Text(tr(name)).font(.system(size:20,weight:i==chosen ? .bold:.medium)),box=ctx.resolve(text).measure(in:size),r=CGRect(x:p.x-box.width/2-6,y:y-box.height/2,width:box.width+12,height:box.height)
            guard r.minX>6,r.maxX<size.width-6,r.minY>6,r.maxY<size.height-foot-4,!taken.contains(where:{ $0.intersects(r) }) else {continue}
            taken.append(r)
            for (x,dy) in [(-2.0,0.0),(2,0),(0,-2),(0,2),(1.4,1.4),(-1.4,-1.4),(1.4,-1.4),(-1.4,1.4)] {ctx.draw(text.foregroundStyle(Self.paper.opacity(0.85)),at:CGPoint(x:p.x+x,y:y+dy))}
            ctx.draw(text.foregroundStyle(Self.ink),at:CGPoint(x:p.x,y:y))
        }
    }
}

struct SiteTV: View {
    let id:String
    @State private var model:SiteModel?
    @State private var missing=false
    @State private var full=false
    @State private var old:SiteData.Old?
    @AppStorage("languageDE") private var de=Lang.preferred
    private var tr:Lang {Lang(de:de)}
    var body: some View {
        Workspace(full:full) {
            if let model {SitePanel(model:model,tr:tr) {old=$0}}
        } stage: {
            ZStack {
                Color(hex:"#f5edda")
                if let model {
                    SiteSheet(model:model,tr:tr).accessibilityElement().accessibilityLabel(tr("Ground plan of ","Grundriss von ")+tr(model.data.name)+", "+tr(model.data.stages[model.stage].name))
                        .overlay(alignment:.topTrailing) {if let i=model.chosen {PartCard(part:model.data.parts[i],tr:tr).padding(28).padding(.top,full ? 30:0)}}
                        .overlay {if full {Image(systemName:"plus").font(.system(size:30,weight:.light)).foregroundStyle(Color(hex:"#33211a")).padding(.bottom,46)}}
                        .overlay(alignment:.bottom) {if full {Hint(text:tr("Arrows move the plan · Press: what lies in the middle · Hold: closer · Back: done","Pfeile bewegen den Plan · Drücken: was in der Mitte liegt · Halten: näher · Zurück: fertig")).padding(.bottom,40)}}
                        .mapRemote(full) { x,y in withAnimation(.easeOut(duration:0.2)) {model.move(x*0.12,y*0.12)}} select: {model.pickMiddle()} hold: {
                            withAnimation(.easeInOut(duration:0.35)) {if model.box[2]-model.box[0]<(model.data.box[2]-model.data.box[0])*0.12 {model.box=model.data.box} else {model.scale(0.62)}}
                        } exit: {if model.chosen != nil {model.chosen=nil} else {full=false}}
                }else if missing {ContentUnavailableView(tr("Plan not available","Plan nicht verfügbar"),systemImage:"exclamationmark.triangle")}
                else {ProgressView()}
            }
        } dock: {
            if let model {SiteDock(model:model,tr:tr) {full=true}}
        }
        .fullScreenCover(item:$old) { one in
            OldPicture(file:one.picture,words:OldPicture.named(tr(one.title),tr(one.year))+" · "+one.credit)
        }
        .task {
            guard model==nil else {return}
            model=await SiteModel.read(id);missing=model==nil
        }
    }
}
private struct PartCard: View {
    let part:SiteData.Part
    let tr:Lang
    var body: some View {
        Card(tone:.accent) {
            Text(tr(part.name ?? ["",""])).font(.story(30)).accessibilityIdentifier("partName")
            if let dates=part.dates,!tr(dates).isEmpty {Text(tr(dates)).font(.small).foregroundStyle(Color.quiet)}
            if let text=part.text,!tr(text).isEmpty {Text(tr(text)).font(.system(size:21)).fixedSize(horizontal:false,vertical:true)}
        }.frame(width:470,alignment:.leading)
    }
}
private struct SiteDock: View {
    let model:SiteModel
    let tr:Lang
    let move:()->Void
    var body: some View {
        HStack(spacing:14) {
            IconButton(title:tr("Closer","Näher heran"),icon:"plus.magnifyingglass") {withAnimation(.easeInOut(duration:0.35)) {model.scale(0.62)}}.accessibilityIdentifier("closer")
            IconButton(title:tr("Farther","Weiter weg"),icon:"minus.magnifyingglass") {withAnimation(.easeInOut(duration:0.35)) {model.scale(1/0.62)}}
            IconButton(title:tr("Whole site","Ganze Stätte"),icon:"arrow.up.left.and.down.right.and.arrow.up.right.and.down.left") {withAnimation(.easeInOut(duration:0.35)) {model.whole()}}
            Button(action:move) {Label(tr("Move","Bewegen"),systemImage:"dpad")}.buttonStyle(.tv).accessibilityIdentifier("movePlan")
            Rectangle().fill(Color.hairline).frame(width:1,height:50)
            ScrollViewReader { reader in
                ScrollView(.horizontal) {
                    HStack(spacing:10) {
                        ForEach(model.data.stages.indices,id:\.self) { i in Button(tr(model.data.stages[i].name)) {model.stage=i}.buttonStyle(.tv(on:i==model.stage)).accessibilityIdentifier("stage \(i+1)") }
                    }.padding(.vertical,8).padding(.horizontal,8)
                }.scrollIndicators(.hidden).onAppear {reader.scrollTo(model.stage,anchor:.center)}
            }
        }
    }
}
private struct SitePanel: View {
    let model:SiteModel
    let tr:Lang
    let enlarge:(SiteData.Old)->Void
    var body: some View {
        let data=model.data,stage=data.stages[model.stage]
        ScrollView {
            VStack(alignment:.leading,spacing:16) {
                Text(tr(data.land)).font(.system(size:22)).foregroundStyle(Color.quiet)
                Text(tr(data.name)).font(.story(44)).fixedSize(horizontal:false,vertical:true).accessibilityAddTraits(.isHeader).accessibilityIdentifier("siteName")
                Reading {Text(tr(data.about))}.padding(.horizontal,-16)
                if let own=data.model,let page=MuseumData.page(own.go) {
                    NavigationLink(value:page) {
                        HStack(spacing:16) {
                            DrawingImage(file:own.picture,size:320,ground:.clear).frame(width:150,height:94).clipShape(RoundedRectangle(cornerRadius:8))
                            VStack(alignment:.leading,spacing:3) {Text(tr("Walk around it in 3D","In 3D umhergehen"));Text(tr(own.name)+", "+tr(own.years)).font(.system(size:19)).opacity(0.75)}
                        }.frame(maxWidth:.infinity,alignment:.leading)
                    }.buttonStyle(.tv(.row)).accessibilityIdentifier("siteModel")
                }
                NavigationLink(value:Destination.history(area:data.area,look:.init(from:stage.year,to:stage.year,at:[data.view[0],data.view[1],data.view[2]]))) {Label(tr("On the map","Auf der Karte"),systemImage:"map")}.buttonStyle(.tv).accessibilityIdentifier("siteMap")
                if let sure=stage.sure {
                    Reading {
                        Label(sure.level=="reconstructed" ? tr("Plan reconstructed","Plan rekonstruiert"):tr("Plan estimated","Plan geschätzt"),systemImage:"ruler").font(.system(size:22,weight:.semibold))
                        Text(tr(sure.why)).font(.system(size:19)).foregroundStyle(Color.quiet)
                        if let note=data.note {Text(tr(note)).font(.system(size:19)).foregroundStyle(Color.quiet)}
                    }.padding(.horizontal,-16)
                }
                let listed=model.listed
                Text(tr("On the plan, ","Auf dem Plan, ")+tr(stage.name)).font(.story(30)).padding(.top,6)
                if listed.isEmpty {Text(tr("The plan names no part for this time.","Für diese Zeit nennt der Plan keinen Teil.")).foregroundStyle(Color.quiet)}
                ForEach(listed,id:\.self) { i in
                    let part=data.parts[i],fresh=stage.since.map { since in part.from.map { $0>since } ?? false } ?? false
                    Button {withAnimation(.easeInOut(duration:0.5)) {model.pick(i)}} label: {
                        HStack {Text(tr(part.name ?? [""]));Spacer();if fresh {Text(tr("new","neu")).font(.system(size:18,weight:.semibold)).foregroundStyle(Color.accentDeep)}}
                    }.buttonStyle(.tv(.row,on:i==model.chosen)).accessibilityIdentifier("part "+(part.name?[0] ?? ""))
                }
                if let old=data.old {
                    Text(tr("Old plans and views","Alte Pläne und Ansichten")).font(.story(30)).padding(.top,14)
                    ForEach(old) { one in
                        Button {enlarge(one)} label: {
                            HStack(spacing:16) {
                                DrawingImage(file:one.small,size:300,ground:.clear).frame(width:130,height:96)
                                VStack(alignment:.leading,spacing:3) {Text(tr(one.title));Text(tr(one.year)).font(.system(size:19)).opacity(0.75)}
                            }.frame(maxWidth:.infinity,alignment:.leading)
                        }.buttonStyle(.tv(.row)).accessibilityIdentifier("old")
                    }
                }
                if !data.events.isEmpty {
                    Text(tr("What happened here","Was hier geschah")).font(.story(30)).padding(.top,14)
                    ForEach(data.events,id:\.event) { e in
                        NavigationLink(value:Destination.history(area:data.area,event:e.event)) {
                            VStack(alignment:.leading,spacing:4) {
                                Text(tr(e.when)).font(.system(size:19)).opacity(0.7).monospacedDigit()
                                Text(tr(e.name)).font(.system(size:23,weight:.semibold))
                                Text(tr(e.text)).font(.system(size:20)).opacity(0.85)
                                Text(e.source).font(.system(size:17)).opacity(0.65)
                            }.lineLimit(nil).multilineTextAlignment(.leading).fixedSize(horizontal:false,vertical:true).frame(maxWidth:.infinity,alignment:.leading)
                        }.buttonStyle(.tv(.row))
                    }
                }
            }.padding(.horizontal,16).padding(.vertical,10).padding(.bottom,60)
        }.padding(.horizontal,-16)
    }
}

/// An old plan or view that fills the screen.
struct OldPicture: View {
    /// Some titles end with a sentence of their own.
    static func named(_ title:String,_ year:String)->String {title.hasSuffix(".") ? title+" "+year:title+", "+year}
    let file,words:String
    var body: some View {
        VStack(spacing:16) {
            DrawingImage(file:file,size:1900,ground:.clear).frame(maxWidth:.infinity,maxHeight:.infinity)
            Text(words).font(.system(size:22)).foregroundStyle(.white)
        }.padding(50).frame(maxWidth:.infinity,maxHeight:.infinity).background(Color.night).ignoresSafeArea().focusable().focusEffectDisabled().accessibilityElement(children:.combine).accessibilityIdentifier("oldPlan")
    }
}
