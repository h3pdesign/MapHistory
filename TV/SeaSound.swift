import AVFoundation
import Observation
import QuartzCore

/// Wind, water and distant guns, made in the app. Silent until switched on. Port of src/seaSound.js.
@MainActor @Observable
final class SeaSound {
    static let shared=SeaSound()
    private static let key="seaSoundOn"
    private nonisolated static let rate=44100.0
    private(set) var on=UserDefaults.standard.bool(forKey:key)
    @ObservationIgnored private var active=false
    @ObservationIgnored private var engine:AVAudioEngine?
    @ObservationIgnored private var guns:[AVAudioPlayerNode]=[]
    @ObservationIgnored private var shots:[AVAudioPCMBuffer]=[]
    @ObservationIgnored private var blast:AVAudioPCMBuffer?
    @ObservationIgnored private var next=0
    @ObservationIgnored private var recent=0.0

    func toggle() {
        on.toggle()
        UserDefaults.standard.set(on,forKey:Self.key)
        update()
    }
    /// A sea battle in 3D is on the screen, or no longer.
    func show(_ visible:Bool) {
        guard visible != active else {return}
        active=visible
        update()
    }
    private func update() {
        if on,active {start()} else {engine?.pause()}
    }

    /// Brown noise through a falling low pass. fade gives the loudness over time.
    private nonisolated static func noise(_ seconds:Double,_ cut:(Double)->Double,_ fade:(Double)->Double)->[Float] {
        var low=0.0,soft=0.0
        return (0..<Int(seconds*rate)).map { i in
            let t=Double(i)/rate
            low=(low+0.03*Double.random(in:-1...1))/1.03
            soft+=(low*4-soft)*(1-exp(-2*Double.pi*cut(t)/rate))
            return Float(max(-1,min(1,soft*fade(t))))
        }
    }
    private static func buffer(_ values:[Float],_ format:AVAudioFormat)->AVAudioPCMBuffer? {
        guard let made=AVAudioPCMBuffer(pcmFormat:format,frameCapacity:AVAudioFrameCount(values.count)),let out=made.floatChannelData?[0] else {return nil}
        for (i,v) in values.enumerated() {out[i]=v}
        made.frameLength=AVAudioFrameCount(values.count)
        return made
    }
    private func start() {
        if let engine {try? engine.start();return}
        guard let format=AVAudioFormat(standardFormatWithSampleRate:Self.rate,channels:1) else {return}
        let engine=AVAudioEngine(),wash=AVAudioPlayerNode()
        self.engine=engine
        engine.attach(wash);engine.connect(wash,to:engine.mainMixerNode,format:format)
        guns=(0..<10).map { _ in
            let node=AVAudioPlayerNode()
            engine.attach(node);engine.connect(node,to:engine.mainMixerNode,format:format)
            return node
        }
        engine.mainMixerNode.outputVolume=0.8
        Task {
            // Two slow waves fit the loop, so that it repeats without a step.
            let made=await Task.detached { () -> ([Float],[[Float]],[Float]) in
                var sea=Self.noise(19,{ _ in 700 },{ 0.16+0.05*sin($0*2*Double.pi/9) })
                let join=Int(Self.rate)
                for i in 0..<join {let k=Float(i)/Float(join);sea[i]=sea[i]*k+sea[sea.count-join+i]*(1-k)}
                sea.removeLast(join)
                func shot(_ long:Double)->[Float] {Self.noise(long,{ 1500*pow(70/1500,$0/long) },{ min(1,$0/0.012)*pow(0.001,$0/long)*2 })}
                return (sea,(0..<4).map { _ in shot(.random(in:1.1...1.7)) },shot(4))
            }.value
            guard let sea=Self.buffer(made.0,format) else {return}
            shots=made.1.compactMap { Self.buffer($0,format) }
            blast=Self.buffer(made.2,format)
            guard on,active else {self.engine=nil;return}
            do {try engine.start()} catch {self.engine=nil;return}
            wash.scheduleBuffer(sea,at:nil,options:.loops,completionHandler:nil)
            wash.play()
            for gun in guns {gun.play()}
        }
    }
    /// One broadside heard from a distance in metres. Sound takes its time over the water.
    func boom(_ metres:Double,_ big:Bool) {
        guard on,active,let engine,engine.isRunning,!shots.isEmpty else {return}
        let now=CACurrentMediaTime()
        guard big || now-recent>0.18 else {return}
        recent=now
        for k in 0..<(big ? 1:3) {
            let gun=guns[next];next=(next+1)%guns.count
            guard let sound=big ? blast:shots.randomElement() else {return}
            let wait=min(metres/340,3)+Double(k)*0.22+Double.random(in:0...0.1)
            gun.stop()
            gun.volume=Float((big ? 1.6:0.75)/(1+metres/420))
            gun.scheduleBuffer(sound,at:nil)
            gun.play(at:AVAudioTime(hostTime:mach_absolute_time()+AVAudioTime.hostTime(forSeconds:wait)))
        }
    }
}
