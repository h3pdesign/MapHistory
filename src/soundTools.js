// Plain arithmetic for sounds that are worked out in the browser: filters, knocks and tones that join their end to their beginning.
export const TAU=Math.PI*2,rate=32000,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k
/** The same vehicle always sounds the same, and a little different from its neighbour. */
export function dice(text){
  let s=7
  for(const c of text)s=(s*31+c.charCodeAt(0))%2147483646+1
  return ()=>(s=s*16807%2147483647)/2147483647
}
// The body and the sharper mechanical noise resonate in different bands. Read
// the identifier in both directions so adjacent hull numbers and models with
// the same first seed can still have different timbres. These are sound design
// choices, not measured frequencies. Keep the actual engine speed unchanged.
export function vehicleVoice(id){
  const body=dice(id+' body'),edge=dice([...String(id)].reverse().join('')+' edge')
  return [
    {hz:175*3.6**body(),q:1.05+body()*1.25,db:2+body()*2.5},
    {hz:900*3.8**edge(),q:.85+edge()*1.45,db:(edge()>.5?1:-1)*(2.2+edge()*2)}
  ]
}
// Filters that go round twice, so that the end runs into the beginning.
function round(d,step){for(let turn=0;turn<2;turn++)for(let i=0;i<d.length;i++){const v=step(d[i],i,turn);if(turn)d[i]=v}return d}
export function low(d,hz){const k=1-Math.exp(-TAU*hz/rate);let y=0;return round(d,x=>y+=k*(x-y))}
export function high(d,hz){const k=1-Math.exp(-TAU*hz/rate);let y=0;return round(d,x=>x-(y+=k*(x-y)))}
export function band(d,hz,q){
  const w=TAU*hz/rate,a=Math.sin(w)/2/q,b1=-2*Math.cos(w)/(1+a),b2=(1-a)/(1+a),g=a/(1+a);let x1=0,x2=0,y1=0,y2=0
  return round(d,x=>{const y=g*(x-x2)-b1*y1-b2*y2;x2=x1;x1=x;y2=y1;y1=y;return y})
}
/** A pipe open at its end throws the pulse back upside down. */
export function pipe(d,metres,back){
  const n=Math.max(2,Math.round(metres*2/420*rate)),line=new Float32Array(n);let at=0,y=0
  return round(d,x=>{y+=.45*(line[at]-y);const v=x-back*y;line[at]=v;at=(at+1)%n;return v})
}
export const noise=(n,roll)=>{const d=new Float32Array(n);for(let i=0;i<n;i++)d[i]=roll()*2-1;return d}
export const add=(d,other,level)=>{for(let i=0;i<d.length;i++)d[i]+=other[i]*level;return d}
export const each=(d,fn)=>{for(let i=0;i<d.length;i++)d[i]*=fn(i/d.length);return d}
/** Sets the mean to nothing and the loudness to one value. */
export function level(d,want=.2){
  let sum=0,power=0
  for(const v of d)sum+=v
  sum/=d.length
  for(const v of d)power+=(v-sum)**2
  const k=want/Math.sqrt(power/d.length||1)
  for(let i=0;i<d.length;i++){const v=(d[i]-sum)*k;d[i]=Math.abs(v)<.6?v:Math.sign(v)*(.6+.38*Math.tanh((Math.abs(v)-.6)/.38))}
  return d
}
/** Adds one knock at second t: a tone of hz that fades within `fade` seconds, its beginning rounded over `soft` seconds, with hiss of its own. */
export function knock(d,t,hz,fade,loud,{soft=0,hiss=0,roll,drop=0}={}){
  const n=d.length,from=Math.floor(t*rate),long=Math.min(n,Math.ceil(fade*6*rate)),a=Math.exp(-1/(fade*rate)),w=TAU*hz/rate,rise=soft*rate
  let e=loud,p=0
  for(let i=0;i<long;i++){
    const v=e*(Math.cos(p)+(hiss?hiss*(roll()*2-1):0))
    d[(from+i)%n]+=i<rise?v*i/rise:v
    e*=a;p+=w*(1-drop*i/long)
  }
}
/** A tone with whole swings within the loop, and its overtones. */
export function tone(d,hz,loud,parts=[1]){
  const n=d.length
  parts.forEach((part,k)=>{const swings=Math.round(hz*(k+1)*n/rate);if(swings*rate/n<rate*.4)for(let i=0;i<n;i++)d[i]+=Math.sin(TAU*((swings*i/n)%1)+k)*loud*part})
  return d
}
// Smooth random changes of pressure in a circular buffer. Each knot joins with zero slope.
export function wander(d,roll,hz,depth,sampleRate=rate){
  const count=Math.max(3,Math.round(hz*d.length/sampleRate)),first=1+depth*(2*roll()-1)
  let a=first,from=0
  for(let k=1;k<=count;k++){
    const b=k===count?first:1+depth*(2*roll()-1),to=Math.round(k*d.length/count)
    for(let i=from;i<to;i++){const u=(i-from)/(to-from);d[i]*=mix(a,b,u*u*(3-2*u))}
    a=b;from=to
  }
  return d
}
// The bow and the spray meet the same waves. Their rising edges are short and the foam trails behind.
export function crests(n,length,name){
  const roll=dice(name+'crests'),d=new Float32Array(n),count=clamp(Math.round(n/rate/(1.3+length/40)),2,6)
  for(let k=0;k<count;k++){
    const at=Math.floor(n*(k+roll()*.55)/count),span=Math.round(n/count*(.48+roll()*.5)),rise=.08+roll()*.16,loud=.45+.55*roll()
    for(let i=0;i<span;i++){
      const u=i/span,v=u<rise?u/rise:1-(u-rise)/(1-rise)
      d[(at+i)%n]+=loud*v*v*(3-2*v)
    }
  }
  return d
}
/** Water along a hull: a low surge, bubbles close to the hull and spray that lingers after each wave. */
export function wash(length,fast,name){
  const roll=dice(name+'sea'),n=rate*7,wave=crests(n,length,name)
  const d=high(low(noise(n,roll),mix(420,900,fast)),48),foam=band(noise(n,roll),mix(670,1350,fast),.75),spray=high(low(noise(n,roll),6500),1800)
  const lag=Math.round(rate*mix(.24,.08,fast))
  wander(foam,roll,11,.5);wander(spray,roll,23,.55)
  for(let i=0;i<n;i++){
    d[i]*=.56+.25*fast+wave[i]*(1-fast*.65)
    foam[i]*=.28+wave[i]
    spray[i]*=.08+.2*fast+wave[(i+n-lag)%n]**2
  }
  level(d);add(d,level(foam),.24+.17*fast);add(d,level(spray),.13+.14*fast)
  return level(d)
}
