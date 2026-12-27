import AVFoundation

/// The short tones of the exhibits: a string, a bell, a beating heart. src/tv/table.js names them, as tone() in src/exhibits/stage.js plays them.
struct Tone: Sendable {
    var shape="sine"
    var from=440.0,to=440.0,loud=0.1,long=0.6
    init(_ said:[String:Any]) {
        shape=said["type"] as? String ?? shape
        from=said["from"] as? Double ?? from;to=said["to"] as? Double ?? from
        loud=said["loud"] as? Double ?? loud;long=min(4,said["long"] as? Double ?? long)
    }
}

@MainActor final class ToneSound {
    static let shared=ToneSound()
    private nonisolated static let rate=44100.0
    private var engine:AVAudioEngine?
    private var voices:[AVAudioPlayerNode]=[]
    private var next=0

    func play(_ tone:Tone) {
        guard GunSound.shared.on,let format=AVAudioFormat(standardFormatWithSampleRate:Self.rate,channels:1) else {return}
        if engine==nil {
            let made=AVAudioEngine()
            voices=(0..<6).map { _ in
                let voice=AVAudioPlayerNode()
                made.attach(voice);made.connect(voice,to:made.mainMixerNode,format:format)
                return voice
            }
            engine=made
        }
        guard let engine else {return}
        if !engine.isRunning {do {try engine.start()} catch {return}}
        let values=Self.wave(tone)
        guard let buffer=AVAudioPCMBuffer(pcmFormat:format,frameCapacity:AVAudioFrameCount(values.count)),let out=buffer.floatChannelData?[0] else {return}
        for (i,v) in values.enumerated() {out[i]=v}
        buffer.frameLength=AVAudioFrameCount(values.count)
        let voice=voices[next]
        next=(next+1)%voices.count
        voice.scheduleBuffer(buffer,at:nil,options:.interrupts)
        voice.play()
    }
    func stop() {
        for voice in voices {voice.stop()}
        engine?.pause()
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
