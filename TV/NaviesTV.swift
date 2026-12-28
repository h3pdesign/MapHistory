import SwiftUI

struct NaviesStart: Hashable {
    /// The war: "seven", "napoleon", "1" or "2".
    var war="2"
    var view="fleets"
}

/// The navies of four wars from the Seven Years' War on, in the order of time, packed by scripts/tv-wars.mjs from src/naviesData.js.
struct NaviesData: Decodable, Sendable {
    struct Navy:Decodable,Sendable {let id,tone:String;/** The names in this war, long and short. */let name,code:[String]}
    /// The outline of a kind of ship as rings of points, bow to the right.
    struct Kind:Decodable,Sendable {let id:String?;let name:[String];let wide,high:Double;let rings:[[[Double]]]}
    struct Cause:Decodable,Sendable {let id:String;let name:[String]}
    /// How a group of kinds is counted, in English and German, each for one and for more.
    struct Group:Decodable,Sendable {let kinds:String;let name:[[String]]}
    struct Fleet:Decodable,Sendable {let navy,source:String;/** Nothing where no number is known. */let strength:[Int?];let lost:[Int]}
    struct Ship:Decodable,Sendable {
        let navy,kind,date,cause,by:String
        let name,place:[String]
        let guns:Int?
        var key:String {navy+name[0]+date}
    }
    struct Battle:Decodable,Sendable {let date,winner:String;let name,losers,text:[String];let goal:WarGoal?;/** The name of the other navy. */let other:[String]?}
    struct Trade:Decodable,Sendable {let navy,source:String;let name,text:[String];let ships:Int;let tons:Int?}
    struct Count:Decodable,Sendable {let navy:String;let count:Int}
    struct Dead:Decodable,Sendable {let navy,source:String;let count,missing:Int;let part:Bool;let text:[String];/** What the second number counts. */let label:[String]?}
    struct War:Decodable,Sendable {
        let id,map,years,source:String
        /// Under sail most ships were taken and not sunk.
        let sail:Bool
        let name,fleetNote,counts:[String]
        let text,unknown:[String]?
        let navies:[Navy]
        let kinds,classes:[Kind]
        let causes:[Cause]
        let groups:[Group]
        let fleets:[Fleet]
        let ships:[Ship]
        let battles:[Battle]
        let more:[Trade]
        let uboats:[Count]?
        let dead:[Dead]
        func tone(_ id:String)->Color {Color(hex:navies.first { $0.id==id }?.tone ?? "#9aa5a6")}
        func name(_ id:String,_ tr:Lang)->String {navies.first { $0.id==id }.map { tr($0.name) } ?? ""}
    }
    let wars:[War]
    static let shared:NaviesData?=CollectionFiles.read("worldwars/navies")
}

struct NaviesTV: View {
    let start:NaviesStart
    private let data=NaviesData.shared
    @State private var war:String?
    @State private var view:String?
    /// The navy that lost the ships and the one that sank them, chosen in the table.
    @State private var pair:[String]?
    @AppStorage("languageDE") private var de=Lang.preferred
    private var tr:Lang {Lang(de:de)}

    var body: some View {
        Group {
            if let data {page(data)}
            else {ContentUnavailableView(tr("Overview not available","Übersicht nicht verfügbar"),systemImage:"exclamationmark.triangle")}
        }
        .frame(maxWidth:.infinity,maxHeight:.infinity,alignment:.top).foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
        .onChange(of:war ?? start.war,initial:true) { _,now in
            guard let w=data?.wars.first(where:{ $0.id==now }) else {return}
            let years=w.years.split(separator:"–").compactMap { Int($0) }
            Music.shared.set(.init(area:w.map,from:years.first ?? 1900,to:years.last ?? 1945))
        }
    }
    private func page(_ data:NaviesData)->some View {
        let w=data.wars.first { $0.id==war ?? start.war } ?? data.wars[data.wars.count-1],shown=view ?? start.view
        return VStack(alignment:.leading,spacing:16) {
            HStack(alignment:.firstTextBaseline,spacing:24) {
                Text(tr("The navies compared","Die Flotten im Vergleich")).font(.story(48))
                Text(w.years).font(.small).foregroundStyle(Color.quiet)
                Spacer()
                NavigationLink(value:Destination.armies(.init(war:w.id))) {Label(tr("The armies compared","Die Armeen im Vergleich"),systemImage:"shield")}.buttonStyle(.tv)
                NavigationLink(value:Destination.history(area:w.map)) {Label(tr("Map of the war","Karte des Krieges"),systemImage:"mappin.and.ellipse")}.buttonStyle(.tv)
                MusicButton(tr:tr)
            }.focusSection()
            HStack(spacing:14) {
                ForEach(data.wars,id:\.id) { one in
                    Button(tr(one.name)) {war=one.id;pair=nil}.buttonStyle(.tv(on:one.id==w.id)).accessibilityIdentifier("navyWar "+one.id)
                }
            }.frame(maxWidth:.infinity,alignment:.leading).focusSection()
            HStack(spacing:14) {
                ForEach([("fleets",tr("Fleets","Flotten")),("ships",tr("Ships lost","Verluste")),("who",w.sail ? tr("Who took whose ships","Wer nahm wem Schiffe"):tr("Who sank whom","Wer versenkte wen")),("battles",tr("Battles","Schlachten")),("trade",tr("Trade","Handel")),("dead",tr("The dead","Tote"))],id:\.0) { id,name in
                    Button(name) {view=id;pair=nil}.buttonStyle(.tv(on:shown==id)).accessibilityIdentifier("navies "+id)
                }
            }.frame(maxWidth:.infinity,alignment:.leading).focusSection()
            switch shown {
            case "ships": ShipsLost(w:w,pair:$pair,tr:tr).id(w.id+(pair ?? []).joined())
            case "who": WhoSankWhom(w:w,tr:tr) {pair=$0;view="ships"}
            case "battles": NavalBattles(w:w,tr:tr)
            case "trade": TradeWar(w:w,tr:tr)
            case "dead": SailorsDead(w:w,tr:tr)
            default: FleetsPage(w:w,tr:tr)
            }
        }.padding(.horizontal,90).padding(.top,50)
    }
}

private struct NavyPage<Content:View>: View {
    let lead:String
    @ViewBuilder let content:Content
    var body: some View {
        ScrollView {
            VStack(alignment:.leading,spacing:24) {
                Text(lead).font(.system(size:24)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true).frame(maxWidth:1400,alignment:.leading)
                content
            }.padding(.horizontal,90).padding(.top,4).padding(.bottom,70).frame(maxWidth:.infinity,alignment:.leading)
        }.padding(.horizontal,-90).focusSection()
    }
}
private struct Mark: View {
    let tone:Color
    let text:String
    var body: some View {HStack(spacing:10) {RoundedRectangle(cornerRadius:5).fill(tone).frame(width:20,height:20);Text(text)}}
}

/// A panel for each class with all six navies side by side: the strength at the start stands above the water,
/// the losses of the whole war hang below it. Each panel has its own scale.
private struct FleetsPage: View {
    let w:NaviesData.War
    let tr:Lang
    var body: some View {
        NavyPage(lead:(w.text.map { tr($0)+"\n" } ?? "")+(w.sail ? tr("Above the water: the ships of the line at the start. Below it: the ships lost in the whole war. For the smaller classes we show only the losses. Each class has its own scale.","Über dem Wasser: die Linienschiffe zu Beginn. Darunter: die Verluste im ganzen Krieg. Für die kleineren Klassen zeigen wir nur die Verluste. Jede Klasse hat ihren eigenen Maßstab."):tr("Above the water: the ships at the start. Below it: the ships lost in the whole war. New ships joined every fleet, so it could lose more than it started with. Each class has its own scale.","Über dem Wasser: die Schiffe zu Beginn. Darunter: die Verluste im ganzen Krieg. Neue Schiffe kamen hinzu, daher konnte eine Flotte mehr verlieren, als sie anfangs hatte. Jede Klasse hat ihren eigenen Maßstab."))) {
            HStack(spacing:30) {ForEach(w.fleets,id:\.navy) {Mark(tone:w.tone($0.navy),text:w.name($0.navy,tr))}}.font(.system(size:22)).foregroundStyle(Color.quiet)
            HStack(alignment:.top,spacing:14) {
                ForEach(w.classes.indices,id:\.self) {ClassPanel(at:$0,w:w,tr:tr)}
            }
            Reading {
                Text(tr(w.fleetNote)).foregroundStyle(Color.quiet)
                ForEach(w.fleets,id:\.navy) { f in Text(w.name(f.navy,tr)+": "+f.source).font(.system(size:19)).foregroundStyle(Color.quiet) }
            }.frame(maxWidth:1500)
        }
    }
}
private struct ClassPanel: View {
    let at:Int
    let w:NaviesData.War
    let tr:Lang
    @FocusState private var focused:Bool
    var body: some View {
        let kind=w.classes[at],fleets=w.fleets,k=25/kind.high
        let up=Double(fleets.map { $0.strength[at] ?? 0 }.max() ?? 1),down=Double(fleets.map { $0.lost[at] }.max() ?? 1),scale=370/(up+down),water=34+up*scale
        VStack(alignment:.leading,spacing:12) {
            HStack(spacing:14) {
                Hull(rings:kind.rings,scale:k*(w.sail ? 1.6:1)).fill(Color.quiet,style:FillStyle(eoFill:true)).frame(width:kind.wide*k*(w.sail ? 1.6:1),height:w.sail ? 40:25)
                Text(tr(kind.name)).font(.system(size:25,weight:.semibold)).lineLimit(1).minimumScaleFactor(0.7)
            }
            Canvas { ctx,size in
                ctx.fill(Path(CGRect(x:0,y:water,width:size.width,height:size.height-water)),with:.linearGradient(Gradient(colors:[Color(hex:"#8fbccb"),Color(hex:"#c3dbe2")]),startPoint:CGPoint(x:0,y:water),endPoint:CGPoint(x:0,y:size.height)))
                let step=size.width/Double(fleets.count),wide=min(38,step*0.7)
                for (n,f) in fleets.enumerated() {
                    let x=(Double(n)+0.5)*step,over=Double(f.strength[at] ?? 0)*scale,under=Double(f.lost[at])*scale,tone=w.tone(f.navy)
                    ctx.fill(Path(CGRect(x:x-wide/2,y:water-over,width:wide,height:over)),with:.color(tone))
                    ctx.fill(Path(CGRect(x:x-wide/2,y:water,width:wide,height:under)),with:.color(tone))
                    ctx.fill(Path(CGRect(x:x-wide/2,y:water,width:wide,height:under)),with:.color(Color(hex:"#0d2630").opacity(0.28)))
                    if let n=f.strength[at] {ctx.draw(Text(tr.number(n)).font(.system(size:20,weight:.semibold)).foregroundStyle(Color.ink),at:CGPoint(x:x,y:water-over-15))}
                    ctx.draw(Text(tr.number(f.lost[at])).font(.system(size:20,weight:.semibold)).foregroundStyle(Color.ink),at:CGPoint(x:x,y:water+under+15))
                }
                ctx.fill(Path(CGRect(x:0,y:water-1.5,width:size.width,height:3)),with:.color(Color(hex:"#39798f")))
            }.frame(height:438).clipShape(RoundedRectangle(cornerRadius:8))
            HStack(spacing:0) {
                ForEach(fleets,id:\.navy) { f in Text(w.navies.first { $0.id==f.navy }.map { tr($0.code) } ?? "").font(.system(size:19)).foregroundStyle(Color.quiet).lineLimit(1).minimumScaleFactor(0.7).frame(maxWidth:.infinity) }
            }
        }.padding(12).frame(maxWidth:.infinity).background(focused ? Color.tint:.clear,in:RoundedRectangle(cornerRadius:14))
            .focusable().focused($focused).focusEffectDisabled().accessibilityElement(children:.ignore)
            .accessibilityLabel(tr(kind.name)+": "+fleets.map { w.name($0.navy,tr)+" "+($0.strength[at].map { tr("\($0) at the start, ","\($0) zu Beginn, ") } ?? "")+tr("\($0.lost[at]) lost","\($0.lost[at]) verloren") }.joined(separator:"; ")).accessibilityIdentifier("class \(at)")
    }
}
private struct Hull: Shape {
    let rings:[[[Double]]]
    let scale:Double
    func path(in _:CGRect)->Path {
        Path { path in
            for ring in rings {path.addLines(ring.map { CGPoint(x:$0[0]*scale,y:$0[1]*scale) });path.closeSubpath()}
        }
    }
}

/// Each shape is one large ship, in the colour of the navy that sank it. The one in focus is named above.
private struct ShipsLost: View {
    let w:NaviesData.War
    @Binding var pair:[String]?
    let tr:Lang
    @State private var chosen:NaviesData.Ship?
    @FocusState private var focused:String?
    private struct Row {let navy:String;let count:Int;let few:String;let groups:[(by:String,ships:[NaviesData.Ship])]}
    private var rows:[Row] {
        let order=w.kinds.compactMap(\.id),all=w.navies.map(\.id),ships=w.ships.filter { s in pair.map { s.navy==$0[0] && s.by==$0[1] } ?? true }
        return all.filter { $0 != "-" }.compactMap { navy in
            let mine=ships.filter { $0.navy==navy }
            guard !mine.isEmpty else {return nil}
            let few=w.groups.compactMap { group in
                let n=mine.count { group.kinds.contains($0.kind) }
                return n==0 ? nil:"\(n) "+tr([group.name[0][n==1 ? 0:1],group.name[1][n==1 ? 0:1]])
            }.joined(separator:", ")
            return Row(navy:navy,count:mine.count,few:few,
                       groups:all.map { by in (by,mine.filter { $0.by==by }.sorted { (order.firstIndex(of:$0.kind) ?? 0,$0.date)<(order.firstIndex(of:$1.kind) ?? 0,$1.date) }) }.filter { !$0.1.isEmpty }.sorted { $0.1.count>$1.1.count })
        }
    }
    var body: some View {
        VStack(alignment:.leading,spacing:14) {
            HStack(spacing:22) {
                if let s=chosen {
                    Text(tr(s.name)).font(.system(size:26,weight:.semibold)).accessibilityIdentifier("lostShip")
                    Text([tr(w.kinds.first { $0.id==s.kind }?.name ?? ["",""])+(s.guns.map { tr(", \($0) guns",", \($0) Kanonen") } ?? ""),WarsData.day(s.date,tr),tr(s.place),tr(w.causes.first { $0.id==s.cause }?.name ?? ["",""])+(s.by=="-" ? "":" · "+w.name(s.by,tr))].joined(separator:" · ")).lineLimit(1).minimumScaleFactor(0.6)
                }else {Text(w.sail ? tr("Each shape is one ship of 50 guns or more. Its colour shows which navy took or destroyed it.","Jede Figur ist ein Schiff mit 50 oder mehr Kanonen. Die Farbe zeigt, welche Marine es eroberte oder zerstörte."):tr("Each shape is one battleship, carrier or cruiser. Its colour shows which navy or country sank it.","Jede Figur ist ein Schlachtschiff, Träger oder Kreuzer. Die Farbe zeigt, welches Land es versenkte.")).foregroundStyle(Color.quiet)}
            }.font(.system(size:23)).padding(.horizontal,20).frame(maxWidth:.infinity,minHeight:62,alignment:.leading).background(Color.tint,in:RoundedRectangle(cornerRadius:14))
            HStack(spacing:26) {ForEach(w.navies,id:\.id) {Mark(tone:w.tone($0.id),text:tr($0.name))}}.font(.system(size:20)).foregroundStyle(Color.quiet)
            ScrollView {
                VStack(alignment:.leading,spacing:26) {
                    if let pair {
                        Button {self.pair=nil} label: {
                            Label(w.sail ? w.name(pair[0],tr)+": "+(pair[1]=="-" ? "":tr("taken or destroyed by ","erobert oder zerstört durch "))+w.name(pair[1],tr):pair[1]=="-" ? tr("\(w.name(pair[0],tr)): lost by accident or own crew","\(w.name(pair[0],tr)): Verlust durch Unfall oder eigene Hand"):
                                tr("Lost by: \(w.name(pair[0],tr)), sunk by: \(w.name(pair[1],tr))","Verlust: \(w.name(pair[0],tr)), versenkt durch: \(w.name(pair[1],tr))"),systemImage:"xmark")
                        }.buttonStyle(.tv).accessibilityIdentifier("allLost")
                    }
                    ForEach(rows,id:\.navy) { row in
                        HStack(alignment:.top,spacing:30) {
                            VStack(alignment:.leading,spacing:4) {
                                Text(w.name(row.navy,tr)).font(.story(28))
                                Text(String(row.count)).font(.system(size:44,weight:.semibold))
                                Text(row.few).font(.system(size:19)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)
                            }.frame(width:260,alignment:.leading)
                            VStack(alignment:.leading,spacing:14) {
                                ForEach(row.groups,id:\.by) { group in
                                    VStack(alignment:.leading,spacing:6) {
                                        Text(w.name(group.by,tr)+" \(group.ships.count)").font(.system(size:19)).foregroundStyle(Color.quiet)
                                        Flow(spacing:6) {ForEach(group.ships,id:\.key) {ship($0)}}
                                    }
                                }
                            }.frame(maxWidth:.infinity,alignment:.leading)
                        }.padding(.top,16).overlay(alignment:.top) {Rectangle().fill(Color.hairline).frame(height:1.5)}.focusSection()
                    }
                    Reading {
                        Text(tr(w.counts))
                        if !w.sail {Text(tr("Britain includes the navies of Australia, Canada, India and New Zealand. Sources differ by whether they count ships raised again, scuttled ships and ships damaged beyond repair, so other lists can give slightly different numbers.","Zu Großbritannien zählen die Marinen von Australien, Indien, Kanada und Neuseeland. Quellen unterscheiden sich darin, ob sie gehobene, selbst versenkte und nicht mehr reparierte Schiffe zählen. Andere Listen können daher etwas abweichen."))}
                        Text(tr("Source: ","Quelle: ")+w.source).font(.system(size:19)).foregroundStyle(Color.quiet)
                    }.frame(maxWidth:1500)
                }.padding(.horizontal,90).padding(.top,6).padding(.bottom,70).frame(maxWidth:.infinity,alignment:.leading)
            }.padding(.horizontal,-90)
        }
        .onChange(of:focused) { _,now in if let now {chosen=w.ships.first { $0.key==now }} }
    }
    @ViewBuilder private func ship(_ s:NaviesData.Ship)->some View {
        if let kind=w.kinds.first(where:{ $0.id==s.kind }) {
            let on=focused==s.key
            Hull(rings:kind.rings,scale:1.35).fill(w.tone(s.by),style:FillStyle(eoFill:true))
                .frame(width:kind.wide*1.35,height:kind.high*1.35).padding(8)
                .background(on ? Color.white:.clear,in:RoundedRectangle(cornerRadius:9))
                .overlay {if on {RoundedRectangle(cornerRadius:9).strokeBorder(Color.accent,lineWidth:3)}}
                .shadow(color:.black.opacity(on ? 0.25:0),radius:8,y:3).scaleEffect(on ? 1.12:1)
                .focusable().focused($focused,equals:s.key).focusEffectDisabled()
                .accessibilityElement().accessibilityLabel(tr(s.name)).accessibilityIdentifier("lost "+s.key)
        }
    }
}

/// A table with a disc for the ships that one navy lost to another. Selecting it shows them.
private struct WhoSankWhom: View {
    let w:NaviesData.War
    let tr:Lang
    let choose:([String])->Void
    var body: some View {
        let all=w.navies.map(\.id),ships=w.ships,counts=Dictionary(grouping:ships) { $0.navy+$0.by }.mapValues(\.count),most=Double(counts.values.max() ?? 1)
        NavyPage(lead:w.sail ? tr("Ships of 50 guns and more, taken or destroyed. Choose a number to see the ships.","Schiffe mit 50 und mehr Kanonen, erobert oder zerstört. Wähle eine Zahl, um die Schiffe zu sehen."):tr("Battleships, carriers and cruisers. Choose a number to see the ships.","Schlachtschiffe, Träger und Kreuzer. Wähle eine Zahl, um die Schiffe zu sehen.")) {
            Grid(horizontalSpacing:0,verticalSpacing:0) {
                GridRow {
                    Text(w.sail ? tr("Lost by ↓ to →","Verlust ↓ an →"):tr("Lost by ↓ sunk by →","Verlust ↓ versenkt durch →")).foregroundStyle(Color.quiet).frame(width:300,alignment:.leading)
                    ForEach(all,id:\.self) {Mark(tone:w.tone($0),text:w.name($0,tr)).lineLimit(2).minimumScaleFactor(0.8).frame(maxWidth:.infinity,minHeight:62)}
                }.font(.system(size:19,weight:.semibold))
                ForEach(all.filter { $0 != "-" },id:\.self) { a in
                    GridRow {
                        Text(w.name(a,tr)).font(.system(size:24,weight:.semibold)).frame(width:300,alignment:.leading).frame(minHeight:84)
                        ForEach(all,id:\.self) { b in
                            Group {
                                if let n=counts[a+b] {
                                    Button {choose([a,b])} label: {Text(String(n)).font(.system(size:22,weight:.semibold)).monospacedDigit()}
                                        .buttonStyle(DiscButton(tone:w.tone(b),size:40+38*(Double(n)/most).squareRoot())).accessibilityIdentifier("sank \(a) \(b)")
                                        .accessibilityLabel(w.sail ? w.name(a,tr)+", "+w.name(b,tr)+": \(n)":b=="-" ? tr("\(w.name(a,tr)) lost \(n) through accident or own crew","\(w.name(a,tr)) verlor \(n) durch Unfall oder eigene Hand"):
                                            tr("\(w.name(b,tr)) sank \(n) of \(w.name(a,tr))","\(w.name(b,tr)) versenkte \(n) von \(w.name(a,tr))"))
                                }else {Color.clear.frame(height:1)}
                            }.frame(maxWidth:.infinity,minHeight:84)
                        }
                    }.overlay(alignment:.top) {Rectangle().fill(Color.hairline).frame(height:1.5)}
                }
                GridRow {
                    Text(w.sail ? tr("In all","Zusammen"):tr("Sunk in all","Zusammen")).frame(width:300,alignment:.leading).frame(minHeight:60)
                    ForEach(all,id:\.self) { b in Text(String(ships.count { $0.by==b })).monospacedDigit().frame(maxWidth:.infinity,minHeight:60) }
                }.font(.system(size:24,weight:.semibold)).overlay(alignment:.top) {Rectangle().fill(Color.quiet).frame(height:2)}
            }
        }
    }
}
private struct DiscButton: ButtonStyle {
    let tone:Color
    let size:Double
    func makeBody(configuration:Configuration)->some View {Face(tone:tone,size:size,configuration:configuration)}
    private struct Face: View {
        let tone:Color
        let size:Double
        let configuration:Configuration
        @Environment(\.isFocused) private var focused
        var body: some View {
            configuration.label.foregroundStyle(Color.ink).frame(width:size,height:size).background(tone.opacity(0.45),in:Circle())
                .overlay {Circle().strokeBorder(focused ? Color.accent:tone,lineWidth:focused ? 5:2)}
                .shadow(color:.black.opacity(focused ? 0.3:0),radius:8,y:4).scaleEffect(focused ? 1.12:1)
        }
    }
}

private struct NavalBattles: View {
    let w:NaviesData.War
    let tr:Lang
    var body: some View {
        let list=w.battles,won=w.navies.map { n in (n.id,list.count { $0.winner==n.id }) }.filter { $0.1>0 }
        NavyPage(lead:tr("A choice of the best known battles, with the side that won.","Eine Auswahl der bekanntesten Schlachten mit der siegreichen Seite.")) {
            HStack(spacing:30) {ForEach(won,id:\.0) { id,n in Mark(tone:w.tone(id),text:w.name(id,tr)+" \(n)") }}.font(.system(size:22)).foregroundStyle(Color.quiet)
            ForEach(list,id:\.name) {SeaFight(battle:$0,w:w,tr:tr)}
        }
    }
}
private struct SeaFight: View {
    let battle:NaviesData.Battle
    let w:NaviesData.War
    let tr:Lang
    private func side(_ id:String)->String {
        if id=="ot" {return tr(battle.other ?? w.navies.first { $0.id==id }?.name ?? [""])}
        return (id=="us" || id=="ru" && w.id=="2" ? tr("the ",""):"")+w.name(id,tr)
    }
    var body: some View {
        let against=battle.losers.map(side).joined(separator:", ")
        HStack(alignment:.top,spacing:30) {
            Text(WarsData.day(battle.date,tr)).font(.system(size:23)).foregroundStyle(Color.quiet).monospacedDigit().frame(width:280,alignment:.leading).padding(.top,16)
            Reading {
                Text(tr(battle.name)).font(.system(size:27,weight:.semibold))
                if battle.winner.isEmpty {Text(tr("No clear winner","Kein klarer Sieger"))}
                else {Mark(tone:w.tone(battle.winner),text:tr("Won by \(side(battle.winner)) against \(against)","Sieger: \(side(battle.winner)), Gegner: \(against)"))}
                Text(tr(battle.text)).foregroundStyle(Color.quiet)
            }
            if let goal=battle.goal {
                NavigationLink(value:goal.route) {Label(goal.kind=="battle" ? tr("Open the battle in 3D","Schlacht in 3D öffnen"):tr("Follow on the map","Auf der Karte verfolgen"),systemImage:goal.kind=="battle" ? "cube":"mappin")}.buttonStyle(.tv).padding(.top,14).accessibilityIdentifier("naval "+battle.date)
            }
        }.padding(.top,8).overlay(alignment:.top) {Rectangle().fill(Color.hairline).frame(height:1.5)}
    }
}

private struct TradeWar: View {
    let w:NaviesData.War
    let tr:Lang
    /// The tonnage of merchant ships under sail is hardly known, so there the bars compare their number.
    private func size(_ m:NaviesData.Trade)->Int {w.sail ? m.ships:m.tons ?? 0}
    private func million(_ n:Int)->String {
        guard n>=1_000_000 else {return tr.number(n)+tr(" tons"," Tonnen")}
        return (Double(n)/1e6).formatted(.number.precision(.fractionLength(0...1)).locale(tr.locale))+tr(" million tons"," Mio. Tonnen")
    }
    var body: some View {
        let most=Double(w.more.map(size).max() ?? 1)
        NavyPage(lead:w.sail ? tr("Privateers and frigates hunted merchant ships all through the war. The bars compare the number of ships.","Freibeuter und Fregatten jagten im ganzen Krieg Handelsschiffe. Die Balken vergleichen die Zahl der Schiffe."):tr("Most ships sunk were not warships. The bars compare the tonnage of merchant ships.","Die meisten versenkten Schiffe waren keine Kriegsschiffe. Die Balken vergleichen die Tonnage der Handelsschiffe.")) {
            ForEach(w.more,id:\.name) { m in
                Reading {
                    Text(tr(m.name)).font(.system(size:27,weight:.semibold))
                    Text(tr.number(m.ships)).font(.system(size:36,weight:.semibold))+Text(tr(" ships"," Schiffe")+(m.tons.map { ", "+million($0) } ?? ""))
                    RoundedRectangle(cornerRadius:5).fill(w.tone(m.navy)).frame(width:max(6,1500*Double(size(m))/most),height:26)
                    Text(tr(m.text))
                    Text(tr("Source: ","Quelle: ")+m.source).font(.system(size:19)).foregroundStyle(Color.quiet)
                }
            }
            if let boats=w.uboats {
                let sum=boats.reduce(0) { $0+$1.count }
                Reading {
                    Text(tr("Who sank the \(sum) German U-boats","Wer die \(sum) deutschen U-Boote versenkte")).font(.system(size:27,weight:.semibold))
                    HStack(spacing:3) {ForEach(boats,id:\.navy) { b in w.tone(b.navy).frame(width:1500*Double(b.count)/Double(sum),height:44) }}.clipShape(RoundedRectangle(cornerRadius:6))
                    HStack(spacing:30) {ForEach(boats,id:\.navy) { b in Mark(tone:w.tone(b.navy),text:(b.navy=="-" ? tr("Shared, mines, accidents, unknown","Gemeinsam, Minen, Unfälle, unbekannt"):w.name(b.navy,tr))+" \(b.count)") }}
                    Text(tr("Source: ","Quelle: ")+"Roskill, The War at Sea, vol. III part 2").font(.system(size:19)).foregroundStyle(Color.quiet)
                }
            }
            if !w.sail {NavigationLink(value:Destination.history(area:"ŭ")) {Label(tr("U-boats of both wars","U-Boote beider Kriege"),systemImage:"mappin.and.ellipse")}.buttonStyle(.tv)}
        }
    }
}

private struct SailorsDead: View {
    let w:NaviesData.War
    let tr:Lang
    var body: some View {
        NavyPage(lead:w.sail ? tr("Each full point stands for 1,000 dead sailors, each hollow one for 1,000 men in the second number.","Jeder volle Punkt steht für 1.000 tote Seeleute, jeder hohle für 1.000 Mann der zweiten Zahl."):tr("Each full point stands for 1,000 dead sailors, each hollow one for 1,000 missing or captured.","Jeder volle Punkt steht für 1.000 tote Seeleute, jeder hohle für 1.000 Vermisste oder Gefangene.")) {
            LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:26,alignment:.top),count:3),alignment:.leading,spacing:26) {
                ForEach(w.dead,id:\.navy) { d in
                    Reading {
                        Mark(tone:w.tone(d.navy),text:w.name(d.navy,tr)).font(.system(size:25,weight:.semibold))
                        Text((d.part ? tr("at least ","mindestens "):"")+tr.number(d.count)).font(.system(size:36,weight:.semibold))
                        if d.missing>0 {
                            let captured=d.navy != "uk" && d.navy != "fr"
                            Text(d.label.map { tr("and ","und ")+tr.number(d.missing)+" "+tr($0) } ?? tr("and \(tr.number(d.missing)) missing","und \(tr.number(d.missing)) Vermisste")+(captured && d.label==nil ? tr(" or captured"," oder Gefangene"):""))
                        }
                        Dots(count:max(1,Int((Double(d.count)/1000).rounded())),row:25,size:14,gap:6,tone:w.tone(d.navy),hollow:Int((Double(d.missing)/1000).rounded()))
                        Text(tr(d.text)+".")
                        Text(tr("Source: ","Quelle: ")+d.source).font(.system(size:19)).foregroundStyle(Color.quiet)
                    }
                }
            }
            if let unknown=w.unknown {Text(tr(unknown)).font(.system(size:22)).foregroundStyle(Color.quiet)}
        }
    }
}
