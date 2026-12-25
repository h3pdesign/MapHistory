import {createElement,Music,Pause,Play,SkipForward,Volume2} from 'lucide'
import {language,onLanguage} from './i18n.js'
import {music,nextPiece,onMusic,setMusic,setVolume} from './music.js'
import './music.css'

const t=(en,de)=>language==='de'?de:en
let panel
function controls(){
  if(panel)return panel
  panel=document.createElement('div')
  panel.className='musicPanel'
  panel.popover='auto'
  panel.setAttribute('role','group')
  panel.innerHTML='<small></small><strong></strong><p></p><a target="_blank" rel="noopener"></a><div><button class="musicPlay"></button><button class="musicNext"></button></div><label><span></span><input type="range" min="0" max="1" step=".05"></label>'
  const [play,next]=panel.querySelectorAll('button'),volume=panel.querySelector('input')
  play.onclick=()=>setMusic(!music.on)
  next.onclick=nextPiece
  volume.oninput=()=>setVolume(+volume.value)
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
    volume.parentElement.hidden=!music.adjustable
    volume.value=music.volume
    volume.setAttribute('aria-label',t('Volume','Lautstärke'))
  }
  panel.querySelector('label span').append(createElement(Volume2))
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
    box.style.top=bottom+8+'px'
  }
  const render=()=>{
    name.textContent=t('Music','Musik')
    button.setAttribute('aria-pressed',String(music.on))
    button.title=music.on&&music.piece?t('Music · ','Musik · ')+t(...music.piece.name):t('Turn on music','Musik einschalten')
    button.setAttribute('aria-label',button.title)
  }
  const stops=[onMusic(render),onLanguage(render)]
  return ()=>{stops.forEach(stop=>stop());if(panel?.parentElement===host)panel.remove()}
}
