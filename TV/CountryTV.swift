import SwiftUI

/// The wings that the museums of countries have beside their halls, packed by scripts/tv-countries.mjs from the website's src/countries and src/stones.
extension MuseumData {
    /// The borders at the time of a hall.
    struct Border:Decodable,Sendable {let year,title:[String];let hall:Int;let picture:String;let go:[String]}
    /// A step on the way from the bench of a mastaba to the pyramid, or a story on its map. The numbers stand at shares of the picture. note is the small print below.
    struct Tomb:Decodable,Sendable {
        struct Part:Decodable,Sendable {let at:[Double];let text:[String]}
        let year,title,size,text:[String]
        let picture:String
        let parts:[Part]
        let link:Link?
        let note:[String]?
    }
    /// The guide to reading an inscription, with the words of its stone that a step speaks of.
    struct Lessons:Decodable,Sendable {
        struct Step:Decodable,Sendable {let words:[Int];let title,text:[String]}
        struct Row:Decodable,Sendable {let sign:String;let whole:String?;let text:[String]}
        struct List:Decodable,Sendable {let name:[String];let rows:[Row]}
        let stone,next:String
        let steps:[Step]
        let lists:[List]
    }
    struct Scene:Decodable,Sendable {let area:String;let from,to:Int}
}

/// The maps of the borders, one for each hall. The year that has the focus shows its map.
struct BordersWing: View {
    let maps:[MuseumData.Border]
    let tr:Lang
    let toHall:(Int)->Void
    @State private var at=0
    @FocusState private var focused:Int?
    var body: some View {
        let own=maps[at]
        VStack(alignment:.leading,spacing:26) {
            HStack(alignment:.top,spacing:50) {
                DrawingImage(file:own.picture,size:1200,ground:.clear).frame(width:960,height:720).padding(14).background(Color(hex:"#1d1d1d"),ignoresSafeAreaEdges:[]).shadow(color:.black.opacity(0.35),radius:12,y:8)
                    .accessibilityElement().accessibilityLabel(tr("The borders in ","Die Grenzen ")+tr(own.year)).id(at).transition(.opacity)
                VStack(alignment:.leading,spacing:20) {
                    Text(tr("The borders through the ages","Die Grenzen im Wandel")).font(.system(size:25)).foregroundStyle(Color.quiet)
                    Text(tr(own.year)).font(.story(76)).monospacedDigit().accessibilityIdentifier("borderYear")
                    Text(tr(own.title)).font(.story(36)).fixedSize(horizontal:false,vertical:true)
                    Button {toHall(own.hall)} label: {Label(tr("Hall \(own.hall)","Saal \(own.hall)"),systemImage:"building.columns")}.buttonStyle(.tv).padding(.top,14).accessibilityIdentifier("borderHall")
                    if let page=MuseumData.page(own.go) {NavigationLink(value:page) {Label(tr("Open the large map","Große Karte öffnen"),systemImage:"map")}.buttonStyle(.tv).accessibilityIdentifier("borderMap")}
                }.frame(maxWidth:.infinity,alignment:.leading).focusSection()
            }
            ScrollView(.horizontal) {
                HStack(spacing:12) {
                    ForEach(maps.indices,id:\.self) { i in Button(tr(maps[i].year)) {at=i}.buttonStyle(.tv(on:i==at)).focused($focused,equals:i).accessibilityIdentifier("border \(i+1)") }
                }.padding(.vertical,10).padding(.horizontal,90)
            }.scrollIndicators(.hidden).padding(.horizontal,-90).focusSection()
        }.padding(.horizontal,90)
        .onChange(of:focused) {_,now in if let now {withAnimation(.easeInOut(duration:0.35)) {at=now}}}
    }
}

/// From the bench of a mastaba to the Great Pyramid, all tombs cut open, and the stories of the museum of myths on their maps. The numbers in the picture are told beside it.
struct TombsWing: View {
    let steps:[MuseumData.Tomb]
    let tr:Lang
    @State private var at=0
    var body: some View {
        let own=steps[at]
        HStack(alignment:.top,spacing:44) {
            VStack(alignment:.leading,spacing:16) {
                DrawingImage(file:own.picture,size:1500,ground:.clear).frame(width:1080,height:720).id(at).transition(.opacity)
                    .overlay {
                        ForEach(own.parts.indices,id:\.self) { i in
                            Text("\(i+1)").font(.system(size:20,weight:.bold)).foregroundStyle(.white).frame(width:36,height:36).background(Color(hex:"#7a2620"),in:Circle()).overlay(Circle().strokeBorder(.white,lineWidth:2))
                                .position(x:own.parts[i].at[0]*1080,y:own.parts[i].at[1]*720)
                        }
                    }
                    .clipped().padding(8).background(Color(hex:"#23211f"),ignoresSafeAreaEdges:[]).shadow(color:.black.opacity(0.35),radius:12,y:8)
                    .accessibilityElement().accessibilityLabel(tr(own.title)+", "+tr(own.size))
                HStack(spacing:14) {
                    IconButton(title:tr("Back","Zurück"),icon:"chevron.left") {go(at-1)}.disabled(at==0)
                    IconButton(title:tr("Next","Weiter"),icon:"chevron.right") {go(at+1)}.disabled(at+1==steps.count).accessibilityIdentifier("nextTomb")
                    Text("\(at+1) / \(steps.count)").font(.small).monospacedDigit().foregroundStyle(Color.quiet)
                    Spacer()
                    if let link=own.link,let page=link.page {NavigationLink(value:page) {Label(tr(link.name),systemImage:"cube")}.buttonStyle(.tv)}
                }.frame(width:1096).focusSection()
            }
            ScrollView {
                VStack(alignment:.leading,spacing:16) {
                    Text(tr(own.year)).font(.system(size:24)).foregroundStyle(Color.quiet)
                    Text(tr(own.title)).font(.story(40)).fixedSize(horizontal:false,vertical:true).accessibilityIdentifier("tombTitle")
                    Text(tr(own.size)).font(.system(size:23,weight:.semibold))
                    Reading {
                        VStack(alignment:.leading,spacing:16) {
                            Text(tr(own.text))
                            ForEach(own.parts.indices,id:\.self) { i in
                                HStack(alignment:.firstTextBaseline,spacing:14) {
                                    Text("\(i+1)").font(.system(size:19,weight:.bold)).foregroundStyle(.white).frame(width:32,height:32).background(Color(hex:"#7a2620"),in:Circle())
                                    Text(tr(own.parts[i].text)).font(.system(size:23))
                                }
                            }
                        }
                    }.padding(.horizontal,-16)
                    Reading {Text(own.note.map { tr($0) } ?? tr("Outlines after measurements, all at one scale. The cut runs through the middle; passages and rooms are simplified, colours and joints are drawn freely.","Umrisse nach Messungen, alle im selben Maßstab. Der Schnitt geht durch die Mitte; Gänge und Räume sind vereinfacht, Farben und Fugen frei gezeichnet.")).font(.system(size:19)).foregroundStyle(Color.quiet)}.padding(.horizontal,-16)
                }.padding(.horizontal,16).padding(.bottom,50).frame(maxWidth:.infinity,alignment:.leading)
            }.focusSection().id(at)
        }.padding(.leading,90).padding(.trailing,60)
    }
    private func go(_ i:Int) {withAnimation(.easeInOut(duration:0.5)) {at=max(0,min(steps.count-1,i))}}
}

/// An inscription, letter by letter as it is carved.
struct Inscription: Decodable, Sendable {
    /// A letter, a point or a carved line at its place on the stone. look is cut, hurt or lost.
    struct Cut:Decodable,Sendable {let d,look:String;let x,y,scale:Double;let sign:Bool?;let word:Int}
    struct Word:Decodable,Sendable {let carved,whole:String;let meaning:[String]}
    let wide,high:Double
    let ground:[String]
    let edge:String
    let cuts:[Cut]
    /// The word and the box around each of its pieces.
    let fields:[[Double]]
    let words:[Word]
    let rows:[String]
    let keys,from,paint,full:[String]
}
/// The stone, drawn as src/stones/stone.js does it. The paths are read once.
struct StoneDrawing: View {
    private struct Letter {let path:Path;let place:CGAffineTransform;let cut:Inscription.Cut}
    private let stone:Inscription
    private let marked:Set<Int>
    private let painted:Bool
    private let letters:[Letter]
    private let edge:Path
    init(_ stone:Inscription,marked:Set<Int>=[],painted:Bool=false) {
        self.stone=stone;self.marked=marked;self.painted=painted
        edge=Path(CGPath.svg(stone.edge))
        letters=stone.cuts.map { Letter(path:Path(CGPath.svg($0.d)),place:CGAffineTransform(translationX:$0.x,y:$0.y).scaledBy(x:$0.scale,y:$0.scale),cut:$0) }
    }
    var body: some View {
        Canvas { context,size in
            context.scaleBy(x:size.width/stone.wide,y:size.width/stone.wide)
            context.fill(edge,with:.linearGradient(Gradient(colors:stone.ground.map { Color(hex:$0) }),startPoint:.zero,endPoint:CGPoint(x:stone.wide*0.35,y:stone.high)))
            context.stroke(edge,with:.color(.white.opacity(0.4)),lineWidth:3)
            for f in stone.fields where marked.contains(Int(f[0])) {context.fill(Path(roundedRect:CGRect(x:f[1],y:f[2],width:f[3],height:f[4]),cornerRadius:8),with:.color(Color(hex:"#ffe9a8").opacity(0.6)))}
            let groove=Color(hex:painted ? "#a3231a":"#4a3b28"),gleam=Color(hex:"#fff8e6")
            for letter in letters {
                var own=context
                own.concatenate(letter.place)
                let look=letter.cut.look,sign=letter.cut.sign==true,lost=look=="lost"
                func line(_ width:Double,_ dash:[CGFloat]=[])->StrokeStyle {StrokeStyle(lineWidth:width,lineCap:.round,lineJoin:.round,dash:dash)}
                if !lost {
                    var light=own
                    light.translateBy(x:3,y:3.5)
                    light.stroke(letter.path,with:.color(gleam.opacity(look=="hurt" ? 0.38:0.75)),style:line(9))
                }
                let dark=groove.opacity(lost ? 0.8:look=="hurt" && !painted ? 0.38:0.92)
                if sign {own.fill(letter.path,with:.color(dark))}
                own.stroke(letter.path,with:.color(dark),style:lost ? line(4,[10,8]):line(sign ? 3:painted ? 11:8))
            }
        }.aspectRatio(stone.wide/stone.high,contentMode:.fit).shadow(color:.black.opacity(0.35),radius:9,y:8)
    }
}

/// An inscription to be read word by word.
struct StoneTV: View {
    let museum,id:String
    @State private var word = -1
    @State private var painted=false
    @AppStorage("languageDE") private var de=Lang.preferred
    var body: some View {
        let tr=Lang(de:de)
        Group {
            if let piece=NapoleonPiece.of(museum).first(where:{ $0.id==id }),let stone=piece.stone {page(piece,stone,tr)}
            else {ContentUnavailableView(tr("Page not available","Seite nicht verfügbar"),systemImage:"exclamationmark.triangle")}
        }.frame(maxWidth:.infinity,maxHeight:.infinity).foregroundStyle(Color.ink).background(Color.surface).ignoresSafeArea()
    }
    private func page(_ piece:NapoleonPiece,_ stone:Inscription,_ tr:Lang)->some View {
        let own=stone.words.indices.contains(word) ? stone.words[word]:nil
        return HStack(alignment:.top,spacing:50) {
            VStack(alignment:.leading,spacing:22) {
                Text(tr(piece.name)).font(.story(40)).lineLimit(1).minimumScaleFactor(0.7)
                StoneDrawing(stone,marked:word<0 ? []:[word],painted:painted).frame(maxWidth:1040,maxHeight:690).accessibilityElement().accessibilityLabel(stone.rows.joined(separator:", "))
                HStack(spacing:18) {
                    IconButton(title:tr("The word before","Das Wort davor"),icon:"chevron.left") {word=word<0 ? stone.words.count-1:word-1}.accessibilityIdentifier("wordBefore")
                    VStack(alignment:.leading,spacing:2) {
                        if let own {
                            HStack(alignment:.firstTextBaseline,spacing:18) {
                                Text(own.carved).font(.system(size:24)).foregroundStyle(Color.quiet)
                                Text(own.whole).font(.story(32)).accessibilityIdentifier("wordWhole")
                            }
                            Text(tr(own.meaning)).font(.system(size:24))
                        }else {Text(tr("Walk through the text word by word.","Gehen Sie den Text Wort für Wort durch.")).font(.system(size:24)).foregroundStyle(Color.quiet)}
                    }.lineLimit(1).minimumScaleFactor(0.7).frame(maxWidth:.infinity,minHeight:74,alignment:.leading)
                    if word>=0 {Text("\(word+1) / \(stone.words.count)").font(.small).monospacedDigit().foregroundStyle(Color.quiet)}
                    IconButton(title:tr("The next word","Das nächste Wort"),icon:"chevron.right") {word=word+1==stone.words.count ? -1:word+1}.accessibilityIdentifier("wordNext")
                }.frame(width:1040)
            }.frame(width:1040,alignment:.leading).focusSection()
            ScrollView {
                VStack(alignment:.leading,spacing:18) {
                    Button {painted.toggle()} label: {Label(tr("Paint the letters red","Buchstaben rot ausmalen"),systemImage:"paintbrush")}.buttonStyle(.tv(on:painted)).accessibilityIdentifier("paintLetters")
                    if painted {Text(tr(stone.paint)).font(.system(size:20)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)}
                    Reading {
                        VStack(alignment:.leading,spacing:8) {
                            Text(tr("Line by line","Zeile für Zeile")).font(.story(30))
                            ForEach(stone.rows.indices,id:\.self) { i in
                                HStack(alignment:.firstTextBaseline,spacing:14) {Text("\(i+1)").font(.system(size:18)).monospacedDigit().foregroundStyle(Color.quiet).frame(width:28,alignment:.trailing);Text(stone.rows[i]).font(.system(size:24)).tracking(1)}
                            }
                            if !tr(stone.keys).isEmpty {Text(tr(stone.keys)).font(.system(size:18)).foregroundStyle(Color.quiet).padding(.top,6)}
                        }
                    }.padding(.horizontal,-16)
                    Reading {
                        VStack(alignment:.leading,spacing:8) {
                            Label(tr(stone.from),systemImage:"character.book.closed").font(.story(30))
                            Text(tr(stone.full))
                        }
                    }.padding(.horizontal,-16)
                }.padding(.horizontal,16).padding(.vertical,8).frame(maxWidth:.infinity,alignment:.leading)
            }.focusSection()
        }.padding(.leading,90).padding(.trailing,60).padding(.top,54)
    }
}

/// Ten steps along an altar, then what to look up.
struct LessonsWing: View {
    let museum:String
    let lessons:MuseumData.Lessons
    let tr:Lang
    @State private var at=0
    var body: some View {
        if let stone=NapoleonPiece.of(museum).first(where:{ $0.id==lessons.stone })?.stone {
            let step=lessons.steps[at],last=at+1==lessons.steps.count
            HStack(alignment:.top,spacing:50) {
                StoneDrawing(stone,marked:last ? []:Set(step.words)).frame(width:700,height:820,alignment:.top).accessibilityHidden(true)
                ScrollView {
                    VStack(alignment:.leading,spacing:18) {
                        Text(tr("Step \(at+1) of \(lessons.steps.count)","Schritt \(at+1) von \(lessons.steps.count)")).font(.system(size:23)).foregroundStyle(Color.quiet)
                        Text(tr(step.title)).font(.story(40)).fixedSize(horizontal:false,vertical:true).accessibilityIdentifier("lessonTitle")
                        Text(tr(step.text)).font(.system(size:26)).lineSpacing(5).fixedSize(horizontal:false,vertical:true).frame(minHeight:250,alignment:.top)
                        HStack(spacing:14) {
                            Button(tr("Back","Zurück")) {at-=1}.buttonStyle(.tv).disabled(at==0)
                            if last {NavigationLink(value:Destination.piece(museum,lessons.next)) {Text(tr("Now read Helena","Jetzt Helena lesen"))}.buttonStyle(.tv)}
                            else {Button(tr("Next step","Nächster Schritt")) {at+=1}.buttonStyle(.tv).accessibilityIdentifier("nextLesson")}
                            NavigationLink(value:Destination.stone(museum,lessons.stone)) {Label(tr("Word by word","Wort für Wort"),systemImage:"text.viewfinder")}.buttonStyle(.tv)
                        }.focusSection()
                        ForEach(lessons.lists.indices,id:\.self) { i in
                            Reading {
                                VStack(alignment:.leading,spacing:10) {
                                    Text(tr(lessons.lists[i].name)).font(.story(30))
                                    ForEach(lessons.lists[i].rows.indices,id:\.self) { k in
                                        let row=lessons.lists[i].rows[k]
                                        HStack(alignment:.firstTextBaseline,spacing:16) {
                                            Text(row.sign).font(.system(size:22,weight:.semibold)).frame(width:170,alignment:.leading)
                                            VStack(alignment:.leading,spacing:1) {
                                                if let whole=row.whole {Text(whole).italic()}
                                                Text(tr(row.text))
                                            }.font(.system(size:22))
                                        }
                                    }
                                }
                            }.padding(.horizontal,-16).padding(.top,12)
                        }
                    }.padding(.horizontal,16).padding(.bottom,60).frame(maxWidth:.infinity,alignment:.leading)
                }
            }.padding(.leading,90).padding(.trailing,60).focusSection()
        }
    }
}
