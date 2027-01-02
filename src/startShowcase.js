// The part of the museums page of the start page where models take turns, see src/startModelList.js. A picture of each is there at once.
// Once the page is at rest the model itself takes its place and turns, where the device can draw it and motion is welcome.
import {createElement,ChevronLeft,ChevronRight} from 'lucide'
import {language} from './i18n.js'
import {startModels} from './startModelList.js'

const t=(en,de)=>language==='de'?de:en,CHANGE=12000
export function showcase(el,host){
  const calm=matchMedia('(prefers-reduced-motion: reduce)'),wait=ms=>new Promise(done=>setTimeout(done,ms))
  host.innerHTML='<a draggable="false"><img alt="" width="840" height="532" decoding="async" draggable="false"><span></span></a><nav><button type="button" data-turn="-1"></button><button type="button" data-turn="1"></button></nav>'
  const [link,nav]=host.children,[picture,name]=link.children,buttons=[...nav.children]
  buttons[0].append(createElement(ChevronLeft));buttons[1].append(createElement(ChevronRight))
  // Another one opens the page on each visit.
  let at=Math.floor(Math.random()*startModels.length),stage=null,starting=false,flat=navigator.connection?.saveData===true,seen=false,over=false,changed=0,timer=0,run=0,press=null,dragged=false
  function tell(){
    const [,to,names,year]=startModels[at]
    link.href=to
    name.replaceChildren(...[`${names[language==='de'?1:0]||names[0]} · ${year}`,t('Explore in 3D','In 3D erkunden')].map(text=>Object.assign(document.createElement('b'),{textContent:text})))
    host.setAttribute('role','group');host.setAttribute('aria-label',t('Models','Modelle'))
    buttons[0].title=t('Previous model','Voriges Modell');buttons[1].title=t('Next model','Nächstes Modell')
    for(const b of buttons)b.setAttribute('aria-label',b.title)
  }
  const still=()=>{picture.src=`./start/models/${startModels[at][0]}.webp`;host.classList.remove('live')}
  function end(){run++;starting=false;stage?.dispose();stage=null}
  /** Only pictures from now on. */
  function giveUp(error){if(error)console.warn('The models on the start page stay pictures.',error);flat=true;end();still()}
  async function start(){
    if(stage||starting||flat||calm.matches)return
    const mine=++run
    starting=true
    try{
      const {startStage}=await import('./startModels.js')
      if(mine!==run)return
      stage=startStage(link,{slow:()=>giveUp()})
      await present()
    }catch(error){if(mine===run)giveUp(error)}finally{if(mine===run)starting=false}
  }
  async function present(){
    const mine=stage,shown=await mine.show(startModels[at][0],async()=>{
      if(!host.classList.contains('live'))return
      host.classList.add('away');await wait(260)
    })
    if(shown&&stage===mine){host.classList.add('live');host.classList.remove('away');changed=performance.now()}
  }
  function choose(by){
    at=(at+by+startModels.length)%startModels.length;changed=performance.now();tell()
    if(stage)present().catch(giveUp);else still()
  }
  function tick(){
    if(!seen||!el.open||document.hidden)return
    if(performance.now()>changed+1200)start()
    if(!calm.matches&&!over&&!press&&!host.querySelector(':focus-visible')&&performance.now()>changed+CHANGE)choose(1)
  }
  new IntersectionObserver(([e])=>{
    seen=e.isIntersecting;clearInterval(timer)
    if(seen){changed=performance.now();timer=setInterval(tick,500)}
  }).observe(host)
  // The graphics card is free again once the page is left.
  el.addEventListener('close',()=>{end();still()})
  calm.addEventListener('change',()=>{if(calm.matches){end();still()}})
  host.addEventListener('pointerenter',e=>{over=e.pointerType==='mouse'})
  host.addEventListener('pointerleave',()=>{over=false})
  nav.addEventListener('click',e=>{const b=e.target.closest('button');if(b)choose(Number(b.dataset.turn))})
  // Drawn to the side the model turns, a tap opens its page.
  link.addEventListener('pointerdown',e=>{dragged=false;if(stage&&e.button===0)press={x:e.clientX,from:e.clientX}})
  addEventListener('pointermove',e=>{
    if(!press)return
    if(Math.abs(e.clientX-press.from)>6)dragged=true
    if(dragged)stage?.spin((e.clientX-press.x)*.01)
    press.x=e.clientX
  })
  for(const done of ['pointerup','pointercancel'])addEventListener(done,()=>{if(press){press=null;changed=performance.now()}})
  link.addEventListener('dragstart',e=>e.preventDefault())
  link.addEventListener('click',e=>{if(dragged)e.preventDefault();dragged=false})
  still()
  return tell
}
