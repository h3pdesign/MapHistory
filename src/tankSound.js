// What makes one tank sound unlike another besides its cylinders: tracks, gears, fans, loose plates and the turbine of the Abrams, and the shot of its gun.
// Plain arithmetic like src/motorSound.js, which plays it. m comes from src/motors.js: mass in tonnes, pace in m/s and era follow from the facts on the page.
import {TAU,rate,clamp,mix,dice,low,high,band,noise,add,each,level,knock,tone,wander} from './soundTools.js'
import {gunShot,has,loopOf} from './recorded.js'
import {level as peak,sheet} from './smallArms.js'

/**
 * How tracks are made. ring: tones of a link, long: how long it rings, thud: blow on the ground, slap: loose links that fall back on the wheels,
 * squeal: dry pins, gear: whine of the teeth, hiss: earth and rubber, loud: how far all this drowns the engine.
 */
const kinds={
  // Riveted plates on rollers without springs: every link is heard
  first:{ring:[310,560,1130],long:.055,thud:1.3,slap:.5,squeal:.6,gear:.22,hiss:.2,loud:.72},
  // Narrow links with lubricated or dry pins, wheels with rubber
  german:{ring:[1250,2300,3900],long:.02,thud:.5,slap:.1,squeal:.32,gear:.15,hiss:.12,loud:.34},
  // Cast links with loose pins, knocked home by a cam at every turn; gears cut straight
  soviet:{ring:[540,960,1750],long:.034,thud:1,slap:.8,squeal:.08,gear:.42,hiss:.12,loud:.62},
  british:{ring:[900,1750,3100],long:.024,thud:.6,slap:.35,squeal:.75,gear:.22,hiss:.12,loud:.46},
  steel:{ring:[1050,1900,3300],long:.02,thud:.6,slap:.3,squeal:.4,gear:.24,hiss:.12,loud:.44},
  rubber:{ring:[240,520,1500],long:.008,thud:.55,slap:.12,squeal:.25,gear:.42,hiss:.45,loud:.4}
}
const kindOf=m=>m.tracks.rubber?'rubber':m.era<1922?'first':({germany:'german',russia:'soviet',britain:'british'})[m.nation]||'steel'
/** How far the parts of a tank are heard beside each other. */
export function rollingLoops(m,name,put){
  if(!m.tracks)return m.mass&&put(()=>tyres(m,name),0,.34,.3,1)
  const kind=kinds[kindOf(m)],slow=clamp(3/(m.pace||4.2),0,1)
  // Recorded tracks carry the sound, the calculated links tell one kind from another. Heavy links sound deeper.
  const loud=kind.loud*mix(1,1.2,slow),real=()=>loopOf('tracks',name,clamp(((m.mass||25)/27)**-.15*((m.pace||4.2)/4.2)**.3,.75,1.35))
  if(has('tracks'))put(real,0,loud*.65,.2,1)
  put(()=>tracks(m,kind,name),0,loud*(has('tracks')?.6:1),.2,1)
  put(()=>gears(m,kind,name),0,kind.gear*(m.electric?.5:1),.25,1)
}
function tracks(m,kind,name){
  const roll=dice(name+'track'),{link}=m.tracks,mass=m.mass||25,pace=(m.pace||4.2)/link,links=Math.max(24,Math.round(pace*3)),n=Math.round(links/pace*rate),d=new Float32Array(n),seconds=n/rate
  // A heavy tank has large links and wheels, which sound deeper. Each has its own bell, and one worn link of every round.
  const deep=(mass/25)**-.2*(link/.14)**-.35*(.86+roll()*.28),worn=9+Math.floor(roll()*8),fast=clamp(pace/30,.15,1.6)
  // Both tracks cross the same patches of ground with slightly different loading.
  const ground=wander(new Float32Array(links).fill(1),dice(name+'ground'),3,.31,pace)
  for(const side of [0,.37+roll()*.2])for(let i=0;i<links;i++){
    const t=((i+side+(roll()-.5)*.16)/pace+seconds)%seconds,loud=ground[i]*(.55+roll()*.6)*(i%worn?1:1.9)
    knock(d,t,70+30*deep,.014,loud*kind.thud*(mass/25)**.2,{soft:.001,drop:.3,hiss:.5,roll})
    kind.ring.forEach((hz,k)=>knock(d,t,hz*deep*(.97+roll()*.06),kind.long/(1+k*.7)/Math.sqrt(fast),loud*[.5,.42,.26][k]))
    if(roll()<kind.slap)knock(d,(t+.35/pace)%seconds,kind.ring[1]*deep*.7,kind.long*.8,loud*.6,{hiss:.8,roll})
  }
  level(d)
  const soil=band(noise(n,roll),m.tracks.rubber?620:380,.6)
  wander(soil,roll,8,.35);each(soil,p=>ground[Math.floor(p*links)])
  add(d,level(soil),kind.hiss)
  if(kind.squeal){
    // A dry pin sings as the track bends round the wheel, on one tank high, on another low.
    const hz=(m.era<1922?430:m.tracks.rubber?1500:880)*(.75+roll()*.6),calls=1+Math.round(roll()*2),s=new Float32Array(n)
    for(let c=0;c<calls;c++){const from=roll()*seconds,long=.2+roll()*.5,bend=.04+roll()*.1;let p=0;for(let i=0;i<long*rate;i++){const q=i/long/rate;p+=TAU*hz*(1+bend*Math.sin(q*5+c))/rate;s[(Math.floor(from*rate)+i)%n]+=Math.sin(p+.8*Math.sin(p*2))*Math.sin(Math.PI*q)**2*(.75+.25*Math.sin(TAU*q*long*pace/3))}}
    add(d,s,kind.squeal*.55)
  }
  return level(high(low(d,m.tracks.rubber?2600:7000),45))
}
/** Teeth of sprocket, final drive and gearbox. Their whine rises with the speed. */
function gears(m,kind,name){
  const roll=dice(name+'gear'),n=rate*2,d=new Float32Array(n),links=(m.pace||4.2)/m.tracks.link,first=links*(4.6+roll()*2.4),box=first*(3.1+roll()*1.9)
  tone(d,first,.5,[1,.55,.3]);tone(d,box,.55,[1,.4,.18])
  if(m.era<1922)for(let i=0;i<links*4;i++)knock(d,(i+roll()*.3)/links/2%2,1900+roll()*900,.006,.5,{hiss:.5,roll}) // driving chains, open to the air
  wander(d,roll,3,.28)
  return level(d)
}
/** Tyres of an armoured car on a road, thick rubber that hums. */
function tyres(m,name){const roll=dice(name+'tyre'),n=rate*3,d=band(noise(n,roll),420,.5);level(d);tone(d,(m.pace||8)*(26+roll()*12),.1,[1,.5,.3]);wander(d,roll,3,.22);return level(d)}

/** The rasp of each firing, which a small loudspeaker gives back too, coloured by the size of the cylinder. fires: [second, loudness, cylinder] of each firing in d. */
export function rasps(d,fires,e,m,load,name){
  const roll=dice(name+e.id+'voice'),n=d.length,own=dice(name+e.id),size=e.litres/e.cylinders,open={stub:1.3,open:1,pipe:.6,quiet:.38}[e.out]
  const rasp=new Float32Array(n),gap=n/rate/fires.length,long=clamp(gap*.42,.0014,.016),middle=clamp(2100*size**-.6*(e.diesel?.8:1)*(.5+.5*open)*(.8+own()*.4),480,4600)
  for(const [t,loud,c] of fires){
    // Diesel burns with a blow and a rattle, petrol with a softer puff.
    const tint=.9+.2*((c*7%5)/5),from=Math.floor(t*rate),steps=Math.min(n,Math.ceil(long*5*rate)),a=Math.exp(-1/(long*rate)),strength=loud*(e.diesel?.6+roll()*.9:.85+roll()*.3);let v=strength
    for(let i=0;i<steps;i++){rasp[(from+i)%n]+=v*((roll()*2-1)*.8+.6*Math.sin(TAU*middle*tint*i/rate))*Math.min(1,i/(e.diesel?2:14));v*=a}
    if(e.diesel)knock(rasp,t,middle*2.1*tint,.0012,strength*.8,{hiss:.6,roll})
    if(m.era<1922&&roll()<.3)knock(rasp,(t+.004)%(n/rate),380+roll()*900,.02,.8*loud) // loose plates
  }
  return add(d,level(band(rasp,middle,1)),(e.diesel?.85:.7)*open*mix(.6,1,load))
}
/** Adds to one round of cylinders what else is heard of a tank: the fan, the charger and electric motors. */
export function tankVoice(d,fires,e,m,load,name){
  const roll=dice(name+e.id+'fan'),n=d.length
  rasps(d,fires,e,m,load,name)
  const turn=e.rpm&&load?e.rpm*.82/60:e.idle/60
  // Cooling fans: Maybach engines and those cooled by air have large ones.
  const fan=e.fan||(e.air?.22:/^hl2|^mb/.test(e.id)?.24:.07),blades=/^hl2/.test(e.id)?16:/^v\d/.test(e.id)?24:e.air?11:7
  const wind=band(noise(n,roll),clamp(turn*blades*1.6,300,2600),.9);add(d,level(wind),fan*mix(.2,.7,load));tone(d,turn*blades,fan*.3*mix(.3,1,load),[1,.4,.2])
  if(e.blower)tone(d,turn*(e.two?26:71),e.blower*(e.two?1.6:1)*mix(.25,1,load),[1,.45,.2])
  if(m.electric)tone(d,turn*22,.1*(.3+load),[1,.6,.35,.15])
  return level(d)
}
/** The gas turbine of a tank: hardly any roar, but a high whistle and rushing air. */
export function turbine(load,name){
  const real=loopOf('gas-turbine',name+load,load?1.12:.86)
  if(real)return real
  const roll=dice(name+'turbine'+load),n=rate*3,d=band(noise(n,roll),mix(700,1500,load),.5),air=high(noise(n,roll),2600),rumble=low(noise(n,roll),160)
  wander(air,roll,8,.38);wander(rumble,roll,1.8,.26)
  level(d);add(d,level(air),.4);add(d,level(rumble),.7)
  tone(d,mix(1450,3150,load),.11,[1,.3]);tone(d,mix(2080,4490,load),.07);tone(d,mix(310,640,load),.06,[1,.5])
  return level(d)
}

export const shotRate=32000
/**
 * The gun of a tank. mm: calibre, speed: that of the shell in m/s. The charge follows from both. A fast shell cracks before the blast is over, a howitzer
 * thumps; then the breech opens and the case falls, small ones high, large ones low.
 */
export function tankShot({mm,speed=700},seed=1){
  const real=gunShot(mm,seed*17+Math.round(mm+speed),{sharp:speed/750})
  if(real)return real
  // The bore sets the pitch independently of the powder charge. A slow
  // howitzer still has a much wider mouth than a fast anti-tank gun.
  const bore=clamp(mm/75,.28,2.6),fast=clamp(speed/800,.28,2),snap=clamp((speed-340)/720,0,1)
  const big=clamp(bore*(speed/750)**(2/3)*.875,.3,1.9),body=.65*bore+.35*big
  const s=sheet(shotRate,.82+.89*body,seed*17+Math.round(mm+speed)),{roll}=s
  const vary=.98+roll()*.04,top=clamp(2450*fast**.72/bore**1.1*vary,390,7800),floor=70/body
  const pulse=.007*body*(1.28-.55*snap),rise=.00032+.0025*(1-snap)*body
  s.blast(0,pulse,1);s.blast(pulse*1.6,pulse*.6,-.45)
  if(snap>0)s.hiss(0,.0016+.0012*big,1.95*Math.sqrt(snap),2400,13000)
  s.hiss(0,.02+.02*body,1.1,floor*3,top*1.7,rise);s.hiss(.003,.1*body+.02,.7,floor,top*.6,.006)
  // Two brief resonances of the muzzle and its surroundings carry the
  // weight of the shot above the bass cut-off of small speakers.
  const throat=clamp((385+195*snap)*vary/bore,210,1650)
  s.tap(.002,throat,.022*body,.67);s.tap(.008*body,throat*1.34,.033*body,.39)
  s.hiss(.012*body,.064*body,.43,throat*.7,throat*1.8,.008)
  for(let i=0;i<10;i++){const f=roll();s.blast(.006+f*f*.2*big,(.0006+.0014*roll())*big,(roll()<.5?-1:1)*.3*(1-f)*fast)}
  // The barrel sounds after the shot, a long thin one higher.
  s.tap(.004,clamp(520*(75/mm)**.8*fast,170,1500)*vary,.03+.025*big,.16)
  // The shell tears away through the air.
  if(speed>380)s.hiss(.065-.035*snap,.14-.06*snap,.13*fast,900,5200*fast**.5,.02);else s.hiss(.06,.2,.13,260,1100,.05)
  // The shot rolls back over open land.
  let at=.16+.08*roll();for(let i=0;i<4;i++){s.hiss(at,.07*body+.05*i,.2*.62**i,floor*1.4,top*.5*.65**i+120,.03+.03*i);at+=.13+.15*roll()}
  // Hearing and microphones are overdriven beside a gun.
  const {d}=s;peak(d,1);for(let i=0;i<d.length;i++)d[i]=Math.tanh(d[i]*(2.2+big))
  const low1=1-Math.exp(-TAU*(1950+3700*snap)/body**1.2/shotRate);let y=0;for(let i=0;i<d.length;i++)d[i]=y+=low1*(d[i]-y)
  peak(d,1)
  const open=.31+.15*body,ring=2600*(75/mm)**.75*vary
  s.tap(open,700*(75/mm)**.4,.014,.12);s.tap(open+.03,1500*(75/mm)**.4,.008,.08)
  if(mm<=110)for(const [t,l] of [[.16,.16],[.27,.09],[.35,.06]])s.tap(open+t*(.8+roll()*.4),ring*(.98+roll()*.04),.05*Math.sqrt(mm/50),l)
  for(let i=0,n=shotRate*.05;i<n;i++)d[d.length-1-i]*=i/n
  return peak(d,.95)
}
