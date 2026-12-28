import SwiftUI
import simd

/// State of History of the World and Discovering the World, which share one map.
@MainActor @Observable
final class AtlasModel {
    static let periods:[(from:Int,to:Int,name:[String])]=[
        (.min,.max,["All periods","Alle Epochen"]),(-10000,500,["Before 500","Vor 500"]),(500,1492,["500–1491","500–1491"]),(1492,1600,["1492–1599","1492–1599"]),
        (1600,1700,["1600–1699","1600–1699"]),(1700,1800,["1700–1799","1700–1799"]),(1800,1900,["1800–1899","1800–1899"]),(1900,.max,["Since 1900","Ab 1900"])]
    static let kinds:[(id:String,name:[String])]=[("",["All types","Alle Arten"]),("sea",["Sea","Seefahrt"]),("river",["River","Fluss"]),("land",["Land","Landweg"]),("polar",["Polar","Polarreise"]),("air",["Air","Luftfahrt"])]
    private static let inks=["endeavour":"#0063cd","resolution":"#d54a08","discovery":"#b20a71","rhein":"#008256","russland":"#7941bf"]
    static let cook=["endeavour","resolution","discovery"]

    let camera=WorldCamera()
    var discovery:Bool
    var chart:Chart
    var opacity=0.75
    /// Regions open with their map, or with all maps of the visible years, unless another sheet is already on.
    @ObservationIgnored private var automatic=false
    func choose(chart id:String) {endSail();automatic=false;chart = .named(id)}
    private func regionChart() {
        // Inventions, naval battles and shipwrecks stand on the plain relief, where the routes of centuries would hide them.
        if ["9","n","z"].contains(area) {
            if automatic {automatic=false;chart = .relief}
        }else if chart.id.isEmpty || automatic {chart = .named(AtlasData.area(area)?.map ?? "period");automatic=true}
    }
    /// Journeys, campaigns and trade on the drawn maps, and their roads.
    var routes=true
    var roads=true
    /// The roads of Europe and the Roman world. Off at first, as on the website.
    var europeRoads=false
    /// The railways of the world by year. Off at first, as on the website.
    var rails=false
    /// The lesser towns, castles and other places of the drawn maps.
    var smallTowns=true
    /// The Protestant and Catholic areas, two layers that are off at first, as on the website.
    var protestant=false
    var catholic=false
    /// The ice of both poles, off at first, as on the website.
    var ice=false
    /// The years for the ice: the visible ones, or those of the journeys. Nil where the website offers no ice, see src/ice.js.
    var iceYears:(Int,Int)? {
        if discovery {
            let years=visibleRoutes.flatMap(\.expedition.years)
            return (years.min() ?? 2026,years.max() ?? 2026)
        }
        return chart.vector && !scope.isEmpty && AtlasData.area(area)?.ice==true && span.1>=1550 ? span:nil
    }
    /// They have data from the Reformation to 1700, see src/confessions.js.
    var offersFaiths:Bool {span.0<=1700 && span.1>=1517}
    var gain=3.0
    private(set) var failed=false

    /// Journeys to show first: nil for any one of them, "cook" for Cook and Forster, otherwise a type or an empty text for all.
    @ObservationIgnored private var journeys:String?

    /// An event that opens at the start, by its number.
    @ObservationIgnored private var first:Int?
    /// Years to open with, and a longitude and latitude or another region to look at.
    struct Look:Hashable {let from,to:Int;var at:[Double]?;var region:String?;var person:String?;var work:String?;var order:String?;var zoom:Double?;/** A war or voyage of src/voyages.js that plays. */var voyage:String?}
    @ObservationIgnored private var look:Look?
    init(area:String,chart:String,query:String,event:Int?=nil,look:Look?=nil) {
        discovery=false
        first=event
        self.chart=chart.isEmpty ? .relief:.named(chart)
        self.area=area
        eventQuery=query
        if query.isEmpty,let years=AtlasData.area(area)?.years {range=(years[0],years[1]);preset=true}
        hush()
        self.look=look
        if let look {range=(look.from,max(look.from+1,look.to));preset=false}
        regionChart()
    }
    /// The journey that plays at the start.
    @ObservationIgnored private var trip:String?
    init(journeys:String?,trip:String?=nil) {
        discovery=true
        self.trip=trip
        chart = .named("roberts1784")
        self.journeys=journeys
        tripKind=journeys=="cook" ? "":journeys ?? ""
    }

    /// A section that a button of a map leads to.
    var linked:Destination?

    func start() {
        DrawnMap.shared.act={ [weak self] in self?.act($0) }
        if events.isEmpty,let name=look?.order {DrawnMap.shared.order(name,move:look?.at==nil)}
        if events.isEmpty,let key=look?.person {
            if area==HistoriansData.area {DrawnMap.shared.historian(key)} else {DrawnMap.shared.person(key,look?.work)}
        }
        camera.limit={ [weak self] lon,lat in self?.discovery==true ? 80:AtlasData.closest(lon,lat) }
        guard events.isEmpty,!failed else {return}
        do {
            events=try Archive.events()
            expeditions=try Archive.expeditions()
        }catch {failed=true;return}
        #if DEBUG
        eventQuery=UserDefaults.standard.string(forKey:"find") ?? eventQuery
        #endif
        let event=events.first { $0.id==first }
        // An event opens on the map of its own theme, if the link names no other.
        if let event,area=="A",look==nil {area=event.groups==ArtData.mark ? ArtData.mark:AtlasData.theme(of:event)}
        filterEvents()
        filterExpeditions()
        tune()
        if discovery {if journeys=="cook" {showCook()} else {show(journeys==nil ? expeditions.randomElement().map { [$0] } ?? []:found)}} else {home(jump:true)}
        if let event {visit(event)}
        if let journey=expeditions.first(where:{ $0.id==trip }) {play([journey])}
        if let hunt=AtlasData.hunts.first(where:{ $0.id==look?.voyage }) {play(hunt)}
        Task.detached(priority:.utility) {_=ArtData.shared;_=InventorData.shared}
        if let event,let zoom=look?.zoom {camera.jump(lon:event.position.x,lat:event.position.y,zoom:zoom)}
        else if let at=look?.at {camera.jump(lon:at[0],lat:at[1],zoom:at.count>2 ? at[2]:40)}
        else if let v=look?.region.flatMap(AtlasData.area)?.view {camera.jump(lon:v[0],lat:v[1],zoom:v[2])}
        #if DEBUG
        let at=(UserDefaults.standard.string(forKey:"at") ?? "").split(separator:",").compactMap { Double($0) }
        if UserDefaults.standard.bool(forKey:"flat") {camera.set(flat:true)}
        if let id=UserDefaults.standard.string(forKey:"region") {area=id}
        let years=(UserDefaults.standard.string(forKey:"years") ?? "").split(separator:",").compactMap { Int($0) }
        if years.count==2 {range=(years[0],years[1]);preset=false;slice()}
        rails=UserDefaults.standard.bool(forKey:"rails")
        ice=UserDefaults.standard.bool(forKey:"ice")
        europeRoads=UserDefaults.standard.bool(forKey:"europeRoads")
        protestant=UserDefaults.standard.bool(forKey:"faiths");catholic=protestant
        smallTowns=UserDefaults.standard.object(forKey:"smallTowns")==nil || UserDefaults.standard.bool(forKey:"smallTowns")
        if at.count==3 {camera.jump(lon:at[0],lat:at[1],zoom:at[2])}
        if let key=UserDefaults.standard.string(forKey:"event"),let event=events.first(where:{ String($0.id)==key || "\($0.year) \($0.title[0])"==key }) {visit(event)}
        if let id=UserDefaults.standard.string(forKey:"journey"),let e=expeditions.first(where:{ $0.id==id }) {play([e])}
        if let id=UserDefaults.standard.string(forKey:"hunt"),let hunt=AtlasData.hunts.first(where:{ $0.id==id }) {play(hunt)}
        #endif
    }

    // History ----------------------------------------------------------------
    @ObservationIgnored private(set) var events:[Event]=[]
    var area="A" {didSet {if area != oldValue {openArea()}}}
    /// True while the visible years are those with which the region opened.
    @ObservationIgnored private var preset=false
    private func openArea() {
        closeEvent();endSail();hush()
        // Years of the person's own choice stay in the view of all regions.
        if area != "A" || preset || range==nil {
            range=AtlasData.area(area)?.years.map { ($0[0],$0[1]) }
            preset=range != nil
        }
        filterEvents();regionChart();home()
    }
    /// The routes of every army and ship would lie over the works, so the theme of culture and art begins without them.
    @ObservationIgnored private var quiet=false
    @ObservationIgnored private var routesBefore=true
    private func hush() {
        guard (area==ArtData.mark) != quiet else {return}
        quiet.toggle()
        if quiet {routesBefore=routes}
        routes = !quiet && (routesBefore || routes)
    }
    /// Works of art and music in the other themes. Off at first, as on the website.
    var arts=false {didSet {closeEvent();filterEvents()}}
    var inventions=true {didSet {closeEvent();filterEvents()}}
    var kind="" {didSet {closeEvent();filterEvents()}}
    var highlights=false {didSet {closeEvent();filterEvents()}}
    var eventQuery="" {didSet {if eventQuery != oldValue {
        if preset {range=nil;preset=false}
        closeEvent();filterEvents()
    }}}
    private(set) var range:(Int,Int)?
    private(set) var scope:[Event]=[]
    private(set) var rows:[Event]=[]
    private(set) var ranked:[Event]=[]
    private(set) var placeCount=0
    private(set) var selected:Event?
    private(set) var group:[Event]=[]
    var playing=false {didSet {elapsed=0}}
    @ObservationIgnored private var elapsed=0.0
    @ObservationIgnored private var clusters:[Int:[Cluster]]=[:]

    var extent:(Int,Int) {(scope.first?.year ?? -1,scope.last?.year ?? 1)}
    var span:(Int,Int) {range ?? extent}
    var index:Int? {selected.flatMap { s in rows.firstIndex { $0.id==s.id } }}

    /// The middle of the visible years, where the family trees of Europe can open. Nil elsewhere and before them.
    var rulingYear:Int? {
        guard !discovery,let v=AtlasData.area(area)?.view,v[0] >= -25,v[0]<=45,v[1]>=34,span.1>=324 else {return nil}
        return (max(324,span.0)+min(span.1,FamilyTrees.years.upperBound))/2
    }
    func home(jump:Bool=false) {
        if discovery {return overview()}
        guard let v=AtlasData.area(area)?.view else {return}
        if jump {camera.jump(lon:v[0],lat:v[1],zoom:v[2])} else {camera.fly(lon:v[0],lat:v[1],zoom:v[2])}
    }
    private func filterEvents() {
        playing=false
        let region=AtlasData.area(area),layer=inventions || area=="9"
        func matching(_ arts:Bool)->[Event] {events.filter { event in
            let invention=event.groups.contains("9"),work=event.groups==ArtData.mark
            return (area=="A" || event.groups.contains(area) || (invention || work) && region?.covers(event)==true) && (layer || !invention) && (arts || !work) &&
                (kind.isEmpty || event.category==kind || kind=="b" && event.category=="w") && (!highlights || event.importance==2) && Archive.matches(event.terms,eventQuery)
        }}
        scope=matching(arts || area==ArtData.mark)
        // A search for a painter or composer finds the works even while the switch is off.
        if scope.isEmpty,!eventQuery.trimmingCharacters(in:.whitespaces).isEmpty {scope=matching(true)}
        if let r=range,scope.isEmpty || r.1<extent.0 || r.0>extent.1 {range=nil}
        slice()
    }
    /// The events of one person, while a map of the region keeps to them.
    @ObservationIgnored private var own:(area:String,events:Set<String>)?
    private func slice() {
        let (low,high)=span
        rows=range==nil ? scope:scope.filter { $0.year>=low && $0.year<=high }
        if let own,own.area==area {rows=rows.filter { own.events.contains("\($0.year) "+$0.title[0]) }}
        ranked=rows.sorted { ($1.importance,$0.year)<($0.importance,$1.year) }
        placeCount=Set(rows.map(\.position)).count
        clusters=[:]
        if selected != nil,index==nil {closeEvent()}
        tune()
    }
    /// The music follows the region with its visible years, the open event or the journey.
    private func tune() {
        if let trip=tour?.route.expedition {Music.shared.set(.init(area:trip.kind=="polar" ? "a":"x",from:trip.year,to:trip.year,places:trip.words))}
        else if discovery,!life,!shown.isEmpty {
            // Journeys that only stand on the map are heard as well, together.
            let trips=shown.map(\.expedition),years=trips.map(\.year)
            Music.shared.set(.init(area:trips.allSatisfy { $0.kind=="polar" } ? "a":"x",from:years.min() ?? 1768,to:years.max() ?? 1790,places:trips.reduce(into:[]) { $0.formUnion($1.words) }))
        }
        else if discovery {Music.shared.set(.init(area:"x",from:1768,to:1790,first:"grenadiers"))}
        else if !scope.isEmpty {Music.shared.set(.init(area:area,from:selected?.year ?? span.0,to:selected?.year ?? span.1))}
    }
    /// Move or resize the visible years, measured on the strip that shows them.
    func shift(_ by:Double=0,zoom:Double=1) {
        guard !scope.isEmpty else {return}
        playing=false
        let x=TimeScale(extent.0,extent.1,width:1000),a=x(span.0),b=x(span.1),size=min(1000,max(8,(b-a)*zoom))
        var centre=(a+b)/2
        if zoom<1,range==nil,let selected {centre=x(selected.year)}
        let from=max(0,min(1000-size,centre-size/2+by*(b-a)))
        let low=x.invert(from),high=x.invert(from+size)
        range=low<=extent.0 && high>=extent.1 || high<=low ? nil:(low==0 ? 1:low,high==0 ? -1:high)
        preset=false
        slice()
    }
    /// The chapter of the region's introduction that the visible years show.
    var chapter:Int? {scope.isEmpty ? nil:Introduction.of(area)?.chapter(at:span)}
    func open(_ chapter:Introduction.Chapter) {
        guard !scope.isEmpty else {return}
        endSail();playing=false;preset=false
        let (low,high)=chapter.span,(first,last)=extent
        range=(max(low,min(high,first)),min(high,max(low,last)))
        slice()
    }
    /// The events to which the chapter leads.
    var chapterEvents:[Event] {chapter.flatMap { Introduction.of(area)?.chapters[$0].events.compactMap(event(named:)) } ?? []}
    /// An event by its year and English title, as the introductions name it.
    private func event(named key:String)->Event? {
        guard let cut=key.firstIndex(of:" "),let year=Int(key[..<cut]) else {return nil}
        let title=key[key.index(after:cut)...]
        return events.first { $0.year==year && $0.title[0]==title }
    }
    func allYears() {endSail();range=nil;preset=false;slice()}
    /// Counts the changes of the years that came from the buttons of a map.
    private(set) var heard=0
    private func act(_ m:MapMessage) {
        if let count=m.heard {
            endSail()
            heard=count
            playing=false
            range=m.years.flatMap { $0.count==2 ? ($0[0],$0[1]):nil }
            preset=false
            slice()
        }
        if let only=m.only {own=only.isEmpty ? nil:(area,Set(only));slice()}
        if m.routes==true {routes=true}
        if m.roads==true {europeRoads=true}
        if let c=m.camera,c.count==3 {camera.fly(lon:c[0],lat:c[1],zoom:c[2])}
        if m.home==true {home()}
        if let next=m.voyage,!discovery {
            closeEvent()
            sail=Sail(voyage:next)
            lookAtMoment()
            playing=next.moments.count>1
            if let m=awaited {seekMoment(m);awaited=nil}
            else if let now=opening {seekMoment(next.moments.lastIndex { $0.at<=now } ?? 0)}
            opening=nil
            #if DEBUG
            if UserDefaults.standard.object(forKey:"moment") != nil {seekMoment(UserDefaults.standard.integer(forKey:"moment"))}
            #endif
        }
        if let id=m.area,!discovery {area=id}
        if let link=m.link,let page=Destination(link:link) {linked=page}
        if let id=m.follow,let trip=expeditions.first(where:{ $0.id==id }) {play([trip])}
    }

    /// The life of an inventor on the map of the inventors, or one of the works.
    func show(inventor person:String,work:String?=nil) {
        closeEvent()
        playing=false
        area=InventorData.area
        DrawnMap.shared.person(person,work)
    }

    /// What the engine should draw. A flight asks for its end, so that the picture is there on arrival.
    func frame(size:CGSize,scale:Double,german:Bool,events:(WorldProjection)->[MapFrame.Box])->MapFrame? {
        let cold=ice ? iceYears:nil
        guard chart.vector || discovery && cold != nil,size.width>0 else {return nil}
        let k=DrawnPicture.points,view=camera.target,moving=camera.steered
        let p=WorldProjection(size:size,view:view,gain:gain),room=moving ? 1.25:1
        var f=MapFrame(chart:chart.id,area:area,german:german,globe:!view.flat,lon:view.lon,lat:view.lat,tilt:view.flat ? view.tilt*Double.pi/180:0,zoom:view.zoom)
        f.width=(size.width*room/k).rounded();f.height=(size.height*room/k).rounded()
        f.scale=p.radius/k;f.density=k*scale/room
        f.alpha=opacity;f.river=BattleTone.river ?? "#2f7480"
        f.history = !discovery;f.shipSize=ShipSize.percent;f.shipStyle=ShipSize.look
        if let cold {f.ice=[cold.0,cold.1]}
        f.years=[span.0,span.1];f.extent=[extent.0,extent.1];f.heard=heard
        if let sail {f.voyage=sail.voyage.count;f.clock=sail.time}
        f.routes=routes;f.roads=roads;f.europeRoads=europeRoads;f.smallTowns=smallTowns;f.protestant=protestant;f.catholic=catholic;f.rails=rails;f.moving=moving
        if !discovery {
            let dx=(f.width-size.width/k)/2,dy=(f.height-size.height/k)/2
            f.foot=50+dy
            f.boxes=events(p).map { MapFrame.Box(left:$0.left/k+dx,top:$0.top/k+dy,right:$0.right/k+dx,bottom:$0.bottom/k+dy,text:$0.text) }
        }
        return f
    }

    func choose(_ event:Event,near:[Event]?=nil,centre:Bool=true) {
        DrawnMap.shared.closeCard()
        selected=event
        group=near ?? rows.filter { $0.position==event.position }
        if event.route.isEmpty {
            if trail {shown=[];trail=false}
        }else if let e=expeditions.first(where:{ $0.id==event.route }),let route=try? Archive.route(e) {
            shown=[route];excluded=[];trail=true
        }
        tune()
        guard centre else {return}
        let zoom=event.category=="x" ? 1.7:max(4,AtlasData.area(area)?.view[2] ?? 4)
        camera.fly(lon:event.position.x,lat:event.position.y,zoom:zoom)
    }
    /// Events before and after an event, with the reason why they belong together.
    func ties(of event:Event)->[(event:Event,reason:[String])] {
        (Connections.of(event)?.ties ?? []).compactMap { tie in events.first { $0.id==tie.id }.map { ($0,tie.reason) } }.sorted { $0.0.year<$1.0.year }
    }
    /// The other regions to which an invention or a work of art belongs.
    static func themes(of event:Event,except area:String="")->[AtlasData.Area] {
        guard event.groups.contains("9") || event.groups.contains(ArtData.mark) else {return []}
        return event.groups.filter { !"AUMn9".contains($0) && String($0) != area }.compactMap { AtlasData.area(String($0)) }
    }
    /// Leads from the card of an event to another one, or to the same one in another region.
    func visit(_ event:Event,in region:String?=nil) {
        playing=false
        if let region {area=region}
        if !scope.contains(where:{ $0.id==event.id }) {
            eventQuery="";kind="";highlights=false
            if event.groups.contains("9") {inventions=true}
            if event.groups==ArtData.mark {arts=true}
            if !scope.contains(where:{ $0.id==event.id }) {area="A"}
        }
        let (low,high)=span
        if event.year<low || event.year>high {
            let half=max(25,(high-low)/2),(first,last)=extent
            range=(max(first,event.year-half),min(last,event.year+half))
            preset=false
            slice()
        }
        choose(event)
    }
    func closeEvent() {
        selected=nil;group=[]
        if trail {shown=[];trail=false}
    }
    func stepEvent(_ by:Int) {
        guard !rows.isEmpty else {return}
        choose(rows[min(rows.count-1,max(0,(index ?? (by>0 ? -1:rows.count))+by))])
    }
    func groups(_ projection:WorldProjection)->[Cluster] {
        // Steps of half a power of two let one grouping serve a range of scales.
        let step=Int((2*log2(66/projection.radius)).rounded(.up))
        if let ready=clusters[step] {return ready}
        let made=cluster(ranked,angle:pow(2,Double(step)/2))
        clusters[step]=made
        return made
    }

    // Expeditions --------------------------------------------------------------
    private(set) var expeditions:[Expedition]=[]
    var tripQuery="" {didSet {if tripQuery != oldValue {filterExpeditions()}}}
    var period=0 {didSet {filterExpeditions()}}
    var tripArea = -1 {didSet {filterExpeditions()}}
    var tripKind="" {didSet {filterExpeditions()}}
    private(set) var found:[Expedition]=[]
    var picked=Set<String>()
    private(set) var shown:[Route]=[]
    private(set) var life=false
    var excluded=Set<String>()
    private(set) var trail=false
    private(set) var station:Int?

    var selection:[Expedition] {picked.isEmpty ? found:expeditions.filter { picked.contains($0.id) }}
    var visibleRoutes:[Route] {shown.filter { !excluded.contains($0.id) }}
    var stations:[(route:Route?,stop:Stop)] {
        visibleRoutes.flatMap { r in r.stops.map { (r,$0) } }+(life && !excluded.contains("life") ? Archive.life.map { (nil,$0) }:[])
    }
    func color(_ id:String)->Color {
        if id=="life" {return Color(hex:"#536375")}
        if let ink=Self.inks[id] {return Color(hex:ink)}
        let i=Double(shown.firstIndex { $0.id==id } ?? 0)
        return Color(hue:(i*137.508).truncatingRemainder(dividingBy:360)/360,saturation:0.857,brightness:0.595)
    }
    private func filterExpeditions() {
        let p=Self.periods[period]
        found=expeditions.filter { $0.year>=p.from && $0.year<p.to && (tripArea<0 || $0.areas.contains(tripArea)) && (tripKind.isEmpty || $0.kind==tripKind) && Archive.matches($0.sought,tripQuery) }
    }
    func show(_ list:[Expedition]) {
        endTour()
        shown=list.compactMap { try? Archive.route($0) }
        life=false;trail=false;station=nil;excluded=[]
        if discovery {tune();overview()}
    }
    func showCook() {
        show(expeditions.filter { Self.inks[$0.id] != nil })
        life=true
        tune()
        overview()
    }
    func clearRoutes() {shown=[];life=false;trail=false;station=nil;tune()}
    func overview() {
        if tour != nil {return recentre()}
        station=nil
        let flat=camera.view.flat
        if life {return camera.fly(lon:flat ? 135:155,lat:flat ? 0:-24,zoom:1)}
        let routes=visibleRoutes
        guard let first=routes.first?.stops.first?.position,routes.count<12 else {return camera.fly(lon:20,lat:flat ? 0:20,zoom:1)}
        // Centre the journeys and leave room for their farthest stop.
        let all=routes.flatMap(\.stops).map(\.position),sum=all.reduce(SIMD3<Double>.zero) { $0+$1.vector }
        let centre=(sum*sum).sum()<1e-3 ? first:Position(sum)
        let reach=all.map { centre.distance(to:$0) }.max() ?? 1
        camera.fly(lon:centre.x,lat:flat && reach>0.8 ? 0:centre.y,zoom:min(20,max(1,(flat ? 1.5:0.85)/max(0.02,reach))))
    }
    func chooseStation(_ i:Int) {
        guard stations.indices.contains(i) else {return}
        station=i
        let p=stations[i].stop.position
        camera.fly(lon:p.x,lat:p.y,zoom:max(camera.target.zoom,camera.view.flat ? 2.5:1.5))
    }
    func stepStation(_ by:Int) {
        guard !stations.isEmpty else {return}
        chooseStation(min(stations.count-1,max(0,(station ?? (by>0 ? -1:stations.count))+by)))
    }

    // Voyages by day and hour -------------------------------------------------------
    /// The clock of a hunt at sea. Its ships are drawn by the map.
    struct Sail {
        /// Seconds on the way from one moment to the next, and to read it.
        static let read=4.3
        var way:Double {voyage.squadrons==true ? 6.5:4.2}
        /// As readingTime() of src/readingTime.js: three seconds to find it on the map, then about 17 letters a second.
        func reading(_ german:Bool)->Double {
            let i=german ? 1:0
            return max(Self.read,3+0.06*Double(moment.name[i].count+moment.text[i].count))
        }
        let voyage:Voyage
        /// The last moment reached, the seconds since then and the time in minutes.
        var at=0,passed=0.0,time:Double
        init(voyage:Voyage) {self.voyage=voyage;time=voyage.moments[0].at}
        var moment:Voyage.Moment {voyage.moments[at]}
        var last:Bool {at==voyage.moments.count-1}
        var part:Double {(time-voyage.moments[0].at)/max(1,voyage.moments.last!.at-voyage.moments[0].at)}
        mutating func go(_ i:Int) {at=min(voyage.moments.count-1,max(0,i));passed=0;time=moment.at}
        /// Moves on and returns true when a new moment is reached.
        mutating func advance(_ dt:Double,read:Double)->Bool {
            guard !last else {return false}
            passed+=dt
            let next=voyage.moments[at+1].at,part=min(1,max(0,(passed-read)/way))
            if part==1 {go(at+1);return true}
            // The map needs a moment for each picture, so the clock moves in small steps.
            time=(moment.at+(next-moment.at)*(part*90).rounded()/90)
            return false
        }
    }
    private(set) var sail:Sail?
    /// Opens the region of a hunt and plays it there.
    func play(_ hunt:AtlasData.Hunt) {
        closeEvent()
        endSail()
        if area != hunt.area {area=hunt.area}
        chart = .named(AtlasData.area(hunt.area)?.map ?? hunt.file)
        hunting=hunt.id;awaited=nil;harbour=nil;opening=hunt.now;crossed=nil
        DrawnMap.shared.play(hunt)
    }
    /// The hunt that plays, and the moment at which a guided story waits for it.
    @ObservationIgnored private var hunting:String?
    @ObservationIgnored private var awaited:Int?
    /// The moment up to which the ships sail in a guided story.
    @ObservationIgnored private var harbour:Int?
    /// The minute at which a war opens, and the moment after which the map showed both places.
    @ObservationIgnored private var opening:Double?
    @ObservationIgnored private var crossed:Int?
    /// The war or voyage that plays, if the player offers it with others.
    var hunt:AtlasData.Hunt? {sail==nil ? nil:AtlasData.hunts.first { $0.id==hunting && $0.name != nil }}
    /// What a step of a guided story shows. From an earlier moment of the same hunt its ships sail there.
    func tell(_ v:Story.View) {
        guard !events.isEmpty else {return}
        if let id=v.days,let hunt=AtlasData.hunts.first(where:{ $0.id==id }) {
            let to=v.moment ?? 0
            if let sail,hunting==id {
                if to>sail.at {harbour=to;playing=true} else {seekMoment(to)}
                return
            }
            play(hunt)
            awaited=to
            return
        }
        endSail();closeEvent();playing=false
        if let id=v.area,area != id {area=id;regionChart()}
        if let years=v.years {range=(years[0],max(years[0]+1,years[1]));preset=false;slice()}
        if let event=events.first(where:{ $0.id==v.event }) {
            visit(event)
            camera.fly(lon:event.position.x,lat:event.position.y,zoom:v.zoom ?? 5)
        }else if let at=v.at {camera.fly(lon:at[0],lat:at[1],zoom:40)}
    }
    func seekMoment(_ i:Int) {
        playing=false;harbour=nil;crossed=nil
        sail?.go(i)
        lookAtMoment()
    }
    private func lookAtMoment() {
        if let v=sail?.moment.view,v.count==3 {camera.fly(lon:v[0],lat:v[1],zoom:v[2])}
    }
    /// A view with this moment and the next one, for fleets on several oceans, as between() in src/dayPlayer.js.
    private func cross(_ s:Sail) {
        guard s.voyage.squadrons==true,!s.last,crossed != s.at,let a=s.moment.view,let b=s.voyage.moments[s.at+1].view,a.count==3,b.count==3 else {return}
        crossed=s.at
        func place(_ v:[Double])->SIMD3<Double> {
            let lon=v[0]*Double.pi/180,lat=v[1]*Double.pi/180
            return SIMD3(cos(lat)*cos(lon),cos(lat)*sin(lon),sin(lat))
        }
        let p=place(a),q=place(b),m=p+q,long=simd_length(m)
        guard long>0.01 else {return}
        let wide=acos(min(1,max(-1,simd_dot(p,q))))*180/Double.pi
        camera.fly(lon:atan2(m.y,m.x)*180/Double.pi,lat:asin(m.z/long)*180/Double.pi,zoom:min(a[2],b[2],max(1.3,240/(wide*1.5+12))))
    }
    func endSail() {
        guard sail != nil else {return}
        playing=false
        sail=nil;hunting=nil;harbour=nil
    }

    // Tour ---------------------------------------------------------------------
    struct Tour {
        let queue:[Expedition]
        let index:Int
        let track:VoyageTrack
        let ink:Color
        var time=0.0
        var route:Route {track.route}
        var end:Double {Double(route.stops.count-1)}
        var stop:Int {min(route.stops.count-1,Int(time))}
    }
    private(set) var tour:Tour?
    var speed=1.0
    var follow=true {didSet {if follow {recentre()}}}
    /// The journey that another page opened is still on. Back then leads to that page.
    var visiting:Bool {trip != nil && tour?.route.expedition.id==trip}
    @ObservationIgnored private var fromHistory=false

    func play(_ queue:[Expedition],at i:Int=0) {
        guard queue.indices.contains(i),let route=try? Archive.route(queue[i]),let track=VoyageTrack(route) else {return}
        endSail()
        if !discovery {fromHistory=true;discovery=true}
        let kind=queue[i].kind
        tour=Tour(queue:queue,index:i,track:track,ink:Color(hex:Self.inks[route.id] ?? (kind=="polar" || kind=="air" ? "#006094":kind=="land" ? "#8f3c7c":"#bd480e")))
        follow=true
        tune()
        recentre()
        playing=route.stops.count>1
    }
    private func recentre() {
        guard let tour else {return}
        let stops=tour.route.stops.map(\.position),flat=camera.view.flat
        let reach=stops.map { stops[0].distance(to:$0) }.max() ?? 1
        let zoom=Self.cook.contains(tour.route.id) ? (flat ? 2.1:1.15):min(40,max(1.1,1.2/max(0.02,reach)))*(flat ? 1.55:1)
        let p=tour.track.sample(tour.time).location
        camera.fly(lon:p.x,lat:p.y,zoom:zoom,duration:0.8)
    }
    func seek(_ time:Double) {
        guard var t=tour else {return}
        playing=false
        t.time=min(t.end,max(0,time))
        tour=t
        let p=t.track.sample(t.time).location
        camera.fly(lon:p.x,lat:p.y,zoom:camera.target.zoom)
    }
    func endTour() {
        guard tour != nil else {return}
        tour=nil
        playing=false
        if fromHistory {
            fromHistory=false;discovery=false
            tune()
            if let selected {choose(selected)}
        }else {overview();tune()}
    }

    // Shared controls ------------------------------------------------------------
    func step(_ by:Int) {
        if let tour {seek(by>0 ? floor(tour.time)+1:ceil(tour.time)-1)}
        else if let sail {seekMoment(sail.at+by)}
        else {playing=false;if discovery {stepStation(by)} else {stepEvent(by)}}
    }
    func toggle() {
        if var t=tour {
            if !playing && t.time>=t.end {t.time=0;tour=t}
            playing.toggle()
        }else if sail != nil {
            if !playing,sail?.last==true {sail?.go(0);lookAtMoment()}
            playing.toggle()
        }else if discovery {
            let routes=visibleRoutes.map(\.expedition),current=station.flatMap { stations[$0].route?.id }
            play(routes,at:routes.firstIndex { $0.id==current } ?? 0)
        }else if playing {playing=false}
        else {
            if index==rows.count-1 {selected=nil}
            stepEvent(1)
            playing=true
        }
    }
    func tick(_ dt:Double,_ input:PadInput) {
        let before=camera.view
        defer {camera.settle(since:before)}
        if input.step != 0 {step(input.step)}
        if input.move != .zero,tour != nil,follow {follow=false}
        if playing {
            if var t=tour {
                if t.time<t.end {
                    t.time=min(t.end,t.time+dt*speed/6.5)
                    tour=t
                    elapsed=0
                    if follow {
                        let p=t.track.sample(t.time).location
                        camera.follow(lon:p.x,lat:p.y)
                    }
                }else {
                    elapsed+=dt
                    if t.index+1>=t.queue.count {playing=false}
                    else if elapsed>3.5/speed {play(t.queue,at:t.index+1)}
                }
            }else if sail != nil {
                let read=harbour==nil ? sail!.reading(UserDefaults.standard.object(forKey:"languageDE") as? Bool ?? Lang.preferred):Sail.read
                if harbour==nil,let sail,sail.passed>=read {cross(sail)}
                if sail?.advance(dt*speed,read:read)==true {
                    lookAtMoment()
                    if let harbour,sail!.at>=harbour {playing=false;self.harbour=nil}
                }
                if sail?.last==true {playing=false}
            }else {
                elapsed+=dt
                if elapsed>4.5 {
                    elapsed=0
                    if index==rows.count-1 {playing=false} else {stepEvent(1)}
                }
            }
        }
        camera.advance(dt,input)
    }
    /// Open whatever lies under the crosshair. Returns false over empty map.
    func pick(_ projection:WorldProjection)->Bool {
        let centre=CGPoint(x:projection.size.width/2,y:projection.size.height/2)
        func near(_ p:Position)->Double {projection.point(p).map { hypot($0.x-centre.x,$0.y-centre.y) } ?? .infinity}
        if discovery {
            guard let best=stations.indices.min(by:{ near(stations[$0].stop.position)<near(stations[$1].stop.position) }),near(stations[best].stop.position)<60 else {return false}
            station=best
            return true
        }
        if sail != nil {return false}
        guard let best=groups(projection).min(by:{ near($0.point)<near($1.point) }),near(best.point)<60 else {return false}
        playing=false
        // Selecting an open group again shows its next event, so events that share one place can all be reached.
        if let selected,best.items.count>1,best.items.contains(where:{ $0.id==selected.id }) {
            let all=best.items.sorted { ($0.year,$0.id)<($1.year,$1.id) },i=all.firstIndex { $0.id==selected.id } ?? 0
            choose(all[(i+1)%all.count],near:all,centre:false)
            return true
        }
        // Open a large group on the map first. Places that never separate go to the card.
        if best.items.count>12 {
            let (point,angle)=best.spread,zoom=projection.view.zoom
            let closer=min(AtlasData.closest(point.x,point.y)*2/3,zoom*max(1.8,min(6,0.34*min(projection.size.width,projection.size.height)/max(1e-6,angle*projection.radius))))
            if angle*projection.radius*closer/zoom>90 {
                camera.fly(lon:point.x,lat:point.y,zoom:closer)
                return true
            }
        }
        let all=best.items.sorted { ($0.year,$0.id)<($1.year,$1.id) }
        choose(all.count>1 ? all[0]:best.items[0],near:all,centre:false)
        return true
    }
}
