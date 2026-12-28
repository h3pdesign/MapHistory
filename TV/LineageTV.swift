import SwiftUI

/// People who followed each other in an office, and what their overview opens with: "cards", "consuls" or "tree", or the page of one of them.
struct LineageStart: Hashable {
    var file="rome"
    var view="cards"
    var person:String?
}

/// The emperors and consuls of Rome or the shoguns, packed by scripts/tv-lineages.mjs with the words of src/lineage.js.
struct LineageData: Decodable, Sendable {
    struct Named:Decodable,Sendable,Identifiable {let id:String;let name:[String]}
    struct Group:Decodable,Sendable,Identifiable {let id,tone:String;let name:[String];let text:[String]?}
    /// A line of the page: words, or other people.
    struct Fact:Decodable,Sendable {let name:[String];let text,people:[String]?}
    struct Mention:Decodable,Sendable {let id:Int;let title:[String]}
    struct Person:Decodable,Sendable,Identifiable {
        let key,tone:String
        let name,credit,head:[String]
        let native,group,picture:String?
        /// Ruled, stands only in the list of consuls, held any of the offices.
        let ruler,listed,holds:Bool?
        let offices,office,text:[String]?
        let facts:[Fact]
        let events:[Mention]
        let sources:[String]
        let years:[Int]?
        var id:String {key}
    }
    struct Tree:Decodable,Sendable {let name:[String];let tone:String;let ruled:Int;let drawing:LineageDrawing}
    struct Year:Decodable,Sendable,Identifiable {
        let year:Int
        let name,first,then:[String]
        let note:[String]?
        var id:Int {year}
        /// Minus one for the first century before Christ, one for the first after.
        var century:Int {year<0 ? -((99-year)/100):(year+99)/100}
    }
    struct Family:Decodable,Sendable,Identifiable {let name:String;let keys:[String];let tree:LineageDrawing?;var id:String {name}}
    struct Consuls:Decodable,Sendable {let name,rulers,lead,order:[String];let years:[Year];let families:[Family]}
    let area:String
    let title,lead,order,alone:[String]
    let offices,kinds:[Named]
    let groups:[Group]
    let people:[Person]
    let trees:[Tree]
    let consuls:Consuls?
}
/// A family tree of src/familyTree.js, with the places of its boxes.
struct LineageDrawing: Decodable, Sendable {
    let width,height:Double
    let boxes:[FamilyDrawing.Box]
    let lines:[FamilyDrawing.Line]
}
/// The lineages there are, with their maps and sections of the start page.
struct LineageIndex: Decodable, Sendable, Identifiable {
    struct Starter:Decodable,Sendable {let key:String;let name,years:[String]}
    struct Start:Decodable,Sendable {let name,text:[String];let views:[LineageData.Named];let people:[Starter]}
    let file,area:String
    let button:[String]
    let start:Start?
    var id:String {area}
    static let all:[LineageIndex]=CollectionFiles.read("lineages/index") ?? []
}

@MainActor @Observable final class LineageBook {
    let data:LineageData
    let people:[String:LineageData.Person]
    let views:[(id:String,name:[String])]
    var view:String
    var search="" {didSet {find()}}
    var office="" {didSet {find()}}
    var yearSearch="" {didSet {dates()}}
    var family="" {didSet {dates()}}
    /// The people of each group that fit the search, and the years of the consuls that do.
    private(set) var cards:[(group:LineageData.Group,people:[LineageData.Person])]=[]
    private(set) var centuries:[(id:Int,years:[LineageData.Year])]=[]
    private(set) var open:String?
    /// The button that opened a page takes the focus again.
    private(set) var from:String?
    private var trail:[String]=[]
    @ObservationIgnored private let terms:[String:String]
    init(_ data:LineageData,_ start:LineageStart) {
        self.data=data
        people=Dictionary(uniqueKeysWithValues:data.people.map { ($0.key,$0) })
        terms=people.mapValues { Self.plain(($0.name+[$0.native ?? ""]).joined(separator:" ")) }
        views=[("cards",data.consuls?.rulers ?? ["People","Personen"])]+(data.consuls.map { [("consuls",$0.name)] } ?? [])+[("tree",["Family trees","Stammbäume"])]
        view=start.view
        open=start.person.flatMap { people[$0]?.key }
        from=open.map { "card "+$0 }
        find();dates()
    }
    private static func plain(_ text:String)->String {text.folding(options:[.diacriticInsensitive,.caseInsensitive,.widthInsensitive],locale:nil).lowercased().replacing("ß",with:"ss")}
    private static func words(_ text:String)->[String] {plain(text).split(separator:" ").map(String.init)}
    private func find() {
        let asked=Self.words(search)
        cards=data.groups.compactMap { group in
            // Relatives who never ruled show in a search only.
            let own=data.people.filter { p in
                p.group==group.id && (p.ruler==true || !asked.isEmpty) && (office.isEmpty || p.offices?.contains(office)==true) && asked.allSatisfy { terms[p.key]?.contains($0)==true }
            }
            return own.isEmpty ? nil:(group,own)
        }
    }
    private func dates() {
        guard let consuls=data.consuls else {return}
        var asked=Self.words(yearSearch)
        let number=asked.first.flatMap { Int($0) }.map(abs),own=Set(consuls.families.first { $0.name==family }?.keys ?? [])
        if number != nil {asked.removeFirst()}
        let some=consuls.years.filter { y in
            let all=y.first+y.then
            return (number==nil || abs(y.year)==number) && (family.isEmpty || all.contains(where:own.contains)) && asked.allSatisfy { word in all.contains { terms[$0]?.contains(word)==true } }
        }
        centuries=Dictionary(grouping:some,by:\.century).sorted { $0.key<$1.key }.map { ($0.key,$0.value) }
    }
    func visit(_ key:String,from id:String?=nil) {
        if let open {trail.append(open)} else {from=id}
        open=key
    }
    private func line(_ key:String)->[String] {people[key]?.listed==true ? data.consuls?.order ?? []:data.order}
    func beside(_ by:Int)->LineageData.Person? {
        guard let open else {return nil}
        let line=line(open)
        guard let i=line.firstIndex(of:open),line.indices.contains(i+by) else {return nil}
        return people[line[i+by]]
    }
    func step(_ by:Int) {if let next=beside(by) {open=next.key}}
    func back() {open=trail.popLast()}
    func overview() {trail=[];open=nil}
}

/// The people of an office as cards, as family trees, the consuls year by year, and everybody on a page of their own.
struct LineageTV: View {
    let start:LineageStart
    @State private var book:LineageBook?
    @State private var missing=false
    @AppStorage("languageDE") private var de=Lang.preferred
    @FocusState private var focused:String?
    private var tr:Lang {Lang(de:de)}

    var body: some View {
        ZStack {
            if let book {
                let open=book.open != nil
                // Invisible, it takes no focus. Disabled, its buttons would not take it again afterwards.
                overview(book).opacity(open ? 0:1).accessibilityHidden(open)
                if let p=book.open.flatMap({ book.people[$0] }) {LineagePage(file:start.file,p:p,book:book,tr:tr)}
            }else if missing {ContentUnavailableView(tr("Overview not available","Übersicht nicht verfügbar"),systemImage:"exclamationmark.triangle")}
            else {ProgressView().frame(maxWidth:.infinity,maxHeight:.infinity)}
        }
        .foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
        .onExitCommand(perform:book?.open != nil ? { book?.back() }:nil)
        .task {
            guard book==nil else {return}
            let file=start.file
            guard let data=await Task.detached(operation:{ ()->LineageData? in CollectionFiles.read("lineages/"+file) }).value else {missing=true;return}
            book=LineageBook(data,start)
            let years=data.people.compactMap(\.years).filter { !$0.isEmpty }
            Music.shared.set(.init(area:data.area,from:years.map { $0[0] }.min() ?? 0,to:years.map { $0[1] }.max() ?? 500))
        }
        .onChange(of:book?.open) { _,now in
            guard now==nil,let last=book?.from else {return}
            Task {
                try? await Task.sleep(for:.milliseconds(80))
                focused=last
            }
        }
    }
    private func overview(_ book:LineageBook)->some View {
        @Bindable var book=book
        let data=book.data
        return VStack(alignment:.leading,spacing:18) {
            HStack(alignment:.firstTextBaseline,spacing:24) {
                Text(tr(data.title)).font(.story(48))
                Text(count(book)).font(.small).foregroundStyle(Color.quiet).monospacedDigit().accessibilityIdentifier("lineageCount")
                Spacer()
                NavigationLink(value:Destination.museum("rulers",view:start.file)) {Label(tr("Museum","Museum"),systemImage:"building.columns")}.buttonStyle(.tv).accessibilityIdentifier("museum")
                NavigationLink(value:Destination.history(area:data.area)) {Label(tr("On the map","Auf der Karte"),systemImage:"mappin.and.ellipse")}.buttonStyle(.tv)
                MusicButton(tr:tr)
            }.focusSection()
            HStack(spacing:14) {
                ForEach(book.views,id:\.id) { view in
                    Button(tr(view.name)) {book.view=view.id}.buttonStyle(.tv(on:book.view==view.id)).accessibilityIdentifier("lineage "+view.id)
                }
                Spacer(minLength:20)
                if book.view=="cards" {
                    SearchField(prompt:tr("Search a name","Name suchen"),text:$book.search).frame(width:460)
                    if data.offices.count>1 {
                        Choice(title:tr("Office","Amt"),value:$book.office,options:[("",tr("All offices","Alle Ämter"))]+data.offices.map { ($0.id,tr($0.name)) }).frame(width:480)
                    }
                }else if book.view=="consuls",let consuls=data.consuls {
                    SearchField(prompt:tr("Search a name or year","Name oder Jahr suchen"),text:$book.yearSearch).frame(width:460)
                    Choice(title:tr("Family","Familie"),value:$book.family,options:[("",tr("All families","Alle Familien"))]+consuls.families.map { ($0.name,"\($0.name) (\($0.keys.count))") }).frame(width:480)
                }
            }.frame(maxWidth:.infinity,alignment:.leading).focusSection()
            switch book.view {
            case "tree": LineageTrees(book:book,tr:tr,focused:$focused)
            case "consuls": ConsulYears(book:book,tr:tr,focused:$focused)
            default: cards(book)
            }
        }.padding(.horizontal,90).padding(.top,50)
    }
    private func count(_ book:LineageBook)->String {
        switch book.view {
        case "cards": let n=book.cards.reduce(0) { $0+$1.people.count };return "\(n) "+(n==1 ? tr("person","Person"):tr("people","Personen"))
        case "consuls": return tr.number(book.centuries.reduce(0) { $0+$1.years.count })+tr(" years"," Jahre")
        default: return ""
        }
    }
    private func cards(_ book:LineageBook)->some View {
        ScrollView {
            if book.cards.isEmpty {Text(tr("Nobody found.","Niemand gefunden.")).font(.copy).foregroundStyle(Color.quiet).padding(.top,40)}
            else if book.search.isEmpty,book.office.isEmpty {Lead(text:tr(book.data.lead)).padding(.horizontal,90)}
            LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:24,alignment:.top),count:4),alignment:.leading,spacing:24) {
                ForEach(book.cards,id:\.group.id) { group,people in
                    SwiftUI.Section {
                        ForEach(people) { p in
                            Button {book.visit(p.key,from:"card "+p.key)} label: {card(p,book)}
                                .buttonStyle(CoverButton()).focused($focused,equals:"card "+p.key)
                                .accessibilityLabel(tr(p.name)+", "+tr(p.head)).accessibilityIdentifier("card "+p.key)
                        }
                    } header: {
                        VStack(alignment:.leading,spacing:8) {
                            GroupTitle(name:tr(group.name),tone:group.tone,note:String(people.count))
                            if let text=group.text {Lead(text:tr(text))}
                        }.padding(.top,20)
                    }
                }
            }.padding(.horizontal,90).padding(.top,6).padding(.bottom,60)
        }.padding(.horizontal,-90).focusSection()
    }
    private func card(_ p:LineageData.Person,_ book:LineageBook)->some View {
        HStack(spacing:0) {
            LineageFace(p:p,tr:tr,size:176)
            VStack(alignment:.leading,spacing:4) {
                Text(tr(p.name)).font(.system(size:24,weight:.semibold)).lineLimit(2).minimumScaleFactor(0.75)
                if let native=p.native {Text(native).font(.system(size:19)).foregroundStyle(Color.quiet).lineLimit(1)}
                Text(tr(p.head)).font(.system(size:20,weight:.semibold)).foregroundStyle(Color(hex:p.tone)).lineLimit(2).minimumScaleFactor(0.8)
                if book.data.offices.count>1,let office=p.office {Text(tr(office)).font(.system(size:19)).foregroundStyle(Color.quiet).lineLimit(1).minimumScaleFactor(0.8)}
            }.multilineTextAlignment(.leading).padding(.horizontal,16).frame(maxWidth:.infinity,alignment:.leading)
        }.frame(height:176)
    }
}

private struct Lead: View {
    let text:String
    var body: some View {Text(text).font(.system(size:24)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true).frame(maxWidth:1400,alignment:.leading).frame(maxWidth:.infinity,alignment:.leading)}
}
private struct GroupTitle: View {
    let name,tone,note:String
    var body: some View {
        HStack(spacing:16) {
            Circle().fill(Color(hex:tone)).frame(width:24,height:24)
            Text(name).font(.story(34)).accessibilityAddTraits(.isHeader)
            Text(note).font(.small).foregroundStyle(Color.quiet)
        }
    }
}

/// The portrait of a person, or the first letter where none is known.
struct LineageFace: View {
    let p:LineageData.Person
    let tr:Lang
    let size:Double
    var body: some View {
        let tone=Color(hex:p.tone)
        Group {
            if let picture=p.picture {DrawingImage(file:"lineages/"+picture+"-s.webp",size:220,ground:tone.opacity(0.22))}
            else {
                tone.opacity(0.22).overlay {
                    Text(tr(p.name).first { $0.isLetter }.map { String($0).uppercased() } ?? "").font(.story(size*0.5)).foregroundStyle(tone)
                }
            }
        }.frame(width:size,height:size).clipped().accessibilityHidden(true)
    }
}

/// A family tree with a button for each person. A wide one moves sideways with the focus.
private struct TreeSheet: View {
    static let scale=1.45
    let drawing:LineageDrawing
    /// Tells the buttons of one tree from those of another.
    let place:String
    let book:LineageBook
    let tr:Lang
    let focused:FocusState<String?>.Binding
    var body: some View {
        let k=Self.scale
        ZStack(alignment:.topLeading) {
            Canvas { ctx,_ in
                for line in drawing.lines {
                    let path=Path { $0.addLines(line.points.map { CGPoint(x:$0[0]*k,y:$0[1]*k) }) }
                    ctx.stroke(path,with:.color(Self.colour(line.kind)),style:Self.style(line.kind))
                }
            }.accessibilityHidden(true)
            ForEach(drawing.boxes,id:\.id) { box in
                if let p=book.people[box.id] {
                    let id=place+" "+p.key
                    Button {book.visit(p.key,from:id)} label: {
                        HStack(spacing:10) {
                            LineageFace(p:p,tr:tr,size:66).clipShape(RoundedRectangle(cornerRadius:9))
                            VStack(alignment:.leading,spacing:2) {
                                Text(tr(p.name)).font(.system(size:18.5,weight:.semibold)).lineLimit(2).minimumScaleFactor(0.8)
                                Text(tr(p.head)).font(.system(size:16.5)).foregroundStyle(Color.quiet).lineLimit(1).minimumScaleFactor(0.7)
                            }.multilineTextAlignment(.leading)
                            Spacer(minLength:0)
                        }.padding(.horizontal,10).frame(width:196*k,height:60*k)
                    }
                    .buttonStyle(BoxButton(tone:Color(hex:p.tone),holds:p.holds==true)).focused(focused,equals:id)
                    .accessibilityLabel(tr(p.name)+", "+tr(p.head)).accessibilityIdentifier(id)
                    .offset(x:box.x*k,y:box.y*k)
                }
            }
        }.frame(width:drawing.width*k,height:drawing.height*k,alignment:.topLeading)
    }
    static func colour(_ kind:String)->Color {Color(hex:kind=="adopted" ? "#b77500":kind=="partner" ? "#a0445c":"#9aaba4")}
    static func style(_ kind:String)->StrokeStyle {
        StrokeStyle(lineWidth:kind=="adopted" || kind=="partner" ? 3:2.4,lineCap:kind=="adopted" ? .round:.butt,lineJoin:.round,dash:kind=="mother" ? [7,6]:kind=="adopted" ? [1,7]:[])
    }
}
private struct BoxButton: ButtonStyle {
    let tone:Color
    let holds:Bool
    func makeBody(configuration:Configuration)->some View {Face(style:self,configuration:configuration)}
    private struct Face: View {
        let style:BoxButton
        let configuration:Configuration
        @Environment(\.isFocused) private var focused
        var body: some View {
            let shape=RoundedRectangle(cornerRadius:12)
            configuration.label.foregroundStyle(Color.ink)
                .background {ZStack {shape.fill(.white);if style.holds {shape.fill(style.tone.opacity(0.1))}}}
                .overlay {shape.strokeBorder(focused ? Color.accent:style.holds ? style.tone.opacity(0.5):Color.edge,style:StrokeStyle(lineWidth:focused ? 4:1.5,dash:style.holds || focused ? []:[5,4]))}
                .shadow(color:.black.opacity(focused ? 0.25:0),radius:10,y:4)
                .scaleEffect(focused ? 1.05:1).zIndex(focused ? 1:0)
        }
    }
}

/// All families side by side, the small ones next to each other.
private struct LineageTrees: View {
    let book:LineageBook
    let tr:Lang
    let focused:FocusState<String?>.Binding
    var body: some View {
        let data=book.data,room=1740.0
        ScrollView {
            VStack(alignment:.leading,spacing:30) {
                HStack(spacing:36) {
                    ForEach(data.kinds) { kind in
                        HStack(spacing:12) {
                            Path {$0.move(to:CGPoint(x:0,y:2));$0.addLine(to:CGPoint(x:44,y:2))}.stroke(TreeSheet.colour(kind.id),style:TreeSheet.style(kind.id)).frame(width:44,height:4)
                            Text(tr(kind.name)).font(.system(size:22)).foregroundStyle(Color.quiet)
                        }
                    }
                }
                Flow(spacing:50) {
                    ForEach(data.trees.indices,id:\.self) { i in
                        let tree=data.trees[i],wide=tree.drawing.width*TreeSheet.scale,sheet=TreeSheet(drawing:tree.drawing,place:"tree\(i)",book:book,tr:tr,focused:focused)
                        VStack(alignment:.leading,spacing:16) {
                            HStack(alignment:.firstTextBaseline,spacing:12) {
                                Circle().fill(Color(hex:tree.tone)).frame(width:20,height:20)
                                Text(tr(tree.name)).font(.story(28)).fixedSize(horizontal:false,vertical:true).accessibilityAddTraits(.isHeader)
                                Text(tr("\(tree.ruled) of them ruled","\(tree.ruled) davon regierten")).font(.system(size:20)).foregroundStyle(Color.quiet).fixedSize()
                            }
                            if wide>room {ScrollView(.horizontal) {sheet.padding(12)}.scrollClipDisabled().padding(-12)}
                            else {sheet}
                        }.frame(width:min(room,max(wide,560)),alignment:.leading).focusSection()
                    }
                }
                if !data.alone.isEmpty {
                    Text(tr("Without a known relative among them","Ohne bekannte Verwandte unter ihnen")).font(.story(34)).accessibilityAddTraits(.isHeader)
                    Flow(spacing:12) {
                        ForEach(data.alone,id:\.self) { key in
                            if let p=book.people[key] {
                                Button {book.visit(key,from:"alone "+key)} label: {PersonChip(p:p,tr:tr)}.buttonStyle(.tv).focused(focused,equals:"alone "+key).accessibilityIdentifier("alone "+key)
                            }
                        }
                    }.focusSection()
                }
            }.padding(.horizontal,90).padding(.top,6).padding(.bottom,70).frame(maxWidth:.infinity,alignment:.leading)
        }.padding(.horizontal,-90)
    }
}
private struct PersonChip: View {
    let p:LineageData.Person
    let tr:Lang
    var body: some View {
        HStack(spacing:12) {
            LineageFace(p:p,tr:tr,size:44).clipShape(Circle())
            VStack(alignment:.leading,spacing:0) {
                Text(tr(p.name))
                if !tr(p.head).isEmpty {Text(tr(p.head)).font(.system(size:17)).opacity(0.75).lineLimit(1)}
            }
        }
    }
}

/// The consuls year by year, with the family tree of the family chosen above them.
private struct ConsulYears: View {
    let book:LineageBook
    let tr:Lang
    let focused:FocusState<String?>.Binding
    @State private var century=0
    var body: some View {
        ScrollViewReader { scroll in
            VStack(alignment:.leading,spacing:14) {
                if book.centuries.count>1 {
                    ScrollView(.horizontal) {
                        HStack(spacing:10) {
                            ForEach(book.centuries,id:\.id) { c in
                                Button(title(c.id)) {century=c.id;scroll.scrollTo("century \(c.id)",anchor:.top)}.buttonStyle(.tv(on:century==c.id)).accessibilityIdentifier("century \(c.id)")
                            }
                        }.padding(.vertical,8).padding(.horizontal,90)
                    }.padding(.horizontal,-90).scrollClipDisabled().focusSection()
                }
                ScrollView {
                    LazyVStack(alignment:.leading,spacing:6) {
                        if book.centuries.isEmpty {Text(tr("Nothing found.","Nichts gefunden.")).font(.copy).foregroundStyle(Color.quiet).padding(.top,40)}
                        else if book.family.isEmpty,book.yearSearch.isEmpty,let consuls=book.data.consuls {Lead(text:tr(consuls.lead))}
                        if let tree=book.data.consuls?.families.first(where:{ $0.name==book.family })?.tree {
                            Lead(text:tr("Lines lead from a father to his child. Where nothing is known of a father, the consul stands only in the list below.","Linien führen vom Vater zum Kind. Ist über den Vater nichts bekannt, steht der Konsul nur in der Liste darunter."))
                            ScrollView(.horizontal) {TreeSheet(drawing:tree,place:"family",book:book,tr:tr,focused:focused).padding(12)}.scrollClipDisabled().focusSection()
                        }
                        ForEach(book.centuries,id:\.id) { c in
                            Text(title(c.id)).font(.story(32)).padding(.top,22).id("century \(c.id)").accessibilityAddTraits(.isHeader)
                            ForEach(c.years) {line($0)}
                        }
                    }.padding(.horizontal,90).padding(.bottom,70)
                }.padding(.horizontal,-90)
            }
        }
    }
    private func title(_ c:Int)->String {
        let n=abs(c),end=n==1 ? "st":n==2 ? "nd":n==3 ? "rd":"th"
        return tr("\(n)\(end) century ","\(n). Jahrhundert ")+(c<0 ? tr("BCE","v. Chr."):tr("CE","n. Chr."))
    }
    private func line(_ y:LineageData.Year)->some View {
        HStack(alignment:.top,spacing:20) {
            Text(tr(y.name)).font(.system(size:22,weight:.semibold)).foregroundStyle(Color.quiet).monospacedDigit().frame(width:150,alignment:.leading).padding(.top,14)
            VStack(alignment:.leading,spacing:6) {
                Flow(spacing:10) {
                    ForEach(y.first,id:\.self) {consul($0,y)}
                    if !y.then.isEmpty {
                        Text(tr("then:","danach:")).font(.system(size:21)).foregroundStyle(Color.quiet).padding(.top,14)
                        ForEach(y.then,id:\.self) {consul($0,y)}
                    }
                }
                if let note=y.note {Text(tr(note)).font(.system(size:21)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)}
            }
        }.padding(.vertical,6).frame(maxWidth:.infinity,alignment:.leading)
            .overlay(alignment:.top) {Rectangle().fill(Color.hairline).frame(height:1.5)}.focusSection()
    }
    @ViewBuilder private func consul(_ key:String,_ y:LineageData.Year)->some View {
        if let p=book.people[key] {
            let id="\(y.year) \(key)"
            Button {book.visit(key,from:id)} label: {
                HStack(spacing:10) {
                    if p.picture != nil {LineageFace(p:p,tr:tr,size:38).clipShape(Circle())}
                    Text(tr(p.name))
                }
            }.buttonStyle(.tv).focused(focused,equals:id).accessibilityIdentifier("consul "+id)
        }
    }
}

/// One person: portrait, life, family and the events on the map.
private struct LineagePage: View {
    let file:String
    let p:LineageData.Person
    let book:LineageBook
    let tr:Lang
    @FocusState private var first:Bool
    var body: some View {
        VStack(alignment:.leading,spacing:30) {
            HStack(spacing:24) {
                Button {book.overview()} label: {Label(tr("All","Alle"),systemImage:"square.grid.2x2")}.buttonStyle(.tv).accessibilityIdentifier("lineageOverview")
                Spacer()
                Button {book.step(-1)} label: {Label(book.beside(-1).map { tr($0.name) } ?? tr("Previous","Zurück"),systemImage:"chevron.left")}.buttonStyle(.tv).disabled(book.beside(-1)==nil)
                Button {book.step(1)} label: {Label(book.beside(1).map { tr($0.name) } ?? tr("Next","Weiter"),systemImage:"chevron.right")}.buttonStyle(.tv).focused($first).disabled(book.beside(1)==nil).accessibilityIdentifier("nextPerson")
                if let years=p.years {
                    NavigationLink(value:Destination.history(area:book.data.area,look:.init(from:years[0],to:years[1]))) {Label(tr("Show on the map","Auf der Karte zeigen"),systemImage:"mappin.and.ellipse")}
                        .buttonStyle(.tv(.prominent)).accessibilityIdentifier("lineageMap")
                }
            }.focusSection()
            HStack(alignment:.top,spacing:60) {
                VStack(alignment:.leading,spacing:14) {
                    if let picture=p.picture {DrawingImage(file:"lineages/"+picture+".webp",size:960,ground:Color(hex:p.tone).opacity(0.12)).frame(height:660).clipShape(RoundedRectangle(cornerRadius:20))}
                    else {LineageFace(p:p,tr:tr,size:480).clipShape(RoundedRectangle(cornerRadius:20))}
                    Text(tr(p.credit)).font(.system(size:19)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)
                }.frame(width:480)
                ScrollView {VStack(alignment:.leading,spacing:16) {text}.padding(14).frame(maxWidth:.infinity,alignment:.leading)}.id(p.key)
            }.focusSection()
        }.padding(.horizontal,90).padding(.vertical,50).background(Color.surface)
        .onAppear {first=true}
    }
    @ViewBuilder private var text:some View {
        Text([p.office.map { tr($0) },tr(p.head)].compactMap(\.self).filter { !$0.isEmpty }.joined(separator:" · ")).font(.caption24).foregroundStyle(Color(hex:p.tone))
        Text(tr(p.name)).font(.story(46)).fixedSize(horizontal:false,vertical:true).accessibilityIdentifier("lineageName")
        if let native=p.native {Text(native).font(.label).foregroundStyle(Color.quiet)}
        if let group=book.data.groups.first(where:{ $0.id==p.group }) {Text(tr(group.name)).font(.label)}
        if let text=p.text {Text(tr(text)).font(.system(size:28)).lineSpacing(6).fixedSize(horizontal:false,vertical:true)}
        let words=p.facts.filter { $0.text != nil },kin=p.facts.filter { $0.people != nil }
        if !words.isEmpty {
            Reading {
                ForEach(words.indices,id:\.self) { i in
                    HStack(alignment:.firstTextBaseline,spacing:16) {
                        Text(tr(words[i].name)).foregroundStyle(Color.quiet).frame(width:240,alignment:.leading)
                        Text(tr(words[i].text ?? ["",""])).frame(maxWidth:.infinity,alignment:.leading)
                    }.accessibilityElement(children:.combine)
                }
            }
        }
        ForEach(kin.indices,id:\.self) { i in
            HStack(alignment:.top,spacing:16) {
                Text(tr(kin[i].name)).font(.system(size:24)).foregroundStyle(Color.quiet).frame(width:240,alignment:.leading).padding(.leading,16).padding(.top,14)
                Flow(spacing:12) {
                    ForEach(kin[i].people ?? [],id:\.self) { key in
                        if let other=book.people[key] {Button {book.visit(key)} label: {PersonChip(p:other,tr:tr)}.buttonStyle(.tv).accessibilityIdentifier("kin "+key)}
                    }
                }.frame(maxWidth:.infinity,alignment:.leading)
            }.focusSection()
        }
        if p.holds==true {RulerBoard(file:file,p:p,book:book,tr:tr)}
        if !p.events.isEmpty {
            Heading(text:tr("Events on the map","Ereignisse auf der Karte"))
            ForEach(p.events,id:\.id) { event in
                NavigationLink(value:Destination.history(area:book.data.area,event:event.id)) {Label(tr(event.title),systemImage:"mappin").frame(maxWidth:.infinity,alignment:.leading)}
                    .buttonStyle(.tv(.row)).accessibilityIdentifier("event \(event.id)")
            }
        }
        if !p.sources.isEmpty {
            Heading(text:tr("Sources","Quellen"))
            Reading {ForEach(p.sources,id:\.self) {Text($0)}}
        }
    }
}
