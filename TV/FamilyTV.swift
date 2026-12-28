import SwiftUI

/// Rulers and family trees, as src/genealogy.js shows them on the website. The remote walks from person to person,
/// the card beside the tree follows, and a press leads into the card.
struct FamilyTV: View {
    let start:FamilyTrees.Start
    @State private var model=FamilyTrees()
    @State private var full=false
    @State private var scale=1.5
    @Environment(Pages.self) private var pages
    @State private var scroll=ScrollPosition()
    @State private var stage=CGSize(width:1000,height:800)
    @State private var place=Place()
    @FocusState private var focus:Spot?
    @AppStorage("languageDE") private var de=Lang.preferred
    private var tr:Lang {Lang(de:de)}
    fileprivate enum Spot:Hashable {case box(Int),card}
    /// Where the tree stands under the stick of a controller. It changes with every frame, so it is not watched.
    private final class Place {var offset=CGPoint.zero}
    private static let box=CGSize(width:196,height:60),margin=60.0

    var body: some View {
        HStack(spacing:0) {
            if !full {
                RulerList(model:model,tr:tr) { row in
                    if let throne=row.throne {model.showThrone(throne,row.id)} else {model.showFamily(row.id)}
                    look()
                } map: {show(model.year-10,model.year+10,region:"U")}
                    .padding(.leading,56).padding(.trailing,20).padding(.top,44).frame(width:470).focusSection()
                Rectangle().fill(Color.hairline).frame(width:1)
            }
            VStack(spacing:0) {
                VStack(alignment:.leading,spacing:14) {
                    headline
                    if !model.view.family,let throne=model.throne {houses(throne)}
                }.padding(.horizontal,24).padding(.top,44).padding(.bottom,14)
                tree
            }.frame(maxWidth:.infinity).clipped()
            if model.data != nil {
                Rectangle().fill(Color.hairline).frame(width:1)
                PersonCard(model:model,tr:tr,focus:$focus) {look()} map: {show($0,$1,area:$2,at:$3,region:$4)} event: {pages.open(.history(area:"A",event:$0))}
                    .frame(width:500).id(model.person).focusSection()
                    .onExitCommand {look()}
            }
        }
        .foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
        .overlay {
            if model.failed {ContentUnavailableView(tr("The family trees could not be loaded.","Die Stammbäume konnten nicht geladen werden."),systemImage:"exclamationmark.triangle")}
            else if model.data==nil {ProgressView()}
        }
        .task {
            guard model.data==nil else {return}
            await model.load(start)
            look()
        }
        .onChange(of:focus) {
            if case .box(let i)=focus,model.drawing.boxes.indices.contains(i) {model.person=model.drawing.boxes[i].id}
        }
        .onExitCommand(perform:model.trail.isEmpty ? nil:{ model.back();look() })
        .onFrame { dt,input in
            if input.toggleFull {full.toggle()}
            guard input.move != .zero || input.zoom != 0 else {return}
            let next=min(2.2,max(0.5,scale*exp(input.zoom*dt*1.2))),k=next/scale
            place.offset.x=(place.offset.x+stage.width/2)*k-stage.width/2+input.move.dx*dt*1400
            place.offset.y=(place.offset.y+stage.height/2)*k-stage.height/2+input.move.dy*dt*1400
            if next != scale {scale=next}
            scroll.scrollTo(point:place.offset)
        }
    }
    /// The years on the map of the world or of a region, looking at a place or at another region.
    private func show(_ from:Int,_ to:Int,area:String="A",at:[Double]?=nil,region:String?=nil) {
        pages.open(.history(area:area,look:AtlasModel.Look(from:max(1,from),to:min(FamilyTrees.years.upperBound,to),at:at,region:region)))
    }
    /// Moves the tree and the focus to the person on the card.
    private func look(focusing:Bool=true) {
        Task {
            // A new tree has to be there first.
            try? await Task.sleep(for:.milliseconds(60))
            guard let i=model.spot else {return}
            let b=model.drawing.boxes[i],wide=max(stage.width,size.width),high=max(stage.height,size.height)
            let x=(wide-size.width)/2+Self.margin+(b.x+Self.box.width/2)*scale,y=(high-size.height)/2+Self.margin+(b.y+(b.high ?? Self.box.height)/2)*scale
            scroll.scrollTo(point:CGPoint(x:min(wide-stage.width,max(0,x-stage.width/2)),y:min(high-stage.height,max(0,y-stage.height/2))))
            guard focusing else {return}
            try? await Task.sleep(for:.milliseconds(40))
            focus = .box(i)
        }
    }
    private var size:CGSize {CGSize(width:model.drawing.width*scale+2*Self.margin,height:model.drawing.height*scale+2*Self.margin)}

    private var headline:some View {
        HStack(spacing:14) {
            VStack(alignment:.leading,spacing:4) {
                if model.view.family {
                    Text(tr("Family of ","Familie von ")+(model.data?.people[model.view.root]?.name(tr) ?? "")).font(.story(34)).lineLimit(1).minimumScaleFactor(0.6)
                    Text(tr("Ancestors above, partners and children below","Vorfahren oben, Partner und Kinder unten")).font(.system(size:20)).foregroundStyle(Color.quiet).lineLimit(1)
                }else if let throne=model.throne,let last=throne.rulers.last {
                    Text(tr("Rulers of ","Herrscher: ")+tr(throne.name)).font(.story(34)).lineLimit(1).minimumScaleFactor(0.6)
                    Text(FamilyTrees.years(throne.rulers[0].from,last.to,tr)+" · \(Set(throne.rulers.map(\.person)).count) "+tr("rulers","Herrscher")).font(.system(size:20)).foregroundStyle(Color.quiet)
                }
            }
            Spacer(minLength:0)
            Menu {
                Picker(tr("Throne","Thron"),selection:Binding(get:{model.view.family ? "":model.view.throne},set:{model.showThrone($0);look()})) {
                    ForEach(model.data?.thrones ?? []) { Text(tr($0.name)).tag($0.id) }
                }.pickerStyle(.inline)
            } label: {Label(tr("Throne","Thron"),systemImage:"crown")}
                .menuStyle(.button).buttonStyle(.tv).fixedSize().accessibilityIdentifier("throne")
            IconButton(title:tr("Zoom out","Verkleinern"),icon:"minus.magnifyingglass") {zoom(0.75)}.disabled(scale<=0.5)
            IconButton(title:tr("Zoom in","Vergrößern"),icon:"plus.magnifyingglass") {zoom(1/0.75)}.disabled(scale>=2.2)
            IconButton(title:full ? tr("Show the list","Liste zeigen"):tr("Full screen","Vollbild"),icon:full ? "sidebar.left":"arrow.up.left.and.arrow.down.right") {full.toggle();look(focusing:false)}
        }.focusSection()
    }
    private func zoom(_ by:Double) {
        scale=min(2.2,max(0.5,scale*by))
        look(focusing:false)
    }
    private func houses(_ throne:Genealogy.Throne)->some View {
        var seen:[Int]=[]
        for r in throne.rulers {if let house=r.house,!seen.contains(house) {seen.append(house)}}
        return ScrollView(.horizontal) {
            HStack(spacing:10) {
                ForEach(seen,id:\.self) { house in
                    Button {
                        if let first=throne.rulers.first(where:{ $0.house==house }) {model.person=first.person;look()}
                    } label: {
                        HStack(spacing:10) {
                            Circle().fill(Color(hex:model.tone(house:house) ?? "#8a9691")).frame(width:16,height:16).overlay {Circle().strokeBorder(.white,lineWidth:1.5)}
                            Text(tr(model.data?.houses[house] ?? ["",""]))
                        }
                    }.buttonStyle(.tv)
                }
            }.padding(6)
        }.scrollClipDisabled().padding(-6).focusSection()
    }

    private var tree:some View {
        ScrollView([.horizontal,.vertical]) {
            ZStack(alignment:.topLeading) {
                // With their values, because the views of an old tree may still be asked while the next one comes.
                ForEach(Array(model.drawing.lines.enumerated()),id:\.offset) { _,line in TreeLine(line:line,scale:scale) }
                ForEach(Array(model.drawing.boxes.enumerated()),id:\.offset) { i,b in
                    Button {focus = .card} label: {PersonBox(model:model,box:b,scale:scale,tr:tr)}
                        .buttonStyle(PersonStyle(tone:ruling(b.id).flatMap { model.tone(house:$0.house) ?? "#8a9691" },current:b.id==model.person,outside:b.outside==true,scale:scale))
                        .focused($focus,equals:.box(i))
                        .onMoveCommand { direction in
                            let way:(Double,Double)=switch direction {case .left: (-1,0);case .right: (1,0);case .up: (0,-1);default: (0,1)}
                            if let next=model.neighbour(of:i,way.0,way.1) {focus = .box(next)}
                        }
                        .accessibilityLabel(model.told(b,tr)).accessibilityIdentifier("person "+b.id)
                        .offset(x:b.x*scale,y:b.y*scale)
                }
            }
            .frame(width:model.drawing.width*scale,height:model.drawing.height*scale,alignment:.topLeading)
            .padding(Self.margin)
            .frame(minWidth:stage.width,minHeight:stage.height)
        }
        .id("\(model.view.family) \(model.view.family ? model.view.root:model.view.throne)")
        .scrollPosition($scroll).scrollIndicators(.hidden)
        .onScrollGeometryChange(for:CGPoint.self) { $0.contentOffset } action: { _,now in place.offset=now }
        .onGeometryChange(for:CGSize.self) { $0.size } action: { stage=$0 }
        .background(Color(hex:"#f6f8f7"))
        .overlay(alignment:.bottomLeading) {if model.data != nil {key.padding(20)}}
        .focusSection()
    }
    /// The reign that a box names: the one of the shown throne, or the first one in a family.
    private func ruling(_ id:String)->FamilyTrees.Rule? {model.view.family ? model.rules(id).first:model.rules(id).first { $0.throne.id==model.view.throne }}
    private var key:some View {
        VStack(alignment:.leading,spacing:8) {
            HStack(spacing:24) {
                sign("child",tr("child","Kind"))
                if model.view.family {
                    HStack(spacing:10) {sign("partner","");Rings(tr:tr);Text(tr("marriage","Ehe"))}
                    sign("bond",tr("no known marriage","ohne bekannte Ehe"))
                }else {sign("mother",tr("through the mother","über die Mutter"))}
            }
            HStack(spacing:18) {
                Text(tr("Children:","Kinder:"))
                number("married",3,tr("in marriage","in der Ehe"));number("outside",2,tr("outside it","außerhalb"))
                number("outside",0,tr("disputed","umstritten"));number("open",1,tr("unknown","unbekannt"))
            }
        }.font(.system(size:19)).foregroundStyle(Color.quiet).lineLimit(1).fixedSize().padding(.horizontal,18).padding(.vertical,10)
            .background(.white.opacity(0.92),in:RoundedRectangle(cornerRadius:12)).accessibilityElement(children:.combine)
    }
    private func number(_ kind:String,_ n:Int,_ name:String)->some View {
        HStack(spacing:7) {CountPill(count:.init(kind:kind,n:n,doubt:n==0 ? 1:0),size:16);Text(name)}
    }
    private func sign(_ kind:String,_ name:String)->some View {
        HStack(spacing:10) {
            Path {$0.move(to:CGPoint(x:0,y:2));$0.addLine(to:CGPoint(x:36,y:2))}.stroke(TreeLine.colour(kind),style:TreeLine.style(kind,1.5)).frame(width:36,height:4)
            Text(name)
        }
    }
}

/// A number of children: gold in marriage, rose outside it, grey if that is not known.
private struct CountPill: View {
    let count:FamilyDrawing.Count
    var size=18.0
    var light=false
    static func tone(_ kind:String)->Color {Color(hex:["married":"#8f5b00","outside":"#a02c62"][kind] ?? "#5c6b65")}
    var body: some View {
        let tone=light ? Color.white:Self.tone(count.kind)
        Text(count.text).font(.system(size:size,weight:.bold)).monospacedDigit().fixedSize().foregroundStyle(tone).padding(.horizontal,size*0.45).frame(minWidth:size*1.6,minHeight:size*1.3).background(tone.opacity(0.16),in:Capsule())
    }
}
private struct TreeLine: View {
    let line:FamilyDrawing.Line
    let scale:Double
    static func colour(_ kind:String)->Color {kind=="partner" || kind=="bond" ? Color(hex:"#b77500"):Color(hex:"#9aaba4")}
    static func style(_ kind:String,_ scale:Double)->StrokeStyle {
        StrokeStyle(lineWidth:max(1.5,(kind=="partner" || kind=="bond" ? 2:1.5)*scale),lineJoin:.round,dash:kind=="mother" || kind=="bond" ? [5*scale,4*scale]:[])
    }
    var body: some View {
        // Each line is a small picture of its own, because one for a whole tree would be too large.
        let x=line.points.map { $0[0]*scale },y=line.points.map { $0[1]*scale },left=x.min() ?? 0,top=y.min() ?? 0
        Path { path in path.addLines(zip(x,y).map { CGPoint(x:$0-left,y:$1-top) }) }
            .stroke(line.lover==true ? Color(hex:"#d99ab6"):Self.colour(line.kind),style:Self.style(line.kind,scale))
            .frame(width:max(1,(x.max() ?? 0)-left),height:max(1,(y.max() ?? 0)-top)).offset(x:left,y:top).accessibilityHidden(true)
    }
}

private struct PersonBox: View {
    let model:FamilyTrees
    let box:FamilyDrawing.Box
    let scale:Double
    let tr:Lang
    @Environment(\.isFocused) private var focused
    private var id:String {box.id}
    var body: some View {
        let own=model.rules(id),here=model.view.family ? Array(own.prefix(1)):own.filter { $0.throne.id==model.view.throne }
        HStack(spacing:8*scale) {
            if model.portraits?.people[id] != nil {Face(id:id,size:44*scale,round:8*scale).opacity(box.outside==true ? 0.6:1).grayscale(box.outside==true ? 0.7:0)}
            VStack(alignment:.leading,spacing:2*scale) {
            Text(model.data?.people[id]?.name(tr) ?? "").font(.system(size:13.4*scale,weight:box.outside==true ? .regular:here.isEmpty ? .medium:.semibold)).lineLimit(box.rows?.isEmpty==false ? 1:2).minimumScaleFactor(0.8).multilineTextAlignment(.leading)
            Group {
                if here.isEmpty {Text(model.life(id,tr))}
                else {
                    let years=here.map { FamilyTrees.years($0.from,$0.to,tr) }.joined(separator:", ")
                    Text("\(Image(systemName:"crown.fill")) ")+Text(model.view.family ? tr(here[0].throne.name)+" "+years:years)
                }
            }.font(.system(size:12.4*scale)).lineLimit(1).minimumScaleFactor(0.75).monospacedDigit().opacity(0.8)
            ForEach(Array((box.rows ?? []).enumerated()),id:\.offset) { _,row in union(row) }
            }
            if let counts=box.counts,!counts.isEmpty {
                Spacer(minLength:0)
                VStack(spacing:3*scale) {ForEach(Array(counts.enumerated()),id:\.offset) { _,one in CountPill(count:one,size:11*scale,light:focused) }}
            }
        }.padding(.leading,13*scale).padding(.trailing,6*scale).frame(width:196*scale,height:(box.high ?? 60)*scale,alignment:.leading)
    }
}
private extension PersonBox {
    /// Husband or wife with rings, a lover with a heart, and the number of children.
    func union(_ row:FamilyDrawing.Union)->some View {
        HStack(spacing:4*scale) {
            if row.kind=="wed" {Rings(tr:tr).scaleEffect(0.55*scale).frame(width:13*scale,height:9*scale)}
            if row.kind=="love" {Image(systemName:"heart.fill").font(.system(size:9*scale)).foregroundStyle(focused ? .white:CountPill.tone("outside")).frame(width:13*scale)}
            Text(model.other(row,of:id,tr)).italic(row.kind=="love").lineLimit(1).truncationMode(.tail)
            if row.others>0 {Text("+\(row.others)").opacity(0.7).fixedSize()}
            Spacer(minLength:2)
            CountPill(count:row.count,size:10.5*scale,light:focused)
        }.font(.system(size:11.6*scale)).frame(height:15*scale)
    }
}
/// The small picture of a person, where there is a portrait.
private struct Face: View {
    let id:String
    let size,round:Double
    var body: some View {
        DrawingImage(file:"genealogy/portraits/\(id)-s.webp",size:80,ground:.tint).frame(width:size,height:size).clipShape(RoundedRectangle(cornerRadius:round)).accessibilityHidden(true)
    }
}
/// Two linked rings stand for a marriage. They are drawn, because not every font has the sign.
private struct Rings: View {
    let tr:Lang
    var body: some View {
        HStack(spacing:-5) {
            Circle().stroke(lineWidth:2).frame(width:13,height:13)
            Circle().stroke(lineWidth:2).frame(width:13,height:13)
        }.accessibilityElement().accessibilityLabel(tr("married","verheiratet"))
    }
}
private struct PersonStyle: ButtonStyle {
    /// The colour of the house of a ruler.
    let tone:String?
    let current:Bool
    /// Somebody outside a marriage stands back.
    var outside=false
    let scale:Double
    func makeBody(configuration:Configuration)->some View {Face(style:self,configuration:configuration)}
    private struct Face: View {
        let style:PersonStyle
        let configuration:Configuration
        @Environment(\.isFocused) private var focused
        var body: some View {
            let shape=RoundedRectangle(cornerRadius:9*style.scale),tone=style.tone.map { Color(hex:$0) }
            configuration.label.foregroundStyle(focused ? .white:Color.ink)
                .background {
                    ZStack(alignment:.leading) {
                        focused ? Color.accent:.white
                        if let tone {
                            if !focused {tone.opacity(0.1)}
                            tone.frame(width:6*style.scale)
                        }
                    }.clipShape(shape)
                }
                .overlay {
                    let back=style.outside && !focused && !style.current
                    shape.strokeBorder(focused ? .white:style.current ? Color.accent:back ? Color(hex:"#d99ab6"):tone?.opacity(0.45) ?? .edge,style:StrokeStyle(lineWidth:focused || style.current ? 3:1.5,dash:back ? [6,5]:[]))
                }
                .shadow(color:.black.opacity(focused ? 0.3:0),radius:12,y:6)
                .scaleEffect(configuration.isPressed ? 0.98:focused ? 1.06:1)
                .animation(.easeOut(duration:0.15),value:focused)
        }
    }
}

/// Who ruled in a year, or what a search finds.
private struct RulerList: View {
    @Bindable var model:FamilyTrees
    let tr:Lang
    let choose:(FamilyTrees.Row)->Void
    let map:()->Void
    var body: some View {
        VStack(alignment:.leading,spacing:14) {
            Text(tr("Rulers and family trees","Herrscher und Stammbäume")).font(.system(size:29,weight:.bold)).lineLimit(1).minimumScaleFactor(0.7)
            HStack(alignment:.firstTextBaseline) {
                VStack(alignment:.leading,spacing:0) {
                    Text(tr("Who ruled in the year","Wer herrschte im Jahr")).font(.system(size:20)).foregroundStyle(Color.quiet)
                    Text(String(model.year)).font(.story(48)).monospacedDigit().accessibilityIdentifier("year")
                }
                Spacer()
                Button(action:map) {Label(tr("Map","Karte"),systemImage:"globe")}.buttonStyle(.tv).accessibilityLabel(tr("Show this year on the map","Dieses Jahr auf der Karte zeigen"))
            }
            HStack(spacing:8) {
                ForEach([-100,-10,-1,1,10,100],id:\.self) { by in
                    Button {model.move(years:by)} label: {Text((by<0 ? "−":"+")+String(abs(by))).font(.system(size:20,weight:.medium)).monospacedDigit().fixedSize()}
                        .buttonStyle(YearStyle()).accessibilityLabel(tr("\(by) years","\(by) Jahre"))
                }
            }.focusSection()
            SearchField(prompt:tr("Person or country","Person oder Land"),text:$model.query)
            ScrollView {
                LazyVStack(alignment:.leading,spacing:4) {
                    if !model.query.isEmpty,model.hits != 1 {
                        Text(model.hits==0 ? tr("Nobody found","Niemand gefunden"):tr.number(model.hits)+tr(" people"," Personen")+(model.hits>model.rows.count ? tr(", the first \(model.rows.count) shown",", die ersten \(model.rows.count) gezeigt"):""))
                            .font(.system(size:20)).foregroundStyle(Color.quiet).padding(.horizontal,16)
                    }
                    ForEach(model.rows) { row in
                        Button {choose(row)} label: {
                            HStack(spacing:14) {
                                RoundedRectangle(cornerRadius:3).fill(Color(hex:model.tone(row.id) ?? "#c9d2ce")).frame(width:6)
                                if model.portraits?.people[row.id] != nil {Face(id:row.id,size:56,round:9)}
                                VStack(alignment:.leading,spacing:3) {
                                    Text(model.data?.people[row.id]?.name(tr) ?? "")
                                    Text(detail(row)).font(.system(size:20)).opacity(0.75).lineLimit(2)
                                }
                                Spacer(minLength:0)
                            }
                        }.buttonStyle(.tv(.row,on:row.id==model.person)).accessibilityIdentifier("ruler "+row.id)
                    }
                    if model.data != nil {
                        Text(tr("People and dates: Wikidata, CC0. Early dates are often estimates.","Personen und Daten: Wikidata, CC0. Frühe Daten sind oft geschätzt.")).font(.system(size:19)).foregroundStyle(Color.quiet).padding(16)
                    }
                }.padding(8).padding(.bottom,40)
            }.padding(.horizontal,-8)
        }
    }
    private func detail(_ row:FamilyTrees.Row)->String {
        let lands=row.lands.map { tr($0) }.joined(separator:", ")
        return [lands,row.from.map { FamilyTrees.years($0,row.to,tr) } ?? model.life(row.id,tr)].filter { !$0.isEmpty }.joined(separator:" · ")
    }
}
/// Six narrow buttons share the width of the list.
private struct YearStyle: ButtonStyle {
    func makeBody(configuration:Configuration)->some View {Face(configuration:configuration)}
    private struct Face: View {
        let configuration:Configuration
        @Environment(\.isFocused) private var focused
        var body: some View {
            let shape=RoundedRectangle(cornerRadius:12)
            configuration.label.foregroundStyle(focused ? .white:Color.ink).frame(maxWidth:.infinity,minHeight:50)
                .background(focused ? Color.accent:.white,in:shape).overlay {shape.strokeBorder(focused ? .white:Color.edge,lineWidth:focused ? 3:1.5)}
                .scaleEffect(focused ? 1.05:1)
        }
    }
}

/// What is known about a person, with ways to relatives, events and maps.
private struct PersonCard: View {
    let model:FamilyTrees
    let tr:Lang
    let focus:FocusState<FamilyTV.Spot?>.Binding
    /// Called after the tree has changed.
    let moved:()->Void
    let map:(Int,Int,String,[Double]?,String?)->Void
    let event:(Int)->Void
    var body: some View {
        let id=model.person,p=model.data?.people[id],own=model.rules(id)
        ScrollView {
            VStack(alignment:.leading,spacing:10) {
                let houses=own.compactMap(\.house).reduce(into:[Int]()) { if !$0.contains($1) {$0.append($1)} }
                if !houses.isEmpty {Text(houses.map { tr(model.data?.houses[$0] ?? ["",""]) }.joined(separator:" · ")).font(.caption24).foregroundStyle(Color.accent)}
                Text(p?.name(tr) ?? "").font(.story(38)).fixedSize(horizontal:false,vertical:true)
                if let own=p?.own,own != p?.name(tr) {Text(own).font(.story(26)).italic().foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)}
                actions(id,own).padding(.top,4)
                if let credit=model.portraits?.credit(id,tr) {
                    DrawingImage(file:"genealogy/portraits/\(id).webp",size:640,ground:.clear).frame(maxWidth:.infinity).frame(height:320).padding(.top,8)
                        .accessibilityElement().accessibilityLabel(tr("Portrait: ","Bildnis: ")+(p?.name(tr) ?? ""))
                    Text(credit).font(.system(size:17)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)
                }
                if !own.isEmpty {
                    Heading(text:tr("Reigns","Herrschaft"))
                    ForEach(Array(own.enumerated()),id:\.offset) { _,r in
                        HStack(spacing:8) {
                            Button {model.showThrone(r.throne.id,id);moved()} label: {line(tr(r.throne.name),FamilyTrees.years(r.from,r.to,tr),model.tone(house:r.house))}.buttonStyle(.tv(.row))
                            IconButton(title:tr("Show these years on the map","Diese Jahre auf der Karte zeigen"),icon:"globe") {map(r.from,r.to ?? FamilyTrees.years.upperBound,"A",nil,r.throne.area)}
                        }
                    }
                }
                if let p,p.b != nil || p.d != nil || p.p != nil || p.q != nil {
                    Heading(text:tr("Life","Leben"))
                    fact(tr("Born","Geboren"),p.b,p.p,own)
                    fact(tr("Died","Gestorben"),p.d,p.q,own)
                }
                if let doubt=p?.x {
                    Heading(text:tr("What is uncertain","Was unsicher ist"))
                    Text(tr(doubt)).font(.system(size:22)).lineSpacing(3).padding(.horizontal,16).fixedSize(horizontal:false,vertical:true).accessibilityIdentifier("dispute")
                }
                people(tr("Parents","Eltern"),[p?.f,p?.m].compactMap(\.self))
                let couples=model.couples(id)
                if !own.isEmpty,!couples.isEmpty,let sum=model.sum(id) {children(sum)}
                ForEach(Array(couples.enumerated()),id:\.offset) { i,c in
                    if let partner=c.partner {
                        // The same heading for several couples appears once.
                        if i==0 || (couples[i-1].lover==true) != (c.lover==true) {Heading(text:c.lover==true ? tr("Outside marriage","Außerhalb der Ehe"):tr("Partner and children","Partner und Kinder"))}
                        relative(partner,bond(c),rings:bond(c) != nil,counts:own.isEmpty && model.rules(partner).isEmpty ? []:c.counts).padding(.top,i==0 ? 0:8)
                        VStack(spacing:4) {ForEach(c.children,id:\.self) { relative($0,disputed($0)) }}
                            .padding(.leading,14).overlay(alignment:.leading) {Rectangle().fill(Color.hairline).frame(width:3)}.padding(.leading,16)
                    }else {people(tr("Children, other parent unknown","Kinder, anderer Elternteil unbekannt"),c.children)}
                }
                people(tr("Brothers and sisters","Geschwister"),model.siblings(id))
                let events=model.events(id)
                if !events.isEmpty {
                    Heading(text:tr("Events","Ereignisse"))
                    ForEach(events,id:\.id) { other in
                        Button {event(other.id)} label: {line(tr(other.mention.title),String(other.mention.year),nil)}.buttonStyle(.tv(.row)).accessibilityIdentifier("event \(other.id)")
                    }
                }
                if let span=model.span(id) {
                    let themes=model.themes(id)
                    if !themes.isEmpty {
                        Heading(text:tr("On the maps of these years","Auf den Karten dieser Jahre"))
                        Flow(spacing:10) {ForEach(themes) { theme in Button(tr(theme.name)) {map(span.0,span.1,theme.id,nil,nil)}.buttonStyle(.tv(on:false,wraps:true)) }}
                    }
                }
                Text("Wikidata \(id)").font(.system(size:19)).foregroundStyle(Color.quiet).padding(.top,14)
            }.padding(.leading,24).padding(.trailing,48).padding(.top,44).padding(.bottom,60).frame(maxWidth:.infinity,alignment:.leading)
        }
    }
    @ViewBuilder private func actions(_ id:String,_ own:[FamilyTrees.Rule])->some View {
        if !model.view.family || id != model.view.root {
            Button {model.showFamily(id);moved()} label: {Label(tr("Parents, partners, children","Eltern, Partner, Kinder"),systemImage:"person.2.fill")}
                .buttonStyle(.tv(.prominent)).focused(focus,equals:.card).accessibilityIdentifier("family")
        }else if let first=own.first {
            Button {model.showThrone(first.throne.id,id);moved()} label: {Label(tr("Tree of ","Stammbaum: ")+tr(first.throne.name),systemImage:"crown.fill")}
                .buttonStyle(.tv(.prominent)).focused(focus,equals:.card).accessibilityIdentifier("tree")
        }else if let span=model.span(id) {
            Button {map(span.0,span.1,"A",nil,"U")} label: {Label(tr("Lifetime on the map","Lebenszeit auf der Karte"),systemImage:"globe")}
                .buttonStyle(.tv(.prominent)).focused(focus,equals:.card)
        }
    }
    private func line(_ name:String,_ detail:String,_ tone:String?,rings:Bool=false,counts:[FamilyDrawing.Count]=[])->some View {
        HStack(alignment:.firstTextBaseline,spacing:10) {
            if let tone {Circle().fill(Color(hex:tone)).frame(width:14,height:14).overlay {Circle().strokeBorder(.white,lineWidth:1.5)}}
            Text(name).font(.system(size:23,weight:.medium)).fixedSize(horizontal:false,vertical:true)
            Spacer(minLength:6)
            HStack(spacing:8) {
                if rings {Rings(tr:tr)}
                Text(detail).font(.system(size:20)).monospacedDigit().multilineTextAlignment(.trailing)
                ForEach(Array(counts.enumerated()),id:\.offset) { _,one in Text(one.text).font(.system(size:18,weight:.bold)).monospacedDigit().padding(.horizontal,8).background(.foreground.opacity(0.14),in:Capsule()).accessibilityLabel(one.told(tr)) }
            }.opacity(0.75).layoutPriority(1)
        }
    }
    /// The life of a child whose parentage is disputed, with that word.
    private func disputed(_ id:String)->String? {
        model.data?.people[id]?.z==nil ? nil:[model.life(id,tr),tr("disputed","umstritten")].filter { !$0.isEmpty }.joined(separator:" · ")
    }
    @ViewBuilder private func children(_ sum:ChildSum)->some View {
        let rows:[(FamilyDrawing.Count,String)]=[(.init(kind:"married",n:sum.married,doubt:0),tr("in marriage","in der Ehe")),(.init(kind:"outside",n:sum.outside,doubt:0),tr("outside marriage","außerhalb der Ehe")),
            (.init(kind:"open",n:sum.open,doubt:0),tr("other parent or marriage unknown","anderer Elternteil oder Ehe ungeklärt")),(.init(kind:"outside",n:0,doubt:sum.doubt),tr("disputed","umstritten"))].filter { $0.0.n+$0.0.doubt>0 }
        Heading(text:tr("Number of children","Zahl der Kinder"))
        VStack(alignment:.leading,spacing:8) {
            ForEach(rows.indices,id:\.self) { i in HStack(spacing:12) {CountPill(count:rows[i].0,size:20);Text(rows[i].1)}.accessibilityElement(children:.combine) }
            if rows.isEmpty {Text(tr("no children known","keine Kinder bekannt")).foregroundStyle(Color.quiet)}
            if sum.apart>0 {
                Text(tr("\(sum.apart) of them \(sum.apart>1 ? "have":"has") no box here, mostly because they died young.","\(sum.apart) davon \(sum.apart>1 ? "haben":"hat") hier kein eigenes Feld, meist weil sie jung starben.")).font(.system(size:19)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)
            }
        }.font(.system(size:22)).padding(.horizontal,16).accessibilityIdentifier("childSum")
    }
    private func relative(_ id:String,_ detail:String?=nil,rings:Bool=false,counts:[FamilyDrawing.Count]=[])->some View {
        Button {model.visit(id);moved()} label: {line(model.data?.people[id]?.name(tr) ?? "",detail ?? model.life(id,tr),model.tone(id),rings:rings,counts:counts)}.buttonStyle(.tv(.row))
    }
    @ViewBuilder private func people(_ title:String,_ ids:[String])->some View {
        if !ids.isEmpty {
            Heading(text:title)
            ForEach(ids,id:\.self) { relative($0,disputed($0)) }
        }
    }
    private func bond(_ c:Couple)->String? {
        guard let from=c.first ?? c.last else {return nil}
        return (c.first==nil ? "?–\(from)":FamilyTrees.years(from,c.last ?? from,tr))
    }
    @ViewBuilder private func fact(_ label:String,_ date:String?,_ at:Int?,_ own:[FamilyTrees.Rule])->some View {
        let place=at.flatMap { model.data?.places[$0] }
        if date != nil || place != nil {
            HStack(alignment:.firstTextBaseline,spacing:12) {
                Text(label).foregroundStyle(Color.quiet).frame(width:112,alignment:.leading)
                VStack(alignment:.leading,spacing:6) {
                    if let date {Text(FamilyTrees.date(date,tr))}
                    if let place {
                        if let y=FamilyTrees.year(date) ?? own.first?.from,y>0 {
                            Button {map(y-10,y+10,"A",[place.lon,place.lat],nil)} label: {Label(tr(place.name),systemImage:"mappin.and.ellipse").font(.system(size:22,weight:.medium))}.buttonStyle(.tv(on:false,wraps:true))
                        }else {Text(tr(place.name))}
                    }
                }
            }.font(.system(size:22)).padding(.leading,16)
        }
    }
}
