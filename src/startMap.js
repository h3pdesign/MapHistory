// The model on the card of the museum of old maps: a picture that is there at once, and the turning model of src/startMapModel.js in its place
// while the card is in view, where the device can draw it and motion is welcome.
import {language} from './i18n.js'

const t=(en,de)=>language==='de'?de:en
/** The picture of the card, given the <img> of the card. */
export const mapFigure=image=>`<figure class="mapModel">${image}<figcaption>${t('Grand Canyon, map of 1886','Grand Canyon, Karte von 1886')}</figcaption></figure>`
/** el is the start page. Gives back a function to call after its cards were written again. */
export function mapModel(el){
  const calm=matchMedia('(prefers-reduced-motion: reduce)')
  let figure=null,stage=null,run=0,timer=0,flat=navigator.connection?.saveData===true,press=null,dragged=false
  function end(){
    run++;clearTimeout(timer);press=null
    figure?.classList.remove('live');stage?.dispose();stage=null
  }
  function giveUp(error){if(error)console.warn('The map on the start page stays a picture.',error);flat=true;end()}
  async function start(){
    if(stage||flat||calm.matches||!el.open)return
    const mine=++run,host=figure
    try{
      const {mapStage}=await import('./startMapModel.js')
      if(mine!==run)return
      const made=await mapStage(host,{slow:()=>giveUp()})
      if(mine!==run)return made.dispose()
      stage=made;host.classList.add('live')
    }catch(error){if(mine===run)giveUp(error)}
  }
  // Only once the card has stayed in view for a moment. The graphics card is free again when it is out of sight.
  const sight=new IntersectionObserver(entries=>{
    if(entries.at(-1).isIntersecting){clearTimeout(timer);timer=setTimeout(start,400)}else end()
  },{threshold:.15})
  el.addEventListener('close',end)
  calm.addEventListener('change',()=>{if(calm.matches)end()})
  // Drawn to the side with the mouse the model turns, a click opens the museum. A finger swipes from card to card.
  el.addEventListener('pointerdown',e=>{
    dragged=false
    if(stage&&e.button===0&&e.pointerType!=='touch'&&figure.contains(e.target))press={x:e.clientX,from:e.clientX}
  })
  addEventListener('pointermove',e=>{
    if(!press)return
    if(Math.abs(e.clientX-press.from)>6)dragged=true
    if(dragged)stage?.spin((e.clientX-press.x)*.008)
    press.x=e.clientX
  })
  for(const done of ['pointerup','pointercancel'])addEventListener(done,()=>{press=null})
  el.addEventListener('dragstart',e=>{if(figure?.closest('a').contains(e.target))e.preventDefault()})
  el.addEventListener('click',e=>{if(dragged&&figure.closest('a').contains(e.target))e.preventDefault();dragged=false})
  return ()=>{
    end();sight.disconnect()
    figure=el.querySelector('.mapModel')
    if(figure)sight.observe(figure)
  }
}
