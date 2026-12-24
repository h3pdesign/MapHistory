import CoreText
import SwiftUI

// Tools for maps drawn as lines and labels over the relief. Port of src/vectorMap.js, keep the two in step.

/// A line or ring. Every point is stored as three numbers that turn into screen positions without trigonometry.
struct MapShape: Sendable {
    let round,flat:[SIMD3<Double>]
    let centre:Position
    let reach:Double
    let kind:Int

    init(_ numbers:[Int],unit:Double,kinded:Bool=false) {
        let skip=kinded ? 1:0,count=(numbers.count-skip)/2
        var x=0,y=0,west=180.0,east = -180.0,south=90.0,north = -90.0
        var a:[SIMD3<Double>]=[],b=a
        a.reserveCapacity(count);b.reserveCapacity(count)
        for i in 0..<count {
            x+=numbers[skip+2*i];y+=numbers[skip+2*i+1]
            let p=Position(x:Double(x)/unit,y:Double(y)/unit)
            west=min(west,p.x);east=max(east,p.x);south=min(south,p.y);north=max(north,p.y)
            a.append(MapShape.vector(p,flat:false));b.append(MapShape.vector(p,flat:true))
        }
        round=a;flat=b
        centre=Position(x:(west+east)/2,y:(south+north)/2)
        // Half the diagonal, widened because the flat map stretches high latitudes.
        reach=hypot(east-west,north-south)*0.8
        kind=kinded ? numbers[0]:0
    }

    static func vector(_ p:Position,flat:Bool)->SIMD3<Double> {
        let lon=p.x*Double.pi/180,lat=p.y*Double.pi/180
        if flat {return SIMD3((lon),(WorldProjection.naturalEarth(1,lat).x),(WorldProjection.naturalEarth(0,lat).y))}
        return SIMD3((cos(lat)*cos(lon)),(cos(lat)*sin(lon)),(sin(lat)))
    }
}

/// A map that is drawn over the relief.
@MainActor
protocol MapLayer {
    /// Land and lines. These lie below routes and events.
    func base(_ ctx:inout GraphicsContext)
    /// Names and symbols, clear of the boxes already in use.
    func places(_ ctx:inout GraphicsContext,_ boxes:[CGRect])
}

/// The drawn maps and their finer courses, loaded when they are first needed.
@MainActor @Observable
final class DrawnMaps {
    static let shared=DrawnMaps()
    private var roman:RomanMap?
    private var romanDetail:RomanMap.Detail?
    private var egypt:EgyptMap?
    private var egyptDetail:EgyptMap.Detail?
    @ObservationIgnored private var asked=Set<String>()

    func load(_ id:String) {
        guard asked.insert(id).inserted else {return}
        Task {
            if id=="egypt" {egypt=await Task.detached {EgyptMap()}.value}
            else {roman=await Task.detached {RomanMap()}.value}
        }
    }
    func refine(_ id:String) {
        guard asked.insert(id+"+").inserted else {return}
        Task {
            if id=="egypt" {egyptDetail=await Task.detached {EgyptMap.detail()}.value}
            else {romanDetail=await Task.detached {RomanMap.detail()}.value}
        }
    }
    func layer(_ id:String,_ projection:WorldProjection,alpha:Double)->(any MapLayer)? {
        if id=="egypt" {return egypt.map { EgyptPainter(map:$0,detail:egyptDetail,view:MapView(projection,alpha:alpha)) }}
        return roman.map { RomanPainter(map:$0,detail:romanDetail,view:MapView(projection,alpha:alpha)) }
    }
}

/// Places shapes on the screen for one view. Sizes follow the web at one and a half times.
@MainActor
struct MapView {
    static let unit=1.5
    let projection:WorldProjection
    let alpha:Double
    /// Web pixels per degree, and the strength of lines and names.
    let size,solid:Double
    private let across,up,out:SIMD3<Double>
    private let turn,rise,squash,radius,midX,midY:Double

    init(_ projection:WorldProjection,alpha:Double) {
        self.projection=projection;self.alpha=alpha
        size=projection.radius*Double.pi/180/Self.unit
        // The opacity mainly fades the land. Lines and names stay readable from the middle on.
        solid=min(1,alpha*1.8)
        let v=projection.view,l=v.lon*Double.pi/180,p=v.lat*Double.pi/180
        across=SIMD3(-sin(l),cos(l),0)
        up=SIMD3(-sin(p)*cos(l),-sin(p)*sin(l),cos(p))
        out=SIMD3(cos(p)*cos(l),cos(p)*sin(l),sin(p))
        turn=l+2*Double.pi*((18-v.lon)/360).rounded()
        rise=WorldProjection.naturalEarth(0,p).y
        squash=cos(v.tilt*Double.pi/180)
        radius=projection.radius
        midX=projection.size.width/2;midY=projection.size.height/2
    }
    func place(_ p:Position)->SIMD3<Double> {place(MapShape.vector(p,flat:projection.view.flat))}
    /// Screen position. The third value is negative behind the globe.
    @inline(__always) func place(_ v:SIMD3<Double>)->SIMD3<Double> {
        if projection.view.flat {return SIMD3(midX+radius*(v.x-turn)*v.y,midY-radius*squash*(v.z-rise),1)}
        return SIMD3(midX+radius*(v*across).sum(),midY-radius*(v*up).sum(),(v*out).sum())
    }
    func seen(_ s:MapShape)->Bool {
        let p=place(MapShape.vector(s.centre,flat:projection.view.flat)),r=(s.reach*size*MapView.unit+6)
        return p.z > -0.3 && p.x > -r && p.x<2*midX+r && p.y > -r && p.y<2*midY+r
    }
    func add(_ s:MapShape,to path:CGMutablePath) {
        let v=projection.view.flat ? s.flat:s.round
        var last=SIMD3<Double>(repeating:0),open=false
        for i in v.indices {
            let p=place(v[i])
            if p.z<0 {open=false;continue}
            if !open {path.move(to:CGPoint(x:Double(p.x),y:Double(p.y)))}
            else if i<v.count-1,abs(p.x-last.x)+abs(p.y-last.y)<1.5 {continue}
            else {path.addLine(to:CGPoint(x:Double(p.x),y:Double(p.y)))}
            last=p;open=true
        }
    }
    func close(_ s:MapShape,to path:CGMutablePath) {
        let v=projection.view.flat ? s.flat:s.round
        var last=SIMD3<Double>(repeating:1e9),first=true
        for q in v {
            var p=place(q)
            // Move points behind the globe to its rim.
            if p.z<0 {
                let k=radius/max(1,hypot(p.x-midX,p.y-midY))
                p.x=midX+(p.x-midX)*k;p.y=midY+(p.y-midY)*k
            }
            if !first,abs(p.x-last.x)+abs(p.y-last.y)<1.5 {continue}
            let point=CGPoint(x:Double(p.x),y:Double(p.y))
            if first {path.move(to:point)} else {path.addLine(to:point)}
            last=p;first=false
        }
        if !first {path.closeSubpath()}
    }

    /// Outlines of a word, kept for the next frame. Drawing many names as one path is quick.
    struct Word {let path:CGPath;let width:Double}
    static var words:[String:Word]=[:]
    static func word(_ text:String,_ size:Double,bold:Bool,italic:Bool=false,spacing:Double=0)->Word {
        let key="\(text)|\(size)|\(bold)|\(italic)|\(spacing)"
        if let ready=words[key] {return ready}
        if words.count>6000 {words=[:]}
        let name=italic ? "Georgia-Italic":bold ? "Georgia-Bold":"Georgia"
        let font=UIFont(name:name,size:size) ?? .systemFont(ofSize:size,weight:bold ? .bold:.regular)
        let line=CTLineCreateWithAttributedString(NSAttributedString(string:text,attributes:[.font:font,.kern:spacing]))
        let path=CGMutablePath()
        for run in CTLineGetGlyphRuns(line) as? [CTRun] ?? [] {
            let count=CTRunGetGlyphCount(run)
            var glyphs=[CGGlyph](repeating:0,count:count),spots=[CGPoint](repeating:.zero,count:count)
            CTRunGetGlyphs(run,CFRange(),&glyphs);CTRunGetPositions(run,CFRange(),&spots)
            let used=(CTRunGetAttributes(run) as NSDictionary)[kCTFontAttributeName].map { $0 as! CTFont } ?? font as CTFont
            for i in 0..<count {
                guard let glyph=CTFontCreatePathForGlyph(used,glyphs[i],nil) else {continue}
                path.addPath(glyph,transform:CGAffineTransform(a:1,b:0,c:0,d:-1,tx:spots[i].x,ty:0))
            }
        }
        let made=Word(path:path,width:CTLineGetTypographicBounds(line,nil,nil,nil)-spacing)
        words[key]=made
        return made
    }
}
