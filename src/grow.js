import './grow.css'
import {still} from './flow.js'

// A tapped picture grows into the view that it opens. It is a copy that lies above all views and goes once it has arrived.
let tapped=null
if(typeof document!=='undefined')document.addEventListener('click',e=>{
  tapped=null
  const way=e.target.closest?.('a[href],button'),img=way&&(e.target.closest('img')||way.querySelector('img'))
  if(!img?.naturalWidth)return
  const box=img.getBoundingClientRect()
  // Small signs and portraits beside a name are no pictures of the place.
  if(box.width>=70&&box.height>=50)tapped={src:img.currentSrc||img.src,box,at:e.timeStamp}
},true)

/**
 * Lets the picture that was just tapped grow over box, which then shows what lies below. fit: how the picture lies in box.
 * Returns a promise for its arrival: what keeps the page busy, such as building a model, waits for it. Without a tapped
 * picture, as on the way back, nothing happens and nothing is returned.
 */
export function growInto(box,fit='cover'){
  const from=tapped
  tapped=null
  // A view that took long to load is no answer to the tap any more.
  if(!from||still()||document.hidden||performance.now()-from.at>4000)return
  // In the next frame, before it is painted, box lies in the page.
  return new Promise(done=>requestAnimationFrame(()=>{
    const to=box.getBoundingClientRect(),img=Object.assign(new Image(),{src:from.src,alt:'',className:'growing',popover:'manual'})
    if(!to.width||!to.height||!img.showPopover)return done()
    img.setAttribute('aria-hidden','true')
    img.style.objectFit=fit
    document.body.append(img)
    img.showPopover()
    // What lies below may be the same picture at its full size. It comes only once this one covers it.
    box.style.visibility='hidden'
    const place=({left,top,width,height})=>({left:left+'px',top:top+'px',width:width+'px',height:height+'px'})
    const move=img.animate([place(from.box),place(to)],{duration:420,easing:'cubic-bezier(.3,.1,.2,1)',fill:'both'})
    move.onfinish=()=>{
      box.style.visibility=''
      const fade=img.animate({opacity:[1,0]},{duration:200,fill:'both'})
      fade.onfinish=()=>{img.remove();done()}
    }
  }))
}
