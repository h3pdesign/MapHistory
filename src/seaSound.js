// Wind, water and distant guns, made in the browser. Silent until the button is pressed.
export function seaSound(){
  let audio,master,noise,wash,on=false
  function start(){
    audio=new AudioContext()
    master=audio.createGain();master.gain.value=0;master.connect(audio.destination)
    noise=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate)
    const d=noise.getChannelData(0)
    let low=0
    for(let i=0;i<d.length;i++){low=(low+.03*(Math.random()*2-1))/1.03;d[i]=low*4}
    const sea=audio.createBufferSource(),filter=audio.createBiquadFilter(),slow=audio.createOscillator(),depth=audio.createGain()
    wash=audio.createGain();wash.gain.value=.16
    sea.buffer=noise;sea.loop=true;filter.frequency.value=700
    slow.frequency.value=.11;depth.gain.value=.05
    slow.connect(depth).connect(wash.gain)
    sea.connect(filter).connect(wash).connect(master)
    sea.start();slow.start()
  }
  let recent=0
  return {
    toggle(want=!on){
      on=want
      if(on&&!audio)start()
      if(audio){if(on)audio.resume();master.gain.setTargetAtTime(on?.8:0,audio.currentTime,.25);if(!on)setTimeout(()=>{if(!on)audio?.suspend()},1200)}
      return on
    },
    /** One broadside heard from a distance in metres. */
    boom(metres,big=false){
      if(!on||!audio||audio.state!=='running')return
      const now=audio.currentTime
      if(!big&&now-recent<.18)return
      recent=now
      const at=now+Math.min(metres/340,3),loud=(big?1.6:.75)/(1+metres/420)
      for(let k=0;k<(big?1:4);k++){
        const s=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain(),t=at+k*.22+Math.random()*.1,long=big?4:1.1+Math.random()*.6
        s.buffer=noise;s.playbackRate.value=.6+Math.random()*.5
        f.frequency.setValueAtTime(Math.max(160,1500/(1+metres/500)),t);f.frequency.exponentialRampToValueAtTime(70,t+long)
        g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(loud,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+long)
        s.connect(f).connect(g).connect(master)
        s.start(t,Math.random()*2);s.stop(t+long)
      }
    },
    storm(level){if(wash&&on)wash.gain.setTargetAtTime(.16+.3*level,audio.currentTime,.5)},
    dispose(){on=false;audio?.close();audio=null}
  }
}
