import SwiftUI

/// What the overview of all models opens with. Links such as #models?kind=planes&order=year.
struct ModelsStart: Hashable {
    var group="",order="group",query="",space:String?
    init(group:String="",order:String="group",query:String="") {self.group=group;self.order=order;self.query=query}
    init?(link:String) {
        guard link.hasPrefix("#models") else {return nil}
        let asked=URLComponents(string:"?"+(link.split(separator:"?").dropFirst().first ?? ""))?.queryItems ?? []
        func value(_ name:String)->String? {asked.first { $0.name==name }?.value}
        self.init(group:value("kind") ?? "",order:value("order") ?? "group",query:value("q") ?? "")
        space=value("space")
    }
}

/// Everything that the atlas shows as a model, packed by scripts/tv-models.mjs. The ships come from their register.
struct ModelData: Decodable, Sendable {
    struct Group:Decodable,Sendable,Identifiable {let id:String;let name:[String];let look:String?}
    struct Order:Decodable,Sendable {let id:String;let name:[String]}
    struct Model:Decodable,Sendable,Identifiable {
        let group:String
        let name:[String]
        let year:Int?
        let picture,link:String
        /// The event of a machine among the specials.
        var event:Int?=nil
        var about,land:[String]?
        /// The battle in which an aircraft flies.
        var where_:[String]?=nil
        /// How many ships a tile stands for.
        var count:Int?=nil
        /// A rocket and a craft can lead to the same mission.
        var id:String {group+" "+link+" "+name[0]}
        private enum CodingKeys:String,CodingKey {case group,name,year,picture,link,event,about,land,where_="where"}
        @MainActor var route:Destination? {event.map { .inventions(.init(kind:"specials",event:$0)) } ?? Destination(link:link)}
    }
    let groups:[Group]
    let orders:[Order]
    let models:[Model]
    static let shared:ModelData?=CollectionFiles.read("models")
}

/// The models chosen by kind and words, as src/models.js does it on the website.
@MainActor @Observable final class ModelWall {
    @ObservationIgnored private var all:[(model:ModelData.Model,words:String)]=[]
    /// One tile for each type of ship.
    @ObservationIgnored private var kinds:[ModelData.Model]=[]
    @ObservationIgnored var showShips:()->Void={}
    private(set) var parts:[WallPart<ModelData.Model>]=[]
    private(set) var count=0
    private(set) var ready=false
    var group="" {didSet {if group != oldValue {filter()}}}
    var order="group" {didSet {if order != oldValue {filter()}}}
    var query="" {didSet {if query != oldValue {filter()}}}
    var tr=Lang(de:Lang.preferred) {didSet {if tr.de != oldValue.de {filter()}}}

    func load(_ start:ModelsStart) async {
        guard !ready else {return}
        let made=await Task.detached { Self.read() }.value
        all=made.0;kinds=made.1
        assert((all.map(\.model)+kinds).allSatisfy { $0.route != nil },"No page for "+(all.map(\.model)+kinds).filter { $0.route==nil }.map(\.link).joined(separator:" "))
        assert(Set(all.map(\.model.id)).count==all.count,"Two models with one id")
        group=start.group;order=start.order;query=start.query
        ready=true
        filter()
    }
    nonisolated private static func read()->([(model:ModelData.Model,words:String)],[ModelData.Model]) {
        guard let data=ModelData.shared,let register=ShipData.shared else {return ([],[])}
        // Aircraft with a register link are packed only in the register. Other
        // aircraft already appear under their historic flight or raid.
        let ships=register.ships.filter { !$0.id.hasPrefix("air-") || $0.group=="planes" }.map { s in
            ModelData.Model(group:s.group ?? "ships",name:s.name,year:s.from,picture:s.file,link:"#ships?ship="+s.id,about:s.land==true ? s.type:register.kind(s.kind)?.one,land:register.country(s.country))
        }
        let names=Dictionary(uniqueKeysWithValues:data.groups.map { ($0.id,$0.name) })
        let list=(ships+data.models).map { m in
            (model:m,words:ShipData.plain((m.name+(names[m.group] ?? [])+(m.about ?? [])+(m.land ?? [])+(m.where_ ?? [])+[m.year.map(String.init) ?? ""]).joined(separator:" ")))
        }
        let kinds=register.kinds.compactMap { kind->ModelData.Model? in
            let of=register.ships.filter { $0.kind==kind.id && $0.land != true }
            func fame(_ s:ShipData.Ship)->Int {(ShipDetail.of(s.id) != nil ? 4:0)+(s.common==true ? 0:1)}
            guard var best=of.first else {return nil}
            for s in of where fame(s)>fame(best) {best=s}
            return ModelData.Model(group:"ships",name:kind.name,year:nil,picture:best.file,link:"#ships?type="+kind.id,about:nil,land:nil,count:of.count)
        }
        return (list,kinds)
    }
    private func filter() {
        guard ready,let data=ModelData.shared else {return}
        let wanted=ShipData.plain(query),found=all.filter { (group.isEmpty || $0.model.group==group) && Archive.matches($0.words,wanted) }.map(\.model),tr=tr
        count=found.count
        if order=="name" {
            let sorted=found.map { ($0,tr($0.name)) }.sorted { $0.1.localizedStandardCompare($1.1) == .orderedAscending }.map(\.0)
            parts=[WallPart(id:"name",items:sorted)];return
        }
        if order=="year" {parts=WallPart.headed(found.filter { $0.year != nil }.sorted { $0.year!<$1.year! }) { Century.name($0.year!,tr) };return}
        let few=wanted.isEmpty,groups=Dictionary(grouping:found,by:\.group),shown=data.groups.compactMap { g in groups[g.id].map { (g,$0) } }
        guard shown.count>1 || group=="ships" && few else {parts=[WallPart(id:"all",items:found)];return}
        parts=shown.map { g,items in
            if g.id=="ships",few {return WallPart(id:g.id,title:tr(g.name),count:items.count,items:group.isEmpty ? Array(kinds.prefix(5)):kinds,open:showShips)}
            return WallPart.groups([(g.id,tr(g.name),items,{ [weak self] in self?.group=g.id })])[0]
        }
    }
}

/// One overview of all models of the atlas. Each tile leads to the place where the model can be turned, flown or sailed.
struct ModelsTV: View {
    let start:ModelsStart
    @State private var wall=ModelWall()
    @Environment(Pages.self) private var pages
    @AppStorage("languageDE") private var de=Lang.preferred
    @FocusState private var focused:String?
    private var tr:Lang {Lang(de:de)}

    var body: some View {
        if let id=start.space,let vehicle=CompareData.shared?.space.first(where:{$0.id==id}) {
            SpaceModelTV(item:vehicle,tr:tr)
        } else { gallery }
    }

    @State private var tour=false
    private var gallery: some View {
        VStack(alignment:.leading,spacing:18) {
            HStack(alignment:.firstTextBaseline,spacing:24) {
                Text(tr("All models","Alle Modelle")).font(.story(48))
                Text(tr("\(tr.number(wall.count)) models","\(tr.number(wall.count)) Modelle")).font(.small).foregroundStyle(Color.quiet).monospacedDigit().accessibilityIdentifier("modelCount")
                Spacer()
                Button {tour=true} label: {Label(tr("Tour","Rundgang"),systemImage:"play.rectangle")}
                    .buttonStyle(.tv).disabled(wall.parts.allSatisfy { $0.items.isEmpty }).accessibilityIdentifier("modelTour")
                Button {pages.open(.compare(.init()))} label: {Label(tr("Compare sizes","Größen vergleichen"),systemImage:"ruler")}.buttonStyle(.tv).accessibilityIdentifier("compareSizes")
                MusicButton(tr:tr)
            }.focusSection()
            HStack(spacing:14) {
                SearchField(prompt:tr("Ship, aircraft, rocket, battle","Schiff, Flugzeug, Rakete, Schlacht"),text:$wall.query).frame(width:600)
                Choice(title:tr("Kind of model","Art des Modells"),value:$wall.group,options:[("",tr("All kinds","Alle Arten"))]+(ModelData.shared?.groups ?? []).map { ($0.id,tr($0.name)) }).frame(width:620)
                Choice(title:tr("Order","Sortierung"),value:$wall.order,options:(ModelData.shared?.orders ?? []).map { ($0.id,tr($0.name)) }).frame(width:300)
                Spacer(minLength:0)
            }.focusSection()
            ScrollViewReader { scroll in ScrollView {
                TileWall<ModelData.Model,ModelTile>.start
                if wall.ready,wall.count==0 {
                    Text(tr("No model matches. Try another word.","Kein Modell passt dazu. Versuchen Sie es mit einem anderen Wort.")).font(.copy).foregroundStyle(Color.quiet).padding(.top,40)
                }
                TileWall(parts:wall.parts,tr:tr,focused:$focused,scroll:scroll) { model,_ in
                    if let route=model.route {pages.open(route)}
                } tile: {ModelTile(model:$0,look:look($0.group),tr:tr)}
                    .padding(.horizontal,90).padding(.top,14).padding(.bottom,60)
            }.padding(.horizontal,-90).focusSection()}
        }
        .padding(.horizontal,90).padding(.top,50)
        .foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
        // Back leads from one kind to all of them first.
        .onExitCommand(perform:wall.group.isEmpty || !start.group.isEmpty ? nil:{ wall.group="" })
        .onAppear {
            wall.showShips={ pages.open(.ships(.init(part:"ships"))) }
            Music.shared.set(.init(area:"P",from:1700,to:1800))
        }
        .onChange(of:de,initial:true) {wall.tr=tr}
        .task {await wall.load(start)}
        .fullScreenCover(isPresented:$tour) {
            let items=wall.parts.flatMap(\.items)
            if !items.isEmpty {ModelTour(items:items,tr:tr)}
        }
    }
    private func look(_ group:String)->String? {ModelData.shared?.groups.first { $0.id==group }?.look}
}

/// A short illustrative effect is played only on request. The full-screen stand reserves Select for zoom.
struct ModelSoundButton: View {
    let kind,id:String
    let tr:Lang
    var remote=false
    @Environment(\.scenePhase) private var phase
    private var key:String {kind+":"+id}
    private var playing:Bool {ModelSound.shared.current==key}
    private func stop() {if playing {ModelSound.shared.stop()}}
    var body:some View {
        let title=playing ? tr("Stop sound","Ton stoppen"):tr("Play model sound","Modellton abspielen")
        let icon=playing ? "stop.fill":"speaker.wave.2"
        Group {
            if remote {
                Label(tr("Play/Pause","Wiedergabe/Pause")+" · "+title,systemImage:icon)
                    .font(.small).foregroundStyle(Color.ink)
                    // One element, so that its value below is read with it.
                    .accessibilityElement(children:.combine)
            }else{
                IconButton(title:title,icon:icon,on:playing) {ModelSound.shared.toggle(kind,id)}
            }
        }
        .accessibilityIdentifier("modelSound")
        .accessibilityValue(playing ? "1":"0")
        .onChange(of:key) { old,_ in if ModelSound.shared.current==old {ModelSound.shared.stop()} }
        .onChange(of:phase) { _,next in if next != .active {stop()} }
        .onDisappear {stop()}
    }
}

/// Use the same model as the size comparison, alone on its own stand.
private struct SpaceModelTV: View {
    let item:CompareData.Space
    let tr:Lang
    @Environment(Pages.self) private var pages
    @State private var stand:ShipStand?
    private var sound:String {item.kind=="craft" ? "craft":"rocket"}
    private func leave() {if !pages.path.isEmpty {pages.path.removeLast()}}
    var body:some View {
        ZStack {
            Color.surface
            if let stand,stand.parts != nil {StandPicture(stand:stand,frame:stand.frame)}
            else {DrawingImage(file:item.picture,size:432,ground:.clear)}
        }
        .ignoresSafeArea()
        .overlay(alignment:.top) {
            VStack(spacing:8) {
                Text(tr(item.name)).font(.story(42)).foregroundStyle(Color.ink).accessibilityIdentifier("spaceModelName")
                ModelSoundButton(kind:sound,id:item.id,tr:tr,remote:true)
            }
        }
        .overlay(alignment:.bottom) {StandHint(hold:.turn,tr:tr)}
        .standRemote(true,.turn,stand,exit:leave)
        .overlay(alignment:.topTrailing) {
            IconButton(title:tr("Close","Schließen"),icon:"xmark",action:leave)
                .accessibilityIdentifier("closeSpaceModel")
                .padding(24)
        }
        .onPlayPauseCommand {ModelSound.shared.toggle(sound,item.id)}
        .onFrame(full:true,turns:true) { dt,input in
            if input.toggleFull {leave()}
            else {stand?.tick(dt,input)}
        }
        .task(id:item.id) {
            let next=ShipStand(land:item.id)
            await next?.build(title:tr(item.name),sub:tr(item.type))
            if !Task.isCancelled {stand=next}
        }
    }
}

private struct ModelTile: View {
    let model:ModelData.Model
    /// night: on a dark ground. sheet: a drawing, shown whole.
    let look:String?
    let tr:Lang
    var body: some View {
        VStack(alignment:.leading,spacing:4) {
            let ground=look=="night" ? [Color(hex:"#26333d"),Color(hex:"#0d141a")]:[Color(hex:"#f8faf9"),Color(hex:"#dfe8e8")]
            RadialGradient(colors:ground,center:UnitPoint(x:0.5,y:0.3),startRadius:0,endRadius:300)
                .aspectRatio(1.5,contentMode:.fit)
                .overlay {DrawingImage(file:model.picture,size:480,ground:.clear).scaleEffect(fills ? 1.12:1)}
                .clipShape(RoundedRectangle(cornerRadius:10))
            Text(tr(model.name)).font(.system(size:22,weight:.semibold)).lineLimit(1).minimumScaleFactor(0.75).padding(.top,6)
            ForEach(lines.indices,id:\.self) {Text(lines[$0]).font(.system(size:19)).foregroundStyle(Color.quiet).lineLimit(1).minimumScaleFactor(0.75)}
        }.padding(14).frame(maxWidth:.infinity,alignment:.leading)
        .accessibilityElement(children:.combine)
    }
    private var fills:Bool {["cities","castles","battles","detail"].contains(model.group)}
    private var lines:[String] {
        let facts=[model.year.map { ArtData.year($0,nil,tr) },model.land.map { tr($0) }].compactMap { $0 }.joined(separator:" · ")
        return [facts,model.about.map { tr($0) } ?? "",model.count.map { tr("\(tr.number($0)) ships","\(tr.number($0)) Schiffe") } ?? "",
                model.where_.map { tr("Flies in the battle: ","Fliegt in der Schlacht: ")+tr($0) } ?? ""].filter { !$0.isEmpty }
    }
}

/// Tour the visible gallery, including a filtered selection. A short tour ends
/// after one pass. Continuous exhibition is explicitly enabled on the remote.
private struct ModelTour:View {
    let items:[ModelData.Model],tr:Lang
    @Environment(\.dismiss) private var dismiss
    @Environment(\.scenePhase) private var phase
    @Environment(\.accessibilityReduceMotion) private var still
    @State private var choices=CompareList()
    @State private var stand:ShipStand?
    @State private var index=0
    @State private var progress=0.0
    @State private var playing=true
    @State private var exhibition=false
    @State private var priorIdle=false
    private var item:ModelData.Model {items[index]}
    private func advance(_ direction:Int) {
        let next=(index+direction+items.count)%items.count
        progress=0
        if next != index {stand=nil;index=next}
    }
    private func frame(_ dt:Double,_ input:PadInput) {
        guard phase == .active else {return}
        if input.toggleFull {dismiss();return}
        if input.step != 0 {advance(input.step);return}
        if !input.isIdle {playing=false}
        if playing {
            progress+=min(dt,0.1)/16
            if progress>=1 {
                if index+1==items.count && !exhibition {dismiss()} else {advance(1)}
                return
            }
            stand?.tour(progress)
        }
        stand?.tick(dt,input)
    }
    private func load() async {
        await choices.load()
        guard !Task.isCancelled else {return}
        let id:String?
        switch item.route {
        case .ships(let start):
            id=start.ship ?? ShipData.shared?.ships.first { $0.kind==start.kind && $0.file==item.picture }?.id
        case .models(let start):id=start.space
        default:return
        }
        guard let next=choices.item(id)?.stand() else {return}
        await next.build(title:tr(item.name),sub:item.about.map {tr($0)} ?? "",bare:true)
        guard !Task.isCancelled,next.parts != nil else {return}
        next.tour(progress)
        stand=next
    }
    var body:some View {
        VStack(spacing:16) {
            Text(tr(item.name)).font(.story(44)).lineLimit(1).minimumScaleFactor(0.6)
            Text([item.about.map {tr($0)},item.land.map {tr($0)},item.year.map { ArtData.year($0,nil,tr) }]
                .compactMap { $0 }.joined(separator:" · ")).font(.copy).lineLimit(1)
            ZStack {
                if let stand {StandPicture(stand:stand,frame:stand.frame)}
                else {DrawingImage(file:item.picture,size:1200,ground:.clear)
                    .scaleEffect(still ? 1:0.91+0.08*progress)}
            }.frame(maxWidth:.infinity,maxHeight:.infinity).clipped().id(index)
                .opacity(still || !playing ? 1:min(1,progress*24,(1-progress)*24))
            HStack(spacing:24) {
                Image(systemName:playing ? "play.fill":"pause.fill")
                Text("\(index+1) / \(items.count)").monospacedDigit()
                ProgressView(value:progress).frame(width:280)
                Label(exhibition ? tr("Exhibition","Dauerschleife"):tr("One pass","Ein Durchgang"),systemImage:exhibition ? "repeat":"arrow.right.to.line")
            }
            Text(tr("← → Previous / Next     Select · Play or pause     ↑ ↓ Toggle exhibition loop",
                    "← → Zurück / Weiter     Auswahl · Start oder Pause     ↑ ↓ Dauerschleife ein/aus")).font(.small)
        }
        .padding(.horizontal,90).padding(.vertical,45).foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
        .mapRemote(true) {x,_ in
            if x==0 {exhibition.toggle()} else {advance(x<0 ? -1:1)}
        } select: {playing.toggle()} hold: {exhibition.toggle()} exit: {dismiss()}
        .onPlayPauseCommand {playing.toggle()}
        .onFrame(full:true,turns:true,frame)
        .onAppear {priorIdle=UIApplication.shared.isIdleTimerDisabled;UIApplication.shared.isIdleTimerDisabled=phase == .active}
        .onChange(of:playing && phase == .active) {_,active in UIApplication.shared.isIdleTimerDisabled=active || priorIdle}
        .onDisappear {UIApplication.shared.isIdleTimerDisabled=priorIdle}
        .task(id:index) {await load()}
    }
}
