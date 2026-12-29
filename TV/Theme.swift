import SwiftUI

/// The interface language. English and German sit side by side, as in the web app.
struct Lang: Equatable {
    let de:Bool
    var index:Int {de ? 1:0}
    var locale:Locale {Locale(identifier:de ? "de":"en_GB")}
    func callAsFunction(_ english:String,_ german:String)->String {de ? german:english}
    func callAsFunction(_ pair:[String])->String {pair[min(index,pair.count-1)]}
    func year(_ y:Int)->String {String(abs(y))+(y<0 ? self(" BCE"," v. Chr."):self(" CE"," n. Chr."))}
    func number(_ n:Double,digits:Int=0)->String {n.formatted(.number.precision(.fractionLength(digits)).locale(locale))}
    func number(_ n:Int)->String {n.formatted(.number.locale(locale))}
    /// Expedition dates are stored in English, such as "c. 500 BCE" or "1772-07-13".
    func date(_ text:String)->String {
        if text.wholeMatch(of:/\d{4}(-\d{2}){0,2}/) != nil {
            let parts=text.split(separator:"-").compactMap { Int($0) }
            guard parts.count>1,let date=Calendar(identifier:.gregorian).date(from:DateComponents(year:parts[0],month:parts[1],day:parts.count>2 ? parts[2]:1)) else {return text}
            let style=Date.FormatStyle(locale:locale,timeZone:.current).year().month(.abbreviated)
            return date.formatted(parts.count>2 ? style.day():style)
        }
        return de ? text.replacing("BCE",with:"v. Chr.").replacing("c. ",with:"ca. "):text
    }
    func position(_ p:Position,digits:Int=1)->String {
        number(abs(p.y),digits:digits)+"° "+(p.y<0 ? "S":"N")+" · "+number(abs(p.x),digits:digits)+"° "+(p.x<0 ? "W":self("E","O"))
    }
    static var preferred:Bool {Locale.preferredLanguages.first?.hasPrefix("de")==true}
}

/// The colour looks of the website, packed by scripts/tv-looks.mjs from src/looks.css. The start page offers the choice, and is made anew after it.
struct ColourLook: Sendable, Identifiable {
    let id:String
    let name:[String]
    let ink,quiet,accent,accentDeep,tint,surface,hairline,edge,night:Color
    private struct Words:Decodable {let id:String;let name:[String];let colours:[String:String]}
    static let all:[ColourLook]=((CollectionFiles.read("looks") ?? []) as [Words]).map { w in
        func colour(_ name:String)->Color {Color(hex:w.colours[name] ?? "#000000")}
        return ColourLook(id:w.id,name:w.name,ink:colour("text"),quiet:colour("muted"),accent:colour("accent"),accentDeep:colour("accent-deep"),tint:colour("tint"),surface:colour("surface"),hairline:colour("line"),edge:colour("edge"),night:colour("night"))
    }
    private static let terracotta=ColourLook(id:"terracotta",name:["Terracotta","Terrakotta"],ink:Color(hex:"#2c1c16"),quiet:Color(hex:"#6f574d"),accent:Color(hex:"#a03a1c"),accentDeep:Color(hex:"#7f2a11"),tint:Color(hex:"#fbe6dc"),surface:Color(hex:"#fffaf7"),hairline:Color(hex:"#eddfd6"),edge:Color(hex:"#dbc7bb"),night:Color(hex:"#381a10"))
    static let key="look"
    private static func of(_ id:String?)->ColourLook {all.first { $0.id==id } ?? all.first ?? terracotta}
    /// Only the main thread draws and changes it.
    nonisolated(unsafe) private(set) static var now=of(UserDefaults.standard.string(forKey:key))
    @MainActor static func choose(_ id:String) {
        now=of(id)
        UserDefaults.standard.set(id,forKey:key)
    }
}

extension Color {
    init(hex:String) {
        let v=UInt32(hex.dropFirst(),radix:16) ?? 0
        let wide=hex.count>4
        func part(_ i:UInt32)->Double {wide ? Double((v>>(8*i))&255)/255:Double((v>>(4*i))&15)/15}
        self.init(red:part(2),green:part(1),blue:part(0))
    }
    // The colours of the chosen look.
    static var ink:Color {ColourLook.now.ink}
    static var quiet:Color {ColourLook.now.quiet}
    static var accent:Color {ColourLook.now.accent}
    static var accentDeep:Color {ColourLook.now.accentDeep}
    static var tint:Color {ColourLook.now.tint}
    static var surface:Color {ColourLook.now.surface}
    static var hairline:Color {ColourLook.now.hairline}
    static var edge:Color {ColourLook.now.edge}
    static var night:Color {ColourLook.now.night}
    static let gold=Color(hex:"#f0b840")
}

extension Font {
    static func story(_ size:CGFloat)->Font {.custom("Georgia",size:size)}
    static let label=Font.system(size:25,weight:.medium)
    static let copy=Font.system(size:26)
    static let small=Font.system(size:22)
    static let caption24=Font.system(size:22,weight:.semibold)
}

/// Green means focus, a pale green fill means switched on.
struct TVButton: ButtonStyle {
    enum Look {case plain,prominent,row}
    var look=Look.plain
    var on=false
    /// Long names take a second line.
    var wraps=false
    func makeBody(configuration:Configuration)->some View {Face(style:self,configuration:configuration)}

    private struct Face: View {
        let style:TVButton
        let configuration:Configuration
        @Environment(\.isFocused) private var focused
        @Environment(\.isEnabled) private var enabled
        private var filled:Bool {focused || style.look == .prominent}
        private var fill:Color {focused ? .accent:style.look == .prominent ? .accentDeep:style.on ? .tint:style.look == .row ? .clear:.surface}
        var body: some View {
            let shape=RoundedRectangle(cornerRadius:style.look == .row ? 12:14)
            configuration.label
                .font(.label)
                .lineLimit(style.look == .row || style.wraps ? 2:1).multilineTextAlignment(.leading)
                .foregroundStyle(filled ? .white:style.on ? Color.accent:.ink)
                .padding(.horizontal,style.look == .row ? 16:22)
                .padding(.vertical,style.look == .row ? 12:style.wraps ? 6:0)
                .frame(minWidth:58,minHeight:58)
                .background {
                    if #available(tvOS 26, *), style.look != .row {
                        shape.fill(fill.opacity(filled ? 0.94 : 0.38))
                            .glassEffect(.regular, in: shape)
                    } else {
                        shape.fill(fill)
                    }
                }
                .overlay {shape.strokeBorder(focused ? Color.white:style.on ? .accent:.edge,lineWidth:focused ? 3:style.look == .row && !style.on ? 0:1.5)}
                .shadow(color:.black.opacity(focused ? 0.3:0),radius:12,y:6)
                .scaleEffect(configuration.isPressed ? 0.98:focused ? (style.look == .row ? 1.02:1.05):1)
                .opacity(enabled ? 1:0.4)
                .animation(.easeOut(duration:0.15),value:focused)
        }
    }
}
extension ButtonStyle where Self == TVButton {
    static var tv:TVButton {TVButton()}
    static func tv(_ look:TVButton.Look,on:Bool=false)->TVButton {TVButton(look:look,on:on)}
    static func tv(on:Bool,wraps:Bool=false)->TVButton {TVButton(on:on,wraps:wraps)}
}

struct IconButton: View {
    let title:String
    let icon:String
    var on=false
    let action:()->Void
    var body: some View {
        Button(action:action) {Image(systemName:icon)}.buttonStyle(.tv(on:on)).accessibilityLabel(title)
    }
}

/// A labelled drop-down for one setting.
struct Choice<Value:Hashable>: View {
    let title:String
    @Binding var value:Value
    let groups:[(name:String,options:[(value:Value,name:String)])]
    private var options:[(value:Value,name:String)] {groups.flatMap(\.options)}
    /// What the button says in place of its title and the whole name.
    var shown:String?
    init(title:String,value:Binding<Value>,options:[(value:Value,name:String)],shown:String?=nil) {self.init(title:title,value:value,groups:[("",options)]);self.shown=shown}
    init(title:String,value:Binding<Value>,groups:[(name:String,options:[(value:Value,name:String)])]) {self.title=title;_value=value;self.groups=groups}
    var body: some View {
        Menu {
            ForEach(groups.indices,id:\.self) { i in
                Picker(groups[i].name.isEmpty ? title:groups[i].name,selection:$value) {
                    ForEach(groups[i].options,id:\.value) { Text($0.name).tag($0.value) }
                }.pickerStyle(.inline)
            }
        } label: {
            HStack(spacing:14) {
                if shown==nil {Text(title).opacity(0.75)}
                Spacer(minLength:8)
                Text(shown ?? options.first { $0.value==value }?.name ?? "—")
                Image(systemName:"chevron.up.chevron.down").font(.system(size:18))
            }.minimumScaleFactor(0.75)
        }
        .menuStyle(.button).buttonStyle(.tv)
        .accessibilityLabel(title).accessibilityValue(options.first { $0.value==value }?.name ?? "")
    }
}

/// An on/off row.
struct Switch: View {
    let title:String
    @Binding var on:Bool
    var color:Color?
    var icon:String?
    var body: some View {
        Button {on.toggle()} label: {
            HStack(spacing:14) {
                if let color {Badge(icon:icon,color:color,size:34)}
                Text(title).minimumScaleFactor(0.75)
                Spacer(minLength:8)
                Image(systemName:on ? "checkmark.circle.fill":"circle")
            }
        }
        .buttonStyle(.tv(.row)).accessibilityValue(on ? "1":"0")
    }
}

struct Badge: View {
    let icon:String?
    let color:Color
    var size:CGFloat=44
    var body: some View {
        Circle().fill(color).frame(width:size,height:size)
            .overlay {
                if let icon {Image(systemName:icon).font(.system(size:size*0.48,weight:.semibold)).foregroundStyle(.white)}
            }
            .overlay {Circle().strokeBorder(.white,lineWidth:2)}
    }
}

struct Heading: View {
    let text:String
    var body: some View {Text(text).font(.caption24).foregroundStyle(Color.quiet).padding(.top,14).accessibilityAddTraits(.isHeader)}
}

/// The page layout of the web app: a white column beside a map, with an optional dock below it.
struct Workspace<Panel:View,Stage:View,Dock:View>: View {
    var full=false
    /// Keeps the dock below the map in full screen, only to be looked at: the remote moves the map.
    var docked=false
    @ViewBuilder let panel:Panel
    @ViewBuilder let stage:Stage
    @ViewBuilder let dock:Dock
    var body: some View {
        HStack(spacing:0) {
            if !full {
                panel
                    .padding(.leading,64).padding(.trailing,28).padding(.top,44)
                    .frame(width:620).frame(maxHeight:.infinity,alignment:.top)
                    .background(Color.surface)
                    .focusSection()
                Rectangle().fill(Color.hairline).frame(width:1)
            }
            VStack(spacing:0) {
                stage.frame(maxWidth:.infinity,maxHeight:.infinity).clipped()
                if !full || docked {
                    Rectangle().fill(Color.hairline).frame(height:1)
                    dock.padding(.horizontal,32).padding(.top,18).padding(.bottom,36)
                        .frame(maxWidth:.infinity).background(Color.surface)
                        .focusSection()
                }
            }.focusSection()
        }
        .foregroundStyle(Color.ink)
        .background(Color.surface)
        .ignoresSafeArea()
    }
}

struct Card<Content:View>: View {
    var tone:Color?
    @ViewBuilder let content:Content
    var body: some View {
        VStack(alignment:.leading,spacing:12) {content}
            .padding(26)
            .background {RoundedRectangle(cornerRadius:20).fill(Color.surface).shadow(color:.black.opacity(0.25),radius:20,y:8)}
            .overlay(alignment:.leading) {
                if let tone {UnevenRoundedRectangle(topLeadingRadius:20,bottomLeadingRadius:20).fill(tone).frame(width:7)}
            }
            .foregroundStyle(Color.ink)
    }
}

/// Short note on what the remote does while the map has the whole screen.
struct Hint: View {
    let text:String
    var body: some View {
        Text(text).font(.small).foregroundStyle(.white).padding(.horizontal,24).padding(.vertical,12)
            .background(Color.night.opacity(0.85),in:Capsule()).padding(.bottom,40)
    }
}

/// A block of text that can take focus, so the remote can scroll through a longer page.
struct Reading<Content:View>: View {
    @FocusState private var focused:Bool
    @ViewBuilder let content:Content
    var body: some View {
        VStack(alignment:.leading,spacing:10) {content}
            .font(.system(size:24)).lineSpacing(3).fixedSize(horizontal:false,vertical:true)
            .frame(maxWidth:.infinity,alignment:.leading)
            .padding(16)
            .background(focused ? Color.tint:.clear,in:RoundedRectangle(cornerRadius:12))
            .focusable().focused($focused).focusEffectDisabled()
    }
}

/// Picture card used by the overview pages.
struct CoverCard: View {
    let image,kicker,title:String
    let text:[String]
    var height=236.0
    var toned=false
    @State private var cover:UIImage?
    var body: some View {
        VStack(alignment:.leading,spacing:6) {
            Color.tint.frame(height:height)
                .overlay {if let cover {Image(uiImage:cover).resizable().scaledToFill().battleToned(toned)}}
                .clipped()
            VStack(alignment:.leading,spacing:6) {
                Text(kicker).font(.system(size:20,weight:.semibold)).foregroundStyle(Color.accent)
                Text(title).font(.story(34)).lineLimit(1).minimumScaleFactor(0.7)
                ForEach(text,id:\.self) { Text($0).font(.system(size:22)).foregroundStyle(Color.quiet).lineLimit(3,reservesSpace:false).multilineTextAlignment(.leading) }
            }.padding(.horizontal,24).padding(.top,12).padding(.bottom,22)
            Spacer(minLength:0)
        }
        .frame(maxWidth:.infinity,alignment:.leading)
        .task {
            guard cover==nil else {return}
            let name=image
            cover=await Task.detached {
                CollectionFiles.image(name,limit:1100) ?? Bundle.main.url(forResource:name,withExtension:nil).flatMap { CollectionFiles.image(at:$0,limit:1100) }
            }.value
        }
    }
}

struct CoverButton: ButtonStyle {
    func makeBody(configuration:Configuration)->some View {Face(configuration:configuration)}
    private struct Face: View {
        let configuration:Configuration
        @Environment(\.isFocused) private var focused
        var body: some View {
            let shape=RoundedRectangle(cornerRadius:22)
            configuration.label.foregroundStyle(Color.ink)
                .background(Color.surface).clipShape(shape)
                .overlay {shape.strokeBorder(focused ? Color.accent:.hairline,lineWidth:focused ? 5:2)}
                .shadow(color:.black.opacity(focused ? 0.28:0.05),radius:focused ? 24:6,y:focused ? 12:3)
                .scaleEffect(configuration.isPressed ? 0.99:focused ? 1.04:1)
                .animation(.easeOut(duration:0.15),value:focused)
        }
    }
}

/// Lays out buttons of different widths in rows.
struct Flow: Layout {
    /// A view that takes a whole row.
    struct Whole:LayoutValueKey {static let defaultValue=false}
    var spacing=12.0
    private func rows(_ width:Double,_ views:Subviews)->(frames:[CGRect],size:CGSize) {
        var frames:[CGRect]=[],x=0.0,y=0.0,line=0.0,wide=0.0
        for view in views {
            var s=view.sizeThatFits(.unspecified)
            // Wider than a whole row: the text wraps.
            if s.width>width {s=view.sizeThatFits(ProposedViewSize(width:width,height:nil))}
            if view[Whole.self],width.isFinite {s=view.sizeThatFits(ProposedViewSize(width:width,height:nil));s.width=width}
            if x>0,x+s.width>width {x=0;y+=line+spacing;line=0}
            frames.append(CGRect(origin:CGPoint(x:x,y:y),size:s))
            wide=max(wide,x+s.width);line=max(line,s.height)
            x+=s.width+spacing
        }
        return (frames,CGSize(width:wide,height:y+line))
    }
    func sizeThatFits(proposal:ProposedViewSize,subviews:Subviews,cache:inout ())->CGSize {rows(proposal.width ?? .infinity,subviews).size}
    func placeSubviews(in bounds:CGRect,proposal:ProposedViewSize,subviews:Subviews,cache:inout ()) {
        for (view,f) in zip(subviews,rows(bounds.width,subviews).frames) {
            view.place(at:CGPoint(x:bounds.minX+f.minX,y:bounds.minY+f.minY),proposal:ProposedViewSize(f.size))
        }
    }
}
