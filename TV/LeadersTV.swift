import SwiftUI

/// All expeditions and those who led them, packed by scripts/tv-leaders.mjs from the website's src/expeditionLeaders.
struct LeadersData: Decodable, Sendable {
    struct Sketch:Decodable,Sendable {let line:String;let ends:[[Double]]}
    struct Row:Decodable,Sendable {
        let id,kind:String
        let year,km,era,leader:Int
        let when,title,name:[String]
        let with:[String]?
        let picture:String?
        let cut:Bool?
        /// The line of the journey, where there is no picture.
        let sketch:Sketch?
    }
    struct Leader:Decodable,Sendable {let row,km:Int;let rows:[Int];let out,years:[String]?;let known:Bool?;let terms:String}
    struct Era:Decodable,Sendable {let name:[String];let wall:String}
    struct Kind:Decodable,Sendable {let id:String;let name:[String]}
    struct World:Decodable,Sendable {struct Way:Decodable,Sendable {let kind,line:String};let size:[Double];let grid,land:String;let ways:[Way]}
    struct Time:Decodable,Sendable {
        struct Lane:Decodable,Sendable {let kind:String;let name:[String];let y,count:Int}
        struct Age:Decodable,Sendable {let x,count:Int;let name:[String]}
        let size:[Double]
        let lanes:[Lane]
        let eras:[Age]
        /// The journey, its place and its size, by time.
        let spots:[[Double]]
    }
    struct Best:Decodable,Sendable {let row:Int;let big,words:[String]}
    struct Store:Decodable,Sendable {struct Tile:Decodable,Sendable {let name,value:[String];let box:[Double]};let row:Int;let name,text,sum:[String];let tiles:[Tile]}
    struct Home:Decodable,Sendable {struct Own:Decodable,Sendable {let row,out,back:Int};let out,back,count:Int;let rows:[Own]}
    struct Beasts:Decodable,Sendable {let row,count:Int;let words:[String]}
    let rows:[Row]
    let leaders:[Leader]
    let eras:[Era]
    let kinds:[Kind]
    let figures:[[[String]]]
    let greeters:[Int]
    let world:World
    let time:Time
    let best,finds:[Best]
    let stores:[Store]
    let home:Home
    let animals:[Beasts]
    let checked:Int
    static let shared:LeadersData?=CollectionFiles.read("museums/leaders")
    /// The colour of a way of travel, on the page and on the dark map.
    static func tone(_ kind:String,dark:Bool=false)->Color {
        Color(hex:(dark ? ["sea":"#4a9df5","land":"#f0973a","river":"#2cc7a4","polar":"#b28cf0","air":"#ff6f96"]:["sea":"#2a78d6","land":"#c2670f","river":"#0d9a80","polar":"#8a5cc2","air":"#d0487a"])[kind] ?? "#888888")
    }
}
/// The page of one journey.
struct JourneyRecord: Decodable, Sendable {
    struct Big:Decodable,Sendable {let big,words:[String]}
    struct Bar:Decodable,Sendable {let value:Double;let name:[String]}
    struct Crowd:Decodable,Sendable {let out,home,gone:Int;let known:Bool}
    struct Sheet:Decodable,Sendable {let size:[Double];let outline:Bool?;let grid,land,line:String;let stops:[[Double]?]}
    struct Stop:Decodable,Sendable {let date,name:[String];let text:[String]?}
    let summary,note,unit:[String]?
    let points:[[String]]?
    let facts:[[[String]]]
    let crowd:Crowd?
    let carried,brought:[Big]?
    let load,costs:[Bar]?
    let sources:[String]?
    let from:String?
    let credit:[String]?
    let map:Sheet
    let stops:[Stop]
}
private func many(_ n:Int,_ tr:Lang)->String {n.formatted(.number.locale(tr.locale))}

/// A photograph without its background, a picture in a frame, or the line of the journey.
private struct Portrait: View {
    let row:LeadersData.Row
    let high:Double
    var body: some View {
        if let picture=row.picture {
            if row.cut==true {DrawingImage(file:picture,size:Int(high*2),ground:.clear).shadow(color:.black.opacity(0.45),radius:7,y:5)}
            else {Framed(file:picture,high:high*0.86)}
        }else if let sketch=row.sketch {
            Canvas { ctx,size in
                let k=min(size.width,size.height)/150
                ctx.translateBy(x:(size.width-150*k)/2,y:(size.height-150*k)/2);ctx.scaleBy(x:k,y:k)
                ctx.stroke(Path(CGPath.svg(sketch.line)),with:.color(.white.opacity(0.9)),style:StrokeStyle(lineWidth:2.4,lineCap:.round,lineJoin:.round))
                for p in sketch.ends where p.count==2 {ctx.fill(Path(ellipseIn:CGRect(x:p[0]-4,y:p[1]-4,width:8,height:8)),with:.color(.white))}
            }.accessibilityHidden(true)
        }
    }
}
/// A picture in a frame of its own shape.
private struct Framed: View {
    let file:String
    let high:Double
    @State private var image:UIImage?
    var body: some View {
        ZStack {
            if let image=image ?? Drawings.ready(file,Int(high*2)) {
                Image(uiImage:image).resizable().scaledToFit().padding(max(3,high*0.02)).background(Color(hex:"#2a1d12"),ignoresSafeAreaEdges:[]).padding(max(4,high*0.03)).background(Color(hex:"#b8893a"),ignoresSafeAreaEdges:[]).shadow(color:.black.opacity(0.45),radius:7,y:5).frame(maxHeight:high)
            }
        }.frame(maxWidth:.infinity,maxHeight:.infinity)
        .task(id:file) {image=await Drawings.read(file,Int(high*2))}
    }
}
private func wall(_ hex:String)->some View {
    RadialGradient(colors:[Color(hex:hex).mix(with:.white,by:0.4),Color(hex:hex).mix(with:.white,by:0.1)],center:UnitPoint(x:0.5,y:0.3),startRadius:0,endRadius:260)
}

struct LeadersTV: View {
    @AppStorage("languageDE") private var de=Lang.preferred
    @State private var view:String
    init(view:String?=nil) {_view=State(initialValue:view ?? "leaders")}
    var body: some View {
        let tr=Lang(de:de)
        Group {
            if let data=LeadersData.shared {
                VStack(alignment:.leading,spacing:16) {
                    HStack(spacing:16) {
                        Text(tr("Expeditions and their leaders","Expeditionen und ihre Leiter")).font(.story(44)).accessibilityAddTraits(.isHeader)
                        Button(tr("Leaders","Leiter")) {view="leaders"}.buttonStyle(.tv(on:view=="leaders")).accessibilityIdentifier("tab leaders")
                        Button(tr("In numbers","In Zahlen")) {view="numbers"}.buttonStyle(.tv(on:view=="numbers")).accessibilityIdentifier("tab numbers")
                        Spacer()
                        NavigationLink(value:Destination.expeditions("")) {Label(tr("Globe","Globus"),systemImage:"globe")}.buttonStyle(.tv)
                        MusicButton(tr:tr)
                    }.padding(.horizontal,90).focusSection()
                    if view=="numbers" {Numbers(data:data,tr:tr)} else {LeaderHall(data:data,tr:tr)}
                }.padding(.top,54)
            }else {ContentUnavailableView(tr("Page not available","Seite nicht verfügbar"),systemImage:"exclamationmark.triangle")}
        }.frame(maxWidth:.infinity,maxHeight:.infinity).foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
        .onAppear {Music.shared.set(.init(area:"A",from:1700,to:1850))}
    }
}

/// The map of all journeys and everyone who led one, by period.
private struct LeaderHall: View {
    let data:LeadersData
    let tr:Lang
    @State private var words=""
    @State private var kind=""
    @State private var order="time"
    @State private var told=false
    var body: some View {
        let asked=Archive.normalize(words).split(separator:" ").map(String.init)
        let fitting=data.leaders.indices.filter { i in
            let own=data.leaders[i]
            return (!told || own.known==true) && (kind.isEmpty || own.rows.contains { data.rows[$0].kind==kind }) && asked.allSatisfy(own.terms.contains)
        }
        let shown=data.eras.indices.map { era in (era,sorted(fitting.filter { data.rows[data.leaders[$0].rows[0]].era==era })) }.filter { !$0.1.isEmpty }
        ScrollView {
            LazyVStack(alignment:.leading,spacing:26) {
                hero
                VStack(alignment:.leading,spacing:14) {
                    HStack(spacing:16) {
                        SearchField(prompt:tr("Names, places, ships","Namen, Orte, Schiffe"),text:$words).frame(width:520).accessibilityIdentifier("findLeader")
                        Choice(title:tr("Way of travel","Art der Reise"),value:$kind,options:[("",tr("All ways of travel","Alle Arten zu reisen"))]+data.kinds.map { ($0.id,tr($0.name)) })
                        Choice(title:tr("Order","Reihenfolge"),value:$order,options:[("time",tr("By time","Nach Zeit")),("name",tr("By name","Nach Namen")),("km",tr("Farthest first","Weiteste zuerst"))])
                        Button {told.toggle()} label: {Label(tr("Crew and supplies known","Mannschaft und Ausrüstung bekannt"),systemImage:told ? "checkmark.circle.fill":"circle")}.buttonStyle(.tv(on:told)).accessibilityIdentifier("onlyTold")
                    }.focusSection()
                    Text(fitting.isEmpty ? tr("Nobody found. Try another word.","Niemand gefunden. Versuchen Sie ein anderes Wort."):tr("\(fitting.count) leaders and groups","\(fitting.count) Leiter und Gruppen")).font(.small).foregroundStyle(Color.quiet).accessibilityIdentifier("leaderCount")
                }.padding(.horizontal,90)
                ForEach(shown,id:\.0) { era,own in
                    VStack(alignment:.leading,spacing:14) {
                        HStack(alignment:.firstTextBaseline,spacing:18) {
                            Text(tr(data.eras[era].name)).font(.story(36))
                            Text("\(own.count)").font(.system(size:23)).foregroundStyle(Color.quiet)
                        }
                        ForEach(Array(stride(from:0,to:own.count,by:6)),id:\.self) { from in
                            HStack(alignment:.top,spacing:18) {
                                ForEach(own[from..<min(own.count,from+6)],id:\.self) { i in LeaderCard(data:data,leader:data.leaders[i],tr:tr) }
                                ForEach(0..<max(0,from+6-own.count),id:\.self) { _ in Color.clear.frame(maxWidth:.infinity,maxHeight:1) }
                            }.focusSection()
                        }
                    }.padding(.horizontal,90)
                }
                Text(tr("Photographs and statues stand free, paintings and prints hang in a frame. Where nobody was portrayed, the line of the journey stands in. Crew, supplies and results are given for \(data.checked) expeditions so far, each figure read in the source named on its page. Lengths are measured along the lines on the globe. For old journeys these are partly conjecture and tell the order of size.","Fotografien und Statuen stehen frei, Gemälde und Drucke hängen im Rahmen. Wo es kein Bildnis gibt, steht die Linie der Reise. Mannschaft, Ausrüstung und Ergebnisse sind bisher für \(data.checked) Expeditionen angegeben, jede Zahl nachgelesen in der Quelle auf ihrer Seite. Längen sind entlang der Linien auf dem Globus gemessen. Bei alten Reisen sind diese zum Teil vermutet und nennen die Größenordnung.")).font(.system(size:21)).foregroundStyle(Color.quiet).frame(maxWidth:1500,alignment:.leading).padding(.horizontal,90).padding(.vertical,20).focusable()
            }.padding(.bottom,40)
        }
    }
    private func sorted(_ list:[Int])->[Int] {
        switch order {
        case "name": return list.sorted { tr(data.rows[data.leaders[$0].row].name).localizedStandardCompare(tr(data.rows[data.leaders[$1].row].name)) == .orderedAscending }
        case "km": return list.sorted { data.leaders[$0].km>data.leaders[$1].km }
        default: return list.sorted { data.rows[data.leaders[$0].rows[0]].year<data.rows[data.leaders[$1].rows[0]].year }
        }
    }
    private var hero:some View {
        ZStack(alignment:.bottomLeading) {
            WorldLines(world:data.world).accessibilityElement().accessibilityLabel(tr("World map with the lines of all journeys","Weltkarte mit den Linien aller Reisen"))
            VStack(alignment:.leading,spacing:20) {
                Text(tr("Who led, what they carried, what they found","Wer sie führte, was sie mitnahmen, was sie fanden")).font(.story(40))
                HStack(alignment:.top,spacing:50) {
                    ForEach(data.figures.indices,id:\.self) { i in VStack(alignment:.leading,spacing:2) {Text(tr(data.figures[i][0])).font(.story(34));Text(tr(data.figures[i][1])).font(.system(size:20)).opacity(0.85)} }
                }
                Spacer(minLength:0)
                HStack(alignment:.bottom,spacing:6) {
                    ForEach(data.greeters,id:\.self) { i in
                        NavigationLink(value:Destination.leader(data.rows[i].id)) {
                            VStack(spacing:6) {
                                DrawingImage(file:data.rows[i].picture ?? "",size:420,ground:.clear).frame(width:118,height:185)
                                Text(tr(data.rows[i].name).split(separator:" ").last.map(String.init) ?? "").font(.system(size:18)).lineLimit(1).minimumScaleFactor(0.7)
                            }.frame(width:118)
                        }.buttonStyle(ExhibitButton()).accessibilityLabel(tr(data.rows[i].name)).accessibilityIdentifier("greeter "+data.rows[i].id)
                    }
                }.padding(.leading,-10).focusSection()
            }.padding(.horizontal,90).padding(.top,32).padding(.bottom,12)
        }.frame(height:560).foregroundStyle(.white).background(Color(hex:"#12222c"),ignoresSafeAreaEdges:[]).clipped()
    }
}
/// The lines of all journeys, drawn once.
private struct WorldLines: View {
    let world:LeadersData.World
    var body: some View {
        Canvas(rendersAsynchronously:true) { ctx,size in
            ctx.scaleBy(x:size.width/world.size[0],y:size.width/world.size[0])
            ctx.stroke(Path(CGPath.svg(world.grid)),with:.color(.white.opacity(0.07)),lineWidth:1)
            ctx.stroke(Path(CGPath.svg(world.land)),with:.color(.white.opacity(0.36)),lineWidth:1)
            ctx.blendMode = .plusLighter
            for way in world.ways {ctx.stroke(Path(CGPath.svg(way.line)),with:.color(LeadersData.tone(way.kind,dark:true).opacity(0.4)),style:StrokeStyle(lineWidth:1.3,lineJoin:.round))}
        }.mask {LinearGradient(colors:[.black.opacity(0.5),.black,.black.opacity(0.45)],startPoint:.top,endPoint:.bottom)}
    }
}
private struct LeaderCard: View {
    let data:LeadersData
    let leader:LeadersData.Leader
    let tr:Lang
    var body: some View {
        let row=data.rows[leader.row],n=leader.rows.count
        NavigationLink(value:Destination.leader(row.id)) {
            VStack(alignment:.leading,spacing:5) {
                Portrait(row:row,high:200).padding(.top,10).frame(maxWidth:.infinity).frame(height:210).background {wall(data.eras[data.rows[leader.rows[0]].era].wall)}.clipShape(RoundedRectangle(cornerRadius:12))
                    .overlay(alignment:.bottom) {Rectangle().fill(LeadersData.tone(row.kind)).frame(height:5)}
                Text(tr(row.name)).font(.system(size:22,weight:.semibold)).lineLimit(1)
                Text(n>1 ? tr("\(n) journeys, ","\(n) Reisen, ")+tr(leader.years ?? row.when):tr(row.title)+", "+tr(row.when)).font(.system(size:18)).opacity(0.75).lineLimit(2,reservesSpace:true)
                HStack(spacing:14) {
                    Text(many(leader.km,tr)+" km")
                    if let out=leader.out {Label(tr(out),systemImage:"person.2.fill")}
                }.font(.system(size:18)).lineLimit(1).minimumScaleFactor(0.7).opacity(0.85)
            }.multilineTextAlignment(.leading).frame(maxWidth:.infinity,alignment:.leading)
        }.buttonStyle(CardButton()).accessibilityLabel(tr(row.name)+", "+tr(row.title)).accessibilityIdentifier("leader "+row.id)
    }
}
private struct CardButton: ButtonStyle {
    func makeBody(configuration:Configuration)->some View {Face(configuration:configuration)}
    private struct Face: View {
        let configuration:Configuration
        @Environment(\.isFocused) private var focused
        var body: some View {
            configuration.label.padding(10).background(focused ? Color.tint:.clear,in:RoundedRectangle(cornerRadius:18))
                .overlay {RoundedRectangle(cornerRadius:18).strokeBorder(focused ? Color.accent:.clear,lineWidth:4)}
                .scaleEffect(configuration.isPressed ? 0.99:focused ? 1.04:1).animation(.easeOut(duration:0.15),value:focused)
        }
    }
}

/// The statistics, one picture at a time.
private struct Numbers: View {
    let data:LeadersData
    let tr:Lang
    @State private var part="time"
    @State private var far="sea"
    @State private var store=0
    @State private var order="worst"
    var body: some View {
        VStack(alignment:.leading,spacing:18) {
            ScrollView(.horizontal) {
                HStack(spacing:12) {
                    ForEach([("time",["Line of time","Zeitachse"]),("best",["Farthest, highest, deepest","Am weitesten, höchsten, tiefsten"]),("far",["Longest routes","Weiteste Wege"]),("store",["What they loaded","Was sie luden"]),("home",["Who came back","Wer zurückkam"]),("animals",["Animals","Tiere"]),("finds",["What they brought home","Was sie heimbrachten"])],id:\.0) { id,name in
                        Button(tr(name)) {part=id}.buttonStyle(.tv(on:part==id)).accessibilityIdentifier("numbers "+id)
                    }
                }.padding(.horizontal,90).padding(.vertical,8)
            }.scrollIndicators(.hidden).focusSection()
            switch part {
            case "best": tiles(data.best)
            case "finds": tiles(data.finds)
            case "far": page {farthest}
            case "store": page {loaded}
            case "home": page {home}
            case "animals": page {animals}
            default: TimeLine(data:data,tr:tr).padding(.horizontal,90)
            }
        }
    }
    private func page<Own:View>(@ViewBuilder _ own:()->Own)->some View {
        ScrollView {VStack(alignment:.leading,spacing:18) {own()}.padding(.horizontal,90).padding(.top,6).padding(.bottom,60).frame(maxWidth:.infinity,alignment:.leading)}.focusSection()
    }
    private func tiles(_ list:[LeadersData.Best])->some View {
        page {
            LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:20,alignment:.top),count:4),spacing:20) {
                ForEach(list,id:\.row) { own in
                    let row=data.rows[own.row]
                    NavigationLink(value:Destination.leader(row.id)) {
                        VStack(alignment:.leading,spacing:6) {
                            Portrait(row:row,high:200).padding(.top,10).frame(maxWidth:.infinity).frame(height:210).background {wall(data.eras[row.era].wall)}.clipShape(RoundedRectangle(cornerRadius:12))
                            Text(tr(own.big)).font(.story(34)).lineLimit(1).minimumScaleFactor(0.7)
                            Text(tr(own.words)).font(.system(size:20)).lineLimit(2,reservesSpace:true)
                            Text(tr(row.name)+", "+tr(row.when)).font(.system(size:18)).opacity(0.7).lineLimit(1)
                        }.multilineTextAlignment(.leading).frame(maxWidth:.infinity,alignment:.leading)
                    }.buttonStyle(CardButton()).accessibilityIdentifier("best "+row.id)
                }
            }
        }
    }
    /// A lying bar of a journey, which leads to its page.
    private func bar(_ i:Int,_ value:String,@ViewBuilder _ track:()->some View)->some View {
        let row=data.rows[i]
        return NavigationLink(value:Destination.leader(row.id)) {
            HStack(spacing:22) {
                VStack(alignment:.leading,spacing:1) {Text(tr(row.name)).font(.system(size:22,weight:.semibold));Text(tr(row.when)).font(.system(size:18)).opacity(0.7)}.lineLimit(1).frame(width:430,alignment:.leading)
                track().frame(maxWidth:.infinity,alignment:.leading)
                Text(value).font(.system(size:22,weight:.semibold)).monospacedDigit().lineLimit(1).frame(width:230,alignment:.trailing)
            }
        }.buttonStyle(.tv(.row)).accessibilityIdentifier("bar "+row.id)
    }
    @ViewBuilder private var farthest:some View {
        HStack(spacing:12) {ForEach(data.kinds,id:\.id) { kind in Button(tr(kind.name)) {far=kind.id}.buttonStyle(.tv(on:far==kind.id)).accessibilityIdentifier("far "+kind.id) }}.focusSection()
        let own=data.rows.indices.filter { data.rows[$0].kind==far && data.rows[$0].km>0 }.sorted { data.rows[$0].km>data.rows[$1].km }.prefix(9),most=Double(own.first.map { data.rows[$0].km } ?? 1)
        Text(tr("Kilometres of the line drawn on the globe.","Kilometer der Linie auf dem Globus.")).font(.system(size:21)).foregroundStyle(Color.quiet)
        ForEach(Array(own),id:\.self) { i in
            bar(i,many(data.rows[i].km,tr)+" km") {GeometryReader { room in Capsule().fill(LeadersData.tone(far)).frame(width:room.size.width*Double(data.rows[i].km)/most) }.frame(height:18)}
        }
    }
    @ViewBuilder private var loaded:some View {
        HStack(spacing:12) {ForEach(data.stores.indices,id:\.self) { i in Button(tr(data.stores[i].name)) {store=i}.buttonStyle(.tv(on:store==i)).accessibilityIdentifier("store \(i+1)") }}.focusSection()
        let own=data.stores[store],row=data.rows[own.row],small=own.tiles.filter { !fits($0.box) }
        HStack(alignment:.top,spacing:50) {
            ZStack(alignment:.topLeading) {
                ForEach(own.tiles.indices,id:\.self) { i in
                    let tile=own.tiles[i],w=tile.box[2]*11.2,h=tile.box[3]*6.6
                    VStack(alignment:.leading,spacing:2) {if fits(tile.box) {Text(tr(tile.name)).font(.system(size:20));Text(tr(tile.value)).font(.story(26))}}
                        .minimumScaleFactor(0.7).padding(10).foregroundStyle(.white).frame(width:max(2,w-4),height:max(2,h-4),alignment:.topLeading).background(Color(hex:"#8a4b1f").mix(with:.black,by:Double(min(i*7,35))/100),in:RoundedRectangle(cornerRadius:6)).offset(x:tile.box[0]*11.2,y:tile.box[1]*6.6)
                }
            }.frame(width:1120,height:660,alignment:.topLeading).accessibilityElement(children:.combine)
            VStack(alignment:.leading,spacing:14) {
                Text(tr(own.sum)).font(.story(40)).accessibilityIdentifier("storeSum")
                Text(tr(row.name)+", "+tr(row.when)).font(.system(size:24,weight:.semibold))
                Text(tr(own.text)).font(.system(size:24))
                if !small.isEmpty {Text(tr("The small ones: ","Die kleinen: ")+small.map { tr($0.name)+" "+tr($0.value) }.joined(separator:" · ")).font(.system(size:20)).foregroundStyle(Color.quiet)}
                NavigationLink(value:Destination.leader(row.id)) {Label(tr("To the expedition","Zur Expedition"),systemImage:"arrow.right")}.buttonStyle(.tv)
            }.fixedSize(horizontal:false,vertical:true)
        }
    }
    private func fits(_ box:[Double])->Bool {box[2]>15 && box[3]>13}
    @ViewBuilder private var home:some View {
        let all=data.home,back=Color(hex:"#2f8f6b"),lost=Color(hex:"#b5452f")
        HStack(alignment:.top,spacing:60) {
            VStack(alignment:.leading) {Text(many(all.back,tr)).font(.story(52)).foregroundStyle(back);Text(tr("came back","kamen zurück"))}
            VStack(alignment:.leading) {Text(many(all.out-all.back,tr)).font(.story(52)).foregroundStyle(lost);Text(tr("died or did not return","starben oder kehrten nicht zurück"))}
            Text(tr("\(many(all.out,tr)) people set out on these \(all.count) journeys. Only journeys for which a source gives both numbers are counted, so this is no average of all. The page of each tells who is counted.","\(many(all.out,tr)) Menschen brachen zu diesen \(all.count) Reisen auf. Gezählt sind nur Reisen, für die eine Quelle beide Zahlen nennt, es ist also kein Durchschnitt aller. Auf der Seite jeder Reise steht, wer gezählt ist.")).font(.system(size:21)).foregroundStyle(Color.quiet).frame(maxWidth:900,alignment:.leading)
        }.font(.system(size:23))
        HStack(spacing:12) {ForEach([("worst",["Hardest first","Schwerste zuerst"]),("large",["Largest first","Größte zuerst"]),("time",["By time","Nach Zeit"])],id:\.0) { id,name in Button(tr(name)) {order=id}.buttonStyle(.tv(on:order==id)).accessibilityIdentifier("order "+id) }}.focusSection()
        let own=all.rows.sorted { a,b in
            switch order {
            case "large": return a.out>b.out
            case "time": return data.rows[a.row].year<data.rows[b.row].year
            default:
                let p=Double(a.back)/Double(a.out),q=Double(b.back)/Double(b.out)
                return p==q ? a.out>b.out:p<q
            }
        }
        LazyVStack(spacing:4) {
            ForEach(own,id:\.row) { r in
                bar(r.row,tr("\(many(r.back,tr)) of \(many(r.out,tr))","\(many(r.back,tr)) von \(many(r.out,tr))")) {
                    GeometryReader { room in
                        HStack(spacing:3) {
                            if r.back>0 {Rectangle().fill(back).frame(width:max(3,(room.size.width-3)*Double(r.back)/Double(r.out)))}
                            if r.back<r.out {Rectangle().fill(lost)}
                        }
                    }.frame(height:18).clipShape(Capsule())
                }
            }
        }
    }
    @ViewBuilder private var animals:some View {
        Text(tr("One dot for each animal.","Ein Punkt für jedes Tier.")).font(.system(size:21)).foregroundStyle(Color.quiet)
        ForEach(data.animals,id:\.row) { own in
            bar(own.row,many(own.count,tr)+" "+tr(own.words)) {
                Canvas { ctx,size in
                    for i in 0..<own.count {ctx.fill(Path(ellipseIn:CGRect(x:Double(i%70)*14,y:Double(i/70)*14,width:10,height:10)),with:.color(Color(hex:"#8a4b1f")))}
                }.frame(height:Double((own.count+69)/70)*14)
            }
        }
    }
}
/// All journeys as circles. Left and right lead from one to the next, a press opens it.
private struct TimeLine: View {
    let data:LeadersData
    let tr:Lang
    @State private var at:Int
    @FocusState private var focused:Bool
    init(data:LeadersData,tr:Lang) {
        self.data=data;self.tr=tr
        _at=State(initialValue:data.time.spots.firstIndex { data.rows[Int($0[0])].id=="endeavour" } ?? 0)
    }
    var body: some View {
        let time=data.time,row=data.rows[Int(time.spots[at][0])],high=720.0,k=high/time.size[1]
        VStack(alignment:.leading,spacing:10) {
            NavigationLink(value:Destination.leader(row.id)) {
                VStack(alignment:.leading,spacing:12) {
                    HStack(spacing:22) {
                        Portrait(row:row,high:100).frame(width:110,height:100).background {wall(data.eras[row.era].wall)}.clipShape(RoundedRectangle(cornerRadius:10))
                        VStack(alignment:.leading,spacing:2) {
                            Text(tr(row.name)).font(.story(32)).accessibilityIdentifier("timeName")
                            Text(tr(row.title)).font(.system(size:23))
                            Text(tr(row.when)+" · "+many(row.km,tr)+" km").font(.system(size:20)).opacity(0.7)
                        }.lineLimit(1)
                        Spacer()
                        Text(tr("Left and right: the next journey · Press: open it","Links und rechts: die nächste Reise · Drücken: öffnen")).font(.system(size:19)).opacity(0.7)
                    }
                    ZStack(alignment:.topLeading) {
                        Swarm(data:data,tr:tr)
                        let s=time.spots[at],r=s[3]*k+6
                        Circle().strokeBorder(Color.ink,lineWidth:4).frame(width:2*r,height:2*r).offset(x:s[1]-r,y:s[2]*k-r)
                    }.frame(width:time.size[0],height:high)
                }.padding(12)
            }
            .buttonStyle(CardButton()).focused($focused)
            .onMoveCommand { way in
                if way == .left {at=max(0,at-1)} else if way == .right {at=min(time.spots.count-1,at+1)}
            }.accessibilityIdentifier("timeLine")
        }.padding(.horizontal,-10)
    }
}
private struct Swarm: View {
    let data:LeadersData
    let tr:Lang
    var body: some View {
        Canvas { ctx,size in
            let time=data.time,k=size.height/time.size[1]
            for (i,age) in time.eras.enumerated() {
                if i>0 {ctx.fill(Path(CGRect(x:Double(age.x),y:0,width:1.5,height:size.height)),with:.color(.hairline))}
                ctx.draw(Text(tr(age.name)).font(.system(size:20,weight:.semibold)),at:CGPoint(x:Double(age.x)+7,y:12),anchor:.leading)
                ctx.draw(Text("\(age.count)").font(.system(size:17)).foregroundStyle(Color.quiet),at:CGPoint(x:Double(age.x)+7,y:34),anchor:.leading)
            }
            for lane in time.lanes {ctx.draw(Text(tr(lane.name)+" · \(lane.count)").font(.system(size:18)).foregroundStyle(Color.quiet),at:CGPoint(x:0,y:Double(lane.y)*k+10),anchor:.leading)}
            for s in time.spots {
                let r=s[3]*k
                ctx.fill(Path(ellipseIn:CGRect(x:s[1]-r,y:s[2]*k-r,width:2*r,height:2*r)),with:.color(LeadersData.tone(data.rows[Int(s[0])].kind)))
            }
        }
    }
}

/// One expedition: who led it, who came along, what they carried and brought home, and its way.
struct LeaderTV: View {
    @State private var id:String
    @State private var record:JourneyRecord?
    @AppStorage("languageDE") private var de=Lang.preferred
    init(id:String) {_id=State(initialValue:id)}
    var body: some View {
        let tr=Lang(de:de)
        Group {
            if let data=LeadersData.shared,let row=data.rows.first(where:{ $0.id==id }) {page(data,row,tr)}
            else {ContentUnavailableView(tr("Page not available","Seite nicht verfügbar"),systemImage:"exclamationmark.triangle")}
        }.frame(maxWidth:.infinity,maxHeight:.infinity).foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
        .task(id:id) {
            let id=id
            let read=await Task.detached { ()->JourneyRecord? in CollectionFiles.read("leaders/"+id) }.value
            if !Task.isCancelled {record=read}
        }
    }
    private func page(_ data:LeadersData,_ row:LeadersData.Row,_ tr:Lang)->some View {
        let own=data.leaders[row.leader],order=data.leaders.indices.sorted { data.rows[data.leaders[$0].rows[0]].year<data.rows[data.leaders[$1].rows[0]].year },at=order.firstIndex(of:row.leader) ?? 0
        return HStack(spacing:0) {
            VStack(spacing:22) {
                Portrait(row:row,high:760).frame(width:520,height:780)
                if let credit=record?.credit {Text(tr(credit)).font(.system(size:16)).opacity(0.8).multilineTextAlignment(.center).lineLimit(4).padding(.horizontal,40)}
            }.frame(width:620).frame(maxHeight:.infinity).foregroundStyle(.white)
            .background {RadialGradient(colors:[Color(hex:data.eras[row.era].wall).mix(with:.white,by:0.25),Color(hex:data.eras[row.era].wall).mix(with:.black,by:0.25)],center:.center,startRadius:0,endRadius:760)}
            ScrollView {
                VStack(alignment:.leading,spacing:18) {
                    HStack(spacing:14) {
                        IconButton(title:tr("The leader before","Der Leiter davor"),icon:"chevron.left") {id=data.rows[data.leaders[order[max(0,at-1)]].row].id}.disabled(at==0)
                        IconButton(title:tr("The next leader","Der nächste Leiter"),icon:"chevron.right") {id=data.rows[data.leaders[order[min(order.count-1,at+1)]].row].id}.disabled(at+1==order.count).accessibilityIdentifier("nextLeader")
                        Spacer()
                        NavigationLink(value:Destination.journey(row.id)) {Label(tr("Follow on the globe","Auf dem Globus folgen"),systemImage:"globe")}.buttonStyle(.tv(.prominent)).accessibilityIdentifier("followJourney")
                    }.focusSection()
                    VStack(alignment:.leading,spacing:4) {
                        Text(tr(data.eras[row.era].name)).font(.system(size:22)).foregroundStyle(Color.quiet)
                        Text(tr(row.name)).font(.story(50)).fixedSize(horizontal:false,vertical:true).accessibilityAddTraits(.isHeader).accessibilityIdentifier("leaderName")
                        Text(tr(row.title)).font(.story(30)).fixedSize(horizontal:false,vertical:true)
                        if let with=row.with {Text(tr("With ","Mit ")+tr(with)).font(.system(size:22)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)}
                    }
                    if own.rows.count>1 {
                        Flow(spacing:12) {ForEach(own.rows,id:\.self) { i in Button(tr(data.rows[i].title)+", "+tr(data.rows[i].when)) {id=data.rows[i].id}.buttonStyle(.tv(on:data.rows[i].id==id)).accessibilityIdentifier("other "+data.rows[i].id) }}.focusSection()
                    }
                    if let record {
                        if let summary=record.summary {Reading {Text(tr(summary)).font(.system(size:27))}.padding(.horizontal,-16)}
                        let facts=[[row.when,["when","wann"]],[data.kinds.first { $0.id==row.kind }?.name ?? [""],["way of travel","Art der Reise"]],[[many(row.km,Lang(de:false))+" km",many(row.km,Lang(de:true))+" km"],["drawn on the globe","auf dem Globus gezeichnet"]]]+record.facts
                        Flow(spacing:34) {ForEach(facts.indices,id:\.self) { i in VStack(alignment:.leading,spacing:1) {Text(tr(facts[i][0])).font(.story(32));Text(tr(facts[i][1])).font(.system(size:19)).foregroundStyle(Color.quiet)}.padding(.bottom,8) }}
                        Record(record:record,kind:row.kind,tr:tr)
                    }
                }.padding(.horizontal,16).padding(.top,50).padding(.bottom,60).frame(maxWidth:.infinity,alignment:.leading)
            }.padding(.leading,34).padding(.trailing,48).focusSection().id(id)
        }
    }
}
private struct Record: View {
    let record:JourneyRecord
    let kind:String
    let tr:Lang
    var body: some View {
        if record.crowd != nil || record.note != nil {
            Reading {
                Text(tr("The people","Die Menschen")).font(.story(32))
                if let note=record.note {Text(tr(note))}
                if let crowd=record.crowd {People(crowd:crowd,tr:tr)}
            }.padding(.horizontal,-16)
        }
        if record.carried != nil || record.load != nil || record.costs != nil {
            Reading {
                Text(tr("What they carried","Was sie mitnahmen")).font(.story(32))
                list(record.carried)
                if let load=record.load {bars(tr("Weights in kilograms","Gewichte in Kilogramm"),load)}
                if let costs=record.costs {bars(tr("What it cost, in ","Was es kostete, in ")+tr(record.unit ?? [""]),costs)}
            }.padding(.horizontal,-16)
        }
        if record.points != nil || record.brought != nil {
            Reading {
                Text(tr("Results","Ergebnisse")).font(.story(32))
                list(record.brought)
                if let points=record.points {ForEach(tr.de ? points[1]:points[0],id:\.self) { point in HStack(alignment:.firstTextBaseline,spacing:12) {Text("•");Text(point)} }}
            }.padding(.horizontal,-16)
        }
        Reading {
            Text(tr("The route","Der Weg")).font(.story(32))
            RouteSheet(sheet:record.map,tone:LeadersData.tone(kind)).frame(width:1130,height:1130*record.map.size[1]/record.map.size[0]).clipShape(RoundedRectangle(cornerRadius:14)).accessibilityElement().accessibilityLabel(tr("Map of the route","Karte des Weges")).accessibilityIdentifier("routeSheet")
        }.padding(.horizontal,-16)
        LazyVStack(alignment:.leading,spacing:0) {
            ForEach(record.stops.indices,id:\.self) { i in
                let stop=record.stops[i]
                Reading {
                    HStack(alignment:.firstTextBaseline,spacing:16) {
                        Text("\(i+1)").font(.system(size:20,weight:.semibold)).monospacedDigit().foregroundStyle(LeadersData.tone(kind)).frame(width:40,alignment:.trailing)
                        VStack(alignment:.leading,spacing:2) {
                            HStack(alignment:.firstTextBaseline,spacing:14) {Text(tr(stop.name)).fontWeight(.semibold);Text(tr(stop.date)).font(.system(size:20)).foregroundStyle(Color.quiet)}
                            if let text=stop.text {Text(tr(text)).font(.system(size:22))}
                        }
                    }
                }
            }
        }.padding(.horizontal,-16)
        Reading {
            Text(tr("Sources","Quellen")).font(.system(size:22,weight:.semibold))
            Group {
                if let from=record.from {Text(tr("Course of the journey: ","Verlauf der Reise: ")+from)}
                if let sources=record.sources {Text(tr("Figures: ","Zahlen: ")+sources.joined(separator:"; "))}
                else {Text(tr("No checked figures on crew and supplies yet for this journey. Its length is measured on the globe.","Für diese Reise gibt es noch keine geprüften Zahlen zu Mannschaft und Ausrüstung. Ihre Länge ist auf dem Globus gemessen."))}
            }.font(.system(size:19)).foregroundStyle(Color.quiet)
        }.padding(.horizontal,-16)
    }
    @ViewBuilder private func list(_ own:[JourneyRecord.Big]?)->some View {
        if let own {
            ForEach(own.indices,id:\.self) { i in HStack(alignment:.firstTextBaseline,spacing:18) {Text(tr(own[i].big)).font(.story(32));Text(tr(own[i].words))} }
        }
    }
    private func bars(_ title:String,_ own:[JourneyRecord.Bar])->some View {
        let most=own.map(\.value).max() ?? 1
        return VStack(alignment:.leading,spacing:8) {
            Text(title).font(.system(size:22,weight:.semibold)).padding(.top,8)
            ForEach(own.indices,id:\.self) { i in
                HStack(spacing:16) {
                    Text(tr(own[i].name)).font(.system(size:21)).frame(width:360,alignment:.leading)
                    Capsule().fill(Color(hex:"#8a4b1f")).frame(width:max(4,480*own[i].value/most),height:14)
                    Text(own[i].value.formatted(.number.locale(tr.locale))).font(.system(size:21,weight:.semibold)).monospacedDigit()
                }
            }
        }
    }
}
/// One small figure for each person.
private struct People: View {
    let crowd:JourneyRecord.Crowd
    let tr:Lang
    private static let figure=Path(CGPath.svg("M2.7 3.4a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0 -4.6 0zM1.9 8.6a2.4 2.4 0 0 1 2.4-2.2h1.4a2.4 2.4 0 0 1 2.4 2.2v3.6H7v4.6H3v-4.6H1.9z"))
    private var parts:[(n:Int,tone:Color,name:String)] {
        let any=Color(hex:"#2a78d6")
        guard crowd.known else {return [(crowd.out,any,tr("set out","brachen auf"))]}
        return [(crowd.home,Color(hex:"#2f8f6b"),tr("came back","kamen zurück")),(crowd.gone,Color(hex:"#b5452f"),tr("did not come back","kamen nicht zurück")),(crowd.out-crowd.home-crowd.gone,any,tr("left on the way","verließen sie unterwegs"))].filter { $0.n>0 }
    }
    var body: some View {
        let parts=parts,wide=50,k=2.2
        VStack(alignment:.leading,spacing:12) {
            Canvas { ctx,_ in
                var i=0
                for part in parts {
                    for _ in 0..<part.n {
                        ctx.fill(Self.figure.applying(CGAffineTransform(a:k,b:0,c:0,d:k,tx:Double(i%wide)*10*k,ty:Double(i/wide)*18*k)),with:.color(part.tone));i+=1
                    }
                }
            }.frame(width:Double(wide)*10*k,height:Double((crowd.out+wide-1)/wide)*18*k)
            HStack(spacing:26) {ForEach(parts,id:\.name) { part in HStack(spacing:9) {Circle().fill(part.tone).frame(width:16,height:16);Text("\(part.n) ").bold()+Text(part.name)} }}.font(.system(size:21))
        }.accessibilityElement().accessibilityLabel(parts.map { "\($0.n) \($0.name)" }.joined(separator:", "))
    }
}
/// The way of one journey with its stops.
private struct RouteSheet: View {
    let sheet:JourneyRecord.Sheet
    let tone:Color
    var body: some View {
        Canvas { ctx,size in
            let k=size.width/sheet.size[0],edge=Color(hex:"#a9b7b4"),few=sheet.stops.count<=26
            ctx.fill(Path(CGRect(origin:.zero,size:size)),with:.color(Color(hex:"#dbe8ee")))
            ctx.scaleBy(x:k,y:k)
            ctx.stroke(Path(CGPath.svg(sheet.grid)),with:.color(edge.opacity(0.4)),lineWidth:0.8)
            let land=Path(CGPath.svg(sheet.land)),line=Path(CGPath.svg(sheet.line)),round=StrokeStyle(lineWidth:7,lineCap:.round,lineJoin:.round)
            ctx.fill(land,with:.color(Color(hex:"#f7f2e4")))
            if sheet.outline==true {ctx.stroke(land,with:.color(edge),lineWidth:1)}
            ctx.stroke(line,with:.color(.white),style:round);ctx.stroke(line,with:.color(tone),style:StrokeStyle(lineWidth:3.4,lineCap:.round,lineJoin:.round))
            for (i,stop) in sheet.stops.enumerated().reversed() {
                guard let stop,stop.count==2 else {continue}
                let r=few ? 14.0:5.5,dot=Path(ellipseIn:CGRect(x:stop[0]-r,y:stop[1]-r,width:2*r,height:2*r))
                ctx.fill(dot,with:.color(few ? tone:.white));ctx.stroke(dot,with:.color(few ? .white:tone),lineWidth:2.4)
                if few {ctx.draw(Text("\(i+1)").font(.system(size:16,weight:.semibold)).foregroundStyle(.white),at:CGPoint(x:stop[0],y:stop[1]))}
            }
        }
    }
}
