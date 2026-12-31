// Real recordings in place of sounds that were worked out. src/recordings.js names them, src/recordingFiles.js loads them for the website and
// TV/MotorSound.swift for Apple TV. Everything here is plain arithmetic on mono samples at 32 kHz. Whatever is not loaded gives nothing,
// and the calculated sound takes its place.
import {recordings} from './recordings.js'
import {TAU,rate,clamp,dice,level} from './soundTools.js'

const bank=new Map()
/** Grows with each recording, so that sounds made without it are made again. */
export let version=0
export const has=name=>bank.has(name)
export const known=name=>name in recordings
/** Takes the decoded file. A loop is closed, of single sounds the beginning of each is looked up, as decoders add a little silence in front. */
export function put(name,data){
  const r=recordings[name]
  if(!r||!data?.length)return
  bank.set(name,r.loop?closed(data,r.loop):r.takes.map(([from,to])=>take(data,from,to)))
  version++
}
/** Joins the end to the beginning. The file goes on after the loop, and that rest is faded into its first part without a dip or a swell. */
function closed(data,seconds){
  const skip=Math.round(.06*rate),n=Math.min(Math.round(seconds*rate),data.length-skip-rate*.1|0),fade=Math.min(data.length-skip-n,Math.round(.3*rate)),d=data.slice(skip,skip+n)
  let ab=0,aa=1e-9,bb=1e-9
  for(let i=0;i<fade;i++){const a=data[skip+i],b=data[skip+n+i];ab+=a*b;aa+=a*a;bb+=b*b}
  const alike=clamp(ab/Math.sqrt(aa*bb),0,1)
  for(let i=0;i<fade;i++){const u=(i+.5)/fade,v=1-u;d[i]=(data[skip+i]*u+data[skip+n+i]*v)/Math.sqrt(u*u+v*v+2*u*v*alike)}
  return d
}
function take(data,from,to){
  const a=Math.max(0,Math.round((from-.03)*rate)),b=Math.min(data.length,Math.round((to+.03)*rate));let peak=0
  for(let i=a;i<b;i++)peak=Math.max(peak,Math.abs(data[i]))
  let start=a;const end=Math.min(b,a+Math.round(.12*rate));while(start<end&&Math.abs(data[start])<peak*.12)start++
  return data.slice(Math.max(a,start-Math.round(.002*rate)),b)
}
/** The value between two samples. */
const between=(d,x)=>{const i=Math.floor(x),a=d[i],b=d[i+1]??0;return a+(b-a)*(x-i)}

/** A loop, played tune times as fast, from a place of its own for each id. Its end still joins its beginning. */
export function loopOf(name,id,tune=1){
  const d=bank.get(name)
  if(!d)return
  const n=Math.max(1,Math.round(d.length/tune)),out=new Float32Array(n),from=dice(id+name)()*d.length,step=d.length/n
  for(let i=0;i<n;i++){const x=(from+i*step)%d.length,k=Math.floor(x),a=d[k],b=d[(k+1)%d.length];out[i]=a+(b-a)*(x-k)}
  return level(out)
}
/** A loop as often as it goes into n samples, a little faster or slower, so that it ends where they end. */
export function fit(loop,n){
  if(loop.length===n)return loop
  const times=Math.max(1,Math.round(n/loop.length)),step=times*loop.length/n
  return Float32Array.from({length:n},(_,i)=>{const x=i*step%loop.length,k=Math.floor(x);return loop[k]+(loop[(k+1)%loop.length]-loop[k])*(x-k)})
}
/** Adds a single sound to d at second t. to: samples a second of d, long: after how many seconds it has faded. Gives false when it is not loaded. */
export function lay(d,name,t,loud,{seed=1,tune=1,to=rate,long=9,round=false}={}){
  const takes=bank.get(name)
  if(!takes)return false
  const s=takes[Math.abs(Math.floor(seed))%takes.length],step=tune*rate/to,at=Math.round(t*to),n=Math.min(Math.floor((s.length-1)/step),Math.round(long*to)),fade=Math.max(1,Math.min(n,Math.round(.25*n)))
  for(let i=0;i<n;i++){
    const k=at+i,left=n-i
    if(k<0||!round&&k>=d.length)continue
    d[k%d.length]+=between(s,i*step)*loud*(left<fade?(left/fade)**2:1)
  }
  return true
}
/** How long a single sound lasts. */
export const lasts=(name,seed=1,tune=1)=>{const t=bank.get(name);return t?t[Math.abs(Math.floor(seed))%t.length].length/rate/tune:0}
/** The loudest twentieth of a second gets this strength, and no sample passes .95. */
export function strike(d,want,to=rate){
  const w=Math.round(to*.05);let sum=0,best=1e-9
  for(let i=0;i<d.length;i++){sum+=d[i]**2-(i>=w?d[i-w]**2:0);best=Math.max(best,sum)}
  const k=want/Math.sqrt(best/w)
  for(let i=0;i<d.length;i++){const v=d[i]*k,a=Math.abs(v);d[i]=a<.7?v:Math.sign(v)*(.7+.25*Math.tanh((a-.7)/.25))}
  const end=Math.min(d.length,Math.round(.03*to));for(let i=0;i<end;i++)d[d.length-1-i]*=i/end
  return d
}

/**
 * Recordings of one kind of gun were made near and far, on dull and on sharp film. This gives a shot from sample `from` on the share of its strength above
 * 1,200 Hz (bright, 0 to 1) and the seconds until nine tenths of it are over (long), so that it is the calibre that tells them apart.
 */
function shape(d,{bright,long,from=0},to=rate){
  const n=d.length,k=1-Math.exp(-TAU*1200/to),low=new Float32Array(n);let y=0,z=0,aa=1e-9,ab=0,bb=1e-9
  for(let i=from;i<n;i++){y+=k*(d[i]-y);z+=k*(y-z);low[i]=z;const h=d[i]-z;aa+=z*z;ab+=z*h;bb+=h*h}
  // How strong the upper part has to be: bright=g²bb/(aa+2g·ab+g²bb)
  const a=bb*(1-bright),b=-2*ab*bright,c=-aa*bright,g=clamp((-b+Math.sqrt(b*b-4*a*c))/(2*a),.12,3.2)
  for(let i=from;i<n;i++)d[i]=low[i]+g*(d[i]-low[i])
  // Dies away faster or slower.
  const step=Math.round(to*.005),e=[];for(let i=from;i<n;i+=step){let sum=0;for(let j=i;j<Math.min(n,i+step);j++)sum+=d[j]**2;e.push(sum)}
  const over=fall=>{let sum=0,part=0,i=0;const f=e.map((v,j)=>v*Math.exp(-2*fall*j*.005));for(const v of f)sum+=v;while(i<f.length&&part<sum*.9)part+=f[i++];return i*.005}
  let least=-2.2,most=40;for(let i=0;i<14;i++){const fall=(least+most)/2;if(over(fall)>long)least=fall;else most=fall}
  for(let i=from;i<n;i++)d[i]*=Math.exp(-(i-from)/to*(least+most)/2)
  return d
}

// Which recording is heard ------------------------------------------------------
/** The recording of a gun nearest in calibre, and how much slower or faster it is played for the rest of the way. */
function nearest(names,mm){
  const name=names.filter(has).reduce((a,b)=>!a||Math.abs(Math.log(recordings[b].mm/mm))<Math.abs(Math.log(recordings[a].mm/mm))?b:a,'')
  return name&&[name,clamp((recordings[name].mm/mm)**.4,.62,1.5)]
}
export const heavy=['gun37','gun75','gun105','gun155','gun203']
/** A gun that was loaded with a shell. sharp above 1 for a fast one. */
export function gunShot(mm,seed,{want=.42,sharp=1,most=4}={}){
  const found=nearest(heavy,mm)
  if(!found)return
  const [name,fit]=found,tune=clamp(fit*sharp**.25,.6,1.6)*(.985+.03*dice('gun'+seed)()),d=new Float32Array(Math.ceil(Math.min(most,lasts(name,seed,tune))*rate))
  lay(d,name,0,1,{seed,tune})
  return strike(shape(d,{bright:clamp(.36*(37/mm)**.6*sharp**.45,.04,.6),long:clamp(.38*(mm/37)**.5*sharp**-.25,.2,most*.6)}),want)
}
/** A muzzle loader. */
export function cannonOf(pounds,seed,{short=false,old=false,bronze=false,early=0,want=.48}={}){
  if(!has('cannon'))return
  const tune=clamp((18/pounds)**.16*(short?.88:1),.62,1.5)*(.985+.03*dice('cannon'+seed)()),long=lasts('cannon',seed,tune)*(short?.7:1),d=new Float32Array(Math.ceil((early+long)*rate))
  if(early)lay(d,'lock',0,.12,{seed,long:.09})
  lay(d,'cannon',early,1,{seed,tune,long})
  // Coarse powder burned slowly, short barrels sound hollow, bronze rings on.
  return strike(shape(d,{bright:clamp(.36*(3/pounds)**.24*(short?.68:old?.72:1),.05,.6),long:.6*(pounds/32)**.28*(short?.52:bronze?1.2:1),from:Math.floor(early*rate)}),want)
}
// name, tune, seconds, strength, share above 1,200 Hz, seconds until most of it is over
const arms={match:['musket',.86,1.5,.22,.24,.24],flint:['musket',1,1.4,.24,.32,.21],flintrifle:['musket',1.12,1.3,.22,.4,.19],cap:['musket',1.18,1.3,.21,.42,.19],powder:['rifle',.88,1.4,.2,.42,.22],rifle:['rifle',1,1.6,.2,.62,.19],carbine:['rifle',1.14,1,.18,.66,.15],auto:['mg',1,.7,.17,.6,.08],light:['mg',1.3,.55,.17,.66,.06],pistol:['pistol',1,.6,.18,.5,.09]}
/** A shot of the small arms of src/smallArms.js. early: seconds from the lock to the bang. */
export function armShot(kind,to,seed,early){
  const [name,tune,long,want,bright,over]=arms[kind]
  if(!has(name))return
  const roll=dice(kind+seed),d=new Float32Array(Math.ceil((early+Math.min(long,lasts(name,seed,tune)))*to))
  if(early>.02)lay(d,'lock',0,.16,{seed,to,long:.09})
  lay(d,name,early,1,{seed,to,long,tune:tune*(.97+.06*roll())})
  return strike(shape(d,{bright,long:over,from:Math.floor(early*to)},to),want,to)
}
/** A rocket that leaves its rail and flies off, or nothing. */
export function rocketShot(seed){
  const d=new Float32Array(rate*4.4|0)
  return lay(d,'rocket-by',0,1,{seed})?strike(d,.3):undefined
}
/** Recordings of the engine e that moves m: idling and at work, with how many firings a second they were made. */
function engineOf(m,e){
  if(m.at==='air'||m.prop)return e.form==='R'||e.angles&&e.air?['radial-idle','radial']:['inline-idle','inline']
  if(m.tank||m.tracks)return ['tank-idle',e.diesel?'tank-diesel':'tank-petrol']
  if(m.at==='sea'){
    // The recording with the nearer beat: slow engines chug, fast ones hum.
    const fast=e.cylinders*e.rpm/(e.two?60:120)>60
    return e.big?['ship-engine',fast?'boat':'ship-engine']:fast?['boat-idle','boat']:e.cylinders<2?['hot-bulb','hot-bulb']:['launch','launch']
  }
  if(m.at==='rail')return ['loco-idle','loco']
  return e.cylinders<3?['twin','twin']:['car-idle','car']
}
export function engineLoop(m,e,rpm,load,name){
  const [idle,run]=engineOf(m,e),pick=(load?[run,idle]:[idle,run]).find(has)
  if(!pick)return
  const firing=e.cylinders*rpm/(e.two?60:120)
  return loopOf(pick,name+e.id+load,clamp(firing/recordings[pick].hz,.7,1.65))
}
// Of the three engines with pistons, the one with the nearest number of turns.
const steamPlant=({plant,rpm})=>plant==='side'?'paddle':!/simple|triple|mixed|unknown/.test(plant)?'turbine':rpm<110?'steam-engine':rpm>142?'steam-engine-fast':'steamship'
export function steamLoop(m,rpm,load,name){
  const pick=steamPlant(m)
  return loopOf(pick,name+load,clamp(rpm/(recordings[pick]?.rpm||rpm),.75,1.35)*(load?1:.85))
}
/** The recording for the horn of a train without steam: one for two tones that follow each other, one for a chord. A high single tone is a whistle. */
export const hornFile=cry=>Array.isArray(cry[0])?'horn':cry.length<2&&cry[0]>700?'whistle':'air-horn'
/** The names of all recordings that a vehicle, ship or unit of src/motors.js may need, so that they can be loaded first. */
export function needs(m){
  const list=new Set(),want=(...names)=>names.forEach(n=>known(n)&&list.add(n))
  for(const e of m.engines||[])want(...engineOf(m,e))
  if(m.tracks)want('tracks')
  if(m.at==='sea')want('wake')
  if(m.at==='rail'||m.drive==='rail')want('rails')
  if(m.power==='steam'&&m.drive!=='torpedo')want('chuff','simmer','whistle')
  else if(m.cry)want(hornFile(m.cry))
  if(m.drive==='steam')want(steamPlant(m),'wake','ship-horn')
  if(m.horn)want('ship-horn')
  if(m.drive==='jet')want(...m.geared?['gas-turbine']:['jet-idle','jet',m.beat?'rotor':'',m.burn==='rocket'?'rocket':''])
  if(m.power==='electric'&&m.drive==='rail'||m.electric)want('electric','electric-idle')
  if(m.drive==='torpedo')want('torpedo','torpedo-fire',m.power==='electric'?'sub-motor':'')
  if(m.deep)want('sub-motor')
  if(m.beat==='drum')want(m.drive==='march'?'snare':'drum')
  if(/sail|oars|rig/.test(m.drive)||m.sails)want('wake','wind','canvas','timber','bell','oar')
  if(m.drive==='glide')want('wind')
  if(m.drive==='march')want('step')
  if(m.drive==='ride')want('gallop')
  if(m.drive==='launch')want('rocket','jet')
  if(m.drive==='event')want('explosion','bomb-fall','shell-by','splash','cannon','rocket-by')
  return [...list]
}
/** Whom to name beside a vehicle: [name with licence, page], each once. */
export const creditsOf=m=>[...new Map(needs(m).flatMap(n=>recordings[n].from).map(f=>[f.by+' ('+f.licence+')',f.url])).entries()]
export const gunNeeds=[...heavy,'cannon','lock','bolt','musket','rifle','mg','pistol','explosion','bow','arrow-hit','sword','catapult','ratchet','timber','thud','rocket-by'].filter(known)
