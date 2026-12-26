import CoreText
import UIKit

/// A drawing of the website as SVG text, read for the few shapes that src/resolution/draw.js uses.
final class SheetDrawing: NSObject, XMLParserDelegate, @unchecked Sendable {
    private struct Shape {
        var path:CGPath?
        var fill,stroke:CGColor?
        var width=1.0,alpha=1.0,fillAlpha=1.0
        var dash:[CGFloat]=[]
        var words:(line:CTLine,at:CGPoint,turn:Double)?
        var bounds=CGRect.null
    }
    private final class Group {
        var part:String?
        var alpha=1.0
        var clip:CGPath?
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
        switch name {
        case "svg":
            let v=(a["viewBox"] ?? "").split(separator:" ").compactMap { Double($0) }
            if v.count==4 {box=CGRect(x:v[0],y:v[1],width:v[2],height:v[3])}
        case "g":
            let group=Group()
            group.part=a["data-part"];group.alpha=number("opacity",1)
            if let part=group.part {parts.insert(part)}
            group.clip=a["clip-path"].flatMap { clips[String($0.dropFirst(5).dropLast())] }
            open.append(group)
        case "clipPath": clip=a["id"]
        case "path":
            let path=Self.path(a["d"] ?? "")
            if let clip {clips[clip]=path} else {add(path,a)}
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
        case "clipPath": clip=nil
        case "g":
            let group=open.removeLast()
            if let clip=group.clip {group.bounds=group.bounds.intersection(clip.boundingBoxOfPath)}
            open[open.count-1].items.append(.group(group))
            open[open.count-1].bounds=open[open.count-1].bounds.union(group.bounds)
        case "text":
            guard let a=text else {return}
            text=nil
            let size=Double(a["font-size"] ?? "") ?? 11,at=CGPoint(x:Double(a["x"] ?? "") ?? 0,y:Double(a["y"] ?? "") ?? 0)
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
    private func add(_ path:CGPath,_ a:[String:String]) {
        var shape=Shape(path:path,fill:colour(a["fill"] ?? "#000"),stroke:colour(a["stroke"]))
        shape.width=a["stroke-width"].flatMap(Double.init) ?? 1
        shape.alpha=a["opacity"].flatMap(Double.init) ?? 1
        shape.fillAlpha=a["fill-opacity"].flatMap(Double.init) ?? 1
        shape.dash=(a["stroke-dasharray"] ?? "").split(whereSeparator:{ $0==" " || $0=="," }).compactMap { Double($0).map { CGFloat($0) } }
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
    /// The part of the sheet inside `view`. With a part chosen the others step back.
    func image(_ view:CGRect,_ size:CGSize,part:String?)->CGImage? {
        guard size.width>=1,size.height>=1,let space=CGColorSpace(name:CGColorSpace.sRGB),
              let ctx=CGContext(data:nil,width:Int(size.width),height:Int(size.height),bitsPerComponent:8,bytesPerRow:0,space:space,bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue) else {return nil}
        ctx.setFillColor(CGColor(srgbRed:0.984,green:0.969,blue:0.925,alpha:1))
        ctx.fill(CGRect(origin:.zero,size:size))
        ctx.translateBy(x:0,y:size.height)
        ctx.scaleBy(x:size.width/view.width,y:-size.height/view.height)
        ctx.translateBy(x:-view.minX,y:-view.minY)
        ctx.setLineJoin(.round);ctx.setLineCap(.butt)
        draw(root,ctx,view,part.flatMap { parts.contains($0) ? $0:nil })
        return ctx.makeImage()
    }
    private func draw(_ group:Group,_ ctx:CGContext,_ view:CGRect,_ part:String?) {
        let seen=group.bounds.intersection(view)
        guard !seen.isNull else {return}
        let alpha=group.alpha*(part != nil && group.part != nil && group.part != part ? 0.28:1)
        ctx.saveGState()
        if let clip=group.clip {ctx.addPath(clip);ctx.clip()}
        if alpha<1 {ctx.setAlpha(alpha);ctx.beginTransparencyLayer(in:seen,auxiliaryInfo:nil)}
        for item in group.items {
            switch item {
            case .group(let inner): draw(inner,ctx,view,part)
            case .shape(let s): if s.bounds.intersects(view) {draw(s,ctx)}
            }
        }
        if alpha<1 {ctx.endTransparencyLayer()}
        ctx.restoreGState()
    }
    private func draw(_ s:Shape,_ ctx:CGContext) {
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
            ctx.addPath(path);ctx.fillPath()
        }
        if let stroke=s.stroke,s.width>0 {
            ctx.setStrokeColor(stroke.copy(alpha:s.alpha) ?? stroke)
            ctx.setLineWidth(s.width);ctx.setLineDash(phase:0,lengths:s.dash)
            ctx.addPath(path);ctx.strokePath()
        }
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
