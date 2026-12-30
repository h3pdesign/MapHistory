import {rate,clamp,mix,dice,low,high,band,noise,add,wander,level,knock} from './soundTools.js'

// What an open road adds to the bare beat of a car's engine: harsher exhaust, breath of the carburettors, valves, chain and fan.
// How strong each part is was measured on the recordings in src/cars/recordings.js (standing and at full throttle) and carried over to the cars without one.
const parts=[500,1000,2000,4000,7500],driving=[.58,.42,.32,.28,.15],standing=[.3,.25,.19,.16,.08]
/** d: one round of the cylinders. fires: [second, loudness, cylinder] of each. load: 0 idling to 1. */
export function carVoice(d,fires,e,load,name){
  const roll=dice(name+e.id+'road'),n=d.length,gap=n/rate/fires.length,puff=new Float32Array(n),fade=Math.exp(-1/(clamp(gap*.2,.0006,.02)*rate))
  // The pipe does not swing evenly: pressed at the top, the beat gets the overtones that make it rasp.
  level(d);const push=e.out==='quiet'?3:e.out==='open'?7:5;for(let i=0;i<n;i++)d[i]=Math.tanh(d[i]*push+.25)
  level(d)
  // Each cylinder has its own strength, which gives the many lines between the overtones that every recording shows.
  const own=Array.from({length:e.cylinders},()=>.55+roll()*.9)
  for(const [t,loud,c] of fires)puff[Math.floor(t*rate)%n]+=loud*own[c]
  let v=0;for(let turn=0;turn<2;turn++)for(let i=0;i<n;i++){v=v*fade+puff[i];if(turn)puff[i]=v}
  let peak=0;for(const x of puff)peak=Math.max(peak,x)
  add(d,level(high(puff.slice(),60)),e.out==='quiet'?.45:.8);level(d)
  const calm=e.out==='quiet'?.5:e.air||e.two?1.15:1,steady=mix(.12,.25,load)
  parts.forEach((hz,k)=>{
    const air=band(noise(n,roll),hz*(.92+roll()*.16),.8)
    for(let i=0;i<n;i++)air[i]*=steady+(1-steady)*puff[i]/peak
    add(d,level(air),mix(standing[k],driving[k],load)*calm)
  })
  // No two turns of an engine are alike: the loudness wanders by about a fifth.
  wander(d,roll,7,.275)
  // Rumble of the car itself on its springs
  add(d,level(low(noise(n,roll),90)),mix(.16,.1,load))
  return level(d)
}

/** Contact with the road continues between exhaust pulses. Its loop runs independently of the crankshaft. */
export function road(name){
  const roll=dice(name+'tyres'),n=Math.round(rate*4.7),d=band(noise(n,roll),380+roll()*180,.62)
  const grit=band(noise(n,roll),1700+roll()*600,.55),body=new Float32Array(n)
  wander(d,roll,1.3,.28);wander(grit,roll,8,.52)
  for(let i=0;i<5;i++){
    const t=roll()*n/rate,loud=.4+.6*roll()
    knock(body,t,74+roll()*28,.042,loud,{soft:.005,hiss:.25,roll,drop:.3})
    knock(body,t+.09+.08*roll(),92,.028,loud*.62,{soft:.004,drop:.3})
  }
  level(d);add(d,level(grit),.36);add(d,level(low(body,380)),.2)
  return level(d)
}
