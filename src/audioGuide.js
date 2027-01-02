import {createElement,Headphones,Pause,Play,SkipBack,SkipForward,X} from 'lucide'
import {language,onLanguage} from './i18n.js'
import {canSpeak,chooseVoice,chosenVoice,noVoice,onVoices,rates,say,setRate,voice,voices} from './voice.js'
import './audioGuide.css'

// The audio guide of the museums. It reads what the visitor stands before: the page of one piece from its beginning, or the halls from the one in view on.
// It takes the texts from the page itself, so a new museum or piece needs nothing. What is not meant to be heard gets the attribute data-unspoken.
const t=(en,de)=>language==='de'?de:en
const open=()=>[...document.querySelectorAll('dialog[open]')].filter(d=>!d.matches('#appSettings,#studyLibrary')).at(-1)
// Controls, labels, tables of figures, credits and hints for the hand are for the eyes.
const silent='header,nav,footer,form,button,select,table,canvas,svg,figure figcaption,[role=group],[role=status],[role=toolbar],[hidden],[aria-hidden=true],[data-unspoken],.storyBar,.guideBar,.musicPanel,.hallNo'
const blocks='h1,h2,h3,h4,p,li,dt,dd,blockquote,.hallHead>small'
const aside=/^Ziehen |Drag to (turn|look)|Ziehen dreht|CC[ -]BY|CC0|Wikimedia|Public domain|Gemeinfrei|^(Pictures?|Photos?|Images?|Sources?|Bild(er)?|Fotos?|Quellen?)\b ?:/i

/** What can be heard in a view, in the order of the page: [{el,text,head}]. */
export function heard(root){
  const list=[]
  for(const el of root.querySelectorAll(blocks)){
    if(el.closest(silent)||el.closest('dialog')!==root||el.parentElement.closest(blocks)||!el.getClientRects().length)continue
    // A row of links or buttons is a way on, not a text.
    const ways=[...el.querySelectorAll('a,button')].filter(way=>!way.parentElement.closest('a,button')).reduce((n,way)=>n+way.textContent.trim().length,0)
    if(ways>el.textContent.trim().length*.7)continue
    const text=el.innerText.replace(/×\s*\n+/g,'× ').replace(/\s*\n+\s*/g,'. ').replace(/([.!?:,])\.(?= )/g,'$1').trim()
    if(!/[\p{L}\p{N}]{2}/u.test(text)||aside.test(text))continue
    list.push({el,text,head:/^H/.test(el.tagName)})
  }
  // A heading over pictures or buttons alone says nothing, except the first, which names the page.
  const title=list.find(b=>b.head)
  return list.filter((b,i)=>!b.head||b===title||list[i+1]&&!list[i+1].head)
}
// A heading has no full stop, but the voice should make one.
const sound=({text})=>/[.!?:…]["”“»«’)]*$/.test(text)?text:text+'.'

let bar,view,list=[],at=0,sentence=0,hush=null,marked,look,going=false
function mark(el){
  marked?.classList.remove('beingRead')
  marked=el
  if(!el)return
  el.classList.add('beingRead')
  const {top,bottom}=el.getBoundingClientRect(),floor=innerHeight-150
  if(top<110||bottom>floor)el.scrollIntoView({block:bottom-top>innerHeight*.5?'start':'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})
}
const here=el=>el.isConnected&&el.getClientRects().length>0
function quiet(){
  hush?.()
  hush=null
}
function play(){
  quiet()
  if(at>=list.length)return stop()
  going=true
  const base=at
  hush=say(list.slice(base).map(sound),{from:sentence,
    at:(n,part)=>{
      if(base+part!==at||marked!==list[at].el){
        at=base+part
        mark(list[at].el)
        draw()
      }
      sentence=n
      first=base
    },
    taken:stop,
    done:ok=>{
      hush=null
      if(ok)return stop()
      going=false
      draw(noVoice())
    }})
  draw()
}
// The sentence counts from where the last play() began.
let first=0
function pause(){
  const from=first
  quiet()
  going=false
  // Go on with the same sentence: the list begins at the same block again.
  held={at:from,sentence}
  draw()
}
let held=null
function resume(){
  if(held){({at,sentence}=held);held=null}
  play()
}
// A heading with what stands below it is one stop of the tour.
const headOf=i=>{while(i>0&&!list[i].head)i--;return i}
function jump(by){
  let to=headOf(at)
  if(by<0){if(to===at||list.slice(to,at).every(b=>b.head))to=headOf(Math.max(0,to-1))}
  else{
    to=at+1
    while(to<list.length&&!(list[to].head&&!list[to-1].head))to++
    if(to>=list.length)return
  }
  at=to
  sentence=0
  held=null
  play()
}
function start(){
  view=open()
  if(!view)return
  list=heard(view)
  if(!list.length){mount();return draw(t('There is nothing to read aloud here.','Hier gibt es nichts zum Vorlesen.'))}
  // From the heading that stands in the upper part of the screen, or the first text below.
  const line=innerHeight*.55
  let now=list.findLastIndex(b=>b.head&&b.el.getBoundingClientRect().top<line)
  if(now<0||list[now].el.getBoundingClientRect().bottom<-innerHeight)now=Math.max(now,list.findIndex(b=>b.el.getBoundingClientRect().bottom>110))
  at=Math.max(0,now)
  sentence=0
  held=null
  mount()
  play()
}
// The visitor opened a piece or left it: the guide goes on with what is there now.
function follow(){
  const top=open()
  if(top!==view){
    if(!top||!listening(top))return stop()
  }else if(!list.length||list.some(b=>here(b.el)))return
  quiet()
  mark()
  start()
}
const listening=dialog=>{const button=dialog.querySelector('.guideChoice');return !!button?.getClientRects().length}
function mount(){
  if(!bar){
    bar=document.createElement('div')
    bar.className='guideBar'
    bar.setAttribute('role','group')
    bar.innerHTML='<button type="button" data-before></button><button type="button" data-run></button><button type="button" data-after></button><span></span><button type="button" data-rate></button><button type="button" data-end></button>'
    const key=(name,icon,fn)=>{const b=bar.querySelector(`[data-${name}]`);if(icon)b.append(createElement(icon));b.onclick=fn}
    key('before',SkipBack,()=>jump(-1))
    key('after',SkipForward,()=>jump(1))
    key('end',X,stop)
    key('run',null,()=>going?pause():list.length&&resume())
    key('rate',null,()=>{
      setRate(rates[(rates.indexOf(voice.rate)+1)%rates.length])
      if(going){pause();resume()}else draw()
    })
  }
  if(bar.parentElement!==view)view.append(bar)
  clearInterval(look)
  look=setInterval(follow,500)
  press(true)
}
const press=on=>{for(const b of document.querySelectorAll('.guideChoice'))b.setAttribute('aria-pressed',String(on))}
function draw(words){
  if(!bar)return
  const name=(part,en,de)=>{const b=bar.querySelector(`[data-${part}]`);b.title=t(en,de);b.setAttribute('aria-label',b.title);return b}
  bar.setAttribute('aria-label',t('Audio guide','Audioguide'))
  bar.querySelector('span').textContent=words||(list[at]?list[headOf(at)].text:'')
  name('before','Back','Zurück')
  name('after','Next','Weiter')
  name('end','End the audio guide','Audioguide beenden')
  name('run',...(going?['Pause','Pause']:['Read on','Weiterlesen'])).replaceChildren(createElement(going?Pause:Play))
  name('rate','Speed','Geschwindigkeit').textContent=voice.rate.toLocaleString(language)+'×'
}
function stop(){
  clearInterval(look)
  quiet()
  going=false
  held=null
  list=[]
  mark()
  bar?.remove()
  press(false)
}
onLanguage(()=>{if(bar?.isConnected)setTimeout(()=>{if(bar.isConnected)start()},300)})

/** The button beside Music. audioGuide.css shows it in the museums and on the pages that tell something. */
export function guideButton(host){
  if(!canSpeak)return ()=>{}
  const button=document.createElement('button'),name=document.createElement('span')
  button.type='button'
  button.className='musicChoice guideChoice'
  button.append(createElement(Headphones),name)
  button.setAttribute('aria-pressed','false')
  button.onclick=()=>bar?.isConnected?stop():start()
  host.append(button)
  const drop=onLanguage(()=>{
    name.textContent=t('Listen','Anhören')
    button.title=t('Audio guide: read this page aloud','Audioguide: diese Seite vorlesen')
    button.setAttribute('aria-label',name.textContent+': '+button.title)
  })
  return ()=>{drop();button.remove()}
}
/** The voice and its speed, for the settings. */
export function voiceControls(){
  if(!canSpeak)return []
  const row=()=>{const label=document.createElement('label'),name=document.createElement('span'),select=document.createElement('select');label.append(name,select);return {label,name,select}}
  const who=row(),speed=row()
  const fill=()=>{
    who.name.textContent=t('Reading voice','Vorlesestimme')
    speed.name.textContent=t('Reading speed','Vorlesetempo')
    const all=voices()
    who.label.hidden=!all.length
    who.select.replaceChildren(...all.map(v=>new Option(v.name+(v.localService?'':' · online'),v.voiceURI)))
    who.select.value=chosenVoice()?.voiceURI||''
    speed.select.replaceChildren(...rates.map(r=>new Option(r.toLocaleString(language)+'×',r)))
    speed.select.value=voice.rate
  }
  who.select.onchange=()=>{
    chooseVoice(who.select.value)
    say([t('This is how I read the stories and museums aloud.','So lese ich die Geschichten und Museen vor.')])
  }
  speed.select.onchange=()=>setRate(+speed.select.value)
  onVoices(fill)
  onLanguage(fill)
  return [who.label,speed.label]
}
