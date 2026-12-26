import SwiftUI

struct NaviesStart: Hashable {
    /// 0 for the first war, 1 for the second.
    var war=1
    var view="fleets"
}

/// Six navies in both World Wars, packed by scripts/tv-wars.mjs from src/naviesData.js.
struct NaviesData: Decodable, Sendable {
    struct Navy:Decodable,Sendable {let id,tone:String;/** The names in each war, long and short. */let names,codes:[[String]]}
    /// The outline of a kind of ship, bow to the right, on a waterline at 18.
    struct Kind:Decodable,Sendable {let id:String;let name:[String];let wide:Double;let points:[[Double]]}
    struct Class:Decodable,Sendable {let name:[String];let wide:Double;let points:[[Double]]}
    struct Cause:Decodable,Sendable {let id:String;let name:[String]}
    struct Fleet:Decodable,Sendable {let navy,source:String;let strength,lost:[Int]}
    struct Ship:Decodable,Sendable {
        let navy,kind,date,cause,by:String
        let name,place:[String]
        var key:String {navy+name[0]+date}
    }
    struct Battle:Decodable,Sendable {let date,winner:String;let name,losers,text:[String];let goal:WarGoal?}
    struct Trade:Decodable,Sendable {let navy,source:String;let name,text:[String];let ships,tons:Int}
    struct Count:Decodable,Sendable {let navy:String;let count:Int}
    struct Dead:Decodable,Sendable {let navy,source:String;let count,missing:Int;let part:Bool;let text:[String]}
    struct War:Decodable,Sendable {
        let years:String
        let name,fleetNote:[String]
        let fleets:[Fleet]
        let ships:[Ship]
        let battles:[Battle]
        let more:[Trade]
        let uboats:[Count]?
        let dead:[Dead]
    }
    let navies:[Navy]
    let kinds:[Kind]
    let causes:[Cause]
    let classes:[Class]
    let wars:[War]
    static let shared:NaviesData?=CollectionFiles.read("worldwars/navies")
    func tone(_ id:String)->Color {Color(hex:navies.first { $0.id==id }?.tone ?? "#9aa5a6")}
    func name(_ id:String,_ war:Int,_ tr:Lang)->String {navies.first { $0.id==id }.map { tr($0.names[war]) } ?? ""}
}

struct NaviesTV: View {
    let start:NaviesStart
    private let data=NaviesData.shared
    @State private var war:Int?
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
        .frame(maxWidth:.infinity,maxHeight:.infinity,alignment:.top).foregroundStyle(Color.ink).background(.white).ignoresSafeArea()
        .onChange(of:war ?? start.war,initial:true) { _,now in Music.shared.set(now==1 ? .init(area:"2",from:1939,to:1945):.init(area:"1",from:1914,to:1918)) }
    }
    private func page(_ data:NaviesData)->some View {
        let i=war ?? start.war,shown=view ?? start.view
        return VStack(alignment:.leading,spacing:20) {
            HStack(spacing:16) {
                Text(tr("The navies compared","Die Flotten im Vergleich")).font(.story(48))
                Spacer()
                ForEach(data.wars.indices,id:\.self) { n in
                    Button {war=n;pair=nil} label: {HStack(spacing:12) {Text(tr(data.wars[n].name));Text(data.wars[n].years).font(.small).opacity(0.75)}}.buttonStyle(.tv(on:n==i)).accessibilityIdentifier("navyWar \(n)")
                }
                MusicButton(tr:tr)
            }.focusSection()
            HStack(spacing:14) {
                ForEach([("fleets",tr("Fleets","Flotten")),("ships",tr("Ships lost","Verluste")),("who",tr("Who sank whom","Wer versenkte wen")),("battles",tr("Battles","Schlachten")),("trade",tr("Trade","Handel")),("dead",tr("The dead","Tote"))],id:\.0) { id,name in
                    Button(name) {view=id;pair=nil}.buttonStyle(.tv(on:shown==id)).accessibilityIdentifier("navies "+id)
                }
            }.frame(maxWidth:.infinity,alignment:.leading).focusSection()
            switch shown {
            case "ships": ShipsLost(data:data,war:i,pair:$pair,tr:tr).id("\(i)"+(pair ?? []).joined())
            case "who": WhoSankWhom(data:data,war:i,tr:tr) {pair=$0;view="ships"}
            case "battles": NavalBattles(data:data,war:i,tr:tr)
            case "trade": TradeWar(data:data,war:i,tr:tr)
            case "dead": SailorsDead(data:data,war:i,tr:tr)
            default: FleetsPage(data:data,war:i,tr:tr)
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
    let data:NaviesData
    let war:Int
    let tr:Lang
    var body: some View {
        let w=data.wars[war]
        // No navy of the first war had real carriers.
        let shown=data.classes.indices.filter { war==1 || $0 != 1 }
        NavyPage(lead:tr("Above the water: the ships at the start. Below it: the ships lost in the whole war. New ships joined every fleet, so it could lose more than it started with. Each class has its own scale.","Über dem Wasser: die Schiffe zu Beginn. Darunter: die Verluste im ganzen Krieg. Neue Schiffe kamen hinzu, daher konnte eine Flotte mehr verlieren, als sie anfangs hatte. Jede Klasse hat ihren eigenen Maßstab.")) {
            HStack(spacing:30) {ForEach(w.fleets,id:\.navy) {Mark(tone:data.tone($0.navy),text:data.name($0.navy,war,tr))}}.font(.system(size:22)).foregroundStyle(Color.quiet)
            HStack(alignment:.top,spacing:14) {
                ForEach(shown,id:\.self) {ClassPanel(at:$0,data:data,war:war,tr:tr)}
            }
            Reading {
                Text(tr(w.fleetNote)).foregroundStyle(Color.quiet)
                ForEach(w.fleets,id:\.navy) { f in Text(data.name(f.navy,war,tr)+": "+f.source).font(.system(size:19)).foregroundStyle(Color.quiet) }
            }.frame(maxWidth:1500)
        }
    }
}
private struct ClassPanel: View {
    let at:Int
    let data:NaviesData
    let war:Int
    let tr:Lang
    @FocusState private var focused:Bool
    var body: some View {
        let kind=data.classes[at],fleets=data.wars[war].fleets
        let up=Double(fleets.map { $0.strength[at] }.max() ?? 1),down=Double(fleets.map { $0.lost[at] }.max() ?? 1),scale=370/(up+down),water=34+up*scale
        VStack(alignment:.leading,spacing:12) {
            HStack(spacing:14) {
                Hull(points:kind.points,scale:1.3).fill(Color.quiet).frame(width:kind.wide*1.3,height:25)
                Text(tr(kind.name)).font(.system(size:25,weight:.semibold)).lineLimit(1).minimumScaleFactor(0.7)
            }
            Canvas { ctx,size in
                ctx.fill(Path(CGRect(x:0,y:water,width:size.width,height:size.height-water)),with:.linearGradient(Gradient(colors:[Color(hex:"#8fbccb"),Color(hex:"#c3dbe2")]),startPoint:CGPoint(x:0,y:water),endPoint:CGPoint(x:0,y:size.height)))
                let step=size.width/Double(fleets.count),wide=min(38,step*0.7)
                for (n,f) in fleets.enumerated() {
                    let x=(Double(n)+0.5)*step,over=Double(f.strength[at])*scale,under=Double(f.lost[at])*scale,tone=data.tone(f.navy)
                    ctx.fill(Path(CGRect(x:x-wide/2,y:water-over,width:wide,height:over)),with:.color(tone))
                    ctx.fill(Path(CGRect(x:x-wide/2,y:water,width:wide,height:under)),with:.color(tone))
                    ctx.fill(Path(CGRect(x:x-wide/2,y:water,width:wide,height:under)),with:.color(Color(hex:"#0d2630").opacity(0.28)))
                    ctx.draw(Text(tr.number(f.strength[at])).font(.system(size:20,weight:.semibold)).foregroundStyle(Color.ink),at:CGPoint(x:x,y:water-over-15))
                    ctx.draw(Text(tr.number(f.lost[at])).font(.system(size:20,weight:.semibold)).foregroundStyle(Color.ink),at:CGPoint(x:x,y:water+under+15))
                }
                ctx.fill(Path(CGRect(x:0,y:water-1.5,width:size.width,height:3)),with:.color(Color(hex:"#39798f")))
            }.frame(height:438).clipShape(RoundedRectangle(cornerRadius:8))
            HStack(spacing:0) {
                ForEach(fleets,id:\.navy) { f in Text(data.navies.first { $0.id==f.navy }.map { tr($0.codes[war]) } ?? "").font(.system(size:19)).foregroundStyle(Color.quiet).lineLimit(1).minimumScaleFactor(0.7).frame(maxWidth:.infinity) }
            }
        }.padding(12).frame(maxWidth:.infinity).background(focused ? Color.tint:.clear,in:RoundedRectangle(cornerRadius:14))
            .focusable().focused($focused).focusEffectDisabled().accessibilityElement(children:.ignore)
            .accessibilityLabel(tr(kind.name)+": "+fleets.map { data.name($0.navy,war,tr)+" "+tr("\($0.strength[at]) at the start, \($0.lost[at]) lost","\($0.strength[at]) zu Beginn, \($0.lost[at]) verloren") }.joined(separator:"; ")).accessibilityIdentifier("class \(at)")
    }
}
private struct Hull: Shape {
    let points:[[Double]]
    let scale:Double
    func path(in _:CGRect)->Path {Path { $0.addLines(points.map { CGPoint(x:$0[0]*scale,y:$0[1]*scale) });$0.closeSubpath() }}
}

/// Each shape is one large ship, in the colour of the navy that sank it. The one in focus is named above.
private struct ShipsLost: View {
    let data:NaviesData
    let war:Int
    @Binding var pair:[String]?
    let tr:Lang
    @State private var chosen:NaviesData.Ship?
    @FocusState private var focused:String?
    private struct Row {let navy:String;let count:Int;let few:String;let groups:[(by:String,ships:[NaviesData.Ship])]}
    private var rows:[Row] {
        let order=["b","k","c","e","r"],all=data.navies.map(\.id),ships=data.wars[war].ships.filter { s in pair.map { s.navy==$0[0] && s.by==$0[1] } ?? true }
        return all.filter { $0 != "-" }.compactMap { navy in
            let mine=ships.filter { $0.navy==navy }
            guard !mine.isEmpty else {return nil}
            func few(_ kinds:String,_ one:String,_ many:String)->String? {
                let n=mine.count { kinds.contains($0.kind) }
                return n==0 ? nil:"\(n) "+(n==1 ? one:many)
            }
            return Row(navy:navy,count:mine.count,few:[few("bk",tr("battleship","Schlachtschiff"),tr("battleships","Schlachtschiffe")),few("ce",tr("carrier","Träger"),tr("carriers","Träger")),few("r",tr("cruiser","Kreuzer"),tr("cruisers","Kreuzer"))].compactMap { $0 }.joined(separator:", "),
                       groups:all.map { by in (by,mine.filter { $0.by==by }.sorted { (order.firstIndex(of:$0.kind) ?? 0,$0.date)<(order.firstIndex(of:$1.kind) ?? 0,$1.date) }) }.filter { !$0.1.isEmpty }.sorted { $0.1.count>$1.1.count })
        }
    }
    var body: some View {
        VStack(alignment:.leading,spacing:14) {
            HStack(spacing:22) {
                if let s=chosen {
                    Text(tr(s.name)).font(.system(size:26,weight:.semibold)).accessibilityIdentifier("lostShip")
                    Text([tr(data.kinds.first { $0.id==s.kind }?.name ?? ["",""]),WarsData.day(s.date,tr),tr(s.place),tr(data.causes.first { $0.id==s.cause }?.name ?? ["",""])+(s.by=="-" ? "":" · "+data.name(s.by,war,tr))].joined(separator:" · ")).lineLimit(1).minimumScaleFactor(0.6)
                }else {Text(tr("Each shape is one battleship, carrier or cruiser. Its colour shows which navy or country sank it.","Jede Figur ist ein Schlachtschiff, Träger oder Kreuzer. Die Farbe zeigt, welches Land es versenkte.")).foregroundStyle(Color.quiet)}
            }.font(.system(size:23)).padding(.horizontal,20).frame(maxWidth:.infinity,minHeight:62,alignment:.leading).background(Color.tint,in:RoundedRectangle(cornerRadius:14))
            HStack(spacing:26) {ForEach(data.navies,id:\.id) {Mark(tone:data.tone($0.id),text:tr($0.names[war]))}}.font(.system(size:20)).foregroundStyle(Color.quiet)
            ScrollView {
                VStack(alignment:.leading,spacing:26) {
                    if let pair {
                        Button {self.pair=nil} label: {
                            Label(pair[1]=="-" ? tr("\(data.name(pair[0],war,tr)): lost by accident or own crew","\(data.name(pair[0],war,tr)): Verlust durch Unfall oder eigene Hand"):
                                tr("Lost by: \(data.name(pair[0],war,tr)), sunk by: \(data.name(pair[1],war,tr))","Verlust: \(data.name(pair[0],war,tr)), versenkt durch: \(data.name(pair[1],war,tr))"),systemImage:"xmark")
                        }.buttonStyle(.tv).accessibilityIdentifier("allLost")
                    }
                    ForEach(rows,id:\.navy) { row in
                        HStack(alignment:.top,spacing:30) {
                            VStack(alignment:.leading,spacing:4) {
                                Text(data.name(row.navy,war,tr)).font(.story(28))
                                Text(String(row.count)).font(.system(size:44,weight:.semibold))
                                Text(row.few).font(.system(size:19)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)
                            }.frame(width:260,alignment:.leading)
                            VStack(alignment:.leading,spacing:14) {
                                ForEach(row.groups,id:\.by) { group in
                                    VStack(alignment:.leading,spacing:6) {
                                        Text(data.name(group.by,war,tr)+" \(group.ships.count)").font(.system(size:19)).foregroundStyle(Color.quiet)
                                        Flow(spacing:6) {ForEach(group.ships,id:\.key) {ship($0)}}
                                    }
                                }
                            }.frame(maxWidth:.infinity,alignment:.leading)
                        }.padding(.top,16).overlay(alignment:.top) {Rectangle().fill(Color.hairline).frame(height:1.5)}.focusSection()
                    }
                    Reading {
                        Text(tr("The list holds ships that were finished and in service, also those raised and used again by others. A ship sunk by its own crew after enemy damage counts for the enemy. “Other navies” holds only losses of Italy, Austria-Hungary, Turkey and the Netherlands in these battles.","Die Liste enthält fertige Schiffe im Dienst, auch wenn andere sie später hoben und nutzten. Versenkte die eigene Besatzung ein Schiff nach feindlichen Treffern, zählt es für den Gegner. „Andere Marinen“ enthält nur Verluste Italiens, Österreich-Ungarns, der Türkei und der Niederlande in diesen Kämpfen."))
                        Text(tr("Britain includes the navies of Australia, Canada, India and New Zealand. Sources differ by whether they count ships raised again, scuttled ships and ships damaged beyond repair, so other lists can give slightly different numbers.","Zu Großbritannien zählen die Marinen von Australien, Indien, Kanada und Neuseeland. Quellen unterscheiden sich darin, ob sie gehobene, selbst versenkte und nicht mehr reparierte Schiffe zählen. Andere Listen können daher etwas abweichen."))
                    }.frame(maxWidth:1500)
                }.padding(.horizontal,90).padding(.top,6).padding(.bottom,70).frame(maxWidth:.infinity,alignment:.leading)
            }.padding(.horizontal,-90)
        }
        .onChange(of:focused) { _,now in if let now {chosen=data.wars[war].ships.first { $0.key==now }} }
    }
    @ViewBuilder private func ship(_ s:NaviesData.Ship)->some View {
        if let kind=data.kinds.first(where:{ $0.id==s.kind }) {
            let on=focused==s.key
            Hull(points:kind.points,scale:1.35).fill(data.tone(s.by))
                .frame(width:kind.wide*1.35,height:26).padding(8)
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
    let data:NaviesData
    let war:Int
    let tr:Lang
    let choose:([String])->Void
    var body: some View {
        let all=data.navies.map(\.id),ships=data.wars[war].ships,counts=Dictionary(grouping:ships) { $0.navy+$0.by }.mapValues(\.count),most=Double(counts.values.max() ?? 1)
        NavyPage(lead:tr("Battleships, carriers and cruisers. Choose a number to see the ships.","Schlachtschiffe, Träger und Kreuzer. Wähle eine Zahl, um die Schiffe zu sehen.")) {
            Grid(horizontalSpacing:0,verticalSpacing:0) {
                GridRow {
                    Text(tr("Lost by ↓ sunk by →","Verlust ↓ versenkt durch →")).foregroundStyle(Color.quiet).frame(width:300,alignment:.leading)
                    ForEach(all,id:\.self) {Mark(tone:data.tone($0),text:data.name($0,war,tr)).lineLimit(2).minimumScaleFactor(0.8).frame(maxWidth:.infinity,minHeight:62)}
                }.font(.system(size:19,weight:.semibold))
                ForEach(all.filter { $0 != "-" },id:\.self) { a in
                    GridRow {
                        Text(data.name(a,war,tr)).font(.system(size:24,weight:.semibold)).frame(width:300,alignment:.leading).frame(minHeight:84)
                        ForEach(all,id:\.self) { b in
                            Group {
                                if let n=counts[a+b] {
                                    Button {choose([a,b])} label: {Text(String(n)).font(.system(size:22,weight:.semibold)).monospacedDigit()}
                                        .buttonStyle(DiscButton(tone:data.tone(b),size:40+38*(Double(n)/most).squareRoot())).accessibilityIdentifier("sank \(a) \(b)")
                                        .accessibilityLabel(b=="-" ? tr("\(data.name(a,war,tr)) lost \(n) through accident or own crew","\(data.name(a,war,tr)) verlor \(n) durch Unfall oder eigene Hand"):
                                            tr("\(data.name(b,war,tr)) sank \(n) of \(data.name(a,war,tr))","\(data.name(b,war,tr)) versenkte \(n) von \(data.name(a,war,tr))"))
                                }else {Color.clear.frame(height:1)}
                            }.frame(maxWidth:.infinity,minHeight:84)
                        }
                    }.overlay(alignment:.top) {Rectangle().fill(Color.hairline).frame(height:1.5)}
                }
                GridRow {
                    Text(tr("Sunk in all","Zusammen")).frame(width:300,alignment:.leading).frame(minHeight:60)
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
    let data:NaviesData
    let war:Int
    let tr:Lang
    var body: some View {
        let list=data.wars[war].battles,won=data.navies.map { n in (n.id,list.count { $0.winner==n.id }) }.filter { $0.1>0 }
        NavyPage(lead:tr("A choice of the best known battles, with the side that won.","Eine Auswahl der bekanntesten Schlachten mit der siegreichen Seite.")) {
            HStack(spacing:30) {ForEach(won,id:\.0) { id,n in Mark(tone:data.tone(id),text:data.name(id,war,tr)+" \(n)") }}.font(.system(size:22)).foregroundStyle(Color.quiet)
            ForEach(list,id:\.date) {SeaFight(battle:$0,data:data,war:war,tr:tr)}
        }
    }
}
private struct SeaFight: View {
    let battle:NaviesData.Battle
    let data:NaviesData
    let war:Int
    let tr:Lang
    /// The other navies of the battles: Turkey in the first war, Italy and the Netherlands in the second.
    private func side(_ id:String)->String {
        if id=="ot" {return war==0 ? tr("Turkey","Türkei"):battle.losers==["ot"] ? tr("Italy","Italien"):tr("the Netherlands","Niederlande")}
        return (id=="us" || id=="ru" && war==1 ? tr("the ",""):"")+data.name(id,war,tr)
    }
    var body: some View {
        let against=battle.losers.map(side).joined(separator:", ")
        HStack(alignment:.top,spacing:30) {
            Text(WarsData.day(battle.date,tr)).font(.system(size:23)).foregroundStyle(Color.quiet).monospacedDigit().frame(width:280,alignment:.leading).padding(.top,16)
            Reading {
                Text(tr(battle.name)).font(.system(size:27,weight:.semibold))
                if battle.winner.isEmpty {Text(tr("No clear winner","Kein klarer Sieger"))}
                else {Mark(tone:data.tone(battle.winner),text:tr("Won by \(side(battle.winner)) against \(against)","Sieger: \(side(battle.winner)), Gegner: \(against)"))}
                Text(tr(battle.text)).foregroundStyle(Color.quiet)
            }
            if let goal=battle.goal {
                NavigationLink(value:goal.route) {Label(goal.kind=="battle" ? tr("Open the battle in 3D","Schlacht in 3D öffnen"):tr("Follow on the map","Auf der Karte verfolgen"),systemImage:goal.kind=="battle" ? "cube":"mappin")}.buttonStyle(.tv).padding(.top,14).accessibilityIdentifier("naval "+battle.date)
            }
        }.padding(.top,8).overlay(alignment:.top) {Rectangle().fill(Color.hairline).frame(height:1.5)}
    }
}

private struct TradeWar: View {
    let data:NaviesData
    let war:Int
    let tr:Lang
    private func million(_ n:Int)->String {
        guard n>=1_000_000 else {return tr.number(n)+tr(" tons"," Tonnen")}
        return (Double(n)/1e6).formatted(.number.precision(.fractionLength(0...1)).locale(tr.locale))+tr(" million tons"," Mio. Tonnen")
    }
    var body: some View {
        let w=data.wars[war],most=Double(w.more.map(\.tons).max() ?? 1)
        NavyPage(lead:tr("Most ships sunk were not warships. The bars compare the tonnage of merchant ships.","Die meisten versenkten Schiffe waren keine Kriegsschiffe. Die Balken vergleichen die Tonnage der Handelsschiffe.")) {
            ForEach(w.more,id:\.tons) { m in
                Reading {
                    Text(tr(m.name)).font(.system(size:27,weight:.semibold))
                    Text(tr.number(m.ships)).font(.system(size:36,weight:.semibold))+Text(tr(" ships, "," Schiffe, ")+million(m.tons))
                    RoundedRectangle(cornerRadius:5).fill(data.tone(m.navy)).frame(width:max(6,1500*Double(m.tons)/most),height:26)
                    Text(tr(m.text))
                    Text(tr("Source: ","Quelle: ")+m.source).font(.system(size:19)).foregroundStyle(Color.quiet)
                }
            }
            if let boats=w.uboats {
                let sum=boats.reduce(0) { $0+$1.count }
                Reading {
                    Text(tr("Who sank the \(sum) German U-boats","Wer die \(sum) deutschen U-Boote versenkte")).font(.system(size:27,weight:.semibold))
                    HStack(spacing:3) {ForEach(boats,id:\.navy) { b in data.tone(b.navy).frame(width:1500*Double(b.count)/Double(sum),height:44) }}.clipShape(RoundedRectangle(cornerRadius:6))
                    HStack(spacing:30) {ForEach(boats,id:\.navy) { b in Mark(tone:data.tone(b.navy),text:(b.navy=="-" ? tr("Shared, mines, accidents, unknown","Gemeinsam, Minen, Unfälle, unbekannt"):data.name(b.navy,war,tr))+" \(b.count)") }}
                    Text(tr("Source: ","Quelle: ")+"Roskill, The War at Sea, vol. III part 2").font(.system(size:19)).foregroundStyle(Color.quiet)
                }
            }
            NavigationLink(value:Destination.history(area:"ŭ")) {Label(tr("U-boats of both wars","U-Boote beider Kriege"),systemImage:"mappin.and.ellipse")}.buttonStyle(.tv)
        }
    }
}

private struct SailorsDead: View {
    let data:NaviesData
    let war:Int
    let tr:Lang
    var body: some View {
        NavyPage(lead:tr("Each full point stands for 1,000 dead sailors, each hollow one for 1,000 missing or captured.","Jeder volle Punkt steht für 1.000 tote Seeleute, jeder hohle für 1.000 Vermisste oder Gefangene.")) {
            LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:26,alignment:.top),count:3),alignment:.leading,spacing:26) {
                ForEach(data.wars[war].dead,id:\.navy) { d in
                    Reading {
                        Mark(tone:data.tone(d.navy),text:data.name(d.navy,war,tr)).font(.system(size:25,weight:.semibold))
                        Text((d.part ? tr("at least ","mindestens "):"")+tr.number(d.count)).font(.system(size:36,weight:.semibold))
                        if d.missing>0 {
                            let captured=d.navy != "uk" && d.navy != "fr"
                            Text(tr("and \(tr.number(d.missing)) missing","und \(tr.number(d.missing)) Vermisste")+(captured ? tr(" or captured"," oder Gefangene"):""))
                        }
                        Dots(count:max(1,Int((Double(d.count)/1000).rounded())),row:25,size:14,gap:6,tone:data.tone(d.navy),hollow:Int((Double(d.missing)/1000).rounded()))
                        Text(tr(d.text)+".")
                        Text(tr("Source: ","Quelle: ")+d.source).font(.system(size:19)).foregroundStyle(Color.quiet)
                    }
                }
            }
        }
    }
}
