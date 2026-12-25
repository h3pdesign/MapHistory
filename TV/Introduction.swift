import SwiftUI

/// The introduction to a region: a text on all its years, and chapters that follow the timeline.
struct Introduction:Decodable,Sendable {
    struct Chapter:Decodable,Sendable {
        let years:[Int]
        let name,text:[String]
        /// Year and English title of each event.
        let events:[String]
        /// A chapter of a single year needs a second one to be a span on the timeline.
        var span:(Int,Int) {(years[0],max(years[0]+1,years[1]))}
        func dates(_ tr:Lang)->String {
            let from=tr.year(years[0]),now=years[1]>=Calendar.current.component(.year,from:.now),to=now ? tr("today","heute"):tr.year(years[1])
            if years[0]==years[1] {return from}
            // The era stands once if both years share it.
            return (!now && (years[0]<0)==(years[1]<0) ? String(abs(years[0])):from)+" – "+to
        }
    }
    let text:[String]
    let chapters:[Chapter]
    private static let all:[String:Introduction]=CollectionFiles.read("introductions") ?? [:]
    static func of(_ area:String)->Introduction? {all[area]}
    /// The chapter that covers at least half of the visible years, or none. Port of chapterAt() in src/historyIndex.js.
    func chapter(at span:(Int,Int))->Int? {
        var best:Int?,most=Double(span.1-span.0+1)/2
        for (i,c) in chapters.enumerated() {
            let shared=Double(min(span.1,c.years[1])-max(span.0,c.years[0])+1)
            if shared>=most,best==nil || shared>most {best=i;most=shared}
        }
        return best
    }
}

/// What happens in this region, and in the chapter that the timeline shows. It stays open or closed as the person leaves it.
struct IntroductionView: View {
    let model:AtlasModel
    let introduction:Introduction
    let tr:Lang
    @AppStorage("introduction") private var open=true
    var body: some View {
        let list=introduction.chapters,now=model.chapter
        VStack(alignment:.leading,spacing:12) {
            Button {open.toggle()} label: {
                HStack {
                    Text(tr("Introduction","Einführung"))
                    Spacer(minLength:8)
                    Image(systemName:open ? "chevron.up":"chevron.down").font(.system(size:20))
                }
            }.buttonStyle(.tv(.row)).accessibilityValue(open ? tr("open","geöffnet"):tr("closed","geschlossen"))
            if open {
                Text(tr(introduction.text)).font(.copy).lineSpacing(3).fixedSize(horizontal:false,vertical:true).padding(.horizontal,16)
                HStack(spacing:12) {
                    IconButton(title:tr("Previous chapter","Voriges Kapitel"),icon:"chevron.left") {if let now {model.open(list[now-1])}}.disabled((now ?? 0)==0)
                    Choice(title:tr("Chapter","Kapitel"),value:Binding(get:{now ?? -1},set:{if list.indices.contains($0) {model.open(list[$0])}}),
                           options:list.indices.map { ($0,list[$0].dates(tr)+" · "+tr(list[$0].name)) },shown:now.map { list[$0].dates(tr) } ?? tr("Choose a chapter","Kapitel wählen"))
                    IconButton(title:tr("Next chapter","Nächstes Kapitel"),icon:"chevron.right") {
                        let next=now.map { $0+1 } ?? 0
                        if next<list.count {model.open(list[next])}
                    }.disabled(now==list.count-1)
                }
                if let now {
                    let chapter=list[now]
                    VStack(alignment:.leading,spacing:8) {
                        Text(tr(chapter.name)).font(.label).fixedSize(horizontal:false,vertical:true).accessibilityAddTraits(.isHeader)
                        Text(tr(chapter.text)).font(.copy).lineSpacing(3).fixedSize(horizontal:false,vertical:true)
                    }.padding(.horizontal,16).padding(.top,6)
                    ForEach(model.chapterEvents) { event in
                        Button {model.visit(event)} label: {EventLine(event:event,tr:tr)}.buttonStyle(.tv(.row,on:model.selected?.id==event.id))
                    }
                }
            }
        }
    }
}

struct EventLine: View {
    let event:Event
    let tr:Lang
    var body: some View {
        let kind=EventKind.named(event.category)
        HStack(alignment:.top,spacing:16) {
            Badge(icon:kind.icon,color:kind.color)
            VStack(alignment:.leading,spacing:3) {
                Text(tr(event.title))
                Text(event.date(tr)+" · "+tr(event.place)).font(.small).opacity(0.75).lineLimit(1)
            }
            Spacer(minLength:0)
        }
    }
}
