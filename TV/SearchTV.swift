import SwiftUI

/// What the start page searches: the entries of the website, packed by scripts/tv-search.mjs, and the events of the archive.
/// Port of src/searchRank.js.
enum SearchData {
    struct Entry:Decodable,Sendable,Identifiable {
        let name,note:[String]
        let link,words:String
        let weight:Int
        var id:String {link}
    }
    struct Group:Decodable,Sendable,Identifiable {let id:String;let name:[String];let entries:[Entry]}
    struct Found:Sendable,Identifiable {let id:String;let name:[String];let count:Int;let best:[Entry]}
    private static let groups:[Group]=CollectionFiles.read("search") ?? []
    #if DEBUG
    /// Links without a page in the app, for the test.
    static func lost()->[String] {groups.flatMap(\.entries).map(\.link).filter { Destination(link:$0)==nil }}
    #endif
    /// The events as entries. Their link is the number of the event, and their words may be found anywhere.
    private static let events:[Entry]=((try? Archive.events()) ?? []).map { e in
        Entry(name:e.title,note:[false,true].map { let tr=Lang(de:$0);return (e.year<0 ? tr("\(-e.year) BCE","\(-e.year) v. Chr."):String(e.year))+" · "+tr(e.place) },link:String(e.id),words:e.terms,weight:e.importance)
    }

    /// Whether a word of the text begins with the term.
    private static func starts(_ text:String,_ term:String)->Bool {
        var from=text.startIndex
        while let range=text.range(of:term,range:from..<text.endIndex) {
            if range.lowerBound==text.startIndex {return true}
            let before=text[text.index(before:range.lowerBound)]
            if !before.isLetter && !before.isNumber {return true}
            from=text.index(after:range.lowerBound)
        }
        return false
    }
    static func find(_ query:String,german:Bool)->[Found] {
        let terms=Archive.normalize(query).split(separator:" ").map(String.init),whole=terms.joined(separator:" ")
        guard !terms.isEmpty else {return []}
        return groups.compactMap { group in
            let loose=group.id=="events"
            var found:[(rank:Int,entry:Entry)]=[]
            for e in loose ? events:group.entries {
                guard terms.allSatisfy({ e.words.contains($0) }),loose || terms.allSatisfy({ starts(e.words,$0) }) else {continue}
                let names=e.name.map(Archive.normalize),own=names[german ? 1:0]
                func all(_ text:String)->Bool {terms.allSatisfy { starts(text,$0) }}
                found.append((names.contains(whole) ? 5:own.hasPrefix(whole) ? 4:all(own) ? 3:names.contains(where:all) ? 2:all(e.words) ? 1:0,e))
            }
            guard !found.isEmpty else {return nil}
            // Equals keep their order.
            let best=found.enumerated().sorted { a,b in
                a.element.rank != b.element.rank ? a.element.rank>b.element.rank:a.element.entry.weight != b.element.entry.weight ? a.element.entry.weight>b.element.entry.weight:a.offset<b.offset
            }.prefix(most(group.id)).map(\.element.entry)
            return Found(id:group.id,name:group.name,count:found.count,best:best)
        }
    }
    private static func most(_ group:String)->Int {group=="journeys" ? 40:group=="events" || group=="models" ? 8:12}
}

/// The results of the search on the start page, in the groups of the website.
struct SearchTV: View {
    @AppStorage("languageDE") private var de=Lang.preferred
    @State private var query:String
    @State private var found:[SearchData.Found]?
    init(_ query:String) {_query=State(initialValue:query)}
    private var tr:Lang {Lang(de:de)}
    private var words:String {query.trimmingCharacters(in:.whitespaces)}
    var body: some View {
        ScrollView {
            VStack(alignment:.leading,spacing:40) {
                HStack(spacing:40) {
                    Text(tr("Search","Suche")).font(.story(52))
                    SearchField(prompt:tr("Event, ship, battle, person","Ereignis, Schiff, Schlacht"),text:$query).frame(width:720)
                    Spacer()
                }.focusSection()
                if let found {
                    #if DEBUG
                    if words=="lost links" {let lost=SearchData.lost();Text("\(lost.count) lost "+lost.prefix(12).joined(separator:" ")).accessibilityIdentifier("lost")}
                    #endif
                    if found.isEmpty,!words.isEmpty {
                        Text(tr("Nothing found for “\(words)”. Try a shorter or another word.","Nichts gefunden zu „\(words)“. Versuchen Sie ein kürzeres oder anderes Wort.")).font(.copy).foregroundStyle(Color.quiet)
                    }
                    ForEach(found) {ResultGroup(group:$0,query:words,tr:tr)}
                }else {ProgressView().frame(maxWidth:.infinity)}
            }.padding(.horizontal,90).padding(.vertical,60)
        }
        .foregroundStyle(Color.ink).frame(maxWidth:.infinity,maxHeight:.infinity).background(Color.surface).ignoresSafeArea()
        .task(id:[words,de ? "de":"en"]) {
            let words=words,de=de
            let next=await Task.detached {SearchData.find(words,german:de)}.value
            if !Task.isCancelled {found=next}
        }
    }
}

private struct ResultGroup: View {
    let group:SearchData.Found
    let query:String
    let tr:Lang
    /// Where the rest of a long list is.
    private var rest:Destination? {
        guard group.count>group.best.count else {return nil}
        if group.id=="events" {return .history(area:"A",query:query)}
        guard group.id=="models" else {return nil}
        var start=ShipStart();start.query=query
        return .ships(start)
    }
    var body: some View {
        VStack(alignment:.leading,spacing:16) {
            HStack(alignment:.firstTextBaseline,spacing:16) {
                Text(tr(group.name)).font(.story(34))
                Text(tr.number(group.count)).font(.label).foregroundStyle(Color.quiet)
            }
            LazyVGrid(columns:[GridItem(.flexible(),spacing:24),GridItem(.flexible())],alignment:.leading,spacing:14) {
                ForEach(group.best) { entry in
                    if let goal=group.id=="events" ? .history(area:"A",event:Int(entry.link)):Destination(link:entry.link) {
                        NavigationLink(value:goal) {
                            VStack(alignment:.leading,spacing:2) {
                                Text(tr(entry.name)).font(.label)
                                Text(tr(entry.note)).font(.small).opacity(0.7)
                            }.lineLimit(1).frame(maxWidth:.infinity,alignment:.leading)
                        }.buttonStyle(.tv(.row)).accessibilityIdentifier("found "+group.id)
                    }
                }
            }
            if let rest {
                NavigationLink(value:rest) {Label(group.id=="events" ? tr("Show all on the map","Alle auf der Karte zeigen"):tr("Show all","Alle zeigen"),systemImage:"arrow.right")}.buttonStyle(.tv).accessibilityIdentifier("all "+group.id)
            }
        }.focusSection()
    }
}
