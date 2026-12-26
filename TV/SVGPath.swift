import CoreGraphics

extension CGPath {
    /// The path of an SVG element: lines, curves and arcs of circles. The ships drawn in detail and the running engines use it.
    static func svg(_ d:String)->CGPath {
        let path=CGMutablePath(),bytes=Array(d.utf8)
        var i=0,command:UInt8=0,control:CGPoint?
        func number()->Double? {
            while i<bytes.count,bytes[i]==32 || bytes[i]==44 || bytes[i]==10 {i+=1}
            let from=i
            var dot=false
            while i<bytes.count,bytes[i]==45 && i==from || bytes[i]==46 && !dot || (48...57).contains(bytes[i]) {
                if bytes[i]==46 {dot=true}
                i+=1
            }
            return i>from ? Double(String(decoding:bytes[from..<i],as:UTF8.self)):nil
        }
        while i<bytes.count {
            if bytes[i]>=65 {command=bytes[i];i+=1}
            // Small letters count from the last place.
            let near=command>=97,last=path.isEmpty ? .zero:path.currentPoint
            func point()->CGPoint? {
                guard let x=number(),let y=number() else {return nil}
                return near ? CGPoint(x:last.x+x,y:last.y+y):CGPoint(x:x,y:y)
            }
            let before=control
            control=nil
            switch command & 0xdf {
            case UInt8(ascii:"M"):
                guard let p=point() else {return path}
                path.move(to:p);command=near ? UInt8(ascii:"l"):UInt8(ascii:"L")
            case UInt8(ascii:"L"):
                guard let p=point() else {return path}
                path.addLine(to:p)
            case UInt8(ascii:"H"):
                guard let x=number() else {return path}
                path.addLine(to:CGPoint(x:near ? last.x+x:x,y:last.y))
            case UInt8(ascii:"V"):
                guard let y=number() else {return path}
                path.addLine(to:CGPoint(x:last.x,y:near ? last.y+y:y))
            case UInt8(ascii:"C"):
                guard let a=point(),let b=point(),let p=point() else {return path}
                path.addCurve(to:p,control1:a,control2:b)
            case UInt8(ascii:"Q"):
                guard let c=point(),let p=point() else {return path}
                path.addQuadCurve(to:p,control:c);control=c
            case UInt8(ascii:"T"):
                guard let p=point() else {return path}
                let c=before.map { CGPoint(x:2*last.x-$0.x,y:2*last.y-$0.y) } ?? last
                path.addQuadCurve(to:p,control:c);control=c
            case UInt8(ascii:"A"):
                guard let r=number(),number() != nil,number() != nil,let large=number(),let sweep=number(),let p=point() else {return path}
                let q=last,x=(q.x-p.x)/2,y=(q.y-p.y)/2,half=x*x+y*y
                guard half>0 else {continue}
                let k=(large==sweep ? -1.0:1.0)*max(0,r*r/half-1).squareRoot(),c=CGPoint(x:(q.x+p.x)/2+k*y,y:(q.y+p.y)/2-k*x)
                path.addArc(center:c,radius:max(r,half.squareRoot()),startAngle:atan2(q.y-c.y,q.x-c.x),endAngle:atan2(p.y-c.y,p.x-c.x),clockwise:sweep==0)
            case UInt8(ascii:"Z"): path.closeSubpath();command=0
            default:
                assert(command==0,"The path has an unknown letter: "+d.prefix(80))
                i+=1
            }
        }
        return path
    }
}
