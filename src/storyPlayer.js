import {createElement,ChevronLeft,ChevronRight,Pause,Play,Undo2,Volume2,VolumeX,X} from 'lucide'
import {language,onLanguage} from './i18n.js'
import {finishStory} from './keep.js'
import {links,openLink} from './links.js'
import {hasPro} from './pro.js'
import {stepTime,stories} from './stories/index.js'
import {canSpeak,noVoice,say,setAlways,speakingTime,voice} from './voice.js'
import './story.css'

const t=(en,de)=>language==='de'?de:en
const german=()=>Number(language==='de')

/**
 * The bar of a guided story below the views. Each step of src/stories opens a view that exists anyway.
 * show(link,address) opens it, sets the address of the step and resolves once the view is there.
 */
export function storyPlayer(show){
  const el=document.createElement('div')
  el.className='storyBar'
  el.popover='manual'
  el.setAttribute('role','region')
  el.innerHTML='<div class="storyWay"><i></i></div><div class="storyHead"><small></small><button type="button" data-voice></button><button type="button" data-play></button><button type="button" data-prev></button><button type="button" data-next></button><button type="button" data-close></button></div><div class="storyText" aria-live="polite" tabindex="0"><h2></h2><p></p></div><nav class="storyOn"></nav><button type="button" class="storyBack"></button>'
  const q=s=>el.querySelector(s),play=q('[data-play]'),next=q('[data-next]'),aloud=q('[data-voice]'),text=q('.storyText'),way=q('.storyWay i')
  for(const [name,icon] of [['prev',ChevronLeft],['next',ChevronRight],['close',X]])q(`[data-${name}]`).append(createElement(icon))
  // at: the step that is shown. going: the story moves on by itself. away: the person looks at something else.
  let story=null,steps=[],at=0,going=false,away=false,timer,turn=0
  // hush: stops the voice while it reads. sentence: where it goes on. told: it has read the whole step. began: when the step was there.
  let hush=null,sentence=0,told=false,began=0
  aloud.hidden=!canSpeak
  const root=document.documentElement,still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
  const address=()=>`${links.story}?id=${story.id}&step=${at+1}`

  // A view is a modal dialog, and only what is inside it can be used. So the bar moves into the one on top.
  // As a popover it lies above all views: Safari cuts off what stands outside a view that scrolls, even if its place is fixed.
  function settle(opened=[]){
    const host=[...document.querySelectorAll('dialog.view[open],.inventionGallery[open]')].at(-1)||document.body
    if(!story||el.parentElement===host&&!opened.some(({target})=>target===host))return
    const held=el.contains(document.activeElement)&&document.activeElement
    host.append(el)
    el.showPopover?.()
    if(held)held.focus({preventScroll:true})
  }
  const watch=new MutationObserver(settle)

  function halt(){
    clearTimeout(timer)
    way.getAnimations().forEach(a=>a.cancel())
  }
  // The time to read a step runs from when its view is there.
  function run(){
    halt()
    if(!going||away||document.hidden)return
    const now=steps[at],i=german()
    let time=stepTime(now,i)
    // Read aloud, a step stays until the voice has come to its end, and a moment more to look around.
    if(told)time=Math.max(2500,(now.stay||0)-(performance.now()-began))
    else if(hush)time=speakingTime(now.name[i]+now.when[i]+now.text[i])+2500
    if(!told)way.animate({transform:[`scaleX(${at/steps.length})`,`scaleX(${(at+1)/steps.length})`]},{duration:time})
    if(hush)return
    timer=setTimeout(()=>at<steps.length-1?step(at+1):pause(),time)
  }
  function talk(){
    if(!voice.always||away||hush||told||document.hidden)return
    const {name,when,text:words}=steps[at],i=german()
    hush=say([name[i]+'.',when[i]+'.',words[i]],{from:sentence,at:n=>{sentence=n},taken:()=>{hush=null;pause()},done:ok=>{
      hush=null
      told=ok
      if(!ok)q('small').textContent=noVoice()
      run()
    }})
  }
  function quiet(){
    hush?.()
    hush=null
  }
  function pause(){
    going=false
    halt()
    sign()
  }
  function sign(){
    play.replaceChildren(createElement(going?Pause:Play))
    play.title=going?'Pause':t('Play on','Weiter abspielen')
    play.setAttribute('aria-label',play.title)
    aloud.replaceChildren(createElement(voice.always?Volume2:VolumeX))
    aloud.title=t('Read aloud','Vorlesen')
    aloud.setAttribute('aria-label',aloud.title)
    aloud.setAttribute('aria-pressed',String(voice.always))
    // A screen reader would speak at the same time.
    text.setAttribute('aria-live',voice.always?'off':'polite')
  }
  function label(){
    if(!story)return
    const i=german(),{name,when,text:words}=steps[at],last=at===steps.length-1
    el.setAttribute('aria-label',t('Story: ','Geschichte: ')+story.name[i])
    q('small').textContent=`${at+1}/${steps.length} · ${story.name[i]}`
    q('h2').replaceChildren(name[i],Object.assign(document.createElement('span'),{textContent:when[i]}))
    q('p').textContent=words[i]
    way.style.transform=`scaleX(${(at+1)/steps.length})`
    q('[data-prev]').disabled=!at
    next.disabled=last
    for(const [part,...words] of [['prev','Previous step','Voriger Schritt'],['next','Next step','Nächster Schritt'],['close','End the story','Geschichte beenden']]){
      const b=q(`[data-${part}]`)
      b.title=words[i]
      b.setAttribute('aria-label',b.title)
    }
    // After the last step: the next story, and where this one goes on.
    const following=stories[(stories.findIndex(s=>s.id===story.id)+1)%stories.length]
    q('.storyOn').setAttribute('aria-label',t('Go on','Weiter'))
    q('.storyOn').replaceChildren(...!last?[]:[[t('Next story: ','Nächste Geschichte: ')+following.name[i],`${links.story}?id=${following.id}`],...story.more.map(([words,link])=>[words[i],link]),[t('My passport','Mein Pass'),links.passport]].map(([textContent,link])=>
      Object.assign(document.createElement('button'),{type:'button',textContent,onclick:()=>openLink(link)})))
    // In the middle of a tour of the guide, see src/guide/bar.js.
    if(last&&root.classList.contains('guided'))q('.storyOn').prepend(Object.assign(document.createElement('button'),{type:'button',textContent:t('Back to your tour','Zurück zu Ihrer Tour'),onclick:close}))
    q('.storyBack').replaceChildren(createElement(Undo2),t('Back to the story: ','Zurück zur Geschichte: ')+name[i])
    sign()
  }
  function mark(){
    el.classList.toggle('away',away)
    root.classList.toggle('telling',!!story&&!away)
    root.classList.toggle('aside',!!story&&away)
    root.classList.toggle('told',!!story&&!away&&at===steps.length-1)
  }
  async function step(index){
    const mine=++turn
    halt()
    quiet()
    sentence=0
    told=false
    const from=at
    at=Math.max(0,Math.min(steps.length-1,index))
    away=false
    mark()
    label()
    text.scrollTop=0
    const {to,flat}=steps[at]
    el.classList.add('loading')
    // Without Pro the apps show the map instead of asking for it in the middle of a story.
    await show(hasPro()?to:flat||to.replace(/-3d\b/,''),address())
    if(mine!==turn)return
    el.classList.remove('loading')
    settle()
    if(at===steps.length-1&&from===at-1)finish()
    began=performance.now()
    talk()
    run()
  }
  function close(){
    if(!story)return
    turn++
    going=away=false
    halt()
    quiet()
    story=null
    mark()
    watch.disconnect()
    el.remove()
  }
  // For the passport. Without room to save, the story goes on all the same.
  function finish(){
    try{finishStory(story)}catch(error){console.warn(error)}
  }
  function begin(which,list){
    story=which
    at=0
    steps=list
    watch.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']})
  }
  play.onclick=()=>{
    if(going){quiet();return pause()}
    going=true
    sign()
    if(at===steps.length-1)step(0)
    else{talk();run()}
  }
  aloud.onclick=()=>{
    setAlways(!voice.always)
    quiet()
    sentence=0
    told=false
    label()
    talk()
    run()
  }
  q('[data-prev]').onclick=()=>step(at-1)
  next.onclick=()=>step(at+1)
  q('.storyBack').onclick=()=>openLink(address())
  q('[data-close]').onclick=close
  // Whoever looks around in a view takes the time they need.
  for(const event of ['pointerdown','wheel','keydown'])document.addEventListener(event,e=>{
    if(story&&going&&e.isTrusted&&!el.contains(e.target))pause()
  },{capture:true,passive:true})
  document.addEventListener('visibilitychange',()=>{
    if(!story)return
    if(document.hidden)quiet()
    else if(going)talk()
    if(going)run()
  })
  onLanguage(()=>{
    label()
    if(!hush)return
    quiet()
    sentence=0
    talk()
    run()
  })
  return {
    async open(which,number){
      const mine=++turn,list=(await which.load()).default
      if(mine!==turn)return
      begin(which,list)
      going=!still()
      await step(number-1)
    },
    /** The person opens another view. The start page ends the story, elsewhere a button leads back to it. */
    wander(home){
      if(!story)return
      if(home)return close()
      turn++
      quiet()
      pause()
      away=true
      el.classList.remove('loading')
      mark()
    },
    place:()=>story&&{story,steps,at,away},
    /** The way back: the view is there again already. */
    resume(was){
      if(!was)return close()
      turn++
      begin(was.story,was.steps)
      ;({at,away}=was)
      going=false
      halt()
      quiet()
      sentence=0
      told=false
      mark()
      label()
      settle()
    }
  }
}
