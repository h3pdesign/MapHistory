import SwiftUI

struct ArmiesStart: Hashable {
    /// The war: "seven", "napoleon", "1" or "2".
    var war="2"
    var view="strength"
}

/// The armies of four wars from the Seven Years' War on, packed by scripts/tv-armies.mjs from src/armiesData.js and src/armiesGenerals.js.
struct ArmiesData: Decodable, Sendable {
    struct Army:Decodable,Sendable {let id,tone:String;let name:[String]}
    struct Figure:Decodable,Sendable {let wide,high:Double;let rings:[[[Double]]]}
    struct Strength:Decodable,Sendable {let army,source:String;let count,dead:Int;let text:[String]}
    /// Men and women under arms in each year in thousands, nothing where no number is known.
    struct Forces:Decodable,Sendable {let army:String;let list:[Int?]}
    struct Count:Decodable,Sendable {let army:String;let count:Int}
    struct Weapon:Decodable,Sendable {let name:[String];let list:[Count]}
    struct Model:Decodable,Sendable {let id:String;let army:String?;let name,type:[String];let weapon:String?}
    /// Strength and losses are one number, or the lowest and the highest where sources differ.
    struct Side:Decodable,Sendable {let army:String;let name:[String];let strength,losses:[Int]?}
    struct Battle:Decodable,Sendable {let id,date:String;let name,text:[String];let winner:Int?;let source:String?;let goal:WarGoal?;let sides:[Side]}
    struct General:Decodable,Sendable {let id,army,years,credit:String;let name,text,battles:[String]}
    struct Dead:Decodable,Sendable {let army,source:String;let count:Int;let name,text:[String]}
    struct War:Decodable,Sendable {
        let id,map,years,none:String
        let name,text:[String]
        let armies:[Army]
        let soldier:Figure
        let each,from:Int?
        let strengthText,forcesText,madeText:[String]?
        let madeSource:String?
        let strength:[Strength]?
        let forces:[Forces]?
        let made:[Weapon]?
        let models:[Model]
        let battles:[Battle]
        let generals:[General]
        let dot:Int
        let deadText:[String]
        let unknown:[String]?
        let dead:[Dead]
        func tone(_ id:String?)->Color {Color(hex:armies.first { $0.id==id }?.tone ?? none)}
        func name(_ id:String,_ tr:Lang)->String {armies.first { $0.id==id }.map { tr($0.name) } ?? ""}
    }
    let wars:[War]
    static let shared:ArmiesData?=CollectionFiles.read("worldwars/armies")
}

struct ArmiesTV: View {
    let start:ArmiesStart
    private let data=ArmiesData.shared
    @State private var war:String?
    @State private var view:String?
    /// The general whose battles are shown.
    @State private var general:String?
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
    private func page(_ data:ArmiesData)->some View {
        let w=data.wars.first { $0.id==war ?? start.war } ?? data.wars[data.wars.count-1],shown=view ?? start.view
        return VStack(alignment:.leading,spacing:16) {
            HStack(alignment:.firstTextBaseline,spacing:24) {
                Text(tr("The armies compared","Die Armeen im Vergleich")).font(.story(48))
                Text(w.years).font(.small).foregroundStyle(Color.quiet)
                Spacer()
                NavigationLink(value:Destination.navies(.init(war:w.id))) {Label(tr("The navies compared","Die Flotten im Vergleich"),systemImage:"ferry")}.buttonStyle(.tv).accessibilityIdentifier("armiesNavies")
                NavigationLink(value:Destination.history(area:w.map)) {Label(tr("Map of the war","Karte des Krieges"),systemImage:"mappin.and.ellipse")}.buttonStyle(.tv)
                MusicButton(tr:tr)
            }.focusSection()
            HStack(spacing:14) {
                ForEach(data.wars,id:\.id) { one in
                    Button(tr(one.name)) {war=one.id;general=nil}.buttonStyle(.tv(on:one.id==w.id)).accessibilityIdentifier("armyWar "+one.id)
                }
            }.frame(maxWidth:.infinity,alignment:.leading).focusSection()
            HStack(spacing:14) {
                ForEach([("strength",tr("Strength","Stärke")),("models",tr("Soldiers and weapons","Soldaten und Waffen")),("battles",tr("Battles","Schlachten")),("generals",tr("Generals","Generale")),("dead",tr("The dead","Tote"))],id:\.0) { id,name in
                    Button(name) {view=id;general=nil}.buttonStyle(.tv(on:shown==id)).accessibilityIdentifier("armies "+id)
                }
            }.frame(maxWidth:.infinity,alignment:.leading).focusSection()
            switch shown {
            case "models": ArmyModels(w:w,tr:tr).id(w.id)
            case "battles": LandBattles(w:w,tr:tr,general:$general).id(w.id+(general ?? ""))
            case "generals": Generals(w:w,tr:tr) {general=$0;view="battles"}.id(w.id)
            case "dead": SoldiersDead(w:w,tr:tr).id(w.id)
            default: StrengthPage(w:w,tr:tr).id(w.id)
            }
        }.padding(.horizontal,90).padding(.top,50)
    }
}

private struct ArmyPage<Content:View>: View {
    let lead:String
    @ViewBuilder let content:Content
    var body: some View {
        ScrollView {
            VStack(alignment:.leading,spacing:24) {
                Text(lead).font(.system(size:24)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true).frame(maxWidth:1500,alignment:.leading)
                content
            }.padding(.horizontal,90).padding(.top,4).padding(.bottom,70).frame(maxWidth:.infinity,alignment:.leading)
        }.padding(.horizontal,-90).focusSection()
    }
}
private struct Flag: View {
    let tone:Color
    let text:String
    var body: some View {HStack(spacing:10) {RoundedRectangle(cornerRadius:5).fill(tone).frame(width:20,height:20);Text(text)}}
}
private struct Origin: View {
    let text:String
    let tr:Lang
    var body: some View {Text(tr("Source: ","Quelle: ")+text).font(.system(size:19)).foregroundStyle(Color.quiet)}
}

/// A row of soldiers for each army, or the forces year by year and the weapons made in the Second World War.
private struct StrengthPage: View {
    let w:ArmiesData.War
    let tr:Lang
    private func million(_ n:Int)->String {
        guard n>=1_000_000 else {return tr.number(n)}
        return (Double(n)/1e6).formatted(.number.precision(.fractionLength(0...2)).locale(tr.locale))+tr(" million"," Millionen")
    }
    var body: some View {
        ArmyPage(lead:tr(w.text)+"\n"+tr(w.strengthText ?? w.forcesText ?? ["",""])) {
            if let forces=w.forces {
                let most=Double(forces.flatMap(\.list).compactMap { $0 }.max() ?? 1)
                LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:20),count:4),spacing:20) {
                    ForEach(forces,id:\.army) {Years(name:w.name($0.army,tr),tone:w.tone($0.army),list:$0.list,from:w.from ?? 1939,most:most,tr:tr)}
                }
            }
            if let made=w.made {
                Heading(text:tr("Weapons made","Gebaute Waffen"))
                HStack(alignment:.top,spacing:26) {
                    ForEach(made,id:\.name) { weapon in
                        let most=Double(weapon.list.map(\.count).max() ?? 1)
                        Reading {
                            Text(tr(weapon.name)).font(.system(size:26,weight:.semibold))
                            ForEach(weapon.list,id:\.army) { row in
                                VStack(alignment:.leading,spacing:4) {
                                    HStack {Text(w.name(row.army,tr));Spacer();Text(tr.number(row.count)).fontWeight(.semibold).monospacedDigit()}.font(.system(size:22))
                                    RoundedRectangle(cornerRadius:4).fill(w.tone(row.army)).frame(width:max(4,500*Double(row.count)/most),height:16)
                                }
                            }
                        }
                    }
                }
                Text(tr(w.madeText ?? ["",""])).font(.system(size:22)).foregroundStyle(Color.quiet)
                if let source=w.madeSource {Origin(text:source,tr:tr)}
            }
            ForEach(w.strength ?? [],id:\.army) { s in
                let each=Double(w.each ?? 1),all=Int((Double(s.count)/each).rounded()),fallen=Int((Double(s.dead)/each).rounded())
                HStack(alignment:.center,spacing:30) {
                    Reading {
                        Flag(tone:w.tone(s.army),text:w.name(s.army,tr)).font(.system(size:26,weight:.semibold))
                        Text(million(s.count)).font(.system(size:38,weight:.semibold))
                        Text(tr(s.text))
                        if s.dead>0 {Text(tr("\(tr.number(Double(s.dead)/Double(s.count)*100)) in 100 died","\(tr.number(Double(s.dead)/Double(s.count)*100)) von 100 starben"))}
                        Origin(text:s.source,tr:tr)
                    }.frame(width:520)
                    Ranks(figure:w.soldier,count:all,fallen:fallen,tone:w.tone(s.army))
                }.overlay(alignment:.top) {Rectangle().fill(Color.hairline).frame(height:1.5).offset(y:-12)}
            }
            Reading {
                Text(tr("What the numbers count","Was die Zahlen zählen")).font(.system(size:26,weight:.semibold))
                Text(tr("Sources differ, often by a third or more, by who is counted and on which day. Each number here comes from the source beside it, and where we found none, the page says so. A battle of several days stands at the last day the source counts; Gorlice, the Brusilov offensive, Caporetto and the landing in Normandy stand at their first. Portraits and texts on the generals are a choice, not a ranking.","Die Quellen weichen oft um ein Drittel und mehr voneinander ab, je nachdem, wer an welchem Tag gezählt wird. Jede Zahl stammt aus der Quelle daneben, und wo wir keine fanden, sagt es die Seite. Eine Schlacht über mehrere Tage steht beim letzten Tag, den die Quelle zählt, Gorlice, die Brussilow-Offensive, Karfreit und die Landung in der Normandie beim ersten. Die Auswahl der Generale ist keine Rangliste."))
            }.frame(maxWidth:1500)
        }
    }
}
private struct Ranks: View {
    let figure:ArmiesData.Figure
    let count,fallen:Int
    let tone:Color
    var body: some View {
        let row=44,k=1.75,step=26.0,high=figure.high*k+8
        Canvas { ctx,_ in
            let shape=Path { path in
                for ring in figure.rings {path.addLines(ring.map { CGPoint(x:$0[0]*k,y:$0[1]*k) });path.closeSubpath()}
            }
            for i in 0..<count {
                let one=shape.applying(.init(translationX:Double(i%row)*step+2,y:Double(i/row)*high+2))
                if i>=count-fallen {ctx.stroke(one,with:.color(tone),lineWidth:1.5)} else {ctx.fill(one,with:.color(tone))}
            }
        }.frame(width:Double(row)*step,height:Double((count+row-1)/row)*high).accessibilityHidden(true)
    }
}
private struct Years: View {
    let name:String
    let tone:Color
    let list:[Int?]
    let from:Int
    let most:Double
    let tr:Lang
    @FocusState private var focused:Bool
    var body: some View {
        let top=list.compactMap { $0 }.max()
        VStack(alignment:.leading,spacing:10) {
            Flag(tone:tone,text:name).font(.system(size:25,weight:.semibold))
            HStack(alignment:.bottom,spacing:8) {
                ForEach(list.indices,id:\.self) { i in
                    VStack(spacing:3) {
                        if let n=list[i] {
                            Text(tr.number(Double(n)/1000,digits:1)).font(.system(size:19,weight:n==top ? .bold:.regular)).foregroundStyle(n==top ? Color.ink:Color.quiet)
                            UnevenRoundedRectangle(topLeadingRadius:4,topTrailingRadius:4).fill(tone).frame(height:max(3,150*Double(n)/most))
                        }
                        Rectangle().fill(Color.hairline).frame(height:1.5)
                        Text("’\((from+i)%100)").font(.system(size:19)).foregroundStyle(Color.quiet)
                    }.frame(maxWidth:.infinity)
                }
            }.frame(height:212,alignment:.bottom)
        }.padding(16).background(focused ? Color.tint:.clear,in:RoundedRectangle(cornerRadius:14)).overlay {RoundedRectangle(cornerRadius:14).strokeBorder(Color.hairline,lineWidth:1.5)}
            .focusable().focused($focused).focusEffectDisabled().accessibilityElement(children:.ignore)
            .accessibilityLabel(name+": "+list.indices.compactMap { i in list[i].map { "\(from+i) "+tr.number(Double($0)/1000,digits:1) } }.joined(separator:", ")).accessibilityIdentifier("forces "+name)
    }
}

private struct ArmyModels: View {
    let w:ArmiesData.War
    let tr:Lang
    var body: some View {
        let men=w.models.filter { $0.weapon==nil }
        ArmyPage(lead:tr("Every picture opens a model that you can turn, with strength, equipment and sources.","Jedes Bild öffnet ein Modell zum Drehen, mit Stärke, Ausrüstung und Quellen.")) {
            row(tr("Soldiers","Soldaten"),men)
            row(tr("Tanks","Panzer"),w.models.filter { $0.weapon=="tank" })
            row(tr("Cannons","Kanonen"),w.models.filter { $0.weapon=="cannon" })
        }
    }
    @ViewBuilder private func row(_ name:String,_ list:[ArmiesData.Model])->some View {
        if !list.isEmpty {
            Heading(text:name)
            LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:26,alignment:.top),count:5),alignment:.leading,spacing:30) {
                ForEach(list,id:\.id) { m in
                    NavigationLink(value:Destination.ships(.init(ship:m.id))) {
                        VStack(alignment:.leading,spacing:6) {
                            DrawingImage(file:"ships/land-"+m.id+".webp",size:528,ground:Color.tint).frame(height:210)
                            VStack(alignment:.leading,spacing:4) {
                                Text(tr(m.name)).font(.system(size:23,weight:.semibold)).lineLimit(2)
                                HStack(alignment:.firstTextBaseline,spacing:8) {
                                    if m.army != nil {RoundedRectangle(cornerRadius:4).fill(w.tone(m.army)).frame(width:15,height:15)}
                                    Text(tr(m.type)).font(.system(size:20)).foregroundStyle(Color.quiet).lineLimit(1)
                                }
                            }.padding(.horizontal,14).padding(.bottom,14)
                        }.frame(maxWidth:.infinity,alignment:.leading)
                    }.buttonStyle(CoverButton()).accessibilityLabel(tr(m.name)).accessibilityIdentifier("army model "+m.id)
                }
            }
        }
    }
}

/// Full bars show the men on each side, hatched ones the losses. All battles of a war share one scale.
private struct LandBattles: View {
    let w:ArmiesData.War
    let tr:Lang
    @Binding var general:String?
    static func middle(_ v:[Int]?)->Double {v.map { Double($0.reduce(0,+))/Double(max(1,$0.count)) } ?? 0}
    var body: some View {
        let who=w.generals.first { $0.id==general },list=w.battles.filter { who?.battles.contains($0.id) ?? true }
        let most=w.battles.flatMap(\.sides).flatMap { [Self.middle($0.strength),Self.middle($0.losses)] }.max() ?? 1
        ArmyPage(lead:tr("Full bars show the men on each side, hatched ones the dead, wounded, missing and captured. All battles of a war share one scale. In long battles new troops kept arriving, so an army could lose more men than it had on one day.","Volle Balken zeigen die Soldaten jeder Seite, schraffierte die Toten, Verwundeten, Vermissten und Gefangenen. Alle Schlachten eines Krieges haben denselben Maßstab. In langen Schlachten kamen neue Truppen nach, daher konnte ein Heer mehr Soldaten verlieren, als es an einem Tag hatte.")) {
            if let who {
                Button {general=nil} label: {Label(tr("Battles of ","Schlachten von ")+tr(who.name),systemImage:"xmark")}.buttonStyle(.tv).accessibilityIdentifier("allLandBattles")
            }
            ForEach(list,id:\.id) {LandBattle(battle:$0,w:w,most:most,tr:tr)}
        }
    }
}
private struct LandBattle: View {
    let battle:ArmiesData.Battle
    let w:ArmiesData.War
    let most:Double
    let tr:Lang
    var body: some View {
        HStack(alignment:.top,spacing:34) {
            Reading {
                Text(WarsData.day(battle.date,tr)).font(.system(size:21)).foregroundStyle(Color.quiet)
                Text(tr(battle.name)).font(.system(size:28,weight:.semibold))
                if battle.winner==nil {Text(tr("No clear winner","Kein klarer Sieger")).font(.system(size:22,weight:.semibold))}
                Text(tr(battle.text)).foregroundStyle(Color.quiet)
                if let source=battle.source {Origin(text:source,tr:tr)} else {Text(tr("Sources on the page of the battle","Quellen auf der Seite der Schlacht")).font(.system(size:19)).foregroundStyle(Color.quiet)}
            }.frame(width:680)
            VStack(alignment:.leading,spacing:18) {
                ForEach(battle.sides.indices,id:\.self) { i in
                    let side=battle.sides[i],tone=w.tone(side.army)
                    VStack(alignment:.leading,spacing:6) {
                        HStack(spacing:14) {
                            Flag(tone:tone,text:tr(side.name)).font(.system(size:24,weight:.semibold))
                            if battle.winner==i {Text(tr("won","Sieger")).font(.system(size:20)).foregroundStyle(Color.accent)}
                        }
                        bar(side.strength,tone,false,tr("men","Mann"))
                        bar(side.losses,tone,true,tr("lost","Verluste"))
                    }
                }
            }.padding(.top,16).frame(maxWidth:.infinity,alignment:.leading).accessibilityElement(children:.combine)
            if let goal=battle.goal {
                NavigationLink(value:goal.route) {Label(goal.kind=="battle" ? tr("In 3D","In 3D"):tr("On the map","Auf der Karte"),systemImage:goal.kind=="battle" ? "cube":"mappin")}.buttonStyle(.tv).padding(.top,16).accessibilityIdentifier("land "+battle.id)
            }
        }.padding(.top,8).overlay(alignment:.top) {Rectangle().fill(Color.hairline).frame(height:1.5)}
    }
    @ViewBuilder private func bar(_ men:[Int]?,_ tone:Color,_ hatched:Bool,_ label:String)->some View {
        HStack(spacing:14) {
            if let men {
                Bar(tone:tone,hatched:hatched).frame(width:max(3,480*LandBattles.middle(men)/most),height:22)
                Text(men.map { tr.number($0) }.joined(separator:"–")).fontWeight(.semibold).monospacedDigit()+Text(" "+label).foregroundStyle(Color.quiet)
            }else {Text(label+": "+tr("no number","keine Zahl")).foregroundStyle(Color.quiet)}
        }.font(.system(size:21)).lineLimit(1)
    }
}
private struct Bar: View {
    let tone:Color
    let hatched:Bool
    var body: some View {
        if hatched {
            Canvas { ctx,size in
                let lines=Path { path in
                    for x in stride(from:-size.height,to:size.width,by:8) {path.move(to:CGPoint(x:x,y:size.height));path.addLine(to:CGPoint(x:x+size.height,y:0))}
                }
                ctx.stroke(lines,with:.color(tone),lineWidth:3)
            }.background(tone.opacity(0.18)).overlay {Rectangle().strokeBorder(tone,lineWidth:1.5)}
        }else {Rectangle().fill(tone)}
    }
}

/// A choice of commanders. Selecting one shows the battles in which they led.
private struct Generals: View {
    let w:ArmiesData.War
    let tr:Lang
    let choose:(String)->Void
    var body: some View {
        let armies=w.armies.filter { a in w.generals.contains { $0.army==a.id } }
        ArmyPage(lead:tr("A choice of the best known commanders. Select one with battles to see them.","Eine Auswahl der bekanntesten Befehlshaber. Wähle einen mit Schlachten, um sie zu sehen.")) {
            ForEach(armies,id:\.id) { army in
                Flag(tone:w.tone(army.id),text:tr(army.name)).font(.story(30))
                LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:26,alignment:.top),count:3),alignment:.leading,spacing:26) {
                    ForEach(w.generals.filter { $0.army==army.id },id:\.id) { g in
                        Button {if !g.battles.isEmpty {choose(g.id)}} label: {
                            HStack(alignment:.top,spacing:18) {
                                DrawingImage(file:"armies/"+g.id+".webp",size:240,ground:Color.tint).frame(width:150,height:180).clipShape(RoundedRectangle(cornerRadius:10))
                                VStack(alignment:.leading,spacing:6) {
                                    Text(tr(g.name)).font(.system(size:25,weight:.semibold)).fixedSize(horizontal:false,vertical:true)
                                    Text(g.years).font(.system(size:20)).foregroundStyle(Color.quiet)
                                    Text(tr(g.text)).font(.system(size:21)).fixedSize(horizontal:false,vertical:true)
                                    if !g.battles.isEmpty {
                                        Text(g.battles.compactMap { id in w.battles.first { $0.id==id }.map { String(tr($0.name).split(separator:",")[0]) } }.joined(separator:" · ")).font(.system(size:20,weight:.semibold)).foregroundStyle(Color.accent).fixedSize(horizontal:false,vertical:true)
                                    }
                                }.multilineTextAlignment(.leading)
                            }.padding(16).frame(maxWidth:.infinity,alignment:.leading)
                        }.buttonStyle(CoverButton()).accessibilityLabel(tr(g.name)).accessibilityIdentifier("general "+g.id)
                    }
                }
            }
            Reading {
                Text(tr("Sources of the portraits","Quellen der Bildnisse")).font(.system(size:24,weight:.semibold))
                Text(tr("All from Wikimedia Commons, cut to the head.","Alle von Wikimedia Commons, auf den Kopf zugeschnitten."))
                Text(w.generals.map { tr($0.name)+": "+$0.credit }.joined(separator:" · ")).font(.system(size:19)).foregroundStyle(Color.quiet)
            }
        }
    }
}

private struct SoldiersDead: View {
    let w:ArmiesData.War
    let tr:Lang
    var body: some View {
        ArmyPage(lead:tr(w.deadText)) {
            LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:26,alignment:.top),count:3),alignment:.leading,spacing:26) {
                ForEach(w.dead,id:\.army) { d in
                    Reading {
                        Flag(tone:w.tone(d.army),text:tr(d.name)).font(.system(size:25,weight:.semibold))
                        Text(tr.number(d.count)).font(.system(size:36,weight:.semibold))
                        Dots(count:max(1,Int((Double(d.count)/Double(w.dot)).rounded())),row:25,size:14,gap:6,tone:w.tone(d.army))
                        Text(tr(d.text)+".")
                        Origin(text:d.source,tr:tr)
                    }
                }
            }
            if let unknown=w.unknown {Text(tr(unknown)).font(.system(size:22)).foregroundStyle(Color.quiet)}
        }
    }
}
