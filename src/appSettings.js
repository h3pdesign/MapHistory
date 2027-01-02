import {createElement,Settings,X,ChevronRight} from 'lucide'
import {app,macApp,touchApp} from './app.js'
import {installInspector} from './exhibitInspector.js'
import {language,onLanguage,setLanguage,tongues} from './i18n.js'
import {lookCards} from './looks.js'
import {music,onMusic,setMusic} from './music.js'
import {mixControls} from './musicSwitch.js'
import {effects,onEffects,setEffects} from './effects.js'
import {voiceControls} from './audioGuide.js'
import {downloads} from './downloads.js'
import {pedestalToggle} from './museum.js'
import {setTextSize,sizes,textSize} from './textSize.js'
import './appSettings.css'

if(macApp)installInspector(macApp)

const t=(en,de)=>language==='de'?de:en
const root=app&&document.documentElement
const key='orbiseum.reduceTransparency'
if(app){
  root.classList.add('appControls')
  try{root.classList.toggle('solidControls',localStorage.getItem(key)==='yes')}catch{}
  const reduced=matchMedia('(prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)')
  let active,frame
  function reset(){
    cancelAnimationFrame(frame)
    active?.style.removeProperty('--glint')
    active=null
  }
  document.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||reduced.matches||root.classList.contains('solidControls'))return reset()
    const button=e.target.closest('button:enabled')
    if(button!==active)reset()
    if(!button)return
    active=button
    cancelAnimationFrame(frame)
    frame=requestAnimationFrame(()=>{
      const rect=button.getBoundingClientRect()
      button.style.setProperty('--glint',(e.clientX-rect.left)+'px '+(e.clientY-rect.top)+'px')
    })
  },{passive:true})
  document.addEventListener('pointerleave',reset)
  reduced.addEventListener('change',reset)
}

const reachKey='orbiseum.tabReach'
function reach(value){
  const side=['left','right'].includes(value)?value:'auto'
  root.dataset.reach=side
  touchApp.postMessage({tabReach:side})
}
if(touchApp){
  let saved
  try{saved=localStorage.getItem(reachKey)}catch{}
  reach(saved)
}

let panel
export function settings(){
  if(panel)return panel
  panel=document.createElement('dialog')
  panel.id='appSettings'
  panel.setAttribute('aria-labelledby','settingsTitle')
  panel.innerHTML=`<div class="settingsTitle"><h2 id="settingsTitle"></h2><button autofocus>${createElement(X).outerHTML}</button></div>
    <button class="store"><strong>Orbiseum Pro</strong><small></small>${createElement(ChevronRight).outerHTML}</button>
    <label><span></span><select>${Object.entries(tongues).map(([id,name])=>`<option value="${id}">${name}</option>`).join('')}</select></label>
    <label class="textSetting"><span></span><select><option value="auto"></option>${sizes.map(size=>`<option value="${size}">${Math.round(size*100)} %</option>`).join('')}</select></label>
    <label><span></span><input type="checkbox" role="switch"></label>
    <label><span></span><input type="checkbox" role="switch"></label>
    <label class="effectsSetting"><span></span><input type="checkbox" role="switch"></label>
    <label class="reachSetting"><span></span><select><option value="auto"></option><option value="left"></option><option value="right"></option></select></label>
    <label class="pedestalSetting"><span></span></label>
    <section></section>`
  document.body.append(panel)
  const [close,store]=panel.querySelectorAll('button'),select=panel.querySelector('select')
  const [sound,solid,fx]=panel.querySelectorAll('input'),[langLabel,textLabel,soundLabel,solidLabel]=panel.querySelectorAll('label span')
  panel.querySelector('.pedestalSetting').append(pedestalToggle())
  close.onclick=()=>panel.close()
  if(app)store.onclick=()=>app.postMessage({pro:'show'})
  else store.remove()
  select.onchange=()=>setLanguage(select.value)
  const letters=panel.querySelector('.textSetting select')
  letters.value=textSize()
  letters.onchange=()=>setTextSize(letters.value)
  const position=panel.querySelector('.reachSetting select')
  if(!touchApp)position.parentElement.remove()
  else{
    position.value=root.dataset.reach
    position.onchange=()=>{
      reach(position.value)
      try{localStorage.setItem(reachKey,position.value)}catch{}
    }
  }
  const mix=mixControls()
  sound.closest('label').after(fx.closest('label'),mix)
  mix.after(...voiceControls())
  panel.addEventListener('toggle',mix.refresh)
  fx.onchange=()=>setEffects(fx.checked)
  onEffects(()=>{fx.checked=effects.on})
  sound.checked=music.on
  sound.onchange=()=>setMusic(sound.checked)
  onMusic(()=>{sound.checked=music.on})
  if(!app)solid.closest('label').remove()
  else solid.checked=root.classList.contains('solidControls')
  solid.onchange=()=>{
    root.classList.toggle('solidControls',solid.checked)
    try{localStorage.setItem(key,solid.checked?'yes':'no')}catch{}
  }
  lookCards(panel.querySelector('section'))
  if(app)panel.querySelector('section').before(downloads())
  onLanguage(()=>{
    panel.querySelector('h2').textContent=t('Settings','Einstellungen')
    close.setAttribute('aria-label',t('Close','Schließen'))
    store.querySelector('small').textContent=t('Store and purchases','Store und Käufe')
    panel.querySelector('.pedestalSetting span').textContent=t('White museum pedestals','Weiße Museumssockel')
    position.previousElementSibling.textContent=t('One-handed tabs','Einhandbedienung')
    position.options[0].textContent=t('Automatic','Automatisch')
    position.options[1].textContent=t('Left','Links')
    position.options[2].textContent=t('Right','Rechts')
    langLabel.textContent=t('Language','Sprache')
    select.value=language
    textLabel.textContent=t('Text size','Textgröße')
    letters.options[0].textContent=t('As on this device','Wie auf diesem Gerät')
    soundLabel.textContent=t('Background music','Hintergrundmusik')
    panel.querySelector('.effectsSetting span').textContent=t('Sound effects','Soundeffekte')
    solidLabel.textContent=t('Reduce transparency','Transparenz reduzieren')
  })
  return panel
}

export function storeControls(menu){
  const row=document.createElement('div')
  row.className='storeControls'
  row.innerHTML=`<button type="button" class="primary">Pro</button><button type="button" aria-haspopup="dialog">${createElement(Settings).outerHTML}<span></span></button>`
  const [pro,gear]=row.children
  pro.setAttribute('aria-label','Orbiseum Pro')
  if(app)pro.onclick=()=>{menu?.hidePopover();app.postMessage({pro:'show'})}
  else pro.remove()
  gear.onclick=()=>{menu?.hidePopover();settings().showModal()}
  onLanguage(()=>{gear.title=gear.lastChild.textContent=t('Settings','Einstellungen');gear.setAttribute('aria-label',gear.title)})
  return row
}

// On a phone with a vertical status bar the system glass rail operates the same tabs
// as the current dialog, including its own More popover.
if(app&&window.mapHistoryTouch){
  const nav=()=>{
    if(document.querySelector('dialog[open]:not(.tabbed,.inventionGallery)'))return []
    const dialogs=document.querySelectorAll('dialog[open]')
    const scope=dialogs[dialogs.length-1]||document.body
    return [...scope.querySelectorAll('.sections>button:not(.yields)')].filter(b=>b.closest('dialog')===(scope===document.body?null:scope))
  }
  let previous,mode
  const update=()=>{
    const buttons=nav(),index=buttons.findIndex(b=>b.matches('[aria-current],.holds'))
    const sideTab=buttons.length===6?String(index<0?5:index):''
    const solid=root.classList.contains('solidControls')?'yes':'no'
    const state=sideTab+solid
    if(previous===state)return
    previous=state
    root.classList.toggle('nativeTabs',solid==='no'&&sideTab!=='')
    root.classList.toggle('sideTabs',solid==='no'&&sideTab!==''&&mode==='side')
    app.postMessage({sideTab,solid})
  }
  const observer=new MutationObserver(update)
  window.sideTabs=enabled=>{
    mode=enabled
    root.classList.remove('nativeTabs','sideTabs')
    observer.disconnect()
    previous=undefined
    if(enabled){
      observer.observe(root,{attributes:true,attributeFilter:['class']})
      observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open','aria-current']})
      update()
    }
  }
  window.startShortcut=id=>{
    if(!mode||!nav().length||!document.querySelector('#start[open]'))return
    const selector={music:'.musicChoice',language:'.languageChoice',pro:'.storeControls .primary',settings:'.storeControls button:last-child'}[id]
    if(selector)document.querySelector('#start[open]>header '+selector)?.click()
  }
  window.sideTab=index=>{
    if(!mode||!root.classList.contains('nativeTabs'))return
    const button=nav()[index],menu=document.querySelector('.siteMenu:popover-open')
    menu?.hidePopover()
    if(!menu||!button?.classList.contains('more'))button?.click()
  }
}
