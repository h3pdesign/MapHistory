import SwiftUI

/// The museum of the Enlightenment, packed by scripts/tv-enlightenment.mjs from the website's src/enlightenmentMuseum.
struct Enlightened: Decodable, Sendable {
    /// Something told about people: when, what, the source and the way to the globe.
    struct Tale:Decodable,Sendable {let year:Int;let when,name,text:[String];let credit:String?;let go:[String]?}
    struct Stop:Decodable,Sendable {let at:[Double];let name:[String];let when:[String]?;let tales:[Tale]}
    struct Leg:Decodable,Sendable {let points:[Double];let sea:Bool?;let from,to:Int}
    /// A way on the map. Its view is longitude, latitude and zoom.
    struct Way:Decodable,Sendable {let colour:String;let year:Int?;let face:String?;let view:[Double];let stops:[Stop];let legs:[Leg]}
    struct Known:Decodable,Sendable {let id:String;let year,times:Int}
    struct Person:Decodable,Sendable,Identifiable {
        let id,wall,colour:String
        let name,lived,text:[String]
        let hung:Bool?
        let hall:[Int]
        let picture:String?
        let ratio:Double?
        let credit:[String]?
        let links,journeys:[MuseumData.Link]
        let way:Way
        let left,stories:[Tale]
        let met:[Known]
        let works:[String]
    }
    struct Work:Decodable,Sendable,Identifiable {
        let id,wall,picture,small:String
        let name,text,credit:[String]
        let about:[[String]]
        let hall:Int?
        let ratio:Double
        let people:[String]
    }
    struct Journey:Decodable,Sendable,Identifiable {let id,area:String;let group:Int;let name,when,text,who:[String];let lines:[[Double]];let way:Way}
    let view:[Double]
    let people:[Person]
    let works:[Work]
    let journeys:[Journey]
    static let shared:Enlightened?=CollectionFiles.read("museums/enlightenment-pages")
    private static let byID=Dictionary(uniqueKeysWithValues:(shared?.people ?? []).map { ($0.id,$0) })
    static func person(_ id:String)->Person? {byID[id]}
    static func work(_ id:String)->Work? {shared?.works.first { $0.id==id }}
}
/// The three rooms beside the halls.
struct EnlightenmentRooms: Decodable, Sendable {
    typealias Tale=Enlightened.Tale
    struct Step:Decodable,Sendable {let when:String;let title,text:[String]}
    struct Written:Decodable,Sendable {let title,text:[String]}
    struct Figure:Decodable,Sendable {let picture:String;let ratio:Double;let name:[String]}
    /// The line is in German and English.
    struct Play:Decodable,Sendable,Identifiable {let id:String;let title,first,about,truth,line:[String];let link:MuseumData.Link?;let cast:[Figure]}
    struct Poem:Decodable,Sendable,Identifiable {let id,year:String;let title,about:[String];let link:MuseumData.Link?;let verses:[[String]]}
    struct Pair:Decodable,Sendable {let text:[[String]];let words,from:[String]}
    struct Schiller:Decodable,Sendable {
        let life:[Step];let journeys:[String];let plays:[Play];let poems:[Poem];let goethe:Pair;let friends,pictures:[String];let grave:[Written];let stories:[Tale]
    }
    struct Promise:Decodable,Sendable {let article,words,verdict,text:[String];let links:[MuseumData.Link]}
    struct Dead:Decodable,Sendable {let name,number,note:[String];let least,most:Double}
    struct Estate:Decodable,Sendable {let name:[String];let part:Double}
    struct Voice:Decodable,Sendable,Identifiable {let id:String;let person:String?;let name,place,words,note:[String]}
    struct Side:Decodable,Sendable {let title:[String];let points:[[String]]}
    struct Letter:Decodable,Sendable {let when,where_,words,note:[String];let tone:Int;enum CodingKeys:String,CodingKey {case when,words,note,tone,where_="where"}}
    struct Uprising:Decodable,Sendable {
        let promises:[Promise];let dead:[Dead];let estates:[Estate];let voices:[Voice];let blame:[Written];let life:[Step];let against,pro:Side;let tones:[[String]];let letters:[Letter];let way:Enlightened.Way
    }
    struct Soul:Decodable,Sendable,Identifiable {let id:String;let town:[String];let guest:Bool?}
    struct Table:Decodable,Sendable {let name,where_,text,who:[String];let go:[String]?;enum CodingKeys:String,CodingKey {case name,text,who,go,where_="where"}}
    struct Stay:Decodable,Sendable,Identifiable {let id:String;let when:[String]}
    struct Circle:Decodable,Sendable {
        let from:Int;let years:[[Soul]];let names:[String:[String]];let meetings:[Tale];let tables:[Table];let voices:[Voice];let quarrels:[Tale];let clan:[Stay]
    }
    let schiller:Schiller
    let revolution:Uprising
    let circle:Circle
    static let shared:EnlightenmentRooms?=CollectionFiles.read("museums/enlightenment-rooms")
}

// MARK: Parts that the pages share

/// A portrait in an oval, or the initials where no free portrait exists.
struct OvalFace: View {
    let person:Enlightened.Person
    let width:Double
    let tr:Lang
    var body: some View {
        ZStack {
            Color(hex:person.colour).mix(with:.white,by:0.12)
            if let picture=person.picture {DrawingImage(file:picture,size:width>150 ? 640:240,ground:.clear).aspectRatio(person.ratio ?? 0.75,contentMode:.fill)}
            else {Text(tr(person.name).split(whereSeparator:{ " -".contains($0) }).filter { $0.first?.isUppercase==true }.prefix(3).map { String($0.prefix(1)) }.joined()).font(.story(width*0.34)).foregroundStyle(.white)}
        }.frame(width:width,height:width*1.28).clipShape(Ellipse()).overlay {Ellipse().strokeBorder(Color(hex:person.colour),lineWidth:max(2,width*0.025))}.accessibilityHidden(true)
    }
}
/// A small portrait with a name that leads to the page of a person. Schiller has a room of his own.
struct MuseumFace: View {
    let id:String
    var note:String?
    let tr:Lang
    var body: some View {
        if let p=Enlightened.person(id) {
            NavigationLink(value:Self.page(id)) {
                HStack(spacing:14) {
                    OvalFace(person:p,width:58,tr:tr)
                    VStack(alignment:.leading,spacing:2) {
                        Text(tr(p.name)).font(.system(size:21,weight:.semibold)).lineLimit(2).minimumScaleFactor(0.8)
                        if let note {Text(note).font(.system(size:18)).opacity(0.8).lineLimit(2)}
                    }.multilineTextAlignment(.leading)
                }.padding(.trailing,8)
            }.buttonStyle(.tv).accessibilityIdentifier("person "+id)
        }
    }
    static func page(_ id:String)->Destination {id=="schiller" ? .museum("enlightenment",view:"schiller"):.enlightenment("person/"+id)}
}
/// What happened, with its source. A press leads to the place on the globe, where the map knows the event.
struct TaleRow: View {
    let tale:Enlightened.Tale
    let tr:Lang
    var body: some View {
        if let page=tale.go.flatMap(MuseumData.page) {NavigationLink(value:page) {words}.buttonStyle(.tv(.row)).accessibilityIdentifier("tale")}
        else {Reading {words}}
    }
    private var words:some View {
        HStack(alignment:.top,spacing:18) {
            Text(tr(tale.when)).fontWeight(.semibold).monospacedDigit().frame(width:78,alignment:.leading)
            VStack(alignment:.leading,spacing:3) {
                Text(tr(tale.name)).fontWeight(.semibold)
                Text(tr(tale.text))
                if let credit=tale.credit {Text(credit).font(.system(size:17)).opacity(0.65)}
            }.multilineTextAlignment(.leading).lineLimit(nil).fixedSize(horizontal:false,vertical:true)
            Spacer(minLength:0)
            if tale.go != nil {Image(systemName:"globe.europe.africa").opacity(0.55)}
        }.font(.system(size:22)).lineSpacing(3)
    }
}
private struct WorkThumb: View {
    let id:String
    let tr:Lang
    var body: some View {
        if let w=Enlightened.work(id) {
            NavigationLink(value:Destination.enlightenment("work/"+id)) {
                VStack(spacing:10) {
                    DrawingImage(file:w.small,size:480,ground:.clear).aspectRatio(w.ratio,contentMode:.fit).frame(height:210)
                    Text(tr(w.name)).font(.system(size:20,weight:.semibold)).lineLimit(2,reservesSpace:true).multilineTextAlignment(.center).frame(width:max(200,210*w.ratio))
                }.padding(14)
            }.buttonStyle(CoverButton()).accessibilityIdentifier("work "+id)
        }
    }
}

/// The map on which a portrait travels: numbered stops, the way between them, and below what happened at the stop.
/// src/enlightenmentMuseum/travelMap.js does the same on the website.
struct TravelMap: View {
    let way:Enlightened.Way
    let tr:Lang
    @State private var at=0
    @State private var going=false
    /// The leg under way, since when and how long.
    @State private var ride:(leg:Int,from:Date,time:Double)?
    @State private var camera:WorldCamera
    @State private var face:UIImage?
    @Environment(\.accessibilityReduceMotion) private var calm
    init(way:Enlightened.Way,tr:Lang) {
        self.way=way;self.tr=tr
        let camera=WorldCamera()
        camera.jump(lon:way.view[0],lat:way.view[1],zoom:way.view[2])
        _camera=State(initialValue:camera)
    }
    var body: some View {
        // Read here, so that the map is drawn again when the portrait arrives and when the way goes on.
        let face=face,ride=ride
        VStack(spacing:0) {
            LandMap(camera:camera,year:way.year,tr:tr) { projection in
                TimelineView(.animation(paused:ride==nil)) { clock in
                    let lines=way.legs.map { projection.path(Self.points($0.points)) }
                    Canvas { ctx,size in draw(&ctx,size,projection,lines,face,clock.date) }
                }
            }
            told
        }
        .task {if let file=way.face {self.face=await Drawings.read(file,240)}}
        .task(id:going) {if going {await travel()}}
    }
    static func points(_ flat:[Double])->[Position] {stride(from:0,to:flat.count-1,by:2).map { Position(x:flat[$0],y:flat[$0+1]) }}
    private var told:some View {
        let stop=way.stops[min(at,way.stops.count-1)]
        return HStack(alignment:.top,spacing:26) {
            if way.stops.count>1 {
                HStack(spacing:10) {
                    IconButton(title:tr("Stop before","Station davor"),icon:"chevron.left") {go(at-1)}.disabled(at==0).accessibilityIdentifier("stopBefore")
                    IconButton(title:going ? "Pause":tr("Travel along","Mitreisen"),icon:going ? "pause.fill":"play.fill") {if !going,at>=way.stops.count-1 {go(0)};going.toggle()}.accessibilityIdentifier("travel")
                    IconButton(title:tr("Next stop","Nächste Station"),icon:"chevron.right") {go(at+1)}.disabled(at==way.stops.count-1).accessibilityIdentifier("stopNext")
                }.focusSection()
            }
            ScrollView {
                VStack(alignment:.leading,spacing:8) {
                    HStack(alignment:.firstTextBaseline,spacing:14) {
                        Text("\(at+1). "+tr(stop.name)).font(.story(30)).accessibilityIdentifier("stopName")
                        if let when=stop.when {Text(tr(when)).font(.system(size:21)).opacity(0.75)}
                    }
                    ForEach(stop.tales.indices,id:\.self) { i in
                        let t=stop.tales[i]
                        VStack(alignment:.leading,spacing:2) {
                            Text(tr(t.name)+(t.when==stop.when ? "":", "+tr(t.when))).font(.system(size:22,weight:.semibold))
                            Text(tr(t.text)).font(.system(size:22)).lineSpacing(3)
                        }.fixedSize(horizontal:false,vertical:true)
                    }
                }.padding(.vertical,2).padding(.horizontal,12).frame(maxWidth:.infinity,alignment:.leading).background {Scrolls(many:stop.tales.count>1)}
            }.id(at)
        }.foregroundStyle(.white).padding(.leading,40).padding(.trailing,24).padding(.vertical,22).frame(height:270,alignment:.top).background(Color(hex:"#1b2026"))
    }
    private func go(_ to:Int) {going=false;ride=nil;at=min(max(0,to),way.stops.count-1)}
    private func travel() async {
        func wait(_ seconds:Double) async->Bool {(try? await Task.sleep(for:.seconds(seconds))) != nil}
        guard await wait(0.5) else {return}
        while let leg=way.legs.firstIndex(where:{ $0.from>=at }) {
            let path=Self.points(way.legs[leg].points),long=zip(path,path.dropFirst()).reduce(0) { $0+$1.0.distance(to:$1.1) }
            let time=calm ? 0:max(0.7,min(5.2,long*way.view[2]*0.075))
            ride=(leg,.now,time)
            guard await wait(time) else {return}
            ride=nil;at=way.legs[leg].to
            // Time to read what happened there.
            let words=way.stops[at].tales.first.map { tr($0.name).count+tr($0.text).count } ?? 0
            guard await wait(words==0 ? 1:3+0.06*Double(words)) else {return}
        }
        going=false
    }
    private func draw(_ ctx:inout GraphicsContext,_ size:CGSize,_ projection:WorldProjection,_ lines:[Path],_ face:UIImage?,_ now:Date) {
        let colour=Color(hex:way.colour),round=StrokeStyle(lineWidth:5.5,lineCap:.round,lineJoin:.round),done=way.legs.lastIndex { $0.to<=at } ?? -1
        var spot:CGPoint?,sea=false
        for (i,line) in lines.enumerated() {
            ctx.stroke(line,with:.color(Color(hex:"#fdf7e8").opacity(0.78)),style:.init(lineWidth:9,lineCap:.round,lineJoin:.round))
            ctx.stroke(line,with:.color(colour.opacity(0.7)),style:.init(lineWidth:3,lineCap:.round,dash:way.legs[i].sea==true ? [1.5,9]:[10,8]))
            if i==ride?.leg,let ride {
                let t=ride.time==0 ? 1:min(1,max(0,now.timeIntervalSince(ride.from)/ride.time)),part=t<0.5 ? 2*t*t:1-2*(1-t)*(1-t)
                let own=line.trimmedPath(from:0,to:max(0.0001,part))
                ctx.stroke(own,with:.color(colour),style:round);spot=own.currentPoint;sea=way.legs[i].sea==true
            }else if i<=done {ctx.stroke(line,with:.color(colour),style:round);if i==done,ride==nil {sea=way.legs[i].sea==true}}
        }
        let places=way.stops.map { projection.point(Position(x:$0.at[0],y:$0.at[1])) ?? CGPoint(x:-99,y:-99) },here=ride==nil ? at:-1
        var taken=places.map { CGRect(x:$0.x-19,y:$0.y-19,width:38,height:38) }
        if ride==nil {let p=places[at];taken.append(CGRect(x:p.x-34,y:p.y-98,width:68,height:98))}
        var named=Set<String>()
        for (i,p) in places.enumerated() {
            // A place that comes again keeps its first name only.
            if named.insert(way.stops[i].name[0]).inserted {name(ctx,tr(way.stops[i].name),p,size,&taken)}
            let r=i==here ? 18.0:15,dot=Path(ellipseIn:CGRect(x:p.x-r,y:p.y-r,width:2*r,height:2*r))
            ctx.fill(dot,with:.color(colour));ctx.stroke(dot,with:.color(.white),lineWidth:2.5)
            if way.stops.count>1 {ctx.draw(Text("\(i+1)").font(.system(size:18,weight:.bold)).foregroundStyle(.white),at:p)}
        }
        traveller(ctx,spot ?? places[at],sea,colour,face)
    }
    /// The portrait on a pin, with a coach or a ship beside it.
    private func traveller(_ ctx:GraphicsContext,_ p:CGPoint,_ sea:Bool,_ colour:Color,_ face:UIImage?) {
        var pin=Path()
        pin.move(to:p);pin.addLine(to:CGPoint(x:p.x-11,y:p.y-18));pin.addLine(to:CGPoint(x:p.x+11,y:p.y-18));pin.closeSubpath()
        ctx.fill(pin,with:.color(.white))
        let middle=CGPoint(x:p.x,y:p.y-48)
        func disc(_ r:Double,_ c:CGPoint)->Path {Path(ellipseIn:CGRect(x:c.x-r,y:c.y-r,width:2*r,height:2*r))}
        ctx.fill(disc(37,middle),with:.color(.white));ctx.fill(disc(33,middle),with:.color(colour))
        if let face {
            var cut=ctx
            cut.clip(to:disc(33,middle))
            cut.draw(Image(uiImage:face),in:CGRect(x:middle.x-33,y:middle.y-34,width:66,height:66*face.size.height/face.size.width))
        }
        // How somebody moved house is not known.
        if way.legs.first?.sea != nil {
            let side=CGPoint(x:p.x+35,y:p.y-22)
            ctx.fill(disc(19,side),with:.color(.white));ctx.stroke(disc(19,side),with:.color(colour),lineWidth:2.5)
            ctx.draw(Text(Image(systemName:sea ? "sailboat.fill":"figure.walk")).font(.system(size:20)).foregroundStyle(Color(hex:"#3a2c18")),at:side)
        }
    }
    /// A name beside its dot, where there is room.
    private func name(_ ctx:GraphicsContext,_ words:String,_ p:CGPoint,_ size:CGSize,_ taken:inout [CGRect]) {
        let text=Text(words).font(.system(size:21,weight:.semibold)),box=ctx.resolve(text).measure(in:CGSize(width:600,height:60))
        for (dx,dy,end) in [(24.0,0.0,0.0),(-24,0,1),(0,33,0.5),(0,-33,0.5),(18,-24,0),(-18,-24,1),(18,26,0),(-18,26,1)] {
            let place=CGRect(x:p.x+dx-end*box.width,y:p.y+dy-box.height/2,width:box.width,height:box.height)
            guard place.minX>8,place.minY>8,place.maxX<size.width-8,place.maxY<size.height-8,!taken.contains(where:{ $0.intersects(place) }) else {continue}
            taken.append(place)
            for (x,y) in [(-2.0,0.0),(2,0),(0,-2),(0,2),(-1.4,-1.4),(1.4,1.4),(1.4,-1.4),(-1.4,1.4)] {ctx.draw(text.foregroundStyle(Color(hex:"#fffdf6")),at:CGPoint(x:place.minX+x,y:place.minY+y),anchor:.topLeading)}
            ctx.draw(text.foregroundStyle(Color(hex:"#14181c")),at:place.origin,anchor:.topLeading)
            return
        }
    }
}
/// Lets a longer text take the focus, so that the remote can scroll it.
private struct Scrolls: View {
    let many:Bool
    @FocusState private var focused:Bool
    var body: some View {RoundedRectangle(cornerRadius:12).fill(.white.opacity(focused ? 0.12:0)).focusable(many).focused($focused).focusEffectDisabled()}
}
/// The globe at rest with its relief, the lands of a year and something drawn above.
private struct LandMap<Marks:View>: View {
    let camera:WorldCamera
    let year:Int?
    let tr:Lang
    @ViewBuilder let marks:(WorldProjection)->Marks
    @Environment(\.displayScale) private var scale
    @State private var size=CGSize.zero
    var body: some View {
        WorldMap(camera:camera,chart:Chart.named("germany"),opacity:0,gain:1,drawn:year != nil) { _,_ in }
            .overlay {if GlobeRelief.shared.ready,size != .zero {marks(WorldProjection(size:size,view:camera.view,gain:1))}}
            .onGeometryChange(for:CGSize.self) { $0.size } action: { size=$0 }
            .onAppear(perform:draw).onChange(of:size,draw).onChange(of:year,draw).clipped().accessibilityHidden(true)
    }
    private func draw() {
        guard let year,size != .zero else {return}
        let k=DrawnPicture.points,view=camera.view
        var f=MapFrame(chart:"germany",area:"",german:tr.de,globe:true,lon:view.lon,lat:view.lat,zoom:view.zoom)
        f.width=(size.width/k).rounded();f.height=(size.height/k).rounded()
        f.scale=WorldProjection(size:size,view:view,gain:1).radius/k;f.density=k*scale
        f.alpha=0.5;f.years=[year,year];f.extent=[year,year];f.history=false;f.lands=true;f.routes=false;f.roads=false;f.smallTowns=false
        DrawnMap.shared.draw(f)
    }
}

// MARK: The pages of a person, a work and a journey

struct EnlightenmentTV: View {
    /// person/kant, work/principia or journey/flight
    @State private var open:String
    @AppStorage("languageDE") private var de=Lang.preferred
    init(open:String) {_open=State(initialValue:open)}
    var body: some View {
        let tr=Lang(de:de),parts=open.split(separator:"/").map(String.init),id=parts.last ?? ""
        Group {
            if let data=Enlightened.shared {
                if parts.first=="person",let at=data.people.firstIndex(where:{ $0.id==id }) {person(data.people[at],near(data.people.filter { $0.hung==true }.map(\.id),id),tr)}
                else if parts.first=="work",let w=Enlightened.work(id) {work(w,near(data.works.filter { $0.hall==w.hall }.map(\.id),id),tr)}
                else if parts.first=="journey",let at=data.journeys.firstIndex(where:{ $0.id==id }) {journey(data.journeys[at],near(data.journeys.map(\.id),id),tr)}
                else {missing(tr)}
            }else {missing(tr)}
        }.frame(maxWidth:.infinity,maxHeight:.infinity).foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
            .onAppear {Music.shared.set(.init(area:"ą",from:1740,to:1800))}
    }
    private func missing(_ tr:Lang)->some View {ContentUnavailableView(tr("Page not available","Seite nicht verfügbar"),systemImage:"exclamationmark.triangle")}
    /// The one before and the one after, and the place in the row.
    private func near(_ all:[String],_ id:String)->(String?,String?,String) {
        guard let at=all.firstIndex(of:id) else {return (nil,nil,"")}
        return (at>0 ? all[at-1]:nil,at+1<all.count ? all[at+1]:nil,"\(at+1) / \(all.count)")
    }
    private func page(_ kind:String,_ near:(String?,String?,String),_ wall:String,_ tr:Lang,@ViewBuilder stage:()->some View,@ViewBuilder words:()->some View)->some View {
        HStack(spacing:0) {
            stage().frame(width:1120).frame(maxHeight:.infinity).focusSection()
            VStack(alignment:.leading,spacing:18) {
                HStack(spacing:14) {
                    IconButton(title:tr("Before","Davor"),icon:"chevron.left") {if let to=near.0 {open=kind+"/"+to}}.disabled(near.0==nil)
                    IconButton(title:tr("Next","Weiter"),icon:"chevron.right") {if let to=near.1 {open=kind+"/"+to}}.disabled(near.1==nil).accessibilityIdentifier("nextPage")
                    Text(near.2).font(.small).monospacedDigit().foregroundStyle(Color.quiet)
                }.focusSection()
                ScrollView {
                    VStack(alignment:.leading,spacing:18) {words()}.padding(.horizontal,16).padding(.bottom,60).frame(maxWidth:.infinity,alignment:.leading)
                }.padding(.horizontal,-16).focusSection().id(open)
            }.padding(.leading,48).padding(.trailing,70).padding(.top,60).frame(maxWidth:.infinity,maxHeight:.infinity,alignment:.topLeading)
        }
    }
    private func title(_ name:String)->some View {Text(name).font(.story(42)).fixedSize(horizontal:false,vertical:true).accessibilityAddTraits(.isHeader).accessibilityIdentifier("enlightenedName")}
    private func part(_ name:String)->some View {Text(name).font(.story(30)).padding(.top,10)}
    private func person(_ p:Enlightened.Person,_ near:(String?,String?,String),_ tr:Lang)->some View {
        page("person",near,p.wall,tr) {TravelMap(way:p.way,tr:tr).id(open)} words: {
            HStack(alignment:.top,spacing:26) {
                OvalFace(person:p,width:200,tr:tr)
                VStack(alignment:.leading,spacing:8) {title(tr(p.name));Text(tr(p.lived)).font(.system(size:23)).foregroundStyle(Color.quiet)}
            }
            Reading {Text(tr(p.text))}.padding(.horizontal,-16)
            MuseumLinks(links:p.links+p.journeys,tr:tr)
            if !p.left.isEmpty {part(tr("Elsewhere","Anderswo"));ForEach(p.left.indices,id:\.self) {TaleRow(tale:p.left[$0],tr:tr)}}
            if !p.stories.isEmpty {part(tr("Stories","Geschichten"));ForEach(p.stories.indices,id:\.self) {TaleRow(tale:p.stories[$0],tr:tr)}}
            if !p.met.isEmpty {
                part(tr("People met","Begegnungen"))
                Flow(spacing:12) {ForEach(p.met,id:\.id) { one in MuseumFace(id:one.id,note:one.times>1 ? tr("\(one.times) times","\(one.times)-mal"):nil,tr:tr) }}.focusSection()
            }
            if !p.works.isEmpty {part(tr("In the museum","Im Museum"));Flow(spacing:14) {ForEach(p.works,id:\.self) {WorkThumb(id:$0,tr:tr)}}.focusSection()}
            if let credit=p.credit {Reading {Text(tr(credit))}.font(.system(size:18)).foregroundStyle(Color.quiet).padding(.horizontal,-16)}
        }
    }
    private func work(_ w:Enlightened.Work,_ near:(String?,String?,String),_ tr:Lang)->some View {
        page("work",near,w.wall,tr) {
            let high=min(880,970/w.ratio)
            DrawingImage(file:w.picture,size:1800,ground:.clear).frame(width:high*w.ratio,height:high)
                .padding(18).background(Color(hex:"#3a2a1a"),ignoresSafeAreaEdges:[]).overlay {Rectangle().strokeBorder(Color(hex:"#c9a45c").opacity(0.7),lineWidth:3)}
                .shadow(color:.black.opacity(0.5),radius:18,y:14).id(w.id).accessibilityElement().accessibilityLabel(tr(w.name))
                .frame(maxWidth:.infinity,maxHeight:.infinity).background {RadialGradient(colors:[Color(hex:w.wall).mix(with:.white,by:0.14),Color(hex:w.wall).mix(with:.black,by:0.25)],center:.center,startRadius:0,endRadius:800)}
        } words: {
            title(tr(w.name))
            VStack(alignment:.leading,spacing:4) {ForEach(w.about.indices,id:\.self) {Text(tr(w.about[$0]))}}.font(.system(size:23)).foregroundStyle(Color.quiet)
            Reading {Text(tr(w.text))}.padding(.horizontal,-16)
            Flow(spacing:12) {ForEach(w.people,id:\.self) {MuseumFace(id:$0,tr:tr)}}.focusSection()
            Reading {Text(tr(w.credit))}.font(.system(size:18)).foregroundStyle(Color.quiet).padding(.horizontal,-16)
        }
    }
    private func journey(_ j:Enlightened.Journey,_ near:(String?,String?,String),_ tr:Lang)->some View {
        page("journey",near,"#3d4f56",tr) {TravelMap(way:j.way,tr:tr).id(open)} words: {
            title(tr(j.name))
            Text(tr(j.when)).font(.system(size:23)).foregroundStyle(Color.quiet)
            Reading {Text(tr(j.text))}.padding(.horizontal,-16)
            Flow(spacing:12) {ForEach(j.who,id:\.self) {MuseumFace(id:$0,tr:tr)}}.focusSection()
            MuseumLinks(links:[.init(name:["On the globe","Auf dem Globus"],go:["area",j.area])],tr:tr)
            Reading {Text(tr("Straight lines between two stops are not the exact road.","Gerade Linien zwischen zwei Stationen sind nicht der genaue Weg."))}.font(.system(size:18)).foregroundStyle(Color.quiet).padding(.horizontal,-16)
        }
    }
}

/// All journeys on one map. The one in the list under the focus stands out.
struct WaysWing: View {
    let tr:Lang
    @FocusState private var focused:String?
    @State private var camera=WorldCamera()
    @State private var now:String?
    var body: some View {
        if let data=Enlightened.shared {
            HStack(spacing:0) {
                LandMap(camera:camera,year:1780,tr:tr) { projection in
                    Canvas { ctx,_ in
                        for j in data.journeys.sorted(by:{ a,b in a.id != now && b.id==now }) {
                            let on=j.id==now
                            for line in j.lines {
                                let path=projection.path(TravelMap.points(line))
                                ctx.stroke(path,with:.color(Color(hex:"#fbf4e2").opacity(on ? 1:now==nil ? 0.7:0.3)),style:.init(lineWidth:on ? 12:7,lineCap:.round,lineJoin:.round))
                                ctx.stroke(path,with:.color(Color(hex:j.way.colour).opacity(on || now==nil ? 1:0.4)),style:.init(lineWidth:on ? 7:3.6,lineCap:.round,lineJoin:.round))
                            }
                        }
                    }
                }.frame(width:1120)
                ScrollView {
                    LazyVStack(alignment:.leading,spacing:10) {
                        Text(tr("Their journeys","Ihre Reisen")).font(.story(38)).accessibilityAddTraits(.isHeader)
                        Text(tr("Ideas travelled by mail coach and on foot. \(data.journeys.count) journeys, from Voltaire’s flight to England to Goethe’s Italy.","Ideen reisten mit der Postkutsche und zu Fuß. \(data.journeys.count) Reisen, von Voltaires Flucht nach England bis zu Goethes Italien.")).font(.system(size:23)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)
                        ForEach(0..<3,id:\.self) { group in
                            Text([tr("Enlightenment","Aufklärung"),"Schiller",tr("Goethe, Weimar and the Romantics","Goethe, Weimar und die Romantiker")][group]).font(.story(28)).padding(.top,14)
                            ForEach(data.journeys.filter { $0.group==group }) { j in
                                NavigationLink(value:Destination.enlightenment("journey/"+j.id)) {
                                    HStack(spacing:16) {
                                        RoundedRectangle(cornerRadius:3).fill(Color(hex:j.way.colour)).frame(width:12,height:44)
                                        VStack(alignment:.leading,spacing:2) {Text(tr(j.name)).fontWeight(.semibold).lineLimit(2);Text(tr(j.when)).font(.system(size:19)).opacity(0.75)}.multilineTextAlignment(.leading)
                                        Spacer(minLength:0)
                                    }.font(.system(size:23))
                                }.buttonStyle(.tv(.row)).focused($focused,equals:j.id).accessibilityIdentifier("journey "+j.id)
                            }
                        }
                    }.padding(.leading,40).padding(.trailing,80).padding(.vertical,20)
                }.focusSection()
            }.onAppear {camera.jump(lon:data.view[0],lat:data.view[1],zoom:data.view[2])}
                .onChange(of:focused) {_,to in if let to {now=to}}
        }
    }
}
