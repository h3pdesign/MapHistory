import {MOUSE,TOUCH} from 'three'

// Dragging moves the map like a hand. The right button, Shift + drag or two fingers turn it.
export function dragMoves(controls,move=true) {
  const turn=move&&controls.enableRotate
  Object.assign(controls.mouseButtons,{LEFT:move?MOUSE.PAN:MOUSE.ROTATE,RIGHT:turn?MOUSE.ROTATE:MOUSE.PAN})
  Object.assign(controls.touches,{ONE:move?TOUCH.PAN:TOUCH.ROTATE,TWO:turn?TOUCH.DOLLY_ROTATE:TOUCH.DOLLY_PAN})
}

export function trackpad(canvas,{swipe,rotate,zoom}) {
  let gesture
  canvas.addEventListener('wheel',e=>{
    if(e.cancelable)e.preventDefault()
    e.stopImmediatePropagation() // OrbitControls also listens for wheel zoom.
    if(gesture)return
    const unit=e.deltaMode===0?1:e.deltaMode===1?16:100
    const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY)
    if(e.shiftKey&&!e.ctrlKey&&!e.metaKey){
      // Some browsers move Shift + wheel scrolling onto the horizontal axis.
      const delta=(horizontal?e.deltaX:e.deltaY)*unit
      rotate(Math.max(-150,Math.min(150,delta))*.15)
    }else if(horizontal&&e.deltaMode===0&&!e.ctrlKey&&!e.metaKey){
      swipe(-e.deltaX,-e.deltaY)
    }else{
      const dy=e.deltaY*unit
      zoom(Math.exp(-Math.max(-150,Math.min(150,dy))*(e.ctrlKey ? .012 : .004)))
    }
  },{capture:true,passive:false})

  // WebKit reports pinch and twist together, relative to gesturestart.
  canvas.addEventListener('gesturestart',e=>{
    e.preventDefault()
    gesture={scale:e.scale||1,rotation:e.rotation||0}
  })
  canvas.addEventListener('gesturechange',e=>{
    if(!gesture)return
    e.preventDefault()
    if(e.scale>0&&e.scale!==gesture.scale){
      zoom(e.scale/gesture.scale)
      gesture.scale=e.scale
    }
    if(Number.isFinite(e.rotation)&&e.rotation!==gesture.rotation){
      rotate(e.rotation-gesture.rotation,true)
      gesture.rotation=e.rotation
    }
  })
  canvas.addEventListener('gestureend',e=>{e.preventDefault();gesture=null})
}

/** The same by key: the arrow keys turn, plus and minus bring the view closer and take it away. */
export function turnKeys(canvas,{swipe,zoom}){
  canvas.tabIndex=0
  canvas.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return
    const way={ArrowLeft:[40,0],ArrowRight:[-40,0],ArrowUp:[0,30],ArrowDown:[0,-30]}[e.key]
    if(way)swipe(...way)
    else if('+=-'.includes(e.key))zoom(e.key==='-'?1/1.25:1.25)
    else return
    e.preventDefault()
  })
}

/**
 * A model that has been brought closer can be moved up, down and sideways: two fingers, the right button, or Shift with the left button or the arrow keys.
 * low and high are the corners of the model, far() is the distance from which all of it is seen. From there it stands in the middle again.
 */
export function moveZoomed(controls,{centre,low,high,far}){
  const {target,object:camera}=controls,goal=target.clone()
  controls.enablePan=true
  controls.addEventListener('change',()=>{
    const free=Math.max(0,Math.min(1,1.5*(1-camera.position.distanceTo(target)/far())))
    for(const a of ['x','y','z'])goal[a]=Math.max(centre[a]+(Math.min(low[a],centre[a])-centre[a])*free,Math.min(centre[a]+(Math.max(high[a],centre[a])-centre[a])*free,target[a]))
    camera.position.add(goal).sub(target);target.copy(goal)
  })
  /** Moves the model after Shift and an arrow key. Gives back whether it was one. */
  return e=>{
    const way=e.shiftKey&&{ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(!way)return false
    const step=controls.domElement.clientHeight*.08
    e.preventDefault();e.stopPropagation();controls.autoRotate=false;controls.pan(way[0]*step,way[1]*step)
    return true
  }
}
