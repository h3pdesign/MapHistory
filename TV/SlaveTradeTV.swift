import SwiftUI

/// A chart, a picture or a life of the museum of the slave trade, packed by scripts/tv-slavetrade.mjs from the website's src/slaveTradeMuseum.
struct SlaveTradePiece: Decodable, Sendable, Identifiable {
    /// Its words in a table, by row, column and language.
    struct Table:Decodable,Sendable {let head:[[String]];let rows:[[[String]]]}
    struct Tile:Decodable,Sendable {let big,text:[String]}
    let id:String
    /// table, tiles, map, person, work, or a kind of chart.
    let kind:String
    let hall:NapoleonPiece.Hall
    let wall:String
    let picture:String?
    let ratio:Double?
    let name,text:[String]
    let about:[[String]]
    let quote:MuseumData.Quote?
    /// In English and in German.
    let chart:[PaperChart]?
    let table:Table?
    let tiles:[Tile]?
    let links:[MuseumData.Link]
    let sources,credit:[String]?
    static let all:[SlaveTradePiece]=CollectionFiles.read("museums/slavetrade-pieces") ?? []
}

/// A chart as the website draws it, taken apart into shapes.
struct PaperChart: Decodable, Sendable {
    struct Shape:Decodable,Sendable {
        let d,fill,hatch,stroke,words:String?
        let line,opacity,x,y,size:Double?
        let dash:[Double]?
        let bold,halo:Bool?
        /// How much of a text lies before its place.
        let end:Double?
        /// The mark that it belongs to.
        let mark:Int?
    }
    struct Key:Decodable,Sendable {let sign,name:String}
    let wide,high:Double
    let shapes:[Shape]
    /// What each mark says.
    let marks:[String]
    let key:[Key]
}
struct PaperDrawing: View {
    static let paper=Color(hex:"#faf6ec")
    let chart:PaperChart
    /// The mark that is told. The others step back.
    var told:Int?
    var body: some View {
        Canvas { context,size in
            context.scaleBy(x:size.width/chart.wide,y:size.width/chart.wide)
            for shape in chart.shapes {
                var ctx=context
                ctx.opacity=(shape.opacity ?? 1)*(told==nil || shape.mark==nil || shape.mark==told ? 1:0.42)
                if let words=shape.words {write(&ctx,shape,words);continue}
                guard let d=shape.d else {continue}
                let path=Path(CGPath.svg(d))
                if let fill=shape.fill {ctx.fill(path,with:.color(Color(hex:fill)))}
                if let hatch=shape.hatch {
                    let box=path.boundingRect
                    var lines=Path()
                    for x in stride(from:(box.minX/8.5).rounded(.down)*8.5-box.height,through:box.maxX,by:8.5) {
                        lines.move(to:CGPoint(x:x,y:box.maxY));lines.addLine(to:CGPoint(x:x+box.height,y:box.minY))
                    }
                    var cut=ctx
                    cut.clip(to:path);cut.stroke(lines,with:.color(Color(hex:hatch)),lineWidth:2.6)
                }
                if let stroke=shape.stroke {ctx.stroke(path,with:.color(Color(hex:stroke)),style:.init(lineWidth:shape.line ?? 1,dash:(shape.dash ?? []).map { CGFloat($0) }))}
            }
        }.aspectRatio(chart.wide/chart.high,contentMode:.fit)
    }
    private func write(_ ctx:inout GraphicsContext,_ shape:PaperChart.Shape,_ words:String) {
        let text=Text(words).font(.system(size:shape.size ?? 13.5,weight:shape.bold==true ? .semibold:.regular)).monospacedDigit()
        let drawn=ctx.resolve(text.foregroundStyle(Color(hex:shape.fill ?? "#22252a"))),box=drawn.measure(in:CGSize(width:2000,height:100))
        // The place of a text is on its line, not at its top.
        let at=CGPoint(x:(shape.x ?? 0)-(shape.end ?? 0)*box.width,y:(shape.y ?? 0)-drawn.firstBaseline(in:box))
        if shape.halo==true {
            let back=ctx.resolve(text.foregroundStyle(Self.paper))
            for (dx,dy) in [(-1.6,0.0),(1.6,0),(0,-1.6),(0,1.6)] {ctx.draw(back,at:CGPoint(x:at.x+dx,y:at.y+dy),anchor:.topLeading)}
        }
        ctx.draw(drawn,at:at,anchor:.topLeading)
    }
}
private struct PaperKey: View {
    let sign:String
    private static let sides=["atlantic":"#2a78d6","islamic":"#d06a10","sea":"#0d9a80","solid":"#5b6169","men":"#4d5a68","women":"#d2b98f"]
    var body: some View {
        let grey=Color(hex:"#5b6169"),light=Color(hex:"#d9d6cd")
        ZStack {
            switch sign {
            case "dead": Circle().fill(Color(hex:"#22252a"))
            case "alive": Circle().fill(Color(hex:"#c3bba9"))
            case "empty": Circle().strokeBorder(Color(hex:"#8d8473"),style:.init(lineWidth:2,dash:[4,3]))
            case "span": Rectangle().fill(light).overlay(alignment:.trailing) {Rectangle().fill(grey).frame(width:3)}
            case "hatched": Canvas { ctx,size in
                ctx.fill(Path(CGRect(origin:.zero,size:size)),with:.color(light))
                var lines=Path()
                for x in stride(from:-size.height,through:size.width,by:8) {lines.move(to:CGPoint(x:x,y:size.height));lines.addLine(to:CGPoint(x:x+size.height,y:0))}
                ctx.stroke(lines,with:.color(grey),lineWidth:3)
            }
            default: Rectangle().fill(Color(hex:Self.sides[sign] ?? "#5b6169"))
            }
        }.frame(width:22,height:22)
    }
}

/// A figure on its sheet: a chart, a table or a few large numbers. The hall shows it small.
struct FigureSheet: View {
    let piece:SlaveTradePiece
    let tr:Lang
    var told:Int?
    /// On the wall of the hall.
    var small=false
    var body: some View {
        if let chart=piece.chart {
            VStack(alignment:.leading,spacing:22) {
                let own=chart[tr.de ? 1:0]
                if !small,!own.key.isEmpty {
                    Flow(spacing:26) {ForEach(own.key.indices,id:\.self) { i in HStack(spacing:10) {PaperKey(sign:own.key[i].sign);Text(own.key[i].name)} }}.font(.system(size:20)).foregroundStyle(Color(hex:"#5d5a52"))
                }
                PaperDrawing(chart:own,told:told)
            }
        }else if let tiles=piece.tiles {
            let shown=small ? Array(tiles.prefix(4)):tiles
            LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:44,alignment:.top),count:2),alignment:.leading,spacing:34) {
                ForEach(shown.indices,id:\.self) { i in
                    VStack(alignment:.leading,spacing:6) {
                        Text(tr(shown[i].big)).font(.story(small ? 24:54)).lineLimit(1).minimumScaleFactor(0.6)
                        Text(tr(shown[i].text)).font(.system(size:small ? 11:23)).lineSpacing(small ? 0:3).lineLimit(small ? 4:nil).fixedSize(horizontal:false,vertical:true)
                    }
                }
            }
        }else if let table=piece.table {FigureTable(table:table,tr:tr,small:small)}
    }
}
private struct FigureTable: View {
    let table:SlaveTradePiece.Table
    let tr:Lang
    var small=false
    var body: some View {
        let size:CGFloat=small ? 9.5:19.5
        Grid(alignment:.topLeading,horizontalSpacing:small ? 8:24,verticalSpacing:small ? 5:10) {
            GridRow {ForEach(table.head.indices,id:\.self) { Text(tr(table.head[$0])).fontWeight(.semibold).fixedSize(horizontal:false,vertical:true) }}
            ForEach(table.rows.prefix(small ? 5:99).indices,id:\.self) { r in
                Rectangle().fill(.black.opacity(0.16)).frame(height:1)
                GridRow {
                    ForEach(table.rows[r].indices,id:\.self) { c in
                        Text(tr(table.rows[r][c])).fontWeight(c==0 ? .semibold:.regular).frame(maxWidth:.infinity,alignment:.leading).fixedSize(horizontal:false,vertical:true)
                    }
                }
            }
        }.font(.system(size:size))
    }
}

/// The page of a piece: the sheet, the picture or the globe on the wall of its hall, and its words.
struct SlaveTradeTV: View {
    @State private var id:String
    @State private var told:Int?
    @AppStorage("languageDE") private var de=Lang.preferred
    init(id:String) {_id=State(initialValue:id)}
    var body: some View {
        let tr=Lang(de:de),all=SlaveTradePiece.all
        Group {
            if let at=all.firstIndex(where:{ $0.id==id }) {page(all[at],at,all,tr)}
            else {ContentUnavailableView(tr("Page not available","Seite nicht verfügbar"),systemImage:"exclamationmark.triangle")}
        }.frame(maxWidth:.infinity,maxHeight:.infinity).foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
            .onAppear {Music.shared.set(.init(area:"ť",from:1700,to:1850))}
    }
    private func open(_ next:String) {told=nil;id=next}
    private func page(_ p:SlaveTradePiece,_ at:Int,_ all:[SlaveTradePiece],_ tr:Lang)->some View {
        HStack(spacing:0) {
            stage(p,tr).frame(width:1160).frame(maxHeight:.infinity).focusSection().background {
                RadialGradient(colors:[Color(hex:p.wall).mix(with:.white,by:0.14),Color(hex:p.wall).mix(with:.black,by:0.25)],center:.center,startRadius:0,endRadius:800)
            }
            VStack(alignment:.leading,spacing:18) {
                HStack(spacing:14) {
                    IconButton(title:tr("Before","Davor"),icon:"chevron.left") {open(all[at-1].id)}.disabled(at==0)
                    IconButton(title:tr("Next","Weiter"),icon:"chevron.right") {open(all[at+1].id)}.disabled(at+1==all.count).accessibilityIdentifier("nextPiece")
                    Text("\(at+1) / \(all.count)").font(.small).monospacedDigit().foregroundStyle(Color.quiet)
                }.focusSection()
                ScrollView {
                    VStack(alignment:.leading,spacing:18) {
                        Text("\(p.hall.number) · "+tr(p.hall.title)).font(.system(size:22,weight:.semibold)).foregroundStyle(Color(hex:p.wall).mix(with:.black,by:0.2))
                        Text(tr(p.name)).font(.story(42)).fixedSize(horizontal:false,vertical:true).accessibilityAddTraits(.isHeader).accessibilityIdentifier("pieceName")
                        VStack(alignment:.leading,spacing:4) {ForEach(p.about.indices,id:\.self) {Text(tr(p.about[$0]))}}.font(.system(size:23)).foregroundStyle(Color.quiet)
                        Reading {Text(tr(p.text))}.padding(.horizontal,-16)
                        if let quote=p.quote {
                            HStack(alignment:.top,spacing:18) {
                                Rectangle().fill(Color(hex:p.wall)).frame(width:4)
                                VStack(alignment:.leading,spacing:8) {
                                    Text(tr("“","„")+tr(quote.text)+tr("”","“")).font(.custom("Georgia-Italic",size:26)).lineSpacing(4)
                                    Text(tr(quote.from)).font(.system(size:20)).foregroundStyle(Color.quiet)
                                }.fixedSize(horizontal:false,vertical:true)
                            }.fixedSize(horizontal:false,vertical:true).accessibilityElement(children:.combine)
                        }
                        // The laws stand one above the other in the chart, so all are told here too.
                        if p.chart != nil,let table=p.table {
                            ForEach(table.rows.indices,id:\.self) { i in
                                Reading {HStack(alignment:.top,spacing:18) {Text(tr(table.rows[i][0])).fontWeight(.semibold).monospacedDigit().frame(width:70,alignment:.leading);Text(tr(table.rows[i][1]))}}.padding(.horizontal,-16).padding(.vertical,-12)
                            }
                        }
                        MuseumLinks(links:p.links,tr:tr)
                        Reading {
                            if let sources=p.sources {Text(tr(sources))}
                            if let credit=p.credit {Text(tr(credit))}
                        }.font(.system(size:18)).foregroundStyle(Color.quiet).padding(.horizontal,-16)
                    }.padding(.horizontal,16).padding(.bottom,60).frame(maxWidth:.infinity,alignment:.leading)
                }.padding(.horizontal,-16).focusSection().id(p.id)
            }.padding(.leading,48).padding(.trailing,80).padding(.top,60).frame(maxWidth:.infinity,maxHeight:.infinity,alignment:.topLeading)
        }
    }
    @ViewBuilder private func stage(_ p:SlaveTradePiece,_ tr:Lang)->some View {
        if p.kind=="map" {FlowGlobe(tr:tr)}
        else if let picture=p.picture {
            let ratio=p.ratio ?? 1,high=min(p.kind=="work" ? 880:720,1010/ratio)
            DrawingImage(file:picture,size:1800,ground:.clear).frame(width:high*ratio,height:high)
                .padding(18).background(Color(hex:"#211d1a"),ignoresSafeAreaEdges:[]).overlay {Rectangle().strokeBorder(.white.opacity(0.12),lineWidth:2)}
                .shadow(color:.black.opacity(0.5),radius:18,y:14).id(p.id).accessibilityElement().accessibilityLabel(tr(p.name))
        }else {
            let marks=p.chart?[tr.de ? 1:0].marks ?? []
            VStack(spacing:24) {
                FigureSheet(piece:p,tr:tr,told:told).frame(width:p.chart.map { min(940,690*$0[0].wide/$0[0].high) } ?? 960).padding(.horizontal,40).padding(.vertical,34)
                    .foregroundStyle(Color(hex:"#22252a")).background {PaperDrawing.paper.shadow(color:.black.opacity(0.45),radius:14,y:10)}
                    .accessibilityElement(children:.combine).accessibilityLabel(tr(p.name))
                if !marks.isEmpty {Teller(words:told.map { marks[$0] } ?? tr("Go through the numbers one by one","Die Zahlen eine nach der anderen"),count:marks.count,told:$told,tr:tr)}
            }.padding(.vertical,40)
        }
    }
}

/// Goes through the marks of a chart or the ways on the globe, and says what each is.
private struct Teller: View {
    let words:String
    let count:Int
    @Binding var told:Int?
    @FocusState private var next:Bool
    let tr:Lang
    var body: some View {
        HStack(spacing:20) {
            IconButton(title:tr("Number before","Zahl davor"),icon:"chevron.left") {told=told.map { ($0+count-1)%count } ?? 0}.accessibilityIdentifier("markBefore")
            Text(words).font(.system(size:24)).lineLimit(3).minimumScaleFactor(0.8).multilineTextAlignment(.center).frame(maxWidth:.infinity,minHeight:84).accessibilityIdentifier("markTold")
            IconButton(title:tr("Next number","Nächste Zahl"),icon:"chevron.right") {told=told.map { ($0+1)%count } ?? 0}.focused($next).accessibilityIdentifier("markNext")
        }.foregroundStyle(.white).padding(.horizontal,22).padding(.vertical,8).frame(width:1020).background(Color(hex:"#1b2026"),in:RoundedRectangle(cornerRadius:16)).focusSection().defaultFocus($next,true)
    }
}

/// The routes on the globe at rest. Each band is as wide as its number of people.
private struct FlowGlobe: View {
    struct Side:Decodable,Sendable,Identifiable {let id,colour:String;let name:[String]}
    struct Way:Decodable,Sendable,Identifiable {
        let id,side:String
        let name,words:[String]
        let label:[String]?
        let at:[Double]?
        let end,people:Double
        let three:Bool?
        let way:[Double]
        var points:[Position] {stride(from:0,to:way.count-1,by:2).map { Position(x:way[$0],y:way[$0+1]) }}
    }
    struct Flows:Decodable,Sendable {let sides:[Side];let flows:[Way]}
    private static let data:Flows?=CollectionFiles.read("museums/slavetrade-flows")
    let tr:Lang
    @State private var camera:WorldCamera={let c=WorldCamera();c.jump(lon:-9,lat:7,zoom:1.04);return c}()
    @State private var side=""
    @State private var told:Int?
    var body: some View {
        if let data=Self.data {
            let ways=data.flows.filter { side.isEmpty || $0.side==side },now=told.flatMap { ways.indices.contains($0) ? ways[$0]:nil }
            VStack(spacing:0) {
                WorldMap(camera:camera,chart:.relief,opacity:0,gain:1) { ctx,projection in
                    let million=projection.radius/88
                    for way in data.flows {
                        var layer=ctx
                        layer.opacity=now != nil ? (way.id==now?.id ? 1:0.3):side.isEmpty || way.side==side ? 1:0.13
                        band(layer,projection,way,Color(hex:data.sides.first { $0.id==way.side }?.colour ?? "#2a78d6"),max(1.6,way.people/1e6*million))
                    }
                    for way in data.flows where now==nil ? side.isEmpty || way.side==side:way.id==now?.id {name(ctx,projection,way)}
                }
                VStack(spacing:14) {
                    HStack(spacing:8) {
                        Button(tr("All","Alle")) {side="";told=nil}.buttonStyle(.tv(on:side.isEmpty)).accessibilityIdentifier("side all")
                        ForEach(data.sides) { one in
                            Button {side=one.id;told=nil} label: {HStack(spacing:10) {Circle().fill(Color(hex:one.colour)).frame(width:16,height:16);Text(tr(one.name)).minimumScaleFactor(0.75)}}.buttonStyle(.tv(on:side==one.id)).accessibilityIdentifier("side "+one.id)
                        }
                    }.font(.system(size:22)).focusSection()
                    Teller(words:now.map(say) ?? tr("Go through the routes one by one","Die Wege einer nach dem anderen"),count:ways.count,told:$told,tr:tr)
                }.padding(.vertical,20).frame(maxWidth:.infinity).background(Color(hex:"#0b1015"))
            }
        }
    }
    private func say(_ way:Way)->String {tr(way.name)+": "+(way.three==true ? tr("all three together ","alle drei zusammen "):"")+tr(way.words)}
    private func band(_ ctx:GraphicsContext,_ projection:WorldProjection,_ way:Way,_ colour:Color,_ wide:Double) {
        let points=way.points,path=projection.path(points),edge=Color(hex:"#fffdf6")
        guard points.count>2,let end=projection.point(points[points.count-1]),let before=projection.point(points[points.count-3]) else {return}
        ctx.stroke(path,with:.color(edge),style:.init(lineWidth:wide+3.5,lineJoin:.round))
        ctx.stroke(path,with:.color(colour),style:.init(lineWidth:wide,lineJoin:.round))
        let long=wide*0.9+6,half=long/1.3
        let head=Path { p in p.move(to:CGPoint(x:0,y:-half));p.addLine(to:CGPoint(x:long,y:0));p.addLine(to:CGPoint(x:0,y:half));p.closeSubpath() }
            .applying(CGAffineTransform(translationX:end.x,y:end.y).rotated(by:atan2(end.y-before.y,end.x-before.x)))
        ctx.fill(head,with:.color(colour));ctx.stroke(head,with:.color(edge),style:.init(lineWidth:1.8,lineJoin:.round))
    }
    private func name(_ ctx:GraphicsContext,_ projection:WorldProjection,_ way:Way) {
        guard let label=way.label,let at=way.at,at.count>1,let place=projection.point(Position(x:at[0],y:at[1])) else {return}
        let anchor=UnitPoint(x:way.end,y:0.5),texts=[(tr(label),Font.Weight.semibold,-13.0),(tr(way.words),.medium,13)]
        // A long name stays within the picture.
        let wide=texts.map { ctx.resolve(Text($0.0).font(.system(size:21,weight:$0.1))).measure(in:CGSize(width:900,height:60)).width }.max() ?? 0,left=place.x-way.end*wide
        let by=max(14-left,0)+min(projection.size.width-14-left-wide,0)
        for (words,weight,dy) in texts {
            let text=Text(words).font(.system(size:21,weight:weight)),spot=CGPoint(x:place.x+by,y:place.y+dy)
            for (x,y) in [(-2.0,0.0),(2,0),(0,-2),(0,2),(-1.4,-1.4),(1.4,1.4),(1.4,-1.4),(-1.4,1.4)] {ctx.draw(text.foregroundStyle(Color(hex:"#fffdf6")),at:CGPoint(x:spot.x+x,y:spot.y+y),anchor:anchor)}
            ctx.draw(text.foregroundStyle(Color(hex:"#14181c")),at:spot,anchor:anchor)
        }
    }
}
