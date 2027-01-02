import {columns,floors} from '../walkGround.js'
import {light} from './light.js'

// Builds a place, its light and the floors one can walk on beside the picture, for src/walks.js. Several workers share the light: each builds the place and
// lights some of its rooms; the first one also sends the place itself.
const places={uboat:()=>import('./uboat.js'),titanic:()=>import('./titanic.js'),neuschwanstein:()=>import('./neuschwanstein.js'),rome:()=>import('./rome.js'),giza:()=>import('./giza.js'),olympia:()=>import('./olympia.js'),pharos:()=>import('./pharos.js'),colossus:()=>import('./colossus.js'),ephesus:()=>import('./ephesus.js'),halicarnassus:()=>import('./halicarnassus.js'),babylon:()=>import('./babylon.js'),hagiasophia:()=>import('./hagiasophia.js'),chartres:()=>import('./chartres.js'),petersdom:()=>import('./petersdom.js'),catalhoyuk:()=>import('./catalhoyuk.js'),egypt:()=>import('./egypt.js'),haithabu:()=>import('./haithabu.js'),edo:()=>import('./edo.js'),berlin:()=>import('./berlin.js'),flat1960:()=>import('./flat1960.js'),ether:()=>import('./ether.js'),terracotta:()=>import('./terracotta.js'),terracotta210:()=>import('./terracotta210.js'),teahouse:()=>import('./teahouse.js')}
/** The rooms of each worker, so that all have about the same to do. The first begins with the work that the floors cost. */
export function shares({zones,meshes},of,floors=0){
  const cost=new Map(zones.map(z=>[z.id,0]));for(const m of meshes)if(!zones.find(z=>z.id===m.zone).bare)cost.set(m.zone,cost.get(m.zone)+m.position.length)
  const sum=[...cost.values()].reduce((a,b)=>a+b,0),load=Array.from({length:of},(_,i)=>i?0:sum*floors),out=load.map(()=>new Set())
  for(const [id,n] of [...cost].sort((a,b)=>b[1]-a[1])){const i=load.indexOf(Math.min(...load));load[i]+=n;out[i].add(id)}
  return out
}
// around: what the main thread knows of the land and the houses about it. solid: shapes that stand in the way, but are drawn elsewhere.
globalThis.onmessage=async({data:{id,rays,around,share=0,of=1}})=>{
  try{
    const {build,about}=await places[id](),place=build(around),only=shares(place,of,about.walk?.cost??.15)[share]
    if(share){
      light(place,{rays,only});const lit=place.meshes.map(m=>only.has(m.zone)?m.lit:null)
      return postMessage({lit},lit.filter(Boolean).map(a=>a.buffer))
    }
    const bare=new Set(place.zones.filter(z=>z.bare).map(z=>z.id))
    postMessage({surfaces:[...new Map(place.meshes.filter(m=>!m.surface.startsWith('sign:')).map(m=>[m.surface+bare.has(m.zone),[m.surface,bare.has(m.zone)]])).values()]})
    const {figure,cell=.12,box,low:deep,high:tall}=about.walk||{},parts=[...place.meshes.filter(m=>!m.ghost),...place.solid||[]]
    const low=[1e9,1e9,1e9],high=[-1e9,-1e9,-1e9]
    delete place.solid
    for(const {position} of parts)for(let i=0;i<position.length;i++){const c=i%3,v=position[i];if(v<low[c])low[c]=v;if(v>high[c])high[c]=v}
    const ground=floors(columns({parts,box:box||[low[0],high[0],low[2],high[2]],low:deep??low[1]-.1,high:tall??high[1]+.1,cell}),figure||{tall:1.66,step:.42,body:.2})
    light(place,{rays,only})
    const out=place.meshes.flatMap(m=>[m.position,m.normal,m.uv,m.tint,m.lit,m.index]).filter(Boolean).map(a=>a.buffer)
    postMessage({place,about,ground},[...new Set([...out,ground.start.buffer,ground.level.buffer,ground.head.buffer,ground.ok.buffer])])
  }catch(e){postMessage({error:e.message})}
}
