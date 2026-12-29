import SwiftUI

/// Regions and maps of the website, from src/maps. scripts/tv-maps.mjs writes the file.
enum AtlasData {
    struct Area:Decodable,Identifiable {
        struct Link:Decodable {let id:String;let side:Int}
        let id:String
        let name:[String]
        let view:[Double]
        /// The first and last year on the start page.
        let time:[Int]?
        let years:[Int]?
        /// The map that opens with the region, its box and its years.
        let map:String?
        let box:[Double]?
        let span:[Int]?
        /// Pages on the theme: their links on the website, and what the buttons say.
        let pages:[[String]]
        /// Whether the region reaches far enough north or south for the ice of the poles.
        let ice:Bool?
        let related:[Link]

        /// Inventions lie over every region that covers their place and year.
        func covers(_ event:Event)->Bool {
            guard let box,let span,box.count==4,span.count==2 else {return false}
            let p=event.position
            return event.year>=span[0] && event.year<=span[1] && p.x>=box[0] && p.y>=box[1] && p.x<=box[2] && p.y<=box[3]
        }
    }
    struct Group:Decodable {let name:[String];let tone:String?;let areas:[Area]}
    private struct Map:Decodable {let id:String;let label:[String];let credit:String}
    private struct MapGroup:Decodable {let name:[String];let maps:[Map]}
    /// A campaign that plays by day and hour, offered on the cards of its events.
    struct Hunt:Decodable {
        /// The day of an event in a longer war.
        struct Day:Decodable {let year:Int;let words:String;let at:Double}
        let file,id,area:String
        let words:String?
        let year:Int?
        /// The button on the card of an event, and the name in the choice of the player for those with ships.
        let label,name:[String]?
        let events:[Day]?
        /// The minute on the clock where it opens and stands still.
        var now:Double?
        static func of(_ event:Event)->Hunt? {
            func tells(_ year:Int?,_ words:String?)->Bool {year==event.year && words.map { event.title[0].range(of:$0,options:.regularExpression) != nil }==true}
            for hunt in AtlasData.hunts where hunt.label != nil {
                if tells(hunt.year,hunt.words) {return hunt}
                if let day=hunt.events?.first(where:{ tells($0.year,$0.words) }) {var there=hunt;there.now=day.at;return there}
            }
            return nil
        }
        /// The map that opens and plays it.
        var route:Destination {
            let years=AtlasData.area(area)?.years ?? [year ?? 1900,(year ?? 1900)+1]
            return .history(area:area,look:.init(from:years[0],to:years[1],voyage:id))
        }
    }
    /// What a colour of the Protestant and Catholic areas means. Several churches side by side have stripes instead.
    struct Faith:Decodable {let kind:Int;let name:[String];let tone:String?}
    private struct File:Decodable {let groups:[Group];let maps:[MapGroup];let closeUps:[[Double]];let voyages:[Hunt];let faiths:[Faith]}
    private static let file:File=CollectionFiles.read("atlas") ?? File(groups:[Group(name:["",""],tone:nil,areas:[])],maps:[],closeUps:[],voyages:[],faiths:[])

    static let groups=file.groups
    static var faiths:[Faith] {file.faiths}
    static var hunts:[Hunt] {file.voyages}
    static let areas=groups.flatMap(\.areas)
    static func area(_ id:String)->Area? {areas.first { $0.id==id }}
    /// The theme that tells most closely of an event, as closestTheme() of src/related.js: of those it belongs to, the one with the shortest time.
    static func theme(of event:Event)->String {
        areas.compactMap { a in (a.span ?? a.years).map { (a.id,$0) } }.filter { event.groups.contains($0.0) && event.year>=$0.1[0] && event.year<=$0.1[1] }
            .min { $0.1[1]-$0.1[0]<$1.1[1]-$1.1[0] }?.0 ?? "A"
    }
    static let charts=file.maps.map { group in (name:group.name,charts:group.maps.map { Chart(id:$0.id,credit:$0.credit,name:$0.label,vector:true) }) }
    /// Closest zoom at a place. The boxes hold west, south, east and north.
    static func closest(_ lon:Double,_ lat:Double)->Double {
        let x=remainder(lon,360)
        return file.closeUps.reduce(240) { x>$1[0] && x<$1[2] && lat>$1[1] && lat<$1[3] ? max($0,$1[4]):$0 }
    }
}

/// The map that the engine draws for the atlas, with its controls and the card of a town or route.
@MainActor @Observable
final class DrawnMap {
    static let shared=DrawnMap()
    private(set) var panel:MapPart?
    private(set) var card:MapPart?
    /// What the colours of the ice mean, while it shows.
    private(set) var ice:MapPart?
    private(set) var credit=""
    /// The old maps and pictures of the plan in view, the one that lies over it, and how strongly.
    private(set) var sheets:[OldSheet]=[]
    private(set) var laid:String?
    var strength=0.8 {didSet {if let laid {engine.lay(laid,strength)}}}
    private(set) var images:[Int:CGImage]=[:]
    /// The last two pictures. During a flight the older one can lie nearer.
    private var pictures:[MapPicture]=[]
    @ObservationIgnored private var asked:MapFrame?
    /// Receives what the buttons of a map ask for.
    @ObservationIgnored var act:((MapMessage)->Void)?
    @ObservationIgnored private var engine:MapEngine!

    private init() {
        engine=MapEngine(folder:CollectionFiles.url("")) { picture in
            Task { @MainActor in DrawnMap.shared.take(picture) }
        } hear: { message,images in
            Task { @MainActor in DrawnMap.shared.take(message,images) }
        }
    }
    func draw(_ frame:MapFrame) {
        guard frame != asked else {return}
        if frame.chart != asked?.chart {pictures=[];card=nil;panel=nil;credit=""}
        asked=frame
        engine.draw(frame)
    }
    /// Lays an old map over its plan, or takes it away again.
    func lay(_ sheet:OldSheet) {
        laid=laid==sheet.file ? nil:sheet.file
        engine.lay(laid ?? "",strength)
    }
    func press(_ part:MapPart) {if let key=part.press {engine.press(key)}}
    func play(_ hunt:AtlasData.Hunt) {engine.play(hunt.file,hunt.id)}
    /// Shows the houses of one Christian order alone.
    func order(_ name:String,move:Bool) {engine.order(name,move:move)}
    func historian(_ key:String) {engine.historian(key)}
    func person(_ key:String,_ work:String?) {engine.person(key,work)}
    /// Pictures of the vessels of the expeditions, by their names, sizes and the way they face.
    private(set) var ships:[String:CGImage]=[:]
    @ObservationIgnored private var ordered=Set<String>()
    /// A picture at least as wide as wanted, in pixels, or another one until that arrives.
    func ship(_ name:String,left:Bool,wide:Double)->CGImage? {
        let sizes=[512,256,128],size=sizes.last { Double($0)>=wide } ?? 512,look=ShipSize.look
        func key(_ size:Int)->String {name+(left ? "<":">")+look+String(size)}
        let made=key(size)
        if let ready=ships[made] {return ready}
        // Nothing may change while a view is drawn.
        if ordered.insert(made).inserted {
            engine.ship(name,wide:size,left:left,style:look) { image in Task { @MainActor in DrawnMap.shared.ships[made]=image } }
        }
        return sizes.lazy.compactMap { self.ships[key($0)] }.first
    }
    func stand(_ order:String) async->StandParts? {
        await withCheckedContinuation { done in engine.stand(order) { done.resume(returning:$0) } }
    }
    func table(_ order:String) {engine.table(order)}
    func tableAct(_ order:String) {engine.tableAct(order)}
    func tableClose() {engine.tableClose()}
    func tableFrame() async->TableShot {await withCheckedContinuation { done in engine.tableFrame { done.resume(returning:$0) } }}
    func technology(_ order:String) async->CGImage? {await withCheckedContinuation { done in engine.technology(order) { done.resume(returning:$0) } }}
    /// The flags of a land battle, up to four in a row.
    func flags(_ keys:[String]) async->CGImage? {
        guard !keys.isEmpty,let order=try? JSONEncoder().encode(keys) else {return nil}
        return await withCheckedContinuation { done in engine.flags(String(decoding:order,as:UTF8.self)) { done.resume(returning:$0) } }
    }
    /// The map of a World War, "ww1" or "ww2", on one of its days.
    func war(_ war:String,at:Int,world:Bool,german:Bool,size:CGSize) async->CGImage? {
        // The map has its labels in the sizes of a computer screen, so it is drawn smaller and denser.
        let order="{\"war\":\"\(war)\",\"at\":\(at),\"frame\":\"\(world ? "world":"europe")\",\"german\":\(german),\"wide\":\(size.width/1.4),\"high\":\(size.height/1.4),\"dense\":2.8}"
        for _ in 0..<5 {
            if Task.isCancelled {return nil}
            if let made=await withCheckedContinuation({ done in engine.war(order) { done.resume(returning:$0) } }) {return made}
        }
        return nil
    }
    func scene(_ scene:GlobeScene,_ order:String) {engine.scene(scene,order)}
    func sceneAct(_ scene:GlobeScene,_ order:String) {engine.sceneAct(scene,order)}
    func sceneRest(_ scene:GlobeScene) {engine.sceneRest(scene)}
    func sceneFrame(_ scene:GlobeScene,_ dx:Double,_ dy:Double,_ zoom:Double) async->MoonShot? {
        await withCheckedContinuation { done in engine.sceneFrame(scene,dx,dy,zoom) { done.resume(returning:$0) } }
    }
    func sheet(_ order:String) async->String? {
        await withCheckedContinuation { done in engine.sheet(order) { done.resume(returning:$0) } }
    }
    func closeCard() {if card != nil {card=nil;engine.closeCard()}}
    func pick(_ found:@escaping @MainActor @Sendable (Bool)->Void) {
        engine.pick { hit in Task { @MainActor in found(hit) } }
    }
    private func take(_ picture:MapPicture) {
        guard picture.frame.chart==asked?.chart else {return}
        credit=picture.credit
        pictures=pictures.suffix(1)+[picture]
    }
    private func take(_ message:MapMessage,_ found:[Int:CGImage]) {
        if let panel=message.panel {
            images=found
            self.panel=panel
            card=message.card
            ice=message.ice
        }
        if let next=message.sheets {sheets=next}
        act?(message)
    }
    /// The picture to show for a view, which is the latest one unless a flight has only begun.
    func picture(_ view:WorldView,flying:Bool)->MapPicture? {
        guard flying,pictures.count==2,let last=pictures.last,pictures[0].frame.globe==last.frame.globe else {return pictures.last}
        func away(_ f:MapFrame)->Double {
            abs(log2(f.zoom/view.zoom))+Position(x:f.lon,y:f.lat).distance(to:Position(x:view.lon,y:view.lat))*view.zoom
        }
        return away(pictures[0].frame)<away(last.frame) ? pictures[0]:last
    }
}

/// Lays a picture of the map over the relief. While the view moves on, the shader bends the picture to it.
struct DrawnPicture: View {
    let picture:MapPicture
    let projection:WorldProjection
    /// The app shows the maps one and a half times as large as the web page.
    static let points=1.5
    var body: some View {
        let f=picture.frame,p=projection,v=p.view,k=Self.points,rad=Double.pi/180
        let size=Shader.Argument.float4(p.size.width,p.size.height,f.width*k,f.height*k)
        let image=Shader.Argument.image(Image(decorative:picture.image,scale:1))
        if v.flat {
            let from=WorldProjection.naturalEarth(0,v.lat*rad).y,old=WorldProjection.naturalEarth(0,f.lat*rad).y
            Color.white.colorEffect(ShaderLibrary.drawnFlat(size,.float4(p.radius,f.scale*k,cos(v.tilt*rad),cos(f.tilt)),
                                                            .float3(from,from-old,remainder(v.lon-f.lon,360)*rad),image))
        }else {
            // Turns a point of the new view into the old one.
            let a=Self.axes(v.lon*rad,v.lat*rad),b=Self.axes(f.lon*rad,f.lat*rad)
            let rows=b.map { row in a.map { (row*$0).sum() } }
            Color.white.colorEffect(ShaderLibrary.drawnGlobe(size,.float2(p.radius,f.scale*k),.float3(rows[0][0],rows[0][1],rows[0][2]),
                                                             .float3(rows[1][0],rows[1][1],rows[1][2]),.float3(rows[2][0],rows[2][1],rows[2][2]),image))
        }
    }
    private static func axes(_ l:Double,_ f:Double)->[SIMD3<Double>] {
        [SIMD3(-sin(l),cos(l),0),SIMD3(-sin(f)*cos(l),-sin(f)*sin(l),cos(f)),SIMD3(cos(f)*cos(l),cos(f)*sin(l),sin(f))]
    }
}

/// A button, key or text of a map. Rows of small parts flow, larger parts stand below each other.
struct MapPartView: View {
    let part:MapPart
    var interactive=true
    /// Whether the list below this title is open.
    var open=false
    private var parts:[MapPart] {part.parts ?? []}
    private var small:Bool {["button","span","text","a","small","canvas","i","b","em","strong"].contains(part.tag)}
    private static func isSmall(_ p:MapPart)->Bool {MapPartView(part:p).small && !(p.tag=="small" && (p.text?.count ?? 0)>40)}
    var body: some View {
        switch part.tag {
        case "button","summary":
            if interactive {
                Button {DrawnMap.shared.press(part)} label: {
                    HStack(spacing:10) {
                        tone
                        if part.tag=="summary" {Image(systemName:open ? "chevron.up":"chevron.down").font(.system(size:18))}
                        content
                    }
                }.buttonStyle(.tv(on:part.on==true,wraps:true))
            }
        case "details":
            // A folded list, with what it holds set in below its title.
            VStack(alignment:.leading,spacing:10) {
                if let title=parts.first {MapPartView(part:title,interactive:interactive,open:part.on==true)}
                if parts.count>1 {VStack(alignment:.leading,spacing:10) {MapPartList(parts:Array(parts.dropFirst()),interactive:interactive)}.padding(.leading,24)}
            }
        case "figure" where part.kind=="uboatYears": YearBars(part:part)
        case "canvas": picture
        case "img": if let file=part.file {FaceImage(file:file,size:part.kind=="large" ? 200:48)}
        case "select": if interactive {chooser}
        case "h4": Heading(text:plain)
        case "h2","h3": Text(plain).font(.story(34)).fixedSize(horizontal:false,vertical:true)
        case "p": Text(plain).font(.copy).lineSpacing(4).fixedSize(horizontal:false,vertical:true)
        case "small","a": Text(plain).font(.small).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)
        case "span" where parts.first?.tag=="img": if let file=parts[0].file {FaceImage(file:file,size:200)}
        case "span","i","b","em","strong","text": HStack(spacing:10) {tone;content}.font(.small)
        default:
            if part.kind?.contains("atlasHeading")==true {Heading(text:plain)}
            else if let text=part.text {Text(text).font(.small).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)}
            else if !parts.isEmpty {
                if parts.allSatisfy(Self.isSmall) {Flow(spacing:10) {children}}
                else {VStack(alignment:.leading,spacing:10) {children}}
            }
        }
    }
    /// A list to choose from, in groups.
    private var chooser:some View {
        let chosen=(parts.filter { $0.tag=="option" }+parts.flatMap { $0.parts ?? [] }).first { $0.on==true }
        return Chooser(chosen:chosen?.plain) {
            ForEach(Array(parts.enumerated()),id:\.offset) { _,p in
                if p.tag=="optgroup" {
                    SwiftUI.Section(p.kind ?? "") {ForEach(Array((p.parts ?? []).enumerated()),id:\.offset) { _,o in Button(o.plain) {DrawnMap.shared.press(o)} }}
                }else {Button(p.plain) {DrawnMap.shared.press(p)}}
            }
        }
    }
    private var children:some View {MapPartList(parts:parts,interactive:interactive)}
    @ViewBuilder private var tone:some View {
        if let tone=part.tone,tone.hasPrefix("#") {RoundedRectangle(cornerRadius:4).fill(Color(hex:tone)).frame(width:22,height:14)}
    }
    @ViewBuilder private var content:some View {
        if let text=part.text {Text(text)}
        else {
            ForEach(Array(parts.enumerated()),id:\.offset) { _,p in
                if ["canvas","img"].contains(p.tag) {MapPartView(part:p)} else {Text(p.plain)}
            }
        }
    }
    @ViewBuilder private var picture:some View {
        if let id=part.image,let image=DrawnMap.shared.images[id] {
            Image(decorative:image,scale:1).resizable().scaledToFit().frame(width:min(34,34*Double(image.width)/Double(image.height)),height:min(34,34*Double(image.height)/Double(image.width)))
        }
    }
    private var plain:String {part.plain}
}
/// A row of bars for years, each with its value above, as src/uboatsMap.js makes them.
private struct YearBars: View {
    let part:MapPart
    /// The remote stops here, or it would jump past all the bars.
    @FocusState private var focused:Bool
    private struct Bar {let year,value:String;let number:Double;let tone:String}
    private var bars:[Bar] {
        (part.parts?.last?.parts ?? []).compactMap { item in
            guard let p=item.parts,p.count==3 else {return nil}
            return Bar(year:p[2].plain,value:p[0].plain,number:Double(p[0].plain.filter(\.isNumber)) ?? 0,tone:p[1].tone?.contains("ships")==true ? "#a8322a":"#1f5f6b")
        }
    }
    var body: some View {
        let bars=bars,most=max(1,bars.map(\.number).max() ?? 1)
        VStack(alignment:.leading,spacing:6) {
            Text(part.parts?.first?.plain ?? "").font(.small)
            HStack(alignment:.bottom,spacing:6) {
                ForEach(bars,id:\.year) { bar in
                    VStack(spacing:3) {
                        Text(bar.value).font(.system(size:17,weight:.semibold))
                        UnevenRoundedRectangle(topLeadingRadius:4,topTrailingRadius:4).fill(Color(hex:bar.tone)).frame(maxWidth:36).frame(height:max(3,bar.number/most*74))
                        Text(bar.year).font(.system(size:17)).foregroundStyle(Color.quiet)
                    }.monospacedDigit().frame(maxWidth:.infinity).accessibilityElement(children:.combine)
                }
            }
        }.padding(12).background(focused ? Color.tint:.clear,in:RoundedRectangle(cornerRadius:12))
            .focusable().focused($focused).focusEffectDisabled().accessibilityElement(children:.contain).accessibilityIdentifier("yearBars")
    }
}
/// The parts within a part. Long lists of buttons or folded groups begin short, as shorten() of src/historyPanel.js does it
/// on the website, so that the remote soon reaches what comes after them.
/// The button of a list. It takes the focus after every choice, because the buttons below it are new then.
private struct Chooser<Items:View>: View {
    let chosen:String?
    @ViewBuilder let items:Items
    @FocusState private var focused:Bool
    var body: some View {
        Menu {items} label: {
            HStack(spacing:14) {
                Text(chosen ?? "—")
                Spacer(minLength:8)
                Image(systemName:"chevron.up.chevron.down").font(.system(size:18))
            }
        }.menuStyle(.button).buttonStyle(.tv).focused($focused)
        .onChange(of:chosen) {
            Task {
                try? await Task.sleep(for:.milliseconds(80))
                focused=true
            }
        }
    }
}
private struct MapPartList: View {
    let parts:[MapPart]
    let interactive:Bool
    @AppStorage("languageDE") private var de=Lang.preferred
    @State private var whole=false
    private static let most=10
    var body: some View {
        let tr=Lang(de:de),entries=parts.indices.filter { ["button","details"].contains(parts[$0].tag) },count=entries.count
        let long=count>Self.most+4,last=long && !whole ? entries[Self.most-1]:parts.count
        // What is on or open stays in sight.
        let shown=parts.indices.filter { $0<=last || parts[$0].on==true || !["button","details"].contains(parts[$0].tag) }
        ForEach(shown,id:\.self) {MapPartView(part:parts[$0],interactive:interactive)}
        if long,interactive {
            Button(whole ? tr("Show fewer","Weniger zeigen"):tr("Show all \(count)","Alle \(count) zeigen")) {whole.toggle()}.buttonStyle(.tv(on:false,wraps:true))
                // As wide as the panel for the remote, so that no step down passes it.
                .frame(maxWidth:.infinity,alignment:.leading).focusSection().layoutValue(key:Flow.Whole.self,value:true)
        }
    }
}
extension MapPart {
    /// All text within the part.
    var plain:String {(text ?? (parts ?? []).map(\.plain).filter { !$0.isEmpty }.joined(separator:" ")).replacingOccurrences(of:" ↗",with:"")}
}
