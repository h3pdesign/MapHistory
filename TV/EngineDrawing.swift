import SwiftUI

/// What src/tv/engines.js says about one picture of a running engine.
struct EngineFrame: Decodable, Sendable {
    let changes:EngineMoves.Changes
    let phrase:[String]
    let load:Double
    /// The place in the round of the engine, from 0 to 1.
    let turn:Double
    let gauges:[Double]
    /// Where the numbers of the parts stand.
    let signs:[[Double]]
    /// The indicator diagram: the last round if it has just ended, the present one and its last point.
    let loop:[[Double]]?
    let trace:[[Double]]
    let at:[Double]
}

struct EngineMoves: Decodable, Sendable {
    /// New attributes of elements, as "id name value|id name value". Split here, off the main thread.
    struct Changes:Decodable,Sendable {
        let list:[(id:Int,name:String,value:String)]
        init(from decoder:any Decoder) throws {
            list=try decoder.singleValueContainer().decode(String.self).split(separator:"|").compactMap { one in
                let part=one.split(separator:" ",maxSplits:2)
                return part.count==3 ? Int(part[0]).map { ($0,String(part[1]),String(part[2])) }:nil
            }
        }
    }
    let changes:Changes
}

/// The drawing of a running engine: the elements of its SVG, which src/tv/engines.js moves and a Canvas draws.
@MainActor final class EngineDrawing {
    /// An element with the place of its parent in the list.
    struct Row:Decodable,Sendable {
        let parent:Int
        let tag:String
        let attributes:[String:String]
        let text:String?
        init(from decoder:any Decoder) throws {
            var list=try decoder.unkeyedContainer()
            parent=try list.decode(Int.self);tag=try list.decode(String.self);attributes=try list.decode([String:String].self);text=try list.decodeIfPresent(String.self)
        }
    }
    private enum Paint {case empty,colour(Color),named(String)}
    /// Takes over what an element does not say itself.
    private struct Look {var fill=Paint.colour(.black),stroke=Paint.empty,width=1.0,size=11.0}
    private final class Element {
        let tag:String
        let text:String?
        var said:[String:String]
        var kids:[Element]=[]
        /// Whether the values below follow what was said last.
        var ready=false
        var path=Path(),turn=CGAffineTransform.identity
        var fill:Paint?
        var stroke:Paint?
        var width:Double?
        var alpha=1.0
        var style=StrokeStyle()
        /// The lines of a pattern inside the path.
        var lines:[(path:Path,colour:Color,width:Double)]?
        init(_ row:Row) {tag=row.tag;text=row.text;said=row.attributes}
        func number(_ name:String,_ other:Double=0)->Double {said[name].flatMap(Double.init) ?? other}
    }
    private var all:[Element]=[]
    private var named:[String:Element]=[:]
    private var colours:[String:Color]=[:]
    private var pictures:[String:UIImage]=[:]

    init?(_ rows:[Row]) {
        for row in rows {
            let element=Element(row)
            if all.indices.contains(row.parent) {all[row.parent].kids.append(element)}
            else if !all.isEmpty {return nil}
            all.append(element)
            if let id=row.attributes["id"] {named["url(#\(id))"]=element}
        }
        guard !all.isEmpty else {return nil}
    }
    func change(_ changes:EngineMoves.Changes) {
        for change in changes.list where all.indices.contains(change.id) {
            all[change.id].said[change.name]=change.value
            all[change.id].ready=false
        }
    }

    // Reading -----------------------------------------------------------------
    private func colour(_ text:String)->Color {
        if let known=colours[text] {return known}
        let digits=text.dropFirst(),wide=digits.count>4,step=wide ? 2:1
        let parts=stride(from:0,to:digits.count,by:step).map { i in
            let part=digits.dropFirst(i).prefix(step)
            return Double(Int(wide ? String(part):String(part+part),radix:16) ?? 0)/255
        }
        assert(text.hasPrefix("#") && parts.count>=3,"Unknown colour "+text)
        let made=parts.count<3 ? Color.black:Color(.sRGB,red:parts[0],green:parts[1],blue:parts[2],opacity:parts.count>3 ? parts[3]:1)
        colours[text]=made
        return made
    }
    private func paint(_ text:String?)->Paint? {
        guard let text else {return nil}
        return text=="none" ? .empty:text.hasPrefix("url(") ? .named(text):.colour(colour(text))
    }
    private static func turn(_ text:String?)->CGAffineTransform {
        guard let text else {return .identity}
        var made=CGAffineTransform.identity
        // Read by hand, because a regular expression takes most of the time of a picture.
        for part in text.split(separator:")") {
            guard let open=part.firstIndex(of:"(") else {continue}
            let v=part[part.index(after:open)...].split(whereSeparator:{ $0==" " || $0=="," }).compactMap { Double($0) }
            guard let x=v.first else {continue}
            switch part[..<open].trimmingPrefix(while:{ $0==" " }) {
            case "translate": made=made.translatedBy(x:x,y:v.count>1 ? v[1]:0)
            case "scale": made=made.scaledBy(x:x,y:v.count>1 ? v[1]:x)
            case "rotate":
                if v.count>2 {made=made.translatedBy(x:v[1],y:v[2]).rotated(by:x*Double.pi/180).translatedBy(x:-v[1],y:-v[2])}
                else {made=made.rotated(by:x*Double.pi/180)}
            case "skewX": made=CGAffineTransform(a:1,b:0,c:tan(x*Double.pi/180),d:1,tx:0,ty:0).concatenating(made)
            default: assertionFailure("Unknown transform "+text)
            }
        }
        return made
    }
    private func read(_ e:Element) {
        e.ready=true
        e.turn=Self.turn(e.said["transform"] ?? e.said["patternTransform"])
        e.fill=paint(e.said["fill"]);e.stroke=paint(e.said["stroke"])
        e.width=e.said["stroke-width"].flatMap(Double.init)
        e.alpha=e.number("opacity",1)
        e.lines=nil
        let dash=(e.said["stroke-dasharray"] ?? "").split(separator:" ").compactMap { Double($0).map { CGFloat($0) } }
        e.style=StrokeStyle(lineCap:e.said["stroke-linecap"]=="round" ? .round:.butt,lineJoin:e.said["stroke-linejoin"]=="round" ? .round:.miter,miterLimit:4,dash:dash,dashPhase:e.number("stroke-dashoffset"))
        switch e.tag {
        case "path": e.path=Path(CGPath.svg(e.said["d"] ?? ""))
        case "circle":
            let r=e.number("r")
            e.path=Path(ellipseIn:CGRect(x:e.number("cx")-r,y:e.number("cy")-r,width:2*r,height:2*r))
        case "rect":
            let r=e.number("rx",e.number("ry")),box=CGRect(x:e.number("x"),y:e.number("y"),width:max(0,e.number("width")),height:max(0,e.number("height")))
            e.path=r>0 ? Path(roundedRect:box,cornerSize:CGSize(width:min(r,box.width/2),height:min(r,box.height/2)),style:.circular):Path(box)
        case "line":
            e.path=Path { p in
                p.move(to:CGPoint(x:e.number("x1"),y:e.number("y1")));p.addLine(to:CGPoint(x:e.number("x2"),y:e.number("y2")))
            }
        default: break
        }
    }
    /// The strokes of a pattern over the whole of a path, which cuts them off.
    private func strokes(_ pattern:Element,over path:Path)->[(path:Path,colour:Color,width:Double)] {
        if !pattern.ready {read(pattern)}
        let wide=pattern.number("width",1),high=pattern.number("height",1),box=path.boundingRect.applying(pattern.turn.inverted())
        return pattern.kids.compactMap { kid in
            if !kid.ready {read(kid)}
            guard case .colour(let colour)=kid.stroke else {return nil}
            let columns=Int((box.minX/wide).rounded(.down))...Int((box.maxX/wide).rounded(.up)),rows=Int((box.minY/high).rounded(.down))...Int((box.maxY/high).rounded(.up))
            let made=CGMutablePath()
            func add(_ a:CGPoint,_ b:CGPoint) {made.move(to:a,transform:pattern.turn);made.addLine(to:b,transform:pattern.turn)}
            var last=CGPoint.zero
            kid.path.forEach { step in
                switch step {
                case .move(let to): last=to
                case .line(let to):
                    let from=last
                    last=to
                    // A stroke from edge to edge of its tile goes on in the next one. Drawn as one line it takes a fraction of the time.
                    if from.x==to.x,abs(from.y-to.y)==high {
                        for i in columns {let x=Double(i)*wide+from.x;add(CGPoint(x:x,y:Double(rows.lowerBound)*high),CGPoint(x:x,y:Double(rows.upperBound+1)*high))}
                    }else if from.y==to.y,abs(from.x-to.x)==wide {
                        for j in rows {let y=Double(j)*high+from.y;add(CGPoint(x:Double(columns.lowerBound)*wide,y:y),CGPoint(x:Double(columns.upperBound+1)*wide,y:y))}
                    }else {
                        for i in columns {for j in rows {
                            let x=Double(i)*wide,y=Double(j)*high
                            add(CGPoint(x:from.x+x,y:from.y+y),CGPoint(x:to.x+x,y:to.y+y))
                        }}
                    }
                default: assertionFailure("A pattern has straight strokes only")
                }
            }
            // Of a line on the edge of its tile only one half shows.
            let edge=kid.path.boundingRect.width==0 && kid.path.boundingRect.minX==0
            return (Path(made),colour,(kid.width ?? 1)*(edge ? 0.5:1))
        }
    }

    // Drawing -----------------------------------------------------------------
    /// With some parts in focus the others step back.
    func draw(_ ctx:inout GraphicsContext,focus:Set<String>) {
        guard let svg=all.first else {return}
        for kid in svg.kids {draw(kid,&ctx,Look(),focus)}
    }
    private func draw(_ e:Element,_ ctx:inout GraphicsContext,_ look:Look,_ focus:Set<String>) {
        if e.tag=="defs" || e.tag=="clipPath" {return}
        if !e.ready {read(e)}
        var alpha=e.alpha
        if !focus.isEmpty {
            if let part=e.said["data-part"],!focus.contains(part) {alpha*=0.4} else if e.said["class"]=="house" {alpha*=0.6}
        }
        guard alpha>0.004 else {return}
        var look=look
        if let fill=e.fill {look.fill=fill}
        if let stroke=e.stroke {look.stroke=stroke}
        if let width=e.width {look.width=width}
        look.size=e.number("font-size",look.size)
        let clip=e.said["clip-path"].flatMap { named[$0] }
        if e.turn.isIdentity,clip==nil,alpha>=1 {paint(e,&ctx,look,focus);return}
        var inner=ctx
        if !e.turn.isIdentity {inner.concatenate(e.turn)}
        if let clip {
            var path=Path()
            for kid in clip.kids {
                if !kid.ready {read(kid)}
                path.addPath(kid.path)
            }
            inner.clip(to:path)
        }
        if alpha>=1 {paint(e,&inner,look,focus)}
        else {
            inner.opacity*=alpha
            if e.kids.isEmpty {paint(e,&inner,look,focus)} else {inner.drawLayer { layer in paint(e,&layer,look,focus) }}
        }
    }
    private func paint(_ e:Element,_ ctx:inout GraphicsContext,_ look:Look,_ focus:Set<String>) {
        switch e.tag {
        case "g","svg": for kid in e.kids {draw(kid,&ctx,look,focus)}
        case "image":
            // The app keeps these plates in a folder of their own.
            let file=(e.said["href"] ?? "").replacingOccurrences(of:"./inventions/",with:"")
            if pictures[file]==nil {
                pictures[file]=CollectionFiles.image(file,limit:1200)
                assert(pictures[file] != nil,"No picture "+file)
            }
            guard let image=pictures[file] else {return}
            let room=CGRect(x:e.number("x"),y:e.number("y"),width:e.number("width"),height:e.number("height")),k=min(room.width/image.size.width,room.height/image.size.height)
            let size=CGSize(width:image.size.width*k,height:image.size.height*k)
            ctx.draw(Image(uiImage:image),in:CGRect(x:room.midX-size.width/2,y:room.midY-size.height/2,width:size.width,height:size.height))
        case "text":
            guard let text=e.text,case .colour(let ink)=look.fill else {return}
            let words=ctx.resolve(Text(verbatim:text).font(.system(size:look.size)).foregroundStyle(ink)),room=CGSize(width:2000,height:200)
            ctx.draw(words,at:CGPoint(x:e.number("x"),y:e.number("y")-words.firstBaseline(in:room)),anchor:.topLeading)
        default:
            switch look.fill {
            case .empty: break
            case .colour(let colour): ctx.fill(e.path,with:.color(colour.opacity(e.number("fill-opacity",1))))
            case .named(let name): fill(e,&ctx,name)
            }
            if case .colour(let colour)=look.stroke,look.width>0 {
                var style=e.style
                style.lineWidth=look.width
                ctx.stroke(e.path,with:.color(colour),style:style)
            }
        }
    }
    private func fill(_ e:Element,_ ctx:inout GraphicsContext,_ name:String) {
        guard let paint=named[name] else {assertionFailure("Unknown paint "+name);return}
        let box=e.path.boundingRect
        switch paint.tag {
        case "pattern":
            for kid in paint.kids {
                if !kid.ready {read(kid)}
                if case .colour(let ground)=kid.fill,kid.stroke==nil {ctx.fill(e.path,with:.color(ground))}
            }
            let lines=e.lines ?? strokes(paint,over:e.path)
            e.lines=lines
            var inner=ctx
            inner.clip(to:e.path)
            for line in lines {inner.stroke(line.path,with:.color(line.colour),lineWidth:line.width)}
        case "linearGradient","radialGradient":
            let gradient=Gradient(stops:paint.kids.map { .init(color:colour($0.said["stop-color"] ?? "#000").opacity($0.number("stop-opacity",1)),location:$0.number("offset")) })
            func place(_ x:Double,_ y:Double)->CGPoint {CGPoint(x:box.minX+x*box.width,y:box.minY+y*box.height)}
            if paint.tag=="radialGradient" {
                ctx.fill(e.path,with:.radialGradient(gradient,center:place(paint.number("cx",0.5),paint.number("cy",0.5)),startRadius:0,endRadius:max(box.width,box.height)/2))
            }else {ctx.fill(e.path,with:.linearGradient(gradient,startPoint:place(0,0),endPoint:place(paint.number("x2",1),paint.number("y2"))))}
        default: assertionFailure("Unknown paint "+name)
        }
    }
}
