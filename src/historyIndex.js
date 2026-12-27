// Pure helpers for the event index. The whole index stays in memory, so these
// run on every filter change and have to stay quick for tens of thousands of rows.
const rad=Math.PI/180
export const byRank=(a,b)=>b[4]-a[4]||a[0]-b[0]

// First row at or after a year, in rows sorted by year.
export function firstFrom(rows,year){
  let lo=0,hi=rows.length
  while(lo<hi){
    const mid=lo+hi>>1
    if(rows[mid][0]<year)lo=mid+1
    else hi=mid
  }
  return lo
}

// Group rows on the sphere, most important first, so that no two groups lie
// closer than the given angle. The result depends only on the zoom step and
// not on the view, which keeps markers still while the globe turns.
export function cluster(ranked,angle){
  const size=2*Math.sin(Math.min(angle,Math.PI)/2),groups=[]
  // Each cell leads to its last group and each group to the one before, or -1. Numbers in arrays are several times
  // faster than a Map, which counts with every new zoom step.
  const mask=2**Math.ceil(Math.log2(2*ranked.length+2))-1,last=new Int32Array(mask+1).fill(-1),before=new Int32Array(ranked.length)
  // Cells that share a number only add candidates, because the distance decides.
  const cell=(i,j,k)=>{
    const n=Math.imul(i,73856093)^Math.imul(j,19349663)^Math.imul(k,83492791)
    return (n^n>>>15)&mask
  }
  for(const row of ranked){
    const [x,y,z]=row.v??=vector(row)
    const i=Math.floor((x+1)/size),j=Math.floor((y+1)/size),k=Math.floor((z+1)/size)
    let best=-1,near=size*size
    for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++)for(let d=k-1;d<=k+1;d++){
      for(let n=last[cell(a,b,d)];n>=0;n=before[n]){
        const v=groups[n].v,gap=(v[0]-x)**2+(v[1]-y)**2+(v[2]-z)**2
        if(gap<near){near=gap;best=n}
      }
    }
    if(best>=0){groups[best].items.push(row);continue}
    const key=cell(i,j,k)
    before[groups.length]=last[key]
    last[key]=groups.length
    groups.push({v:row.v,point:[row[5],row[6]],items:[row]})
  }
  return groups
}
function vector(row){
  const c=Math.cos(row[6]*rad)
  return [c*Math.cos(row[5]*rad),c*Math.sin(row[5]*rad),Math.sin(row[6]*rad)]
}

// Share of each category in a group, largest first, as parts of a full turn.
export function mix(items){
  const counts=new Map()
  for(const row of items)counts.set(row[3],(counts.get(row[3])||0)+1)
  let at=0
  return [...counts].sort((a,b)=>b[1]-a[1]).map(([id,n])=>[id,at/items.length,(at+=n)/items.length])
}

// What a search shows beside the event it found: the events closest to it in place and time, a few from each place.
// A century counts as much as 2.5 degrees. near is the farthest distance in degrees.
export function surroundings(all,row,count=12,near=15){
  const [x,y,z]=row.v??=vector(row),found=[],places=new Map()
  for(const other of all){
    if(other===row)continue
    const v=other.v??=vector(other),gap=2*Math.asin(Math.min(1,Math.hypot(v[0]-x,v[1]-y,v[2]-z)/2))/rad
    if(gap<=near)found.push([gap+Math.abs(other[0]-row[0])/40,other])
  }
  const kept=[row]
  for(const [,other] of found.sort((a,b)=>a[0]-b[0])){
    const place=other[5]+','+other[6],n=places.get(place)||0
    if(n>2)continue
    places.set(place,n+1)
    kept.push(other)
    if(kept.length>count)break
  }
  return kept
}

// Middle of a group on the sphere and the angle from there to its farthest event.
export function spread(items){
  const vectors=items.map(vector)
  const sum=[0,1,2].map(i=>vectors.reduce((n,v)=>n+v[i],0)),length=Math.hypot(...sum)||1
  const [x,y,z]=sum.map(n=>n/length)
  const far=Math.max(...vectors.map(v=>Math.hypot(v[0]-x,v[1]-y,v[2]-z)))
  return {point:[Math.atan2(y,x)/rad,Math.asin(z)/rad],angle:2*Math.asin(Math.min(1,far/2))}
}

// Zoom steps of half a power of two let one grouping serve a range of scales.
export const zoomStep=(scale,gap)=>2**(Math.ceil(2*Math.log2(gap/scale))/2)

// Long spans give recent centuries more room. Short spans are linear.
export function timeScale(lo,hi,width){
  const end=Math.max(hi,lo+1),long=end-lo>2500
  const warp=long?y=>-Math.log(end+60-y):y=>y
  const a=warp(lo),b=warp(end)
  const x=year=>(warp(year)-a)/(b-a)*width
  x.invert=px=>{
    const u=a+(b-a)*px/width
    return Math.max(lo,Math.min(end,Math.round(long?end+60-Math.exp(-u):u)))
  }
  return x
}

export function ticks(lo,hi,x,gap=70){
  const out=[]
  const years=hi-lo>2500?[-9000,-6000,-4000,-3000,-2000,-1000,-1,500,1000,1500,1800,1900,2000]:[]
  if(!years.length){
    const raw=(hi-lo)/8,base=10**Math.floor(Math.log10(Math.max(raw,1)))
    const step=Math.max(1,[1,2,5,10].map(n=>n*base).find(n=>n>=raw)||base)
    for(let y=Math.ceil(lo/step)*step;y<=hi;y+=step)years.push(y||1)
  }
  for(const y of years)if(y>=lo&&y<=hi&&(!out.length||x(y)-x(out.at(-1))>=gap))out.push(y)
  return out
}

// Name the most important events that fit without touching.
export function pickLabels(ranked,x,width,room=136){
  const taken=[]
  for(const row of ranked){
    if(taken.length>=width/room)break
    const left=Math.max(0,Math.min(width-room,x(row[0])-room/2))
    if(taken.every(t=>Math.abs(t.left-left)>=room))taken.push({row,left})
  }
  return taken
}

// The chapter of an introduction that covers at least half of the visible years, or none.
export function chapterAt(chapters,[lo,hi]){
  let best=null,most=(hi-lo+1)/2
  for(const chapter of chapters){
    const [from,to]=chapter.years,shared=Math.min(hi,to)-Math.max(lo,from)+1
    if(shared>=most&&(!best||shared>most)){best=chapter;most=shared}
  }
  return best
}

// Divides a long list of events, sorted by year, at round years into parts of a readable length. A short one stays whole.
export function periods(rows,few=60){
  if(rows.length<=few)return null
  const most=Math.max(few/2,Math.min(400,rows.length/12)),parts=[]
  const divide=(rows,[step,...finer])=>{
    if(rows.length<=most||!step)return parts.push(rows)
    for(let i=0;i<rows.length;){
      const from=i,part=Math.floor(rows[i][0]/step)
      while(i<rows.length&&Math.floor(rows[i][0]/step)===part)i++
      divide(rows.slice(from,i),finer)
    }
  }
  divide(rows,[1000,500,100,50,10,5,1])
  // Neighbours with few events share a part.
  return parts.reduce((all,part)=>{
    const last=all.at(-1)
    if(last&&last.length+part.length<=most)all[all.length-1]=[...last,...part]
    else all.push(part)
    return all
  },[])
}
