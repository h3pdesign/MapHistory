import SwiftUI

/// All inventions with their drawings, chosen by period, subject and words, as src/inventionGallery.js does it on the website.
@MainActor @Observable final class InventionWall {
    struct Subject:Decodable,Sendable,Identifiable {let id:String;let name:[String]}
    struct Period:Decodable,Sendable {let from,to:Int?;let name:[String]}
    struct Item:Identifiable,Sendable {let event:Event;let subject,words:String;var id:Int {event.id}}
    private struct File:Decodable,Sendable {
        struct Row:Decodable,Sendable {let id:Int;let subject,words:String}
        let subjects:[Subject],periods:[Period],items:[Row]
    }
    private(set) var subjects:[Subject]=[]
    private(set) var periods:[Period]=[]
    private(set) var items:[Item]=[]
    private(set) var found:[Item]=[]
    private(set) var counts:[String:Int]=[:]
    @ObservationIgnored private var events:[Int:Event]=[:]
    var period:Int? {didSet {filter()}}
    var subject="" {didSet {filter()}}
    var query="" {didSet {if query != oldValue {filter()}}}
    /// The invention that is open. Without one the wall shows.
    var current:Item?
    var place:Int? {current.flatMap { c in found.firstIndex { $0.id==c.id } }}

    func load() async {
        guard items.isEmpty else {return}
        let (file,all)=await Task.detached { (CollectionFiles.read("inventions") as File?,(try? Archive.events()) ?? []) }.value
        guard let file else {return}
        events=Dictionary(uniqueKeysWithValues:all.map { ($0.id,$0) })
        subjects=file.subjects;periods=file.periods
        items=file.items.compactMap { row in events[row.id].map { Item(event:$0,subject:row.subject,words:$0.terms+" "+Archive.normalize(row.words)) } }
        counts=items.reduce(into:[:]) { $0[$1.subject,default:0]+=1 }
        filter()
    }
    private func filter() {
        let span=period.map { periods[$0] }
        found=items.filter {
            $0.event.year>=span?.from ?? .min && $0.event.year<=span?.to ?? .max && (subject.isEmpty || $0.subject==subject) && Archive.matches($0.words,query)
        }
    }
    func step(_ by:Int) {
        if let i=place,found.indices.contains(i+by) {current=found[i+by]}
    }
    /// Opens an invention that the filters may have left out.
    func open(_ item:Item) {
        if !found.contains(where:{ $0.id==item.id }) {period=nil;subject="";query=""}
        current=item
    }
    func item(_ id:Int)->Item? {items.first { $0.id==id }}
    func ties(of event:Event)->[(event:Event,reason:[String])] {
        (Connections.of(event)?.ties ?? []).compactMap { tie in events[tie.id].map { ($0,tie.reason) } }.sorted { $0.0.year<$1.0.year }
    }
}

struct InventionsTV: View {
    @Bindable var wall:InventionWall
    /// Shows an event on the map, in a region of its own if one is named.
    let show:(Event,String?)->Void
    @AppStorage("languageDE") private var de=Lang.preferred
    @FocusState private var focused:Int?
    private var tr:Lang {Lang(de:de)}
    private static let columns=Array(repeating:GridItem(.flexible(),spacing:28,alignment:.top),count:6)

    var body: some View {
        ZStack {
            // The wall stays below an open invention, so that it stands where it was.
            overview.opacity(wall.current==nil ? 1:0).disabled(wall.current != nil).accessibilityHidden(wall.current != nil)
            if let item=wall.current {InventionPage(item:item,wall:wall,tr:tr,show:show)}
        }
        .foregroundStyle(Color.ink).background(.white).ignoresSafeArea()
        .onExitCommand(perform:wall.current==nil ? nil:{ wall.current=nil })
        .task {await wall.load()}
    }
    private var overview:some View {
        VStack(alignment:.leading,spacing:18) {
            HStack(alignment:.firstTextBaseline,spacing:24) {
                Text(tr("All inventions","Alle Erfindungen")).font(.story(48))
                Text("\(tr.number(wall.found.count)) \(tr("inventions","Erfindungen"))").font(.small).foregroundStyle(Color.quiet).monospacedDigit()
            }
            HStack(spacing:24) {
                SearchField(prompt:tr("Invention, person or place","Erfindung, Person oder Ort"),text:$wall.query).frame(width:620)
                Choice(title:tr("Subject","Gebiet"),value:$wall.subject,
                       options:[("",tr("All subjects","Alle Gebiete"))]+wall.subjects.map { ($0.id,tr($0.name)+" · \(wall.counts[$0.id] ?? 0)") }).frame(width:720)
            }.focusSection()
            HStack(spacing:14) {
                Button(tr("All years","Alle Jahre")) {wall.period=nil}.buttonStyle(.tv(on:wall.period==nil))
                ForEach(wall.periods.indices,id:\.self) { i in
                    Button(tr(wall.periods[i].name)) {wall.period=i}.buttonStyle(.tv(on:wall.period==i))
                }
            }.focusSection()
            ScrollViewReader { scroll in
                ScrollView {
                    LazyVGrid(columns:Self.columns,spacing:28) {
                        ForEach(wall.found) { item in
                            Button {wall.current=item} label: {InventionTile(event:item.event,tr:tr)}
                                .buttonStyle(CoverButton()).focused($focused,equals:item.id).id(item.id)
                                .accessibilityLabel(tr(item.event.title)).accessibilityIdentifier("invention \(item.id)")
                        }
                    }.padding(.horizontal,90).padding(.top,20).padding(.bottom,60)
                }.padding(.horizontal,-90).focusSection()
                .onChange(of:wall.current?.id) { before,now in
                    guard now==nil,let before else {return}
                    scroll.scrollTo(before,anchor:.center)
                    // The tile takes the focus once the wall is there again.
                    Task {
                        try? await Task.sleep(for:.milliseconds(80))
                        focused=before
                    }
                }
            }
        }.padding(.horizontal,90).padding(.top,50)
    }
}

/// Drawings read in the background, kept while there is room.
@MainActor private enum Drawings {
    private static let kept=NSCache<NSString,UIImage>()
    static func ready(_ file:String,_ size:Int)->UIImage? {kept.object(forKey:"\(file) \(size)" as NSString)}
    static func read(_ file:String,_ size:Int) async->UIImage? {
        if let image=ready(file,size) {return image}
        guard let image=await Task.detached(operation:{ CollectionFiles.image("inventions/"+file,limit:size) }).value else {return nil}
        kept.setObject(image,forKey:"\(file) \(size)" as NSString)
        return image
    }
}
private struct DrawingImage: View {
    let file:String
    let size:Int
    @State private var image:UIImage?
    var body: some View {
        Color.white.overlay {if let image=image ?? Drawings.ready(file,size) {Image(uiImage:image).resizable().scaledToFit()}}
            .task(id:file) {
                image=Drawings.ready(file,size)
                let read=await Drawings.read(file,size)
                if !Task.isCancelled {image=read}
            }
    }
}
private struct InventionTile: View {
    let event:Event
    let tr:Lang
    var body: some View {
        VStack(alignment:.leading,spacing:4) {
            DrawingImage(file:Connections.of(event)?.picture ?? "",size:480).aspectRatio(1.6,contentMode:.fit)
            Text(tr(event.title)).font(.system(size:22,weight:.semibold)).lineLimit(2,reservesSpace:true).multilineTextAlignment(.leading)
            Text(event.date(tr)+" · "+tr(event.place)).font(.system(size:19)).foregroundStyle(Color.quiet).lineLimit(1)
        }.padding(14).frame(maxWidth:.infinity,alignment:.leading)
    }
}

/// One invention with its large drawing, its text and what belongs together with it.
private struct InventionPage: View {
    let item:InventionWall.Item
    let wall:InventionWall
    let tr:Lang
    let show:(Event,String?)->Void
    @FocusState private var next:Bool
    var body: some View {
        let event=item.event,more=Connections.of(event),i=wall.place ?? 0,ties=wall.ties(of:event),themes=AtlasModel.themes(of:event)
        VStack(alignment:.leading,spacing:30) {
            HStack(spacing:24) {
                Button {wall.current=nil} label: {Label(tr("All inventions","Alle Erfindungen"),systemImage:"square.grid.2x2")}.buttonStyle(.tv)
                Text("\(i+1) / \(wall.found.count)").font(.small).foregroundStyle(Color.quiet).monospacedDigit()
                Spacer()
                Button {wall.step(-1)} label: {Label(tr("Previous","Zurück"),systemImage:"chevron.left")}.buttonStyle(.tv).disabled(i==0)
                Button {wall.step(1)} label: {Label(tr("Next","Weiter"),systemImage:"chevron.right")}.buttonStyle(.tv).disabled(i+1>=wall.found.count).focused($next).accessibilityIdentifier("nextInvention")
                Button {show(event,nil)} label: {Label(tr("Show on the map","Auf der Karte zeigen"),systemImage:"mappin.and.ellipse")}.buttonStyle(.tv(.prominent))
            }.focusSection()
            HStack(alignment:.top,spacing:60) {
                VStack(alignment:.leading,spacing:10) {
                    DrawingImage(file:more?.picture ?? "",size:1400).frame(maxWidth:.infinity,maxHeight:.infinity)
                        .accessibilityElement().accessibilityLabel(tr("Drawing: ","Zeichnung: ")+tr(event.title))
                    if let more {Text(more.caption(tr)).font(.small).foregroundStyle(Color.quiet)}
                }.frame(maxWidth:.infinity)
                ScrollView {
                    VStack(alignment:.leading,spacing:16) {
                        Text(event.date(tr)+" · "+tr(event.place)).font(.caption24).foregroundStyle(EventKind.named(event.category).color)
                        Text(tr(event.title)).font(.story(46)).fixedSize(horizontal:false,vertical:true)
                        Text(tr(event.note)).font(.system(size:29)).lineSpacing(6).fixedSize(horizontal:false,vertical:true)
                        Text([event.source,URL(string:event.url)?.host()?.replacing(/^www\./,with:"") ?? ""].filter { !$0.isEmpty }.joined(separator:" · ")).font(.system(size:20)).foregroundStyle(Color.quiet)
                        if !ties.isEmpty {
                            Text(tr("Connected with","Verbunden mit")).font(.caption24).padding(.top,10)
                            ForEach(ties,id:\.event.id) { other,reason in
                                // Another invention opens here, any other event on the map.
                                Button {if let tile=wall.item(other.id) {wall.open(tile)} else {show(other,nil)}} label: {
                                    VStack(alignment:.leading,spacing:3) {
                                        Text(tr(other.title)+" · "+other.date(tr))
                                        Text(tr(reason)).font(.system(size:21)).opacity(0.75).fixedSize(horizontal:false,vertical:true)
                                    }.frame(maxWidth:.infinity,alignment:.leading)
                                }.buttonStyle(.tv(.row))
                            }
                        }
                        if !themes.isEmpty {
                            Text(tr("Part of these themes","Teil dieser Themen")).font(.caption24).padding(.top,10)
                            Flow(spacing:12) {
                                ForEach(themes) { theme in Button(tr(theme.name)) {show(event,theme.id)}.buttonStyle(.tv) }
                            }
                        }
                    }.padding(14)
                }.frame(width:760).focusSection()
            }
        }.padding(.horizontal,90).padding(.vertical,50)
        .defaultFocus($next,true)
        .onAppear {next=true}
    }
}
/// The wall opened from the start page. The map lies above it.
struct InventionsPage: View {
    @State private var wall=InventionWall()
    @State private var target:Destination?
    var body: some View {
        InventionsTV(wall:wall) { event,region in target=event.groups.contains("9") ? .history(area:region ?? "9",event:event.id):.history(area:"A",event:event.id) }
            .navigationDestination(item:$target) { $0.page }
    }
}
