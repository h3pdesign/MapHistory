// The sounds of the museum of music, worked out from how each instrument sounds: no recordings. Everything here is plain numbers, so that the tests can hear it too.
// string: a plucked or struck string, its overtones dying away one by one. modal: a bell, bar or drum skin with overtones of its own.
// tone: a pipe, reed, lip or bow that sounds as long as it is fed, as a loop. drum: the circuits of a rhythm machine.
export const rate=32000
/** Cycles a second of a note: 69 is a' at 440, one step is a semitone, parts of a step are allowed. */
export const hertz=note=>440*2**((note-69)/12)
const TAU=Math.PI*2
export const dice=seed=>{let s=Math.floor(seed)%2147483646+1;return ()=>(s=(s*16807)%2147483647)/2147483647}

/** Adds a sine that dies away, decay seconds until a thousandth is left. */
function partial(d,f,amp,decay,phase=0){
  if(f>rate*.46||Math.abs(amp)<1e-5)return
  const w=TAU*f/rate,k=Math.exp(-6.9078/(decay*rate)),c=2*k*Math.cos(w),q=k*k
  const many=Math.min(d.length,Math.ceil(decay*rate*Math.log(Math.abs(amp)/4e-6)/6.9078))
  let b=amp*Math.sin(phase-w)/k,a=amp*Math.sin(phase-2*w)/q
  for(let i=0;i<many;i++){const y=c*b-q*a;d[i]+=y;a=b;b=y}
}
/** Adds noise around a pitch, such as the tap of a hammer or a quill. */
function tap(d,f,width,amp,decay,roll){
  const w=TAU*Math.min(f,rate*.4)/rate,r=Math.exp(-Math.PI*width/rate),c=2*r*Math.cos(w),q=r*r,gain=(1-r)*2,many=Math.min(d.length,Math.ceil(decay*rate*1.2)),fall=Math.exp(-6.9/(decay*rate))
  let a=0,b=0,e=amp
  for(let i=0;i<many;i++){const y=c*b-q*a+gain*(roll()*2-1);a=b;b=y;d[i]+=y*e;e*=fall}
}
/** How strongly a body of wood or metal passes on a frequency: [[centre, strength, width as a part of it]]. */
const through=(body,f)=>body?body.reduce((sum,[at,strong,wide])=>sum+strong*Math.exp(-(((Math.log2(f/at))/wide)**2)),body.base??.35):1
/** Fades both ends and brings the loudest place to 1. */
function finish(d,rise=.0012){
  const n=Math.round(rise*rate),m=Math.min(d.length,Math.round(.03*rate));let most=0
  for(let i=0;i<n;i++)d[i]*=i/n
  for(let i=0;i<m;i++)d[d.length-1-i]*=i/m
  for(const x of d)most=Math.max(most,Math.abs(x))
  for(let i=0;i<d.length;i++)d[i]/=most||1
  return d
}
/** Overtones of a real string lie a little too high, the more the stiffer it is. */
const stretch=(n,stiff)=>n*Math.sqrt((1+stiff*n*n)/(1+stiff))
function string(v,note){
  const f=hertz(note),roll=dice(note*97+7),decay=Math.min(v.longest||9,v.decay*(220/f)**(v.slope??.6)),d=new Float32Array(Math.ceil(Math.min(decay*.9,v.most||5)*rate)),stiff=(v.stiff||0)*(f/220)**1.2
  const many=Math.min(v.many||36,Math.floor(rate*.42/f))
  // A pair of strings is never quite in tune, which makes the tone live.
  for(const [cents,loud,octave] of v.course||[[0,1,0]])for(let n=1;n<=many;n++){
    const g=f*2**(octave+cents/1200)*stretch(n,stiff);if(g>rate*.42)break
    const amp=loud*Math.abs(Math.sin(n*Math.PI*v.pick))/n**v.tilt*Math.exp(-g/(v.soft||1e5))*through(v.body,g)
    const last=decay/(1+(v.damp??.12)*(n-1)+(g/(v.dull||9000))**2)
    // First the string gives its strength away fast, then what is left lasts long.
    partial(d,g,amp*.72,last*.4,roll()*.6);partial(d,g*1.0002,amp*.28,last,roll()*.6)
  }
  for(const noise of v.taps||[])tap(d,...noise,roll)
  // The flat bridge of a sitar: the string rolls off it, and a bright band wanders down through the overtones.
  if(v.buzz)for(let n=2;n<=Math.min(40,many*2);n++){
    const g=f*n;if(g>rate*.42)break
    const w=TAU*g/rate,peak=decay*.34*(1-n/46),wide=.1+decay*.1,to=Math.min(d.length,Math.ceil((peak+wide*3)*rate)),phase=roll()*6
    for(let i=0;i<to;i++){const t=i/rate,e=Math.exp(-(((t-peak)/wide)**2))*Math.min(1,t/.01);d[i]+=v.buzz*e*Math.sin(w*i+phase)/n**.45}
  }
  return {data:finish(d)}
}
function modal(v,note){
  const f=hertz(note),roll=dice(note*53+3),decay=v.decay*(220/f)**(v.slope??.5),d=new Float32Array(Math.ceil(Math.min(decay,v.most||6)*rate))
  for(const [ratio,amp,last,beat] of v.modes){
    partial(d,f*ratio,amp,decay*last,roll()*.5)
    // No bell is perfectly round, so that two tones close together beat.
    if(beat)partial(d,f*ratio+beat,amp*.6,decay*last,roll()*6)
  }
  if(v.tap)tap(d,...v.tap,roll)
  return {data:finish(d,v.rise||.001)}
}
/** A loop that holds whole waves only, so that no seam is heard. */
function tone(v,note){
  const f=hertz(note),waves=Math.max(8,Math.round(f*(v.ranks?1.4:.5))),length=Math.round(rate*waves/f),d=new Float32Array(length),roll=dice(note*31+5)
  for(const [ratio,loud,cents=0,own] of v.ranks||[[1,1]]){
    const at=f*ratio*2**(cents/1200),whole=Math.round(at*length/rate),harm=own||v.harmonics,start=v.ranks?roll()*6:0
    for(let n=1;n<=(typeof harm==='function'?60:harm.length);n++){
      const g=whole*n*rate/length;if(g>rate*.42||g>(v.top||13000))break
      const amp=loud*(typeof harm==='function'?harm(n,g,f):harm[n-1])*through(v.body,g);if(!amp)continue
      const w=TAU*whole*n/length;for(let i=0;i<length;i++)d[i]+=amp*Math.sin(w*i+start*n)
    }
  }
  let most=0;for(const x of d)most=Math.max(most,Math.abs(x));for(let i=0;i<length;i++)d[i]/=most||1
  return {data:d,loop:true}
}

// The sounds of a rhythm machine without recordings: swinging circuits, and noise sent through filters
function filter(d,kind,f,q=.8){
  const w=TAU*f/rate,s=Math.sin(w)/(2*q),c=Math.cos(w),a0=1+s,[b0,b1,b2]=kind==='high'?[(1+c)/2,-(1+c),(1+c)/2]:kind==='low'?[(1-c)/2,1-c,(1-c)/2]:[s,0,-s]
  let x1=0,x2=0,y1=0,y2=0
  for(let i=0;i<d.length;i++){const x=d[i],y=(b0*x+b1*x1+b2*x2+2*c*y1-(1-s)*y2)/a0;x2=x1;x1=x;y2=y1;y1=y;d[i]=y}
  return d
}
const made=(seconds,draw)=>{const d=new Float32Array(Math.ceil(seconds*rate));for(let i=0;i<d.length;i++)d[i]=draw(i/rate);return d}
const square=(f,t)=>(f*t)%1<.5?1:-1,metal=[205.3,304.4,369.6,522.7,540,800]
const drums={
  bass(){let p=0;return made(1.1,t=>{p+=TAU*(49+95*Math.exp(-t/.006)+14*Math.exp(-t/.05))/rate;return Math.sin(p)*Math.exp(-t*4.4)+(t<.003?.35:0)})},
  snare(){const roll=dice(11),hiss=filter(made(.34,t=>(roll()*2-1)*Math.exp(-t*17)),'high',1400);return made(.34,t=>.62*Math.sin(TAU*238*t)*Math.exp(-t*30)+.4*Math.sin(TAU*476*t)*Math.exp(-t*42)).map((x,i)=>x+hiss[i]*.75)},
  clap(){const roll=dice(23);return filter(made(.42,t=>(roll()*2-1)*(t<.03?Math.exp(-(t%.01)*260):Math.exp(-(t-.03)*15)*.72)),'band',1050,1.5)},
  closed(){return filter(filter(made(.09,t=>metal.reduce((s,f)=>s+square(f*1.34,t),0)*Math.exp(-t*72)),'high',7200),'high',6200)},
  open(){return filter(filter(made(.62,t=>metal.reduce((s,f)=>s+square(f*1.34,t),0)*Math.exp(-t*8)),'high',7200),'high',6200)},
  cowbell(){return filter(made(.5,t=>(square(540,t)+square(800,t))*(.6*Math.exp(-t*60)+.4*Math.exp(-t*8.5))),'band',1000,1.1)},
  tom(){let p=0;return made(.55,t=>{p+=TAU*(118+46*Math.exp(-t/.03))/rate;return Math.sin(p)*Math.exp(-t*8.5)})},
  rim(){return filter(made(.06,t=>Math.sin(TAU*1667*t)*Math.exp(-t*110)+.7*square(455,t)*Math.exp(-t*130)),'high',420)}
}
export const drumNames=Object.keys(drums)
/** Works out one note: {data, loop}. voice is one of voices.js. */
export function render(voice,note){
  if(voice.kind==='drum')return {data:finish(drums[note](),.0005)}
  return {string,modal,tone}[voice.kind](voice,note)
}
