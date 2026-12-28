import SwiftUI

/// A guided story of the website (src/stories), packed by scripts/tv-stories.mjs.
struct Story: Decodable, Sendable, Identifiable {
    /// What a step shows: the globe, a battle, a city, the march on Moscow, a work, a piece of the Napoleon museum or a ship.
    struct View:Decodable,Hashable,Sendable {
        let kind:String
        let id,area,days,place:String?
        let event,moment:Int?
        let years:[Int]?
        let at:[Double]?
        let zoom,phase:Double?
    }
    struct Step:Decodable,Sendable {
        let name,when,text:[String]
        /// The least time in milliseconds, for scenes that play.
        let stay:Double?
        let view:View
        /// The map in place of a city in 3D, without Pro.
        let flat:View?
        /// Seconds to read the text and to look around, as stepTime() of src/stories/index.js.
        func time(_ tr:Lang)->Double {max(stay ?? 0,3000+60*Double(tr(text).count)+7000)/1000}
        @MainActor var shown:View {ProStore.shared.hasPro ? view:flat ?? view}
    }
    struct More:Decodable,Sendable {
        let name:[String]
        let go:[String]?
        let link:String?
        @MainActor var page:Destination? {
            switch go?.first {
            case "museum": .museum(go![1],view:go!.count>2 ? go![2]:nil)
            case "ships": .ships(.init())
            case "battles": .battles
            default: link.flatMap(Destination.init(link:))
            }
        }
    }
    let id:String
    let years:[Int]
    let minutes:Int
    let name,text:[String]
    let more:[More]
    let steps:[Step]
    static let all:[Story]=CollectionFiles.read("stories/stories") ?? []
}
extension Story.View {
    /// The page on which somebody looks around.
    @MainActor var page:Destination? {
        switch kind {
        case "map":
            let span=years ?? AtlasData.area(area ?? "A")?.years ?? [1900,2000]
            if days != nil {return .history(area:area ?? "A",event:nil)}
            return .history(area:area ?? "A",event:event,look:years==nil && at==nil ? nil:.init(from:span[0],to:span[1],at:at,zoom:zoom))
        case "battle": return .battle(id ?? "",phase:phase)
        case "city": return .city(id ?? "")
        case "march": return .museum("napoleon",view:"march")
        case "piece": return .napoleon(id ?? "")
        case "art": return .art(.init(work:id))
        case "ship": return .ships(.init(ship:id))
        default: return nil
        }
    }
}
extension EnvironmentValues {
    /// The step of a guided story. The maps, battles and cities then fill the picture above its bar and follow it.
    @Entry var tale:Story.View?
}

/// Plays a story: the views of the app fill the picture, and the bar below tells what happens there. Follows src/storyPlayer.js.
struct StoryTV: View {
    let id:String
    @State private var at:Int
    @State private var going=true
    /// Seconds since the step began.
    @State private var passed=0.0
    @State private var here=false
    @FocusState private var focus:Spot?
    @Environment(Pages.self) private var pages
    @Environment(\.accessibilityReduceMotion) private var calm
    @AppStorage("languageDE") private var de=Lang.preferred
    private enum Spot:Hashable {case before,play,next,around,on(Int)}
    init(id:String,step:Int=0) {self.id=id;_at=State(initialValue:step)}
    private var tr:Lang {Lang(de:de)}

    var body: some View {
        if let story=Story.all.first(where:{ $0.id==id }),!story.steps.isEmpty {
            let i=min(max(0,at),story.steps.count-1),step=story.steps[i]
            VStack(spacing:0) {
                StoryStage(view:step.shown,tr:tr).frame(maxWidth:.infinity,maxHeight:.infinity).clipped()
                    .overlay(alignment:.bottomTrailing) {if i==story.steps.count-1 {ending(story)}}
                way(story,i,step)
                bar(story,i,step)
            }
            .foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
            .onPlayPauseCommand {toggle(story)}
            .defaultFocus($focus,.play)
            .onAppear {
                here=true
                if calm {going=false}
            }
            .onDisappear {here=false}
            // The button for the next step has no more to do at the end.
            .onChange(of:i) {if i==story.steps.count-1,focus == .next {focus = .on(0)}}
            .task(id:"\(i) \(going) \(here)") {
                guard going,here else {return}
                let time=step.time(tr)
                // A step that was paused goes on where it stopped.
                while passed<time {
                    try? await Task.sleep(for:.milliseconds(250))
                    if Task.isCancelled {return}
                    passed+=0.25
                }
                if i<story.steps.count-1 {go(i+1)} else {going=false}
            }
        }else {
            ContentUnavailableView(tr("Page not available","Seite nicht verfügbar"),systemImage:"exclamationmark.triangle")
        }
    }
    private func go(_ i:Int) {passed=0;at=i}
    private func toggle(_ story:Story) {
        if !going,at>=story.steps.count-1 {go(0)}
        going.toggle()
    }
    private func way(_ story:Story,_ i:Int,_ step:Story.Step)->some View {
        GeometryReader { box in
            let part=(Double(i)+min(1,passed/step.time(tr)))/Double(story.steps.count)
            ZStack(alignment:.leading) {
                Color.hairline
                Color.accent.frame(width:box.size.width*part).animation(.linear(duration:0.25),value:part)
            }
        }.frame(height:6).accessibilityHidden(true)
    }
    private func bar(_ story:Story,_ i:Int,_ step:Story.Step)->some View {
        HStack(alignment:.top,spacing:50) {
            VStack(alignment:.leading,spacing:6) {
                Text("\(i+1) / \(story.steps.count) · "+tr(story.name)).font(.system(size:21)).monospacedDigit().foregroundStyle(Color.quiet).accessibilityIdentifier("storyPlace")
                HStack(alignment:.firstTextBaseline,spacing:16) {
                    Text(tr(step.name)).font(.story(36)).accessibilityAddTraits(.isHeader).accessibilityIdentifier("storyStep")
                    Text(tr(step.when)).font(.system(size:24)).foregroundStyle(Color.quiet)
                }.lineLimit(1)
                Text(tr(step.text)).font(.system(size:26)).lineSpacing(3).minimumScaleFactor(0.8).frame(maxWidth:.infinity,maxHeight:.infinity,alignment:.topLeading)
            }.accessibilityElement(children:.contain)
            HStack(spacing:14) {
                IconButton(title:tr("Previous step","Voriger Schritt"),icon:"backward.end") {go(i-1)}.disabled(i==0).focused($focus,equals:.before).accessibilityIdentifier("storyBefore")
                IconButton(title:going ? "Pause":tr("Play on","Weiter abspielen"),icon:going ? "pause.fill":"play.fill") {toggle(story)}.focused($focus,equals:.play).accessibilityIdentifier("storyPlay")
                IconButton(title:tr("Next step","Nächster Schritt"),icon:"forward.end") {go(i+1)}.disabled(i==story.steps.count-1).focused($focus,equals:.next).accessibilityIdentifier("storyNext")
                if let page=step.shown.page {
                    Button {going=false;pages.open(page)} label: {Label(tr("Look around","Umsehen"),systemImage:"hand.draw")}.buttonStyle(.tv).fixedSize().focused($focus,equals:.around).accessibilityIdentifier("storyAround")
                }
            }.padding(.top,14).focusSection()
        }
        .padding(.leading,80).padding(.trailing,80).padding(.top,18).padding(.bottom,34).frame(height:252)
    }
    /// After the last step: the next story, and where this one goes on.
    private func ending(_ story:Story)->some View {
        let all=Story.all,next=all[((all.firstIndex { $0.id==story.id } ?? 0)+1)%all.count]
        return VStack(alignment:.leading,spacing:12) {
            Text(tr("Go on","Weiter")).font(.caption24).foregroundStyle(Color.quiet)
            Button {going=false;pages.path[pages.path.count-1] = .story(next.id)} label: {Label(tr("Next story: ","Nächste Geschichte: ")+tr(next.name),systemImage:"book")}
                .buttonStyle(.tv(.prominent)).focused($focus,equals:.on(0)).accessibilityIdentifier("storyFollowing")
            ForEach(story.more.indices,id:\.self) { i in
                if let page=story.more[i].page {
                    Button {going=false;pages.open(page)} label: {Text(tr(story.more[i].name))}.buttonStyle(.tv).focused($focus,equals:.on(i+1)).accessibilityIdentifier("storyMore")
                }
            }
        }.padding(26).background(Color.surface,in:RoundedRectangle(cornerRadius:20)).shadow(color:.black.opacity(0.25),radius:20,y:8).padding(40).focusSection()
    }
}

/// The view of a step. Neighbouring steps on the globe or in one battle keep it, so that it flies or plays on.
private struct StoryStage: View {
    let view:Story.View
    let tr:Lang
    var body: some View {
        ZStack {
            switch view.kind {
            case "map": AtlasTV(area:view.area ?? "A",chart:"",query:"",look:view.years.map { .init(from:$0[0],to:$0[1]) })
            case "battle": if let battle=BattleInfo.all.first(where:{ $0.id==view.id }) {BattleTV(battle,phase:view.phase).id(battle.id)}
            case "city": CityTV(view.id ?? "").id(view.id)
            case "march": StoryMarch(step:view.moment ?? 1,tr:tr)
            case "piece": if let piece=NapoleonPiece.all.first(where:{ $0.id==view.id }) {hung(piece.picture,piece.ratio,piece.wall,piece.name,piece.about.first ?? ["",""],piece.credit)}
            case "art": if let data=ArtData.shared,let work=data.works.first(where:{ $0.id==view.id }) {
                let by=data.person(work.by)
                hung("art/works/\(work.id).webp",nil,"#3f4a45",work.name,[0,1].map { l in [by?.name[l] ?? "",ArtData.year(work.year,work.about,Lang(de:l==1))].filter { !$0.isEmpty }.joined(separator:", ") },[0,1].map { work.picture?.credit(Lang(de:$0==1)) ?? "" })
            }
            case "ship": if let ship=ShipData.shared?.ships.first(where:{ $0.id==view.id }) {StoryShip(ship:ship,tr:tr).id(ship.id)}
            default: Color.tint
            }
        }.environment(\.tale,view)
    }
    /// A painting on its wall.
    private func hung(_ file:String,_ ratio:Double?,_ wall:String,_ name:[String],_ about:[String],_ credit:[String])->some View {
        ZStack {
            RadialGradient(colors:[Color(hex:wall).mix(with:.white,by:0.2),Color(hex:wall).mix(with:.black,by:0.15)],center:.center,startRadius:0,endRadius:1000)
            HStack(spacing:70) {
                if let ratio {
                    let high=min(680,1100/ratio)
                    GiltFrame {DrawingImage(file:file,size:1800,ground:.clear).frame(width:high*ratio,height:high)}
                }else {DrawingImage(file:file,size:1800,ground:.clear).frame(maxWidth:1100,maxHeight:740)}
                VStack(alignment:.leading,spacing:10) {
                    Text(tr(name)).font(.story(40)).fixedSize(horizontal:false,vertical:true)
                    Text(tr(about)).font(.system(size:26)).opacity(0.85)
                    Text(tr(credit)).font(.system(size:18)).opacity(0.75).padding(.top,8).fixedSize(horizontal:false,vertical:true)
                }.foregroundStyle(.white).frame(maxWidth:460,alignment:.leading)
            }.padding(.horizontal,80)
        }.accessibilityElement(children:.combine)
    }
}
/// The chart of Minard: the army marches up to the step.
private struct StoryMarch: View {
    let step:Int
    let tr:Lang
    @State private var day=0.0
    @Environment(\.accessibilityReduceMotion) private var calm
    var body: some View {
        if let data=MarchData.shared {
            let now=data.steps[min(data.steps.count,max(1,step))-1]
            ZStack {
                Color(hex:"#e9e0ca")
                HStack(spacing:50) {
                    MarchChart(data:data,day:day,tr:tr).frame(width:1300,height:1300*0.46).padding(12).background(Color(hex:"#3d2a1c")).shadow(color:.black.opacity(0.35),radius:12,y:8)
                    VStack(alignment:.leading,spacing:10) {
                        Text(tr(now.date)).font(.system(size:26)).foregroundStyle(Color.quiet)
                        Text(tr.number(now.men)).font(.story(64)).monospacedDigit()
                        Text(tr("men","Mann")).font(.system(size:28)).foregroundStyle(Color.quiet)
                    }.frame(width:300,alignment:.leading)
                }
            }
            .onAppear {if calm {day=now.day} else {withAnimation(.linear(duration:9)) {day=now.day}}}
            .accessibilityElement(children:.combine)
        }
    }
}
/// The model of a ship, slowly turning.
private struct StoryShip: View {
    let ship:ShipData.Ship
    let tr:Lang
    @State private var stand:ShipStand?
    @Environment(\.accessibilityReduceMotion) private var calm
    var body: some View {
        ZStack {
            RadialGradient(colors:[Color(hex:"#f8faf9"),Color(hex:"#dfe8e8")],center:UnitPoint(x:0.5,y:0.3),startRadius:0,endRadius:1000)
            if let stand,stand.parts != nil {StandPicture(stand:stand,frame:stand.frame)} else {ProgressView()}
        }
        .onFrame { dt,input in
            if !calm {stand?.turn(-dt*5,0)}
            stand?.tick(dt,input)
        }
        .task {
            let next=ShipStand(ship.own==true ? "own-"+ship.id:ship.model)
            await next?.build(title:tr(ship.name),sub:ship.sort(tr)+" · "+ship.years(tr),year:ship.from)
            if !Task.isCancelled {stand=next}
        }
        .accessibilityElement().accessibilityLabel(tr("Model: ","Modell: ")+tr(ship.name)).accessibilityIdentifier("storyShip")
    }
}
