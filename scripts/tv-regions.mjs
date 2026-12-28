// The landscapes that several castles share, or a palace with its whole park, for the TV app, see src/castles/region.js. The website builds them in a
// worker. Apple TV would need far too long for that, so that they are built here. castles/<region>-region.json says what lies in castles/<region>-region.mesh,
// one list of numbers after the other; TV/CastleRegion.swift reads them. Called by scripts/tv-castles.mjs.
import {readFile,writeFile} from 'node:fs/promises'
import {insets,layOut,members,model,REACH} from '../src/castles/region.js'
import {raise} from '../src/castles/raise.js'
import {inRegion} from '../src/castles/regionView.js'
import {castleKit} from '../src/castles/kit.js'
import {props} from '../src/castles/props.js'

const read=async name=>{const b=await readFile(new URL(`../public/castles/${name}.dem`,import.meta.url));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}
const half=v=>Math.round(v*2)/2,rings=list=>list.map(ring=>ring.flat().map(half))

/** Triangles sorted by the thing that they belong to, for the buildings of a park, which are all named. marks: [first, last, thing]. */
function sorted({at,normal,wall,ink,owner,items}){
  const order=[...owner.keys()].sort((a,b)=>owner[a]-owner[b]),pick=(list,n)=>{const to=new list.constructor(list.length);order.forEach((t,i)=>to.set(list.subarray(t*n,t*n+n),i*n));return to},marks=[]
  order.forEach((t,i)=>{const k=owner[t];if(!k)return;if(marks.at(-1)?.[2]===k-1)marks.at(-1)[1]=i+1;else marks.push([i,i+1,k-1])})
  return {at:pick(at,9),normal:pick(normal,12),wall:pick(wall,6),ink:pick(ink,12),marks,items:items.map(({name,text})=>({name,text}))}
}
/** The region is measured from its first castle. The app shifts it to the castle that it shows, and leaves out what it builds itself. */
export async function packRegion(out,name){
  const castle=members[name][0],buffers=Object.fromEntries([['region',await read(name+'.region')],['insets',Object.fromEntries(await Promise.all((insets[name]||[]).map(async id=>[id,await read(id+'.region')])))],...await Promise.all(inRegion[name].map(async id=>[id,await read(id)]))])
  const {grid,patches,tiles,plots,models,trees,town,paint,lawns,insets:finer}=layOut(name,castle.id,buffers,{small:true}),lists=[],own=raise(castle,buffers[castle.id],{forest:true})
  // Its own trees, as settle() of regionView.js takes them: where it has a survey only near by, because the region has none there.
  const home=patches.some(p=>p.id===castle.id)
  for(const t of own.trees)if(!(castle.usual<t.span?.[0]||castle.usual>t.span?.[1])&&(!home||Math.max(Math.abs(t.x),Math.abs(t.z))<REACH&&!lawns.some(([x,z,r])=>Math.hypot(t.x-x,t.z-z)<r)))trees.push(t)
  const put=list=>{lists.push(Buffer.from(list.buffer,list.byteOffset,list.byteLength));return list.length}
  /** Numbers as whole ones of 16 bits: value = low + step * number. */
  const close=(list,every)=>{
    const ranges=Array.from({length:every},(_,k)=>{let low=Infinity,high=-Infinity;for(let i=k;i<list.length;i+=every){low=Math.min(low,list[i]);high=Math.max(high,list[i])}return [low,(high-low)/65535||1]})
    if(!ranges.flat().every(Number.isFinite))throw Error(`Numbers missing in the landscape of ${name}`)
    put(Uint16Array.from(list,(v,i)=>Math.round((v-ranges[i%every][0])/ranges[i%every][1])));return ranges
  }
  // Places, directions, places on the wall and colours of the triangles, the largest first.
  const body=({at,normal,wall,ink,steps})=>({count:at.length/3,at:close(at,3),side:put(normal),wall:close(wall,2),ink:put(ink),steps})
  const land=({at,normal,index})=>({count:at.length/3,at:close(at,3),side:put(normal),index:put(index)})
  // The parts of a palace are only named as a whole here. Its own page has them all.
  const first={id:castle.id,name:castle.name,x:0,y:0,z:0,...model(own.sheets,[0,0,0],members[name].length>1?90000:0,castle.usual)}
  const palaces=[...members[name].length>1&&first.at.length?[first]:[],...models].map(m=>{
    if(!m.garden)return {id:m.id,name:m.name,since:castle.since?.[m.id]??-1e4,...body(m)}
    const park=sorted(m);return {...body(park),marks:park.marks,items:park.items}
  }),houses=town.filter(o=>o.at.length).map(body)
  // Heights in tenths of a metre, each as the step from the one before.
  const plain=grid=>{
    const heights=Int16Array.from(grid.h,v=>Math.round(v*10));for(let i=heights.length-1;i>0;i--)heights[i]-=heights[i-1];put(heights)
    return {cols:grid.cols,rows:grid.rows,step:grid.step,x:grid.x0,z:grid.z0}
  }
  // First the whole land, then finer ones within it. inset: the one that a tile belongs to.
  const flat=ring=>ring.flat().map(half),grids=[{grid,paint},...finer].map(({grid,paint:p})=>({...plain(grid),paint:{ways:p.ways.map(([wide,ring])=>({wide,at:flat(ring)})),waters:rings(p.waters),islands:rings(p.islands),woods:rings(p.woods),courts:p.courts&&rings(p.courts),lawns:p.lawns?.map(rings)}}))
  const soils=tiles.map(p=>({...land(p),inset:p.inset}))
  const spots=patches.map((p,i)=>{
    const spot={id:p.id,x:p.x,z:p.z,n:p.n,step:p.step,h:put(p.h),land:land(plots[i])},{areas,lines,trees,paved}=p.around||own.around
    return {...spot,paved:put(Uint8Array.from(paved,v=>v?1:0)),around:{areas:areas.filter(([kind])=>kind===1).map(([,rings])=>rings),lines,trees}}
  })
  // Woods in squares, so that only those in sight are drawn. Four numbers for each tree, then its colour and kind.
  const squares=new Map()
  for(const t of trees){const key=Math.floor(t.x/320)+','+Math.floor(t.z/320);if(!squares.has(key))squares.set(key,[]);squares.get(key).push(t)}
  const woods=[...squares.values()].map(list=>{list.sort((a,b)=>conifer(a)-conifer(b));return {broad:list.filter(t=>!conifer(t)).length,count:list.length,low:[0,1,2].map(k=>Math.min(...list.map(t=>[t.x,t.y,t.z][k]))-9),high:[0,1,2].map(k=>Math.max(...list.map(t=>[t.x,t.y+t.h,t.z][k]))+9)}})
  const all=[...squares.values()].flat()
  put(Float32Array.from(all.flatMap(t=>[t.x,t.y,t.z,t.h])));put(Uint8Array.from(all.flatMap(t=>[1,3,5].map(k=>parseInt(t.ink.slice(k,k+2),16)).concat(255))))
  // One tree of each kind, 1 high, in the simple form that the castles of the app have.
  const forms=['crown','spruce'].map(kind=>{
    const kit=castleKit(4);props(kit,()=>0).tree(0,0,{kind,h:1,y:0,ink:'#ffffff'})
    const [sheet]=[...kit.sheets.values()].filter(s=>s.n)
    return {count:sheet.n,at:put(sheet.at.slice(0,sheet.n*3)),side:put(sheet.normal.slice(0,sheet.n*4)),wall:put(sheet.uv.slice(0,sheet.n*2)),ink:put(sheet.colour.slice(0,sheet.n*4))}
  })
  await writeFile(`${out}/castles/${name}-region.mesh`,Buffer.concat(lists))
  await writeFile(`${out}/castles/${name}-region.json`,JSON.stringify({places:Object.fromEntries([[castle.id,[0,0,0]],...models.filter(m=>!m.garden).map(m=>[m.id,[m.x,m.y,m.z]])]),palaces,houses,grids,soils,spots,woods,trees:all.length,forms}))
}
const conifer=t=>t.kind==='spruce'||t.kind==='fir'
