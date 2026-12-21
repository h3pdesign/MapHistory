import SwiftUI
import AVFoundation

private struct Battle: Decodable {
    struct Phase:Decodable {
        let time,name,note:[String]
    }
    struct Troop:Decodable {
        let army:Int
        let type,code:String
        let name,leader:[String]
        let path:[[Double]]
        let square:Bool
        let strength,loss:Int?
        let scope:[String]?
        func position(_ t:Double)->CGPoint? {
            guard t>=0,t<=13,let a=path.last(where:{$0[0]<=t}) else {return nil}
            guard let b=path.first(where:{$0[0]>t}) else {return CGPoint(x:a[1],y:a[2])}
            let u=(t-a[0])/(b[0]-a[0])
            return CGPoint(x:a[1]+u*(b[1]-a[1]),y:a[2]+u*(b[2]-a[2]))
        }
    }
    let start:Double
    let phases:[Phase]
    let troops:[Troop]
    let battles,fire:[[Double]]
}

private struct Battlefield:View {
    let battle:Battle
    let time:Double
    let selected:Int?
    let map:UIImage
    let terrain:Bool
    let angle:Double
    var body: some View {
        let dem=terrain ? Elevation.waterloo:nil
        let camera=TerrainCamera(aspect:1200.0/702,yaw:angle)
        ZStack {
            Group {
                if let dem {TerrainModel(image:map,dem:dem,camera:camera)}
                else {Image(uiImage:map).resizable()}
            }.brightness(-0.115).contrast(1.18)
            Canvas {ctx,size in
                    let k=size.width/1200
                    ctx.scaleBy(x:k,y:k)
                    func project(_ p:CGPoint)->CGPoint {
                        guard let dem else {return p}
                        let point=camera.project(p.x/1200,p.y/702,in:size,on:dem)
                        return CGPoint(x:point.x/k,y:point.y/k)
                    }
                    for a in battle.battles where a[0]<=time && time<a[1] {
                        let center=project(CGPoint(x:a[2],y:a[3]))
                        let spot=Path(ellipseIn:CGRect(x:center.x-25,y:center.y-25,width:50,height:50))
                        ctx.fill(spot,with:.color(.orange.opacity(0.55)))
                        ctx.stroke(spot,with:.color(.red),lineWidth:3)
                    }
                    for a in battle.fire where a[0]<=time && time<a[1] {
                        guard let point=battle.troops[Int(a[2])].position(time) else {continue}
                        var line=Path()
                        line.move(to:project(point));line.addLine(to:project(CGPoint(x:a[3],y:a[4])))
                        ctx.stroke(line,with:.color(.orange),style:StrokeStyle(lineWidth:5,dash:[8,5]))
                    }
                    for (i,troop) in battle.troops.enumerated() {
                        guard let raw=troop.position(time) else {continue}
                        let point=project(raw)
                        let color=[Color(red:0.72,green:0.15,blue:0.12),Color(red:0.05,green:0.25,blue:0.58),Color(red:0.04,green:0.37,blue:0.25)][troop.army]
                        if let previous=troop.position(time-0.45) {
                            var trail=Path();trail.move(to:project(previous));trail.addLine(to:point)
                            ctx.stroke(trail,with:.color(color),style:StrokeStyle(lineWidth:3,dash:[5,4]))
                        }
                        let badge=Path(roundedRect:CGRect(x:point.x-23,y:point.y-11,width:46,height:22),cornerRadius:2)
                        ctx.fill(badge,with:.color(color))
                        ctx.stroke(badge,with:.color(i==selected ? .yellow:.white),lineWidth:i==selected ? 5:1.5)
                        let symbol=troop.type=="Cavalry" ? "╱":troop.type=="Artillery" ? "•":troop.square && time>=7 && time<11 ? "□":""
                        ctx.draw(Text(symbol+troop.code).font(.system(size:13,weight:.bold)).foregroundStyle(.white),at:point)
                    }
                }
            }.aspectRatio(1200.0/702,contentMode:.fit)
    }
}

struct WaterlooTV:View {
    private static let data:Battle?=CollectionFiles.read("waterloo")
    @AppStorage("languageDE") private var de=Locale.preferredLanguages.first?.hasPrefix("de")==true
    @State private var map:UIImage?
    @State private var terrain=true
    @State private var angle = -Double.pi/30
    @FocusState private var phasesFocused:Bool
    @State private var progress=0.0
    @State private var playing=false
    @State private var full=false
    @State private var picker=""
    @State private var selected:Int?
    @State private var music:AVAudioPlayer?
    private var lang:Int {de ? 1:0}
    private func tr(_ a:String,_ b:String)->String {de ? b:a}
    private func seek(_ target:Int){
        playing=false
        progress=Double(max(0,min(target,(Self.data?.phases.count ?? 1)-1)))
    }
    private func toggle(){
        if progress>=Double((Self.data?.phases.count ?? 1)-1){progress=0}
        playing.toggle()
    }
    var body:some View {
        if let battle=Self.data {
            let index=Int(progress)
            let phase=battle.phases[index]
            VStack(spacing:18){
                if !full {
                    HStack(spacing:28){
                        Text("Waterloo").font(.system(size:54,design:.serif))
                        Text(tr("18 June 1815","18. Juni 1815")).foregroundStyle(.secondary)
                        Spacer()
                        Button(tr("Phases","Phasen")){playing=false;picker="phase"}.focused($phasesFocused)
                        Button(terrain ? "2D":"3D"){terrain.toggle()}
                        if terrain {
                            Button {angle=(angle+Double.pi/6).truncatingRemainder(dividingBy:2*Double.pi)} label:{Image(systemName:"rotate.right")}
                        }
                        Button(tr("Troops","Truppen")){playing=false;picker="army"}
                        Button {
                            if music != nil {music?.stop();music=nil}
                            else {
                                music=try? AVAudioPlayer(contentsOf:CollectionFiles.url("grenadiers.mp3"))
                                music?.numberOfLoops = -1;music?.play()
                            }
                        } label:{Image(systemName:music==nil ? "music.note":"speaker.slash")}
                        Button {full=true} label:{Image(systemName:"arrow.up.left.and.arrow.down.right")}
                    }.focusSection()
                }
                HStack(spacing:32){
                    if let map {
                        Battlefield(battle:battle,time:progress+battle.start,selected:selected,map:map,terrain:terrain,angle:angle)
                    } else {ProgressView().frame(maxWidth:.infinity)}
                    if !full {story(battle,phase).frame(width:490)}
                }.frame(maxHeight:.infinity)
                if full {Text(phase.time[lang]+" · "+phase.name[lang]).font(.headline)}
                else {
                    HStack(spacing:30){
                        Button {seek(index-1)} label:{Image(systemName:"backward.end.fill")}.accessibilityLabel(tr("Previous phase","Vorherige Phase"))
                        Button {toggle()} label:{Image(systemName:playing ? "pause.fill":"play.fill")}
                        Button {seek(index+1)} label:{Image(systemName:"forward.end.fill")}.accessibilityLabel(tr("Next phase","Nächste Phase"))
                        ProgressView(value:progress,total:Double(battle.phases.count-1)).tint(.mint)
                        Text("\(index+1) / \(battle.phases.count)").monospacedDigit()
                    }.focusSection()
                    Text(tr("J. W. Haweis · 1908    /    Approximate positions    /    The British Grenadiers · US Army Strings","J. W. Haweis · 1908    /    Ungefähre Positionen    /    The British Grenadiers · US Army Strings")).font(.system(size:21)).foregroundStyle(.secondary)
                }
            }
            .overlay {
                if full {
                    Color.clear.contentShape(Rectangle()).focusable()
                        .onMoveCommand {d in
                            if terrain && d == .up {angle+=Double.pi/12}
                            if terrain && d == .down {angle-=Double.pi/12}
                            if d == .right {seek(index+1)}
                            if d == .left {seek(index-1)}
                        }.onExitCommand {full=false}.onTapGesture {toggle()}
                }
            }
            .onAppear {phasesFocused=true}
            .onPlayPauseCommand {toggle()}
            .onDisappear {playing=false;music?.stop();music=nil}
            .task {map=await Task.detached {CollectionFiles.image("waterloo.jpg")}.value}
            .task(id:playing){
                guard playing else {return}
                let clock=ContinuousClock()
                let base=progress,start=clock.now
                while !Task.isCancelled {
                    do {try await Task.sleep(for:.milliseconds(40))}catch{return}
                    let elapsed=start.duration(to:clock.now).components
                    let end=Double(battle.phases.count-1)
                    progress=min(end,base+(Double(elapsed.seconds)+Double(elapsed.attoseconds)*1e-18)/9)
                    if progress>=end {playing=false;return}
                }
            }
            .sheet(isPresented:Binding(get:{!picker.isEmpty},set:{if !$0{picker=""}})){
                List {
                    if picker=="phase" {
                        ForEach(battle.phases.indices,id:\.self){i in
                            let phase=battle.phases[i]
                            Button(phase.time[lang]+"   "+phase.name[lang]){seek(i);selected=nil;picker=""}
                        }
                    } else {
                        Button(tr("Phase description","Phasenbeschreibung")){selected=nil;picker=""}
                        ForEach(battle.troops.indices,id:\.self){i in
                            let unit=battle.troops[i]
                            Button(unit.code+"   "+unit.name[lang]){selected=i;picker=""}
                        }
                    }
                }
            }
        } else {Text(tr("Battle unavailable","Schlacht nicht verfügbar"))}
    }
    private func story(_ battle:Battle,_ phase:Battle.Phase)->some View {
        VStack(alignment:.leading,spacing:18){
            Text(phase.time[lang]).foregroundStyle(.yellow)
            Text(phase.name[lang]).font(.system(size:44,weight:.medium,design:.serif))
            if let selected {
                let t=battle.troops[selected]
                Text(t.code+" · "+t.name[lang]).foregroundStyle(.mint)
                Text(t.leader[lang])
                if let scope=t.scope {Text(scope[lang])}
                Text(tr("Campaign strength","Feldzugsstärke")+"  "+(t.strength?.formatted() ?? "—"))
                Text((t.army==2 ? tr("18 June losses","Verluste am 18. Juni"):tr("Campaign losses","Feldzugsverluste"))+"  "+(t.loss?.formatted() ?? "—"))
            } else {
                Text(phase.note[lang]).lineSpacing(5)
            }
            Divider()
            ForEach(0..<3,id:\.self){i in
                HStack {
                    Rectangle().fill([Color.red,.blue,.green][i]).frame(width:29,height:16)
                    Text((de ? ["Alliierte","Frankreich","Preußen"]:["Anglo-Allied","French","Prussian"])[i])
                }
            }
            Text(tr("◯ Combat   ┅ Artillery fire","◯ Gefecht   ┅ Artilleriefeuer")).foregroundStyle(.orange)
        }.font(.system(size:29)).minimumScaleFactor(0.75)
    }
}
