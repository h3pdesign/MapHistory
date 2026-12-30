import AVFoundation
import Observation
import QuartzCore

/// Short control ramps run off the render thread. A replacement cancels the previous completion.
@MainActor final class EffectGain {
    private var task:Task<Void,Never>?
    func move(from:Float,to:Float,steps:Int=10,apply:@escaping @MainActor (Float)->Void,done:@escaping @MainActor ()->Void={}) {
        task?.cancel()
        task=Task {
            for i in 1...steps {
                guard !Task.isCancelled else {return}
                let u=Float(i)/Float(steps)
                apply(from+(to-from)*u*u*(3-2*u))
                try? await Task.sleep(for:.milliseconds(8))
            }
            if !Task.isCancelled {done()}
        }
    }
}

/// The guns of a battle, with wind and water at sea, made in the app. Port of src/gunSound.js and src/battleSound.js.
/// The shots are made once for each calibre and distance, and then played.
@MainActor @Observable
final class GunSound {
    static let shared=GunSound()
    /// What a ship lets hear. The calibre is in metres, the shots come over some seconds.
    enum Shot {case guns(cal:Double,count:Int,over:Double,model:String?=nil,naval:Bool=false,battery:Battery?=nil,bores:[Double]=[]),muskets,blast}
    struct Gun:Hashable,Codable,Sendable {let pounds:Double;let make,lock:String}
    struct Battery:Equatable,Decodable,Sendable {
        let cal:Double?
        let guns:[Gun]?
        let sizes:[Double]?
        func gun(_ index:Int,_ count:Int)->Gun? {
            guard let guns,!guns.isEmpty else {return nil}
            return guns[min(guns.count-1,(2*index+1)*guns.count/(2*max(1,count)))]
        }
        func bore(_ drawn:Double,_ largest:Double)->Double {
            guard let sizes,let main=sizes.max() else {return drawn}
            if drawn==largest {return main}
            let near=sizes.min { abs($0-drawn)<abs($1-drawn) } ?? drawn
            return abs(near-drawn)<drawn*0.25 ? near:drawn
        }
    }
    private struct Key:Hashable,Encodable,Sendable {
        let cal:Double
        let model,arm:String?
        let gun:Gun?
        let black,naval:Bool
        let tankSpeed:Double?
        let far:Int
    }
    @ObservationIgnored private var order:[Key]=[]
    @ObservationIgnored private var pending:[Key:[(AVAudioPCMBuffer)->Void]]=[:]
    @ObservationIgnored private var session=0
    @ObservationIgnored private var makingRattles=false
    private static let key="gunSoundOn"
    private nonisolated static let rate=32000.0
    private nonisolated static let reaches=[0.0,100,300,700,1800]
    private(set) var on=UserDefaults.standard.object(forKey:key)==nil || UserDefaults.standard.bool(forKey:key)
    /// The year of the battle. Black powder pushes more than it cracks.
    @ObservationIgnored private var black=true
    @ObservationIgnored private var active=false
    @ObservationIgnored private var waves=false
    @ObservationIgnored private var engine:AVAudioEngine?
    @ObservationIgnored private var wash:AVAudioPlayerNode?
    @ObservationIgnored private var voices:[AVAudioPlayerNode]=[]
    @ObservationIgnored private var shots:[Key:[AVAudioPCMBuffer]]=[:]
    @ObservationIgnored private var rattles:[AVAudioPCMBuffer]=[]
    @ObservationIgnored private var howls:[AVAudioPCMBuffer]=[]
    @ObservationIgnored private var sea:AVAudioPCMBuffer?
    @ObservationIgnored private var next=0
    /// When each shot has died away, and when the last was let through.
    @ObservationIgnored private var ends:[Double]=[]
    @ObservationIgnored private var recent=0.0
    @ObservationIgnored private let gain=EffectGain()
    @ObservationIgnored private var fading=false
    @ObservationIgnored private var makingSea=false

    func toggle() {
        on.toggle()
        UserDefaults.standard.set(on,forKey:Self.key)
        if !on {stop();ToneSound.shared.stop();MotorSound.shared.silence()}
    }
    /// Called with every picture: the guns are heard while the battle plays, and the sea where it is seen.
    func hear(_ playing:Bool,year:Int,waves:Bool) {
        guard on,playing else {if active {stop()};return}
        guard !active || engine?.isRunning != true || waves != self.waves || black != (year<1892) else {return}
        active=true;self.waves=waves;black=year<1892
        start()
    }
    /// For the guns of a single model, which fire when someone presses the button.
    func ready(black:Bool) {
        guard on else {return}
        if active,!waves,black==self.black,engine?.isRunning==true {return}
        active=true;waves=false;self.black=black
        start()
        guard howls.isEmpty else {return}
        Task {howls=await Task.detached { (0..<3).map { _ in Self.howl() } }.value.compactMap(Self.buffer)}
    }
    /// One shot now, close at hand. loud runs from 0 to 1.
    func single(_ cal:Double,_ loud:Double,rocket:Bool,model:String?,arm:String?,naval:Bool,tankSpeed:Double?,gun:Gun?) {
        guard on,active else {return}
        if rocket {play(howls.randomElement(),0,0,loud);return}
        report(cal,0,0,loud,0,model:model,arm:arm,naval:naval,tankSpeed:tankSpeed,gun:gun)
    }
    func stop() {
        PassingSound.shared.stop()
        guard active else {return}
        active=false;session+=1;ends=[];recent=0
        guard let engine else {return}
        fading=true
        gain.move(from:engine.mainMixerNode.outputVolume,to:0,apply:{engine.mainMixerNode.outputVolume=$0}) { [weak self] in
            self?.clear()
            engine.pause()
        }
    }
    private func clear() {
        for voice in voices {voice.stop()}
        wash?.stop();fading=false
    }

    private static func buffer(_ values:[Float])->AVAudioPCMBuffer? {
        guard let format=AVAudioFormat(standardFormatWithSampleRate:rate,channels:1),let made=AVAudioPCMBuffer(pcmFormat:format,frameCapacity:AVAudioFrameCount(values.count)),let out=made.floatChannelData?[0] else {return nil}
        for (i,v) in values.enumerated() {out[i]=v}
        made.frameLength=AVAudioFrameCount(values.count)
        return made
    }
    private func start() {
        if engine==nil {
            guard let format=AVAudioFormat(standardFormatWithSampleRate:Self.rate,channels:1) else {return}
            let engine=AVAudioEngine(),wash=AVAudioPlayerNode()
            // Many shots at once stay below the limit.
            let limit=AVAudioUnitEffect(audioComponentDescription:.init(componentType:kAudioUnitType_Effect,componentSubType:kAudioUnitSubType_PeakLimiter,componentManufacturer:kAudioUnitManufacturer_Apple,componentFlags:0,componentFlagsMask:0)),mix=AVAudioMixerNode()
            engine.attach(limit);engine.attach(mix);engine.attach(wash)
            voices=(0..<16).map { _ in
                let voice=AVAudioPlayerNode()
                engine.attach(voice);engine.connect(voice,to:mix,format:format)
                return voice
            }
            engine.connect(wash,to:mix,format:format)
            engine.connect(mix,to:limit,format:nil);engine.connect(limit,to:engine.mainMixerNode,format:nil)
            engine.mainMixerNode.outputVolume=0
            self.engine=engine;self.wash=wash
        }
        guard let engine else {return}
        if fading {clear()}
        if !engine.isRunning {do {try engine.start()} catch {active=false;return}}
        gain.move(from:engine.mainMixerNode.outputVolume,to:0.60,apply:{engine.mainMixerNode.outputVolume=$0})
        if waves {surf()} else {wash?.stop()}
        guard rattles.isEmpty,!makingRattles else {return}
        makingRattles=true
        Task {
            rattles=await Task.detached { (0..<4).map { _ in Self.rattle() } }.value.compactMap(Self.buffer)
            makingRattles=false
        }
    }
    private func surf() {
        guard let wash else {return}
        if let sea {
            guard !wash.isPlaying else {return}
            wash.scheduleBuffer(sea,at:nil,options:.loops,completionHandler:nil)
            wash.play()
            return
        }
        guard !makingSea else {return}
        makingSea=true
        Task {
            sea=Self.buffer(await Task.detached {Self.surf()}.value)
            makingSea=false
            if active,waves,sea != nil,engine?.isRunning==true {surf()}
        }
    }

    // Sounds -----------------------------------------------------------------------
    /// A filter whose edge can move, as the browser has it.
    private struct Filter {
        /// Lets only the tones around its edge pass.
        var band=0.0
        let high:Bool
        var b0=0.0,b1=0.0,b2=0.0,a1=0.0,a2=0.0,x1=0.0,x2=0.0,y1=0.0,y2=0.0
        init(high:Bool=false) {self.high=high}
        mutating func set(_ cut:Double) {
            let w=2*Double.pi*min(cut,GunSound.rate*0.45)/GunSound.rate,c=cos(w),alpha=sin(w)/(2*(band>0 ? band:1.084)),a0=1+alpha
            b1=(high ? -(1+c):1-c)/a0;b0=abs(b1)/2;b2=b0;a1 = -2*c/a0;a2=(1-alpha)/a0
            if band>0 {b0=alpha/a0;b1=0;b2 = -b0}
        }
        mutating func pass(_ x:Double)->Double {
            let y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2
            x2=x1;x1=x;y2=y1;y1=y
            return y
        }
    }
    /// Native fallback for a missing or unreadable sound library.
    private nonisolated static func shot(_ cal:Double,_ black:Bool)->[Float] {
        let size=min(1,sqrt(cal/0.4)),whole=0.5+size*2.6,count=Int((whole+1.3)*rate)
        var out=[Double](repeating:0,count:count)
        func burst(brown:Bool,high:Bool,_ from:Double,_ to:Double,_ long:Double,_ level:Double,_ attack:Double=0.002) {
            var filter=Filter(high:high),low=0.0
            let steps=min(count,Int(long*rate))
            var gain=0.0
            let fall=pow(0.0006/level,1/((long-attack)*rate))
            for i in 0..<steps {
                let t=Double(i)/rate
                if i%32==0 {filter.set(from*pow(to/from,t/long))}
                var x=Double.random(in:-1...1)
                if brown {low=(low+0.03*x)/1.03;x=low*5}
                if t<attack {gain=level*t/attack} else {gain=gain==0 ? level:gain*fall}
                out[i]+=filter.pass(x)*gain
            }
        }
        burst(brown:false,high:true,black ? 900:1500,500,0.05+size*0.09,black ? 0.35:0.6)
        burst(brown:false,high:false,black ? 2600:4200,110,0.16+size*0.6,0.75)
        burst(brown:true,high:false,420-size*230,45,whole,1.3+size*0.7,0.008)
        // The push of the air. Machine guns have none.
        let long=0.22+size*0.7,from=150-size*70
        var turn=0.0
        for i in 0..<(cal<0.02 ? 0:min(count,Int(long*rate))) {
            let t=Double(i)/rate,level=0.5+size*0.5
            turn+=2*Double.pi*from*pow(30/from,t/long)/rate
            out[i]+=sin(turn)*(t<0.006 ? level*t/0.006:level*pow(0.001/level,(t-0.006)/(long-0.006)))
        }
        // The echo comes back dull and from several sides.
        var dull=[Double](repeating:0,count:count),soft=0.0
        for i in 0..<count {soft+=(out[i]-soft)*0.07;dull[i]=soft}
        for n in 0..<26 {
            let late=n<4 ? 0.42+Double.random(in:-0.05...0.05):n<7 ? 0.95+Double.random(in:-0.09...0.09):Double.random(in:0.05...1.3)
            let gain=(n<7 ? 0.2:0.09)*exp(-late*1.5)*(Bool.random() ? 1:-1),shift=Int(late*rate)
            for i in stride(from:shift,to:count,by:1) {out[i]+=dull[i-shift]*gain}
        }
        return out.map { Float(tanh($0*0.8)) }
    }
    /// Distance makes a shot duller.
    private nonisolated static func dulled(_ shot:[Float],_ far:Double)->[Float] {
        var filter=Filter()
        filter.set(max(260,9000/(1+far/110)))
        return shot.map { Float(filter.pass(Double($0))) }
    }
    /// Muskets of one side: single shots, some near and some far, that swell and fade.
    private nonisolated static func rattle()->[Float] {
        let long=Double.random(in:0.9...1.6),count=Int(long*rate)
        var out=[Double](repeating:0,count:count)
        for _ in 0..<Int(long*25) {
            let from=Int.random(in:0..<count),loud=0.12+pow(Double.random(in:0..<1),3)*0.8,fade=rate*Double.random(in:0.012...0.042)
            for i in 0..<min(Int(fade*5),count-from) {out[from+i]+=Double.random(in:-1...1)*loud*exp(-Double(i)/fade)}
        }
        return dulled(out.enumerated().map { i,v in
            let t=Double(i)/rate
            return Float(v*min(1,t/0.12,(long-t)/(long*0.5)))
        },250)
    }
    /// A rocket leaves its rail: a howl in place of a bang.
    private nonisolated static func howl()->[Float] {
        let count=Int(1.95*rate)
        var out=[Double](repeating:0,count:count),low=0.0
        for (brown,from,to,long,level,attack) in [(false,420.0,1500.0,1.5,0.5,0.12),(true,900,140,1.9,0.9,0.05)] {
            var filter=Filter(high:false)
            if !brown {filter.band=2.2}
            for i in 0..<Int(long*rate) {
                let t=Double(i)/rate
                if i%32==0 {filter.set(from*pow(to/from,t/long))}
                var x=Double.random(in:-1...1)
                if brown {low=(low+0.03*x)/1.03;x=low*5}
                out[i]+=filter.pass(x)*(t<attack ? level*t/attack:level*pow(0.0006/level,(t-attack)/(long-attack)))
            }
        }
        return out.map { Float(tanh($0*0.8)) }
    }
    /// Swell, a delayed wash of foam and a slower gust travel at different rates.
    private nonisolated static func surf()->[Float] {
        let count=Int(19*rate),join=Int(rate)
        var sea=Filter(),foam=Filter(),wind=Filter()
        sea.set(260);foam.band=0.7;foam.set(2350);wind.band=0.95;wind.set(630)
        var out=[Float](repeating:0,count:count)
        for i in out.indices {
            let time=Double(i)/rate,phase=2*Double.pi*time/6.7+0.38*sin(time*1.1)
            let crest=0.5+0.5*sin(phase),breakers=0.5+0.5*sin(phase-0.8)
            let air=0.7+0.3*sin(time*0.49+0.3*sin(time*1.5))
            let swell=sea.pass(.random(in:-1...1))*(0.30+0.28*crest)
            let hiss=foam.pass(.random(in:-1...1))*0.064*breakers*breakers
            out[i]=Float(swell+hiss+wind.pass(.random(in:-1...1))*0.085*air)
        }
        // Equal-power overlap avoids a periodic dip at the join.
        for i in 0..<join {
            let a=Float(i)/Float(join)*Float.pi/2
            out[i]=out[i]*sin(a)+out[count-join+i]*cos(a)
        }
        out.removeLast(join)
        return out
    }

    // What sounds when -------------------------------------------------------------
    /// Only a few shots sound at a time, so that a battle of a hundred ships stays a rumble with single shots in it.
    private func room(_ count:Int,_ long:Double)->Bool {
        let now=CACurrentMediaTime()
        ends.removeAll { $0<now }
        guard now-recent>=0.11,ends.count+count<=14 else {return false}
        recent=now
        ends+=Array(repeating:now+long,count:count)
        return true
    }
    private func play(_ sound:AVAudioPCMBuffer?,_ metres:Double,_ delay:Double,_ loud:Double,_ pan:Double=0) {
        guard let sound,!voices.isEmpty,engine?.isRunning==true else {return}
        let voice=voices[next];next=(next+1)%voices.count
        voice.stop()
        voice.volume=Float(min(1,max(0,loud)/(1+max(0,metres)/420)));voice.pan=Float(max(-0.8,min(0.8,pan)))
        voice.scheduleBuffer(sound,at:nil)
        // Less late than in nature, so that sound and flash still belong together.
        voice.play(at:AVAudioTime(hostTime:mach_absolute_time()+AVAudioTime.hostTime(forSeconds:0.02+delay+min(1.1,metres/900))))
    }
    /// One off-thread render per battery, bore and distance. Coalesce simultaneous
    /// salvos, retain up to two takes per key and discard late sounds on scene exit.
    private func report(_ cal:Double,_ metres:Double,_ delay:Double,_ loud:Double,_ pan:Double,model:String?=nil,arm:String?=nil,naval:Bool=false,tankSpeed:Double?=nil,gun:Gun?=nil,prepare:Bool=false) {
        let far=metres<50 ? 0:metres<175 ? 1:metres<460 ? 2:metres<1100 ? 3:4
        let key=Key(cal:gun.map { 0.053*cbrt($0.pounds) } ?? cal,model:model,arm:arm,gun:gun,black:black,naval:naval,tankSpeed:tankSpeed,far:far)
        let now=CACurrentMediaTime(),ticket=session
        let emit:(AVAudioPCMBuffer)->Void = { [weak self] buffer in
            let elapsed=CACurrentMediaTime()-now
            guard let self,active,on,ticket==session,elapsed<delay+0.65 else {return}
            let weight=gun.map { min(1.15,max(0.5,pow($0.pounds*($0.make=="carronade" ? 0.4:1)/32,0.2))) } ?? 1
            play(buffer,metres,max(0,delay-elapsed),loud*weight,pan)
        }
        if let takes=shots[key],let sound=takes.randomElement() {
            if !prepare {emit(sound)}
            guard !prepare,takes.count<2,pending[key]==nil else {return}
        }else if pending[key] != nil {
            if !prepare,(pending[key]?.count ?? 0)<16 {pending[key]?.append(emit)}
            return
        }
        guard pending.count<24 else {return}
        pending[key]=prepare || shots[key] != nil ? []:[emit]
        Task {
            let profile=(try? JSONEncoder().encode(key)).map { String(decoding:$0,as:UTF8.self) } ?? "{}"
            let data=await MotorMaker.shared.discharge(profile,Int.random(in:1...Int(Int32.max)))
            let values=await Task.detached {
                let dry=data.isEmpty ? Self.shot(key.cal,key.black):data
                return key.far==0 ? dry:Self.dulled(dry,Self.reaches[key.far])
            }.value
            let waiting=pending.removeValue(forKey:key) ?? []
            guard let buffer=Self.buffer(values) else {return}
            if shots[key]==nil {
                if order.count>=40 {shots[order.removeFirst()]=nil}
                order.append(key)
            }
            shots[key,default:[]].append(buffer)
            for emit in waiting {emit(buffer)}
        }
    }
    func prepare(_ cal:Double,model:String?,arm:String?,tankSpeed:Double?) {
        if on,active {report(cal,0,0,0,0,model:model,arm:arm,tankSpeed:tankSpeed,prepare:true)}
    }
    /// pan is -1 for the left edge of the picture and 1 for the right one.
    func play(_ what:Shot,_ metres:Double,pan:Double=0) {
        guard active else {return}
        switch what {
        case .guns(let cal,let count,let over,let model,let naval,let battery,let bores):
            guard room(count,1.2+cal*3) else {return}
            for k in 0..<count {
                report(bores.indices.contains(k) ? bores[k]:cal,metres,count>1 ? (Double(k)+Double.random(in:0...0.6))/Double(count)*over:0,0.85/sqrt(Double(count)),pan,model:model,naval:naval,gun:battery?.gun(k,count))
            }
        case .muskets: if room(1,1.5) {play(rattles.randomElement(),metres*0.6,0,0.3,pan)}
        case .blast: for (cal,delay,loud) in [(0.42,0.0,1.0),(0.4,0.16,0.8),(0.42,0.5,0.45)] {report(cal,metres,delay,loud,pan,naval:waves)}
        }
    }
    /// How far away a place on a plan sounds: near the middle of a close view it is loud, at the edges and from afar it is soft. x and y run from -1 to 1.
    static func distance(_ x:Double,_ y:Double,_ zoom:Double)->Double {max(60,min(1400,(130+450*min(1.6,hypot(x,y)))/sqrt(max(0.5,zoom))))}
}
