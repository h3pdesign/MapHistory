import SwiftUI

/// An element on the wall of the museum of chemistry, packed by scripts/tv-museums.mjs.
struct ElementCase: Decodable, Sendable {
    let sign:String
    let name:[String]
    /// Column and row in the periodic table.
    let at:[Int]
    let hall,year:Int
    let melts,boils,density,crust:Double?
    /// As stateAt() in src/chemistry/elements.js: 0 solid, 1 liquid, 2 gas, nothing where nobody has measured it.
    func state(_ kelvin:Double)->Int? {
        guard melts != nil || boils != nil else {return nil}
        if let boils,kelvin>=boils {return 2}
        guard let melts else {return sign=="He" ? 1:0}
        return kelvin>=melts && (boils.map { melts<$0 } ?? true) ? 1:0
    }
}
struct ElementHall: Decodable, Sendable {let name:[String];let tone:String}

/// The wall of show cases: the periodic table, coloured by hall, state, year, density or share of the crust.
struct ElementCabinet: View {
    let elements:[ElementCase]
    let halls:[ElementHall]
    let about:[String]
    let tr:Lang
    private enum Mode:CaseIterable {case halls,state,year,density,crust}
    @State private var mode=Mode.halls
    @State private var celsius=25.0
    @State private var year=1869.0
    @State private var small:[CGImage]=[]
    @FocusState private var focused:Int?
    private static let none=Color(hex:"#39434b"),states=["#7f9bab","#3aa0e8","#f0a35a"].map { Color(hex:$0) }
    private static let scale=["#253a78","#2a6f97","#2fa38c","#8fc75c","#f4dc55"].map { Color(hex:$0) }
    private static let wide=93.0,high=75.0,gap=5.0
    /// From dark blue to light yellow, easy to tell apart also for the colour-blind.
    private static func shade(_ k:Double)->Color {
        let x=max(0,min(0.9999,k))*Double(scale.count-1),i=Int(x)
        return scale[i].mix(with:scale[i+1],by:x-Double(i),in:.perceptual)
    }
    private static func share(_ crust:Double)->Double {(log10(crust)+4)/9.7}
    var body: some View {
        VStack(alignment:.leading,spacing:14) {
            Text(tr(about)).font(.system(size:22)).foregroundStyle(Color.quiet).lineLimit(2).frame(maxWidth:1740,alignment:.leading)
            HStack(spacing:12) {
                ForEach(Mode.allCases,id:\.self) { one in Button(name(one)) {mode=one}.buttonStyle(.tv(on:one==mode)).accessibilityIdentifier("cabinet \(one)") }
                Spacer()
                if mode == .state {slider(tr("Temperature","Temperatur"),"\(Int(celsius).formatted(.number.locale(tr.locale))) °C",(celsius+273)/6200) {celsius=min(5927,max(-273,celsius+$0*(abs(celsius)<200 ? 25:200)))}}
                if mode == .year {slider(tr("Year","Jahr"),String(Int(year)),(year-1650)/360) {year=min(2010,max(1650,year+$0*10))}}
            }.frame(height:72).focusSection()
            ZStack(alignment:.topLeading) {
                ForEach(elements.indices,id:\.self) { i in cell(i).offset(x:left(elements[i].at),y:top(elements[i].at)) }
                ForEach([[5,57,71],[6,89,103]],id:\.self) { one in
                    Text("\(one[1])–\(one[2])").font(.system(size:18)).foregroundStyle(.white.opacity(0.6)).frame(width:Self.wide,height:Self.high).offset(x:left([3,one[0]+1]),y:top([3,one[0]+1])).accessibilityHidden(true)
                }
            }.frame(width:18*(Self.wide+Self.gap)-Self.gap,height:9.35*(Self.high+Self.gap)-Self.gap,alignment:.topLeading)
                .padding(14).background(LinearGradient(colors:[Color(hex:"#2a2320"),Color(hex:"#1a1614")],startPoint:.top,endPoint:.bottom),in:RoundedRectangle(cornerRadius:12)).padding(.horizontal,-14).focusSection()
            HStack(alignment:.top,spacing:30) {
                Text(told).font(.system(size:21)).lineLimit(2).frame(maxWidth:.infinity,alignment:.leading).accessibilityIdentifier("cabinetTold")
                HStack(spacing:16) {ForEach(legend.indices,id:\.self) { i in HStack(spacing:6) {Circle().fill(legend[i].0).frame(width:15,height:15);Text(legend[i].1).font(.system(size:mode == .halls ? 0:18))} }}.opacity(mode == .halls ? 0:1)
            }
        }.padding(.horizontal,90).frame(maxWidth:.infinity,alignment:.leading)
        .task {
            guard small.isEmpty,let sheet=UIImage(contentsOfFile:CollectionFiles.url("museums/chemistry/case.webp").path)?.cgImage else {return}
            let side=sheet.width/14
            small=elements.indices.compactMap { sheet.cropping(to:CGRect(x:$0%14*side,y:$0/14*side,width:side,height:side)) }
        }
    }
    private func left(_ at:[Int])->Double {Double(at[0]-1)*(Self.wide+Self.gap)}
    private func top(_ at:[Int])->Double {(Double(at[1]-1)+(at[1]>7 ? 0.35:0))*(Self.high+Self.gap)}
    private func cell(_ i:Int)->some View {
        let e=elements[i],own=colour(e),off=mode == .year && Double(e.year)>year
        return NavigationLink(value:Destination.table(.init(kind:"element",id:e.sign))) {
            ZStack(alignment:.topLeading) {
                RoundedRectangle(cornerRadius:6).fill(LinearGradient(colors:[own.mix(with:.black,by:0.25),own.mix(with:.black,by:0.6)],startPoint:.top,endPoint:.bottom))
                if small.indices.contains(i) {Image(decorative:small[i],scale:1).resizable().scaledToFit().frame(width:58,height:58).frame(maxWidth:.infinity,maxHeight:.infinity,alignment:.bottomTrailing).opacity(off ? 0.25:1)}
                VStack(alignment:.leading,spacing:-2) {Text("\(i+1)").font(.system(size:13,weight:.medium)).monospacedDigit();Text(e.sign).font(.system(size:25,weight:.bold))}.shadow(color:.black.opacity(0.7),radius:2).padding(6)
            }.foregroundStyle(.white.opacity(off ? 0.5:1)).frame(width:Self.wide,height:Self.high)
        }.buttonStyle(CaseButton()).focused($focused,equals:i).zIndex(focused==i ? 1:0)
            .accessibilityLabel("\(i+1), \(tr(e.name))").accessibilityIdentifier("element "+e.sign)
    }
    private func colour(_ e:ElementCase)->Color {
        switch mode {
        case .halls: Color(hex:halls[e.hall].tone)
        case .state: e.state(celsius+273).map { Self.states[$0] } ?? Self.none
        case .year: Double(e.year)<=year ? Color(hex:"#d9a441"):Self.none
        case .density: e.density.map { Self.shade($0/22.6) } ?? Self.none
        case .crust: e.crust.flatMap { $0>1e-5 ? Self.shade(Self.share($0)):nil } ?? Self.none
        }
    }
    private func name(_ mode:Mode)->String {
        switch mode {
        case .halls: tr("Halls","Säle")
        case .state: tr("Solid, liquid, gas","Fest, flüssig, gasförmig")
        case .year: tr("Year found","Jahr der Entdeckung")
        case .density: tr("Density","Dichte")
        case .crust: tr("Share of the Earth’s crust","Anteil an der Erdkruste")
        }
    }
    private var legend:[(Color,String)] {
        let unknown=(Self.none,tr("unknown or next to nothing","unbekannt oder fast nichts"))
        switch mode {
        case .halls: return []
        case .state: return zip(Self.states,[tr("solid","fest"),tr("liquid","flüssig"),tr("gas","gasförmig")]).map { ($0,$1) }+[(Self.none,tr("not measured","nicht gemessen"))]
        case .year: return [(Color(hex:"#d9a441"),tr("found","gefunden")),(Self.none,tr("still unknown","noch unbekannt"))]
        case .density: return [0.1,1,5,10,20].map { (Self.shade($0/22.6),$0.formatted(.number.locale(tr.locale))+" g/cm³") }+[unknown]
        case .crust: return [(1e-3,tr("1 g in 1000 t","1 g in 1000 t")),(1,tr("1 g in a tonne","1 g je Tonne")),(1e3,0.1.formatted(.number.locale(tr.locale))+" %"),(1e5,"10 %"),(461e3,"46 %")].map { (Self.shade(Self.share($0)),$1) }+[unknown]
        }
    }
    private var told:String {
        if let focused,elements.indices.contains(focused) {
            let e=elements[focused]
            return "\(focused+1)  \(tr(e.name))  ·  \(tr(halls[e.hall].name))"
        }
        switch mode {
        case .halls: return tr("Choose a case to open it.","Wählen Sie eine Vitrine, um sie zu öffnen.")
        case .state:
            let all=elements.map { $0.state(celsius+273) },n={ (s:Int?) in all.filter { $0==s }.count }
            return tr("\(n(0)) solid, \(n(1)) liquid, \(n(2)) gases. For \(n(nil)) nobody has been able to measure it.","\(n(0)) fest, \(n(1)) flüssig, \(n(2)) gasförmig. Bei \(n(nil)) konnte es noch niemand messen.")
        case .year:
            let known=elements.filter { Double($0.year)<=year }.count
            return tr("\(known) of 118 elements were known.","\(known) von 118 Elementen waren bekannt.")
        case .density: return tr("Osmium and iridium are the densest: a litre of them weighs more than 22 kilograms.","Osmium und Iridium sind am dichtesten: Ein Liter wiegt mehr als 22 Kilogramm.")
        case .crust: return tr("Oxygen and silicon make up almost three quarters of the crust. Gold is there with 4 grams in 1000 tonnes.","Sauerstoff und Silicium machen fast drei Viertel der Kruste aus. Gold kommt auf 4 Gramm in 1000 Tonnen.")
        }
    }
    private func slider(_ name:String,_ shown:String,_ share:Double,_ move:@escaping (Double)->Void)->some View {
        Button {} label: {
            HStack(spacing:14) {
                Text(name);Image(systemName:"chevron.left").opacity(share>0 ? 1:0.25)
                Capsule().fill(.foreground.opacity(0.25)).overlay(alignment:.leading) {Capsule().fill(.foreground).frame(width:max(8,220*share))}.frame(width:220,height:8)
                Image(systemName:"chevron.right").opacity(share<1 ? 1:0.25);Text(shown).fontWeight(.semibold).monospacedDigit().frame(width:120,alignment:.trailing)
            }
        }.buttonStyle(.tv).onMoveCommand { way in if way == .left {move(-1)} else if way == .right {move(1)} }
            .accessibilityLabel(name).accessibilityValue(shown).accessibilityIdentifier("cabinetSlider")
    }
}
/// A case of the periodic table.
struct CaseButton: ButtonStyle {
    func makeBody(configuration:Configuration)->some View {Face(configuration:configuration)}
    private struct Face: View {
        let configuration:Configuration
        @Environment(\.isFocused) private var focused
        var body: some View {
            configuration.label.overlay {RoundedRectangle(cornerRadius:6).strokeBorder(focused ? Color(hex:"#ffd166"):.white.opacity(0.12),lineWidth:focused ? 5:1)}
                .scaleEffect(focused ? 1.18:1).shadow(color:.black.opacity(focused ? 0.6:0),radius:10).animation(.easeOut(duration:0.12),value:focused)
        }
    }
}

/// What is measured of an element, below its model.
struct ElementFacts: View {
    let facts:[ScienceData.Fact]
    let tr:Lang
    var body: some View {
        LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:24,alignment:.topLeading),count:4),alignment:.leading,spacing:12) {
            ForEach(facts.indices,id:\.self) { i in
                VStack(alignment:.leading,spacing:1) {
                    Text(tr(facts[i].name)).font(.system(size:18)).foregroundStyle(Color.quiet)
                    Text(tr(facts[i].value)).font(.system(size:23,weight:.semibold)).monospacedDigit()
                }.lineLimit(1).minimumScaleFactor(0.55).accessibilityElement(children:.combine)
            }
        }.accessibilityIdentifier("elementFacts")
    }
}
/// The light of an element, taken apart by a prism: each line at its wavelength in nanometres.
struct ElementLines: View {
    let lines:[[Double]]
    let tr:Lang
    var body: some View {
        VStack(alignment:.leading,spacing:6) {
            Canvas { ctx,size in
                ctx.fill(Path(CGRect(origin:.zero,size:size)),with:.color(Color(hex:"#050607")))
                ctx.blendMode = .plusLighter
                for line in lines where line.count>1 {
                    let x=(line[0]-380)/405*size.width,colour=Self.colour(line[0])
                    ctx.fill(Path(CGRect(x:x-5,y:0,width:10,height:size.height)),with:.color(colour.opacity(0.22*line[1])))
                    ctx.fill(Path(CGRect(x:x-1.3,y:0,width:2.6,height:size.height)),with:.color(colour.opacity(0.35+0.65*line[1])))
                }
            }.frame(height:70).clipShape(RoundedRectangle(cornerRadius:8))
            Text(tr("Its light, taken apart by a prism","Sein Licht, vom Prisma zerlegt")).font(.system(size:18)).foregroundStyle(Color.quiet)
        }.accessibilityElement(children:.ignore).accessibilityLabel(tr("Lines at ","Linien bei ")+lines.compactMap { $0.first?.formatted(.number.locale(tr.locale)) }.joined(separator:", ")+" nm").accessibilityIdentifier("elementLines")
    }
    /// As lightColour() in src/labs/bench.js.
    private static func colour(_ nm:Double)->Color {
        let (r,g,b)=nm<440 ? ((440-nm)/60,0.0,1.0):nm<490 ? (0,(nm-440)/50,1):nm<510 ? (0,1,(510-nm)/20):nm<580 ? ((nm-510)/70,1,0):nm<645 ? (1,(645-nm)/65,0):(1,0,0)
        let k=nm<420 ? 0.35+0.65*max(0,nm-380)/40:nm>700 ? 0.35+0.65*max(0,780-nm)/80:1
        func q(_ v:Double)->Double {pow(max(0,min(1,v))*k,0.8)}
        return Color(red:q(r),green:q(g),blue:q(b))
    }
}
