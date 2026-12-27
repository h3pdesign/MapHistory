import CoreGraphics
import CoreText
import Foundation
import Metal

// Draws what src/tv/canvas.js recorded. Keep the two in step.

/// A line or ring of a map. Every point is stored as three numbers that turn into screen positions without trigonometry.
final class MapOutline {
    private let points:[Double]
    let centre:(lon:Double,lat:Double)
    private var round:[SIMD3<Double>]?,flat:[SIMD3<Double>]?
    init(_ points:[Double],lon:Double,lat:Double) {self.points=points;centre=(lon,lat)}

    func vectors(globe:Bool)->[SIMD3<Double>] {
        if let ready=globe ? round:flat {return ready}
        let rad=Double.pi/180
        let made=(0..<points.count/2).map { i->SIMD3<Double> in
            let lon=points[2*i]*rad,lat=points[2*i+1]*rad
            if globe {let c=cos(lat);return SIMD3(c*cos(lon),c*sin(lon),sin(lat))}
            let a=lat*lat,b=a*a
            return SIMD3(lon,0.8707-0.131979*a+b*(-0.013791+b*(0.003971*a-0.001529*b)),lat*(1.007226+a*(0.015085+b*(-0.044475+0.028874*a-0.005916*b))))
        }
        if globe {round=made} else {flat=made}
        return made
    }
}

/// The view of a map, as in src/vectorMap.js.
private struct MapLook {
    var globe=true,s=1.0,cx=0.0,cy=0.0,w=0.0,h=0.0
    var across=SIMD3<Double>.zero,up=SIMD3<Double>.zero,out=SIMD3<Double>.zero
    var from=0.0,rise=0.0,squash=1.0,cos_=1.0,sin_=0.0
    init() {}
    init(_ p:UnsafePointer<Double>) {
        let rad=Double.pi/180
        globe=p[0]==1;s=p[1];cx=p[2];cy=p[3];w=p[8];h=p[9]
        let l=p[4]*rad,f=p[5]*rad,a=f*f,b=a*a
        across=SIMD3(-sin(l),cos(l),0)
        up=SIMD3(-sin(f)*cos(l),-sin(f)*sin(l),cos(f))
        out=SIMD3(cos(f)*cos(l),cos(f)*sin(l),sin(f))
        from=l;squash=cos(p[6]);cos_=cos(p[7]*rad);sin_=sin(p[7]*rad)
        rise=f*(1.007226+a*(0.015085+b*(-0.044475+0.028874*a-0.005916*b)))
    }
    func turn(_ lon:Double)->Double {let d=lon*Double.pi/180-from;return 2*Double.pi*(d/2/Double.pi+0.5).rounded(.down)}
    /// Screen position. The third value is negative behind the globe.
    @inline(__always) func place(_ v:SIMD3<Double>,_ turn:Double)->SIMD3<Double> {
        let x,y,z:Double
        if globe {x=s*(v*across).sum();y=s*(v*up).sum();z=(v*out).sum()}
        else {x=s*(v.x-from-turn)*v.y;y=s*squash*(v.z-rise);z=1}
        return SIMD3(cx+cos_*x+sin_*y,cy+sin_*x-cos_*y,z)
    }
}

/// One canvas. Paths are kept in pixels from the top left.
private final class Surface {
    let ctx:CGContext
    let width,height:Int
    var path=CGMutablePath()
    var matrix=CGAffineTransform.identity
    var look=MapLook()
    /// Whether edges are hard, and the part of the canvas that has been drawn on.
    var hard=false,used=CGRect.null
    private var kept:[CGAffineTransform]=[]

    init?(_ width:Int,_ height:Int) {
        guard width>0,height>0,let space=CGColorSpace(name:CGColorSpace.sRGB),
              let ctx=CGContext(data:nil,width:width,height:height,bitsPerComponent:8,bytesPerRow:0,space:space,
                                bitmapInfo:CGImageAlphaInfo.premultipliedFirst.rawValue|CGBitmapInfo.byteOrder32Little.rawValue) else {return nil}
        self.ctx=ctx;self.width=width;self.height=height
        ctx.translateBy(x:0,y:CGFloat(height));ctx.scaleBy(x:1,y:-1)
        ctx.interpolationQuality = .medium
    }
    func reset() {
        while !kept.isEmpty {restore()}
        matrix = .identity
        path=CGMutablePath()
        if hard {hard=false;ctx.setShouldAntialias(true)}
        ctx.clear(CGRect(x:0,y:0,width:width,height:height))
        used = .null
    }
    var dots:MapDots? {ctx.data.map { MapDots(start:$0.assumingMemoryBound(to:UInt8.self),row:ctx.bytesPerRow,width:width,height:height) }}
    func save() {ctx.saveGState();kept.append(matrix)}
    func restore() {if let last=kept.popLast() {ctx.restoreGState();matrix=last}}
    var size:Double {sqrt(abs(matrix.a*matrix.d-matrix.b*matrix.c))}
}

/// The canvases of the map code, with its shapes, words and fonts.
final class MapCanvas {
    private var surfaces:[Int:Surface]=[:]
    private var current:Surface?
    private var outlines:[Int:MapOutline]=[:]
    private let guarded=NSLock()
    private var gone:[Int]=[]
    private struct Face {let font:CTFont;let middle,top,bottom:Double}
    private var faces:[Int:Face]=[:]
    private var words:[Int:String]=[:]
    private struct WordKey:Hashable {let word,face:Int;let spacing:Double}
    private struct Drawn {let path:CGPath;let width:Double}
    private var drawn:[WordKey:Drawn]=[:]

    private var fit=MapFit()
    /// See src/tv/fit.js.
    func close(_ ids:[Int],_ isles:Int,_ reach:Double,_ foreign:Double) {
        let all=ids.compactMap { surfaces[$0]?.dots }
        guard all.count==5,let area=surfaces[ids[1]]?.used else {return}
        fit.close(lands:all[0],cover:all[1],colours:all[2],land:all[3],gap:all[4],isles:surfaces[isles]?.dots,reach:reach,foreign:foreign,area:area)
    }
    func trim(_ id:Int,_ far:Double) {if let lines=surfaces[id]?.dots {fit.trim(lines,far:far)}}
    func image(_ id:Int)->CGImage? {surfaces[id]?.ctx.makeImage()}
    /// Red, green, blue and opacity of a small area, row by row.
    func pixels(_ id:Int,_ x:Int,_ y:Int,_ wide:Int,_ high:Int)->[Int] {
        var out=[UInt8](repeating:0,count:4*wide*high)
        if let whole=image(id),let part=whole.cropping(to:CGRect(x:x,y:y,width:wide,height:high)),let space=CGColorSpace(name:CGColorSpace.sRGB) {
            out.withUnsafeMutableBytes { room in
                CGContext(data:room.baseAddress,width:wide,height:high,bitsPerComponent:8,bytesPerRow:4*wide,space:space,bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)?.draw(part,in:CGRect(x:0,y:0,width:wide,height:high))
            }
        }
        return out.map(Int.init)
    }
    /// Fills a canvas with a picture of the app and gives its size.
    func photo(_ id:Int,_ file:String)->[Int]? {
        guard let picture=CollectionFiles.image(file)?.cgImage,let made=Surface(picture.width,picture.height) else {return nil}
        let area=CGRect(x:0,y:0,width:picture.width,height:picture.height)
        made.ctx.saveGState()
        made.ctx.concatenate(made.ctx.ctm.inverted())
        made.ctx.draw(picture,in:area)
        made.ctx.restoreGState()
        surfaces[id]=made
        return [picture.width,picture.height]
    }
    /// Copies a canvas into a picture for Metal, which is made anew when its size does not fit.
    func copy(_ id:Int,_ old:MTLTexture?,_ device:MTLDevice)->MTLTexture? {
        guard let s=surfaces[id],let data=s.ctx.data else {return nil}
        var made=old
        if old?.width != s.width || old?.height != s.height {
            let d=MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.bgra8Unorm,width:s.width,height:s.height,mipmapped:false)
            d.storageMode = .shared
            made=device.makeTexture(descriptor:d)
        }
        made?.replace(region:MTLRegionMake2D(0,0,s.width,s.height),mipmapLevel:0,withBytes:data,bytesPerRow:s.ctx.bytesPerRow)
        return made
    }
    func add(_ outline:MapOutline,id:Int) {outlines[id]=outline}
    /// The map code no longer needs a shape. This can come from another thread.
    func forget(_ id:Int) {guarded.withLock {gone.append(id)}}
    func name(_ word:Int,_ text:String) {words[word]=text}

    func font(_ id:Int,size:Double,weight:Double,italic:Bool,serif:Bool) {
        let font:CTFont
        if serif {
            let name=weight>=600 ? (italic ? "Georgia-BoldItalic":"Georgia-Bold"):italic ? "Georgia-Italic":"Georgia"
            font=CTFontCreateWithName(name as CFString,size,nil)
        }else {
            let plain=CTFontCreateUIFontForLanguage(.system,size,nil) ?? CTFontCreateWithName("Helvetica" as CFString,size,nil)
            let traits:[CFString:Any]=[kCTFontWeightTrait:weight>=700 ? 0.4:weight>=600 ? 0.3:weight>=500 ? 0.23:0,kCTFontSlantTrait:italic ? 0.07:0]
            let descriptor=CTFontDescriptorCreateCopyWithAttributes(CTFontCopyFontDescriptor(plain),[kCTFontTraitsAttribute:traits] as CFDictionary)
            font=CTFontCreateWithFontDescriptor(descriptor,size,nil)
        }
        let up=CTFontGetAscent(font),down=CTFontGetDescent(font)
        faces[id]=Face(font:font,middle:(up-down)/2,top:up,bottom:-down)
    }
    private func line(_ text:String,_ font:CTFont,_ spacing:Double)->CTLine {
        CTLineCreateWithAttributedString(CFAttributedStringCreate(nil,text as CFString,[kCTFontAttributeName:font,kCTKernAttributeName:spacing] as CFDictionary))
    }
    func measure(_ face:Int,_ spacing:Double,_ text:String)->Double {
        guard let font=faces[face]?.font else {return 0}
        return CTLineGetTypographicBounds(line(text,font,spacing),nil,nil,nil)
    }
    /// Outlines of a word, kept for the next picture.
    private func outline(_ key:WordKey)->Drawn? {
        if let ready=drawn[key] {return ready}
        guard let text=words[key.word],let font=faces[key.face]?.font else {return nil}
        if drawn.count>8000 {drawn=[:]}
        let line=line(text,font,key.spacing),path=CGMutablePath()
        for run in CTLineGetGlyphRuns(line) as? [CTRun] ?? [] {
            let count=CTRunGetGlyphCount(run)
            var glyphs=[CGGlyph](repeating:0,count:count),spots=[CGPoint](repeating:.zero,count:count)
            CTRunGetGlyphs(run,CFRange(),&glyphs);CTRunGetPositions(run,CFRange(),&spots)
            let used=(CTRunGetAttributes(run) as NSDictionary)[kCTFontAttributeName].map { $0 as! CTFont } ?? font
            for i in 0..<count {
                guard let glyph=CTFontCreatePathForGlyph(used,glyphs[i],nil) else {continue}
                path.addPath(glyph,transform:CGAffineTransform(a:1,b:0,c:0,d:-1,tx:spots[i].x,ty:0))
            }
        }
        let made=Drawn(path:path,width:CTLineGetTypographicBounds(line,nil,nil,nil))
        drawn[key]=made
        return made
    }

    private static let blends:[CGBlendMode]=[.normal,.destinationOut,.multiply,.destinationOver,.sourceAtop,.destinationIn,.sourceIn,.plusLighter]
    private static let joins:[CGLineJoin]=[.miter,.round,.bevel],caps:[CGLineCap]=[.butt,.round,.square]
    private let space=CGColorSpace(name:CGColorSpace.sRGB)!
    private var colours:[Double:[CGFloat]]=[:]
    private func colour(_ value:Double,_ alpha:Double)->CGColor {
        let parts=colours[value] ?? {
            let v=UInt32(value),made=[24,16,8,0].map { CGFloat((v>>UInt32($0))&255)/255 }
            colours[value]=made
            return made
        }()
        return CGColor(colorSpace:space,components:[parts[0],parts[1],parts[2],parts[3]*alpha])!
    }

    /// Paths of the present picture that come up again.
    private struct Laid {let path:CGPath;let matrix:CGAffineTransform}
    private var laid:[Int:Laid]=[:]
    /// On a web page, keeping only what lies within a form clears all around it. Core Graphics leaves that alone, except for a layer.
    private func blended(_ ctx:CGContext,_ blend:CGBlendMode,_ work:()->Void) {
        ctx.setBlendMode(blend)
        guard blend == .destinationIn else {return work()}
        ctx.saveGState()
        ctx.beginTransparencyLayer(auxiliaryInfo:nil)
        ctx.setBlendMode(.normal)
        work()
        ctx.endTransparencyLayer()
        ctx.restoreGState()
    }

    /// The path without points that lie so close together that a broad line does not show them. They cost most of its time.
    private static func eased(_ path:CGPath,_ least:CGFloat)->CGPath {
        let made=CGMutablePath()
        var last=CGPoint.zero,held:CGPoint?
        func end() {if let point=held {made.addLine(to:point);held=nil}}
        path.applyWithBlock { step in
            let at=step.pointee.points
            switch step.pointee.type {
            case .moveToPoint: end();last=at[0];made.move(to:last)
            case .addLineToPoint:
                if abs(at[0].x-last.x)+abs(at[0].y-last.y)<least {held=at[0]} else {held=nil;last=at[0];made.addLine(to:last)}
            case .addQuadCurveToPoint: end();last=at[1];made.addQuadCurve(to:last,control:at[0])
            case .addCurveToPoint: end();last=at[2];made.addCurve(to:last,control1:at[0],control2:at[1])
            case .closeSubpath: end();made.closeSubpath()
            @unknown default: break
            }
        }
        end()
        return made
    }

    /// Where a gradient names the number of its colours: straight, round or turning.
    private func gradientAt(_ op:Int)->Int {op==28 ? 6:op==29 ? 3:4}

    /// Draws a list of commands.
    func run(_ data:UnsafePointer<Double>,_ count:Int) {
        for id in guarded.withLock({defer {gone=[]};return gone}) {outlines[id]=nil}
        var i=0
        while i<count {
            let p=data+i+1,op=Int(data[i])
            func whole(_ n:Int)->Int {Int(p[n])}
            func flag(_ n:Int)->Bool {p[n] != 0}
            i+=1
            if op==0 {current=surfaces[whole(0)];wanted=whole(0);i+=1;continue}
            if op==1 {
                let w=whole(0),h=whole(1)
                if let same=surfaces[wanted],same.width==w,same.height==h {same.reset()} else {surfaces[wanted]=Surface(w,h)}
                current=surfaces[wanted]
                i+=2
                continue
            }
            let length=[2:4,3:0,4:2,5:2,6:0,7:6,8:4,9:5,10:6,11:0,12:0,13:1,14:4,16:11,17:11,18:10,19:2,21:7,22:6,23:4,24:1,25:1,26:0,27:3,30:3][op] ?? (op==15 ? 7+whole(6):gradientAt(op)+4+2*whole(gradientAt(op)))
            i+=length
            guard let s=current else {continue}
            let ctx=s.ctx,m=s.matrix
            func point(_ n:Int)->CGPoint {CGPoint(x:p[n],y:p[n+1]).applying(m)}
            func box(_ n:Int)->CGRect {CGRect(x:p[n],y:p[n+1],width:p[n+2],height:p[n+3])}
            switch op {
            case 2: ctx.clear(box(0).applying(m))
            case 3: s.path=CGMutablePath()
            case 4: s.path.move(to:point(0))
            case 5: if s.path.isEmpty {s.path.move(to:point(0))} else {s.path.addLine(to:point(0))}
            case 6: if !s.path.isEmpty {s.path.closeSubpath()}
            case 7:
                let from=p[3],back=flag(5)
                var to=p[4]
                if !back,to-from>=2*Double.pi {to=from+2*Double.pi}
                if back,from-to>=2*Double.pi {to=from-2*Double.pi}
                s.path.addArc(center:CGPoint(x:p[0],y:p[1]),radius:max(0,p[2]),startAngle:from,endAngle:to,clockwise:back,transform:m)
            case 8: s.path.addRect(box(0),transform:m)
            case 9:
                let r=box(0),corner=max(0,min(p[4],min(abs(r.width),abs(r.height))/2))
                s.path.addRoundedRect(in:r,cornerWidth:corner,cornerHeight:corner,transform:m)
            case 10: s.matrix=CGAffineTransform(a:p[0],b:p[1],c:p[2],d:p[3],tx:p[4],ty:p[5])
            case 11: s.save()
            case 12: s.restore()
            case 13:
                ctx.addPath(s.path)
                // An empty path leaves nothing to draw on.
                // Smooth edges on the many areas that one map leaves to another took longer than the maps themselves.
                ctx.setShouldAntialias(false)
                if s.path.isEmpty {ctx.clip(to:CGRect.zero)} else {ctx.clip(using:flag(0) ? .evenOdd:.winding)}
                ctx.setShouldAntialias(!s.hard)
            case 14:
                let within=Self.blends[whole(3)] == .destinationIn
                guard within || !s.path.isEmpty && p[1]>0 else {break}
                s.used=s.used.union(s.path.boundingBoxOfPath)
                blended(ctx,Self.blends[whole(3)]) {
                    ctx.setFillColor(colour(p[0],p[1]))
                    ctx.addPath(s.path)
                    ctx.fillPath(using:flag(2) ? .evenOdd:.winding)
                }
            case 15:
                let within=Self.blends[whole(5)] == .destinationIn
                guard within || !s.path.isEmpty && p[1]>0 else {break}
                let k=s.size
                blended(ctx,Self.blends[whole(5)]) {
                    ctx.setStrokeColor(colour(p[0],p[1]))
                    ctx.setLineWidth(p[2]*k)
                    ctx.setLineJoin(Self.joins[whole(3)]);ctx.setLineCap(Self.caps[whole(4)])
                    ctx.setLineDash(phase:0,lengths:(0..<whole(6)).map { max(0.01,p[7+$0]*k) })
                    ctx.addPath(p[2]*k>12 && whole(6)==0 ? Self.eased(s.path,p[2]*k/14):s.path)
                    ctx.strokePath()
                }
            case 16:
                guard p[8]>0,let face=faces[whole(1)],let word=outline(WordKey(word:whole(0),face:whole(1),spacing:p[6])) else {break}
                ctx.saveGState()
                ctx.setBlendMode(.normal)
                ctx.concatenate(m)
                ctx.translateBy(x:p[2]-[0,0.5,1][whole(4)]*word.width,y:p[3]+[0,face.middle,face.top,face.bottom][whole(5)])
                ctx.addPath(word.path)
                if p[9]>0 {
                    ctx.setStrokeColor(colour(p[7],p[8]))
                    ctx.setLineWidth(p[9]);ctx.setLineJoin(Self.joins[whole(10)]);ctx.setLineDash(phase:0,lengths:[])
                    ctx.strokePath()
                }else {
                    ctx.setFillColor(colour(p[7],p[8]))
                    ctx.fillPath()
                }
                ctx.restoreGState()
            case 17:
                guard p[9]>0,let from=surfaces[whole(0)],let whole_=from.ctx.makeImage() else {break}
                let part=box(1),all=CGRect(x:0,y:0,width:from.width,height:from.height)
                guard let image=part==all ? whole_:whole_.cropping(to:part) else {break}
                let to=box(5).applying(m)
                ctx.saveGState()
                ctx.setBlendMode(Self.blends[whole(10)]);ctx.setAlpha(p[9])
                if let shadow {ctx.setShadow(offset:CGSize(width:0,height:-shadow.down),blur:shadow.blur,color:shadow.colour)}
                shadow=nil
                ctx.translateBy(x:to.minX,y:to.maxY);ctx.scaleBy(x:1,y:-1)
                ctx.draw(image,in:CGRect(origin:.zero,size:to.size))
                ctx.restoreGState()
            case 18: s.look=MapLook(p)
            case 19: if let shape=outlines[whole(0)] {follow(shape,whole(1),s)}
            case 20,28,29:
                let at=gradientAt(op),n=whole(at),end=at+1+2*n
                guard let gradient=CGGradient(colorsSpace:space,colors:(0..<n).map { colour(p[at+2+2*$0],p[end]) } as CFArray,locations:(0..<n).map { CGFloat(p[at+1+2*$0]) }) else {break}
                ctx.saveGState()
                ctx.setBlendMode(Self.blends[whole(end+2)])
                if let line=outlined {ctx.addPath(s.path.copy(strokingWithWidth:line.wide,lineCap:line.cap,lineJoin:line.join,miterLimit:10))} else {ctx.addPath(s.path)}
                outlined=nil
                ctx.clip(using:flag(end+1) ? .evenOdd:.winding)
                if op==20 {ctx.drawLinearGradient(gradient,start:point(0),end:point(2),options:[.drawsBeforeStartLocation,.drawsAfterEndLocation])}
                else {
                    ctx.concatenate(m)
                    if op==28 {ctx.drawRadialGradient(gradient,startCenter:CGPoint(x:p[0],y:p[1]),startRadius:p[2],endCenter:CGPoint(x:p[3],y:p[4]),endRadius:p[5],options:[.drawsBeforeStartLocation,.drawsAfterEndLocation])}
                    else {CGContextDrawConicGradient(ctx,gradient,CGPoint(x:p[1],y:p[2]),p[0])}
                }
                ctx.restoreGState()
            case 21:
                ctx.setBlendMode(Self.blends[whole(6)])
                ctx.setFillColor(colour(p[4],p[5]))
                ctx.fill(box(0).applying(m))
            case 22: s.path.addCurve(to:point(4),control1:point(0),control2:point(2))
            case 23: s.path.addQuadCurve(to:point(2),control:point(0))
            case 24: if whole(0)==0 {laid=[:]} else {laid[whole(0)]=Laid(path:s.path.copy() ?? s.path,matrix:m)}
            case 25:
                guard let kept=laid[whole(0)] else {break}
                if kept.matrix==m {s.path.addPath(kept.path)} else {s.path.addPath(kept.path,transform:kept.matrix.inverted().concatenating(m))}
            case 26: ctx.setShouldAntialias(false);s.hard=true
            case 27: shadow=(p[0],p[1],colour(p[2],1))
            case 30: outlined=(p[0]*s.size,Self.joins[whole(1)],Self.caps[whole(2)])
            default: assertionFailure("Unknown map command \(op)")
            }
        }
    }
    private var wanted=0
    /// What the next picture casts.
    private var shadow:(blur:CGFloat,down:CGFloat,colour:CGColor)?
    /// The next gradient fills the line along the path, not what lies within.
    private var outlined:(wide:CGFloat,join:CGLineJoin,cap:CGLineCap)?

    /// Port of line and ring in src/vectorMap.js. Mode 0 keeps every point, for dashes, and 2 closes a ring.
    private func follow(_ shape:MapOutline,_ mode:Int,_ s:Surface) {
        let v=shape.vectors(globe:s.look.globe),look=s.look,m=s.matrix,path=s.path,last=v.count-1
        let turn=look.globe ? 0:look.turn(shape.centre.lon),wide=look.w+20,tall=look.h+20
        func at(_ x:Double,_ y:Double)->CGPoint {CGPoint(x:m.a*x+m.c*y+m.tx,y:m.b*x+m.d*y+m.ty)}
        func beyond(_ x:Double,_ y:Double)->Int {(x < -20 ? 1:x>wide ? 2:0)|(y < -20 ? 4:y>tall ? 8:0)}
        var x=1e9,y=1e9,side=0,held=false,open=false
        if mode==2 {
            var start=CGPoint.zero
            for q in v {
                var p=look.place(q,turn)
                // Move points behind the globe to its rim.
                if p.z<0 {
                    let far=hypot(p.x-look.cx,p.y-look.cy),k=look.s/(far==0 ? 1:far)
                    p.x=look.cx+(p.x-look.cx)*k;p.y=look.cy+(p.y-look.cy)*k
                }
                let edge=beyond(p.x,p.y)
                if open,edge&side != 0 {x=p.x;y=p.y;side&=edge;held=true;continue}
                if open,!held,abs(p.x-x)+abs(p.y-y)<0.8 {continue}
                if held {path.addLine(to:at(x,y))}
                if open {path.addLine(to:at(p.x,p.y))} else {start=at(p.x,p.y);path.move(to:start)}
                held=false;x=p.x;y=p.y;side=edge;open=true
            }
            if held {path.addLine(to:at(x,y))}
            if open {path.closeSubpath()}
            return
        }
        for i in v.indices {
            let p=look.place(v[i],turn)
            if p.z<0 {if held {path.addLine(to:at(x,y))};open=false;held=false;continue}
            let edge=mode==1 ? beyond(p.x,p.y):0
            if open,edge&side != 0 {x=p.x;y=p.y;side&=edge;held=true;continue}
            if !open {path.move(to:at(p.x,p.y))}
            else if !held,i<last,abs(p.x-x)+abs(p.y-y)<0.8 {continue}
            else {
                if held {path.addLine(to:at(x,y))}
                path.addLine(to:at(p.x,p.y))
                held=false
            }
            x=p.x;y=p.y;side=edge;open=true
        }
    }
}
