import SwiftUI

/// The register of ships, aircraft and armies: a wall of all models, and a page for each with her model on a stand.
struct ShipsTV: View {
    let start:ShipStart
    @State private var wall=ShipWall()
    @Environment(Pages.self) private var pages
    @AppStorage("languageDE") private var de=Lang.preferred
    @FocusState private var focused:String?
    /// Museum halls, or the gallery with all models and more filters.
    @AppStorage("shipHalls") private var museum=true
    private var tr:Lang {Lang(de:de)}

    var body: some View {
        let open=wall.current != nil || wall.detail != nil
        ZStack {
            // The wall stays below an open page, so that it stands where it was.
            overview.opacity(open ? 0:1).accessibilityHidden(open)
            if let data=wall.detail.flatMap(ShipDetail.of) {ShipDetailPage(data:data,tr:tr) {wall.detail=nil}}
            else if let ship=wall.current {ShipPage(ship:ship,wall:wall,tr:tr) {pages.open($0)}}
        }
        .foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
        .onAppear {Music.shared.set(.init(area:"P",from:1700,to:1800))}
        .onExitCommand(perform:open ? nil:wall.widen)
        .onChange(of:de,initial:true) {wall.tr=tr}
        .task {await wall.load(start)}
    }
    private var navy:Bool {wall.query=="Kriegsmarine"}
    /// The themes that have ships.
    private static let themes:[(id:String,name:[String])]=Set((ShipData.shared?.ships ?? []).flatMap { Array($0.themes ?? "") }).compactMap { mark in AtlasData.area(String(mark)).map { (String(mark),$0.name) } }
    private var halls:Bool {museum && wall.suits}
    @ViewBuilder private var hallsOrGallery:some View {
        if halls {
            if wall.ready,wall.found.isEmpty {
                Text(tr("No model matches. Try fewer filters.","Kein Modell passt dazu. Versuchen Sie es mit weniger Filtern.")).font(.copy).foregroundStyle(Color.quiet).padding(.top,40)
                Spacer()
            }else {
                Halls(wing:wall.wing,tr:tr,pick:.init(enter:{ wall.part=$0 }) { id in
                    if id.hasPrefix(ShipHalls.drawn) {wall.detail=String(id.dropFirst(ShipHalls.drawn.count))}
                    else if let ship=wall.found.first(where:{ $0.id==id }) {wall.open(ship)}
                },shown:wall.current?.id ?? wall.detail.map { ShipHalls.drawn+$0 }).id(wall.part).padding(.horizontal,-90)
            }
        }else {gallery}
    }
    private var overview:some View {
        VStack(alignment:.leading,spacing:18) {
            HStack(alignment:.firstTextBaseline,spacing:24) {
                Text(tr("Ships, aircraft and armies","Schiffe, Flugzeuge und Armeen")).font(.story(42)).lineLimit(1).fixedSize()
                Text(tr("\(tr.number(wall.found.count)) models","\(tr.number(wall.found.count)) Modelle")).font(.small).foregroundStyle(Color.quiet).monospacedDigit()
                Spacer(minLength:0)
                Button {pages.open(.compare(.init()))} label: {Label(tr("Compare sizes","Größen vergleichen"),systemImage:"ruler")}.buttonStyle(.tv).accessibilityIdentifier("compareSizes")
                Button {museum=true;wall.enterHalls()} label: {Label("Museum",systemImage:"building.columns")}.buttonStyle(.tv(on:halls)).accessibilityIdentifier("ship halls")
                Button {museum=false} label: {Label(tr("Gallery","Galerie"),systemImage:"square.grid.3x2")}.buttonStyle(.tv(on:!halls)).accessibilityIdentifier("ship gallery")
                MusicButton(tr:tr)
            }.focusSection()
            HStack(spacing:12) {
                Button(tr("Everything","Alles")) {wall.part=""}.buttonStyle(.tv(on:wall.part.isEmpty)).accessibilityIdentifier("part all")
                ForEach(ShipData.shared?.parts ?? []) { part in
                    Button(tr(part.name)) {wall.part=part.id}.buttonStyle(.tv(on:wall.part==part.id)).accessibilityIdentifier("part "+part.id)
                }
                if let name=ShipHalls.shared?.wonderName {Button(tr(name)) {wall.part=ShipHalls.special}.buttonStyle(.tv(on:wall.part==ShipHalls.special)).accessibilityIdentifier("part "+ShipHalls.special)}
                Spacer(minLength:0)
                if wall.part.isEmpty || wall.part=="ships" {Button("Kriegsmarine") {wall.query=navy ? "":"Kriegsmarine"}.buttonStyle(.tv(on:navy)).accessibilityIdentifier("kriegsmarine")}
                if !halls {Button(tr("With a story","Mit Geschichte")) {wall.stories.toggle()}.buttonStyle(.tv(on:wall.stories)).accessibilityIdentifier("ship stories")}
            }.focusSection()
            HStack(spacing:14) {
                SearchField(prompt:tr("Ship, aircraft, tank, unit","Schiff, Flugzeug, Panzer"),text:$wall.query).frame(width:370)
                Choice(title:tr("Type","Typ"),value:$wall.kind,options:[("",tr("All types","Alle Typen"))]+(ShipData.shared?.kinds ?? []).filter { wall.kinds?.contains($0.id) != false }.map { ($0.id,tr($0.name)) }).frame(width:330)
                Choice(title:tr("Nationality","Nationalität"),value:$wall.country,options:[("",tr("All nationalities","Alle Nationalitäten"))]+(ShipData.shared?.countries ?? []).map { ($0.id,tr($0.name)) }.sorted { $0.1.localizedCompare($1.1) == .orderedAscending }).frame(width:330)
                Choice(title:tr("Theme","Thema"),value:$wall.theme,options:[("",tr("All themes","Alle Themen"))]+Self.themes.map { ($0.id,tr($0.name)) }.sorted { $0.1.localizedCompare($1.1) == .orderedAscending }).frame(width:330)
                Choice(title:tr("Order","Sortierung"),value:$wall.order,options:(ShipData.shared?.orders ?? []).map { ($0.id,tr($0.name)) }).frame(width:320)
                Spacer(minLength:0)
            }.focusSection()
            if !halls {ScrollView(.horizontal) {HStack(spacing:12) {
                Button(tr("All periods","Alle Zeiten")) {wall.period=""}.buttonStyle(.tv(on:wall.period.isEmpty))
                ForEach(ShipData.shared?.periods ?? []) { period in
                    Button(tr(period.name)) {wall.period=period.id}.buttonStyle(.tv(on:wall.period==period.id)).accessibilityIdentifier("ships "+period.id)
                }
            }.padding(.horizontal,90).padding(.vertical,8)}.scrollClipDisabled().padding(.horizontal,-90).padding(.vertical,-8).focusSection()}
            hallsOrGallery
        }.padding(.horizontal,90).padding(.top,50)
    }
    private var gallery:some View {
            ScrollViewReader { scroll in
                ScrollView {
                    TileWall<ShipData.Ship,ShipTile>.start
                    if wall.part.isEmpty || wall.part=="ships" {GunLegend(chosen:$wall.guns,tr:tr)}
                    if wall.ready,wall.found.isEmpty {
                        Text(tr("No model matches. Try fewer filters.","Kein Modell passt dazu. Versuchen Sie es mit weniger Filtern.")).font(.copy).foregroundStyle(Color.quiet).padding(.top,40)
                    }
                    if wall.plain {
                        LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:28,alignment:.top),count:3),alignment:.leading,spacing:28) {
                            ForEach(ShipDetail.all) { special in
                                Button {wall.detail=special.id} label: {
                                    HStack(spacing:20) {
                                        Color.tint.frame(width:190,height:230).overlay {DrawingImage(file:special.cover,size:960,ground:.clear).scaleEffect(1.1)}.clipped()
                                        VStack(alignment:.leading,spacing:8) {
                                            Text(tr("Special","Spezial")).font(.caption24).foregroundStyle(Color.accent)
                                            Text(tr(special.title)).font(.story(28)).lineLimit(2)
                                            Text(tr(special.text)).font(.system(size:20)).foregroundStyle(Color.quiet).multilineTextAlignment(.leading)
                                        }.padding(.vertical,8)
                                        Spacer(minLength:0)
                                    }.frame(height:230)
                                }.buttonStyle(CoverButton()).accessibilityIdentifier("shipSpecial "+special.id)
                            }
                        }.padding(.horizontal,90).padding(.top,14)
                    }
                    TileWall(parts:wall.parts,tr:tr,focused:$focused,scroll:scroll) { ship,key in
                        wall.pressed=key
                        wall.open(ship)
                    } tile: {ShipTile(ship:$0,length:wall.order=="length",tr:tr).accessibilityElement(children:.ignore).accessibilityLabel(tr($0.name)+", "+$0.sort(tr)+", "+$0.years(tr))}
                    .padding(.horizontal,90).padding(.top,14).padding(.bottom,60)
                }.padding(.horizontal,-90).focusSection()
                .onChange(of:wall.current?.id) { before,now in
                    // The tile of the last ship, or the one that was pressed first where hers is not in the row of a group.
                    guard now==nil,let before,let key=wall.pressed?.hasSuffix("/"+before)==true ? wall.pressed:wall.parts.first(where:{ $0.items.contains { $0.id==before } }).map({ TileWall<ShipData.Ship,ShipTile>.key($0.id,before) }) ?? wall.pressed else {return}
                    scroll.scrollTo(key,anchor:.center)
                    // The tile takes the focus once the wall is there again.
                    TileWall<ShipData.Ship,ShipTile>.focus(key,$focused)
                }
            }
    }
}

private struct ShipTile: View {
    let ship:ShipData.Ship
    /// Names how long the ship is.
    var length=false
    let tr:Lang
    var body: some View {
        VStack(alignment:.leading,spacing:4) {
            RadialGradient(colors:[Color(hex:"#f8faf9"),Color(hex:"#dfe8e8")],center:UnitPoint(x:0.5,y:0.3),startRadius:0,endRadius:300)
                .aspectRatio(1.5,contentMode:.fit).overlay {DrawingImage(file:ship.file,size:432,ground:.clear)}
                .clipShape(RoundedRectangle(cornerRadius:10))
                .overlay(alignment:.topTrailing) {if let badge=ship.badge {GunBadge(text:tr(badge.text),level:badge.level,size:17).padding(6)}}
            Text(tr(ship.name)).font(.system(size:22,weight:.semibold)).lineLimit(1).minimumScaleFactor(0.8).padding(.top,6)
            Text(ship.sort(tr)).font(.system(size:19,weight:.medium)).lineLimit(1).minimumScaleFactor(0.8)
            Text(ship.years(tr)+" · "+tr(ShipData.shared?.country(ship.country) ?? [""])).font(.system(size:19)).foregroundStyle(Color.quiet).lineLimit(1).minimumScaleFactor(0.8)
            Text(length ? ship.length.map { tr("\(tr.number($0)) m long","\(tr.number($0)) m lang") } ?? " ":ship.strength(tr)).font(.system(size:19)).foregroundStyle(Color.quiet).lineLimit(1)
        }.padding(14).frame(maxWidth:.infinity,alignment:.leading)
    }
}

/// One ship: the model on her stand, and what is known about her.
private struct ShipPage: View {
    let ship:ShipData.Ship
    let wall:ShipWall
    let tr:Lang
    let show:(Destination)->Void
    @State private var stand:ShipStand?
    @State private var full=false
    @State private var hold=StandHold.turn
    @State private var ready=false
    @FocusState private var turning:Bool
    @Environment(\.scenePhase) private var phase

    private var drive:ShipData.Drive? {ship.drive.flatMap { ShipData.shared?.drives[$0] }}
    private var moving:Bool {MotorSound.shared.running==ship.id}
    /// Starts or stops the engine, or sets the sails.
    private func move() {
        guard let drive else {return}
        if moving {MotorSound.shared.stop()} else {MotorSound.shared.start(ship.id,drive)}
    }

    var body: some View {
        VStack(alignment:.leading,spacing:full ? 0:26) {
            if !full {bar}
            HStack(alignment:.top,spacing:50) {
                model
                if !full {
                    ScrollView {VStack(alignment:.leading,spacing:16) {text}.padding(14)}
                        .frame(width:720).focusSection().id(ship.id)
                }
            }
        }
        .padding(.horizontal,full ? 0:90).padding(.vertical,full ? 0:50).background(Color.surface)
        .onExitCommand(perform:full ? nil:{ wall.overview() })
        .onFrame(full:full,turns:true) { dt,input in
            if input.toggleFull {full.toggle()}
            stand?.driven=moving
            stand?.tick(dt,input)
        }
        .defaultFocus($turning,true)
        .onPlayPauseCommand {if ready,stand?.guns==nil {move()} else {stand?.fire()}}
        .onDisappear {GunSound.shared.stop();MotorSound.shared.silence()}
        .onChange(of:ship.id) {MotorSound.shared.silence()}
        .onChange(of:GunSound.shared.on) {if !$1 {MotorSound.shared.silence()}}
        .onChange(of:phase) {if $1 != .active {MotorSound.shared.silence()}}
        .onAppear {
            turning=true
            #if DEBUG
            if UserDefaults.standard.bool(forKey:"full") {full=true}
            #endif
        }
        .task(id:ship.id+(tr.de ? " de":"")) {
            let next=ship.land==true ? ShipStand(land:ship.id):ShipStand(ship.own==true ? "own-"+ship.id:ship.model)
            ready=false
            stand=nil
            await next?.build(title:tr(ship.name),sub:ship.common==true ? ship.years(tr):ship.sort(tr)+" · "+ship.years(tr),year:ship.from,battery:ship.battery)
            guard !Task.isCancelled else {return}
            stand=next
            ready=next?.parts != nil
            #if DEBUG
            let wait=UserDefaults.standard.double(forKey:"fire")
            if wait>0 {next?.rehearse(wait)}
            if UserDefaults.standard.bool(forKey:"run"),!moving {move()}
            #endif
        }
    }
    private var bar:some View {
        HStack(spacing:24) {
            Button {wall.overview()} label: {Label(tr("Whole register","Ganzes Register"),systemImage:"square.grid.2x2")}.buttonStyle(.tv).accessibilityIdentifier("allShips")
            if let i=wall.place {Text("\(tr.number(i+1)) / \(tr.number(wall.found.count))").font(.small).foregroundStyle(Color.quiet).monospacedDigit()}
            Spacer()
            if let i=wall.place {
                Button {wall.step(-1)} label: {Label(tr("Previous model","Voriges Modell"),systemImage:"chevron.left").labelStyle(.iconOnly)}.buttonStyle(.tv).disabled(i==0)
                Button {wall.step(1)} label: {Label(tr("Next model","Nächstes Modell"),systemImage:"chevron.right").labelStyle(.iconOnly)}.buttonStyle(.tv).disabled(i+1>=wall.found.count).accessibilityIdentifier("nextShip")
            }
            if ready,let drive {
                Button {move()} label: {
                    Label(moving ? tr("Stop","Stopp"):drive.engine ? tr("Engine","Motor"):tr("Under way","In Fahrt"),systemImage:moving ? "stop.fill":drive.engine ? "gearshape":ship.kind.hasSuffix("train") ? "train.side.front.car":"sailboat")
                }.buttonStyle(.tv).accessibilityValue(moving ? "1":"0").accessibilityIdentifier("runMotor")
            }
            if let stand,ready,stand.guns != nil {
                Button {GunSound.shared.toggle()} label: {Label(tr("Sound","Ton"),systemImage:GunSound.shared.on ? "speaker.wave.2":"speaker.slash").labelStyle(.iconOnly)}
                    .buttonStyle(.tv).accessibilityValue(GunSound.shared.on ? "1":"0").accessibilityIdentifier("gunSound")
                Button {stand.fire()} label: {Label(tr("Fire","Feuern"),systemImage:"flame").opacity(stand.loading ? 0.45:1)}
                    .buttonStyle(.tv).accessibilityValue(stand.loading ? "1":"0").accessibilityIdentifier("fireGuns")
            }
            if ready {LookInside(stand:stand,tr:tr)}
            Button {show(.compare(.init(a:ship.id)))} label: {Label(tr("Compare size","Größe vergleichen"),systemImage:"ruler").labelStyle(.iconOnly)}.buttonStyle(.tv).accessibilityIdentifier("compareSize")
            CloseUp(stand:stand,full:$full,hold:$hold,tr:tr)
            Button {hold = .turn;full=true} label: {Label(tr("Turn the model","Modell drehen"),systemImage:"rotate.3d")}
                .buttonStyle(.tv(.prominent)).focused($turning).accessibilityIdentifier("turnShip")
        }.focusSection()
    }
    private var model:some View {
        ZStack {
            RadialGradient(colors:[Color(hex:"#f8faf9"),Color(hex:"#dfe8e8")],center:UnitPoint(x:0.5,y:0.3),startRadius:0,endRadius:900)
            // The picture stays until the model stands.
            if let stand,ready {StandPicture(stand:stand,frame:stand.frame)}
            else {DrawingImage(file:ship.file,size:432,ground:.clear)}
        }
        .clipShape(RoundedRectangle(cornerRadius:full ? 0:20))
        .overlay(alignment:.bottom) {
            if !full,moving,let drive {
                Label(tr(drive.words),systemImage:"speaker.wave.2").font(.small).lineLimit(2).padding(.horizontal,22).padding(.vertical,12).background(.white.opacity(0.88),in:Capsule()).padding(20).accessibilityIdentifier("motorName")
            }
            if full {
                StandHint(hold:hold,fires:stand?.guns != nil,tr:tr)
            }
        }
        .standRemote(full,hold,stand) {
            stand?.reset()
            full=false
            turning=true
        }
        .accessibilityElement(children:.contain).accessibilityLabel(tr("Model: ","Modell: ")+tr(ship.name)).accessibilityValue(ready ? "1":"0").accessibilityIdentifier("shipModel")
    }

    @ViewBuilder private var text:some View {
        Text(ship.sort(tr)+" · "+tr(ShipData.shared?.country(ship.country) ?? [""])).font(.caption24).foregroundStyle(Color.accent)
        Text(tr(ship.name)).font(.story(46)).fixedSize(horizontal:false,vertical:true).accessibilityIdentifier("shipName")
        if let special=ShipDetail.of(ship.id) {
            Button {wall.detail=special.id} label: {Label(tr(special.title),systemImage:"ruler")}.buttonStyle(.tv(.prominent)).accessibilityIdentifier("shipDetail")
        }
        ForEach([ship.story,ship.about].compactMap { $0 },id:\.self) { words in
            Text(tr(words)).font(.system(size:27)).lineSpacing(5).fixedSize(horizontal:false,vertical:true)
        }
        if let unsure=ship.unsure {
            Text(unsure=="all" ? tr("This text was written from general knowledge and has not been confirmed with a source yet.","Dieser Text beruht auf allgemeinem Wissen und ist noch nicht mit einer Quelle belegt."):
                tr("Parts of this text have not been confirmed with a source yet.","Teile dieses Textes sind noch nicht mit einer Quelle belegt.")).font(.system(size:22)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)
        }
        Reading {
            fact(ship.liner==true ? tr("In service","Im Dienst"):ship.dated==true || ship.land==true ? tr("Years","Jahre"):tr("In this atlas","In diesem Atlas"),ship.years(tr))
            fact(tr("Built","Gebaut"),ship.built.map { tr($0) })
            fact(tr("Size","Größe"),ship.size.map { tr($0) })
            fact(ship.voyager==true || ship.liner==true || ship.guns==nil ? tr("Rig and engines","Antrieb"):tr("Rig","Takelung"),ship.rig.map { tr($0) })
            fact(tr("Men on board","Menschen an Bord"),ship.crew==nil ? ship.men.map { tr("about ","etwa ")+tr.number($0) }:nil)
            fact(tr("Crew","Besatzung"),ship.crew.map { tr($0) })
            fact(tr("Fate","Verbleib"),ship.fate.map { tr($0) })
            ForEach(ship.facts ?? [],id:\.name) {fact(tr($0.name),tr($0.text))}
        }
        if let list=ship.armed,let arms=ShipData.shared?.arms[list] {
            ShipGuns(ship:ship,arms:arms,tr:tr)
        }
        if ship.common != true,ship.land != true {
            Heading(text:tr("History and deployments","Geschichte und Einsätze"))
            if let rows=ship.history {
                // A few lines at a time take the focus, so that the page moves on with the remote.
                ForEach(Array(stride(from:0,to:rows.count,by:5)),id:\.self) { from in
                    Reading {
                        ForEach(from..<min(rows.count,from+5),id:\.self) { i in
                            HStack(alignment:.firstTextBaseline,spacing:16) {
                                Text(tr(rows[i].date)).foregroundStyle(Color.accent).monospacedDigit().frame(width:210,alignment:.leading)
                                Text(tr(rows[i].text)).frame(maxWidth:.infinity,alignment:.leading)
                            }.accessibilityElement(children:.combine).accessibilityIdentifier("shipHistory")
                        }
                    }
                }
            }else {
                Text(tr("No dated history of this ship with a source has been added yet. Her part in the battles and voyages of this atlas stands below.","Eine Geschichte dieses Schiffs mit Daten und Quelle fehlt hier noch. Ihr Anteil an den Schlachten und Reisen dieses Atlas steht unten.")).font(.system(size:24)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)
            }
        }
        if let days=ship.days {
            Button {show(.history(area:"A",event:days.event))} label: {Label(tr(days.name),systemImage:"play.fill")}.buttonStyle(.tv).accessibilityIdentifier("shipDays")
        }
        if let voyages=ship.voyages,!voyages.isEmpty {
            Heading(text:tr("Voyages","Reisen"))
            ForEach(voyages) { v in
                Button {show(.journey(v.id))} label: {row(tr(v.years),v.people,[tr(v.text)])}.buttonStyle(.tv(.row)).accessibilityIdentifier("voyage "+v.id)
            }
        }
        if let battles=ship.battles,!battles.isEmpty {
            Heading(text:ship.land==true ? tr("Battles in 3D","Schlachten in 3D"):tr("Battles","Schlachten"))
            ForEach(battles) { b in
                if let info=BattleInfo.all.first(where:{ $0.id==b.id }) {
                    Button {show(.battle(b.id))} label: {row(info.yearText(tr),tr(info.name),notes(b))}.buttonStyle(.tv(.row)).accessibilityIdentifier("battle "+b.id)
                }
            }
        }
        if let events=ship.happened ?? ship.events.map({ $0.compactMap { ShipData.shared?.events[$0] } }),!events.isEmpty {
            Heading(text:tr("Events","Ereignisse"))
            ForEach(events,id:\.event) { e in
                Button {show(.history(area:"A",event:e.event))} label: {row(ArtData.year(e.year,nil,tr),tr(e.name),[])}.buttonStyle(.tv(.row)).accessibilityIdentifier("shipEvent")
            }
        }
        if let marks=ship.themes,!marks.isEmpty {
            Heading(text:tr("Themes","Themen"))
            Flow {
                ForEach(marks.compactMap { AtlasData.area(String($0)) },id:\.id) { area in
                    Button {show(.history(area:area.id))} label: {Label(tr(area.name),systemImage:"globe")}.buttonStyle(.tv).accessibilityIdentifier("shipTheme "+area.id)
                }
            }.frame(maxWidth:.infinity,alignment:.leading).focusSection()
        }
        if let other=ship.link.flatMap({ ShipData.shared?.ship($0) }) {
            Button {wall.open(other)} label: {Text(tr("See also: ","Siehe auch: ")+tr(other.name)+", "+other.years(tr))}.buttonStyle(.tv)
        }
        if let near=ship.near?.compactMap({ ShipData.shared?.ship($0) }),!near.isEmpty {
            Heading(text:tr("Of the same time","Aus derselben Zeit"))
            LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:16,alignment:.top),count:3),alignment:.leading,spacing:16) {
                ForEach(near) { other in
                    Button {wall.open(other)} label: {
                        VStack(alignment:.leading,spacing:6) {
                            DrawingImage(file:other.file,size:432,ground:.clear).frame(height:120)
                            Text(tr(other.name)).font(.system(size:20,weight:.semibold)).lineLimit(1).minimumScaleFactor(0.7)
                            Text(other.years(tr)).font(.system(size:18)).foregroundStyle(Color.quiet).lineLimit(1).minimumScaleFactor(0.7)
                        }.padding(10).frame(maxWidth:.infinity,alignment:.leading)
                    }.buttonStyle(CoverButton()).accessibilityLabel(tr(other.name)).accessibilityIdentifier("near "+other.id)
                }
            }.focusSection()
        }
        Heading(text:tr("How sure is the look?","Wie sicher ist das Aussehen?"))
        Reading {Text(tr(ship.doubts))}
        if !ship.sources.isEmpty {
            Heading(text:tr("Sources","Quellen"))
            Reading {ForEach(ship.sources,id:\.self) {Text($0)}}
        }
    }
    @ViewBuilder private func fact(_ label:String,_ value:String?)->some View {
        if let value,!value.isEmpty {
            HStack(alignment:.firstTextBaseline,spacing:16) {
                Text(label).foregroundStyle(Color.quiet).frame(width:210,alignment:.leading)
                Text(value).frame(maxWidth:.infinity,alignment:.leading)
            }.accessibilityElement(children:.combine)
        }
    }
    private func row(_ years:String,_ title:String,_ notes:[String])->some View {
        HStack(alignment:.top,spacing:16) {
            VStack(alignment:.leading,spacing:4) {
                Text(years).font(.system(size:20)).opacity(0.75)
                Text(title)
                ForEach(notes,id:\.self) {Text($0).font(.system(size:21)).opacity(0.8).lineLimit(nil).fixedSize(horizontal:false,vertical:true)}
            }
            Spacer(minLength:0)
            Image(systemName:"chevron.right").font(.system(size:20)).padding(.top,30)
        }
    }
    private func notes(_ b:ShipData.Fight)->[String] {
        if let n=b.count {return [n==1 ? tr("1 ship of this type","1 Schiff dieses Typs"):tr("\(n) ships of this type","\(n) Schiffe dieses Typs")]}
        let guns=b.guns.map { ship.men != nil ? tr("about \(tr.number($0)) men","etwa \(tr.number($0)) Mann"):tr("\(tr.number($0)) guns","\(tr.number($0)) Kanonen") }
        return [b.fate.map { tr($0) },[b.leader.map { tr($0) },guns,b.losses.map { tr($0) }].compactMap { $0 }.joined(separator:" · ")].compactMap { $0 }.filter { !$0.isEmpty }
    }
}
