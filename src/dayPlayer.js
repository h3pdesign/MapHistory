import {geoDistance,geoInterpolate} from 'd3-geo'
import {createElement,Play,Pause,ChevronLeft,ChevronRight,Rotate3d,X} from 'lucide'
import {language,onLanguage} from './i18n.js'
import {openLink} from './links.js'
import {readingTime} from './readingTime.js'
import {ease} from './steady.js'

// Plays a voyage or a hunt at sea by day and hour. Like the stages of a city, it takes the place of the timeline.
const t=(en,de)=>language==='de'?de:en
const make=(tag,text='',name='')=>Object.assign(document.createElement(tag),{textContent:text,className:name})
// The clock of the campaign itself, so no time zone may change it.
const stamp=(minutes,options)=>new Intl.DateTimeFormat(language==='de'?'de':'en-GB',{timeZone:'UTC',...options}).format(minutes*6e4)
const hour={hour:'2-digit',minute:'2-digit',hourCycle:'h23'}
// Milliseconds on the way from one moment to the next, and to read it.
const SAIL=4200,READ=4300
// Fleets on several oceans sail longer, before a view that shows both places.
const FAR=6500
function between(a,b){
  const [lon,lat]=geoInterpolate(a,b)(.5),wide=geoDistance(a,b)*180/Math.PI
  return [lon,lat,Math.min(a[2],b[2],Math.max(1.3,240/(wide*1.5+12)))]
}

// wars is what the player offers to choose from, choose(war) opens another one. See seaWars of src/voyages.js.
export function dayPlayer(dock,{camera,wars=[],choose}){
  const el=make('div','','cityStages dayPlayer')
  el.hidden=true
  el.innerHTML='<div class="eraRow"><strong></strong><select></select><div class="spacer"></div><button data-prev></button><button data-play></button><button data-next></button><button data-close></button></div><input type="range" step="1"><div class="stageStrip" role="group"></div><div class="stageText" aria-live="polite"></div>'
  dock.append(el)
  const q=s=>el.querySelector(s),strip=q('.stageStrip'),story=q('.stageText'),play=q('[data-play]'),scrub=q('input'),war=q('select')
  let voyage=null,now=0,at=-1,playing=0,back=null
  for(const [name,icon] of [['prev',ChevronLeft],['next',ChevronRight],['close',X]])q(`[data-${name}]`).append(createElement(icon))
  const last=()=>voyage.moments.length-1
  function pause(){
    cancelAnimationFrame(playing)
    playing=0
    play.replaceChildren(createElement(Play),t('Play','Start'))
  }
  // Moves the clock. The text and the view follow when a new moment is reached.
  function show(time,look=true){
    now=time
    scrub.value=Math.round(time)
    scrub.style.setProperty('--pct',(time-scrub.min)/(scrub.max-scrub.min)*100+'%')
    const when=stamp(time,{day:'numeric',month:'long',year:'numeric',...!voyage.byDay&&hour})
    scrub.setAttribute('aria-valuetext',when)
    q('strong').textContent=war.hidden?when+' · '+t(...voyage.name):when
    const next=Math.max(0,voyage.moments.findLastIndex(([minutes])=>minutes<=time))
    if(next!==at){
      at=next
      text()
      const view=voyage.moments[at][5]
      if(look&&view)camera(...view)
    }
    voyage.show(time)
  }
  // Up to the end, or without a stop up to one moment, whose view then stays all the way.
  function start(until){
    const direct=until!==undefined
    if(!direct&&at===last())go(0)
    play.replaceChildren(createElement(Pause),'Pause')
    // From where the clock stands. A moment just reached stays for as long as it takes to read.
    let from=now,since=performance.now()+(!direct&&now===voyage.moments[at][0]?readingTime(story.textContent,READ):0)
    let away=false
    const step=time=>{
      playing=requestAnimationFrame(step)
      const target=voyage.moments[direct?until:at+1]?.[0]
      if(time<since)return
      const [here,there]=[voyage.moments[at],voyage.moments[at+1]]
      if(voyage.squadrons&&!direct&&!away&&here[5]&&there[5]){away=true;camera(...between(here[5],there[5]))}
      const part=Math.min(1,(time-since)/(voyage.squadrons?FAR:SAIL))
      show(from+(target-from)*ease(part),!direct)
      if(part<1)return
      if(direct)return pause()
      from=target
      away=false
      since=time+readingTime(story.textContent,READ)
      if(at===last())pause()
    }
    playing=requestAnimationFrame(step)
  }
  function go(index){
    at=-1
    show(voyage.moments[Math.max(0,Math.min(last(),index))][0])
  }
  // Lets the ships sail on to a later moment, or shows it at once.
  function sail(index){
    pause()
    const [time,,,,,view]=voyage.moments[index]
    if(time<=now||matchMedia('(prefers-reduced-motion: reduce)').matches)return go(index)
    if(view)camera(...view)
    start(index)
  }
  function text(){
    const german=Number(language==='de'),moment=voyage.moments[at]
    q('[data-prev]').disabled=!at
    q('[data-next]').disabled=at===last()
    ;[...strip.children].forEach((b,i)=>i===at?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'))
    const current=strip.children[at]
    strip.scrollLeft=current.offsetLeft-(strip.clientWidth-current.offsetWidth)/2
    const p=make('p')
    p.append(make('b',moment[1+german]),moment[3+german])
    story.replaceChildren(p)
    // Moments with a scene of a sea battle open it in 3D.
    if(moment[6]){
      const b=make('button',t('See it in 3D','In 3D ansehen'),'proSign daySee')
      b.prepend(createElement(Rotate3d))
      b.onclick=()=>{pause();openLink(moment[6])}
      story.prepend(b)
    }
    if(voyage.clock)story.append(make('small',voyage.clock[german]))
    story.scrollTop=0
  }
  function labels(){
    pause()
    for(const [name,en,de] of [['prev','Previous moment','Voriger Moment'],['next','Next moment','Nächster Moment'],['close','Back to the timeline','Zurück zur Zeitleiste']]){
      const b=q(`[data-${name}]`)
      b.title=t(en,de)
      b.setAttribute('aria-label',b.title)
    }
    strip.setAttribute('aria-label',t('Moments of the voyage','Momente der Fahrt'))
    scrub.setAttribute('aria-label',t('Day and hour','Tag und Stunde'))
    if(!voyage)return
    war.setAttribute('aria-label',t('War or voyage','Krieg oder Fahrt'))
    war.replaceChildren(...wars.map(w=>new Option(t(...w.name),w.id)))
    war.hidden=!wars.some(w=>w.id===voyage.days?.[1])
    war.value=voyage.days?.[1]
    strip.replaceChildren(...voyage.moments.map(([minutes,...names],i)=>{
      const b=make('button',voyage.byDay?stamp(minutes,{day:'numeric',month:'short',year:'2-digit'}):stamp(minutes,{day:'numeric',month:'short'})+', '+stamp(minutes,hour))
      b.title=names[Number(language==='de')]
      b.onclick=()=>{pause();go(i)}
      return b
    }))
    at=-1
    show(now,false)
  }
  function close(){
    if(!voyage)return
    pause()
    const {leave}=voyage
    voyage=null
    el.hidden=true
    dock.classList.remove('developing')
    leave()
  }
  play.onclick=()=>{playing?pause():start()}
  q('[data-prev]').onclick=()=>{pause();go(at-1)}
  q('[data-next]').onclick=()=>{pause();go(at+1)}
  q('[data-close]').onclick=close
  war.onchange=()=>{const next=wars.find(w=>w.id===war.value);close();choose(next)}
  scrub.oninput=()=>{pause();show(Number(scrub.value))}
  onLanguage(labels)
  return {
    pause,close,sail,
    on:()=>!!voyage,
    // Where a campaign stands, for the way back from a scene in 3D: its file and id, and the clock. return(place) keeps it for the next open(), also with the number of a moment instead of the clock.
    place:()=>voyage?.days?{file:voyage.days[0],id:voyage.days[1],now}:null,
    return(place){back=place},
    // next has the name of the campaign, its file and id as days, its clock and moments, byDay where no hours are known, a link to a scene in 3D as the last of a moment, show(minutes) and leave(). It plays at once,
    // stands still at the moment with the number at if there is one,
    // unless the person prefers less motion.
    open(next){
      close()
      voyage=next
      now=next.moments[0][0]
      scrub.min=now
      scrub.max=next.moments.at(-1)[0]
      el.hidden=false
      dock.classList.add('developing')
      labels()
      const place=back?.id===next.days?.[1]?back:null
      back=null
      if(place?.moment>=0)return go(place.moment)
      if(place){at=-1;return show(place.now)}
      if(next.at>=0)return go(next.at)
      go(0)
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)start()
    }
  }
}
