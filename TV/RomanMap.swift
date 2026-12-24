import SwiftUI

/// The Roman Empire around 200 CE as lines and labels. Port of src/romanMap.js, keep the two in step.
final class RomanMap: Sendable {
    struct Province: Sendable {let name:String;let at:Position;let tint:Int;let rings:[MapShape];let reach:Double}
    struct Place: Sendable {let rank:Int;let at:Position;let name,legion:String;let fort:Bool}
    struct Detail: Sendable {let provinces:[[MapShape]];let roads:[MapShape]}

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

    let provinces:[Province],borders,roads:[MapShape],places:[Place]

    init?() {
        guard let data:Overview=CollectionFiles.read("rome/map") else {return nil}
        provinces=data.provinces.map { p in
            let rings=p.rings.map { MapShape($0,unit:1000,kinded:false) }
            return Province(name:p.name.uppercased(),at:Position(x:p.lon,y:p.lat),tint:p.tint,rings:rings,reach:rings.map(\.reach).max() ?? 0)
        }
        borders=data.borders.map { MapShape($0,unit:1000,kinded:true) }
        roads=data.roads.map { MapShape($0,unit:1000,kinded:true) }
        places=data.places.map { Place(rank:$0.rank,at:Position(x:$0.lon,y:$0.lat),name:$0.name,legion:$0.note.isEmpty || $0.note=="fort" ? "":"Leg. "+$0.note,fort:$0.note=="fort") }
    }
    static func detail()->Detail? {
        guard let data:Fine=CollectionFiles.read("rome/detail") else {return nil}
        return Detail(provinces:data.provinces.map { $0.map { MapShape($0,unit:10000,kinded:false) } },roads:data.roads.map { MapShape($0,unit:10000,kinded:true) })
    }

}

@MainActor
struct RomanPainter: MapLayer {
    private static let tints=["#c98a63","#8faa6c","#d6b85f","#7fa48f","#b78fa6"].map { Color(hex:$0) }
    private static let main=Color(hex:"#8c2f1c"),minor=Color(hex:"#9a5a38"),edge=Color(hex:"#a02a1f"),border=Color(hex:"#5d4034")
    private static let wall=Color(hex:"#33241d"),ink=Color(hex:"#33211a"),title=Color(hex:"#6b2f20"),halo=Color(hex:"#fbf5e4")
    /// Web pixels per degree from which each class of place appears.
    private static let steps=[5.0,15,34,75,150]
    let map:RomanMap
    let detail:RomanMap.Detail?
    let view:MapView
    private var size:Double {view.size}
    private var solid:Double {view.solid}

    init(map:RomanMap,detail:RomanMap.Detail?,view:MapView) {
        self.map=map;self.view=view
        // Finer courses replace the overview once it would look angular.
        self.detail=view.size>26 ? detail:nil
    }

    /// Land, borders and roads. These lie below routes and events.
    func base(_ ctx:inout GraphicsContext) {
        for (i,p) in map.provinces.enumerated() {
            let rings=(detail?.provinces[i] ?? p.rings).filter(view.seen)
            if rings.isEmpty {continue}
            let shape=CGMutablePath()
            for ring in rings {view.close(ring,to:shape)}
            let path=Path(shape)
            ctx.fill(path,with:.color(Color(hex:"#f6ecd2").opacity(view.alpha*0.3)),style:FillStyle(eoFill:true))
            ctx.fill(path,with:.color(Self.tints[p.tint%Self.tints.count].opacity(view.alpha*0.36)),style:FillStyle(eoFill:true))
            ctx.stroke(path,with:.color(Self.border.opacity(solid*0.5)),lineWidth:0.8*MapView.unit)
        }
        func stroke(_ path:Path,_ color:Color,_ width:Double,_ opacity:Double=1,_ dash:[CGFloat]=[]) {
            ctx.stroke(path,with:.color(color.opacity(solid*opacity)),style:StrokeStyle(lineWidth:width*MapView.unit,lineCap:.round,lineJoin:.round,dash:dash.map { $0*MapView.unit }))
        }
        func gather(_ all:[MapShape],_ kinds:Int)->[Path] {
            let paths=(0..<kinds).map { _ in CGMutablePath() }
            for s in all where s.kind<kinds && view.seen(s) {view.add(s,to:paths[s.kind])}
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

    /// Province names, towns, forts and legionary bases. Names keep clear of the boxes already in use.
    func places(_ ctx:inout GraphicsContext,_ boxes:[CGRect]) {
        var taken=boxes
        func free(_ r:CGRect)->Bool {!taken.contains { $0.intersects(r) }}
        let w=view.projection.size.width,h=view.projection.size.height,k=MapView.unit,near=max(0,log2(size/8))
        // Whole sizes let the stored outlines serve while zooming.
        let letters=(min(22,8.5+near*2.6)*k).rounded(),titles=CGMutablePath()
        for p in map.provinces {
            let at=view.place(p.at),x=at.x,y=at.y,room=p.reach*size*k
            if at.z<0.1 || x<0 || x>w || y<0 || y>h {continue}
            func made(_ s:String)->MapView.Word {MapView.word(s,letters,bold:true,spacing:letters*0.14)}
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
            let at=view.place(p.at),x=at.x,y=at.y
            if at.z<0.05 || x<6 || x>w-6 || y<6 || y>h-6 {continue}
            let r=[3.6,3,2.4,2.1,1.7][p.rank]*(size>60 ? 1.2:1)*k,mark=CGRect(x:x-r,y:y-r,width:2*r,height:2*r)
            if !free(mark) {continue}
            taken.append(mark.insetBy(dx:-1.5,dy:-1.5))
            let target=p.legion.isEmpty && p.rank != 0 ? plain:strong
            if p.fort || !p.legion.isEmpty {target.addRect(mark)} else {target.addEllipse(in:mark)}
            if named>=110 {continue}
            let type=[13,12,11.5,11,10.5][p.rank]*k,name=MapView.word(p.name,type,bold:p.rank==0)
            let second=size>45 && !p.legion.isEmpty ? MapView.word(p.legion,type-1.5*k,bold:false,italic:true):nil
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
