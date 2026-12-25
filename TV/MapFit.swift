import CoreGraphics
import Foundation

/// The dots of a canvas, four bytes each: blue, green, red and opacity, with the opacity already in the colours.
struct MapDots {
    let start:UnsafeMutablePointer<UInt8>
    let row,width,height:Int
}
/// Finds the gaps between the rough coast of a map and the fine coast, and the colours for them. See src/tv/fit.js.
///
/// It looks at a coarse grid, where each cell knows the nearest cell with the colour of a land. Only the last step,
/// which lays the colours beside the lands, goes through all dots.
struct MapFit {
    private var gone:[Int32]=[],land:MapDots?
    private var step=1,wide=0,high=0,left=0,top=0

    /// Distances in thirds of a cell, along straight and slanted steps, from the cells for which the test holds.
    private func distances(_ w:Int,_ h:Int,_ from:(Int)->Bool)->[Int32] {
        [Int32](unsafeUninitializedCapacity:w*h) { d,count in
            count=w*h
            for i in 0..<w*h {d[i]=from(i) ? 0:1<<20}
            for y in 0..<h {
                for x in 0..<w {
                    let i=y*w+x
                    var v=d[i]
                    if v==0 {continue}
                    if x>0 {v=min(v,d[i-1]+3)}
                    if y>0 {
                        v=min(v,d[i-w]+3)
                        if x>0 {v=min(v,d[i-w-1]+4)}
                        if x<w-1 {v=min(v,d[i-w+1]+4)}
                    }
                    d[i]=v
                }
            }
            for y in stride(from:h-1,through:0,by:-1) {
                for x in stride(from:w-1,through:0,by:-1) {
                    let i=y*w+x
                    var v=d[i]
                    if v==0 {continue}
                    if x<w-1 {v=min(v,d[i+1]+3)}
                    if y<h-1 {
                        v=min(v,d[i+w]+3)
                        if x<w-1 {v=min(v,d[i+w+1]+4)}
                        if x>0 {v=min(v,d[i+w-1]+4)}
                    }
                    d[i]=v
                }
            }
        }
    }
    /// The nearest cell with a colour for each cell, or -1.
    private func nearest(_ w:Int,_ h:Int,_ coloured:(Int)->Bool)->[Int32] {
        [Int32](unsafeUninitializedCapacity:w*h) { near,count in
            count=w*h
            for i in 0..<w*h {near[i]=coloured(i) ? Int32(i):-1}
            func far(_ cell:Int32,_ x:Int,_ y:Int)->Int {
                if cell<0 {return Int.max}
                let c=Int(cell),dx=c%w-x,dy=c/w-y
                return dx*dx+dy*dy
            }
            func look(_ x:Int,_ y:Int,_ steps:[(Int,Int)]) {
                let i=y*w+x
                var best=near[i],least=far(best,x,y)
                if least==0 {return}
                for (dx,dy) in steps where x+dx>=0 && x+dx<w && y+dy>=0 && y+dy<h {
                    let other=near[(y+dy)*w+x+dx]
                    if other==best {continue}
                    let d=far(other,x,y)
                    if d<least {best=other;least=d}
                }
                near[i]=best
            }
            let before=[(-1,0),(0,-1),(-1,-1),(1,-1)],after=[(1,0),(0,1),(1,1),(-1,1)]
            for y in 0..<h {for x in 0..<w {look(x,y,before)}}
            for y in stride(from:h-1,through:0,by:-1) {for x in stride(from:w-1,through:0,by:-1) {look(x,y,after)}}
        }
    }

    /// lands gets the missing colours and ends at the fine coast, gap becomes opaque where colours were missing.
    /// Small islands that the map leaves out take the colours of the nearest land from further away.
    /// reach is the width of the strip in dots that the colours may cross, area the part of the picture with lands.
    mutating func close(lands:MapDots,cover:MapDots,colours:MapDots,land:MapDots,gap:MapDots,isles:MapDots?,reach:Double,foreign:Double,area:CGRect) {
        step=max(1,Int((Double(lands.width)/Double(colours.width)).rounded()));self.land=land
        let box=area.insetBy(dx:-3*reach-4,dy:-3*reach-4).intersection(CGRect(x:0,y:0,width:lands.width,height:lands.height))
        wide=0;high=0
        guard !box.isEmpty else {return}
        let k=step
        left=Int(box.minX)/k;top=Int(box.minY)/k
        let w=min(colours.width,Int(box.maxX.rounded(.up))/k+1)-left,h=min(colours.height,Int(box.maxY.rounded(.up))/k+1)-top
        guard w>1,h>1 else {return}
        wide=w;high=h
        // The opacity in the middle of a cell.
        func opacity(_ of:MapDots,_ i:Int)->UInt8 {
            let x=min(of.width-1,(i%w+left)*k+k/2),y=min(of.height-1,(i/w+top)*k+k/2)
            return of.start[y*of.row+4*x+3]
        }
        let tint=colours.start+top*colours.row+4*left,line=colours.row
        let covered=[Bool](unsafeUninitializedCapacity:w*h) { c,n in n=w*h;for i in 0..<w*h {c[i]=opacity(cover,i)>127} }
        let ashore=[Bool](unsafeUninitializedCapacity:w*h) { c,n in n=w*h;for i in 0..<w*h {c[i]=opacity(land,i)>127} }
        let near=nearest(w,h) { tint[$0/w*line+4*($0%w)+3]>0 }
        // Half the strip on either side of a rough coast, in cells and in thirds of a cell.
        let half=reach/2/Double(k),thirds=Int32(3*half),square=Int(half*half)
        let open=[Bool](unsafeUninitializedCapacity:w*h) { c,n in
            n=w*h
            for i in 0..<w*h {
                guard !covered[i] else {c[i]=false;continue}
                let j=Int(near[i])
                if j<0 {c[i]=true;continue}
                let dx=j%w-i%w,dy=j/w-i/w
                c[i]=dx*dx+dy*dy>square
            }
        }
        // Wide open land is foreign land that this map leaves blank, and not a gap, up to the land beside it.
        let rim=distances(w,h) { !(open[$0] && ashore[$0]) },inside=Int32(3*half*foreign)
        let blank=distances(w,h) { rim[$0]>inside },outside=Int32(3*half*(1.2+foreign))
        // Away from the coast only narrow gaps between lands count.
        let clear=distances(w,h) { open[$0] }
        let bank=distances(w,h) { i in
            let x=i%w,y=i/w
            return x>0 && ashore[i] != ashore[i-1] || y>0 && ashore[i] != ashore[i-w]
        }
        let missing=[Bool](unsafeUninitializedCapacity:w*h) { c,n in
            n=w*h
            for i in 0..<w*h {c[i] = !covered[i] && !open[i] && blank[i]>outside && (bank[i]<=2*thirds || clear[i]>thirds)}
        }
        gone=distances(w,h) { missing[$0] }
        // Whole islands look up to three strips far, but not across blank land. A land without a colour of its own counts too.
        var beside:[Int32]=[]
        if let isles {
            beside=nearest(w,h) { covered[$0] || near[$0]==Int32($0) }
            let rim=distances(w,h) { !(open[$0] && ashore[$0] && opacity(isles,$0)<128) }
            let abroad=distances(w,h) { rim[$0]>inside },limit=Int32(3*half*(2+foreign)),furthest=Int(9*reach*reach)/(k*k)
            for i in 0..<w*h {
                let j=Int(beside[i])
                guard j>=0 else {continue}
                let dx=j%w-i%w,dy=j/w-i/w,d=dx*dx+dy*dy
                if d>furthest || d>square && abroad[i]<=limit || tint[j/w*line+4*(j%w)+3]==0 {beside[i] = -1}
            }
        }
        for cy in 0..<h {
            for y in (cy+top)*k..<min((cy+top+1)*k,lands.height) {
                let small=isles.map { $0.start+y*$0.row }
                let to=lands.start+y*lands.row,over=cover.start+y*cover.row,on=land.start+y*land.row,hole=gap.start+y*gap.row
                for cx in 0..<w {
                    let i=cy*w+cx,from=(cx+left)*k,end=min(from+k,lands.width)
                    // A cell at the edge of a land counts as covered, though some of its dots are not.
                    let part=gone[i]<=4 && near[i]>=0,j=part ? Int(near[i]):0,colour=tint+j/w*line+4*(j%w)
                    let lone=small != nil && beside[i]>=0,l=lone ? Int(beside[i]):0,far=tint+l/w*line+4*(l%w)
                    for x in from..<max(from,end) {
                        let p=4*x,shore=UInt32(on[p+3])
                        if part,over[p+3]<255 {
                            let rest=UInt32(255-over[p+3])
                            for c in 0..<4 {to[p+c]=UInt8(min(255,UInt32(to[p+c])+(UInt32(colour[c])*rest+127)/255))}
                            if shore>0 {hole[p]=0;hole[p+1]=0;hole[p+2]=0;hole[p+3]=UInt8(shore)}
                        }else if lone,let small,small[p+3]>0,over[p+3]<255 {
                            let rest=UInt32(255-over[p+3])
                            for c in 0..<4 {to[p+c]=UInt8(min(255,UInt32(to[p+c])+(UInt32(far[c])*rest+127)/255))}
                        }
                        if shore<255 {for c in 0..<4 {to[p+c]=UInt8((UInt32(to[p+c])*shore+127)/255)}}
                    }
                }
            }
        }
    }
    /// Clears lines so far around the gaps, and beyond the fine coast.
    func trim(_ lines:MapDots,far:Double) {
        guard let land,wide>0 else {return}
        let reach=Int32((3*far/Double(step)).rounded(.up)),k=step
        for y in 0..<lines.height {
            let to=lines.start+y*lines.row,on=land.start+y*land.row,cy=y/k-top
            for x in 0..<lines.width where to[4*x+3]>0 {
                let cx=x/k-left,p=4*x
                if cy>=0,cy<high,cx>=0,cx<wide,gone[cy*wide+cx]<=reach {to[p]=0;to[p+1]=0;to[p+2]=0;to[p+3]=0;continue}
                let shore=UInt32(on[p+3])
                if shore<255 {for c in 0..<4 {to[p+c]=UInt8((UInt32(to[p+c])*shore+127)/255)}}
            }
        }
    }
}
