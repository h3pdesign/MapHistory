import {createElement,X,ZoomIn,ZoomOut} from 'lucide'
import {language} from './i18n.js'
import {pictureZoom} from './pictureZoom.js'

// Small pictures of panels and pages: larger beside them under the mouse, and over the whole window by a click, a tap or Enter, where they can be zoomed.
const t=(en,de)=>language==='de'?de:en
// A drawing in SVG is sharp at any size, a photograph only up to its own.
const sharp=image=>/\.svg$/.test(image.src)?4:1
const larger=new WeakMap()
/** The sharpest file there is for a picture, once it has loaded. A large one that cannot be loaded leaves the picture as it is. */
async function sharpest(image){
  for(const src of [larger.get(image),image.currentSrc||image.src].filter(Boolean)){
    const full=Object.assign(new Image(),{src,alt:image.alt})
    if(await full.decode().then(()=>true,()=>false))return full
  }
}

let preview,over,timer
function hide(){
  clearTimeout(timer)
  over=null
  if(preview?.matches(':popover-open'))preview.hidePopover()
}
async function show(image){
  const full=await sharpest(image)
  if(!full||over!==image||!image.isConnected)return
  const near=image.getBoundingClientRect(),gap=14,right=innerWidth-near.right-2*gap,left=near.left-2*gap,scale=sharp(full)
  const k=Math.min(scale,Math.max(left,right)/full.naturalWidth,460/full.naturalWidth,innerHeight*.75/full.naturalHeight)
  const width=Math.round(full.naturalWidth*k),height=Math.round(full.naturalHeight*k)
  // Hardly larger than the picture itself, it would only be in the way.
  if(width*height<near.width*near.height*1.5)return
  if(!preview){
    preview=Object.assign(document.createElement('div'),{className:'enlargePreview',popover:'manual'})
    preview.setAttribute('aria-hidden','true')
    document.body.append(preview)
  }
  full.alt=''
  preview.replaceChildren(full)
  Object.assign(preview.style,{width:width+'px',height:height+'px',
    left:(right>=width||right>=left?near.right+gap:near.left-gap-width)+'px',
    top:Math.max(gap,Math.min(innerHeight-gap-height,near.top+(near.height-height)/2))+'px'})
  preview.showPopover()
}

let view
function build(){
  const el=document.createElement('dialog'),box=document.createElement('figure'),words=document.createElement('p'),button=(name,icon,onclick)=>{
    const b=Object.assign(document.createElement('button'),{type:'button',className:name,onclick})
    b.append(createElement(icon))
    return b
  }
  el.className='enlarged'
  const picture=()=>box.querySelector('img')
  // Up to the real pixels of the picture, a small one to twice its size.
  const most=()=>{const img=picture();return img?.offsetWidth?Math.max(2,img.naturalWidth*sharp(img)/img.offsetWidth):1}
  const label=(b,text)=>{b.title=text;b.setAttribute('aria-label',text)}
  const zoom=pictureZoom(box,on=>{
    magnify.replaceChildren(createElement(on?ZoomOut:ZoomIn))
    label(magnify,on?t('Whole picture','Ganzes Bild'):t('Enlarge','Vergrößern'))
  },most)
  const magnify=button('enlargeZoom',ZoomIn,()=>zoom.toggle()),close=button('enlargeClose',X,()=>el.close())
  const fit=()=>{if(el.open)zoom.reset()}
  // A click beside the picture closes the view, the end of a drag does not.
  let from
  box.addEventListener('pointerdown',e=>{from=[e.clientX,e.clientY]})
  box.addEventListener('click',e=>{
    const r=picture()?.getBoundingClientRect()
    if(r&&from&&Math.hypot(e.clientX-from[0],e.clientY-from[1])<5&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))el.close()
  })
  // The page below has its own use of Escape.
  el.addEventListener('keydown',e=>e.stopPropagation())
  el.addEventListener('close',()=>box.replaceChildren())
  addEventListener('resize',fit)
  addEventListener('popstate',()=>el.close())
  el.append(box,words,magnify,close)
  document.body.append(el)
  return {async open(image){
    const first=Object.assign(new Image(),{src:image.currentSrc||image.src,alt:image.alt})
    box.replaceChildren(first)
    words.textContent=image.alt
    el.setAttribute('aria-label',image.alt||t('Enlarged picture','Vergrößertes Bild'))
    label(close,t('Close','Schließen'))
    el.showModal()
    first.decode().then(fit,()=>{})
    const full=await sharpest(image)
    // Meanwhile another picture may be open, or none.
    if(!full||first.parentElement!==box)return
    first.replaceWith(full)
    fit()
  }}
}

let watching
// The page may move or change under a mouse that rests.
function watch(){
  if(watching)return
  watching=true
  for(const type of ['wheel','scroll','keydown','pointerdown'])addEventListener(type,()=>{if(over)hide()},{capture:true,passive:true})
  addEventListener('pointermove',e=>{if(over&&e.target!==over)hide()},{passive:true})
  addEventListener('blur',hide)
}
/** Makes a picture enlarge under the mouse and open by a click. large: the address of a larger file, which loads only then. The picture must not lie in a link or a button. */
export function enlargeable(image,large){
  if(large)larger.set(image,large)
  image.classList.add('enlargeable')
  image.tabIndex=0
  image.setAttribute('role','button')
  image.setAttribute('aria-haspopup','dialog')
  if(!image.alt)image.setAttribute('aria-label',t('Enlarge the picture','Bild vergrößern'))
  const open=()=>{hide();(view||=build()).open(image)}
  image.addEventListener('click',open)
  image.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}})
  image.addEventListener('pointerenter',e=>{
    if(e.pointerType!=='mouse'||e.buttons)return
    hide()
    watch()
    over=image
    timer=setTimeout(show,150,image)
  })
  image.addEventListener('pointerleave',hide)
  return image
}
