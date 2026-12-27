/** Lets a picture in a box be enlarged with the wheel, two fingers, a double tap or toggle(), and moved with one finger. The picture may be exchanged, then call reset(). most() is the largest scale. */
export function pictureZoom(box,changed,most=()=>4){
  const fingers=new Map()
  let scale=1,x=0,y=0,last=null
  const picture=()=>box.querySelector('.work,img')
  function place(){
    const img=picture()
    if(!img)return
    // The picture stays in the box: it moves only as far as it is larger.
    const [w,h]=[img.offsetWidth*scale-box.clientWidth,img.offsetHeight*scale-box.clientHeight].map(v=>Math.max(0,v/2))
    x=Math.max(-w,Math.min(w,x));y=Math.max(-h,Math.min(h,y))
    img.style.transform=scale>1?`translate(${x}px,${y}px) scale(${scale})`:''
    box.classList.toggle('zoomed',scale>1)
    changed(scale>1)
  }
  function zoom(next,cx,cy){
    const r=box.getBoundingClientRect(),px=cx-r.left-r.width/2,py=cy-r.top-r.height/2
    next=Math.max(1,Math.min(most(),next))
    x=px-(px-x)*next/scale;y=py-(py-y)*next/scale
    scale=next
    place()
  }
  const middle=()=>{
    const all=[...fingers.values()],[a,b=a]=all
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,gap:Math.hypot(a.x-b.x,a.y-b.y)}
  }
  box.addEventListener('wheel',e=>{e.preventDefault();zoom(scale*Math.exp(-e.deltaY*(e.ctrlKey?.01:.0025)),e.clientX,e.clientY)},{passive:false})
  box.addEventListener('dblclick',e=>zoom(scale>1?1:2.5,e.clientX,e.clientY))
  box.addEventListener('pointerdown',e=>{
    if(e.target.closest('a'))return
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    box.setPointerCapture(e.pointerId)
    last=middle()
  })
  box.addEventListener('pointermove',e=>{
    if(!fingers.has(e.pointerId))return
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    const now=middle()
    x+=now.x-last.x;y+=now.y-last.y
    if(fingers.size>1&&last.gap)zoom(scale*now.gap/last.gap,now.x,now.y)
    else place()
    last=now
  })
  for(const end of ['pointerup','pointercancel'])box.addEventListener(end,e=>{fingers.delete(e.pointerId);last=fingers.size?middle():null})
  const reset=()=>{scale=1;x=y=0;place()}
  return {reset,toggle(){
    const r=box.getBoundingClientRect()
    zoom(scale>1?1:2.5,r.left+r.width/2,r.top+r.height/2)
  }}
}
