import {begin,beyond,course,vectors} from './vectorMap.js'

// Some maps show their neighbours only up to a line of longitude or latitude where their data end. There
// the colours fade out instead of stopping at a straight cut. Each edge: side, the line in degrees, the
// width of the fading in degrees, and optionally where along the line it begins and ends.
export const edges={
  gallia:[['e',17,5],['n',57.9,2,4,18]],
  hundred:[['e',20,6]],
  roses:[['e',9,4],['s',46.9,2.5]],
  byzantium:[['n',50.16,1.6],['e',50.16,4],['s',25.8,3],['w',-7.16,4]],
  ottoman:[['n',53.16,4],['e',56.16,5],['w',-2.16,3],['s',11.84,4]],
  medieval:[['e',60,9],['s',34.6,1.5,20,62]],
  renaissance:[['e',60,9],['s',33.8,2,20,62]],
  napoleon:[['e',60,9]],
  france:[['e',60,9]],
  sevenyears:[['e',60,9,30,75]],
  louis:[['e',42,9],['s',34,2,20,44]],
  thirty:[['e',42,8],['s',34,2,20,44]],
  northern:[['e',60,9],['s',34,3]],
  habsburg:[['e',33,6],['n',58.5,4],['s',34,2]],
  prussia:[['e',40,8],['n',64,4],['s',42,2]],
  revolution:[['n',50,4,-100,-55],['w',-93,3]],
  migrations:[['s',24,3]],
  mongols:[['n',66,4,10,150],['w',14.5,3]],
  pirates:[['n',31,3,-118,-94]],
  christianity:[['n',71.16,3],['e',66.16,5],['s',7.84,3]],
  reformation:[['e',46.16,5],['s',33.34,3],['n',71.66,2]],
  templars:[['n',60.16,4],['s',28.84,3],['e',45.66,4]],
  normandy:[['n',59.76,3],['e',9.36,3],['s',42.04,3]],
  sicily:[['w',3.84,3],['n',47.66,3],['s',30.34,2],['e',31.16,3]],
  hanse:[['n',66.16,3],['s',45.84,3],['e',42.16,4]],
  vikings:[['s',32.84,3],['e',55.16,5,30,72]],
  venice:[['w',8.76,3],['n',47.14,3],['s',34.34,2],['e',36.24,3]],
  crusades:[['w',9.84,6],['n',48.16,4],['s',25.34,3],['e',47.66,4]],
  iran:[['n',49,4],['e',90,5],['s',8,3],['w',18.7,4]],
  seleucids:[['n',49,4],['e',90,5],['s',8,3],['w',18.7,4]],
  russia:[['s',34,4,10,150],['w',13,4]],
  hittites:[['s',28.1,2.2]],
  modernchina:[['w',66,5,5,65],['e',147,5,5,65],['n',58.5,4,60,152],['s',11,4,60,152]],
  mideast:[['n',47,4],['e',71,5],['s',8,3],['w',19,4]],
  peloponnesian:[['e',36,4.5],['n',43.2,2]],
  canada:[['s',37,5,-130,-70]],
  natives:[['s',27.2,3,-118,-96]],
  leonardo:[['n',54.16,4],['e',33.16,5],['s',35.34,2.5],['w',-6.16,4]],
  vietnam:[['e',113,5,-8,40],['n',27.5,5,80,125],['s',2,3,80,125],['w',94,4,-8,40]],
  siam:[['e',113,5,-8,40],['n',27.5,5,80,120],['s',-4,3,80,120],['w',88,3,-8,40]]
}
const STEPS=32,strips=new Map()
// Strips from the edge inwards, each a little narrower. Together they take away the more the closer to the edge.
function stripsOf(folder){
  if(!strips.has(folder))strips.set(folder,edges[folder].map(([side,line,wide,from,to])=>{
    const upright=side==='e'||side==='w',inward=side==='e'||side==='n'?-1:1
    from??=upright?0:-30;to??=upright?80:75
    const along=Array.from({length:41},(_,i)=>from+(to-from)*i/40)
    return Array.from({length:STEPS},(_,i)=>{
      const inner=line+inward*wide*(1-i/STEPS),outer=line-inward
      return course([...along.map(a=>[inner,a]),...[...along].reverse().map(a=>[outer,a])].map(([a,b])=>upright?[a,b]:[b,a]))
    })
  }))
  return strips.get(folder)
}
const smooth=t=>t*t*(3-2*t)
// The fading is smooth, so its mask has one dot for 3 by 3 pixels and is then enlarged. At full size
// the many strips took longer than the map itself.
const COARSE=3
let layer,mask
function clean(ctx,width,height){
  const {canvas}=ctx
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  ctx.setTransform(1,0,0,1,0,0)
  ctx.globalAlpha=1
  ctx.clearRect(0,0,width,height)
}
// The part of the mask that a strip covers, in whole dots.
const at=[0,0,0]
function extent(strip,place,{globe,projection},across,down){
  const v=vectors(strip,globe),turn=place.turn?.(strip),[cx,cy]=projection.translate(),s=projection.scale()
  let west=1e9,north=1e9,east=-1e9,south=-1e9
  for(let i=0;i<v.length;i+=3){
    place(v,i,at,turn)
    // As in ring, points behind the globe lie on its rim.
    const k=at[2]<0?s/(Math.hypot(at[0]-cx,at[1]-cy)||1):1,x=cx+(at[0]-cx)*k,y=cy+(at[1]-cy)*k
    west=Math.min(west,x);east=Math.max(east,x);north=Math.min(north,y);south=Math.max(south,y)
  }
  return [Math.max(0,Math.floor(west/COARSE)-2),Math.max(0,Math.floor(north/COARSE)-2),Math.min(across,Math.ceil(east/COARSE)+2),Math.min(down,Math.ceil(south/COARSE)+2)]
}
// Gives the context to draw the lands on and a function that puts them on the map with soft edges.
// Without such an edge in view this is the map itself.
export function softEdge(screen,view,folder){
  const {ctx,finish}=softened(screen,view,folder),open=beyond(ctx,view)
  return {ctx,finish(){open();finish()}}
}
function softened(screen,view,folder){
  const plain={ctx:screen,finish(){}}
  if(!edges[folder])return plain
  const {place,seen,size}=begin(screen,view),across=Math.ceil(view.w/COARSE),down=Math.ceil(view.h/COARSE),near=[]
  stripsOf(folder).forEach((strip,n)=>{
    if(!seen(strip[0]))return
    // The strips are long, so most of those that pass the test above still lie outside the view.
    const box=extent(strip[0],place,view,across,down)
    if(box[0]<box[2]&&box[1]<box[3])near.push([strip,edges[folder][n][2],box])
  })
  if(!near.length)return plain
  layer??=document.createElement('canvas').getContext('2d')
  const {canvas}=layer,{width,height}=screen.canvas
  clean(layer,width,height)
  layer.setTransform(screen.getTransform())
  return {ctx:layer,finish(){
    mask??=document.createElement('canvas').getContext('2d')
    clean(mask,across,down)
    const {ring}=begin(mask,view)
    layer.save()
    layer.globalAlpha=1
    layer.globalCompositeOperation='destination-out'
    for(const [strip,wide,[x,y,right,bottom]] of near){
      mask.setTransform(1,0,0,1,0,0)
      mask.clearRect(0,0,across,down)
      mask.scale(1/COARSE,1/COARSE)
      // From afar, strips narrower than a dot of the mask are left out.
      const dots=wide*size/COARSE,skip=dots<8?4:dots<16?2:1
      let left=1
      for(let i=0;i<STEPS;i+=skip){
        // The narrowest strip clears all that is left at the edge itself.
        const rest=i+skip<STEPS?smooth((STEPS-i-(skip+1)/2)/STEPS):0
        mask.globalAlpha=1-rest/left
        mask.beginPath();ring(strip[i]);mask.fill()
        left=rest
      }
      const box=[x,y,right-x,bottom-y]
      layer.drawImage(mask.canvas,...box,...box.map(v=>v*COARSE))
    }
    layer.restore()
    screen.save()
    screen.setTransform(1,0,0,1,0,0)
    screen.globalAlpha=1
    screen.drawImage(canvas,0,0)
    screen.restore()
  }}
}

// The same for a plan in a frame of west, south, east and north. sides tells for the south, east, north and west
// whether the plan is cut off there, so that its outer part fades out.
export function softFrame(screen,view,[west,south,east,north],sides,part=.1){
  const plain={ctx:screen,finish(){}},{place}=begin(screen,view),{w,h}=view
  const corners=[[west,south],[east,south],[east,north],[west,north]].map(points=>{place(vectors({points},view.globe),0,at);return [at[0],at[1]]})
  const [sw,se,,nw]=corners,far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),wide=Math.min(far(sw,se),far(sw,nw))*part
  const near=corners.map((a,i)=>{
    // Going round from the south-west, the inside lies to the left of each side.
    const b=corners[(i+1)%4],long=far(a,b),x=(b[0]-a[0])/long,y=(b[1]-a[1])/long
    return {a,x,y,long,in:[y,-x]}
  }).filter(({a,in:[x,y]},i)=>sides[i]&&Math.min(...[[0,0],[w,0],[w,h],[0,h]].map(c=>(c[0]-a[0])*x+(c[1]-a[1])*y))<wide)
  if(!near.length)return plain
  layer??=document.createElement('canvas').getContext('2d')
  const {canvas}=layer,{width,height}=screen.canvas
  clean(layer,width,height)
  layer.setTransform(screen.getTransform())
  return {ctx:layer,finish(){
    layer.save()
    layer.globalAlpha=1
    layer.globalCompositeOperation='destination-out'
    for(const {a,x,y,long,in:[u,v]} of near){
      const fade=layer.createLinearGradient(a[0],a[1],a[0]+u*wide,a[1]+v*wide)
      for(let i=0;i<=8;i++)fade.addColorStop(i/8,`rgba(0,0,0,${1-smooth(i/8)})`)
      layer.fillStyle=fade
      layer.beginPath()
      const more=long+w+h
      for(const [t,d] of [[-more,-more],[long+more,-more],[long+more,wide],[-more,wide]])layer.lineTo(a[0]+x*t+u*d,a[1]+y*t+v*d)
      layer.fill()
    }
    layer.restore()
    screen.save()
    screen.setTransform(1,0,0,1,0,0)
    screen.globalAlpha=1
    screen.drawImage(canvas,0,0)
    screen.restore()
  }}
}
