import AVFoundation
import JavaScriptCore
import Observation
import QuartzCore
import os

/// The engine, sails or oars of a model on its stand. src/tv/motors.js works out short loops, as the website does, and motor() in src/motorSound.js is ported here.
@MainActor @Observable
final class MotorSound {
    static let shared=MotorSound()
    /// How the loops of a vehicle are played.
    struct Plan:Decodable,Sendable {
        struct Loop:Decodable,Sendable {let copies:Int;let idle,run,slow,fast:Double}
        struct Horn:Decodable,Sendable {let tones:[Double];let long:Double;let real:Bool}
        /// How slowly it gets going.
        let lag:Double
        let tank:Bool
        let horn:Horn?
        let loops:[Loop]
        /// The recorded horn, at 32 kHz. Without it the tones are heard.
        var blast:[Float]?
    }
    /// The id of the vehicle that is heard.
    private(set) var running:String?
    @ObservationIgnored private var engine:AVAudioEngine?
    @ObservationIgnored private var player:LoopPlayer?
    @ObservationIgnored private var work:Task<Void,Never>?

    /// Starts the vehicle, lets it idle for a moment and gets under way.
    func start(_ id:String,_ drive:ShipData.Drive) {
        silence()
        running=id
        // Whoever starts an engine wants to hear it.
        if !GunSound.shared.on {GunSound.shared.toggle()}
        work=Task {
            guard let (plan,samples)=await MotorMaker.shared.make(drive.order,id),!Task.isCancelled,running==id,let player=play(plan,samples) else {if !Task.isCancelled {running=nil};return}
            await run(plan,player)
        }
    }
    /// Runs down slowly.
    func stop() {running=nil}
    /// Is cut off, because its page is left.
    func silence() {
        work?.cancel();work=nil;running=nil
        if let old=engine {
            let fade=EffectGain()
            fade.move(from:old.mainMixerNode.outputVolume,to:0,steps:6,apply:{old.mainMixerNode.outputVolume=$0}) {old.stop()}
        }
        engine=nil;player=nil
    }

    private func play(_ plan:Plan,_ samples:[[Float]])->LoopPlayer? {
        let engine=AVAudioEngine(),rate=engine.outputNode.outputFormat(forBus:0).sampleRate
        guard rate>0,let format=AVAudioFormat(standardFormatWithSampleRate:rate,channels:1) else {return nil}
        let player=LoopPlayer(plan,samples,rate:rate),node=player.node(format)
        engine.attach(node);engine.connect(node,to:engine.mainMixerNode,format:format)
        engine.mainMixerNode.outputVolume=0.62
        do {try engine.start()} catch {NSLog("Motor: %@",String(describing:error));return nil}
        self.engine=engine;self.player=player
        return player
    }
    /// speed: 0 stopped, 1 idling, 2 under way. The sound follows it step by step.
    private func run(_ plan:Plan,_ player:LoopPlayer) async {
        var speed=0.0,since=0.0,drift=0.0,still=0
        let step=0.06,lag=plan.lag
        func mix(_ a:Double,_ b:Double,_ k:Double)->Double {a+(b-a)*k}
        while !Task.isCancelled,still<5 {
            let want=running==nil ? 0.0:2
            since+=step
            if want<2 || speed<1 || since>=1.1+lag*0.9 {
                speed+=min(step/(speed<1 ? lag*0.8:lag*1.5),max(-step/(lag*(speed>1 ? 0.9:0.7)),want-speed))
            }
            drift+=(sin(since*0.7)*0.5+sin(since*1.9+1)*0.5-drift)*0.05
            let go=min(1,max(0,speed-1))*(plan.tank ? 1-0.16*(drift+1)*0.5:1-0.012*drift),k=min(1,max(0,(go-0.12)/0.4)),turn=min(1,speed)
            player.set(plan.loops.map { l in
                let both=l.idle>0 && l.run>0,crank=l.idle>0 && speed<1 && !both ? max(0.25,turn):1
                let loud=both ? mix(l.idle,l.run,go):l.idle>0 ? l.idle*cos(k*Double.pi/2):l.run*(l.slow<0.4 ? go.squareRoot():sin(k*Double.pi/2))
                return (Float(loud*min(1,turn*1.4)),Float(mix(l.slow,l.fast,go)*crank))
            })
            still=want==0 && speed<=0 ? still+1:0
            try? await Task.sleep(for:.seconds(step))
        }
        if !Task.isCancelled {silence()}
    }
}

/// Works out the loops on a queue of its own.
final class MotorMaker: @unchecked Sendable {
    static let shared=MotorMaker()
    private let queue=DispatchQueue(label:"Motor",qos:.userInitiated)
    // Only for the queue.
    private var code:JSValue?
    private var asked:Set<String>=[]

    /// passing: one loop does for what comes by in a battle, under way and far off.
    func make(_ drive:String,_ name:String,passing:Bool=false) async->(MotorSound.Plan,[[Float]])? {
        await withCheckedContinuation { done in
            queue.async { [self] in done.resume(returning:autoreleasepool {work(drive,name,passing)}) }
        }
    }
    /// Short illustrative sounds use the same serial JS context and sample format as the motors.
    func effect(_ kind:String,_ id:String) async->[Float] {
        await withCheckedContinuation { done in
            queue.async { [self] in
                done.resume(returning:autoreleasepool {load("foley");return samples(script()?.invokeMethod("modelFoley",withArguments:[kind,id]))})
            }
        }
    }
    func discharge(_ profile:String,_ seed:Int) async->[Float] {
        await withCheckedContinuation { done in
            queue.async { [self] in
                done.resume(returning:autoreleasepool {load("guns");return samples(script()?.invokeMethod("discharge",withArguments:[profile,seed]))})
            }
        }
    }
    /// The recorded sea as a loop, or nothing.
    func sea() async->[Float] {
        await withCheckedContinuation { done in
            queue.async { [self] in
                done.resume(returning:autoreleasepool {load("sea");return samples(script()?.invokeMethod("sea",withArguments:[]))})
            }
        }
    }
    /// A recorded rocket that leaves its rail, or nothing.
    func rocket(_ seed:Int) async->[Float] {
        await withCheckedContinuation { done in
            queue.async { [self] in
                done.resume(returning:autoreleasepool {load("guns");return samples(script()?.invokeMethod("rocket",withArguments:[seed]))})
            }
        }
    }
    /// The small arms of a year, near and far.
    func rattle(_ year:Int,_ seed:Int) async->[Float] {
        await withCheckedContinuation { done in
            queue.async { [self] in
                done.resume(returning:autoreleasepool {load("guns");return samples(script()?.invokeMethod("rattle",withArguments:[year,seed]))})
            }
        }
    }
    /// Gives the script the recordings that a sound needs, each once. One that cannot be read stays calculated.
    private func load(_ kind:String,_ drive:String="") {
        guard let script=script(),let context=script.context,let js=context.jsGlobalContextRef,
              let names=script.invokeMethod("wants",withArguments:[kind,drive])?.toArray() as? [String] else {return}
        for name in names where asked.insert(name).inserted {
            guard let sound=Self.recording(name),let list=JSObjectMakeTypedArray(js,kJSTypedArrayTypeFloat32Array,sound.count,nil),
                  let bytes=JSObjectGetTypedArrayBytesPtr(js,list,nil),let value=JSValue(jsValueRef:list,in:context) else {NSLog("Motor: no recording %@",name);continue}
            sound.withUnsafeBytes { bytes.copyMemory(from:$0.baseAddress!,byteCount:$0.count) }
            script.invokeMethod("take",withArguments:[name,value])
        }
    }
    private static func recording(_ name:String)->[Float]? {
        guard let file=try? AVAudioFile(forReading:CollectionFiles.url("sounds/"+name+".mp3")),file.length>0,file.processingFormat.sampleRate==32000,
              let buffer=AVAudioPCMBuffer(pcmFormat:file.processingFormat,frameCapacity:AVAudioFrameCount(file.length)),
              (try? file.read(into:buffer)) != nil,buffer.frameLength>0,let data=buffer.floatChannelData?[0] else {return nil}
        return [Float](UnsafeBufferPointer(start:data,count:Int(buffer.frameLength)))
    }
    private func script()->JSValue? {
        if code==nil {
            let js=JSContext()
            js?.exceptionHandler={ _,error in NSLog("Motor: %@",error?.toString() ?? "") }
            js?.evaluateScript(CollectionFiles.text("motors.js") ?? "")
            code=js?.evaluateScript("motors")
        }
        return code
    }
    private func samples(_ value:JSValue?)->[Float] {
        guard let value,let js=value.context?.jsGlobalContextRef,let list=JSValueToObject(js,value.jsValueRef,nil) else {return []}
        let count=JSObjectGetTypedArrayByteLength(js,list,nil)
        guard count>0,let bytes=JSObjectGetTypedArrayBytesPtr(js,list,nil) else {return []}
        return [Float](UnsafeRawBufferPointer(start:bytes,count:count).bindMemory(to:Float.self))
    }
    private func work(_ drive:String,_ name:String,_ passing:Bool)->(MotorSound.Plan,[[Float]])? {
        load("motor",drive)
        guard let word=try? JSONEncoder().encode(name),let said=script()?.invokeMethod("motor",withArguments:["{\"drive\":\(drive),\"name\":\(String(decoding:word,as:UTF8.self)),\"passing\":\(passing)}"]),said.isString,
              var plan=try? JSONDecoder().decode(MotorSound.Plan.self,from:Data(said.toString().utf8)) else {return nil}
        let samples=plan.loops.indices.map { i in self.samples(code?.invokeMethod("samples",withArguments:[i])) }
        if plan.horn?.real==true {plan.blast=self.samples(code?.invokeMethod("hornSamples",withArguments:[]))}
        return samples.allSatisfy { !$0.isEmpty } ? (plan,samples):nil
    }
}

/// One requested preview at a time. This does not change the user's persistent battle sound setting.
@MainActor @Observable
final class ModelSound {
    static let shared=ModelSound()
    private(set) var current:String?
    @ObservationIgnored private var request:Task<Void,Never>?
    @ObservationIgnored private var engine:AVAudioEngine?

    func toggle(_ kind:String,_ id:String) {
        let key=kind+":"+id,was=current
        stop()
        guard key != was else {return}
        current=key
        request=Task {
            let samples=await MotorMaker.shared.effect(kind,id)
            guard !Task.isCancelled else {return}
            guard !samples.isEmpty,let format=AVAudioFormat(standardFormatWithSampleRate:32000,channels:1),
                  let buffer=AVAudioPCMBuffer(pcmFormat:format,frameCapacity:AVAudioFrameCount(samples.count)),
                  let out=buffer.floatChannelData?[0] else {stop();return}
            samples.withUnsafeBufferPointer { out.update(from:$0.baseAddress!,count:$0.count) }
            buffer.frameLength=buffer.frameCapacity
            let made=AVAudioEngine(),player=AVAudioPlayerNode()
            made.attach(player);made.connect(player,to:made.mainMixerNode,format:format)
            made.mainMixerNode.outputVolume=0.64
            do {try made.start()} catch {stop();return}
            engine=made
            let token=ObjectIdentifier(made)
            player.scheduleBuffer(buffer,completionCallbackType:.dataPlayedBack) { _ in
                Task { @MainActor in
                    guard let engine=ModelSound.shared.engine,ObjectIdentifier(engine)==token else {return}
                    ModelSound.shared.stop()
                }
            }
            player.play()
        }
    }

    func stop() {
        current=nil;request?.cancel();request=nil
        if let old=engine {
            EffectGain().move(from:old.mainMixerNode.outputVolume,to:0,steps:5,apply:{old.mainMixerNode.outputVolume=$0}) {old.stop()}
        }
        engine=nil
    }
}

/// A continuous knee keeps one loud transient from changing the level of an entire block.
private func softPeak(_ x:Float)->Float {
    let edge:Float=0.65
    guard abs(x)>edge else {return x}
    return (x<0 ? -1:1)*(edge+0.33*tanh((abs(x)-edge)/0.33))
}

/// Mixes the loops while the sound is played. It is called by the audio thread, so nothing in it waits.
private final class LoopPlayer: @unchecked Sendable {
    /// What the loops were worked out for.
    private static let made=32000.0
    private struct Voice {let loop:Int;let off:Double;let gain:Float;var at:Double}
    private let samples:[[Float]],horn:[Float]
    private let step:Double,soft:Float
    private let wanted:OSAllocatedUnfairLock<[(Float,Float)]>
    // Only for the audio thread.
    private var voices:[Voice]=[],now:[(Float,Float)],goal:[(Float,Float)],blown=0

    init(_ plan:MotorSound.Plan,_ samples:[[Float]],rate:Double) {
        self.samples=samples
        step=Self.made/rate;soft=Float(1-exp(-1/(0.05*rate)))
        let quiet=[(Float,Float)](repeating:(0,0.25),count:samples.count)
        now=quiet;goal=quiet;wanted=OSAllocatedUnfairLock(uncheckedState:quiet)
        horn=plan.blast.map { Self.stretched($0,Self.made/rate) } ?? plan.horn.map { Self.horn($0,rate) } ?? []
        // Several engines never run at quite the same speed.
        for (i,l) in plan.loops.enumerated() {
            let gain=1/sqrt(Float(max(1,l.copies)))
            for _ in 0..<l.copies {
                voices.append(Voice(loop:i,off:l.copies>1 ? .random(in:0.992...1.008):1,gain:gain,at:.random(in:0..<Double(samples[i].count))))
            }
        }
    }
    /// How loud and how fast each loop is played from now on.
    func set(_ list:[(Float,Float)]) {wanted.withLockUnchecked { $0=list }}

    func node(_ format:AVAudioFormat)->AVAudioSourceNode {
        AVAudioSourceNode(format:format) { [self] _,_,count,list in
            guard let out=UnsafeMutableAudioBufferListPointer(list).first?.mData?.assumingMemoryBound(to:Float.self) else {return noErr}
            render(out,Int(count))
            return noErr
        }
    }
    func render(_ out:UnsafeMutablePointer<Float>,_ count:Int) {
        // Keeps the last values when they are being written just now.
        _ = wanted.withLockIfAvailableUnchecked { list in for i in goal.indices {goal[i]=list[i]} }
        for i in 0..<count {out[i]=i+blown<horn.count ? horn[i+blown]:0}
        blown=min(horn.count,blown+count)
        for v in voices.indices {
            var (loud,fast)=now[voices[v].loop],at=voices[v].at
            let (wantLoud,wantFast)=goal[voices[v].loop],pace=step*voices[v].off,gain=voices[v].gain
            samples[voices[v].loop].withUnsafeBufferPointer { data in
                let length=Double(data.count)
                for i in 0..<count {
                    loud+=(wantLoud-loud)*soft;fast+=(wantFast-fast)*soft
                    let k=Int(at),part=Float(at-Double(k)),a=data[k],b=data[k+1<data.count ? k+1:0]
                    out[i]+=(a+(b-a)*part)*loud*gain
                    at+=pace*Double(fast)
                    if at>=length {at-=length}
                }
            }
            voices[v].at=at
        }
        // All copies of a loop share its loudness, which moves on once.
        let far=Float(1-pow(1-Double(soft),Double(count)))
        for i in now.indices {now[i].0+=(goal[i].0-now[i].0)*far;now[i].1+=(goal[i].1-now[i].1)*far}
        for i in 0..<count {out[i]=softPeak(out[i])}
    }
    /// The recording at the rate of the loudspeaker.
    private static func stretched(_ sound:[Float],_ step:Double)->[Float] {
        (0..<Int(Double(max(1,sound.count)-1)/step)).map { i in
            let at=Double(i)*step,k=Int(at),part=Float(at-Double(k))
            return sound[k]+(sound[k+1]-sound[k])*part
        }
    }
    /// The whistle or horn of a steamer, which rises to its tone and dies away.
    private static func horn(_ h:MotorSound.Plan.Horn,_ rate:Double)->[Float] {
        var turns=[Double](repeating:0,count:h.tones.count)
        return (0..<Int((h.long+0.6)*rate)).map { i in
            let t=Double(i)/rate,rise=0.94*pow(1/0.94,min(1,t/0.18))
            let loud=t<0.16 ? t/0.16:t<h.long ? 1:pow(0.002,(t-h.long)/0.5)
            var sum=0.0
            for (n,f) in h.tones.enumerated() {
                turns[n]+=2*Double.pi*f*rise/rate
                for (part,level) in [(1.0,0.5),(2,0.34),(3,0.2),(4,0.1),(5,0.05)] {sum+=sin(turns[n]*part)*level}
            }
            return Float(sum*0.3/Double(h.tones.count)*loud)
        }
    }
}

/// The engines, sails and oars of what is nearest to the ear in a battle: one aircraft, one ship and one tank at a time. Port of engine() in src/battleSound.js.
@MainActor
final class PassingSound {
    static let shared=PassingSound()
    enum Slot:String,Decodable,CaseIterable {case air,land,sea}
    /// What comes by: its name, the order for src/tv/motors.js, how far it is in metres, from which side, and above 1 while it comes closer.
    struct Near {let id,drive:String;var far:Double;var pan=0.0,tune=1.0}
    private struct Passing {let id:String;let player:LoopPlayer;let plan:MotorSound.Plan;let since:Double}
    private var passing:[Slot:Passing] = [:]
    /// The loops of the last vehicles. nil while they are being made, or where there are none.
    private var made:[String:(plan:MotorSound.Plan,samples:[[Float]])?] = [:]
    private var order:[String]=[]
    private var engine:AVAudioEngine?
    private let mixer=PassingMixer()
    private var active=false
    #if DEBUG
    private var told=0.0
    #endif

    /// Called about eight times a second while the battle plays, with nothing for a slot where nothing is near.
    func hear(_ near:[Slot:Near]) {
        guard GunSound.shared.on else {return stop()}
        guard !near.isEmpty || active,start() else {return}
        let now=CACurrentMediaTime()
        for (i,slot) in Slot.allCases.enumerated() {
            let next=near[slot],was=passing[slot]
            if let next,let was,was.id==next.id {place(i,was,next,now);continue}
            // It changes at most every second and a half.
            if next != nil,let was,now-was.since<1.5 {mixer.move(i,0);continue}
            guard let next else {passing[slot]=nil;mixer.set(i,nil);continue}
            guard let kept=made[next.id] else {mixer.move(i,0);make(next);continue}
            guard let kept else {mixer.move(i,0);continue}
            let new=Passing(id:next.id,player:LoopPlayer(kept.plan,kept.samples,rate:mixer.rate),plan:kept.plan,since:now)
            passing[slot]=new
            mixer.set(i,new.player);place(i,new,next,now)
        }
        #if DEBUG
        if now-told>2,UserDefaults.standard.bool(forKey:"tellSounds") {
            told=now
            NSLog("Passing: %@, peak %.3f",Slot.allCases.map { s in passing[s].map { "\(s) \($0.id) \(Int(near[s]?.far ?? 0)) m" } ?? "\(s) none" }.joined(separator:", "),mixer.peak())
        }
        #endif
    }
    func stop() {
        guard active else {return}
        active=false;passing = [:]
        for i in Slot.allCases.indices {mixer.set(i,nil)}
        engine?.pause()
    }
    private func place(_ i:Int,_ p:Passing,_ near:Near,_ now:Double) {
        let drift=sin(now*0.7)*0.5+sin(now*1.9+1)*0.5,go=p.plan.tank ? 1-0.16*(drift+1)*0.5:1-0.012*drift
        p.player.set(p.plan.loops.map { l in (Float(l.run*(l.slow<0.4 ? go.squareRoot():1)),Float((l.slow+(l.fast-l.slow)*go)*near.tune)) })
        mixer.move(i,Float(1/(1+pow(near.far/130,1.25))),cut:Float(max(300,16000/(1+near.far/220))),pan:Float(min(0.8,max(-0.8,near.pan))))
    }
    private func make(_ near:Near) {
        made[near.id] = .some(nil);order.append(near.id)
        if order.count>12 {made[order.removeFirst()]=nil}
        Task {
            let done=await MotorMaker.shared.make(near.drive,near.id,passing:true)
            if order.contains(near.id),let done,!done.0.loops.isEmpty {made[near.id]=(done.0,done.1)}
        }
    }
    private func start()->Bool {
        if engine==nil {
            let engine=AVAudioEngine(),rate=engine.outputNode.outputFormat(forBus:0).sampleRate
            guard rate>0,let format=AVAudioFormat(standardFormatWithSampleRate:rate,channels:2) else {return false}
            mixer.rate=rate
            let node=mixer.node(format)
            engine.attach(node);engine.connect(node,to:engine.mainMixerNode,format:format)
            engine.mainMixerNode.outputVolume=0.62
            self.engine=engine
        }
        if engine?.isRunning != true {do {try engine?.start()} catch {NSLog("Passing: %@",String(describing:error));return false}}
        active=true
        return true
    }
}

/// Mixes the three places of PassingSound: each fades, gets duller and moves from side to side. A new vehicle begins once the old one has faded.
private final class PassingMixer: @unchecked Sendable {
    private struct Place {var player:LoopPlayer?;var loud:Float=0,cut:Float=16000,pan:Float=0}
    private struct Sound {var player:LoopPlayer?;var loud:Float=0,cut:Float=16000,pan:Float=0,a:Float=0,b:Float=0}
    private static let most=4096
    /// Set before the sound starts.
    var rate=48000.0
    private let wanted=OSAllocatedUnfairLock(uncheckedState:[Place](repeating:Place(),count:3))
    private let loudest=OSAllocatedUnfairLock(uncheckedState:Float(0))
    // Players are let go here, not by the audio thread.
    private var kept:[LoopPlayer]=[]
    // Only for the audio thread.
    private var goal=[Place](repeating:Place(),count:3),now=[Sound](repeating:Sound(),count:3)
    private let part=UnsafeMutablePointer<Float>.allocate(capacity:most)

    deinit {part.deallocate()}
    func set(_ i:Int,_ player:LoopPlayer?) {
        if let player {kept.append(player);if kept.count>12 {kept.removeFirst()}}
        wanted.withLockUnchecked { $0[i].player=player;if player==nil {$0[i].loud=0} }
    }
    func move(_ i:Int,_ loud:Float,cut:Float?=nil,pan:Float?=nil) {
        wanted.withLockUnchecked { $0[i].loud=loud;if let cut {$0[i].cut=cut};if let pan {$0[i].pan=pan} }
    }
    /// The loudest moment since the last call.
    func peak()->Float {loudest.withLockUnchecked { let p=$0;$0=0;return p }}

    func node(_ format:AVAudioFormat)->AVAudioSourceNode {
        AVAudioSourceNode(format:format) { [self] _,_,count,list in
            let out=UnsafeMutableAudioBufferListPointer(list)
            guard out.count>1,let left=out[0].mData?.assumingMemoryBound(to:Float.self),let right=out[1].mData?.assumingMemoryBound(to:Float.self) else {return noErr}
            var from=0
            while from<Int(count) {
                let n=min(Self.most,Int(count)-from)
                render(left+from,right+from,n)
                from+=n
            }
            return noErr
        }
    }
    private func render(_ left:UnsafeMutablePointer<Float>,_ right:UnsafeMutablePointer<Float>,_ count:Int) {
        _ = wanted.withLockIfAvailableUnchecked { list in for i in goal.indices {goal[i]=list[i]} }
        left.update(repeating:0,count:count);right.update(repeating:0,count:count)
        let slow=Float(1-exp(-1/(0.12*rate))),quick=Float(1-exp(-1/(0.05*rate)))
        for i in now.indices {
            var s=now[i]
            let g=goal[i],changes=s.player !== g.player
            if changes,s.player==nil || s.loud<0.002 {
                s=Sound(player:g.player,cut:g.cut,pan:g.pan)
            }
            guard let player=s.player else {now[i]=s;continue}
            player.render(part,count)
            let leaves=s.player !== g.player,want=leaves ? 0:g.loud,pace=leaves ? quick:slow
            // Two gentle filters stand for the one of the browser. Edge and side move once for each piece.
            let far=1-pow(1-slow,Float(count)),before=(s.pan+1)*Float.pi/4
            s.cut+=(g.cut-s.cut)*far;s.pan+=(g.pan-s.pan)*far
            let k=1-exp(-2*Float.pi*min(s.cut*1.3,Float(rate)*0.45)/Float(rate)),turn=(s.pan+1)*Float.pi/4
            var l=cos(before),r=sin(before)
            let dl=(cos(turn)-l)/Float(count),dr=(sin(turn)-r)/Float(count)
            for n in 0..<count {
                s.loud+=(want-s.loud)*pace
                s.a+=(part[n]-s.a)*k;s.b+=(s.a-s.b)*k
                left[n]+=s.b*s.loud*l;right[n]+=s.b*s.loud*r
                l+=dl;r+=dr
            }
            now[i]=s
        }
        var top:Float=0
        for n in 0..<count {top=max(top,abs(left[n]),abs(right[n]))}
        if top>0.65 {for n in 0..<count {left[n]=softPeak(left[n]);right[n]=softPeak(right[n])}}
        _ = loudest.withLockIfAvailableUnchecked { $0=max($0,top) }
    }
}
