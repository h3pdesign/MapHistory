import {edges} from './softEdge.js'
import {course} from './vectorMap.js'

// In the view of all maps several maps describe the same land, each with the borders of its own year. So that borders and
// names do not double, one map draws each place:
// 1. The countries that a map is about lead over all others. A layer gives their outline with cover(years,size), as {rings,has}.
//    With plain:true it holds their neighbours too. Of two that lead, one whose time is over comes last. Else the one with lead in src/maps
//    comes first, then the smaller map, and a map of a short time such as a war comes before the history of a country.
// 2. The rest belongs to one map of the whole continent, with fill:1 in src/maps, or without one to the largest map that
//    draws neighbours, layer.neighbours. Maps with fill:3 come last, because they show Europe only at their rim.
const extent=([w,s,e,n])=>(e-w)*(n-s)
const size=m=>m.box?extent(m.box):Infinity
const short=m=>m.span?Math.min(1,(m.span[1]-m.span[0])/300):1
const late=(m,last)=>m.span?.[1]<last?1:0
const regions=new Map(),areas=new WeakMap()
// The bounds of a ring, so that most names need no look at its points.
const bounds=new WeakMap()
function boundsOf(ring){
  if(!bounds.has(ring)){
    const p=ring.points,box=[1/0,1/0,-1/0,-1/0]
    for(let i=0;i<p.length;i+=2){
      if(p[i]<box[0])box[0]=p[i]
      if(p[i]>box[2])box[2]=p[i]
      if(p[i+1]<box[1])box[1]=p[i+1]
      if(p[i+1]>box[3])box[3]=p[i+1]
    }
    bounds.set(ring,box)
  }
  return bounds.get(ring)
}
// Rings with a test whether the point of a name lies within them.
export function area(rings){
  const known=new WeakMap()
  return {rings,has(item){
    if(!known.has(item)){
      const [x,y]=item.points||item.at
      let inside=false
      for(const ring of rings){
        const p=ring.points,[w,s,e,n]=boundsOf(ring)
        if(!(x>=w&&x<=e&&y>=s&&y<=n))continue
        for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)
          if(p[i+1]>y!==p[j+1]>y&&x<(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i])inside=!inside
      }
      known.set(item,inside)
    }
    return known.get(item)
  }}
}
// The outline of these rings, made once for each list.
export function outline(rings){
  if(!areas.has(rings))areas.set(rings,area(rings))
  return areas.get(rings)
}
// The box of a map up to where it fades out.
function region({id,box,land,fill}){
  if(!regions.has(id)){
    let [w,s,e,n]=fill===1&&land||box||[-180,-80,180,84]
    for(const [side,line,wide] of edges[id]||[]){
      if(side==='w')w=Math.max(w,line+wide*.6)
      if(side==='e')e=Math.min(e,line-wide*.6)
      if(side==='s')s=Math.max(s,line+wide*.6)
      if(side==='n')n=Math.min(n,line-wide*.6)
    }
    const row=(from,to,fixed,upright)=>Array.from({length:40},(_,i)=>{const v=from+(to-from)*i/40;return upright?[fixed,v]:[v,fixed]})
    regions.set(id,area([course([...row(w,e,s),...row(s,n,e,true),...row(e,w,n),...row(n,s,w,true),[w,s]])]))
  }
  return regions.get(id)
}
// Gives each layer in list, [layer, view], what the others draw: view.cover with parts (areas that it leaves out), others
// (areas where it leaves out neighbours), own, and has and hides, which test a name in the same way.
export function share(list,last,scale){
  const all=list.map(([layer,{years,theme}])=>({layer,theme,cover:layer.cover?.(years,scale)}))
  const leads=all.filter(l=>l.cover?.rings.length).sort((a,b)=>late(a.theme,last)-late(b.theme,last)||(a.theme.lead||2)-(b.theme.lead||2)||size(a.theme)*short(a.theme)-size(b.theme)*short(b.theme))
  const fills=all.filter(l=>l.theme.fill===1||l.layer.neighbours).sort((a,b)=>(a.theme.fill||2)-(b.theme.fill||2)||late(a.theme,last)-late(b.theme,last)||size(b.theme)-size(a.theme))
  for(const [layer,view] of list){
    const rank=leads.findIndex(l=>l.layer===layer),place=fills.findIndex(l=>l.layer===layer),own=leads[rank]?.cover
    const parts=leads.slice(0,rank<0?undefined:rank).map(l=>l.cover),before=fills.slice(0,Math.max(0,place)).map(l=>region(l.theme))
    if(view.theme.fill===1)parts.push(...before)
    const others=[...leads.map(l=>l.cover),...before],has=item=>parts.some(p=>p.has(item)),mine=own?.plain&&own
    if(others.length)view.cover={parts,others,own:mine,has,hides:item=>has(item)||!mine?.has(item)&&others.some(p=>p.has(item))}
  }
}
