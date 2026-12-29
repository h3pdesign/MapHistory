import SwiftUI

/// How something is shown in a hall: free of its background on a plinth, or in a frame. Packed by scripts/tv-halls.mjs.
struct HallLook: Decodable, Sendable {
    let picture:String
    /// The sharp picture for a page of its own.
    let large:String?
    /// It has no background.
    let cut:Bool?
    let ratio:Double
    let frame:String?
    /// Its height on the wall of the website in pixels.
    let high:Double?
    let stands:Bool?
}
/// What happens when something in a hall is chosen, and with the button of a hall that leads into a wing.
struct HallPick {
    var enter:((String)->Void)?=nil
    let open:(String)->Void
}

extension MuseumData.Item {
    /// Something that a page shows itself, known to it by its key.
    init(key:String,picture:String?,ratio:Double?,frame:String?=nil,high:Double?=nil,name:[String],lines:[[String]],kind:String="own") {
        self.init(picture:picture,frame:frame,sheet:nil,ratio:ratio,name:name,lines:lines,go:[kind,key],at:nil,wide:nil,years:nil,key:key,high:high)
    }
}
extension MuseumData.Hall {
    init(id:String?=nil,title:[String],wall:String,dates:[String]?=nil,text:[String]?=nil,hanging:[MuseumData.Item]=[],standing:[MuseumData.Item]=[],drawers:[MuseumData.Drawer]?=nil) {
        self.init(id:id,title:title,wall:wall,dates:dates,text:text,more:nil,links:nil,facts:nil,doors:nil,hanging:hanging,standing:standing,coins:nil,others:nil,quotes:nil,books:nil,course:nil,consuls:nil,drawers:drawers)
    }
}
extension MuseumData.Wing {
    init(title:[String]?=nil,text:[String]?=nil,front:[MuseumData.Item]?=nil,wall:String?=nil,halls:[MuseumData.Hall]) {
        self.init(id:"halls",tab:[],title:title,text:text,note:nil,ways:nil,starts:nil,halls:halls,wall:wall,front:front)
    }
}
extension Lang {
    /// A text in both languages.
    static func both(_ words:(Lang)->String)->[String] {[words(Lang(de:false)),words(Lang(de:true))]}
}

struct ArtHalls: Decodable, Sendable {
    struct Room:Decodable,Sendable {let title,dates,text:[String];let wall:String;let works:[String]}
    let halls:[Room]
    /// The wall of each period, for the portraits.
    let walls:[String:String]
    let looks:[String:HallLook]
    static let shared:ArtHalls?=CollectionFiles.read("art/halls")
    /// The wall on which a work or a person hangs.
    static func wall(_ item:ArtItem)->Color {
        let wall:String?=switch item {case .work(let w): shared?.halls.first { $0.works.contains(w.id) }?.wall;case .person: shared?.walls[item.period]}
        return Color(hex:wall ?? "#33403c")
    }
    static func look(_ item:ArtItem)->HallLook? {if case .work(let w)=item {shared?.looks[w.id]} else {nil}}
    static func shown(_ item:ArtItem)->MuseumData.Item {
        let line=Lang.both { item.line($0) }
        if let look=look(item) {
            let high=(look.high ?? 160)*(look.stands==true ? 0.86:1.45)
            return .init(key:item.id,picture:look.picture,ratio:look.ratio,frame:look.frame,high:min(high,look.stands==true ? 330:360),name:item.name,lines:[line])
        }
        let face:String?=if case .person(let p)=item,p.picture != nil {"art/artists/"+p.id+"-s.webp"} else {nil}
        return .init(key:item.id,picture:face,ratio:1,frame:"round",high:190,name:item.name,lines:[line])
    }
    /// The halls with these works or people.
    static func wing(_ found:[ArtItem])->MuseumData.Wing {
        let works=Dictionary(uniqueKeysWithValues:found.compactMap { item in if case .work(let w)=item {(w.id,item)} else {nil} })
        if works.isEmpty {
            return .init(halls:ArtData.periods.compactMap { period in
                let own=found.filter { $0.period==period.id }
                return own.isEmpty ? nil:.init(title:period.name,wall:shared?.walls[period.id] ?? "#33403c",hanging:own.map(shown))
            })
        }
        return .init(halls:(shared?.halls ?? []).compactMap { room in
            let own=room.works.compactMap { works[$0] }
            if own.isEmpty {return nil}
            return .init(title:room.title,wall:room.wall,dates:room.dates,text:room.text,hanging:own.filter { look($0)?.stands != true }.map(shown),standing:own.filter { look($0)?.stands==true }.map(shown))
        })
    }
}

struct ScienceHalls: Decodable, Sendable {
    let walls:[String]
    let fields:[String:[String]]
    let leads:[String]
    /// In the order of the entries.
    let looks:[HallLook?]
    static let shared:ScienceHalls?=CollectionFiles.read("science/halls")
    static func look(_ i:Int)->HallLook? {shared.flatMap { $0.looks.indices.contains(i) ? $0.looks[i]:nil }}
    /// The rooms of the periods with these entries, in the colour of a field if one is chosen.
    static func wing(_ found:[Int],_ data:ScienceData,field:String)->MuseumData.Wing {
        var rooms:[MuseumData.Hall]=[]
        for (p,period) in data.periods.enumerated() {
            let own=found.filter { period.from...period.to ~= data.entries[$0].year }
            if own.isEmpty {continue}
            let wall=shared?.fields[field].map { $0[rooms.count%2] } ?? shared?.walls[p] ?? "#53655c"
            func item(_ i:Int)->MuseumData.Item {
                let e=data.entries[i],look=look(i)
                return .init(key:"entry \(i)",picture:look?.picture,ratio:look?.ratio,frame:look?.frame,name:e.name,lines:[e.when]+(e.people.isEmpty ? []:[[0,1].map { n in e.people.map { $0[n] }.joined(separator:", ") }]))
            }
            let count=own.count==1 ? ["1 entry","1 Eintrag"]:["\(own.count) entries","\(own.count) Einträge"]
            rooms.append(.init(title:period.name,wall:wall,dates:[0,1].map { period.dates[$0]+" · "+count[$0] },text:period.text,hanging:own.filter { look($0) != nil && look($0)?.stands != true }.map(item),standing:own.filter { look($0)==nil || look($0)?.stands==true }.map(item)))
        }
        return .init(halls:rooms)
    }
}

struct InventionHalls: Decodable, Sendable {
    struct Look:Decodable,Sendable {let model,photo:String?;let ratio:Double?;let paper:Bool?}
    struct Hall:Decodable,Sendable {let id,wall:String;let text:[String]}
    struct Fairs:Decodable,Sendable {let from,to:Int;let wall:String;let title,text:[String]}
    let halls:[Hall]
    /// The models at the entrance, and the pictures and the weight of the inventions, by their events.
    let entrance:[Int]
    let looks:[String:Look]
    let worth:[String:Int]
    let fairs:[Fairs]
    let machines:[String:String]
    /// The walls of the groups of inventors.
    let inventors:[String]
    static let shared:InventionHalls?=CollectionFiles.read("inventions/halls")
    private static let engines=Dictionary((EngineData.shared?.engines ?? []).map { ($0.event,$0.picture) },uniquingKeysWith:{ a,_ in a })

    static func shown(_ item:InventionWall.Item,small:Bool=false)->MuseumData.Item {
        func made(_ picture:String?,_ ratio:Double,_ frame:String?,_ high:Double,_ line:[String],kind:String="own")->MuseumData.Item {
            .init(key:item.id,picture:picture,ratio:ratio,frame:frame,high:high,name:item.name,lines:[line],kind:kind)
        }
        func dated(_ event:Event,_ more:[String]?=nil)->[String] {Lang.both { event.date($0)+" · "+$0(more ?? event.place) }}
        switch item.what {
        case .invention(let event):
            let look=shared?.looks[String(event.id)],line=dated(event)
            if !small {
                if let model=look?.model {return made(model,1.5,nil,190,line,kind:"model")}
                if let photo=look?.photo,let ratio=look?.ratio {return made(photo,ratio,look?.paper==true ? "card":"dark",min(290,250/ratio.squareRoot()),line)}
                if let engine=engines[event.id] {return made(engine,1.5,"dark",205,line)}
            }
            return made(Connections.of(event)?.picture.map { "inventions/"+$0 },1.6,"card",small ? 120:(shared?.worth[String(event.id)] ?? 0)>1 ? 190:155,line)
        case .person(let p): return made(p.file,0.8,"gilt",230,[p.dates,p.dates])
        case .fair(let fair,let event): return made(fair.file,1.5,"dark",205,Lang.both { fair.visits($0) ?? $0(event.place) })
        case .engine(let engine,let event): return made(engine.picture,1.5,"dark",205,dated(event,engine.kind))
        case .machine(let machine,let event,_): return made(machine.drawing.file,1.5,"card",205,dated(event))
        }
    }
    private static func years(_ list:[InventionWall.Item])->[String]? {
        let years=list.compactMap(\.event?.year)
        guard let a=years.min(),let b=years.max() else {return nil}
        return Lang.both { a==b ? ArtData.year(a,nil,$0):ArtData.year(a,nil,$0)+" – "+ArtData.year(b,nil,$0) }
    }
    /// The halls of a wall with what was found. Without any filter the drawers hold what is less important.
    static func wing(_ kind:String,_ found:[InventionWall.Item],subjects:[InventionWall.Subject],periods:[InventionWall.Period],heads:[InventionWall.Head],count:[String],plain:Bool)->MuseumData.Wing {
        guard let shared else {return .init(halls:[])}
        func hall(_ title:[String],_ wall:String,_ text:[String]?,_ own:[InventionWall.Item],dated:Bool=true,hanging:[InventionWall.Item]?=nil,standing:[InventionWall.Item]=[],drawers:[MuseumData.Drawer]?=nil)->MuseumData.Hall? {
            if own.isEmpty {return nil}
            let span=dated ? years(own):nil
            return .init(title:title,wall:wall,dates:Lang.both { tr in "\(tr.number(own.count)) \(tr(count))"+(span.map { " · "+tr($0) } ?? "") },text:text,hanging:(hanging ?? own).map { shown($0) },standing:standing.map { shown($0) },drawers:drawers)
        }
        switch kind {
        case "inventors":
            return .init(halls:subjects.enumerated().compactMap { i,s in hall(s.name,shared.inventors.indices.contains(i) ? shared.inventors[i]:"#33403c",nil,found.filter { $0.subject==s.id },dated:false) })
        case "fairs":
            return .init(halls:shared.fairs.enumerated().compactMap { i,f in
                let last=i==shared.fairs.count-1
                return hall(f.title,f.wall,f.text,found.filter { item in (item.event?.year).map { ($0>=f.from || i==0) && (last || $0<shared.fairs[i+1].from) } ?? false })
            })
        case "specials":
            return .init(halls:heads.compactMap { h in hall(h.name,shared.machines[h.id] ?? "#3d4f47",h.text,found.filter { $0.subject==h.id }) })
        default:
            func look(_ item:InventionWall.Item)->Look? {item.event.flatMap { shared.looks[String($0.id)] }}
            func worth(_ item:InventionWall.Item)->Int {
                guard let event=item.event else {return 0}
                return (shared.worth[String(event.id)] ?? 0)*2+(look(item)?.photo != nil ? 3:0)+(engines[event.id] != nil ? 4:0)
            }
            let halls=shared.halls.compactMap { room->MuseumData.Hall? in
                let own=found.filter { $0.subject==room.id },title=subjects.first { $0.id==room.id }?.name ?? ["",""]
                let standing=own.filter { look($0)?.model != nil },others=own.filter { look($0)?.model==nil }
                guard plain else {return hall(title,room.wall,nil,own,hanging:others,standing:standing)}
                // The most important inventions hang on the wall, each drawing only once.
                var seen=Set<String>()
                let best=others.enumerated().filter { worth($0.element)>1 }.sorted { (worth($1.element),$0.offset)<(worth($0.element),$1.offset) }.filter { _,item in
                    guard let event=item.event else {return false}
                    return look(item)?.photo != nil || engines[event.id] != nil || seen.insert(Connections.of(event)?.picture ?? "").inserted
                }.prefix(12).sorted { $0.offset<$1.offset }.map(\.element)
                let shownIds=Set(best.map(\.id)),rest=others.filter { !shownIds.contains($0.id) }
                let drawers=periods.compactMap { p->MuseumData.Drawer? in
                    let inside=rest.filter { item in (item.event?.year).map { $0>=p.from ?? .min && $0<=p.to ?? .max } ?? false }
                    return inside.isEmpty ? nil:.init(name:p.name,items:inside.map { shown($0,small:true) })
                }
                return hall(title,room.wall,room.text,own,hanging:best,standing:standing,drawers:drawers)
            }
            guard plain else {return .init(halls:halls)}
            let front=shared.entrance.compactMap { event in found.first { $0.event?.id==event } }.map { shown($0) }
            return .init(title:["Museum of inventions","Museum der Erfindungen"],
                         text:["Walk through the halls or jump to one with the row above. Models stand on plinths, machines run, and the drawers hold everything else, sorted by time.","Gehen Sie durch die Säle oder springen Sie mit der Reihe oben in einen. Modelle stehen auf Sockeln, Maschinen laufen, und in den Schubladen liegt alles Übrige, nach Zeit geordnet."],
                         front:front,wall:"#17443b",halls:halls)
        }
    }
}

struct ShipHalls: Decodable, Sendable {
    struct Wing:Decodable,Sendable {let id,wall:String;let text:[String]}
    struct Hall:Decodable,Sendable {let part:String;let kinds:[String];let from,to:Int?;let title:[String]?;let wall:String;let text:[String]}
    struct Wonder:Decodable,Sendable {let title,models:[String];let wall:String}
    let wings:[Wing]
    let halls:[Hall]
    let wonderName:[String]
    let wonder:[Wonder]
    /// How well known a ship is, and which others look like her.
    let looks:[String:[Int]]
    static let shared:ShipHalls?=CollectionFiles.read("ships/halls")
    static let special="wonder"
    /// Before the key of a ship that is drawn in detail.
    static let drawn="shipSpecial "
    private static let many=12

    private func fame(_ s:ShipData.Ship)->Int {(looks[s.id]?.first ?? s.happened?.count ?? 0)+(ShipDetail.of(s.id) != nil ? 1000:0)}
    private func holds(_ h:Hall,_ s:ShipData.Ship)->Bool {h.kinds.contains(s.kind) && s.from>=h.from ?? .min && s.from<=h.to ?? .max}
    /// The best known models stand on show, each look only once and at first no more than a third from one nation. What is left goes into drawers by nation.
    private func arranged(_ models:[ShipData.Ship],many:Int=many,first:Set<String>=[])->(shown:[ShipData.Ship],drawers:[(country:String,items:[ShipData.Ship])]) {
        func early(_ list:[ShipData.Ship])->[ShipData.Ship] {list.enumerated().sorted { ($0.element.from,$0.offset)<($1.element.from,$1.offset) }.map(\.element)}
        if Double(models.count)<=Double(many)*1.5 {return (early(models),[])}
        let rank=models.enumerated().map { (offset:$0.offset,ship:$0.element,fame:fame($0.element)+(first.contains($0.element.id) ? 10_000:0)) }.sorted { ($1.fame,$0.offset)<($0.fame,$1.offset) }.map(\.ship)
        var seen=Set<String>(),have:[String:Int]=[:],shown:[ShipData.Ship]=[]
        for most in [Int((Double(many)/3).rounded(.up)),many] {
            for s in rank where shown.count<many {
                let look=looks[s.id].map { "\($0[1])" } ?? s.id
                if seen.contains(look) || have[s.country,default:0]>=most {continue}
                seen.insert(look);have[s.country,default:0]+=1;shown.append(s)
            }
        }
        let out=Set(shown.map(\.id)),rest=models.filter { !out.contains($0.id) }
        var order:[String]=[],nations:[String:[ShipData.Ship]]=[:]
        for s in rest {
            if nations[s.country]==nil {order.append(s.country)}
            nations[s.country,default:[]].append(s)
        }
        let large=order.filter { nations[$0]!.count>7 }.enumerated().sorted { (nations[$1.element]!.count,$0.offset)<(nations[$0.element]!.count,$1.offset) }.map { ($0.element,early(nations[$0.element]!)) }
        let small=order.filter { nations[$0]!.count<8 }.flatMap { nations[$0]! }
        return (early(shown),large+(small.isEmpty ? []:[("",early(small))]))
    }
    /// The longest model of a hall is the largest. The others are smaller, but not as much as they really were.
    private func stands(_ list:[ShipData.Ship])->[MuseumData.Item] {
        let longest=list.compactMap(\.length).max() ?? 0
        return list.map { s in
            let share=s.length.map { longest>0 ? max(0.66,($0/longest).squareRoot()):0.9 } ?? (longest>0 ? 0.8:0.9)
            return item(s,high:235*share)
        }
    }
    private func item(_ s:ShipData.Ship,high:Double)->MuseumData.Item {
        let country=ShipData.shared?.country(s.country) ?? [""]
        return .init(key:s.id,picture:s.file,ratio:1.5,high:high,name:s.name,lines:[Lang.both { s.years($0)+" · "+$0(country) },Lang.both { s.sort($0) }],kind:"model")
    }
    private func dates(_ list:[ShipData.Ship])->[String] {
        let a=list.map(\.from).min() ?? 0,b=list.map(\.from).max() ?? 0
        return Lang.both { tr in (list.count==1 ? tr("1 model","1 Modell"):tr("\(tr.number(list.count)) models","\(tr.number(list.count)) Modelle"))+" · "+ArtData.year(a,nil,tr)+(a==b ? "":" – "+ArtData.year(b,nil,tr)) }
    }
    func wing(_ found:[ShipData.Ship],part:String,plain:Bool)->MuseumData.Wing {
        guard let data=ShipData.shared else {return .init(halls:[])}
        if part==Self.special {
            let byId=Dictionary(uniqueKeysWithValues:found.map { ($0.id,$0) })
            return .init(halls:wonder.compactMap { group in
                let own=group.models.compactMap { byId[$0] }
                return own.isEmpty ? nil:.init(title:group.title,wall:group.wall,dates:dates(own),standing:stands(own))
            })
        }
        if part.isEmpty,plain {
            // The lobby: a hall for each wing with the best known of each kind.
            let odd=Set(wonder.flatMap(\.models))
            return .init(title:["Museum of ships, vehicles and armies","Museum der Schiffe, Fahrzeuge und Armeen"],
                         text:["Choose a wing above or walk through the lobby. Every model can be turned in 3D. In a hall the longer models are larger, but not to scale.","Wählen Sie oben einen Flügel oder gehen Sie durch die Eingangshalle. Jedes Modell lässt sich in 3D drehen. In einem Saal sind die längeren Modelle größer, aber nicht maßstäblich."],
                         wall:"#17443b",halls:wings.compactMap { wing in
                let kinds=data.parts.first { $0.id==wing.id }?.kinds,own=found.filter { wing.id==Self.special ? odd.contains($0.id):kinds?.contains($0.kind)==true }
                if own.isEmpty {return nil}
                let first=Set((kinds ?? []).compactMap { kind in own.filter { $0.kind==kind }.max { fame($0)<fame($1) }?.id })
                return .init(id:wing.id,title:data.parts.first { $0.id==wing.id }?.name ?? wonderName,wall:wing.wall,dates:dates(own),text:wing.text,standing:stands(Array(arranged(own,many:6,first:first).shown.prefix(6))))
            })
        }
        let rooms=halls.filter { part.isEmpty || $0.part==part }
        var held=Array(repeating:[ShipData.Ship](),count:rooms.count)
        for s in found {if let i=rooms.firstIndex(where:{ holds($0,s) }) {held[i].append(s)}}
        // The ships drawn with their decks and rooms have a hall of their own.
        let open=MuseumData.Hall(title:["Ships cut open","Aufgeschnittene Schiffe"],wall:"#3c4a5a",text:["Drawings of single ships with their decks, rooms and engines.","Zeichnungen einzelner Schiffe mit Decks, Räumen und Maschinen."],
                                 hanging:ShipDetail.all.map { .init(key:Self.drawn+$0.id,picture:$0.cover,ratio:1.5,frame:"card",high:220,name:$0.title,lines:[]) })
        return .init(halls:rooms.indices.compactMap { i in
            let own=held[i],room=rooms[i]
            if own.isEmpty {return nil}
            let (shown,drawers)=arranged(own)
            return .init(title:room.title ?? data.kind(room.kinds[0])?.name ?? ["",""],wall:room.wall,dates:dates(own),text:plain ? room.text:nil,standing:stands(shown),
                         drawers:drawers.map { .init(name:$0.country.isEmpty ? ["Other nations","Weitere Nationen"]:data.country($0.country),items:$0.items.map { item($0,high:130) }) })
        }+(part=="ships" && plain ? [open]:[]))
    }
}

/// A picture in the frame that it has in the halls.
struct HallFrame<Picture:View>: View {
    let frame:String?
    @ViewBuilder let picture:Picture
    private static var tones:[String:(String,String)] {[
        "gilt":("#b98d43","#f0d99b"),"gothic":("#cfa44c","#7d3a2a"),"cassetta":("#4c3624","#d8b567"),"baroque":("#9c7230","#e8cb84"),"ebony":("#26211f","#a9864a"),"rococo":("#d3b778","#fbf3dc"),"empire":("#d0a857","#6e4d1c"),
        "walnut":("#5b3a22","#3b2616"),"plan":("#4a3826","#30241a"),"panel":("#8f6c34","#5d4622")]}
    var body: some View {
        switch frame {
        case nil: picture.shadow(color:.black.opacity(0.35),radius:9,y:6)
        case "scroll": picture.padding(.horizontal,16).padding(.vertical,34).background(LinearGradient(colors:[Color(hex:"#8a7a4e"),Color(hex:"#6f6340")],startPoint:.top,endPoint:.bottom)).overlay(alignment:.bottom) {Capsule().fill(Color(hex:"#2a1c12")).frame(height:12).padding(.horizontal,-10)}.shadow(radius:8,y:6)
        // A simplified drawing on a panel of pale card.
        case "card": picture.padding(14).background(LinearGradient(colors:[Color(hex:"#f7f3e8"),Color(hex:"#e6dfce")],startPoint:.topLeading,endPoint:.bottomTrailing),in:RoundedRectangle(cornerRadius:4)).shadow(color:.black.opacity(0.35),radius:9,y:6)
        case "round": picture.clipShape(Circle()).padding(4).background(Color(hex:"#f0d99b"),in:Circle()).padding(11).background(LinearGradient(colors:[Color(hex:"#e3c27a"),Color(hex:"#8a6327")],startPoint:.topLeading,endPoint:.bottomTrailing),in:Circle()).shadow(color:.black.opacity(0.45),radius:9,y:7)
        // A wall painting sits in a moulding of plaster.
        case "plaster": picture.padding(5).background(Color(hex:"#a89e88")).padding(11).background(Color(hex:"#e4dccb")).shadow(color:.black.opacity(0.45),radius:9,y:7)
        case "mat": picture.padding(24).background(Color(hex:"#f4efe3")).padding(5).background(Color(hex:"#2a2421")).shadow(color:.black.opacity(0.45),radius:9,y:7)
        case "sheet": picture.padding(6).background(Color(hex:"#efe5cd")).padding(3).background(Color(hex:"#4a2f20")).shadow(color:.black.opacity(0.45),radius:9,y:7)
        case let frame?:
            let (tone,slip)=Self.tones[frame] ?? ("#1d1d1d","#0f0f0f")
            picture.background(Color(hex:"#f4ecd8")).padding(4).background(Color(hex:slip)).padding(12).background(LinearGradient(colors:[Color(hex:tone).mix(with:.white,by:0.22),Color(hex:tone),Color(hex:tone).mix(with:.black,by:0.2)],startPoint:.topLeading,endPoint:.bottomTrailing)).shadow(color:.black.opacity(0.45),radius:9,y:7)
        }
    }
}

/// The large picture of a work or a discovery on the wall of its hall: in its frame, or on a plinth.
struct OnTheWall: View {
    let look:HallLook
    let wall:Color
    var size=1400
    var body: some View {
        ZStack {
            LinearGradient(colors:[wall.mix(with:.white,by:0.1),wall.mix(with:.black,by:0.3)],startPoint:.top,endPoint:.bottom)
            VStack(spacing:0) {
                HallFrame(frame:look.frame) {DrawingImage(file:look.large ?? look.picture,size:size,ground:.clear).aspectRatio(look.ratio,contentMode:.fit)}
                if look.stands==true {Plinth(high:36).frame(maxWidth:420)}
            }.padding(44)
        }
    }
}
struct Plinth: View {
    var high=46.0
    var body: some View {
        Rectangle().fill(LinearGradient(colors:[Color(hex:"#e6e0d3"),Color(hex:"#b9b1a0")],startPoint:.top,endPoint:.bottom)).frame(height:high).shadow(color:.black.opacity(0.3),radius:8,y:6)
    }
}
