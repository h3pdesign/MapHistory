import {drawTown,lids,mask,townOf} from './town.js'
import {props} from './props.js'
import {surveyed} from './survey.js'
import {LEAVES,RUBBLE,SLATE,TILES,WATER,within} from './kit.js'

// The valley around a castle on a hill: the river, the town below, woods and vineyards, from a file that
// `scripts/castle_town.py ID FOLDER --valley --floors 2.6` writes to towns/. The survey draws the land close to the castle.
const GREENS=['#4a6233','#435b2f','#506939','#3d532c'],bounds=r=>[0,1].flatMap(i=>[Math.min(...r.map(p=>p[i])),Math.max(...r.map(p=>p[i]))])
const lies=([ring,...holes],x,z)=>within(ring,x,z)&&!holes.some(h=>within(h,x,z))

/**
 * A castle from the survey, see surveyed(), or one with a `build` of its own, in its valley. text: the file of towns/; river: height of the water; above: (x, z, y) tells the land's height where the water stands higher, above a fall, else nothing;
 * old: {until, house(x, z), wood(x, z)}: up to that year only those houses and woods of today stand there, and no streets;
 * vines: metres up to which vineyards get their rows; castles: others in sight, [[x, z, radius, height, ink]], as blocks of stone instead of houses; ink: colour of the water; woods: more of them, [[ring]], where the map has none; near: metres around a castle with a `build` that it draws itself, `clear` tells what of the rest it needs; more: options of drawTown.
 */
export function inValley(text,{river,above,vines=650,castles=[],ink='#546a62',woods=[],old,...more},castle){
  const data=townOf(text),others=[]
  data.woods.push(...woods)
  data.houses=data.houses.filter(h=>{const [x,z]=h.rings[0][0],c=castles.find(c=>Math.hypot(x-c[0],z-c[1])<c[2]);if(c)others.push([h.rings[0],c]);return !c})
  let waters,forest
  // The survey has its own trees, paths and houses close to the castle.
  const near=castle.near??(castle.survey||castle.build?246:60)
  const wet=(x,z)=>(waters||=mask(data.rivers,4)).inside(x,z),roofs=new Set(data.houses.flatMap(({rings:[r]})=>{const [w,e,n,s]=bounds(r).map((v,i)=>Math.floor(v/4+(i%2?.5:-.5))),all=[];for(let i=w;i<=e;i++)for(let j=n;j<=s;j++)all.push(i*4096+j);return all})),far=(x,z)=>Math.max(Math.abs(x),Math.abs(z))>near,own=castle.clear||(()=>false)
  const made=castle.build?{...castle,wide:30,build(k,ground,built){castle.build(k,ground,built);draw(k,ground,props(k,ground),(x,z)=>!far(x,z)||own(x,z))}}:surveyed({woods:[0,.15],wide:30,...castle,clear:(x,z)=>wet(x,z)||roofs.has(Math.floor(x/4)*4096+Math.floor(z/4))||own(x,z),more(k,ground,p,built=[]){
    castle.more?.(k,ground,p,built)
    const feet=built.flatMap(b=>b.foot.map(r=>bounds(r))),bare=(x,z)=>own(x,z)||Math.hypot(x,z)<castle.survey||feet.some(([w,e,n,s])=>x>w-2&&x<e+2&&z>n-2&&z<s+2)
    draw(k,ground,p,bare)
  }})
  function draw(k,ground,p,bare){
    const lid=lids(k),chance=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)}
    k.using({ink,kind:WATER,loose:true},()=>{for(const a of data.rivers)lid(a,river)})
    for(const [ring,[,,,h,stone]] of others)if(h){const y=Math.min(...ring.map(q=>ground(...q)));k.using({ink:stone,kind:RUBBLE,loose:true},()=>k.solid([...ring].reverse(),y-2,y+h,{under:false}))}
    // Woods from afar: a roof of leaves in lumps that falls to the ground at its rim.
    const size=13,known=[new Map,new Map],tree=(i,j,then=0)=>{
      const key=i*4096+j;let p=known[then].get(key)
      if(!p){
        const x=(i+chance(i,j)*.7)*size,z=(j+chance(j,i+9)*.7)*size,on=far(x,z)&&(forest||=mask(data.woods,4)).inside(x,z)&&!bare(x,z)&&(!then||old.wood(x,z))
        known[then].set(key,p={at:[x,ground(x,z)+(on?((i+j)%2?14:8)+chance(i+3,j)*5:-1),z],on})
      }
      return p
    }
    const slope=(i,j,then)=>{const p=tree(i,j,then),[a,b,c,d]=[tree(i-1,j,then),tree(i+1,j,then),tree(i,j-1,then),tree(i,j+1,then)].map(q=>q.at),x=(a[1]-b[1])/(b[0]-a[0]),z=(c[1]-d[1])/(d[2]-c[2]),l=Math.hypot(x,1,z);return p.m||=[x/l,1/l,z/l]}
    const n=Math.ceil(1380/size),leaf=GREENS.map(()=>[[],[],[]])
    for(let i=-n;i<n;i++)for(let j=-n;j<n;j++){
      // Where the wood was another one in old times, both are kept: 0 always, 1 today, 2 in old times.
      const at=[[i,j+1],[i+1,j+1],[i+1,j],[i,j]],other=old&&at.some(q=>tree(...q).on!==tree(...q,1).on)
      for(const then of other?[0,1]:[0]){const p=at.map(q=>tree(...q,then));if(p.some(q=>q.on))leaf[Math.floor(chance(i,j)*4)][other?then+1:0].push([p.map(q=>q.at),at.map(q=>slope(...q,then))])}
    }
    leaf.forEach((times,i)=>times.forEach((all,t)=>all.length&&k.using({ink:GREENS[i],kind:LEAVES,loose:true,...t&&{span:t===1?[old.until+1,1e4]:[-1e4,old.until]}},()=>{for(const [p,m] of all)k.quad(...p,null,m)})))
    // Vineyards: rows that run up the slope.
    k.using({ink:'#6d843f',kind:LEAVES,loose:true},()=>{for(const area of data.vines){
      const [w,e,s,t]=bounds(area[0]),m=[(w+e)/2,(s+t)/2];if(Math.hypot(...m)>vines)continue
      const g=[ground(m[0]+15,m[1])-ground(m[0]-15,m[1]),ground(m[0],m[1]+15)-ground(m[0],m[1]-15)],l=Math.hypot(...g)||1,u=l>1e-6&&g[0]||g[1]?[g[0]/l,g[1]/l]:[1,0],r=Math.hypot(e-w,t-s)/2
      for(let q=-r;q<r;q+=5)for(let p=-r;p<r;p+=11){
        const at=v=>[m[0]+u[0]*v-u[1]*q,m[1]+u[1]*v+u[0]*q],[a,b]=[at(p),at(p+11)]
        if(![a,b].every(c=>far(...c)&&!bare(...c)&&lies(area,...c)))continue
        const y=[a,b].map(c=>ground(...c)),o=[-u[1]*.55,u[0]*.55],low=(c,h,i)=>[c[0]+o[0]*i,h-.3,c[1]+o[1]*i],top=(c,h)=>[c[0],h+1.5,c[1]]
        k.quad(low(b,y[1],-1),low(a,y[0],-1),top(a,y[0]),top(b,y[1]));k.quad(low(a,y[0],1),low(b,y[1],1),top(b,y[1]),top(a,y[0]))
      }
    }})
    const town=data=>drawTown(k,data,{y:(x,z)=>ground(x,z),sea:river,clear:(x,z)=>wet(x,z)||bare(x,z),tree:(x,z,o)=>far(x,z)&&p.tree(x,z,o),ground:'#85835f',walls:['#e2ddd0','#d9cfb8','#e6e0d2','#cdb99a','#d8c8a4','#c9b7a3','#dcd6cc'],
      roofs:[['#4a4d55',SLATE],['#565961',SLATE],['#43464e',SLATE],['#5d5b5c',SLATE],['#7a5146',TILES]],flat:[['#4c4d52',SLATE],['#63666a',SLATE]],...more})
    if(!old)town(data)
    else{k.using({span:[-1e4,old.until]},()=>town({...data,streets:[],trees:[],houses:data.houses.filter(h=>old.house(...h.rings[0][0]))}));k.using({span:[old.until+1,1e4]},()=>town(data))}
  }
  // The heights from the satellite are too rough for the bed of the river.
  return {...made,land(x,z,...rest){const y=made.land(x,z,...rest);return wet(x,z)?above?.(x,z,y)??Math.min(y,river-1):y}}
}
