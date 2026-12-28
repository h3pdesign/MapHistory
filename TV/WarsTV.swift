import SwiftUI

/// Where a card, a battle or a row of the start page leads, as scripts/tv-wars.mjs found it.
struct WarGoal: Decodable, Sendable, Hashable {
    let kind:String
    let id:String?
    let event:Int?
    var route:Destination {
        switch kind {
        case "navies": .navies(.init(war:id ?? "2"))
        case "armies": .armies(.init(war:id ?? "2"))
        case "raids": .raids(.init(view:id ?? "cities"))
        case "battle": .battle(id ?? "")
        case "zeppelins": .zeppelins(.init(item:id))
        case "event": .history(area:id ?? "A",event:event)
        default: .history(area:id ?? "A")
        }
    }
}
/// What the museum of the World Wars opens with: "halls", "1", "2", "dead" or "themes".
struct WarsStart: Hashable {var view="halls"}

/// The overview of both World Wars, packed by scripts/tv-wars.mjs from src/worldWarsData.js and public/worldwars.
struct WarsData: Decodable, Sendable {
    struct Side:Decodable,Sendable {let id,tone:String;let name:[String]}
    struct Stage:Decodable,Sendable {let date:String;let name,sides:[String]}
    struct Chapter:Decodable,Sendable {
        struct Event:Decodable,Sendable {let event:Int;let name:[String]}
        let years:[Int]
        let name,text:[String]
        let events:[Event]
    }
    struct War:Decodable,Sendable {
        let area,years:String
        let name,text:[String]
        let sides:[Side]
        let stages:[Stage]
        let chapters:[Chapter]
        /// The last day on the map that belongs to a chapter, and the chapter of a day.
        func stage(for chapter:Int)->Int {max(0,stages.lastIndex { Int($0.date.prefix(4)) ?? 0<=chapters[chapter].years[1] } ?? 0)}
        func chapter(for stage:Int)->Int {max(0,chapters.lastIndex { $0.years[0]<=Int(stages[stage].date.prefix(4)) ?? 0 } ?? 0)}
    }
    struct Card:Decodable,Sendable {let goal:WarGoal;let picture:String?;let wars:[Int];let years:String;let name,text:[String]}
    struct Theme:Decodable,Sendable {let id:String;let name:[String];let cards:[Card]}
    struct Toll:Decodable,Sendable {let soldiers,civilians:Int}
    /// The lowest and the highest estimate as parts of the longest bar.
    struct Table:Decodable,Sendable {
        struct Row:Decodable,Sendable {let who,number:[String];let low,high:Double}
        let war:Int
        let name,note,source:[String]
        let rows:[Row]
    }
    struct Row:Decodable,Sendable {let goal:WarGoal;let years:String;let name:[String]}
    let wars:[War]
    let toll:[Toll]
    let tables:[Table]
    let themes:[Theme]
    let sources:[[String]]
    let start:[Row]
    static let shared:WarsData?=CollectionFiles.read("worldwars/index")
    /// Brown for the first war, slate for the second.
    static let tones=["#8a6a3a","#4f6472"]
    /// A day such as 1916-06-01, or only a year.
    static func day(_ text:String,_ tr:Lang)->String {
        let n=text.split(separator:"-").compactMap { Int($0) }
        var calendar=Calendar(identifier:.gregorian);calendar.timeZone = .gmt
        guard n.count==3,let date=calendar.date(from:DateComponents(year:n[0],month:n[1],day:n[2])) else {return text}
        return date.formatted(Date.FormatStyle(locale:tr.locale,timeZone:.gmt).day().month(.wide).year())
    }
}

/// The course of one war: the day on the map and the chapter that is open.
@MainActor @Observable private final class WarCourse {
    let war:WarsData.War
    var at=8
    var chapter=3
    var world=false
    var playing=false
    init(_ war:WarsData.War) {
        self.war=war
        at=min(8,war.stages.count-1)
        chapter=war.chapter(for:at)
    }
    func show(_ stage:Int) {
        at=min(war.stages.count-1,max(0,stage))
        chapter=war.chapter(for:at)
    }
    func open(_ n:Int) {
        playing=false
        at=war.stage(for:n)
        chapter=n
    }
    func toggle() {
        if !playing,at==war.stages.count-1 {show(0)}
        playing.toggle()
    }
    /// Each day stays until its name, or the text of a new chapter, can be read: see src/readingTime.js.
    func play(_ tr:Lang) async {
        while playing,at<war.stages.count-1 {
            let fresh=at==0 || war.chapter(for:at-1) != chapter,text=tr(war.stages[at].name)+(fresh ? tr(war.chapters[chapter].text):"")
            try? await Task.sleep(for:.milliseconds(3000+60*text.count))
            guard !Task.isCancelled,playing else {return}
            show(at+1)
        }
        playing=false
    }
}

struct WarsTV: View {
    let start:WarsStart
    private let data=WarsData.shared
    @State private var view:String?
    @State private var courses:[WarCourse]=[]
    @State private var museum:MuseumData?
    @AppStorage("languageDE") private var de=Lang.preferred
    private var tr:Lang {Lang(de:de)}

    var body: some View {
        Group {
            if let data {
                let shown=view ?? start.view
                VStack(alignment:.leading,spacing:20) {
                    HStack(alignment:.firstTextBaseline,spacing:24) {
                        Text(tr("Museum of the World Wars","Museum der Weltkriege")).font(.story(48))
                        Spacer()
                        NavigationLink(value:Destination.navies(.init())) {Label(tr("The navies compared","Die Flotten im Vergleich"),systemImage:"ferry")}.buttonStyle(.tv).accessibilityIdentifier("warsNavies")
                        NavigationLink(value:Destination.armies(.init())) {Label(tr("The armies compared","Die Armeen im Vergleich"),systemImage:"shield")}.buttonStyle(.tv).accessibilityIdentifier("warsArmies")
                        MusicButton(tr:tr)
                    }.focusSection()
                    HStack(spacing:14) {
                        ForEach([("halls",tr("Halls","Säle")),("1",tr(data.wars[0].name)),("2",tr(data.wars[1].name)),("dead",tr("The dead","Die Toten")),("themes",tr("All themes","Alle Themen"))],id:\.0) { id,name in
                            Button(name) {courses.forEach { $0.playing=false };view=id}.buttonStyle(.tv(on:shown==id)).accessibilityIdentifier("wars "+id)
                        }
                    }.frame(maxWidth:.infinity,alignment:.leading).focusSection()
                    switch shown {
                    case "halls":
                        if let wing=museum?.views.first {Halls(wing:wing,tr:tr).padding(.horizontal,-90)}
                        else {ProgressView().frame(maxWidth:.infinity,maxHeight:.infinity)}
                    case "dead": Toll(data:data,tr:tr)
                    case "themes": Themes(data:data,tr:tr)
                    default: if courses.count==2 {let i=shown=="2" ? 1:0;Course(course:courses[i],number:i,tr:tr).id(i)}
                    }
                }.padding(.horizontal,90).padding(.top,50)
            }else {ContentUnavailableView(tr("Overview not available","Übersicht nicht verfügbar"),systemImage:"exclamationmark.triangle")}
        }
        .frame(maxWidth:.infinity,maxHeight:.infinity,alignment:.top).foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
        .task {if museum==nil {museum=await Task.detached {CollectionFiles.read("museums/worldwars")}.value}}
        .onAppear {
            guard courses.isEmpty,let data else {return}
            courses=data.wars.map(WarCourse.init)
            #if DEBUG
            if let at=UserDefaults.standard.object(forKey:"moment") {courses.forEach { $0.show(Int("\(at)") ?? 8) }}
            if UserDefaults.standard.bool(forKey:"flat") {courses.forEach { $0.world=true }}
            #endif
        }
        .onChange(of:view ?? start.view,initial:true) { _,now in Music.shared.set(now=="2" ? .init(area:"2",from:1937,to:1945):.init(area:"1",from:1914,to:1918)) }
        .onDisappear {courses.forEach { $0.playing=false }}
    }
}

/// The map of a war with its chapters beside it.
private struct Course: View {
    @Bindable var course:WarCourse
    let number:Int
    let tr:Lang
    @State private var picture:UIImage?
    @FocusState private var open:Int?
    private static let size=CGSize(width:1060,height:620)
    var body: some View {
        let war=course.war,stage=war.stages[course.at]
        HStack(alignment:.top,spacing:50) {
            VStack(alignment:.leading,spacing:16) {
                Color(hex:"#c3d6da").frame(width:Self.size.width,height:Self.size.height).overlay {
                    if let picture {Image(uiImage:picture).resizable()} else {ProgressView()}
                }
                .clipShape(RoundedRectangle(cornerRadius:16))
                .accessibilityElement().accessibilityLabel(tr("Map","Karte")+": "+WarsData.day(stage.date,tr)+", "+tr(stage.name)).accessibilityValue(picture==nil ? "0":"1").accessibilityIdentifier("warMap")
                HStack(spacing:12) {
                    IconButton(title:tr("Day before","Voriger Tag"),icon:"backward.end.fill") {course.playing=false;course.show(course.at-1)}.disabled(course.at==0)
                    Button {course.toggle()} label: {Image(systemName:course.playing ? "pause.fill":"play.fill")}.buttonStyle(.tv(.prominent))
                        .accessibilityLabel(course.playing ? tr("Pause","Pause"):tr("Play the war","Kriegsverlauf abspielen")).accessibilityIdentifier("warPlay")
                    IconButton(title:tr("Next day","Nächster Tag"),icon:"forward.end.fill") {course.playing=false;course.show(course.at+1)}.disabled(course.at==war.stages.count-1)
                    ProgressView(value:Double(course.at),total:Double(war.stages.count-1)).tint(Color.accent)
                    Button(tr("Europe","Europa")) {course.world=false}.buttonStyle(.tv(on:!course.world))
                    Button(tr("World","Welt")) {course.world=true}.buttonStyle(.tv(on:course.world)).accessibilityIdentifier("warWorld")
                }.focusSection()
                HStack(alignment:.firstTextBaseline,spacing:16) {
                    Text(WarsData.day(stage.date,tr)).font(.label).monospacedDigit()
                    Text(tr(stage.name)).font(.copy).lineLimit(1).minimumScaleFactor(0.7).accessibilityIdentifier("warDay")
                }
                Flow(spacing:20) {
                    ForEach(war.sides.filter { stage.sides.contains($0.id) },id:\.id) { side in
                        HStack(spacing:9) {RoundedRectangle(cornerRadius:4).fill(Color(hex:side.tone)).frame(width:22,height:16);Text(tr(side.name)).font(.system(size:20)).foregroundStyle(Color.quiet)}
                    }
                }
            }.frame(width:Self.size.width)
            ScrollViewReader { scroll in
                ScrollView {
                    VStack(alignment:.leading,spacing:10) {
                        Text(war.years).font(.caption24).foregroundStyle(Color(hex:WarsData.tones[number]))
                        Text(tr(war.name)).font(.story(40))
                        Reading {Text(tr(war.text))}
                        NavigationLink(value:Destination.history(area:war.area)) {Label(tr("Open the large map","Große Karte öffnen"),systemImage:"globe.europe.africa")}.buttonStyle(.tv(.prominent)).accessibilityIdentifier("warOpen")
                        ForEach(war.chapters.indices,id:\.self) {chapter($0)}
                    }.padding(14).padding(.bottom,60)
                }.focusSection()
                .onChange(of:course.chapter) { _,n in if course.playing || open != nil {withAnimation {scroll.scrollTo(n,anchor:.top)}} }
            }
        }
        .task(id:"\(course.at) \(course.world) \(tr.de)") {
            let made=await DrawnMap.shared.war("ww\(number+1)",at:course.at,world:course.world,german:tr.de,size:Self.size)
            if !Task.isCancelled,let made {picture=UIImage(cgImage:made)}
        }
        .task(id:course.playing) {if course.playing {await course.play(tr)}}
    }
    @ViewBuilder private func chapter(_ n:Int)->some View {
        let part=course.war.chapters[n],on=course.chapter==n
        Button {course.open(n)} label: {
            HStack(alignment:.firstTextBaseline,spacing:16) {
                Text(part.years[0]==part.years[1] ? String(part.years[0]):"\(part.years[0])–\(part.years[1])").font(.system(size:21)).monospacedDigit().opacity(0.75).frame(width:125,alignment:.leading)
                Text(tr(part.name)).frame(maxWidth:.infinity,alignment:.leading)
            }
        }.buttonStyle(.tv(.row,on:on)).focused($open,equals:n).accessibilityIdentifier("chapter \(n)").id(n)
        if on {
            Text(tr(part.text)).font(.system(size:24)).lineSpacing(3).fixedSize(horizontal:false,vertical:true).padding(.horizontal,16)
            ForEach(part.events,id:\.event) { event in
                NavigationLink(value:Destination.history(area:"A",event:event.event)) {Label(tr(event.name),systemImage:"mappin").frame(maxWidth:.infinity,alignment:.leading)}
                    .buttonStyle(.tv(.row)).padding(.leading,16).accessibilityIdentifier("warEvent \(event.event)")
            }
        }
    }
}

/// One point for each million dead.
private struct Toll: View {
    let data:WarsData
    let tr:Lang
    var body: some View {
        ScrollView {
            VStack(alignment:.leading,spacing:26) {
                Text(tr("Each point stands for about a million people. In the First World War most of the dead were soldiers, in the Second most were civilians.","Jeder Punkt steht für etwa eine Million Menschen. Im Ersten Weltkrieg starben vor allem Soldaten, im Zweiten vor allem Zivilisten.")).font(.copy).foregroundStyle(Color.quiet).frame(maxWidth:1400,alignment:.leading)
                HStack(alignment:.top,spacing:60) {
                    ForEach(data.toll.indices,id:\.self) { i in
                        VStack(alignment:.leading,spacing:24) {
                            Text(tr(data.wars[i].name)).font(.story(34)).accessibilityAddTraits(.isHeader)
                            group(data.toll[i].soldiers,tr("soldiers","Soldaten"),Color(hex:WarsData.tones[i]))
                            group(data.toll[i].civilians,tr("civilians","Zivilisten"),Color(hex:"#a8322a"))
                        }.frame(maxWidth:.infinity,alignment:.leading)
                    }
                }
                Reading {Text(tr("Among the dead of the Second World War are six million Jews murdered in the Holocaust. The Soviet Union lost about 24 million people, China about 20 million. All figures are estimates, and other counts differ by millions.","Unter den Toten des Zweiten Weltkriegs sind sechs Millionen Juden, die im Holocaust ermordet wurden. Die Sowjetunion verlor etwa 24 Millionen Menschen, China etwa 20 Millionen. Alle Zahlen sind Schätzungen, andere Zählungen weichen um Millionen ab."))}.frame(maxWidth:1400)
                LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:50,alignment:.top),count:2),alignment:.leading,spacing:40) {
                    ForEach(data.tables.indices,id:\.self) {table(data.tables[$0])}
                }
                Heading(text:tr("Sources","Quellen"))
                Reading {ForEach(data.sources,id:\.self) {Text(tr($0))}}
            }.padding(.horizontal,90).padding(.bottom,70)
        }.padding(.horizontal,-90).focusSection()
    }
    /// Bars from the lowest to the highest estimate.
    private func table(_ t:WarsData.Table)->some View {
        Reading {
            Text(tr(t.name)).font(.story(28)).accessibilityAddTraits(.isHeader)
            ForEach(t.rows.indices,id:\.self) { i in
                let row=t.rows[i],tone=Color(hex:WarsData.tones[t.war-1])
                VStack(alignment:.leading,spacing:4) {
                    HStack {Text(tr(row.who));Spacer();Text(tr(row.number)).fontWeight(.semibold).monospacedDigit()}
                    GeometryReader { box in
                        ZStack(alignment:.leading) {
                            Color.black.opacity(0.06)
                            tone.opacity(0.4).frame(width:max(4,box.size.width*row.high))
                            tone.frame(width:max(4,box.size.width*row.low))
                        }
                    }.frame(height:14)
                }.font(.system(size:22)).accessibilityElement(children:.combine)
            }
            Text(tr(t.note)).font(.system(size:20)).foregroundStyle(Color.quiet)
            Text(tr(t.source)).font(.system(size:18)).foregroundStyle(Color.quiet)
        }.accessibilityIdentifier("tollTable")
    }
    private func group(_ count:Int,_ who:String,_ tone:Color)->some View {
        VStack(alignment:.leading,spacing:12) {
            Dots(count:count,row:15,size:38,gap:12,tone:tone)
            Text(tr("\(count) million ","\(count) Millionen ")).bold()+Text(who)
        }.font(.copy).accessibilityElement(children:.combine)
    }
}
/// Points in rows, the full ones first.
struct Dots: View {
    let count,row:Int
    let size,gap:Double
    let tone:Color
    var hollow=0
    var body: some View {
        let step=size+gap,all=count+hollow,rows=(all+row-1)/row
        Canvas { ctx,_ in
            for i in 0..<all {
                let box=CGRect(x:Double(i%row)*step,y:Double(i/row)*step,width:size,height:size)
                if i>=count {ctx.stroke(Path(ellipseIn:box.insetBy(dx:1.25,dy:1.25)),with:.color(tone),lineWidth:2.5)} else {ctx.fill(Path(ellipseIn:box),with:.color(tone))}
            }
        }.frame(width:Double(min(all,row))*step,height:Double(rows)*step-gap).accessibilityHidden(true)
    }
}

private struct Themes: View {
    let data:WarsData
    let tr:Lang
    var body: some View {
        ScrollView {
            VStack(alignment:.leading,spacing:22) {
                ForEach(data.themes,id:\.id) { theme in
                    Text(tr(theme.name)).font(.story(34)).padding(.top,6).accessibilityAddTraits(.isHeader)
                    LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:22,alignment:.top),count:4),spacing:22) {
                        ForEach(theme.cards,id:\.goal) { card in
                            NavigationLink(value:card.goal.route) {
                                VStack(alignment:.leading,spacing:7) {
                                    Color.tint.frame(height:200).overlay {
                                        if let picture=card.picture {Cover(file:picture)} else {Text(card.years).font(.story(36)).foregroundStyle(Color.quiet)}
                                    }.clipped()
                                    VStack(alignment:.leading,spacing:5) {
                                        HStack(spacing:8) {
                                            ForEach(card.wars,id:\.self) {Circle().fill(Color(hex:WarsData.tones[$0-1])).frame(width:14,height:14)}
                                            Text(card.years).font(.system(size:19)).foregroundStyle(Color.quiet).monospacedDigit()
                                        }
                                        Text(tr(card.name)).font(.system(size:25,weight:.semibold)).lineLimit(1).minimumScaleFactor(0.7)
                                        Text(tr(card.text)).font(.system(size:20)).foregroundStyle(Color.quiet).lineLimit(3,reservesSpace:true)
                                    }.multilineTextAlignment(.leading).padding(.horizontal,16).padding(.bottom,16)
                                }.frame(maxWidth:.infinity,alignment:.leading)
                            }.buttonStyle(CoverButton()).accessibilityLabel(tr(card.name)).accessibilityIdentifier("theme "+(card.goal.id ?? card.goal.kind))
                        }
                    }.focusSection()
                }
            }.padding(.horizontal,90).padding(.top,6).padding(.bottom,70)
        }.padding(.horizontal,-90)
    }
}
/// A picture that fills its place.
private struct Cover: View {
    let file:String
    @State private var image:UIImage?
    var body: some View {
        Color.clear.overlay {if let image {Image(uiImage:image).resizable().scaledToFill()}}
            .task(id:file) {
                let file=file
                image=await Task.detached {CollectionFiles.image(file,limit:900)}.value
            }
    }
}
