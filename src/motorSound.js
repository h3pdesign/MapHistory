// The sound of engines, screws, tracks and sails, worked out in the browser from the data in src/motors.js. No recordings, nothing to load.
// Every sound is a few seconds that join without a seam: each firing of each cylinder at its moment, then the pipe it goes through, the valves,
// the blades of the propeller, the links of the tracks. Everything up to motorLoops() is plain arithmetic, so src/motors.test.js can measure it.
const TAU=Math.PI*2,rate=32000,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k
/** The same vehicle always sounds the same, and a little different from its neighbour. */
function dice(text){
  let s=7
  for(const c of text)s=(s*31+c.charCodeAt(0))%2147483646+1
  return ()=>(s=s*16807%2147483647)/2147483647
}
// Filters that go round twice, so that the end runs into the beginning.
function round(d,step){for(let turn=0;turn<2;turn++)for(let i=0;i<d.length;i++){const v=step(d[i],i,turn);if(turn)d[i]=v}return d}
function low(d,hz){const k=1-Math.exp(-TAU*hz/rate);let y=0;return round(d,x=>y+=k*(x-y))}
function high(d,hz){const k=1-Math.exp(-TAU*hz/rate);let y=0;return round(d,x=>x-(y+=k*(x-y)))}
function band(d,hz,q){
  const w=TAU*hz/rate,a=Math.sin(w)/2/q,b1=-2*Math.cos(w)/(1+a),b2=(1-a)/(1+a),g=a/(1+a);let x1=0,x2=0,y1=0,y2=0
  return round(d,x=>{const y=g*(x-x2)-b1*y1-b2*y2;x2=x1;x1=x;y2=y1;y1=y;return y})
}
/** A pipe open at its end throws the pulse back upside down. */
function pipe(d,metres,back){
  const n=Math.max(2,Math.round(metres*2/420*rate)),line=new Float32Array(n);let at=0,y=0
  return round(d,x=>{y+=.45*(line[at]-y);const v=x-back*y;line[at]=v;at=(at+1)%n;return v})
}
const noise=(n,roll)=>{const d=new Float32Array(n);for(let i=0;i<n;i++)d[i]=roll()*2-1;return d}
const add=(d,other,level)=>{for(let i=0;i<d.length;i++)d[i]+=other[i]*level;return d}
const each=(d,fn)=>{for(let i=0;i<d.length;i++)d[i]*=fn(i/d.length);return d}
/** Sets the mean to nothing and the loudness to one value. */
function level(d,want=.2){
  let sum=0,power=0
  for(const v of d)sum+=v
  sum/=d.length
  for(const v of d)power+=(v-sum)**2
  const k=want/Math.sqrt(power/d.length||1)
  for(let i=0;i<d.length;i++){const v=(d[i]-sum)*k;d[i]=Math.abs(v)<.6?v:Math.sign(v)*(.6+.38*Math.tanh((Math.abs(v)-.6)/.38))}
  return d
}
/** Adds one knock at second t: a tone of hz that fades within `fade` seconds, its beginning rounded over `soft` seconds, with hiss of its own. */
function knock(d,t,hz,fade,loud,{soft=0,hiss=0,roll,drop=0}={}){
  const n=d.length,from=Math.floor(t*rate),long=Math.min(n,Math.ceil(fade*6*rate)),a=Math.exp(-1/(fade*rate)),w=TAU*hz/rate,rise=soft*rate
  let e=loud,p=0
  for(let i=0;i<long;i++){
    const v=e*(Math.cos(p)+(hiss?hiss*(roll()*2-1):0))
    d[(from+i)%n]+=i<rise?v*i/rise:v
    e*=a;p+=w*(1-drop*i/long)
  }
}
/** A tone with whole swings within the loop, and its overtones. */
function tone(d,hz,loud,parts=[1]){
  const n=d.length
  parts.forEach((part,k)=>{const swings=Math.round(hz*(k+1)*n/rate);if(swings*rate/n<rate*.4)for(let i=0;i<n;i++)d[i]+=Math.sin(TAU*((swings*i/n)%1)+k)*loud*part})
  return d
}

/** Engines with cylinders at a speed: exhaust, valves or diesel knock, blower and propeller. rpm is that of the crankshaft. load: 0 idling to 1. */
function cylinders(e,rpm,load,name,{prop,electric}={}){
  const roll=dice(name+e.id+rpm),own=dice(name+e.id),cycle=(e.two?60:120)/rpm,rounds=Math.max(3,Math.round((e.big&&rpm<200?4:2.6)/cycle)),n=Math.round(rounds*cycle*rate),d=new Float32Array(n),clicks=new Float32Array(n)
  const count=e.cylinders,size=e.litres/count,open=e.out==='stub'?1:e.out==='open'?.7:e.out==='pipe'?.4:.15
  // Large cylinders give a deep, long beat, small ones a short high one.
  const hz=clamp(118*size**-.3*(1+open*.6),46,300),fade=clamp(.0052*size**.28*(1.25-open*.5),.0025,.05),soft=mix(.0022,.0002,open)*Math.min(1.6,size**.3)
  const parts=Array.from({length:count},(_,c)=>({at:e.angles?e.angles[c]:c/count,loud:(1+(own()-.5)*.24)*((e.banks?+e.banks[c]:/[VH]/.test(e.form)?c%2:0)?.74:1),hz:hz*(1+(own()-.5)*.1),tick:(e.air?2300:1700)*(1+(own()-.5)*.5)}))
  const uneven=mix(e.diesel?.16:.3,.09,load),valves=e.sleeve?.012:e.air?.11:.05
  for(let r=0;r<rounds;r++)for(const c of parts){
    const t=((r+c.at)*cycle+(roll()-.5)*cycle*.012*(2-load)+cycle)%(rounds*cycle),loud=c.loud*(1+(roll()-.5)*2*uneven)
    knock(d,t,c.hz,fade,loud,{soft,hiss:(.22+.5*open)*(.5+load*.5),roll})
    if(open===1&&roll()<.06)knock(d,t,c.hz*2.1,fade*.5,loud*.8,{hiss:1,roll})
    if(e.diesel){const k=e.big?.6:1;knock(clicks,t,(e.big?620:1350)*(c.tick/1700),.0016/k,.34*loud*(1.2-.4*load),{hiss:.5,roll});knock(clicks,t,(e.big?1500:2900)*(c.tick/1700),.0009/k,.2*loud,{hiss:.4,roll})}
    if(!e.two)for(const late of [.36,.72])knock(clicks,(t+late*cycle)%(rounds*cycle),c.tick,.0011,valves*(.7+roll()*.6))
  }
  pipe(d,(e.out==='stub'?.35:e.out==='open'?1.1:e.big?5:2.6)*(1+(own()-.5)*.2),e.out==='quiet'?.6:.45)
  low(d,(e.out==='stub'?6500:e.out==='open'?4200:e.out==='pipe'?1900:850)*(e.big?.6:1)*(.6+.4*load))
  level(d,.2);add(d,clicks,.2*(1.15-.35*load)*(e.big?.8:1))
  const turn=rpm/60
  if(e.blower)tone(d,turn*(e.two?26:77),e.blower*load*.6,[1,.3])
  if(electric)tone(d,turn*22,.03*(.4+load),[1,.5,.25])
  high(d,38)
  if(prop){
    // Each blade pushes the air as it passes. Near the speed of sound at its tip this turns from a hum into a rip.
    const pass=turn*prop.gear*prop.blades,beats=Math.max(1,Math.round(pass*n/rate)),tip=Math.PI*prop.wide*turn*prop.gear/340,wide=clamp(.42/(Math.PI*prop.wide*turn*prop.gear),.0006,.02)*rate,air=new Float32Array(n),swish=band(noise(n,roll),520,.6)
    for(let b=0;b<beats;b++){const mid=b*n/beats,loud=1+(b%prop.blades?0:.12);for(let i=-Math.ceil(wide*4);i<wide*4;i++){const x=i/wide;air[(Math.round(mid)+i+n)%n]-=loud*x*Math.exp(-x*x)}}
    beat(swish,beats)
    add(d,level(air,.2),clamp(tip-.18,.05,.95)*(.55+.45*load));add(d,level(swish,.2),.12+.4*clamp(tip-.3,0,.6))
  }
  return level(d)
}
/** Lets a sound swell with each of so many beats. */
const beat=(d,beats)=>each(d,p=>.35+.65*Math.max(0,Math.cos(TAU*beats*p))**2)
/** Links of steel or rubber that run over the wheels, on both sides. */
function tracks({link,rubber},speed,name){
  const roll=dice(name+'track'),own=Array.from({length:7},()=>[420+roll()*500,1300+roll()*1200,2900+roll()*1900]),pace=speed/link,links=Math.max(20,Math.round(pace*3)),n=Math.round(links/pace*rate),d=new Float32Array(n),k=rubber?.16:1,seconds=n/rate
  for(const side of [0,.43])for(let i=0;i<links;i++){
    const t=((i+side+(roll()-.5)*.24)/pace+seconds)%seconds,loud=.45+roll()*.9,[a,b,c]=own[(i+(side?3:0))%7]
    knock(d,t,95+link*200,.012,loud*.9,{hiss:.6,roll});knock(d,t,a,.011,loud*.5*k);knock(d,t,b,.007,loud*.42*k);knock(d,t,c,.004,loud*.3*k)
  }
  if(!rubber)for(let s=0;s<2;s++){
    // A dry pin squeals now and then.
    const from=roll()*seconds,long=.18+roll()*.3,hz=780+roll()*700
    let p=0
    for(let i=0;i<long*rate;i++){const q=i/long/rate;p+=TAU*hz*(1+.05*Math.sin(q*9))/rate;d[(Math.floor(from*rate)+i)%n]+=.13*Math.sin(p)*Math.sin(Math.PI*q)**2*(1+.5*Math.sin(p*2))}
  }
  return level(low(d,rubber?1500:6000))
}
/** Water along a hull: rush that swells and falls, at the bow of a fast ship a steady roar. fast 0 to 1. */
function water(length,fast,name){
  const roll=dice(name+'sea'),n=rate*7,d=low(noise(n,roll),mix(420,900,fast)),spray=high(noise(n,roll),1500),waves=clamp(Math.round(7/(2+length/28)),1,4)
  each(d,p=>1+.45*(1-fast*.6)*Math.sin(TAU*waves*p)+.2*Math.sin(TAU*3*p+2));each(spray,p=>(.5+.5*Math.sin(TAU*waves*p-.7))**3)
  return level(add(level(d),level(spray),.1+.16*(1-fast)),.2)
}
/** Steam engines with pistons, turbines, and what the screws or paddle wheels do. */
function steam(m,load,name){
  const roll=dice(name+m.plant),rpm=m.rpm*(.94+dice(name)()*.12)*mix(.35,1,load),turn=60/rpm,{plant,length}=m,big=clamp(length/200,.15,1.3)
  if(/side|simple|triple|mixed|unknown/.test(plant)){
    const count=plant==='side'?2:plant==='simple'?2:length>170?4:3,rounds=Math.max(2,Math.round(6/turn)),n=Math.round(rounds*turn*rate),d=new Float32Array(n),hiss=new Float32Array(n),seconds=n/rate,fast=clamp(rpm/300,0,1)
    const own=Array.from({length:count},()=>[.7+roll()*.5,roll()])
    for(let r=0;r<rounds;r++)for(let c=0;c<count;c++)for(const half of [0,.5]){
      // Pistons are pushed from both ends: two beats a turn for each.
      const t=((r+c/count/(count===2?2:1)+half+(roll()-.5)*.01)*turn+seconds)%seconds,loud=own[c][0]*(half?.8:1)
      knock(d,t,mix(92,60,Math.min(1,big)),.05*(1-fast*.6),loud,{soft:.006,drop:.3});knock(d,(t+turn*.03)%seconds,240+own[c][1]*180,.02,loud*.42,{soft:.001});knock(d,t,900+own[c][1]*700,.006,loud*.26)
      const from=Math.floor(t*rate),long=Math.floor(turn*.36*rate)
      for(let i=0;i<long;i++)hiss[(from+i)%n]+=(roll()*2-1)*loud*Math.sin(Math.PI*i/long)**2
    }
    level(d);add(d,level(band(hiss,plant==='side'?900:1500,.7)),plant==='side'?.45:.36)
    if(plant==='side'){const floats=Math.round(16+length/12)*rounds,slap=new Float32Array(n);for(let i=0;i<floats;i++)knock(slap,i*seconds/floats,120,.03,.7+roll()*.5,{hiss:2.4,soft:.012,roll});add(d,level(low(slap,1300)),.6)}
    else blades(d,rounds*4,roll,.3)
    if(plant==='mixed')tone(d,430,.012,[1,.4])
    return level(high(d,38))
  }
  const rounds=Math.max(4,Math.round(4/turn)),n=Math.round(rounds*turn*rate),d=low(noise(n,roll),mix(260,140,Math.min(1,big))),fan=band(noise(n,roll),m.light?620:mix(430,240,Math.min(1,big)),.8),jet=high(low(noise(n,roll),3800),1300)
  // Fans that press air into the boilers, the hum of the casing and the teeth of the gears
  level(d);add(d,level(fan),plant==='nuclear'?.15:.35+.4*load*(m.light?1.2:.8));add(d,level(jet),(m.light?.16:.07)*load)
  blades(d,rounds*(length>200?4:3),roll,.32)
  const gear=(length>200?250:190)/turn*(1+(roll()-.5)*.12)
  if(m.geared||plant==='nuclear')tone(d,gear,.018*(.4+load),[1,.35,.12])
  if(plant==='electric'){tone(d,100*mix(.45,1,load),.05,[1,.45,.3,.12]);tone(d,1210*mix(.45,1,load),.007)}
  if(!m.geared&&plant==='turbine')tone(d,rpm/60*31,.02,[1,.4])
  return level(d)
}
/** The blades of a screw as they pass the hull. */
function blades(d,beats,roll,loud){const n=d.length,wash=low(noise(n,roll),190);each(wash,p=>(.5+.5*Math.cos(TAU*beats*p))**3);return add(d,level(wash),loud)}
/** Wood that works: the slip and stick of a joint, heard through a plank. */
function creak(d,t,roll,big){
  const n=d.length,long=.25+roll()*.8,first=26+roll()*40,hz=mix(620,210,big)*(.8+roll()*.5);let s=0
  while(s<long){const q=s/long;knock(d,(t+s)%(n/rate),hz,.009,Math.sin(Math.PI*q)*(.6+roll()*.5));knock(d,(t+s)%(n/rate),hz*2.7,.004,Math.sin(Math.PI*q)*.3);s+=1/(first*(1+q*.8))}
}
/** Wind in the canvas and ropes. */
function wind(length,name){
  const roll=dice(name+'wind'),n=rate*9,big=clamp(length/75,.1,1),d=band(noise(n,roll),mix(620,330,big),.7),whistle=band(noise(n,roll),mix(1500,880,big)*(.9+roll()*.2),14),flaps=new Float32Array(n)
  each(d,p=>.7+.25*Math.sin(TAU*2*p)+.18*Math.sin(TAU*5*p+1));each(whistle,p=>(.5+.5*Math.sin(TAU*3*p+.6))**2)
  for(let i=0;i<Math.round(4+6*(1-big));i++)knock(flaps,roll()*9,mix(110,55,big),.03,.5+roll()*.6,{hiss:1.6,soft:.008,roll})
  return level(add(add(level(d),level(whistle),.22),low(flaps,700),.12))
}
function timber(length,name){
  const roll=dice(name+'wood'),d=new Float32Array(rate*11),big=clamp(length/70,0,1)
  for(let i=0;i<Math.round(3+big*7);i++)creak(d,roll()*11,roll,big)
  return level(d,.09)
}
/** Oars: the catch, the pull through the water, the knock on the pins. */
function oars(length,name){
  const roll=dice(name+'oars'),stroke=60/(length>25?26:30),strokes=4,seconds=stroke*strokes,n=Math.round(seconds*rate),d=new Float32Array(n),pull=low(noise(n,roll),800),men=clamp(Math.round(length),4,34)
  for(let s=0;s<strokes;s++)for(let i=0;i<men;i++){
    const t=(s*stroke+.15+roll()*.09*(1+length/40)+seconds)%seconds
    knock(d,t,170+roll()*120,.02,.5+roll()*.4,{hiss:2.2,soft:.004,roll});knock(d,(t+stroke*.36)%seconds,310+roll()*160,.012,.4+roll()*.3)
  }
  each(pull,p=>Math.max(0,Math.sin(TAU*((p*strokes)%1)-.6))**1.5)
  return level(add(level(low(d,2600)),level(pull),.8))
}
function jet(load,name,burn,passes){
  const roll=dice(name+'jet'),n=rate*4,rpm=mix(3000,8700,load),d=low(noise(n,roll),mix(500,2400,load)),deep=band(noise(n,roll),mix(120,210,load),.7),tear=high(low(noise(n,roll),5200),1100)
  level(d);add(d,level(deep),.9);add(d,level(tear),.3*load)
  tone(d,rpm/60*27,.05,[1,.2]);tone(d,rpm/60,.03,[1,.3])
  // A pulse jet fires about 45 times a second.
  if(burn==='pulse')each(d,p=>.15+Math.max(0,Math.sin(TAU*((p*180)%1)))**2)
  // The blades of a rotor beat, those of a fast airscrew hum.
  if(passes){const turns=Math.max(1,Math.round(passes*4));if(passes<40)each(d,p=>.45+Math.max(0,Math.sin(TAU*((p*turns)%1)))**3);else tone(d,passes,.16,[1,.6,.4,.2])}
  return level(d)
}
/**
 * The sound of one vehicle: loops {data, copies, idle, run, slow, fast}. idle and run are how loud it is standing and under way, slow and fast how quickly it is
 * played then. drive comes from src/motors.js, name keeps two vehicles of one type a little apart.
 */
export function motorLoops(m,name='',passing=false){
  // What comes by in a battle is under way already and far off, so one loop does.
  const list=[],put=(make,idle,run,slow=1,fast=1,copies=1)=>{if(!passing||!list.length&&run)list.push({data:make(),idle:passing?0:idle,run,slow,fast,copies})}
  const roll=()=>m.tracks&&put(()=>tracks(m.tracks,4.2,name),0,m.tracks.rubber?.34:.52,.2,1)
  if(m.drive==='motor'){
    const all=m.engines.reduce((sum,e)=>sum+e.count,0),sea=m.at==='sea',cruise=sea?.92:m.at==='air'?.88:.82
    for(const e of m.engines){
      const run=e.rpm*cruise,loud=clamp((e.litres*e.count)**.13*.62,.45,1)*Math.sqrt(e.count/all),copies=Math.min(e.count,4)
      put(()=>cylinders(e,e.idle,0,name,m),loud*.62,0,1,1.9,copies);put(()=>cylinders(e,run,1,name,m),0,loud,.5,1,copies)
    }
    roll()
    if(sea)put(()=>water(m.length,.8,name),.12,.5)
  }else if(m.drive==='steam'){
    const loud=clamp(.55+m.length/500,.55,.95)
    put(()=>steam(m,0,name),loud*.6,0,1,1.8);put(()=>steam(m,1,name),0,loud,.5,1);put(()=>water(m.length,m.light?1:.6,name),.14,.5)
    if(m.sails)put(()=>wind(m.length,name),.08,.2)
  }else if(m.drive==='jet'){put(()=>jet(0,name,m.burn,m.beat),.5,0,1,1.7,m.count);put(()=>jet(1,name,m.burn,m.beat),0,1,.55,1,m.count);roll()}
  else if(m.drive==='glide'){put(()=>beat(wind(12,name),90),.1,.7,.8,1.15)}
  else{
    const small=clamp(m.length/60,.3,1)
    put(()=>water(m.length,m.deep?.3:.35,name),m.deep?.1:.35,m.deep?.25:.6)
    if(m.deep)put(()=>level(tone(tone(new Float32Array(rate*3),96,1,[1,.5,.3]),377,.4,[1,.3])),.2,.55,.6,1)
    if(m.drive==='sail'||m.sails)put(()=>wind(m.length,name),.2,m.drive==='sail'?.55:.2)
    if(m.drive==='oars')put(()=>oars(m.length,name),0,.75,.7,1)
    put(()=>timber(m.length,name),.5*small,.9*small)
  }
  return list
}
export const loopRate=rate
/** Tones of a steam whistle or horn. Ships of 200 m and more sound between 70 and 200 Hz, small ones higher, as the rules for whistles ask (33 CFR 86.01). */
export const hornOf=(length,name)=>{const k=dice(name+'horn'),low=length>=200?mix(125,78,clamp((length-200)/120,0,1)):length>=75?mix(280,140,(length-75)/125):mix(520,300,clamp(length/75,0,1)),f=low*(.95+k()*.1);return k()<.45?[f,f*1.26,f*1.5]:k()<.6?[f,f*1.19]:[f]}

// The loops of what came by last in a battle. A worker works them out, so that the picture does not falter.
const kept=new Map()
let worker
function work(m,name){
  const here=()=>kept.set(name,motorLoops(m,name,true))
  try{
    if(worker===undefined){
      worker=new Worker(new URL('./motorWorker.js',import.meta.url),{type:'module'})
      worker.onmessage=({data:[name,loops]})=>kept.set(name,loops)
      worker.onerror=()=>{worker=null;for(const [id,loops] of kept)if(!loops)kept.delete(id)}
    }
    if(worker)worker.postMessage([m,name]);else here()
  }catch{worker=null;here()}
}
/** The loops of a vehicle that comes by, or nothing as long as they are being made. Ask again a moment later. */
export function passingLoops(m,name){
  const loops=kept.get(name)
  if(!kept.has(name)){kept.set(name,null);if(kept.size>12)kept.delete(kept.keys().next().value);work(m,name);return kept.get(name)}
  if(loops){kept.delete(name);kept.set(name,loops)}
  return loops
}
/** Plays it. out: {audio, to}, where to is the place it is led to. Has to be made after the press of a button. */
export function motor(m,{audio,to},name='',{passing,alive}={}){
  const out=audio.createGain(),dull=audio.createBiquadFilter(),side=audio.createStereoPanner?.(),nodes=[]
  dull.frequency.value=16000;out.gain.value=0
  const from=(passing||motorLoops(m,name)).map(l=>{
    const gain=audio.createGain(),buffer=audio.createBuffer(1,l.data.length,rate);buffer.copyToChannel(l.data,0);gain.gain.value=0;gain.connect(dull)
    const roll=dice(name+nodes.length),sources=Array.from({length:l.copies},(_,i)=>{const s=audio.createBufferSource(),off=l.copies>1?1+(roll()-.5)*.016:1;s.buffer=buffer;s.loop=true;s.connect(gain);s.start(0,roll()*buffer.duration);nodes.push(s);return {s,off}})
    return {...l,gain,sources}
  })
  dull.connect(out);(side?out.connect(side):out).connect(to)
  const slow=m.engines?.[0].big||m.drive==='steam'?1.8:m.drive==='jet'?2.4:1,tank=!!m.tracks
  // speed: 0 stopped, 1 idling, 2 under way. The sound follows it step by step.
  let speed=0,want=0,timer=0,since=0,drift=0,pitch=1,still=0
  function step(first){
    if(alive&&!alive())return stop()
    const now=audio.currentTime,dt=.06
    since+=dt
    if(want===2&&speed>=1&&since<1.1+slow*.9);else speed+=clamp(want-speed,-dt/(slow*(speed>1?.9:.7)),dt/(speed<1?slow*.8:slow*1.5))
    drift+=(Math.sin(since*.7)*.5+Math.sin(since*1.9+1)*.5-drift)*.05
    const go=clamp(speed-1,0,1)*(tank?1-.16*(drift+1)*.5:1-.012*drift),k=clamp((go-.12)/.4,0,1),turn=Math.min(1,speed)
    for(const l of from){
      const crank=l.idle&&speed<1&&!l.run?Math.max(.25,turn):1,fade=l.idle&&l.run?mix(l.idle,l.run,go):l.idle?l.idle*Math.cos(k*Math.PI/2):l.run*(l.slow<.4?Math.sqrt(go):Math.sin(k*Math.PI/2))
      l.gain.gain.setTargetAtTime(fade*Math.min(1,turn*1.4),now,.05)
      const play=(l.idle&&l.run?mix(l.slow,l.fast,go):l.idle?mix(l.slow,l.fast,go)*crank:mix(l.slow,l.fast,go))*pitch
      for(const {s,off} of l.sources)s.playbackRate.setTargetAtTime(play*off,now,first?.001:.05)
    }
    if(!want&&speed<=0){if(still++>4)stop()}else still=0
  }
  function stop(){clearInterval(timer);timer=0;for(const s of nodes)try{s.stop()}catch{}(side||out).disconnect();made.on=false;made.ended=true}
  function horn(){
    const at=audio.currentTime+.05,tones=hornOf(m.length,name),long=m.length>150?2.1:1.3
    for(const f of tones)for(const [part,loud] of [[1,.5],[2,.34],[3,.2],[4,.1],[5,.05]]){
      const o=audio.createOscillator(),g=audio.createGain();o.frequency.setValueAtTime(f*part*.94,at);o.frequency.exponentialRampToValueAtTime(f*part,at+.18)
      g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(loud*.3/tones.length,at+.16);g.gain.setValueAtTime(loud*.3/tones.length,at+long);g.gain.exponentialRampToValueAtTime(.0005,at+long+.5)
      o.connect(g).connect(to);o.start(at);o.stop(at+long+.6);if(part===5&&f===tones.at(-1))o.onended=()=>g.disconnect()
    }
  }
  const made={
    on:true,ended:false,
    /** Starts, idles for a moment and gets under way. What passes in a battle is under way at once. */
    start(){want=2;since=0;if(passing)speed=2;else{out.gain.setTargetAtTime(1,audio.currentTime,.02);if(m.horn)horn()}step(true);timer||=setInterval(step,60)},
    /** Runs down. at once: is cut off within a moment. */
    stop(quick){want=0;made.on=false;if(quick){out.gain.setTargetAtTime(0,audio.currentTime,.05);clearInterval(timer);setTimeout(stop,250)}},
    /** Where it is heard: far in metres, pan from -1 to 1, tune above 1 while it comes closer. */
    place(far,pan=0,tune=1){const now=audio.currentTime;pitch=tune;out.gain.setTargetAtTime(1/(1+(far/130)**1.25),now,.12);dull.frequency.setTargetAtTime(Math.max(300,16000/(1+far/220)),now,.12);side?.pan.setTargetAtTime(clamp(pan,-.8,.8),now,.12)}
  }
  return made
}
