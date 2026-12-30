import {modelBore} from './artillerySound.js'
import {gunSound,prepareGuns} from './gunSound.js'
import {battery,poundsOf} from './shipCannon.js'
import {has,loopOf} from './recorded.js'
import {prepare} from './recordingFiles.js'
import {rate as sampled} from './soundTools.js'

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
/** Bore in metres from the model. Fall back to the class only for unnamed weapons. */
export function calibreOf(type,model,year){
  return modelBore(model)||
    (/^Battle(ship|cruiser)$|^Ships$/.test(type)?.32:type==='Cruiser'?.15:/Three-decker|Two-decker/.test(type)?.16:/Gunboat|boat|Destroyer|Light/.test(type)?.09:year>1855&&year<1900&&type!=='Artillery'?.2:.12)
}
/**
 * The guns of a battle, and wind and water at sea. Guns of black powder push more than they crack. Only a few shots sound at a time,
 * so that a battle of a hundred ships stays a rumble with single shots in it.
 */
export function battleSound({year,sea=false}){
  if(gunSound.on)prepareGuns()
  const {make,lock}=battery({year,count:60})(0),sail=sea&&year<1862,black=year<1892,ends=[],passing=new Map()
  let motor=null
  let on=false,wash=null,recent=0
  function water(){
    const {audio,master}=gunSound.out(),real=loopOf('sea','sea'),noise=real?audio.createBuffer(1,real.length,sampled):gunSound.rumble(),mix=audio.createGain(),now=audio.currentTime
    mix.gain.setValueAtTime(0,now);mix.gain.linearRampToValueAtTime(1,now+.65);mix.connect(master)
    if(real)noise.copyToChannel(real,0)
    // Swell and breaking water arrive on different sides. Offset the loops,
    // playback rates and swells so the same four seconds never repeat in sync.
    const layers=(real?[[-.48,.93,40,5200,.34,.031],[.52,1.06,60,9000,.3,.047]]:[[-.48,.88,105,560,.21,.091],[.52,1.14,240,1450,.16,.137]]).map(([pan,rate,low,high,volume,hz])=>{
      const source=audio.createBufferSource(),wash=audio.createBiquadFilter(),bass=audio.createBiquadFilter()
      const slow=audio.createOscillator(),depth=audio.createGain(),level=audio.createGain()
      source.buffer=noise;source.loop=true;source.playbackRate.value=rate
      bass.type='highpass';bass.frequency.value=low;wash.frequency.value=high
      slow.frequency.value=hz;depth.gain.value=volume*(real?.2:.58);level.gain.value=volume
      slow.connect(depth).connect(level.gain)
      source.connect(bass).connect(wash).connect(level)
      if(audio.createStereoPanner){
        const side=audio.createStereoPanner();side.pan.value=pan;level.connect(side).connect(mix)
      }else level.connect(mix)
      source.start(now,Math.random()*noise.duration);slow.start(now)
      return [source,slow]
    })
    return {stop(){
      const t=audio.currentTime
      mix.gain.cancelScheduledValues(t);mix.gain.setTargetAtTime(0,t,.035)
      for(const [source,slow] of layers){source.stop(t+.2);slow.stop(t+.2)}
      layers[0][0].onended=()=>mix.disconnect()
    }}
  }
  // Is there room for so many more shots of so many seconds?
  function room(count,long){
    const now=performance.now()/1000
    while(ends.length&&ends[0]<now)ends.shift()
    if(now-recent<.11||ends.length+count>14)return false
    recent=now
    for(let i=0;i<count;i++)ends.push(now+long)
    ends.sort((a,b)=>a-b)
    return true
  }
  const quiet=()=>{for(const p of passing.values())p.motor.stop(true);passing.clear()}
  const made={
    /** Has to follow the press of a button. waves is true while the sea itself is seen. */
    start(waves=sea){
      on=gunSound.ready()
      if(on&&waves){
        wash??=water()
        // The recorded sea takes over as soon as it is there.
        if(!has('sea'))prepare(['sea']).then(()=>{if(on&&wash&&has('sea')){wash.stop();wash=water()}})
      }
      else{wash?.stop();wash=null;quiet()}
    },
    stop(){if(!on)return;on=false;gunSound.hush();quiet();wash?.stop();wash=null},
    /** One battery or broadside at a distance in metres: count shots over some seconds. pan is -1 for the left edge of the picture and 1 for the right one. */
    guns(metres,{cal=.12,bores,model,gun,count=3,over=.9,pan=0}={}){
      if(!on||document.hidden||!room(count,1.2+cal*3))return
      const spread=Math.min(.18,65/(metres+180))
      for(let k=0;k<count;k++){
        const selected=typeof gun==='function'?gun(k):gun,side=count>1?pan+spread*(2*k/(count-1)-1):pan
        gunSound.play({cal:bores?.[k]??cal,model,naval:sea,gun:selected??(sail?{pounds:poundsOf(cal),make,lock}:undefined),black,far:metres,pan:side,loud:.85/Math.sqrt(count),delay:count>1?(k+Math.random()*.6)/count*over:0})
      }
    },
    /** Before gunpowder: some arrows, or the noise of arms and shields, by the names of src/bowSound.js. */
    cold(kind,metres,pan=0){if(on&&!document.hidden&&room(1,.8))for(let k=0;k<3;k++)gunSound.play({cold:kind,cal:.01,far:metres,pan:pan+(Math.random()-.5)*.24,loud:.4,delay:k*(.05+Math.random()*.09)})},
    /** Muskets and rifles of one fight. */
    muskets(metres,pan=0){if(on&&!document.hidden&&room(1,1.5))gunSound.rattle({year,far:metres,pan,loud:.5})},
    /**
     * The engine or sails of what is nearest to the ear: one aircraft, one ship and one tank at a time. place names which of them, id the vehicle, drive() gives what moves it
     * (src/motors.js), tune is above 1 while it comes closer. Without an id nothing is near.
     */
    engine(place,id,drive,metres,pan=0,tune=1){
      if(!on)return
      if(passing.get(place)?.motor.ended)passing.delete(place)
      const now=performance.now(),was=passing.get(place)
      if(was?.id===id)return was?.motor.place(metres,pan,tune)
      if(id&&was&&now-was.since<1500)return was.motor.place(9999)
      if(was){was.motor.stop(true);passing.delete(place)}
      if(!id)return
      if(!motor)return void(motor=import('./motorSound.js').then(m=>{motor=m},()=>{motor=null}))
      if(motor.then)return
      const m=drive(),loops=m&&motor.passingLoops(m,id)
      if(!loops)return
      const made=motor.motor(m,gunSound.out(),id,{passing:loops,alive:()=>!document.hidden})
      made.start();made.place(metres,pan,tune);passing.set(place,{id,motor:made,since:now})
    },
    /** A magazine blows up, or a bomb strikes. */
    blast(metres){
      if(!on||document.hidden)return
      const side=Math.random()<.5?1:-1
      for(const [cal,delay,loud,pan] of [[.42,0,1,0],[.4,.12,.7,.14],[.32,.42,.4,-.23]])
        gunSound.play({cal,black:true,delay:delay*(.92+Math.random()*.22),loud,far:metres,pan:pan*side})
    }
  }
  return made
}
/** How far away a place on a plan sounds: near the middle of a close view it is loud, at the edges and from afar it is soft. x and y run from -1 to 1. */
export const distanceIn=(x,y,zoom)=>clamp((130+450*Math.min(1.6,Math.hypot(x,y)))/Math.sqrt(Math.max(.5,zoom)),60,1400)
