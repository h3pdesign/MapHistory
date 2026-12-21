import SwiftUI
import ImageIO

enum CollectionFiles {
    static func url(_ file:String) -> URL {
        Bundle.main.bundleURL.appendingPathComponent("Collections").appendingPathComponent(file)
    }
    static func read<T:Decodable>(_ name:String) -> T? {
        guard let data=try? Data(contentsOf:url(name+".json")) else {return nil}
        return try? JSONDecoder().decode(T.self,from:data)
    }
    static func image(_ file:String,limit:Int=4096) -> UIImage? {
        guard let source=CGImageSourceCreateWithURL(url(file) as CFURL,nil),
              let image=CGImageSourceCreateThumbnailAtIndex(source,0,[
                kCGImageSourceCreateThumbnailFromImageAlways:true,
                kCGImageSourceThumbnailMaxPixelSize:limit,
                kCGImageSourceShouldCacheImmediately:true
              ] as CFDictionary) else {return nil}
        return UIImage(cgImage:image)
    }
}

struct CollectionHome: View {
    @AppStorage("languageDE") private var de=Locale.preferredLanguages.first?.hasPrefix("de")==true
    @State private var credits=false
    private var titles:[String] {
        de ? ["Weltgeschichte","Discovering the World","Waterloo","Karten und Gelände"] :
             ["History of the World","Discovering the World","Waterloo","Maps and terrain"]
    }
    private var captions:[String] {
        de ? ["Ägypten, Griechenland und Rom","90 Expeditionen · 566 Stationen","18. Juni 1815 · 18 Phasen","Aarhus, Bryrup und Rügen"] :
             ["Egypt, Greece and Rome","90 expeditions · 566 stops","18 June 1815 · 18 phases","Aarhus, Bryrup and Rügen"]
    }
    private static let sources=[
        "github.com/h3pdesign/MapHistory · README · Sources, licences and map alignment",
        "Copernicus GLO-30 · produced using Copernicus WorldDEM-30 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018 provided under COPERNICUS by the European Union and ESA. All rights reserved.",
        "Aarhus Vandværk · O. Jørgensen, 1922 · AarhusWiki. Århus Bygrunde · A. Hecht, 1858 · Klimadatastyrelsen. Cropped and georeferenced · creativecommons.org/licenses/by/4.0/",
        "Århus 1873 · scan by Sten Porse · Wikimedia Commons. Cropped and georeferenced · creativecommons.org/licenses/by-sa/3.0/",
        "Aarhus nye Turistforening, 1915 · AarhusWiki. P. H. Resen, 1670 · Atlas Danicus. Frems Amtskort · Generalstabens Topografiske Afdeling. US Army Map Service · 1958, 1962.",
        "Rügen · Friedrich von Hagenow, 1829 · Gustav Müller, 1890s–1900s. © OpenStreetMap contributors · openstreetmap.org/copyright · ODbL. Wikidata · CC0. OpenFreeMap · © OpenMapTiles.",
        "Fund og Fortidsminder · SLKS · CC0. Coordinates are approximate. Site records do not grant access.",
        "Natural Earth II · Lowry & Sharpe, 1847. Waterloo · J. W. Haweis, 1908. The British Grenadiers · US Army Strings."
    ]
    private static let covers=[UIImage(contentsOfFile:Bundle.main.path(forResource:"earth-relief",ofType:"webp") ?? ""),
                               UIImage(contentsOfFile:Bundle.main.path(forResource:"sharpe1847",ofType:"webp") ?? ""),
                               CollectionFiles.image("waterloo.jpg",limit:1100),CollectionFiles.image("aarhus.jpg",limit:1100)]
    var body: some View {
        NavigationStack {
            VStack(alignment:.leading,spacing:44){
                HStack {
                    Text("MapHistory").font(.system(size:72,weight:.medium,design:.serif))
                    Spacer()
                    Text(de ? "SAMMLUNGEN":"COLLECTIONS").font(.headline).tracking(5).foregroundStyle(.mint)
                }
                Grid(horizontalSpacing:50,verticalSpacing:42){
                    ForEach(0..<2,id:\.self){ row in
                        GridRow {forEachCard(row)}
                    }
                }
                HStack(spacing:32) {
                    Button(de ? "English":"Deutsch"){de.toggle()}
                    Button(de ? "Quellen":"Sources"){credits=true}
                }
                .sheet(isPresented:$credits){
                    List {
                        Section(de ? "Karten und Gelände":"Maps and terrain"){
                            ForEach(Self.sources,id:\.self) { source in
                                Text(source).font(.system(size:26)).padding(.vertical,8).focusable()
                            }
                        }
                    }
                }
            }.frame(maxWidth:1620).navigationDestination(for:Int.self){ id in
                switch id {
                case 0: AtlasTV(discovery:false)
                case 1: AtlasTV(discovery:true)
                case 2: WaterlooTV()
                default: RegionalTV()
                }
            }
        }
    }
    private func forEachCard(_ row:Int) -> some View {
        ForEach(row*2..<row*2+2,id:\.self){ i in
            NavigationLink(value:i) {
                ZStack(alignment:.bottomLeading){
                    Image(uiImage:Self.covers[i] ?? UIImage()).resizable().scaledToFill()
                        .frame(width:780,height:285).clipped()
                    LinearGradient(colors:[.black.opacity(0.06),Color(red:0.01,green:0.09,blue:0.12).opacity(0.96)],startPoint:.top,endPoint:.bottom)
                    VStack(alignment:.leading,spacing:8){
                        Text(titles[i]).font(.system(size:48,weight:.medium,design:.serif))
                        Text(captions[i]).font(.system(size:29)).foregroundStyle(.white.opacity(0.9))
                    }.padding(35)
                }.frame(width:780,height:285).foregroundStyle(.white)
            }.buttonStyle(.card).accessibilityLabel(titles[i])
        }
    }
}
