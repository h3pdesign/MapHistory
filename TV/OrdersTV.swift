import SwiftUI

/// What the overview of the Christian orders opens with: "cards", "tree" or "ways", or the page of one order.
struct OrdersStart: Hashable {
    var view="cards"
    var order:String?
}

/// The Christian orders, packed by scripts/tv-collections.mjs from public/orders and src/ordersOverview.js.
struct OrdersData: Decodable, Sendable {
    struct Named:Decodable,Sendable,Identifiable {let id:String;let name:[String];let about:[String]?}
    struct Family:Decodable,Sendable,Identifiable {let id,tone:String;let name,text:[String]}
    /// A line of the family tree: a family, or an order and how deep it stands below the one it grew from.
    struct Row:Decodable,Sendable {let family:String?;let order,depth:Int?}
    struct Older:Decodable,Sendable {let order:Int;let model:Bool}
    struct Land:Decodable,Sendable {let name:[String];let n:Int}
    struct House:Decodable,Sendable {let first:Int;let last:Int?;let at:[Double];let name:[String]}
    struct Order:Decodable,Sendable,Identifiable {
        let id,family,tone:String
        let name,text,founder:[String]
        let year,houses:Int
        let centre:String?
        let older:[Older]
        /// The last year and what is known of it: 0 still there, 1 the year, 2 the century, 3 its old form was lost at some time.
        let end,sort:Int
        let rule,who:String
        let ways:[String]
        let figure:Bool?
        let look,size:[String]?
        let sources:[String]
        /// Houses founded in each century.
        let centuries:[[Int]]
        let places:[Land]
        let best:[House]

        // The Eastern churches have no year of foundation, only a time from which their monasteries are known.
        private var early:Bool {["E","O"].contains(family) && year<=500}
        func until(_ tr:Lang)->String {
            sort==1 ? String(end):sort==2 ? tr("\(end/100+1)th century","\(end/100+1). Jahrhundert"):""
        }
        func span(_ tr:Lang)->String {
            let from=(early ? tr("c. ","um "):"")+String(year)
            return sort==0 ? tr("\(from) to today","\(from) bis heute"):sort==3 ? tr("from \(from)","ab \(from)"):from+"–"+until(tr)
        }
    }
    let total:Int
    let rules,lives,members:[Named]
    /// The orders of the table.
    let main:[String]
    let families:[Family]
    let rows:[Row]
    let orders:[Order]
    static let shared:OrdersData?=CollectionFiles.read("orders/overview")
    /// The region of the monasteries.
    static let area="ú"
    func family(_ id:String)->Family? {families.first { $0.id==id }}
    func rule(_ o:Order)->Named? {rules.first { $0.id==o.rule }}
    func doing(_ o:Order,_ tr:Lang)->String {o.ways.compactMap { id in lives.first { $0.id==id }.map { tr($0.name) } }.joined(separator:", ")}
}

@MainActor @Observable final class OrderBook {
    let data:OrdersData
    /// All orders in the order of the family tree.
    let listed:[Int]
    var view="cards"
    var rule=""
    var life=""
    var alive=false
    private(set) var open:Int?
    private(set) var last:Int?
    private var trail:[Int]=[]
    init(_ data:OrdersData,_ start:OrdersStart) {
        self.data=data
        listed=data.rows.compactMap(\.order)
        view=start.view
        open=start.order.flatMap { id in data.orders.firstIndex { $0.id==id } }
        last=open
    }
    func fits(_ k:Int)->Bool {
        let o=data.orders[k]
        return (rule.isEmpty || o.rule==rule) && (life.isEmpty || o.ways.contains(life)) && (!alive || o.sort==0)
    }
    func visit(_ k:Int) {
        if let open {trail.append(open)}
        open=k;last=k
    }
    func step(_ by:Int) {
        if let next=beside(by) {open=next;last=next}
    }
    func beside(_ by:Int)->Int? {
        guard let i=open.flatMap({ listed.firstIndex(of:$0) }),listed.indices.contains(i+by) else {return nil}
        return listed[i+by]
    }
    func back() {open=trail.popLast()}
    func overview() {trail=[];open=nil}
    /// What an order grew from and what grew from it.
    func kin(_ k:Int)->Set<Int> {
        var found:Set<Int>=[k]
        func up(_ i:Int) {for o in data.orders[i].older where found.insert(o.order).inserted {up(o.order)}}
        up(k)
        var next=[k]
        while let i=next.popLast() {
            for j in data.orders.indices where data.orders[j].older.contains(where:{ $0.order==i }) && found.insert(j).inserted {next.append(j)}
        }
        return found
    }
}

/// All Christian orders side by side: as cards with their habits, as a family tree through time, by rule and way of life, and each on a page of its own.
struct OrdersTV: View {
    @State private var book:OrderBook?
    @AppStorage("languageDE") private var de=Lang.preferred
    @FocusState private var focused:String?
    private var tr:Lang {Lang(de:de)}
    private static let views:[(id:String,name:[String])]=[("cards",["Orders","Orden"]),("tree",["Family tree","Stammbaum"]),("ways",["Differences","Unterschiede"])]
    init(start:OrdersStart) {_book=State(initialValue:OrdersData.shared.map { OrderBook($0,start) })}

    var body: some View {
        ZStack {
            if let book {
                let open=book.open != nil
                // Invisible, it takes no focus. Disabled, its buttons would not take it again afterwards.
                overview(book).opacity(open ? 0:1).accessibilityHidden(open)
                if let k=book.open {OrderPage(k:k,book:book,tr:tr)}
            }else {ContentUnavailableView(tr("Overview not available","Übersicht nicht verfügbar"),systemImage:"exclamationmark.triangle")}
        }
        .foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
        .onExitCommand(perform:book?.open != nil ? { book?.back() }:nil)
        .onAppear {Music.shared.set(.init(area:OrdersData.area,from:1050,to:1350))}
        .onChange(of:book?.open) { _,now in
            guard now==nil,let last=book?.last else {return}
            // The card takes the focus once the overview is there again.
            Task {
                try? await Task.sleep(for:.milliseconds(80))
                focused="order "+(book?.data.orders[last].id ?? "")
            }
        }
    }
    private func overview(_ book:OrderBook)->some View {
        @Bindable var book=book
        let data=book.data,shown=book.listed.filter(book.fits).count
        return VStack(alignment:.leading,spacing:18) {
            HStack(alignment:.firstTextBaseline,spacing:24) {
                Text(tr("The Christian orders","Die christlichen Orden")).font(.story(48))
                Text(book.view=="cards" && shown<data.orders.count ? tr("\(shown) of \(data.orders.count) orders","\(shown) von \(data.orders.count) Orden"):
                    tr("\(data.orders.count) orders, \(tr.number(data.total)) houses on the map","\(data.orders.count) Orden, \(tr.number(data.total)) Häuser auf der Karte")).font(.small).foregroundStyle(Color.quiet).monospacedDigit().accessibilityIdentifier("orderCount")
                Spacer()
                NavigationLink(value:Destination.museum("orders")) {Label(tr("Museum","Museum"),systemImage:"building.columns")}.buttonStyle(.tv).accessibilityIdentifier("museum")
                NavigationLink(value:Destination.history(area:OrdersData.area)) {Label(tr("On the map","Auf der Karte"),systemImage:"mappin.and.ellipse")}.buttonStyle(.tv)
                MusicButton(tr:tr)
            }.focusSection()
            HStack(spacing:14) {
                ForEach(Self.views,id:\.id) { view in
                    Button(tr(view.name)) {book.view=view.id}.buttonStyle(.tv(on:book.view==view.id)).accessibilityIdentifier("orders "+view.id)
                }
                Spacer(minLength:20)
                if book.view=="cards" {
                    Choice(title:tr("Rule","Regel"),value:$book.rule,options:[("",tr("Every rule","Alle Regeln"))]+data.rules.map { ($0.id,tr($0.name)) }).frame(width:440)
                    Choice(title:tr("Way of life","Lebensweise"),value:$book.life,options:[("",tr("Every way","Alle"))]+data.lives.map { ($0.id,tr($0.name)) }).frame(width:480)
                    Button(tr("Still exist","Bestehen noch")) {book.alive.toggle()}.buttonStyle(.tv(on:book.alive)).accessibilityIdentifier("orders today")
                }
            }.frame(maxWidth:.infinity,alignment:.leading).focusSection()
            switch book.view {
            case "tree": OrderTree(book:book,tr:tr,focused:$focused)
            case "ways": OrderWays(book:book,tr:tr,focused:$focused)
            default: cards(book)
            }
        }.padding(.horizontal,90).padding(.top,50)
    }
    private func cards(_ book:OrderBook)->some View {
        let data=book.data
        return ScrollView {
            if !book.listed.contains(where:book.fits) {
                Text(tr("No order fits all choices.","Kein Orden passt zu allen Angaben.")).font(.copy).foregroundStyle(Color.quiet).padding(.top,40)
            }
            LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:24,alignment:.top),count:4),alignment:.leading,spacing:24) {
                ForEach(data.families) { family in
                    let own=book.listed.filter { data.orders[$0].family==family.id && book.fits($0) }
                    if !own.isEmpty {
                        SwiftUI.Section {
                            ForEach(own,id:\.self) { k in
                                Button {book.visit(k)} label: {OrderCard(order:data.orders[k],data:data,tr:tr)}
                                    .buttonStyle(CoverButton()).focused($focused,equals:"order "+data.orders[k].id)
                                    .accessibilityLabel(tr(data.orders[k].name)+", "+data.orders[k].span(tr)).accessibilityIdentifier("order "+data.orders[k].id)
                            }
                        } header: {
                            VStack(alignment:.leading,spacing:8) {
                                HStack(spacing:16) {
                                    OrderSign(family:family.id,tone:family.tone,size:44)
                                    Text(tr(family.name)).font(.story(34)).accessibilityAddTraits(.isHeader)
                                    let houses=tr.number(data.orders.reduce(0) { $0+($1.family==family.id ? $1.houses:0) })
                                    Text(tr("\(houses) houses","\(houses) Häuser")).font(.small).foregroundStyle(Color.quiet)
                                }
                                Text(tr(family.text)).font(.system(size:24)).foregroundStyle(Color.quiet).frame(maxWidth:1300,alignment:.leading)
                            }.padding(.top,20)
                        }
                    }
                }
            }.padding(.horizontal,90).padding(.top,6).padding(.bottom,60)
        }.padding(.horizontal,-90).focusSection()
    }
}

/// The sign of a family in the colour of an order, as on the map.
private struct OrderSign: View {
    let family,tone:String
    let size:Double
    var body: some View {
        DrawingImage(file:"orders/sign-"+family+".png",size:160,ground:Color(hex:tone)).frame(width:size,height:size).clipShape(Circle()).accessibilityHidden(true)
    }
}

/// The habit of an order on its colour, or the sign where none is described.
private struct OrderFigure: View {
    let order:OrdersData.Order
    let high:Double
    var body: some View {
        Color(hex:order.tone).opacity(0.3).overlay {
            if order.figure==true {DrawingImage(file:"orders/"+order.id+".png",size:high>300 ? 900:400,ground:.clear).padding(high*0.05)}
            else {OrderSign(family:order.family,tone:order.tone,size:high*0.36)}
        }.frame(height:high).accessibilityHidden(true)
    }
}

private struct OrderCard: View {
    let order:OrdersData.Order
    let data:OrdersData
    let tr:Lang
    var body: some View {
        HStack(spacing:0) {
            OrderFigure(order:order,high:216).frame(width:126)
            VStack(alignment:.leading,spacing:6) {
                Text(tr(order.name)).font(.system(size:24,weight:.semibold)).lineLimit(2).minimumScaleFactor(0.75)
                Text(order.span(tr)).font(.system(size:20,weight:.semibold)).foregroundStyle(Color(hex:order.tone))
                Text(tr("Rule: ","Regel: ")+tr(data.rule(order)?.name ?? [""])).font(.system(size:19)).foregroundStyle(Color.quiet).lineLimit(2)
                Text(data.doing(order,tr)).font(.system(size:19)).foregroundStyle(Color.quiet).lineLimit(2)
            }.multilineTextAlignment(.leading).padding(.horizontal,18).frame(maxWidth:.infinity,alignment:.leading)
        }
    }
}

/// A bar for each order from its foundation to its end. Lines lead down from an older order in the year of the new one.
private struct OrderTree: View {
    let book:OrderBook
    let tr:Lang
    var focused:FocusState<String?>.Binding
    private static let first=270.0,last=2026.0,names=460.0,row=44.0,years=[400,600,800,1000,1200,1400,1600,1800,2000]
    private static func at(_ year:Int)->Double {(Double(year)-first)/(last-first)}

    var body: some View {
        let data=book.data,most=log(1+Double(data.orders.map(\.houses).max() ?? 1))
        let chosen=focused.wrappedValue.flatMap { id in data.orders.firstIndex { "order "+$0.id==id } },kin=chosen.map(book.kin)
        VStack(alignment:.leading,spacing:12) {
            Text(tr("Each bar runs from the foundation of an order to its end. The more houses on the map, the thicker it is. A line leads down from an older order to one that grew from it, a dotted line to one that took it as a model.","Jeder Balken reicht von der Gründung eines Ordens bis zu seinem Ende. Je mehr Häuser die Karte zeigt, desto dicker ist er. Eine Linie führt von einem älteren Orden hinab zu dem, der aus ihm hervorging, eine gepunktete zu einem, der ihn zum Vorbild nahm."))
                .font(.system(size:22)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)
            GeometryReader { room in
                ForEach(Self.years,id:\.self) { year in
                    Text(String(year)).font(.system(size:19)).monospacedDigit().foregroundStyle(Color.quiet).fixedSize()
                        .position(x:Self.names+(room.size.width-Self.names)*Self.at(year),y:12)
                }
            }.frame(height:24).accessibilityHidden(true)
            ScrollView {
                VStack(spacing:0) {
                    ForEach(data.rows.indices,id:\.self) { i in
                        let row=data.rows[i]
                        if let k=row.order {line(k,row.depth ?? 0,most,dim:kin.map { !$0.contains(k) } ?? false)}
                        else if let family=row.family.flatMap(data.family) {
                            HStack(spacing:12) {
                                OrderSign(family:family.id,tone:family.tone,size:32)
                                Text(tr(family.name)).font(.system(size:22,weight:.bold)).fixedSize().accessibilityAddTraits(.isHeader)
                                Spacer()
                            }.frame(height:Self.row)
                        }
                    }
                }
                .background {Canvas { ctx,size in lines(ctx,size,kin) }.accessibilityHidden(true)}
                .padding(.bottom,70)
            }.focusSection()
        }
    }
    private func line(_ k:Int,_ depth:Int,_ most:Double,dim:Bool)->some View {
        let o=book.data.orders[k]
        return Button {book.visit(k)} label: {
            TreeLine(name:tr(o.name),indent:44+Double(min(depth,3))*24,names:Self.names,from:Self.at(o.year),to:Self.at(o.end==0 ? Int(Self.last):o.end),
                     thick:7+16*log(1+Double(o.houses))/most,tone:Color(hex:o.tone),fades:o.sort==3 ? 0.35:o.sort==2 ? 0.9:1).opacity(dim ? 0.32:1)
        }
        .buttonStyle(TreeButton()).frame(height:Self.row).focused(focused,equals:"order "+o.id)
        .accessibilityLabel("\(tr(o.name)), \(o.span(tr)), "+tr("\(tr.number(o.houses)) houses","\(tr.number(o.houses)) Häuser")).accessibilityIdentifier("tree "+o.id)
    }
    private func lines(_ ctx:GraphicsContext,_ size:CGSize,_ kin:Set<Int>?) {
        let rows=book.data.rows,wide=size.width-Self.names
        for year in Self.years {
            let x=Self.names+wide*Self.at(year)
            ctx.stroke(Path { $0.move(to:CGPoint(x:x,y:0));$0.addLine(to:CGPoint(x:x,y:size.height)) },with:.color(.hairline),lineWidth:1.5)
        }
        var place:[Int:Int]=[:]
        for (i,row) in rows.enumerated() {if let k=row.order {place[k]=i}}
        for (k,order) in book.data.orders.enumerated() {
            for older in order.older {
                guard let a=place[older.order],let b=place[k] else {continue}
                let x=Self.names+wide*Self.at(order.year),near=kin.map { $0.contains(k) && $0.contains(older.order) }
                var c=ctx
                c.opacity=near==true ? 1:near==false ? 0.08:older.model ? 0.55:0.75
                c.stroke(Path { $0.move(to:CGPoint(x:x,y:(Double(a)+0.5)*Self.row));$0.addLine(to:CGPoint(x:x,y:(Double(b)+0.5)*Self.row)) },
                         with:.color(Color(hex:book.data.orders[older.order].tone)),style:StrokeStyle(lineWidth:near==true ? 4:2.5,lineCap:.round,dash:older.model ? [2,7]:[]))
            }
        }
    }
}
private struct TreeLine: View {
    let name:String
    let indent,names,from,to,thick:Double
    let tone:Color
    /// How far along the bar its colour begins to fade, because its end is not known.
    let fades:Double
    var body: some View {
        HStack(spacing:0) {
            Text(name).font(.system(size:22)).lineLimit(1).minimumScaleFactor(0.7).padding(.leading,indent).padding(.trailing,14).frame(width:names,alignment:.leading)
            GeometryReader { room in
                Capsule().fill(LinearGradient(stops:[.init(color:tone,location:0),.init(color:tone,location:fades),.init(color:tone.opacity(fades<1 ? 0:1),location:1)],startPoint:.leading,endPoint:.trailing))
                    .frame(width:max(8,(to-from)*room.size.width),height:thick).offset(x:from*room.size.width,y:(room.size.height-thick)/2)
            }
        }
    }
}
private struct TreeButton: ButtonStyle {
    func makeBody(configuration:Configuration)->some View {Face(configuration:configuration)}
    private struct Face: View {
        let configuration:Configuration
        @Environment(\.isFocused) private var focused
        var body: some View {
            configuration.label.foregroundStyle(Color.ink).background(Color.accent.opacity(focused ? 0.16:0),in:RoundedRectangle(cornerRadius:9))
                .overlay {RoundedRectangle(cornerRadius:9).strokeBorder(Color.accent.opacity(focused ? 1:0),lineWidth:3)}
        }
    }
}

/// All orders by rule and main task, then the best known ones in a table.
private struct OrderWays: View {
    let book:OrderBook
    let tr:Lang
    var focused:FocusState<String?>.Binding
    var body: some View {
        let data=book.data,near=focused.wrappedValue.flatMap { id in data.orders.first { "order "+$0.id==id } }
        ScrollView {
            VStack(alignment:.leading,spacing:16) {
                HStack(alignment:.firstTextBaseline,spacing:24) {
                    Text(tr("Rule and main task","Regel und wichtigste Aufgabe")).font(.story(34)).accessibilityAddTraits(.isHeader)
                    Text(near.map { tr($0.name)+", "+$0.span(tr) } ?? tr("Every order stands once, by the rule it follows and the task that comes first.","Jeder Orden steht einmal, nach seiner Regel und der Aufgabe, die an erster Stelle steht."))
                        .font(.system(size:24,weight:near==nil ? .regular:.semibold)).foregroundStyle(near==nil ? Color.quiet:Color.accent).lineLimit(1)
                }
                Grid(alignment:.topLeading,horizontalSpacing:14,verticalSpacing:0) {
                    GridRow {
                        Text(tr("Rule","Regel"))
                        ForEach(data.lives) {Text(tr($0.name)).fixedSize(horizontal:false,vertical:true)}
                    }.font(.system(size:20,weight:.semibold)).foregroundStyle(Color.quiet).padding(.bottom,10)
                    ForEach(data.rules) { rule in
                        Rectangle().fill(Color.hairline).frame(height:1.5).gridCellColumns(data.lives.count+1)
                        GridRow {
                            VStack(alignment:.leading,spacing:4) {
                                Text(tr(rule.name)).font(.system(size:23,weight:.semibold))
                                Text(tr(rule.about ?? [""])).font(.system(size:19)).foregroundStyle(Color.quiet)
                            }.frame(width:330,alignment:.leading).fixedSize(horizontal:false,vertical:true)
                            ForEach(data.lives) { life in
                                let own=book.listed.filter { data.orders[$0].rule==rule.id && data.orders[$0].ways.first==life.id }
                                Flow(spacing:8) {
                                    ForEach(own,id:\.self) { k in
                                        let o=data.orders[k]
                                        Button {book.visit(k)} label: {OrderSign(family:o.family,tone:o.tone,size:40)}
                                            .buttonStyle(SignButton()).focused(focused,equals:"order "+o.id).accessibilityLabel(tr(o.name)).accessibilityIdentifier("ways "+o.id)
                                    }
                                }.frame(maxWidth:.infinity,alignment:.leading)
                            }
                        }.padding(.vertical,14)
                    }
                }.focusSection()
                Text(tr("The best known orders compared","Die bekanntesten Orden im Vergleich")).font(.story(34)).padding(.top,30).accessibilityAddTraits(.isHeader)
                ForEach(data.main,id:\.self) { id in
                    if let k=data.orders.firstIndex(where:{ $0.id==id }) {
                        let o=data.orders[k]
                        Button {book.visit(k)} label: {compared(o)}.buttonStyle(CoverButton()).accessibilityLabel(tr(o.name)+", "+o.span(tr)).accessibilityIdentifier("compared "+id)
                    }
                }
            }.padding(.horizontal,90).padding(.bottom,70)
        }.padding(.horizontal,-90)
    }
    private func compared(_ o:OrdersData.Order)->some View {
        HStack(alignment:.center,spacing:24) {
            OrderFigure(order:o,high:150).frame(width:100)
            VStack(alignment:.leading,spacing:4) {
                Text(tr(o.name)).font(.system(size:26,weight:.semibold))
                Text(o.span(tr)).font(.system(size:21)).foregroundStyle(Color(hex:o.tone))
            }.frame(width:310,alignment:.leading)
            cell(tr("Rule","Regel"),tr(book.data.rule(o)?.name ?? ["–"])+" · "+book.data.doing(o,tr)).frame(width:400,alignment:.leading)
            cell(tr("Habit","Ordenskleid"),o.look.map { tr($0) } ?? "–").frame(maxWidth:.infinity,alignment:.leading)
            cell(tr("At its height","Zur Blütezeit"),o.size.map { tr($0) } ?? "–").frame(width:280,alignment:.leading)
            cell(tr("On the map","Auf der Karte"),tr.number(o.houses)).frame(width:150,alignment:.leading)
        }.padding(.trailing,20)
    }
    private func cell(_ title:String,_ text:String)->some View {
        VStack(alignment:.leading,spacing:4) {
            Text(title).font(.system(size:18)).foregroundStyle(Color.quiet)
            Text(text).font(.system(size:21)).lineLimit(4).minimumScaleFactor(0.85).multilineTextAlignment(.leading)
        }
    }
}
private struct SignButton: ButtonStyle {
    func makeBody(configuration:Configuration)->some View {Face(configuration:configuration)}
    private struct Face: View {
        let configuration:Configuration
        @Environment(\.isFocused) private var focused
        var body: some View {
            configuration.label.padding(5).overlay {Circle().strokeBorder(Color.accent.opacity(focused ? 1:0),lineWidth:4)}.scaleEffect(focused ? 1.25:1).animation(.easeOut(duration:0.15),value:focused).zIndex(focused ? 1:0)
        }
    }
}

/// One order: habit, history, facts and where its houses stand.
private struct OrderPage: View {
    let k:Int
    let book:OrderBook
    let tr:Lang
    @FocusState private var map:Bool
    private var data:OrdersData {book.data}
    private var order:OrdersData.Order {data.orders[k]}

    var body: some View {
        VStack(alignment:.leading,spacing:30) {
            HStack(spacing:24) {
                Button {book.overview()} label: {Label(tr("All orders","Alle Orden"),systemImage:"square.grid.2x2")}.buttonStyle(.tv).accessibilityIdentifier("ordersOverview")
                Spacer()
                Button {book.step(-1)} label: {Label(book.beside(-1).map { tr(data.orders[$0].name) } ?? tr("Previous","Zurück"),systemImage:"chevron.left")}.buttonStyle(.tv).disabled(book.beside(-1)==nil)
                Button {book.step(1)} label: {Label(book.beside(1).map { tr(data.orders[$0].name) } ?? tr("Next","Weiter"),systemImage:"chevron.right")}.buttonStyle(.tv).disabled(book.beside(1)==nil).accessibilityIdentifier("nextOrder")
                NavigationLink(value:Destination.history(area:OrdersData.area,look:.init(from:order.year,to:2026,order:order.name[0]))) {Label(tr("Show on the map","Auf der Karte zeigen"),systemImage:"mappin.and.ellipse")}
                    .buttonStyle(.tv(.prominent)).focused($map).accessibilityIdentifier("orderMap")
            }.focusSection()
            HStack(alignment:.top,spacing:60) {
                VStack(alignment:.leading,spacing:14) {
                    OrderFigure(order:order,high:660).clipShape(RoundedRectangle(cornerRadius:20))
                    Text(order.look.map { tr($0)+"." } ?? tr("The sources used here do not describe a habit.","Die benutzten Quellen beschreiben kein Ordenskleid.")).font(.system(size:22)).fixedSize(horizontal:false,vertical:true)
                    if order.figure==true {
                        Text(tr("Drawn for this map after the description, not from a real person.","Für diese Karte nach der Beschreibung gezeichnet, kein wirklicher Mensch.")).font(.system(size:19)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)
                    }
                }.frame(width:480)
                ScrollView {VStack(alignment:.leading,spacing:16) {text}.padding(14).frame(maxWidth:.infinity,alignment:.leading)}.focusSection().id(k)
            }
        }.padding(.horizontal,90).padding(.vertical,50).background(Color.surface)
        .defaultFocus($map,true)
        .onAppear {map=true}
    }
    @ViewBuilder private var text:some View {
        HStack(spacing:14) {
            OrderSign(family:order.family,tone:order.tone,size:40)
            Text(tr(data.family(order.family)?.name ?? [""])).font(.caption24).foregroundStyle(Color(hex:order.tone))
        }
        Text(tr(order.name)).font(.story(46)).fixedSize(horizontal:false,vertical:true).accessibilityIdentifier("orderName")
        Text(order.span(tr)).font(.label)
        Text(tr(order.text)).font(.system(size:28)).lineSpacing(6).fixedSize(horizontal:false,vertical:true)
        Reading {
            fact(tr("Founder","Gründung"),tr(order.founder))
            fact(tr("Rule","Regel"),data.rule(order).map { tr($0.name)+". "+tr($0.about ?? [""])+"." })
            fact(tr("Way of life","Lebensweise"),data.doing(order,tr))
            fact(tr("Members","Mitglieder"),data.members.first { $0.id==order.who }.map { tr($0.name) })
            fact(tr("First centre","Erstes Zentrum"),order.centre)
            fact(tr("At its height","Zur Blütezeit"),order.size.map { tr($0) })
            fact(tr("End","Ende"),order.sort==3 ? tr("Lost its old form. The sources used here give no year.","Verlor seine alte Form. Die benutzten Quellen nennen kein Jahr."):order.until(tr))
        }
        chips(tr("Grew from","Hervorgegangen aus"),order.older.filter { !$0.model }.map(\.order))
        chips(tr("Modelled on","Nach dem Vorbild"),order.older.filter(\.model).map(\.order))
        chips(tr("Grew into","Daraus entstanden"),younger(false))
        chips(tr("Model for","Vorbild für"),younger(true))
        let dated=order.centuries.reduce(0) { $0+$1[1] }
        if dated>=5 {
            Heading(text:tr("Houses founded in each century","Gegründete Häuser nach Jahrhundert"))
            Reading {
                centuries
                Text(tr("\(tr.number(dated)) of \(tr.number(order.houses)) houses on the map have a known year.","Bei \(tr.number(dated)) von \(tr.number(order.houses)) Häusern auf der Karte ist das Jahr bekannt.")
                    + ((order.centuries.first?[0] ?? 99)<(order.year+99)/100 ? tr(" Some are older than the order and joined it later."," Manche sind älter als der Orden und schlossen sich ihm später an."):"")).font(.system(size:20)).foregroundStyle(Color.quiet)
            }
        }
        if order.places.count>1 {
            Heading(text:tr("Where its houses stand on the map","Wo die Häuser auf der Karte stehen"))
            Reading {Text(order.places.map { tr($0.name)+" "+tr.number($0.n) }.joined(separator:" · "))}
        }
        if !order.best.isEmpty {
            Heading(text:tr("Best known houses","Bekannteste Häuser"))
            Flow(spacing:12) {
                ForEach(order.best.indices,id:\.self) { i in
                    let house=order.best[i]
                    NavigationLink(value:Destination.history(area:OrdersData.area,look:.init(from:house.first,to:house.last ?? 2026,at:house.at,order:order.name[0]))) {
                        Label("\(tr(house.name)), \(house.first)",systemImage:"mappin")
                    }.buttonStyle(.tv)
                }
            }.focusSection()
        }
        Heading(text:tr("Sources","Quellen"))
        Reading {ForEach(order.sources,id:\.self) {Text($0)}}
    }
    private func younger(_ model:Bool)->[Int] {data.orders.indices.filter { data.orders[$0].older.contains { $0.order==k && $0.model==model } }}
    @ViewBuilder private func fact(_ label:String,_ value:String?)->some View {
        if let value,!value.isEmpty {
            HStack(alignment:.firstTextBaseline,spacing:16) {
                Text(label).foregroundStyle(Color.quiet).frame(width:210,alignment:.leading)
                Text(value).frame(maxWidth:.infinity,alignment:.leading)
            }.accessibilityElement(children:.combine)
        }
    }
    @ViewBuilder private func chips(_ title:String,_ list:[Int])->some View {
        if !list.isEmpty {
            Heading(text:title)
            Flow(spacing:12) {
                ForEach(list,id:\.self) { i in
                    let o=data.orders[i]
                    Button {book.visit(i)} label: {HStack(spacing:12) {OrderSign(family:o.family,tone:o.tone,size:36);Text(tr(o.name))}}.buttonStyle(.tv).accessibilityIdentifier("kin "+o.id)
                }
            }.focusSection()
        }
    }
    private var centuries:some View {
        let many=Dictionary(uniqueKeysWithValues:order.centuries.map { ($0[0],$0[1]) }),top=Double(many.values.max() ?? 1),tone=Color(hex:order.tone)
        return HStack(alignment:.bottom,spacing:8) {
            ForEach((order.centuries.first?[0] ?? 21)...21,id:\.self) { c in
                let n=many[c] ?? 0
                VStack(spacing:4) {
                    Text(n>0 ? tr.number(n):" ").font(.system(size:18,weight:.semibold))
                    Rectangle().fill(tone).frame(height:n>0 ? max(4,Double(n)/top*120):0)
                    Text("\(c)"+(tr.de ? ".":"")).font(.system(size:18)).foregroundStyle(Color.quiet)
                }.frame(maxWidth:.infinity).lineLimit(1).minimumScaleFactor(0.6)
            }
        }.accessibilityElement().accessibilityLabel(order.centuries.map { tr("century \($0[0]): \($0[1])","\($0[0]). Jahrhundert: \($0[1])") }.joined(separator:", "))
    }
}
