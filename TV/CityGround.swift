import CoreGraphics
import Foundation
import simd

/// Paints what lies flat on the ground of a city: fields, streets, squares, gardens and water. Port of draw() in src/cityView.js.
struct CityGround:Sendable {
    private struct Shape:Sendable {
        let kind,name:String
        let rank:Int
        let rings,parts,ways:[[Flat]]
        let bridge,paved:Bool
        let low,high:Flat
    }
    let plan:CityPlan
    let period:CityPlan.Period
    private let shapes:[Shape]
    private let town:[Flat]
    private let clear:[(ink:CGColor,ring:[Flat])]

    init(_ plan:CityPlan,_ period:CityPlan.Period) {
        self.plan=plan;self.period=period
        shapes=period.rows.map { row in
            let item=plan.items[row.item],rings=item.parts.flatMap { $0.map(corners) },ways=item.ways.map(corners)
            var low=Flat(repeating:.infinity),high=Flat(repeating:-.infinity)
            for p in rings.joined() {low=min(low,p);high=max(high,p)}
            for p in ways.joined() {low=min(low,p);high=max(high,p)}
            return Shape(kind:item.kind,name:item.name[0],rank:item.rank ?? 9,rings:rings,parts:item.parts.compactMap { $0.first.map(corners) },ways:ways,bridge:item.bridge ?? false,paved:row.paved,low:low-12,high:high+12)
        }
        town=corners(period.town)
        clear=period.clear.map { (Self.ink($0.ink),corners($0.ring)) }
    }
    private static func ink(_ hex:String,_ alpha:Double=1)->CGColor {
        let n=Int(hex.dropFirst(),radix:16) ?? 0
        return CGColor(srgbRed:Double(n>>16)/255,green:Double(n>>8&255)/255,blue:Double(n&255)/255,alpha:alpha)
    }
    private static func wide(_ rank:Int)->Double {[9,7,5.5,5].indices.contains(rank) ? [9,7,5.5,5][rank]:5}

    /// The whole city, or with near the sharp part around a place. Returns the pixels, the northern row first.
    func paint(width:Int,height:Int,x0:Double,z0:Double,scale s:Double,near:Bool)->Data? {
        guard let c=CGContext(data:nil,width:width,height:height,bitsPerComponent:8,bytesPerRow:4*width,space:CGColorSpace(name:CGColorSpace.sRGB)!,
                              bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue) else {return nil}
        // In metres from here on.
        c.translateBy(x:0,y:CGFloat(height));c.scaleBy(x:s,y:-s);c.translateBy(x:-x0,y:-z0)
        c.setLineCap(.round);c.setLineJoin(.round)
        let g=plan.ground,x1=g.x,z1=g.z,right=x0+Double(width)/s,low=z0+Double(height)/s
        let shown=shapes.filter { $0.high.x>x0 && $0.high.y>z0 && $0.low.x<right && $0.low.y<low }
        func trace(_ rings:[[Flat]],closed:Bool=true) {
            c.beginPath()
            for ring in rings {
                for (i,p) in ring.enumerated() {i==0 ? c.move(to:CGPoint(x:p.x,y:p.y)):c.addLine(to:CGPoint(x:p.x,y:p.y))}
                if closed,!ring.isEmpty {c.closePath()}
            }
        }
        func fill(_ rings:[[Flat]],_ ink:CGColor) {guard !rings.isEmpty else {return};trace(rings);c.setFillColor(ink);c.fillPath(using:.evenOdd)}
        func line(_ ways:[[Flat]],_ ink:CGColor,_ width:Double,closed:Bool=false) {guard !ways.isEmpty else {return};trace(ways,closed:closed);c.setStrokeColor(ink);c.setLineWidth(width);c.strokePath()}
        let ink={ (hex:String) in Self.ink(hex) }
        c.setFillColor(ink(plan.green));c.fill(CGRect(x:x0,y:z0,width:right-x0,height:low-z0))
        // Fields and pastures
        var next=Chance(3)
        let fields=["#c3b878","#8f9f63","#b7a86c","#7f9258","#cbbd86"].map { Self.ink($0,0.28) }
        for _ in 0..<900 {
            let x=next.next()*2*x1-x1,z=next.next()*2*z1-z1,turn=Double(Int(next.next()*3))*0.5+0.2,colour=fields[Int(next.next()*5)],w=60+next.next()*170,h=50+next.next()*110
            guard x+300>x0,z+300>z0,x-300<right,z-300<low else {continue}
            c.saveGState();c.translateBy(x:x,y:z);c.rotate(by:turn);c.setFillColor(colour);c.fill(CGRect(x:0,y:0,width:w,height:h));c.restoreGState()
        }
        if town.count>2 {fill([town],ink("#cdbb92"));line([town],Self.ink("#cdbb92",0.6),24,closed:true)}
        for f in clear {fill([f.ring],f.ink)}
        for i in shown where i.kind=="o" {fill(i.rings,ink("#7f9a58"));line(i.rings,ink("#b8a878"),3,closed:true)}
        for i in shown where i.kind=="h" {fill(i.rings,ink("#4b8794"));if i.name=="Tiber" {line(i.rings,ink("#8d8a5e"),5,closed:true)}}
        for i in shown where i.kind=="q" {if let w=plan.streams[i.name] {line(i.ways,ink("#8d8a5e"),w+5);line(i.ways,ink("#6d9190"),w)}}
        let roads=shown.filter { $0.kind=="r" && !$0.bridge }
        for r in roads {line(r.ways,ink("#9a8963"),Self.wide(r.rank)+(near ? 1.6:2.5))}
        // Raised walks on both sides of a roadway of dark stone. From afar both blend into one tone.
        for r in roads {line(r.ways,ink(near ? "#ddd0b0":"#c9bda2"),Self.wide(r.rank)+(near ? 1:0))}
        if near {
            for r in roads {line(r.ways,ink("#80755f"),Self.wide(r.rank)*0.7+0.5)}
            for r in roads {line(r.ways,ink("#a89d86"),Self.wide(r.rank)*0.7)}
            // Single slabs, as large as those of the Via Appia
            if s>1.1 {
                let tones=["#b4a991","#a0957e","#aba08a","#978c77","#bbb09a"].map(ink)
                var paths=tones.map { _ in CGMutablePath() }
                let slab=[(-0.55,-0.3),(-0.2,-0.5),(0.4,-0.46),(0.56,0.1),(0.2,0.5),(-0.42,0.42)]
                for r in roads {
                    let half=Self.wide(r.rank)*0.35,rows=max(3,Int((half*2/1.15).rounded())),step=half*2/Double(rows)
                    for way in r.ways {
                        Self.along(way,1.25) { x,z,ux,uz in
                            guard x>x0-3,z>z0-3,x<right+3,z<low+3 else {return}
                            for k in 0..<rows {
                                let b = -half+(Double(k)+0.5)*step,a=Double(k%2)*0.6+(next.next()-0.5)*0.3,cx=x+a*ux-b*uz,cz=z+a*uz+b*ux
                                paths[min(4,Int(next.next()*5))].addLines(between:slab.map { CGPoint(x:cx+$0.0*ux-$0.1*uz,y:cz+$0.0*uz+$0.1*ux) })
                            }
                        }
                    }
                }
                for (p,t) in zip(paths,tones) {c.addPath(p);c.setFillColor(t);c.fillPath()}
                paths=[]
            }
        }
        for i in shown where i.kind=="a" || i.paved {
            fill(i.parts,ink(i.kind=="m" ? "#b9b98a":"#d9cfb8"))
            if !near || i.kind=="m" {continue}
            // Slabs of a square, laid along its long side
            for ring in i.parts {
                guard let f=Frame(ring) else {continue}
                var grid:[[Flat]]=[]
                func lineAt(_ a:Double,_ b:Double,_ c:Double,_ d:Double) {grid.append([(a,b),(c,d)].map { let p=f.put($0.0,$0.1,0);return Flat(p.x,p.z) })}
                for b in stride(from:-3*floor(f.w/6),through:f.w/2,by:3) {lineAt(-f.l/2,b,f.l/2,b)}
                for a in stride(from:-3*floor(f.l/6),through:f.l/2,by:3) {lineAt(a,-f.w/2,a,f.w/2)}
                c.saveGState();trace([ring]);c.clip();line(grid,Self.ink("#8f836a",0.3),0.12);c.restoreGState()
                line([ring],ink("#a99d82"),0.5,closed:true)
            }
        }
        // The edge fades into the country beyond.
        if let fade=CGGradient(colorsSpace:CGColorSpace(name:CGColorSpace.sRGB),colors:[ink(plan.green),Self.ink(plan.green,0)] as CFArray,locations:[0,1]) {
            for (from,to) in [(CGPoint(x:-x1,y:0),CGPoint(x:700-x1,y:0)),(CGPoint(x:x1,y:0),CGPoint(x:x1-700,y:0)),(CGPoint(x:0,y:-z1),CGPoint(x:0,y:700-z1)),(CGPoint(x:0,y:z1),CGPoint(x:0,y:z1-700))] {
                c.drawLinearGradient(fade,start:from,end:to,options:.drawsBeforeStartLocation)
            }
        }
        return c.data.map { Data(bytes:$0,count:4*width*height) }
    }
    private static func along(_ line:[Flat],_ step:Double,_ found:(Double,Double,Double,Double)->Void) {
        var left=0.0
        for i in line.indices.dropFirst() {
            let a=line[i-1],d=line[i]-a,l=simd_length(d)
            if l==0 {continue}
            let u=d/l
            while left<=l {found(a.x+u.x*left,a.y+u.y*left,u.x,u.y);left+=step}
            left-=l
        }
    }
}
