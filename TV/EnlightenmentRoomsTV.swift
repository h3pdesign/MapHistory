import SwiftUI

#if DEBUG
/// -part opens a part of a room, for photographs and tests.
private let roomPart=UserDefaults.standard.string(forKey:"part")
#else
private let roomPart:String?=nil
#endif

/// The buttons for the parts of a room, and the part that is open.
private struct RoomFrame<Content:View>: View {
    let parts:[(id:String,name:String)]
    @Binding var part:String
    @ViewBuilder let content:Content
    var body: some View {
        VStack(alignment:.leading,spacing:20) {
            HStack(spacing:12) {ForEach(parts,id:\.id) { one in Button(one.name) {part=one.id}.buttonStyle(.tv(on:one.id==part)).accessibilityIdentifier("part "+one.id) }}.padding(.horizontal,90).focusSection()
            content.frame(maxWidth:.infinity,maxHeight:.infinity,alignment:.topLeading)
        }
    }
}
private struct Lead: View {
    let title:String
    var text=""
    var body: some View {
        VStack(alignment:.leading,spacing:8) {
            Text(title).font(.story(38)).accessibilityAddTraits(.isHeader).accessibilityIdentifier("roomTitle")
            if !text.isEmpty {Text(text).font(.system(size:24)).foregroundStyle(Color.quiet).frame(maxWidth:1500,alignment:.leading)}
        }.fixedSize(horizontal:false,vertical:true)
    }
}
/// A part that scrolls down.
private struct Scrolled<Content:View>: View {
    var spacing=16.0
    @ViewBuilder let content:Content
    var body: some View {ScrollView {VStack(alignment:.leading,spacing:spacing) {content}.padding(.horizontal,90).padding(.bottom,70).frame(maxWidth:.infinity,alignment:.leading)}.focusSection()}
}
private struct Steps: View {
    let steps:[EnlightenmentRooms.Step]
    let tr:Lang
    var body: some View {
        ForEach(steps.indices,id:\.self) { i in
            Reading {
                HStack(alignment:.top,spacing:22) {
                    Text(steps[i].when).font(.story(28)).foregroundStyle(Color(hex:"#8a5a2c")).frame(width:90,alignment:.leading)
                    VStack(alignment:.leading,spacing:4) {Text(tr(steps[i].title)).font(.system(size:25,weight:.semibold));Text(tr(steps[i].text)).font(.system(size:23))}
                }.frame(maxWidth:1500,alignment:.leading)
            }.padding(.horizontal,-16).accessibilityIdentifier("step \(i+1)")
        }
    }
}
/// Pieces of text on paper, side by side.
private struct Papers: View {
    let papers:[EnlightenmentRooms.Written]
    var columns=2
    let tr:Lang
    var body: some View {
        LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:26,alignment:.top),count:columns),spacing:26) {
            ForEach(papers.indices,id:\.self) { i in
                Reading {Text(tr(papers[i].title)).font(.story(28));Text(tr(papers[i].text)).font(.system(size:24)).lineSpacing(5)}
                    .padding(12).frame(maxHeight:.infinity,alignment:.top).background(Color(hex:"#f6efdf"),in:RoundedRectangle(cornerRadius:16))
            }
        }
    }
}
private struct Voices: View {
    let voices:[EnlightenmentRooms.Voice]
    let tr:Lang
    var body: some View {
        LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:26,alignment:.top),count:2),spacing:26) {
            ForEach(voices) { v in
                VStack(alignment:.leading,spacing:14) {
                    Reading {Text(tr("“","„")+tr(v.words)+tr("\u{2060}”","\u{2060}“")).font(.custom("Georgia-Italic",size:26)).lineSpacing(5);Text(tr(v.note)).font(.system(size:21)).foregroundStyle(Color.quiet)}.padding(.horizontal,-12)
                    Spacer(minLength:0)
                    if let person=v.person {MuseumFace(id:person,note:tr(v.place),tr:tr)}
                    else {Text(tr(v.name)).font(.system(size:22,weight:.semibold))+Text("  "+tr(v.place)).font(.system(size:20)).foregroundStyle(Color.quiet)}
                }.padding(26).frame(maxWidth:.infinity,maxHeight:.infinity,alignment:.topLeading).background(Color(hex:"#f6efdf"),in:RoundedRectangle(cornerRadius:16)).focusSection().accessibilityIdentifier("voice "+v.id)
            }
        }
    }
}
/// A travel map with a lead beside it.
private struct Travels<Beside:View>: View {
    let way:Enlightened.Way
    let tr:Lang
    @ViewBuilder let beside:Beside
    var body: some View {
        HStack(alignment:.top,spacing:0) {
            TravelMap(way:way,tr:tr).frame(width:1120).focusSection()
            ScrollView {VStack(alignment:.leading,spacing:18) {beside}.padding(.leading,44).padding(.trailing,80).padding(.vertical,16).frame(maxWidth:.infinity,alignment:.leading)}.focusSection()
        }
    }
}

// MARK: Schiller's room, src/enlightenmentMuseum/schiller.js

struct SchillerRoom: View {
    let tr:Lang
    @State private var part:String
    @State private var journey="flight"
    @State private var play:String
    @State private var poem="joy"
    /// start: the part of the room to begin with and a play, such as ["plays","tell"].
    init(tr:Lang,start:[String]=[]) {
        self.tr=tr
        _part=State(initialValue:start.first ?? roomPart ?? "life");_play=State(initialValue:start.count>1 ? start[1]:"robbers")
    }
    var body: some View {
        if let data=EnlightenmentRooms.shared?.schiller {
            RoomFrame(parts:[("life",tr("Life","Leben")),("ways",tr("Journeys","Reisen")),("plays",tr("Theatre","Theater")),("poems",tr("Poems","Gedichte")),("goethe","Goethe"),("pictures",tr("Pictures","Bilder")),("grave",tr("Two skulls","Zwei Schädel"))],part:$part) {
                switch part {
                case "ways": ways(data)
                case "plays": PaperTheatre(plays:data.plays,play:$play,tr:tr)
                case "poems": poems(data)
                case "goethe": goethe(data)
                case "pictures":
                    Scrolled {
                        Lead(title:tr("Pictures of him","Bilder von ihm"))
                        Flow(spacing:26) {ForEach(data.pictures,id:\.self) { id in SchillerPicture(id:id,tr:tr) }}
                    }
                case "grave":
                    Scrolled {
                        Lead(title:tr("The poet and the two skulls","Der Dichter und die zwei Schädel"))
                        Papers(papers:data.grave,columns:3,tr:tr)
                        Text(tr("Told about him","Über ihn erzählt")).font(.story(30)).padding(.top,10)
                        ForEach(data.stories.indices,id:\.self) {TaleRow(tale:data.stories[$0],tr:tr)}
                    }
                default: life(data)
                }
            }
        }
    }
    private func life(_ data:EnlightenmentRooms.Schiller)->some View {
        HStack(alignment:.top,spacing:20) {
            if let work=Enlightened.work("schiller-simanowiz") {
                VStack(alignment:.leading,spacing:16) {
                    NavigationLink(value:Destination.enlightenment("work/"+work.id)) {DrawingImage(file:work.picture,size:1200,ground:.clear).frame(width:min(430,620*work.ratio),height:min(430,620*work.ratio)/work.ratio).padding(10)}.buttonStyle(CoverButton()).accessibilityLabel(tr(work.name))
                    MuseumLinks(links:[.init(name:["His books","Seine Bücher"],go:["writer","schiller"]),.init(name:["His circle on the globe","Sein Kreis auf dem Globus"],go:["area","ŵ"])],tr:tr)
                }.frame(width:470).padding(.leading,90).focusSection()
            }
            ScrollView {
                VStack(alignment:.leading,spacing:10) {
                    Lead(title:"Friedrich Schiller",text:tr("He fled from a duke, was never well, never rich, and wrote nine plays that have not left the stage since. Travel with him, raise the curtain, read with him.","Er floh vor einem Herzog, war nie gesund und nie reich und schrieb neun Stücke, die seither nicht von der Bühne verschwunden sind. Reisen Sie mit ihm, heben Sie den Vorhang, lesen Sie mit ihm."))
                    Steps(steps:data.life,tr:tr)
                }.padding(.horizontal,40).padding(.trailing,50).padding(.bottom,60).frame(maxWidth:.infinity,alignment:.leading)
            }.focusSection()
        }
    }
    @ViewBuilder private func ways(_ data:EnlightenmentRooms.Schiller)->some View {
        let all=(Enlightened.shared?.journeys ?? []).filter { data.journeys.contains($0.id) }
        if let j=all.first(where:{ $0.id==journey }) ?? all.first {
            Travels(way:j.way,tr:tr) {
                Lead(title:tr("His journeys","Seine Reisen"),text:tr("He never saw the sea, the Alps or Italy. His longest journeys were an escape, a visit home, a visit to friends and the trip to Berlin.","Das Meer, die Alpen und Italien hat er nie gesehen. Seine größten Reisen waren eine Flucht, ein Besuch in der Heimat, einer bei Freunden und die Fahrt nach Berlin."))
                VStack(alignment:.leading,spacing:10) {
                    ForEach(all) { one in Button {journey=one.id} label: {HStack {Text(tr(one.name));Spacer();Text(tr(one.when)).opacity(0.7)}.font(.system(size:23))}.buttonStyle(.tv(on:one.id==j.id,wraps:true)).accessibilityIdentifier("way "+one.id) }
                }.focusSection()
                Reading {Text(tr(j.text))}.padding(.horizontal,-16)
            }.id(j.id)
        }
    }
    private func poems(_ data:EnlightenmentRooms.Schiller)->some View {
        let one=data.poems.first { $0.id==poem } ?? data.poems[0]
        return VStack(alignment:.leading,spacing:18) {
            HStack(spacing:12) {ForEach(data.poems) { p in Button(tr(p.title)) {poem=p.id}.buttonStyle(.tv(on:p.id==one.id)).accessibilityIdentifier("poem "+p.id) }}.padding(.horizontal,90).focusSection()
            Scrolled(spacing:8) {
                Lead(title:tr(one.title)+", "+one.year,text:tr(one.about))
                if let link=one.link {MuseumLinks(links:[link],tr:tr)}
                ForEach(one.verses.indices,id:\.self) { i in
                    Reading {
                        HStack(alignment:.top,spacing:50) {
                            Text(one.verses[i][1]).font(.system(size:27,design:.serif)).frame(width:820,alignment:.leading)
                            if !tr.de {Text(one.verses[i][0]).font(.system(size:25)).foregroundStyle(Color.quiet).frame(maxWidth:.infinity,alignment:.leading)}
                        }.lineSpacing(6)
                    }.padding(.horizontal,-16).accessibilityIdentifier("verse \(i+1)")
                }
            }.id(one.id)
        }
    }
    private func goethe(_ data:EnlightenmentRooms.Schiller)->some View {
        Scrolled {
            Lead(title:tr("Goethe and Schiller","Goethe und Schiller"))
            HStack(alignment:.top,spacing:50) {
                SchillerPicture(id:"schiller-goethe",tr:tr)
                VStack(alignment:.leading,spacing:14) {
                    ForEach(data.goethe.text.indices,id:\.self) { i in Reading {Text(tr(data.goethe.text[i]))}.padding(.horizontal,-16) }
                    Text(tr("“","„")+tr(data.goethe.words)+tr("\u{2060}”","\u{2060}“")).font(.custom("Georgia-Italic",size:28)).lineSpacing(5)
                    Text(tr(data.goethe.from)).font(.system(size:21)).foregroundStyle(Color.quiet)
                }.fixedSize(horizontal:false,vertical:true)
            }
            Text(tr("Family and friends","Familie und Freunde")).font(.story(30)).padding(.top,10)
            Flow(spacing:12) {ForEach(data.friends,id:\.self) {MuseumFace(id:$0,tr:tr)}}.focusSection()
        }
    }
}
private struct SchillerPicture: View {
    let id:String
    let tr:Lang
    var body: some View {
        if let w=Enlightened.work(id) {
            NavigationLink(value:Destination.enlightenment("work/"+id)) {
                VStack(spacing:8) {
                    DrawingImage(file:w.small,size:640,ground:.clear).frame(width:300*w.ratio,height:300)
                    Text(tr(w.name)).font(.system(size:21,weight:.semibold)).lineLimit(2)
                    if let about=w.about.first {Text(tr(about)).font(.system(size:18)).opacity(0.75).lineLimit(2)}
                }.multilineTextAlignment(.center).frame(width:max(260,300*w.ratio)).padding(16)
            }.buttonStyle(CoverButton()).accessibilityIdentifier("work "+id)
        }
    }
}
/// The curtain falls, the figures of the next play come on, and it rises again.
private struct PaperTheatre: View {
    let plays:[EnlightenmentRooms.Play]
    @Binding var play:String
    let tr:Lang
    @State private var shown="robbers"
    @State private var shut=true
    @Environment(\.accessibilityReduceMotion) private var calm
    private static let wide=960.0,high=416.0
    var body: some View {
        let p=plays.first { $0.id==shown } ?? plays[0]
        HStack(alignment:.top,spacing:44) {
            VStack(alignment:.leading,spacing:18) {
                stage(p)
                Flow(spacing:10) {
                    ForEach(plays) { one in Button(one.id=="fiesco" ? "Fiesco":tr(one.title)) {play=one.id}.buttonStyle(.tv(on:one.id==play)).accessibilityIdentifier("play "+one.id) }
                }.frame(width:Self.wide+60).focusSection()
                Text(tr("Figures: engravings of the Schiller-Galerie by Friedrich Pecht and Arthur von Ramberg, 1859, public domain, Wikimedia Commons. The backdrops are drawn for this museum.","Figuren: Stiche der Schiller-Galerie von Friedrich Pecht und Arthur von Ramberg, 1859, gemeinfrei, Wikimedia Commons. Die Kulissen sind für dieses Museum gezeichnet.")).font(.system(size:17)).foregroundStyle(Color.quiet).frame(width:Self.wide+60,alignment:.leading)
            }.padding(.leading,90)
            ScrollView {
                VStack(alignment:.leading,spacing:14) {
                    Text(tr(p.title)).font(.story(38)).accessibilityAddTraits(.isHeader).accessibilityIdentifier("playTitle")
                    Text(tr("First performed: ","Uraufführung: ")+tr(p.first)).font(.system(size:21)).foregroundStyle(Color.quiet)
                    Reading {Text(tr(p.about))}.padding(.horizontal,-16)
                    VStack(alignment:.leading,spacing:6) {
                        Text("„"+p.line[0]+"\u{2060}“").font(.custom("Georgia-Italic",size:27)).lineSpacing(4)
                        if !tr.de {Text(p.line[1]).font(.system(size:21)).foregroundStyle(Color.quiet)}
                    }.padding(.leading,20).overlay(alignment:.leading) {Rectangle().fill(Color(hex:"#8c2f2a")).frame(width:4)}
                    Text(tr("What really happened","Wie es wirklich war")).font(.story(28)).padding(.top,6)
                    Reading {Text(tr(p.truth))}.padding(.horizontal,-16)
                    if let link=p.link {MuseumLinks(links:[link],tr:tr)}
                }.fixedSize(horizontal:false,vertical:true).padding(.horizontal,16).padding(.bottom,60).frame(maxWidth:.infinity,alignment:.leading)
            }.padding(.trailing,70).focusSection().id(p.id)
        }
        .task(id:play) {
            if shown != play {
                if !calm {withAnimation(.easeInOut(duration:0.6)) {shut=true};try? await Task.sleep(for:.milliseconds(700))}
                if Task.isCancelled {return}
                shown=play
            }
            try? await Task.sleep(for:.milliseconds(calm ? 0:350))
            if !Task.isCancelled {withAnimation(calm ? nil:.easeInOut(duration:1.1)) {shut=false}}
        }
    }
    private func stage(_ p:EnlightenmentRooms.Play)->some View {
        let red=LinearGradient(colors:[Color(hex:"#6d1a1c"),Color(hex:"#a8302c"),Color(hex:"#7a1e1f"),Color(hex:"#b23a33"),Color(hex:"#6d1a1c"),Color(hex:"#a8302c"),Color(hex:"#701b1d")],startPoint:.leading,endPoint:.trailing)
        return VStack(spacing:0) {
            Text(tr(p.title)).font(.story(26)).foregroundStyle(Color(hex:"#3b2a17")).lineLimit(1).padding(.horizontal,30).padding(.vertical,8).background(Color(hex:"#e9d3a0"),in:Capsule()).padding(.vertical,10)
            ZStack(alignment:.bottom) {
                DrawingImage(file:"museums/enlightenment/stage/\(p.id).png",size:1200,ground:Color(hex:"#24405a")).frame(width:Self.wide,height:Self.high)
                HStack(alignment:.bottom,spacing:46) {
                    ForEach(p.cast.indices,id:\.self) { i in
                        VStack(spacing:0) {
                            DrawingImage(file:p.cast[i].picture,size:560,ground:.white).frame(width:236*p.cast[i].ratio,height:236).padding(6).background(Color.surface).shadow(color:.black.opacity(0.45),radius:8,x:5,y:5)
                            Text(tr(p.cast[i].name)).font(.system(size:19,weight:.semibold)).foregroundStyle(.white).padding(.horizontal,12).padding(.vertical,5).background(Color(hex:"#2a1a12").opacity(0.85))
                        }
                    }
                }.padding(.bottom,12)
                HStack(spacing:0) {
                    Rectangle().fill(red).frame(width:shut ? Self.wide/2+1:64);Spacer(minLength:0);Rectangle().fill(red).frame(width:shut ? Self.wide/2+1:64)
                }.frame(width:Self.wide,height:Self.high)
                UnevenRoundedRectangle(bottomLeadingRadius:60,bottomTrailingRadius:60).fill(red).frame(width:Self.wide,height:46).shadow(color:.black.opacity(0.5),radius:8,y:5).frame(height:Self.high,alignment:.top)
            }.frame(width:Self.wide,height:Self.high).clipped()
            Rectangle().fill(LinearGradient(colors:[Color(hex:"#8a6440"),Color(hex:"#4d331d")],startPoint:.top,endPoint:.bottom)).frame(width:Self.wide,height:26)
        }.padding(.horizontal,30).padding(.bottom,18).background(LinearGradient(colors:[Color(hex:"#c9a45c"),Color(hex:"#8f6c34")],startPoint:.topLeading,endPoint:.bottomTrailing),in:RoundedRectangle(cornerRadius:14))
            .accessibilityElement().accessibilityLabel(tr(p.title)+": "+p.cast.map { tr($0.name) }.joined(separator:", "))
    }
}

// MARK: The room of the French Revolution, src/enlightenmentMuseum/revolution.js

struct RevolutionRoom: View {
    let tr:Lang
    @State private var part=roomPart ?? "promise"
    @State private var letter=8
    private static let tones=["#2f7a4f","#a07a1c","#a8302c","#33383e"]
    var body: some View {
        if let data=EnlightenmentRooms.shared?.revolution {
            RoomFrame(parts:[("promise",tr("Promise and deed","Wort und Tat")),("dead",tr("The dead","Die Toten")),("forster","Georg Forster"),("year",tr("His last year","Sein letztes Jahr")),("letters",tr("Letters","Briefe")),("judged",tr("Hero or traitor?","Held oder Verräter?")),("voices",tr("Voices","Stimmen")),("blame",tr("To blame?","Schuld?"))],part:$part) {
                switch part {
                case "dead": dead(data)
                case "forster":
                    Scrolled(spacing:10) {
                        Lead(title:tr("Georg Forster, a German for the Revolution","Georg Forster, ein Deutscher für die Revolution"),text:tr("The best-known traveller in Germany did what other writers only wrote about: he took part. That cost him everything.","Der bekannteste Reisende Deutschlands tat, worüber andere Schriftsteller nur schrieben: Er machte mit. Es kostete ihn alles."))
                        Steps(steps:data.life,tr:tr)
                    }
                case "year": Travels(way:data.way,tr:tr) {
                    Lead(title:tr("His last year","Sein letztes Jahr"))
                    MuseumFace(id:"forster",note:tr("His whole life","Sein ganzes Leben"),tr:tr)
                    NavigationLink(value:Destination.journey("resolution")) {Label(tr("With Cook round the world","Mit Cook um die Welt"),systemImage:"ferry")}.buttonStyle(.tv)
                    NavigationLink(value:Destination.journey("rhein")) {Label(tr("With Humboldt down the Rhine","Mit Humboldt den Rhein hinab"),systemImage:"ferry")}.buttonStyle(.tv)
                }
                case "letters": letters(data)
                case "judged":
                    Scrolled {
                        Lead(title:tr("Hero or traitor?","Held oder Verräter?"))
                        HStack(alignment:.top,spacing:30) {side(data.against,"#a8302c");side(data.pro,"#2f7a4f")}
                    }
                case "voices":
                    Scrolled {
                        Lead(title:tr("What they said about it","Was sie dazu sagten"),text:tr("For and against, from Paris, London, Saint-Domingue and Königsberg. The friends in Weimar and Jena have their say in the room of their circle.","Dafür und dagegen, aus Paris, London, Saint-Domingue und Königsberg. Die Freunde in Weimar und Jena kommen im Raum ihres Kreises zu Wort."))
                        Voices(voices:data.voices,tr:tr)
                    }
                case "blame":
                    Scrolled {
                        Lead(title:tr("Was the Enlightenment to blame?","War die Aufklärung schuld?"),text:tr("People have argued about this since 1790. Four answers that are worth weighing.","Darüber wird seit 1790 gestritten. Vier Antworten, die man abwägen kann."))
                        Papers(papers:data.blame,tr:tr)
                    }
                default: promises(data)
                }
            }
        }
    }
    private func promises(_ data:EnlightenmentRooms.Uprising)->some View {
        Scrolled {
            Lead(title:tr("The French Revolution","Die Französische Revolution"),text:tr("The Enlightenment had its hour and lost its innocence. Within five years came the rights of man and the Law of Suspects, the end of slavery and the drownings of Nantes. A room to look closely, without anthem and without gloating.","Die Aufklärung bekam ihre Stunde und verlor ihre Unschuld. In fünf Jahren kamen die Menschenrechte und das Gesetz über die Verdächtigen, das Ende der Sklaverei und die Ertränkungen von Nantes. Ein Raum zum genauen Hinsehen, ohne Hymne und ohne Häme."))
            Text(tr("On 26 August 1789 the Assembly put into seventeen articles what the Enlightenment had thought. This is what became of them.","Am 26. August 1789 fasste die Nationalversammlung in siebzehn Artikel, was die Aufklärung gedacht hatte. Das wurde daraus.")).font(.system(size:24))
            LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:26,alignment:.top),count:2),spacing:26) {
                ForEach(data.promises.indices,id:\.self) { i in
                    let p=data.promises[i]
                    VStack(alignment:.leading,spacing:12) {
                        Reading {
                            Text(tr(p.article)).font(.system(size:19)).foregroundStyle(Color.quiet)
                            Text(tr("“","„")+tr(p.words)+tr("\u{2060}”","\u{2060}“")).font(.custom("Georgia-Italic",size:27)).lineSpacing(4)
                            Text(tr(p.verdict)).font(.system(size:23,weight:.semibold)).foregroundStyle(Color(hex:"#a8302c"))
                            Text(tr(p.text)).font(.system(size:22))
                        }.padding(.horizontal,-12)
                        Spacer(minLength:0)
                        MuseumLinks(links:p.links,tr:tr)
                    }.padding(26).frame(maxWidth:.infinity,maxHeight:.infinity,alignment:.topLeading).background(Color(hex:"#f6efdf"),in:RoundedRectangle(cornerRadius:16)).focusSection().accessibilityIdentifier("promise \(i+1)")
                }
            }
            MuseumLinks(links:[.init(name:["The rights of man, the print","Die Menschenrechte, der Druck"],go:["enlightenment","work/rights"]),.init(name:["The Revolution on the globe","Die Revolution auf dem Globus"],go:["area","0"])],tr:tr)
            NavigationLink(value:Destination.museum("napoleon")) {Label(tr("What came next: the Napoleon museum","Wie es weiterging: das Napoleon-Museum"),systemImage:"crown")}.buttonStyle(.tv)
        }
    }
    private func dead(_ data:EnlightenmentRooms.Uprising)->some View {
        Scrolled {
            Lead(title:tr("The dead in numbers","Die Toten in Zahlen"),text:tr("Only the sentences of the courts were counted, all else is estimated. The pale part of a bar shows how far the estimates lie apart. The groups overlap in part and cannot simply be added up.","Gezählt sind nur die Urteile der Gerichte, alles andere ist geschätzt. Der helle Teil eines Balkens zeigt, wie weit die Schätzungen auseinanderliegen. Die Gruppen überschneiden sich zum Teil und lassen sich nicht einfach zusammenzählen."))
            ForEach(data.dead.indices,id:\.self) { i in
                let d=data.dead[i]
                Reading {
                    HStack {Text(tr(d.name)).fontWeight(.semibold);Spacer();Text(tr(d.number)).fontWeight(.semibold).monospacedDigit()}
                    GeometryReader { box in
                        ZStack(alignment:.leading) {
                            Color.black.opacity(0.06)
                            Color(hex:"#5a2a2c").opacity(0.35).frame(width:max(5,box.size.width*d.most))
                            Color(hex:"#5a2a2c").frame(width:max(5,box.size.width*d.least))
                        }
                    }.frame(height:22)
                    Text(tr(d.note)).font(.system(size:21)).foregroundStyle(Color.quiet)
                }.padding(.horizontal,-16).accessibilityIdentifier("dead \(i+1)")
            }
            Text(tr("Of a hundred sentenced to death","Von hundert zum Tode Verurteilten")).font(.story(28)).padding(.top,10)
            GeometryReader { box in
                HStack(spacing:4) {
                    ForEach(data.estates.indices,id:\.self) { i in
                        let e=data.estates[i],wide=(box.size.width-8)*e.part/100
                        VStack(spacing:2) {Text(e.part.formatted(.number.locale(Locale(identifier:tr.de ? "de_DE":"en_GB")))+" %").fontWeight(.bold);Text(tr(e.name)).font(.system(size:18)).lineLimit(2).minimumScaleFactor(0.7)}
                            .font(.system(size:22)).multilineTextAlignment(.center).foregroundStyle(.white).padding(.horizontal,6).frame(width:wide,height:90).background(Color(hex:["#5a2a2c","#35507a","#6b5a3a"][i%3]))
                    }
                }
            }.frame(height:90).accessibilityElement(children:.combine)
            Text(tr("Counted by Donald Greer. More carters than princes were executed, he wrote.","Gezählt von Donald Greer. Es seien mehr Fuhrleute als Fürsten hingerichtet worden, schrieb er.")).font(.system(size:19)).foregroundStyle(Color.quiet)
            Text(tr("Three from this museum","Drei aus diesem Museum")).font(.story(28)).padding(.top,10)
            HStack(spacing:14) {
                MuseumFace(id:"gouges",note:tr("beheaded on 3 November 1793","enthauptet am 3. November 1793"),tr:tr)
                MuseumFace(id:"condorcet",note:tr("dead in his cell, March 1794","tot in der Zelle, März 1794"),tr:tr)
                MuseumFace(id:"lavoisier",note:tr("beheaded on 8 May 1794","enthauptet am 8. Mai 1794"),tr:tr)
            }.focusSection()
        }
    }
    private func letters(_ data:EnlightenmentRooms.Uprising)->some View {
        let one=data.letters[min(letter,data.letters.count-1)],colour=Color(hex:Self.tones[one.tone%4])
        return Scrolled(spacing:24) {
            Lead(title:tr("Between hope and horror","Zwischen Hoffnung und Entsetzen"),text:tr("What he wrote home in thirteen months. Choose a letter; the colour shows its tone.","Was er in dreizehn Monaten nach Hause schrieb. Wählen Sie einen Brief, die Farbe zeigt den Ton."))
            HStack(spacing:10) {
                ForEach(data.letters.indices,id:\.self) { i in
                    Button {letter=i} label: {
                        VStack(spacing:8) {Circle().fill(Color(hex:Self.tones[data.letters[i].tone%4])).strokeBorder(.white,lineWidth:2).frame(width:22,height:22);Text(tr(data.letters[i].when)).font(.system(size:19)).lineLimit(1).minimumScaleFactor(0.7)}.frame(maxWidth:.infinity).padding(.vertical,10)
                    }.buttonStyle(.tv(on:i==letter)).accessibilityIdentifier("letter \(i+1)")
                }
            }.focusSection()
            VStack(alignment:.leading,spacing:18) {
                Text(tr(one.where_)+", "+tr(one.when)).font(.system(size:22)).foregroundStyle(Color.quiet).accessibilityIdentifier("letterDate")
                Text(tr("“","„")+tr(one.words)+tr("\u{2060}”","\u{2060}“")).font(.custom("Georgia-Italic",size:36)).lineSpacing(8)
                (Text(tr(data.tones[one.tone])+". ").fontWeight(.bold).foregroundStyle(colour)+Text(tr(one.note))).font(.system(size:24)).lineSpacing(4)
            }.fixedSize(horizontal:false,vertical:true).padding(40).frame(maxWidth:1500,alignment:.leading).background(Color(hex:"#f6efdf")).overlay(alignment:.leading) {colour.frame(width:10)}
                .background {Rectangle().fill(.white).shadow(color:.black.opacity(0.25),radius:12,y:8)}
        }
    }
    private func side(_ side:EnlightenmentRooms.Side,_ colour:String)->some View {
        VStack(alignment:.leading,spacing:8) {
            Text(tr(side.title)).font(.story(30)).foregroundStyle(Color(hex:colour))
            ForEach(side.points.indices,id:\.self) { i in Reading {Text(tr(side.points[i]))}.padding(.horizontal,-16) }
        }.padding(28).frame(maxWidth:.infinity,alignment:.topLeading).background(Color(hex:"#f6efdf"),in:RoundedRectangle(cornerRadius:16)).focusSection()
    }
}

// MARK: The circle of Weimar and Jena, src/enlightenmentMuseum/circle.js

struct CircleRoom: View {
    let tr:Lang
    @State private var part=roomPart ?? "years"
    var body: some View {
        if let data=EnlightenmentRooms.shared?.circle {
            RoomFrame(parts:[("years",tr("Year by year","Jahr für Jahr")),("tables",tr("At table","Bei Tisch")),("uprising",tr("And the Revolution?","Und die Revolution?")),("quarrels",tr("Quarrels","Zerwürfnisse")),("clan",tr("Everybody","Alle"))],part:$part) {
                switch part {
                case "tables":
                    Scrolled {
                        Lead(title:tr("Eight tables","Acht Tische"),text:tr("The circle was never a club. It was rooms in which people sat together.","Der Kreis war nie ein Verein. Er bestand aus Zimmern, in denen man zusammensaß."))
                        LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:26,alignment:.top),count:2),spacing:26) {ForEach(data.tables.indices,id:\.self) { table(data.tables[$0]) }}
                    }
                case "uprising":
                    Scrolled {
                        Lead(title:tr("How they stood to the French Revolution","Wie sie zur Französischen Revolution standen"),text:tr("Hardly anything divided the friends as much. Some had hoped, some had feared, and nearly all changed their minds.","Kaum etwas trennte die Freunde so sehr. Manche hatten gehofft, manche gefürchtet, und fast alle änderten ihre Meinung."))
                        Voices(voices:data.voices,tr:tr)
                    }
                case "quarrels":
                    Scrolled {
                        Lead(title:tr("How it broke apart","Wie es zerbrach"))
                        ForEach(data.quarrels.indices,id:\.self) {TaleRow(tale:data.quarrels[$0],tr:tr)}
                    }
                case "clan":
                    Scrolled {
                        Lead(title:tr("All \(data.clan.count) who lived in Weimar or Jena","Alle \(data.clan.count), die in Weimar oder Jena lebten"),text:tr("In the order in which they came.","In der Reihenfolge, in der sie kamen."))
                        Flow(spacing:12) {ForEach(data.clan) {MuseumFace(id:$0.id,note:tr($0.when),tr:tr)}}.focusSection()
                    }
                default: YearBoard(data:data,tr:tr)
                }
            }
        }
    }
    private func table(_ t:EnlightenmentRooms.Table)->some View {
        VStack(alignment:.leading,spacing:12) {
            Text(tr(t.where_)).font(.system(size:20)).foregroundStyle(Color.quiet)
            Text(tr(t.name)).font(.story(28))
            Text(tr(t.text)).font(.system(size:22)).lineSpacing(3)
            Spacer(minLength:0)
            Flow(spacing:10) {ForEach(t.who,id:\.self) {MuseumFace(id:$0,tr:tr)}}.focusSection()
            if let go=t.go {MuseumLinks(links:[.init(name:["On the globe","Auf dem Globus"],go:go)],tr:tr)}
        }.padding(28).frame(maxWidth:.infinity,maxHeight:.infinity,alignment:.topLeading).background(Color(hex:"#f6efdf"),in:RoundedRectangle(cornerRadius:16))
    }
}
/// Who lived in Weimar, Jena and nearby in each year. A dashed ring marks guests.
private struct YearBoard: View {
    let data:EnlightenmentRooms.Circle
    let tr:Lang
    @State private var year=1799
    @State private var chosen:String?
    @State private var going=false
    @Namespace private var places
    @Environment(\.accessibilityReduceMotion) private var calm
    private var last:Int {data.from+data.years.count-1}
    var body: some View {
        let here=data.years[year-data.from],known=chosen.map(met)
        VStack(alignment:.leading,spacing:18) {
            HStack(spacing:14) {
                IconButton(title:tr("Ten years back","Zehn Jahre zurück"),icon:"chevron.left.2") {turn(year-10)}.disabled(year==data.from)
                IconButton(title:tr("Year before","Jahr davor"),icon:"chevron.left") {turn(year-1)}.disabled(year==data.from).accessibilityIdentifier("yearBefore")
                Text(String(year)).font(.story(46)).monospacedDigit().contentTransition(.numericText(value:Double(year))).frame(width:130).accessibilityIdentifier("circleYear")
                IconButton(title:tr("Next year","Nächstes Jahr"),icon:"chevron.right") {turn(year+1)}.disabled(year==last).accessibilityIdentifier("yearNext")
                IconButton(title:tr("Ten years on","Zehn Jahre weiter"),icon:"chevron.right.2") {turn(year+10)}.disabled(year==last)
                Button {if !going,year==last {turn(data.from)};going.toggle()} label: {Label(going ? "Pause":tr("Let the years pass","Jahre laufen lassen"),systemImage:going ? "pause.fill":"play.fill")}.buttonStyle(.tv(.prominent)).accessibilityIdentifier("yearsPass")
                Text(tr("Weimar had about 6,000 inhabitants, Jena even fewer. A dashed ring marks guests. Press somebody to see whom they knew.","Weimar hatte etwa 6000 Einwohner, Jena noch weniger. Ein gestrichelter Ring heißt: zu Besuch. Wählen Sie jemanden, und Sie sehen, wen er oder sie kannte.")).font(.system(size:19)).foregroundStyle(Color.quiet).padding(.leading,16).frame(maxWidth:.infinity,alignment:.leading)
            }.focusSection()
            HStack(alignment:.top,spacing:34) {
                VStack(alignment:.leading,spacing:16) {
                    zone("Weimar",here.filter { $0.town[0]=="Weimar" },known)
                    zone("Jena",here.filter { $0.town[0]=="Jena" },known)
                    zone(tr("Round about","Ringsum"),here.filter { !["Weimar","Jena"].contains($0.town[0]) },known)
                }.frame(width:1130,alignment:.topLeading).focusSection()
                told(here)
            }
        }.padding(.horizontal,90)
        .task(id:going) {
            while going {
                try? await Task.sleep(for:.seconds(1.6))
                if Task.isCancelled {return}
                if year<last {turn(year+1)} else {going=false}
            }
        }
    }
    /// Whom somebody had met by this year.
    private func met(_ id:String)->Set<String> {Set((Enlightened.person(id)?.met ?? []).filter { $0.year<=year }.map(\.id))}
    private func turn(_ to:Int) {
        withAnimation(calm ? nil:.easeInOut(duration:0.5)) {
            year=min(last,max(data.from,to))
            if let chosen,!data.years[year-data.from].contains(where:{ $0.id==chosen }) {self.chosen=nil}
        }
    }
    private func zone(_ name:String,_ souls:[EnlightenmentRooms.Soul],_ known:Set<String>?)->some View {
        HStack(alignment:.top,spacing:6) {
            VStack(alignment:.leading,spacing:2) {Text(name).font(.story(26));if !souls.isEmpty {Text("\(souls.count)").font(.system(size:20)).foregroundStyle(Color.quiet)}}.frame(width:112,alignment:.leading).padding(.top,6)
            Flow(spacing:4) {
                ForEach(souls) { s in
                    if let p=Enlightened.person(s.id) {
                        Button {chosen=chosen==s.id ? nil:s.id} label: {
                            VStack(spacing:3) {
                                OvalFace(person:p,width:60,tr:tr).overlay {if s.guest==true {Ellipse().strokeBorder(.white,style:.init(lineWidth:3.5,dash:[6,6]))}}
                                Text(tr(data.names[s.id] ?? p.name)).font(.system(size:17)).lineLimit(1).minimumScaleFactor(0.7)
                                if !["Weimar","Jena"].contains(s.town[0]) {Text(tr(s.town)).font(.system(size:14)).opacity(0.7).lineLimit(1)}
                            }.frame(width:120)
                        }.buttonStyle(SoulButton(on:chosen==s.id)).opacity(known==nil || s.id==chosen || known!.contains(s.id) ? 1:0.28)
                            .matchedGeometryEffect(id:s.id,in:places).accessibilityLabel(tr(p.name)).accessibilityIdentifier("soul "+s.id)
                    }
                }
            }.frame(maxWidth:.infinity,minHeight:40,alignment:.leading)
        }.fixedSize(horizontal:false,vertical:true).padding(.horizontal,18).padding(.vertical,8).background(Color(hex:"#f6efdf"),in:RoundedRectangle(cornerRadius:16))
    }
    private func told(_ here:[EnlightenmentRooms.Soul])->some View {
        let now=data.meetings.filter { $0.year==year }
        return ScrollView {
            VStack(alignment:.leading,spacing:14) {
                if let chosen,let p=Enlightened.person(chosen) {
                    Text(tr(p.name)).font(.story(30)).accessibilityIdentifier("soulName")
                    Text(tr(p.text)).font(.system(size:22)).lineSpacing(3)
                    let count=met(chosen).count
                    Text(count==0 ? tr("No meeting is recorded here up to this year.","Bis zu diesem Jahr ist hier keine Begegnung verzeichnet."):tr("Met \(count) of the people we know by \(String(year)). The others are faded.","Bis \(String(year)) sind Begegnungen mit \(count) bekannten Personen überliefert. Die übrigen sind blass.")).font(.system(size:19)).foregroundStyle(Color.quiet)
                    NavigationLink(value:MuseumFace.page(chosen)) {Text(tr("To this person","Zur Person"))}.buttonStyle(.tv)
                }
                if now.isEmpty {Text(tr("No meeting of this year is told here.","Aus diesem Jahr wird hier keine Begegnung erzählt.")).font(.system(size:22)).foregroundStyle(Color.quiet)}
                ForEach(now.indices,id:\.self) {TaleRow(tale:now[$0],tr:tr)}
            }.fixedSize(horizontal:false,vertical:true).padding(.horizontal,14).padding(.bottom,60).frame(maxWidth:.infinity,alignment:.leading)
        }.focusSection()
    }
}
private struct SoulButton: ButtonStyle {
    let on:Bool
    func makeBody(configuration:Configuration)->some View {Face(configuration:configuration,on:on)}
    private struct Face: View {
        let configuration:Configuration
        let on:Bool
        @Environment(\.isFocused) private var focused
        var body: some View {
            configuration.label.padding(6).background(focused ? Color.accent:on ? Color(hex:"#e2cf9f"):.clear,in:RoundedRectangle(cornerRadius:12)).foregroundStyle(focused ? .white:Color.ink)
                .scaleEffect(focused ? 1.06:1).animation(.easeOut(duration:0.12),value:focused)
        }
    }
}
