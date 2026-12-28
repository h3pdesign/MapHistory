import SwiftUI

/// A city as a model on its table, going through the years. Packed by scripts/tv-sites.mjs from the website's src/cities.
struct CityTable: Decodable, Sendable, Identifiable {
    struct Sight:Decodable,Sendable {let name:[String];let at:Int}
    struct Period:Decodable,Sendable {
        let year,age:Int
        let when,name:[String]
        let picture:String
        /// How many metres of the city stand on the table, if not all of it.
        let wide:Double?
        let sights:[Sight]
    }
    let id,wall:String
    let name,years,about:[String]
    let hall:NapoleonPiece.Hall
    let usual:Int
    let periods:[Period]
    static let all:[CityTable]=CollectionFiles.read("museums/city-tables") ?? []
}

struct CityTableTV: View {
    @State private var id:String
    @State private var at=0
    @State private var playing=false
    @AppStorage("languageDE") private var de=Lang.preferred
    init(id:String) {
        _id=State(initialValue:id)
        _at=State(initialValue:Self.usual(id))
    }
    private static func usual(_ id:String)->Int {CityTable.all.first { $0.id==id }.flatMap { c in c.periods.firstIndex { $0.year==c.usual } } ?? 0}
    var body: some View {
        let tr=Lang(de:de)
        Group {
            if let city=CityTable.all.first(where:{ $0.id==id }) {page(city,city.periods[min(at,city.periods.count-1)],tr)}
            else {ContentUnavailableView(tr("Page not available","Seite nicht verfügbar"),systemImage:"exclamationmark.triangle")}
        }.frame(maxWidth:.infinity,maxHeight:.infinity).foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
        .task(id:playing) {
            guard playing,let last=CityTable.all.first(where:{ $0.id==id })?.periods.count else {return}
            if at+1==last {choose(0)}
            while !Task.isCancelled,at+1<last {
                try? await Task.sleep(for:.seconds(2.6))
                if Task.isCancelled {return}
                choose(at+1)
            }
            playing=false
        }
        .onPlayPauseCommand {playing.toggle()}
        .onDisappear {playing=false}
    }
    private func choose(_ i:Int) {withAnimation(.easeInOut(duration:0.9)) {at=i}}
    private func page(_ city:CityTable,_ now:CityTable.Period,_ tr:Lang)->some View {
        let room=CityTable.all.filter { $0.hall.number==city.hall.number },here=room.firstIndex { $0.id==city.id } ?? 0
        let others=Array((room[(here+1)...]+room[..<here]).prefix(3))
        return HStack(spacing:0) {
            VStack(spacing:16) {
                ZStack {
                    DrawingImage(file:now.picture,size:1200,ground:.clear).frame(width:1080,height:720).id(now.picture).transition(.opacity)
                }.frame(width:1080,height:720).accessibilityElement().accessibilityLabel(tr(city.name)+", "+tr(now.when)+", "+tr(now.name))
                HStack(spacing:0) {
                    Spacer()
                    NavigationLink(value:Destination.city(city.id,year:now.year)) {Label(tr("Fly through it in 3D","In 3D hindurchfliegen"),systemImage:"cube")}.buttonStyle(.tv).accessibilityIdentifier("flyCity")
                    Spacer()
                }.focusSection()
                HStack(alignment:.firstTextBaseline,spacing:18) {
                    Text(tr(now.when)).font(.story(46)).monospacedDigit().accessibilityIdentifier("tableYear")
                    Text(tr(now.name)).font(.system(size:27))
                    if let wide=now.wide {Text(tr("A piece of the city, \(Int(wide)) metres wide","Ein Stück der Stadt, \(Int(wide)) Meter breit")).font(.system(size:20)).opacity(0.75)}
                }.lineLimit(1).minimumScaleFactor(0.7)
                ScrollViewReader { reader in
                ScrollView(.horizontal) {
                    HStack(spacing:12) {
                        Button {playing.toggle()} label: {Label(playing ? tr("Pause","Anhalten"):tr("Through the years","Durch die Jahre"),systemImage:playing ? "pause.fill":"play.fill")}.buttonStyle(.tv).accessibilityIdentifier("playTable")
                        ForEach(city.periods.indices,id:\.self) { i in Button(tr(city.periods[i].when)) {playing=false;choose(i)}.buttonStyle(.tv(on:i==at)).accessibilityIdentifier("table \(i+1)") }
                    }.padding(.vertical,10).padding(.horizontal,40)
                }.scrollIndicators(.hidden).focusSection().onChange(of:at,initial:true) {withAnimation {reader.scrollTo(at,anchor:.center)}}
                }
            }.frame(width:1180).frame(maxHeight:.infinity).foregroundStyle(.white).focusSection()
            .background {LinearGradient(colors:[Color(hex:city.wall).mix(with:.white,by:0.06),Color(hex:city.wall).mix(with:.black,by:0.3)],startPoint:.top,endPoint:.bottom)}
            ScrollView {
                VStack(alignment:.leading,spacing:16) {
                    Text(tr(city.years)).font(.system(size:23)).foregroundStyle(Color.quiet)
                    Text(tr(city.name)).font(.story(48)).accessibilityAddTraits(.isHeader).accessibilityIdentifier("tableCity")
                    Reading {Text(tr(city.about))}.padding(.horizontal,-16)
                    if !now.sights.isEmpty {
                        Text(tr("Stand before it in 3D","In 3D davorstehen")).font(.story(30)).padding(.top,12)
                        ForEach(now.sights,id:\.at) { s in NavigationLink(tr(s.name),value:Destination.city(city.id,year:now.year,sight:s.at)).buttonStyle(.tv(.row)).accessibilityIdentifier("sight \(s.at)") }
                    }
                    if !others.isEmpty {
                        Text(tr("In the same hall","Im selben Saal")).font(.story(30)).padding(.top,12)
                        ForEach(others) { c in
                            Button {playing=false;id=c.id;at=Self.usual(c.id)} label: {
                                HStack(spacing:16) {DrawingImage(file:"museums/cities/\(c.id).webp",size:330,ground:.clear).frame(width:150,height:100);Text(tr(c.name))}.frame(maxWidth:.infinity,alignment:.leading)
                            }.buttonStyle(.tv(.row))
                        }
                    }
                }.padding(.horizontal,16).padding(.top,60).padding(.bottom,60).frame(maxWidth:.infinity,alignment:.leading)
            }.padding(.leading,38).padding(.trailing,64).focusSection().id(id)
        }
    }
}
