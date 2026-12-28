import SwiftUI

/// What the science section opens with: a field, a culture or an entry, by its year and English title as in the links of the website.
struct ScienceStart: Hashable {
    var field=""
    var culture=""
    var entry:String?
    init(field:String="",culture:String="",entry:String?=nil) {self.field=field;self.culture=culture;self.entry=entry}
    init?(link:String) {
        guard link.hasPrefix("#science") else {return nil}
        let items=URLComponents(string:"?"+(link.split(separator:"?").dropFirst().first ?? ""))?.queryItems ?? []
        func value(_ name:String)->String? {items.first { $0.name==name }?.value}
        self.init(field:value("field") ?? "",culture:value("culture") ?? "",entry:value("entry"))
    }
}

/// Packed by scripts/tv-science.mjs from public/science and src/scienceData.js.
struct ScienceData: Decodable, Sendable {
    struct Link:Decodable,Sendable {let to:String;let name:[String]}
    struct Field:Decodable,Sendable {let id,tone:String;let name,text:[String];let links:[Link]}
    struct Culture:Decodable,Sendable {let id:String;let name:[String];let text:[String]?;let links:[Link]}
    struct Period:Decodable,Sendable {let from,to:Int;let at:Double;let name,text,start,dates:[String]}
    struct Tie:Decodable,Sendable {let entry:Int?;let event:Int;let when,name:[String];let why:[String]?}
    struct Entry:Decodable,Sendable {
        let year:Int
        /// The place on the timeline, from 0 to 1.
        let at:Double
        let name:[String]
        let field,culture:String
        let picture,drawing,source,credit:String?
        let free:Bool?
        let when,place,text:[String]
        let people:[[String]]
        let ties:[Tie]
        let areas:[String]
        let event:Int
        let found:Found?
        /// Belongs to the hall of atoms too.
        let atom:Bool?
    }
    /// How a discovery was made: question, experiment and result, with a formula and a number then and now.
    struct Found:Decodable,Sendable {
        struct Law:Decodable,Sendable {let parts:[Formula];let words:[String]?}
        let ask,how,found:[String]
        let formula:Law?
        let then,now:[String]?
    }
    /// The fields, and the hall of atoms beside them.
    struct Hall:Decodable,Sendable {let id,tone:String;let name,text:[String]}
    /// An experiment of src/scienceLabs.js or an exhibit of src/exhibits/list.js.
    struct Fact:Decodable,Sendable {let name,value:[String]}
    /// What an element does with something else, and the table on which to try it.
    struct Deed:Decodable,Sendable {let name,what:[String];let calm:Bool?;let go:[String]}
    struct Table:Decodable,Sendable {
        let kind,id:String
        let halls:[String]
        let name,ask:[String]
        let entries:[Int]
        let picture:String?
        let sound:Bool?
        /// An experiment with a model on a stand, such as a telescope.
        var model:Bool?
        /// Of an invention: its event, its date and what its model follows.
        let event:Int?
        let when,note:[String]?
        /// Of an animal or an object of the Napoleon museum: its story.
        let text:[String]?
        let links:[MuseumData.Link]?
        /// Of an element: what is measured, and the lines of its light with their strength.
        let facts:[Fact]?
        let lines:[[Double]]?
        /// Of an element: what it is good for, further values, what it does with others and what it is part of.
        var use:[String]?
        var more:[Fact]?
        var few:Bool?
        var deeds,compounds:[Deed]?
        /// Drawn on the stage of src/exhibits/stage.js.
        var staged:Bool {kind=="exhibit" || kind=="touch"}
    }
    /// A bench of the open laboratory, from src/workshop/list.js, with its known experiments.
    struct Bench:Decodable,Sendable {
        struct Preset:Decodable,Sendable {let id:String;let name:[String];let entry:Int?}
        let id,field:String
        let name,text:[String]
        let picture:String
        let presets:[Preset]
    }
    /// What can be used in the museum of biology.
    static let biology:[Table]=CollectionFiles.read("biology/tables") ?? []
    /// The objects of the Napoleon museum.
    static let objects:[Table]=CollectionFiles.read("napoleon/tables") ?? []
    /// The elements and the experiments of the museum of chemistry.
    static let chemistry:[Table]=CollectionFiles.read("chemistry/tables") ?? []
    /// The machines of src/inventions that can be used.
    static let inventions:[Table]=CollectionFiles.read("inventions/models") ?? []
    let fields:[Field]
    let cultures:[Culture]
    let periods:[Period]
    let start:[Int]
    let halls:[Hall]
    let tables:[Table]
    let entries:[Entry]
    let benches:[Bench]
    static let area="ś"
    static let shared:ScienceData?=CollectionFiles.read("science/index")
    static let symbols=["plants":"leaf","animals":"pawprint","medicine":"cross.case","astronomy":"moon.stars","mathematics":"function","physics":"atom","chemistry":"flask","atoms":"circle.dotted.circle","earth":"globe.europe.africa","technology":"gearshape.2"]
    func field(_ entry:Entry)->Field {fields.first { $0.id==entry.field } ?? fields[0]}
    func culture(_ entry:Entry)->Culture {cultures.first { $0.id==entry.culture } ?? cultures[0]}
    func symbol(_ entry:Entry)->String {Self.symbols[entry.field] ?? "lightbulb"}
}

@MainActor @Observable private final class ScienceBook {
    let data:ScienceData
    var field:String {didSet {find()}}
    var culture:String {didSet {find()}}
    var words="" {didSet {if words != oldValue {find()}}}
    /// Periods that show all their entries.
    var whole:Set<Int>=[]
    private(set) var found:[Int]=[]
    private(set) var open:Int?
    /// The entry whose card takes the focus again, and the one that the timeline points at.
    var last=0
    @ObservationIgnored private var trail:[Int]=[]
    /// Another page led straight to an entry. Back leads there again, not into the collection.
    @ObservationIgnored private var direct=false
    var leaves:Bool {direct && trail.isEmpty}
    @ObservationIgnored private let texts:[String]
    init(_ data:ScienceData,_ start:ScienceStart) {
        self.data=data;field=start.field;culture=start.culture
        texts=data.entries.map { Self.plain(([String($0.year)]+$0.name+$0.place+$0.text+$0.people.flatMap { $0 }).joined(separator:" ")) }
        if let entry=start.entry,let i=data.entries.firstIndex(where:{ "\($0.year) \($0.name[0])"==entry }) {open=i;last=i;direct=true}
        find()
    }
    private static func plain(_ text:String)->String {text.folding(options:[.diacriticInsensitive,.caseInsensitive],locale:Locale(identifier:"en"))}
    private func find() {
        let parts=Self.plain(words).split(separator:" ")
        found=data.entries.indices.filter { i in
            let e=data.entries[i]
            return (field.isEmpty || e.field==field) && (culture.isEmpty || e.culture==culture) && parts.allSatisfy { texts[i].contains($0) }
        }
    }
    var filtered:Bool {!field.isEmpty || !culture.isEmpty || !words.trimmingCharacters(in:.whitespaces).isEmpty}
    /// The entries before and after the open one.
    var order:[Int] {open.map(found.contains) == true ? found:Array(data.entries.indices)}
    func visit(_ i:Int) {
        if let open {trail.append(open)} else {direct=false}
        open=i;last=i
    }
    func step(_ by:Int) {
        let order=order
        guard let open,let at=order.firstIndex(of:open),order.indices.contains(at+by) else {return}
        self.open=order[at+by];last=order[at+by]
    }
    func back() {open=trail.popLast();if let open {last=open}}
    func choose(field:String="",culture:String="") {trail=[];open=nil;direct=false;words="";self.field=field;self.culture=culture}
}

struct ScienceTV: View {
    @State private var book:ScienceBook?
    @AppStorage("languageDE") private var de=Lang.preferred
    @FocusState private var focused:String?
    private static let first=10
    private var tr:Lang {Lang(de:de)}
    init(start:ScienceStart) {_book=State(initialValue:ScienceData.shared.map { ScienceBook($0,start) })}
    var body: some View {
        ZStack {
            if let book {
                let open=book.open != nil
                // Invisible, it takes no focus. Disabled, its buttons would not take it again afterwards.
                overview(book).opacity(open ? 0:1).accessibilityHidden(open)
                if let i=book.open {EntryPage(i:i,book:book,tr:tr)}
            }else {ContentUnavailableView(tr("Overview not available","Übersicht nicht verfügbar"),systemImage:"exclamationmark.triangle")}
        }
        .foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
        .onExitCommand(perform:book?.open != nil && book?.leaves != true ? { book?.back() }:nil)
        .onAppear {Music.shared.set(.init(area:ScienceData.area,from:1700,to:1800))}
    }
    private func overview(_ book:ScienceBook)->some View {
        let data=book.data
        return VStack(alignment:.leading,spacing:16) {
            HStack(alignment:.firstTextBaseline,spacing:24) {
                Text(tr("Science and discoveries","Wissenschaft und Entdeckungen")).font(.story(48))
                Text(book.found.count==1 ? tr("1 entry","1 Eintrag"):tr("\(book.found.count) entries","\(book.found.count) Einträge")).font(.small).foregroundStyle(Color.quiet).accessibilityIdentifier("scienceCount")
                Spacer()
                NavigationLink(value:Destination.laboratory(book.field.isEmpty ? nil:book.field)) {Label(tr("Laboratory","Labor"),systemImage:"flask")}.buttonStyle(.tv(.prominent)).accessibilityIdentifier("laboratory")
                NavigationLink(value:Destination.museum("astronomers")) {Label(tr("Astronomers","Astronomen"),systemImage:"moon.stars")}.buttonStyle(.tv).accessibilityIdentifier("astronomers")
                NavigationLink(value:Destination.history(area:ScienceData.area)) {Image(systemName:"mappin.and.ellipse")}.buttonStyle(.tv).accessibilityLabel(tr("On the map","Auf der Karte"))
                NavigationLink(value:Destination.inventions()) {Label(tr("Inventions","Erfindungen"),systemImage:"lightbulb")}.buttonStyle(.tv)
                MusicButton(tr:tr)
            }.focusSection()
            ScrollView(.horizontal) {
                HStack(spacing:10) {
                    Button(tr("All fields","Alle Gebiete")) {book.field=""}.buttonStyle(.tv(on:book.field.isEmpty)).accessibilityIdentifier("field all")
                    ForEach(data.fields,id:\.id) { field in
                        Button {book.field=field.id} label: {Label(tr(field.name),systemImage:ScienceData.symbols[field.id] ?? "lightbulb")}.buttonStyle(.tv(on:book.field==field.id)).accessibilityIdentifier("field "+field.id)
                    }
                }.padding(.horizontal,90).padding(.vertical,12)
            }.scrollIndicators(.hidden).padding(.horizontal,-90).padding(.vertical,-12).focusSection()
            HStack(spacing:16) {
                @Bindable var book=book
                Choice(title:tr("Culture","Kultur"),value:$book.culture,options:[("",tr("All cultures","Alle Kulturen"))]+data.cultures.map { c in (c.id,tr(c.name)+" (\(data.entries.count { $0.culture==c.id }))") }).frame(width:720)
                SearchField(prompt:tr("Name, thing or place","Name, Sache oder Ort"),text:$book.words).frame(width:560)
                NavigationLink(value:Destination.museum("cultures")) {Label(tr("Halls of the cultures","Säle der Kulturen"),systemImage:"building.columns")}.buttonStyle(.tv).accessibilityIdentifier("cultures")
            }.frame(maxWidth:.infinity,alignment:.leading).focusSection()
            ScrollViewReader { scroll in
                ScrollView {
                    LazyVStack(alignment:.leading,spacing:26) {
                        TimeLine(book:book,tr:tr).focused($focused,equals:"time")
                        about(book)
                        if book.found.isEmpty {Hint(text:tr("Nothing fits these filters.","Zu diesen Filtern passt nichts."))}
                        ForEach(data.periods.indices,id:\.self) {period($0,book)}
                    }.padding(.horizontal,90).padding(.top,6).padding(.bottom,70)
                }.padding(.horizontal,-90).focusSection()
                .onChange(of:book.open) { _,now in
                    guard now==nil else {return}
                    let last="entry \(book.last)",shown=visible(book.last,book)
                    if shown {scroll.scrollTo(last,anchor:.center)}
                    // The card takes the focus once the overview is there again.
                    Task {
                        try? await Task.sleep(for:.milliseconds(80))
                        focused=shown ? last:"time"
                    }
                }
            }
        }.padding(.horizontal,90).padding(.top,50)
    }
    private func own(_ p:Int,_ book:ScienceBook)->(all:[Int],shown:[Int]) {
        let period=book.data.periods[p],all=book.found.filter { period.from...period.to ~= book.data.entries[$0].year }
        return (all,book.filtered || book.whole.contains(p) || all.count<=Self.first+2 ? all:Array(all.prefix(Self.first)))
    }
    private func visible(_ i:Int,_ book:ScienceBook)->Bool {book.data.periods.indices.contains { own($0,book).shown.contains(i) }}
    @ViewBuilder private func about(_ book:ScienceBook)->some View {
        if let field=book.data.fields.first(where:{ $0.id==book.field }) {
            About(name:field.name,text:field.text,links:field.links+[.init(to:"#history?inventions",name:["Gallery of inventions","Galerie der Erfindungen"])],tr:tr)
        }
        if let culture=book.data.cultures.first(where:{ $0.id==book.culture }) {About(name:culture.name,text:culture.text,links:culture.links,tr:tr)}
    }
    @ViewBuilder private func period(_ p:Int,_ book:ScienceBook)->some View {
        let (all,shown)=own(p,book),period=book.data.periods[p]
        if !all.isEmpty {
            VStack(alignment:.leading,spacing:16) {
                HStack(alignment:.firstTextBaseline,spacing:20) {
                    Text(tr(period.name)).font(.story(34)).accessibilityAddTraits(.isHeader)
                    Text(tr(period.dates)).font(.system(size:20)).foregroundStyle(Color.quiet)
                }
                Text(tr(period.text)).font(.system(size:22)).foregroundStyle(Color.quiet)
                LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:22,alignment:.top),count:5),alignment:.leading,spacing:22) {
                    ForEach(shown,id:\.self) { i in
                        Button {book.visit(i)} label: {card(i,book.data)}.buttonStyle(CoverButton()).focused($focused,equals:"entry \(i)").id("entry \(i)")
                            .accessibilityLabel(tr(book.data.entries[i].name)+", "+tr(book.data.entries[i].when)).accessibilityIdentifier("entry \(i)")
                    }
                }.focusSection()
                if shown.count<all.count {Button(tr("Show all \(all.count)","Alle \(all.count) zeigen")) {book.whole.insert(p)}.buttonStyle(.tv).accessibilityIdentifier("all \(p)")}
            }
        }
    }
    private func card(_ i:Int,_ data:ScienceData)->some View {
        let e=data.entries[i],tone=Color(hex:data.field(e).tone)
        return VStack(alignment:.leading,spacing:0) {
            EntryPicture(entry:e,data:data,size:480).frame(maxWidth:.infinity).frame(height:190).clipped()
            VStack(alignment:.leading,spacing:6) {
                HStack(spacing:8) {Image(systemName:data.symbol(e));Text(tr(e.when)).monospacedDigit()}.font(.system(size:18,weight:.semibold)).foregroundStyle(tone)
                Text(tr(e.name)).font(.system(size:21,weight:.semibold)).lineLimit(3,reservesSpace:true).minimumScaleFactor(0.85)
                Text(e.people.isEmpty ? tr(e.place):e.people.map { tr($0) }.joined(separator:", ")).font(.system(size:18)).foregroundStyle(Color.quiet).lineLimit(1)
            }.multilineTextAlignment(.leading).padding(16).frame(maxWidth:.infinity,alignment:.leading)
        }
    }
}

/// The picture of an entry, else its drawing, else the sign of its field.
private struct EntryPicture: View {
    let entry:ScienceData.Entry
    let data:ScienceData
    let size:Int
    var body: some View {
        if let picture=entry.picture {FilledPicture(file:picture,size:size)}
        else if let drawing=entry.drawing {DrawingImage(file:drawing,size:size).padding(10)}
        else {Color.tint.overlay {Image(systemName:data.symbol(entry)).font(.system(size:60)).foregroundStyle(Color(hex:data.field(entry).tone).opacity(0.6))}}
    }
}
struct FilledPicture: View {
    let file:String
    let size:Int
    @State private var image:UIImage?
    var body: some View {
        Color.tint.overlay {if let image=image ?? Drawings.ready(file,size) {Image(uiImage:image).resizable().scaledToFill()}}.clipped()
            .task(id:file) {
                image=Drawings.ready(file,size)
                let read=await Drawings.read(file,size)
                if !Task.isCancelled {image=read}
            }
    }
}

private struct About: View {
    let name:[String]
    let text:[String]?
    let links:[ScienceData.Link]
    let tr:Lang
    var body: some View {
        VStack(alignment:.leading,spacing:12) {
            Text(tr(name)).font(.story(30)).accessibilityAddTraits(.isHeader)
            if let text {Text(tr(text)).font(.system(size:23)).lineSpacing(3).frame(maxWidth:1400,alignment:.leading).fixedSize(horizontal:false,vertical:true)}
            Flow(spacing:12) {
                ForEach(links,id:\.to) { link in if let to=Destination(link:link.to) {NavigationLink(tr(link.name),value:to).buttonStyle(.tv)} }
            }.focusSection()
        }.padding(24).frame(maxWidth:.infinity,alignment:.leading).background(Color.tint,in:RoundedRectangle(cornerRadius:18))
    }
}

/// Every entry as a dot, a row for each field. Left and right go through the entries, a press opens one.
private struct TimeLine: View {
    let book:ScienceBook
    let tr:Lang
    @State private var at=0
    @FocusState private var focused:Bool
    private static let lane=34.0,left=190.0,top=34.0
    var body: some View {
        let data=book.data,now=book.found.indices.contains(at) ? book.found[at]:nil
        Button {if let now {book.visit(now)}} label: {
            VStack(alignment:.leading,spacing:12) {
                Canvas { ctx,size in draw(&ctx,size,data,now) }.frame(height:Self.top+Self.lane*Double(data.fields.count)+4)
                if let now {
                    let e=data.entries[now]
                    HStack(spacing:14) {
                        Text(tr(e.when)).monospacedDigit().foregroundStyle(Color(hex:data.field(e).tone))
                        Text(tr(e.name)).lineLimit(1)
                        Spacer()
                        Text(tr("Left and right: through time","Links und rechts: durch die Zeit")).font(.system(size:18)).foregroundStyle(Color.quiet)
                    }.font(.system(size:24,weight:.semibold))
                }
            }.padding(18)
        }.buttonStyle(CoverButton()).focused($focused)
            .onMoveCommand { way in
                let count=book.found.count
                guard count>0 else {return}
                if way == .left {at=max(0,at-1)} else if way == .right {at=min(count-1,at+1)}
            }
            .onChange(of:book.found,initial:true) {at=book.found.firstIndex(of:book.last) ?? 0}
            .onChange(of:book.last) { _,last in if let i=book.found.firstIndex(of:last) {at=i} }
            .accessibilityLabel(tr("Every entry in time","Alle Einträge in der Zeit")).accessibilityValue(now.map { tr(data.entries[$0].name) } ?? "").accessibilityIdentifier("scienceTime")
    }
    private func draw(_ ctx:inout GraphicsContext,_ size:CGSize,_ data:ScienceData,_ now:Int?) {
        let wide=size.width-Self.left-14,x={ (at:Double) in Self.left+at*wide }
        for (i,p) in data.periods.enumerated() {
            let a=x(p.at),b=i+1<data.periods.count ? x(data.periods[i+1].at):size.width-14
            if i%2==1 {ctx.fill(Path(CGRect(x:a,y:Self.top-4,width:b-a,height:size.height-Self.top+4)),with:.color(.tint))}
            let label=ctx.resolve(Text(tr(p.start)).font(.system(size:17)).foregroundStyle(Color.quiet))
            if label.measure(in:size).width+8<b-a {ctx.draw(label,at:CGPoint(x:a+3,y:14),anchor:.leading)}
        }
        let found=Set(book.found),radius=6.0,space=radius*1.75,offsets=[0,-space,space]
        var chosen:(CGPoint,Color)?
        for (i,field) in data.fields.enumerated() {
            let y=Self.top+Self.lane*(Double(i)+0.5),tone=Color(hex:field.tone)
            ctx.stroke(Path {$0.move(to:CGPoint(x:Self.left,y:y));$0.addLine(to:CGPoint(x:size.width-14,y:y))},with:.color(.hairline),lineWidth:1.5)
            ctx.draw(Text(tr(field.name)).font(.system(size:19,weight:.semibold)).foregroundStyle(tone.opacity(book.field.isEmpty || book.field==field.id ? 1:0.35)),at:CGPoint(x:0,y:y),anchor:.leading)
            var last=[-99.0,-99.0,-99.0]
            for (n,e) in data.entries.enumerated() where e.field==field.id {
                let at=x(e.at),spot=last.firstIndex { at-$0>=space } ?? 0
                last[spot]=at
                let point=CGPoint(x:at,y:y+offsets[spot])
                ctx.fill(Path(ellipseIn:CGRect(x:point.x-radius,y:point.y-radius,width:radius*2,height:radius*2)),with:.color(tone.opacity(found.contains(n) ? 0.9:0.12)))
                if n==now {chosen=(point,tone)}
            }
        }
        if let (point,tone)=chosen {
            let ring=Path(ellipseIn:CGRect(x:point.x-12,y:point.y-12,width:24,height:24))
            ctx.fill(ring,with:.color(tone));ctx.stroke(ring,with:.color(.white),lineWidth:3)
            ctx.stroke(Path(ellipseIn:CGRect(x:point.x-14.5,y:point.y-14.5,width:29,height:29)),with:.color(.ink),lineWidth:2)
        }
    }
}

private struct EntryPage: View {
    let i:Int
    let book:ScienceBook
    let tr:Lang
    @FocusState private var focused:String?
    var body: some View {
        let data=book.data,e=data.entries[i],field=data.field(e),tone=Color(hex:field.tone),order=book.order,at=order.firstIndex(of:i) ?? 0
        HStack(alignment:.top,spacing:60) {
            VStack(alignment:.leading,spacing:16) {
                HStack(spacing:14) {
                    IconButton(title:tr("Earlier entry","Früherer Eintrag"),icon:"chevron.left") {book.step(-1)}.disabled(at==0)
                    IconButton(title:tr("Later entry","Späterer Eintrag"),icon:"chevron.right") {book.step(1)}.disabled(at==order.count-1).focused($focused,equals:"next")
                    Text("\(at+1) / \(order.count)").font(.small).monospacedDigit().foregroundStyle(Color.quiet)
                }.focusSection()
                Group {
                    if let picture=e.picture {
                        DrawingImage(file:picture,size:1000,ground:.tint)
                    }else {EntryPicture(entry:e,data:data,size:1000)}
                }.frame(width:720,height:e.picture != nil && e.drawing != nil ? 500:640).clipShape(RoundedRectangle(cornerRadius:18))
                if let credit=e.credit {Text(tr("Picture: ","Bild: ")+credit+(e.free==true ? " · "+tr("Public domain","Gemeinfrei"):"")).font(.system(size:17)).foregroundStyle(Color.quiet).lineLimit(2)}
                // The simplified drawing explains the machine that the picture shows.
                if e.picture != nil,let drawing=e.drawing {DrawingImage(file:drawing,size:600).frame(width:720,height:250).accessibilityLabel(tr("Simplified drawing","Vereinfachte Zeichnung"))}
            }.frame(width:720)
            ScrollView {
                VStack(alignment:.leading,spacing:18) {
                    Label(tr(e.when)+" · "+tr(e.place),systemImage:data.symbol(e)).font(.system(size:23,weight:.semibold)).foregroundStyle(tone)
                    Text(tr(e.name)).font(.story(44)).fixedSize(horizontal:false,vertical:true).accessibilityAddTraits(.isHeader).accessibilityIdentifier("entryName")
                    if !e.people.isEmpty {Text(e.people.map { tr($0) }.joined(separator:", ")).font(.system(size:24,weight:.semibold))}
                    let tables=data.tables.filter { $0.entries.contains(i) }
                    if !tables.isEmpty {
                        VStack(alignment:.leading,spacing:12) {
                            ForEach(tables,id:\.id) { table in
                                NavigationLink(value:Destination.table(.init(kind:table.kind,id:table.id))) {Label(tr("Try it: ","Ausprobieren: ")+tr(table.name),systemImage:"hand.tap")}.buttonStyle(.tv(.prominent)).accessibilityIdentifier("tryTable")
                            }
                        }.focusSection()
                    }
                    Reading {
                        Text(tr(e.text))
                        if let source=e.source {Text(tr("Source: ","Quelle: ")+source).font(.system(size:19)).foregroundStyle(Color.quiet)}
                    }
                    if let found=e.found {FoundOut(found:found,tr:tr)}
                    NavigationLink(value:Destination.history(area:ScienceData.area,event:e.event)) {Label(tr("Show on the map","Auf der Karte zeigen"),systemImage:"mappin.and.ellipse")}.buttonStyle(.tv(.prominent)).accessibilityIdentifier("entryMap")
                    Flow(spacing:12) {
                        Button {book.choose(field:e.field)} label: {Label(tr(field.name),systemImage:data.symbol(e))}.buttonStyle(.tv)
                        Button(tr(data.culture(e).name)) {book.choose(culture:e.culture)}.buttonStyle(.tv)
                    }.focusSection()
                    if !e.ties.isEmpty {
                        Heading(text:tr("Connected with","Verbunden mit"))
                        ForEach(e.ties,id:\.event) { tie in
                            if let to=tie.entry {Button {book.visit(to)} label: {row(tie.when,tie.name,tie.why)}.buttonStyle(.tv(.row))}
                            else {NavigationLink(value:Destination.history(area:"A",event:tie.event)) {row(tie.when,tie.name,tie.why)}.buttonStyle(.tv(.row))}
                        }
                    }
                    let people=Set(e.people.map { $0[0] }),same=data.entries.indices.filter { n in n != i && data.entries[n].people.contains { people.contains($0[0]) } }
                    if !same.isEmpty {
                        Heading(text:e.people.count==1 ? tr("More by ","Mehr von ")+tr(e.people[0]):tr("More by the same people","Mehr von denselben Menschen"))
                        ForEach(same,id:\.self) { n in Button {book.visit(n)} label: {row(data.entries[n].when,data.entries[n].name,nil)}.buttonStyle(.tv(.row)) }
                    }
                    let areas=e.areas.compactMap { AtlasData.area($0) }
                    if !areas.isEmpty {
                        Heading(text:tr("Part of these themes","Teil dieser Themen"))
                        Flow(spacing:12) {ForEach(areas) { area in NavigationLink(tr(area.name),value:Destination.history(area:area.id)).buttonStyle(.tv) }}.focusSection()
                    }
                }.padding(.horizontal,14).padding(.bottom,80).frame(maxWidth:.infinity,alignment:.leading)
            }.focusSection().id(i)
        }.padding(.horizontal,90).padding(.top,60).frame(maxWidth:.infinity,maxHeight:.infinity,alignment:.top)
            .task {
                try? await Task.sleep(for:.milliseconds(60))
                focused="next"
            }
    }
    private func row(_ when:[String],_ name:[String],_ why:[String]?)->some View {
        HStack(alignment:.top,spacing:16) {
            Text(tr(when)).font(.system(size:20)).monospacedDigit().opacity(0.75).frame(width:130,alignment:.leading)
            VStack(alignment:.leading,spacing:4) {
                Text(tr(name)).font(.system(size:23,weight:.semibold))
                if let why {Text(tr(why)).font(.system(size:20)).opacity(0.8)}
            }.lineLimit(nil).fixedSize(horizontal:false,vertical:true).frame(maxWidth:.infinity,alignment:.leading)
        }
    }
}

/// Question, experiment and result, with the law as a formula and the number that was measured.
private struct FoundOut: View {
    let found:ScienceData.Found
    let tr:Lang
    var body: some View {
        Heading(text:tr("How it was found out","Wie es herausgefunden wurde"))
        Reading {
            row(tr("Question","Frage"),found.ask);row(tr("Experiment","Versuch"),found.how);row(tr("Result","Ergebnis"),found.found)
            if let law=found.formula {
                let formula=law.parts[tr.de ? 1:0]
                FormulaView(formula:formula).padding(.vertical,8).frame(maxWidth:.infinity).accessibilityElement(children:.ignore).accessibilityLabel(formula.spoken)
                if let words=law.words {Text(tr(words)).font(.system(size:20)).foregroundStyle(Color.quiet)}
            }
            if let then=found.then {
                HStack(spacing:50) {
                    number(found.now==nil ? tr("Measured","Gemessen"):tr("Then","Damals"),then)
                    if let now=found.now {number(tr("Today","Heute"),now)}
                }
            }
        }
    }
    private func row(_ name:String,_ text:[String])->some View {
        VStack(alignment:.leading,spacing:2) {Text(name).font(.system(size:19,weight:.semibold)).foregroundStyle(Color.quiet);Text(tr(text))}
    }
    private func number(_ name:String,_ text:[String])->some View {
        VStack(alignment:.leading,spacing:2) {Text(name).font(.system(size:19)).foregroundStyle(Color.quiet);Text(tr(text)).font(.system(size:28,weight:.semibold)).monospacedDigit()}
    }
}

/// The experiments and exhibits of the science museum, hall by hall.
struct LaboratoryTV: View {
    @State private var hall:String
    @AppStorage("languageDE") private var de=Lang.preferred
    init(hall:String?) {_hall=State(initialValue:hall ?? "")}
    var body: some View {
        let tr=Lang(de:de)
        VStack(alignment:.leading,spacing:16) {
            if let data=ScienceData.shared {
                let found=(data.tables+ScienceData.inventions).filter { hall.isEmpty || $0.halls.contains(hall) }
                HStack(alignment:.firstTextBaseline,spacing:24) {
                    Text(tr("The laboratory","Das Labor")).font(.story(48)).accessibilityAddTraits(.isHeader)
                    Text(tr("\(found.count+(hall.isEmpty || hall=="open" ? data.benches.count:0)) to try for yourself","\(found.count+(hall.isEmpty || hall=="open" ? data.benches.count:0)) zum Ausprobieren")).font(.small).foregroundStyle(Color.quiet).accessibilityIdentifier("tableCount")
                    Spacer()
                    MusicButton(tr:tr)
                }.focusSection()
                ScrollView(.horizontal) {
                    HStack(spacing:10) {
                        Button(tr("All halls","Alle Säle")) {hall=""}.buttonStyle(.tv(on:hall.isEmpty))
                        Button {hall="open"} label: {Label(tr("Open laboratory","Offenes Labor"),systemImage:"testtube.2")}.buttonStyle(.tv(on:hall=="open")).accessibilityIdentifier("hall open")
                        ForEach(data.halls,id:\.id) { h in
                            Button {hall=h.id} label: {Label(tr(h.name),systemImage:ScienceData.symbols[h.id] ?? "lightbulb")}.buttonStyle(.tv(on:hall==h.id)).accessibilityIdentifier("hall "+h.id)
                        }
                        Button {hall="inventions"} label: {Label(tr("Inventions","Erfindungen"),systemImage:"lightbulb")}.buttonStyle(.tv(on:hall=="inventions")).accessibilityIdentifier("hall inventions")
                    }.padding(.horizontal,90).padding(.vertical,12)
                }.scrollIndicators(.hidden).padding(.horizontal,-90).padding(.vertical,-12).focusSection()
                ScrollView {
                    LazyVStack(alignment:.leading,spacing:18) {
                        if let own=data.halls.first(where:{ $0.id==hall }) {Text(tr(own.text)).font(.system(size:23)).lineSpacing(3).frame(maxWidth:1400,alignment:.leading).fixedSize(horizontal:false,vertical:true)}
                        if hall.isEmpty || hall=="open" {benches(data,tr)}
                        shelf(tr("Experiments","Experimente"),found.filter { $0.kind=="lab" },data,tr)
                        shelf(tr("Inventions to use","Erfindungen zum Benutzen"),found.filter { $0.kind=="invention" },data,tr)
                        shelf(tr("Please touch","Bitte anfassen"),found.filter { $0.kind=="exhibit" },data,tr)
                    }.padding(.horizontal,90).padding(.top,6).padding(.bottom,70)
                }.padding(.horizontal,-90).focusSection()
            }
        }.padding(.horizontal,90).padding(.top,50)
            .foregroundStyle(Color.ink).frame(maxWidth:.infinity,maxHeight:.infinity,alignment:.topLeading).background(Color.surface).ignoresSafeArea()
            .onAppear {Music.shared.set(.init(area:ScienceData.area,from:1700,to:1800))}
    }
    /// The nine benches where readers set up experiments of their own.
    @ViewBuilder private func benches(_ data:ScienceData,_ tr:Lang)->some View {
        Text(tr("Open laboratory","Offenes Labor")).font(.story(34)).padding(.top,10).accessibilityAddTraits(.isHeader)
        Text(tr("Nine benches where you set up experiments of your own, change one thing at a time and measure.","Neun Tische, an denen Sie eigene Versuche aufbauen, eine Sache nach der anderen ändern und messen.")).font(.system(size:23)).foregroundStyle(Color.quiet)
        LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:22,alignment:.top),count:4),alignment:.leading,spacing:22) {
            ForEach(data.benches,id:\.id) { bench in
                NavigationLink(value:Destination.bench(bench.id)) {
                    VStack(alignment:.leading,spacing:0) {
                        FilledPicture(file:bench.picture,size:480).frame(maxWidth:.infinity).frame(height:225).clipped()
                        VStack(alignment:.leading,spacing:6) {
                            Text(tr(bench.name)).font(.system(size:24,weight:.semibold)).foregroundStyle(Color(hex:data.halls.first { $0.id==bench.field }?.tone ?? "#444444"))
                            Text(tr(bench.text)).font(.system(size:19)).foregroundStyle(Color.quiet).lineLimit(3,reservesSpace:true)
                        }.multilineTextAlignment(.leading).padding(16).frame(maxWidth:.infinity,alignment:.leading)
                    }
                }.buttonStyle(CoverButton()).accessibilityLabel(tr(bench.name)).accessibilityIdentifier("bench "+bench.id)
            }
        }.focusSection()
    }
    @ViewBuilder private func shelf(_ title:String,_ tables:[ScienceData.Table],_ data:ScienceData,_ tr:Lang)->some View {
        if !tables.isEmpty {
            Text(title).font(.story(34)).padding(.top,10).accessibilityAddTraits(.isHeader)
            LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:22,alignment:.top),count:4),alignment:.leading,spacing:22) {
                ForEach(tables,id:\.id) { table in
                    let entry=table.entries.first.map { data.entries[$0] },tone=data.halls.first { $0.id==table.halls[0] }?.tone ?? "#444444"
                    NavigationLink(value:Destination.table(.init(kind:table.kind,id:table.id))) {
                        VStack(alignment:.leading,spacing:0) {
                            Group {if let picture=table.picture {FilledPicture(file:picture,size:480)} else if let entry {EntryPicture(entry:entry,data:data,size:480)}}.frame(maxWidth:.infinity).frame(height:225).clipped()
                            VStack(alignment:.leading,spacing:6) {
                                HStack(spacing:8) {Image(systemName:ScienceData.symbols[table.halls[0]] ?? "lightbulb");Text(tr(table.when ?? entry?.when ?? [""])).monospacedDigit()}.font(.system(size:18,weight:.semibold)).foregroundStyle(Color(hex:tone))
                                Text(tr(table.name)).font(.system(size:22,weight:.semibold)).lineLimit(1).minimumScaleFactor(0.8)
                                Text(tr(table.ask)).font(.system(size:19)).foregroundStyle(Color.quiet).lineLimit(2,reservesSpace:true)
                            }.multilineTextAlignment(.leading).padding(16).frame(maxWidth:.infinity,alignment:.leading)
                        }
                    }.buttonStyle(CoverButton()).accessibilityLabel(tr(table.name)).accessibilityIdentifier("table "+table.id)
                }
            }.focusSection()
        }
    }
}
