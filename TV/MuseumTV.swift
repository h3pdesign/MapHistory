import SwiftUI

/// A museum of the website with its halls, packed by scripts/tv-museums.mjs.
struct MuseumData: Decodable, Sendable {
    /// Something on show. Its picture keeps its shape, and go names the page of the app that tells more.
    struct Item:Decodable,Sendable {
        let picture,frame:String?
        /// Of the museum of the slave trade: the figure on this sheet.
        let sheet:String?
        let ratio:Double?
        let name:[String]
        let lines:[[String]]
        let go:[String]
        /// Of a ground plan: where it lies, how many metres it is wide and which years to show.
        let at:[Double]?
        let wide:Double?
        let years:[Int]?
        /// What a page that opens it itself knows it by, and its height in a hall.
        var key:String?=nil
        var high:Double?=nil
    }
    /// What does not stand on show lies in drawers.
    struct Drawer:Decodable,Sendable {let name:[String];let items:[Item]}
    struct Quote:Decodable,Sendable {let text,from:[String]}
    /// A way to another page of the app.
    struct Link:Decodable,Sendable {let name,go:[String];var note:[String]?=nil}
    /// Straight to a hall, counted from one.
    struct Start:Decodable,Sendable {let name:[String];let hall:Int}
    /// A book on the shelf of a hall: its spine, whose it is, and the page it opens.
    struct Book:Decodable,Sendable {let written,colour,label,binding:String;let title,who,go:[String];let year:Int;let high,thick:Double}
    struct Fight:Decodable,Sendable {let when,go:[String];let name:String;let his:Bool}
    struct Hall:Decodable,Sendable {
        let id:String?
        let title:[String]
        let wall:String
        let dates,text,more:[String]?
        let links:[Link]?
        /// Of the museums of countries: numbers with their words, and the ways on from a hall.
        let facts:[[[String]]]?
        let doors:[Link]?
        let hanging:[Item]?
        let standing,coins,others:[Item]?
        let quotes:[Quote]?
        let books:[Book]?
        /// The battles of a war in their order.
        let course:[Fight]?
        let consuls:Bool?
        var drawers:[Drawer]?=nil
        /// The rows of the hall, from the wall to the showcase.
        var rows:[[Item]] {[hanging,standing,coins,others].map { $0 ?? [] }}
    }
    struct Wing:Decodable,Sendable,Identifiable {
        let id:String
        let tab:[String]
        let title,text,note:[String]?
        let ways:[Link]?
        let starts:[Start]?
        let halls:[Hall]
        /// Of the halls of the cultures: what their gates show, and the wings before and after.
        var wall:String?=nil,frieze:String?=nil,picture:String?=nil
        var count:[String]?=nil,next:[String]?=nil
        /// What stands at the entrance.
        var front:[Item]?=nil
        /// At most five things without a background from all over the halls, for the entrance.
        var sample:[Item] {
            let all=halls.flatMap { ($0.standing ?? []).filter { $0.picture != nil && $0.frame==nil } }
            return all.count<4 ? []:(0..<5).map { all[$0*(all.count-1)/4] }
        }
    }
    struct Room:Decodable,Sendable {let kind,path:String;let at:[Double]?;let name,text:[String]?}
    struct Pattern:Decodable,Sendable,Identifiable {let id,path:String;let name,about:[String];let rooms:[Room]}
    struct Part:Decodable,Sendable {let from:Double;let kind,picture:String;let what:[String]}
    struct Day:Decodable,Sendable {let name,about:[String];let parts:[Part]}
    struct Hour:Decodable,Sendable,Identifiable {let id,tone:String;let name:[String]}
    struct Office:Decodable,Sendable {let name,text:[String]}
    let title:[String]
    let views:[Wing]
    let models:[Pattern]?
    let days:[Day]?
    let hours:[Hour]?
    let offices:[Office]?
    let biology:Biology?
    let elements:[ElementCase]?
    let elementHalls:[ElementHall]?
    let borders:[Border]?
    let tombs:[Tomb]?
    let lessons:Lessons?
    let scene:Scene?
}
extension MuseumData {
    /// A page of the app by its kind and what it shows.
    @MainActor static func page(_ go:[String])->Destination? {
        guard go.count>1 else {return nil}
        switch go[0] {
        case "rome","shoguns": return .lineage(.init(file:go[0],person:go[1]))
        case "historian": return .historians(.init(person:go[1]))
        case "order": return .orders(.init(order:go[1]))
        case "animal": return .table(.init(kind:"animal",id:go[1]))
        case "battle": return .battle(go[1])
        case "castle": return .castle(go[1],part:go.count>2 ? go[2]:nil)
        case "astronomer": return .astronomer(go[1])
        case "science": return .science(.init(entry:go[1]))
        case "napoleon": return .napoleon(go[1])
        case "slavetrade": return .slaveTrade(go[1])
        case "enlightenment": return .enlightenment(go[1])
        case "enlightenment-room": return .museum("enlightenment",view:go[1])
        case "area":
            guard go.count>2,let from=Int(go[2]) else {return .history(area:go[1])}
            return .history(area:go[1],look:.init(from:from,to:go.count>3 ? Int(go[3]) ?? from:from))
        case "piece": return go.count>2 ? .piece(go[1],go[2]):nil
        case "site": return .site(go[1])
        case "city": return .cityTable(go[1])
        case "warpiece": return .warPiece(go[1])
        case "wars": return .wars(.init(view:go[1]))
        case "raids": return .raids(.init(view:go[1]))
        case "museum": return .museum(go[1],view:go.count>2 ? go[2]:nil)
        case "link": return Destination(link:go[1])
        case "writer": return .writer(go[1],work:go.count>2 ? Int(go[2]):nil)
        case "napoleon-march": return .museum("napoleon",view:"march")
        case "object","element","chemistry","lab","mix": return .table(.init(kind:go[0],id:go[1]))
        case "bench": return .bench(go[1])
        case "unit": return .ships(.init(ship:go[1]))
        case "art": return .art(.init(work:go[1]))
        case "event": return go.count>2 ? .history(area:go[1],event:Int(go[2])):nil
        case "map": return .maps(go[1]+"/"+(go.count>2 ? go[2]:"0"))
        default: return nil
        }
    }
}
extension MuseumData.Link {
    @MainActor var page:Destination? {MuseumData.page(go)}
    var icon:String {["battle":"flag.2.crossed","unit":"shield","art":"building.columns","event":"map","object":"rotate.3d","element":"atom","chemistry":"flask","mix":"plus.square.on.square","science":"lightbulb","area":"map","slavetrade":"doc.text.image","enlightenment":"point.topleft.down.to.point.bottomright.curvepath","enlightenment-room":"door.left.hand.open","writer":"book","wars":"map","museum":"building.columns","raids":"airplane","link":"arrow.right.circle"][go[0]] ?? "photo.artframe"}
}
extension MuseumData.Item {
    @MainActor var page:Destination? {
        switch go.first {
        case "plan":
            guard let at,at.count>1,let wide,let years,years.count>1 else {return nil}
            // The plan fills about half of the picture.
            let zoom=min(1.2e5,1.6e7/max(100,wide))
            return .history(area:OrdersData.area,look:.init(from:years[0],to:years[1],at:at+[zoom]))
        default: return MuseumData.page(go)
        }
    }
}

/// The halls of a museum, one below the other in the colour of their walls.
struct MuseumTV: View {
    let id:String
    let view:String?
    @State private var data:MuseumData?
    @State private var missing=false
    @State private var open=""
    /// The hall to begin with, counted from one.
    @State private var hall:Int?
    @AppStorage("languageDE") private var de=Lang.preferred
    private var tr:Lang {Lang(de:de)}

    var body: some View {
        VStack(alignment:.leading,spacing:18) {
            if let data,id=="cultures" {CultureWings(data:data,tr:tr,open:$open)}
            else if let data,let wing=data.views.first(where:{ $0.id==open }) ?? data.views.first {
                HStack(alignment:.firstTextBaseline,spacing:14) {
                    Text(tr(data.title)).font(.story(48)).padding(.trailing,20)
                    ForEach(data.views) { one in
                        Button(tr(one.tab)) {open=one.id}.buttonStyle(.tv(on:one.id==wing.id)).accessibilityIdentifier("wing "+one.id)
                    }
                    if id=="castles" {NavigationLink(value:Destination.models(.init(group:"castles"))) {Label(tr("All as a gallery","Alle als Galerie"),systemImage:"square.grid.3x2")}.buttonStyle(.tv).accessibilityIdentifier("gallery")}
                    Spacer()
                    MusicButton(tr:tr)
                }.padding(.horizontal,90).focusSection()
                switch wing.id {
                case "day": MonasteryDay(data:data,tr:tr)
                case "body": if let own=data.biology {BodyWing(data:own,tr:tr)}
                case "life": if let own=data.biology {LifeWing(data:own,tr:tr)}
                case "lines": AstronomerChain(tr:tr)
                case "march": MarchWing(tr:tr)
                case "fontane": FontaneRoom(tr:tr)
                case "ways": WaysWing(tr:tr)
                case "schiller": SchillerRoom(tr:tr,start:(view ?? "").split(separator:"/").dropFirst().map(String.init))
                case "revolution": RevolutionRoom(tr:tr)
                case "circle": CircleRoom(tr:tr)
                case "cabinet": ElementCabinet(elements:data.elements ?? [],halls:data.elementHalls ?? [],about:wing.text ?? [""],tr:tr)
                case "mix": MixWing(wing:wing,tr:tr)
                case "built": MonasteryPlans(models:data.models ?? [],tr:tr)
                case "borders": BordersWing(maps:data.borders ?? [],tr:tr) {hall=$0;open="halls"}
                case "extra":
                    if let tombs=data.tombs {TombsWing(steps:tombs,tr:tr)}
                    if let lessons=data.lessons {LessonsWing(museum:id,lessons:lessons,tr:tr)}
                default: Halls(wing:wing,tr:tr,start:hall).id(wing.id)
                }
            }else if missing {ContentUnavailableView(tr("Museum not available","Museum nicht verfügbar"),systemImage:"exclamationmark.triangle").frame(maxWidth:.infinity,maxHeight:.infinity)}
            else {ProgressView().frame(maxWidth:.infinity,maxHeight:.infinity)}
        }
        .padding(.top,50).frame(maxWidth:.infinity,maxHeight:.infinity,alignment:.topLeading)
        .foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
        .task {
            guard data==nil else {return}
            let id=id
            guard let read=await Task.detached(operation:{ ()->MuseumData? in CollectionFiles.read("museums/"+id) }).value else {missing=true;return}
            open=view?.split(separator:"/").first.map(String.init) ?? (id=="cultures" ? "":read.views.first?.id ?? "")
            if let name=view?.split(separator:"/").dropFirst().first.map(String.init),open=="halls" {hall=read.views.first?.halls.firstIndex { $0.id==name }.map { $0+1 }}
            data=read
            Music.shared.set(read.scene.map { .init(area:$0.area,from:$0.from,to:$0.to) } ?? (id=="orders" ? .init(area:OrdersData.area,from:1050,to:1350):id=="rulers" ? .init(area:HistoriansData.area,from:-500,to:500):id=="slavetrade" ? .init(area:"ť",from:1700,to:1850):id=="enlightenment" ? .init(area:"ą",from:1740,to:1800):id=="battles" ? .init(area:"w",from:1800,to:1815):id=="castles" ? .init(area:"U",from:1200,to:1350):id=="napoleon" ? .init(area:"N",from:1800,to:1815):id=="writers" ? .init(area:"w",from:1780,to:1840):id=="biology" || id=="astronomers" ? .init(area:ScienceData.area,from:1700,to:1800):.start))
        }
    }
}

struct Halls<Top:View>: View {
    let wing:MuseumData.Wing
    let tr:Lang
    var start:Int?=nil
    /// Set by a page that shows itself what is chosen.
    var pick:HallPick?=nil
    /// The key of what that page shows. When it closes, this has the focus again.
    var shown:String?=nil
    /// The way from the last hall into the wings beside this one.
    var beside:[(name:[String],icon:String,enter:()->Void)]=[]
    /// What stands above the halls and scrolls with them.
    @ViewBuilder let top:Top
    @FocusState private var focused:String?
    /// What takes the focus next: its hall, its row and its place there.
    @State private var target:HallSpot?
    /// A hall must not have the same id as its button above, or the page scrolls to the button.
    private struct Room:Identifiable {let index:Int;var id:String {"room \(index)"}}
    var body: some View {
        ScrollViewReader { reader in
            ScrollView(.horizontal) {
                HStack(spacing:12) {
                    ForEach(wing.halls.indices,id:\.self) { i in
                        Button {withAnimation {reader.scrollTo(Room(index:i).id,anchor:.top)}} label: {
                            HStack(spacing:10) {
                                Circle().fill(Color(hex:wing.halls[i].wall)).frame(width:16,height:16)
                                Text("\(i+1)").foregroundStyle(.secondary).monospacedDigit()
                                Text(tr(wing.halls[i].title).components(separatedBy:": ")[0])
                            }
                        }.buttonStyle(.tv).accessibilityIdentifier("hall \(i+1)")
                    }
                }.padding(.horizontal,90).padding(.vertical,10)
            }.scrollIndicators(.hidden).focusSection()
            ScrollView {
                LazyVStack(alignment:.leading,spacing:0) {
                    top
                    if let text=wing.text {
                        VStack(alignment:.leading,spacing:8) {
                            Entrance(wing:wing,text:text,pick:pick,tr:tr).padding(.horizontal,-90)
                            if let ways=wing.ways {MuseumLinks(links:ways,tr:tr).padding(.top,10)}
                            if let starts=wing.starts {
                                Flow(spacing:12) {
                                    ForEach(starts.indices,id:\.self) { i in Button(tr(starts[i].name)) {withAnimation {reader.scrollTo(Room(index:starts[i].hall-1).id,anchor:.top)}}.buttonStyle(.tv).accessibilityIdentifier("start \(i+1)") }
                                }.padding(.top,10).focusSection()
                            }
                        }.padding(.horizontal,90).padding(.bottom,26)
                    }
                    ForEach(wing.halls.indices.map(Room.init)) { room in HallView(hall:wing.halls[room.index],frieze:wing.frieze,number:room.index+1,tr:tr,pick:pick,target:target,focused:$focused) }
                    if !beside.isEmpty {
                        HStack(spacing:16) {
                            ForEach(beside.indices,id:\.self) { i in Button(action:beside[i].enter) {Label(tr(beside[i].name),systemImage:beside[i].icon)}.buttonStyle(.tv).accessibilityIdentifier("beside \(i+1)") }
                        }.padding(.horizontal,90).padding(.top,30).frame(maxWidth:.infinity,alignment:.leading).focusSection()
                    }
                    if let note=wing.note {Reading {Text(tr(note)).foregroundStyle(Color.quiet)}.padding(.horizontal,74).padding(.vertical,30)}
                }.padding(.bottom,40)
            }.focusSection()
            .task {
                // The halls have to stand before the page can go to one of them.
                guard let start else {return}
                try? await Task.sleep(for:.milliseconds(300))
                reader.scrollTo(start-1,anchor:.leading)
                reader.scrollTo(Room(index:start-1).id,anchor:.top)
            }
            .onChange(of:shown) { before,now in
                guard now==nil,let before,let spot=wing.spot(before) ?? target else {return}
                // What was pressed itself still has its place on the screen.
                let away=focused != spot.focus && target != spot
                target=spot
                Task {
                    if away {
                        reader.scrollTo(Room(index:spot.hall).id,anchor:.center)
                        try? await Task.sleep(for:.milliseconds(200))
                    }
                    try? await Task.sleep(for:.milliseconds(80))
                    focused=spot.focus
                }
            }
            .onChange(of:focused) { _,now in if let now,let spot=HallSpot(focus:now) {target=spot} }
        }
    }
}
extension Halls where Top==EmptyView {
    init(wing:MuseumData.Wing,tr:Lang,start:Int?=nil,pick:HallPick?=nil,shown:String?=nil,beside:[(name:[String],icon:String,enter:()->Void)]=[]) {
        self.init(wing:wing,tr:tr,start:start,pick:pick,shown:shown,beside:beside) {EmptyView()}
    }
}
/// Where something stands: the hall and the place in it from 0, and the row, which is that of the drawer from 10 on.
struct HallSpot: Equatable {
    let hall,row,place:Int
    var focus:String {"\(hall+1) \(row) \(place)"}
    init(hall:Int,row:Int,place:Int) {self.hall=hall;self.row=row;self.place=place}
    init?(focus:String) {
        let parts=focus.split(separator:" ").compactMap { Int($0) }
        guard parts.count==3 else {return nil}
        self.init(hall:parts[0]-1,row:parts[1],place:parts[2])
    }
}
extension MuseumData.Wing {
    func spot(_ key:String)->HallSpot? {
        for (h,hall) in halls.enumerated() {
            for (r,row) in hall.rows.enumerated() {if let i=row.firstIndex(where:{ $0.key==key }) {return .init(hall:h,row:r,place:i)}}
            for (d,drawer) in (hall.drawers ?? []).enumerated() {if let i=drawer.items.firstIndex(where:{ $0.key==key }) {return .init(hall:h,row:10+d,place:i)}}
        }
        return nil
    }
}

/// The band at the entrance of a museum in the colour of its walls: its name, what it is about and some of what it holds.
private struct Entrance: View {
    let wing:MuseumData.Wing
    let text:[String]
    let pick:HallPick?
    let tr:Lang
    var body: some View {
        let wall=Color(hex:wing.wall ?? wing.halls.first?.wall ?? "#33403c"),front=wing.front ?? [],sample=front.isEmpty ? wing.sample:[]
        VStack(spacing:16) {
            if let title=wing.title {Text(tr(title)).font(.story(52)).accessibilityAddTraits(.isHeader)}
            Text(tr(text)).font(.system(size:26)).lineSpacing(4).opacity(0.94).frame(maxWidth:1350).fixedSize(horizontal:false,vertical:true)
            if !front.isEmpty,let pick {
                ScrollView(.horizontal) {
                    HStack(alignment:.bottom,spacing:26) {
                        ForEach(front.indices,id:\.self) { i in
                            Button {pick.open(front[i].key ?? "")} label: {Exhibit(item:front[i],row:1,tr:tr)}.buttonStyle(ExhibitButton())
                                .accessibilityLabel(tr(front[i].name)).accessibilityIdentifier("front \(i+1)")
                        }
                    }.padding(.horizontal,90).padding(.vertical,16)
                }.scrollIndicators(.hidden).scrollClipDisabled().focusSection()
            }else if !sample.isEmpty {
                HStack(alignment:.bottom,spacing:0) {
                    ForEach(sample.indices,id:\.self) { i in
                        let ratio=sample[i].ratio ?? 0.7
                        DrawingImage(file:sample[i].picture ?? "",size:640,ground:.clear).frame(width:min(300,230*ratio),height:min(230,300/ratio)).shadow(color:.black.opacity(0.45),radius:10,y:6).frame(maxWidth:.infinity)
                    }
                }.padding(.horizontal,150).padding(.top,14).accessibilityHidden(true)
                Rectangle().fill(.white.opacity(0.2)).frame(height:3).padding(.horizontal,150).padding(.top,-16)
            }
        }
        .multilineTextAlignment(.center).foregroundStyle(.white).padding(.vertical,34).frame(maxWidth:.infinity)
        .background {
            ZStack {
                LinearGradient(colors:[wall.mix(with:.white,by:0.04),wall.mix(with:.black,by:0.34)],startPoint:.top,endPoint:.bottom)
                RadialGradient(colors:[.white.opacity(0.16),.clear],center:.init(x:0.5,y:0.3),startRadius:0,endRadius:900)
            }
        }
    }
}

/// A room: what it is about, then a row for the wall, one for the floor and one for the showcase.
private struct HallView: View {
    let hall:MuseumData.Hall
    let frieze:String?
    let number:Int
    let tr:Lang
    var pick:HallPick?=nil
    var target:HallSpot?=nil
    @FocusState.Binding var focused:String?
    /// The drawer that is pulled out.
    @State private var pulled:Int?
    var body: some View {
        VStack(alignment:.leading,spacing:22) {
            HStack(alignment:.firstTextBaseline,spacing:20) {
                Text("\(number)").font(.story(30)).opacity(0.65)
                Text(tr(hall.title)).font(.story(42)).accessibilityAddTraits(.isHeader)
                if let dates=hall.dates {Text(tr(dates)).font(.small).opacity(0.8).monospacedDigit()}
                Spacer()
                if let id=hall.id,let enter=pick?.enter {
                    Button {enter(id)} label: {Label(tr("Enter","Eintreten"),systemImage:"arrow.right")}.buttonStyle(.tv).accessibilityIdentifier("enter "+id)
                }
                if hall.consuls==true {
                    NavigationLink(value:Destination.lineage(.init(view:"consuls"))) {Label(tr("Consuls year by year","Konsuln Jahr für Jahr"),systemImage:"list.bullet")}.buttonStyle(.tv).focused($focused,equals:"\(number) consuls")
                }
            }.padding(.horizontal,90).focusSection()
            if let text=hall.text {Text(tr(text)).font(.system(size:25)).lineSpacing(4).opacity(0.92).frame(maxWidth:1450,alignment:.leading).fixedSize(horizontal:false,vertical:true).padding(.horizontal,90)}
            if let course=hall.course {Course(battles:course,tr:tr)}
            if let more=hall.more {Text(tr(more)).font(.system(size:25)).lineSpacing(4).opacity(0.92).frame(maxWidth:1450,alignment:.leading).fixedSize(horizontal:false,vertical:true).padding(.horizontal,90)}
            if let quotes=hall.quotes,!quotes.isEmpty {
                HStack(alignment:.top,spacing:24) {
                    ForEach(quotes.indices,id:\.self) { i in
                        VStack(alignment:.leading,spacing:10) {
                            Text("“"+tr(quotes[i].text)+"”").font(.story(24)).fixedSize(horizontal:false,vertical:true)
                            Text(tr(quotes[i].from)).font(.system(size:19)).opacity(0.75)
                        }.foregroundStyle(Color(hex:"#3b2a17")).padding(22).frame(maxWidth:560,alignment:.leading).background(Color(hex:"#e9d9b0"))
                    }
                }.padding(.horizontal,90)
            }
            if let facts=hall.facts {
                HStack(alignment:.top,spacing:44) {
                    ForEach(facts.indices,id:\.self) { i in
                        VStack(alignment:.leading,spacing:4) {
                            Text(tr(facts[i][0])).font(.story(38)).monospacedDigit()
                            Text(tr(facts[i][1])).font(.system(size:21)).opacity(0.85).fixedSize(horizontal:false,vertical:true)
                        }.frame(maxWidth:360,alignment:.leading)
                    }
                }.padding(.horizontal,90)
            }
            if let links=hall.links {MuseumLinks(links:links,tr:tr).padding(.horizontal,90)}
            ForEach(hall.rows.indices,id:\.self) { row in if !hall.rows[row].isEmpty {shelf(row,hall.rows[row])} }
            if let drawers=hall.drawers,!drawers.isEmpty {
                Flow(spacing:14) {
                    ForEach(drawers.indices,id:\.self) { d in
                        Button {pulled=pulled==d ? nil:d} label: {
                            HStack(spacing:12) {Image(systemName:pulled==d ? "chevron.down":"archivebox");Text(tr(drawers[d].name));Text(tr.number(drawers[d].items.count)).opacity(0.7).monospacedDigit()}
                        }.buttonStyle(.tv(on:pulled==d)).accessibilityIdentifier("drawer \(number) \(d+1)")
                    }
                }.padding(.horizontal,90).focusSection()
                if let pulled,drawers.indices.contains(pulled) {shelf(10+pulled,drawers[pulled].items).background(.black.opacity(0.18)).id("drawer \(pulled)")}
            }
            if let doors=hall.doors {Doors(doors:doors,tr:tr).padding(.horizontal,90)}
            if let books=hall.books {BookShelf(books:books,tr:tr)}
        }
        .padding(.vertical,40).padding(.top,frieze==nil ? 0:36).foregroundStyle(.white)
        .overlay(alignment:.top) {if let frieze {Frieze(file:frieze).padding(.top,16)}}
        .background {LinearGradient(colors:[Color(hex:hall.wall).mix(with:.white,by:0.06),Color(hex:hall.wall).mix(with:.black,by:0.22)],startPoint:.top,endPoint:.bottom)}
    }
    private func shelf(_ row:Int,_ items:[MuseumData.Item])->some View {
        ScrollViewReader { reader in ScrollView(.horizontal) {
            LazyHStack(alignment:.bottom,spacing:row==1 ? 30:40) {
                ForEach(items.indices,id:\.self) { i in
                    let key="\(number) \(row) \(i)"
                    Group {
                        if let pick,let own=items[i].key {Button {pick.open(own)} label: {Exhibit(item:items[i],row:min(row,10),tr:tr)}}
                        else {NavigationLink(value:items[i].page) {Exhibit(item:items[i],row:row,tr:tr)}}
                    }
                        .buttonStyle(ExhibitButton()).focused($focused,equals:key).id(i)
                        .accessibilityLabel(([items[i].name]+items[i].lines).map { tr($0) }.joined(separator:", ")).accessibilityIdentifier(items[i].key ?? "exhibit "+(items[i].go[0]=="piece" ? items[i].go.last ?? "":items[i].go[1]))
                }
            }.frame(height:Exhibit.shelf(items,row),alignment:.bottom).padding(.horizontal,90).padding(.vertical,24)
        }.scrollIndicators(.hidden).scrollClipDisabled().padding(.vertical,-12).focusSection()
        .onChange(of:target) {
            // The page led on to something further along the row.
            guard let target,target.hall==number-1,target.row==row,focused != target.focus else {return}
            reader.scrollTo(target.place,anchor:.center)
        } }
        .onChange(of:target) {
            guard let target,target.hall==number-1,target.row>=10 else {return}
            pulled=target.row-10
        }
    }
}

/// The band of ornaments along the wall of a culture: one tile, repeated.
private struct Frieze: View {
    let file:String
    @State private var tile:UIImage?
    var body: some View {
        Color.clear.frame(height:28).overlay {if let tile {Image(uiImage:tile).resizable(resizingMode:.tile)}}.opacity(0.72).accessibilityHidden(true)
            .task(id:file) {
                let file=file
                // 72 pixels high, so that three of them make a point of the website and the tile is 28 points high.
                tile=await Task.detached { CollectionFiles.image(file).flatMap { $0.cgImage }.map { UIImage(cgImage:$0,scale:72/28,orientation:.up) } }.value
            }
    }
}

/// The wing of the cultures: thirteen gates, and behind each the halls of one culture.
private struct CultureWings: View {
    let data:MuseumData
    let tr:Lang
    @Binding var open:String
    /// Who came through a gate returns to it.
    @State private var last:String?
    @FocusState private var focused:String?
    var body: some View {
        if let wing=data.views.first(where:{ $0.id==open }) {
            HStack(spacing:14) {
                Text(tr(wing.tab)).font(.story(48)).padding(.trailing,8)
                if let count=wing.count {Text(tr(count)).font(.small).foregroundStyle(Color.quiet).padding(.trailing,12)}
                Button {leave()} label: {Label(tr("All cultures","Alle Kulturen"),systemImage:"square.grid.3x2")}.buttonStyle(.tv).accessibilityIdentifier("gates")
                Spacer()
                MusicButton(tr:tr)
            }.padding(.horizontal,90).focusSection()
            Halls(wing:wing,tr:tr,beside:(wing.next ?? []).enumerated().compactMap { i,id in
                data.views.first { $0.id==id }.map { one in (one.tab,i==0 ? "arrow.left":"arrow.right",{ last=id;open=id }) }
            }).id(wing.id)
                .onExitCommand(perform:last==nil ? nil:{ leave() })
        }else {
            HStack {
                Text(tr(data.title)).font(.story(48))
                Spacer()
                NavigationLink(value:Destination.science(.init())) {Label(tr("Halls of the fields","Säle der Gebiete"),systemImage:"lightbulb")}.buttonStyle(.tv).accessibilityIdentifier("fields")
                MusicButton(tr:tr)
            }.padding(.horizontal,90).focusSection()
            ScrollView {
                VStack(alignment:.leading,spacing:26) {
                    Text(tr("Nobody invented science alone. Babylon counted the nights, India gave us zero, Alexandria measured the Earth, Baghdad translated and tested, and each built on the others. Every culture has a hall of its own here.",
                            "Niemand hat die Wissenschaft allein erfunden. Babylon zählte die Nächte, Indien gab uns die Null, Alexandria vermaß die Erde, Bagdad übersetzte und prüfte, und jeder baute auf den anderen auf. Jede Kultur hat hier einen eigenen Saal."))
                        .font(.system(size:26)).lineSpacing(4).foregroundStyle(Color.quiet).frame(maxWidth:1400,alignment:.leading).fixedSize(horizontal:false,vertical:true)
                    LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:24),count:5),spacing:28) {
                        ForEach(data.views) { one in
                            Button {last=one.id;open=one.id} label: {gate(one)}.buttonStyle(CoverButton()).focused($focused,equals:one.id)
                                .accessibilityLabel(tr(one.tab)+", "+tr(one.count ?? [""])).accessibilityIdentifier("gate "+one.id)
                        }
                    }.focusSection()
                }.padding(.horizontal,90).padding(.top,10).padding(.bottom,70)
            }
            .task {
                guard let last else {return}
                try? await Task.sleep(for:.milliseconds(80))
                focused=last
            }
        }
    }
    private func leave() {last=last ?? open;open=""}
    private func gate(_ wing:MuseumData.Wing)->some View {
        let wall=Color(hex:wing.wall ?? "#53655c")
        return VStack(spacing:8) {
            if let frieze=wing.frieze {Frieze(file:frieze).padding(.top,12)}
            ZStack {
                UnevenRoundedRectangle(topLeadingRadius:100,topTrailingRadius:100).fill(.black.opacity(0.24))
                if let picture=wing.picture {DrawingImage(file:picture,size:480,ground:.clear).padding(18).shadow(color:.black.opacity(0.4),radius:8,y:5)}
            }.frame(width:210,height:200)
            Text(tr(wing.tab)).font(.system(size:25,weight:.semibold)).lineLimit(1).minimumScaleFactor(0.7).padding(.horizontal,14)
            if let count=wing.count {Text(tr(count)).font(.system(size:19)).opacity(0.85).padding(.bottom,16)}
        }.foregroundStyle(.white).frame(maxWidth:.infinity).background(LinearGradient(colors:[wall.mix(with:.white,by:0.06),wall.mix(with:.black,by:0.22)],startPoint:.top,endPoint:.bottom))
    }
}

/// The ways on from a hall, each with a line about where it leads.
private struct Doors: View {
    let doors:[MuseumData.Link]
    let tr:Lang
    var body: some View {
        LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:18,alignment:.topLeading),count:3),alignment:.leading,spacing:18) {
            ForEach(doors.indices,id:\.self) { i in
                if let page=doors[i].page {
                    NavigationLink(value:page) {
                        VStack(alignment:.leading,spacing:4) {
                            Label(tr(doors[i].name),systemImage:doors[i].icon).font(.system(size:24,weight:.semibold)).lineLimit(1).minimumScaleFactor(0.8)
                            if let note=doors[i].note {Text(tr(note)).font(.system(size:19)).opacity(0.85).lineLimit(2,reservesSpace:true).multilineTextAlignment(.leading)}
                        }.padding(12).frame(maxWidth:.infinity,alignment:.leading).background(.black.opacity(0.2),in:RoundedRectangle(cornerRadius:12))
                    }.buttonStyle(ExhibitButton()).accessibilityIdentifier("door \(i+1)")
                }
            }
        }.focusSection()
    }
}

/// The battles of a war as a line of dots, light for the Allies and gold for Napoleon. Each leads to its place on the map or its table.
private struct Course: View {
    let battles:[MuseumData.Fight]
    let tr:Lang
    var body: some View {
        VStack(alignment:.leading,spacing:14) {
            ScrollView(.horizontal) {
                HStack(spacing:0) {
                    ForEach(battles.indices,id:\.self) { i in
                        let b=battles[i]
                        NavigationLink(value:MuseumData.page(b.go)) {
                            VStack(spacing:6) {
                                dot(b.his)
                                Text(tr(b.when)).font(.system(size:19)).opacity(0.85)
                                Text(b.name).font(.system(size:22,weight:.semibold))
                            }.lineLimit(1).fixedSize().frame(minWidth:132)
                        }
                        .buttonStyle(ExhibitButton())
                        // The line runs behind the dots from the first to the last.
                        .background(alignment:.top) {
                            HStack(spacing:0) {
                                Rectangle().opacity(i==0 ? 0:0.4)
                                Rectangle().opacity(i==battles.count-1 ? 0:0.4)
                            }.frame(height:3).padding(.top,20)
                        }
                        .accessibilityLabel(tr(b.when)+", "+b.name+", "+won(b.his)).accessibilityIdentifier("fight \(i+1)")
                    }
                }.padding(.horizontal,90).padding(.vertical,12)
            }.scrollIndicators(.hidden).scrollClipDisabled().padding(.vertical,-12).focusSection()
            HStack(spacing:34) {
                ForEach([true,false],id:\.self) { his in HStack(spacing:10) {dot(his);Text(won(his))} }
            }.font(.system(size:20)).padding(.horizontal,90).accessibilityHidden(true)
        }
    }
    private func won(_ his:Bool)->String {his ? tr("Napoleon wins","Napoleon siegt"):tr("The Allies win","Die Verbündeten siegen")}
    private func dot(_ his:Bool)->some View {Circle().fill(his ? Color(hex:"#d9a93a"):.white).strokeBorder(Color(hex:"#26241f"),lineWidth:3).frame(width:22,height:22)}
}
struct Exhibit: View {
    let item:MuseumData.Item
    let row:Int
    let tr:Lang
    /// Pictures of any shape take about the same area, and no figure is much taller than its neighbours.
    static func height(_ item:MuseumData.Item,_ row:Int)->Double {
        if let high=item.high {return high}
        let ratio=item.ratio ?? 0.7
        if item.go[0]=="castle" {return row==0 ? 264:300}
        return switch row {
        case 0: min(330,270/ratio.squareRoot())
        case 1: ["battle","animal","city"].contains(item.go[0]) ? 250:item.go[0]=="order" ? 330:ratio<0.5 ? 320:min(270,215/ratio.squareRoot())
        case 2: 170
        default: 0
        }
    }
    /// The height of a whole row with frames and names. A lazy row would take that of its first piece, and taller ones would cover the text above.
    static func shelf(_ items:[MuseumData.Item],_ row:Int)->CGFloat? {
        row==3 ? nil:(items.map { height($0,row)+(row==0 ? ($0.frame=="scroll" ? 68:$0.frame=="mat" ? 58:$0.frame==nil ? 0:32):row==1 ? 46:0) }.max() ?? 0)+(row==0 && items.first?.go[0]=="castle" ? 285:175)
    }
    var body: some View {
        let told=["battle","astronomer","writer"].contains(item.go[0]),ratio=item.ratio ?? 0.7,figure=item.go[0]=="order",animal=item.go[0]=="animal",part=row==0 && item.go[0]=="castle"
        let high=Self.height(item,row),wide=max(row==3 ? 260:200,min(item.go[0]=="battle" ? 680:480,high*ratio+(item.frame==nil ? 0:36)))
        VStack(spacing:0) {
            if row != 3 {
                if let sheet=item.sheet,let piece=SlaveTradePiece.all.first(where:{ $0.id==sheet }) {
                    FigureSheet(piece:piece,tr:tr,small:true).padding(16).frame(width:high*ratio,height:high,alignment:.topLeading).clipped()
                        .foregroundStyle(Color(hex:"#22252a")).background {PaperDrawing.paper.shadow(color:.black.opacity(0.4),radius:8,y:6)}
                }else if let picture=item.picture {
                    HallFrame(frame:item.frame) {DrawingImage(file:picture,size:640,ground:.clear).frame(width:high*ratio,height:high)}
                }else {
                    Text(tr(item.name).prefix(1)).font(.story(110)).foregroundStyle(.white.opacity(0.55)).frame(width:row==0 ? high*ratio:170,height:row==0 ? high:230).background(.white.opacity(0.08),in:UnevenRoundedRectangle(topLeadingRadius:85,topTrailingRadius:85))
                }
                if row==1 {
                    // The plinth, or the floor below the feet of a figure
                    Rectangle().fill(LinearGradient(colors:[Color(hex:"#e6e0d3"),Color(hex:"#b9b1a0")],startPoint:.top,endPoint:.bottom)).frame(width:animal || ["battle","castle","city","model"].contains(item.go[0]) ? high*ratio*0.92:figure ? 190:150,height:figure || animal || ["castle","city"].contains(item.go[0]) ? 14:46)
                }
            }
            VStack(spacing:3) {
                Text(tr(item.name)).font(.system(size:22,weight:.semibold)).lineLimit(2)
                ForEach(item.lines.indices,id:\.self) { Text(tr(item.lines[$0])).font(.system(size:18)).opacity(0.85).lineLimit(part && $0==0 ? 7:told && $0==item.lines.count-1 ? 3:2,reservesSpace:part ? $0==0:told && $0==item.lines.count-1) }
            }.multilineTextAlignment(.center).minimumScaleFactor(0.85).padding(.top,14).padding(.horizontal,8).padding(.bottom,10).frame(width:max(wide,230)).frame(minHeight:row==3 ? 76:112,alignment:.top)
        }
    }
}
struct ExhibitButton: ButtonStyle {
    func makeBody(configuration:Configuration)->some View {Face(configuration:configuration)}
    private struct Face: View {
        let configuration:Configuration
        @Environment(\.isFocused) private var focused
        var body: some View {
            configuration.label.padding(10)
                .background {RoundedRectangle(cornerRadius:16).fill(.white.opacity(focused ? 0.16:0)).strokeBorder(.white.opacity(focused ? 0.95:0),lineWidth:4)}
                .scaleEffect(configuration.isPressed ? 0.99:focused ? 1.05:1)
                .animation(.easeOut(duration:0.15),value:focused)
        }
    }
}

/// Three patterns of a monastery. The room that has the focus is marked in the plan and told.
private struct MonasteryPlans: View {
    let models:[MuseumData.Pattern]
    let tr:Lang
    @State private var chosen=0
    @State private var room=0
    @FocusState private var focused:Int?
    private static let fills=["h":"#7fb0b3","o":"#a9bd83","A":"#cfd6a4","x":"#a88a62","t":"#b04a33","f":"#77675a"]
    private static func rank(_ kind:String)->Int {kind=="t" ? 0:kind=="o" ? 2:1}
    var body: some View {
        if models.indices.contains(chosen) {
            let model=models[chosen],numbered=model.rooms.indices.filter { model.rooms[$0].name != nil }.sorted { (Self.rank(model.rooms[$0].kind),$0)<(Self.rank(model.rooms[$1].kind),$1) }
            VStack(alignment:.leading,spacing:20) {
                Text(tr("Three patterns, drawn for this museum. No house looked exactly like this.","Drei Muster, für dieses Museum gezeichnet. Kein Haus sah genau so aus.")).font(.system(size:25)).foregroundStyle(Color.quiet)
                HStack(spacing:14) {
                    ForEach(models.indices,id:\.self) { i in Button(tr(models[i].name)) {chosen=i;room=0}.buttonStyle(.tv(on:i==chosen)).accessibilityIdentifier("pattern "+models[i].id) }
                }.focusSection()
                HStack(alignment:.top,spacing:44) {
                    VStack(alignment:.leading,spacing:16) {
                        Canvas { ctx,size in draw(&ctx,size.width/400,model,numbered) }.frame(width:900,height:675).clipShape(RoundedRectangle(cornerRadius:14)).accessibilityHidden(true)
                    }
                    ScrollView {
                        VStack(alignment:.leading,spacing:8) {
                            Text(tr(model.about)).font(.system(size:22)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true).padding(.bottom,10)
                            ForEach(numbered.indices,id:\.self) { i in
                                let one=model.rooms[numbered[i]]
                                Button {room=i} label: {
                                    VStack(alignment:.leading,spacing:6) {
                                        HStack(spacing:14) {Text("\(i+1)").monospacedDigit().opacity(0.6).frame(width:34,alignment:.trailing);Text(tr(one.name ?? [""]))}
                                        if i==room,let text=one.text {Text(tr(text)).font(.system(size:21)).opacity(0.9).multilineTextAlignment(.leading).fixedSize(horizontal:false,vertical:true).padding(.leading,48).accessibilityIdentifier("roomText")}
                                    }.frame(maxWidth:.infinity,alignment:.leading)
                                }.buttonStyle(RoomButton()).focused($focused,equals:i).accessibilityIdentifier("room \(i+1)")
                            }
                        }.padding(14)
                    }.padding(-14).focusSection()
                }
            }.padding(.horizontal,90).frame(maxWidth:.infinity,alignment:.leading)
            .onChange(of:focused) {_,now in if let now {room=now}}
        }
    }
    private func draw(_ ctx:inout GraphicsContext,_ scale:Double,_ model:MuseumData.Pattern,_ numbered:[Int]) {
        ctx.scaleBy(x:scale,y:scale)
        ctx.fill(Path(CGRect(x:0,y:0,width:400,height:300)),with:.color(Color(hex:"#dfe3c4")))
        ctx.fill(Path(CGPath.svg(model.path)),with:.color(Color(hex:"#efe5c8")))
        let picked=numbered.indices.contains(room) ? numbered[room]:-1
        for (i,one) in model.rooms.enumerated() {
            let path=Path(CGPath.svg(one.path))
            ctx.fill(path,with:.color(Color(hex:Self.fills[one.kind] ?? "#a88a62")),style:FillStyle(eoFill:true))
            ctx.stroke(path,with:.color(i==picked ? .accent:.black.opacity(0.35)),lineWidth:i==picked ? 3:0.7)
        }
        for (n,i) in numbered.enumerated() {
            guard let place=model.rooms[i].at,place.count>1 else {continue}
            let at=CGPoint(x:place[0],y:place[1]),on=i==picked
            ctx.fill(Path(ellipseIn:CGRect(x:at.x-7,y:at.y-7,width:14,height:14)),with:.color(on ? Color(hex:"#116654"):.white))
            ctx.draw(Text("\(n+1)").font(.system(size:8,weight:.bold)).foregroundStyle(on ? .white:.black),at:at)
        }
        ctx.stroke(Path(CGPath.svg("M22 34V18M17 24L22 17L27 24")),with:.color(.black.opacity(0.7)),lineWidth:1.4)
    }
}
private struct RoomButton: ButtonStyle {
    func makeBody(configuration:Configuration)->some View {Face(configuration:configuration)}
    private struct Face: View {
        let configuration:Configuration
        @Environment(\.isFocused) private var focused
        var body: some View {
            configuration.label.font(.system(size:24,weight:.medium)).foregroundStyle(focused ? .white:Color.ink).padding(.horizontal,16).padding(.vertical,10)
                .background(focused ? Color.accent:.clear,in:RoundedRectangle(cornerRadius:12))
        }
    }
}

/// The day of monks and nuns by the hour. Left and right move the clock.
private struct MonasteryDay: View {
    let data:MuseumData
    let tr:Lang
    @State private var now=9.0
    var body: some View {
        let days=data.days ?? [],hours=data.hours ?? [],night=now<6 || now>=19
        ScrollView {
            VStack(alignment:.leading,spacing:24) {
                Text(tr("Move the clock and see what monks and nuns were doing. Bells divided the day, and hours were counted from sunrise, so all times are approximate and differed from house to house.","Bewegen Sie die Uhr und sehen Sie, was Mönche und Nonnen gerade taten. Glocken teilten den Tag, und man zählte die Stunden ab Sonnenaufgang. Alle Zeiten sind daher ungefähr und waren von Haus zu Haus verschieden.")).font(.system(size:24)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)
                VStack(alignment:.leading,spacing:18) {
                    Button {now=(now+1).truncatingRemainder(dividingBy:24)} label: {
                        HStack(spacing:24) {
                            Image(systemName:"chevron.left")
                            Text(clock).font(.story(46)).monospacedDigit().frame(width:150)
                            bar(share:now/24)
                            Image(systemName:"chevron.right")
                        }.frame(maxWidth:.infinity,minHeight:64)
                    }.buttonStyle(.tv).onMoveCommand { way in
                        if way == .left {now=max(0,now-0.25)} else if way == .right {now=min(23.75,now+0.25)}
                    }.accessibilityLabel(tr("Time of day","Uhrzeit")).accessibilityValue(clock).accessibilityIdentifier("dayClock")
                    ForEach(days.indices,id:\.self) { i in
                        let day=days[i],part=day.parts.last { $0.from<=now } ?? day.parts[0],hour=hours.first { $0.id==part.kind }
                        HStack(alignment:.center,spacing:30) {
                            DrawingImage(file:part.picture,size:400,ground:.clear).frame(width:90,height:178).opacity(part.kind=="s" ? 0.45:1)
                            VStack(alignment:.leading,spacing:8) {
                                HStack(alignment:.firstTextBaseline,spacing:18) {Text(tr(day.name)).font(.story(30));Text(tr(day.about)+".").font(.system(size:20)).opacity(0.75)}
                                HStack(spacing:14) {
                                    Text(tr(hour?.name ?? [""])).font(.system(size:20,weight:.semibold)).foregroundStyle(.white).padding(.horizontal,14).padding(.vertical,5).background(Color(hex:hour?.tone ?? "#666666"),in:Capsule())
                                    Text(tr(part.what)).font(.system(size:25)).accessibilityIdentifier("dayPart \(i)")
                                }
                                GeometryReader { room in
                                    ForEach(day.parts.indices,id:\.self) { k in
                                        let to=k+1<day.parts.count ? day.parts[k+1].from:24
                                        Rectangle().fill(Color(hex:hours.first { $0.id==day.parts[k].kind }?.tone ?? "#666666")).frame(width:(to-day.parts[k].from)/24*room.size.width).offset(x:day.parts[k].from/24*room.size.width)
                                    }
                                    Rectangle().fill(.white).frame(width:5,height:40).shadow(radius:3).offset(x:now/24*room.size.width-2,y:-7)
                                }.frame(height:26)
                            }
                        }.accessibilityElement(children:.contain)
                    }
                    HStack(spacing:26) {ForEach(hours) { hour in HStack(spacing:8) {Circle().fill(Color(hex:hour.tone)).frame(width:16,height:16);Text(tr(hour.name)).font(.system(size:20))} }}
                }.padding(30).foregroundStyle(night ? .white:Color.ink).background(night ? Color(hex:"#1f2b3f"):Color(hex:"#f4ecd8"),in:RoundedRectangle(cornerRadius:22)).animation(.easeInOut(duration:0.4),value:night)
                Text(tr("Who did what","Wer was tat")).font(.story(36))
                let offices=data.offices ?? []
                LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:16,alignment:.top),count:2),alignment:.leading,spacing:6) {
                    ForEach(offices.indices,id:\.self) { i in Reading {Text(tr(offices[i].name)).font(.system(size:26,weight:.semibold));Text(tr(offices[i].text)).foregroundStyle(Color.quiet)} }
                }.padding(.horizontal,-16)
                Text(tr("After the Rule of Benedict, F. A. Gasquet, English Monastic Life (1904), and the Catholic Encyclopedia (1908).","Nach der Regel Benedikts, F. A. Gasquet, English Monastic Life (1904), und der Catholic Encyclopedia (1908).")).font(.system(size:19)).foregroundStyle(Color.quiet)
            }.padding(.horizontal,90).padding(.top,10).padding(.bottom,60)
        }.focusSection()
    }
    private var clock:String {String(format:"%d:%02d",Int(now),Int((now*60).rounded())%60)}
    private func bar(share:Double)->some View {
        GeometryReader { room in
            Capsule().fill(.primary.opacity(0.18)).frame(height:10).frame(maxHeight:.infinity)
            Capsule().fill(.primary).frame(width:max(10,share*room.size.width),height:10).frame(maxHeight:.infinity)
        }.frame(height:30)
    }
}
