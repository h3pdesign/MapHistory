import SwiftUI

/// The colours of the guns in the register, from slate for the fewest or lightest to red for the most or heaviest. As src/shipGuns.js and src/shipRegister.css.
enum GunBand {
    private static let colours=["#5f6c75","#2a6fb0","#33783e","#e0b02a","#bf520c","#b3262e"].map { Color(hex:$0) }
    static func colour(_ level:Int)->Color {colours[min(5,max(0,level-1))]}
    static func words(on level:Int)->Color {level==4 ? Color(hex:"#231a00"):.white}
    static func scale(_ id:String,_ tr:Lang)->String {
        switch id {
        case "sail": tr("Guns under sail","Kanonen unter Segeln")
        case "steel": tr("Heaviest gun of steel ships","Schwerstes Geschütz stählerner Schiffe")
        default: tr("Weight of the shot","Gewicht der Kugel")
        }
    }
    /// The heading above the ships of a band.
    static func title(_ ship:ShipData.Ship,_ tr:Lang)->String {
        guard let badge=ship.badge,let names=ShipData.shared?.bands[badge.scale],names.indices.contains(6-badge.level) else {return tr("Guns not known here","Geschütze hier nicht bekannt")}
        return scale(badge.scale,tr)+": "+tr(names[6-badge.level])
    }
}

/// A small sign in the colour of a band.
struct GunBadge: View {
    let text:String
    let level:Int
    var size=19.0
    var body: some View {
        Text(text).font(.system(size:size,weight:.bold)).monospacedDigit().lineLimit(1).fixedSize()
            .padding(.horizontal,size*0.6).padding(.vertical,size*0.22)
            .foregroundStyle(GunBand.words(on:level)).background(GunBand.colour(level),in:RoundedRectangle(cornerRadius:size*0.45))
    }
}

/// The bands above the wall. Each one shows its ships only.
struct GunLegend: View {
    @Binding var chosen:String
    let tr:Lang
    var body: some View {
        VStack(alignment:.leading,spacing:18) {
            ForEach(["sail","steel"],id:\.self) { scale in
                HStack(spacing:16) {
                    Text(GunBand.scale(scale,tr)).font(.system(size:20)).foregroundStyle(Color.quiet).frame(width:340,alignment:.leading)
                    ForEach(Array((ShipData.shared?.bands[scale] ?? []).enumerated()),id:\.offset) { i,name in
                        let id=scale+String(6-i)
                        Button {chosen=chosen==id ? "":id} label: {GunBadge(text:tr(name),level:6-i,size:21)}
                            .buttonStyle(Style(on:chosen==id)).accessibilityLabel(GunBand.scale(scale,tr)+", "+tr(name)).accessibilityAddTraits(chosen==id ? .isSelected:[]).accessibilityIdentifier("guns "+id)
                    }
                }.frame(maxWidth:.infinity,alignment:.leading).focusSection()
            }
        }.padding(.horizontal,90).padding(.vertical,16)
    }
    private struct Style: ButtonStyle {
        let on:Bool
        func makeBody(configuration:Configuration)->some View {Face(configuration:configuration,on:on)}
        private struct Face: View {
            let configuration:Configuration
            let on:Bool
            @Environment(\.isFocused) private var focused
            var body: some View {
                configuration.label
                    .overlay {RoundedRectangle(cornerRadius:13).stroke(focused ? Color.accent:.ink,lineWidth:focused ? 5:3).padding(-5).opacity(focused || on ? 1:0)}
                    .shadow(color:.black.opacity(focused ? 0.28:0),radius:14,y:8)
                    .scaleEffect(configuration.isPressed ? 1:focused ? 1.12:1).animation(.easeOut(duration:0.15),value:focused)
            }
        }
    }
}

/// The guns of a ship: their number in large figures, then deck by deck with a dot for each, in the colour of its calibre.
struct ShipGuns: View {
    let ship:ShipData.Ship
    let arms:ShipData.Arms
    let tr:Lang
    var body: some View {
        Heading(text:tr("Guns","Bewaffnung"))
        Reading {
            if let badge=ship.badge {
                let words=tr(badge.text),parts=words.split(separator:" ",maxSplits:1).map(String.init),steel=badge.steel==true
                HStack(alignment:.firstTextBaseline,spacing:16) {
                    GunBadge(text:steel ? words:parts[0],level:badge.level,size:44)
                    Text(steel ? tr("heaviest guns","schwerste Geschütze"):parts.count>1 ? parts[1]:"").font(.system(size:27,weight:.semibold))
                }.accessibilityElement(children:.combine).accessibilityIdentifier("gunTotal")
            }
            if arms.scale==nil,ship.badge != nil {key("sail")}
            ForEach(arms.lines.indices,id:\.self) { i in
                let line=arms.lines[i]
                HStack(alignment:.firstTextBaseline,spacing:16) {
                    Text(line.count).bold().monospacedDigit().frame(width:80,alignment:.trailing)
                    VStack(alignment:.leading,spacing:2) {
                        Text(tr(line.what))
                        if let place=line.place {Text(tr(place)).font(.system(size:21)).foregroundStyle(Color.quiet)}
                        if let n=line.each,let level=line.level {
                            LazyVGrid(columns:[GridItem(.adaptive(minimum:16,maximum:16),spacing:6)],alignment:.leading,spacing:6) {
                                ForEach(0..<n,id:\.self) { _ in
                                    if line.mixed==true {Circle().strokeBorder(GunBand.colour(level),lineWidth:3.5).frame(width:16,height:16)}
                                    else {Circle().fill(GunBand.colour(level)).frame(width:16,height:16)}
                                }
                            }.padding(.top,6).accessibilityHidden(true)
                        }
                    }.frame(maxWidth:.infinity,alignment:.leading)
                }
                .padding(.vertical,4).overlay(alignment:.leading) {if let level=line.level {Rectangle().fill(GunBand.colour(level)).frame(width:7)}}
                .accessibilityElement(children:.combine).accessibilityIdentifier("shipGuns")
            }
            if let scale=arms.scale {
                key(scale)
                if arms.lines.contains(where:{ $0.mixed==true }) {
                    Text(tr("Rings stand for guns of mixed sizes, in the colour of the heaviest.","Ringe stehen für Geschütze gemischter Kaliber, in der Farbe des schwersten.")).font(.system(size:21)).foregroundStyle(Color.quiet)
                }
            }
            Text(tr(arms.note)).font(.system(size:21)).foregroundStyle(Color.quiet)
        }
    }
    /// What the colours mean.
    private func key(_ scale:String)->some View {
        VStack(alignment:.leading,spacing:8) {
            Text(scale=="steel" ? tr("Calibre","Kaliber"):GunBand.scale(scale,tr)).font(.system(size:20)).foregroundStyle(Color.quiet)
            Flow(spacing:8) {ForEach(Array((ShipData.shared?.bands[scale] ?? []).enumerated()),id:\.offset) {GunBadge(text:tr($1),level:6-$0,size:18)}}
        }.padding(.vertical,6)
    }
}
