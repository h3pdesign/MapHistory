import SwiftUI

/// The shelf of the museum of chemistry, packed by scripts/tv-mix.mjs.
struct MixShelf: Decodable, Sendable {
    struct Group:Decodable,Sendable,Identifiable {let id:String;let name:[String]}
    /// group is "elements", "wet" for solutions, or one of the shelves of the website.
    struct Thing:Decodable,Sendable,Identifiable {let id,group,formula,colour:String;let name,signs:[String]}
    struct Idea:Decodable,Sendable {let formula:String;let name,go:[String]}
    let groups:[Group]
    let things:[Thing]
    let ideas:[Idea]
    static let shared:MixShelf?=CollectionFiles.read("chemistry/shelf")
    /// The things on a table, whose id is as in src/tv/mix.js.
    static func things(_ table:String)->[Thing] {
        let ids=table.prefix { $0 != "@" }.split(separator:",").map(String.init)
        return ids.compactMap { id in shared?.things.first { $0.id==id } }
    }
    static func table(_ id:String,_ tr:Lang)->ScienceData.Table? {
        let own=things(id)
        guard !own.isEmpty,let shared else {return nil}
        let names=[0,1].map { l in own.map { $0.name[l] }.joined(separator:" + ") }
        let signs=own.flatMap(\.signs).reduce(into:[String]()) { if !$0.contains($1) {$0.append($1)} }
        return .init(kind:"mix",id:id,halls:["mix"],name:names,ask:[own.map(\.formula).joined(separator:" + "),own.map(\.formula).joined(separator:" + ")],entries:[],picture:nil,sound:nil,event:nil,when:nil,note:nil,text:nil,
            links:signs.prefix(6).compactMap { sign in shared.things.first { $0.id==sign }.map { .init(name:$0.name,go:["element",sign]) } },facts:nil,lines:nil)
    }
}
/// What stands ready for the table. It stays as long as the app runs, so that something can be swapped.
@MainActor @Observable final class MixChoice {
    static let shared=MixChoice()
    private(set) var ids:[String]=[]
    private static let most=3
    private static func wet(_ id:String)->Bool {id.hasSuffix("(aq)")}
    /// The table takes two things if one of them is a solution. A further one takes the place of the last.
    func toggle(_ id:String) {
        if let i=ids.firstIndex(of:id) {ids.remove(at:i);return}
        let room=Self.wet(id) || ids.contains(where:Self.wet) ? 2:Self.most
        ids=Array(ids.prefix(room-1))+[id]
    }
    func set(_ new:[String]) {ids=new}
}

/// The wing of the museum in which things are taken from the shelf.
struct MixWing: View {
    let wing:MuseumData.Wing
    let tr:Lang
    private enum Tab:CaseIterable {case ideas,elements,dry,wet}
    @State private var tab=Tab.ideas
    private var choice:MixChoice {.shared}
    private static let wide=93.0,high=54.0,gap=5.0
    var body: some View {
        if let shelf=MixShelf.shared {
            VStack(alignment:.leading,spacing:16) {
                Text(tr(wing.text ?? ["",""])).font(.system(size:22)).foregroundStyle(Color.quiet).lineLimit(2)
                chosen(shelf).focusSection()
                HStack(spacing:12) {
                    ForEach(Tab.allCases,id:\.self) { one in Button(name(one)) {tab=one}.buttonStyle(.tv(on:one==tab)).accessibilityIdentifier("shelf \(one)") }
                }.focusSection()
                switch tab {
                case .ideas: ideas(shelf)
                case .elements: elements(shelf)
                case .dry: things(shelf,shelf.groups.filter { $0.id != "wet" })
                case .wet: things(shelf,shelf.groups.filter { $0.id=="wet" })
                }
            }.padding(.horizontal,90).frame(maxWidth:.infinity,maxHeight:.infinity,alignment:.topLeading)
        }
    }
    private func chosen(_ shelf:MixShelf)->some View {
        HStack(spacing:14) {
            let own=choice.ids.compactMap { id in shelf.things.first { $0.id==id } }
            if own.isEmpty {
                Text(tr("Nothing on the table yet. Take something from the shelf, or start with one of the pairs.","Noch nichts auf dem Tisch. Nehmen Sie etwas aus dem Regal, oder beginnen Sie mit einem der Paare.")).font(.system(size:24)).frame(height:66)
            }
            ForEach(own.indices,id:\.self) { i in
                if i>0 {Text("+").font(.story(34)).foregroundStyle(Color.quiet)}
                Button {choice.toggle(own[i].id)} label: {HStack(spacing:12) {chip(own[i]);Image(systemName:"xmark").font(.system(size:18))}}
                    .buttonStyle(.tv).accessibilityLabel(tr("Take away: ","Wegnehmen: ")+tr(own[i].name)).accessibilityIdentifier("chosen "+own[i].id)
            }
            if !own.isEmpty {
                NavigationLink(value:Destination.table(.init(kind:"mix",id:choice.ids.joined(separator:",")))) {Label(tr("Put together","Zusammengeben"),systemImage:"flame")}
                    .buttonStyle(.tv(.prominent)).accessibilityIdentifier("putTogether")
            }
            Spacer(minLength:0)
        }
    }
    private func ideas(_ shelf:MixShelf)->some View {
        ScrollView {
            VStack(alignment:.leading,spacing:18) {
                LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:16),count:3),spacing:16) {
                    ForEach(shelf.ideas.indices,id:\.self) { i in
                        let idea=shelf.ideas[i]
                        NavigationLink(value:Destination.table(.init(kind:"mix",id:idea.go[1]))) {
                            VStack(alignment:.leading,spacing:2) {
                                Text(idea.formula).font(.system(size:26,weight:.semibold))
                                Text(tr(idea.name)).font(.system(size:19)).opacity(0.75)
                            }.lineLimit(1).minimumScaleFactor(0.7).padding(.vertical,10).frame(maxWidth:.infinity,alignment:.leading)
                        }.buttonStyle(.tv).accessibilityIdentifier("idea "+idea.go[1])
                    }
                }.focusSection()
                if let note=wing.note {Text(tr(note)).font(.system(size:20)).foregroundStyle(Color.quiet)}
            }.padding(14).padding(.bottom,40)
        }.padding(.horizontal,-14)
    }
    private func elements(_ shelf:MixShelf)->some View {
        let own=shelf.things.filter { $0.group=="elements" },places=MixPlaces.shared
        return ZStack(alignment:.topLeading) {
            ForEach(own.indices,id:\.self) { i in
                if places.indices.contains(i) {
                    let at=places[i].at,on=choice.ids.contains(own[i].id)
                    Button {choice.toggle(own[i].id)} label: {
                        Text(own[i].id).font(.system(size:25,weight:.bold)).foregroundStyle(.white).shadow(color:.black.opacity(0.6),radius:2).frame(width:Self.wide,height:Self.high)
                            .background(places[i].tone.mix(with:.black,by:on ? 0:0.35),in:RoundedRectangle(cornerRadius:6))
                            .overlay(alignment:.topTrailing) {if on {Image(systemName:"checkmark.circle.fill").font(.system(size:18)).foregroundStyle(.white).padding(4)}}
                    }.buttonStyle(CaseButton()).offset(x:Double(at[0]-1)*(Self.wide+Self.gap),y:(Double(at[1]-1)+(at[1]>7 ? 0.35:0))*(Self.high+Self.gap))
                        .accessibilityLabel(tr(own[i].name)).accessibilityAddTraits(on ? .isSelected:[]).accessibilityIdentifier("take "+own[i].id)
                }
            }
        }.frame(width:18*(Self.wide+Self.gap)-Self.gap,height:9.35*(Self.high+Self.gap)-Self.gap,alignment:.topLeading)
            .padding(14).background(Color(hex:"#1f1a17"),in:RoundedRectangle(cornerRadius:12)).padding(.horizontal,-14).focusSection()
    }
    private func things(_ shelf:MixShelf,_ groups:[MixShelf.Group])->some View {
        ScrollView {
            VStack(alignment:.leading,spacing:14) {
                ForEach(groups) { group in
                    Text(tr(group.name)).font(.system(size:26,weight:.semibold)).accessibilityAddTraits(.isHeader)
                    LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:14),count:5),spacing:14) {
                        ForEach(shelf.things.filter { $0.group==group.id }) { thing in
                            let on=choice.ids.contains(thing.id)
                            Button {choice.toggle(thing.id)} label: {chip(thing).padding(.vertical,8).frame(maxWidth:.infinity,alignment:.leading)}
                                .buttonStyle(.tv(on:on)).accessibilityAddTraits(on ? .isSelected:[]).accessibilityIdentifier("take "+thing.id)
                        }
                    }.focusSection().padding(.bottom,10)
                }
            }.padding(14).padding(.bottom,40)
        }.padding(.horizontal,-14)
    }
    private func chip(_ thing:MixShelf.Thing)->some View {
        HStack(spacing:12) {
            Circle().fill(Color(hex:thing.colour)).overlay {Circle().strokeBorder(.black.opacity(0.2),lineWidth:1)}.frame(width:28,height:28)
            VStack(alignment:.leading,spacing:0) {
                Text(thing.formula).font(.system(size:24,weight:.semibold))
                Text(tr(thing.name)).font(.system(size:18)).opacity(0.75)
            }.lineLimit(1).minimumScaleFactor(0.65)
        }
    }
    private func name(_ tab:Tab)->String {
        switch tab {
        case .ideas: tr("Worth a try","Einen Versuch wert")
        case .elements: tr("Elements","Elemente")
        case .dry: tr("Substances","Stoffe")
        case .wet: tr("Solutions","Lösungen")
        }
    }
}
/// Where the elements stand in the periodic table, and the colour of their hall.
private struct MixPlaces {
    let at:[Int]
    let tone:Color
    static let shared:[MixPlaces]={
        guard let data:MuseumData=CollectionFiles.read("museums/chemistry"),let halls=data.elementHalls else {return []}
        return (data.elements ?? []).map { .init(at:$0.at,tone:Color(hex:halls[$0.hall].tone)) }
    }()
}

/// What came out, in the words of the website.
struct MixOutcome: Decodable, Equatable, Sendable {
    struct Made:Decodable,Equatable,Sendable {let colour,formula,name,share:String}
    let title,formula,text,story,sure:String?
    let made:[Made]?
    let facts:[[String]]?
}
/// Below the picture: what happened and why.
struct MixText: View {
    let mix:MixOutcome
    var body: some View {
        VStack(alignment:.leading,spacing:8) {
            HStack(alignment:.firstTextBaseline,spacing:26) {
                Text(mix.title ?? "").font(.story(34)).accessibilityIdentifier("mixTitle")
                if let formula=mix.formula {Text(formula).font(.system(size:26,weight:.semibold)).foregroundStyle(Color.accent).accessibilityIdentifier("mixFormula")}
            }.lineLimit(1).minimumScaleFactor(0.6)
            Text([mix.text,mix.story].compactMap { $0 }.joined(separator:" ")).font(.system(size:23)).lineSpacing(3).lineLimit(6).minimumScaleFactor(0.8).accessibilityIdentifier("mixText")
        }
    }
}
/// Beside the picture: what was made, and its values.
struct MixFacts: View {
    let mix:MixOutcome
    let tr:Lang
    var body: some View {
        VStack(alignment:.leading,spacing:10) {
            if let made=mix.made,!made.isEmpty {
                ForEach(made.indices,id:\.self) { i in
                    HStack(spacing:12) {
                        Circle().fill(Color(hex:made[i].colour)).overlay {Circle().strokeBorder(.black.opacity(0.25),lineWidth:1)}.frame(width:24,height:24)
                        Text(made[i].formula).fontWeight(.semibold);Text(made[i].name).foregroundStyle(Color.quiet);Spacer(minLength:8);Text(made[i].share).monospacedDigit()
                    }.font(.system(size:22)).lineLimit(1).minimumScaleFactor(0.7).accessibilityElement(children:.combine)
                }
                if made.count>1 {Text(tr("Shares by number of molecules or formula units.","Anteile nach der Zahl der Moleküle oder Formeleinheiten.")).font(.system(size:18)).foregroundStyle(Color.quiet)}
            }
            if let facts=mix.facts {
                HStack(alignment:.top,spacing:30) {
                    ForEach(facts.indices,id:\.self) { i in
                        VStack(alignment:.leading,spacing:1) {
                            Text(facts[i].first ?? "").font(.system(size:18)).foregroundStyle(Color.quiet)
                            Text(facts[i].last ?? "").font(.system(size:23,weight:.semibold)).monospacedDigit()
                        }.lineLimit(2).minimumScaleFactor(0.7).accessibilityElement(children:.combine)
                    }
                }
            }
            if let sure=mix.sure {Text(sure).font(.system(size:18)).foregroundStyle(Color.quiet).fixedSize(horizontal:false,vertical:true)}
        }.accessibilityIdentifier("mixFacts")
    }
}

/// What an element is good for, further values, what it does with others and its compounds. Each row leads to the table with both on it.
struct ElementChemistry: View {
    let table:ScienceData.Table
    let tr:Lang
    var body: some View {
        VStack(alignment:.leading,spacing:12) {
            if let use=table.use {
                head(tr("What it is good for","Wozu es gut ist"))
                Text(tr(use)).font(.system(size:24)).lineSpacing(5).fixedSize(horizontal:false,vertical:true).accessibilityIdentifier("elementUse")
            }
            head(tr("What it does with others","Was es mit anderen tut"))
            if table.few==true {Text(tr("There is too little of it to try. Its chemistry is tested atom by atom, or calculated.","Es gibt zu wenig davon, um es zu versuchen. Man prüft seine Chemie Atom für Atom oder berechnet sie.")).font(.system(size:22)).fixedSize(horizontal:false,vertical:true)}
            rows(table.deeds ?? [],"deed")
            if let compounds=table.compounds,!compounds.isEmpty {
                head(tr("Its compounds","Seine Verbindungen"))
                rows(compounds,"compound")
            }
            if let more=table.more,!more.isEmpty {
                head(tr("Of its atoms","Von seinen Atomen"))
                LazyVGrid(columns:Array(repeating:GridItem(.flexible(),spacing:20,alignment:.topLeading),count:2),alignment:.leading,spacing:10) {
                    ForEach(more.indices,id:\.self) { i in
                        VStack(alignment:.leading,spacing:1) {
                            Text(tr(more[i].name)).font(.system(size:18)).foregroundStyle(Color.quiet)
                            Text(tr(more[i].value)).font(.system(size:22,weight:.semibold)).monospacedDigit()
                        }.lineLimit(1).minimumScaleFactor(0.55).accessibilityElement(children:.combine)
                    }
                }
            }
        }
    }
    private func head(_ text:String)->some View {Text(text).font(.system(size:26,weight:.semibold)).padding(.top,14).accessibilityAddTraits(.isHeader)}
    private func rows(_ list:[ScienceData.Deed],_ kind:String)->some View {
        VStack(alignment:.leading,spacing:4) {
            ForEach(list.indices,id:\.self) { i in
                if let page=MuseumData.page(list[i].go) {
                    NavigationLink(value:page) {
                        VStack(alignment:.leading,spacing:1) {
                            Text(tr(list[i].name)).font(.system(size:19)).opacity(0.75)
                            Text(tr(list[i].what)).font(.system(size:23,weight:list[i].calm==true ? .regular:.semibold))
                        }.lineLimit(1).minimumScaleFactor(0.6).frame(maxWidth:.infinity,alignment:.leading)
                    }.buttonStyle(.tv(.row)).accessibilityIdentifier(kind)
                }
            }
        }.padding(.horizontal,-10)
    }
}
