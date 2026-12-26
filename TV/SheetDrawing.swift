import CoreText
import UIKit

/// A drawing of the website as SVG text, read for the few shapes that src/resolution/pen.js writes.
final class SheetDrawing: NSObject, XMLParserDelegate, @unchecked Sendable {
    private struct Shape {
        /// How a line gets its width: as written, the same at every zoom, a white core that leaves two thin edges, or dots that show only close up.
        enum Pen {case plain,fine(Double),core,dot}
        /// Hatched lines of the pen drawing: distance and width.
        struct Hatch {let step,width,angle:Double}
        var path:CGPath?
        var fill,stroke:CGColor?
        var pen=Pen.plain
        var hatch:Hatch?
        var evenOdd=false
        var width=1.0,alpha=1.0,fillAlpha=1.0
        var dash:[CGFloat]=[]
        var words:(line:CTLine,at:CGPoint,turn:Double)?
        var bounds=CGRect.null
    }
    private final class Group {
        var part:String?
        var alpha=1.0
        var clip:CGPath?
        /// Colour of the shapes that name none, and how the group is moved and sized.
        var fill:String?
        var turn=CGAffineTransform.identity
        var items:[Item]=[]
        var bounds=CGRect.null
    }
    private enum Item {case shape(Shape),group(Group)}
    private(set) var box=CGRect(x:0,y:0,width:1,height:1)
    /// Parts of the ship on this sheet.
    private(set) var parts:Set<String>=[]
    private let root=Group()
    private var open:[Group]=[]
    private var clips:[String:CGPath]=[:],clip:String?
    private var text:[String:String]?,letters=""
    private var colours:[String:CGColor]=[:]
    /// Inside the patterns of the pen drawing, which `hatches` stands for.
    private var hidden=false
    private static let hatches=["url(#penCut)":Shape.Hatch(step:4,width:0.25,angle:Double.pi/4),"url(#penDark)":Shape.Hatch(step:1.6,width:0.425,angle:-Double.pi/4)]

    init?(_ svg:String) {
        super.init()
        open=[root]
        let parser=XMLParser(data:Data(svg.utf8))
        parser.delegate=self
        guard parser.parse() else {return nil}
    }

    // MARK: Reading
    func parser(_ parser:XMLParser,didStartElement name:String,namespaceURI:String?,qualifiedName:String?,attributes a:[String:String]) {
        func number(_ key:String,_ other:Double=0)->Double {a[key].flatMap(Double.init) ?? other}
        if hidden {return}
        switch name {
        case "defs": hidden=true
        case "svg":
            let v=(a["viewBox"] ?? "").split(separator:" ").compactMap { Double($0) }
            if v.count==4 {box=CGRect(x:v[0],y:v[1],width:v[2],height:v[3])}
        case "g":
            let group=Group()
            group.part=a["data-part"];group.alpha=number("opacity",1)
            group.fill=a["fill"] ?? open.last?.fill
            group.turn=Self.turn(a["transform"]).concatenating(open.last?.turn ?? .identity)
            if let part=group.part {parts.insert(part)}
            group.clip=a["clip-path"].flatMap { clips[String($0.dropFirst(5).dropLast())] }
            open.append(group)
        case "clipPath": clip=a["id"]
        case "path":
            let path=Self.path(a["d"] ?? "")
            if let clip {clips[clip]=moved(path)} else {add(path,a)}
        case "circle":
            let r=number("r")
            add(CGPath(ellipseIn:CGRect(x:number("cx")-r,y:number("cy")-r,width:2*r,height:2*r),transform:nil),a)
        case "ellipse":
            let x=number("rx"),y=number("ry")
            add(CGPath(ellipseIn:CGRect(x:number("cx")-x,y:number("cy")-y,width:2*x,height:2*y),transform:nil),a)
        case "text": text=a;letters=""
        default: break
        }
    }
    func parser(_ parser:XMLParser,foundCharacters string:String) {if text != nil {letters+=string}}
    func parser(_ parser:XMLParser,didEndElement name:String,namespaceURI:String?,qualifiedName:String?) {
        switch name {
        case "defs": hidden=false
        case "clipPath": clip=nil
        case "g":
            let group=open.removeLast()
            if let clip=group.clip {group.bounds=group.bounds.intersection(clip.boundingBoxOfPath)}
            open[open.count-1].items.append(.group(group))
            open[open.count-1].bounds=open[open.count-1].bounds.union(group.bounds)
        case "text":
            guard let a=text else {return}
            text=nil
            let place=open[open.count-1].turn
            let size=(Double(a["font-size"] ?? "") ?? 11)*place.a,at=CGPoint(x:Double(a["x"] ?? "") ?? 0,y:Double(a["y"] ?? "") ?? 0).applying(place)
            let font=CTFontCreateWithName("Georgia-Italic" as CFString,size,nil)
            let line=CTLineCreateWithAttributedString(NSAttributedString(string:letters,attributes:[.init(kCTFontAttributeName as String):font,.init(kCTForegroundColorAttributeName as String):colour(a["fill"]) ?? CGColor(gray:0,alpha:1)]))
            let wide=CTLineGetTypographicBounds(line,nil,nil,nil),shift=a["text-anchor"]=="middle" ? wide/2:a["text-anchor"]=="end" ? wide:0
            let turn=a["transform"].flatMap { $0.hasPrefix("rotate(") ? Double($0.dropFirst(7).split(separator:" ").first ?? ""):nil } ?? 0
            var shape=Shape(alpha:Double(a["opacity"] ?? "") ?? 1)
            shape.words=(line,CGPoint(x:-shift,y:0),turn*Double.pi/180)
            shape.path=CGPath(rect:CGRect(origin:at,size:.zero),transform:nil)
            let reach=max(wide,size)
            shape.bounds=CGRect(x:at.x-reach,y:at.y-reach,width:2*reach,height:2*reach)
            put(shape)
        default: break
        }
    }
    /// Of a transform such as "translate(3 4) scale(2)".
    private static func turn(_ text:String?)->CGAffineTransform {
        guard let text else {return .identity}
        var made=CGAffineTransform.identity
        for part in text.matches(of:/(translate|scale)\(([^)]*)\)/) {
            let v=part.output.2.split(whereSeparator:{ $0==" " || $0=="," }).compactMap { Double($0) }
            guard let x=v.first else {continue}
            made=part.output.1=="scale" ? made.scaledBy(x:x,y:v.count>1 ? v[1]:x):made.translatedBy(x:x,y:v.count>1 ? v[1]:0)
        }
        return made
    }
    private func moved(_ path:CGPath)->CGPath {
        var turn=open[open.count-1].turn
        return turn.isIdentity ? path:path.copy(using:&turn) ?? path
    }
    private func add(_ drawn:CGPath,_ a:[String:String]) {
        let group=open[open.count-1],k=group.turn.a,fill=a["fill"] ?? group.fill ?? "#000",path=moved(drawn)
        var shape=Shape(path:path,fill:colour(fill),stroke:colour(a["stroke"]))
        if let hatch=Self.hatches[fill] {
            shape.hatch = .init(step:hatch.step*k,width:hatch.width*k,angle:hatch.angle)
            shape.fill=colour("#fff")
        }
        shape.width=(a["stroke-width"].flatMap(Double.init) ?? 1)*k
        shape.evenOdd=a["fill-rule"]=="evenodd"
        switch a["class"] {
        case "p1": shape.pen = .fine(0.4)
        case "p2": shape.pen = .fine(0.6)
        case "p3": shape.pen = .fine(0.85)
        case "dot": shape.pen = .dot
        case "core":
            shape.pen = .core
            shape.width=(a["style"].flatMap { Double($0.dropFirst(4)) } ?? 1)*k
        default: break
        }
        shape.alpha=a["opacity"].flatMap(Double.init) ?? 1
        shape.fillAlpha=a["fill-opacity"].flatMap(Double.init) ?? 1
        shape.dash=(a["stroke-dasharray"] ?? "").split(whereSeparator:{ $0==" " || $0=="," }).compactMap { Double($0).map { CGFloat($0*k) } }
        shape.bounds=path.boundingBoxOfPath.insetBy(dx:-shape.width,dy:-shape.width)
        put(shape)
    }
    private func put(_ shape:Shape) {
        let group=open[open.count-1]
        group.items.append(.shape(shape))
        group.bounds=group.bounds.union(shape.bounds)
    }
    private func colour(_ text:String?)->CGColor? {
        guard let text,text.hasPrefix("#") else {return nil}
        if let known=colours[text] {return known}
        let v=UInt32(text.dropFirst(),radix:16) ?? 0,wide=text.count>4
        func part(_ i:UInt32)->Double {wide ? Double((v>>(8*i))&255)/255:Double((v>>(4*i))&15)/15}
        let made=CGColor(srgbRed:part(2),green:part(1),blue:part(0),alpha:1)
        colours[text]=made
        return made
    }
    /// Lines, quadratic curves and arcs of circles, all with absolute places.
    private static func path(_ d:String)->CGPath {
        let path=CGMutablePath(),bytes=Array(d.utf8)
        var i=0,command:UInt8=0
        func number()->Double? {
            while i<bytes.count,bytes[i]==32 || bytes[i]==44 {i+=1}
            let from=i
            while i<bytes.count,bytes[i]==45 && i==from || bytes[i]==46 || (48...57).contains(bytes[i]) {i+=1}
            return i>from ? Double(String(decoding:bytes[from..<i],as:UTF8.self)):nil
        }
        func point()->CGPoint? {
            guard let x=number(),let y=number() else {return nil}
            return CGPoint(x:x,y:y)
        }
        while i<bytes.count {
            if bytes[i]>=65 {command=bytes[i];i+=1}
            switch command {
            case UInt8(ascii:"M"):
                guard let p=point() else {return path}
                path.move(to:p);command=UInt8(ascii:"L")
            case UInt8(ascii:"L"):
                guard let p=point() else {return path}
                path.addLine(to:p)
            case UInt8(ascii:"h"):
                // A dot is a line without a length.
                guard let x=number() else {return path}
                path.addLine(to:CGPoint(x:path.currentPoint.x+x,y:path.currentPoint.y))
            case UInt8(ascii:"Q"):
                guard let c=point(),let p=point() else {return path}
                path.addQuadCurve(to:p,control:c)
            case UInt8(ascii:"A"):
                guard let r=number(),number() != nil,number() != nil,let large=number(),let sweep=number(),let p=point() else {return path}
                let q=path.currentPoint,x=(q.x-p.x)/2,y=(q.y-p.y)/2,half=x*x+y*y
                guard half>0 else {continue}
                let k=(large==sweep ? -1.0:1.0)*max(0,r*r/half-1).squareRoot(),c=CGPoint(x:(q.x+p.x)/2+k*y,y:(q.y+p.y)/2-k*x)
                path.addArc(center:c,radius:max(r,half.squareRoot()),startAngle:atan2(q.y-c.y,q.x-c.x),endAngle:atan2(p.y-c.y,p.x-c.x),clockwise:sweep==0)
            case UInt8(ascii:"Z"): path.closeSubpath();command=0
            default: i+=1
            }
        }
        return path
    }

    // MARK: Drawing
    /// The part of the sheet inside `view`. With a part chosen the others step back. `wide` is the width on the screen, which the thin lines of the pen drawing go by.
    func image(_ view:CGRect,_ size:CGSize,part:String?,wide:Double,pen:Bool)->CGImage? {
        guard size.width>=1,size.height>=1,let space=CGColorSpace(name:CGColorSpace.sRGB),
              let ctx=CGContext(data:nil,width:Int(size.width),height:Int(size.height),bitsPerComponent:8,bytesPerRow:0,space:space,bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue) else {return nil}
        ctx.setFillColor(pen ? CGColor(srgbRed:1,green:1,blue:1,alpha:1):CGColor(srgbRed:0.984,green:0.969,blue:0.925,alpha:1))
        ctx.fill(CGRect(origin:.zero,size:size))
        ctx.translateBy(x:0,y:size.height)
        ctx.scaleBy(x:size.width/view.width,y:-size.height/view.height)
        ctx.translateBy(x:-view.minX,y:-view.minY)
        ctx.setLineJoin(.round);ctx.setLineCap(.butt)
        // A television is seen from afar: one pixel of the website is 1.6 points here.
        draw(root,ctx,view,part.flatMap { parts.contains($0) ? $0:nil },Fineness(pixel:view.width/wide*1.6,dot:view.width/size.width))
        return ctx.makeImage()
    }
    /// Lengths on the sheet of a pixel of the website and of a pixel of the picture.
    private struct Fineness {let pixel,dot:Double}
    private func draw(_ group:Group,_ ctx:CGContext,_ view:CGRect,_ part:String?,_ fine:Fineness) {
        let seen=group.bounds.intersection(view)
        guard !seen.isNull else {return}
        let alpha=group.alpha*(part != nil && group.part != nil && group.part != part ? 0.28:1)
        ctx.saveGState()
        if let clip=group.clip {ctx.addPath(clip);ctx.clip()}
        if alpha<1 {ctx.setAlpha(alpha);ctx.beginTransparencyLayer(in:seen,auxiliaryInfo:nil)}
        for item in group.items {
            switch item {
            case .group(let inner): draw(inner,ctx,view,part,fine)
            case .shape(let s): if s.bounds.intersects(view) {draw(s,ctx,fine)}
            }
        }
        if alpha<1 {ctx.endTransparencyLayer()}
        ctx.restoreGState()
    }
    private func draw(_ s:Shape,_ ctx:CGContext,_ fine:Fineness) {
        guard let path=s.path else {return}
        if let words=s.words {
            ctx.saveGState()
            ctx.setAlpha(s.alpha)
            ctx.translateBy(x:path.boundingBox.minX,y:path.boundingBox.minY);ctx.rotate(by:words.turn);ctx.scaleBy(x:1,y:-1)
            ctx.textMatrix = .identity
            ctx.textPosition=words.at
            CTLineDraw(words.line,ctx)
            ctx.restoreGState()
            return
        }
        if let fill=s.fill {
            ctx.setFillColor(fill.copy(alpha:s.alpha*s.fillAlpha) ?? fill)
            ctx.addPath(path);ctx.fillPath(using:s.evenOdd ? .evenOdd:.winding)
        }
        if let hatch=s.hatch {lines(hatch,s,ctx,fine)}
        let width=switch s.pen {
        case .plain: s.width
        case .fine(let pixels): pixels*fine.pixel
        case .core: s.width-1.3*fine.pixel
        // Nails show only once they can be told apart.
        case .dot: fine.pixel<1.5 ? s.width:0
        }
        if let stroke=s.stroke,width>0 {
            ctx.setStrokeColor(stroke.copy(alpha:s.alpha) ?? stroke)
            if case .dot=s.pen {ctx.setLineCap(.round)} else {ctx.setLineCap(.butt)}
            ctx.setLineWidth(width);ctx.setLineDash(phase:0,lengths:s.dash)
            ctx.addPath(path);ctx.strokePath()
        }
    }

    private func lines(_ hatch:Shape.Hatch,_ s:Shape,_ ctx:CGContext,_ fine:Fineness) {
        guard let path=s.path else {return}
        let ink=CGColor(srgbRed:0.067,green:0.067,blue:0.067,alpha:1)
        ctx.saveGState()
        ctx.addPath(path);ctx.clip(using:s.evenOdd ? .evenOdd:.winding)
        let box=s.bounds.intersection(ctx.boundingBoxOfClipPath)
        if !box.isNull {
            // Too close to tell apart they are a tone of grey.
            if hatch.step<2*fine.dot {
                ctx.setFillColor(ink.copy(alpha:hatch.width/hatch.step) ?? ink)
                ctx.fill(box)
            }else {
                let turn=CGAffineTransform(rotationAngle:hatch.angle),flat=box.applying(turn.inverted()),lines=CGMutablePath()
                var x=(flat.minX/hatch.step).rounded(.down)*hatch.step
                while x<flat.maxX {
                    lines.move(to:CGPoint(x:x,y:flat.minY).applying(turn));lines.addLine(to:CGPoint(x:x,y:flat.maxY).applying(turn))
                    x+=hatch.step
                }
                ctx.setStrokeColor(ink);ctx.setLineWidth(hatch.width);ctx.setLineDash(phase:0,lengths:[])
                ctx.addPath(lines);ctx.strokePath()
            }
        }
        ctx.restoreGState()
    }

    // MARK: Parts
    /// The part that lies on top at a place, within a small reach.
    func part(at p:CGPoint,reach:Double)->String? {find(root,p,reach,nil)}
    private func find(_ group:Group,_ p:CGPoint,_ reach:Double,_ part:String?)->String? {
        guard group.bounds.insetBy(dx:-reach,dy:-reach).contains(p),group.clip?.contains(p) != false else {return nil}
        let part=group.part ?? part
        for item in group.items.reversed() {
            switch item {
            case .group(let inner): if let hit=find(inner,p,reach,part) {return hit}
            case .shape(let s):
                guard let part,s.words==nil,let path=s.path,s.bounds.insetBy(dx:-reach,dy:-reach).contains(p) else {continue}
                if s.fill != nil,path.contains(p) {return part}
                if s.stroke != nil,path.copy(strokingWithWidth:s.width+2*reach,lineCap:.butt,lineJoin:.round,miterLimit:4).contains(p) {return part}
            }
        }
        return nil
    }
    /// Where a part lies on the sheet.
    func place(of part:String)->CGRect? {
        func search(_ g:Group)->CGRect {
            if g.part==part {return g.bounds}
            return g.items.reduce(.null) { if case .group(let inner)=$1 {$0.union(search(inner))} else {$0} }
        }
        let found=search(root)
        return found.isNull ? nil:found
    }
}
