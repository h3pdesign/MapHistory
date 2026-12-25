import {translateTemplate} from './i18n.js'
import {createElement,Minus,Plus,Scan,X} from 'lucide'
import './mapDetail.css'

// A single transform keeps the scan, labels and moving formations registered.
// frame gives centre and width of the part to show, in 1200ths of the width, until the reader moves the map.
export function mapDetail(host,scene,ratio,scanWidth,frame){
  host.classList.add('mapDetail')
  host.tabIndex=0
  host.setAttribute('aria-label','Map detail. Scroll or pinch to zoom, drag to move. Use plus, minus, arrows or Home.')
  scene.classList.add('detailScene')
  const controls=document.createElement('div')
  controls.className='detailControls'
  host.append(scene,controls)
  const pointers=new Map()
  let x=0,y=0,z=1,w,h,tap,start,moved=0,gesture,lastTouch=-Infinity,following=!!frame
  function redraw(){
    w=Math.min(host.clientWidth,host.clientHeight*ratio,scanWidth?scanWidth/window.devicePixelRatio:Infinity)
    h=w/ratio
    const margin=Math.min(w*z,h*z)*.4
    const limit=(v,d)=>Math.sign(v)*Math.min(Math.abs(v),Math.max(0,d/2)+margin)
    x=limit(x,w*z-host.clientWidth)
    y=limit(y,h*z-host.clientHeight)
    // Size the actual image at each zoom so WebKit redraws it at that resolution.
    const dpr=window.devicePixelRatio
    const px=v=>Math.round(v*dpr)/dpr+'px'
    Object.assign(scene.style,{width:px(w*z),height:px(h*z),
      left:px((host.clientWidth-w*z)/2+x),top:px((host.clientHeight-h*z)/2+y)})
    if(scanWidth)scene.classList.toggle('overviewScan',w*z*dpr<scanWidth*.75)
  }
  function show(){
    if(!following||!host.clientWidth)return
    if(!w)redraw()
    const [cx,cy,wide]=frame()
    z=Math.min(Math.max(12,nativeZoom()),Math.max(1,Math.min(host.clientWidth,host.clientHeight*1.35)*1200/wide/w))
    x=(600-cx)/1200*w*z;y=(600/ratio-cy)/1200*w*z
    redraw()
  }
  function zoom(factor,ax=0,ay=0){
    following=false
    const next=Math.min(Math.max(12,nativeZoom()),Math.max(1,z*factor))
    x=ax+(x-ax)*next/z
    y=ay+(y-ay)*next/z
    z=next
    redraw()
  }
  function local(e){
    const r=host.getBoundingClientRect()
    return [e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2]
  }
  const nativeZoom=()=>scanWidth&&w?scanWidth/(w*window.devicePixelRatio):1
  const reset=()=>{x=y=0;zoom(1/z)}
  for(const [icon,title,action] of [[Plus,'Zoom in',()=>zoom(1.5)],[Minus,'Zoom out',()=>zoom(1/1.5)],[Scan,'Fit map',reset]]){
    const b=document.createElement('button')
    b.title=title;b.setAttribute('aria-label',title)
    b.append(createElement(icon));b.onclick=action;controls.append(b)
  }
  if(scanWidth){
    const button=document.createElement('button')
    button.textContent='1:1'
    button.title='Actual pixels'
    button.setAttribute('aria-label',button.title)
    button.onclick=()=>zoom(nativeZoom()/z)
    controls.insertBefore(button,controls.lastElementChild)
  }
  const resize=new ResizeObserver(()=>{redraw();show()})
  resize.observe(host)
  host.addEventListener('wheel',e=>{
    e.preventDefault()
    if(gesture)return
    const dy=e.deltaY*(e.deltaMode===0?1:e.deltaMode===1?16:100)
    zoom(Math.exp(-Math.max(-180,Math.min(180,dy))*(e.ctrlKey ? .012 : .003)),...local(e))
  },{passive:false})
  host.addEventListener('gesturestart',e=>{e.preventDefault();gesture=1})
  host.addEventListener('gesturechange',e=>{
    e.preventDefault()
    if(gesture&&pointers.size<2&&e.scale>0)zoom(e.scale/gesture,...local(e))
    gesture=e.scale
  })
  host.addEventListener('gestureend',e=>{e.preventDefault();gesture=null})
  function detail(e){if(z>1)reset();else zoom(3,...local(e))}
  host.ondblclick=e=>{if(e.timeStamp-lastTouch>500&&!e.target.closest('button,[role=button]'))detail(e)}
  host.onpointerdown=e=>{
    if(e.isPrimary)moved=0
    if(e.button!==0||e.target.closest('button'))return
    // Capture on the symbol for taps, but include that finger in pinch and drag.
    const symbol=e.target.closest('[role=button]')
    const target=symbol||host
    target.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,local(e))
    start=pointers.size===1&&!symbol?local(e):null
  }
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
  host.onpointermove=e=>{
    const from=pointers.get(e.pointerId)
    if(!from)return
    const to=local(e)
    pointers.set(e.pointerId,to)
    moved+=distance(from,to)
    if(start&&distance(start,to)>6)start=null
    if(pointers.size===2){
      const other=[...pointers.values()].find(p=>p!==to)
      zoom(distance(other,to)/Math.max(1,distance(other,from)),...other)
    }else if(pointers.size===1){
      if(moved>6)following=false
      x+=to[0]-from[0];y+=to[1]-from[1];redraw()
    }
  }
  host.onpointerup=e=>{
    if(!pointers.delete(e.pointerId))return
    if(start&&e.pointerType==='touch'){
      e.preventDefault()
      lastTouch=e.timeStamp
      if(tap&&e.timeStamp-tap.time<350&&distance(start,tap.point)<24){detail(e);tap=null}
      else tap={time:e.timeStamp,point:start}
    }
    start=null
  }
  // A drag that starts on a symbol moves the map and does not select it.
  host.addEventListener('click',e=>{if(moved>6&&e.target.closest('[role=button]'))e.stopPropagation()},true)
  host.onlostpointercapture=host.onpointercancel=e=>{pointers.delete(e.pointerId)}
  host.onkeydown=e=>{
    const shift={ArrowLeft:[50,0],ArrowRight:[-50,0],ArrowUp:[0,50],ArrowDown:[0,-50]}[e.key]
    if(shift){following=false;x+=shift[0];y+=shift[1];redraw()}
    else if(e.key==='Home'||e.key==='0')reset()
    else if(['+','=','-'].includes(e.key))zoom(e.key==='-'?1/1.4:1.4)
    else return
    e.preventDefault()
  }
  const stop=()=>resize.disconnect()
  if(frame)Object.assign(stop,{show,follow(){following=true}})
  return stop
}

export function inspectMap(map){
  const dialog=document.createElement('dialog')
  dialog.className='scanDialog'
  dialog.setAttribute('aria-label',map.name)
  const bar=document.createElement('div'),host=document.createElement('div')
  const close=document.createElement('button')
  close.setAttribute('aria-label','Close detail')
  close.append(createElement(X))
  close.onclick=()=>dialog.close()
  bar.append(map.name+' · '+(map.year||'Imported map'),close)
  dialog.append(bar,host)
  document.body.append(dialog)
  const {canvas}=map
  const stop=mapDetail(host,canvas,canvas.width/canvas.height)
  translateTemplate(dialog)
  dialog.onclose=()=>{stop();canvas.remove();dialog.remove()}
  dialog.showModal()
}
