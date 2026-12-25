import {begin} from '../vectorMap.js'
import {fitWith} from '../shore.js'

// Ends the lands of a map at the fine coast, as fit() in src/shore.js does for the website. That way takes many broad lines
// and whole canvases, which took seconds here. TV/MapFit.swift finds the gaps and their colours dot by dot instead.
const sheets=[]
let shore,known,some=false
function sheet(n,ctx,share=1){
  const layer=sheets[n]??=document.createElement('canvas').getContext('2d'),{width,height}=ctx.canvas
  const w=Math.ceil(width*share),h=Math.ceil(height*share)
  // A canvas that gets its size again is empty and fresh.
  if(layer.canvas.width!==w)layer.canvas.width=w
  layer.canvas.height=h
  const {a,b,c,d,e,f}=ctx.getTransform()
  layer.setTransform(a*share,b*share,c*share,d*share,e*share,f*share)
  layer.lineJoin=layer.lineCap='round'
  return layer
}
function lay(ctx,{canvas},mode='source-over'){
  ctx.save()
  ctx.setTransform(1,0,0,1,0,0)
  ctx.globalAlpha=1;ctx.globalCompositeOperation=mode
  ctx.drawImage(canvas,0,0)
  ctx.restore()
}
const within=(on,{clips},work)=>{
  if(!clips.length)return work()
  on.save()
  for(const [path,rule] of clips)on.clip(path,rule)
  work()
  on.restore()
}
fitWith((ctx,view,coast,steps,reach,foreign,isle)=>{
  const {size,seen}=begin(ctx,view),dots=ctx.getTransform().a,{width}=ctx.canvas
  const fills=steps.filter(s=>s.fill),lines=steps.filter(s=>s.stroke&&s.alpha)
  // The fine coast is the same for all maps of one picture.
  let land=sheets[0]
  if(shore!==view||known!==coast.near.length+'/'+width){
    shore=view;known=coast.near.length+'/'+width
    land=sheet(0,ctx)
    const path=new Path2D(),small=new Path2D(),{ring}=begin(path,view),{ring:island}=begin(small,view)
    some=false
    for(const rings of coast.near)for(const r of rings)if(seen(r)){
      ring(r)
      if(isle(r)){island(r);some=true}
    }
    land.fill(path,'evenodd')
    if(some)sheet(6,ctx).fill(small,'evenodd')
  }
  const lands=sheet(1,ctx),cover=sheet(2,ctx),colours=sheet(3,ctx,1/Math.max(2,Math.round(width/850))),gap=sheet(4,ctx)
  colours.hard()
  for(const s of fills){
    if(!s.spread)within(cover,s,()=>cover.fill(s.path,s.rule))
    for(const on of s.alpha?s.spread?[colours]:[lands,colours]:[])within(on,s,()=>{on.globalAlpha=s.alpha;on.fillStyle=s.fill;on.fill(s.path,s.rule)})
  }
  lands.close({cover,colours,land,gap,isles:some&&sheets[6]},reach*size*dots,foreign)
  // Maps that lie beneath covered these gaps up to a coast of their own.
  if(view.together&&view.surface){
    const below=ctx.under||ctx
    lay(below,gap,'destination-out')
    // The colours of a world war lie beneath all maps, also here.
    if(view.floor?.length){
      const floor=sheet(5,ctx)
      for(const paint of view.floor)paint(floor)
      lay(floor,gap,'destination-in')
      lay(below,floor)
    }
  }
  lay(ctx,lands)
  if(!lines.length)return
  // The broadest lines first, because each cut goes through all that is there.
  const drawn=sheet(5,ctx)
  for(const wide of [...new Set(lines.map(s=>s.width))].sort((a,b)=>b-a)){
    for(const s of lines)if(s.width===wide)within(drawn,s,()=>{
      drawn.lineWidth=wide;drawn.globalAlpha=s.alpha;drawn.strokeStyle=s.stroke;drawn.setLineDash(s.dash)
      drawn.stroke(s.path)
    })
    drawn.trim((wide/2+1)*dots)
  }
  lay(ctx,drawn)
})
