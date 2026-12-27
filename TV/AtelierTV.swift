import simd
import SwiftUI

/// The artist at work: the chapters, where the view is and where the brush is. Port of src/atelier.js and src/studio.js.
@MainActor @Observable final class AtelierModel {
    typealias Point=SIMD2<Double>
    let story:Atelier
    private(set) var step=0
    private(set) var playing=false
    /// Counts the pictures, so that the stage follows.
    private(set) var frame=0
    private(set) var ready=false
    /// Middle and scale of the map.
    private(set) var place:[Double]?
    @ObservationIgnored private(set) var shot=StudioShot()
    /// For Vermeer: the cut of the studio that shows, in its own units, and the tip of the brush.
    @ObservationIgnored private(set) var room=CGRect.zero
    @ObservationIgnored private(set) var spot=Point.zero
    @ObservationIgnored private(set) var tip:EaselPicture.Tip?
    @ObservationIgnored private(set) var near=1.0
    @ObservationIgnored private(set) var clock=0.0
    /// How well the brush can be seen from close by.
    @ObservationIgnored private(set) var seen=0.0
    @ObservationIgnored var stage=CGSize(width:1240,height:900)
    @ObservationIgnored var sheet=CGSize(width:600,height:400)
    var german=false
    @ObservationIgnored private var time=0.0
    @ObservationIgnored private var painting:EaselPicture?
    @ObservationIgnored private var busy=false
    @ObservationIgnored private var begun:(corners:[Point],close:Double,view:[Double],place:[Double]?,at:Double)?
    @ObservationIgnored private var view:[Double]=[0,0,1]
    @ObservationIgnored private var asked:(Int,Double)?
    private var still:Bool {UIAccessibility.isReduceMotionEnabled}

    init(_ story:Atelier) {
        self.story=story
        #if DEBUG
        step=min(story.steps.count-1,max(0,UserDefaults.standard.integer(forKey:"step")))
        #endif
        if let hand=story.scene.hand {spot=Point(hand.grip[0]+38,hand.grip[1]-62)}
        view=target(step)
    }
    func load() async {
        guard painting==nil else {return}
        let story=story
        painting=await Task.detached { EaselPicture(story,MTLCreateSystemDefaultDevice()) }.value
        guard painting != nil else {return}
        ready=true
        playing = !still
        #if DEBUG
        // A share of a chapter to look at.
        if let share=UserDefaults.standard.string(forKey:"share").flatMap(Double.init) {playing=false;time=length(step)*(share*0.8+0.07);frame+=1;return}
        #endif
        go(step)
    }
    /// Seconds a chapter lasts, so that it can be read.
    private func length(_ i:Int)->Double {
        let s=story.steps[i],n=german ? 1:0
        return max(9,3+0.06*Double(s.title[n].count+s.text[n].count+s.easel[n].count+(s.detail?[n].count ?? 0)))
    }
    var share:Double {min(1,time/length(step))}
    func go(_ i:Int) {
        let next=min(story.steps.count-1,max(0,i))
        begun=shot.corners.isEmpty ? nil:(shot.corners,shot.close,view,place,clock)
        step=next
        // Someone who only leafs through sees each finished state at once.
        time=playing ? 0:length(next)
        painting?.ahead(next+1)
        frame+=1
    }
    func play(_ on:Bool) {
        guard ready else {return}
        playing=on
        if on,time>=length(step) {
            if step==story.steps.count-1 {return go(0)}
            time=0
        }
        frame+=1
    }
    func stop() {playing=false}

    private func target(_ i:Int)->[Double] {
        let s=story.steps[i]
        return s.cut ?? (s.place=="easel" ? story.scene.easel:story.scene.room) ?? [0.5,0.5,1]
    }
    /// The cut of the studio in its own units for a middle and width.
    private func cut(_ v:[Double])->CGRect {
        let (w,h)=(stage.width,stage.height),size=story.scene.size,scale=max(min(w,h*1.02)/v[2],w/size[0],h/size[1])
        return CGRect(x:min(size[0]-w/scale,max(0,v[0]-w/scale/2)),y:min(size[1]-h/scale,max(0,v[1]-h/scale/2)),width:w/scale,height:h/scale)
    }
    private func corners(_ cut:CGRect)->[Point] {
        let c=story.scene.canvas ?? [0,0,1,1],quad=story.scene.quad ?? [[c[0],c[1]],[c[0]+c[2],c[1]],[c[0]+c[2],c[1]+c[3]],[c[0],c[1]+c[3]]],scale=stage.width/cut.width
        return quad.map { Point(($0[0]-cut.minX)*scale,($0[1]-cut.minY)*scale) }
    }
    /// The corners of the painting on the stage for a chapter.
    private func aim(_ i:Int)->(corners:[Point],close:Double) {
        let v=target(i)
        guard story.scene.quad != nil,story.steps[i].place==nil,let painting else {return (corners(cut(v)),0)}
        let (w,h)=(stage.width,stage.height),W=min(w,h*1.35)/v[2],H=W*Double(painting.H)/Double(painting.W)
        let left=W<w ? (w-W)/2:min(0,max(w-W,w/2-v[0]*W)),top=H<h ? (h-H)/2:min(0,max(h-H,h/2-v[1]*H))
        return ([Point(left,top),Point(left+W,top),Point(left+W,top+H),Point(left,top+H)],1)
    }
    private static func length(_ c:[Point])->Double {(simd_distance(c[0],c[1])+simd_distance(c[1],c[2])+simd_distance(c[2],c[3]))/3}
    private static func mix(_ a:Double,_ b:Double,_ f:Double)->Double {a+(b-a)*f}

    func tick(_ dt:Double) {
        guard ready,stage.width>0 else {return}
        clock+=dt
        let whole=length(step)
        if playing {
            time+=dt
            if time>=whole {
                if step<story.steps.count-1 {return go(step+1)}
                time=whole;playing=false
            }
        }
        let part=min(1,max(0,(time/whole-0.07)/0.8)),share=still ? 1:part
        if !busy,asked?.0 != step || asked?.1 != share,let painting {
            busy=true
            let k=step
            asked=(k,share)
            Task {
                let made=await painting.to(k,share)
                shot.picture=made.picture;tip=made.tip
                busy=false
                frame+=1
            }
        }
        var f=begun != nil && !still ? min(1,max(0,(clock-(begun?.at ?? 0))/2.2)):1
        f=f*f*(3-2*f)
        // The map draws back before it goes far away, so that the way there can be followed.
        let goal=Self.place(story.steps[step],sheet)
        if let a=begun?.place,f<1 {
            let far=hypot(a[0]-goal[0],a[1]-goal[1]),low=min(a[2],goal[2],220/max(0.01,far))
            place=[Self.mix(a[0],goal[0],f),Self.mix(a[1],goal[1],f),exp(Self.mix(log(a[2]),log(goal[2]),f)+min(0,log(low/min(a[2],goal[2])))*sin(f*Double.pi))]
        }else if place != goal {place=goal}
        let flat=story.scene.quad==nil,end=aim(step)
        shot.corners=end.corners;shot.close=end.close
        if flat {
            view=target(step)
            if let from=begun?.view {view=zip(from,view).map { Self.mix($0,$1,f) }}
            room=cut(view)
            shot.corners=corners(room)
        }else if let from=begun,f<1 {
            let r=Self.length(end.corners)/Self.length(from.corners),g=abs(r-1)<0.01 ? f:(pow(r,f)-1)/(r-1)
            shot.corners=zip(from.corners,end.corners).map { $0+($1-$0)*g }
            shot.close=Self.mix(from.close,end.close,f)
        }
        if f>=1 {begun=nil}
        let rest=flat ? hand(dt):arm(dt,f)
        if playing || begun != nil || busy || !rest || tip != nil {frame+=1}
    }
    private func follow(_ k:Double,_ dt:Double)->Double {still ? 1:1-pow(1-k,dt*60)}
    /// The arm in the picture of the studio follows the brush as far as it reaches. From close by there is only the brush.
    private func arm(_ dt:Double,_ f:Double)->Bool {
        var rest=true
        if let arm=story.scene.arm,let quad=story.scene.quad {
            let end=Point(arm.points[2][0],arm.points[2][1])
            var want=Point.zero
            if let tip {
                let to=Perspective.applied(Perspective.toCorners(quad.map { Point($0[0],$0[1]) }),Point(tip.x,tip.y))-end,d=max(1,simd_length(to)),swing=still ? 0:sin(clock*1000/60)*arm.reach*0.05
                want=to*min(1,arm.reach/d)+Point(cos(tip.turn),sin(tip.turn))*swing
            }
            shot.move+=(want-shot.move)*follow(tip != nil ? 0.2:0.05,dt)
            rest=tip != nil || simd_length(shot.move)<0.4
        }
        let shown=tip==nil ? 0:min(1,max(0,shot.close*2-1))
        seen=still ? shown:min(max(shown,seen),max(0,seen+(shown>seen ? 5:-4)*dt))
        if let tip {
            let at=Perspective.applied(Perspective.toCorners(shot.corners),Point(tip.x,tip.y)),size=Self.length(shot.corners)*tip.r,swing=still ? 0:sin(clock*1000/55)*min(12,size*1.2)
            let next=at+Point(cos(tip.turn),sin(tip.turn))*swing
            spot=seen<0.05 || f<1 ? next:spot+(next-spot)*follow(0.35,dt)
        }
        return rest && seen==shown
    }
    /// Vermeer's hand, in the units of his studio. Between two pieces of work the arm sinks, so that the picture is free.
    private func hand(_ dt:Double)->Bool {
        guard let hand=story.scene.hand,let c=story.scene.canvas else {return true}
        let idle=step>0 ? Point(hand.down[0]+30,hand.down[1]-52):Point(hand.grip[0]+30,hand.grip[1]-52)
        var goal=tip.map { Point(c[0]+$0.x*c[2],c[1]+$0.y*c[3]) } ?? idle
        if let tip {goal+=Point(cos(tip.turn),sin(tip.turn))*(still ? 0:sin(clock*1000/55)*min(9,tip.r*c[2]*1.3))}
        spot+=(goal-spot)*follow(tip != nil ? 0.3:0.06,dt)
        near=still ? (room.width>455 ? 1:0):min(1,max(0,near+(room.width>455 ? 3:-3)*dt))
        return (near==0 || near==1) && simd_distance(spot,idle)<1
    }

    // The map beside the easel, in Mercator's projection.


    /// The middle and scale that show all places of a chapter, or the given ones.
    private static func place(_ s:Atelier.Step,_ size:CGSize)->[Double] {
        let (w,h)=(size.width,size.height),k=min(2,max(0.75,min(w,h*1.3)/350))
        if let map=s.map {return [map[0],map[1],map[2]*k]}
        let xs=s.spots.map { $0.at[0] },ys=s.spots.map { stretched($0.at[1]) },(a,b,c,d)=(xs.min() ?? 0,xs.max() ?? 0,ys.min() ?? 0,ys.max() ?? 0)
        let low=stretched(-49),high=stretched(75)
        let scale=max(w/255,h/(high-low),min(max(w*0.5,w-240)/max(b-a,1e-6),max(h*0.42,h-160)/max(d-c,1e-6),s.near*k))
        return [min(130-w/2/scale,max(w/2/scale-130,(a+b)/2)),lying(min(high-h/2/scale,max(low+h/2/scale,(c+d)/2+8/scale))),scale]
    }
}

/// Pictures of the land for the map, stretched to Mercator's projection. scripts/atelier.py paints them.
private struct LandSheet: Sendable {
    let west,south,east,north,from:Double
    let image:CGImage
    private static let bounds:[String:[Double]]=["world":[-130,-50,130,76,0],"europe":[-12,34,42,61,13],"holland":[2.6,51.1,6.6,53.5,70]]
    static func read(_ name:String)->LandSheet? {
        guard let b=bounds[name],let image=Atelier.picture("art/atelier/"+name+".webp"),let plain=Pixels(image.width,image.height,image) else {return nil}
        let top=AtelierModel.stretched(b[3]),low=AtelierModel.stretched(b[1]),high=Int(Double(image.width)*(top-low)/(b[2]-b[0]))
        guard let out=Pixels(image.width,high) else {return nil}
        for y in 0..<high {
            let lat=AtelierModel.lying(top-(Double(y)+0.5)/Double(high)*(top-low)),at=max(0,min(Double(plain.h-1),(b[3]-lat)/(b[3]-b[1])*Double(plain.h)-0.5)),row=Int(at),f=at-Double(row),next=min(plain.h-1,row+1)
            for i in 0..<4*plain.w {out.data[y*4*plain.w+i]=UInt8(Double(plain.data[row*4*plain.w+i])*(1-f)+Double(plain.data[next*4*plain.w+i])*f)}
        }
        return out.context.makeImage().map { LandSheet(west:b[0],south:low,east:b[2],north:top,from:b[4],image:$0) }
    }
}
extension AtelierModel {
    nonisolated static func stretched(_ lat:Double)->Double {log(tan(Double.pi/4+lat*Double.pi/360))*180/Double.pi}
    nonisolated static func lying(_ y:Double)->Double {atan(exp(y*Double.pi/180))*360/Double.pi-90}
}

struct AtelierPage: View {
    let story:Atelier
    let tr:Lang
    let close:()->Void
    @State private var model:AtelierModel
    @State private var land:[LandSheet]=[]
    @FocusState private var play:Bool
    init(story:Atelier,tr:Lang,close:@escaping ()->Void) {
        self.story=story;self.tr=tr;self.close=close
        _model=State(initialValue:AtelierModel(story))
    }
    var body: some View {
        let step=story.steps[model.step]
        HStack(spacing:0) {
            VStack(spacing:0) {
                stage
                caption(step)
            }.background(Color(hex:"#171310"))
            VStack(alignment:.leading,spacing:14) {
                VStack(alignment:.leading,spacing:2) {
                    Text(tr(story.title)).font(.system(size:26,weight:.semibold)).lineLimit(1).minimumScaleFactor(0.7).accessibilityIdentifier("atelier")
                    Text(tr(story.artist)).font(.small).foregroundStyle(Color.quiet)
                }
                VStack(alignment:.leading,spacing:8) {
                    Text(tr(step.year)).font(.caption24).foregroundStyle(Color.accent)
                    Text(tr(step.title)).font(.story(40)).fixedSize(horizontal:false,vertical:true).accessibilityIdentifier("chapter")
                    Text(tr(step.text)).font(.system(size:26)).lineSpacing(5).fixedSize(horizontal:false,vertical:true)
                    if let detail=step.detail {
                        VStack(alignment:.leading,spacing:3) {
                            Text(tr(model.step==0 ? ["The painting","Das Bild"]:["Good to know","Gut zu wissen"])).font(.system(size:20,weight:.semibold)).foregroundStyle(Color.accent)
                            Text(tr(detail)).font(.system(size:22)).lineSpacing(3).fixedSize(horizontal:false,vertical:true).accessibilityIdentifier("chapterDetail")
                        }.padding(.top,6)
                    }
                }.padding(.top,10)
                map(step).frame(minHeight:150,maxHeight:.infinity)
                if let note=step.origin==true ? ["The lines show where the material came from, not its route.","Die Linien zeigen die Herkunft des Materials, nicht seinen Weg."]:step.note {
                    Text(tr(note)).font(.system(size:19)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)
                }
                bar
            }
            .padding(.leading,44).padding(.trailing,70).padding(.vertical,46).frame(width:700)
        }
        .foregroundStyle(Color.ink).background(Color(hex:"#fdfbf6"))
        .defaultFocus($play,true)
        .onAppear {play=true;model.german=tr.de}
        .onFrame(full:false,turns:false) { dt,_ in model.tick(dt) }
        .onPlayPauseCommand {model.play(!model.playing)}
        .onChange(of:model.playing,initial:true) {UIApplication.shared.isIdleTimerDisabled=model.playing}
        .onDisappear {model.stop();UIApplication.shared.isIdleTimerDisabled=false}
        .task {
            let names=["world","europe"]+(story.maps ?? [])
            land=await Task.detached { names.compactMap(LandSheet.read) }.value
            await model.load()
        }
    }
    private var bar:some View {
        VStack(alignment:.leading,spacing:16) {
            HStack(spacing:6) {
                ForEach(story.steps.indices,id:\.self) { i in
                    Capsule().fill(Color.hairline).frame(height:7).overlay(alignment:.leading) {
                        GeometryReader { room in Capsule().fill(Color.accent).frame(width:room.size.width*(i<model.step ? 1:i>model.step ? 0:model.frame>=0 ? model.share:0)) }
                    }
                }
            }.accessibilityHidden(true)
            HStack(spacing:14) {
                IconButton(title:tr("Previous","Zurück"),icon:"chevron.left") {model.go(model.step-1)}.disabled(model.step==0)
                Button {model.play(!model.playing)} label: {Image(systemName:model.playing ? "pause.fill":"play.fill").frame(width:44)}
                    .buttonStyle(.tv(.prominent)).focused($play).accessibilityLabel(model.playing ? tr("Pause","Anhalten"):tr("Play","Abspielen")).accessibilityIdentifier("playAtelier")
                IconButton(title:tr("Next","Weiter"),icon:"chevron.right") {model.go(model.step+1)}.disabled(model.step==story.steps.count-1).accessibilityIdentifier("nextChapter")
                Text("\(model.step+1) / \(story.steps.count)").font(.small).monospacedDigit().foregroundStyle(Color.quiet).padding(.leading,6)
                Spacer()
                IconButton(title:tr("Close","Schließen"),icon:"xmark",action:close)
            }.focusSection()
        }
    }
    private func caption(_ step:Atelier.Step)->some View {
        HStack(spacing:30) {
            Text(tr(step.easel)).font(.system(size:25)).frame(maxWidth:.infinity,alignment:.leading)
            HStack(spacing:20) {
                ForEach(step.colours,id:\.name) { c in
                    HStack(spacing:10) {
                        Circle().fill(Color(hex:c.tone)).frame(width:24,height:24).overlay {Circle().strokeBorder(.white.opacity(0.5),lineWidth:1.5)}
                        Text(tr(c.name)).font(.system(size:21))
                    }
                }
            }.fixedSize()
        }.foregroundStyle(Color(hex:"#f3ecdf")).padding(.leading,90).padding(.trailing,40).frame(height:130)
    }

    private var stage:some View {
        GeometryReader { room in
            // Named in the drawing, so that it follows each picture.
            let frame=model.frame
            ZStack {
                StudioView(scene:story.scene,folder:story.folder,shot:model.shot)
                if story.scene.quad==nil {VermeerArm(story:story,model:model,frame:frame)}
                else if model.seen>0.01 {
                    Canvas { ctx,size in
                        _=frame
                        ctx.opacity=model.seen
                        let c=model.shot.corners,long=c.count==4 ? (simd_distance(c[0],c[1])+simd_distance(c[1],c[2])+simd_distance(c[2],c[3]))/3:0,small=min(size.width,size.height)
                        let thick=min(small*0.03,max(4,long*(model.tip?.r ?? 0.01)*1.6))
                        if story.chalk==true {Brush.stick(&ctx,model.spot,max(thick,small*0.014),small*0.2)} else {Brush.draw(&ctx,model.spot,thick,small*0.62)}
                    }
                }
                if !model.ready {ProgressView().tint(.white)}
            }
            .onChange(of:room.size,initial:true) {model.stage=room.size}
        }
        .clipped()
        .accessibilityElement().accessibilityLabel(tr(story.steps[model.step].easel)).accessibilityIdentifier("easel")
    }

    private func map(_ step:Atelier.Step)->some View {
        GeometryReader { room in
            let place=model.place,share=model.frame>=0 ? model.share:0
            Canvas { ctx,size in
                guard let place else {return}
                LandMap(story:story,step:step,place:place,share:min(1,max(0,share*4-0.6)),tr:tr).draw(&ctx,size,land)
            }
            .background(Color(hex:"#a8becb")).clipShape(RoundedRectangle(cornerRadius:16))
            .onChange(of:room.size,initial:true) {model.sheet=room.size}
        }
        .accessibilityElement().accessibilityLabel(tr("Map: ","Karte: ")+step.spots.map { tr($0.name) }.joined(separator:", "))
    }
}

private struct LandMap {
    let story:Atelier
    let step:Atelier.Step
    let place:[Double]
    let share:Double
    let tr:Lang
    func draw(_ ctx:inout GraphicsContext,_ size:CGSize,_ land:[LandSheet]) {
        let scale=place[2],middle=AtelierModel.stretched(place[1]),(w,h)=(size.width,size.height)
        func X(_ lon:Double)->Double {w/2+(lon-place[0])*scale}
        func Y(_ lat:Double)->Double {h/2-(AtelierModel.stretched(lat)-middle)*scale}
        func frame(_ s:LandSheet)->CGRect {CGRect(x:X(s.west),y:h/2-(s.north-middle)*scale,width:(s.east-s.west)*scale,height:(s.north-s.south)*scale)}
        func shown(_ s:LandSheet)->Double {s.from==0 ? 1:min(1,max(0,(scale-s.from)/s.from))}
        let all=CGRect(origin:.zero,size:size)
        // A finer sheet that fills the map covers those below it.
        let first=land.lastIndex { shown($0)==1 && frame($0).contains(all) } ?? 0
        for s in land.dropFirst(first) where shown(s)>0 {
            var c=ctx
            c.opacity=shown(s)
            c.draw(Image(decorative:s.image,scale:1).interpolation(.high),in:frame(s))
        }
        let red=Color(hex:"#9c3f2b"),paper=Color(hex:"#fffaf0")
        for line in step.lines ?? [] {
            let a=line[0],b=line[1],x=X(a[0]),y=Y(a[1]),u=X(b[0]),v=Y(b[1]),bend=step.origin==true ? 0.16:0.1
            let cx=(x+u)/2+(v-y)*bend*(u<x ? 1:-1),cy=(y+v)/2-abs(u-x)*bend
            var path=Path()
            path.move(to:CGPoint(x:x,y:y))
            for k in stride(from:1.0,through:40*share,by:1) {
                let f=k/40,g=1-f
                path.addLine(to:CGPoint(x:g*g*x+2*f*g*cx+f*f*u,y:g*g*y+2*f*g*cy+f*f*v))
            }
            ctx.stroke(path,with:.color(paper.opacity(0.8)),style:StrokeStyle(lineWidth:8,lineCap:.round))
            ctx.stroke(path,with:.color(red),style:StrokeStyle(lineWidth:3.5,lineCap:.round,dash:step.origin==true ? [10,8]:[]))
        }
        var taken=step.spots.map { CGRect(x:X($0.at[0])-10,y:Y($0.at[1])-10,width:20,height:20) }
        func dot(_ x:Double,_ y:Double,_ r:Double,_ colour:Color) {
            let shape=Path(ellipseIn:CGRect(x:x-r,y:y-r,width:2*r,height:2*r))
            ctx.fill(shape,with:.color(colour));ctx.stroke(shape,with:.color(paper),lineWidth:2.5)
        }
        func label(_ x:Double,_ y:Double,_ text:String,_ font:Font,_ colour:Color)->Bool {
            let words=ctx.resolve(Text(text).font(font).foregroundStyle(colour)),halo=ctx.resolve(Text(text).font(font).foregroundStyle(paper)),s=words.measure(in:CGSize(width:900,height:100))
            for p in [CGPoint(x:x+14,y:y-s.height/2),CGPoint(x:x-14-s.width,y:y-s.height/2),CGPoint(x:x-s.width/2,y:y-s.height-10),CGPoint(x:x-s.width/2,y:y+10)] {
                let box=CGRect(origin:p,size:s)
                guard all.insetBy(dx:6,dy:4).contains(box),!taken.contains(where:{ $0.intersects(box) }) else {continue}
                taken.append(box)
                for (dx,dy) in [(-2.0,0.0),(2,0),(0,-2),(0,2),(-1.5,-1.5),(1.5,1.5),(-1.5,1.5),(1.5,-1.5)] {ctx.draw(halo,in:box.offsetBy(dx:dx,dy:dy))}
                ctx.draw(words,in:box)
                return true
            }
            return false
        }
        for s in step.spots {
            dot(X(s.at[0]),Y(s.at[1]),8,red)
            _=label(X(s.at[0]),Y(s.at[1]),tr(s.name),.custom("Georgia-Bold",size:23),Color(hex:"#2a2320"))
        }
        if scale>90 {
            for t in story.towns ?? [] where !step.spots.contains(where:{ hypot($0.at[0]-t.at[0],$0.at[1]-t.at[1])<0.03 }) {
                if label(X(t.at[0]),Y(t.at[1]),tr(t.name),.custom("Georgia",size:20),Color(hex:"#5c5148")) {dot(X(t.at[0]),Y(t.at[1]),4,Color(hex:"#5c5148"))}
            }
        }
    }
}

private enum Brush {
    typealias Point=SIMD2<Double>
    private static func shine(_ colours:[String],_ a:Point,_ b:Point)->GraphicsContext.Shading {
        .linearGradient(Gradient(colors:colours.map { Color(hex:$0) }),startPoint:CGPoint(x:a.x,y:a.y),endPoint:CGPoint(x:b.x,y:b.y))
    }
    static func path(_ points:[Point])->Path {
        var path=Path()
        path.addLines(points.map { CGPoint(x:$0.x,y:$0.y) })
        path.closeSubpath()
        return path
    }
    static func draw(_ ctx:inout GraphicsContext,_ p:Point,_ thick:Double,_ long:Double) {
        let u=Point(0.55,0.835),n=Point(-u.y,u.x),hair=thick*3.1,ferrule=hair+thick*3.4
        func piece(_ c:GraphicsContext,_ a:Double,_ b:Double,_ from:Double,_ to:Double,_ colours:[String]) {
            let m=p+u*((a+b)/2)
            c.fill(path([p+u*a+n*from,p+u*b+n*to,p+u*b-n*to,p+u*a-n*from]),with:shine(colours,m+n*from,m-n*from))
        }
        var dark=ctx
        dark.addFilter(.shadow(color:.black.opacity(0.6),radius:thick*1.3,x:thick*1.6,y:thick*1.3))
        piece(dark,ferrule,long,thick*0.62,thick*0.34,["#4a2a15","#a9703f","#7a4a26","#3a2010"])
        piece(ctx,hair,ferrule,thick*0.56,thick*0.64,["#6d6146","#e4d9b8","#a89a75","#5a4f38"])
        tuft(ctx,p,p+u*hair*1.05,p+u*hair*0.55,n*thick*0.56,n*thick*0.72,"#33241a")
    }
    static func tuft(_ ctx:GraphicsContext,_ p:Point,_ end:Point,_ belly:Point,_ s:Point,_ b:Point,_ colour:String) {
        var hair=Path()
        func at(_ q:Point)->CGPoint {CGPoint(x:q.x,y:q.y)}
        hair.move(to:at(p))
        hair.addQuadCurve(to:at(end+s),control:at(belly+b));hair.addLine(to:at(end-s))
        hair.addQuadCurve(to:at(p),control:at(belly-b))
        ctx.fill(hair,with:.color(Color(hex:colour)))
    }
    /// Pastel is drawn with a stick of chalk.
    static func stick(_ ctx:inout GraphicsContext,_ p:Point,_ thick:Double,_ long:Double) {
        ctx.translateBy(x:p.x,y:p.y);ctx.rotate(by:.radians(-0.58))
        ctx.addFilter(.shadow(color:.black.opacity(0.6),radius:thick,x:thick,y:thick))
        ctx.fill(path([Point(-thick*0.5,0),Point(thick*0.6,-thick*0.3),Point(thick,thick*0.8),Point(thick,long),Point(-thick,long),Point(-thick,thick*0.6)]),
                 with:shine(["#8b5a48","#d9a48c","#b07a64","#6f4638"],Point(-thick,0),Point(thick,0)))
    }
}

/// Vermeer's studio is put together from pieces: his hand with the brush, the sleeve and he himself sit before the easel.
private struct VermeerArm: View {
    let story:Atelier
    let model:AtelierModel
    let frame:Int
    @State private var hand:CGImage?
    @State private var painter:CGImage?
    var body: some View {
        Canvas { ctx,size in draw(&ctx,size) }
            .task {
                let folder=story.folder
                (hand,painter)=await Task.detached { (Atelier.picture(folder+"hand.webp"),Atelier.picture(folder+"painter.webp")) }.value
            }
    }
    private func draw(_ ctx:inout GraphicsContext,_ size:CGSize) {
        typealias Point=SIMD2<Double>
        guard let data=story.scene.hand,let sleeve=story.scene.sleeve,let c=story.scene.canvas,model.room.width>0 else {return}
        let room=model.room,scale=size.width/room.width,spot=model.spot,whole=story.scene.size,now=model.clock*1000
        ctx.scaleBy(x:scale,y:scale);ctx.translateBy(x:-room.minX,y:-room.minY)
        func mix(_ a:Point,_ b:Point,_ f:Double)->Point {a+(b-a)*f}
        func at(_ p:Point)->CGPoint {CGPoint(x:p.x,y:p.y)}
        // The light of the room lies on the canvas, less so from close by.
        let dim=min(1,max(0,(min(room.width,room.height)-360)/500)),area=CGRect(x:c[0],y:c[1],width:c[2],height:c[3])
        ctx.fill(Path(area),with:.linearGradient(Gradient(stops:[.init(color:Color(red:1,green:0.94,blue:0.8,opacity:0.05*dim),location:0),.init(color:Color(red:0.12,green:0.09,blue:0.05,opacity:0),location:0.45),.init(color:Color(red:0.08,green:0.055,blue:0.03,opacity:0.42*dim),location:1)]),startPoint:CGPoint(x:area.minX,y:area.minY),endPoint:CGPoint(x:area.maxX,y:area.maxY)))
        ctx.fill(Path(CGRect(x:area.maxX-1,y:area.minY,width:4,height:area.height)),with:.color(Color(hex:"#8f8470")))
        let grip=Point(min(data.reach[2],max(data.reach[0],spot.x-30)),min(data.reach[3],max(data.reach[1],spot.y+52))),g=Point(data.grip[0],data.grip[1]),d=grip-g
        let close=model.near*model.near*(3-2*model.near)
        let away=max(1,simd_distance(spot,grip)),u=(grip-spot)/away,n=Point(-u.y,u.x),thin=min(1,max(0.28,room.width/640))
        if model.tip != nil || close>0 {
            var b=ctx
            b.opacity=model.tip != nil ? 1:close
            func piece(_ c:GraphicsContext,_ from:Double,_ to:Double,_ width:Double,_ colour:String) {
                var p=Path()
                p.move(to:at(spot+u*from));p.addLine(to:at(spot+u*to))
                c.stroke(p,with:.color(Color(hex:colour)),style:StrokeStyle(lineWidth:width*thin,lineCap:.round))
            }
            var dark=b
            dark.addFilter(.shadow(color:.black.opacity(0.5),radius:2.5,x:5*thin,y:4*thin))
            piece(dark,16*thin,away+46,3.6,"#7a4a26")
            piece(b,20*thin,away+46,1.2,"#c08a55");piece(b,10*thin,18*thin,4.2,"#b9ab8d")
            Brush.tuft(b,spot,spot+u*11*thin,spot+u*11*thin,n*2.5*thin,n*3.75*thin,"#3a2a1c")
        }
        guard close>0 else {return}
        // He leans towards the work, turning on his stool, and the sleeve follows for the rest.
        ctx.opacity=close
        let lean=min(0.085,max(-0.02,d.x/1900)),stool=Point(480,880)
        func turned(_ p:[Double])->Point {
            let q=Point(p[0],p[1])-stool
            return stool+Point(q.x*cos(lean)-q.y*sin(lean),q.x*sin(lean)+q.y*cos(lean))
        }
        let s=turned(sleeve.shoulder[0]),t=turned(sleeve.shoulder[1]),a=Point(sleeve.cuff[0][0],sleeve.cuff[0][1])+d,b=Point(sleeve.cuff[1][0],sleeve.cuff[1][1])+d
        var cloth=Path()
        cloth.move(to:at(s));cloth.addQuadCurve(to:at(a),control:at((s+a)/2+Point(5,-9)));cloth.addLine(to:at(b));cloth.addQuadCurve(to:at(t),control:at((t+b)/2+Point(-3,13)));cloth.closeSubpath()
        let shades:[(String,Double)]=[("#12100e",0),("#24211d",0.3),("#171411",0.55),("#201c18",0.75),("#0c0a08",1)]
        ctx.fill(cloth,with:.linearGradient(Gradient(stops:shades.map { .init(color:Color(hex:$0.0),location:$0.1) }),startPoint:at((s+a)/2),endPoint:at((t+b)/2+Point(0,8))))
        // The slashes of the sleeve open as it stretches.
        let open=min(1,max(0,d.x/70-0.3))*min(1,max(0,1.3-d.y/160))
        if open>0 {
            for (side,from,to,width,colour) in [(0.2,0.1,0.62,3.4,"#8d8676"),(0.42,0.02,0.5,2.6,"#5f594b"),(0.63,0.14,0.7,3,"#4d483c"),(0.82,0.05,0.45,2,"#3b372e")] {
                func line(_ f:Double)->Point {mix(mix(s,t,side),mix(a,b,side),f)}
                let p=line(from),q=line(to),m=line((from+to)/2)
                var slash=Path()
                slash.move(to:at(p));slash.addQuadCurve(to:at(q),control:at(m+Point(3-width/2,4-width/2)));slash.addQuadCurve(to:at(p),control:at(m+Point(3+width/2,4+width/2)))
                var faint=ctx
                faint.opacity=close*open*0.75
                faint.fill(slash,with:.color(Color(hex:colour)))
            }
        }
        if let hand {
            var h=ctx
            h.translateBy(x:g.x+d.x,y:g.y+d.y+90);h.rotate(by:.radians(d.x/1400));h.translateBy(x:-g.x,y:-g.y-90)
            h.draw(Image(decorative:hand,scale:1),in:CGRect(x:data.at[0],y:data.at[1],width:data.size[0],height:data.size[1]))
        }
        if let painter {
            var p=ctx
            p.translateBy(x:stool.x,y:stool.y);p.rotate(by:.radians(lean));p.translateBy(x:-stool.x,y:-stool.y)
            // He breathes.
            if !UIAccessibility.isReduceMotionEnabled {p.translateBy(x:0,y:sin(now/1500)*0.5)}
            p.draw(Image(decorative:painter,scale:1),in:CGRect(x:0,y:0,width:whole[0],height:whole[1]))
        }
    }
}
