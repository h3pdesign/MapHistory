import {gunSound} from './gunSound.js'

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
  const black=year<1892,ends=[]
  let on=false,wash=null,recent=0
  function water(){
    const {audio,master}=gunSound.out(),noise=gunSound.rumble(),source=audio.createBufferSource(),filter=audio.createBiquadFilter(),slow=audio.createOscillator(),depth=audio.createGain(),level=audio.createGain()
    source.buffer=noise;source.loop=true;filter.frequency.value=700
    level.gain.value=.24;slow.frequency.value=.11;depth.gain.value=.07
    slow.connect(depth).connect(level.gain)
    source.connect(filter).connect(level).connect(master);source.start();slow.start()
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
  const made={
    /** Has to follow the press of a button. waves is true while the sea itself is seen. */
    start(waves=sea){
      on=gunSound.ready()
      if(on&&waves)wash??=water()
      else{wash?.stop();wash=null}
    },
    stop(){if(!on)return;on=false;gunSound.hush();wash?.stop();wash=null},
    /** One battery or broadside at a distance in metres: count shots over some seconds. pan is -1 for the left edge of the picture and 1 for the right one. */
    guns(metres,{cal=.12,count=3,over=.9,pan=0}={}){
      if(!on||document.hidden||!room(count,1.2+cal*3))return
      for(let k=0;k<count;k++)gunSound.play({cal:cal*(.92+Math.random()*.16),black,far:metres,pan,loud:.85/Math.sqrt(count),delay:count>1?(k+Math.random()*.6)/count*over:0})
    },
    /** Muskets and rifles of one fight. */
    muskets(metres,pan=0){if(on&&!document.hidden&&room(1,1.5))gunSound.rattle({far:metres,pan,loud:.3})},
    /** A magazine blows up, or a bomb strikes. */
    blast(metres){if(on)for(const [cal,delay,loud] of [[.42,0,1],[.4,.16,.8],[.42,.5,.45]])gunSound.play({cal,black:true,delay,loud,far:metres})}
  }
  return made
}
/** How far away a place on a plan sounds: near the middle of a close view it is loud, at the edges and from afar it is soft. x and y run from -1 to 1. */
export const distanceIn=(x,y,zoom)=>clamp((130+450*Math.min(1.6,Math.hypot(x,y)))/Math.sqrt(Math.max(.5,zoom)),60,1400)
