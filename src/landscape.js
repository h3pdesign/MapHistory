import {begin,measured} from './vectorMap.js'
import {curved} from './planEdges.js'

// Lets a plan pass into the land around it: ground that ends at no wall or shore thins out, streets that end in
// the open fade away, and around castles and monasteries lie the woods, fields, waters and roads of today,
// which scripts/surroundings.py takes from the map data.
const rad=Math.PI/180,METRES=111195
const spot=(x,y)=>Math.round(x*2e5)+','+Math.round(y*2e5)
const smooth=t=>t*t*(3-2*t)

// ---- Streets that end in the open
// The last metres of a street, in so many steps. An end closer than NEAR metres to something else is no open end.
const TAIL=45,FADES=24,NEAR=9
// Gives each street and stream its body and its fading ends: item.body, the lines without them, and item.tails:
// pieces that all start at the body and reach further with each step, so that drawn over each other they show no joints.
export function openEnds(items,unit=1e6){
  const mine=items.filter(i=>i.lines.length&&(i.kind==='r'||i.kind==='h'&&!i.areas.length)&&i.certainty<2)
  if(!mine.length)return items
  const wide=Math.cos(mine[0].lines[0][1]*rad),cell=30/METRES,cells=new Map()
  const X=x=>Math.floor(x*wide/cell),Y=y=>Math.floor(y/cell)
  // Legs of all that a street can end at, by squares of 30 metres.
  const put=(points,closed)=>{
    for(let i=0;i<points.length-(closed?0:2);i+=2){
      const j=(i+2)%points.length,leg=[points[i],points[i+1],points[j],points[j+1],points,i]
      const w=X(Math.min(leg[0],leg[2])),e=X(Math.max(leg[0],leg[2])),s=Y(Math.min(leg[1],leg[3])),n=Y(Math.max(leg[1],leg[3]))
      if((e-w+1)*(n-s+1)>4000)continue
      for(let x=w;x<=e;x++)for(let y=s;y<=n;y++){
        const key=x+','+y
        if(cells.has(key))cells.get(key).push(leg);else cells.set(key,[leg])
      }
    }
  }
  for(const {kind,areas,lines} of items){
    if(!'gjz'.includes(kind))areas.forEach(a=>put(a,true))
    if('rwheq'.includes(kind))lines.forEach(l=>put(l))
  }
  const meets=(points,at)=>{
    const x=points[at],y=points[at+1]
    for(let i=-1;i<=1;i++)for(let k=-1;k<=1;k++)for(const [a,b,c,d,own,leg] of cells.get((X(x)+i)+','+(Y(y)+k))||[]){
      if(own===points&&Math.abs(leg-at)<=6)continue
      const dx=(c-a)*wide,dy=d-b,px=(x-a)*wide,py=y-b,long=dx*dx+dy*dy,t=long?Math.max(0,Math.min(1,(px*dx+py*dy)/long)):0
      if(Math.hypot(px-t*dx,py-t*dy)*METRES<NEAR)return true
    }
    return false
  }
  for(const item of mine){
    const body=[],tails=Array.from({length:FADES},()=>[])
    for(const line of item.lines){
      const far=[0]
      for(let i=2;i<line.length;i+=2)far.push(far.at(-1)+Math.hypot((line[i]-line[i-2])*wide,line[i+1]-line[i-1])*METRES)
      const long=far.at(-1),tail=Math.min(TAIL,long*.45),first=!meets(line,0),last=!meets(line,line.length-2)
      const point=(d,i)=>{const t=(d-far[i-1])/(far[i]-far[i-1]||1);return [0,1].map(k=>line[i*2-2+k]+(line[i*2+k]-line[i*2-2+k])*t)}
      const cut=(from,to)=>{
        const out=[]
        for(let i=1;i<far.length;i++){
          if(far[i]<=from||far[i-1]>=to)continue
          if(!out.length)out.push(...point(Math.max(from,far[i-1]),i))
          out.push(...point(Math.min(to,far[i]),i))
        }
        return out
      }
      if(long<1||!first&&!last){body.push(line);continue}
      body.push(cut(first?tail:0,last?long-tail:long))
      for(let k=0;k<FADES;k++){
        if(first)tails[k].push(cut(tail*(1-(k+1)/FADES),tail))
        if(last)tails[k].push(cut(long-tail,long-tail*(1-(k+1)/FADES)))
      }
    }
    if(!tails[0].length)continue
    item.body=body.filter(l=>l.length>3).map(l=>measured(l,unit))
    item.tails=tails.map(list=>list.filter(l=>l.length>3).map(l=>measured(l,unit)))
  }
  return items
}
// How strong each step is drawn, so that all of them together fade evenly. Further away every second to sixth step is enough.
const strengths=[1,2,3,6].map(every=>{
  const left=step=>step<FADES?1-smooth((step+every/2)/FADES):0
  return Array.from({length:FADES/every},(_,k)=>1-(1-left(k*every))/(1-left((k+1)*every)))
})
export const fading=metre=>{const n=metre>2?0:metre>1?1:metre>.5?2:3,every=[1,2,3,6][n];return strengths[n].map((strong,k)=>[(k+1)*every-1,strong])}

// ---- Ground without a border
// The legs of a ring by bands of latitude, so that a point is compared with few of them.
const banded=new WeakMap()
function bandsOf(area){
  let known=banded.get(area)
  if(known)return known
  const {points}=area,n=points.length
  let south=Infinity,north=-Infinity
  for(let i=1;i<n;i+=2){south=Math.min(south,points[i]);north=Math.max(north,points[i])}
  const count=Math.max(1,Math.min(400,n>>4)),high=(north-south)/count||1,list=Array.from({length:count},()=>[]),band=y=>Math.max(0,Math.min(count-1,Math.floor((y-south)/high)))
  for(let i=0;i<n;i+=2){
    const a=band(points[i+1]),b=band(points[(i+3)%n])
    for(let k=Math.min(a,b);k<=Math.max(a,b);k++)list[k].push(i)
  }
  banded.set(area,known={south,north,band,list})
  return known
}
function inRing(area,x,y){
  const {south,north,band,list}=bandsOf(area),{points}=area,n=points.length
  if(y<south||y>north)return false
  let inside=false
  for(const i of list[band(y)]){
    const j=(i+2)%n
    if(points[i+1]>y!==points[j+1]>y&&x<(points[j]-points[i])*(y-points[i+1])/(points[j+1]-points[i+1])+points[i])inside=!inside
  }
  return inside
}
const near=({centre:[a,b],reach},x,y)=>Math.abs(a-x)<reach&&Math.abs(b-y)<reach
export const holds=(areas,x,y)=>{let inside=false;for(const area of areas)if(near(area,x,y)&&inRing(area,x,y))inside=!inside;return inside}
// The parts of the outlines of the visible grounds that lie in the open, by the width in metres over which the
// ground thins out there. It ends firmly at walls and shores, also at those drawn as an area with corners of their
// own, and goes on where another ground follows. The third value tells whether it is the limit of a town of a simple shape,
// not a park within it, a small place or the ragged edge of a modern city.
const REACHES=[-4,0,2,4,6,8,11,14]
export function openEdges(grounds,items){
  const firm=new Set(),out=new Map(),largest=Math.max(0,...grounds.flatMap(g=>g.areas.map(a=>a.reach))),stops=items.filter(i=>'whfd'.includes(i.kind)&&i.areas.length&&i.certainty<2)
  // The curve of a ground can run some metres beside its wall.
  const stopped=(x,y,ex,ey)=>stops.some(s=>{
    const beside=s.areas.filter(a=>near(a,x,y))
    return beside.length>0&&REACHES.some(m=>holds(beside,x+ex*m,y+ey*m))
  })
  for(const {kind,areas,lines} of items)if('whi'.includes(kind))for(const {points} of [...areas,...lines])for(let i=0;i<points.length;i+=2)firm.add(spot(points[i],points[i+1]))
  for(const ground of grounds)for(const area of ground.areas){
    const {points}=area
    const n=points.length,wide=Math.cos(points[1]*rad)
    let size=0,round=0
    for(let i=0;i<n;i+=2){
      const j=(i+2)%n
      size+=((points[i]-points[0])*(points[j+1]-points[1])-(points[j]-points[0])*(points[i+1]-points[1]))*wide/2
      round+=Math.hypot((points[j]-points[i])*wide,points[j+1]-points[i+1])
    }
    size=Math.abs(size)*METRES*METRES;round*=METRES
    if(!round)continue
    // In steps, so that few outlines have a width of their own.
    const width=Math.min(260,Math.max(6,.25*Math.sqrt(size)),1.6*size/round),step=1.6**Math.round(Math.log(Math.max(2,width))/Math.log(1.6))
    const piece=Math.max(12,step)/METRES,off=Math.min(8,step/2)/METRES
    const [x,y]=points,limit=area.reach>.2*largest&&size>.14*round*round/(4*Math.PI)&&!holds(ground.areas.filter(a=>a!==area),x,y),key=limit?step:-step
    if(!out.has(key))out.set(key,[])
    const list=out.get(key)
    let run=[]
    const close=()=>{if(run.length>3)list.push(measured(run,points instanceof Float64Array?1e7:1e6));run=[]}
    for(let i=0;i<n;i+=2){
      const j=(i+2)%n,a=points[i],b=points[i+1],c=points[j],d=points[j+1],dx=(c-a)*wide,dy=d-b,long=Math.hypot(dx,dy)
      if(!long)continue
      if(firm.has(spot(a,b))&&firm.has(spot(c,d))){close();continue}
      const parts=Math.min(200,Math.ceil(long/piece))
      for(let k=0;k<parts;k++){
        const at=t=>[a+(c-a)*t,b+(d-b)*t],[x,y]=at((k+.5)/parts),nx=-dy/long*off/wide,ny=dx/long*off
        const side=holds(ground.areas,x+nx,y+ny)?-1:1
        if(grounds.some(g=>g!==ground&&holds(g.areas,x+nx*side,y+ny*side))||stopped(x,y,nx*side/off/METRES,ny*side/off/METRES)){close();continue}
        if(!run.length)run.push(...at(k/parts))
        run.push(...at((k+1)/parts))
      }
    }
    close()
  }
  return [...out].filter(([,lines])=>lines.length).map(([key,lines])=>[Math.abs(key),lines,key>0])
}
// Draws grounds as one, which thin out along their open edges, down to `least`. fillOf gives the colour of each.
const COARSE=2,LAYERS=26
let sheet
export function softGround(ctx,view,grounds,edges,fillOf,least=0){
  const {seen,ring,size}=begin(ctx,view),metre=size/METRES
  const open=edges.map(([width,lines])=>[width*metre,lines.filter(seen)]).filter(([width,lines])=>width>(view.moving?4:1.5)&&lines.length)
  const shown=grounds.map(g=>[g,g.areas.filter(seen)]).filter(([,areas])=>areas.length)
  if(!shown.length)return
  const paint=(on,ring)=>{for(const [ground,areas] of shown){on.beginPath();areas.forEach(ring);on.fillStyle=fillOf(ground);on.fill('evenodd')}}
  if(!open.length)return paint(ctx,ring)
  sheet??=document.createElement('canvas').getContext('2d')
  const {canvas}=sheet,across=Math.ceil(view.w/COARSE),down=Math.ceil(view.h/COARSE)
  if(canvas.width!==across||canvas.height!==down){canvas.width=across;canvas.height=down}
  sheet.setTransform(1,0,0,1,0,0)
  sheet.clearRect(0,0,across,down)
  sheet.save()
  sheet.scale(1/COARSE,1/COARSE)
  const pen=begin(sheet,view)
  paint(sheet,pen.ring)
  sheet.globalCompositeOperation='destination-out'
  sheet.strokeStyle='#000'
  sheet.lineCap=sheet.lineJoin='round'
  for(const [width,lines] of open){
    sheet.beginPath()
    lines.forEach(l=>pen.line(l,true))
    let left=1
    const steps=view.moving?4:Math.min(LAYERS,Math.max(4,Math.ceil(width/3)))
    for(let i=0;i<steps;i++){
      const rest=least+(1-least)*smooth((steps-i-.5)/steps)
      sheet.globalAlpha=1-rest/left
      sheet.lineWidth=2*width*(1-i/steps)
      sheet.stroke()
      left=rest
    }
  }
  sheet.restore()
  ctx.drawImage(canvas,0,0,across,down,0,0,across*COARSE,down*COARSE)
}

// ---- The land around a plan
const cover={m:['#a9bd6c',.3],f:['#d3bf78',.34],v:['#a99a4e',.36],o:['#8fa552',.36],s:['#6f8a4c',.34],b:['#c9bfa6',.4],w:['#3f6238',.44]}
// Its lines have few points and become curves here.
export const around=data=>Object.fromEntries(Object.entries(data).map(([kind,rows])=>[kind,rows.map(row=>{
  let x=0,y=0
  return measured(curved(row.map((v,i)=>(i%2?y+=v:x+=v)/1e5),{closed:!'lrpe'.includes(kind),free:kind==='g'}),1e7)
})]))
export function drawAround(ctx,view,land,strength,ink){
  const {seen,ring,line,size}=begin(ctx,view),metre=size/METRES
  const path=(kind,how)=>{
    const shapes=(land[kind]||[]).filter(seen)
    if(!shapes.length)return false
    ctx.beginPath();shapes.forEach(how)
    return true
  }
  const stroke=(colour,width,opacity)=>{ctx.globalAlpha=strength*opacity;ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.stroke()}
  ctx.save()
  ctx.lineCap=view.moving?'butt':'round';ctx.lineJoin=view.moving?'bevel':'round'
  for(const [kind,[colour,opacity]] of Object.entries(cover))if(path(kind,ring)){
    ctx.globalAlpha=strength*opacity;ctx.fillStyle=colour;ctx.fill('evenodd')
    // A wide pale line along the edge, so that a wood or meadow has no hard border.
    if(!view.moving&&metre>.15)stroke(colour,Math.min(14,9*metre),opacity*.35)
  }
  if(path('l',item=>line(item,true)))stroke(ink.water,Math.max(1,Math.min(5,3*metre)),.9)
  if(path('h',ring)){ctx.globalAlpha=strength;ctx.fillStyle=ink.water;ctx.fill('evenodd')}
  if(metre>.08&&path('p',item=>line(item,true)))stroke(ink.street,Math.max(.7,Math.min(5,2.2*metre)),Math.min(.55,.2+metre))
  if(path('r',item=>line(item,true))){
    const wide=Math.max(1,Math.min(14,5*metre))
    stroke(ink.kerb,wide+1.4,.55);stroke(ink.street,wide,.9)
  }
  if(path('e',item=>line(item,true)))stroke(ink.rail,Math.max(.8,Math.min(2.6,2*metre)),.75)
  ctx.restore()
}
