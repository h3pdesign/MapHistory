import proj4 from 'proj4'
import {category,period,periods} from './symbols.js'

// The records of the Danish register for the heat map, see scripts/heritage.py. Positions are metres in UTM 32N.
const utm='+proj=utm +zone=32 +ellps=GRS80 +units=m +no_defs'
export const toMetres=([lon,lat])=>proj4(utm,[lon,lat])
export const toDegrees=point=>proj4(utm).inverse(point)

const sums=steps=>{
  const out=new Int32Array(steps.length)
  let value=0
  for(let i=0;i<steps.length;i++)out[i]=value+=steps[i]
  return out
}
/** Opens the file. place gives records at the same position the same number, so that they count as one location. */
export function unpack({date,types,spans,sets,id,x,y,set,ref,protected:kept}){
  const finds=sets.map(s=>Array.from({length:s.length/2},(_,i)=>{
    const [group,type]=types[s[i*2]],item=[group,type,...spans[s[i*2+1]]]
    return {item,kind:category(item),period:period(item)}
  }))
  const data={date,finds,kept,ref,count:id.length,id:sums(id),x:sums(x),y:sums(y),set:Int32Array.from(set),place:new Int32Array(id.length),places:0}
  const seen=new Map()
  for(let i=0;i<data.count;i++){
    const key=data.x[i]*1e7+data.y[i]
    let place=seen.get(key)
    if(place===undefined)seen.set(key,place=seen.size)
    data.place[i]=place
  }
  data.places=seen.size
  data.cells=grid(data)
  return data
}

const none={kind:'Other sites',period:'Undated'}
export const matches=(finds,kind,era)=>(finds.length?finds:[none]).some(f=>(!kind||f.kind===kind)&&(!era||f.period===era))
/** Records with a find of this kind from this period. The same find must meet both. */
export function choose({finds,set,count},kind='',era=''){
  const fits=finds.map(f=>matches(f,kind,era)),out=new Int32Array(count)
  let n=0
  for(let i=0;i<count;i++)if(fits[set[i]])out[n++]=i
  return out.slice(0,n)
}
/** How many records each kind and each period has, given the other choice. */
export function tally({finds,set,count},kind,era){
  const often=new Int32Array(finds.length),kinds=new Map(),eras=new Map(Object.keys(periods).map(k=>[k,0]))
  for(let i=0;i<count;i++)often[set[i]]++
  finds.forEach((f,i)=>{
    const list=f.length?f:[none]
    for(const k of new Set(list.filter(f=>!era||f.period===era).map(f=>f.kind)))kinds.set(k,(kinds.get(k)||0)+often[i])
    for(const p of new Set(list.filter(f=>!kind||f.kind===kind).map(f=>f.period)))eras.set(p,(eras.get(p)||0)+often[i])
  })
  return {kinds:[...kinds].filter(([,n])=>n).sort((a,b)=>b[1]-a[1]),eras:[...eras].filter(([,n])=>n)}
}

export const CELL=1000,RADIUS=10
/**
 * Distinct locations within RADIUS km of the middle of each cell of 1 km. Each location counts where its own cell lies,
 * so a value may be off by those at the very edge of the circle.
 */
export function density(data,chosen,[west,south,east,north]){
  const w=Math.ceil((east-west)/CELL),h=Math.ceil((north-south)/CELL),from=new Float64Array((w+1)*h),counted=new Uint8Array(data.places)
  for(const i of chosen){
    const c=Math.floor((data.x[i]-west)/CELL),r=Math.floor((data.y[i]-south)/CELL)
    if(counted[data.place[i]])continue
    counted[data.place[i]]=1
    if(c<0||r<0||c>=w||r>=h)continue
    from[r*(w+1)+c+1]++
  }
  // Each row as a running total, so that a line of the circle is one subtraction.
  for(let r=0;r<h;r++)for(let c=1;c<=w;c++)from[r*(w+1)+c]+=from[r*(w+1)+c-1]
  const values=new Float32Array(w*h)
  for(let d=-RADIUS;d<=RADIUS;d++){
    const reach=Math.floor(Math.sqrt(RADIUS*RADIUS-d*d))
    for(let r=Math.max(0,-d);r<Math.min(h,h-d);r++)for(let c=0;c<w;c++){
      const row=(r+d)*(w+1)
      values[r*w+c]+=from[row+Math.min(w,c+reach+1)]-from[row+Math.max(0,c-reach)]
    }
  }
  return {w,h,west,south,values,locations:counted.reduce((a,b)=>a+b,0)}
}
export function densityAt({w,h,west,south,values},x,y){
  const c=Math.floor((x-west)/CELL),r=Math.floor((y-south)/CELL)
  return c<0||r<0||c>=w||r>=h?0:values[r*w+c]
}
const round=(n,digits)=>{const step=10**Math.max(0,Math.floor(Math.log10(Math.max(1,n)))-digits+1);return Math.round(n/step)*step}
/** Upper end of the colours: only the densest half percent of the inhabited cells lies above it. */
export function topOf({values}){
  const sorted=values.filter(v=>v>0).sort()
  return Math.max(4,round(sorted[Math.floor(sorted.length*.995)]||0,2))
}
// The colours change faster among low values, where most of the country lies.
export const CURVE=.6
export const ticks=top=>[0,.25,.5,.75,1].map(f=>round(top*f**(1/CURVE),2))

// Records by square kilometre, to find those near a point quickly.
function grid({x,y,count}){
  const west=x.reduce((a,b)=>Math.min(a,b),Infinity),south=y.reduce((a,b)=>Math.min(a,b),Infinity)
  const w=Math.floor((x.reduce((a,b)=>Math.max(a,b),-Infinity)-west)/CELL)+1,h=Math.floor((y.reduce((a,b)=>Math.max(a,b),-Infinity)-south)/CELL)+1
  const start=new Int32Array(w*h+1),order=new Int32Array(count),cell=i=>Math.floor((y[i]-south)/CELL)*w+Math.floor((x[i]-west)/CELL)
  for(let i=0;i<count;i++)start[cell(i)+1]++
  for(let i=0;i<w*h;i++)start[i+1]+=start[i]
  const next=start.slice()
  for(let i=0;i<count;i++)order[next[cell(i)]++]=i
  return {west,south,w,h,start,order}
}
/** The nearest record within reach metres that passes the test, with all others at the same position. */
export function near({x,y,place,cells:{west,south,w,h,start,order}},px,py,reach,test=()=>true){
  const clamp=(v,top)=>Math.max(0,Math.min(top-1,Math.floor(v/CELL)))
  const c0=clamp(px-reach-west,w),c1=clamp(px+reach-west,w),r0=clamp(py-reach-south,h),r1=clamp(py+reach-south,h)
  let best=-1,limit=reach
  const here=[]
  for(let pass=0;pass<2;pass++)for(let r=r0;r<=r1;r++)for(let k=start[r*w+c0];k<start[r*w+c1+1];k++){
    const i=order[k]
    if(!test(i))continue
    if(pass){if(best>=0&&place[i]===place[best])here.push(i);continue}
    const d=Math.hypot(x[i]-px,y[i]-py)
    if(d<limit){limit=d;best=i}
  }
  return here
}

/** Lines of the map files: first point, then steps, in 1/unit degree. Gives metres. */
export function metres(line,unit){
  const out=new Float64Array(line.length)
  let lon=0,lat=0
  for(let i=0;i<line.length;i+=2){
    lon+=line[i];lat+=line[i+1]
    const [x,y]=toMetres([lon/unit,lat/unit])
    out[i]=x;out[i+1]=y
  }
  return out
}
