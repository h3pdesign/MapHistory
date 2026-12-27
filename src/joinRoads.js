import {holds} from './landscape.js'
import {measured} from './vectorMap.js'

// Leads the roads of the maps to the streets of a city plan. The sources of the roads are some hundred metres off, so
// a road would pass beside the gate that it led to, or end beside a street that goes on from the town as the same road.
const rad=Math.PI/180,METRES=111195
// A road moves at most so many metres, one whose course is certain fewer. It bends over at least LEAST metres, and
// meets a street that reaches out of the town no further than FAR metres before it.
const MOST=600,SURE=150,LEAST=900,FAR=3000,STEP=80,PAST=25

// Where main streets end outside the ground of the town, or at its edge, as [longitude, latitude, rank].
export function gates(grounds,streets){
  const out=[],inside=(x,y)=>grounds.some(g=>holds(g.areas,x,y))
  for(const {rank,lines} of streets)if(rank<3)for(const {points:p} of lines){
    const n=p.length
    if(n<4)continue
    for(const [x,y,a,b] of [[p[0],p[1],p[2],p[3]],[p[n-2],p[n-1],p[n-4],p[n-3]]]){
      const wide=Math.cos(y*rad),dx=(x-a)*wide,dy=y-b,long=Math.hypot(dx,dy)*METRES||1
      if(!inside(x+dx/long*PAST/wide,y+dy/long*PAST))out.push([x,y,rank])
    }
  }
  return out
}
// The road without its part in the town, its ends led to the streets there. The same road if none is near.
export function joined(road,grounds,ends,box){
  const {points:p,centre:[lon,lat],reach}=road,[w,s,e,n]=box
  if(!ends.length||lon+reach<w||lon-reach>e||lat+reach<s||lat-reach>n)return [road]
  const wide=Math.cos((s+n)/2*rad),inside=([x,y])=>x>w&&x<e&&y>s&&y<n&&grounds.some(g=>holds(g.areas,x,y)),most=road.course===1?SURE:MOST
  // Short steps near the town, so that the road can bend there.
  const dots=[]
  for(let i=0;i<p.length;i+=2){
    if(i){
      const a=p[i-2],b=p[i-1],long=Math.hypot((p[i]-a)*wide,p[i+1]-b)*METRES,parts=Math.min(400,Math.ceil(long/STEP))
      for(let k=1;k<parts;k++)dots.push([a+(p[i]-a)*k/parts,b+(p[i+1]-b)*k/parts])
    }
    dots.push([p[i],p[i+1]])
  }
  const runs=[]
  let run=[]
  for(const dot of dots){
    if(!inside(dot))run.push(dot)
    else if(run.length||!runs.length){runs.push(run);run=[]}
  }
  runs.push(run)
  if(runs.length<2)return [road]
  const far=(a,b)=>Math.hypot((a[0]-b[0])*wide,a[1]-b[1])*METRES
  let moved=false
  // Leads the last point of a run to the best street.
  const lead=line=>{
    let best=null,along=0
    for(let i=line.length-1;i>=0&&along<FAR;i--){
      if(i<line.length-1)along+=far(line[i],line[i+1])
      for(const end of ends){
        const off=far(line[i],end),cost=off+.15*along+80*end[2]
        if(off<most&&(!best||cost<best.cost))best={cost,off,end,i}
      }
    }
    if(!best)return line
    moved=true
    const out=line.slice(0,best.i+1),at=out.at(-1),by=[best.end[0]-at[0],best.end[1]-at[1]],over=Math.max(LEAST,best.off*4)
    let past=0
    for(let i=out.length-1;i>=0;i--){
      if(i<out.length-1)past+=far(line[i],line[i+1])
      if(past>over)break
      const t=1-past/over,part=t*t*(3-2*t)
      out[i]=[out[i][0]+by[0]*part,out[i][1]+by[1]*part]
    }
    return out
  }
  const lines=runs.map((line,i)=>{
    if(line.length&&i<runs.length-1)line=lead(line)
    if(line.length&&i)line=lead([...line].reverse()).reverse()
    return line
  })
  if(!moved)return [road]
  const {round,flat,about,later,...rest}=road
  return lines.filter(l=>l.length>1).map(l=>({...rest,...measured(l.flat(),1e7),kind:road.kind}))
}
