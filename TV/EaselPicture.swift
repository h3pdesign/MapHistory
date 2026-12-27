import CoreGraphics
import ImageIO
import Metal

/// The story of a painting and how it is made, packed by scripts/tv-collections.mjs from src/ateliers.
struct Atelier: Decodable, Sendable, Identifiable {
    struct Spot:Decodable,Sendable {let at:[Double];let name:[String]}
    struct Colour:Decodable,Sendable {let tone:String;let name:[String]}
    struct Layer:Decodable,Sendable {let part,look:String;let r,share:Double}
    struct Step:Decodable,Sendable {
        let year,title,text,easel:[String]
        /// More on the painting in the first chapter, something worth knowing in the others.
        let detail:[String]?
        /// "room" or "easel", or a cut of the painting with its middle and width.
        let place:String?
        let cut:[Double]?
        /// Middle and scale of the map. Without them it shows all places.
        let map:[Double]?
        let near:Double
        let note:[String]?
        let origin:Bool?
        let paint:String
        let spots:[Spot]
        let lines:[[[Double]]]?
        let colours:[Colour]
        let layers:[Layer]
    }
    struct Arm:Decodable,Sendable {let points:[[Double]];let width,reach:Double}
    struct Hand:Decodable,Sendable {let at,size,grip,down,reach:[Double]}
    struct Sleeve:Decodable,Sendable {let shoulder,cuff:[[Double]]}
    struct Scene:Decodable,Sendable {
        let size:[Double]
        /// Corners of the painting in the studio. Vermeer's stands straight, as canvas.
        let quad:[[Double]]?
        let canvas,room,easel,tone,fall:[Double]?
        let arm:Arm?
        let hand:Hand?
        let sleeve:Sleeve?
    }
    let id:String
    let artist,title,parts:[String]
    let folder:String
    let work,line:String?
    let maps:[String]?
    let scene:Scene
    let grey:Double
    let oval:[String:[[Double]]]?
    let outline:[[Double]]
    let under:[[Double]]?
    let primed:[String]?
    let sign:[Double]?
    let chalk:Bool?
    let towns:[Spot]?
    let steps:[Step]

    static let all:[Atelier]=CollectionFiles.read("art/ateliers") ?? []
    static func of(_ id:String)->Atelier? {all.first { $0.id==id }}

    static func picture(_ file:String)->CGImage? {
        CGImageSourceCreateWithURL(CollectionFiles.url(file) as CFURL,nil).flatMap { CGImageSourceCreateImageAtIndex($0,0,nil) }
    }
}

/// Red, green, blue and opacity in memory, the first row on top.
final class Pixels {
    let w,h:Int
    let data:UnsafeMutablePointer<UInt8>
    let context:CGContext
    init?(_ w:Int,_ h:Int,_ image:CGImage?=nil) {
        guard w>0,h>0,let space=CGColorSpace(name:CGColorSpace.sRGB) else {return nil}
        let data=UnsafeMutablePointer<UInt8>.allocate(capacity:4*w*h)
        data.initialize(repeating:0,count:4*w*h)
        guard let context=CGContext(data:data,width:w,height:h,bitsPerComponent:8,bytesPerRow:4*w,space:space,bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue) else {data.deallocate();return nil}
        self.w=w;self.h=h;self.data=data;self.context=context
        context.interpolationQuality = .high
        if let image {context.draw(image,in:CGRect(x:0,y:0,width:w,height:h))}
    }
    deinit {data.deallocate()}
    func take(_ other:Pixels) {data.update(from:other.data,count:4*w*h)}
    /// Lays another picture of the same size over this one. A mask of greys says how much of it, within a part of the picture.
    func lay(_ top:Pixels,_ alpha:Double,mask:UnsafeMutablePointer<UInt8>?=nil,rows:Range<Int>?=nil,columns:Range<Int>?=nil) {
        let k=UInt32(max(0,min(255,alpha*255+0.5))),across=columns ?? 0..<w
        for y in rows ?? 0..<h {
            for x in across {
                let i=y*w+x,m=mask.map { UInt32($0[i]) } ?? k
                if m==0 {continue}
                let o=4*i,cover=UInt32(top.data[o+3])*m/255
                if cover==0 {continue}
                let rest=255-cover
                for j in 0..<4 {data[o+j]=UInt8(min(255,(UInt32(data[o+j])*rest+UInt32(top.data[o+j])*m+127)/255))}
            }
        }
    }
    func fill(_ texture:MTLTexture) {
        texture.replace(region:MTLRegionMake2D(0,0,w,h),mipmapLevel:0,withBytes:data,bytesPerRow:4*w)
    }
}

/// A picture that grows on the easel. Port of src/painting.js, keep the two in step: each layer has a target, computed from the
/// finished picture, and brush strokes that uncover it. It works on a queue of its own.
final class EaselPicture: @unchecked Sendable {
    /// Where the brush is, as shares of width and height.
    struct Tip:Sendable {var x,y,turn,r:Double}
    private struct Stroke {
        var x,y,order:Double
        var turn=0.0,w=0.0
        var points:[CGPoint]=[]
        var hairs:[(Double,Double)]=[]
        var hand=(0.0,0.0)
    }
    private final class Laid {
        let part:String,r,share,from:Double
        let made:Pixels?
        var strokes:[Stroke]=[]
        var next=0,over=false
        init(_ layer:Atelier.Layer,from:Double,made:Pixels?) {part=layer.part;r=layer.r;share=layer.share;self.from=from;self.made=made}
    }
    struct Made:@unchecked Sendable {let picture:MTLTexture?;let tip:Tip?}
    let W,H:Int
    private let story:Atelier
    private let queue=DispatchQueue(label:"easel",qos:.userInitiated)
    private let work,fresh:Pixels
    // Looks are worked out on a small copy.
    private let w=540,h:Int
    private let rgb,soft:[[Float]]
    private let light,softLight,xx,yy,xy:[Float]
    private let labels:[Int]
    private var masks:[String:[Float]]=[:]
    private let canvas,draft:Pixels
    private let brush:CGContext,mask:UnsafeMutablePointer<UInt8>
    /// The state before each step. They stay, so that leafing through the chapters is quick.
    private var states:[Pixels]=[]
    private var step = -1,shown=0.0
    private var layers:[Laid]=[]
    private let gpu:MTLCommandQueue?
    private var textures:[MTLTexture]=[],turn=0

    init?(_ story:Atelier,_ device:MTLDevice?) {
        let file=story.work.map { "art/works/"+$0+".webp" } ?? story.folder+"work.webp"
        guard let picture=Atelier.picture(file),let parts=Atelier.picture(story.folder+"parts.png") else {return nil}
        let W=1320,H=Int((Double(W)*Double(picture.height)/Double(picture.width)).rounded()),w=540,h=Int((Double(w)*Double(H)/Double(W)).rounded())
        let new=story.scene.quad==nil ? Atelier.picture(story.folder+"fresh.webp") ?? picture:picture
        guard let work=Pixels(W,H,picture),let small=Pixels(w,h,new),let canvas=Pixels(W,H),let draft=Pixels(W,H) else {return nil}
        guard let fresh=story.scene.quad==nil ? Pixels(W,H,new):work else {return nil}
        self.story=story;self.W=W;self.H=H;self.h=h;self.work=work;self.fresh=fresh;self.canvas=canvas;self.draft=draft
        // The greys are numbers, not colours.
        var greys=[UInt8](repeating:0,count:w*h)
        let plain=CGColorSpaceCreateDeviceGray()
        greys.withUnsafeMutableBytes { raw in
            let ctx=CGContext(data:raw.baseAddress,width:w,height:h,bitsPerComponent:8,bytesPerRow:w,space:plain,bitmapInfo:CGImageAlphaInfo.none.rawValue)
            ctx?.interpolationQuality = .low
            ctx?.draw(parts.copy(colorSpace:plain) ?? parts,in:CGRect(x:0,y:0,width:w,height:h))
        }
        let count=w*h
        labels=greys.map { Int((Double($0)/story.grey).rounded()) }
        rgb=(0..<3).map { j in (0..<count).map { Float(small.data[$0*4+j]) } }
        let r=rgb[0],g=rgb[1],b=rgb[2]
        light=(0..<count).map { (r[$0]*0.3+g[$0]*0.59+b[$0]*0.11)/255 }
        softLight=Self.blur(light,w,h,4)
        soft=rgb.map { Self.blur($0,w,h,5) }
        // The direction of the forms: along the lines of equal brightness.
        var gx=[Float](repeating:0,count:count),gy=gx,gz=gx
        for y in 1..<h-1 {
            for x in 1..<w-1 {
                let i=y*w+x,a=softLight[i+1]-softLight[i-1],b=softLight[i+w]-softLight[i-w]
                gx[i]=a*a;gy[i]=b*b;gz[i]=a*b
            }
        }
        xx=Self.blur(gx,w,h,7);yy=Self.blur(gy,w,h,7);xy=Self.blur(gz,w,h,7)
        mask=UnsafeMutablePointer<UInt8>.allocate(capacity:W*H)
        mask.initialize(repeating:0,count:W*H)
        guard let brush=CGContext(data:mask,width:W,height:H,bitsPerComponent:8,bytesPerRow:W,space:plain,bitmapInfo:CGImageAlphaInfo.none.rawValue) else {return nil}
        self.brush=brush
        brush.translateBy(x:0,y:Double(H));brush.scaleBy(x:1,y:-1)
        brush.setLineCap(.round);brush.setLineJoin(.round)
        gpu=device?.makeCommandQueue()
        if let device {
            let d=MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.rgba8Unorm,width:W,height:H,mipmapped:true)
            textures=(0..<3).compactMap { _ in device.makeTexture(descriptor:d) }
        }
    }
    deinit {mask.deallocate()}

    /// Three box blurs of one channel come close to a soft lens.
    private static func blur(_ data:[Float],_ w:Int,_ h:Int,_ r:Int)->[Float] {
        var from=data
        for _ in 0..<3 {
            for (n,m,step,next) in [(w,h,1,w),(h,w,w,1)] {
                var to=[Float](repeating:0,count:from.count)
                from.withUnsafeBufferPointer { from in
                    to.withUnsafeMutableBufferPointer { to in
                        for j in 0..<m {
                            var sum:Float=0
                            for i in -r...r {sum+=from[j*next+min(n-1,max(0,i))*step]}
                            for i in 0..<n {
                                to[j*next+i*step]=sum/Float(2*r+1)
                                sum+=from[j*next+min(n-1,i+r+1)*step]-from[j*next+max(0,i-r)*step]
                            }
                        }
                    }
                }
                from=to
            }
        }
        return from
    }
    private struct Chance {
        var seed:UInt32
        mutating func next()->Double {
            seed=seed &+ 0x6D2B79F5
            var t=(seed ^ (seed >> 15)) &* (1 | seed)
            t=(t &+ ((t ^ (t >> 7)) &* (61 | t))) ^ t
            return Double(t ^ (t >> 14))/4294967296
        }
    }
    private func direction(_ x:Double,_ y:Double,_ rest:Double)->Double {
        let i=min(h-1,max(0,Int((y*Double(h)).rounded())))*w+min(w-1,max(0,Int((x*Double(w)).rounded())))
        return xx[i]+yy[i]<2e-5 ? rest:Double(atan2(2*xy[i],xx[i]-yy[i]))/2+Double.pi/2
    }
    /// A part as opacity with soft edges.
    private func cover(_ name:String)->[Float] {
        if let known=masks[name] {return known}
        var m=[Float](repeating:0,count:w*h)
        if let ovals=story.oval?[name] {
            for i in m.indices {
                let x=Double(i%w)/Double(w),y=Double(i/w)/Double(h)
                let near=ovals.map { hypot((x-$0[0])/$0[2],(y-$0[1])/$0[3]) }.min() ?? 9
                m[i]=Float(min(1,max(0,(1.1-near)*4)))
            }
        }else {
            let own=story.parts.firstIndex(of:name)
            for i in m.indices {m[i]=name=="all" || (name=="figure" ? labels[i] != 0:labels[i]==own) ? 1:0}
            // The first layer reaches a little farther, so that no ground shows between the parts.
            m=name=="figure" ? Self.blur(m,w,h,2).map { min(1,$0*3) }:Self.blur(m,w,h,1)
        }
        masks[name]=m
        return m
    }
    private static func tone(_ hex:String)->[Double] {
        let v=UInt32(hex.dropFirst(),radix:16) ?? 0
        return [16,8,0].map { Double((v >> $0)&255) }
    }
    private static func mix(_ a:Double,_ b:Double,_ t:Double)->Double {a+(b-a)*t}
    /// The colour of a look at one place of the small copy.
    private func colour(_ look:String)->(Int)->[Double] {
        let mix=Self.mix,w=w,h=h,light=light,softLight=softLight,soft=soft
        switch look {
        case "dark":
            return { i in
                let x=Double(i%w)/Double(w),y=Double(i/w)/Double(h),a=0.2*sin(x*31+y*17),b=0.2*sin(x*67+y*43+2*sin(y*5)),s=0.5+a+b+0.1*sin(x*140+y*83)
                return [mix(28,41,s),mix(24,34,s),mix(20,28,s)]
            }
        case "under":
            let umber=story.under ?? [[24,17,13],[74,49,31],[137,103,69],[186,164,132]]
            return { i in
                let v=min(1,max(0,Double(softLight[i])*1.35-0.05))*2.999,k=Int(v),f=(v-Double(k))*(v-Double(k))
                return (0..<3).map { mix(umber[k][$0],umber[k+1][$0],f) }
            }
        case "curtain":
            return { i in
                let x=Double(i%w)/Double(w),y=Double(i/w)/Double(h),wave=0.5+0.5*sin((x*1.5-y*0.75)*34+sin(y*7)*1.4)
                let fold=wave*min(1,max(0,(x-0.45)*2.2))*min(1,max(0,1.15-y*1.3)),l=0.55+Double(light[i])*1.4+fold*0.75
                return [23*l,58*l,43*l]
            }
        case "soft": return { i in [mix(Double(soft[0][i]),228,0.05),mix(Double(soft[1][i]),203,0.05),mix(Double(soft[2][i]),170,0.05)] }
        case "pale": return { i in let l=0.55+Double(softLight[i])*0.75;return [132*l,158*l,196*l] }
        default:
            let c=Self.tone(look)
            return { i in let l=0.45+Double(softLight[i])*1.05;return c.map { min(255,$0*l) } }
        }
    }
    /// The look of one layer, cut to its part.
    private func target(_ name:String,_ look:String)->Pixels? {
        guard let small=Pixels(w,h),let whole=Pixels(W,H) else {return nil}
        let m=cover(name),photo=look=="fine" || look=="final",colour=photo ? nil:colour(look)
        for i in m.indices where m[i]>=0.004 {
            let a=Double(m[i])
            if let c=colour?(i) {for j in 0..<3 {small.data[4*i+j]=UInt8(min(255,max(0,c[j]))*a)}}
            small.data[4*i+3]=UInt8(255*a)
        }
        guard let image=small.context.makeImage() else {return nil}
        whole.context.draw(image,in:CGRect(x:0,y:0,width:W,height:H))
        if photo {
            let from=look=="final" ? work:fresh
            for i in 0..<W*H {
                let a=UInt32(whole.data[4*i+3])
                for j in 0..<3 {whole.data[4*i+j]=UInt8(UInt32(from.data[4*i+j])*a/255)}
            }
        }
        return whole
    }
    /// Draws the outline up to a share of its lines. Returns where the pen is.
    private func outline(on sheet:Pixels,upTo at:Double)->Tip? {
        let ctx=sheet.context,W=Double(W),H=Double(H),c=Self.tone(story.line ?? "#120d0a")
        var tip:Tip?
        ctx.saveGState()
        ctx.translateBy(x:0,y:H);ctx.scaleBy(x:1,y:-1)
        ctx.setLineCap(.round);ctx.setLineJoin(.round);ctx.setLineWidth(W*0.0036)
        ctx.setStrokeColor(CGColor(srgbRed:c[0]/255,green:c[1]/255,blue:c[2]/255,alpha:0.75))
        for (i,l) in story.outline.enumerated() where Double(i)<at {
            let count=l.count/2,end=max(1,min(1,at-Double(i))*Double(count-1)),last=Int(end.rounded(.up))
            ctx.move(to:CGPoint(x:l[0]*W,y:l[1]*H))
            tip=Tip(x:l[0],y:l[1],turn:0,r:0.001)
            for k in stride(from:1,through:last,by:1) where k<count {
                let f=min(1,end-Double(k)+1),x=Self.mix(l[k*2-2],l[k*2],f),y=Self.mix(l[k*2-1],l[k*2+1],f)
                if k<last,k<count-1 {ctx.addQuadCurve(to:CGPoint(x:(l[k*2]+l[k*2+2])/2*W,y:(l[k*2+1]+l[k*2+3])/2*H),control:CGPoint(x:l[k*2]*W,y:l[k*2+1]*H))}
                else {ctx.addLine(to:CGPoint(x:x*W,y:y*H))}
                tip=Tip(x:x,y:y,turn:0,r:0.001)
            }
            ctx.strokePath()
        }
        ctx.restoreGState()
        return tip
    }
    private func strokes(_ name:String,_ r:Double,_ seed:Int)->[Stroke] {
        var random=Chance(seed:UInt32(truncatingIfNeeded:seed)),list:[Stroke]=[]
        let m=cover(name),gap=r*1.15,ratio=Double(W)/Double(H),cell=r*7
        for y in stride(from:0,to:1/ratio+gap,by:gap) {
            for x in stride(from:0,to:1+gap,by:gap) {
                let px=x+(random.next()-0.5)*gap,py=(y+(random.next()-0.5)*gap)*ratio
                guard px>=0,py>=0,px<1,py<1,m[Int(py*Double(h))*w+Int(px*Double(w))]>0.35 else {continue}
                // Whole patches are done one after the other, from row to row and back again.
                let row=Int(py/ratio/cell),column=Int(px/cell)
                list.append(Stroke(x:px,y:py,order:Double(row*1000+(row%2==1 ? 999-column:column))+random.next()*0.9))
            }
        }
        list.sort { $0.order<$1.order }
        let reach=story.oval?[name] != nil ? 1.6:4.5
        var hand=(list.first?.x ?? 0,list.first?.y ?? 0)
        for i in list.indices {
            var s=list[i]
            let rest=name=="ground" ? -1+random.next()*0.5:0.9+random.next()*0.5
            var turn=direction(s.x,s.y,rest)+(random.next()-0.5)*0.35
            s.turn=turn;s.w=r*(0.75+random.next()*0.5)
            var x=s.x-cos(turn)*r*reach*0.5,y=s.y-sin(turn)*r*reach*0.5*ratio
            for _ in 0..<5 {
                s.points.append(CGPoint(x:x*Double(W),y:y*Double(H)))
                let next=direction(x,y,rest)
                turn+=atan2(sin(2*(next-turn)),cos(2*(next-turn)))/2*0.5
                x+=cos(turn)*r*reach/4;y+=sin(turn)*r*reach/4*ratio
            }
            s.hairs=(0..<4).map { _ in ((random.next()-0.5)*2,0.35+random.next()*0.5) }
            // Where the hand is: the middle of the last strokes.
            hand.0+=(s.x-hand.0)*0.07;hand.1+=(s.y-hand.1)*0.07
            s.hand=hand
            list[i]=s
        }
        return list
    }
    /// Lays strokes down together. Their shapes gather in a mask, which has the same result as one after the other.
    private func lay(_ strokes:ArraySlice<Stroke>,_ made:Pixels) {
        guard !strokes.isEmpty else {return}
        var box=CGRect.null
        let W=Double(W)
        for s in strokes {
            func line(_ dx:Double,_ dy:Double) {
                let p=s.points
                brush.move(to:CGPoint(x:p[0].x+dx,y:p[0].y+dy))
                for k in 1..<4 {brush.addQuadCurve(to:CGPoint(x:(p[k].x+p[k+1].x)/2+dx,y:(p[k].y+p[k+1].y)/2+dy),control:CGPoint(x:p[k].x+dx,y:p[k].y+dy))}
                brush.addLine(to:CGPoint(x:p[4].x+dx,y:p[4].y+dy))
                brush.strokePath()
            }
            brush.setStrokeColor(gray:1,alpha:0.62);brush.setLineWidth(s.w*W*1.35)
            line(0,0)
            brush.setLineWidth(s.w*W*0.42)
            for (side,alpha) in s.hairs {
                brush.setStrokeColor(gray:1,alpha:alpha)
                line(-sin(s.turn)*side*s.w*W,cos(s.turn)*side*s.w*W)
            }
            for p in s.points {box=box.union(CGRect(x:p.x,y:p.y,width:0,height:0).insetBy(dx:-s.w*W*1.5-2,dy:-s.w*W*1.5-2))}
        }
        box=box.intersection(CGRect(x:0,y:0,width:self.W,height:H))
        guard !box.isNull else {return}
        let rows=Int(box.minY)..<min(H,Int(box.maxY.rounded(.up))),columns=Int(box.minX)..<min(self.W,Int(box.maxX.rounded(.up)))
        canvas.lay(made,1,mask:mask,rows:rows,columns:columns)
        for y in rows {(mask+y*self.W+columns.lowerBound).update(repeating:0,count:columns.count)}
    }
    private func prime() {
        let from=Self.tone(story.primed?.first ?? "#a49b8b"),to=Self.tone(story.primed?.last ?? "#8b8273"),long=Double(W*W+H*H)
        var random=Chance(seed:7)
        let grain:[Double]=(0..<128*128).map { i in
            let weave=sin(Double(i%128)*1.57)+sin(Double(i/128)*1.57)
            return 128+weave*16+(random.next()-0.5)*30
        }
        for y in 0..<H {
            for x in 0..<W {
                let t=Double(x*W+y*H)/long,g=grain[(y%128)*128+x%128],o=4*(y*W+x)
                for j in 0..<3 {draft.data[o+j]=UInt8(Self.mix(Self.mix(from[j],to[j],t),g,26.0/255))}
                draft.data[o+3]=255
            }
        }
    }
    /// Works out the states before step k.
    private func prepare(_ k:Int) {
        while states.count<=k {
            let at=states.count
            if at==0 {prime()} else {
                let step=story.steps[at-1]
                for layer in step.layers {
                    if layer.part=="lines" {_=outline(on:draft,upTo:Double(story.outline.count))}
                    else if let made=target(layer.part,layer.look) {draft.lay(made,1)}
                }
                if step.paint=="age" {draft.lay(work,1)}
            }
            guard let kept=Pixels(W,H) else {return}
            kept.take(draft)
            states.append(kept)
        }
    }
    private func enter(_ k:Int,_ whole:Bool) {
        prepare(k)
        step=k;shown=0
        var from=0.0
        layers=story.steps[k].layers.enumerated().map { i,l in
            let layer=Laid(l,from:from,made:l.part=="lines" ? nil:target(l.part,l.look))
            from+=l.share
            // A chapter that shows its end at once needs no strokes.
            if l.part != "lines",!whole {layer.strokes=strokes(l.part,l.r,k*31+i)}
            return layer
        }
        if states.indices.contains(k) {canvas.take(states[k])}
    }
    private func bring(_ k:Int,_ p:Double)->Tip? {
        if k != step || p<shown {enter(k,p>=1)}
        shown=p
        if story.steps[k].paint=="age" {
            canvas.take(states[k]);canvas.lay(work,p)
            return nil
        }
        if story.steps[k].paint=="signature" {
            let s=story.sign ?? [0.08,0.062,0.05]
            return p>0.08 && p<0.5 ? Tip(x:s[0]+(p-0.08)/0.42*s[2],y:s[1],turn:sin(p*160)*1.5,r:0.004):nil
        }
        var tip:Tip?
        for layer in layers where p>layer.from && !layer.over {
            let q=min(1,max(0,(p-layer.from)/layer.share+1e-9))
            guard let made=layer.made else {
                canvas.take(states[k])
                tip=outline(on:canvas,upTo:q*Double(story.outline.count))
                layer.over=q==1
                continue
            }
            if q<1 {
                let count=Int((min(1,q/0.9)*Double(layer.strokes.count)).rounded(.up))
                if count>layer.next {lay(layer.strokes[layer.next..<count],made);layer.next=count}
                if !layer.strokes.isEmpty {
                    let last=layer.strokes[max(0,layer.next-1)]
                    tip=Tip(x:last.hand.0,y:last.hand.1,turn:last.turn,r:layer.r)
                }
            }
            // At the end the gaps between the strokes close.
            if q>0.88 {canvas.lay(made,q==1 ? 1:0.07)}
            layer.over=q==1
        }
        return p<1 ? tip:nil
    }
    /// Brings the picture to share p of step k. Returns the picture for the graphics card and where the brush is.
    func to(_ k:Int,_ p:Double) async->Made {
        await withCheckedContinuation { done in
            queue.async { [self] in
                let tip=bring(k,p)
                guard !textures.isEmpty else {return done.resume(returning:Made(picture:nil,tip:tip))}
                turn=(turn+1)%textures.count
                let texture=textures[turn]
                canvas.fill(texture)
                if let command=gpu?.makeCommandBuffer(),let blit=command.makeBlitCommandEncoder() {
                    blit.generateMipmaps(for:texture)
                    blit.endEncoding()
                    command.commit()
                    command.waitUntilCompleted()
                }
                done.resume(returning:Made(picture:texture,tip:tip))
            }
        }
    }
    /// While someone reads, the next chapter is worked out.
    func ahead(_ k:Int) {
        queue.async { [self] in if story.steps.indices.contains(k) {prepare(k)} }
    }
}
