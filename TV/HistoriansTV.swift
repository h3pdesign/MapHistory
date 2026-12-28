import SwiftUI

/// What the overview of the historians opens with: "cards", "time", "journeys" or "references", or the page of one of them.
struct HistoriansStart: Hashable {
    var view="cards"
    var person:String?
    static let views=["cards","time","journeys","references"]
    init(view:String="cards",person:String?=nil) {self.view=view;self.person=person}
    /// Links such as #historians=time or #historians=livy, from the panel of the map.
    init?(link:String) {
        guard link.hasPrefix("#historians=") else {return nil}
        let word=String(link.dropFirst(12))
        if Self.views.contains(word) {self.init(view:word)} else {self.init(person:word)}
    }
}

/// The Greek and Roman historians, packed by scripts/tv-historians.mjs from public/historians.
struct HistoriansData: Decodable, Sendable {
    struct Group:Decodable,Sendable {let tone:String;let name:[String]}
    struct Home:Decodable,Sendable {let name:[String];let years:[Int];let guess:Bool}
    struct Books:Decodable,Sendable {let total:Int;let left:[[Int]]}
    struct Work:Decodable,Sendable {let title,text:[String];let books:Books?}
    struct Words:Decodable,Sendable {let text,from:[String]}
    struct Picture:Decodable,Sendable {let shows,credit:[String]}
    struct Person:Decodable,Sendable {
        let id,source:String
        let group:Int
        let short,name,text,dates,tells:[String]
        let life,covers,used:[Int]
        let journey:Bool
        let homes:[Home]
        let works:[Work]
        let quote:Words?
        let picture:Picture?
    }
    struct Passage:Decodable,Sendable {let by:Int;let text,from:[String]}
    struct Event:Decodable,Sendable {let event,year:Int;let name:[String];let passages:[Passage]}
    struct Life:Decodable,Sendable {let event,year:Int;let who:[Int];let name,text:[String]}
    struct Chart:Decodable,Sendable {let size:[Double];let land:[[Double]]}
    struct Stop:Decodable,Sendable {let at:[Double];let name:[String]}
    struct Trip:Decodable,Sendable {let id:String;let dates,name,text:[String];let lines:[[Double]];let stops:[Stop]}
    let groups:[Group]
    let people:[Person]
    let events:[Event]
    let lives:[Life]
    let map:Chart
    let trips:[Trip]
    let start:[String]
    static let area="ģ"
    static let shared:HistoriansData?=CollectionFiles.read("historians/index")
    func tone(_ i:Int)->Color {Color(hex:groups[people[i].group].tone)}
    func index(_ id:String)->Int? {people.firstIndex { $0.id==id }}
    /// How many passages of a historian the events have.
    func told(_ i:Int)->Int {events.reduce(0) { $0+$1.passages.count { $0.by==i } }}
}

/// What the page of one of them adds, see profile() of scripts/tv-historians.mjs.
private struct HistorianProfile: Decodable, Sendable {
    struct Dot:Decodable,Sendable {let at:Double;let own:Bool;let up:Int}
    struct Line:Decodable,Sendable {let told,life:[Double];let near:Int;let dots:[Dot];let axis:[RulerBook.Tick];let note:[String]}
    let tiles:[RulerPage.Tile]
    let line:Line
    let land:String
    let dots:[[Double]]
    let homes:[Astronomer.Place]
    let way:[Double]?
    static let all:[String:HistorianProfile]=CollectionFiles.read("historians/pages") ?? [:]
}

@MainActor @Observable private final class HistoryBook {
    let data:HistoriansData
    var view:String
    private(set) var open:Int?
    /// The one whose card takes the focus again.
    private(set) var last=0
    var trip:String?
    var who=""
    var words=""
    @ObservationIgnored private var trail:[Int]=[]
    init(_ data:HistoriansData,_ start:HistoriansStart) {
        self.data=data
        view=start.view
        if let i=start.person.flatMap(data.index) {open=i;last=i}
    }
    func visit(_ i:Int) {
        if let open {trail.append(open)}
        open=i;last=i
    }
    func step(_ by:Int) {
        guard let open,data.people.indices.contains(open+by) else {return}
        self.open=open+by;last=open+by
    }
    func back() {open=trail.popLast();if let open {last=open}}
    func overview() {trail=[];open=nil}
}

struct HistoriansTV: View {
    @State private var book:HistoryBook?
    @AppStorage("languageDE") private var de=Lang.preferred
    @FocusState private var focused:String?
    private var tr:Lang {Lang(de:de)}
    init(start:HistoriansStart) {_book=State(initialValue:HistoriansData.shared.map { HistoryBook($0,start) })}

    var body: some View {
        ZStack {
            if let book {
                let open=book.open != nil
                // Invisible, it takes no focus. Disabled, its buttons would not take it again afterwards.
                overview(book).opacity(open ? 0:1).accessibilityHidden(open)
                if let i=book.open {HistorianPage(i:i,book:book,tr:tr)}
            }else {ContentUnavailableView(tr("Overview not available","Übersicht nicht verfügbar"),systemImage:"exclamationmark.triangle")}
        }
        .foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
        .onExitCommand(perform:book?.open != nil ? { book?.back() }:nil)
        .onAppear {
            Music.shared.set(.init(area:HistoriansData.area,from:-480,to:120))
            #if DEBUG
            if let trip=UserDefaults.standard.string(forKey:"journey") {book?.trip=trip}
            #endif
        }
        .onChange(of:book?.open) { _,now in
            guard now==nil,let book else {return}
            // The card takes the focus once the overview is there again.
            Task {
                try? await Task.sleep(for:.milliseconds(80))
                focused=book.view+" "+book.data.people[book.last].id
            }
        }
    }
    private func overview(_ book:HistoryBook)->some View {
        VStack(alignment:.leading,spacing:18) {
            HStack(alignment:.firstTextBaseline,spacing:24) {
                Text(tr("Greek and Roman historians","Griechische und römische Historiker")).font(.story(48))
                Text(tr("\(book.data.people.count) historians","\(book.data.people.count) Historiker")).font(.small).foregroundStyle(Color.quiet)
                Spacer()
                NavigationLink(value:Destination.museum("rulers",view:"historians")) {Label(tr("Museum","Museum"),systemImage:"building.columns")}.buttonStyle(.tv).accessibilityIdentifier("museum")
                NavigationLink(value:Destination.history(area:HistoriansData.area)) {Label(tr("On the map","Auf der Karte"),systemImage:"mappin.and.ellipse")}.buttonStyle(.tv)
                MusicButton(tr:tr)
            }.focusSection()
            HStack(spacing:14) {
                ForEach([("cards",tr("Historians","Historiker")),("time",tr("Timeline","Zeitleiste")),("journeys",tr("Journeys","Reisen")),("references",tr("Passages","Textstellen"))],id:\.0) { id,name in
                    Button(name) {book.view=id}.buttonStyle(.tv(on:book.view==id)).accessibilityIdentifier("historians "+id)
                }
            }.frame(maxWidth:.infinity,alignment:.leading).focusSection()
            switch book.view {
            case "time": Lifetimes(book:book,tr:tr,focused:$focused)
            case "journeys": Journeys(book:book,tr:tr,focused:$focused)
            case "references": Passages(book:book,tr:tr,focused:$focused)
            default: cards(book)
            }
        }.padding(.horizontal,90).padding(.top,50)
    }
    private func cards(_ book:HistoryBook)->some View {
        let data=book.data
        return ScrollView {
            LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:24,alignment:.top),count:4),alignment:.leading,spacing:24) {
                ForEach(data.groups.indices,id:\.self) { g in
                    SwiftUI.Section {
                        ForEach(data.people.indices.filter { data.people[$0].group==g },id:\.self) { i in
                            let p=data.people[i]
                            Button {book.visit(i)} label: {card(i,data)}.buttonStyle(CoverButton()).focused($focused,equals:"cards "+p.id)
                                .accessibilityLabel(tr(p.name)+", "+tr(p.dates)).accessibilityIdentifier("cards "+p.id)
                        }
                    } header: {GroupName(group:data.groups[g],tr:tr).padding(.top,14)}
                }
            }.padding(.horizontal,90).padding(.top,6).padding(.bottom,60)
        }.padding(.horizontal,-90).focusSection()
    }
    private func card(_ i:Int,_ data:HistoriansData)->some View {
        let p=data.people[i],n=data.told(i)
        return HStack(spacing:0) {
            Face(i:i,data:data,tr:tr).frame(width:150,height:200)
            VStack(alignment:.leading,spacing:6) {
                Text(tr(p.name)).font(.system(size:24,weight:.semibold)).lineLimit(2).minimumScaleFactor(0.75)
                Text(tr(p.dates)).font(.system(size:19,weight:.semibold)).foregroundStyle(data.tone(i)).lineLimit(1).minimumScaleFactor(0.7)
                Text(tr(p.tells)).font(.system(size:19)).foregroundStyle(Color.quiet).lineLimit(3)
                if n>0 || p.journey {
                    Text([n>0 ? tr(n==1 ? "1 passage":"\(n) passages",n==1 ? "1 Textstelle":"\(n) Textstellen"):nil,p.journey ? tr("journey","Reise"):nil].compactMap { $0 }.joined(separator:" · ")).font(.system(size:18)).foregroundStyle(Color.quiet)
                }
            }.multilineTextAlignment(.leading).padding(.horizontal,16).frame(maxWidth:.infinity,alignment:.leading)
        }
    }
}

private struct GroupName: View {
    let group:HistoriansData.Group
    let tr:Lang
    var body: some View {
        HStack(spacing:14) {Circle().fill(Color(hex:group.tone)).frame(width:20,height:20);Text(tr(group.name)).font(.story(32)).fixedSize().accessibilityAddTraits(.isHeader)}
    }
}
/// The portrait, or the first letter where none is known.
private struct Face: View {
    let i:Int
    let data:HistoriansData
    let tr:Lang
    var fits=false
    @State private var image:UIImage?
    var body: some View {
        let p=data.people[i]
        Color.tint.overlay {
            if p.picture==nil {
                data.tone(i)
                GeometryReader { room in Text(tr(p.short).prefix(1)).font(.story(min(room.size.width,room.size.height)*0.5)).foregroundStyle(.white).frame(width:room.size.width,height:room.size.height) }
            }else if let image {Image(uiImage:image).resizable().aspectRatio(contentMode:fits ? .fit:.fill)}
        }.clipped().accessibilityHidden(true)
        .task(id:p.id) {
            guard p.picture != nil else {return}
            let file="historians/"+p.id+".webp"
            image=await Task.detached {CollectionFiles.image(file,limit:900)}.value
        }
    }
}
private struct Chip: View {
    let i:Int
    let book:HistoryBook
    let tr:Lang
    var body: some View {
        Button {book.visit(i)} label: {
            HStack(spacing:12) {Face(i:i,data:book.data,tr:tr).frame(width:40,height:40).clipShape(Circle());Text(tr(book.data.people[i].short))}
        }.buttonStyle(.tv)
    }
}

/// The life of each as a strong bar, the years of which the works tell as a pale one.
private struct Lifetimes: View {
    let book:HistoryBook
    let tr:Lang
    let focused:FocusState<String?>.Binding
    private static let first = -800.0,last=600.0,names=330.0,years=[-800,-600,-400,-200,1,200,400,600]
    private static func at(_ year:Int)->Double {min(1,max(0,(Double(year)-first)/(last-first)))}
    var body: some View {
        let data=book.data,near=focused.wrappedValue.flatMap { id in data.people.first { "time "+$0.id==id } }
        VStack(alignment:.leading,spacing:12) {
            HStack(spacing:14) {
                if let near {Text(tr(near.name)+", "+tr(near.dates)+". "+tr("Tells of: ","Erzählt von: ")+tr(near.tells)+", "+span(near.covers,tr)).font(.system(size:22,weight:.semibold)).foregroundStyle(Color.accent).lineLimit(1).minimumScaleFactor(0.7)}
                else {
                    Capsule().fill(Color.quiet).frame(width:46,height:14)
                    Text(tr("Life of the historian, often only roughly known.","Leben des Historikers, oft nur ungefähr bekannt."))
                    Capsule().fill(Color.quiet.opacity(0.3)).frame(width:46,height:14).padding(.leading,16)
                    Text(tr("Years of which the works tell. Some begin long before 800 BCE.","Jahre, von denen die Werke erzählen. Manche beginnen lange vor 800 v. Chr."))
                }
            }.font(.system(size:22)).foregroundStyle(Color.quiet).frame(height:32)
            GeometryReader { room in
                ForEach(Self.years,id:\.self) { year in
                    Text(tr.year(year)).font(.system(size:19)).foregroundStyle(Color.quiet).fixedSize().position(x:Self.names+(room.size.width-Self.names)*Self.at(year),y:12)
                }
            }.frame(height:24).padding(.trailing,40).accessibilityHidden(true)
            ScrollView {
                VStack(alignment:.leading,spacing:0) {
                    ForEach(data.groups.indices,id:\.self) { g in
                        GroupName(group:data.groups[g],tr:tr).frame(height:58)
                        ForEach(data.people.indices.filter { data.people[$0].group==g },id:\.self) {row($0)}
                    }
                }
                .background {
                    Canvas { ctx,size in
                        for year in Self.years {
                            let x=Self.names+(size.width-Self.names)*Self.at(year)
                            ctx.stroke(Path { $0.move(to:CGPoint(x:x,y:0));$0.addLine(to:CGPoint(x:x,y:size.height)) },with:.color(.hairline),lineWidth:1.5)
                        }
                    }.accessibilityHidden(true)
                }.padding(.trailing,40).padding(.bottom,70)
            }.focusSection()
        }
    }
    private func row(_ i:Int)->some View {
        let p=book.data.people[i],tone=book.data.tone(i)
        return Button {book.visit(i)} label: {
            HStack(spacing:0) {
                Text(tr(p.short)).font(.system(size:22)).lineLimit(1).minimumScaleFactor(0.7).padding(.leading,34).frame(width:Self.names,alignment:.leading)
                GeometryReader { room in
                    bar(p.covers,24,room.size,tone.opacity(0.3))
                    bar(p.life,12,room.size,tone)
                }
            }
        }.buttonStyle(RowButton()).frame(height:42).focused(focused,equals:"time "+p.id)
            .accessibilityLabel(tr(p.name)+", "+tr(p.dates)).accessibilityIdentifier("time "+p.id)
    }
    private func bar(_ years:[Int],_ high:Double,_ room:CGSize,_ tone:Color)->some View {
        let a=Self.at(years[0]),b=Self.at(years[1])
        return Capsule().fill(tone).frame(width:max(8,(b-a)*room.width),height:high).offset(x:a*room.width,y:(room.height-high)/2)
    }
}
private struct RowButton: ButtonStyle {
    func makeBody(configuration:Configuration)->some View {Look(configuration:configuration)}
    private struct Look: View {
        let configuration:Configuration
        @Environment(\.isFocused) private var focused
        var body: some View {
            configuration.label.foregroundStyle(Color.ink).background(Color.accent.opacity(focused ? 0.16:0),in:RoundedRectangle(cornerRadius:9))
                .overlay {RoundedRectangle(cornerRadius:9).strokeBorder(Color.accent.opacity(focused ? 1:0),lineWidth:3)}
        }
    }
}
/// Years such as 680–479 BCE.
private func span(_ years:[Int],_ tr:Lang)->String {
    years[0]==years[1] ? tr.year(years[0]):(years[0]<0)==(years[1]<0) ? "\(abs(years[0]))–"+tr.year(years[1]):tr.year(years[0])+"–"+tr.year(years[1])
}

/// All journeys on one drawing. The one in focus stands out and shows its stops.
private struct Journeys: View {
    let book:HistoryBook
    let tr:Lang
    let focused:FocusState<String?>.Binding
    private static let wide=1010.0
    var body: some View {
        let data=book.data,scale=Self.wide/data.map.size[0],chosen=data.trips.first { $0.id==book.trip }
        HStack(alignment:.top,spacing:44) {
            VStack(alignment:.leading,spacing:16) {
                ZStack {
                    Canvas { ctx,_ in ctx.fill(path(data.map.land,scale),with:.color(Color(hex:"#f3ecd8"))) }
                    Canvas { ctx,_ in
                        for trip in data.trips where trip.id != chosen?.id {
                            ctx.stroke(path(trip.lines,scale),with:.color(tone(trip).opacity(chosen==nil ? 0.8:0.22)),style:StrokeStyle(lineWidth:3,lineCap:.round,lineJoin:.round))
                        }
                        guard let chosen else {return}
                        let way=path(chosen.lines,scale)
                        ctx.stroke(way,with:.color(.white),style:StrokeStyle(lineWidth:9,lineCap:.round,lineJoin:.round))
                        ctx.stroke(way,with:.color(tone(chosen)),style:StrokeStyle(lineWidth:4.5,lineCap:.round,lineJoin:.round))
                        for (n,stop) in chosen.stops.enumerated() {
                            let x=stop.at[0]*scale,y=stop.at[1]*scale,box=CGRect(x:x-11,y:y-11,width:22,height:22)
                            ctx.fill(Path(ellipseIn:box),with:.color(.white))
                            ctx.stroke(Path(ellipseIn:box),with:.color(tone(chosen)),lineWidth:2.5)
                            ctx.draw(Text(String(n+1)).font(.system(size:14,weight:.bold)).foregroundStyle(Color.ink),at:CGPoint(x:x,y:y))
                        }
                    }
                }.frame(width:Self.wide,height:data.map.size[1]*scale).background(Color(hex:"#c3d6da")).clipShape(RoundedRectangle(cornerRadius:16))
                    .accessibilityElement().accessibilityLabel(tr("Map of the journeys","Karte der Reisen")).accessibilityIdentifier("journeyMap")
                if let chosen {
                    Text(chosen.stops.enumerated().map { "\($0.offset+1)\u{a0}\(tr($0.element.name).replacingOccurrences(of:" ",with:"\u{a0}"))" }.joined(separator:"  ·  ")).font(.system(size:20)).lineSpacing(3).foregroundStyle(Color.quiet).lineLimit(7).minimumScaleFactor(0.75).accessibilityIdentifier("journeyStops")
                }else {
                    Text(tr("\(data.trips.count) of them saw much of what they describe. The routes link the places that they name themselves or that are recorded. The way between is mostly inferred.","\(data.trips.count) von ihnen haben vieles selbst gesehen, was sie beschreiben. Die Wege verbinden Orte, die sie selbst nennen oder die überliefert sind. Der Verlauf dazwischen ist meist erschlossen.")).font(.copy).foregroundStyle(Color.quiet)
                }
            }.frame(width:Self.wide)
            ScrollView {
                LazyVStack(alignment:.leading,spacing:20) {ForEach(data.trips,id:\.id) { trip in if let i=data.index(trip.id) {card(trip,i)} }}.padding(12).padding(.bottom,60)
            }.focusSection()
        }
        // The list stands beside the map. This way, down leads there from every button above.
        .focusSection()
        .onChange(of:focused.wrappedValue) { _,now in
            guard let now,let trip=data.trips.first(where:{ now.hasSuffix(" "+$0.id) }) else {return}
            book.trip=trip.id
        }
    }
    private func tone(_ trip:HistoriansData.Trip)->Color {book.data.index(trip.id).map(book.data.tone) ?? .ink}
    private func path(_ lines:[[Double]],_ scale:Double)->Path {
        Path { p in
            for line in lines {p.addLines(stride(from:0,to:line.count-1,by:2).map { CGPoint(x:line[$0]*scale,y:line[$0+1]*scale) })}
        }
    }
    private func card(_ trip:HistoriansData.Trip,_ i:Int)->some View {
        let p=book.data.people[i]
        return VStack(alignment:.leading,spacing:12) {
            HStack(alignment:.top,spacing:18) {
                Face(i:i,data:book.data,tr:tr).frame(width:90,height:110).clipShape(RoundedRectangle(cornerRadius:10))
                VStack(alignment:.leading,spacing:4) {
                    Text(tr(p.name)).font(.system(size:25,weight:.semibold))
                    Text(tr(trip.dates)+" · "+tr("\(trip.stops.count) stops","\(trip.stops.count) Stationen")).font(.system(size:20)).foregroundStyle(book.data.tone(i))
                    Text(tr(trip.name)).font(.system(size:21,weight:.semibold)).fixedSize(horizontal:false,vertical:true)
                }
            }
            Text(tr(trip.text)).font(.system(size:21)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)
            HStack(spacing:12) {
                NavigationLink(value:Destination.journey(trip.id)) {Label(tr("Follow the journey","Reise verfolgen"),systemImage:"play.fill")}.buttonStyle(.tv(.prominent)).focused(focused,equals:"follow "+trip.id).accessibilityIdentifier("follow "+trip.id)
                Button(tr("Life and works","Leben und Werke")) {book.visit(i)}.buttonStyle(.tv).focused(focused,equals:"journeys "+trip.id).accessibilityIdentifier("journeys "+trip.id)
            }
        }.padding(18).frame(maxWidth:.infinity,alignment:.leading).background(Color.tint.opacity(book.trip==trip.id ? 1:0),in:RoundedRectangle(cornerRadius:16))
            .overlay {RoundedRectangle(cornerRadius:16).strokeBorder(Color.hairline,lineWidth:1.5)}
    }
}

/// Every passage by the event of which it tells.
private struct Passages: View {
    @Bindable var book:HistoryBook
    let tr:Lang
    let focused:FocusState<String?>.Binding
    var body: some View {
        let data=book.data,asked=Archive.normalize(book.words),who=data.index(book.who)
        let found=data.events.compactMap { event->(HistoriansData.Event,[HistoriansData.Passage])? in
            let own=event.passages.filter { p in
                (who==nil || p.by==who) && (asked.isEmpty || Archive.normalize((event.name+p.text+p.from+data.people[p.by].short+data.people[p.by].name).joined(separator:" ")).contains(asked))
            }
            return own.isEmpty ? nil:(event,own)
        }
        let tellers=data.people.indices.map { ($0,data.told($0)) }.filter { $0.1>0 }
        VStack(alignment:.leading,spacing:16) {
            HStack(spacing:20) {
                SearchField(prompt:tr("Event or word","Ereignis oder Wort"),text:$book.words).frame(width:620)
                Choice(title:tr("Historian","Historiker"),value:$book.who,options:[("",tr("Every historian","Alle Historiker"))]+tellers.map { (data.people[$0.0].id,tr(data.people[$0.0].short)+" (\($0.1))") }).frame(width:560)
                let n=found.reduce(0) { $0+$1.1.count }
                Text(tr("\(n) passages on \(found.count) events","\(n) Textstellen zu \(found.count) Ereignissen")).font(.small).foregroundStyle(Color.quiet).accessibilityIdentifier("passageCount")
            }.frame(maxWidth:.infinity,alignment:.leading).focusSection()
            ScrollView {
                LazyVStack(alignment:.leading,spacing:0) {
                    if found.isEmpty {Text(tr("No passage fits.","Keine Textstelle passt dazu.")).font(.copy).foregroundStyle(Color.quiet).padding(.top,30)}
                    ForEach(found,id:\.0.event) { event,own in
                        HStack(alignment:.top,spacing:30) {
                            Text(tr.year(event.year)).font(.system(size:23)).foregroundStyle(Color.quiet).frame(width:170,alignment:.leading).padding(.top,14)
                            VStack(alignment:.leading,spacing:14) {
                                NavigationLink(value:Destination.history(area:"A",event:event.event)) {Label(tr(event.name),systemImage:"mappin")}.buttonStyle(.tv).accessibilityIdentifier("told \(event.event)")
                                ForEach(own.indices,id:\.self) { k in
                                    HStack(alignment:.top,spacing:18) {
                                        Chip(i:own[k].by,book:book,tr:tr).frame(width:300,alignment:.leading)
                                        VStack(alignment:.leading,spacing:4) {
                                            Text(tr(own[k].text)).font(.system(size:24)).lineSpacing(3).fixedSize(horizontal:false,vertical:true)
                                            Text(tr(own[k].from)).font(.system(size:19)).foregroundStyle(Color.quiet)
                                        }.frame(maxWidth:1040,alignment:.leading)
                                    }
                                }
                            }
                        }.padding(.vertical,16).frame(maxWidth:.infinity,alignment:.leading).overlay(alignment:.top) {Rectangle().fill(Color.hairline).frame(height:1.5)}
                    }
                }.padding(.horizontal,90).padding(.bottom,70)
            }.padding(.horizontal,-90).focusSection()
        }
    }
}

/// One historian: portrait, life, works, and the events of which the works tell.
private struct HistorianPage: View {
    let i:Int
    let book:HistoryBook
    let tr:Lang
    @FocusState private var map:Bool
    @State private var all=false
    private var data:HistoriansData {book.data}
    private var person:HistoriansData.Person {data.people[i]}
    var body: some View {
        VStack(alignment:.leading,spacing:30) {
            HStack(spacing:24) {
                Button {book.overview()} label: {Label(tr("All historians","Alle Historiker"),systemImage:"square.grid.2x2")}.buttonStyle(.tv).accessibilityIdentifier("historiansOverview")
                Spacer()
                if i>0 {Button {book.step(-1)} label: {Label(tr(data.people[i-1].short),systemImage:"chevron.left")}.buttonStyle(.tv)}
                if i+1<data.people.count {Button {book.step(1)} label: {Label(tr(data.people[i+1].short),systemImage:"chevron.right")}.buttonStyle(.tv).accessibilityIdentifier("nextHistorian")}
                NavigationLink(value:Destination.history(area:HistoriansData.area,look:.init(from:person.life[0],to:person.life[1],person:person.id))) {Label(tr("Show on the map","Auf der Karte zeigen"),systemImage:"mappin.and.ellipse")}
                    .buttonStyle(.tv(.prominent)).focused($map).accessibilityIdentifier("historianMap")
            }.lineLimit(1).focusSection()
            HStack(alignment:.top,spacing:60) {
                VStack(alignment:.leading,spacing:14) {
                    Face(i:i,data:data,tr:tr,fits:true).frame(width:480,height:620).clipShape(RoundedRectangle(cornerRadius:20))
                    if let picture=person.picture {
                        Text(tr(picture.shows)+".").font(.system(size:22)).fixedSize(horizontal:false,vertical:true)
                        Text(tr(picture.credit)).font(.system(size:18)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)
                    }else {Text(tr("No portrait of him is known.","Ein Bildnis von ihm ist nicht bekannt.")).font(.system(size:22))}
                }.frame(width:480)
                ScrollView {VStack(alignment:.leading,spacing:16) {text}.padding(14).padding(.bottom,60).frame(maxWidth:.infinity,alignment:.leading)}.focusSection().id(i)
            }
        }.padding(.horizontal,90).padding(.top,50).background(Color.surface)
        .defaultFocus($map,true)
        .onAppear {map=true}
    }
    @ViewBuilder private var text:some View {
        Text(tr(data.groups[person.group].name)).font(.caption24).foregroundStyle(data.tone(i))
        Text(tr(person.name)).font(.story(46)).fixedSize(horizontal:false,vertical:true).accessibilityIdentifier("historianName")
        Text(tr(person.dates)).font(.label)
        Text(tr(person.text)).font(.system(size:28)).lineSpacing(6).fixedSize(horizontal:false,vertical:true)
        if let quote=person.quote {
            VStack(alignment:.leading,spacing:8) {
                Text(tr("“\(quote.text[0])”","„\(quote.text[1])“")).font(.story(29)).lineSpacing(5)
                Text(tr(person.short)+", "+tr(quote.from)).font(.system(size:20)).foregroundStyle(Color.quiet)
            }.fixedSize(horizontal:false,vertical:true).padding(.leading,24).overlay(alignment:.leading) {data.tone(i).frame(width:5)}.padding(.vertical,8)
        }
        Reading {
            fact(tr("Tells of","Erzählt von"),tr(person.tells)+", "+span(person.covers,tr))
            if profile==nil {fact(tr("Lived in","Lebte in"),person.homes.map { tr($0.name)+" ("+($0.guess ? tr("c. ","um "):"")+span($0.years,tr)+")" }.joined(separator:", "))}
        }
        if let profile {FigureTiles(tiles:profile.tiles,tr:tr).accessibilityIdentifier("historianTiles")}
        if person.journey {
            HStack(spacing:14) {
                NavigationLink(value:Destination.journey(person.id)) {Label(tr("Follow the journey","Reise verfolgen"),systemImage:"play.fill")}.buttonStyle(.tv(.prominent)).accessibilityIdentifier("historianJourney")
                Button(tr("All journeys on one map","Alle Reisen auf einer Karte")) {book.trip=person.id;book.view="journeys";book.overview()}.buttonStyle(.tv)
            }.padding(.top,8).focusSection()
        }
        if let profile {
            title(tr("The years he tells of","Die Jahre, von denen er erzählt"))
            ToldLine(line:profile.line,tone:data.tone(i),tr:tr)
        }
        title(tr("Works","Werke"))
        Reading {
            ForEach(person.works.indices,id:\.self) { k in
                VStack(alignment:.leading,spacing:2) {Text(tr(person.works[k].title)).fontWeight(.semibold);Text(tr(person.works[k].text)).foregroundStyle(Color.quiet);if let books=person.works[k].books {Scrolls(books:books,tr:tr)}}
            }
            if person.works.contains(where:{ $0.books != nil }) {
                Text(tr("Each scroll is one book. The pale ones are lost, or only fragments and excerpts are left. The strong ones survive whole or in large part.","Jede Rolle ist ein Buch. Die blassen sind verloren oder nur in Bruchstücken und Auszügen erhalten. Die kräftigen sind ganz oder zum großen Teil erhalten.")).font(.system(size:20)).foregroundStyle(Color.quiet)
            }
        }
        if let profile {LifePlaces(land:profile.land,dots:profile.dots,places:profile.homes,tr:tr)}
        if let frame=profile?.way,let trip=data.trips.first(where:{ $0.id==person.id }) {
            title(tr("Journey","Reise"))
            WayMap(trip:trip,land:data.map.land,frame:frame,tone:data.tone(i),tr:tr)
        }
        let later=data.people.indices.filter { data.people[$0].used.contains(i) }
        if !person.used.isEmpty || !later.isEmpty {
            title(tr("How the knowledge was handed on","Wie das Wissen weitergegeben wurde"))
            HStack(alignment:.top,spacing:20) {
                side(tr("He used or continued","Er benutzte oder setzte fort"),person.used)
                Image(systemName:"arrow.right").foregroundStyle(Color.quiet).padding(.top,80)
                VStack(spacing:10) {Face(i:i,data:data,tr:tr).frame(width:130,height:130).clipShape(Circle());Text(tr(person.short)).font(.system(size:22,weight:.semibold)).multilineTextAlignment(.center)}.frame(width:170).padding(.top,24)
                Image(systemName:"arrow.right").foregroundStyle(Color.quiet).padding(.top,80)
                side(tr("Used by","Benutzt von"),later)
            }.accessibilityIdentifier("chain")
        }
        let lives=data.lives.filter { $0.who.contains(i) }
        if !lives.isEmpty {
            title(tr("From the life","Aus dem Leben"))
            ForEach(lives,id:\.event) {event($0.event,$0.year,$0.name,tr($0.text),nil)}
        }
        let told=data.events.flatMap { e in e.passages.filter { $0.by==i }.map { (e,$0) } }
        if !told.isEmpty {
            title(tr("Events with a passage (\(told.count))","Ereignisse mit Textstelle (\(told.count))"))
            // A long list begins short.
            ForEach(told.indices.prefix(all || told.count<=10 ? told.count:8),id:\.self) { k in
                event(told[k].0.event,told[k].0.year,told[k].0.name,tr(told[k].1.text),tr(told[k].1.from),seen:(person.life[0]...person.life[1]).contains(told[k].0.year))
            }
            if told.count>10 {Button(all ? tr("Show fewer","Weniger zeigen"):tr("Show all \(told.count)","Alle \(told.count) zeigen")) {all.toggle()}.buttonStyle(.tv).accessibilityIdentifier("allPassages")}
            if told.contains(where:{ (person.life[0]...person.life[1]).contains($0.0.year) }) {
                Label(tr("This happened in his lifetime. It does not mean that he saw it himself.","Das geschah zu seiner Lebenszeit. Es heißt nicht, dass er es selbst sah."),systemImage:"eye").font(.system(size:20)).foregroundStyle(Color.quiet)
            }
        }
        Text(tr("Source: ","Quelle: ")+person.source).font(.system(size:20)).foregroundStyle(Color.quiet).padding(.top,10)
    }
    private func fact(_ label:String,_ value:String)->some View {
        HStack(alignment:.firstTextBaseline,spacing:16) {
            Text(label).foregroundStyle(Color.quiet).frame(width:170,alignment:.leading)
            Text(value).frame(maxWidth:.infinity,alignment:.leading)
        }.accessibilityElement(children:.combine)
    }
    private var profile:HistorianProfile? {HistorianProfile.all[person.id]}
    private func title(_ text:String)->some View {Text(text).font(.story(32)).padding(.top,14).accessibilityAddTraits(.isHeader)}
    private func side(_ name:String,_ list:[Int])->some View {
        VStack(alignment:.leading,spacing:12) {
            Text(name).font(.system(size:22)).foregroundStyle(Color.quiet)
            if list.isEmpty {Text(tr("Nobody of those shown here is known.","Von den hier Gezeigten ist niemand bekannt.")).font(.system(size:22))}
            else {Flow(spacing:12) {ForEach(list,id:\.self) {Chip(i:$0,book:book,tr:tr)}}.focusSection()}
        }.frame(maxWidth:.infinity,alignment:.leading)
    }
    private func event(_ id:Int,_ year:Int,_ name:[String],_ text:String,_ from:String?,seen:Bool=false)->some View {
        NavigationLink(value:Destination.history(area:"A",event:id)) {
            HStack(alignment:.firstTextBaseline,spacing:20) {
                HStack(spacing:8) {Text(tr.year(year));if seen {Image(systemName:"eye").font(.system(size:16))}}.font(.system(size:21)).opacity(0.75).frame(width:160,alignment:.leading)
                VStack(alignment:.leading,spacing:4) {
                    Text(tr(name)).fontWeight(.semibold)
                    if !text.isEmpty {Text(text).font(.system(size:22)).multilineTextAlignment(.leading).lineLimit(nil).fixedSize(horizontal:false,vertical:true)}
                    if let from {Text(from).font(.system(size:19)).opacity(0.75)}
                }.frame(maxWidth:.infinity,alignment:.leading)
            }.padding(.vertical,6)
        }.buttonStyle(.tv(.row)).accessibilityLabel(tr(name)).accessibilityIdentifier("life \(id)")
    }
}

/// The years told of and the life on one scale, with the events that have a passage.
private struct ToldLine: View {
    let line:HistorianProfile.Line
    let tone:Color
    let tr:Lang
    private static let dot=Color(hex:"#6a4ce2")
    var body: some View {
        let high=Double(line.dots.map(\.up).max() ?? -1)+1
        Reading {
            Text(tr(line.note))
            Canvas { ctx,size in
                let w=size.width,floor=high*18+6
                func bar(_ span:[Double],_ y:Double,_ colour:Color) {
                    ctx.fill(Path(roundedRect:CGRect(x:0,y:y,width:w,height:24),cornerRadius:8),with:.color(.black.opacity(0.06)))
                    ctx.fill(Path(roundedRect:CGRect(x:span[0]*w,y:y,width:max(6,(span[1]-span[0])*w),height:24),cornerRadius:6),with:.color(colour))
                }
                bar(line.told,floor,tone.opacity(0.4));bar(line.life,floor+32,tone)
                for d in line.dots {
                    let box=CGRect(x:d.at*w-7,y:floor-18-Double(d.up)*18,width:14,height:14)
                    if d.own {ctx.fill(Path(ellipseIn:box),with:.color(Self.dot))}else {ctx.stroke(Path(ellipseIn:box.insetBy(dx:1.5,dy:1.5)),with:.color(Self.dot),lineWidth:3)}
                }
                for mark in line.axis {ctx.draw(Text(tr(mark.value)).font(.system(size:19)).foregroundStyle(Color.quiet),at:CGPoint(x:mark.at*w,y:floor+76))}
            }.frame(height:high*18+96).accessibilityHidden(true)
            Flow(spacing:22) {
                key(RoundedRectangle(cornerRadius:4).fill(tone.opacity(0.4)),30,tr("Years told","Erzählte Jahre"))
                key(RoundedRectangle(cornerRadius:4).fill(tone),30,tr("His life, often only roughly known","Sein Leben, oft nur ungefähr bekannt"))
                if !line.dots.isEmpty {key(Circle().strokeBorder(Self.dot,lineWidth:3),14,tr("Event with a passage","Ereignis mit Textstelle"))}
                if line.near>0 {key(Circle().fill(Self.dot),14,tr("In his lifetime","Zu seiner Lebenszeit"))}
            }
        }.accessibilityIdentifier("toldLine")
    }
    private func key(_ sign:some View,_ wide:Double,_ text:String)->some View {
        HStack(spacing:10) {sign.frame(width:wide,height:14);Text(text).font(.system(size:20)).foregroundStyle(Color.quiet)}
    }
}

/// A scroll for each book of a work. Those that are lost are only outlines.
private struct Scrolls: View {
    let books:HistoriansData.Books
    let tr:Lang
    private static let wide=1110.0
    var body: some View {
        let small=books.total>50,w=small ? 11.0:18.0,h=small ? 28.0:46.0,row=Int(Self.wide/(w+5)),left=books.left.reduce(0) { $0+$1[1]-$1[0]+1 }
        Canvas { ctx,_ in
            for n in 0..<books.total {
                let box=CGRect(x:1+Double(n%row)*(w+5),y:1+Double(n/row)*(h+7),width:w,height:h),shape=Path(roundedRect:box,cornerRadius:4)
                if books.left.contains(where:{ $0[0]<=n+1 && n+1<=$0[1] }) {
                    ctx.fill(shape,with:.linearGradient(Gradient(colors:[Color(hex:"#c9a869"),Color(hex:"#f3e2b8"),Color(hex:"#c9a869")]),startPoint:box.origin,endPoint:CGPoint(x:box.maxX,y:box.minY)))
                    ctx.fill(Path(CGRect(x:box.minX,y:box.minY+h*0.4,width:w,height:h*0.2)),with:.color(.accent))
                    ctx.stroke(shape,with:.color(Color(hex:"#a37f45")),lineWidth:1)
                }else {ctx.stroke(shape,with:.color(.quiet.opacity(0.45)),lineWidth:1.5)}
            }
        }.frame(width:Self.wide,height:Double((books.total+row-1)/row)*(h+7)).padding(.top,8)
            .accessibilityElement().accessibilityLabel(tr("\(left) of \(books.total) books are left","\(left) von \(books.total) Büchern erhalten"))
    }
}

/// The journey of one of them, with its numbered stops.
private struct WayMap: View {
    let trip:HistoriansData.Trip
    let land:[[Double]]
    let frame:[Double]
    let tone:Color
    let tr:Lang
    var body: some View {
        Reading {
            Text(tr(trip.name)).fontWeight(.semibold)+Text("  "+tr(trip.dates)).foregroundStyle(Color.quiet)
            Text(tr(trip.text))
            Canvas { ctx,size in
                let k=size.width/frame[2]
                func path(_ lines:[[Double]])->Path {
                    Path { p in for line in lines {p.addLines(stride(from:0,to:line.count-1,by:2).map { CGPoint(x:(line[$0]-frame[0])*k,y:(line[$0+1]-frame[1])*k) })} }
                }
                ctx.fill(path(land),with:.color(Color(hex:"#f3ecd8")))
                let way=path(trip.lines)
                ctx.stroke(way,with:.color(.white),style:StrokeStyle(lineWidth:9,lineCap:.round,lineJoin:.round))
                ctx.stroke(way,with:.color(tone),style:StrokeStyle(lineWidth:4.5,lineCap:.round,lineJoin:.round))
                for (n,stop) in trip.stops.enumerated() {
                    let at=CGPoint(x:(stop.at[0]-frame[0])*k,y:(stop.at[1]-frame[1])*k),box=CGRect(x:at.x-15,y:at.y-15,width:30,height:30)
                    ctx.fill(Path(ellipseIn:box),with:.color(.white));ctx.stroke(Path(ellipseIn:box),with:.color(tone),lineWidth:2.5)
                    ctx.draw(Text(String(n+1)).font(.system(size:18,weight:.bold)).foregroundStyle(Color.ink),at:at)
                }
            }.frame(width:880,height:495).background(Color(hex:"#c3d6da")).clipShape(RoundedRectangle(cornerRadius:16)).accessibilityHidden(true)
            Text(trip.stops.enumerated().map { "\($0.offset+1)\u{a0}\(tr($0.element.name).replacingOccurrences(of:" ",with:"\u{a0}"))" }.joined(separator:"  ·  ")).font(.system(size:21)).foregroundStyle(Color.quiet)
        }.accessibilityIdentifier("wayMap")
    }
}
