// Lets one picture of a canvas flow into the next: from the date on show, through years between, to the new one.
// Whole pictures blend into each other, so that only a few have to be drawn, however rich the map is.
const smooth=p=>p*p*(3-2*p)
/** How far a change has come after `spent` of `length` milliseconds with `count` pictures: which one, and how much of it. */
export function progress(spent,length,count){
  const way=smooth(Math.min(1,Math.max(0,spent/length)))*count,index=Math.min(count-1,Math.floor(way))
  return [index,way-index]
}
export const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches

/** key() tells the view; when it changes, the new date shows at once. next() asks for another frame. */
export function flow(canvas,key,next){
  const old=document.createElement('canvas'),young=document.createElement('canvas')
  let change=null,stale=false
  function copy(into,from){
    if(into.width!==canvas.width||into.height!==canvas.height){into.width=canvas.width;into.height=canvas.height}
    const ctx=into.getContext('2d')
    ctx.globalCompositeOperation='copy'
    ctx.drawImage(from,0,0)
  }
  function end(){
    change=null
    old.width=young.width=0
  }
  function begin(steps,length){
    copy(old,canvas)
    change={steps,length,key:key(),at:-1,spent:0,last:0}
    next()
  }
  return {
    // steps: what prepares each picture. The last one is the new date.
    begin(steps,length=steps.length>1?1000+240*steps.length:1000){begin(steps,length)},
    // Something else on the map has changed, such as a map that arrived late.
    touch(){stale=true},
    stop(){if(change)end()},
    /** Draws a frame of the change. False: there is none, and the caller draws as usual. */
    step(draw){
      if(!change)return false
      if(change.key!==key()){
        change.steps.at(-1)()
        end()
        return false
      }
      const now=performance.now()
      // A picture that took long to draw does not make the change leap.
      if(change.last)change.spent+=Math.min(40,now-change.last)
      change.last=now
      const {steps,length,spent}=change,[index,part]=progress(spent,length,steps.length)
      if(index!==change.at){
        if(change.at>=0)copy(old,young)
        change.at=index
        steps[index]()
        stale=false
        draw()
        copy(young,canvas)
      }
      const done=spent>=length,ctx=canvas.getContext('2d')
      ctx.save()
      ctx.setTransform(1,0,0,1,0,0)
      ctx.setLineDash([])
      ctx.globalCompositeOperation='copy'
      ctx.globalAlpha=1-part
      ctx.drawImage(old,0,0)
      // Both parts add up to a whole, so what stays the same does not flicker.
      ctx.globalCompositeOperation='lighter'
      ctx.globalAlpha=part
      ctx.drawImage(young,0,0)
      ctx.restore()
      if(!done)next()
      else if(stale)begin([()=>{}],500)
      else end()
      return true
    }
  }
}
