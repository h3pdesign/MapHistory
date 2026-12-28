import SwiftUI

/// One of the writers, packed by scripts/tv-museums.mjs from the website's public/writers.
struct Writer: Decodable, Sendable, Identifiable {
    /// The words as they were written, the same in the other language where that helps, and where they stand.
    struct Quote:Decodable,Sendable {let said:String;let other,from:[String]}
    struct Work:Decodable,Sendable {let when,title:[String];let written:String;let text:[String]}
    struct Event:Decodable,Sendable {let when,name:[String];let event:Int}
    let id:String
    let name,lived,home,room:[String]
    let wall:String
    let year:Int
    let picture:String?
    let short,text,credit:[String]
    let quote:Quote?
    let works:[Work]
    let land:String?
    let dots:[[Double]]?
    let places:[Astronomer.Place]
    let events:[Event]
    let kin:[Astronomer.Kin]
    let sources:[String]
    static let all:[Writer]=CollectionFiles.read("museums/writers-people") ?? []
}

/// The portrait, or a quill where there is no free picture.
private struct WriterPortrait: View {
    let person:Writer
    let width:Double
    var body: some View {
        ZStack {
            Color(hex:person.wall)
            if let picture=person.picture {DrawingImage(file:picture,size:width>200 ? 900:320,ground:.clear).aspectRatio(contentMode:.fill)}
            else {Image(systemName:"pencil.and.scribble").font(.system(size:width*0.4)).foregroundStyle(.white.opacity(0.8))}
        }.frame(width:width,height:width*1.25).clipShape(RoundedRectangle(cornerRadius:width*0.03))
    }
}
private struct Said: View {
    let quote:Writer.Quote
    let tr:Lang
    var body: some View {
        let other=tr(quote.other)
        VStack(alignment:.leading,spacing:8) {
            Text(quote.said).font(.story(28)).fixedSize(horizontal:false,vertical:true)
            if !other.isEmpty {Text(other).font(.system(size:22)).fixedSize(horizontal:false,vertical:true)}
            Text(tr(quote.from)).font(.system(size:19)).foregroundStyle(Color.quiet)
        }.padding(.leading,22).overlay(alignment:.leading) {Rectangle().fill(Color(hex:"#b8924a")).frame(width:4)}
    }
}

/// The page of a writer: life, a sentence, works, friends, events and the map of the places.
struct WriterTV: View {
    @State private var id:String
    @State private var work:Int?
    @AppStorage("languageDE") private var de=Lang.preferred
    @FocusState private var focused:String?
    init(id:String,work:Int?=nil) {_id=State(initialValue:id);_work=State(initialValue:work)}
    var body: some View {
        let tr=Lang(de:de),people=Writer.all
        Group {
            if let at=people.firstIndex(where:{ $0.id==id }) {
                page(people[at],at,people,tr).onAppear {Music.shared.set(.init(area:"w",from:people[at].year-20,to:people[at].year+20))}
            }else {ContentUnavailableView(tr("Page not available","Seite nicht verfügbar"),systemImage:"exclamationmark.triangle")}
        }.frame(maxWidth:.infinity,maxHeight:.infinity).foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
    }
    private func visit(_ other:Writer) {id=other.id;work=nil}
    private func page(_ p:Writer,_ at:Int,_ people:[Writer],_ tr:Lang)->some View {
        HStack(alignment:.top,spacing:60) {
            VStack(alignment:.leading,spacing:16) {
                HStack(spacing:14) {
                    IconButton(title:tr("Before","Davor"),icon:"chevron.left") {visit(people[at-1])}.disabled(at==0)
                    IconButton(title:tr("Next","Weiter"),icon:"chevron.right") {visit(people[at+1])}.disabled(at+1==people.count).focused($focused,equals:"next").accessibilityIdentifier("nextWriter")
                    Text("\(at+1) / \(people.count)").font(.small).monospacedDigit().foregroundStyle(Color.quiet)
                }.focusSection()
                WriterPortrait(person:p,width:560)
                Text(tr(p.credit)).font(.system(size:17)).foregroundStyle(Color.quiet).lineLimit(3)
            }.frame(width:560)
            ScrollViewReader { reader in
                ScrollView {
                    VStack(alignment:.leading,spacing:18) {
                        Text(tr(p.room)+" · "+tr(p.lived)+" · "+tr(p.home)).font(.system(size:23,weight:.semibold)).foregroundStyle(Color(hex:p.wall))
                        Text(tr(p.name)).font(.story(48)).accessibilityAddTraits(.isHeader).accessibilityIdentifier("writerName")
                        Text(tr(p.short)).font(.story(28)).fixedSize(horizontal:false,vertical:true)
                        if p.id=="fontane" {NavigationLink(value:Destination.museum("writers",view:"fontane")) {Label(tr("Enter his room","Sein Zimmer betreten"),systemImage:"door.left.hand.open")}.buttonStyle(.tv(.prominent)).accessibilityIdentifier("fontaneRoom")}
                        Reading {Text(tr(p.text))}
                        if let quote=p.quote {Said(quote:quote,tr:tr).padding(.vertical,8)}
                        Text(tr("Works","Werke")).font(.story(30))
                        ForEach(p.works.indices,id:\.self) { i in book(p.works[i],i==work,tr).focused($focused,equals:"work \(i)").id("work \(i)") }
                        if !p.kin.isEmpty {
                            Text(tr("Joined with","Verbunden mit")).font(.story(30))
                            LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:16,alignment:.top),count:2),spacing:16) {
                                ForEach(p.kin,id:\.id) { kin in
                                    if let other=people.first(where:{ $0.id==kin.id }) {
                                        Button {visit(other);focused="next"} label: {
                                            HStack(spacing:14) {
                                                WriterPortrait(person:other,width:84)
                                                VStack(alignment:.leading,spacing:4) {Text(tr(other.name)).font(.system(size:21,weight:.semibold));Text(tr(kin.why)).font(.system(size:18)).foregroundStyle(Color.quiet)}.multilineTextAlignment(.leading).lineLimit(3)
                                                Spacer(minLength:0)
                                            }.padding(12)
                                        }.buttonStyle(CoverButton()).accessibilityIdentifier("kin "+other.id)
                                    }
                                }
                            }.focusSection()
                        }
                        if !p.events.isEmpty {
                            Text(tr("On the globe","Auf dem Globus")).font(.story(30))
                            ForEach(p.events,id:\.event) { one in
                                NavigationLink(value:Destination.history(area:"w",event:one.event)) {
                                    HStack(spacing:16) {
                                        Text(tr(one.when)).monospacedDigit().opacity(0.75).frame(width:150,alignment:.leading)
                                        Text(tr(one.name)).fontWeight(.semibold).multilineTextAlignment(.leading)
                                        Spacer(minLength:0)
                                        Image(systemName:"globe.europe.africa").opacity(0.6)
                                    }.font(.system(size:22))
                                }.buttonStyle(.tv(.row)).accessibilityIdentifier("writerEvent")
                            }
                        }
                        if !p.places.isEmpty {LifePlaces(land:p.land,dots:p.dots,places:p.places,tr:tr)}
                        Text(tr("Sources: ","Quellen: ")+p.sources.joined(separator:" · ")).font(.system(size:18)).foregroundStyle(Color.quiet)
                    }.padding(.horizontal,14).padding(.bottom,80).frame(maxWidth:.infinity,alignment:.leading)
                }.focusSection().id(p.id)
                    .task {
                        guard let work else {return}
                        // The page has to stand before it can move to the book.
                        try? await Task.sleep(for:.milliseconds(350))
                        reader.scrollTo("work \(work)",anchor:.center);focused="work \(work)"
                    }
            }
        }.padding(.horizontal,90).padding(.top,60)
    }
    private func book(_ work:Writer.Work,_ found:Bool,_ tr:Lang)->some View {
        Reading {
            HStack(alignment:.top,spacing:16) {
                Text(tr(work.when)).monospacedDigit().foregroundStyle(Color.quiet).frame(width:120,alignment:.leading)
                VStack(alignment:.leading,spacing:2) {
                    Text(tr(work.title)).fontWeight(.semibold)
                    if work.written != tr(work.title) {Text(work.written).italic().foregroundStyle(Color.quiet)}
                    Text(tr(work.text))
                }
            }.font(.system(size:22)).frame(maxWidth:.infinity,alignment:.leading)
        }.background(Color(hex:"#f3e6c4").opacity(found ? 1:0),in:RoundedRectangle(cornerRadius:16)).accessibilityIdentifier(found ? "bookFound":"book")
    }
}

/// The books of a hall on a board, in the order of their years.
struct BookShelf: View {
    let books:[MuseumData.Book]
    let tr:Lang
    @FocusState private var focused:Int?
    fileprivate static let size=1.25
    var body: some View {
        VStack(alignment:.leading,spacing:0) {
            ScrollView(.horizontal) {
                LazyHStack(alignment:.bottom,spacing:3) {
                    ForEach(books.indices,id:\.self) { i in
                        NavigationLink(value:MuseumData.page(books[i].go)) {Spine(book:books[i])}.buttonStyle(SpineButton()).focused($focused,equals:i)
                            .accessibilityLabel(told(books[i])).accessibilityIdentifier("book \(books[i].go[1]) \(books[i].go[2])")
                    }
                }.frame(height:218*Self.size+22,alignment:.bottom).padding(.horizontal,90)
            }.scrollIndicators(.hidden).focusSection()
            LinearGradient(colors:[Color(hex:"#8a6440"),Color(hex:"#5d3f24")],startPoint:.top,endPoint:.bottom).frame(height:16)
            Text(focused.map { told(books[$0]) } ?? tr("The books of this hall","Die Bücher dieses Saals")).font(.system(size:22)).lineLimit(1).padding(.horizontal,90).frame(height:50)
        }.background(Color.black.opacity(0.28))
    }
    private func told(_ book:MuseumData.Book)->String {tr(book.who)+": "+tr(book.title)+", \(book.year)"}
    /// Leather with raised bands and a coloured label, then cloth stamped in gold, then plain linen, as src/writers.css draws them.
    private struct Spine: View {
        let book:MuseumData.Book
        private static let round=LinearGradient(stops:[.init(color:.black.opacity(0.65),location:0),.init(color:.black.opacity(0.35),location:0.07),.init(color:.clear,location:0.22),.init(color:.white.opacity(0.24),location:0.34),.init(color:.clear,location:0.55),.init(color:.black.opacity(0.42),location:0.88),.init(color:.black.opacity(0.7),location:1)],startPoint:.leading,endPoint:.trailing)
        var body: some View {
            let u=BookShelf.size,high=book.high*u,wide=book.thick*u,leather=book.binding=="leather",gold=Color(hex:"#e3c078"),long=high-(leather ? 100:82)*u
            ZStack {
                Color(hex:book.colour)
                switch book.binding {
                case "leather":
                    VStack(spacing:0) {
                        band(gold).padding(.top,9*u);Image(systemName:"seal.fill").font(.system(size:11*u)).foregroundStyle(gold).frame(height:22*u);band(gold)
                        Spacer(minLength:0)
                        band(gold);Color.clear.frame(height:19*u);band(gold).padding(.bottom,7*u)
                    }
                    Color(hex:book.label).overlay {Rectangle().strokeBorder(gold,lineWidth:1).padding(.horizontal,-2).padding(.vertical,3)}.frame(height:long+8).offset(y:7*u)
                case "cloth":
                    RoundedRectangle(cornerRadius:3*u).strokeBorder(gold.opacity(0.85),lineWidth:1.2).padding(.horizontal,3.5*u).padding(.vertical,5*u)
                    VStack(spacing:4*u) {
                        Image(systemName:"laurel.leading").font(.system(size:12*u)).foregroundStyle(gold).padding(.top,12*u)
                        gold.frame(height:1.2).padding(.horizontal,7*u);Spacer(minLength:0);gold.frame(height:1.2).padding(.horizontal,7*u).padding(.bottom,28*u)
                    }
                default:
                    VStack(spacing:2*u) {Color(hex:"#f1e6cc").frame(height:2.5*u).padding(.top,14*u);Color(hex:"#f1e6cc").frame(height:1);Spacer(minLength:0);Color(hex:"#f1e6cc").frame(height:1).padding(.bottom,26*u)}
                }
                Self.round
                // The title runs from top to bottom.
                Text(book.written).font(.system(size:12.5*u,design:.serif)).lineSpacing(-2).multilineTextAlignment(.center).minimumScaleFactor(0.6)
                    .frame(width:long,height:wide-9*u).rotationEffect(.degrees(90)).frame(width:wide,height:long).offset(y:7*u)
                VStack {Spacer();Text(String(book.year)).font(.system(size:10.5*u,design:.serif)).monospacedDigit().minimumScaleFactor(0.7).lineLimit(1).padding(.bottom,(leather ? 19:11)*u)}
            }.foregroundStyle(Color(hex:"#f6ead0")).frame(width:wide,height:high).clipShape(UnevenRoundedRectangle(topLeadingRadius:3,topTrailingRadius:3))
        }
        private func band(_ gold:Color)->some View {
            VStack(spacing:0) {gold.frame(height:1.2);LinearGradient(colors:[.white.opacity(0.45),.white.opacity(0.1),.black.opacity(0.4)],startPoint:.top,endPoint:.bottom).frame(height:7*BookShelf.size);gold.frame(height:1.2)}
        }
    }
    private struct SpineButton: ButtonStyle {
        func makeBody(configuration:Configuration)->some View {Face(configuration:configuration)}
        private struct Face: View {
            let configuration:Configuration
            @Environment(\.isFocused) private var focused
            var body: some View {
                configuration.label.overlay {UnevenRoundedRectangle(topLeadingRadius:3,topTrailingRadius:3).strokeBorder(.white.opacity(focused ? 1:0),lineWidth:4)}
                    .offset(y:focused ? -14:0).animation(.easeOut(duration:0.12),value:focused)
            }
        }
    }
}

/// The room of Theodor Fontane, src/fontaneRoom.js: his life, novels, the real Effi Briest, three ballads and the map of his walks.
struct FontaneData: Decodable, Sendable {
    struct Station:Decodable,Sendable {let year:Int;let title,text:[String]}
    struct Novel:Decodable,Sendable {let year:Int;let written:String;let title,text:[String];let quote:Writer.Quote?}
    struct Truth:Decodable,Sendable {let title,text:[String]}
    /// The verses in English and in German.
    struct Poem:Decodable,Sendable {let id:String;let year:Int;let written:String;let title,about:[String];let verses:[[String]]}
    struct Volume:Decodable,Sendable {let name:[String];let year:Int;let colour:String}
    /// Places are given in percent of the map.
    struct Place:Decodable,Sendable {let at:[Double];let book:Int;let name:String;let text:[String]}
    struct Name:Decodable,Sendable {let at:[Double];let name:String;let water:Bool}
    let life:[Station]
    let novels:[Novel]
    let truth:[Truth]
    let poems:[Poem]
    let volumes:[Volume]
    let places:[Place]
    let names:[Name]
    let picture:String
    static let shared:FontaneData?=CollectionFiles.read("museums/writers-fontane")
}
struct FontaneRoom: View {
    let tr:Lang
    private enum Part:CaseIterable {case life,novels,truth,ballads,walks}
    @State private var part=Part.life
    @State private var novel=13
    @State private var poem=0
    @State private var volume:Int?
    @State private var place=0
    @FocusState private var front:Int?
    @FocusState private var pin:Int?
    private static let cloth=["#7c2f2b","#28456a","#33603f","#8f6c28","#533766","#2a6069","#8c4a24"]
    var body: some View {
        if let data=FontaneData.shared {
            VStack(alignment:.leading,spacing:22) {
                HStack(spacing:12) {ForEach(Part.allCases,id:\.self) { one in Button(name(one)) {part=one}.buttonStyle(.tv(on:one==part)).accessibilityIdentifier("fontane \(one)") }}.focusSection()
                switch part {
                case .life: life(data)
                case .novels: novels(data)
                case .truth: truth(data)
                case .ballads: ballads(data)
                case .walks: walks(data)
                }
            }.padding(.horizontal,90).frame(maxWidth:.infinity,maxHeight:.infinity,alignment:.topLeading)
            .onAppear {novel=data.novels.firstIndex { $0.written=="Effi Briest" } ?? 0}
        }
    }
    private func name(_ part:Part)->String {
        switch part {
        case .life: tr("Life","Leben")
        case .novels: tr("Novels","Romane")
        case .truth: "Effi Briest"
        case .ballads: tr("Ballads","Balladen")
        case .walks: tr("Walks","Wanderungen")
        }
    }
    private func life(_ data:FontaneData)->some View {
        HStack(alignment:.top,spacing:60) {
            if let own=Writer.all.first(where:{ $0.id=="fontane" }) {
                VStack(alignment:.leading,spacing:14) {
                    WriterPortrait(person:own,width:480)
                    Text(tr(own.credit)).font(.system(size:17)).foregroundStyle(Color.quiet).lineLimit(2)
                    NavigationLink(value:Destination.writer("fontane")) {Label(tr("Works, friends and places","Werke, Freunde und Orte"),systemImage:"book")}.buttonStyle(.tv)
                }.frame(width:480).focusSection()
            }
            ScrollView {
                VStack(alignment:.leading,spacing:6) {
                    Text(tr("A life in stations","Ein Leben in Stationen")).font(.story(36)).padding(.leading,16)
                    ForEach(data.life.indices,id:\.self) { i in
                        Reading {
                            HStack(alignment:.top,spacing:20) {
                                Text(String(data.life[i].year)).font(.story(28)).foregroundStyle(Color(hex:"#8a5a2c")).frame(width:90,alignment:.leading)
                                VStack(alignment:.leading,spacing:4) {Text(tr(data.life[i].title)).font(.system(size:25,weight:.semibold));Text(tr(data.life[i].text)).font(.system(size:23))}
                            }.frame(maxWidth:.infinity,alignment:.leading)
                        }.accessibilityIdentifier("station \(i)")
                    }
                }.padding(.bottom,60)
            }.focusSection()
        }
    }
    private func novels(_ data:FontaneData)->some View {
        VStack(alignment:.leading,spacing:26) {
            Text(tr("Seventeen novels, begun at 58","Siebzehn Romane, begonnen mit 58")).font(.story(36))
            ScrollViewReader { reader in
                ScrollView(.horizontal) {
                    HStack(spacing:20) {
                        ForEach(data.novels.indices,id:\.self) { i in
                            let one=data.novels[i]
                            Button {novel=i} label: {
                                VStack(spacing:8) {
                                    Text("Fontane").font(.system(size:16,design:.serif));Spacer(minLength:0)
                                    // The longest word must fit, or it breaks without a hyphen.
                                    Text(one.written).font(.system(size:min(21,240/Double(one.written.split(separator:" ").map(\.count).max() ?? 1)),weight:.semibold,design:.serif)).multilineTextAlignment(.center).minimumScaleFactor(0.6);Spacer(minLength:0)
                                    Text(String(one.year)).font(.system(size:16)).monospacedDigit()
                                }.padding(18).frame(width:176,height:258).foregroundStyle(Color(hex:"#f8ecd2")).background(Color(hex:Self.cloth[i%Self.cloth.count]))
                                    .overlay {Rectangle().strokeBorder(Color(hex:"#e6c67c").opacity(0.6),lineWidth:1.5).padding(8)}
                                    .overlay(alignment:.leading) {LinearGradient(colors:[.black.opacity(0.4),.white.opacity(0.18),.clear],startPoint:.leading,endPoint:.trailing).frame(width:18)}
                                    .clipShape(RoundedRectangle(cornerRadius:4))
                            }.buttonStyle(FrontButton(on:i==novel)).focused($front,equals:i).id(i).accessibilityLabel(tr(one.title)+", \(one.year)").accessibilityIdentifier("novel \(i)")
                        }
                    }.padding(.horizontal,90).padding(.vertical,24)
                }.scrollIndicators(.hidden).padding(.horizontal,-90).padding(.vertical,-12).focusSection().onAppear {reader.scrollTo(novel,anchor:.center)}
            }
            if data.novels.indices.contains(novel) {
                let one=data.novels[novel]
                HStack(alignment:.top,spacing:60) {
                    VStack(alignment:.leading,spacing:8) {
                        Text(String(one.year)).font(.system(size:22)).foregroundStyle(Color.quiet)
                        Text(tr(one.title)).font(.story(40)).accessibilityIdentifier("novelTitle")
                        if one.written != tr(one.title) {Text(one.written).italic().font(.system(size:22)).foregroundStyle(Color.quiet)}
                        Text(tr(one.text)).font(.system(size:25)).fixedSize(horizontal:false,vertical:true)
                    }.frame(width:820,alignment:.leading)
                    if let quote=one.quote {Said(quote:quote,tr:tr)}
                }
            }
        }.onChange(of:front) {_,now in if let now {novel=now}}
    }
    private func truth(_ data:FontaneData)->some View {
        VStack(alignment:.leading,spacing:26) {
            Text(tr("The real Effi Briest","Die wirkliche Effi Briest")).font(.story(36))
            HStack(alignment:.top,spacing:28) {
                ForEach(data.truth.indices,id:\.self) { i in
                    VStack(alignment:.leading,spacing:14) {
                        Text(tr(data.truth[i].title)).font(.story(30))
                        Text(tr(data.truth[i].text)).font(.system(size:25)).lineSpacing(6).fixedSize(horizontal:false,vertical:true)
                    }.padding(30).frame(maxWidth:.infinity,maxHeight:.infinity,alignment:.topLeading).background(Color(hex:"#f6efdf"),in:RoundedRectangle(cornerRadius:16))
                }
            }.fixedSize(horizontal:false,vertical:true)
        }
    }
    private func ballads(_ data:FontaneData)->some View {
        VStack(alignment:.leading,spacing:20) {
            HStack(spacing:12) {ForEach(data.poems.indices,id:\.self) { i in Button(data.poems[i].written.components(separatedBy:" auf Ribbeck")[0]) {poem=i}.buttonStyle(.tv(on:i==poem)).accessibilityIdentifier("poem \(data.poems[i].id)") }}.focusSection()
            let one=data.poems[min(poem,data.poems.count-1)]
            ScrollView {
                VStack(alignment:.leading,spacing:10) {
                    VStack(alignment:.leading,spacing:8) {
                        Text(one.written).font(.story(38)).accessibilityIdentifier("poemTitle")
                        Text((one.written==tr(one.title) ? "":tr(one.title)+" · ")+String(one.year)).font(.system(size:21)).foregroundStyle(Color.quiet)
                        Text(tr(one.about)).font(.system(size:23)).fixedSize(horizontal:false,vertical:true).frame(maxWidth:1400,alignment:.leading)
                    }.padding(.horizontal,16).padding(.bottom,10)
                    // The English page shows both languages side by side.
                    ForEach(one.verses.indices,id:\.self) { i in
                        Reading {
                            HStack(alignment:.top,spacing:50) {
                                Text(one.verses[i][1]).font(.system(size:27,design:.serif)).frame(width:800,alignment:.leading)
                                if !tr.de {Text(one.verses[i][0]).font(.system(size:25)).foregroundStyle(Color.quiet).frame(maxWidth:.infinity,alignment:.leading)}
                            }.lineSpacing(6)
                        }.accessibilityIdentifier("verse \(i)")
                    }
                }.padding(.bottom,60).frame(maxWidth:.infinity,alignment:.leading)
            }.focusSection().id(one.id)
        }
    }
    private func walks(_ data:FontaneData)->some View {
        let wide=900.0,high=wide*1020/1200
        return HStack(alignment:.top,spacing:50) {
            ZStack(alignment:.topLeading) {
                DrawingImage(file:data.picture,size:1200,ground:.clear).frame(width:wide,height:high).clipShape(RoundedRectangle(cornerRadius:14)).accessibilityHidden(true)
                ForEach(data.names.indices,id:\.self) { i in
                    let one=data.names[i]
                    Text(one.name).font(.system(size:18,weight:one.water ? .regular:.semibold,design:.serif)).italic(one.water).foregroundStyle(Color(hex:one.water ? "#2d5f80":"#3a3226")).shadow(color:.white,radius:2)
                        .position(x:min(wide-52,wide*one.at[0]/100),y:high*one.at[1]/100).accessibilityHidden(true)
                }
                ForEach(data.places.indices,id:\.self) { i in
                    let one=data.places[i]
                    if volume==nil || one.book==volume {
                        Button {place=i} label: {
                            Text("\(i+1)").font(.system(size:17,weight:.bold)).monospacedDigit().foregroundStyle(.white).frame(width:34,height:34).background(Color(hex:data.volumes[one.book].colour),in:Circle())
                        }.buttonStyle(PinButton(on:i==place)).focused($pin,equals:i).accessibilityLabel(one.name).accessibilityIdentifier("walk \(i)")
                            .position(x:wide*one.at[0]/100,y:high*one.at[1]/100).zIndex(pin==i ? 2:1)
                    }
                }
            }.frame(width:wide,height:high).focusSection()
            VStack(alignment:.leading,spacing:18) {
                Text(tr("Walks through Brandenburg","Wanderungen durch die Mark Brandenburg")).font(.story(32)).fixedSize(horizontal:false,vertical:true)
                Flow(spacing:10) {
                    Button(tr("All","Alle")) {volume=nil}.buttonStyle(.tv(on:volume==nil))
                    ForEach(data.volumes.indices,id:\.self) { i in
                        Button {volume=i;if data.places[place].book != i {place=data.places.firstIndex { $0.book==i } ?? 0}} label: {
                            HStack(spacing:8) {Circle().fill(Color(hex:data.volumes[i].colour)).strokeBorder(.white,lineWidth:1.5).frame(width:16,height:16);Text(tr(data.volumes[i].name))}
                        }.buttonStyle(.tv(on:volume==i)).accessibilityIdentifier("volume \(i)")
                    }
                }.focusSection()
                let one=data.places[place],book=data.volumes[one.book]
                VStack(alignment:.leading,spacing:10) {
                    Text(tr(book.name)+", \(String(book.year))").font(.system(size:21)).foregroundStyle(Color(hex:book.colour))
                    Text("\(place+1). \(one.name)").font(.story(34)).accessibilityIdentifier("walkName")
                    Text(tr(one.text)).font(.system(size:25)).lineSpacing(5).fixedSize(horizontal:false,vertical:true)
                }.padding(26).frame(maxWidth:.infinity,alignment:.leading).background(Color(hex:"#f6efdf"),in:RoundedRectangle(cornerRadius:16))
                Text(tr("Pins that would cover each other stand a little apart. Relief and waters of today.","Nadeln, die sich verdecken würden, stehen etwas auseinander. Relief und Gewässer von heute.")).font(.system(size:18)).foregroundStyle(Color.quiet)
            }
        }.onChange(of:pin) {_,now in if let now {place=now}}
    }
}
private struct FrontButton: ButtonStyle {
    let on:Bool
    func makeBody(configuration:Configuration)->some View {Face(configuration:configuration,on:on)}
    private struct Face: View {
        let configuration:Configuration
        let on:Bool
        @Environment(\.isFocused) private var focused
        var body: some View {
            configuration.label.overlay {RoundedRectangle(cornerRadius:4).strokeBorder(Color(hex:"#ffd166").opacity(on ? 1:0),lineWidth:5)}
                .scaleEffect(focused ? 1.08:1).shadow(color:.black.opacity(focused ? 0.45:0.25),radius:focused ? 14:6,y:6).animation(.easeOut(duration:0.15),value:focused)
        }
    }
}
private struct PinButton: ButtonStyle {
    let on:Bool
    func makeBody(configuration:Configuration)->some View {Face(configuration:configuration,on:on)}
    private struct Face: View {
        let configuration:Configuration
        let on:Bool
        @Environment(\.isFocused) private var focused
        var body: some View {
            configuration.label.overlay {Circle().strokeBorder(on ? Color(hex:"#ffd166"):.white,lineWidth:on ? 4:2)}
                .scaleEffect(focused ? 1.45:on ? 1.2:1).shadow(color:.black.opacity(0.4),radius:3,y:2).animation(.easeOut(duration:0.12),value:focused)
        }
    }
}
