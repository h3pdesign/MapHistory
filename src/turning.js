import {geoOrthographic} from 'd3-geo'

// While the globe moves, the drawn maps are one picture that src/atlasSurface.js turns with the Earth, because
// drawing them anew takes far longer than a frame. The picture is wider than the view. Before the view leaves it,
// the next one is drawn, one map at a time over several frames. So too while the visible years change. At rest the
// maps are drawn on the view as always, and a picture for the next movement is made in the pauses after that.
const rad=Math.PI/180,MARGIN=.2,DOTS=4e6,BUDGET=6,PAUSE=200,TURN=Math.cos(12*rad)

// How a view of the globe looks at the Earth: the middle and radius on the screen, and the directions to the
// right, down and out of the screen. A point p of the unit sphere lies at x + scale * right·p, y + scale * down·p.
export function framing({projection,lon,lat,turned=0}){
  const [x,y]=projection.translate(),cl=Math.cos(lon*rad),sl=Math.sin(lon*rad),cp=Math.cos(lat*rad),sp=Math.sin(lat*rad)
  const cos=Math.cos(turned*rad),sin=Math.sin(turned*rad),east=[-sl,cl,0],north=[-sp*cl,-sp*sl,cp]
  return {x,y,scale:projection.scale(),right:east.map((v,i)=>cos*v+sin*north[i]),down:east.map((v,i)=>sin*v-cos*north[i]),out:[cp*cl,cp*sl,sp]}
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
// Where a point of the screen in one framing lies in another, with its depth, or null beside the globe.
export function carry(from,to,px,py){
  const x=(px-from.x)/from.scale,y=(py-from.y)/from.scale,rest=1-x*x-y*y
  if(rest<0)return null
  const z=Math.sqrt(rest),p=[0,1,2].map(i=>x*from.right[i]+y*from.down[i]+z*from.out[i])
  return [to.x+to.scale*dot(to.right,p),to.y+to.scale*dot(to.down,p),dot(to.out,p)]
}
// The view of the wider picture.
export function widen(view){
  const {w,h,projection,lon,lat,turned=0}=view,mx=Math.round(w*MARGIN),my=Math.round(h*MARGIN),[x,y]=projection.translate(),W=w+2*mx,H=h+2*my
  const wider=geoOrthographic().scale(projection.scale()).translate([x+mx,y+my]).rotate([-lon,-lat]).clipExtent([[0,0],[W,H]])
  if(turned)wider.angle(-turned)
  return {...view,projection:wider,w:W,h:H,mx,my,moving:false,passing:true,marks:[],towns:[],spots:[]}
}
// Whether it is time for the next picture: the view nears the rim of this one, or shows it turned too far or
// more than `most` times larger or smaller.
export function leaves(picture,view,most=1.25){
  const now=framing(view),{then,w,h,mx,my}=picture,zoom=now.scale/then.scale
  if(zoom>most||zoom<1/most||dot(now.out,then.out)<TURN)return true
  for(let i=0;i<5;i++)for(let k=0;k<5;k++){
    const at=carry(now,then,view.w*i/4,view.h*k/4)
    if(at&&at[2]>0&&(at[0]<mx/2||at[0]>w-mx/2||at[1]<my/2||at[1]>h-my/2))return true
  }
  return false
}

export function turningPicture(){
  let picture,job,waiting,spare=[],version=0,before=0
  function start(view,dpr,key,boxes,steps){
    const wide=widen(view),{w,h,mx,my}=wide,ratio=Math.min(dpr,Math.sqrt(DOTS/w/h))
    const canvas=spare.pop()||document.createElement('canvas'),ctx=canvas.getContext('2d'),width=Math.round(w*ratio),height=Math.round(h*ratio)
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    ctx.setTransform(1,0,0,1,0,0)
    ctx.clearRect(0,0,width,height)
    ctx.setTransform(ratio,0,0,ratio,0,0)
    ctx.globalAlpha=1
    ctx.setLineDash([])
    // The names of the maps keep clear of the events.
    const taken=boxes.map(([a,b,c,d])=>[a+mx,b+my,c+mx,d+my])
    return {canvas,w,h,mx,my,key,then:framing(wide),steps:steps(ctx,wide,taken)}
  }
  function finish(){
    if(picture)spare.push(picture.canvas)
    picture=job
    picture.version=++version
    picture.made=performance.now()
    job=null
  }
  // Draws what is needed for this frame. key names all that the picture shows, steps(ctx,view,boxes) gives the parts.
  // True: the next picture needs more frames, also if the globe stops now.
  function update(view,dpr,key,boxes,steps){
    clearTimeout(waiting)
    if(!picture){
      if(job&&(job.key!==key||leaves(job,view)))release()
      job||=start(view,dpr,key,boxes,steps)
      for(const step of job.steps)step()
      return finish()
    }
    // Zooming quickly leaves every picture before the next is drawn, so then one may grow further.
    const scale=view.projection.scale(),most=Math.abs(Math.log(scale/before))>.03||performance.now()-picture.made<250?3:1.25
    before=scale
    if(!job&&(picture.old||picture.key!==key||leaves(picture,view,most)))job=start(view,dpr,key,boxes,steps)
    if(!job)return
    const begun=performance.now()
    while(job.steps.length&&performance.now()-begun<BUDGET)job.steps.shift()()
    if(!job.steps.length)finish()
    // A quick swipe may have left the new picture before it was finished.
    return !!job||leaves(picture,view,most)
  }
  // Makes the picture for the next movement once nothing has been drawn for a moment, with pauses in between.
  // Until then the last picture serves, if it shows the same place and years.
  function prepare(view,dpr,key,boxes,steps){
    clearTimeout(waiting)
    release()
    if(picture&&(picture.key!==key||leaves(picture,view)))drop()
    if(picture)picture.old=true
    waiting=setTimeout(()=>{
      job=start(view,dpr,key,boxes,steps)
      const next=()=>{
        const begun=performance.now()
        do job.steps.shift()()
        while(job.steps.length&&performance.now()-begun<BUDGET)
        if(job.steps.length)waiting=setTimeout(next,BUDGET)
        else finish()
      }
      next()
    },PAUSE)
  }
  function release(){
    if(job)spare.push(job.canvas)
    job=null
  }
  // The map changed or the globe rests, so the next movement begins with a new picture.
  function drop(){
    clearTimeout(waiting)
    release()
    if(picture)spare.push(picture.canvas)
    picture=null
  }
  return {update,prepare,drop,shown:()=>picture}
}
