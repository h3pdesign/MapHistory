import {begin,course,read,shape} from './vectorMap.js'

// The fine coast of the world, the same as in the relief. The close views of maps that use it carry their lands
// a little out to sea, and this coast cuts them. So all maps end at the same line, however many are drawn together.
// scripts/shore.py builds the tiles in public/shore and offers offshore() to the scripts of the maps.
//   const coast=shore(ctx,view,draw)   null until the tiles in view are there. Then draw the rougher map instead
//   coast.off(paint)                   calls paint() outside this coast, for what lies on the sea
//   coast.on(paint)                    calls paint(rings=>the rings on this coast) within it, then paint(rings=>the others)
export const CLOSE=60
const SIZE=10,tiles=new Map(),cells=new Map()
let index,asked
const name=(column,row)=>column+'-'+row
const outline=(column,row)=>{
  const w=column*SIZE-180,s=row*SIZE-90
  return course([[w,s],[w+SIZE,s],[w+SIZE,s+SIZE],[w,s+SIZE]])
}
// Whether the middle of a ring lies on this coast. Beyond the tiles, as in Antarctica, maps keep their own.
export const ashore=({centre:[lon,lat]},known=index)=>Boolean(known?.has(name(Math.floor((lon+180)/SIZE),Math.floor((lat+90)/SIZE))))
export function shore(ctx,view,draw){
  const {seen,size}=begin(ctx,view)
  if(size<CLOSE)return null
  if(!index){
    asked??=read('shore/index').then(list=>{
      index=new Set(list.map(([c,r])=>name(c,r)))
      for(const [c,r] of list)cells.set(name(c,r),outline(c,r))
      draw()
    }).catch(()=>{asked=null})
    return null
  }
  const near=[]
  let whole=true
  for(const [id,cell] of cells){
    if(!seen(cell))continue
    if(!tiles.has(id)){
      tiles.set(id,null)
      read('shore/'+id).then(rings=>{tiles.set(id,rings.map(r=>shape(r,10000)));draw()}).catch(()=>tiles.delete(id))
    }
    const rings=tiles.get(id)
    if(rings)near.push(rings)
    else whole=false
  }
  if(!whole)return null
  const cut=beyond=>{
    ctx.save()
    const {ring}=begin(ctx,view)
    ctx.beginPath()
    if(beyond)ctx.rect(-9,-9,view.w+18,view.h+18)
    for(const rings of near)for(const r of rings)if(seen(r))ring(r)
    ctx.clip('evenodd')
  }
  return {off(paint){
    cut(true)
    paint()
    ctx.restore()
  },on(paint){
    cut()
    paint(rings=>rings.filter(r=>ashore(r)))
    ctx.restore()
    paint(rings=>rings.filter(r=>!ashore(r)))
  }}
}
