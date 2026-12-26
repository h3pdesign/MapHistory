import SwiftUI

let wallColumns=5

/// A part of a wall of tiles: a heading and what stands below it. Port of src/tileWall.js.
struct WallPart<Item:Identifiable>: Identifiable {
    let id:String
    var title:String?=nil
    /// How many there are in all, when only the first ones stand here.
    var count:Int?=nil
    let items:[Item]
    /// Shows all of the group.
    var open:(()->Void)?=nil

    /// Parts of a sorted list, a new one where the heading changes.
    static func headed(_ items:[Item],_ title:(Item)->String)->[WallPart] {
        var parts:[(String,[Item])]=[]
        for item in items {
            let head=title(item)
            if parts.last?.0==head {parts[parts.count-1].1.append(item)} else {parts.append((head,[item]))}
        }
        return parts.enumerated().map { WallPart(id:"\($0) "+$1.0,title:$1.0,items:$1.1) }
    }
    /// The first row of each group below its heading.
    static func groups(_ list:[(id:String,title:String,items:[Item],open:(()->Void)?)])->[WallPart] {
        list.map { g in
            let few=g.open != nil && g.items.count>wallColumns
            return WallPart(id:g.id,title:g.title,count:g.items.count,items:few ? Array(g.items.prefix(wallColumns)):g.items,open:few ? g.open:nil)
        }
    }
}
enum Century {
    /// The heading for a year: the age before 1500, of which there are few models, and then the century.
    static func name(_ year:Int,_ tr:Lang)->String {
        if year<500 {return tr("Antiquity","Antike")}
        if year<1500 {return tr("Middle Ages","Mittelalter")}
        let n=year/100+1
        return tr("\(n)\(n==21 ? "st":"th") century","\(n). Jahrhundert")
    }
}

/// Tiles in five columns with headings between them. An item can stand in several parts.
struct TileWall<Item:Identifiable,Tile:View>: View where Item.ID==String {
    let parts:[WallPart<Item>]
    let tr:Lang
    let focused:FocusState<String?>.Binding
    let scroll:ScrollViewProxy
    let press:(Item,String)->Void
    @ViewBuilder let tile:(Item)->Tile
    /// All of a group was asked for, so that the button with the focus goes away.
    @State private var opened=false
    private static var top:String {"wallTop"}
    /// Stands first in the page that scrolls, above anything that the page puts before the tiles.
    static var start:some View {Color.clear.frame(height:0).id(top)}
    static func key(_ part:String,_ item:String)->String {part+"/"+item}
    /// Gives a tile the focus as soon as it is there. A busy device takes a moment to lay out the wall.
    static func focus(_ key:String,_ focused:FocusState<String?>.Binding) {
        Task {
            for _ in 0..<10 {
                try? await Task.sleep(for:.milliseconds(100))
                if focused.wrappedValue==key {return}
                focused.wrappedValue=key
            }
        }
    }

    var body: some View {
        LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:28,alignment:.top),count:wallColumns),alignment:.leading,spacing:28) {
            ForEach(parts) { part in
                SwiftUI.Section {
                    ForEach(part.items) { item in
                        let key=Self.key(part.id,item.id)
                        Button {press(item,key)} label: {tile(item)}
                            .buttonStyle(CoverButton()).focused(focused,equals:key).id(key).accessibilityIdentifier(item.id)
                    }
                } header: {
                    if let title=part.title {
                        HStack(alignment:.firstTextBaseline,spacing:18) {
                            Text(title).font(.story(34)).accessibilityAddTraits(.isHeader)
                            if let count=part.count {Text(tr.number(count)).font(.small).foregroundStyle(Color.quiet).monospacedDigit()}
                            Spacer()
                            if let open=part.open {
                                Button(tr("Show all","Alle zeigen"),action:{ opened=true;open() }).buttonStyle(.tv).accessibilityLabel(tr("Show all: ","Alle zeigen: ")+title).accessibilityIdentifier("all "+part.id)
                            }
                        }.padding(.top,18).frame(maxWidth:.infinity,alignment:.leading).focusSection()
                    }
                }
            }
        }
        // A wall of other parts is laid out anew. Kept, it would hold on to the place where a part stood before, below its first rows.
        .id(parts.map(\.id))
        // Another choice of tiles starts at the top.
        .onChange(of:parts.map { $0.id+" \($0.count ?? $0.items.count)" }) {
            scroll.scrollTo(Self.top,anchor:.top)
            guard opened,let part=parts.first,let item=part.items.first else {return}
            opened=false
            let first=Self.key(part.id,item.id)
            // From far down the page, the first call finds the wall as it was before.
            Task {
                for _ in 0..<10 {
                    try? await Task.sleep(for:.milliseconds(100))
                    scroll.scrollTo(Self.top,anchor:.top)
                    if focused.wrappedValue==first {return}
                    focused.wrappedValue=first
                }
            }
        }
    }
}
