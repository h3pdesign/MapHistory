import SwiftUI

private struct Region: Decodable,Identifiable {
    struct Sheet:Decodable {
        let file:String
        let title,year:[String]
    }
    let id:String
    let title:[String]
    let aspect:Double
    let nx,ny:Int
    let layers:[Sheet]
    func relief() -> UIImage? {
        guard let data=try? Data(contentsOf:CollectionFiles.url(id+".gray")),data.count==nx*ny,
              let source=CGDataProvider(data:data as CFData),
              let image=CGImage(width:nx,height:ny,bitsPerComponent:8,bitsPerPixel:8,bytesPerRow:nx,
                space:CGColorSpaceCreateDeviceGray(),bitmapInfo:[],provider:source,decode:nil,shouldInterpolate:true,intent:.defaultIntent)
        else {return nil}
        return UIImage(cgImage:image)
    }
}
private struct Site:Decodable {
    let x,y:Double
    let name,source:String
    let period,kind:[String]
}

struct RegionalTV: View {
    private static let regions:[Region]=CollectionFiles.read("regions") ?? []
    @AppStorage("languageDE") private var de=Locale.preferredLanguages.first?.hasPrefix("de")==true
    @State private var area=0
    @State private var layer=0
    @State private var site=0
    @State private var sites=[Site]()
    @State private var image:UIImage?
    @State private var dem:UIImage?
    @State private var terrain=true
    @State private var archaeology=false
    @State private var full=false
    @State private var zoom=1.0
    @State private var x=0.5
    @State private var y=0.5
    @State private var picker=""
    private var lang:Int {de ? 1:0}
    private func tr(_ a:String,_ b:String)->String {de ? b:a}
    private func load(_ region:Region){
        site=0;layer=0;x=0.5;y=0.5;zoom=1
        sites=CollectionFiles.read(region.id) ?? []
        dem=region.relief()
    }
    private func select(_ i:Int){
        guard sites.indices.contains(i) else {return}
        site=i;x=sites[i].x;y=sites[i].y;zoom=max(zoom,3)
    }
    var body: some View {
        if Self.regions.indices.contains(area){
            let region=Self.regions[area]
            let sheet=region.layers[layer]
            VStack(spacing:24){
                if !full {
                    HStack(spacing:24){
                        Button(region.title[lang]){picker="regions"}
                        Button(sheet.title[lang]+" "+sheet.year[lang]){picker="maps"}.lineLimit(1)
                        Button(terrain ? "2D":"3D"){terrain.toggle()}
                        Button(tr("Sites","Fundorte")){
                            archaeology.toggle()
                            if archaeology {select(site)} else {x=0.5;y=0.5;zoom=1}
                        }.tint(archaeology ? .mint:nil)
                        Button {full=true} label:{Image(systemName:"arrow.up.left.and.arrow.down.right")}
                    }
                }
                GeometryReader { geo in
                    let size=geo.size
                    let w=min(size.width,size.height*region.aspect)*zoom
                    let h=w/region.aspect
                    ZStack {
                        if let image,let dem {
                            ZStack {
                                Color(red:0.68,green:0.7,blue:0.56)
                                Image(uiImage:image).resizable()
                                if archaeology {
                                    Canvas { ctx,_ in
                                        for (i,p) in sites.enumerated() where i != site {
                                            let dot=Path(ellipseIn:CGRect(x:p.x*w-4,y:p.y*h-4,width:8,height:8))
                                            ctx.fill(dot,with:.color(.indigo));ctx.stroke(dot,with:.color(.white),lineWidth:1)
                                        }
                                        if sites.indices.contains(site){
                                            let p=sites[site]
                                            let mark=Path(ellipseIn:CGRect(x:p.x*w-14,y:p.y*h-14,width:28,height:28))
                                            ctx.fill(mark,with:.color(.orange));ctx.stroke(mark,with:.color(.white),lineWidth:4)
                                        }
                                    }
                                }
                            }.frame(width:w,height:h)
                            .layerEffect(ShaderLibrary.regionalRelief(.float2(CGSize(width:w,height:h)),.image(Image(uiImage:dem))),maxSampleOffset:CGSize(width:0,height:0.02*h),isEnabled:terrain)
                            .rotation3DEffect(.degrees(terrain ? 24:0),axis:(x:1,y:0,z:0),perspective:0.25)
                            .position(x:size.width/2+(0.5-x)*w,y:size.height/2+(0.5-y)*h*(terrain ? 0.914:1))
                        } else {ProgressView().position(x:size.width/2,y:size.height/2)}
                    }.frame(width:size.width,height:size.height).clipped()
                }
                if archaeology,sites.indices.contains(site){
                    let p=sites[site]
                    HStack {
                        if !full {Button {select((site+sites.count-1)%sites.count)} label:{Image(systemName:"chevron.left")}}
                        Text([p.name,p.kind[lang],p.period[lang],p.source].joined(separator:" · ")).font(.caption).lineLimit(1).minimumScaleFactor(0.7)
                        if !full {Button {select((site+1)%sites.count)} label:{Image(systemName:"chevron.right")}}
                    }
                }
                Text(full ? tr("Arrows to move  ·  Select to zoom  ·  Back to return","Pfeile zum Bewegen  ·  Auswahl zum Zoomen  ·  Zurück") :
                    "Copernicus GLO-30  ·  SLKS  ·  © OpenStreetMap contributors · ODbL  ·  Wikidata  ·  OpenFreeMap  ·  OpenMapTiles  ·  github.com/h3pdesign/MapHistory")
                    .font(.system(size:21)).foregroundStyle(.secondary)
            }
            .overlay {
                if full {
                    Color.clear.contentShape(Rectangle()).focusable()
                        .onTapGesture {zoom=zoom>=3 ? 1:zoom+1;if zoom==1{x=0.5;y=0.5}}
                        .onMoveCommand { direction in
                            switch direction {
                            case .left:x=max(0,x-0.18/zoom)
                            case .right:x=min(1,x+0.18/zoom)
                            case .up:y=max(0,y-0.18/zoom)
                            case .down:y=min(1,y+0.18/zoom)
                            default:break
                            }
                        }.onExitCommand {full=false}
                }
            }
            .onAppear {load(region)}
            .task(id:sheet.file) {
                image=nil
                let loaded=await Task.detached {CollectionFiles.image(sheet.file)}.value
                if !Task.isCancelled {image=loaded}
            }
            .sheet(isPresented:Binding(get:{!picker.isEmpty},set:{if !$0{picker=""}})){
                List {
                    if picker=="regions" {
                        ForEach(Self.regions.indices,id:\.self){i in
                            Button(Self.regions[i].title[lang]){load(Self.regions[i]);area=i;picker=""}
                        }
                    } else {
                        ForEach(region.layers.indices,id:\.self){i in
                            let m=region.layers[i]
                            Button(m.title[lang]+"  "+m.year[lang]){layer=i;picker=""}
                        }
                    }
                }
            }
        } else {Text(tr("Maps unavailable","Karten nicht verfügbar"))}
    }
}
