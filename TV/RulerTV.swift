import SwiftUI

/// Figures, ratings and the comparison of rulers and consuls, packed by scripts/tv-rulers.mjs from the pages of the website.
struct RulerBook: Decodable, Sendable {
    /// Everybody who has marks: totals for each of the four ways to weigh them.
    struct Rated:Decodable,Sendable {let key:String;let totals:[Int];let marks:[Double?];let years:Double;let won:Int}
    struct Words:Decodable,Sendable {let rated,long,marks,quiet:[String]}
    struct List:Decodable,Sendable {
        let scale,voices:[[String]]
        let bounds:[Int]
        let sources:[String]
        let average:[Double]
        let count:Int
        let rated:[Rated]
        let words:Words
    }
    struct Tick:Decodable,Sendable {let at:Double;let value:[String]}
    struct Term:Decodable,Sendable {let key,tone:String;let from,to:Double;let when:[String]}
    struct Line:Decodable,Sendable {let terms:[Term];let axis:[Tick]}
    let views,marks,short:[[String]]
    let rulers:List
    let consuls:List?
    let line:Line?
    private let pages:[String:String]
    func page(_ key:String)->RulerPage? {pages[key].flatMap { try? JSONDecoder().decode(RulerPage.self,from:Data($0.utf8)) }}
}
struct RulerPage: Decodable, Sendable {
    struct Tile:Decodable,Sendable {let tone:Int;let sign:String;let value,label:[String];let note:[String]?}
    struct Result:Decodable,Sendable {let total,low,high,level,rank:Int;let steps:[[String]]}
    struct Voice:Decodable,Sendable {let mark:Double?;let word:[String]}
    struct Rating:Decodable,Sendable {let plus,minus:[String];let results:[Result];let voices:[Voice];let after:[String]?}
    struct Battle:Decodable,Sendable {let when,name:[String];let kind:String;let led:Bool;let event:Int?}
    struct Dot:Decodable,Sendable {let at:Double;let kind:String;let up:Int}
    struct Mark:Decodable,Sendable {let at:Double;let value,text:[String]}
    struct Life:Decodable,Sendable {let reigns:[[Double]];let offices:[[Double]]?;let dots:[Dot];let labels:[Mark];let note:[String]}
    struct Row:Decodable,Sendable {let when,name:[String];let office:Bool?;let event:Int?}
    struct Spot:Decodable,Sendable {let at:[Double];let kind:String;let rows:[Row]}
    struct Places:Decodable,Sendable {let frame:[Double];let spots:[Spot]}
    struct Kin:Decodable,Sendable {let key:String;let how:[String]}
    struct Family:Decodable,Sendable {let kin:[Kin];let marks,own:[Double]?;let axis:[RulerBook.Tick]?;let text:[String]?}
    struct Side:Decodable,Sendable {let when,keys:[String]}
    struct Near:Decodable,Sendable {let key:String;let when:[String];let kin:[String]?}
    struct Heirs:Decodable,Sendable {let before,after:Near?;let place:[String]}
    let consul:Bool?
    let tiles:[Tile]
    let rating:Rating?
    let none:[String]?
    let battles:[Battle]
    let life:Life?
    let career,meanwhile:[Row]?
    let places:Places?
    let family:Family?
    let around:[Side]?
    let heirs:Heirs?
}

private let tones=["#ec4647","#257de0","#f2a600","#6a4ce2","#00b894","#f47230","#9aa5a1"].map { Color(hex:$0) }
private func outcome(_ kind:String)->Color {kind=="won" ? tones[4]:kind=="lost" ? tones[0]:kind=="open" ? tones[6]:.clear2}
private extension Color {static let clear2=Color(hex:"#0b5c49")}

/// The coloured figures at the top of a page.
struct FigureTiles: View {
    let tiles:[RulerPage.Tile]
    let tr:Lang
    var body: some View {
        LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:16,alignment:.top),count:3),spacing:16) {
            ForEach(tiles.indices,id:\.self) { i in
                let t=tiles[i]
                VStack(alignment:.leading,spacing:3) {
                    HStack(alignment:.top) {Text(tr(t.value)).font(.system(size:30,weight:.semibold)).lineLimit(2).minimumScaleFactor(0.7);Spacer();Image(systemName:t.sign).foregroundStyle(tones[t.tone])}
                    Text(tr(t.label)).font(.system(size:20))
                    if let n=t.note {Text(tr(n)).font(.system(size:18)).foregroundStyle(Color.quiet)}
                }.frame(maxWidth:.infinity,minHeight:104,alignment:.topLeading).padding(16).background(tones[t.tone].opacity(0.13),in:RoundedRectangle(cornerRadius:14))
                .accessibilityElement(children:.combine)
            }
        }.focusable().focusEffectDisabled()
    }
}

/// The board below the dates of a person.
struct RulerBoard: View {
    let file:String
    let p:LineageData.Person
    let book:LineageBook
    let tr:Lang
    @State private var rulers:RulerBook?
    @State private var page:RulerPage?
    @State private var weight=0
    @State private var rival:String?
    @FocusState private var strip:Bool
    var body: some View {
        VStack(alignment:.leading,spacing:26) {
            if let rulers,let page,let list=page.consul==true ? rulers.consuls:rulers.rulers {
                FigureTiles(tiles:page.tiles,tr:tr).accessibilityIdentifier("rulerTiles")
                if let r=page.rating {
                    Reading {
                        Label(tr(r.plus)+".",systemImage:"hand.thumbsup.fill").labelStyle(Signed(tone:tones[4]))
                        Label(tr(r.minus)+".",systemImage:"hand.thumbsdown.fill").labelStyle(Signed(tone:tones[0]))
                    }
                }
                if let heirs=page.heirs,let line=rulers.line {succession(heirs,line)}
                if let r=page.rating {ability(r,list,rulers);popularity(r,list)}
                else if let none=page.none {title(tr("How capable?","Wie fähig?"));Reading {Text(tr(none))}}
                if let life=page.life {lived(life,page)}
                if page.rating != nil {battles(page,list)}
                if let career=page.career {
                    title(tr("Career","Laufbahn"))
                    rows(career,"career")
                    note(tr("The filled points are the years as consul. Lines with a pin name their source on the map.","Die vollen Punkte sind die Jahre als Konsul. Zeilen mit Nadel nennen ihre Quelle auf der Karte."))
                }
                if let places=page.places {PlacesMap(places:places,area:book.data.area,tr:tr)}
                if page.rating != nil {comparison(list,rulers)}
                if let list=page.meanwhile {
                    title(list.contains { $0.office==true } ? tr("What happened in these years","Was in diesen Jahren geschah"):tr("What happened around that time","Was um diese Zeit geschah"))
                    rows(list,"meanwhile")
                }
                if let around=page.around {years(around)}
                if let family=page.family {kin(family)}
            }
        }
        .task(id:p.key) {
            if rulers==nil {let file=file;self.rulers=await Task.detached {CollectionFiles.read("lineages/"+file+"-pages")}.value}
            guard let rulers else {return}
            page=rulers.page(p.key)
            let order=(page?.consul==true ? rulers.consuls:rulers.rulers)?.rated.map(\.key) ?? []
            // The one before is the most natural rival.
            if let i=order.firstIndex(of:p.key) {rival=i>0 ? order[i-1]:order.dropFirst().first}
        }
    }
    private func title(_ text:String)->some View {Text(text).font(.story(32)).padding(.leading,16).padding(.top,14).accessibilityAddTraits(.isHeader)}
    private func note(_ text:String)->some View {Text(text).font(.system(size:19)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true).padding(.leading,16)}
    private func name(_ key:String)->String {book.people[key].map { tr($0.name) } ?? key}

    // How capable ---------------------------------------------------------------------
    private func ability(_ r:RulerPage.Rating,_ list:RulerBook.List,_ rulers:RulerBook)->some View {
        let now=r.results[weight],own=list.rated.first { $0.key==p.key }
        return VStack(alignment:.leading,spacing:18) {
            title(tr("How capable?","Wie fähig?"))
            HStack(spacing:12) {
                Text(tr("What counts most?","Was zählt am meisten?")).font(.system(size:22)).foregroundStyle(Color.quiet)
                ForEach(rulers.views.indices,id:\.self) { i in
                    Button(tr(rulers.views[i])) {weight=i}.buttonStyle(.tv(on:weight==i)).accessibilityIdentifier("weight \(i)")
                }
            }.padding(.leading,16).focusSection()
            HStack(alignment:.top,spacing:44) {
                VStack(spacing:6) {
                    Dial(result:now,bounds:list.bounds).frame(width:380,height:212)
                        .overlay(alignment:.bottom) {
                            VStack(spacing:0) {
                                Text("\(now.total)").font(.story(62)).accessibilityIdentifier("rulerResult")
                                Text(tr(list.scale[now.level])).font(.label)
                            }
                        }
                    Text(tr("Place","Platz")+" \(now.rank) "+tr("of","von")+" \(list.count) "+tr(list.words.rated)).font(.system(size:22,weight:.semibold)).padding(.top,8)
                    Text(tr("Likely between \(now.low) and \(now.high)","Wahrscheinlich zwischen \(now.low) und \(now.high)")).font(.system(size:20)).foregroundStyle(Color.quiet)
                }.frame(width:400)
                VStack(alignment:.leading,spacing:13) {
                    ForEach(rulers.marks.indices,id:\.self) { i in
                        let mark=own?.marks[i] ?? nil
                        VStack(alignment:.leading,spacing:4) {
                            HStack {Text(tr(rulers.marks[i]));Spacer();Text(mark.map { "\(Int($0))" } ?? "–").fontWeight(.semibold)}.font(.system(size:22))
                            GeometryReader { box in
                                ZStack(alignment:.leading) {
                                    Capsule().fill(Color.black.opacity(0.07))
                                    if let mark {Capsule().fill(tones[i]).frame(width:max(10,box.size.width*mark/10))}
                                    Rectangle().fill(Color.ink).frame(width:3,height:18).offset(x:box.size.width*list.average[i]/10-1)
                                }
                            }.frame(height:12)
                        }.accessibilityElement(children:.combine)
                    }
                }.frame(maxWidth:.infinity)
            }.padding(.horizontal,16)
            Reading {
                Text(tr("How this is worked out","So wird gerechnet")).fontWeight(.semibold)
                ForEach(now.steps.indices,id:\.self) {Text("\($0+1). "+tr(now.steps[$0]))}
                Text(tr("Marks from 0 to 10, our own judgement and no measurement. ","Noten von 0 bis 10, unser eigenes Urteil und keine Messung. ")+tr(list.words.marks)).font(.system(size:20)).foregroundStyle(Color.quiet)
                Text(tr("To read on: ","Zum Weiterlesen: ")+list.sources.joined(separator:" · ")).font(.system(size:20)).foregroundStyle(Color.quiet)
            }
        }
    }
    private func popularity(_ r:RulerPage.Rating,_ list:RulerBook.List)->some View {
        VStack(alignment:.leading,spacing:14) {
            title(tr("How popular?","Wie beliebt?"))
            Reading {
                ForEach(r.voices.indices,id:\.self) { i in
                    let v=r.voices[i]
                    HStack(spacing:18) {
                        Text(tr(list.voices[i])).frame(width:250,alignment:.leading)
                        GeometryReader { box in
                            ZStack(alignment:.leading) {
                                Capsule().fill(Color.black.opacity(0.07))
                                if let mark=v.mark {
                                    Capsule().fill(mark<5 ? tones[0]:tones[1]).frame(width:max(8,abs(mark-5)/10*box.size.width)).offset(x:min(mark,5)/10*box.size.width)
                                }
                                Rectangle().fill(Color.ink.opacity(0.5)).frame(width:2,height:22).offset(x:box.size.width/2-1)
                            }
                        }.frame(height:14)
                        Text(tr(v.word)).fontWeight(.semibold).foregroundStyle(v.mark==nil ? Color.quiet:Color.ink).frame(width:170,alignment:.leading)
                    }.accessibilityElement(children:.combine)
                }
                if let after=r.after {Label(tr(after)+".",systemImage:"star.fill").labelStyle(Signed(tone:tones[2]))}
                Text(tr("Our own judgement from general knowledge, no survey or measurement.","Unser eigenes Urteil nach allgemeinem Wissen, keine Umfrage oder Messung.")).font(.system(size:20)).foregroundStyle(Color.quiet)
            }
        }
    }

    // Life and battles -------------------------------------------------------------------
    private func lived(_ life:RulerPage.Life,_ page:RulerPage)->some View {
        let high=Double(life.dots.map(\.up).max() ?? -1)+1
        return VStack(alignment:.leading,spacing:14) {
            title(page.consul==true ? tr("Life and office","Leben und Amt"):tr("Life and rule","Leben und Herrschaft"))
            Reading {
                GeometryReader { box in
                    let w=box.size.width,floor=high*20+8
                    ZStack(alignment:.topLeading) {
                        RoundedRectangle(cornerRadius:6).fill(Color.black.opacity(0.07)).frame(height:26).offset(y:floor)
                        ForEach(life.reigns.indices,id:\.self) { i in bar(life.reigns[i],w,floor,26,.clear2.opacity(life.offices==nil ? 1:0.45)) }
                        ForEach((life.offices ?? []).indices,id:\.self) { i in bar(life.offices?[i] ?? [0,0],w,floor,26,.clear2) }
                        ForEach(life.dots.indices,id:\.self) { i in
                            Circle().fill(outcome(life.dots[i].kind)).frame(width:16,height:16).offset(x:life.dots[i].at*w-8,y:floor-20-Double(life.dots[i].up)*20)
                        }
                        ForEach(life.labels.indices,id:\.self) { i in
                            let l=life.labels[i],end=l.at>0.78,start=l.at<0.22
                            VStack(alignment:end ? .trailing:start ? .leading:.center,spacing:0) {
                                Text(tr(l.value)).fontWeight(.semibold);Text(tr(l.text)).foregroundStyle(Color.quiet)
                            }.font(.system(size:19)).fixedSize().frame(width:240,alignment:end ? .trailing:start ? .leading:.center)
                            // The second of two that begin close together stands a row lower.
                            .offset(x:l.at*w-(end ? 240:start ? 0:120),y:floor+34+(i==1 && l.at<0.24 || i==life.labels.count-2 && i>0 && l.at>0.76 ? 52:0))
                        }
                    }
                }.frame(height:high*20+146)
                Text(tr(life.note)).font(.system(size:20)).foregroundStyle(Color.quiet)
            }
        }
    }
    private func bar(_ from:[Double],_ w:Double,_ y:Double,_ high:Double,_ tone:Color)->some View {
        RoundedRectangle(cornerRadius:4).fill(tone).frame(width:max(5,(from[1]-from[0])*w),height:high).offset(x:from[0]*w,y:y)
    }
    @ViewBuilder private func battles(_ page:RulerPage,_ list:RulerBook.List)->some View {
        if page.battles.isEmpty {title(tr("Battles","Schlachten"));Reading {Text(tr(list.words.quiet))}}
        else {
            title(tr("Battles and campaigns","Schlachten und Feldzüge"))
            HStack(spacing:4) {
                ForEach([("won",tr("Won","Gewonnen")),("open",tr("Undecided","Unentschieden")),("lost",tr("Lost","Verloren"))].filter { k in page.battles.contains { $0.kind==k.0 } },id:\.0) { kind,word in
                    let n=page.battles.count { $0.kind==kind }
                    (Text("\(n) ").fontWeight(.bold)+Text(word)).font(.system(size:21)).padding(.vertical,8).padding(.horizontal,14).background(outcome(kind).opacity(0.25),in:RoundedRectangle(cornerRadius:8))
                }
            }.padding(.leading,16)
            ForEach(page.battles.indices,id:\.self) { i in
                let b=page.battles[i],who=b.led ? tr("in person","selbst dabei"):tr("through others","durch andere")
                line(b.when,tr(b.name),b.event,"battle \(i)",who) {Circle().fill(outcome(b.kind)).frame(width:16,height:16)}
            }
            note(tr("The best known ones, not all. Those with a pin name their source on the map. The choice, the other results and who commanded are our own judgement.","Die bekanntesten, nicht alle. Die mit Nadel nennen ihre Quelle auf der Karte. Auswahl, übrige Ergebnisse und Führung sind unser eigenes Urteil."))
        }
    }
    private func rows(_ list:[RulerPage.Row],_ id:String)->some View {
        VStack(alignment:.leading,spacing:4) {
            ForEach(list.indices,id:\.self) { i in
                line(list[i].when,tr(list[i].name),list[i].event,id+" \(i)","") {
                    Circle().fill(list[i].office==true ? Color.clear2:.white).overlay {Circle().stroke(Color.clear2,lineWidth:3)}.frame(width:16,height:16)
                }
            }
        }
    }
    /// A line that leads to its event on the map, where it has one.
    @ViewBuilder private func line(_ when:[String],_ name:String,_ event:Int?,_ id:String,_ more:String,@ViewBuilder _ sign:()->some View)->some View {
        let content=HStack(spacing:16) {
            sign()
            Text(tr(when)).frame(width:130,alignment:.leading).opacity(0.75)
            Text(name).lineLimit(nil).frame(maxWidth:.infinity,alignment:.leading)
            if !more.isEmpty {Text(more).font(.system(size:19)).opacity(0.75)}
            Image(systemName:"mappin").opacity(event==nil ? 0:1)
        }.font(.system(size:23))
        if let event {NavigationLink(value:Destination.history(area:book.data.area,event:event)) {content}.buttonStyle(.tv(.row)).accessibilityIdentifier(id)}
        else {PlainRow {content}}
    }

    // Comparison -------------------------------------------------------------------------
    private func comparison(_ list:RulerBook.List,_ rulers:RulerBook)->some View {
        let own=list.rated.first { $0.key==p.key },other=list.rated.first { $0.key==rival }
        return VStack(alignment:.leading,spacing:18) {
            title(tr("In comparison","Im Vergleich"))
            strip(list)
            if let own,let other {
                HStack(alignment:.top,spacing:40) {
                    Radar(ours:own.marks,theirs:other.marks,names:rulers.short.map { tr($0) }).frame(width:440,height:400)
                    VStack(alignment:.leading,spacing:9) {
                        HStack(spacing:14) {
                            Spacer()
                            head(p.key,tones[1]);head(other.key,tones[5])
                        }
                        duel(tr("Result","Ergebnis"),Double(own.totals[weight]),Double(other.totals[weight]))
                        ForEach(rulers.marks.indices,id:\.self) {duel(tr(rulers.marks[$0]),own.marks[$0],other.marks[$0])}
                        duel(tr(list.words.long),own.years,other.years,1)
                        duel(tr("Battles won (of those listed)","Gewonnene Schlachten (der genannten)"),Double(own.won),Double(other.won))
                        Button {book.visit(other.key)} label: {Label(tr("Open the page of ","Seite öffnen: ")+name(other.key),systemImage:"arrow.right.circle")}.buttonStyle(.tv).padding(.top,8).accessibilityIdentifier("openRival")
                    }
                }.padding(.horizontal,16)
            }
        }
    }
    private func head(_ key:String,_ tone:Color)->some View {
        VStack(spacing:4) {
            if let q=book.people[key] {LineageFace(p:q,tr:tr,size:64).clipShape(Circle()).overlay {Circle().stroke(tone,lineWidth:4)}}
            Text(name(key)).font(.system(size:19,weight:.semibold)).lineLimit(2).multilineTextAlignment(.center).minimumScaleFactor(0.7)
        }.frame(width:130)
    }
    private func duel(_ name:String,_ a:Double?,_ b:Double?,_ digits:Int=0)->some View {
        func cell(_ v:Double?,_ more:Bool)->some View {Text(v.map { tr.number($0,digits:digits) } ?? "–").fontWeight(more ? .bold:.regular).monospacedDigit().frame(width:130)}
        return HStack(spacing:14) {Text(name).frame(maxWidth:.infinity,alignment:.leading);cell(a,(a ?? 0)>(b ?? .infinity));cell(b,(b ?? 0)>(a ?? .infinity))}
            .font(.system(size:21)).accessibilityElement(children:.combine)
    }
    /// All by their result, as faces stacked on a scale. Left and right walk through them, and the comparison follows.
    private func strip(_ list:RulerBook.List)->some View {
        let step=3,low=10,side=36.0,columns=(99-low)/step+1
        var stacks:[Int:[RulerBook.Rated]]=[:]
        for r in list.rated.filter({ $0.key==p.key })+list.rated.filter({ $0.key != p.key }) {stacks[(max(low,r.totals[weight])-low)/step,default:[]].append(r)}
        let order=(0..<columns).flatMap { stacks[$0] ?? [] }.filter { $0.key != p.key }
        func move(_ by:Int) {
            guard let i=order.firstIndex(where:{ $0.key==rival }) else {rival=order.first?.key;return}
            rival=order[min(max(i+by,0),order.count-1)].key
        }
        return Button {if let rival {book.visit(rival)}} label: {
            VStack(alignment:.leading,spacing:8) {
                HStack(alignment:.bottom,spacing:0) {
                    ForEach(0..<columns,id:\.self) { c in
                        VStack(spacing:2) {
                            ForEach((stacks[c] ?? []).reversed(),id:\.key) { r in
                                if let q=book.people[r.key] {
                                    LineageFace(p:q,tr:tr,size:side).clipShape(Circle())
                                        .overlay {Circle().stroke(r.key==p.key ? tones[1]:r.key==rival ? tones[5]:.clear,lineWidth:4)}
                                        .scaleEffect(r.key==rival ? 1.5:1).zIndex(r.key==rival ? 1:0)
                                }
                            }
                        }.frame(maxWidth:.infinity).zIndex(stacks[c]?.contains { $0.key==rival }==true ? 1:0)
                    }
                }
                Rectangle().fill(Color.quiet).frame(height:2)
                HStack {ForEach([10,20,30,40,50,60,70,80,90,100],id:\.self) {Text("\($0)");if $0<100 {Spacer()}}}.font(.system(size:18)).foregroundStyle(Color.quiet)
                Text(tr("Everybody with marks by result. Left and right change the comparison, a press opens the page.","Alle mit Noten nach Ergebnis. Links und rechts wechseln den Vergleich, ein Druck öffnet die Seite.")).font(.system(size:20)).foregroundStyle(Color.quiet)
            }.padding(16).background(strip ? Color.tint:.clear,in:RoundedRectangle(cornerRadius:14))
        }.buttonStyle(Still()).focused($strip).focusEffectDisabled().onMoveCommand { way in if way == .left {move(-1)} else if way == .right {move(1)} }
            .accessibilityLabel(rival.map { name($0) } ?? "").accessibilityIdentifier("rated")
    }

    // The office from hand to hand ---------------------------------------------------------
    private func succession(_ heirs:RulerPage.Heirs,_ line:RulerBook.Line)->some View {
        VStack(alignment:.leading,spacing:16) {
            title(tr("From hand to hand","Von Hand zu Hand"))
            HStack(spacing:20) {
                heir(heirs.before,tr("Before","Davor"));Image(systemName:"arrow.right").foregroundStyle(Color.clear2)
                Text(tr(heirs.place)).font(.system(size:23,weight:.semibold)).multilineTextAlignment(.center).padding(14).overlay {RoundedRectangle(cornerRadius:12).stroke(Color.clear2,lineWidth:3)}
                Image(systemName:"arrow.right").foregroundStyle(Color.clear2);heir(heirs.after,tr("After","Danach"))
            }.padding(.leading,16).focusSection()
            GeometryReader { box in
                ZStack(alignment:.topLeading) {
                    ForEach(line.terms.indices,id:\.self) { i in
                        let t=line.terms[i],own=t.key==p.key
                        Rectangle().fill(own ? Color.clear2:Color(hex:t.tone).opacity(0.45)).frame(width:max(own ? 6:3,(t.to-t.from)*box.size.width-2),height:own ? 44:30).offset(x:t.from*box.size.width,y:own ? 0:7)
                    }
                    ForEach(line.axis.indices,id:\.self) {Text(tr(line.axis[$0].value)).font(.system(size:18)).foregroundStyle(Color.quiet).fixedSize().offset(x:line.axis[$0].at*box.size.width-20,y:50)}
                }
            }.frame(height:76).padding(.horizontal,16).accessibilityHidden(true)
        }
    }
    private func heir(_ near:RulerPage.Near?,_ title:String)->some View {
        VStack(alignment:.leading,spacing:6) {
            Text(title).font(.system(size:19)).foregroundStyle(Color.quiet)
            if let near,let q=book.people[near.key] {
                Button {book.visit(near.key)} label: {
                    HStack(spacing:12) {
                        LineageFace(p:q,tr:tr,size:54).clipShape(Circle())
                        VStack(alignment:.leading,spacing:0) {Text(tr(q.name));Text(([tr(near.when)]+[near.kin.map { tr($0) }].compactMap(\.self)).joined(separator:", ")).font(.system(size:17)).opacity(0.75)}
                    }
                }.buttonStyle(.tv).accessibilityIdentifier("heir "+near.key)
            }else {Text(tr("Nobody","Niemand")).font(.system(size:22))}
        }
    }

    // Consuls ------------------------------------------------------------------------------
    private func chip(_ key:String,_ under:String?=nil)->some View {
        Button {book.visit(key)} label: {
            HStack(spacing:12) {
                if let q=book.people[key] {LineageFace(p:q,tr:tr,size:44).clipShape(Circle())}
                VStack(alignment:.leading,spacing:0) {Text(name(key));if let under {Text(under).font(.system(size:17)).opacity(0.75)}}
            }
        }.buttonStyle(.tv).disabled(key==p.key).accessibilityIdentifier("person "+key)
    }
    private func years(_ around:[RulerPage.Side])->some View {
        VStack(alignment:.leading,spacing:14) {
            title(tr("From year to year","Von Jahr zu Jahr"))
            HStack(alignment:.top,spacing:26) {
                ForEach(around.indices,id:\.self) { i in
                    VStack(alignment:.leading,spacing:8) {
                        Text(tr(around[i].when)).font(.system(size:22,weight:i==1 ? .bold:.regular))
                        if around[i].keys.isEmpty {Text(tr("No consuls","Keine Konsuln")).font(.system(size:21)).foregroundStyle(Color.quiet)}
                        ForEach(around[i].keys,id:\.self) {chip($0)}
                    }.frame(maxWidth:.infinity,alignment:.leading).focusSection()
                }
            }.padding(.leading,16)
        }
    }
    private func kin(_ family:RulerPage.Family)->some View {
        VStack(alignment:.leading,spacing:14) {
            title(tr("The family","Die Familie"))
            if let marks=family.marks,let text=family.text {
                Reading {
                    Text(tr(text))
                    GeometryReader { box in
                        ZStack(alignment:.topLeading) {
                            RoundedRectangle(cornerRadius:4).fill(Color.black.opacity(0.06)).frame(height:26).offset(y:5)
                            ForEach(marks.indices,id:\.self) {Rectangle().fill(Color(hex:p.tone).opacity(0.7)).frame(width:4,height:26).offset(x:marks[$0]*box.size.width-2,y:5)}
                            ForEach((family.own ?? []).indices,id:\.self) {Rectangle().fill(Color.clear2).frame(width:7,height:36).offset(x:(family.own?[$0] ?? 0)*box.size.width-3)}
                            ForEach((family.axis ?? []).indices,id:\.self) { i in
                                if let t=family.axis?[i] {Text(tr(t.value)).font(.system(size:18)).foregroundStyle(Color.quiet).fixedSize().offset(x:t.at*box.size.width-24,y:42)}
                            }
                        }
                    }.frame(height:68).accessibilityHidden(true)
                }
            }
            if !family.kin.isEmpty {
                Text(tr("Relatives who were consuls","Verwandte, die Konsuln waren")).font(.system(size:22)).foregroundStyle(Color.quiet).padding(.leading,16)
                Flow(spacing:12) {ForEach(family.kin,id:\.key) {chip($0.key,tr($0.how))}}.padding(.leading,16).focusSection()
            }
        }
    }
}

private struct Still: ButtonStyle {func makeBody(configuration:Configuration)->some View {configuration.label}}
/// A line that leads nowhere, but takes the focus so that a long list can be read to its end.
private struct PlainRow<Content:View>: View {
    @FocusState private var focused:Bool
    @ViewBuilder let content:Content
    var body: some View {
        content.padding(.horizontal,16).padding(.vertical,8).background(focused ? Color.tint:.clear,in:RoundedRectangle(cornerRadius:10))
            .focusable().focused($focused).focusEffectDisabled().accessibilityElement(children:.combine)
    }
}

private struct Signed: LabelStyle {
    let tone:Color
    func makeBody(configuration:Configuration)->some View {HStack(alignment:.firstTextBaseline,spacing:14) {configuration.icon.foregroundStyle(tone);configuration.title}}
}

/// A half circle from 0 to 100 with the likely range and a hand.
private struct Dial: View {
    let result:RulerPage.Result
    /// The least of each level, from the best down.
    let bounds:[Int]
    var body: some View {
        Canvas { ctx,size in
            let c=CGPoint(x:size.width/2,y:size.height-14),r=min(size.width/2-14,size.height-28)
            func angle(_ v:Double)->Angle {.degrees(180+v*1.8)}
            func arc(_ a:Double,_ b:Double,_ r:Double)->Path {Path {$0.addArc(center:c,radius:r,startAngle:angle(a),endAngle:angle(b),clockwise:false)}}
            let tone=["#008a17","#00b894","#f2a600","#f47230","#ec4647"].map { Color(hex:$0) }
            for (i,least) in bounds.enumerated() {
                let next=i==0 ? 100:bounds[i-1]
                ctx.stroke(arc(Double(least)+(least==0 ? 0:0.7),Double(next)-(next==100 ? 0:0.7),r),with:.color(tone[min(i,4)].opacity(i==result.level ? 1:0.3)),lineWidth:24)
            }
            ctx.stroke(arc(Double(result.low),Double(result.high),r-26),with:.color(.ink.opacity(0.35)),lineWidth:8)
            let a=angle(Double(result.total)).radians
            ctx.stroke(Path {$0.move(to:.init(x:c.x+cos(a)*(r-20),y:c.y+sin(a)*(r-20)));$0.addLine(to:.init(x:c.x+cos(a)*(r+12),y:c.y+sin(a)*(r+12)))},with:.color(.ink),style:.init(lineWidth:7,lineCap:.round))
        }.accessibilityHidden(true)
    }
}

/// The six marks of two people laid over each other.
private struct Radar: View {
    let ours,theirs:[Double?]
    let names:[String]
    var body: some View {
        Canvas { ctx,size in
            let c=CGPoint(x:size.width/2,y:size.height/2),r=min(size.width,size.height)/2-46
            func spot(_ v:Double,_ i:Int)->CGPoint {let a = -Double.pi/2+Double(i)*Double.pi/3;return .init(x:c.x+cos(a)*r*v/10,y:c.y+sin(a)*r*v/10)}
            func shape(_ v:[Double])->Path {Path { p in p.addLines(v.enumerated().map { spot($0.element,$0.offset) });p.closeSubpath() }}
            for v in [2.5,5,7.5,10] {ctx.stroke(shape(Array(repeating:v,count:6)),with:.color(.black.opacity(0.15)),lineWidth:1.5)}
            for i in 0..<6 {ctx.stroke(Path {$0.move(to:c);$0.addLine(to:spot(10,i))},with:.color(.black.opacity(0.15)),lineWidth:1.5)}
            for (marks,tone) in [(theirs,tones[5]),(ours,tones[1])] {
                let path=shape(marks.map { $0 ?? 0 })
                ctx.fill(path,with:.color(tone.opacity(0.25)));ctx.stroke(path,with:.color(tone),lineWidth:4)
                for (i,m) in marks.enumerated() {if let m {let p=spot(m,i);ctx.fill(Path(ellipseIn:.init(x:p.x-6,y:p.y-6,width:12,height:12)),with:.color(tone))}}
            }
            for (i,name) in names.enumerated() {ctx.draw(Text(name).font(.system(size:20)).foregroundStyle(Color.ink),at:spot(12.2,i))}
        }.accessibilityHidden(true)
    }
}

/// Where the battles and offices of a consul were, on the drawing of the historians' journeys.
private struct PlacesMap: View {
    private struct Drawing:Decodable,Sendable {let map:HistoriansData.Chart}
    let places:RulerPage.Places
    let area:String
    let tr:Lang
    @State private var land:[[Double]]=[]
    var body: some View {
        VStack(alignment:.leading,spacing:14) {
            Text(tr("Where it happened","Wo es geschah")).font(.story(32)).accessibilityAddTraits(.isHeader)
            HStack(alignment:.top,spacing:28) {
                Canvas { ctx,size in
                    let f=places.frame,k=size.width/f[2]
                    var path=Path()
                    for line in land {
                        guard line.count>5 else {continue}
                        path.addLines(stride(from:0,to:line.count-1,by:2).map { CGPoint(x:(line[$0]-f[0])*k,y:(line[$0+1]-f[1])*k) });path.closeSubpath()
                    }
                    ctx.fill(path,with:.color(Color(hex:"#f3ecd8")),style:.init(eoFill:true));ctx.stroke(path,with:.color(Color(hex:"#a08c63")),lineWidth:1.5)
                    for (i,s) in places.spots.enumerated() {
                        let p=CGPoint(x:(s.at[0]-f[0])*k,y:(s.at[1]-f[1])*k)
                        ctx.fill(Path(ellipseIn:.init(x:p.x-15,y:p.y-15,width:30,height:30)),with:.color(outcome(s.kind)));ctx.draw(Text("\(i+1)").font(.system(size:18,weight:.bold)).foregroundStyle(.white),at:p)
                    }
                }.frame(width:620,height:349).background(Color(hex:"#c6dade")).clipShape(RoundedRectangle(cornerRadius:14)).accessibilityHidden(true)
                VStack(alignment:.leading,spacing:4) {
                    ForEach(places.spots.indices,id:\.self) { i in
                        ForEach(places.spots[i].rows.indices,id:\.self) { k in
                            let row=places.spots[i].rows[k]
                            if let event=row.event {
                                NavigationLink(value:Destination.history(area:area,event:event)) {
                                    HStack(alignment:.firstTextBaseline,spacing:12) {Text(k==0 ? "\(i+1)":"").fontWeight(.bold).frame(width:26);Text(tr(row.name)+", "+tr(row.when)).lineLimit(nil).frame(maxWidth:.infinity,alignment:.leading)}.font(.system(size:21))
                                }.buttonStyle(.tv(.row)).accessibilityIdentifier("place \(i) \(k)")
                            }
                        }
                    }
                }.focusSection()
            }
        }.padding(.horizontal,16)
        .task {if land.isEmpty {land=await Task.detached {(CollectionFiles.read("historians/index") as Drawing?)?.map.land ?? []}.value}}
    }
}
