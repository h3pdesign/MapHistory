import SwiftUI

extension MuseumData {
    /// What the wings of the human body and the beginning of life hold, packed by scripts/tv-biology.mjs.
    struct Biology:Decodable,Sendable {
        struct Part:Decodable,Sendable {let at:[Double];let name,text:[String]}
        struct Section:Decodable,Sendable {let name,about:[String];let picture:String;let parts:[Part]}
        struct Card:Decodable,Sendable {let title,text:[String];let small:[String]?}
        struct Chapter:Decodable,Sendable {let title:[String];let text:[String]?;let cards:[Card]}
        /// Of 100 women who use it for a year, so many do not become pregnant.
        struct Method:Decodable,Sendable {let name:[String];let daily,best:Int}
        /// Discoveries that lead to the science section.
        let body,life:[Item]
        let sections:[Section]
        let chapters:[Chapter]
        let methods:[Method]
        let sources:[String]
    }
}

/// The wing on the human body: the model in layers, what can be touched, and who found it out.
struct BodyWing: View {
    let data:MuseumData.Biology
    let tr:Lang
    var body: some View {
        ScrollView {
            VStack(alignment:.leading,spacing:22) {
                NavigationLink(value:Destination.table(.init(kind:"body",id:"body"))) {
                    HStack(spacing:0) {
                        FilledPicture(file:"biology/body.webp",size:900).frame(width:620,height:400).clipped()
                        VStack(alignment:.leading,spacing:14) {
                            Text(tr("The human body in layers","Der menschliche Körper in Schichten")).font(.story(40))
                            Text(tr("Explore sections and layers, bend the elbows and knees, or follow circulation, breathing and digestion. Select a part for its Latin name and function.","Erkunden Sie Schnitte und Schichten, beugen Sie Ellenbogen und Knie oder verfolgen Sie Kreislauf, Atmung und Verdauung. Wählen Sie einen Teil für seinen lateinischen Namen und seine Funktion.")).font(.system(size:25)).lineSpacing(4).foregroundStyle(Color.quiet)
                            Label(tr("Look inside","Hineinsehen"),systemImage:"figure.stand").font(.system(size:25,weight:.semibold)).foregroundStyle(Color.accent)
                        }.multilineTextAlignment(.leading).padding(40).frame(maxWidth:.infinity,alignment:.leading)
                    }
                }.buttonStyle(CoverButton()).accessibilityIdentifier("table body")
                BiologyShelf(title:tr("Please touch","Bitte anfassen"),text:tr("Eight parts of the body at work. Take the golden knob, or watch.","Acht Teile des Körpers bei der Arbeit. Fassen Sie den goldenen Knopf an, oder sehen Sie zu."),tables:ScienceData.biology.filter { $0.halls[0]=="touch" },tr:tr)
                Discoveries(items:data.body,tr:tr)
            }.padding(.horizontal,90).padding(.vertical,16).padding(.bottom,50)
        }
    }
}

/// The wing on the beginning of life, as a biology book for schools tells it.
struct LifeWing: View {
    let data:MuseumData.Biology
    let tr:Lang
    var body: some View {
        ScrollView {
            VStack(alignment:.leading,spacing:26) {
                Text(tr("Two cells meet, and forty weeks later a child is born. The organs, the way there, and what happens week by week, as in a biology book.","Zwei Zellen treffen sich, und vierzig Wochen später wird ein Kind geboren. Die Organe, der Weg dorthin und was Woche für Woche geschieht, wie im Biologiebuch.")).font(.system(size:26)).foregroundStyle(Color.quiet).frame(maxWidth:1400,alignment:.leading)
                BiologyShelf(title:tr("Models of organs and cells","Modelle von Organen und Zellen"),text:nil,tables:ScienceData.biology.filter { $0.kind=="life" }+ScienceData.biology.filter { $0.halls[0]=="begin" },tr:tr)
                ForEach(data.sections.indices,id:\.self) { SectionDrawing(section:data.sections[$0],tr:tr) }
                ForEach(data.chapters.indices,id:\.self) { i in
                    let chapter=data.chapters[i]
                    VStack(alignment:.leading,spacing:8) {
                        Text(tr(chapter.title)).font(.story(36)).accessibilityAddTraits(.isHeader)
                        if let text=chapter.text {Text(tr(text)).font(.system(size:23)).foregroundStyle(Color.quiet)}
                        LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:14,alignment:.top),count:chapter.cards.count==4 ? 2:3),alignment:.leading,spacing:6) {
                            ForEach(chapter.cards.indices,id:\.self) { k in
                                let card=chapter.cards[k]
                                Reading {
                                    Text(tr(card.title)).font(.system(size:26,weight:.semibold))
                                    if let small=card.small {Text(tr(small)).font(.system(size:20)).foregroundStyle(Color.quiet)}
                                    Text(tr(card.text)).font(.system(size:23)).lineSpacing(4).foregroundStyle(Color.quiet)
                                }
                            }
                        }.padding(.horizontal,-16).focusSection()
                    }
                }
                Reading {
                    Text(tr("Planning","Planen")).font(.story(36))
                    Text(tr("Of 100 women who use a method for one year, so many do not become pregnant. The full bar is without any mistake, the dark one in daily life.","Von 100 Frauen, die eine Methode ein Jahr lang nutzen, werden so viele nicht schwanger. Der ganze Balken gilt ohne jeden Fehler, der dunkle im Alltag.")).font(.system(size:23)).foregroundStyle(Color.quiet)
                    ForEach(data.methods.indices,id:\.self) { i in
                        let one=data.methods[i],few=one.daily==99 ? tr("over 99","über 99"):String(one.daily),best=one.best==99 ? tr("over 99","über 99"):String(one.best)
                        HStack(spacing:24) {
                            Text(tr(one.name)).font(.system(size:23)).frame(width:480,alignment:.leading)
                            GeometryReader { room in
                                Capsule().fill(Color(hex:"#d8b9a4")).frame(width:room.size.width*Double(one.best)/100)
                                Capsule().fill(Color(hex:"#a5553f")).frame(width:room.size.width*Double(one.daily)/100)
                            }.frame(height:22)
                            Text(one.daily==one.best ? few:few+" – "+best).font(.system(size:23,weight:.semibold)).monospacedDigit().frame(width:220,alignment:.leading)
                        }.accessibilityElement(children:.combine)
                    }
                    Text(tr("Only condoms also lower the risk of passing on infections such as HIV. Doctors, pharmacies and advice centres help to choose.","Nur Kondome senken auch das Risiko, Infektionen wie HIV weiterzugeben. Bei der Wahl helfen Ärzte, Apotheken und Beratungsstellen.")).font(.system(size:21)).foregroundStyle(Color.quiet)
                }.padding(.horizontal,-16)
                Discoveries(items:data.life,tr:tr)
                Text(tr("Sources: ","Quellen: ")+data.sources.joined(separator:", ")+tr(". Models and drawings made for this museum. This is no medical advice.",". Modelle und Zeichnungen für dieses Museum angefertigt. Kein medizinischer Rat.")).font(.system(size:19)).foregroundStyle(Color.quiet)
            }.padding(.horizontal,90).padding(.top,10).padding(.bottom,60)
        }
    }
}

/// Cards that open a model or an exhibit.
private struct BiologyShelf: View {
    let title:String
    let text:String?
    let tables:[ScienceData.Table]
    let tr:Lang
    var body: some View {
        VStack(alignment:.leading,spacing:14) {
            Text(title).font(.story(36)).accessibilityAddTraits(.isHeader)
            if let text {Text(text).font(.system(size:23)).foregroundStyle(Color.quiet)}
            LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:22,alignment:.top),count:4),alignment:.leading,spacing:22) {
                ForEach(tables,id:\.id) { table in
                    NavigationLink(value:Destination.table(.init(kind:table.kind,id:table.id))) {
                        VStack(alignment:.leading,spacing:0) {
                            if let picture=table.picture {FilledPicture(file:picture,size:480).frame(maxWidth:.infinity).frame(height:240).clipped()}
                            VStack(alignment:.leading,spacing:6) {
                                Text(tr(table.name)).font(.system(size:22,weight:.semibold)).lineLimit(1).minimumScaleFactor(0.75)
                                Text(tr(table.text ?? table.ask)).font(.system(size:19)).foregroundStyle(Color.quiet).lineLimit(2,reservesSpace:true)
                            }.multilineTextAlignment(.leading).padding(16).frame(maxWidth:.infinity,alignment:.leading)
                        }
                    }.buttonStyle(CoverButton()).accessibilityLabel(tr(table.name)).accessibilityIdentifier("table "+table.id)
                }
            }.focusSection()
        }
    }
}

/// A drawing with numbers. The part that has the focus is told and marked.
private struct SectionDrawing: View {
    let section:MuseumData.Biology.Section
    let tr:Lang
    @State private var part=0
    @FocusState private var focused:Int?
    var body: some View {
        HStack(alignment:.top,spacing:44) {
            DrawingImage(file:section.picture,size:1320,ground:.clear).frame(width:800,height:600).background(Color(hex:"#f7f0e8"))
                .overlay {
                    ForEach(section.parts.indices,id:\.self) { i in
                        let at=section.parts[i].at
                        Text("\(i+1)").font(.system(size:20,weight:.bold)).foregroundStyle(i==part ? Color(hex:"#2b2010"):.white).frame(width:i==part ? 46:36,height:i==part ? 46:36)
                            .background(Color(hex:i==part ? "#ffd166":"#2b3a3a"),in:Circle()).overlay {Circle().strokeBorder(.white,lineWidth:3)}.position(x:at[0]*800,y:at[1]*600)
                    }
                }.clipShape(RoundedRectangle(cornerRadius:14)).accessibilityHidden(true)
            VStack(alignment:.leading,spacing:12) {
                Text(tr(section.name)).font(.story(34)).accessibilityAddTraits(.isHeader)
                Text(tr(section.about)).font(.system(size:20)).foregroundStyle(Color.quiet)
                Flow(spacing:10) {
                    ForEach(section.parts.indices,id:\.self) { i in
                        Button("\(i+1)  "+tr(section.parts[i].name)) {part=i}.buttonStyle(.tv(on:i==part)).focused($focused,equals:i)
                    }
                }.focusSection()
                Text(tr(section.parts[part].text)).font(.system(size:24)).lineSpacing(4).fixedSize(horizontal:false,vertical:true).padding(.top,8)
            }.frame(maxWidth:.infinity,alignment:.leading)
        }.onChange(of:focused) { _,now in if let now {part=now} }
    }
}

/// How people learned it: each leads to its page in the science section.
private struct Discoveries: View {
    let items:[MuseumData.Item]
    let tr:Lang
    var body: some View {
        VStack(alignment:.leading,spacing:14) {
            Text(tr("How people learned this","Wie man das herausfand")).font(.story(36)).accessibilityAddTraits(.isHeader)
            LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:14),count:3),alignment:.leading,spacing:14) {
                ForEach(items.indices,id:\.self) { i in
                    NavigationLink(value:items[i].page) {
                        VStack(alignment:.leading,spacing:4) {
                            Text(tr(items[i].lines[0])).font(.system(size:19)).opacity(0.7).monospacedDigit()
                            Text(tr(items[i].name)).font(.system(size:23,weight:.semibold)).lineLimit(2,reservesSpace:true).multilineTextAlignment(.leading)
                        }.frame(maxWidth:.infinity,alignment:.leading)
                    }.buttonStyle(.tv(.row)).accessibilityIdentifier("found \(i)")
                }
            }.focusSection()
        }
    }
}
