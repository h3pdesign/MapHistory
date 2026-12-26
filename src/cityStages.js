import {createElement,Play,Pause,ChevronLeft,ChevronRight,X} from 'lucide'
import {language,onLanguage} from './i18n.js'
import {nameIn,openPart,stands} from './plans.js'
import {stagesOf} from './stages.js'
import {still} from './flow.js'
import {readingTime} from './readingTime.js'

// The development of one city or site, stage by stage. It takes the place of the timeline while it is open.
const t=(en,de)=>language==='de'?de:en
const make=(tag,text='',name='')=>Object.assign(document.createElement(tag),{textContent:text,className:name})
const fmt=y=>Math.abs(y)+(y<0?t(' BCE',' v. Chr.'):t(' CE',' n. Chr.'))
// From 1000 CE on a year is clear by itself.
const short=y=>y<1000?fmt(y):String(y)
const between=(from,to,fmt)=>from===to?fmt(to):(from<0===to<0?Math.abs(from):fmt(from))+' – '+fmt(to)
const most=9

// show(plan,stage) draws a stage and returns the most important events of its years in the city.
// open(part) opens the card of a building, event(row) that of an event, leave() brings the timeline back.
export function cityStages(dock,{show,open,event,leave}){
  const el=make('div','','cityStages')
  el.hidden=true
  el.innerHTML='<div class="eraRow"><strong></strong><div class="spacer"></div><button data-prev></button><button data-play></button><button data-next></button><button data-close></button></div><div class="stageStrip" role="group"></div><div class="stageText"></div>'
  dock.append(el)
  const q=s=>el.querySelector(s),strip=q('.stageStrip'),story=q('.stageText'),play=q('[data-play]')
  let plan=null,stages=[],at=0,playing,events=[],bounds=null
  for(const [name,icon] of [['prev',ChevronLeft],['next',ChevronRight],['close',X]])q(`[data-${name}]`).append(createElement(icon))
  function pause(){
    clearTimeout(playing)
    playing=null
    play.replaceChildren(createElement(Play),t('Play','Start'))
  }
  function start(){
    if(at===stages.length-1)go(0)
    const wait=()=>{
      playing=setTimeout(()=>{
        go(at+1)
        if(at===stages.length-1)pause()
        else wait()
      },readingTime(story.textContent,5400))
    }
    wait()
    play.replaceChildren(createElement(Pause),'Pause')
  }
  function go(index){
    at=index
    events=show(plan,stages[at])
    text()
    if(!still())story.animate({opacity:[0,1]},{duration:600,easing:'ease-out'})
  }
  function line(label,entries,className=''){
    if(!entries.length)return
    const p=make('p','',className)
    p.append(make('b',label))
    for(const entry of entries.slice(0,most))p.append(entry)
    if(entries.length>most)p.append(make('span',t(`and ${entries.length-most} more`,`und ${entries.length-most} weitere`)))
    story.append(p)
  }
  function text(){
    const german=Number(language==='de'),stage=stages[at],{first,year,since}=stage
    q('strong').textContent=nameIn(plan,year,german)+' · '+(stage.told?stage.told.date[german]:between(first,year,fmt))
    q('[data-prev]').disabled=!at
    q('[data-next]').disabled=at===stages.length-1
    ;[...strip.children].forEach((b,i)=>i===at?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'))
    const now=strip.children[at]
    strip.scrollTo({left:now.offsetLeft-(strip.clientWidth-now.offsetWidth)/2,behavior:still()?'auto':'smooth'})
    const button=(name,when,action)=>{
      const b=make('button',name)
      if(when)b.append(make('small',when))
      b.onclick=()=>{pause();action()}
      return b
    }
    const building=(row,when)=>button(row[5+german],when,()=>open(openPart(row,plan.unit)))
    story.replaceChildren()
    story.scrollTop=0
    if(stage.told)story.append(make('p',`${stage.told.title[german]}. ${stage.told.text[german]}`))
    if(stage.renamed)story.append(make('p',t('The city is now called ','Die Stadt heißt nun ')+nameIn(plan,year,german)+'.'))
    // A year stands beside a name where the stage covers several.
    line(since===null?t('In the first year','Im ersten Jahr'):t('New','Neu'),stage.fresh.map(row=>building(row,since===null||first===year?'':stands(row,year)?short(row[2]):between(row[2],row[3],short))),since===null?'':'fresh')
    line(t('Gone','Verschwunden'),stage.gone.map(row=>building(row,first===year?'':t('until ','bis ')+short(row[3]))))
    if(since===null&&!stage.fresh.length)story.append(make('p',t('The first settlement. The plan names none of its parts yet.','Die erste Siedlung. Der Plan nennt noch keinen ihrer Teile.')))
    else if(!stage.told&&!stage.fresh.length&&!stage.gone.length&&!stage.renamed)story.append(make('p',stage.ground?t('The built-up area changes.','Die bebaute Fläche ändert sich.'):t('Changes to parts without a name.','Änderungen an Teilen ohne Namen.')))
    line(t('Events','Ereignisse'),events.map(row=>button(row[9+german],short(row[0]),()=>event(row))))
  }
  function labels(){
    pause()
    for(const [name,en,de] of [['prev','Previous stage','Vorige Stufe'],['next','Next stage','Nächste Stufe'],['close','Back to the timeline','Zurück zur Zeitleiste']]){
      const b=q(`[data-${name}]`)
      b.title=t(en,de)
      b.setAttribute('aria-label',b.title)
    }
    strip.setAttribute('aria-label',t('Stages of the city','Entwicklungsstufen der Stadt'))
    if(!plan)return
    strip.replaceChildren(...stages.map(({year,told},i)=>{
      const b=make('button',told?told.label[Number(language==='de')]:short(year))
      b.onclick=()=>{pause();go(i)}
      return b
    }))
    text()
  }
  function close(){
    if(!plan)return
    pause()
    plan=null
    el.hidden=true
    dock.classList.remove('developing')
    leave()
  }
  play.onclick=()=>playing?pause():start()
  q('[data-prev]').onclick=()=>{pause();go(at-1)}
  q('[data-next]').onclick=()=>{pause();go(at+1)}
  q('[data-close]').onclick=close
  onLanguage(labels)
  // A plan that shows fewer years, as in 3D, has stages only within them.
  // A year told day by day becomes one stage for each of its moments.
  const divide=plan=>stagesOf(bounds?{...plan,span:bounds}:plan).flatMap(stage=>plan.days?.year===stage.year?plan.days.moments.map((told,moment)=>({...stage,told,moment,...moment?{fresh:[],gone:[],renamed:false}:{}})):[stage])
  return {
    pause,close,
    limit(span){
      bounds=span
      if(!plan)return
      const {year}=stages[at],on=playing
      stages=divide(plan)
      at=Math.max(0,stages.findLastIndex(s=>s.year<=year))
      events=show(plan,stages[at])
      labels()
      if(on&&at<stages.length-1)start()
    },
    get plan(){return plan},
    get stage(){return at},
    // Opens with the first stage and plays, unless the person prefers less motion. With a stage it stays there.
    open(next,stage){
      pause()
      plan=next
      stages=divide(next)
      el.hidden=false
      dock.classList.add('developing')
      at=Math.min(stage||0,stages.length-1)
      events=show(plan,stages[at])
      labels()
      if(stage===undefined&&!still())start()
    }
  }
}
