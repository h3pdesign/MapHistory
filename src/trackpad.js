// Browsers expose swipes and mouse wheels through the same event. Keep a
// smooth scroll classified as a swipe even when momentum produces large deltas.
export function trackpad(canvas,{swipe,rotate,zoom}) {
  let lastSwipe=-Infinity,gesture
  canvas.addEventListener('wheel',e=>{
    if(e.cancelable)e.preventDefault()
    e.stopImmediatePropagation() // OrbitControls also listens for wheel zoom.
    if(gesture)return
    const pixel=e.deltaMode===0
    const smooth=pixel&&(e.deltaX!==0||Math.abs(e.deltaY)<48||e.timeStamp-lastSwipe<150)
    if(!e.ctrlKey&&!e.metaKey&&(smooth||e.shiftKey)){
      lastSwipe=e.timeStamp
      swipe(-e.deltaX,-e.deltaY,e.shiftKey)
    }else{
      const dy=e.deltaY*(pixel?1:e.deltaMode===1?16:100)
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
      rotate(e.rotation-gesture.rotation)
      gesture.rotation=e.rotation
    }
  })
  canvas.addEventListener('gestureend',e=>{e.preventDefault();gesture=null})
}
