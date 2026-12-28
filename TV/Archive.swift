import Foundation
import SQLite3

struct Position: Hashable {
    let x,y: Double
    var vector:SIMD3<Double> {
        let a=x*Double.pi/180,b=y*Double.pi/180
        return SIMD3(cos(b)*cos(a),cos(b)*sin(a),sin(b))
    }
    init(x:Double,y:Double) {self.x=x;self.y=y}
    init(_ v:SIMD3<Double>) {
        x=atan2(v.y,v.x)*180/Double.pi
        y=atan2(v.z,hypot(v.x,v.y))*180/Double.pi
    }
    /// Angle between two places in radians.
    func distance(to p:Position)->Double {
        let a=vector,b=p.vector
        return acos(min(1,max(-1,(a*b).sum())))
    }
}

/// One entry of the event database, in both languages.
struct Event: Identifiable, Sendable {
    let id,year,importance: Int
    let approximate: Bool
    let groups,category: String
    let position: Position
    let title,place,note: [String]
    let url,source,route: String
    let terms: String
    func date(_ tr:Lang)->String {(approximate ? tr("c. ","ca. "):"")+tr.year(year)}
}

/// The drawing of an invention and the events that belong together with an event, packed by scripts/tv-collections.mjs.
struct Connections: Decodable, Sendable {
    struct Tie:Decodable,Sendable {let id:Int;let reason:[String]}
    let picture:String?
    /// Number and year of the US patent from which the drawing comes.
    let patent:[Int]?
    let ties:[Tie]
    func caption(_ tr:Lang)->String {
        guard let patent else {return tr("Simplified drawing","Vereinfachte Zeichnung")}
        return tr("Patent drawing, US ","Patentzeichnung, US ")+patent[0].formatted(.number.locale(Locale(identifier:tr.de ? "de":"en")))+" (\(patent[1]))"
    }
    private static let all:[String:Connections]=CollectionFiles.read("connections") ?? [:]
    static func of(_ event:Event)->Connections? {all[String(event.id)]}
}

struct Stop: Identifiable, Sendable {
    let id: String
    let position: Position
    let date,source: String
    let name,note: [String]
}

/// A stretch of a route covered in one way: sea, land, polar, port or river.
struct Leg: Sendable {
    let mode: String
    let points: [Position]
    var dash:[CGFloat] {
        switch mode {
        case "land","polar": [16,9]
        case "air": [3,9]
        case "port": [2,7]
        case "river": [9,5,2,5]
        default: []
        }
    }
}

struct Expedition: Identifiable, Sendable {
    let id,dates,source,kind,terms: String
    let title,people: [String]
    let year: Int
    let areas: [Int]
    let count: Int
    let about: About?
    let ships: [Berth]
    /// The vessel from a stop on, counted from 1, by the way the journey goes there.
    struct Berth: Decodable,Sendable {let mode:String;let from:Int;let name:String?}
    func vessel(_ mode:String,_ stop:Int)->String? {ships.last { $0.mode==mode && $0.from<=stop }?.name}
    /// Who travelled and why it matters: a summary, the main points and a picture with its author and licence.
    struct About: Sendable {
        let summary,caption:[String]
        let points:[[String]]
        let picture,author,licence:String
        func credit(_ tr:Lang)->String {
            let name=licence=="Public domain" ? tr("Public domain","Gemeinfrei"):licence=="No restrictions" ? tr("No restrictions","Ohne Einschränkung"):licence
            let what=tr("Picture: ","Bild: ")+tr(caption).replacing(/\.$/,with:"")
            return what+". "+[author,name,"Wikimedia Commons"].filter { !$0.isEmpty }.joined(separator:" · ")
        }
    }
    /// The words by which it is found, among them the places it calls at.
    var words:Set<String> {Set(terms.split { !$0.isLetter }.map(String.init))}
    /// What a search looks through: the terms of the website, and the German names of the travellers.
    var sought:String {people.count>1 && people[1] != people[0] ? terms+" "+Archive.normalize(people[1]):terms}
    /// The numbers in its dates, such as 1768 and 1771.
    var years: [Int] {dates.matches(of:/\d+/).compactMap { Int($0.output) }}
}

struct Route: Identifiable, Sendable {
    let expedition: Expedition
    let stops: [Stop]
    let points: [Position]
    let modes: [(start:Int,mode:String)]
    let legs: [Leg]
    var id:String {expedition.id}
    func mode(at index:Int)->String {modes.last { $0.start<=index }?.mode ?? "sea"}
}

/// Read-only access to the two bundled databases.
enum Archive {
    private static func query(_ name:String,_ sql:String,_ argument:String="",read:(OpaquePointer)->Void) throws {
        guard let url=Bundle.main.url(forResource:name,withExtension:"sqlite") else {throw CocoaError(.fileNoSuchFile)}
        var database:OpaquePointer?
        defer {sqlite3_close(database)}
        guard sqlite3_open_v2(url.path,&database,SQLITE_OPEN_READONLY,nil)==SQLITE_OK else {throw CocoaError(.fileReadUnknown)}
        var statement:OpaquePointer?
        guard sqlite3_prepare_v2(database,sql,-1,&statement,nil)==SQLITE_OK,let statement else {throw CocoaError(.fileReadCorruptFile)}
        defer {sqlite3_finalize(statement)}
        if sqlite3_bind_parameter_count(statement)>0 {
            sqlite3_bind_text(statement,1,argument,-1,unsafeBitCast(-1,to:sqlite3_destructor_type.self))
        }
        while true {
            switch sqlite3_step(statement) {
            case SQLITE_ROW: read(statement)
            case SQLITE_DONE: return
            default: throw CocoaError(.fileReadCorruptFile)
            }
        }
    }
    private static func text(_ s:OpaquePointer,_ column:Int32)->String {
        sqlite3_column_text(s,column).map { String(cString:$0) } ?? ""
    }
    static func normalize(_ s:String)->String {
        s.lowercased().folding(options:.diacriticInsensitive,locale:nil).replacingOccurrences(of:"ß",with:"ss")
    }
    static func matches(_ terms:String,_ query:String)->Bool {
        normalize(query).split(separator:" ").allSatisfy { terms.contains($0) }
    }

    static func events() throws->[Event] {
        var items:[Event]=[]
        try query("events","SELECT id,year,importance,approximate,groups_text,category,longitude,latitude,title_en,title_de,place_en,place_de,description_en,description_de,source_url,source,route_id FROM events ORDER BY year,id") { s in
            let words=(8..<14).map { text(s,Int32($0)) }
            items.append(Event(id:Int(sqlite3_column_int(s,0)),year:Int(sqlite3_column_int(s,1)),importance:Int(sqlite3_column_int(s,2)),
                approximate:sqlite3_column_int(s,3)==1,groups:text(s,4),category:text(s,4).contains("z") ? "s":text(s,4).contains("ű") ? "e":text(s,4).contains("n") ? "w":text(s,5),
                position:Position(x:sqlite3_column_double(s,6),y:sqlite3_column_double(s,7)),
                title:[words[0],words[1]],place:[words[2],words[3]],note:[words[4],words[5]],
                url:text(s,14),source:text(s,15),route:text(s,16),terms:normalize(words[0..<4].joined(separator:" "))))
        }
        return items
    }

    private struct Extras:Decodable {
        struct Row:Decodable {let id:String;let areas:[Int];let year:Int;let kind:String;let count:Int;let terms:String;let people:[String];let ships:[Expedition.Berth]}
        struct Life:Decodable {let x,y:Double;let date,source:String;let name,note:[String]}
        let areas:[[String]],rows:[Row],life:[Life]
        let flying:[String]
        let keel:Double
        let shape:[Double]
    }
    private static let extras:Extras?=CollectionFiles.read("expeditions")
    /// Regions of the expedition filter, English and German.
    static var areas:[[String]] {extras?.areas ?? []}
    /// Height of a picture of a vessel by its width, and where its course lies in it.
    static let shipShape=(extras?.shape).map { $0[1]/$0[0] } ?? 1
    private static let flying=Set(extras?.flying ?? [])
    static func keel(_ vessel:String)->Double {flying.contains(vessel) ? 0.5:extras?.keel ?? 0.9}
    /// Places in Georg Forster's life, which do not belong to a journey.
    static let life:[Stop]=(extras?.life ?? []).enumerated().map {
        Stop(id:"life-\($0)",position:Position(x:$1.x,y:$1.y),date:$1.date,source:$1.source,name:$1.name,note:$1.note)
    }

    static func expeditions() throws->[Expedition] {
        let rows=Dictionary(uniqueKeysWithValues:(extras?.rows ?? []).map { ($0.id,$0) })
        var items:[Expedition]=[],about:[String:Expedition.About]=[:]
        try query("expeditions","SELECT expedition_id,summary_en,summary_de,points_en,points_de,picture,picture_en,picture_de,author,licence FROM explorers") { s in
            let points=[text(s,3),text(s,4)].map { $0.split(separator:"\n").map(String.init) }
            about[text(s,0)]=Expedition.About(summary:[text(s,1),text(s,2)],caption:[text(s,6),text(s,7)],points:points,picture:text(s,5),author:text(s,8),licence:text(s,9))
        }
        try query("expeditions","SELECT id,dates,people,source,title_en,title_de,start_year,mode FROM expeditions ORDER BY start_year,rowid") { s in
            let id=text(s,0),row=rows[id]
            items.append(Expedition(id:id,dates:text(s,1),source:text(s,3),kind:row?.kind ?? text(s,7),terms:row?.terms ?? "",
                title:[text(s,4),text(s,5)],people:row?.people ?? [text(s,2)],year:Int(sqlite3_column_int(s,6)),areas:row?.areas ?? [],count:row?.count ?? 0,about:about[id],ships:row?.ships ?? []))
        }
        return items
    }

    static func route(_ expedition:Expedition) throws->Route {
        struct Mode:Decodable {let start:Int;let mode:String}
        struct Geometry:Decodable {let coordinates:[[[Double]]];let modes:[Mode]?}
        var stops:[Stop]=[],points:[Position]=[],modes:[(start:Int,mode:String)]=[]
        try query("expeditions","SELECT sequence,longitude,latitude,date_label,name_en,name_de,description_en,description_de,source FROM stops WHERE expedition_id=? ORDER BY sequence",expedition.id) { s in
            stops.append(Stop(id:expedition.id+"-"+text(s,0),position:Position(x:sqlite3_column_double(s,1),y:sqlite3_column_double(s,2)),
                date:text(s,3),source:text(s,8),name:[text(s,4),text(s,5)],note:[text(s,6),text(s,7)]))
        }
        try query("expeditions","SELECT geometry_geojson FROM expeditions WHERE id=?",expedition.id) { s in
            guard let g=try? JSONDecoder().decode(Geometry.self,from:Data(text(s,0).utf8)) else {return}
            points=g.coordinates.joined().map { Position(x:$0[0],y:$0[1]) }
            modes=(g.modes ?? []).map { ($0.start,$0.mode) }
        }
        if modes.isEmpty {modes=[(0,"sea")]}
        let legs=modes.indices.compactMap { i->Leg? in
            let from=modes[i].start,to=i+1<modes.count ? modes[i+1].start:points.count-1
            return from<to ? Leg(mode:modes[i].mode,points:Array(points[from...to])):nil
        }
        return Route(expedition:expedition,stops:stops,points:points,modes:modes,legs:legs)
    }
}

/// Where the ship of a journey may stand while its whole route is shown. Port of moorings in src/ships.js.
struct Mooring {
    let name:String
    let at,next:Position
    static func of(_ route:Route)->[Mooring] {
        let points=route.points
        var cursor=0,reached:[Int]=[],found:[(berth:Mooring,rank:Double)]=[]
        for stop in route.stops {
            while cursor<points.count,points[cursor] != stop.position {cursor+=1}
            reached.append(cursor)
            cursor+=1
        }
        for (i,mode) in route.modes.enumerated() {
            let end=i+1<route.modes.count ? route.modes[i+1].start:points.count-1
            let bounds=[mode.start]+reached.filter { $0>mode.start && $0<end }+[end]
            for (from,to) in zip(bounds,bounds.dropFirst()) where from<to {
                guard let name=route.expedition.vessel(mode.mode,(reached.lastIndex { $0<=from } ?? -1)+1) else {continue}
                var long=[0.0]
                for j in from+1...to {long.append(long.last!+points[j-1].distance(to:points[j]))}
                let whole=long.last!
                guard whole>0 else {continue}
                for part in [0.5,0.3,0.7] {
                    guard let j=long.firstIndex(where:{ $0>whole*part }) else {continue}
                    let arc=long[j]-long[j-1],k=(whole*part-long[j-1])/arc,a=points[from+j-1].vector,b=points[from+j].vector
                    let at=arc>1e-9 ? Position((a*sin((1-k)*arc)+b*sin(k*arc))/sin(arc)):points[from+j]
                    found.append((Mooring(name:name,at:at,next:points[from+j]),whole*(1-abs(part-0.5))))
                }
            }
        }
        return found.sorted { $0.rank>$1.rank }.prefix(12).map(\.berth)
    }
}

/// Places on a way at given times: a monotone cubic that rests at both ends, passes the other places without a halt and never turns back.
/// Port of pass() in src/steady.js.
struct Passage: Sendable {
    private let knots:[(time:Double,place:Double)],slope:[Double]
    init(_ knots:[(time:Double,place:Double)]) {
        self.knots=knots
        let steep=zip(knots,knots.dropFirst()).map { a,b in (b.place-a.place)/(b.time-a.time) }
        slope=knots.indices.map { i in i==0 || i==knots.count-1 || steep[i-1]*steep[i]<=0 ? 0:2/(1/steep[i-1]+1/steep[i]) }
    }
    func at(_ time:Double)->Double {
        guard let first=knots.first,let last=knots.last else {return 0}
        if time<=first.time {return first.place}
        guard let i=knots.indices.dropFirst().first(where:{ time<=knots[$0].time }) else {return last.place}
        let a=knots[i-1],b=knots[i],h=b.time-a.time,u=(time-a.time)/h,u2=u*u,u3=u2*u
        let from=a.place*(2*u3-3*u2+1)+h*slope[i-1]*(u3-2*u2+u),to=b.place*(3*u2-2*u3)+h*slope[i]*(u3-u2)
        return from+to
    }
}

/// Position along a route, with time counted in stops. Port of src/voyage.js.
struct VoyageTrack: Sendable {
    struct Sample {let location:Position;/** A place somewhat ahead on this leg, for the bow. */let next:Position?;let mode:String;let km:Double;let done:[Leg]}
    let route:Route
    private let distance:[Double]
    private let stopIndex:[Int]
    /// The legs of one flight follow each other in one movement, without a halt at each stop.
    private let flights:[Int:Passage]

    init?(_ route:Route) {
        self.route=route
        var total=[0.0]
        for (a,b) in zip(route.points,route.points.dropFirst()) {total.append(total.last!+a.distance(to:b))}
        distance=total
        // Match in order, so a return to the same harbour gets its own place in the timeline.
        var cursor=0,found:[Int]=[]
        for stop in route.stops {
            while cursor<route.points.count,route.points[cursor] != stop.position {cursor+=1}
            guard cursor<route.points.count else {return nil}
            found.append(cursor)
            cursor+=1
        }
        guard !found.isEmpty else {return nil}
        stopIndex=found
        var legs:[Int:Passage]=[:],first=0
        while first<found.count-1 {
            var last=first
            while last<found.count-1,found[last+1]>found[last],route.mode(at:found[last])=="air",route.mode(at:found[last+1]-1)=="air" {last+=1}
            if last>first {
                let flight=Passage((first...last).map { k in (Double(k)+(k==first ? 0.22:0),total[found[k]]) })
                for k in first..<last {legs[k]=flight}
            }
            first=max(last,first+1)
        }
        flights=legs
    }
    func sample(_ time:Double)->Sample {
        let i=min(max(0,Int(time)),stopIndex.count-1)
        let from=stopIndex[i],to=i+1<stopIndex.count ? stopIndex[i+1]:from
        // Allow time to read on arrival, then ease into and out of each leg.
        let u=max(0,(time-Double(i)-0.22)/0.78)
        let travelled=flights[i].map { min(distance[to],max(distance[from],$0.at(time))) } ?? distance[from]+(distance[to]-distance[from])*u*u*(3-2*u)
        var j=from
        while j<to,distance[j+1]<=travelled {j+=1}
        var location=route.points[j]
        if j<to {
            let a=route.points[j].vector,b=route.points[j+1].vector,arc=distance[j+1]-distance[j]
            if arc>1e-9 {
                let k=(travelled-distance[j])/arc
                location=Position((a*sin((1-k)*arc)+b*sin(k*arc))/sin(arc))
            }
        }
        let reach=travelled+max(0.004,(distance[to]-distance[from])*0.12)
        var ahead=j
        while ahead<to,distance[ahead]<reach {ahead+=1}
        let done=route.modes.indices.compactMap { n->Leg? in
            let start=route.modes[n].start,end=min(j,n+1<route.modes.count ? route.modes[n+1].start:Int.max)
            guard start<=j else {return nil}
            return Leg(mode:route.modes[n].mode,points:Array(route.points[start...max(start,end)])+(end==j ? [location]:[]))
        }
        return Sample(location:location,next:ahead>j ? route.points[ahead]:nil,mode:route.mode(at:j),km:travelled*6371,done:done)
    }
}
