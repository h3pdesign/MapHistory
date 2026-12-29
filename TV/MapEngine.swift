import CoreGraphics
import Foundation
import JavaScriptCore

/// One view that the map code should draw. Lengths are in points of the web page.
struct MapFrame: Equatable, Sendable {
    var chart="",area="",german=false
    var globe=true,lon=0.0,lat=0.0,tilt=0.0,zoom=1.0
    var width=0.0,height=0.0,scale=1.0,density=1.0
    var alpha=0.75,river="#2f7480"
    var years=[0,0],extent=[0,0],heard=0
    /// The voyage that plays, by its number, and its time in minutes.
    var voyage=0,clock=0.0
    var history=true,routes=true,roads=true,europeRoads=false,smallTowns=true,rails=false,protestant=false,catholic=false
    /// True for the lands of the years alone, without any names.
    var lands=false
    /// The years whose polar ice shows, or none.
    var ice:[Int]=[]
    /// True for a rough picture with room at its edges, while the map moves under a stick.
    var moving=false
    /// Height at the lower edge that the credits or the hint cover. The maps write their date above it.
    var foot=0.0
    /// Size of ships and stops in percent.
    var shipSize=60.0,shipStyle="solid"
    var boxes:[Box]=[]
    struct Box:Equatable,Sendable {let left,top,right,bottom:Double;var text=""}

    fileprivate var values:[String:Any] {
        ["chart":chart,"area":area,"lang":german ? "de":"en","globe":globe,"lon":lon,"lat":lat,"tilt":tilt,"zoom":zoom,"w":width,"h":height,"scale":scale,"dpr":density,
         "alpha":alpha,"river":river,"years":years,"extent":extent,"heard":heard,"voyage":voyage,"clock":clock,"history":history,"noRoutes":!routes,"noRoads":!roads,"europeRoads":europeRoads,"noSmall":!smallTowns,"rails":rails,"faiths":["protestant":protestant,"catholic":catholic],
         "lands":lands,"foot":foot,"shipSize":shipSize,"shipStyle":shipStyle,"ice":ice,"boxes":boxes.map { [$0.left,$0.top,$0.right,$0.bottom,$0.text] as [Any] }]
    }
}
struct MapPicture: @unchecked Sendable {
    let image:CGImage
    let frame:MapFrame
    let credit:String
    /// False while the data of the map are still on their way.
    let ready:Bool
}
/// A button, key or text that a map adds to the panel, or a part of the card of a town or route.
struct MapPart: Decodable, Equatable, Sendable {
    let tag:String
    let kind,text,tone,file:String?
    let on:Bool?
    let press,image:Int?
    let parts:[MapPart]?
    fileprivate var pictures:[Int] {(image.map { [$0] } ?? [])+(parts ?? []).flatMap(\.pictures)}
}
/// What the map code asks the app to do.
struct MapMessage: Decodable, Sendable {
    let panel,card,ice:MapPart?
    let years:[Int]?
    let heard:Int?
    let camera:[Double]?
    let home,routes,roads:Bool?
    let follow,area:String?
    /// Another section of the website that a button leads to, such as "#moon?view=journey".
    let link:String?
    /// The events that a map keeps to, by year and English title. An empty list stands for all.
    let only:[String]?
    let voyage:Voyage?
    /// The old maps and pictures of the plan in view.
    let sheets:[OldSheet]?
}
/// An old map, plan or view of an ancient place, see src/planSheets.js. off: how far known points miss their place, in metres, where it can be laid over the plan.
struct OldSheet: Decodable, Equatable, Identifiable, Sendable {
    let file,credit:String
    let year,title:[String]
    let off:Int?
    var id:String {file}
    var picture:String {"plans/sheets/"+file+".avif"}
    var small:String {"plans/sheets/"+file+"-small.avif"}
}
/// A voyage or hunt at sea that plays by day and hour. The map code draws the ships, the app has the clock.
struct Voyage: Decodable, Sendable {
    struct Moment:Decodable,Sendable {
        /// Minutes on the clock of the campaign itself.
        let at:Double
        let name,text:[String]
        let view:[Double]?
        /// The link to a sea battle in 3D that shows this moment.
        let scene:String?
    }
    let count:Int
    let name:[String]
    let clock:[String]?
    /// Whether only the days are known, not the hours.
    let byDay:Bool?
    /// Whole fleets on several oceans, which sail longer from one moment to the next.
    let squadrons:Bool?
    let moments:[Moment]
}

/// The 3D scenes of the website that the app draws, by the names in src/tv/maps.js.
enum GlobeScene:String,Sendable {case moon,zeppelins}

/// Runs the map code of the website, src/tv/maps.js, on a thread of its own and draws its pictures.
final class MapEngine: @unchecked Sendable {
    private let folder:URL
    private let show:@Sendable (MapPicture)->Void
    private let hear:@Sendable (MapMessage,[Int:CGImage])->Void
    private let gate=NSCondition()
    // Shared between threads, behind the gate.
    private var jobs:[@Sendable (MapEngine)->Void]=[]
    private var next:MapFrame?
    private var stale=false,closed=false
    // Only for the thread of the engine.
    private var js:JSContext?
    private let canvas=MapCanvas()
    private var code:JSValue?
    private var last:MapFrame?
    private var kept:CGImage?
    private var parts=StandParts()
    private var luna=MoonStock()

    init(folder:URL,show:@escaping @Sendable (MapPicture)->Void,hear:@escaping @Sendable (MapMessage,[Int:CGImage])->Void) {
        self.folder=folder;self.show=show;self.hear=hear
        let thread=Thread { [weak self] in
            self?.start()
            while true {
                guard let turn=self?.wait() else {return}
                autoreleasepool {turn()}
            }
        }
        // The map code nests deeply, so it needs more room than other threads get.
        thread.stackSize=8<<20
        thread.qualityOfService = .userInitiated
        thread.name="Maps"
        thread.start()
    }
    /// Asks for a picture. Only the latest view counts.
    func draw(_ frame:MapFrame) {gate.withLock {next=frame;gate.signal()}}
    func lay(_ file:String,_ share:Double) {add { _=$0.code?.invokeMethod("lay",withArguments:[file,share]) }}
    func press(_ key:Int) {add { _=$0.code?.invokeMethod("press",withArguments:[key]) }}
    /// Looks for a town or route in the middle of the last picture. The card arrives as a message.
    func pick(found:@escaping @Sendable (Bool)->Void) {
        add { found($0.code?.invokeMethod("pick",withArguments:[])?.toBool() ?? false) }
    }
    /// Plays a campaign by day and hour, once its map is there.
    func play(_ file:String,_ id:String) {add { _=$0.code?.invokeMethod("play",withArguments:[file,id]) }}
    /// Chooses an inventor, and one of the works, once the map of the inventors is there.
    func order(_ name:String,move:Bool) {add { _=$0.code?.invokeMethod("order",withArguments:[name,move]) }}
    func person(_ key:String,_ work:String?) {add { _=$0.code?.invokeMethod("person",withArguments:[key,work ?? ""]) }}
    func historian(_ key:String) {add { _=$0.code?.invokeMethod("historian",withArguments:[key]) }}
    /// The picture of a vessel, drawn by src/ships.js.
    func ship(_ name:String,wide:Int,left:Bool,style:String,done:@escaping @Sendable (CGImage)->Void) {
        add {
            $0.kept=nil
            _=$0.code?.invokeMethod("ship",withArguments:[name,wide,left,style])
            if let image=$0.kept {done(image)}
            $0.kept=nil
        }
    }
    /// The stand of a ship of the register, from src/tv/stand.js.
    func stand(_ order:String,done:@escaping @Sendable (StandParts?)->Void) {
        add {
            $0.parts=StandParts()
            let facts=$0.code?.invokeMethod("stand",withArguments:[order])?.toString() ?? ""
            $0.parts.facts=try? JSONDecoder().decode(StandParts.Facts.self,from:Data(facts.utf8))
            done($0.parts.facts==nil ? nil:$0.parts)
            $0.parts=StandParts()
        }
    }
    /// An experiment or an exhibit of the science section, from src/tv/table.js.
    func table(_ order:String) {add { $0.parts=StandParts();_=$0.code?.invokeMethod("openTable",withArguments:[order]) }}
    func tableAct(_ order:String) {add { _=$0.code?.invokeMethod("tableAct",withArguments:[order]) }}
    func tableClose() {add { _=$0.code?.invokeMethod("closeTable",withArguments:[]) }}
    /// Lets the time of the table go on, and gives what is new.
    func tableFrame(done:@escaping @Sendable (TableShot)->Void) {
        add {
            let said=$0.code?.invokeMethod("tableFrame",withArguments:[])?.toDictionary() ?? [:],canvas=$0.canvas
            if let facts=said["facts"] as? String {$0.parts.facts=try? JSONDecoder().decode(StandParts.Facts.self,from:Data(facts.utf8))}
            let insets=(said["insets"] as? [[String:Any]])?.compactMap { one in (one["id"] as? Int).flatMap(canvas.image).map { TableShot.Inset(name:one["name"] as? String ?? "",round:one["round"] as? Bool ?? false,draw:one["draw"] as? Bool ?? false,image:$0) } }
            let scene=(said["scene"] as? [AnyHashable:Any]).flatMap { [luna=$0.luna] in luna.shot($0,canvas) }
            done(TableShot(said,image:(said["canvas"] as? Int).flatMap(canvas.image),parts:$0.parts,insets:insets,scene:scene))
            $0.parts=StandParts()
        }
    }
    /// The map of one technology, from src/tv/civilisations.js.
    func technology(_ order:String,done:@escaping @Sendable (CGImage?)->Void) {
        add {
            $0.kept=nil
            _=$0.code?.invokeMethod("technology",withArguments:[order])
            done($0.kept)
            $0.kept=nil
        }
    }
    /// The flags of a land battle on one picture, from src/tv/flags.js.
    func flags(_ keys:String,done:@escaping @Sendable (CGImage?)->Void) {
        add {
            $0.kept=nil
            _=$0.code?.invokeMethod("flags",withArguments:[keys])
            done($0.kept)
            $0.kept=nil
        }
    }
    /// One day of a World War on a small map, from src/tv/wars.js. The first time it only loads the map and gives nothing.
    func war(_ order:String,done:@escaping @Sendable (CGImage?)->Void) {
        add {
            $0.kept=nil
            _=$0.code?.invokeMethod("war",withArguments:[order])
            done($0.kept)
            $0.kept=nil
        }
    }
    /// Opens a 3D scene, or gives it another size or language. See src/tv/moon.js and src/tv/zeppelins.js.
    func scene(_ scene:GlobeScene,_ order:String) {add { _=$0.code?.invokeMethod(scene.rawValue,withArguments:[order]) }}
    func sceneAct(_ scene:GlobeScene,_ order:String) {add { _=$0.code?.invokeMethod(scene.rawValue+"Act",withArguments:[order]) }}
    func sceneRest(_ scene:GlobeScene) {add { _=$0.code?.invokeMethod(scene.rawValue+"Rest",withArguments:[]) }}
    /// The next picture of the scene, or nothing while it stands still.
    func sceneFrame(_ scene:GlobeScene,_ dx:Double,_ dy:Double,_ zoom:Double,done:@escaping @Sendable (MoonShot?)->Void) {
        add {
            let said=$0.code?.invokeMethod(scene.rawValue+"Frame",withArguments:[dx,dy,zoom])
            done(said?.isObject==true ? $0.luna.shot(said?.toDictionary() ?? [:],$0.canvas):nil)
        }
    }
    /// A sheet of a ship drawn in detail as SVG text, from src/tv/sheet.js.
    func sheet(_ order:String,done:@escaping @Sendable (String?)->Void) {
        add {
            let text=$0.code?.invokeMethod("sheet",withArguments:[order])
            done(text?.isString==true ? text?.toString():nil)
        }
    }
    func closeCard() {add { _=$0.code?.invokeMethod("show",withArguments:[]) }}
    private func add(_ job:@escaping @Sendable (MapEngine)->Void) {gate.withLock {jobs.append(job);gate.signal()}}

    /// The next piece of work: messages before pictures.
    private func wait()->(()->Void)? {
        gate.lock()
        defer {gate.unlock()}
        while jobs.isEmpty,next==nil,!stale || last==nil {gate.wait()}
        if !jobs.isEmpty {
            let job=jobs.removeFirst()
            return {job(self)}
        }
        let frame=next ?? last!
        next=nil;stale=false
        return {self.render(frame)}
    }
    private func render(_ frame:MapFrame) {
        last=frame
        guard let made=code?.invokeMethod("picture",withArguments:[frame.values]),let values=made.toDictionary(),
              let id=values["canvas"] as? Int,let image=canvas.image(id) else {return}
        show(MapPicture(image:image,frame:frame,credit:values["credit"] as? String ?? "",ready:values["ready"] as? Bool ?? false))
    }

    private final class Handle: NSObject {
        let gone:()->Void
        init(_ gone:@escaping ()->Void) {self.gone=gone}
        deinit {gone()}
    }
    private func start() {
        guard let js=JSContext(),let source=try? String(contentsOf:folder.appendingPathComponent("maps.js"),encoding:.utf8),let native=JSValue(newObjectIn:js) else {return}
        self.js=js
        js.exceptionHandler={ _,error in
            NSLog("Maps: %@ %@",error?.toString() ?? "",error?.objectForKeyedSubscript("stack")?.toString() ?? "")
        }
        let canvas=canvas
        var buffer:JSValue?
        func set<T>(_ name:String,_ block:T) {native.setObject(block,forKeyedSubscript:name as NSString)}
        let keep:@convention(block) (JSValue)->Void={buffer=$0}
        let run:@convention(block) (Int)->Void={ [unowned js] count in
            guard let bytes=JSObjectGetTypedArrayBytesPtr(js.jsGlobalContextRef,buffer?.jsValueRef,nil) else {return}
            canvas.run(bytes.assumingMemoryBound(to:Double.self),count)
        }
        let shape:@convention(block) (Int,JSValue,Double,Double)->NSObject={ [unowned js] id,points,lon,lat in
            let context=js.jsGlobalContextRef,value=points.jsValueRef
            let count=JSObjectGetTypedArrayLength(context,value,nil)
            var numbers:[Double]=[]
            if let bytes=JSObjectGetTypedArrayBytesPtr(context,value,nil) {
                let from=UnsafeRawPointer(bytes)
                numbers=JSValueGetTypedArrayType(context,value,nil)==kJSTypedArrayTypeFloat64Array ?
                    Array(UnsafeBufferPointer(start:from.assumingMemoryBound(to:Double.self),count:count)):
                    UnsafeBufferPointer(start:from.assumingMemoryBound(to:Float.self),count:count).map(Double.init)
            }
            canvas.add(MapOutline(numbers,lon:lon,lat:lat),id:id)
            return Handle {canvas.forget(id)}
        }
        let font:@convention(block) (Int,Double,Double,Bool,Bool)->Void={canvas.font($0,size:$1,weight:$2,italic:$3,serif:$4)}
        let word:@convention(block) (Int,String)->Void={canvas.name($0,$1)}
        let measure:@convention(block) (Int,Double,String)->Double={canvas.measure($0,$1,$2)}
        let close:@convention(block) (Int,Int,Int,Int,Int,Int,Double,Double)->Void={canvas.close([$0,$1,$2,$3,$4],$5,$6,$7)}
        let trim:@convention(block) (Int,Double)->Void={canvas.trim($0,$1)}
        let read:@convention(block) (String)->Any?={CollectionFiles.text($0)}
        let after:@convention(block) (Int,Double)->Void={ [weak self] id,wait in
            let ring:@Sendable (MapEngine)->Void={ _=$0.code?.invokeMethod("ring",withArguments:[id]) }
            if wait<=0 {self?.add(ring)} else {DispatchQueue.global().asyncAfter(deadline:.now()+wait/1000) { [weak self] in self?.add(ring) }}
        }
        let redraw:@convention(block) ()->Void={ [weak self] in self?.gate.withLock {self?.stale=true} }
        let post:@convention(block) (String)->Void={ [weak self] text in
            guard let self else {return}
            do {
                let message=try JSONDecoder().decode(MapMessage.self,from:Data(text.utf8))
                let wanted=(message.panel?.pictures ?? [])+(message.card?.pictures ?? [])
                self.hear(message,Dictionary(wanted.compactMap { id in canvas.image(id).map { (id,$0) } },uniquingKeysWith:{ a,_ in a }))
            }catch {NSLog("Maps: %@",String(describing:error))}
        }
        let pixels:@convention(block) (Int,Int,Int,Int,Int)->[Int]={canvas.pixels($0,$1,$2,$3,$4)}
        set("pixels",pixels)
        let photo:@convention(block) (Int,String)->[Int]?={canvas.photo($0,$1)}
        set("photo",photo)
        let log:@convention(block) (String)->Void={NSLog("Maps: %@",$0)}
        let ship:@convention(block) (Int)->Void={ [weak self] in self?.kept=canvas.image($0) }
        set("keep",ship)
        func bytes(_ value:JSValue)->Data? {
            let context=js.jsGlobalContextRef,at=value.jsValueRef
            guard value.isObject,let from=JSObjectGetTypedArrayBytesPtr(context,at,nil) else {return nil}
            return Data(bytes:from,count:JSObjectGetTypedArrayByteLength(context,at,nil))
        }
        let mesh:@convention(block) (String,JSValue,JSValue)->Void={ [weak self] name,points,index in
            self?.parts.meshes[name]=bytes(points).map { .init(points:$0,index:bytes(index)) }
        }
        let creature=CreatureKit()
        let skin:@convention(block) (JSValue,Int,Int)->JSValue?={ [unowned js] chains,fine,soft in
            guard let data=bytes(chains) else {return nil}
            let made=creature.skin(data,fine,soft),size=made.count*4
            guard let room=malloc(max(4,size)) else {return nil}
            made.withUnsafeBytes { room.copyMemory(from:$0.baseAddress ?? UnsafeRawPointer(room),byteCount:size) }
            return JSValue(jsValueRef:JSObjectMakeArrayBufferWithBytesNoCopy(js.jsGlobalContextRef,room,size,{ bytes,_ in free(bytes) },nil,nil),in:js)
        }
        let dress:@convention(block) (String,JSValue,JSValue,Int,Int)->Void={ name,colours,hard,first,coat in
            guard let colours=bytes(colours) else {return}
            creature.dress(name,colours,bytes(hard) ?? Data(),first,coat)
        }
        let meet:@convention(block) (String,String,String)->Void={ [weak self] name,a,b in self?.parts.meshes[name]=creature.meet([a,b]) }
        let flesh:@convention(block) (String,String,JSValue)->Void={ [weak self] name,file,ways in
            guard let data=CollectionFiles.data(file),let ways=bytes(ways) else {return}
            self?.parts.meshes[name]=CreatureKit.flesh(data,ways)
        }
        set("skin",skin);set("dress",dress);set("meet",meet);set("flesh",flesh)
        let paint:@convention(block) (String,Int)->Void={ [weak self] name,id in self?.parts.pictures[name]=canvas.image(id) }
        let raw:@convention(block) (String)->JSValue?={ [unowned js] file in
            guard let data=CollectionFiles.data(file),let room=malloc(max(1,data.count)) else {return nil}
            data.copyBytes(to:room.assumingMemoryBound(to:UInt8.self),count:data.count)
            let made=JSObjectMakeArrayBufferWithBytesNoCopy(js.jsGlobalContextRef,room,data.count,{ bytes,_ in free(bytes) },nil,nil)
            return JSValue(jsValueRef:made,in:js)
        }
        let solid:@convention(block) (Int,JSValue,JSValue,JSValue,JSValue,JSValue)->Void={ [weak self] id,points,normals,colours,places,index in
            guard let points=bytes(points) else {return}
            self?.luna.add(id,points,bytes(normals),bytes(colours),bytes(places),bytes(index))
        }
        let forget:@convention(block) (Int)->Void={ [weak self] in self?.luna.forget($0) }
        let scene:@convention(block) (JSValue,Int)->Void={ [weak self] list,count in
            guard let data=bytes(list) else {return}
            self?.luna.numbers=data.withUnsafeBytes { Array($0.bindMemory(to:Float.self).prefix(count)) }
        }
        let picture:@convention(block) (Int,String)->Void={ [weak self] id,file in
            DispatchQueue.global(qos:.userInitiated).async {
                let made=MoonStock.texture(file)
                self?.add {
                    $0.luna.pictures[id]=made
                    _=$0.code?.invokeMethod("arrived",withArguments:[id])
                }
            }
        }
        // Heights of the Earth in steps of 32 metres, 1800 by 900.
        let heights:@convention(block) ()->JSValue?={ [unowned js] in
            guard let g=Elevation.globe,g.grid.nx==3600,g.grid.ny==1800,let room=malloc(1800*900) else {return nil}
            let out=room.assumingMemoryBound(to:UInt8.self)
            for y in 0..<900 {
                for x in 0..<1800 {
                    let k=2*(y*3600+x)
                    out[y*1800+x]=UInt8((Int(g.levels[k])+Int(g.levels[k+1])+Int(g.levels[k+3600])+Int(g.levels[k+3601]))/4/257)
                }
            }
            return JSValue(jsValueRef:JSObjectMakeArrayBufferWithBytesNoCopy(js.jsGlobalContextRef,room,1800*900,{ bytes,_ in free(bytes) },nil,nil),in:js)
        }
        let tiles:@convention(block) (String)->Void={ text in
            guard let wanted=try? JSONDecoder().decode([GlobeRelief.Wanted].self,from:Data(text.utf8)) else {return}
            Task { @MainActor in GlobeRelief.shared.request(wanted) }
        }
        let print:@convention(block) (Int,Int)->Void={ [weak self] number,id in self?.luna.pictures[number]=canvas.image(id).flatMap(MoonStock.texture) }
        let unprint:@convention(block) (Int)->Void={ [weak self] in self?.luna.pictures[$0]=nil }
        set("heights",heights);set("tiles",tiles);set("print",print);set("unprint",unprint)
        set("bytes",raw);set("solid",solid);set("forget",forget);set("scene",scene);set("picture",picture)
        set("mesh",mesh);set("paint",paint)
        set("buffer",keep);set("run",run);set("shape",shape);set("font",font);set("word",word);set("measure",measure);set("close",close);set("trim",trim)
        set("read",read);set("after",after);set("redraw",redraw);set("post",post);set("log",log)
        js.setObject(native,forKeyedSubscript:"native" as NSString)
        js.evaluateScript(source)
        code=js.evaluateScript("atlas")
    }
}
