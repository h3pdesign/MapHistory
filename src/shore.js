import {begin,course,measured,read,shape} from './vectorMap.js'

// The fine coast of the world, the same as in the relief. The close views of maps that use it carry their lands
// a little out to sea, and this coast cuts them. So all maps end at the same line, however many are drawn together.
// scripts/shore.py builds the tiles in public/shore and offers offshore() to the scripts of the maps.
//   const coast=shore(ctx,view,draw)   null until the tiles in view are there. Then draw the rougher map instead
//   coast.off(paint)                   calls paint() outside this coast, for what lies on the sea
//   coast.on(paint)                    calls paint(rings=>the rings on this coast) within it, then paint(rings=>the others)
//   fit(ctx,view,draw,paint)           the same for a map whose lands end at a rougher coast of its own, see below
export const CLOSE=60
const SIZE=10,tiles=new Map(),cells=new Map()
let index,asked
const name=(column,row)=>column+'-'+row
const outline=(column,row)=>{
  const w=column*SIZE-180,s=row*SIZE-90
  return course([[w,s],[w+SIZE,s],[w+SIZE,s+SIZE],[w,s+SIZE]])
}
// The parts of a ring that are coast, without the cuts along the edges of a tile. numbers are longitudes and latitudes.
export function banks(numbers){
  const parts=[],edge=v=>Math.abs(v/SIZE-Math.round(v/SIZE))<1e-6
  let part=[]
  for(let i=0;i+3<numbers.length;i+=2){
    if([0,1].some(k=>Math.abs(numbers[i+k]-numbers[i+k+2])<1e-6&&edge(numbers[i+k]))){part=[];continue}
    if(!part.length)parts.push(part=[numbers[i],numbers[i+1]])
    part.push(numbers[i+2],numbers[i+3])
  }
  return parts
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
  return {near,off(paint){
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

// Most maps carry a coast of their own, simplified for their size. fit() ends their lands at the fine coast all the same.
// paint() draws the lands and borders as always, on the same context. Here its steps are only noted, then
//   the colours are cut at the fine coast,
//   gaps that the rough coast leaves behind it get the colour of the land beside them, up to REACH degrees away,
//   and lines along the rough coast are left out.
// paint(true) asks a map to fill lands that it leaves to other maps too, with globalAlpha 0, so that no colour spreads there.
// Without the fine coast, from afar or until it has arrived, paint(false) draws directly.
// Land that a map leaves blank stays blank when it is wider than a gap could be.
// Land that a map leaves blank and that is wider than FOREIGN times twice this gets no colour.
const REACH=.05,FOREIGN=.2,ROUGH=1/3,ISLE=.15,FAR=[6,2.4],NEAR=[1,.6,.36,.2,.1],MOVING=[1,.36],scratch=[]
function sheet(n,ctx,share=1,plain=false){
  const layer=scratch[n]??=document.createElement('canvas').getContext('2d'),width=Math.ceil(ctx.canvas.width*share),height=Math.ceil(ctx.canvas.height*share)
  if(layer.canvas.width!==width||layer.canvas.height!==height)Object.assign(layer.canvas,{width,height})
  layer.setTransform(1,0,0,1,0,0)
  layer.globalAlpha=1;layer.globalCompositeOperation='source-over'
  layer.clearRect(0,0,width,height)
  layer.scale(share,share)
  const {a,b,c,d,e,f}=ctx.getTransform()
  layer.transform(a,b,c,d,e,f)
  layer.lineJoin=plain?'bevel':'round';layer.lineCap=plain?'butt':'round'
  layer.setLineDash([])
  return layer
}
// Lays one canvas on another of the same shape, moved by some of its dots.
function lay(ctx,{canvas},mode='source-over',x=0,y=0){
  ctx.save()
  ctx.setTransform(1,0,0,1,0,0)
  ctx.globalAlpha=1;ctx.globalCompositeOperation=mode
  ctx.drawImage(canvas,x,y,ctx.canvas.width,ctx.canvas.height)
  ctx.restore()
}
// Widens what is on a canvas by so many dots, or narrows it with the mode destination-in. It lays the canvas on itself
// back and forth in four directions, each time about three times as far, which ends in an octagon.
function widen(ctx,far,mode='source-over'){
  for(let i=0;i<4;i++){
    const x=Math.cos(i*Math.PI/4),y=Math.sin(i*Math.PI/4),half=far*.414
    for(let done=0;done<half;){
      const step=Math.min(2*done+2,half-done)
      for(const way of [step,-step])lay(ctx,ctx,mode,x*way,y*way)
      done+=step
    }
  }
}
// The Apple TV app does the same with its own code, see src/tv/fit.js.
let other
export const fitWith=way=>{other=way}
// Next to each path stands a rough one, with a point only every few pixels. Wide lines and coarse grids don't show the difference,
// but following every small bend is most of the work for the graphics card.
const COARSE=3
function noted(ctx,paint,quick){
  const steps=[],stack=[],own=Object.getPrototypeOf(ctx)
  let path=new Path2D(),rough=new Path2D(),x=0,y=0,clips=[],spread=false
  const note={
    beginPath(){path=new Path2D();rough=new Path2D()},
    fill(rule='nonzero'){steps.push({path,rough,clips,rule,spread,fill:ctx.fillStyle,alpha:ctx.globalAlpha})},
    stroke(){steps.push({path,clips,stroke:ctx.strokeStyle,alpha:ctx.globalAlpha,width:ctx.lineWidth,dash:ctx.getLineDash()})},
    clip(rule='nonzero'){clips=[...clips,[path,rule]]},
    save(){stack.push(clips);own.save.call(ctx)},
    restore(){clips=stack.pop()||clips;own.restore.call(ctx)},
    // What work() fills colours only the gaps, for lands that a clip cuts out.
    spread(work){spread=true;work();spread=false}
  }
  // The canvas of the Apple TV app, src/tv/canvas.js, follows shapes by itself.
  for(const name of ['moveTo','lineTo','closePath','rect','arc',...own.follow?['follow']:[]])note[name]=(...at)=>{
    path[name](...at)
    if(name==='lineTo'&&Math.abs(at[0]-x)+Math.abs(at[1]-y)<(quick?2*COARSE:COARSE))return
    rough[name]?.(...at)
    if(name==='moveTo'||name==='lineTo')[x,y]=at
  }
  Object.assign(ctx,note)
  try{paint(true)}finally{for(const name in note)delete ctx[name]}
  return steps
}
// A ring without a cut along its tile is a whole island.
const island=r=>r.isle??=r.reach<ISLE&&(b=>b.length===1&&b[0].length===r.points.length)(banks(r.points))
export function fit(ctx,view,draw,paint){
  const coast=shore(ctx,view,draw)
  // On a single dot nothing shows, see `dot` in atlas.js.
  if(!coast||ctx.canvas.width<2)return paint(false)
  const quick=view.moving||view.passing,steps=noted(ctx,paint,quick),fills=steps.filter(s=>s.fill),lines=steps.filter(s=>s.stroke&&s.alpha)
  if(!steps.length)return
  if(other)return other(ctx,view,coast,steps,2*REACH,FOREIGN,island)
  // While the map moves, also as a picture (src/turning.js), half of the dots, simpler lines and fewer steps do, so that a drag
  // stays smooth. Only the coast itself and the lands within it are drawn as fine as ever. Small islands that the map leaves
  // out get their colour once it rests, because that takes as long as all the rest.
  const share=quick?.5:1,canvas=(n,part=share)=>sheet(n,ctx,part,quick)
  const land=new Path2D(),main=new Path2D(),isles=new Path2D(),bank=new Path2D(),{size,seen}=begin(ctx,view),wide=2*REACH*size
  const {ring}=begin(land,view),{line}=begin(bank,{...view,moving:true}),{ring:larger}=begin(main,{...view,moving:true}),{ring:small}=begin(isles,view)
  let some=false
  for(const rings of coast.near)for(const r of rings)if(seen(r)){
    ring(r)
    for(const b of r.banks??=banks(r.points).map(b=>measured(b)))if(seen(b))line(b,true)
    // A ring without a cut along its tile is a whole island.
    if(r.reach<ISLE&&r.banks.length===1&&r.banks[0].points.length===r.points.length){small(r);some=!quick}
    else larger(r)
  }
  const within=(on,{clips},work)=>{
    on.save()
    for(const [path,rule] of clips)on.clip(path,rule)
    work()
    on.restore()
  }
  // The gaps near the coast that no land of this map covers.
  const gap=canvas(0)
  gap.lineWidth=wide
  for(const s of fills)if(s.alpha)within(gap,s,()=>gap.stroke(s.rough))
  gap.globalCompositeOperation='destination-out'
  for(const s of fills)if(!s.spread)within(gap,s,()=>gap.fill(s.path,s.rule))
  // The two canvases of the open land take part in no visible edge, so a coarser grid does and saves time,
  // and one twice as coarse while the map moves close up.
  // Away from the coast only narrow gaps between lands count, such as the inner end of an inlet that the fine coast does not
  // know: all that lies further than REACH from the open land.
  const dots=ctx.getTransform().a,rough=quick&&wide*dots>60?ROUGH/2:ROUGH,open=canvas(4,rough),inner=canvas(2),r=wide/2*dots*rough
  open.fillRect(0,0,view.w,view.h)
  open.globalCompositeOperation='destination-out'
  open.lineWidth=wide
  for(const s of fills)within(open,s,()=>{if(s.alpha)open.stroke(s.rough);if(!s.spread)open.fill(s.rough,s.rule)})
  // Wide open land is foreign land that this map leaves blank, and not a gap, up to the land beside it.
  const foreign=(n,area,far)=>{
    const blank=canvas(n,rough)
    lay(blank,open)
    blank.globalCompositeOperation='destination-in'
    blank.fill(area,'evenodd')
    widen(blank,r*FOREIGN,'destination-in')
    widen(blank,far)
    return blank
  }
  const blank=foreign(5,land,r*(1.2+FOREIGN)),abroad=some&&foreign(6,main,r*(2+FOREIGN))
  lay(gap,blank,'destination-out')
  widen(open,r)
  lay(inner,gap)
  lay(inner,open,'destination-out')
  gap.globalCompositeOperation='destination-in'
  gap.lineWidth=2*wide
  gap.stroke(bank)
  gap.globalCompositeOperation='source-over'
  lay(gap,inner)
  // Lines go one width at a time, because the gaps clear a line as far as it reaches from the rough coast.
  const drawn=canvas(1)
  for(const width of new Set(lines.map(s=>s.width))){
    const layer=canvas(2),far=(width/2+1)*dots*share
    layer.lineWidth=width
    for(const s of lines)if(s.width===width)within(layer,s,()=>{
      layer.globalAlpha=s.alpha;layer.strokeStyle=s.stroke;layer.setLineDash(s.dash)
      layer.stroke(s.path)
    })
    for(let i=0;i<8;i++)lay(layer,gap,'destination-out',far*Math.cos(i*Math.PI/4),far*Math.sin(i*Math.PI/4))
    lay(drawn,layer)
  }
  gap.globalCompositeOperation='destination-in'
  gap.fill(land,'evenodd')
  // Each land gives its colours to the gaps beside it, from far to near, so that the nearest land has the last word.
  const layer=canvas(2),spread=(layer,parts,all)=>{
    let last
    for(const part of parts){
      if(wide*part<2)break
      layer.lineWidth=wide*part
      const way=quick||wide*part>2*COARSE?'rough':'path'
      for(const s of fills)if(s.alpha||all)within(layer,s,()=>{
        if(s.path!==last){layer.globalAlpha=1;layer.globalCompositeOperation='destination-out';layer.stroke(s[way]);last=s.path}
        layer.globalCompositeOperation='source-over'
        layer.globalAlpha=s.alpha;layer.strokeStyle=s.fill;layer.stroke(s[way])
      })
      last=null
    }
  }
  spread(layer,quick?MOVING:NEAR)
  lay(layer,gap,'destination-in')
  // Maps that lie beneath covered these gaps up to a coast of their own.
  if(view.together&&view.surface){
    const below=ctx.under||ctx
    for(const [x,y] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]])lay(below,gap,'destination-out',x*dots,y*dots)
    // The colours of a world war lie beneath all maps, also here.
    if(view.floor?.length){
      const floor=canvas(3)
      for(const paint of view.floor)paint(floor)
      lay(floor,gap,'destination-in')
      lay(below,floor)
    }
  }
  ctx.save()
  ctx.clip(land,'evenodd')
  lay(ctx,layer)
  for(const s of fills)if(s.alpha&&!s.spread)within(ctx,s,()=>{ctx.globalAlpha=s.alpha;ctx.fillStyle=s.fill;ctx.fill(s.path,s.rule)})
  lay(ctx,drawn)
  ctx.restore()
  if(!some)return
  // Small islands that the map leaves out take the colours of the nearest land from further away, but not from across blank
  // land.
  const left=canvas(1)
  left.fill(isles,'evenodd')
  left.globalCompositeOperation='destination-out'
  for(const s of fills)if(!s.spread)within(left,s,()=>left.fill(s.path,s.rule))
  lay(left,gap,'destination-out')
  // Colours without a visible edge need no more than the coarser grid.
  const from=canvas(4,ROUGH)
  spread(from,FAR,true)
  lay(from,abroad,'destination-out')
  spread(from,[1,.36],true)
  const isle=canvas(2)
  lay(isle,from)
  lay(isle,left,'destination-in')
  lay(ctx,isle)
}
