import {gunSound} from './gunSound.js'
import {battery,poundsOf} from './shipCannon.js'

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
/** Calibre in metres of the guns that a battery or ship stands for: by the pounds in the name of its model, else by its kind and year. */
export function calibreOf(type,model,year){
  const pounds=+/-(\d{1,2})$/.exec(model||'')?.[1]
  if(pounds)return .053*Math.cbrt(pounds)
  return {'half-cartaun':.15,'us-napoleon':.117,'us-ordnance':.076,'pr-c64':.091,'fr-lahitte':.086,'cz-lefh14':.1}[model]||
    (/^Battle(ship|cruiser)$|^Ships$/.test(type)?.32:type==='Cruiser'?.15:/Three-decker|Two-decker/.test(type)?.16:/Gunboat|boat|Destroyer|Light/.test(type)?.09:year>1855&&year<1900&&type!=='Artillery'?.2:.12)
}
/**
 * The guns of a battle, and wind and water at sea. Guns of black powder push more than they crack. Only a few shots sound at a time,
 * so that a battle of a hundred ships stays a rumble with single shots in it.
 */
export function battleSound({year,sea=false}){
  const {make,lock}=battery({year,count:60})(0),sail=sea&&year<1862,black=year<1892,ends=[],passing=new Map()
  let motor=null
  let on=false,wash=null,recent=0
  function water(){
    const {audio,master}=gunSound.out(),noise=gunSound.rumble(),source=audio.createBufferSource(),filter=audio.createBiquadFilter(),bass=audio.createBiquadFilter(),slow=audio.createOscillator(),depth=audio.createGain(),level=audio.createGain()
    source.buffer=noise;source.loop=true;filter.frequency.value=700
    // Waves without the steady rumble below them, which sounds like an engine far off
    bass.type='highpass';bass.frequency.value=160
    level.gain.value=.3;slow.frequency.value=.11;depth.gain.value=.14
    slow.connect(depth).connect(level.gain)
    source.connect(filter).connect(bass).connect(level).connect(master);source.start();slow.start()
    return {stop(){source.stop();slow.stop();level.disconnect()}}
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
      if(on&&waves)wash??=water()
      else{wash?.stop();wash=null;quiet()}
    },
    stop(){if(!on)return;on=false;gunSound.hush();quiet();wash?.stop();wash=null},
    /** One battery or broadside at a distance in metres: count shots over some seconds. pan is -1 for the left edge of the picture and 1 for the right one. */
    guns(metres,{cal=.12,count=3,over=.9,pan=0}={}){
      if(!on||document.hidden||!room(count,1.2+cal*3))return
      for(let k=0;k<count;k++){const bore=cal*(.92+Math.random()*.16);gunSound.play({cal:bore,gun:sail?{pounds:poundsOf(bore),make,lock}:undefined,black,far:metres,pan,loud:.85/Math.sqrt(count),delay:count>1?(k+Math.random()*.6)/count*over:0})}
    },
    /** Before gunpowder: some arrows, or the noise of arms and shields, by the names of src/bowSound.js. */
    cold(kind,metres,pan=0){if(on&&!document.hidden&&room(1,.8))for(let k=0;k<3;k++)gunSound.play({cold:kind,cal:.01,far:metres,pan,loud:.4,delay:k*(.05+Math.random()*.09)})},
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
    blast(metres){if(on)for(const [cal,delay,loud] of [[.42,0,1],[.4,.16,.8],[.42,.5,.45]])gunSound.play({cal,black:true,delay,loud,far:metres})}
  }
  return made
}
/** How far away a place on a plan sounds: near the middle of a close view it is loud, at the edges and from afar it is soft. x and y run from -1 to 1. */
export const distanceIn=(x,y,zoom)=>clamp((130+450*Math.min(1.6,Math.hypot(x,y)))/Math.sqrt(Math.max(.5,zoom)),60,1400)
