import {visit} from './visits.js'
import {createElement,ArrowLeft,Rotate3d} from 'lucide'
import {t,language,onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {battles,loadBattle,wars,yearText} from './battles/index.js'
import {createBattle} from './waterloo.js'
import {growInto} from './grow.js'
import {tonePicker} from './battles/tones.js'
import {sectionOf} from './links.js'
import {locate} from './files.js'
import {leaving} from './trail.js'
import './napoleon.css'

// One overview for all battles, by war and by sea and land. Only the battle on screen keeps its plan and terrain in memory.
export function createNapoleon(notice,adopt){
  const el=document.createElement('dialog')
  el.id='battles'
  el.innerHTML=`<div class="battleTop"><button data-back>${createElement(ArrowLeft).outerHTML}</button><h1></h1><span class="span"></span><div class="spacer"></div></div><div class="page"><div class="intro"><p></p><a class="toMuseum" href="#battlefields"></a></div><div class="groups"></div></div>`
  document.body.append(el)
  const back=el.querySelector('[data-back]'),groups=el.querySelector('.groups')
  let current,request=0
  const setHash=hash=>{
    history.replaceState(history.state,'',location.pathname+location.search+hash)
    if(hash)visit(hash)
  }

  el.querySelector('.intro').append(tonePicker().label)
  musicButton(el.querySelector('.battleTop'))
  languageButton(el.querySelector('.battleTop'))
  onLanguage(()=>{
    const i=language==='de'?1:0
    el.setAttribute('aria-label',t('Battles'))
    el.querySelector('h1').textContent=t('Battles')
    el.querySelector('.battleTop .span').textContent=yearText(battles[0].year,i)+' – '+battles.at(-1).year
    el.querySelector('p').textContent=t('Battles on printed plans, real terrain and the sea. Choose one to follow it phase by phase.')
    el.querySelector('.toMuseum').textContent=['Museum of battles: every battle as a table model','Museum der Schlachten: jede Schlacht als Tischmodell'][i]
    back.title=t('Back to terrain')
    back.setAttribute('aria-label',back.title)
    const card=b=>`<article><button data-battle="${b.id}"><img src="${locate(`./battles/${b.id}-thumb.webp`)}" alt="" loading="lazy"><span class="when">${b.date[i]}</span><strong>${b.name[i]}</strong><span>${b.place[i]}</span><span>${b.sides[i]}</span><span class="outcome">${b.outcome[i]}</span></button><button data-battle="${b.id}" data-relief class="proSign" aria-label="${b.name[i]}: ${t('3D view')}">${createElement(Rotate3d).outerHTML}${t('3D view')}</button></article>`
    groups.innerHTML=wars.filter(({fits})=>battles.some(fits)).map(({name,fits,sea,tone})=>`<h2 style="--tone:${tone}">${t(name)}</h2><div class="cards${sea?' sea':''}">${battles.filter(fits).map(card).join('')}</div>`).join('')
  })

  function overview(){
    if(!el.open)el.showModal()
    setHash('#battles')
  }
  async function show(id,relief=false,phase,play=false){
    leaving()
    const turn=++request
    if(!el.open)overview()
    try{
      if(current?.id!==id){
        const data=await loadBattle(id)
        if(turn!==request||!el.open)return
        current?.view.destroy()
        const view=createBattle(data,battles,show)
        view.addEventListener('close',()=>{if(el.open)setHash('#battles')})
        adopt(view)
        current={id,view}
      }
      const {view}=current
      if(!view.open)view.showModal()
      setHash('#'+id)
      const grown=growInto(view.querySelector('.field:not([hidden])'))
      if(phase>=0){
        const ready=view.restore({time:phase,relief})
        if(!play)return
        await ready
        if(turn===request&&view.open)view.play()
      }
      else if(relief){
        await grown
        if(turn===request&&view.open&&view.querySelector('.reliefField').hidden)view.querySelector('#battleMode').click()
      }
    }catch(error){
      console.error(error)
      if(current)current.view.querySelector('#battleChoice').value=current.id
      notice(error.message,7000)
    }
  }
  function close(){
    request++
    if(el.open)el.close()
  }
  groups.onclick=e=>{
    const card=e.target.closest('[data-battle]')
    if(card)show(card.dataset.battle,'relief' in card.dataset)
  }
  back.onclick=close
  el.onclose=()=>{
    if(current?.view.open)current.view.close()
    if(sectionOf(location.hash)==='battles')setHash('')
  }
  // The battle, its time and 3D view for the way back, or nothing for the overview.
  function place(){
    if(!current?.view.open)return
    const {id,view}=current,back=view.place()
    return async()=>{
      await show(id)
      if(current?.id===id)current.view.restore(back)
    }
  }
  return {overview,show,close,place,get open(){return el.open}}
}
