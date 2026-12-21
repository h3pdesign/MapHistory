import SwiftUI

private struct Region: Decodable,Identifiable {
    struct Sheet:Decodable {
        let file:String
        let title,year:[String]
    }
    let id:String
    let title:[String]
    let aspect,rise:Double
    let nx,ny:Int
    let layers:[Sheet]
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
    @State private var dem:Elevation?
    @State private var angle = -Double.pi/20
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
        angle = -Double.pi/20
        dem=Elevation(region.id,.init(nx:region.nx,ny:region.ny,rise:region.rise))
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
                        if terrain {
                            Button {angle=(angle+Double.pi/6).truncatingRemainder(dividingBy:2*Double.pi)} label:{Image(systemName:"rotate.right")}
                        }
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
                    let camera=TerrainCamera(center:CGPoint(x:x,y:y),aspect:region.aspect,zoom:zoom,yaw:angle)
                    ZStack {
                        if let image,let dem {
                            if terrain {
                                TerrainModel(image:image,dem:dem,camera:camera)
                            } else {
                                ZStack {
                                    Color(red:0.68,green:0.7,blue:0.56)
                                    Image(uiImage:image).resizable()
                                }.frame(width:w,height:h)
                                .position(x:size.width/2+(0.5-x)*w,y:size.height/2+(0.5-y)*h)
                            }
                            if archaeology {
                                let raised=terrain
                                Canvas { ctx,_ in
                                    func location(_ p:Site)->CGPoint {
                                        if raised {return camera.project(p.x,p.y,in:size,on:dem)}
                                        return CGPoint(x:size.width/2+(p.x-camera.center.x)*w,y:size.height/2+(p.y-camera.center.y)*h)
                                    }
                                    for (i,p) in sites.enumerated() where i != site {
                                        let point=location(p)
                                        let dot=Path(ellipseIn:CGRect(x:point.x-4,y:point.y-4,width:8,height:8))
                                        ctx.fill(dot,with:.color(.indigo));ctx.stroke(dot,with:.color(.white),lineWidth:1)
                                    }
                                    if sites.indices.contains(site){
                                        let point=location(sites[site])
                                        let mark=Path(ellipseIn:CGRect(x:point.x-14,y:point.y-14,width:28,height:28))
                                        ctx.fill(mark,with:.color(.orange));ctx.stroke(mark,with:.color(.white),lineWidth:4)
                                    }
                                }
                            }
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
                            var dx=0.0,dy=0.0
                            switch direction {
                            case .left:dx = -1
                            case .right:dx=1
                            case .up:dy = -1
                            case .down:dy=1
                            default:break
                            }
                            let a=terrain ? angle:0
                            x=min(1,max(0,x+(dx*cos(a)+dy*sin(a))*0.18/zoom))
                            y=min(1,max(0,y+(dy*cos(a)-dx*sin(a))*0.18/zoom))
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
