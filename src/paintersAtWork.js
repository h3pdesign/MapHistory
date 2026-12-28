// The row 'Watch artists paint' of the start page and of the overview of the Art section.
import {createElement,ArrowRight,ChevronLeft,ChevronRight} from 'lucide'
import {language} from './i18n.js'
import {links} from './links.js'
import {easels} from './ateliers/index.js'
import {locate} from './files.js'
import './start.css'

const t=(en,de)=>language==='de'?de:en
export const picture=(name,wide)=>`<picture>${wide?`<source media="(min-width:701px)" srcset="./start/${name}-wide.webp">`:''}<img src="./start/${name}.webp" alt=""></picture>`
/** Changes the picture in a box. The next one loads only when its turn comes, and fades in once it is ready, or comes in from the side. */
export async function turn(box,next,wide,duration,side){
  const old=box.querySelector('picture')
  if(box.querySelectorAll('picture').length>1)return
  old.insertAdjacentHTML('afterend',picture(next,wide))
  const added=old.nextElementSibling
  try{await added.lastElementChild.decode()}catch{return void added.remove()}
  // A change of language draws the cards again.
  if(!added.isConnected)return
  if(side)old.animate({transform:['none',`translateX(${-side*100}%)`]},{duration,easing:'ease-in-out',fill:'forwards'})
  added.animate(side?{transform:[`translateX(${side*100}%)`,'none']}:{opacity:[0,1]},{duration,easing:'ease-in-out'}).finished.catch(()=>{}).then(()=>old.remove())
  return true
}

/**
 * The painters come in another order each time, but for the first if one is named. Each has two covers in public/start,
 * atelier-ID-1 with the picture half done and -2 with the finished one, made by scripts/ateliers/covers.mjs.
 * open(id) takes over from the links, without an id for all paintings. render() draws the row, restart() begins with the first painter.
 */
export function paintersAtWork({first,open}={}){
  const el=document.createElement('section'),q=s=>el.querySelector(s),still=matchMedia('(prefers-reduced-motion: reduce)')
  const painters=[...easels]
  for(let i=painters.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));[painters[i],painters[j]]=[painters[j],painters[i]]
  }
  if(first)painters.unshift(...painters.splice(painters.findIndex(([id])=>id===first),1))
  let painter=0,finished=false,rowUsed=-1e6,changed=0,pressed,swiped=false,over=false
  el.className='feature studio'
  const atWork=()=>`atelier-${painters[painter][0]}-${finished?2:1}`,paint=id=>links.art+'?paint='+id,every=links.art+'?show=atelier'
  const named=([,artist,title])=>[t(artist[0],artist[1]||artist[0]),t(title[0],title[1]||title[0])]
  // The picture says who is at work and opens that painting, and the row below follows.
  function sign(){
    const cover=q('.cover'),row=q('ul'),[artist,title]=named(painters[painter])
    cover.href=paint(painters[painter][0])
    cover.querySelector('span').innerHTML=`<strong>${artist}</strong> ${title}`
    ;[...row.children].forEach((item,i)=>item.classList.toggle('now',i===painter))
    // The row moves only when the painter is out of sight, so that nothing slips away under a finger.
    const item=row.children[painter],left=item.offsetLeft-row.offsetLeft-row.scrollLeft
    if(performance.now()>rowUsed+15000&&(left<0||left+item.offsetWidth>row.clientWidth))row.scrollTo({left:item.offsetLeft-row.offsetLeft-20,behavior:still.matches?'auto':'smooth'})
  }
  function render(){
    el.innerHTML=`<div class="show"><a class="cover" href="${paint(painters[painter][0])}" draggable="false">${picture(atWork())}<span></span></a>
        <div><button type="button" data-swipe="-1" aria-label="${t('Previous painter','Vorheriger Maler')}">${createElement(ChevronLeft).outerHTML}</button><button type="button" data-swipe="1" aria-label="${t('Next painter','Nächster Maler')}">${createElement(ChevronRight).outerHTML}</button></div></div>
      <div class="about"><h2><a href="${every}">${t('Watch artists paint','Künstlern beim Malen zusehen').replace(/\S+$/,word=>`<span>${word}${createElement(ArrowRight).outerHTML}</span>`)}</a></h2>
        <p>${t('In the studio the picture grows stroke by stroke. Beside it, chapters with maps tell the story of artist and work.','Im Atelier wächst das Bild Strich für Strich. Daneben erzählen Kapitel mit Karten die Geschichte von Künstler und Werk.')}</p>
        <a class="all" href="${every}">${t(`All ${easels.length} paintings`,`Alle ${easels.length} Gemälde`)}</a></div>
      <ul aria-label="${t('Paintings','Gemälde')}">${painters.map(easel=>`<li><a href="${paint(easel[0])}"><img src="${locate(`./art/works/${easel[0]}-s.webp`)}" alt="" loading="lazy"><strong>${named(easel)[0]}</strong><small>${named(easel)[1]}</small></a></li>`).join('')}</ul>`
    if(el.isConnected)sign()
  }
  // The painting is finished, then the next painter comes in from the side. A swipe or the arrows do it at once.
  async function swipe(by){
    // A change that is still running ends now.
    for(const running of q('.cover').getAnimations({subtree:true}))running.finish()
    await new Promise(done=>setTimeout(done))
    const was=[painter,finished]
    painter=(painter+by+painters.length)%painters.length;finished=still.matches
    if(await turn(q('.cover'),atWork(),false,still.matches?1:700,by)){changed=performance.now();sign()}
    else [painter,finished]=was
  }
  setInterval(async()=>{
    // Without a place on the page the row is hidden.
    if(!el.offsetParent||document.hidden||still.matches||pressed||over||performance.now()<changed+3800)return
    if(finished)return swipe(1)
    finished=true
    if(await turn(q('.cover'),atWork(),false,1800))changed=performance.now()
    else finished=false
  },1000)
  // Under the mouse the picture and the row stand still.
  el.addEventListener('pointerenter',e=>{over=e.pointerType==='mouse'})
  el.addEventListener('pointerleave',()=>{over=false})
  el.addEventListener('pointerdown',e=>{
    swiped=false
    if(e.target.closest('.cover'))pressed=[e.clientX,e.clientY]
  })
  el.addEventListener('pointermove',e=>{
    const x=pressed&&e.clientX-pressed[0]
    if(!pressed||Math.abs(x)<36||Math.abs(x)<Math.abs(e.clientY-pressed[1]))return
    pressed=null;swiped=true;swipe(x<0?1:-1)
  })
  for(const end of ['pointerup','pointercancel','pointerleave'])el.addEventListener(end,()=>{pressed=null})
  for(const use of ['pointerdown','wheel'])el.addEventListener(use,e=>{if(e.target.closest('ul'))rowUsed=performance.now()},{passive:true})
  el.addEventListener('click',e=>{
    const arrow=e.target.closest('[data-swipe]'),link=e.target.closest('a')
    if(arrow)swipe(Number(arrow.dataset.swipe))
    // A swipe over the picture does not open it.
    if(swiped&&e.target.closest('.cover'))e.preventDefault()
    else if(link&&open&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
      e.preventDefault()
      open(new URLSearchParams(link.hash.split('?')[1]).get('paint'))
    }
    swiped=false
  })
  return {el,render,restart(){painter=0;finished=false;changed=performance.now();rowUsed=-1e6;render()}}
}
