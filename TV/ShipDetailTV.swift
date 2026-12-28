import SwiftUI

/// The words of a page on a ship drawn in detail, packed by scripts/tv-maps.mjs with src/tv/sheet.js.
struct ShipDetail: Decodable, Sendable, Identifiable {
    struct Fact:Decodable,Sendable {let name,value:[String]}
    struct Sheet:Decodable,Sendable,Identifiable {
        let id:String
        let name,note:[String]
        /// Whether it looks different in the two states of the ship.
        let changes:Bool
    }
    struct Proof:Decodable,Sendable {let id:String;let name:[String]}
    struct Part:Decodable,Sendable,Identifiable {
        let id:String
        let name,text:[String]
        let proof:String
        /// Where the cross-section shows it, in feet.
        let cut:Double?
        let sources:[[String]]
        /// Sheets that show it in the first and in the second state.
        let first,second:[String]
    }
    struct Place:Decodable,Sendable {let to:Double;let name:[String]}
    struct Row:Decodable,Sendable {let name,written,drawn,off:[String]}
    struct Chapter:Decodable,Sendable {let year:String;let name,text:[String]}
    let id:String
    let title,text,kicker,intro,checked,written,rights:[String]
    /// Heading of the check, and what the switch on the side view shows or hides.
    let proven,shown:[String]
    /// What the feet of the cross-section are counted from.
    let from:[String]
    /// Length of the foot in metres. 1 for a ship measured in metres.
    let foot:Double
    /// Two states of the ship, such as before and after a rebuilding.
    let states:[[String]]
    let facts:[Fact]
    let sheets:[Sheet]
    let proofs:[Proof]
    let parts:[Part]
    /// First and last place of the cross-section, where it starts, and left end, width, top and height of the small lengthwise section.
    let reach:[Double]
    let at:Double
    let mini:[Double]
    let places:[Place]
    let rows:[Row]
    let doubts,sources:[[String]]
    let story:[Chapter]
    var cover:String {"ships/"+id+"-cover.webp"}
    static let all:[ShipDetail]=CollectionFiles.read("ships/details") ?? []
    static func of(_ ship:String)->ShipDetail? {all.first { $0.id==ship }}
    func part(_ id:String?)->Part? {parts.first { $0.id==id }}
}

/// One sheet of the drawings: what it shows and where one looks.
@MainActor @Observable final class SheetModel {
    struct Order:Encodable,Equatable {
        var ship:String
        var sheet="side"
        /// `banks` is the second state of the ship, `pen` the black and white line drawing.
        var banks=false,sail=true,pen=false
        var at:Double
        var key="r"
    }
    private struct Shown:Equatable {var order:Order;var view:CGRect;var size:CGSize;var part:String?}
    var order:Order {
        didSet {
            guard order != oldValue else {return}
            if order.sheet != oldValue.sheet {playing=false}
            refresh()
        }
    }
    var part:String? {didSet {if part != oldValue {refresh()}}}
    var playing=false
    private(set) var drawing:SheetDrawing?
    private(set) var picture:CGImage?
    /// Place of the picture on the sheet, and what of the sheet is in sight.
    private(set) var frame=CGRect.zero
    private(set) var view=CGRect.zero
    @ObservationIgnored var stage=CGSize.zero {didSet {if stage != oldValue {whole=nil;fit();refresh()}}}
    @ObservationIgnored private var whole:CGRect?
    @ObservationIgnored private var want=CGRect.zero
    @ObservationIgnored private var loaded:Order?
    @ObservationIgnored private var shown:Shown?
    @ObservationIgnored private var busy=false
    @ObservationIgnored private let reach:[Double]
    @ObservationIgnored private var way=1.0

    init(_ data:ShipDetail) {
        reach=data.reach
        order=Order(ship:data.id,pen:UserDefaults.standard.bool(forKey:"penDrawing"),at:data.at)
    }

    /// The whole sheet with room to fill the stage.
    private func fit() {
        guard whole==nil,let box=drawing?.box,stage.width>0,stage.height>0 else {return}
        let k=max(box.width/stage.width,box.height/stage.height),size=CGSize(width:stage.width*k,height:stage.height*k)
        let all=CGRect(x:box.midX-size.width/2,y:box.midY-size.height/2,width:size.width,height:size.height)
        whole=all;view=all;want=all
    }
    private func aim(_ x:Double,_ y:Double,_ width:Double) {
        guard let whole else {return}
        let w=min(whole.width,max(whole.width/14,width)),h=w*whole.height/whole.width
        want=CGRect(x:min(whole.maxX-w,max(whole.minX,x-w/2)),y:min(whole.maxY-h,max(whole.minY,y-h/2)),width:w,height:h)
    }
    func move(_ x:Double,_ y:Double) {aim(want.midX+x*want.width*0.12,want.midY+y*want.width*0.12,want.width)}
    func zoom(by k:Double) {aim(want.midX,want.midY,want.width/k)}
    func home() {if let whole {want=whole}}
    var isWhole:Bool {whole.map { want.width>=$0.width*0.98 } ?? true}
    var closest:Bool {whole.map { want.width<=$0.width/13 } ?? true}
    /// Moves the look to a part that has been chosen from the list.
    func look(at id:String) {
        guard let place=drawing?.place(of:id),let whole else {return}
        aim(place.midX,place.midY,max(place.width*1.6,place.height*1.6*whole.width/whole.height))
    }
    /// The part under the crosshair.
    func pick()->String? {drawing?.part(at:CGPoint(x:view.midX,y:view.midY),reach:view.width*0.004)}
    func cut(by feet:Double) {order.at=min(reach[1],max(reach[0],((order.at+feet)*2).rounded()/2))}

    func tick(_ dt:Double,_ input:PadInput) {
        if input.move != .zero || input.turn != .zero {move((input.move.dx+input.turn.dx)*dt*6,(input.move.dy+input.turn.dy)*dt*6)}
        if input.zoom != 0 {zoom(by:exp(input.zoom*dt*1.6))}
        if playing,!busy {
            if order.at>=reach[1] {way = -1} else if order.at<=reach[0] {way=1}
            cut(by:way*0.5)
        }
        guard view != want else {return}
        let k=UIAccessibility.isReduceMotionEnabled ? 1:1-exp(-dt*9)
        let near=abs(view.width-want.width)+abs(view.minX-want.minX)+abs(view.minY-want.minY)<want.width*0.001
        view=near || k==1 ? want:CGRect(x:view.minX+(want.minX-view.minX)*k,y:view.minY+(want.minY-view.minY)*k,width:view.width+(want.width-view.width)*k,height:view.height+(want.height-view.height)*k)
        refresh()
    }
    /// Has the sheet drawn again until the picture shows what is wanted. What comes meanwhile counts once.
    private func refresh() {
        guard !busy else {return}
        busy=true
        Task {
            defer {busy=false}
            while true {
                if loaded != order {
                    let next=order
                    guard let data=try? JSONEncoder().encode(next),let text=await DrawnMap.shared.sheet(String(decoding:data,as:UTF8.self)),
                          let made=await Task.detached(operation:{ SheetDrawing(text) }).value else {return}
                    loaded=next
                    // Another sheet starts whole. A moved cut keeps the view.
                    if made.box != drawing?.box {whole=nil}
                    drawing=made
                    fit()
                    continue
                }
                guard let drawing,view.width>0 else {return}
                // While the view moves, a coarser picture with a margin around it.
                let moving=view != want,area=moving ? view.insetBy(dx:-view.width*0.12,dy:-view.height*0.12):view
                let k=(moving ? 1:UIScreen.main.scale)*(area.width/view.width),size=CGSize(width:(stage.width*k).rounded(),height:(stage.height*k).rounded())
                let next=Shown(order:order,view:area,size:size,part:part),part=part
                guard next != shown else {return}
                let wide=stage.width*area.width/view.width,pen=order.pen
                let image=await Task.detached { drawing.image(area,size,part:part,wide:wide,pen:pen) }.value
                picture=image;frame=area
                shown=next
            }
        }
    }
}

/// A ship in detail, such as Cook's Resolution: sheets drawn from the plans of her time, with every part explained.
struct ShipDetailPage: View {
    let data:ShipDetail
    let tr:Lang
    let close:()->Void
    @State private var model:SheetModel
    @State private var full=false
    @State private var tab=0
    @FocusState private var focused:String?
    init(data:ShipDetail,tr:Lang,close:@escaping ()->Void) {
        self.data=data;self.tr=tr;self.close=close
        _model=State(initialValue:SheetModel(data))
    }

    var body: some View {
        VStack(alignment:.leading,spacing:full ? 0:18) {
            if !full {
                HStack(spacing:24) {
                    Button(action:close) {Label(tr("All ships","Alle Schiffe"),systemImage:"square.grid.2x2")}.buttonStyle(.tv)
                    Text(tr(data.title)).font(.story(40)).lineLimit(1).minimumScaleFactor(0.8).accessibilityIdentifier("resolution")
                    Spacer()
                    Button {full=true} label: {Label(tr("Full screen","Vollbild"),systemImage:"arrow.up.left.and.arrow.down.right")}.buttonStyle(.tv(.prominent)).focused($focused,equals:"full").accessibilityIdentifier("sheetFull")
                }.focusSection()
                Flow {
                    ForEach(data.sheets) { sheet in
                        Button(tr(sheet.name)) {model.order.sheet=sheet.id}.buttonStyle(.tv(on:model.order.sheet==sheet.id)).focused($focused,equals:sheet.id).accessibilityIdentifier("sheet "+sheet.id)
                    }
                }.frame(maxWidth:.infinity,alignment:.leading).focusSection()
            }
            HStack(alignment:.top,spacing:40) {
                VStack(alignment:.leading,spacing:14) {
                    if !full {options}
                    paper
                    if !full {Text(tr(data.sheets.first { $0.id==model.order.sheet }?.note ?? [""])).font(.small).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)}
                }
                if !full {side.frame(width:600)}
            }
        }
        .padding(.horizontal,full ? 0:90).padding(.vertical,full ? 0:44).background(Color.surface)
        .onExitCommand(perform:full ? nil:close)
        .onPlayPauseCommand {if model.order.sheet=="cross" {model.playing.toggle()}}
        .onFrame(full:full,turns:false) { dt,input in
            if input.toggleFull {full.toggle()}
            model.tick(dt,input)
        }
        .defaultFocus($focused,"side")
        .onAppear {
            focused="side"
            #if DEBUG
            if let id=UserDefaults.standard.string(forKey:"sheet") {model.order.sheet=id}
            model.part=UserDefaults.standard.string(forKey:"part")
            if UserDefaults.standard.bool(forKey:"full") {full=true}
            #endif
        }
    }
    @ViewBuilder private var options:some View {
        let sheet=model.order.sheet
        HStack(spacing:12) {
            if sheet=="cross" {
                IconButton(title:tr("Cut farther aft","Schnitt weiter hinten"),icon:"chevron.left") {model.playing=false;model.cut(by:-2)}
                Button {model.playing.toggle()} label: {Image(systemName:model.playing ? "pause.fill":"play.fill").frame(width:44)}.buttonStyle(.tv(.prominent)).accessibilityLabel(model.playing ? "Pause":tr("Move the cut along the ship","Schnitt durch das Schiff führen"))
                IconButton(title:tr("Cut farther forward","Schnitt weiter vorn"),icon:"chevron.right") {model.playing=false;model.cut(by:2)}
                CutStrip(ship:data,at:model.order.at)
            }
            if data.sheets.first(where:{ $0.id==sheet })?.changes==true {
                Button(state(0)) {model.order.banks=false}.buttonStyle(.tv(on:!model.order.banks)).accessibilityLabel(tr(data.states[0]))
                Button(state(1)) {model.order.banks=true}.buttonStyle(.tv(on:model.order.banks)).accessibilityLabel(tr(data.states[1])).accessibilityIdentifier("banks")
            }
            if sheet=="side" {Button(tr(data.shown)) {model.order.sail.toggle()}.buttonStyle(.tv(on:model.order.sail)).accessibilityIdentifier("sails")}
            Button(tr("Pen drawing","Strichzeichnung")) {
                model.order.pen.toggle()
                UserDefaults.standard.set(model.order.pen,forKey:"penDrawing")
            }.buttonStyle(.tv(on:model.order.pen)).accessibilityIdentifier("pen")
        }.focusSection()
        if sheet=="cross" {Text(placeName).font(.small).foregroundStyle(Color.quiet).monospacedDigit()}
    }
    /// The date of a state, without what happened then: the name says that to those who listen.
    /// Where the date is only a rough one, such as "spring 1941", the state goes by its name.
    private func state(_ i:Int)->String {
        let words=tr(data.states[i]).components(separatedBy:", "),dated=words.filter { $0.contains(/\d/) }
        if data.states[i][0].contains(/, [a-z]/) {return words[0]}
        return dated.first ?? words[0]
    }
    /// Name of the place where the cross-section cuts.
    private var placeName:String {
        let at=model.order.at,name=data.places.first { at<$0.to }?.name ?? [""]
        return tr(name)+" · "+tr("\(tr.number(at,digits:at==at.rounded() ? 0:1)) \(data.foot==1 ? "m":"feet") from \(data.from[0])","\(tr.number(at*data.foot,digits:1)) m \(data.from[1])")
    }
    private var paper:some View {
        GeometryReader { room in
            let v=model.view,f=model.frame,k=v.width>0 ? room.size.width/v.width:1
            ZStack(alignment:.topLeading) {
                Color(hex:model.order.pen ? "#ffffff":"#fbf7ec")
                if let picture=model.picture {
                    Image(decorative:picture,scale:1).resizable().frame(width:f.width*k,height:f.height*k).offset(x:(f.minX-v.minX)*k,y:(f.minY-v.minY)*k)
                }
                if full {
                    Image(systemName:"plus").font(.system(size:40,weight:.light)).foregroundStyle(Color.ink).position(x:room.size.width/2,y:room.size.height/2)
                }
            }
            .frame(width:room.size.width,height:room.size.height,alignment:.topLeading).clipped()
            .onChange(of:room.size,initial:true) {model.stage=room.size}
        }
        .clipShape(RoundedRectangle(cornerRadius:full ? 0:18))
        .overlay {if !full {RoundedRectangle(cornerRadius:18).strokeBorder(Color.hairline,lineWidth:2)}}
        .overlay(alignment:.topTrailing) {
            if full,let part=data.part(model.part) {
                Card {explanation(part)}.frame(width:560).padding(60)
            }
        }
        .overlay(alignment:.bottom) {
            if full {
                Hint(text:GamePads.shared.connected ? tr("Sticks move · Triggers zoom · A explains a part · Y closes","Sticks bewegen · Trigger zoomen · A erklärt ein Teil · Y schließt"):
                    tr("Arrows move · Select explains a part, again goes closer · Hold goes back","Pfeile bewegen · Auswählen erklärt ein Teil, nochmals geht näher heran · Halten geht zurück"))
            }
        }
        .mapRemote(full) { model.move($0,$1) } select: {
            if let hit=model.pick(),hit != model.part,data.part(hit) != nil {model.part=hit}
            else if model.closest {model.home()} else {model.zoom(by:1.8)}
        } hold: {model.zoom(by:1/1.8)} exit: {
            full=false
            model.home()
            focused="full"
        }
        .accessibilityElement(children:.contain).accessibilityLabel(tr("Drawing","Zeichnung")).accessibilityIdentifier("sheet")
    }

    private var side:some View {
        VStack(alignment:.leading,spacing:14) {
            HStack(spacing:10) {
                ForEach(Array([tr("Parts","Teile"),tr("The ship","Das Schiff"),tr("Checked","Geprüft")].enumerated()),id:\.offset) { i,name in
                    Button(name) {tab=i}.buttonStyle(.tv(on:tab==i)).accessibilityIdentifier("resolution tab \(i)")
                }
            }.focusSection()
            ScrollView {
                VStack(alignment:.leading,spacing:12) {
                    switch tab {
                    case 0: list
                    case 1: life
                    default: check
                    }
                }.padding(10)
            }.focusSection().id(tab)
        }
    }
    @ViewBuilder private func explanation(_ part:ShipDetail.Part)->some View {
        Text(tr(part.name)).font(.story(34)).fixedSize(horizontal:false,vertical:true).accessibilityIdentifier("partName")
        proof(part.proof)
        Text(tr(part.text)).font(.system(size:24)).lineSpacing(3).fixedSize(horizontal:false,vertical:true)
        if !part.sources.isEmpty {Text(tr("Source: ","Quelle: ")+part.sources.map { tr($0) }.joined(separator:", ")).font(.small).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)}
    }
    @ViewBuilder private var list:some View {
        if let part=data.part(model.part) {
            Card {explanation(part)}
            let other=(model.order.banks ? part.second:part.first).filter { $0 != model.order.sheet }
            if !other.isEmpty {
                Text(tr("Also on","Auch auf")).font(.small).foregroundStyle(Color.quiet)
                Flow {
                    ForEach(data.sheets.filter { other.contains($0.id) }) { sheet in
                        Button(tr(sheet.name)) {
                            var next=model.order
                            next.sheet=sheet.id
                            if sheet.id=="cross",let cut=part.cut {next.at=cut}
                            model.order=next
                        }.buttonStyle(.tv)
                    }
                }
            }
        }else {
            Text(tr("Every part of the drawing is explained. The mark tells how sure it is.","Jeder Teil der Zeichnung wird erklärt. Die Marke zeigt, wie sicher er ist.")).font(.system(size:24)).fixedSize(horizontal:false,vertical:true)
            ForEach(data.proofs,id:\.id) {proof($0.id)}
        }
        Heading(text:tr("All parts on this sheet","Alle Teile auf diesem Blatt"))
        ForEach(data.parts.filter { model.drawing?.parts.contains($0.id)==true }.sorted { tr($0.name).localizedCompare(tr($1.name)) == .orderedAscending }) { part in
            Button {model.part=model.part==part.id ? nil:part.id} label: {
                HStack(spacing:14) {
                    Circle().fill(Self.marks[part.proof] ?? .gray).frame(width:14,height:14)
                    Text(tr(part.name))
                    Spacer(minLength:0)
                }
            }.buttonStyle(.tv(.row,on:model.part==part.id)).accessibilityIdentifier("part "+part.id)
        }
    }
    private static let marks=["plan":Color(hex:"#1f8a63"),"record":Color(hex:"#2f6fb5"),"derived":Color(hex:"#c98a1b"),"typical":Color(hex:"#9a8f86")]
    private func proof(_ id:String)->some View {
        HStack(spacing:12) {
            Circle().fill(Self.marks[id] ?? .gray).frame(width:16,height:16)
            Text(tr(data.proofs.first { $0.id==id }?.name ?? [""])).font(.system(size:22,weight:.semibold))
        }
    }
    @ViewBuilder private var life:some View {
        Reading {
            Text(tr(data.kicker)).font(.caption24).foregroundStyle(Color.accent)
            Text(tr(data.intro))
            ForEach(data.facts,id:\.name) { f in
                HStack(alignment:.firstTextBaseline) {
                    Text(tr(f.name)).foregroundStyle(Color.quiet).frame(width:230,alignment:.leading)
                    Text(tr(f.value))
                }
            }
        }
        Heading(text:tr("The life of the ship","Das Leben des Schiffes"))
        ForEach(data.story,id:\.year) { c in
            Reading {
                Text(c.year+" · "+tr(c.name)).fontWeight(.semibold)
                Text(tr(c.text))
            }
        }
    }
    @ViewBuilder private var check:some View {
        Reading {Text(tr(data.proven)).fontWeight(.semibold);Text(tr(data.checked))}
        ForEach(data.rows.indices,id:\.self) { i in
            let row=data.rows[i]
            Reading {
                Text(tr(row.name)).fontWeight(.semibold)
                Text(tr(data.written)+": "+tr(row.written))
                Text(tr("Measured on the drawing: ","In der Zeichnung gemessen: ")+tr(row.drawn))
                Text(tr("Difference: ","Abweichung: ")+tr(row.off))
            }
        }
        Heading(text:tr("What stays uncertain","Was unsicher bleibt"))
        ForEach(data.doubts,id:\.self) { doubt in Reading {Text(tr(doubt))} }
        Heading(text:tr("Sources","Quellen"))
        Reading {ForEach(data.sources,id:\.self) { source in Text(tr(source)) };Text(tr(data.rights)).foregroundStyle(Color.quiet)}
    }
}

/// Where the cross-section cuts, on a small lengthwise section.
private struct CutStrip: View {
    let ship:ShipDetail
    let at:Double
    @State private var picture:CGImage?
    private var box:CGRect {CGRect(x:ship.mini[0],y:ship.mini[2],width:ship.mini[1],height:ship.mini[3])}
    var body: some View {
        GeometryReader { room in
            ZStack(alignment:.topLeading) {
                Color(hex:"#fbf7ec")
                if let picture {Image(decorative:picture,scale:1).resizable()}
                Rectangle().fill(Color(hex:"#c2321f")).frame(width:3).offset(x:(at*10-box.minX)/box.width*room.size.width-1.5)
            }
        }
        .frame(width:212,height:212*box.height/box.width).clipShape(RoundedRectangle(cornerRadius:8)).overlay {RoundedRectangle(cornerRadius:8).strokeBorder(Color.hairline,lineWidth:1.5)}
        .accessibilityHidden(true)
        .task {
            guard let text=await DrawnMap.shared.sheet("{\"ship\":\"\(ship.id)\",\"sheet\":\"long\",\"key\":\"m\"}") else {return}
            let box=box
            picture=await Task.detached { SheetDrawing(text)?.image(box,CGSize(width:848,height:848*box.height/box.width),part:nil,wide:212,pen:false) }.value
        }
    }
}
