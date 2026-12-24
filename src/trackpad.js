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
