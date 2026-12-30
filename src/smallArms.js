// The sounds of muskets, rifles and automatic arms, worked out sample by sample. src/gunSound.js plays them. A cannon pushes the air for a
// hundredth of a second, a musket for two thousandths, a rifle for less than one: that, not the bass, keeps them apart on the small loudspeaker of a phone.

import {armShot,has,lay,strike} from './recorded.js'

/** kind: how it is loaded and fired, work: what is heard after the shot, rate: shots a minute, rounds: how many in one go. */
const flint={kind:'flint'},match={kind:'match'},cap={kind:'cap'},bolt={kind:'rifle',work:'bolt',rounds:2,rate:31},semi={kind:'rifle',work:'action',rounds:3,rate:110}
export const smallArms={
  matchlock:match,tanegashima:match,janissary:match,
  charleville:flint,guard:flint,bess:flint,potsdam:flint,carolus:flint,arquebus:flint,baker:{kind:'flintrifle'},
  springfield61:cap,enfield53:cap,tapriffel:cap,sharps:cap,
  dreyse:{kind:'powder',work:'bolt'},chassepot:{kind:'powder',work:'bolt'},martini:{kind:'powder',work:'lever'},
  mauser95:bolt,gewehr98:bolt,k98:bolt,lebel:bolt,berthier:bolt,enfield:bolt,enfield4:bolt,springfield:bolt,carcano:bolt,moschetto:bolt,mannlicher:bolt,mosin:bolt,mauser1903:bolt,chiang:bolt,arisaka:bolt,
  garand:semi,carbine30:{...semi,kind:'carbine',rate:150},
  smg:{kind:'pistol',rounds:16,rate:900},mp:{kind:'pistol',rounds:9,rate:500},thompson:{kind:'pistol',rounds:12,rate:700},sten:{kind:'pistol',rounds:9,rate:540},
  lmg:{kind:'auto',rounds:9,rate:500},mg42:{kind:'auto',rounds:16,rate:1200},ak47:{kind:'auto',rounds:9,rate:600},aks74:{kind:'light',rounds:10,rate:650},m16:{kind:'light',rounds:12,rate:750}
}
/** Old arms of one unit go off as a ragged volley, others one after the other. */
export const volley=arm=>['match','flint','flintrifle','cap','powder'].includes(smallArms[arm]?.kind)

const dice=seed=>()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
export function sheet(rate,seconds,seed){
  const d=new Float32Array(Math.ceil(rate*seconds)),roll=dice(seed*7919+1)
  return {d,roll,
    // The blast at the mouth: up at once, down, and a little below zero, long seconds in all
    blast(at,long,level){const o=Math.round(at*rate);for(let i=0;i<long*7*rate&&o+i<d.length;i++){const s=i/rate/long;d[o+i]+=level*(1-s)*Math.exp(-s)}},
    // Noise between two pitches that dies away; attack: how long it takes to come
    hiss(at,long,level,low,high,attack=0){
      const o=Math.round(at*rate),a=1-Math.exp(-6.283*high/rate),b=1-Math.exp(-6.283*low/rate);let p=0,q=0,h=0
      for(let i=0;i<long*6*rate&&o+i<d.length;i++){p+=a*(roll()*2-1-p);h+=a*(p-h);q+=b*(h-q);const s=i/rate;d[o+i]+=level*3*(h-q)*Math.exp(-s/long)*(attack?Math.min(1,s/attack):1)}
    },
    // Metal or wood that is struck
    tap(at,tone,long,level){const o=Math.round(at*rate);for(const [f,l] of [[1,1],[1.52,.6],[2.37,.4]])for(let i=0;i<long*6*rate&&o+i<d.length;i++){const s=i/rate;d[o+i]+=level*l*.5*Math.sin(6.283*tone*f*s)*Math.exp(-s/long*f)}},
    // The shot comes back from wood and houses, duller each time
    echoes(at,level,high,places=[.13,.24,.41]){
      // Nearby ground reflection, followed by progressively wider and duller returns.
      this.hiss(at+.018+roll()*.009,.046,level*.82,95,high*.72,.004)
      places.forEach((s,i)=>this.hiss(at+s*(.93+.14*roll()),.035+.03*i,level*.62**i,160,high*.6**i,.012))
    }
  }
}
const shots={
  // The match falls into the pan, the powder fizzes, then the slow, dull bang
  match(s){s.tap(0,900,.012,.12);s.hiss(.02,.05,.13,2200,8000,.03);const t=.13;s.blast(t,.0021,1);s.hiss(t,.075,.8,130,1300);s.hiss(t+.01,.16,.22,500,3000,.02);s.echoes(t,.14,1200);return .13},
  // The cock strikes the steel, the pan flashes, and the ball follows a moment later
  flint(s){s.tap(0,2300,.008,.3);s.hiss(0,.012,.25,3000,9000);s.hiss(.018,.03,.2,2000,8000,.012);const t=.075;s.blast(t,.0017,1.05);s.hiss(t,.06,.85,160,1700);s.hiss(t+.008,.14,.24,600,3600,.015);s.echoes(t,.15,1500);return .075},
  flintrifle(s){s.tap(0,2300,.008,.3);s.hiss(0,.012,.25,3000,9000);s.hiss(.018,.028,.2,2000,8000,.012);const t=.07;s.blast(t,.0011,1.1);s.hiss(t,.005,.7,1500,9000);s.hiss(t,.045,.7,260,2900);s.hiss(t+.008,.11,.2,700,4000,.015);s.echoes(t,.17,2000);return .07},
  // The cap snaps and the shot is there: tighter than the flintlock, with the crack of the Minié ball
  cap(s){s.tap(0,3100,.006,.35);const t=.012;s.blast(t,.0012,1.1);s.hiss(t,.004,.6,1500,9000);s.hiss(t,.048,.8,230,2600);s.hiss(t+.006,.11,.2,600,3800,.012);s.echoes(t,.17,1900);return .012},
  powder(s){s.blast(0,.00095,1.1);s.hiss(0,.004,.8,1800,10000);s.hiss(0,.042,.8,300,3400);s.hiss(.005,.1,.18,700,4200,.01);s.echoes(0,.18,2300);return 0},
  // Smokeless powder: the whip of the ball that is faster than sound, then the short hard report
  rifle(s){s.hiss(0,.0016,2.2,3000,14000);s.blast(.0012,.00045,1.25);s.blast(.0055,.0006,-.5);s.hiss(.001,.022,1,900,7500);s.hiss(.004,.1,.26,500,3600);s.echoes(0,.3,3400,[.16,.29,.47]);return 0},
  carbine(s){s.hiss(0,.0014,1.4,2600,12000);s.blast(.001,.0006,1.1);s.hiss(.001,.02,.8,700,5200);s.hiss(.004,.06,.13,500,2800);s.echoes(0,.17,2800);return 0},
  auto(s){s.hiss(0,.0015,1.7,2600,13000);s.blast(.001,.00055,1.2);s.hiss(.001,.017,.9,700,6000);s.tap(.03,1500,.007,.14);s.tap(.055,1050,.008,.12);s.echoes(0,.14,2600);return 0},
  light(s){s.hiss(0,.0012,2.4,3600,15000);s.blast(.0008,.00034,1.15);s.hiss(.001,.012,.9,1300,9000);s.tap(.028,2100,.006,.13);s.tap(.048,1700,.006,.1);s.echoes(0,.13,3400);return 0},
  // The cartridge of a pistol: no whip, a flat pop and the heavy bolt
  pistol(s){s.blast(0,.0008,1);s.hiss(0,.014,.8,450,3000);s.tap(.02,1250,.008,.26);s.tap(.042,820,.01,.24);s.echoes(0,.08,1700);return 0}
}
const works={
  // Up, back, the case falls, forward, down
  bolt(s){s.tap(0,1900,.007,.5);s.hiss(.03,.03,.16,1500,6000,.02);s.tap(.1,1250,.011,.8);for(const [t,f] of [[.3,4300],[.37,4700],[.42,4100]])s.tap(t,f,.03,.1);s.hiss(.25,.035,.16,1500,6000,.025);s.tap(.34,1550,.01,.85);s.tap(.42,2100,.007,.55)},
  lever(s){s.tap(0,1300,.012,.7);s.tap(.05,2500,.008,.35);for(const [t,f] of [[.27,3100],[.33,3500]])s.tap(t,f,.03,.1);s.tap(.42,1500,.011,.8)},
  action(s){s.tap(0,1700,.007,.5);s.tap(.035,1200,.009,.5);for(const [t,f] of [[.26,4500],[.32,4900]])s.tap(t,f,.03,.09)}
}
export function level(d,most){let peak=0;for(const v of d)peak=Math.max(peak,Math.abs(v));for(let i=0;i<d.length;i++)d[i]*=most/peak;return d}
/** Seconds from the lock to the bang. */
export const lockTime={match:.13,flint:.075,flintrifle:.07,cap:.012}
export const armKinds=Object.keys(shots)
/** One shot of a kind. early: seconds until the bang itself, after lock and pan. */
export function shotOf(kind,rate,seed=1){
  const early=lockTime[kind]||0,data=armShot(kind,rate,seed,early)
  if(data)return {data,early}
  const s=sheet(rate,.85,seed);shots[kind](s);return {data:level(s.d,.95),early}
}
export function workOf(kind,rate,seed=1){
  if(has('bolt')){const d=new Float32Array(Math.ceil(rate*.7));lay(d,'bolt',0,1,{seed,to:rate,tune:kind==='action'?1.25:1});return strike(d,.07,rate)}
  const s=sheet(rate,.6,seed);works[kind](s);return level(s.d,.3)
}

/** The small arms of a year in a battle: which kinds, how many in two seconds, and whether they fire in volleys. */
export const linesOf=year=>year<1650?[['match'],34,true]:year<1845?[['flint'],46,true]:year<1866?[['cap'],40,true]:year<1889?[['powder'],34,false]:year<1915?[['rifle'],22,false]:year<1939?[['rifle','rifle','auto'],15,false,520]:[['rifle','carbine','pistol','auto'],14,false,700]
/** Two and a half seconds of a fight, for src/battleSound.js: shots near and far, in a ragged volley or scattered, later with bursts. */
export function rattleOf(year,rate,seed=1){
  const [kinds,many,together,burst]=linesOf(year),out=new Float32Array(Math.ceil(rate*2.6)),roll=dice(seed*104729+3),made=kinds.map((k,i)=>shotOf(k,rate,seed*5+i))
  const lay=({data},at,loud,far)=>{
    const o=Math.round(at*rate),a=1-Math.exp(-6.283*(900+13500*(1-far)**2)/rate),step=.93+roll()*.14
    let low=0
    for(let i=0;i*step<data.length-1&&o+i<out.length;i++){
      const cursor=i*step,j=Math.floor(cursor),v=data[j]+(data[j+1]-data[j])*(cursor-j)
      low+=a*(v-low);out[o+i]+=low*loud
    }
  }
  for(let i=0;i<many;i++){
    // Most of a volley falls together, the rest straggles after it.
    const at=together&&i<many*.75?.1+.55*(roll()+roll()+roll())/3+.12*roll():roll()*1.8,far=roll()
    lay(made[Math.floor(roll()*made.length)],at,(.16+.84*(1-far)**2)*(i<many*.75?1:.7),far)
  }
  if(burst)for(let n=0;n<2;n++){const from=.15+n*.9+roll()*.3,far=.35+roll()*.4;for(let i=0;i<6+roll()*4;i++)lay(made.at(-1),from+i*60/burst,.4*(1-far)+.12,far)}
  // A late burst may outlast the cached clip. Taper only its last few milliseconds.
  const tail=Math.ceil(.018*rate)
  for(let i=0;i<tail;i++)out[out.length-1-i]*=i/tail
  return level(out,.9)
}
