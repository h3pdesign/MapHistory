import SwiftUI

/// Artists, works and musicians of the section Art and music, from public/art through scripts/tv-collections.mjs.
struct ArtData: Decodable, Sendable {
    struct Picture:Decodable,Hashable,Sendable {
        let author,licence:String
        /// Many licences ask for the author and the licence wherever a picture is shown.
        func credit(_ tr:Lang)->String {
            let free=["Public domain","No restrictions"].contains(licence) ? tr("Public domain","Gemeinfrei"):licence
            return tr("Picture: ","Bild: ")+[author,free,"Wikimedia Commons"].filter { !$0.isEmpty }.joined(separator:" · ")
        }
    }
    struct Museum:Decodable,Hashable,Sendable {let name,city:[String]}
    struct Dated:Decodable,Hashable,Sendable {
        let year:Int
        let about:Bool?
        let name:[String]
        let text:[String]?
        var event:Int?
        var only:Bool?
    }
    struct More:Decodable,Hashable,Sendable {let text:[String];let stations,works:[Dated]}
    struct Person:Decodable,Hashable,Sendable,Identifiable {
        let id,kind,period:String
        let name,born,died,text:[String]
        let picture:Picture?
        /// Recordings among the pieces of the background music.
        let listen:[String]?
        /// Where they were born and died, and the people they learned from.
        let from,to,teachers:[String]?
        /// For musicians: more about the life, its stations, and works without an event.
        let more:More?
        /// Works of unknown masters belong to entries of this kind, which are no persons.
        var known:Bool {!id.hasPrefix("anon-")}
        func dates(_ tr:Lang)->String {born[0].isEmpty ? "":tr(born)+" – "+tr(died)}
        var birth:Int {Self.year(born[0]) ?? -600}
        private static func year(_ text:String)->Int? {
            text.firstMatch(of:/\d+/).flatMap { Int($0.output) }.map { text.contains("BCE") ? -$0:$0 }
        }
        /// The middle of the life.
        fileprivate var middle:Double {Double(birth+(Self.year(died[0]) ?? birth))/2}
    }
    struct Work:Decodable,Hashable,Sendable,Identifiable {
        let id,by:String
        /// The number of its event, and whether that belongs to the theme of culture and art alone.
        let event:Int
        let only:Bool?
        let year:Int
        let about:Bool?
        let name,text:[String]
        let picture:Picture?
        let museum:Museum?
    }
    struct Piece:Decodable,Hashable,Sendable {
        let by:String
        let event:Int
        let only:Bool?
        let year:Int
        let about:Bool?
        let name,text:[String]
    }
    let people:[Person],works:[Work],pieces:[Piece]

    /// Read once, at the first use.
    static let shared:ArtData?=CollectionFiles.read("art/art")
    /// The mark of the events of art and music.
    static let mark="œ"
    static let periods:[(id:String,name:[String])]=[
        ("antiquity",["Antiquity","Antike"]),("medieval",["Middle Ages","Mittelalter"]),("renaissance",["Renaissance","Renaissance"]),("baroque",["Baroque","Barock"]),
        ("enlightenment",["18th century","18. Jahrhundert"]),("romanticism",["Romanticism","Romantik"]),("realism",["Realism","Realismus"])]
    static func year(_ y:Int,_ about:Bool?,_ tr:Lang)->String {
        (about==true ? tr("c. ","um "):"")+String(abs(y))+(y<0 ? tr(" BCE"," v. Chr."):y<500 ? tr(" CE"," n. Chr."):"")
    }
    func person(_ id:String)->Person? {people.first { $0.id==id }}
    func pupils(of id:String)->[Person] {people.filter { $0.teachers?.contains(id)==true }}
    /// The people of either kind who lived closest to someone in time.
    func company(of person:Person)->[Person] {
        guard !person.born[0].isEmpty else {return []}
        return people.filter { $0.id != person.id && !$0.born[0].isEmpty }.map { (abs($0.middle-person.middle),$0) }.filter { $0.0<=40 }.sorted { $0.0<$1.0 }.prefix(6).map(\.1)
    }
    func works(by id:String)->[Work] {works.filter { $0.by==id }}
    func pieces(by id:String)->[Piece] {pieces.filter { $0.by==id }}
    /// What an event of the history map shows: its works, or the musicians of its pieces.
    func items(of event:Event)->[ArtItem] {
        guard event.groups.contains(Self.mark) else {return []}
        let shown=works.filter { $0.event==event.id }.map(ArtItem.work)
        let players=pieces.filter { $0.event==event.id }.compactMap { person($0.by) }.reduce(into:[Person]()) { if !$0.contains($1) {$0.append($1)} }
        return shown+players.map(ArtItem.person)
    }
}

/// A work or a person on the wall.
enum ArtItem: Hashable, Identifiable, Sendable {
    case work(ArtData.Work),person(ArtData.Person)
    var id:String {switch self {case .work(let w): "work "+w.id;case .person(let p): "person "+p.id}}
    var name:[String] {switch self {case .work(let w): w.name;case .person(let p): p.name}}
    var text:[String] {switch self {case .work(let w): w.text;case .person(let p): p.text}}
    var link:Destination {switch self {case .work(let w): .art(.init(work:w.id));case .person(let p): .art(.init(person:p.id))}}
    var author:ArtData.Person? {if case .work(let w)=self {ArtData.shared?.person(w.by)} else {nil}}
    var period:String {switch self {case .work: author?.period ?? "";case .person(let p): p.period}}
    /// The file of its picture and who made that. Someone without a known likeness shows the first work instead.
    var picture:(file:String,by:ArtData.Picture)? {
        switch self {
        case .work(let w): return w.picture.map { ("art/works/"+w.id+".webp",$0) }
        case .person(let p):
            if let own=p.picture {return ("art/artists/"+p.id+".webp",own)}
            guard let work=ArtData.shared?.works(by:p.id).first else {return nil}
            return work.picture.map { ("art/works/"+work.id+".webp",$0) }
        }
    }
    /// True if the picture shows a work in place of the person.
    var borrowed:Bool {if case .person(let p)=self {p.picture==nil && picture != nil} else {false}}
    /// Who made a work and when, or the dates of a person.
    func line(_ tr:Lang)->String {
        switch self {
        case .work(let w): [author.flatMap { $0.known ? tr($0.name):nil },ArtData.year(w.year,w.about,tr)].compactMap { $0 }.joined(separator:" · ")
        case .person(let p): p.dates(tr)
        }
    }
    var initials:String {
        let letters=name[0].split(separator:" ").filter { $0.first?.isUppercase==true }.compactMap(\.first)
        return letters.count>1 ? String([letters[0],letters[letters.count-1]]):String(letters)
    }
}
