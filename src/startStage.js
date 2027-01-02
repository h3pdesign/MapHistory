// The large picture above the cards of a section on the start page. It shows the theme, journey, battle, city, person or story
// of one card, with its name, years and a sentence, and changes by itself, with the arrows, a swipe, or the card under the mouse.
import {createElement,ArrowRight,ChevronLeft,ChevronRight} from 'lucide'
import {language} from './i18n.js'
import {locate} from './files.js'

const t=(en,de)=>language==='de'?de:en
const safe=text=>text.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')
const still=matchMedia('(prefers-reduced-motion: reduce)')
let texts,loading
// Sentences from the data of the sections, see scripts/start-texts.mjs.
const loadTexts=()=>loading??=import('virtual:start-texts').then(m=>{texts=m.default})

/** What a card gives the picture above it: the large picture, and its sentence or the key of one in scripts/start-texts.mjs. */
export const shows=(large,{text,about}={})=>` data-large="${large}"${text?` data-text="${safe(text)}"`:''}${about?` data-about="${about}"`:''}`
/** Cards with a small picture, in rows that scroll sideways: [address, name, years, small picture, large one with its sentence]. */
export const cards=rows=>rows.map(([to,name,years,small,large])=>`<li><a href="${to}"${large}>${small?`<img src="${locate(small)}" alt="" loading="lazy">`:''}<span><strong>${name}</strong><small>${years}</small></span></a></li>`).join('')
/** kind: 'figures' for people and 'tables' for battles, which stand on a plain ground. Others fill the picture. */
export const stage=(kind='')=>`<div class="stage ${kind}"><a class="view"><span class="told"><strong></strong><small></small><span></span></span></a>
  <div class="turns"><button type="button" data-turn="-1" aria-label="${t('Previous picture','Vorheriges Bild')}">${createElement(ChevronLeft).outerHTML}</button><button type="button" data-turn="1" aria-label="${t('Next picture','Nächstes Bild')}">${createElement(ChevronRight).outerHTML}</button></div></div>`

/** Brings the pictures of the start page to life. set() follows each time that the page is drawn or a tab opened. */
export function stages(page){
  // The card that each section shows, by section and tab, which stays when the language changes.
  const chosen={},all=new Map()
  const seen=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      const one=all.get(target)
      if(!one)continue
      one.near=isIntersecting
      if(isIntersecting){one.changed=performance.now();show(one)}
    }
  },{root:page,rootMargin:'100px'})
  // The cards of the open tab. A section may itself stand behind a tab or on a page that is hidden.
  const list=one=>[...one.section.querySelectorAll('ul,ol')].find(row=>!one.section.contains(row.closest('[role=tabpanel][hidden]')))
  const items=one=>[...list(one).querySelectorAll('[data-large]')]
  const key=one=>one.section.dataset.stage+'/'+list(one).parentElement.id
  // The first picture is another one on each visit, but guided stories begin with the first.
  const at=one=>{
    const n=items(one).length
    return Math.min(chosen[key(one)]??=one.section.dataset.first!=null?0:Math.floor(Math.random()*n),n-1)
  }
  function tell(one,card){
    const about=card.dataset.about,told=one.el.querySelector('.told')
    const years=card.querySelector('small')?.textContent||''
    told.children[0].innerHTML=safe(card.querySelector('strong').textContent).replace(/\S+$/,word=>`<span>${word}${createElement(ArrowRight).outerHTML}</span>`)
    told.children[1].textContent=years
    told.children[2].textContent=card.dataset.text||(about&&texts?.[about]?.[language==='de'?1:0])||''
    if(about&&!texts)loadTexts().then(()=>{if(one.card===card)tell(one,card)}).catch(error=>{loading=null;console.warn('The pictures stay without their sentences.',error)})
  }
  /** Shows the chosen card. Its picture loads only now, and the last wish wins. */
  async function show(one,follow){
    const card=items(one)[at(one)]
    if(!card||one.card===card)return
    const view=one.el.querySelector('.view'),first=!one.card,image=new Image()
    one.card=card
    for(const other of one.section.querySelectorAll('.now'))other.classList.remove('now')
    card.classList.add('now')
    if(follow)reveal(one,card)
    // Name, link and picture change together: until the new picture is there, all three stay those of the one before.
    const named=()=>{view.href=card.getAttribute('href');tell(one,card)}
    if(first)named()
    image.alt='';image.decoding='async';image.draggable=false;image.src=card.dataset.large
    try{await image.decode()}catch{if(one.card===card){view.querySelectorAll('img').forEach(old=>old.remove());named()}return}
    if(one.card!==card||!view.isConnected)return
    if(!first)named()
    // Small portraits are enlarged a little only, so that they stay sharp.
    if(one.el.matches('.figures')&&!/\.svg$/.test(image.src))image.style.maxHeight=image.naturalHeight*1.5+'px'
    const before=[...view.querySelectorAll('img')]
    view.prepend(...before,image)
    const duration=still.matches||first?1:600
    // Pictures with a clear ground would show the old one through.
    if(one.el.matches('.figures,.tables'))for(const old of before)old.animate({opacity:[getComputedStyle(old).opacity,0]},{duration:duration*.6,fill:'forwards'})
    image.animate({opacity:[0,1]},{duration,easing:'ease-in-out'}).finished.catch(()=>{}).then(()=>before.forEach(old=>old.remove()))
  }
  // The row moves only when the card is out of sight and nobody has just moved the row.
  function reveal(one,card){
    const row=list(one),item=card.closest('li'),left=item.offsetLeft-row.offsetLeft-row.scrollLeft
    if(performance.now()>one.used+15000&&(left<0||left+item.offsetWidth>row.clientWidth))row.scrollTo({left:item.offsetLeft-row.offsetLeft-20,behavior:still.matches?'auto':'smooth'})
  }
  function choose(one,to,rest,follow){
    const n=items(one).length
    chosen[key(one)]=(to+n)%n
    one.changed=performance.now()+rest
    show(one,follow)
  }
  setInterval(()=>{
    if(document.hidden||still.matches)return
    for(const one of all.values())
      if(one.near&&!one.over&&!one.pressed&&!one.section.contains(document.activeElement)&&one.el.offsetParent&&performance.now()>one.changed+6500)choose(one,at(one)+1,0,true)
  },1000)
  function listen(one){
    const {section,el}=one
    let waiting,swiped=false
    section.addEventListener('pointerenter',e=>{one.over=e.pointerType==='mouse'})
    section.addEventListener('pointerleave',()=>{one.over=false;one.changed=performance.now();clearTimeout(waiting)})
    // The card under the mouse, once it stays there, or the one that the keyboard reaches.
    section.addEventListener('pointerover',e=>{
      const card=e.pointerType==='mouse'&&e.target.closest('[data-large]')
      clearTimeout(waiting)
      if(card&&card!==one.card)waiting=setTimeout(()=>choose(one,items(one).indexOf(card),0),120)
    })
    section.addEventListener('focusin',e=>{
      const card=e.target.closest('[data-large]')
      if(card&&card.matches(':focus-visible'))choose(one,items(one).indexOf(card),0)
    })
    for(const use of ['pointerdown','wheel'])section.addEventListener(use,e=>{if(e.target.closest('ul,ol'))one.used=performance.now()},{passive:true})
    el.addEventListener('pointerdown',e=>{swiped=false;if(!e.target.closest('button'))one.pressed=[e.clientX,e.clientY]})
    el.addEventListener('pointermove',e=>{
      const x=one.pressed&&e.clientX-one.pressed[0]
      if(!one.pressed||Math.abs(x)<36||Math.abs(x)<Math.abs(e.clientY-one.pressed[1]))return
      one.pressed=null;swiped=true
      choose(one,at(one)+(x<0?1:-1),12000,true)
    })
    for(const end of ['pointerup','pointercancel','pointerleave'])el.addEventListener(end,()=>{one.pressed=null})
    el.addEventListener('dragstart',e=>e.preventDefault())
    el.addEventListener('click',e=>{
      const turn=e.target.closest('[data-turn]')
      if(turn)choose(one,at(one)+Number(turn.dataset.turn),12000,true)
      // A swipe over the picture does not open it.
      else if(swiped)e.preventDefault()
      swiped=false
    })
  }
  return function set(){
    for(const [section] of all)if(!section.isConnected){seen.unobserve(section);all.delete(section)}
    for(const section of page.querySelectorAll('[data-stage]')){
      if(!all.has(section)){
        const one={section,el:section.querySelector('.stage'),used:-1e6,changed:0}
        all.set(section,one)
        listen(one)
        seen.observe(section)
      }else if(all.get(section).near)choose(all.get(section),at(all.get(section)),0)
    }
  }
}
