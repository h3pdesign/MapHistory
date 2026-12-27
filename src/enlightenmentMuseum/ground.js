import {fetch} from '../files.js'

// The ground of a flat map: the relief tiles of the globe (scripts/earth.py) in the colours of old paper, with blue water.
// A tile stacks two grey pictures of 1080 pixels with an edge of 2: the relief above, and below it the distance to the shore.
const TILE=1080,EDGE=2,FULL=TILE+2*EDGE,FLAT=138
let levels
const index=()=>levels??=fetch('./earth/index.json').then(r=>{if(!r.ok)throw Error('earth');return r.json()}).then(list=>list.map(level=>({...level,tiles:new Set(level.tiles)}))).catch(error=>{levels=null;throw error})
const held=new Map()
function picture(name){
  if(!held.has(name)){
    held.set(name,fetch(`./earth/${name}.webp`).then(r=>{if(!r.ok)throw Error(name);return r.blob()}).then(createImageBitmap).catch(()=>{held.delete(name)}))
    // A few maps fit in the memory of a phone.
    if(held.size>24){const [old,image]=held.entries().next().value;held.delete(old);image.then(bitmap=>bitmap?.close())}
  }
  return held.get(name)
}
/** The tiles for a frame, the coarse ones first. A finer level that does not cover all of it stands on the next one. */
export function choose(list,{west,east,south,north},density){
  let k=list.findIndex(level=>TILE/level.size>=density*.7)
  if(k<0)k=list.length-1
  const found=[]
  for(let first=true;k>=0;k--){
    const {size,west:left,north:top,tiles}=list[k],near=[]
    let whole=true
    for(let y=Math.floor((top-north)/size);y<=Math.floor((top-south)/size);y++)for(let x=Math.floor((west-left)/size);x<=Math.floor((east-left)/size);x++){
      const id=(x%Math.round(360/size)+Math.round(360/size))%Math.round(360/size)+'-'+y
      if(tiles.has(id))near.push({name:k+'-'+id,west:left+x*size,north:top-y*size,size});else whole=false
    }
    if(first&&near.length>12)continue
    first=false
    found.unshift(...near)
    if(whole)break
  }
  return found
}
/** Paints the frame on the canvas. still() tells whether it is wanted when the tiles have arrived. */
export async function paint(canvas,frame,still){
  const {width,height}=canvas,{west,east,south,north}=frame,x=width/(east-west),y=height/(north-south)
  const tiles=choose(await index(),frame,x),images=await Promise.all(tiles.map(tile=>picture(tile.name)))
  if(!still()||!width)return
  const sheets=[0,FULL].map(top=>{
    const ctx=Object.assign(document.createElement('canvas'),{width,height}).getContext('2d',{willReadFrequently:true})
    ctx.fillStyle=top?'#fff':`rgb(${FLAT},${FLAT},${FLAT})`
    ctx.fillRect(0,0,width,height)
    images.forEach((image,i)=>{
      if(!image)return
      const {west:a,north:b,size}=tiles[i],left=Math.round((a-west)*x),upper=Math.round((north-b)*y)
      ctx.drawImage(image,EDGE,top+EDGE,TILE,TILE,left,upper,Math.round((a+size-west)*x)-left,Math.round((north-b+size)*y)-upper)
    })
    return ctx.getImageData(0,0,width,height).data
  })
  const ctx=canvas.getContext('2d'),result=ctx.createImageData(width,height),[relief,shore]=sheets,out=result.data
  for(let i=0;i<out.length;i+=4){
    const light=Math.max(-1,Math.min(1,(relief[i]-FLAT)/70)),water=Math.max(0,Math.min(1,(130-shore[i])/14)),land=1-water
    const deep=water*Math.min(1,Math.max(0,(110-shore[i])/110))
    out[i]=(238+light*(light>0?12:62))*land+(150-deep*16)*water
    out[i+1]=(228+light*(light>0?14:68))*land+(186-deep*13)*water
    out[i+2]=(203+light*(light>0?16:78))*land+(196-deep*9)*water
    out[i+3]=255
  }
  ctx.putImageData(result,0,0)
}
