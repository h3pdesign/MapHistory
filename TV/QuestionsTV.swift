import SwiftUI

private struct Questions: Decodable {
    struct Shape:Decodable {
        let kind:String
        let box:[Double]?
        let points:[[Double]]?
        let closed,bold,halo:Bool?
        let fill,stroke,text,anchor:String?
        let width,opacity:Double?
        let dash:[Double]?
    }
    struct Chart:Decodable {let height:Double;let shapes:[Shape]}
    struct Check:Decodable {let name,p:[String]}
    struct Question:Decodable,Identifiable {
        let id,result,reference:String
        let region:String?
        let title,expected,alternative,finding,caption,meaning,limits,p:[String]
        let charts:[Chart]
        let checks:[Check]
        func verdict(_ tr:Lang)->String {
            switch result {
            case "supported": tr("Finding supports the expectation","Befund stützt die Erwartung")
            case "against": tr("Finding contradicts the expectation","Befund spricht gegen die Erwartung")
            case "paths": tr("Regional paths supported","Regionale Pfade gestützt")
            default: tr("Not demonstrated","Nicht nachgewiesen")
            }
        }
    }
    let lead,intro,method:[String]
    let summary:[[String]]
    let questions:[Question]
    let gaps:[[[String]]]
    let sources:[String]
    static let shared:Questions?=CollectionFiles.read("questions")
}

struct QuestionsTV: View {
    @State private var page="start"
    @FocusState private var focus:String?
    @AppStorage("languageDE") private var de=Lang.preferred
    private var tr:Lang {Lang(de:de)}
    var body: some View {
        HStack(spacing:0) {
            VStack(alignment:.leading,spacing:14) {
                HStack {
                    Text(tr("Research questions","Forschungsfragen")).font(.system(size:36,weight:.bold)).lineLimit(1).minimumScaleFactor(0.7)
                    Spacer()
                    Button(de ? "EN":"DE") {de.toggle()}.buttonStyle(.tv)
                }
                if let data=Questions.shared {
                    ScrollView {
                        VStack(alignment:.leading,spacing:6) {
                            row("start",tr("Overview","Überblick"))
                            ForEach(data.questions) { q in row(q.id,q.id+" · "+tr(q.title),q.verdict(tr)) }
                            row("gaps",tr("Not testable yet","Noch nicht prüfbar"))
                            row("method",tr("Method and sources","Methode und Quellen"))
                        }.padding(.vertical,8).padding(.horizontal,14).padding(.bottom,60)
                    }.padding(.horizontal,-14)
                }
            }
            .padding(.leading,64).padding(.trailing,28).padding(.top,44)
            .frame(width:660).frame(maxHeight:.infinity,alignment:.top).focusSection()
            Rectangle().fill(Color.hairline).frame(width:1)
            if let data=Questions.shared {
                ScrollView {
                    VStack(alignment:.leading,spacing:10) {
                        switch page {
                        case "start": overview(data)
                        case "gaps":
                            Text(tr("Not testable yet","Noch nicht prüfbar")).font(.story(44)).padding(16)
                            ForEach(tr.de ? data.gaps.map { $0[1] }:data.gaps.map { $0[0] },id:\.self) { gap in
                                Reading {Text(gap[0]).font(.label);Text(gap[1])}
                            }
                        case "method": method(data)
                        default: if let q=data.questions.first(where:{ $0.id==page }) {QuestionPage(q:q,tr:tr)}
                        }
                    }.padding(.horizontal,60).padding(.vertical,50).frame(maxWidth:1200,alignment:.leading)
                }.id(page).frame(maxWidth:.infinity,alignment:.leading).focusSection()
            }else {Text(tr("Research questions unavailable","Forschungsfragen nicht verfügbar"))}
        }.foregroundStyle(Color.ink).background(.white).ignoresSafeArea()
    }
    private func row(_ id:String,_ title:String,_ note:String?=nil)->some View {
        Button {page=id} label: {
            VStack(alignment:.leading,spacing:3) {
                Text(title)
                if let note {Text(note).font(.small).opacity(0.75)}
            }.frame(maxWidth:.infinity,alignment:.leading)
        }.buttonStyle(.tv(.row,on:page==id))
    }
    @ViewBuilder private func overview(_ data:Questions)->some View {
        Reading {Text(tr(data.lead)).font(.story(42));Text(tr(data.intro))}
        Reading {
            ForEach(data.summary[tr.index],id:\.self) { Text($0) }
        }.overlay(alignment:.leading) {Rectangle().fill(Color.accent).frame(width:5)}
        ForEach(data.questions) { q in
            Reading {
                HStack(alignment:.firstTextBaseline,spacing:20) {
                    Text(q.id).fontWeight(.semibold).frame(width:56,alignment:.leading)
                    Text(tr(q.title)).frame(maxWidth:.infinity,alignment:.leading)
                    Text(q.verdict(tr)).foregroundStyle(Color.accent).frame(width:330,alignment:.leading)
                    Text(tr(q.p)).monospacedDigit().frame(width:130,alignment:.trailing)
                }
            }
        }
        Text(tr("p values are jointly corrected.","p-Werte sind gemeinsam korrigiert.")).font(.small).foregroundStyle(Color.quiet).padding(.horizontal,16)
    }
    @ViewBuilder private func method(_ data:Questions)->some View {
        Reading {
            Text(tr("Method and sources","Methode und Quellen")).font(.story(44))
            Text(tr(data.method))
            Text("github.com/h3pdesign/MapHistory · forschungsfragen").foregroundStyle(Color.quiet)
        }
        ForEach(data.sources,id:\.self) { source in Reading {Text(source)} }
    }
}

private struct QuestionPage: View {
    let q:Questions.Question
    let tr:Lang
    var body: some View {
        Reading {
            Text(q.id+" · "+q.verdict(tr)+" · "+tr("Manuscript","Manuskript")+" "+q.reference).font(.caption24).foregroundStyle(Color.accent)
            Text(tr(q.title)).font(.story(44))
        }
        HStack(alignment:.top,spacing:20) {
            part(tr("Expected with hierarchy","Bei Hierarchie zu erwarten"),tr(q.expected))
            part(tr("Alternative explanation","Gegenerklärung"),tr(q.alternative))
        }
        part(tr("Finding","Befund"),tr(q.finding))
        Reading {
            Figure(chart:q.charts[tr.index])
            Text(tr(q.caption)).font(.small).foregroundStyle(Color.quiet)
        }
        part(tr("Meaning for the main question","Bedeutung für die Leitfrage"),tr(q.meaning))
        part(tr("Limits","Grenzen"),tr(q.limits))
        Reading {
            Text(tr("Robustness checks","Gegenproben")).font(.label)
            ForEach(q.checks.indices,id:\.self) { i in
                HStack {Text(tr(q.checks[i].name));Spacer();Text(tr(q.checks[i].p)).monospacedDigit()}
            }
        }
        if let region=q.region {
            NavigationLink(tr("Open region in the research view","Region in der Forschungsansicht öffnen"),value:Destination.research(region)).buttonStyle(.tv).padding(16)
        }
    }
    private func part(_ title:String,_ text:String)->some View {
        Reading {Text(title).font(.label);Text(text)}
    }
}

/// Draws the web figure from its shapes, on the same 760-unit wide sheet.
private struct Figure: View {
    let chart:Questions.Chart
    var body: some View {
        Canvas { ctx,size in
            ctx.scaleBy(x:size.width/760,y:size.width/760)
            for s in chart.shapes {
                if s.kind=="text",let b=s.box,let text=s.text {
                    let anchor:UnitPoint=s.anchor=="end" ? .bottomTrailing:s.anchor=="middle" ? .bottom:.bottomLeading
                    let label=ctx.resolve(Text(text).font(.system(size:12,weight:s.bold==true ? .semibold:.regular)).foregroundStyle(color(s.fill) ?? .ink))
                    let at=CGPoint(x:b[0],y:b[1]+3.5)
                    if s.halo==true {
                        let m=label.measure(in:CGSize(width:760,height:100))
                        let x=anchor == .bottom ? at.x-m.width/2:anchor == .bottomTrailing ? at.x-m.width:at.x
                        ctx.fill(Path(CGRect(x:x-2,y:at.y-m.height,width:m.width+4,height:m.height)),with:.color(.white.opacity(0.8)))
                    }
                    ctx.draw(label,at:at,anchor:anchor)
                    continue
                }
                var path=Path()
                if s.kind=="rect",let b=s.box {path.addRoundedRect(in:CGRect(x:b[0],y:b[1],width:b[2],height:b[3]),cornerSize:CGSize(width:b[4],height:b[4]))}
                if s.kind=="circle",let b=s.box {path.addEllipse(in:CGRect(x:b[0]-b[2],y:b[1]-b[2],width:2*b[2],height:2*b[2]))}
                if s.kind=="path",let points=s.points {
                    path.addLines(points.map { CGPoint(x:$0[0],y:$0[1]) })
                    if s.closed==true {path.closeSubpath()}
                }
                // SVG fills shapes with black unless told otherwise.
                if s.fill != "none" {ctx.fill(path,with:.color((color(s.fill) ?? .black).opacity(s.opacity ?? 1)))}
                if let stroke=color(s.stroke) {
                    ctx.stroke(path,with:.color(stroke),style:StrokeStyle(lineWidth:s.width ?? 1,dash:(s.dash ?? []).map { CGFloat($0) }))
                }
            }
        }.aspectRatio(760/chart.height,contentMode:.fit).accessibilityHidden(true)
    }
    private func color(_ s:String?)->Color? {
        guard let s,s.hasPrefix("#") else {return s=="white" ? .white:nil}
        return Color(hex:s)
    }
}
