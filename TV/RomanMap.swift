import CoreText
import SwiftUI

/// The Roman Empire around 200 CE as lines and labels. Port of src/romanMap.js, keep the two in step.
/// Every point is stored as three numbers that turn into screen positions without trigonometry.
final class RomanMap: Sendable {
    struct Shape: Sendable {
        let round,flat:[SIMD3<Float>]
        let centre:Position
        let reach:Double
        let kind:Int

        init(_ numbers:[Int],unit:Double,kinded:Bool) {
            let skip=kinded ? 1:0,count=(numbers.count-skip)/2
            var x=0,y=0,west=180.0,east = -180.0,south=90.0,north = -90.0
            var a:[SIMD3<Float>]=[],b=a
            a.reserveCapacity(count);b.reserveCapacity(count)
            for i in 0..<count {
                x+=numbers[skip+2*i];y+=numbers[skip+2*i+1]
                let p=Position(x:Double(x)/unit,y:Double(y)/unit)
                west=min(west,p.x);east=max(east,p.x);south=min(south,p.y);north=max(north,p.y)
                a.append(RomanMap.vector(p,flat:false));b.append(RomanMap.vector(p,flat:true))
            }
            round=a;flat=b
            centre=Position(x:(west+east)/2,y:(south+north)/2)
            // Half the diagonal, widened because the flat map stretches high latitudes.
            reach=hypot(east-west,north-south)*0.8
            kind=kinded ? numbers[0]:0
        }
    }
    struct Province: Sendable {let name:String;let at:Position;let tint:Int;let rings:[Shape];let reach:Double}
    struct Place: Sendable {let rank:Int;let at:Position;let name,legion:String;let fort:Bool}
    struct Detail: Sendable {let provinces:[[Shape]];let roads:[Shape]}

    private struct Overview: Decodable {
        struct Province: Decodable {
            let name:String;let lon,lat:Double;let tint:Int;let rings:[[Int]]
            init(from decoder:Decoder) throws {
                var c=try decoder.unkeyedContainer()
                name=try c.decode(String.self);lon=try c.decode(Double.self);lat=try c.decode(Double.self)
                tint=try c.decode(Int.self);rings=try c.decode([[Int]].self)
            }
        }
        struct Place: Decodable {
            let rank:Int;let lon,lat:Double;let name,note:String
            init(from decoder:Decoder) throws {
                var c=try decoder.unkeyedContainer()
                rank=try c.decode(Int.self);lon=try c.decode(Double.self);lat=try c.decode(Double.self)
                name=try c.decode(String.self);note=try c.decodeIfPresent(String.self) ?? ""
            }
        }
        let provinces:[Province];let borders,roads:[[Int]];let places:[Place]
    }
    private struct Fine: Decodable {let provinces:[[[Int]]];let roads:[[Int]]}

    let provinces:[Province],borders,roads:[Shape],places:[Place]

    init?() {
        guard let data:Overview=CollectionFiles.read("rome/map") else {return nil}
        provinces=data.provinces.map { p in
            let rings=p.rings.map { Shape($0,unit:1000,kinded:false) }
            return Province(name:p.name.uppercased(),at:Position(x:p.lon,y:p.lat),tint:p.tint,rings:rings,reach:rings.map(\.reach).max() ?? 0)
        }
        borders=data.borders.map { Shape($0,unit:1000,kinded:true) }
        roads=data.roads.map { Shape($0,unit:1000,kinded:true) }
        places=data.places.map { Place(rank:$0.rank,at:Position(x:$0.lon,y:$0.lat),name:$0.name,legion:$0.note.isEmpty || $0.note=="fort" ? "":"Leg. "+$0.note,fort:$0.note=="fort") }
    }
    static func detail()->Detail? {
        guard let data:Fine=CollectionFiles.read("rome/detail") else {return nil}
        return Detail(provinces:data.provinces.map { $0.map { Shape($0,unit:10000,kinded:false) } },roads:data.roads.map { Shape($0,unit:10000,kinded:true) })
    }

    fileprivate static func vector(_ p:Position,flat:Bool)->SIMD3<Float> {
        let lon=p.x*Double.pi/180,lat=p.y*Double.pi/180
        if flat {return SIMD3(Float(lon),Float(WorldProjection.naturalEarth(1,lat).x),Float(WorldProjection.naturalEarth(0,lat).y))}
        return SIMD3(Float(cos(lat)*cos(lon)),Float(cos(lat)*sin(lon)),Float(sin(lat)))
    }
}

/// The map and its finer courses, loaded when they are first needed.
@MainActor @Observable
final class RomanAtlas {
    static let shared=RomanAtlas()
    private(set) var map:RomanMap?
    private(set) var detail:RomanMap.Detail?
    @ObservationIgnored private var loading=false
    @ObservationIgnored private var refining=false
    func load() {
        guard !loading else {return}
        loading=true
        Task {map=await Task.detached {RomanMap()}.value}
    }
    func refine() {
        guard !refining else {return}
        refining=true
        Task {detail=await Task.detached {RomanMap.detail()}.value}
    }
}

/// Draws the map for one view. Sizes follow the web at one and a half times.
@MainActor
struct RomanPainter {
    private static let tints=["#c98a63","#8faa6c","#d6b85f","#7fa48f","#b78fa6"].map { Color(hex:$0) }
    private static let main=Color(hex:"#8c2f1c"),minor=Color(hex:"#9a5a38"),edge=Color(hex:"#a02a1f"),border=Color(hex:"#5d4034")
    private static let wall=Color(hex:"#33241d"),ink=Color(hex:"#33211a"),title=Color(hex:"#6b2f20"),halo=Color(hex:"#fbf5e4")
    /// Web pixels per degree from which each class of place appears.
    private static let steps=[5.0,15,34,75,150]
    private static let unit=1.5
    /// Finer courses replace the overview once it would look angular.
    static func fine(_ projection:WorldProjection)->Bool {projection.radius*Double.pi/180/unit>26}

    let map:RomanMap
    let detail:RomanMap.Detail?
    let projection:WorldProjection
    let alpha:Double
    private let size,solid:Double
    private let across,up,out:SIMD3<Float>
    private let turn,rise,squash,radius,midX,midY:Float

    init(map:RomanMap,detail:RomanMap.Detail?,projection:WorldProjection,alpha:Double) {
        self.map=map;self.projection=projection;self.alpha=alpha
        self.detail=Self.fine(projection) ? detail:nil
        size=projection.radius*Double.pi/180/Self.unit
        // The opacity mainly fades the land. Lines and names stay readable from the middle on.
        solid=min(1,alpha*1.8)
        let v=projection.view,l=v.lon*Double.pi/180,p=v.lat*Double.pi/180
        across=SIMD3(Float(-sin(l)),Float(cos(l)),0)
        up=SIMD3(Float(-sin(p)*cos(l)),Float(-sin(p)*sin(l)),Float(cos(p)))
        out=SIMD3(Float(cos(p)*cos(l)),Float(cos(p)*sin(l)),Float(sin(p)))
        turn=Float(l+2*Double.pi*((18-v.lon)/360).rounded())
        rise=Float(WorldProjection.naturalEarth(0,p).y)
        squash=Float(cos(v.tilt*Double.pi/180))
        radius=Float(projection.radius)
        midX=Float(projection.size.width/2);midY=Float(projection.size.height/2)
    }
    /// Screen position. The third value is negative behind the globe.
    @inline(__always) private func place(_ v:SIMD3<Float>)->SIMD3<Float> {
        if projection.view.flat {return SIMD3(midX+radius*(v.x-turn)*v.y,midY-radius*squash*(v.z-rise),1)}
        return SIMD3(midX+radius*(v*across).sum(),midY-radius*(v*up).sum(),(v*out).sum())
    }
    private func seen(_ s:RomanMap.Shape)->Bool {
        let p=place(RomanMap.vector(s.centre,flat:projection.view.flat)),r=Float(s.reach*size*Self.unit+6)
        return p.z > -0.3 && p.x > -r && p.x<2*midX+r && p.y > -r && p.y<2*midY+r
    }
    private func add(_ s:RomanMap.Shape,to path:CGMutablePath) {
        let v=projection.view.flat ? s.flat:s.round
        var last=SIMD3<Float>(repeating:0),open=false
        for i in v.indices {
            let p=place(v[i])
            if p.z<0 {open=false;continue}
            if !open {path.move(to:CGPoint(x:Double(p.x),y:Double(p.y)))}
            else if i<v.count-1,abs(p.x-last.x)+abs(p.y-last.y)<1.5 {continue}
            else {path.addLine(to:CGPoint(x:Double(p.x),y:Double(p.y)))}
            last=p;open=true
        }
    }
    private func close(_ s:RomanMap.Shape,to path:CGMutablePath) {
        let v=projection.view.flat ? s.flat:s.round
        var last=SIMD3<Float>(repeating:1e9),first=true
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

    /// Land, borders and roads. These lie below routes and events.
    func base(_ ctx:inout GraphicsContext) {
        for (i,p) in map.provinces.enumerated() {
            let rings=(detail?.provinces[i] ?? p.rings).filter(seen)
            if rings.isEmpty {continue}
            let shape=CGMutablePath()
            for ring in rings {close(ring,to:shape)}
            let path=Path(shape)
            ctx.fill(path,with:.color(Color(hex:"#f6ecd2").opacity(alpha*0.3)),style:FillStyle(eoFill:true))
            ctx.fill(path,with:.color(Self.tints[p.tint%Self.tints.count].opacity(alpha*0.36)),style:FillStyle(eoFill:true))
            ctx.stroke(path,with:.color(Self.border.opacity(solid*0.5)),lineWidth:0.8*Self.unit)
        }
        func stroke(_ path:Path,_ color:Color,_ width:Double,_ opacity:Double=1,_ dash:[CGFloat]=[]) {
            ctx.stroke(path,with:.color(color.opacity(solid*opacity)),style:StrokeStyle(lineWidth:width*Self.unit,lineCap:.round,lineJoin:.round,dash:dash.map { $0*Self.unit }))
        }
        func gather(_ all:[RomanMap.Shape],_ kinds:Int)->[Path] {
            let paths=(0..<kinds).map { _ in CGMutablePath() }
            for s in all where s.kind<kinds && seen(s) {add(s,to:paths[s.kind])}
            return paths.map { Path($0) }
        }
        let near=max(0,log2(size/8)),width=min(3.2,0.8+near*0.42)
        let roads=gather(detail?.roads ?? map.roads,3)
        if size>11 {stroke(roads[1],Self.minor,width*0.5,min(0.85,0.35+near*0.12))}
        if detail != nil {stroke(roads[2],Self.minor,width*0.55,0.8,[5,4])}
        if size>30 {stroke(roads[0],Self.halo,width+2,0.75)}
        stroke(roads[0],Self.main,width,0.92)
        let lines=gather(map.borders,4),thick=min(2.2,1+near*0.25)
        stroke(lines[0],Self.halo,thick+1.8,0.55)
        stroke(lines[0],Self.border,thick,0.9,[7,3,1.5,3])
        if size>18 {stroke(lines[1],Self.border,0.9,0.65,[1.5,3])}
        stroke(lines[2],Self.edge,thick+4,0.22)
        stroke(lines[2],Self.edge,thick,0.9)
        if size>18 {stroke(lines[3],Self.wall,thick+0.8,0.9)}
    }

    /// Outlines of a word, kept for the next frame. Drawing many names as one path is quick.
    private struct Word {let path:CGPath;let width:Double}
    private static var words:[String:Word]=[:]
    private static func word(_ text:String,_ size:Double,bold:Bool,italic:Bool=false,spacing:Double=0)->Word {
        let key="\(text)|\(size)|\(bold)|\(italic)"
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

    /// Province names, towns, forts and legionary bases. Names keep clear of the boxes already in use.
    func places(_ ctx:inout GraphicsContext,_ boxes:[CGRect]) {
        var taken=boxes
        func free(_ r:CGRect)->Bool {!taken.contains { $0.intersects(r) }}
        let w=projection.size.width,h=projection.size.height,k=Self.unit,near=max(0,log2(size/8))
        // Whole sizes let the stored outlines serve while zooming.
        let letters=(min(22,8.5+near*2.6)*k).rounded(),titles=CGMutablePath()
        for p in map.provinces {
            let at=place(RomanMap.vector(p.at,flat:projection.view.flat)),x=Double(at.x),y=Double(at.y),room=p.reach*size*k
            if at.z<0.1 || x<0 || x>w || y<0 || y>h {continue}
            func made(_ s:String)->Word {Self.word(s,letters,bold:true,spacing:letters*0.14)}
            var rows=[made(p.name)]
            if rows[0].width>room*0.9 {rows=p.name.replacingOccurrences(of:" ET ",with:" ET\u{a0}").split(separator:" ").map { made(String($0)) }}
            let wide=rows.map(\.width).max() ?? 0,tall=Double(rows.count)*letters*1.15
            if wide>room*1.25 {continue}
            for shift in [0,0.12,-0.12,0.24,-0.24] {
                let box=CGRect(x:x-wide/2,y:y-tall/2-shift*room,width:wide,height:tall)
                if !free(box) {continue}
                taken.append(box)
                for (i,row) in rows.enumerated() {
                    titles.addPath(row.path,transform:CGAffineTransform(translationX:x-row.width/2,y:box.minY+(Double(i)+0.5)*letters*1.15+letters*0.35))
                }
                break
            }
        }
        let shown=solid*max(0.45,min(0.95,1.6-size/130))
        ctx.stroke(Path(titles),with:.color(Self.halo.opacity(shown)),style:StrokeStyle(lineWidth:2.5*k,lineJoin:.round))
        ctx.fill(Path(titles),with:.color(Self.title.opacity(shown)))

        let strong=CGMutablePath(),plain=CGMutablePath(),names=CGMutablePath()
        var named=0
        for p in map.places {
            if size<Self.steps[p.rank],!(!p.legion.isEmpty && size>22) {continue}
            let at=place(RomanMap.vector(p.at,flat:projection.view.flat)),x=Double(at.x),y=Double(at.y)
            if at.z<0.05 || x<6 || x>w-6 || y<6 || y>h-6 {continue}
            let r=[3.6,3,2.4,2.1,1.7][p.rank]*(size>60 ? 1.2:1)*k,mark=CGRect(x:x-r,y:y-r,width:2*r,height:2*r)
            if !free(mark) {continue}
            taken.append(mark.insetBy(dx:-1.5,dy:-1.5))
            let target=p.legion.isEmpty && p.rank != 0 ? plain:strong
            if p.fort || !p.legion.isEmpty {target.addRect(mark)} else {target.addEllipse(in:mark)}
            if named>=110 {continue}
            let type=[13,12,11.5,11,10.5][p.rank]*k,name=Self.word(p.name,type,bold:p.rank==0)
            let second=size>45 && !p.legion.isEmpty ? Self.word(p.legion,type-1.5*k,bold:false,italic:true):nil
            let wide=max(name.width,second?.width ?? 0),tall=second==nil ? type/2+2*k:type+5*k
            for (left,mid) in [(x+r+4*k,y),(x-r-4*k-wide,y),(x-wide/2,y-r-type*0.8),(x-wide/2,y+r+type*0.8)] {
                let box=CGRect(x:left-3,y:mid-type/2-3,width:wide+6,height:type/2+3+tall)
                if box.minX<3 || box.maxX>w-3 || box.minY<3 || box.maxY>h-3 || !free(box) {continue}
                taken.append(box);named+=1
                names.addPath(name.path,transform:CGAffineTransform(translationX:left,y:mid+type*0.35))
                if let second {names.addPath(second.path,transform:CGAffineTransform(translationX:left,y:mid+type*1.35))}
                break
            }
        }
        for (path,fill,line) in [(plain,Self.halo,Self.ink),(strong,Self.edge,Self.halo)] {
            ctx.fill(Path(path),with:.color(fill.opacity(solid)))
            ctx.stroke(Path(path),with:.color(line.opacity(solid)),lineWidth:1.3*k)
        }
        ctx.stroke(Path(names),with:.color(Self.halo.opacity(solid)),style:StrokeStyle(lineWidth:3*k,lineJoin:.round))
        ctx.fill(Path(names),with:.color(Self.ink.opacity(solid)))
    }
}
