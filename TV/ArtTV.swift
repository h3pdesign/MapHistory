import AVFoundation
import SwiftUI

/// What the section Art and music opens with: works, artists or musicians, one work or one person.
struct ArtStart: Hashable {
    var mode="works"
    var work:String?
    var person:String?
    /// The work whose painting can be watched.
    var paint:String?
    /// The work one can step into.
    var depth:String?
}

/// Works and people chosen by period and words, as src/art.js does it on the website.
@MainActor @Observable final class ArtWall {
    struct Entry:Identifiable,Sendable {let item:ArtItem;let words:String;var id:String {item.id}}
    @ObservationIgnored private var entries:[String:[Entry]]=[:]
    private(set) var found:[ArtItem]=[]
    private(set) var periods:[(id:String,name:[String])]=[]
    private(set) var ready=false
    var mode="works" {didSet {if mode != oldValue {period="";query="";filter()}}}
    var period="" {didSet {filter()}}
    var query="" {didSet {if query != oldValue {filter()}}}
    /// The work or person that is open. Without one the wall shows.
    private(set) var current:ArtItem?
    private var trail:[ArtItem]=[]
    var last:ArtItem? {trail.last}
    /// The slide show leads through these. Without any it is closed.
    private(set) var slides:[ArtItem]=[]
    private(set) var slide=0
    var playing=false
    /// The painter at work that lies over the wall or the page of the work.
    var easel:Atelier?
    /// The painting to step into, in the same place.
    var inside:DepthData.Lesson?
    var place:Int? {current.flatMap { found.firstIndex(of:$0) }}

    func load(_ start:ArtStart) async {
        guard !ready else {return}
        entries=await Task.detached(operation:{ Self.read() }).value
        ready=true
        let person=start.person.flatMap { ArtData.shared?.person($0) },work=start.work.flatMap { id in ArtData.shared?.works.first { $0.id==id } }
        mode=person?.kind ?? start.mode
        filter()
        easel=start.paint.flatMap(Atelier.of);inside=start.depth.flatMap(DepthData.of)
        if let person {current = .person(person)} else if let work {current = .work(work)}
    }
    nonisolated private static func read()->[String:[Entry]] {
        guard let data=ArtData.shared else {return [:]}
        let order=Dictionary(uniqueKeysWithValues:ArtData.periods.enumerated().map { ($1.id,$0) })
        func entry(_ item:ArtItem)->Entry {
            var words=item.name+item.text
            switch item {
            case .work(let w): words+=(data.person(w.by)?.name ?? [])+(w.museum.map { $0.name+$0.city } ?? [])+[String(abs(w.year))]
            case .person(let p): words+=data.works(by:p.id).flatMap(\.name)+data.pieces(by:p.id).flatMap(\.name)
            }
            return Entry(item:item,words:Archive.normalize(words.joined(separator:" ")))
        }
        let works=data.works.map { ($0,order[data.person($0.by)?.period ?? ""] ?? 0) }.sorted { ($0.1,$0.0.year)<($1.1,$1.0.year) }
        var made=["works":works.map { entry(.work($0.0)) }]
        made["atelier"]=made["works"]?.filter { entry in Atelier.all.contains { "work "+$0.id==entry.id } }
        made["depth"]=made["works"]?.filter { entry in DepthData.shared?.lessons.contains { "work "+$0.id==entry.id }==true }
        for kind in ["artist","musician"] {
            made[kind]=data.people.filter { $0.kind==kind && $0.known }.sorted { (order[$0.period] ?? 0,$0.birth)<(order[$1.period] ?? 0,$1.birth) }.map { entry(.person($0)) }
        }
        return made
    }
    private func filter() {
        let all=entries[mode] ?? [],used=Set(all.map(\.item.period))
        periods=ArtData.periods.filter { used.contains($0.id) }
        found=all.filter { (period.isEmpty || $0.item.period==period) && Archive.matches($0.words,query) }.map(\.item)
    }
    func open(_ item:ArtItem) {
        if let current {trail.append(current)}
        current=item
    }
    func step(_ by:Int) {
        if let i=place,found.indices.contains(i+by) {trail=[];current=found[i+by]}
    }
    func back() {current=trail.popLast()}
    func overview() {trail=[];current=nil}

    func startSlides(at item:ArtItem?=nil) {
        slides=found
        if let item,!slides.contains(item) {slides=[item]}
        slide=item.flatMap { slides.firstIndex(of:$0) } ?? 0
        playing=item==nil && !slides.isEmpty
    }
    func turn(_ by:Int) {
        if !slides.isEmpty {slide=(slide+by+slides.count)%slides.count}
    }
    /// It leaves the viewer at the work seen last.
    func endSlides() {
        if current != nil,slides.indices.contains(slide) {current=slides[slide]}
        slides=[];playing=false
    }
}

struct ArtTV: View {
    let start:ArtStart
    @State private var wall=ArtWall()
    @State private var listener=Listener()
    @Environment(Pages.self) private var pages
    @AppStorage("languageDE") private var de=Lang.preferred
    @FocusState private var focused:String?
    @State private var last:String?
    private var tr:Lang {Lang(de:de)}
    private static let modes:[(id:String,name:[String])]=[("works",["Artworks","Kunstwerke"]),("artist",["Artists","Künstler"]),("atelier",["At the easel","An der Staffelei"]),("depth",["Into the depth","In die Tiefe"]),("musician",["Musicians","Musiker"])]

    var body: some View {
        let shows = !wall.slides.isEmpty || wall.easel != nil || wall.inside != nil
        ZStack {
            // The wall stays below an open work, so that it stands where it was.
            overview.opacity(wall.current==nil ? 1:0).disabled(wall.current != nil || shows).accessibilityHidden(wall.current != nil || shows)
            if let item=wall.current {
                ArtPage(item:item,wall:wall,listener:listener,tr:tr) { event,only in pages.open(.history(area:only ? ArtData.mark:"A",event:event)) }
                    .disabled(shows).accessibilityHidden(shows)
            }
            if !wall.slides.isEmpty {ArtSlides(wall:wall,tr:tr)}
            if let story=wall.easel {AtelierPage(story:story,tr:tr) {wall.easel=nil}}
            if let lesson=wall.inside {DepthPage(lesson:lesson,tr:tr) {wall.inside=nil}}
        }
        .foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
        .onExitCommand(perform:wall.inside != nil ? { wall.inside=nil }:wall.easel != nil ? { wall.easel=nil }:shows ? { wall.endSlides() }:wall.current != nil ? { wall.back() }:nil)
        .onChange(of:wall.current) {listener.stop()}
        .onAppear {tune()}
        .onChange(of:wall.mode) {tune()}
        .onDisappear {listener.stop();wall.playing=false}
        .task {await wall.load(start)}
    }
    private func tune() {
        let music=(wall.ready ? wall.mode:start.mode)=="musician"
        Music.shared.set(music ? .init(area:"A",from:1700,to:1800):.init(area:"5",from:1480,to:1600))
    }
    private var overview:some View {
        VStack(alignment:.leading,spacing:18) {
            HStack(alignment:.firstTextBaseline,spacing:24) {
                Text(tr("Art and music","Kunst und Musik")).font(.story(48))
                Text(tr.number(wall.found.count)).font(.small).foregroundStyle(Color.quiet).monospacedDigit()
                Spacer()
                MusicButton(tr:tr)
            }.focusSection()
            HStack(spacing:14) {
                ForEach(Self.modes,id:\.id) { mode in
                    Button(tr(mode.name)) {wall.mode=mode.id}.buttonStyle(.tv(on:wall.mode==mode.id)).accessibilityIdentifier("art "+mode.id)
                }
                SearchField(prompt:tr("Work, person or museum","Werk, Person oder Museum"),text:$wall.query).frame(width:560).padding(.leading,20)
                Spacer(minLength:0)
                Button {wall.startSlides()} label: {Label(tr("Slide show","Präsentation"),systemImage:"play.fill")}
                    .buttonStyle(.tv(.prominent)).disabled(wall.found.isEmpty).accessibilityIdentifier("slides")
            }.focusSection()
            // Made anew after a page. Kept out of sight, these buttons would no longer report their focus to VoiceOver.
            .id(wall.current==nil)
            HStack(spacing:12) {
                Button(tr("All periods","Alle Epochen")) {wall.period=""}.buttonStyle(.tv(on:wall.period.isEmpty))
                ForEach(wall.periods,id:\.id) { period in
                    Button(tr(period.name)) {wall.period=period.id}.buttonStyle(.tv(on:wall.period==period.id))
                }
            }.focusSection().id(wall.current==nil)
            ScrollViewReader { scroll in
                ScrollView {
                    if wall.ready,wall.found.isEmpty {
                        Text(tr("Nothing found. Try another name or period.","Nichts gefunden. Versuchen Sie einen anderen Namen oder Zeitraum.")).font(.copy).foregroundStyle(Color.quiet).padding(.top,40)
                    }
                    let works=["works","atelier","depth"].contains(wall.mode)
                    LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:28,alignment:.top),count:works ? 5:7),alignment:.leading,spacing:28) {
                        ForEach(wall.periods,id:\.id) { period in
                            let items=wall.found.filter { $0.period==period.id }
                            if !items.isEmpty {
                                SwiftUI.Section {
                                    ForEach(items) { item in
                                        Button {
                                            if wall.mode=="atelier",case .work(let work)=item {last=item.id;wall.easel=Atelier.of(work.id)}
                                            else if wall.mode=="depth",case .work(let work)=item {last=item.id;wall.inside=DepthData.of(work.id)}
                                            else {wall.open(item)}
                                        } label: {ArtTile(item:item,tr:tr)}
                                            .buttonStyle(CoverButton()).focused($focused,equals:item.id).id(item.id)
                                            .accessibilityLabel(tr(item.name)+", "+item.line(tr)).accessibilityIdentifier(item.id)
                                    }
                                } header: {Text(tr(period.name)).font(.story(34)).padding(.top,14).accessibilityAddTraits(.isHeader)}
                            }
                        }
                    }.padding(.horizontal,90).padding(.top,6).padding(.bottom,60)
                }.padding(.horizontal,-90).focusSection()
                .onChange(of:wall.easel?.id ?? wall.inside?.id) { _,now in
                    guard now==nil,wall.current==nil,let last else {return}
                    Task {
                        try? await Task.sleep(for:.milliseconds(80))
                        focused=last
                    }
                }
                .onChange(of:wall.current?.id) { before,now in
                    guard now==nil,let before,wall.found.contains(where:{ $0.id==before }) else {return}
                    scroll.scrollTo(before,anchor:.center)
                    // The tile takes the focus once the wall is there again.
                    Task {
                        try? await Task.sleep(for:.milliseconds(80))
                        focused=before
                    }
                }
            }
        }.padding(.horizontal,90).padding(.top,50)
    }
}

/// A picture that fills a circle.
struct FaceImage: View {
    let file:String
    let size:Double
    @State private var image:UIImage?
    private var pixels:Int {Int(size*3)}
    var body: some View {
        Color.tint.frame(width:size,height:size)
            // Faces sit in the upper part of a portrait.
            .overlay(alignment:.top) {if let image=image ?? Drawings.ready(file,pixels) {Image(uiImage:image).resizable().scaledToFill().frame(width:size,alignment:.top)}}
            .clipShape(Circle()).accessibilityHidden(true)
            .task(id:file) {
                image=Drawings.ready(file,pixels)
                let read=await Drawings.read(file,pixels)
                if !Task.isCancelled {image=read}
            }
    }
}
private struct Initials: View {
    let item:ArtItem
    let size:Double
    var body: some View {
        Circle().fill(Color.tint).frame(width:size,height:size).overlay {Text(item.initials).font(.story(size*0.36)).foregroundStyle(Color.accent)}.accessibilityHidden(true)
    }
}
private struct ArtTile: View {
    let item:ArtItem
    let tr:Lang
    var body: some View {
        if case .person(let p)=item {
            VStack(spacing:8) {
                // The small pictures of people are cut to their faces.
                if p.picture != nil {FaceImage(file:"art/artists/"+p.id+"-s.webp",size:150)}
                else if let picture=item.picture {FaceImage(file:picture.file,size:150)}
                else {Initials(item:item,size:150)}
                Text(tr(item.name)).font(.system(size:21,weight:.semibold)).lineLimit(2,reservesSpace:true)
                Text(item.line(tr)).font(.system(size:18)).foregroundStyle(Color.quiet).lineLimit(1).minimumScaleFactor(0.7)
            }.multilineTextAlignment(.center).padding(14).frame(maxWidth:.infinity)
        }else {
            VStack(alignment:.leading,spacing:4) {
                Color.tint.aspectRatio(1.25,contentMode:.fit).overlay {
                    if let picture=item.picture {DrawingImage(file:picture.file,size:640,ground:.tint)}
                }.clipShape(RoundedRectangle(cornerRadius:10))
                Text(tr(item.name)).font(.system(size:22,weight:.semibold)).lineLimit(2,reservesSpace:true).multilineTextAlignment(.leading).padding(.top,6)
                Text(item.line(tr)).font(.system(size:19)).foregroundStyle(Color.quiet).lineLimit(1)
            }.padding(14).frame(maxWidth:.infinity,alignment:.leading)
        }
    }
}

/// One work or person with a large picture, the text and what belongs together with it.
private struct ArtPage: View {
    let item:ArtItem
    let wall:ArtWall
    let listener:Listener
    let tr:Lang
    let show:(Int,Bool)->Void
    @FocusState private var map:Bool
    var body: some View {
        VStack(alignment:.leading,spacing:30) {
            HStack(spacing:24) {
                Button {if wall.last==nil {wall.overview()} else {wall.back()}} label: {
                    if let last=wall.last {Label(tr(last.name),systemImage:"arrow.left")}
                    else {Label(tr("Overview","Übersicht"),systemImage:"square.grid.2x2")}
                }.buttonStyle(.tv)
                if let i=wall.place {Text("\(i+1) / \(wall.found.count)").font(.small).foregroundStyle(Color.quiet).monospacedDigit()}
                Spacer()
                if let i=wall.place {
                    Button {wall.step(-1)} label: {Label(tr("Previous","Zurück"),systemImage:"chevron.left")}.buttonStyle(.tv).disabled(i==0)
                    Button {wall.step(1)} label: {Label(tr("Next","Weiter"),systemImage:"chevron.right")}.buttonStyle(.tv).disabled(i+1>=wall.found.count).accessibilityIdentifier("nextArt")
                }
                if item.picture != nil {
                    Button {wall.startSlides(at:item)} label: {Label(tr("Large view","Große Ansicht"),systemImage:"arrow.up.left.and.arrow.down.right")}
                        .buttonStyle(.tv).focused($map).accessibilityIdentifier("largeArt")
                }
            }.focusSection()
            HStack(alignment:.top,spacing:60) {
                VStack(alignment:.leading,spacing:10) {
                    if let picture=item.picture {
                        DrawingImage(file:picture.file,size:1400).frame(maxWidth:.infinity,maxHeight:.infinity)
                            .accessibilityElement().accessibilityLabel(tr("Picture: ","Bild: ")+tr(item.name))
                        Text(picture.by.credit(tr)).font(.system(size:20)).foregroundStyle(Color.quiet)
                        if item.borrowed {Text(tr("This picture shows a work, not the person.","Das Bild zeigt ein Werk, nicht die Person.")).font(.system(size:20)).foregroundStyle(Color.quiet)}
                    }else {
                        Initials(item:item,size:420).frame(maxWidth:.infinity,maxHeight:.infinity)
                        Text(tr("No portrait in this collection.","Kein Bildnis in dieser Sammlung.")).font(.system(size:20)).foregroundStyle(Color.quiet)
                    }
                }.frame(maxWidth:.infinity)
                ScrollView {
                    VStack(alignment:.leading,spacing:16) {
                        switch item {
                        case .work(let work): about(work)
                        case .person(let person): about(person)
                        }
                    }.padding(14)
                }.frame(width:760).focusSection().id(item.id)
            }
        }.padding(.horizontal,90).padding(.vertical,50).background(Color.surface)
        .defaultFocus($map,true)
        .onAppear {map=true}
    }
    @ViewBuilder private func head(_ kicker:String)->some View {
        Text(kicker).font(.caption24).foregroundStyle(Color.accent)
        Text(tr(item.name)).font(.story(46)).fixedSize(horizontal:false,vertical:true)
    }
    private var words:some View {Text(tr(item.text)).font(.system(size:29)).lineSpacing(6).fixedSize(horizontal:false,vertical:true)}
    private func onMap(_ event:Int,_ only:Bool?)->some View {
        Button {show(event,only==true)} label: {Label(tr("Show on the map","Auf der Karte zeigen"),systemImage:"mappin.and.ellipse")}.buttonStyle(.tv)
    }
    @ViewBuilder private func about(_ work:ArtData.Work)->some View {
        let author=item.author,others=(ArtData.shared?.works(by:work.by) ?? []).filter { $0.id != work.id }
        head(ArtData.year(work.year,work.about,tr))
        if let author,author.known {
            Button {wall.open(.person(author))} label: {
                HStack(spacing:16) {
                    if author.picture != nil {FaceImage(file:"art/artists/"+author.id+"-s.webp",size:64)}
                    VStack(alignment:.leading,spacing:2) {
                        Text(tr(author.name))
                        Text(author.dates(tr)).font(.small).opacity(0.75)
                    }
                    Spacer(minLength:0)
                }
            }.buttonStyle(.tv(.row)).accessibilityIdentifier("artAuthor")
        }
        if let story=Atelier.of(work.id) {
            Button {wall.easel=story} label: {Label(tr("Watch it being painted","Beim Malen zusehen"),systemImage:"paintbrush.pointed")}.buttonStyle(.tv(.prominent)).accessibilityIdentifier("paint")
        }
        if let lesson=DepthData.of(work.id) {
            Button {wall.inside=lesson} label: {Label(tr("Step into the picture","Ins Bild hineingehen"),systemImage:"cube.transparent")}.buttonStyle(.tv(.prominent)).accessibilityIdentifier("stepInto")
        }
        words
        if let museum=work.museum {
            HStack(alignment:.top,spacing:16) {
                Image(systemName:"building.columns").font(.system(size:30)).foregroundStyle(Color.accent).accessibilityHidden(true)
                VStack(alignment:.leading,spacing:2) {
                    Text(tr("Today","Heute")).font(.small).foregroundStyle(Color.quiet)
                    Text(tr(museum.name)).font(.label)
                    Text(tr(museum.city)).font(.small).foregroundStyle(Color.quiet)
                }
            }.accessibilityElement(children:.combine)
        }
        onMap(work.event,work.only)
        grid(author?.known==true ? tr("More by ","Mehr von ")+tr(author?.name ?? ["",""]):tr("More from this time","Mehr aus dieser Zeit"),Array(others.prefix(author?.known==true ? 9:6)))
    }
    @ViewBuilder private func about(_ person:ArtData.Person)->some View {
        let known=(ArtData.shared?.pieces(by:person.id) ?? []).map { ArtData.Dated(year:$0.year,about:$0.about,name:$0.name,text:$0.text,event:$0.event,only:$0.only) }
        let pieces=(known+(person.more?.works ?? [])).sorted { $0.year<$1.year }
        let teachers=(person.teachers ?? []).compactMap { ArtData.shared?.person($0) },pupils=ArtData.shared?.pupils(of:person.id) ?? []
        head(person.dates(tr))
        words
        if let more=person.more {Text(tr(more.text)).font(.copy).lineSpacing(4).fixedSize(horizontal:false,vertical:true)}
        fact(tr("Born","Geboren"),person.born,person.from)
        fact(tr("Died","Gestorben"),person.died,person.to)
        names(tr("Learned from","Lernte bei"),teachers)
        names(tr("Taught","Unterrichtete"),pupils)
        if let stations=person.more?.stations,!stations.isEmpty {
            Text(tr("Stations","Stationen")).font(.caption24).padding(.top,10)
            ForEach(stations,id:\.self) { stop in
                HStack(alignment:.firstTextBaseline,spacing:16) {
                    Text(ArtData.year(stop.year,stop.about,tr)).foregroundStyle(Color.quiet).monospacedDigit().frame(width:130,alignment:.leading)
                    Text(tr(stop.name)).fixedSize(horizontal:false,vertical:true)
                }.font(.small).accessibilityElement(children:.combine)
            }
        }
        if let ids=person.listen {
            Text(tr("Listen","Anhören")).font(.caption24).padding(.top,10)
            ForEach(ids.compactMap(Music.named)) { piece in
                let on=listener.piece==piece.id
                Button {listener.toggle(piece)} label: {
                    HStack(spacing:16) {
                        Image(systemName:on ? "pause.fill":"play.fill").frame(width:34)
                        VStack(alignment:.leading,spacing:3) {
                            Text(tr(piece.name))
                            Text(tr(piece.about)).font(.system(size:20)).opacity(0.75).fixedSize(horizontal:false,vertical:true)
                        }
                        Spacer(minLength:0)
                    }
                }.buttonStyle(.tv(.row,on:on)).accessibilityIdentifier("listen "+piece.id).accessibilityValue(on ? "1":"0")
            }
        }
        if !pieces.isEmpty {
            Text(tr("Main works","Hauptwerke")).font(.caption24).padding(.top,10)
            ForEach(pieces,id:\.self) { piece in
                VStack(alignment:.leading,spacing:6) {
                    Text(ArtData.year(piece.year,piece.about,tr)+" · "+tr(piece.name)).font(.label)
                    if let text=piece.text {Text(tr(text)).font(.copy).fixedSize(horizontal:false,vertical:true)}
                    if let event=piece.event {onMap(event,piece.only)}
                }.padding(.bottom,10)
            }
        }
        grid(tr("Works","Werke"),(ArtData.shared?.works(by:person.id) ?? []).sorted { $0.year<$1.year })
        names(tr("From the same time","Aus derselben Zeit"),ArtData.shared?.company(of:person) ?? [])
    }
    /// When and where a life began or ended.
    @ViewBuilder private func fact(_ label:String,_ date:[String],_ place:[String]?)->some View {
        if !date[0].isEmpty {
            HStack(alignment:.firstTextBaseline,spacing:16) {
                Text(label).foregroundStyle(Color.quiet).frame(width:130,alignment:.leading)
                Text([tr(date),place.map { tr($0) }].compactMap { $0 }.joined(separator:", "))
            }.font(.small).accessibilityElement(children:.combine)
        }
    }
    @ViewBuilder private func names(_ title:String,_ people:[ArtData.Person])->some View {
        if !people.isEmpty {
            Text(title).font(.caption24).padding(.top,10)
            Flow(spacing:12) {
                ForEach(people) { other in
                    Button {wall.open(.person(other))} label: {
                        HStack(spacing:12) {
                            if other.picture != nil {FaceImage(file:"art/artists/"+other.id+"-s.webp",size:44)}
                            Text(tr(other.name))
                        }
                    }.buttonStyle(.tv)
                }
            }.focusSection()
        }
    }
    @ViewBuilder private func grid(_ title:String,_ works:[ArtData.Work])->some View {
        if !works.isEmpty {
            Text(title).font(.caption24).padding(.top,10)
            LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:20,alignment:.top),count:2),spacing:20) {
                ForEach(works) { work in
                    Button {wall.open(.work(work))} label: {ArtTile(item:.work(work),tr:tr)}.buttonStyle(CoverButton()).accessibilityLabel(tr(work.name)).accessibilityIdentifier("more "+work.id)
                }
            }.focusSection()
        }
    }
}

/// One picture after the other on the whole screen.
private struct ArtSlides: View {
    @Bindable var wall:ArtWall
    let tr:Lang
    @FocusState private var play:Bool
    var body: some View {
        // The list is empty for a moment while the slide show closes.
        if wall.slides.indices.contains(wall.slide) {show(wall.slides[wall.slide])}
    }
    private func show(_ item:ArtItem)->some View {
        ZStack(alignment:.bottom) {
            Color(hex:"#101413")
            HStack(spacing:0) {
                ZStack {
                    if let picture=item.picture {DrawingImage(file:picture.file,size:2000,ground:.clear).id(item.id).transition(.opacity)}
                    else {Initials(item:item,size:420)}
                }.frame(maxWidth:.infinity,maxHeight:.infinity).padding(50).animation(.easeInOut(duration:0.8),value:item.id)
                    .accessibilityElement().accessibilityLabel(tr("Picture: ","Bild: ")+tr(item.name))
                VStack(alignment:.leading,spacing:16) {
                    Spacer(minLength:0)
                    Text(tr(item.name)).font(.story(46)).minimumScaleFactor(0.6)
                    Text(item.line(tr)).font(.label).opacity(0.8)
                    if case .work(let work)=item,let museum=work.museum {Text(tr(museum.name)+", "+tr(museum.city)).font(.small).opacity(0.8)}
                    Text(tr(item.text)).font(.system(size:28)).lineSpacing(5).minimumScaleFactor(0.7)
                    if case .person(let person)=item,let pieces=ArtData.shared?.pieces(by:person.id),!pieces.isEmpty {
                        Text(pieces.map { tr($0.name)+" ("+ArtData.year($0.year,$0.about,tr)+")" }.joined(separator:" · ")).font(.small).opacity(0.8)
                    }
                    if let picture=item.picture {Text(picture.by.credit(tr)).font(.system(size:19)).opacity(0.65)}
                    HStack(spacing:14) {
                        IconButton(title:tr("Previous","Zurück"),icon:"chevron.left") {wall.turn(-1)}
                        IconButton(title:wall.playing ? tr("Pause","Anhalten"):tr("Play","Abspielen"),icon:wall.playing ? "pause.fill":"play.fill") {wall.playing.toggle()}
                            .focused($play).accessibilityIdentifier("playSlides")
                        IconButton(title:tr("Next","Weiter"),icon:"chevron.right") {wall.turn(1)}
                        Text("\(wall.slide+1) / \(wall.slides.count)").font(.small).monospacedDigit().padding(.horizontal,10).accessibilityIdentifier("slideCount")
                        IconButton(title:tr("Close","Schließen"),icon:"xmark") {wall.endSlides()}
                    }.padding(.top,14).focusSection()
                }.frame(width:620).padding(.trailing,90).padding(.vertical,70)
            }.foregroundStyle(.white)
        }
        .defaultFocus($play,true)
        .onAppear {play=true}
        .onPlayPauseCommand {wall.playing.toggle()}
        .onChange(of:wall.playing,initial:true) {UIApplication.shared.isIdleTimerDisabled=wall.playing}
        .onDisappear {UIApplication.shared.isIdleTimerDisabled=false}
        // Long texts stay longer.
        .task(id:"\(wall.playing) \(item.id)") {
            guard wall.playing else {return}
            if wall.slides.count>1,let next=wall.slides[(wall.slide+1)%wall.slides.count].picture {_=await Drawings.read(next.file,2000)}
            try? await Task.sleep(for:.seconds(5+0.045*Double(tr(item.text).count)))
            if !Task.isCancelled {wall.turn(1)}
        }
    }
}

/// Plays one recording of a musician. The background music rests meanwhile.
@MainActor @Observable final class Listener:NSObject {
    private(set) var piece:String?
    @ObservationIgnored private var player:AVAudioPlayer?
    func toggle(_ next:Music.Piece) {
        if piece==next.id {return stop()}
        player?.stop()
        Music.shared.pause()
        player=try? AVAudioPlayer(contentsOf:Music.file(next))
        player?.delegate=self
        player?.play()
        piece=player==nil ? nil:next.id
        if player==nil {Music.shared.resume()}
    }
    func stop() {
        guard piece != nil else {return}
        player?.stop()
        player=nil;piece=nil
        Music.shared.resume()
    }
}
extension Listener:AVAudioPlayerDelegate {
    nonisolated func audioPlayerDidFinishPlaying(_ player:AVAudioPlayer,successfully flag:Bool) {
        Task { @MainActor in stop() }
    }
}
