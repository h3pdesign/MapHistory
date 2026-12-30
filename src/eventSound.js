import {TAU,rate,clamp,mix,dice,low,high,noise,add,each,level,knock} from './soundTools.js'
import {has,lasts,lay} from './recorded.js'

// Bombs, shells, missiles and mines, each heard once from beginning to end by someone who stands a few hundred metres aside. drive comes from src/motors.js.
const speedOfSound=340
/** Noise through a filter whose tone moves: hz(t) and loud(t) by the second. */
function rush(d,from,to,hz,loud,roll,q=.35){
  let a=0,b=0
  for(let i=Math.floor(from*rate);i<Math.min(d.length,to*rate);i++){const t=i/rate,f=2*Math.sin(Math.PI*Math.min(5000,hz(t))/rate),x=roll()*2-1;a+=f*b;b+=f*(x-a-q*b);d[i]+=b*loud(t)}
}
function whistle(d,from,to,hz,loud){let p=0;for(let i=Math.floor(from*rate);i<Math.min(d.length,to*rate);i++){const t=i/rate;p+=TAU*hz(t)/rate;d[i]+=(Math.sin(p)+.25*Math.sin(2*p))*loud(t)}}
/** An explosion. size 0 for a grenade to 1 for the largest bombs, water: under the sea, where the gas swells and shrinks and a column falls back. */
function blast(d,at,size,roll,{water=false,earth=true}={}){
  const from=Math.floor(at*rate),long=d.length-from
  if(long<rate*.1)return
  if(has('explosion')){
    lay(d,'explosion',at,(water?1.6:3)*(.7+.5*size),{seed:roll()*99,tune:mix(1.35,.78,size)*(water?.72:1)})
    if(water)lay(d,'splash',at+.35,1.4,{seed:roll()*99,tune:mix(1.1,.75,size)})
    return
  }
  const crack=noise(long,roll),body=noise(long,roll);let y=0,z=0
  for(let i=0;i<long;i++){
    const t=i/rate,k=water?.03:.05+.55*Math.exp(-t*(9-5*size)),fade=Math.exp(-t/(.22+size*.9))
    y+=k*(body[i]-y);z+=.35*(y-z)
    d[from+i]+=(water?0:crack[i]*Math.exp(-t/.018)*.9)+z*fade*(water?5:2.6)*Math.min(1,t/.003)
    if(water)d[from+i]+=(crack[i]-body[i])*.22*Math.max(0,Math.sin(Math.PI*clamp((t-.5)/2.6,0,1)))**1.5
  }
  knock(d,at,72-size*34,.09+size*.22,1.5,{drop:.5,soft:.002})
  if(water)for(const [late,loud] of [[.42+size*.4,.8],[.75+size*.7,.4]])knock(d,at+late,48,.1,loud,{drop:.3,soft:.02})
  else if(earth)for(let i=0;i<30+size*60;i++){const t=at+.5+roll()**1.4*(1.2+size*1.8);if(t<d.length/rate-.1)knock(d,t,500+roll()*2200,.006,.16*roll(),{hiss:1.5,roll})}
}
/** Something falls or flies to its goal at t with so many m/s at the end. Its tone climbs with the speed and drops as it goes by. */
function comes(d,from,at,speed,hz,roll,{deep=false,aside=260,beat=0,loud=1,file}={}){
  // The recording ends where it strikes.
  if(file&&has(file)){
    const seed=roll()*99,tune=clamp((hz/700)**.3,.75,1.35),long=lasts(file,seed,tune),part=new Float32Array(d.length)
    lay(part,file,Math.max(0,at-long),loud*1.3,{seed,tune});const end=Math.floor(at*rate);for(let i=0;i<end;i++)d[i]+=part[i]*Math.min(1,(end-i)/400)
    return
  }
  const way=t=>{const left=at-t,v=speed*(1-.05*left),z=v*left,r=Math.hypot(z,aside);return [v/speed/Math.max(.24,1-v/speedOfSound*z/r),aside/r*Math.min(1,(t-from)/.4)]}
  const swing=t=>beat?.35+.65*Math.abs(Math.sin(Math.PI*beat*t)):1
  rush(d,from,at,t=>hz*(deep?.5:1.1)*way(t)[0],t=>way(t)[1]*loud*(deep?2.2:1.1)*swing(t),roll)
  if(!deep)whistle(d,from,at,t=>hz*way(t)[0]*(1+.004*Math.sin(TAU*7*t)),t=>way(t)[1]*loud*.33*swing(t))
}
const makers={
  bomb({mass,fire,thin},roll){
    const size=clamp(Math.log10(mass/5)/3.4,0,1),speed=clamp(120+38*Math.log(mass+1)/Math.LN2*.62,120,310),d=new Float32Array(rate*(5.6+size*2.4)|0)
    comes(d,0,3.6,speed,mix(1150,430,size),roll,{deep:thin,beat:thin?5:0,loud:.5,file:thin?'':'bomb-fall'})
    if(fire){for(let i=0;i<9;i++)knock(d,3.6+roll()*.5,900+roll()*1500,.02,.7);rush(d,3.9,d.length/rate,()=>3600,t=>.35*Math.min(1,(t-3.9)*2)*(.7+.3*Math.sin(t*41)*Math.sin(t*17))*Math.min(1,(d.length/rate-t)*2),roll,1)}
    else blast(d,3.6,size,roll)
    return d
  },
  atom(_,roll){const d=new Float32Array(rate*11);rush(d,0,2.6,()=>500,t=>.12*Math.min(1,t),roll,1);blast(d,2.8,1,roll,{earth:false});const roar=low(noise(d.length,roll),260);each(roar,p=>{const t=p*11-2.9;return t<0?0:Math.min(1,t/.5)*Math.exp(-t/2.8)*(1+.3*Math.sin(t*5))});return add(d,level(roar),1.8)},
  shot({size,burst,way},roll){
    // Black powder far off, then the ball, stones or links of chain through the air
    const d=new Float32Array(rate*4.6|0);if(!lay(d,'cannon',.05,1.5,{seed:roll()*99,tune:mix(1.3,.9,size)}))blast(d,.05,.25*size,roll,{earth:false});each(d,()=>.55)
    if(way==='swarm')for(let i=0;i<9;i++)comes(d,.45,1.35+roll()*.35,300,1500+roll()*1600,roll,{aside:40+roll()*60,loud:.3})
    else comes(d,.4,1.6,280,mix(900,420,size),roll,{aside:60,beat:way==='chain'?13:way==='bar'?9:0})
    if(way==='swarm')for(let i=0;i<45;i++)knock(d,1.5+roll()*.7,300+roll()*900,.012,.5+roll()*.5,{hiss:1.2,roll})
    else if(burst){blast(d,1.65,.3,roll,{earth:false});for(let i=0;i<30;i++)knock(d,1.9+roll()*.8,700+roll()*1600,.008,.4*roll(),{hiss:1,roll})}
    else{knock(d,1.62,80,.08,1.6,{drop:.4,hiss:.5,roll});for(let i=0;i<14;i++)knock(d,1.62+roll()*.35,380+roll()*900,.014,.6*roll(),{hiss:.8,roll})}
    return d
  },
  shell({size,burst,ring},roll){
    // Faster than sound: a crack as it goes by, then the rush behind it. The largest ones roll like a train.
    const heavy=size>.5,d=new Float32Array(rate*(heavy?7.4:4.4)|0),pass=heavy?1.9:.5,hit=pass+(heavy?1.5:.7)
    if(has('shell-by'))comes(d,0,hit,340,heavy?380:900,roll,{file:'shell-by',loud:.8})
    else if(heavy)rush(d,0,hit,t=>mix(330,210,t/hit),t=>1.9*Math.min(1,t/1.4)*(.75+.25*Math.sin(TAU*9*t)),roll,.8)
    else knock(d,pass,1900,.004,1.6,{hiss:1.5,roll})
    if(!has('shell-by'))rush(d,heavy?.4:pass,hit,t=>mix(heavy?1500:3800,heavy?500:900,clamp((t-pass+.2)/(hit-pass),0,1)),t=>(heavy?.5:1)*Math.exp(-Math.max(0,t-pass)*2.2),roll)
    if(ring){for(const [k,loud] of [[1,1],[1.62,.8],[2.41,.6],[3.7,.45],[5.2,.3]])knock(d,hit,410*k*(1.1-size*.4),.22/k**.5,loud,{soft:.0004});knock(d,hit,110,.05,1.2,{hiss:2.5,roll})}
    if(!ring||heavy)blast(d,hit+(ring?.05:0),burst==='air'?.25:clamp(size,.2,1),roll,{earth:burst!=='air'})
    if(burst==='air')for(let i=0;i<12;i++)comes(d,hit+.05,hit+.5+roll()*.7,240,1700+roll()*1500,roll,{aside:60+roll()*90,loud:.18})
    return d
  },
  rocket({howl,size,black},roll){
    const d=new Float32Array(rate*6),end=3.1
    const real=lay(d,'rocket-by',.05,1.6,{seed:roll()*99,tune:black?.85:1.1,long:end+.4})
    rush(d,.05,end,t=>mix(black?900:1500,500,t/end),t=>(real?.35:1.5)*Math.min(1,t*12)*Math.exp(-t*(black?.35:.8)),roll,1);if(black)each(d,p=>.7+.3*Math.sin(p*230)*Math.sin(p*91))
    if(howl)for(const k of [1,1.5,2.02])whistle(d,.05,end,t=>k*mix(560,300,clamp(t/2.2,0,1))*(1+.02*Math.sin(TAU*11*t)),t=>.5/k*Math.min(1,t*6)*Math.exp(-t*.7))
    blast(d,end,size,roll);return d
  },
  // The pulse jet comes near, falls silent, and what then follows is wind and the blow.
  buzz(_,roll){const d=new Float32Array(rate*9.4|0),off=4,end=6;for(let t=.05;t<off;t+=1/45){const near=.12+.88*(t/off)**2;knock(d,t,115,.006,near*1.3,{hiss:1.3,roll});knock(d,t,560,.004,near*.6,{hiss:1,roll})}rush(d,off,end,t=>mix(500,1100,(t-off)/2),t=>.25+.3*(t-off)/2,roll);blast(d,end,.75,roll);return d},
  // Faster than its own sound: it strikes first, and is heard coming afterwards.
  late(_,roll){const d=new Float32Array(rate*9|0);knock(d,.5,1500,.006,2,{hiss:2,roll});blast(d,.56,.8,roll);rush(d,1.3,8.8,t=>mix(1500,170,clamp((t-1.3)/5,0,1)),t=>1.1*Math.min(1,(t-1.3)*3)*Math.exp(-(t-1.3)*.42),roll,.9);return d},
  mine({mass,falls,bounces},roll){
    const size=clamp(Math.log10(mass/20)/2.4,.3,1),hit=bounces?3.6:falls?2.6:2.2,d=new Float32Array(rate*(hit+4.6)|0),splash=(t,loud)=>{if(lay(d,'splash',t,loud*1.5,{seed:roll()*99}))return;knock(d,t,95,.06,loud,{drop:.4,hiss:.6,roll});rush(d,t,t+.9,()=>1700,s=>loud*Math.min(1,(s-t)*30)*Math.exp(-(s-t)*4.5),roll,1)}
    if(bounces)[0,.8,1.4,1.85].forEach((t,i)=>splash(.1+t,1-i*.16));else if(falls)splash(.1,1)
    else{rush(d,0,hit,()=>700,t=>.22+.14*Math.sin(TAU*.8*t),roll,1);for(const t of [.5,.62,1.4,1.47])knock(d,t,780+roll()*500,.05,.5);}
    if(falls||bounces)for(let i=0;i<40;i++)knock(d,.8+roll()*(hit-1),450+roll()*900,.014,.22*roll(),{drop:-.5,soft:.002})
    blast(d,hit,size,roll,{water:true});return d
  }
}
/** The whole sound as one row of numbers at loopRate. */
export function eventSound(m,name){
  const roll=dice(name+m.kind),d=makers[m.kind](m,roll)
  // Two diffuse returns. A submerged impact has a longer, darker response.
  const wet=m.kind==='mine',a=Math.round(rate*(.032+roll()*.035)),b=Math.round(rate*(.12+roll()*.095))
  let near=0,far=0
  for(let i=a;i<d.length;i++){
    near+=(d[i-a]-near)*(wet?.12:.35)
    if(i>=b)far+=(d[i-b]-far)*(wet?.055:.16)
    d[i]+=near*.18+far*(wet?.19:.115)
  }
  high(d,38)
  let peak=0;for(const v of d)peak=Math.max(peak,Math.abs(v))
  if(!peak)return d
  // Pressed together, so that the way there is not lost beside the blow, and no louder than an engine.
  let power=0;for(let i=0;i<d.length;i++){d[i]=.95*Math.tanh(d[i]/peak*3);power+=d[i]**2}
  const k=Math.min(1,.2/Math.sqrt(power/d.length));for(let i=0;i<d.length;i++)d[i]*=k
  for(let i=0;i<rate*.004;i++)d[i]*=i/(rate*.004)
  const end=rate*.5;for(let i=0;i<end;i++)d[d.length-1-i]*=i/end
  return d
}
/** Plays it once. alive() giving false stops it, done() is called at the end. */
export function playEvent(m,{audio,to},name,{alive,done}){
  const d=eventSound(m,name),s=audio.createBufferSource(),buffer=audio.createBuffer(1,d.length,rate),gain=audio.createGain();buffer.copyToChannel(d,0);s.buffer=buffer;gain.gain.value=.8
  const watch=setInterval(()=>{if(alive&&!alive())s.stop()},200)
  s.onended=()=>{clearInterval(watch);gain.disconnect();done?.()}
  s.connect(gain).connect(to);s.start(audio.currentTime+.05)
  return {start(){},stop(){gain.gain.setTargetAtTime(0,audio.currentTime,.05);s.stop(audio.currentTime+.25)}}
}
