import {createElement,Music,Pause,Play,SkipForward} from 'lucide'
import {language,onLanguage} from './i18n.js'
import {music,nextPiece,onMusic,setMusic,setVolume} from './music.js'
import {channels,level,effects,onEffects,setEffectsVolume} from './effects.js'
import {guideButton} from './audioGuide.js'
import './music.css'

const t=(en,de)=>language==='de'?de:en
// The popover and Settings use the same controls. Ambience is opt-in.
export function mixControls(){
  const group=document.createElement('fieldset')
  group.className='soundMix'
  const controls=[]
  for(const [state,set,names] of [[music,setVolume,['Music','Musik']],[effects,setEffectsVolume,['Effects','Effekte']],
    [channels.machinery,v=>level('machinery',v),['Machinery','Maschinen']],
    [channels.ambience,v=>{level('ambience',v);import('./ambience.js').then(m=>m.listen())},['Ambience','Umgebung']],
    [channels.narration,v=>level('narration',v),['Narration','Vorlesen']]]){
    const row=document.createElement('label')
    row.innerHTML='<span></span><input type="range" min="0" max="1" step=".01"><output></output>'
    const input=row.querySelector('input'),meter=row.querySelector('output')
    input.oninput=()=>{set(+input.value);render()}
    function render(){
      const name=t(...names)
      row.hidden=state.adjustable===false
      row.firstChild.textContent=name
      input.setAttribute('aria-label',name)
      input.value=state.volume
      input.disabled=!state.on
      meter.value=Math.round(state.volume*100)+'%'
      input.setAttribute('aria-valuetext',meter.value)
    }
    group.append(row)
    controls.push(render)
  }
  const refresh=()=>controls.forEach(fn=>fn())
  onLanguage(refresh)
  onEffects(refresh)
  onMusic(refresh)
  group.refresh=refresh
  return group
}

let panel
function controls(){
  if(panel)return panel
  panel=document.createElement('div')
  panel.className='musicPanel'
  panel.popover='auto'
  panel.setAttribute('role','group')
  panel.innerHTML='<small></small><strong></strong><p></p><a target="_blank" rel="noopener"></a><div><button class="musicPlay"></button><button class="musicNext"></button></div>'
  const [play,next]=panel.querySelectorAll('button')
  play.onclick=()=>setMusic(!music.on)
  next.onclick=nextPiece
  const mix=mixControls()
  panel.append(mix)
  panel.ontoggle=mix.refresh
  const render=()=>{
    const {piece,on,failed}=music,link=panel.querySelector('a')
    panel.setAttribute('aria-label',t('Music','Musik'))
    panel.querySelector('small').textContent=failed?t('Music unavailable. Please try again.','Musik nicht verfügbar. Bitte erneut versuchen.'):on?t('Now playing','Es läuft'):t('Music is off','Musik ist aus')
    panel.querySelector('strong').textContent=piece?t(...piece.name):''
    panel.querySelector('p').textContent=piece?t(...piece.about):''
    link.hidden=!piece?.source
    link.href=piece?.source||''
    link.textContent=t('Source','Quelle')+' ↗︎'
    play.replaceChildren(createElement(on?Pause:Play),on?t('Turn off','Ausschalten'):t('Turn on','Einschalten'))
    next.replaceChildren(createElement(SkipForward),t('Next piece','Nächstes Stück'))
    next.disabled=!on
  }
  onMusic(render)
  onLanguage(render)
  return panel
}
/** The music button of a view. The first click starts the music and shows what plays. Returns a function that removes it. */
export function musicButton(host){
  const button=document.createElement('button'),name=document.createElement('span')
  button.type='button'
  button.className='musicChoice'
  button.append(createElement(Music),name)
  const dropGuide=guideButton(host)
  host.append(button)
  // A press closes an open panel before the click arrives.
  let wasOpen=false
  button.onpointerdown=()=>{wasOpen=!!panel?.matches(':popover-open')}
  button.onclick=()=>{
    const box=controls()
    if(wasOpen||box.matches(':popover-open')){wasOpen=false;box.hidePopover();return}
    if(!music.on)setMusic(true)
    // Beside its button, so that it belongs to the open view.
    button.after(box)
    box.showPopover()
    const {right,bottom}=button.getBoundingClientRect(),wide=box.offsetWidth
    box.style.left=Math.max(8,Math.min(innerWidth-wide-8,right-wide))+'px'
    box.style.top=Math.max(8,Math.min(innerHeight-box.offsetHeight-8,bottom+8))+'px'
  }
  const render=()=>{
    name.textContent=t('Music','Musik')
    button.setAttribute('aria-pressed',String(music.on))
    button.title=music.on&&music.piece?t('Music · ','Musik · ')+t(...music.piece.name):t('Turn on music','Musik einschalten')
    button.setAttribute('aria-label',button.title)
  }
  const stops=[onMusic(render),onLanguage(render)]
  return ()=>{dropGuide();stops.forEach(stop=>stop());if(panel?.parentElement===host)panel.remove()}
}
