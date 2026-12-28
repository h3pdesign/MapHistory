import SwiftUI

/// What the pages on the bombing of Germany open with: "cities", "months", "raids" or "aircraft", or the page of a town or an aircraft.
struct RaidsStart: Hashable {
    var view="cities"
    var city:String?
    var plane:String?
}

/// The bombing of Germany, packed by scripts/tv-raids.mjs with the words of src/raidsOverview.js.
struct RaidsData: Decodable, Sendable {
    struct Fact:Decodable,Sendable {let name,text:[String]}
    struct Class:Decodable,Sendable {let tone:String;let name:[String]}
    struct Side:Decodable,Sendable {let id,tone:String;let name:[String]}
    struct City:Decodable,Sendable,Identifiable {
        /// The German name.
        let key,tone:String
        let name,tons:[String]
        let lon,lat:Double
        /// People of 1939 in thousands, tonnes of bombs.
        let people,bombs:Double
        /// Percent of the dwellings, and how the ring says it.
        let share:Double?
        let ring:String?
        let homes,inner:[String]?
        let facts:[Fact]
        /// Month since January 1940, with British and American tonnes.
        let months:[[Double]]
        var id:String {key}
    }
    struct Raid:Decodable,Sendable {let town,side,book:String;let day,short,name,text,about,craft:[String]}
    struct Plane:Decodable,Sendable,Identifiable {
        let id,name,side:String
        let role,text,span:[String]
        let since:Int?
        let facts:[Fact]
        let sources:[[String]]
    }
    let classes:[Class]
    let sides:[Side]
    let start,total:[String]
    let late:String
    let months:[[Double]]
    let cities:[City]
    let raids:[Raid]
    let planes:[Plane]
    static let shared:RaidsData?=CollectionFiles.read("raids/index")
    /// The region of the map.
    static let area="ĉ"
    static let views:[(id:String,name:[String])]=[("cities",["Cities","Städte"]),("months",["Month by month","Monat für Monat"]),("raids",["Great raids","Große Angriffe"]),("aircraft",["Aircraft","Flugzeuge"])]
    func tone(_ side:String)->Color {Color(hex:sides.first { $0.id==side }?.tone ?? "#6d6a66")}
}

@MainActor @Observable final class RaidsBook {
    enum Page:Hashable {case city(String),plane(String)}
    let data:RaidsData
    var view:String
    var sort="share"
    var size=100.0
    private(set) var open:Page?
    /// The button that opened a page takes the focus again.
    private(set) var from:String?
    private var trail:[Page]=[]
    init(_ data:RaidsData,_ start:RaidsStart) {
        self.data=data
        view=RaidsData.views.contains { $0.id==start.view } ? start.view:"cities"
        if let city=start.city,data.cities.contains(where:{ $0.key==city }) {open = .city(city);from="city "+city}
        if let plane=start.plane,data.planes.contains(where:{ $0.id==plane }) {open = .plane(plane);from="plane "+plane;view="aircraft"}
    }
    var rated:[RaidsData.City] {data.cities.filter { $0.share != nil }}
    func listed(_ tr:Lang)->[RaidsData.City] {
        rated.filter { $0.people>=size }.sorted { a,b in
            switch sort {
            case "bombs": a.bombs>b.bombs
            case "people": a.people>b.people
            case "name": tr(a.name).localizedCompare(tr(b.name)) == .orderedAscending
            default: (a.share ?? 0,a.people)>(b.share ?? 0,b.people)
            }
        }
    }
    func visit(_ page:Page,from id:String?=nil) {
        if let open {trail.append(open)} else {from=id}
        open=page
    }
    func back() {open=trail.popLast()}
    func overview() {trail=[];open=nil}
    /// The page before or after the open one. A town that is not among the cards leads through the list of all.
    func beside(_ by:Int,_ tr:Lang)->(page:Page,name:String)? {
        switch open {
        case .plane(let id):
            guard let i=data.planes.firstIndex(where:{ $0.id==id }),data.planes.indices.contains(i+by) else {return nil}
            return (.plane(data.planes[i+by].id),data.planes[i+by].name)
        case .city(let key):
            var line=listed(tr)
            if !line.contains(where:{ $0.key==key }) {line=data.cities.sorted { tr($0.name).localizedCompare(tr($1.name)) == .orderedAscending }}
            guard let i=line.firstIndex(where:{ $0.key==key }),line.indices.contains(i+by) else {return nil}
            return (.city(line[i+by].key),tr(line[i+by].name))
        case nil: return nil
        }
    }
    func step(_ by:Int,_ tr:Lang) {if let next=beside(by,tr) {open=next.page}}
}

/// The towns of Germany in the bombing war side by side, the bombs month by month, the great raids and the aircraft as models.
struct RaidsTV: View {
    let start:RaidsStart
    @State private var book:RaidsBook?
    @AppStorage("languageDE") private var de=Lang.preferred
    @FocusState private var focused:String?
    private var tr:Lang {Lang(de:de)}

    var body: some View {
        ZStack {
            if let book {
                let open=book.open != nil
                // Invisible, it takes no focus. Disabled, its buttons would not take it again afterwards.
                overview(book).opacity(open ? 0:1).accessibilityHidden(open)
                switch book.open {
                case .city(let key): if let c=book.data.cities.first(where:{ $0.key==key }) {CityPage(c:c,book:book,tr:tr)}
                case .plane(let id): if let p=book.data.planes.first(where:{ $0.id==id }) {PlanePage(p:p,book:book,tr:tr)}
                case nil: EmptyView()
                }
            }else {ContentUnavailableView(tr("Overview not available","Übersicht nicht verfügbar"),systemImage:"exclamationmark.triangle")}
        }
        .foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
        .onExitCommand(perform:book?.open != nil ? { book?.back() }:nil)
        .onAppear {
            guard book==nil,let data=RaidsData.shared else {return}
            book=RaidsBook(data,start)
            Music.shared.set(.init(area:RaidsData.area,from:1940,to:1945))
        }
        .onChange(of:book?.open) { _,now in
            guard now==nil,let last=book?.from else {return}
            Task {
                try? await Task.sleep(for:.milliseconds(80))
                focused=last
            }
        }
    }
    private func overview(_ book:RaidsBook)->some View {
        @Bindable var book=book
        let own=book.listed(tr)
        return VStack(alignment:.leading,spacing:18) {
            HStack(alignment:.firstTextBaseline,spacing:24) {
                Text(tr("Bombing of Germany","Bombenkrieg über Deutschland")).font(.story(48))
                if book.view=="cities" {Text(tr("\(own.count) of \(book.rated.count) towns","\(own.count) von \(book.rated.count) Städten")).font(.small).foregroundStyle(Color.quiet).monospacedDigit()}
                Spacer()
                NavigationLink(value:Destination.history(area:RaidsData.area)) {Label(tr("On the map","Auf der Karte"),systemImage:"mappin.and.ellipse")}.buttonStyle(.tv)
                MusicButton(tr:tr)
            }.focusSection()
            HStack(spacing:14) {
                ForEach(RaidsData.views,id:\.id) { view in
                    Button(tr(view.name)) {book.view=view.id}.buttonStyle(.tv(on:book.view==view.id)).accessibilityIdentifier("raids "+view.id)
                }
                Spacer(minLength:20)
                if book.view=="cities" {
                    Choice(title:tr("Order","Reihenfolge"),value:$book.sort,options:[("share",tr("Most destroyed","Am stärksten zerstört")),("bombs",tr("Most bombs","Meiste Bomben")),("people",tr("Largest","Größte")),("name",tr("By name","Nach Namen"))]).frame(width:470)
                    Choice(title:tr("Size","Größe"),value:$book.size,options:[(100,tr("Over 100,000 people","Über 100.000 Einwohner")),(20,tr("Over 20,000 people","Über 20.000 Einwohner")),(0,tr("All towns","Alle Städte"))]).frame(width:470)
                }
            }.frame(maxWidth:.infinity,alignment:.leading).focusSection()
            ScrollView {
                VStack(alignment:.leading,spacing:24) {
                    switch book.view {
                    case "months": months(book.data)
                    case "raids": raids(book)
                    case "aircraft": aircraft(book)
                    default: cities(book,own)
                    }
                }.padding(.horizontal,90).padding(.top,6).padding(.bottom,70).frame(maxWidth:.infinity,alignment:.leading)
            }.padding(.horizontal,-90).focusSection().id(book.view)
        }.padding(.horizontal,90).padding(.top,50)
    }
    private func lead(_ en:String,_ de:String)->some View {
        Text(tr(en,de)).font(.system(size:24)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true).frame(maxWidth:1400,alignment:.leading)
    }

    @ViewBuilder private func cities(_ book:RaidsBook,_ own:[RaidsData.City])->some View {
        lead("The ring shows how many of a city’s dwellings were destroyed by the end of the war. In most cities the old centre suffered far more than the outskirts.","Der Ring zeigt, wie viele Wohnungen einer Stadt bis Kriegsende zerstört wurden. In den meisten Städten traf es das alte Zentrum viel schwerer als die Außenviertel.")
        HStack(spacing:26) {
            ForEach(book.data.classes,id:\.tone) { c in
                HStack(spacing:10) {Circle().fill(Color(hex:c.tone)).frame(width:20,height:20);Text(tr(c.name)).font(.system(size:21)).foregroundStyle(Color.quiet)}
            }
        }
        LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:22),count:4),spacing:22) {
            ForEach(own) { c in
                Button {book.visit(.city(c.key),from:"city "+c.key)} label: {
                    HStack(spacing:18) {
                        ShareRing(c:c,size:122)
                        VStack(alignment:.leading,spacing:5) {
                            Text(tr(c.name)).font(.system(size:26,weight:.semibold)).lineLimit(2).minimumScaleFactor(0.75)
                            if let inner=c.inner {Text(tr("Inner city ","Innenstadt ")+tr(inner)).font(.system(size:20))}
                            Text(tr(c.tons)+tr(" of bombs"," Bomben")).font(.system(size:20)).foregroundStyle(Color.quiet).lineLimit(1).minimumScaleFactor(0.8)
                        }.multilineTextAlignment(.leading).frame(maxWidth:.infinity,alignment:.leading)
                    }.padding(18).frame(height:158)
                }
                .buttonStyle(CoverButton()).focused($focused,equals:"city "+c.key)
                .accessibilityLabel(tr(c.name)+(c.homes.map { ", "+tr($0) } ?? "")).accessibilityIdentifier("city "+c.key)
            }
        }
        lead("Figures without a range are exact. The others are known only within ten percent. On the Rhine and in the east part of the damage comes from fighting on the ground.","Zahlen ohne Spanne sind genau. Die anderen sind nur auf zehn Prozent bekannt. Am Rhein und im Osten stammt ein Teil der Schäden aus Kämpfen am Boden.")
    }
    @ViewBuilder private func months(_ data:RaidsData)->some View {
        Reading {Text(tr("In the first years few bombs reached their targets. Most fell when Germany had already lost the war: the last ten months brought more than all the years before.","In den ersten Jahren trafen nur wenige Bomben ihr Ziel. Die meisten fielen, als Deutschland den Krieg schon verloren hatte: Die letzten zehn Monate brachten mehr als alle Jahre davor."))}.frame(maxWidth:1400)
        let facts=[(tr(data.total),tr("of bombs on Germany in the lists of missions","Bomben auf Deutschland in den Einsatzlisten")),(data.late,tr("of them from July 1944 on","davon ab Juli 1944")),
                   (tr("300,000 to 400,000","300.000 bis 400.000"),tr("civilians killed or even more, by different counts","getötete Zivilisten oder noch mehr, je nach Zählung")),(tr("13 million","13 Millionen"),tr("people without a home","Menschen ohne Wohnung")),(tr("400 million m³","400 Mio. m³"),tr("of rubble","Trümmer"))]
        HStack(alignment:.top,spacing:26) {
            ForEach(facts,id:\.0) { fact in
                VStack(alignment:.leading,spacing:6) {
                    Text(fact.0).font(.system(size:32,weight:.semibold)).lineLimit(2).minimumScaleFactor(0.7)
                    Text(fact.1).font(.system(size:21)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)
                }.frame(maxWidth:.infinity,alignment:.leading).accessibilityElement(children:.combine)
            }
        }
        MonthBars(title:tr("Bombs on Germany in each month","Bomben auf Deutschland in jedem Monat"),months:data.months,data:data,tr:tr,height:330)
        Reading {Text(tr("Germany had bombed cities before: Warsaw in 1939, Rotterdam, London and Coventry in 1940. Over 43,500 civilians died in the raids on Britain by May 1941.","Deutschland hatte schon zuvor Städte bombardiert: 1939 Warschau, 1940 Rotterdam, London und Coventry. Bis Mai 1941 starben bei den Angriffen auf Großbritannien über 43.500 Zivilisten."))}.frame(maxWidth:1400)
        RaidSources(tr:tr)
    }
    @ViewBuilder private func raids(_ book:RaidsBook)->some View {
        lead("Raids that destroyed a city or changed the course of the air war. The colour tells who came. Below each are the types of aircraft of that time.","Angriffe, die eine Stadt zerstörten oder den Luftkrieg veränderten. Die Farbe zeigt, wer kam. Darunter stehen die Flugzeugtypen dieser Zeit.")
        SideKey(data:book.data,all:true,tr:tr)
        LazyVStack(alignment:.leading,spacing:18) {
            ForEach(book.data.raids.indices,id:\.self) { i in RaidRow(raid:book.data.raids[i],place:"raid\(i)",named:true,book:book,tr:tr,focused:$focused) }
        }
    }
    @ViewBuilder private func aircraft(_ book:RaidsBook)->some View {
        lead("The bombers that came, the fighters that escorted them and those that met them. Choose one to turn its model.","Die Bomber, die kamen, die Jäger, die sie begleiteten, und jene, die ihnen entgegenflogen. Wähle ein Flugzeug, um sein Modell zu drehen.")
        let groups=[("B",tr("British bombers","Britische Bomber")),("A",tr("American bombers and escorts","Amerikanische Bomber und Begleitjäger")),("D",tr("German fighters and a bomber of the first years","Deutsche Jäger und ein Bomber der ersten Jahre"))]
        ForEach(groups,id:\.0) { side,name in
            Text(name).font(.story(34)).padding(.top,8).accessibilityAddTraits(.isHeader)
            LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:22),count:5),spacing:22) {
                ForEach(book.data.planes.filter { $0.side==side }) { p in
                    Button {book.visit(.plane(p.id),from:"plane "+p.id)} label: {
                        VStack(alignment:.leading,spacing:5) {
                            DrawingImage(file:"raids/"+p.id+".webp",size:528,ground:.clear).frame(height:200)
                            Text(p.name).font(.system(size:23,weight:.semibold)).lineLimit(1).minimumScaleFactor(0.65)
                            Text(tr(p.role)).font(.system(size:19)).foregroundStyle(Color.quiet).lineLimit(1).minimumScaleFactor(0.7)
                            Text(tr(p.span)).font(.system(size:19)).foregroundStyle(Color.quiet)
                        }.padding(16).frame(maxWidth:.infinity,alignment:.leading)
                    }
                    .buttonStyle(CoverButton()).focused($focused,equals:"plane "+p.id).accessibilityLabel(p.name+", "+tr(p.role)).accessibilityIdentifier("plane "+p.id)
                }
            }
        }
        lead("The shapes are simplified and follow the measures of each type. Paint and letters show a typical aircraft. The swastikas on German tails are left out.","Die Formen sind vereinfacht und folgen den Maßen jedes Typs. Anstrich und Buchstaben zeigen ein typisches Flugzeug. Die Hakenkreuze an deutschen Leitwerken fehlen.")
    }
}

/// How much of a town lay in ruins, filled clockwise.
private struct ShareRing: View {
    let c:RaidsData.City
    let size:Double
    var body: some View {
        ZStack {
            Circle().stroke(Color.edge,lineWidth:size*0.12)
            if let share=c.share {
                Circle().trim(from:0,to:share/100).stroke(Color(hex:c.tone),lineWidth:size*0.12).rotationEffect(.degrees(-90))
                Text(c.ring ?? "").font(.system(size:size*0.19,weight:.semibold)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.7).padding(size*0.16)
            }
        }.padding(size*0.06).frame(width:size,height:size).accessibilityHidden(true)
    }
}
private struct SideKey: View {
    let data:RaidsData
    let all:Bool
    let tr:Lang
    var body: some View {
        HStack(spacing:30) {
            ForEach(data.sides.filter { all || $0.id != "J" },id:\.id) { side in
                HStack(spacing:10) {
                    RoundedRectangle(cornerRadius:4).fill(Color(hex:side.tone)).frame(width:26,height:16)
                    Text(all ? tr(side.name):side.id=="B" ? tr("British","Britisch"):tr("American","Amerikanisch")).font(.system(size:21)).foregroundStyle(Color.quiet)
                }
            }
        }
    }
}
/// Bars for each month, British below and American above. The remote stops here, or it would jump past them.
private struct MonthBars: View {
    let title:String
    let months:[[Double]]
    let data:RaidsData
    let tr:Lang
    var height=170.0
    @FocusState private var focused:Bool
    var body: some View {
        let from=Int(months.first?[0] ?? 0)/12*12,to=64,most=max(1,months.map { $0[1]+$0[2] }.max() ?? 1),top=months.max { $0[1]+$0[2]<$1[1]+$1[2] }
        VStack(alignment:.leading,spacing:12) {
            Text(title).font(.system(size:26,weight:.semibold)).accessibilityAddTraits(.isHeader)
            if let top {Text(tr("Highest bar: ","Höchster Balken: ")+month(Int(top[0]))+", "+tons(most)).font(.system(size:21)).foregroundStyle(Color.quiet)}
            Canvas { ctx,size in
                let step=size.width/Double(to-from),base=size.height-34
                for year in stride(from:from,to:to,by:12) {
                    let x=Double(year-from)*step
                    ctx.fill(Path(CGRect(x:x,y:0,width:1.5,height:base+10)),with:.color(.edge))
                    ctx.draw(Text(String(1940+year/12)).font(.system(size:20)).foregroundStyle(Color.quiet),at:CGPoint(x:x+8,y:base+20),anchor:.leading)
                }
                for m in months {
                    let x=(m[0]-Double(from))*step+step*0.12,british=m[1]/most*base,american=m[2]/most*base
                    ctx.fill(Path(CGRect(x:x,y:base-british,width:step*0.76,height:british)),with:.color(data.tone("B")))
                    ctx.fill(Path(CGRect(x:x,y:base-british-american,width:step*0.76,height:american)),with:.color(data.tone("A")))
                }
                ctx.fill(Path(CGRect(x:0,y:base,width:size.width,height:1.5)),with:.color(.quiet))
            }.frame(height:height)
            SideKey(data:data,all:false,tr:tr)
        }.padding(16).background(focused ? Color.tint:.clear,in:RoundedRectangle(cornerRadius:16))
            .focusable().focused($focused).focusEffectDisabled().accessibilityElement(children:.combine).accessibilityIdentifier("monthBars")
    }
    private func month(_ m:Int)->String {
        let names=tr.de ? ["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"]:["January","February","March","April","May","June","July","August","September","October","November","December"]
        return names[m%12]+" \(1940+m/12)"
    }
    /// Two digits are as exact as the sources allow.
    private func tons(_ n:Double)->String {
        let step=pow(10,max(0,floor(log10(max(1,n)))-1))
        return tr.number(Int((n/step).rounded()*step))+tr(" tonnes"," Tonnen")
    }
}
private struct RaidSources: View {
    let tr:Lang
    var body: some View {
        Heading(text:tr("Sources","Quellen"))
        Reading {
            ForEach(["Hohn, Erdkunde 1990",tr("National Atlas, volume 5","Nationalatlas, Band 5"),"Bode, Europa Regional 1995","US Strategic Bombing Survey",tr("bpb: end of the bombing war","bpb: Das Ende des Bombenkriegs")],id:\.self) {Text($0)}
        }
    }
}
/// A great raid with the town, what happened and the aircraft of that time.
private struct RaidRow: View {
    let raid:RaidsData.Raid
    let place:String
    let named:Bool
    let book:RaidsBook
    let tr:Lang
    let focused:FocusState<String?>.Binding
    var body: some View {
        HStack(alignment:.top,spacing:24) {
            RoundedRectangle(cornerRadius:4).fill(book.data.tone(raid.side)).frame(width:8)
            VStack(alignment:.leading,spacing:10) {
                HStack(alignment:.firstTextBaseline,spacing:18) {
                    if named,let c=book.data.cities.first(where:{ $0.key==raid.town }) {
                        Button(tr(c.name)) {book.visit(.city(c.key),from:place)}.buttonStyle(.tv).focused(focused,equals:place).accessibilityIdentifier(place)
                    }
                    Text(tr(raid.day)).font(.system(size:22,weight:.semibold)).foregroundStyle(Color.quiet)
                }
                Text(tr(raid.name)).font(.system(size:26,weight:.semibold))
                Text(tr(raid.text)).font(.system(size:24)).lineSpacing(3).fixedSize(horizontal:false,vertical:true)
                Text([tr(raid.about),raid.book].filter { !$0.isEmpty }.joined(separator:" · ")).font(.system(size:20)).foregroundStyle(Color.quiet)
                Flow(spacing:12) {
                    ForEach(raid.craft.indices,id:\.self) { i in
                        if let p=book.data.planes.first(where:{ $0.id==raid.craft[i] }) {
                            Button {book.visit(.plane(p.id),from:place+" "+p.id)} label: {
                                HStack(spacing:10) {DrawingImage(file:"raids/"+p.id+".webp",size:200,ground:.clear).frame(width:72,height:48);Text(p.name).font(.system(size:20))}
                            }.buttonStyle(.tv).focused(focused,equals:place+" "+p.id).accessibilityIdentifier(place+" "+p.id)
                        }
                    }
                }
            }.frame(maxWidth:1500,alignment:.leading)
        }.padding(.vertical,10).fixedSize(horizontal:false,vertical:true).frame(maxWidth:.infinity,alignment:.leading).focusSection()
    }
}

/// What the pages of towns and aircraft have above them.
private struct PageBar<Extra:View>: View {
    let all:String
    let book:RaidsBook
    let tr:Lang
    @ViewBuilder let extra:Extra
    var body: some View {
        HStack(spacing:24) {
            Button {book.overview()} label: {Label(all,systemImage:"square.grid.2x2")}.buttonStyle(.tv).accessibilityIdentifier("raidsOverview")
            Spacer()
            if let before=book.beside(-1,tr) {Button {book.step(-1,tr)} label: {Label(before.name,systemImage:"chevron.left")}.buttonStyle(.tv)}
            if let next=book.beside(1,tr) {Button {book.step(1,tr)} label: {Label(next.name,systemImage:"chevron.right")}.buttonStyle(.tv).accessibilityIdentifier("raidsNext")}
            extra
        }.lineLimit(1).focusSection()
    }
}
private struct FactList: View {
    let facts:[RaidsData.Fact]
    let tr:Lang
    var body: some View {
        Reading {
            ForEach(facts.indices,id:\.self) { i in
                HStack(alignment:.firstTextBaseline,spacing:16) {
                    Text(tr(facts[i].name)).foregroundStyle(Color.quiet).frame(width:285,alignment:.leading)
                    Text(tr(facts[i].text)).frame(maxWidth:.infinity,alignment:.leading)
                }.accessibilityElement(children:.combine)
            }
        }
    }
}
private struct CityPage: View {
    let c:RaidsData.City
    let book:RaidsBook
    let tr:Lang
    @FocusState private var map:Bool
    @FocusState private var focused:String?
    var body: some View {
        let own=book.data.raids.indices.filter { book.data.raids[$0].town==c.key }
        VStack(alignment:.leading,spacing:26) {
            PageBar(all:tr("All cities","Alle Städte"),book:book,tr:tr) {
                NavigationLink(value:Destination.history(area:RaidsData.area,look:.init(from:1940,to:1945,at:[c.lon,c.lat]))) {Label(tr("Show on the map","Auf der Karte zeigen"),systemImage:"mappin.and.ellipse")}
                    .buttonStyle(.tv(.prominent)).focused($map).accessibilityIdentifier("raidsMap")
            }
            HStack(alignment:.top,spacing:60) {
                VStack(spacing:20) {
                    ShareRing(c:c,size:400)
                    Text(c.share==nil ? tr("No figure that can be compared with other cities.","Keine Angabe, die sich mit anderen Städten vergleichen lässt."):tr("Dwellings destroyed by the end of the war","Bis Kriegsende zerstörte Wohnungen")).font(.system(size:21)).foregroundStyle(Color.quiet).multilineTextAlignment(.center)
                }.frame(width:440)
                ScrollView {
                    VStack(alignment:.leading,spacing:18) {
                        Text("1940–1945").font(.caption24).foregroundStyle(Color(hex:c.tone))
                        Text(tr(c.name)).font(.story(52)).accessibilityIdentifier("raidsName")
                        FactList(facts:[.init(name:["Whole city","Ganze Stadt"],text:c.homes ?? ["no comparable figure","keine vergleichbare Angabe"])]+(c.inner.map { [.init(name:["Inner city","Innenstadt"],text:$0)] } ?? [])+c.facts,tr:tr)
                        if !c.months.isEmpty {MonthBars(title:tr("Bombs in each month","Bomben in jedem Monat"),months:c.months,data:book.data,tr:tr,height:220)}
                        if !own.isEmpty {
                            Heading(text:tr("Great raids","Große Angriffe"))
                            ForEach(own,id:\.self) { i in RaidRow(raid:book.data.raids[i],place:"own\(i)",named:false,book:book,tr:tr,focused:$focused) }
                        }
                        RaidSources(tr:tr)
                    }.padding(14)
                }.focusSection()
            }
        }.padding(.horizontal,90).padding(.vertical,50).background(Color.surface).id(c.key)
        .defaultFocus($map,true).onAppear {map=true}
    }
}
private struct PlanePage: View {
    let p:RaidsData.Plane
    let book:RaidsBook
    let tr:Lang
    @State private var stand:ShipStand?
    @State private var full=false
    @FocusState private var turning:Bool
    var body: some View {
        let flown=book.data.raids.filter { $0.craft.contains(p.id) }
        VStack(alignment:.leading,spacing:full ? 0:26) {
            if !full {
                PageBar(all:tr("All aircraft","Alle Flugzeuge"),book:book,tr:tr) {
                    Button {full=true} label: {Label(tr("Turn the model","Modell drehen"),systemImage:"rotate.3d")}.buttonStyle(.tv(.prominent)).focused($turning).accessibilityIdentifier("turnPlane")
                }
            }
            HStack(alignment:.top,spacing:50) {
                model
                if !full {
                    ScrollView {
                        VStack(alignment:.leading,spacing:16) {
                            Text(tr(p.role)+(p.since.map { tr(" · in service from "," · im Einsatz ab ")+String($0) } ?? "")).font(.caption24).foregroundStyle(Color.accent)
                            Text(p.name).font(.story(46)).fixedSize(horizontal:false,vertical:true).accessibilityIdentifier("raidsName")
                            Reading {Text(tr(p.text))}
                            FactList(facts:p.facts,tr:tr)
                            if !flown.isEmpty {
                                Heading(text:tr("Great raids of its time","Große Angriffe seiner Zeit"))
                                Flow(spacing:12) {
                                    ForEach(flown.indices,id:\.self) { i in
                                        if let c=book.data.cities.first(where:{ $0.key==flown[i].town }) {
                                            Button {book.visit(.city(c.key))} label: {
                                                VStack(alignment:.leading,spacing:0) {Text(tr(c.name));Text(tr(flown[i].short)).font(.system(size:17)).opacity(0.75)}
                                            }.buttonStyle(.tv)
                                        }
                                    }
                                }.focusSection()
                            }
                            if p.side=="B" {
                                Text(tr("The lists of missions do not tell the British types apart. This shows the raids of the months in which it flew with the heavy bombers.","Die Einsatzlisten unterscheiden die britischen Typen nicht. Gezeigt sind die Angriffe der Monate, in denen das Flugzeug dabei war.")).font(.system(size:21)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)
                            }
                            Heading(text:tr("Sources","Quellen"))
                            Reading {ForEach(p.sources,id:\.self) {Text(tr($0))}}
                        }.padding(14)
                    }.frame(width:720).focusSection().id(p.id)
                }
            }
        }
        .padding(.horizontal,full ? 0:90).padding(.vertical,full ? 0:50).background(Color.surface)
        .onFrame(full:full,turns:true) { dt,input in
            if input.toggleFull {full.toggle()}
            stand?.tick(dt,input)
        }
        .defaultFocus($turning,true)
        .onAppear {
            turning=true
            #if DEBUG
            if UserDefaults.standard.bool(forKey:"full") {full=true}
            #endif
        }
        .task(id:p.id+(tr.de ? " de":"")) {
            stand=nil
            let next=ShipStand(plane:p.id)
            await next?.build(title:p.name,sub:tr(p.role)+" · "+tr(p.span))
            guard !Task.isCancelled else {return}
            stand=next?.parts==nil ? nil:next
        }
    }
    private var model:some View {
        ZStack {
            RadialGradient(colors:[Color(hex:"#f8faf9"),Color(hex:"#dfe8e8")],center:UnitPoint(x:0.5,y:0.3),startRadius:0,endRadius:900)
            // The picture stays until the model stands.
            if let stand {StandPicture(stand:stand,frame:stand.frame)}
            else {DrawingImage(file:"raids/"+p.id+".webp",size:528,ground:.clear)}
        }
        .clipShape(RoundedRectangle(cornerRadius:full ? 0:20))
        .overlay(alignment:.bottom) {
            if full {
                Hint(text:GamePads.shared.connected ? tr("Sticks turn · Triggers zoom · Y closes","Sticks drehen · Trigger zoomen · Y schließt"):
                    tr("Arrows turn · Select goes closer · Hold goes back · Back closes","Pfeile drehen · Auswählen geht näher heran · Halten geht zurück · Zurück schließt"))
            }
        }
        .mapRemote(full) { stand?.turn(-$0*20,$1 * -9) } select: {
            if stand?.closest==true {stand?.reset()} else {stand?.zoom(by:1.5)}
        } hold: {stand?.zoom(by:1/1.5)} exit: {
            stand?.reset()
            full=false
            turning=true
        }
        .accessibilityElement(children:.contain).accessibilityLabel(tr("Model of the ","Modell der ")+p.name).accessibilityValue(stand==nil ? "0":"1").accessibilityIdentifier("planeModel")
    }
}
