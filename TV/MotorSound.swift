import AVFoundation
import JavaScriptCore
import Observation
import os

/// The engine, sails or oars of a model on its stand. src/tv/motors.js works out short loops, as the website does, and motor() in src/motorSound.js is ported here.
@MainActor @Observable
final class MotorSound {
    static let shared=MotorSound()
    /// How the loops of a vehicle are played.
    struct Plan:Decodable,Sendable {
        struct Loop:Decodable,Sendable {let copies:Int;let idle,run,slow,fast:Double}
        struct Horn:Decodable,Sendable {let tones:[Double];let long:Double}
        /// How slowly it gets going.
        let lag:Double
        let tank:Bool
        let horn:Horn?
        let loops:[Loop]
    }
    /// The id of the vehicle that is heard.
    private(set) var running:String?
    @ObservationIgnored private var engine:AVAudioEngine?
    @ObservationIgnored private var player:LoopPlayer?
    @ObservationIgnored private var work:Task<Void,Never>?
    @ObservationIgnored private let maker=MotorMaker()

    /// Starts the vehicle, lets it idle for a moment and gets under way.
    func start(_ id:String,_ drive:ShipData.Drive) {
        silence()
        running=id
        // Whoever starts an engine wants to hear it.
        if !GunSound.shared.on {GunSound.shared.toggle()}
        work=Task {
            guard let (plan,samples)=await maker.make(drive.order,id),!Task.isCancelled,let player=play(plan,samples) else {if !Task.isCancelled {running=nil};return}
            await run(plan,player)
        }
    }
    /// Runs down slowly.
    func stop() {running=nil}
    /// Is cut off, because its page is left.
    func silence() {
        work?.cancel();work=nil;running=nil
        engine?.stop();engine=nil;player=nil
    }

    private func play(_ plan:Plan,_ samples:[[Float]])->LoopPlayer? {
        let engine=AVAudioEngine(),rate=engine.outputNode.outputFormat(forBus:0).sampleRate
        guard rate>0,let format=AVAudioFormat(standardFormatWithSampleRate:rate,channels:1) else {return nil}
        let player=LoopPlayer(plan,samples,rate:rate),node=player.node(format)
        engine.attach(node);engine.connect(node,to:engine.mainMixerNode,format:format)
        engine.mainMixerNode.outputVolume=0.7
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
private final class MotorMaker: @unchecked Sendable {
    private let queue=DispatchQueue(label:"Motor",qos:.userInitiated)
    // Only for the queue.
    private var code:JSValue?

    func make(_ drive:String,_ name:String) async->(MotorSound.Plan,[[Float]])? {
        await withCheckedContinuation { done in
            queue.async { [self] in done.resume(returning:autoreleasepool {work(drive,name)}) }
        }
    }
    private func work(_ drive:String,_ name:String)->(MotorSound.Plan,[[Float]])? {
        if code==nil {
            let js=JSContext()
            js?.exceptionHandler={ _,error in NSLog("Motor: %@",error?.toString() ?? "") }
            js?.evaluateScript(CollectionFiles.text("motors.js") ?? "")
            code=js?.evaluateScript("motors")
        }
        guard let word=try? JSONEncoder().encode(name),let said=code?.invokeMethod("motor",withArguments:["{\"drive\":\(drive),\"name\":\(String(decoding:word,as:UTF8.self))}"]),said.isString,
              let plan=try? JSONDecoder().decode(MotorSound.Plan.self,from:Data(said.toString().utf8)) else {return nil}
        let samples=plan.loops.indices.map { i->[Float] in
            guard let value=code?.invokeMethod("samples",withArguments:[i]),let js=value.context?.jsGlobalContextRef,let list=JSValueToObject(js,value.jsValueRef,nil),
                  let bytes=JSObjectGetTypedArrayBytesPtr(js,list,nil) else {return []}
            return [Float](UnsafeRawBufferPointer(start:bytes,count:JSObjectGetTypedArrayByteLength(js,list,nil)).bindMemory(to:Float.self))
        }
        return samples.allSatisfy { !$0.isEmpty } ? (plan,samples):nil
    }
}

/// Mixes the loops while the sound is played. It is called by the audio thread, so nothing in it waits.
private final class LoopPlayer: @unchecked Sendable {
    /// What the loops were worked out for.
    private static let made=32000.0
    private struct Voice {let loop:Int;let off:Double;var at:Double}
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
        horn=plan.horn.map { Self.horn($0,rate) } ?? []
        // Several engines never run at quite the same speed.
        for (i,l) in plan.loops.enumerated() {
            for _ in 0..<l.copies {voices.append(Voice(loop:i,off:l.copies>1 ? .random(in:0.992...1.008):1,at:.random(in:0..<Double(samples[i].count))))}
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
    private func render(_ out:UnsafeMutablePointer<Float>,_ count:Int) {
        // Keeps the last values when they are being written just now.
        _ = wanted.withLockIfAvailableUnchecked { list in for i in goal.indices {goal[i]=list[i]} }
        for i in 0..<count {out[i]=i+blown<horn.count ? horn[i+blown]:0}
        blown=min(horn.count,blown+count)
        for v in voices.indices {
            var (loud,fast)=now[voices[v].loop],at=voices[v].at
            let (wantLoud,wantFast)=goal[voices[v].loop],pace=step*voices[v].off
            samples[voices[v].loop].withUnsafeBufferPointer { data in
                let length=Double(data.count)
                for i in 0..<count {
                    loud+=(wantLoud-loud)*soft;fast+=(wantFast-fast)*soft
                    let k=Int(at),part=Float(at-Double(k)),a=data[k],b=data[k+1<data.count ? k+1:0]
                    out[i]+=(a+(b-a)*part)*loud
                    at+=pace*Double(fast)
                    if at>=length {at-=length}
                }
            }
            voices[v].at=at
        }
        // All copies of a loop share its loudness, which moves on once.
        let far=Float(1-pow(1-Double(soft),Double(count)))
        for i in now.indices {now[i].0+=(goal[i].0-now[i].0)*far;now[i].1+=(goal[i].1-now[i].1)*far}
        for i in 0..<count where abs(out[i])>0.6 {out[i]=(out[i]<0 ? -1:1)*(0.6+0.38*tanh((abs(out[i])-0.6)/0.38))}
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
