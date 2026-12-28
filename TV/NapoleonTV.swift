import SwiftUI

/// A painting or a portrait of the Napoleon museum, packed by scripts/tv-museums.mjs from the website's src/napoleonMuseum.
struct NapoleonPiece: Decodable, Sendable, Identifiable {
    struct Hall:Decodable,Sendable {
        let number:Int
        let title:[String]
        init(from decoder:Decoder) throws {
            var list=try decoder.unkeyedContainer()
            number=try list.decode(Int.self);title=try list.decode([String].self)
        }
    }
    let id:String
    let hall:Hall
    let wall,picture:String
    let ratio:Double
    let work:Bool?
    let name,text,credit:[String]
    let about:[[String]]
    let links:[MuseumData.Link]
    /// Of the museums of countries: what is uncertain, whether the picture stands without its background, and what is carved on it.
    let unsure:[String]?
    let cut:Bool?
    let stone:Inscription?
    static let all:[NapoleonPiece]=CollectionFiles.read("museums/napoleon-pieces") ?? []
    /// The photographs of the museum of the World Wars, packed by scripts/tv-wars.mjs.
    static let wars:[NapoleonPiece]=CollectionFiles.read("museums/worldwars-pieces") ?? []
    /// The exhibits of the museum of a country, packed by scripts/tv-countries.mjs.
    @MainActor static func of(_ country:String)->[NapoleonPiece] {
        if let kept=countries,kept.name==country {return kept.list}
        let list:[NapoleonPiece]=CollectionFiles.read("museums/"+country+"-pieces") ?? []
        countries=(country,list)
        return list
    }
    /// The museum that was read last. The others would only take up memory.
    @MainActor private static var countries:(name:String,list:[NapoleonPiece])?
}

/// Ways from a piece to other pages of the app.
struct MuseumLinks: View {
    let links:[MuseumData.Link]
    let tr:Lang
    var body: some View {
        if !links.isEmpty {
            Flow(spacing:12) {
                ForEach(links.indices,id:\.self) { i in
                    if let page=links[i].page {
                        NavigationLink(value:page) {Label(tr(links[i].name),systemImage:links[i].icon)}.buttonStyle(.tv).accessibilityIdentifier("museumLink")
                    }
                }
            }.focusSection()
        }
    }
}

/// The page of a painting or a portrait, on the wall of its hall.
struct NapoleonTV: View {
    @State private var id:String
    private let wars:Bool
    private let country:String?
    @AppStorage("languageDE") private var de=Lang.preferred
    init(id:String,wars:Bool=false,country:String?=nil) {_id=State(initialValue:id);self.wars=wars;self.country=country}
    var body: some View {
        let tr=Lang(de:de),all=country.map(NapoleonPiece.of) ?? (wars ? NapoleonPiece.wars:NapoleonPiece.all)
        Group {
            if let at=all.firstIndex(where:{ $0.id==id }) {page(all[at],at,all,tr)}
            else {ContentUnavailableView(tr("Page not available","Seite nicht verfügbar"),systemImage:"exclamationmark.triangle")}
        }.frame(maxWidth:.infinity,maxHeight:.infinity).foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
            .onAppear {if country==nil {Music.shared.set(wars ? .init(area:"1",from:1914,to:1918):.init(area:"N",from:1800,to:1815))}}
    }
    private func page(_ p:NapoleonPiece,_ at:Int,_ all:[NapoleonPiece],_ tr:Lang)->some View {
        // The picture is as large as its wall lets it be; a portrait is never drawn much larger than its file.
        let high=min(p.work==true ? 900:760,1000/p.ratio)
        return HStack(spacing:0) {
            ZStack {
                RadialGradient(colors:[Color(hex:p.wall).mix(with:.white,by:0.2),Color(hex:p.wall).mix(with:.black,by:0.15)],center:.center,startRadius:0,endRadius:800)
                if p.cut==true {
                    DrawingImage(file:p.picture,size:1800,ground:.clear).frame(width:high*p.ratio,height:high).shadow(color:.black.opacity(0.45),radius:18,y:14).id(p.id)
                }else if wars || country != nil {
                    DrawingImage(file:p.picture,size:1800,ground:.clear).frame(width:high*p.ratio,height:high).padding(16).background(Color(hex:"#1d1c1a"),ignoresSafeAreaEdges:[]).shadow(color:.black.opacity(0.5),radius:18,y:14).id(p.id)
                }else {GiltFrame {DrawingImage(file:p.picture,size:1800,ground:.clear).frame(width:high*p.ratio,height:high)}.id(p.id)}
            }.frame(width:1120).accessibilityElement().accessibilityLabel(tr(p.name))
            VStack(alignment:.leading,spacing:18) {
                HStack(spacing:14) {
                    IconButton(title:tr("Before","Davor"),icon:"chevron.left") {id=all[at-1].id}.disabled(at==0)
                    IconButton(title:tr("Next","Weiter"),icon:"chevron.right") {id=all[at+1].id}.disabled(at+1==all.count).accessibilityIdentifier("nextPiece")
                    Text("\(at+1) / \(all.count)").font(.small).monospacedDigit().foregroundStyle(Color.quiet)
                }.focusSection()
                ScrollView {
                    VStack(alignment:.leading,spacing:18) {
                        Text("\(p.hall.number) · "+tr(p.hall.title)).font(.system(size:22,weight:.semibold)).foregroundStyle(Color(hex:p.wall).mix(with:.black,by:0.2))
                        Text(tr(p.name)).font(.story(42)).fixedSize(horizontal:false,vertical:true).accessibilityAddTraits(.isHeader).accessibilityIdentifier("pieceName")
                        VStack(alignment:.leading,spacing:4) {ForEach(p.about.indices,id:\.self) {Text(tr(p.about[$0]))}}.font(.system(size:23)).foregroundStyle(Color.quiet)
                        Reading {Text(tr(p.text))}.padding(.horizontal,-16)
                        if let country,p.stone != nil {NavigationLink(value:Destination.stone(country,p.id)) {Label(tr("Read the inscription","Die Inschrift lesen"),systemImage:"text.viewfinder")}.buttonStyle(.tv).accessibilityIdentifier("readStone")}
                        if let unsure=p.unsure {Reading {Text(tr("What is uncertain: ","Was unsicher ist: ")).bold()+Text(tr(unsure))}.padding(.horizontal,-16)}
                        MuseumLinks(links:p.links,tr:tr)
                        Text(tr(p.credit)).font(.system(size:18)).foregroundStyle(Color.quiet)
                    }.padding(.horizontal,16).padding(.bottom,60).frame(maxWidth:.infinity,alignment:.leading)
                }.padding(.horizontal,-16).focusSection().id(p.id)
            }.padding(.leading,54).padding(.trailing,80).padding(.top,60).frame(maxWidth:.infinity,maxHeight:.infinity,alignment:.topLeading)
        }
    }
}
struct GiltFrame<Picture:View>: View {
    @ViewBuilder let picture:Picture
    var body: some View {
        picture.padding(5).background(Color(hex:"#5e3f0c"),ignoresSafeAreaEdges:[]).padding(20)
            .background(LinearGradient(colors:["#f0d68c","#a97a26","#e3bf66","#8d6118","#d9b159"].map { Color(hex:$0) },startPoint:.topLeading,endPoint:.bottomTrailing),ignoresSafeAreaEdges:[])
            .shadow(color:.black.opacity(0.5),radius:18,y:14)
    }
}

/// The march on Moscow after Minard's chart, in the numbers of src/napoleonMuseum/minard.js.
struct MarchData: Decodable, Sendable {
    /// Longitude, latitude, men and the day since the crossing of the Niemen.
    typealias Way=[[Double]]
    struct Wing:Decodable,Sendable {let out,back:Way}
    struct Cold:Decodable,Sendable {let lon,degrees:Double;let celsius:Int;let date:[String]}
    struct Place:Decodable,Sendable {let at:[Double];let name:[String]}
    struct Step:Decodable,Sendable {let day:Double;let men:Int;let date,title,text:[String];let links:[MuseumData.Link]}
    let advance,retreat:Way
    let wings:[Wing]
    let cold:[Cold]
    let places:[Place]
    let steps:[Step]
    let links:[MuseumData.Link]
    static let shared:MarchData?=CollectionFiles.read("napoleon/march")
    /// The way up to a day, its last point in between.
    static func until(_ way:Way,_ day:Double)->Way {
        var done=way.filter { $0[3]<=day }
        guard let last=done.last,done.count<way.count,day>last[3] else {return done}
        let next=way[done.count],share=(day-last[3])/(next[3]-last[3])
        done.append((0..<4).map { $0==2 ? last[2]:last[$0]+(next[$0]-last[$0])*share })
        return done
    }
}
/// The chart as src/napoleonMuseum/march.js draws it, 1000 by 460 points.
struct MarchChart: View, Animatable {
    let data:MarchData
    var day:Double
    let tr:Lang
    nonisolated var animatableData:Double {
        get {day}
        set {day=newValue}
    }
    private static func at(_ lon:Double,_ lat:Double)->CGPoint {CGPoint(x:40+(lon-23.8)*65.5,y:240-(lat-54.9)*120)}
    /// From this day on the army goes back.
    private static let turn=117.0
    var body: some View {
        Canvas { context,size in
            context.scaleBy(x:size.width/1000,y:size.width/1000)
            context.fill(Path(CGRect(x:0,y:0,width:1000,height:460)),with:.color(Color(hex:"#f3ecd9")))
            let out=Color(hex:"#d9a975"),back=Color(hex:"#2a2522"),blue=Color(hex:"#3c6c9a")
            func band(_ context:GraphicsContext,_ way:MarchData.Way,_ color:Color) {
                for (from,to) in zip(way,way.dropFirst()) {
                    var line=Path()
                    line.move(to:Self.at(from[0],from[1]));line.addLine(to:Self.at(to[0],to[1]))
                    context.stroke(line,with:.color(color),style:.init(lineWidth:max(1.4,to[2]/4600),lineCap:.round))
                }
            }
            context.drawLayer { idle in
                idle.opacity=0.17
                idle.drawLayer { layer in for way in [data.advance]+data.wings.map(\.out) {band(layer,way,out)} }
            }
            let gone=MarchData.until(data.advance,day),home=MarchData.until(data.retreat,day)
            for wing in data.wings {band(context,MarchData.until(wing.out,day),out)}
            band(context,gone,out)
            for wing in data.wings {band(context,MarchData.until(wing.back,day),back)}
            band(context,home,back)
            for place in data.places {
                let spot=Self.at(place.at[0],place.at[1]),at=CGPoint(x:spot.x,y:spot.y-(place.at[1]>54.9 ? 31:-13)),name=Text(tr(place.name)).font(.system(size:15,design:.serif))
                for (dx,dy) in [(-1.5,0),(1.5,0),(0,-1.5),(0,1.5)] {context.draw(name.foregroundStyle(Color(hex:"#f3ecd9")),at:CGPoint(x:at.x+dx,y:at.y+dy))}
                context.draw(name.foregroundStyle(Color(hex:"#41352a")),at:at)
            }
            if day>Self.turn {
                let frost=data.cold.filter { c in home.contains { $0[0]<=c.lon+0.6 } },low={ (c:MarchData.Cold) in CGPoint(x:Self.at(c.lon,0).x,y:352-c.degrees*2.1) }
                var line=Path()
                line.addLines(frost.map(low));context.stroke(line,with:.color(blue),lineWidth:1.6)
                for (i,c) in frost.enumerated() {
                    let at=low(c),dated=c.lon>30 || c.lon==28.5 || c.lon==25.3
                    context.fill(Path(ellipseIn:CGRect(x:at.x-3,y:at.y-3,width:6,height:6)),with:.color(blue))
                    context.draw(Text("\(c.celsius)°"+(dated ? " · "+tr(c.date):"")).font(.system(size:12)).foregroundStyle(Color(hex:"#2d5c88")),at:CGPoint(x:at.x,y:at.y+(c.lon==29.2 ? -14:i%2==1 && c.lon<29 ? 26:12)))
                }
            }
            if let now=(day>Self.turn ? home:gone).last ?? data.advance.first {
                let at=Self.at(now[0],now[1]),dot=Path(ellipseIn:CGRect(x:at.x-7,y:at.y-7,width:14,height:14))
                context.fill(dot,with:.color(Color(hex:"#b3261e")));context.stroke(dot,with:.color(.white),lineWidth:2.5)
            }
        }
    }
}
/// The march in nine steps: the band grows with the army and shrinks with it.
struct MarchWing: View {
    let tr:Lang
    @State private var now=0
    @State private var day=0.0
    @Environment(\.accessibilityReduceMotion) private var calm
    @FocusState private var focused:Int?
    var body: some View {
        if let data=MarchData.shared,data.steps.indices.contains(now) {
            let step=data.steps[now]
            VStack(alignment:.leading,spacing:22) {
                HStack(alignment:.top,spacing:46) {
                    MarchChart(data:data,day:day,tr:tr).frame(width:1160,height:1160*0.46).padding(12).background(Color(hex:"#3d2a1c")).shadow(color:.black.opacity(0.35),radius:12,y:8)
                        .accessibilityElement().accessibilityLabel(tr("The march on Moscow after Minard: the band is as wide as the army is large.","Der Marsch nach Moskau nach Minard: Das Band ist so breit, wie die Armee groß ist.")).accessibilityIdentifier("marchChart")
                    ScrollView {
                        VStack(alignment:.leading,spacing:14) {
                            Text(tr(step.date)).font(.system(size:24)).foregroundStyle(Color.quiet)
                            HStack(alignment:.firstTextBaseline,spacing:10) {
                                Text(men(step.men)).font(.story(52)).monospacedDigit().contentTransition(.numericText(value:Double(step.men)))
                                Text(tr("men","Mann")).font(.system(size:26)).foregroundStyle(Color.quiet)
                            }.accessibilityElement(children:.combine).accessibilityIdentifier("marchMen")
                            Text(tr(step.title)).font(.story(32)).fixedSize(horizontal:false,vertical:true).accessibilityAddTraits(.isHeader)
                            Text(tr(step.text)).font(.system(size:24)).lineSpacing(4).fixedSize(horizontal:false,vertical:true)
                            MuseumLinks(links:step.links+(now==0 ? data.links:[]),tr:tr)
                        }.padding(12).frame(maxWidth:.infinity,alignment:.leading)
                    }.padding(-12).frame(height:1160*0.46+24).focusSection()
                }
                HStack(spacing:10) {
                    ForEach(data.steps.indices,id:\.self) { i in
                        Button {go(i,data)} label: {
                            VStack(spacing:4) {
                                Text(tr(data.steps[i].date)).font(.system(size:18)).opacity(0.8)
                                Text(men(data.steps[i].men)).font(.system(size:23,weight:.semibold)).monospacedDigit()
                            }.lineLimit(1).minimumScaleFactor(0.6).padding(.vertical,6).frame(maxWidth:.infinity)
                        }.buttonStyle(.tv(on:i==now)).focused($focused,equals:i).accessibilityIdentifier("marchStep \(i+1)")
                    }
                }.focusSection().defaultFocus($focused,0)
                Text(tr("The band is as wide as the army is large, light on the way there and dark on the way back. Numbers and temperatures are those of Minard, converted from degrees Réaumur. Historians now put the army at over 600,000 with all reserves.","Das Band ist so breit, wie die Armee groß ist, hell auf dem Hinweg und dunkel auf dem Rückweg. Zahlen und Temperaturen sind die von Minard, umgerechnet aus Grad Réaumur. Historiker schätzen die Armee heute mit allen Reserven auf über 600.000 Mann.")).font(.system(size:19)).foregroundStyle(Color.quiet)
            }.padding(.horizontal,90).frame(maxWidth:.infinity,maxHeight:.infinity,alignment:.topLeading)
        }
    }
    private func men(_ n:Int)->String {n.formatted(.number.locale(Locale(identifier:tr.de ? "de_DE":"en_GB")))}
    /// Forwards the army marches, backwards it stands there at once.
    private func go(_ i:Int,_ data:MarchData) {
        let to=data.steps[i].day
        if calm || to<=day {day=to;now=i}
        else {
            withAnimation(.easeOut(duration:0.3)) {now=i}
            withAnimation(.linear(duration:1.1)) {day=to}
        }
    }
}
