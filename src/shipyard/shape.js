import {round,lineAt,resample} from '../resolution/plan.js'

/** Shape of a hull from measured numbers. All in feet: x forward from the after end of the lower gun deck, z up from the top of the keel. */
export const level=v=>typeof v==='function'?v:Array.isArray(v)?x=>lineAt(v,x):()=>v
/** A height some feet above another line. */
export const above=(line,by)=>x=>level(line)(x)+by
/** Half sections from level lines of the half-breadth plan: every level has a height and [x, half breadth] points. */
export function fromLevels(levels,{keel=.6}={}){
  const rows=levels.map(l=>({z:level(l.z),half:l.half}))
  return x=>{
    const points=[[keel,0]]
    for(const r of rows){
      const z=r.z(x),h=Math.max(keel,lineAt(r.half,x))
      if(z>points.at(-1)[1]+.15)points.push([h,z])
    }
    return round(points,5)
  }
}
/** Half sections from the frames of a body plan, each {x, points: [[half breadth, height]…]} from the keel up. */
export function fromFrames(frames,count=60){
  const shapes=frames.map(f=>({x:f.x,points:resample(round(f.points),count)}))
  return x=>{
    const at=Math.max(shapes[0].x,Math.min(shapes.at(-1).x,x))
    let i=1
    while(i<shapes.length-1&&shapes[i].x<at)i++
    const [a,b]=[shapes[i-1],shapes[i]],part=(at-a.x)/(b.x-a.x)
    return a.points.map((p,k)=>p.map((v,j)=>v+(b.points[k][j]-v)*part))
  }
}
/** Inner face of the side. thick gives the thickness of frames and planking at a height. */
export function inner(curve,thick){
  return curve.map(([y,z],i)=>{
    const a=curve[Math.max(0,i-1)],b=curve[Math.min(curve.length-1,i+1)],n=Math.hypot(b[0]-a[0],b[1]-a[1])||1,t=thick(z)
    return [y-(b[1]-a[1])/n*t,z+(b[0]-a[0])/n*t]
  }).filter((p,i,l)=>p[0]>.2&&(i===0||p[1]>=l[0][1]-.5))
}
/** Outline of a deck seen from above, from the sections, closed with a round bow at stemX. */
export function outlineAt(section,z,from,to,stemX,{full=2.4,power=.62}={}){
  const half=x=>{const c=section(x),h=z(x);for(let i=1;i<c.length;i++)if(c[i][1]>=h){const [a,b]=[c[i-1],c[i]];return a[0]+(b[0]-a[0])*(h-a[1])/((b[1]-a[1])||1)}return c.at(-1)[0]}
  const list=Array.from({length:23},(_,i)=>from+(to-from)*i/22).map(x=>[x,half(x)]),end=list.at(-1)[1]
  return round([...list,...(stemX>to?[.3,.55,.75,.9,1].map(t=>[to+(stemX-to)*t,Math.max(.4,end*(1-t**full)**power)]):[])],3)
}
