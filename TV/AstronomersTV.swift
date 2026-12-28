import SwiftUI

/// One of the great astronomers, packed by scripts/tv-museums.mjs from the website's src/astronomers.js.
struct Astronomer: Decodable, Sendable, Identifiable {
    struct Place:Decodable,Sendable {let when,name,text:[String]}
    struct Work:Decodable,Sendable {let when,name:[String];let event:Int;let entry:String?}
    struct Kin:Decodable,Sendable {let id:String;let why:[String]}
    let id:String
    let name:[String]
    let born:Int
    let at,lived,room:[String]
    let wall:String
    let picture:String?
    let short,text:[String]
    let credit:[String]?
    /// A map of 480 by 270 points with the coast and the numbered places: the number stands at the first pair, the place is the second.
    let land:String?
    let dots:[[Double]]?
    let places:[Place]
    let works:[Work]
    let labs:[String]
    let kin:[Kin]
    let sources:[String]
    static let all:[Astronomer]=CollectionFiles.read("museums/astronomers-people") ?? []
}

/// The portrait, or a star where there is no free picture.
private struct StarPortrait: View {
    let person:Astronomer
    let width:Double
    var body: some View {
        ZStack {
            Color(hex:"#1d2440")
            if let picture=person.picture {DrawingImage(file:picture,size:width>200 ? 900:320,ground:.clear).aspectRatio(contentMode:.fill)}
            else {Image(systemName:"sparkle").font(.system(size:width*0.45)).foregroundStyle(Color(hex:"#f1d58a"))}
        }.frame(width:width,height:width*1.25).clipShape(RoundedRectangle(cornerRadius:width*0.04))
    }
}

/// Who learned from whom: stars from left to right in time, joined by lines. Those of the star in focus shine.
struct AstronomerChain: View {
    let tr:Lang
    @FocusState private var focused:String?
    private static let step=104.0,high=760.0,levels=[0.2,0.66,0.4,0.84,0.1,0.53,0.3,0.74]
    private let people=Astronomer.all.sorted { $0.born<$1.born }
    private func place(_ i:Int)->CGPoint {CGPoint(x:100+Double(i)*Self.step,y:40+Self.levels[i%Self.levels.count]*(Self.high-130))}
    var body: some View {
        let index=Dictionary(uniqueKeysWithValues:people.enumerated().map { ($0.element.id,$0.offset) })
        let own=focused.flatMap { index[$0] }.map { people[$0] }
        VStack(alignment:.leading,spacing:14) {
            Text(own.map { tr($0.name)+" · "+tr($0.short) } ?? tr("Each line joins two who learned from each other, helped each other or quarrelled.","Jede Linie verbindet zwei, die voneinander lernten, einander halfen oder stritten."))
                .font(.system(size:26)).foregroundStyle(Color.quiet).lineLimit(1).minimumScaleFactor(0.7).padding(.horizontal,90)
            ScrollView(.horizontal) {
                ZStack(alignment:.topLeading) {
                    Canvas { context,_ in
                        var drawn=Set<String>()
                        for (i,person) in people.enumerated() {
                            for kin in person.kin {
                                guard let k=index[kin.id],drawn.insert([person.id,kin.id].sorted().joined(separator:" ")).inserted else {continue}
                                let a=place(i),b=place(k),on=focused==person.id || focused==kin.id
                                var line=Path()
                                line.move(to:a);line.addQuadCurve(to:b,control:CGPoint(x:(a.x+b.x)/2,y:(a.y+b.y)/2-min(110,abs(a.x-b.x)*0.16)))
                                context.stroke(line,with:.color(on ? Color(hex:"#f1d58a"):.white.opacity(0.26)),lineWidth:on ? 4:2)
                            }
                        }
                    }.accessibilityHidden(true)
                    ForEach(people.indices,id:\.self) { i in
                        let person=people[i]
                        NavigationLink(value:Destination.astronomer(person.id)) {
                            VStack(spacing:4) {
                                Image(systemName:"sparkle").font(.system(size:34)).foregroundStyle(Color(hex:"#f1d58a"))
                                Text(tr(person.name)).font(.system(size:19,weight:.semibold)).lineLimit(2).multilineTextAlignment(.center).minimumScaleFactor(0.8)
                                Text(tr(person.at)).font(.system(size:16)).opacity(0.75)
                            }.frame(width:150)
                        }.buttonStyle(StarButton()).focused($focused,equals:person.id).accessibilityIdentifier("star "+person.id)
                            .position(x:place(i).x,y:place(i).y+42)
                    }
                }.frame(width:200+Double(people.count)*Self.step,height:Self.high).foregroundStyle(.white)
            }.scrollIndicators(.hidden).focusSection()
                .background(LinearGradient(colors:[Color(hex:"#0d1330"),Color(hex:"#1f2850")],startPoint:.top,endPoint:.bottom))
        }.frame(maxHeight:.infinity,alignment:.top)
    }
}
private struct StarButton: ButtonStyle {
    func makeBody(configuration:Configuration)->some View {Face(configuration:configuration)}
    private struct Face: View {
        let configuration:Configuration
        @Environment(\.isFocused) private var focused
        var body: some View {
            configuration.label.padding(6).background(Color.white.opacity(focused ? 0.2:0),in:RoundedRectangle(cornerRadius:14)).scaleEffect(focused ? 1.1:1).animation(.easeOut(duration:0.15),value:focused)
        }
    }
}

/// The page of an astronomer: life, places, events, instruments and the people the lines lead to.
struct AstronomerTV: View {
    @State private var id:String
    @AppStorage("languageDE") private var de=Lang.preferred
    @FocusState private var focused:String?
    init(id:String) {_id=State(initialValue:id)}
    var body: some View {
        let tr=Lang(de:de),people=Astronomer.all
        Group {
            if let at=people.firstIndex(where:{ $0.id==id }) {page(people[at],at,people,tr)}
            else {ContentUnavailableView(tr("Page not available","Seite nicht verfügbar"),systemImage:"exclamationmark.triangle")}
        }.frame(maxWidth:.infinity,maxHeight:.infinity).foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
            .onAppear {Music.shared.set(.init(area:ScienceData.area,from:1700,to:1800))}
    }
    private func page(_ p:Astronomer,_ at:Int,_ people:[Astronomer],_ tr:Lang)->some View {
        HStack(alignment:.top,spacing:60) {
            VStack(alignment:.leading,spacing:16) {
                HStack(spacing:14) {
                    IconButton(title:tr("Before","Davor"),icon:"chevron.left") {id=people[at-1].id}.disabled(at==0)
                    IconButton(title:tr("Next","Weiter"),icon:"chevron.right") {id=people[at+1].id}.disabled(at+1==people.count).focused($focused,equals:"next").accessibilityIdentifier("nextAstronomer")
                    Text("\(at+1) / \(people.count)").font(.small).monospacedDigit().foregroundStyle(Color.quiet)
                }.focusSection()
                StarPortrait(person:p,width:560)
                if let credit=p.credit {Text(tr(credit)).font(.system(size:17)).foregroundStyle(Color.quiet).lineLimit(3)}
            }.frame(width:560)
            ScrollView {
                VStack(alignment:.leading,spacing:18) {
                    Text(tr(p.room)+" · "+tr(p.lived)).font(.system(size:23,weight:.semibold)).foregroundStyle(Color(hex:p.wall))
                    Text(tr(p.name)).font(.story(48)).accessibilityAddTraits(.isHeader).accessibilityIdentifier("astronomerName")
                    Text(tr(p.short)).font(.story(28)).fixedSize(horizontal:false,vertical:true)
                    Reading {Text(tr(p.text))}
                    tools(p,tr)
                    if !p.kin.isEmpty {
                        Text(tr("Joined by a line","Durch eine Linie verbunden")).font(.story(30))
                        LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:16,alignment:.top),count:3),spacing:16) {
                            ForEach(p.kin,id:\.id) { kin in
                                if let other=people.first(where:{ $0.id==kin.id }) {
                                    Button {id=other.id;focused="next"} label: {
                                        HStack(spacing:14) {
                                            StarPortrait(person:other,width:84)
                                            VStack(alignment:.leading,spacing:4) {Text(tr(other.name)).font(.system(size:21,weight:.semibold));Text(tr(kin.why)).font(.system(size:18)).foregroundStyle(Color.quiet)}.multilineTextAlignment(.leading).lineLimit(3).minimumScaleFactor(0.8)
                                            Spacer(minLength:0)
                                        }.padding(12)
                                    }.buttonStyle(CoverButton()).accessibilityIdentifier("kin "+other.id)
                                }
                            }
                        }.focusSection()
                    }
                    if !p.works.isEmpty {
                        Text(tr("In the history of the world","In der Geschichte der Welt")).font(.story(30))
                        ForEach(p.works,id:\.event) { work in
                            // A discovery opens its own page, any other event the globe.
                            NavigationLink(value:work.entry.map { Destination.science(.init(entry:$0)) } ?? .history(area:ScienceData.area,event:work.event)) {
                                HStack(spacing:16) {
                                    Text(tr(work.when)).monospacedDigit().opacity(0.75).frame(width:150,alignment:.leading)
                                    Text(tr(work.name)).fontWeight(.semibold).multilineTextAlignment(.leading)
                                    Spacer(minLength:0)
                                    Image(systemName:work.entry==nil ? "globe.europe.africa":"flask").opacity(0.6)
                                }.font(.system(size:22))
                            }.buttonStyle(.tv(.row)).accessibilityIdentifier("astronomerWork")
                        }
                    }
                    if !p.places.isEmpty {LifePlaces(land:p.land,dots:p.dots,places:p.places,tr:tr)}
                    Text(tr("Sources: ","Quellen: ")+p.sources.joined(separator:" · ")).font(.system(size:18)).foregroundStyle(Color.quiet)
                }.padding(.horizontal,14).padding(.bottom,80).frame(maxWidth:.infinity,alignment:.leading)
            }.focusSection().id(p.id)
        }.padding(.horizontal,90).padding(.top,60)
    }
    @ViewBuilder private func tools(_ p:Astronomer,_ tr:Lang)->some View {
        let tables=ScienceData.shared?.tables.filter { $0.kind=="lab" && p.labs.contains($0.id) } ?? []
        if !tables.isEmpty {
            Flow(spacing:12) {
                ForEach(tables,id:\.id) { table in
                    NavigationLink(value:Destination.table(.init(kind:"lab",id:table.id))) {Label(tr("Try it: ","Ausprobieren: ")+tr(table.name),systemImage:"hand.tap")}.buttonStyle(.tv(.prominent)).accessibilityIdentifier("astronomerLab")
                }
            }.focusSection()
        }
    }
}
/// The map of a life with its numbered places, and what happened there. The map has 480 by 270 points.
struct LifePlaces: View {
    let land:String?
    let dots:[[Double]]?
    let places:[Astronomer.Place]
    let tr:Lang
    var body: some View {
        Text(tr("Places of a life","Orte eines Lebens")).font(.story(30))
        if let land,let dots {
            Canvas { context,size in
                let k=size.width/480,fit=CGAffineTransform(scaleX:k,y:k)
                context.fill(Path(CGPath.svg(land)).applying(fit),with:.color(Color(hex:"#e8e0cc")))
                var way=Path()
                way.addLines(dots.map { CGPoint(x:$0[0]*k,y:$0[1]*k) })
                context.stroke(way,with:.color(Color(hex:"#8a5a2c")),style:.init(lineWidth:3,dash:[8,7]))
                for (i,dot) in dots.enumerated() {
                    let at=CGPoint(x:dot[0]*k,y:dot[1]*k)
                    var pin=Path()
                    pin.move(to:at);pin.addLine(to:CGPoint(x:dot[2]*k,y:dot[3]*k))
                    context.stroke(pin,with:.color(Color(hex:"#8a5a2c")),lineWidth:2)
                    context.fill(Path(ellipseIn:CGRect(x:at.x-19,y:at.y-19,width:38,height:38)),with:.color(Color(hex:"#8a5a2c")))
                    context.draw(Text("\(i+1)").font(.system(size:22,weight:.bold)).foregroundStyle(.white),at:at)
                }
            }.frame(width:880,height:495).background(Color(hex:"#cfdfe6")).clipShape(RoundedRectangle(cornerRadius:16)).accessibilityHidden(true)
        }
        Reading {
            ForEach(places.indices,id:\.self) { i in
                HStack(alignment:.top,spacing:16) {
                    Text("\(i+1)").fontWeight(.bold).foregroundStyle(Color(hex:"#8a5a2c")).frame(width:34,alignment:.leading)
                    VStack(alignment:.leading,spacing:2) {
                        Text(tr(places[i].name)).fontWeight(.semibold)+Text("  "+tr(places[i].when)).foregroundStyle(Color.quiet)
                        if !tr(places[i].text).isEmpty {Text(tr(places[i].text))}
                    }
                }.font(.system(size:22))
            }
        }
    }
}
