import AVFoundation

/// A sound of an exhibit or a machine, as src/tv/table.js and src/tv/inventionSound.js name it: a tone, the knock of wood or metal, a hum that goes on, or a record.
struct Tone: Sendable {
    var kind="tone",shape="sine",name=""
    var id=0
    var from=440.0,to=440.0,loud=0.1,long=0.6,delay=0.0
    /// The middle of the band that a knock or a hum has, and how narrow it is.
    var band=1600.0,narrow=1.6
    var rate=1.0
    init(_ said:[String:Any]) {
        func number(_ name:String,_ other:Double)->Double {said[name] as? Double ?? other}
        kind=said["kind"] as? String ?? kind;shape=said["type"] as? String ?? shape;name=said["name"] as? String ?? name
        id=said["id"] as? Int ?? id
        from=number("tone",number("from",from));to=number("to",from)
        loud=max(0,number("loud",loud));long=max(0,min(4,number("long",long)));delay=max(0,min(4,number("delay",0)))
        band=number("f",band);narrow=number("q",narrow);rate=min(4,number("rate",1))
    }
}

@MainActor final class ToneSound {
    static let shared=ToneSound()
    private nonisolated static let rate=44100.0
    private var engine:AVAudioEngine?
    private var voices:[AVAudioPlayerNode]=[]
    private var next=0
    /// What goes on until it is stopped, with the loudness it is to have.
    private struct Run {
        let player:AVAudioPlayerNode
        let pace:AVAudioUnitVarispeed
        let horn:AVAudioUnitEQ?
        let gain=EffectGain()
    }
    private var shutdown:Task<Void,Never>?
    private var runs:[Int:Run]=[:]
    private var format:AVAudioFormat? {AVAudioFormat(standardFormatWithSampleRate:Self.rate,channels:1)}

    private func ready()->AVAudioEngine? {
        shutdown?.cancel();shutdown=nil
        guard let format else {return nil}
        if engine==nil {
            let made=AVAudioEngine()
            voices=(0..<8).map { _ in
                let voice=AVAudioPlayerNode()
                made.attach(voice);made.connect(voice,to:made.mainMixerNode,format:format)
                return voice
            }
            made.mainMixerNode.outputVolume=0.76
            engine=made
        }
        guard let engine else {return nil}
        if !engine.isRunning {do {try engine.start()} catch {return nil}}
        return engine
    }
    func play(_ tone:Tone) {
        let on=GunSound.shared.on
        switch tone.kind {
        case "end": end(tone.id)
        case "speed":
            guard let run=runs[tone.id] else {return}
            adjust(run,tone,on ? tone.loud*0.7:0)
        case "steady":
            if runs[tone.id]==nil,on,tone.loud>0,let buffer=buffer(Self.hum(tone)) {start(tone.id,buffer.format) { $0.scheduleBuffer(buffer,at:nil,options:.loops) }}
            guard let run=runs[tone.id] else {return}
            adjust(run,tone,on ? tone.loud:0)
        case "record":
            guard on,let piece=Music.named(tone.name),let file=try? AVAudioFile(forReading:Music.file(piece)) else {return}
            // Only the middle of the tones gets through a horn.
            let horn=AVAudioUnitEQ(numberOfBands:2)
            for (band,kind,f) in [(horn.bands[0],AVAudioUnitEQFilterType.highPass,Float(260)),(horn.bands[1],.lowPass,3400)] {band.filterType=kind;band.frequency=f;band.bypass=false}
            start(tone.id,file.processingFormat,horn) { $0.scheduleFile(file,at:nil) }
            if runs[tone.id]?.horn != nil {Music.shared.record(true)}
        default:
            guard on,ready() != nil,let buffer=buffer([Float](repeating:0,count:Int(tone.delay*Self.rate))+(tone.kind=="knock" ? Self.knock(tone):Self.wave(tone))) else {return}
            let voice=voices[next]
            next=(next+1)%voices.count
            voice.scheduleBuffer(buffer,at:nil,options:.interrupts)
            voice.play()
        }
    }
    private func adjust(_ run:Run,_ tone:Tone,_ loud:Double) {
        let volume=run.player.volume,speed=run.pace.rate
        let level=Float(min(1,loud)),rate=Float(max(0.25,tone.rate))
        run.gain.move(from:0,to:1,steps:6,apply:{ k in
            run.player.volume=volume+(level-volume)*k
            run.pace.rate=speed+(rate-speed)*k
        })
    }
    private func start(_ id:Int,_ format:AVAudioFormat,_ horn:AVAudioUnitEQ?=nil,_ fill:(AVAudioPlayerNode)->Void) {
        guard let engine=ready() else {return}
        end(id)
        let run=Run(player:AVAudioPlayerNode(),pace:AVAudioUnitVarispeed(),horn:horn),chain:[AVAudioNode]=[run.player,run.pace]+(horn.map { [$0] } ?? [])
        for node in chain {engine.attach(node)}
        for (node,after) in zip(chain,chain.dropFirst()+[engine.mainMixerNode]) {engine.connect(node,to:after,format:format)}
        run.player.volume=0
        fill(run.player)
        run.player.play()
        runs[id]=run
    }
    private func end(_ id:Int) {
        guard let run=runs.removeValue(forKey:id) else {return}
        run.gain.move(from:run.player.volume,to:0,steps:5,apply:{run.player.volume=$0}) { [weak self] in
            run.player.stop()
            for node in [run.player,run.pace]+(run.horn.map { [$0] } ?? []) as [AVAudioNode] {self?.engine?.detach(node)}
            if run.horn != nil,let self,!self.runs.values.contains(where:{ $0.horn != nil }) {Music.shared.record(false)}
        }
    }
    func stop() {
        for id in Array(runs.keys) {end(id)}
        for voice in voices {voice.stop()}
        shutdown?.cancel()
        shutdown=Task {
            try? await Task.sleep(for:.milliseconds(75))
            if !Task.isCancelled {engine?.pause()}
        }
    }
    private func buffer(_ values:[Float])->AVAudioPCMBuffer? {
        guard let format,!values.isEmpty,let buffer=AVAudioPCMBuffer(pcmFormat:format,frameCapacity:AVAudioFrameCount(values.count)),let out=buffer.floatChannelData?[0] else {return nil}
        for (i,v) in values.enumerated() {out[i]=v}
        buffer.frameLength=AVAudioFrameCount(values.count)
        return buffer
    }
    /// Lets only the band around a frequency through, as the filter of a browser does.
    private nonisolated static func through(_ values:[Double],_ f:Double,_ q:Double)->[Double] {
        let w=2*Double.pi*min(f,rate*0.45)/rate,a=sin(w)/(2*max(0.05,q)),b=a/(1+a),c1 = -2*cos(w)/(1+a),c2=(1-a)/(1+a)
        var x1=0.0,x2=0.0,y1=0.0,y2=0.0
        return values.map { x in
            let y=b*(x-x2)-c1*y1-c2*y2
            (x2,x1,y2,y1)=(x1,x,y1,y)
            return y
        }
    }
    nonisolated static func knock(_ tone:Tone)->[Float] {
        let count=max(1,Int(tone.long*rate)),fall=pow(0.0004/max(0.0005,tone.loud),1/Double(count))
        // The initial contact excites a lower resonance in the same piece of wood or metal.
        let noise=(0..<count).map { _ in Double.random(in:-1...1) }
        let strike=through(noise,tone.band,tone.narrow)
        let body=through(noise,max(65,tone.band*0.39),max(1.2,tone.narrow*0.72))
        var level=tone.loud,resonance=tone.loud
        let decay=pow(fall,0.68)
        return strike.indices.map { i in
            let edge=min(1,Double(i)/24,Double(count-1-i)/88)
            defer {level*=fall;resonance*=decay}
            return Float((strike[i]*level*0.88+body[i]*resonance*0.48)*edge)
        }
    }
    /// Two seconds that go on without a seam: the second half is what is heard, after the filter has settled.
    nonisolated static func hum(_ tone:Tone)->[Float] {
        let count=Int(2*rate),turns=(tone.from*2).rounded()
        let own:[Double]=tone.from>0 ? (0..<count).map { i in let p=(Double(i)*turns/Double(count)).truncatingRemainder(dividingBy:1);return 2*p-1 }:(0..<count).map { _ in Double.random(in:-1...1) }
        return through(own+own,tone.band,tone.narrow).suffix(count).map(Float.init)
    }
    /// It rises within a hundredth of a second and dies away, while the pitch glides.
    nonisolated static func wave(_ tone:Tone)->[Float] {
        let count=max(1,Int(tone.long*rate)),rise=0.012*rate,low=0.0001,loud=max(low,tone.loud)
        var phase=0.0
        return (0..<count).map { i in
            let share=Double(i)/Double(count),level=Double(i)<rise ? low*pow(loud/low,Double(i)/rise):loud*pow(low/loud,(Double(i)-rise)/max(1,Double(count)-rise))
            phase+=tone.from*pow(max(1,tone.to)/max(1,tone.from),share)/rate
            let p=phase-phase.rounded(.down),v:Double
            switch tone.shape {
            case "triangle": v=1-4*abs((p+0.25).truncatingRemainder(dividingBy:1)-0.5)
            case "square": v=p<0.5 ? 1:-1
            case "sawtooth": v=2*p-1
            default: v=sin(2*Double.pi*p)
            }
            return Float(v*level)
        }
    }
}
