import {columns,floors} from '../walkGround.js'
import {light} from './light.js'

// Builds a place, its light and the floors one can walk on beside the picture, for src/walks.js.
const places={uboat:()=>import('./uboat.js'),titanic:()=>import('./titanic.js'),neuschwanstein:()=>import('./neuschwanstein.js')}
onmessage=async({data:{id,rays}})=>{
  try{
    const {build,about}=await places[id](),place=build(),{figure,cell=.12,box}=about.walk||{},parts=place.meshes.filter(m=>!m.ghost)
    const low=[1e9,1e9,1e9],high=[-1e9,-1e9,-1e9]
    for(const {position} of parts)for(let i=0;i<position.length;i++){const c=i%3,v=position[i];if(v<low[c])low[c]=v;if(v>high[c])high[c]=v}
    const ground=floors(columns({parts,box:box||[low[0],high[0],low[2],high[2]],low:low[1]-.1,high:high[1]+.1,cell}),figure||{tall:1.66,step:.42,body:.2})
    postMessage({stage:'light'})
    light(place,{rays})
    const out=place.meshes.flatMap(m=>[m.position,m.normal,m.uv,m.tint,m.lit,m.index]).filter(Boolean).map(a=>a.buffer)
    postMessage({place,about,ground},[...new Set([...out,ground.start.buffer,ground.level.buffer,ground.head.buffer,ground.ok.buffer])])
  }catch(e){postMessage({error:e.message})}
}
