// The castles of src/castles for the Apple TV app, which builds them with the code of the website. scripts/tv-maps.mjs packs it into a file of its
// own, TV/CastleBuilder.swift runs it and TV/CastleView.swift draws what it gives. The words and views come from scripts/tv-castles.mjs.
import './base64.js'
import {castles3d} from '../castles/index.js'
import {gridLines,raise} from '../castles/view.js'

const made={}
/** Gets one castle ready. The file holds all of them, and only this one is set up. */
export const prepare=async id=>{made[id]=await castles3d.find(c=>c.id===id)?.load()}
/** Builds a castle from its .dem. data holds lists of numbers, words says as JSON what they are: four for each sheet of triangles (places, directions,
    places on the wall, colours), then the heights of each land, then the paved ground of a survey. */
export function build(id,buffer){
  const castle=made[id]
  if(!castle)return null
  // The trees of a castle with a landscape of its own come with that, see scripts/tv-regions.mjs.
  const {ground,sheets,around}=raise(castle,buffer,{forest:castle.region===id}),data=[],items=[],known=new Map()
  const mark=item=>{if(!known.has(item)){known.set(item,items.length);items.push({name:item.name,text:item.text})}return known.get(item)}
  const parts=sheets.map(s=>{
    data.push(s.at.slice(0,s.n*3),s.normal.slice(0,s.n*4),s.uv.slice(0,s.n*2),s.colour.slice(0,s.n*4))
    s.at=s.normal=s.uv=s.colour=null
    return {part:s.part,span:s.span,loose:!!s.loose,count:s.n,marks:s.marks.map(([a,b,item])=>[a,b,mark(item)])}
  })
  const lines=gridLines(castle.reach||150,castle.wide,castle.grid),n=lines.length
  const lands=[...castle.lands||[],1e4].map((last,k,all)=>{
    const h=new Float32Array(n*n)
    for(let j=0;j<n;j++)for(let i=0;i<n;i++)h[j*n+i]=ground(lines[i],lines[j],last)
    data.push(h)
    return {from:k?all[k-1]+1:-1e4,last}
  })
  if(around)data.push(around.paved)
  return {data,words:JSON.stringify({parts,items,lines,lands,around:around&&{areas:around.areas.filter(([kind])=>kind===1).map(([,rings])=>rings),lines:around.lines,trees:around.trees}})}
}
