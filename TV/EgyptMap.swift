import SwiftUI

/// Ancient Egypt: the flood plain, the Nile, sites and the ground plans of monuments.
/// Port of src/siteMap.js, keep the two in step.
final class EgyptMap: Sendable {
    struct Place: Sendable {let rank:Int;let at:Position;let name,other,kind:String;var half=0.0}
    struct Mark: Sendable {let kind:String;let rings:[MapShape]}
    struct Detail: Sendable {let flood,nile,lakes,walls:[MapShape];let marks:[Mark];let labels:[Place]}

    private struct Row: Decodable {
        let rank:Int;let at:Position;let words:[String];let half:Double
        init(from decoder:Decoder) throws {
            var c=try decoder.unkeyedContainer()
            rank=try c.decode(Int.self)
            at=Position(x:try c.decode(Double.self),y:try c.decode(Double.self))
            var words:[String]=[]
            while !c.isAtEnd,let word=try? c.decode(String.self) {words.append(word)}
            self.words=words
            half=c.isAtEnd ? 0:try c.decode(Double.self)
        }
    }
    private struct Plan: Decodable {
        let kind:String;let rings:[[Int]]
        init(from decoder:Decoder) throws {
            var c=try decoder.unkeyedContainer()
            kind=try c.decode(String.self);rings=try c.decode([[Int]].self)
        }
    }
    private struct Overview: Decodable {let flood,river,lakes:[[Int]];let places,regions:[Row]}
    private struct Fine: Decodable {let flood,river,lakes,walls:[[Int]];let marks:[Plan];let labels:[Row]}

    let flood,nile,lakes:[MapShape],places,regions:[Place]

    init?() {
        guard let data:Overview=CollectionFiles.read("egypt/map") else {return nil}
        flood=data.flood.map { MapShape($0,unit:1000) }
        nile=data.river.map { MapShape($0,unit:2000) }
        lakes=data.lakes.map { MapShape($0,unit:1000) }
        places=data.places.map { Place(rank:$0.rank,at:$0.at,name:$0.words[0],other:$0.words[1],kind:$0.words[2]) }
        regions=data.regions.map { Place(rank:$0.rank,at:$0.at,name:$0.words[0].uppercased(),other:$0.words[1],kind:"") }
    }
    static func detail()->Detail? {
        guard let data:Fine=CollectionFiles.read("egypt/detail") else {return nil}
        return Detail(flood:data.flood.map { MapShape($0,unit:10000) },nile:data.river.map { MapShape($0,unit:20000) },
                      lakes:data.lakes.map { MapShape($0,unit:10000) },walls:data.walls.map { MapShape($0,unit:1e6) },
                      marks:data.marks.map { Mark(kind:$0.kind,rings:$0.rings.map { MapShape($0,unit:1e6) }) },
                      labels:data.labels.map { Place(rank:$0.rank,at:$0.at,name:$0.words[0],other:"",kind:$0.words[1],half:$0.half) })
    }
}

struct EgyptPainter: MapLayer {
    private static let plain=Color(hex:"#6f9440"),edge=Color(hex:"#4d6b2c"),water=Color(hex:"#2c7186"),shore=Color(hex:"#174a5a")
    private static let ink=Color(hex:"#33211a"),title=Color(hex:"#6b3f20"),halo=Color(hex:"#fbf5e4"),wall=Color(hex:"#5d4034")
    private static let fills=["p":"#e0b04c","t":"#b9543a","n":"#8a6b4a","x":"#ad9268","c":"#fbf5e4","f":"#5d4034","q":"#7d7a74","h":"#2c7186","o":"#6f9440"].mapValues { Color(hex:$0) }
    /// Web pixels per degree from which sites, areas and monuments get their name.
    private static let steps=[6.0,26,60,120,230],monuments=[3000.0,7000,14000,26000]
    private static let areas=[(9.0,260.0),(40,900),(90,1500),(1500,1e9),(4500,1e9),(9000,1e9)]

    let map:EgyptMap
    let detail:EgyptMap.Detail?
    let view:MapView

    /// This map has its own, finer Nile north of the First Cataract, so the shared rivers leave it out.
    static func river(_ projection:WorldProjection)->Path? {
        let v=projection.view
        if !v.flat,Position(x:31.4,y:28).distance(to:Position(x:v.lon,y:v.lat))>1.4 {return nil}
        let corners=[(29.4,23.96),(33.4,23.96),(33.4,31.7),(29.4,31.7)].compactMap { projection.point(Position(x:$0.0,y:$0.1)) }
        guard corners.count==4 else {return nil}
        var path=Path()
        path.addLines(corners)
        path.closeSubpath()
        return path
    }

    func base(_ ctx:inout GraphicsContext) {
        let size=view.size,solid=view.solid,k=MapView.unit,fine=size>45 ? detail:nil
        func area(_ rings:[MapShape],_ fill:Color,_ edge:Color,_ width:Double,_ opacity:Double) {
            let shape=CGMutablePath()
            for ring in rings where view.seen(ring) {view.close(ring,to:shape)}
            let path=Path(shape)
            ctx.fill(path,with:.color(fill.opacity(opacity)),style:FillStyle(eoFill:true))
            ctx.stroke(path,with:.color(edge.opacity(solid)),style:StrokeStyle(lineWidth:width*k,lineCap:.round,lineJoin:.round))
        }
        area(fine?.flood ?? map.flood,Self.plain,Self.edge,0.9,view.alpha*0.85)
        area(fine?.lakes ?? map.lakes,Self.water,Self.shore,0.7,solid)
        area(fine?.nile ?? map.nile,Self.water,size>300 ? Self.shore:Self.water,size>300 ? 1:1.5,solid)
        guard let fine,size>1200 else {return}
        let walls=CGMutablePath()
        for wall in fine.walls where view.seen(wall) {view.add(wall,to:walls)}
        ctx.stroke(Path(walls),with:.color(Self.wall.opacity(solid*0.85)),style:StrokeStyle(lineWidth:min(2.4,size/9000)*k,lineCap:.round,lineJoin:.round))
        for mark in fine.marks where view.seen(mark.rings[0]) {
            let shape=CGMutablePath()
            for ring in mark.rings {view.close(ring,to:shape)}
            ctx.fill(Path(shape),with:.color((Self.fills[mark.kind] ?? Self.halo).opacity(solid)),style:FillStyle(eoFill:true))
            // The four edges that rise to the top of a pyramid.
            let ring=mark.rings[0],points=view.projection.view.flat ? ring.flat:ring.round
            if mark.kind=="p",points.count==5,size>5000 {
                let corners=points.prefix(4).map { q in let p=view.place(q);return CGPoint(x:p.x,y:p.y) }
                for (a,b) in [(0,2),(1,3)] {shape.move(to:corners[a]);shape.addLine(to:corners[b])}
            }
            ctx.stroke(Path(shape),with:.color(Self.ink.opacity(solid)),lineWidth:min(1,size/9000)*k)
        }
    }

    private func symbol(_ kind:String,_ x:Double,_ y:Double,_ r:Double)->Path {
        var path=Path()
        switch kind {
        case "p": path.addLines([CGPoint(x:x,y:y-r*1.25),CGPoint(x:x+r*1.35,y:y+r),CGPoint(x:x-r*1.35,y:y+r)]);path.closeSubpath()
        case "t","n": path.addRect(CGRect(x:x-r,y:y-r,width:2*r,height:2*r))
        case "f","q": path.addLines([CGPoint(x:x,y:y-r*1.3),CGPoint(x:x+r*1.3,y:y),CGPoint(x:x,y:y+r*1.3),CGPoint(x:x-r*1.3,y:y)]);path.closeSubpath()
        default: path.addEllipse(in:CGRect(x:x-r,y:y-r,width:2*r,height:2*r))
        }
        return path
    }

    func places(_ ctx:inout GraphicsContext,_ boxes:[CGRect]) {
        let size=view.size,solid=view.solid,k=MapView.unit,w=view.projection.size.width,h=view.projection.size.height
        var taken=boxes,named=0
        func free(_ r:CGRect)->Bool {!taken.contains { $0.intersects(r) }}
        func spot(_ at:Position,_ edge:Double)->CGPoint? {
            let p=view.place(at)
            return p.z>0.05 && p.x>edge && p.x<w-edge && p.y>edge && p.y<h-edge ? CGPoint(x:p.x,y:p.y):nil
        }
        // Names of the same colour are drawn together at the end.
        let names=CGMutablePath(),others=CGMutablePath(),titles=CGMutablePath()
        func put(_ word:MapView.Word,_ path:CGMutablePath,_ x:Double,_ mid:Double,_ type:Double) {
            path.addPath(word.path,transform:CGAffineTransform(translationX:x,y:mid+type*0.35))
        }
        func tag(_ p:EgyptMap.Place,_ x:Double,_ y:Double,_ r:Double,_ type:Double,_ bold:Bool) {
            let name=MapView.word(p.name,type,bold:bold)
            let second=size>60 && !p.other.isEmpty ? MapView.word(p.other,type-1.5*k,bold:false,italic:true):nil
            let wide=max(name.width,second?.width ?? 0),low=second==nil ? type/2+2*k:type+5*k
            var spots=[(x+r+4*k,y),(x-r-4*k-wide,y),(x-wide/2,y-r-low-k),(x-wide/2,y+r+type*0.8)]
            // Large ground plans carry their name inside.
            if p.half*size*k>min(20*k,wide*0.42) {spots.insert((x-wide/2,y),at:0)}
            for (left,mid) in spots {
                let box=CGRect(x:left-3,y:mid-type/2-3,width:wide+6,height:type/2+3+low)
                if box.minX<3 || box.maxX>w-3 || box.minY<3 || box.maxY>h-3 || !free(box) {continue}
                taken.append(box);named+=1
                put(name,names,left,mid,type)
                if let second {put(second,others,left,mid+type,type-1.5*k)}
                break
            }
        }
        for high in [true,false] {
            for p in map.regions where (p.rank<3)==high {
                let (least,most)=Self.areas[p.rank]
                guard size>=least,size<=most,let at=spot(p.at,0) else {continue}
                // Whole sizes let the stored outlines serve while zooming.
                let letters=((high ? min(20,10+log2(size/8)*1.8):12.5)*k).rounded()
                let name=MapView.word(p.name,letters,bold:true,spacing:letters*0.14)
                let second=size>14 && !p.other.isEmpty ? MapView.word(p.other,letters*0.82,bold:false,italic:true):nil
                for shift in [0,-1.6,1.6,-3.2,3.2] {
                    let mid=at.y+shift*letters,wide=max(name.width,second?.width ?? 0)
                    let box=CGRect(x:at.x-wide/2-3,y:mid-letters*0.7,width:wide+6,height:letters*(second==nil ? 1.4:2.4))
                    if !free(box) {continue}
                    taken.append(box)
                    put(name,titles,at.x-name.width/2,mid,letters)
                    if let second {put(second,titles,at.x-second.width/2,mid+letters*1.1,letters*0.82)}
                    break
                }
            }
        }
        for p in map.places {
            // Ground plans replace the symbols of single monuments.
            guard size>=Self.steps[p.rank],!(size>9000 && ["p","t","n"].contains(p.kind)),let at=spot(p.at,6) else {continue}
            let r=[4,3.4,3,2.6,2.2][p.rank]*k,mark=CGRect(x:at.x-r,y:at.y-r,width:2*r,height:2*r)
            if !free(mark) {continue}
            taken.append(mark.insetBy(dx:-1.5,dy:-1.5))
            let path=symbol(p.kind,at.x,at.y,r)
            ctx.fill(path,with:.color((Self.fills[p.kind] ?? Self.halo).opacity(solid)))
            ctx.stroke(path,with:.color(Self.ink.opacity(solid)),lineWidth:1.2*k)
            if named<110 {tag(p,at.x,at.y,r,[13.5,12.5,12,11.5,11][p.rank]*k,p.rank==0)}
        }
        if let detail,size>Self.monuments[0] {
            for p in detail.labels where size>=Self.monuments[p.rank] && named<110 {
                if let at=spot(p.at,6) {tag(p,at.x,at.y,min(70,p.half*size)*k,(p.rank>0 ? 11.5:12.5)*k,p.rank==0)}
            }
        }
        for (path,color,width) in [(titles,Self.title,2.5),(others,Self.title,3),(names,Self.ink,3)] {
            ctx.stroke(Path(path),with:.color(Self.halo.opacity(solid)),style:StrokeStyle(lineWidth:width*k,lineJoin:.round))
            ctx.fill(Path(path),with:.color(color.opacity(solid)))
        }
    }
}
