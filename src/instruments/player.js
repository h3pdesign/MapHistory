import {effects,onEffects} from '../effects.js'
import {hertz,rate,render} from './sound.js'

// Plays the notes of the museum of music with the Web Audio of the browser. Each note is worked out once by sound.js and kept.
const KEPT=70
/** mix: how much of the echo of the hall is heard. */
export function createPlayer(mix=.2){
  let audio,out,echo,ear,plain,drive,noise
  const kept=new Map(),sounding=new Set()
  const listen=()=>{if(out)out.gain.setTargetAtTime(effects.on?1.15*effects.volume:0,audio.currentTime,.02)}
  const forget=onEffects(listen)
  function open(){
    const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio)return
    // Without this a silent switch on the side of an iPhone mutes the museum.
    try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
    audio=new Audio({latencyHint:'interactive'})
    ear=audio.createAnalyser();ear.fftSize=4096;ear.smoothingTimeConstant=.72
    const calm=audio.createDynamicsCompressor();calm.threshold.value=-13;calm.ratio.value=5;calm.attack.value=.004;calm.release.value=.18
    out=audio.createGain();out.gain.value=effects.on?1.15*effects.volume:0
    plain=audio.createGain();plain.connect(ear);ear.connect(calm);calm.connect(out);out.connect(audio.destination)
    const long=1.9,wall=audio.createBuffer(2,Math.ceil(audio.sampleRate*long),audio.sampleRate),room=audio.createConvolver();echo=audio.createGain();echo.gain.value=mix
    for(let c=0;c<2;c++){const d=wall.getChannelData(c);let low=0;for(let i=0;i<d.length;i++){const k=i/d.length;low+=(.62-.5*k)*(Math.random()*2-1-low);d[i]=low*(1-k)**3.4*Math.min(1,i/audio.sampleRate/.015)}}
    room.buffer=wall;plain.connect(room);room.connect(echo);echo.connect(calm)
    // The valve amplifier that is turned up too far: it cuts the tops of the waves, and its loudspeaker swallows the highest tones.
    drive=audio.createWaveShaper();const curve=new Float32Array(1025);for(let i=0;i<1025;i++)curve[i]=Math.tanh((i/512-1)*1.6+.05)-Math.tanh(.05);drive.curve=curve;drive.oversample='4x'
    const speaker=audio.createBiquadFilter(),thin=audio.createBiquadFilter(),after=audio.createGain();speaker.type='lowpass';speaker.frequency.value=3900;thin.type='highpass';thin.frequency.value=85;after.gain.value=.3;drive.connect(thin);thin.connect(speaker);speaker.connect(after);after.connect(plain)
    noise=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
  }
  // An iPhone lets a page sound only from within a touch or a key.
  const wake=()=>{if(!effects.on)return;if(!audio)open();if(audio&&audio.state!=='running')audio.resume().catch(()=>{})},touches=['pointerdown','pointerup','touchend','keydown']
  for(const name of touches)document.addEventListener(name,wake,{capture:true,passive:true})
  function sample(voice,note){
    const key=JSON.stringify(voice,(k,v)=>typeof v==='function'?String(v):v)+note;let s=kept.get(key)
    if(s)kept.delete(key)
    else{const {data,loop}=render(voice,note);s={buffer:audio.createBuffer(1,data.length,rate),loop};s.buffer.getChannelData(0).set(data);if(kept.size>=KEPT)kept.delete(kept.keys().next().value)}
    kept.set(key,s);return s
  }
  /**
   * Plays a note at a time of the clock now(), for length seconds or until stop(). loud 0 to 1. way: {pedal, drive, set} of voices.js. Gives back {stop(at), bend(note), set(loud)} or nothing when there is no sound.
   */
  function play(voice,note,{at,length,loud=.8,way={}}={}){
    if(!effects.on)return null
    wake();if(!audio)return null
    const start=Math.max(at??0,audio.currentTime+.004),gain=audio.createGain(),level=loud*(voice.loud??.72),parts=[],rise=voice.attack||.002
    gain.gain.setValueAtTime(0,start)
    let fall=voice.release??.13,end=Infinity,bendBy
    if(voice.kind==='synth'){
      const {wave='sawtooth',cut=2600,peak=5,fall:sink=.5,down=0}=way.set||{},f=()=>hertz(note-down),a=audio.createBiquadFilter(),b=audio.createBiquadFilter()
      for(const q of [a,b]){q.type='lowpass';q.Q.value=q===a?peak:.5;q.frequency.setValueAtTime(Math.min(14000,cut*3.2),start);q.frequency.setTargetAtTime(cut*.55,start+.006,sink*.5)}
      const own=[0,7,-5].map((cents,i)=>{const o=audio.createOscillator();o.type=wave;o.detune.value=cents-(i===2?1200:0);o.frequency.value=f();o.connect(a);o.start(start);parts.push(o);return o})
      a.connect(b);b.connect(gain);gain.gain.linearRampToValueAtTime(level*.34,start+.006);gain.gain.setTargetAtTime(level*.25,start+.02,sink)
      fall=.09;bendBy=n=>own.forEach(o=>o.frequency.setTargetAtTime(hertz(n-down),audio.currentTime,.02))
    }else{
      const near=note,{buffer,loop}=sample(voice,near),source=audio.createBufferSource()
      source.buffer=buffer;source.loop=!!loop;parts.push(source)
      let last=source
      if(voice.swell){const soft=audio.createBiquadFilter();soft.type='lowpass';soft.Q.value=.3;soft.frequency.setValueAtTime(500,start);soft.frequency.linearRampToValueAtTime(2200+7000*loud,start+rise*2.2);source.connect(soft);last=soft}
      last.connect(gain)
      if(loop){
        gain.gain.linearRampToValueAtTime(level,start+rise)
        if(voice.shake){
          // The player's hand or breath lets a long note tremble a little after it has begun.
          const [speed,cents,wait]=voice.shake,o=audio.createOscillator(),depth=audio.createGain();o.frequency.value=speed;depth.gain.setValueAtTime(0,start+wait*.6);depth.gain.linearRampToValueAtTime(cents*.00057,start+wait+.35);o.connect(depth);depth.connect(source.playbackRate);o.start(start);parts.push(o)
        }
        const air=voice.breath||voice.scrape
        if(air){
          const n=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();n.buffer=noise;n.loop=true;f.type='bandpass';f.frequency.value=Math.min(7000,voice.breath?hertz(note)*1.5:3200);f.Q.value=voice.breath?1.6:.7
          g.gain.setValueAtTime(air*(voice.breath?1.5:1.2),start);g.gain.setTargetAtTime(air*.5,start+rise,.09);n.connect(f);f.connect(g);g.connect(gain);n.start(start,Math.random());parts.push(n)
        }
      }else{gain.gain.linearRampToValueAtTime(level,start+.0015);end=start+buffer.duration;if(voice.kind!=='string')fall=.5}
      bendBy=n=>source.playbackRate.setTargetAtTime(2**((n-near)/12),audio.currentTime,.025)
      source.start(start)
    }
    if(way.drive){const more=audio.createGain();more.gain.value=way.drive;gain.connect(more);more.connect(drive)}else gain.connect(plain)
    const sound={
      stop(when=0){
        // Plucked strings and bells ring on by themselves, unless a damper falls on them.
        if(sound.over)return
        const t=Math.max(when,audio.currentTime,start+.02),free=voice.kind==='modal'||voice.kind==='drum'||way.pedal||voice.kind==='string'&&voice.release===undefined
        if(free)return
        sound.over=true;gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(0,t,fall/3);for(const p of parts)try{p.stop(t+fall*2.6)}catch{}
      },
      cut(){sound.over=true;const t=audio.currentTime;gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(0,t,.03);for(const p of parts)try{p.stop(t+.25)}catch{}},
      bend(n){bendBy(n)},
      set(l){gain.gain.setTargetAtTime(l*(voice.loud??.72),audio.currentTime,.04)}
    }
    parts[0].onended=()=>{sounding.delete(sound);gain.disconnect()}
    sounding.add(sound)
    if(length)sound.stop(start+length)
    return sound
  }
  return {
    play,wake,
    /** The clock of the sound, or the clock of the page while there is none. */
    now:()=>audio&&audio.state==='running'?audio.currentTime:performance.now()/1000,
    ready:()=>!!audio&&audio.state==='running',
    /** Works out notes ahead, so that the first touch answers at once. */
    learn(voice,note){if(audio&&voice.kind!=='synth')sample(voice,note)},
    /** The wave that is heard just now and the strength of its overtones, for a picture of the sound. */
    wave(into){ear?.getFloatTimeDomainData(into);return !!ear},
    tones(into){ear?.getFloatFrequencyData(into);return ear?audio.sampleRate/ear.fftSize:0},
    hush(){for(const s of [...sounding])s.cut()},
    dispose(){forget();for(const name of touches)document.removeEventListener(name,wake,{capture:true});audio?.close().catch(()=>{});audio=null;out=null;try{if(navigator.audioSession)navigator.audioSession.type='auto'}catch{}}
  }
}
