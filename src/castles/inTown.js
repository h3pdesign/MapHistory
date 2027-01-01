import {props} from './props.js'
import {drawTown,townOf} from './town.js'
import {PAVING,within} from './kit.js'

// A church in the middle of its city, for the gallery: streets, parks and houses of today from a file that scripts/castle_town.py writes, level
// ground with real quays, the paved place around the church, trees and people.
//   inTown({…texts as in every castle…, town, church:k=>…, keep:[ring,…], paved:[[ring,ink],…], folk:[[x,z,reach,number],…], houses:{walls,roofs,flat}, sea:{y,ink}, more})
// keep: rings in which the town leaves the ground to the church. more(k,{person,tree,data}) draws what else belongs there.
export function inTown({town:text,church,keep=[],paved=[],folk=[],houses={},street='#87827a',ground='#a49e93',lawn,trees=260,more,sea,hill,...castle}){
  let data_;const data=()=>data_||=townOf(text),low=sea?sea.y:-3,clear=(x,z)=>keep.some(r=>within(r,x,z)),y=hill?(x,z)=>hill(x,z):0
  const land=(x,z,natural)=>{
    const d=Math.hypot(x,z),far=Math.max(0,Math.min(1,(d-520)/380)),own=sea&&d<430&&!data().dry(x,z)?low-3:(hill?hill(x,z):0)-.25
    return far?own*(1-far)+Math.min(natural,sea?natural:own+60)*far:own
  }
  return {
    usual:2026,seed:Math.abs(castle.spot[0]*1000|0),dem:castle.id,reach:130,fade:[300,400],fields:0,farthest:620,sun:[222,40],air:['#8aaccd','#dbe3e6'],haze:.00016,cuts:[],
    soil:{uGrass:'#96928a',uDry:'#9c978e',uSoil:'#8b877f',uRock:'#837d74',uTree:'#435a2c'},shade:[0,0,Math.max(200,(castle.reach||130)*2)],...sea&&{sea},...castle,land,
    build(k,height){
      const p=props(k,height),{roll}=k
      church(k,height)
      drawTown(k,data(),{y,sea:low,clear,tree:p.tree,trees,street,ground,...lawn&&{lawn},...houses})
      for(const [ring,ink='#b0a99c',at=.03] of paved)k.using({ink,kind:PAVING,loose:true},()=>k.lid(ring,hill?(x,z)=>hill(x,z)+at+.1:at))
      more?.(k,{...p,data:data()})
      for(const [x,z,reach,n] of folk)for(let i=0;i<n;i++){const a=roll()*6.2832,d=reach*Math.sqrt(roll()),u=x+d*Math.sin(a),v=z+d*Math.cos(a);p.person(u,v,roll()*360,{y:hill?hill(u,v):0,coat:['#7d2f2a','#39506b','#5a6a4a','#8a7a66','#40404a','#b9a06a','#ddd6c8'][i%7]})}
    }
  }
}
/** The place on the map along (u) and across (v) a building whose axis looks to `turn` degrees on a compass, and the way back. */
export const axis=turn=>{const a=turn*Math.PI/180,c=Math.sin(a),s=-Math.cos(a);return {f:{x:0,z:0,ux:c,uz:s},D:(u,v)=>[u*c-v*s,u*s+v*c],back:([x,,z])=>[x*c+z*s,z*c-x*s]}}
