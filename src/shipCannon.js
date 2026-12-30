import {cannonOf} from './recorded.js'
import {level,sheet} from './smallArms.js'

// The guns of ships under sail, worked out shot by shot. src/gunSound.js plays them. The charge of powder decides how long the blast lasts, how deep the
// roar is and how far it rolls over the water; the metal rings or clanks; lock, carriage and shot are heard with it.
const sizes=[1,3,6,9,12,18,24,32,42,68,110,200],clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const nearest=pounds=>sizes.reduce((a,b)=>Math.abs(Math.log(b/pounds))<Math.abs(Math.log(a/pounds))?b:a)
/** Pounds of the shot that fills a bore of so many metres. */
export const poundsOf=cal=>clamp(Math.round((cal/.053)**3*10)/10,.1,300)
/** Seconds from the lock to the bang. */
export const fuse={match:.11,flint:.05,cap:.012}
export const cannonRate=32000

/**
 * One shot. pounds: weight of the ball, make: long (cast iron), bronze, forged (bars and hoops, before 1520) or carronade (short, a small charge),
 * lock: match, flint or cap. The same guns with another seed differ as two shots of one gun do.
 */
export function cannonShot({pounds,make='long',lock='match'},seed=1){
  const real=cannonOf(pounds,seed*31+Math.round(pounds*100),{short:make==='carronade',old:make==='forged',bronze:make==='bronze',early:fuse[lock]})
  if(real)return real
  // Blend the usual charge into a smaller share for the heaviest long guns.
  // Keep bore separate: a short gun still has a large hollow muzzle.
  const bore=clamp(Math.cbrt(pounds/32),.30,2.1)
  const short=make==='carronade',old=make==='forged',charge=pounds*.454*(short?.085:old?.2:Math.max(.2,.33*Math.min(1,42/pounds)**.45)),big=clamp(Math.cbrt(charge/4.8),.2,1.9)
  const s=sheet(cannonRate,.75+2.1*big*(short?.66:old?1.12:1),seed*31+Math.round(pounds*100)),{roll}=s,t=fuse[lock],vary=.98+roll()*.04
  if(lock==='match')s.hiss(.005,.035,.05,2000,8000,.03)
  else{s.tap(0,lock==='cap'?2900:2100,.007,.1);if(lock==='flint')s.hiss(.012,.02,.06,2600,9000,.01)}
  // The blast, then the jet of gas that tears at the air: dark and long for a heavy gun, a bark for a light one
  const top=(short?470:old?610:820)/bore**1.25*vary,floor=55/bore
  // The first short, pitched reflections carry the size through phone speakers.
  const throat=(short?325:old?370:480)*vary/bore,ring=(short?.023:old?.046:.032)*bore
  s.tap(t+(old?.013:.003)*bore,throat,ring,short?.8:.51)
  s.hiss(t+.01*bore,ring*2,.4,throat*.67,throat*1.85,.01*bore)
  if(old){for(let i=0;i<4;i++)s.blast(t+i*.006*big,.012*big,.36)} // coarse powder burns slowly
  else s.blast(t,(short?.017:.013)*big,1)
  s.hiss(t,.05*big+.012,short?.75:1,floor*2,top*2.2,old?.012:.001)
  s.hiss(t+.004,(short?.12:old?.28:.23)*big+.01,short?.5:.75,floor,top,.012*big)
  // The torn gas crackles in the roar.
  for(let i=0;i<16;i++){const f=roll();s.blast(t+.012+f*f*.42*big,(.0012+.003*roll())*big,(roll()<.5?-1:1)*.34*(1-f))}
  // The ball of a long gun is faster than sound and cracks, that of a carronade only hums.
  if(!short&&!old)s.hiss(t,.0035,.5/Math.sqrt(big),1800,10000)
  s.hiss(t+.05,.16+.1*big,short?.09:.06,short?260:500,short?900:2200,.07)
  // The barrel: bronze sings like a bell, iron clanks, a carronade is a hollow pot.
  const tone=430/bore**.8*vary
  if(make==='bronze')for(const [f,l,d] of [[1,.15,.5],[2.08,.13,.38],[3.4,.08,.24],[5.1,.05,.14]])s.tap(t+.004,tone*f,d*Math.sqrt(big),l)
  else if(short)s.tap(t+.003,210/bore*vary,.041,.5)
  else if(old){
    // A loose, staggered rattle from the hoops.
    for(const [delay,ratio] of [[.038,1.1],[.069,1.63],[.12,1.32]])s.tap(t+delay*bore,tone*ratio,.04,.32)
  }
  else s.tap(t+.003,tone*1.7,.022,.12)
  // Recoil: four wooden trucks over the planks until the breeching stops them with a thump; a carronade slides.
  if(short){s.hiss(t+.07,.05,.13,500,1900,.04);s.tap(t+.2,130,.03,.22)}
  else{
    const stop=.26+.12*big
    for(let at=.07;at<stop;at+=.028+.02*roll())s.tap(t+at,105+70*roll(),.012,.1+.05*roll())
    s.tap(t+stop,82/Math.sqrt(big),.045,.3);s.tap(t+stop+.01,640,.01,.07);s.hiss(t+stop,.06,.06,250,1300,.02)
  }
  // The sea gives the shot back at once, then waves and other hulls do, ever duller. Nothing stands near as on land.
  s.hiss(t+.03+.02*roll(),.09*big,.3,floor*1.5,top*.8,.008)
  let at=.2+.12*roll()
  for(let i=0;i<(short?3:5);i++){s.hiss(t+at,.12*big+.05*i,.2*.66**i*Math.sqrt(big),floor,top*.62**i+90,.05+.03*i);at+=.17+.2*roll()}
  // Whatever hears a cannon close by is overdriven, ear and microphone alike. That also carries the deep blow to a small loudspeaker.
  const {d}=s;level(d,1);for(let i=0;i<d.length;i++)d[i]=Math.tanh(d[i]*(2+1.6*big))
  // A heavy blast rises less sharply.
  const soft=1-Math.exp(-6.283*(short?1450:old?1800:2600)/bore**1.5/cannonRate);let y=0;for(let i=0;i<d.length;i++)d[i]=y+=soft*(d[i]-y)
  for(let i=0,n=cannonRate*.08;i<n;i++)d[d.length-1-i]*=i/n
  return level(d,.95)
}

// What a ship of so many guns usually carried on each deck, from below: share of the guns and pounds. Taken where no source names her guns.
const usual=[[90,[[.3,32],[.3,18],[.3,12],[.1,6]]],[70,[[.38,32],[.38,18],[.24,9]]],[56,[[.4,24],[.4,12],[.2,6]]],[44,[[.55,18],[.45,9]]],[34,[[.7,18],[.3,6]]],[26,[[.8,12],[.2,6]]],[18,[[1,9]]],[12,[[1,6]]],[1,[[1,3]]]]
const decks=['lower','middle','main','upper',undefined,'spar','ends']
/**
 * Which gun stands where on a ship: gives back a function that turns the place of a gun, from 0 for the lowest to 1 for the highest, into a gun for cannonShot().
 * weapons: her armament as in data/ship-guns.txt, count: her number of guns, year: the year shown, oared: a galley, whose large gun over the bow then counts as the lowest.
 */
export function battery({weapons=[],count=10,year=1800,oared=false}){
  const lock=year<1782?'match':year<1842?'flint':'cap',metal=year<1520&&!oared?'forged':oared||year<1640&&count>=20?'bronze':'long'
  const known=weapons.map(w=>/^(\d+|\?)x([\d./]+)(pdr|livre|libra)(?: (.+))?$/.exec(w)).filter(Boolean)
    // A French pound was heavier than an English one, a Spanish one about the same.
    .map(([,n,size,unit,place])=>({n:+n||10,pounds:Math.max(...size.split('/').map(Number))*(unit==='livre'?1.08:1),place})).sort((a,b)=>decks.indexOf(a.place)-decks.indexOf(b.place))
  const sloop=!known.length&&!oared&&year>=1795&&year<1850&&count>=14&&count<26
  const rows=oared&&!known.length?[[.2,24,metal],[.8,6,metal]]:known.length?known.map(({n,pounds})=>[n,pounds,metal]):sloop?[[.85,count<18?24:32,'carronade'],[.15,6,'long']]:
    usual.find(([from])=>count>=from)[1].map(([n,pounds],i,all)=>i&&i===all.length-1&&year>=1790&&year<1850?[n,32,'carronade']:[n,year<1600?Math.max(1,pounds*.7):pounds,metal])
  // Only inferred armaments need rounding to a standard weight.
  const weight=pounds=>known.length?pounds:nearest(pounds)
  const all=rows.reduce((sum,[n])=>sum+n,0)
  return place=>{
    let left=place*all
    for(const [n,pounds,make] of rows)if((left-=n)<=0)return {pounds:weight(pounds),make,lock}
    const [,pounds,make]=rows.at(-1);return {pounds:weight(pounds),make,lock}
  }
}
/** A heavy gun is louder than a light one, though less so to the ear than its charge would say. */
export const loudness=({pounds,make})=>clamp((pounds*(make==='carronade'?.4:1)/32)**.2,.5,1.15)
