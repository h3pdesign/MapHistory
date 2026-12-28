import SwiftUI

struct EventKind: Identifiable {
    let id,icon: String
    let name: [String]
    let color: Color
    static let all=[
        EventKind(id:"b",icon:"flag.fill",name:["Battles","Schlachten"],color:Color(hex:"#bb3826")),
        EventKind(id:"w",icon:"sailboat.fill",name:["Naval battles","Seeschlachten"],color:Color(hex:"#1f3a73")),
        EventKind(id:"s",icon:"water.waves",name:["Shipwrecks","Schiffswracks"],color:Color(hex:"#0a7886")),
        EventKind(id:"e",icon:"hammer.fill",name:["Archaeological sites","Archäologische Stätten"],color:Color(hex:"#7a5230")),
        EventKind(id:"p",icon:"building.columns.fill",name:["Politics","Politik"],color:Color(hex:"#6f4aaa")),
        EventKind(id:"n",icon:"leaf.fill",name:["Nature","Natur"],color:Color(hex:"#18795c")),
        EventKind(id:"i",icon:"lightbulb.fill",name:["Inventions & science","Erfindungen & Wissen"],color:Color(hex:"#1166af")),
        EventKind(id:"d",icon:"star.fill",name:["Births","Geburten"],color:Color(hex:"#ba5074")),
        EventKind(id:"l",icon:"person.fill",name:["Lives","Lebenswege"],color:Color(hex:"#994c17")),
        EventKind(id:"c",icon:"paintpalette.fill",name:["Culture","Kultur"],color:Color(hex:"#997216")),
        EventKind(id:"x",icon:"safari.fill",name:["Expeditions","Expeditionen"],color:Color(hex:"#3b5d78"))]
    static func named(_ id:String)->EventKind {all.first { $0.id==id } ?? all[0]}
}

/// Long spans give recent centuries more room. Short spans are linear. Port of src/historyIndex.js.
struct TimeScale {
    let low,high:Int
    let width:Double
    private let long:Bool
    private let a,b:Double
    init(_ low:Int,_ high:Int,width:Double) {
        self.low=low;self.high=max(high,low+1);self.width=width
        long=self.high-low>2500
        let end=Double(self.high)
        a=long ? -log(end+60-Double(low)):Double(low)
        b=long ? -log(60):end
    }
    func callAsFunction(_ year:Int)->Double {
        let y=Double(min(high,max(low,year)))
        return ((long ? -log(Double(high)+60-y):y)-a)/(b-a)*width
    }
    func invert(_ x:Double)->Int {
        let u=a+(b-a)*x/width
        return max(low,min(high,Int((long ? Double(high)+60-exp(-u):u).rounded())))
    }
    func ticks(gap:Double=120)->[Int] {
        var years:[Int]=[]
        if high-low>2500 {
            years=[-9000,-6000,-4000,-3000,-2000,-1000,-1,500,1000,1500,1800,1900,2000]
        }else{
            let raw=Double(high-low)/8,base=pow(10,floor(log10(max(raw,1))))
            let step=max(1,Int([1,2,5,10].map { $0*base }.first { $0>=raw } ?? base))
            years=stride(from:Int((Double(low)/Double(step)).rounded(.up))*step,through:high,by:step).map { $0==0 ? 1:$0 }
        }
        var out:[Int]=[]
        for y in years where y>=low && y<=high && (out.isEmpty || self(y)-self(out.last!)>=gap) {out.append(y)}
        return out
    }
}

struct Cluster {
    let point:Position
    var items:[Event]

    /// Share of each topic, largest first, as parts of a full turn.
    var mix:[(color:Color,from:Double,to:Double)] {
        var counts:[String:Int]=[:],order:[String]=[]
        for e in items {if counts[e.category]==nil {order.append(e.category)};counts[e.category,default:0]+=1}
        var at=0
        return order.enumerated().sorted { (counts[$1.element]!,$0.offset)<(counts[$0.element]!,$1.offset) }.map { _,id in
            let from=at
            at+=counts[id]!
            return (EventKind.named(id).color,Double(from)/Double(items.count),Double(at)/Double(items.count))
        }
    }
    /// Middle of the group on the sphere and the angle from there to its farthest event.
    var spread:(point:Position,angle:Double) {
        let vectors=items.map(\.position.vector),sum=vectors.reduce(.zero,+),length=max(1e-9,(sum*sum).sum().squareRoot()),m=sum/length
        let far=vectors.map { v in let d=v-m;return (d*d).sum().squareRoot() }.max() ?? 0
        return (Position(x:atan2(m.y,m.x)*180/Double.pi,y:asin(max(-1,min(1,m.z)))*180/Double.pi),2*asin(min(1,far/2)))
    }
}

/// Group events on the sphere, most important first, so that no two groups lie closer than the angle.
func cluster(_ ranked:[Event],angle:Double)->[Cluster] {
    let size=2*sin(min(angle,Double.pi)/2)
    var cells:[SIMD3<Int>:[Int]]=[:],groups:[Cluster]=[],centres:[SIMD3<Double>]=[]
    for event in ranked {
        let v=event.position.vector,key=SIMD3(Int((v.x+1)/size),Int((v.y+1)/size),Int((v.z+1)/size))
        var best:Int?,near=size*size
        for a in -1...1 {for b in -1...1 {for c in -1...1 {
            for g in cells[key &+ SIMD3(a,b,c)] ?? [] {
                let d=centres[g]-v,gap=(d*d).sum()
                if gap<near {near=gap;best=g}
            }
        }}}
        if let best {groups[best].items.append(event);continue}
        cells[key,default:[]].append(groups.count)
        groups.append(Cluster(point:event.position,items:[event]))
        centres.append(v)
    }
    return groups
}

/// One lane for each category within the visible years.
struct EraLanes: View {
    let ranked:[Event]
    let span:(Int,Int)
    let selected:Int?
    /// Without the names of the topics the lanes may be low.
    var named=true
    let tr:Lang
    var body: some View {
        Canvas { ctx,size in
            let left=named ? 190.0:0,top=30.0,foot=26.0,kinds=EventKind.all
            let lane=(size.height-top-foot)/Double(kinds.count),x=TimeScale(span.0,span.1,width:size.width-left-8)
            func at(_ y:Int)->Double {left+4+x(y)}
            for (i,kind) in kinds.enumerated() {
                let y=top+Double(i)*lane
                ctx.fill(Path(CGRect(x:left,y:y,width:size.width-left,height:lane)),with:.color(Color(hex:i%2==0 ? "#eef2f0":"#f6f8f7")))
                if named {ctx.draw(Text(tr(kind.name)).font(.system(size:16,weight:.medium)).foregroundStyle(kind.color),at:CGPoint(x:0,y:y+lane/2),anchor:.leading)}
            }
            for y in ranked.isEmpty ? []:x.ticks() {
                ctx.fill(Path(CGRect(x:at(y),y:top,width:1,height:size.height-top-foot)),with:.color(.quiet.opacity(0.5)))
                let label=ctx.resolve(Text(tr.year(y)).font(.system(size:17)).foregroundStyle(Color.quiet)),half=label.measure(in:size).width/2
                ctx.draw(label,at:CGPoint(x:max(left+half,min(size.width-half,at(y))),y:size.height-10))
            }
            var seen=Set<Int>()
            for event in ranked {
                guard let i=kinds.firstIndex(where:{ $0.id==event.category }) else {continue}
                let px=at(event.year).rounded()
                guard seen.insert(i*100_000+Int(px)).inserted else {continue}
                let h=lane*[0.45,0.65,0.95][min(2,event.importance)]
                ctx.fill(Path(CGRect(x:px-1.5,y:top+Double(i)*lane+(lane-h)/2,width:3,height:h)),with:.color(kinds[i].color.opacity(event.importance==2 ? 1:0.6)))
            }
            // Name the most important events that fit without touching.
            let room=230.0
            var taken:[Double]=[]
            for event in ranked {
                if Double(taken.count)>=(size.width-left)/room {break}
                let start=max(0,min(size.width-left-room,x(event.year)-room/2))
                guard taken.allSatisfy({ abs($0-start)>=room }) else {continue}
                taken.append(start)
                var name=tr(event.title)
                if name.count>24 {name=name.prefix(23).trimmingCharacters(in:.whitespaces)+"…"}
                let color=EventKind.named(event.category).color
                ctx.draw(Text(name).font(.system(size:16,weight:.medium)).foregroundStyle(color),at:CGPoint(x:left+4+start+room/2,y:11))
                ctx.fill(Path(CGRect(x:at(event.year)-0.5,y:23,width:1.5,height:7)),with:.color(color))
            }
            if let selected {ctx.fill(Path(CGRect(x:at(selected)-1.5,y:top-5,width:3,height:size.height-top-foot+10)),with:.color(Color(hex:"#b77500")))}
        }.accessibilityHidden(true)
    }
}

/// Every matching event, with the visible years marked.
struct EraOverview: View {
    let scope:[Event]
    let extent,span:(Int,Int)
    var body: some View {
        Canvas { ctx,size in
            guard !scope.isEmpty else {return}
            let x=TimeScale(extent.0,extent.1,width:size.width),step=8.0,count=Int((size.width/step).rounded(.up))
            var all=[Int](repeating:0,count:count),major=all
            for e in scope {
                let i=min(count-1,Int(x(e.year)/step))
                all[i]+=1
                if e.importance==2 {major[i]+=1}
            }
            let top=Double(all.max() ?? 1)
            for (values,color) in [(all,Color(hex:"#a5c4ba")),(major,Color.accent)] {
                for (i,n) in values.enumerated() where n>0 {
                    let h=2+(size.height-4)*sqrt(Double(n)/top)
                    ctx.fill(Path(CGRect(x:Double(i)*step,y:size.height-h,width:step-1.5,height:h)),with:.color(color))
                }
            }
            let a=x(span.0),b=x(span.1)
            for rect in [CGRect(x:0,y:0,width:a,height:size.height),CGRect(x:b,y:0,width:size.width-b,height:size.height)] {
                ctx.fill(Path(rect),with:.color(.white.opacity(0.72)))
            }
            ctx.stroke(Path(CGRect(x:max(1,a),y:1,width:max(3,min(size.width-1,b)-max(1,a)),height:size.height-2)),with:.color(.accent),lineWidth:2)
        }.accessibilityHidden(true)
    }
}
