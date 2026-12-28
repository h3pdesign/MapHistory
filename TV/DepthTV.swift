import SwiftUI

/// A painting to step into: the state of its stage and the steps of its lesson. Port of src/depth.js.
@MainActor @Observable final class DepthModel {
    let lesson:DepthData.Lesson
    private(set) var step=0
    private(set) var found=false
    private(set) var ready=false
    private(set) var shot:DepthShot
    @ObservationIgnored private var goal=DepthSight()
    @ObservationIgnored private var flight:(from:DepthSight,time:Double,long:Double)?
    @ObservationIgnored private var change:(from:[Double],to:[Double],time:Double,long:Double)?
    private var still:Bool {UIAccessibility.isReduceMotionEnabled}

    init(_ lesson:DepthData.Lesson) {
        self.lesson=lesson
        shot=DepthShot(state:lesson.steps[0].state)
    }
    /// Where the stage is on its way to.
    var state:[Double] {change?.to ?? shot.state}
    var away:Bool {hypot(shot.sight.yaw,shot.sight.pitch)>1}
    var past:Double {shot.sight.yaw/(lesson.aside?.yaw ?? 1)}

    func open() {
        ready=true
        var first=0
        #if DEBUG
        first=UserDefaults.standard.integer(forKey:"step")
        #endif
        go(first)
    }
    func go(_ i:Int) {
        step=min(lesson.steps.count-1,max(0,i));found=false
        let s=lesson.steps[step]
        set(s.state,1.5)
        if lesson.flat {
            shot.word=s.word?[Lang.preferred ? 1:0] ?? ""
            aside(s.aside,1.8)
        }else {look(DepthSight(yaw:s.yaw,pitch:s.pitch,zoom:s.zoom),1.8)}
    }
    func write(_ word:String) {shot.word=String(word.trimmingCharacters(in:.whitespaces).prefix(14))}
    func set(_ next:[Double],_ long:Double) {change=(shot.state,next,0,long)}
    func set(_ at:Int,_ value:Double,_ long:Double=0.25) {
        var next=state
        next[at]=value
        set(next,long)
    }
    func look(_ next:DepthSight,_ long:Double=1.2) {goal=next;flight=(shot.sight,0,long)}
    /// 0 before a flat picture, 1 at the spot beside it. The viewer steps up to its edge, and what is to be seen there comes closer.
    private func beside(_ k:Double)->DepthSight {
        guard let a=lesson.aside else {return DepthSight()}
        return DepthSight(yaw:a.yaw*k,pitch:a.pitch*k,zoom:1,x:a.x*k,y:a.y*k,lens:1+(a.lens-1)*k)
    }
    func aside(_ k:Double,_ long:Double=0.25) {look(beside(k),long)}
    func front() {look(DepthSight())}
    func turn(_ yaw:Double,_ pitch:Double) {
        flight=nil
        goal.yaw+=yaw;goal.pitch+=pitch
        bound()
        if let a=lesson.aside {
            let b=beside(min(1,max(0,goal.yaw/a.yaw)))
            goal.pitch+=yaw*a.pitch/a.yaw
            goal.x=b.x;goal.y=b.y;goal.lens=b.lens
            bound()
        }
    }
    func zoom(_ by:Double) {flight=nil;goal.zoom*=by;bound()}
    private func bound() {
        goal.yaw=min(lesson.yaw[1],max(lesson.yaw[0],goal.yaw));goal.pitch=min(lesson.pitch[1],max(lesson.pitch[0],goal.pitch));goal.zoom=min(lesson.zoom[1],max(lesson.zoom[0],goal.zoom))
    }
    func tick(_ dt:Double,_ input:PadInput) {
        guard ready else {return}
        let stick=CGVector(dx:input.move.dx+input.turn.dx,dy:input.move.dy+input.turn.dy)
        if stick != .zero {turn(stick.dx*45*dt,-stick.dy*32*dt)}
        if input.zoom != 0 {zoom(exp(-input.zoom*dt))}
        if input.step != 0 {go(step+input.step)}
        func share(_ time:Double,_ long:Double)->Double {let k=still ? 1:min(1,time/long);return k*k*(3-2*k)}
        if var c=change {
            c.time+=dt
            let k=share(c.time,c.long)
            shot.state=zip(c.from,c.to).map { $0+($1-$0)*k }
            change=k<1 ? c:nil
        }
        if var f=flight {
            f.time+=dt
            let k=share(f.time,f.long)
            shot.sight=f.from.mixed(goal,k)
            flight=k<1 ? f:nil
        }else if shot.sight != goal {
            let next=shot.sight.mixed(goal,still ? 1:1-exp(-dt/0.07))
            shot.sight=next.distance(goal)>0.002 ? next:goal
        }
        // The spot may be found. One press of the remote turns by 5 and 4 degrees, so it has to count from as far away as half of both.
        if !found,let g=lesson.steps[step].goal,hypot(shot.sight.yaw-g[0],shot.sight.pitch-g[1])<max(3.3,g[2]) {
            found=true
            if lesson.flat {aside(1,0.5)} else {look(DepthSight(),0.4)}
        }
    }
}

struct DepthPage: View {
    let tr:Lang
    let close:()->Void
    @State private var model:DepthModel
    @State private var full=false
    @State private var word=""
    @FocusState private var focused:String?
    init(lesson:DepthData.Lesson,tr:Lang,close:@escaping ()->Void) {
        self.tr=tr;self.close=close
        _model=State(initialValue:DepthModel(lesson))
    }
    private var lesson:DepthData.Lesson {model.lesson}
    private var step:DepthData.Step {lesson.steps[model.step]}

    var body: some View {
        HStack(spacing:0) {
            stage
            if !full {side}
        }
        .foregroundStyle(Color.ink).background(Color(hex:"#fdfbf6"))
        .onExitCommand(perform:full ? { leave() }:close)
        .onFrame(full:full,turns:true) { dt,input in
            if input.toggleFull {if full {leave()} else {full=true}}
            model.tick(dt,input)
        }
        .onAppear {focus("next")}
        .onChange(of:model.step) {word=model.shot.word}
        .onChange(of:model.ready) {
            word=model.shot.word
            #if DEBUG
            if UserDefaults.standard.bool(forKey:"full") {full=true}
            #endif
        }
    }
    private func leave() {full=false;focus("look")}
    private func focus(_ id:String) {Task {try? await Task.sleep(for:.milliseconds(80));focused=id}}

    private var stage:some View {
        ZStack {
            Color(hex:"#1d1814")
            DepthView(lesson:lesson,shot:model.shot) {model.open()}.padding(.bottom,full ? 0:84)
            if !model.ready {ProgressView().tint(.white)}
        }
        .overlay(alignment:.bottom) {
            if full {
                VStack(spacing:20) {
                    if model.found,let done=step.done {
                        Text(tr(done)).font(.story(34)).foregroundStyle(.white).padding(.horizontal,34).padding(.vertical,18).background(Color(hex:"#0a1018").opacity(0.78),in:RoundedRectangle(cornerRadius:22))
                    }
                    Hint(text:GamePads.shared.connected ? tr("Sticks look round · Triggers go closer · L1/R1 previous and next step · Y closes","Sticks sehen sich um · Trigger gehen näher heran · L1/R1 voriger und nächster Schritt · Y schließt"):
                        tr("Arrows look round · Select goes closer · Hold leads back to the front · Back closes","Pfeile sehen sich um · Auswählen geht näher heran · Halten führt nach vorn zurück · Zurück schließt"))
                }.padding(.horizontal,90)
            }else {
                Text(lesson.flat ? tr("Walk past the picture","Gehen Sie am Bild vorbei"):tr("The depth is our reconstruction.","Die Tiefe ist unsere Rekonstruktion."))
                    .font(.system(size:22)).foregroundStyle(Color(hex:"#f3ecdf").opacity(0.8)).padding(.bottom,44)
            }
        }
        .mapRemote(full) {model.turn($0*5,-$1*4)} select: {
            if model.shot.sight.zoom<=lesson.zoom[0]+0.01 {model.zoom(1/lesson.zoom[0])} else {model.zoom(0.85)}
        } hold: {model.front()} exit: {leave()}
        .accessibilityElement(children:.contain).accessibilityLabel(tr(lesson.title)+", "+tr(step.title))
        .accessibilityValue(model.ready ? "\(Int(model.shot.sight.yaw.rounded())) \(Int(model.shot.sight.pitch.rounded()))\(model.found ? " found":"")":"").accessibilityIdentifier("depthStage")
    }
    private var side:some View {
        VStack(alignment:.leading,spacing:12) {
            VStack(alignment:.leading,spacing:2) {
                Text(tr(lesson.title)).font(.system(size:26,weight:.semibold)).lineLimit(1).minimumScaleFactor(0.7)
                Text(tr(lesson.artist)).font(.small).foregroundStyle(Color.quiet)
            }
            Text(tr(lesson.theme)+" · \(model.step+1)/\(lesson.steps.count)").font(.caption24).foregroundStyle(Color.accent).padding(.top,8)
            Text(tr(step.title)).font(.story(38)).fixedSize(horizontal:false,vertical:true).accessibilityIdentifier("depthStep")
            Text(tr(step.text)).font(.system(size:25)).lineSpacing(4).fixedSize(horizontal:false,vertical:true)
            if model.found,let done=step.done {
                Text(tr(done)).font(.system(size:25,weight:.semibold)).foregroundStyle(Color.accent).fixedSize(horizontal:false,vertical:true).accessibilityIdentifier("depthFound")
            }
            if let detail=step.detail {
                VStack(alignment:.leading,spacing:3) {
                    Text(tr("Good to know","Gut zu wissen")).font(.system(size:20,weight:.semibold)).foregroundStyle(Color.accent)
                    Text(tr(detail)).font(.system(size:21)).lineSpacing(2).fixedSize(horizontal:false,vertical:true)
                }.padding(.top,4)
            }
            Spacer(minLength:8)
            tools
            bar
        }
        .padding(.leading,40).padding(.trailing,70).padding(.vertical,44).frame(width:720)
    }
    @ViewBuilder private var tools:some View {
        let data=DepthData.shared,sliders=step.tools.compactMap { id in data?.sliders[id].map { (id,$0) } },switches=step.tools.compactMap { id in data?.switches[id].map { (id,$0) } }
        VStack(alignment:.leading,spacing:10) {
            ForEach(sliders,id:\.0) { id,slider in
                DepthSlider(slider:slider,value:slider.at<0 ? model.past:model.state[slider.at],tr:tr) { value in
                    if slider.at<0 {model.aside(value)} else {model.set(slider.at,value)}
                }.accessibilityIdentifier("depth "+id)
            }
            if step.tools.contains("word") {
                TextField(tr("Your word","Ihr Wort"),text:$word).font(.label).autocorrectionDisabled().onChange(of:word) {model.write(word)}.accessibilityIdentifier("depthWord")
            }
            Flow(spacing:10) {
                ForEach(switches,id:\.0) { id,choice in
                    let on=model.state[choice.at]>0.5
                    Button(tr(choice.name)) {model.set(choice.at,on ? 0:1,0.45)}.buttonStyle(.tv(on:on)).accessibilityAddTraits(on ? .isSelected:[]).accessibilityIdentifier("depth "+id)
                }
                Button {model.go(model.step)} label: {Label(tr("Start again","Von vorn"),systemImage:"arrow.counterclockwise")}.buttonStyle(.tv).accessibilityIdentifier("depthAgain")
            }
        }.frame(maxWidth:.infinity,alignment:.leading).focusSection()
    }
    private var bar:some View {
        VStack(alignment:.leading,spacing:14) {
            HStack(spacing:6) {
                ForEach(lesson.steps.indices,id:\.self) { i in Capsule().fill(i<=model.step ? Color.accent:Color.hairline).frame(height:7) }
            }.accessibilityHidden(true)
            HStack(spacing:12) {
                IconButton(title:tr("Previous","Zurück"),icon:"chevron.left") {model.go(model.step-1)}.disabled(model.step==0)
                Button {model.go(model.step+1)} label: {Image(systemName:"chevron.right").frame(width:44)}.buttonStyle(.tv(.prominent)).focused($focused,equals:"next")
                    .disabled(model.step==lesson.steps.count-1).accessibilityLabel(tr("Next","Weiter")).accessibilityIdentifier("depthNext")
                Button {full=true} label: {Label(tr("Look round","Umsehen"),systemImage:"move.3d")}.buttonStyle(.tv).focused($focused,equals:"look").accessibilityIdentifier("depthLook")
                Button {if lesson.flat {model.aside(0,1.2)} else {model.front()}} label: {Image(systemName:"eye")}.buttonStyle(.tv).disabled(!model.away)
                    .accessibilityLabel(lesson.flat ? tr("Back to the front","Wieder nach vorn"):tr("Back to the painter’s eye","Zurück zum Auge des Malers")).accessibilityIdentifier("depthFront")
                Spacer(minLength:0)
                IconButton(title:tr("Close","Schließen"),icon:"xmark",action:close)
            }.focusSection()
        }
    }
}
/// Left and right move it by a twentieth of its way.
private struct DepthSlider: View {
    let slider:DepthData.Slider
    let value:Double
    let tr:Lang
    let set:(Double)->Void
    var body: some View {
        let share=min(1,max(0,(value-slider.least)/(slider.most-slider.least)))
        Button {} label: {
            HStack(spacing:14) {
                Text(tr(slider.name)).fontWeight(.semibold).lineLimit(1).minimumScaleFactor(0.7).frame(maxWidth:.infinity,alignment:.leading)
                Text(tr(slider.low)).font(.system(size:19)).opacity(0.8).lineLimit(1)
                Capsule().fill(.foreground.opacity(0.25)).overlay(alignment:.leading) {Capsule().fill(.foreground).frame(width:max(8,170*share))}.frame(width:170,height:8)
                Text(tr(slider.high)).font(.system(size:19)).opacity(0.8).lineLimit(1)
            }.font(.system(size:23))
        }
        .buttonStyle(.tv)
        .onMoveCommand { way in
            let by=way == .left ? -1.0:way == .right ? 1:0
            if by != 0 {set(min(slider.most,max(slider.least,value+by*(slider.most-slider.least)/20)))}
        }
        .accessibilityLabel(tr(slider.name)).accessibilityValue("\(Int((share*100).rounded()))")
    }
}
