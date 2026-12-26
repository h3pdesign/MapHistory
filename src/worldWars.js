import {createElement,ArrowRight,ArrowLeft,Globe,Map as MapIcon,Pause,Play} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {sectionOf} from './links.js'
import {areas} from './maps.js'
import {readingTime} from './readingTime.js'
import {warMap} from './warMap.js'
import {sources,themes,toll} from './worldWarsData.js'
import {fetch} from './files.js'
import './worldWars.css'

// The overview of both World Wars. It opens before the single themes: the course of each war on a small map with its
// chapters, the dead of both wars, and a card for every theme.
const t=(en,de)=>language==='de'?de:en,of=pair=>t(...pair)
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  if(name)el.className=name
  el.append(...parts.flat().filter(x=>x||x===0))
  return el
}
const button=(name,action,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:action})
const link=(name,href,...parts)=>Object.assign(make('a',name,...parts),{href})
const wars=[
  {id:'ww1',area:'1',years:'1914–1918',name:['First World War','Erster Weltkrieg'],start:8},
  {id:'ww2',area:'2',years:'1937–1945',name:['Second World War','Zweiter Weltkrieg'],start:8}
]
/** Whether the app has what a card leads to. */
const known=href=>{
  const area=new URLSearchParams(href.split('?')[1]).get('area')
  return Boolean(sectionOf(href))&&(!area||areas.some(a=>a.id===area))
}
/** The last day on the map that belongs to a chapter, and the chapter of a day. */
export const stageFor=([,to],stages)=>Math.max(0,stages.findLastIndex(({date})=>+date.slice(0,4)<=to))
export const chapterFor=(date,chapters)=>Math.max(0,chapters.findLastIndex(({years})=>years[0]<=+date.slice(0,4)))

export function createWorldWars(leave){
  const el=make('dialog')
  el.id='worldwars'
  const back=button('icon',()=>leave(),createElement(ArrowLeft)),title=make('h1'),header=make('header','',back,title,make('div','spacer')),page=make('div','warsPage')
  back.dataset.back=''
  page.tabIndex=-1
  el.append(header,page)
  document.body.append(el)
  musicButton(header)
  languageButton(header)
  // What each war shows, which stays when the language changes.
  const shown=wars.map(({start})=>({at:start,chapter:3,frame:'europe',map:null,loading:null,play:null}))
  let texts,drawings=[]
  const day=date=>new Intl.DateTimeFormat(language==='de'?'de':'en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00Z'))

  function halt(){
    for(const s of shown){clearTimeout(s.play);s.play=null}
    drawings.forEach(d=>d.label?.())
  }
  function course(war,i){
    const state=shown[i],{chapters,text}=texts[i],box=make('section','war war'+(i+1)),canvas=make('canvas'),caption=make('div','warDay'),key=make('div','warKey'),slider=make('input'),list=make('ol','warChapters')
    const play=button('warPlay',()=>{
      if(state.play)return halt()
      halt()
      if(state.at===state.map.stages.length-1)show(0)
      next()
    })
    const label=()=>{
      play.replaceChildren(createElement(state.play?Pause:Play))
      play.title=state.play?t('Pause','Pause'):t('Play the war','Kriegsverlauf abspielen')
      play.setAttribute('aria-label',play.title)
    }
    // Each day stays until its name, or the text of a new chapter, can be read.
    function next(){
      const {stages}=state.map,text=of(stages[state.at].name),fresh=!state.at||chapterFor(stages[state.at-1].date,chapters)!==state.chapter
      state.play=setTimeout(()=>{
        if(!el.open||!box.isConnected||state.at===stages.length-1)return halt()
        show(state.at+1)
        next()
      },readingTime(text+(fresh?of(chapters[state.chapter].text):'')))
      label()
    }
    function paint(){
      if(!state.map)return
      const stage=state.map.stages[state.at]
      state.map.draw(canvas,state.at,state.frame,language==='de')
      canvas.setAttribute('aria-label',`${t('Map','Karte')}: ${day(stage.date)}, ${of(stage.name)}`)
    }
    function open(chapter){
      state.chapter=chapter
      ;[...list.children].forEach((item,n)=>{
        const on=n===chapter
        item.classList.toggle('open',on)
        item.firstChild.setAttribute('aria-expanded',String(on))
        item.lastChild.hidden=!on
      })
    }
    function show(at,chapter=chapterFor(state.map.stages[at].date,chapters)){
      const {stages,sides,present}=state.map,stage=stages[at]
      state.at=at
      slider.value=at
      slider.style.setProperty('--pct',at/(stages.length-1)*100+'%')
      slider.setAttribute('aria-valuetext',day(stage.date)+', '+of(stage.name))
      caption.replaceChildren(make('strong','',day(stage.date)),make('span','',of(stage.name)))
      key.replaceChildren(...present(at).map(side=>{
        const [colour,...name]=sides[side],s=make('span','',of(name))
        s.style.setProperty('--tone',colour)
        return s
      }))
      open(chapter)
      paint()
    }
    list.append(...chapters.map(({years:[from,to],name,text,events},n)=>{
      const body=make('div','',make('p','',of(text)),make('ul','',events.map(([id,...names])=>make('li','',link('','#history?event='+encodeURIComponent(id),of(names),createElement(ArrowRight))))))
      return make('li','',button('',()=>{
        halt()
        if(state.map)show(stageFor([from,to],state.map.stages),n)
        else open(n)
      },make('small','',from===to?String(from):from+'–'+to),make('strong','',of(name))),body)
    }))
    slider.type='range';slider.min=0;slider.step=1
    slider.setAttribute('aria-label',t('Day on the map','Tag auf der Karte'))
    slider.oninput=()=>{halt();show(+slider.value)}
    canvas.setAttribute('role','img')
    const frames=make('div','warFrames',[['europe',MapIcon,'Europe','Europa'],['world',Globe,'World','Welt']].map(([id,icon,...name])=>{
      const b=button('',()=>{
        state.frame=id
        for(const other of frames.children)other.setAttribute('aria-pressed',String(other===b))
        paint()
      },createElement(icon),t(...name))
      b.setAttribute('aria-pressed',String(id===state.frame))
      return b
    }))
    frames.setAttribute('role','group')
    frames.setAttribute('aria-label',t('Part of the world','Ausschnitt'))
    const controls=make('div','warControls',play,slider),picture=make('div','warPicture',canvas,frames)
    const start=()=>{
      play.disabled=slider.disabled=false
      slider.max=state.map.stages.length-1
      show(state.at,state.chapter)
      label()
    }
    label();open(state.chapter)
    play.disabled=slider.disabled=true
    box.id='war'+(i+1)
    box.append(make('div','warHead',make('div','',make('small','warYears',war.years),make('h2','',of(war.name)),make('p','',of(text))),link('warOpen','#history?area='+war.area,t('Open the large map','Große Karte öffnen'),createElement(ArrowRight))),
      make('div','warCourse',make('div','warStage',picture,controls,caption,key),list))
    drawings.push({paint,label,async load(){
      if(!state.map){
        caption.textContent=t('Loading the map…','Karte wird geladen …')
        state.loading??=warMap(war.id)
        try{state.map=await state.loading}
        catch(error){state.loading=null;console.error(error);caption.textContent=t('The map cannot be loaded.','Die Karte lässt sich nicht laden.');return}
      }
      if(box.isConnected)start()
    }})
    return box
  }
  // One point for each million dead.
  function dead(){
    const box=make('section','warToll')
    box.id='warToll'
    box.append(make('h2','',t('The dead','Die Toten')),make('p','',t('Each point stands for about a million people. In the First World War most of the dead were soldiers, in the Second most were civilians.','Jeder Punkt steht für etwa eine Million Menschen. Im Ersten Weltkrieg starben vor allem Soldaten, im Zweiten vor allem Zivilisten.')),
      make('div','tollWars',toll.map(({soldiers,civilians},i)=>{
        const group=(count,name,...words)=>{
          const dots=make('div','tollDots '+name,Array.from({length:count},()=>make('i')))
          dots.setAttribute('aria-hidden','true')
          return make('div','',dots,make('p','',make('strong','',t(`${count} million`,`${count} Millionen`)),' '+t(...words)))
        }
        return make('div','war'+(i+1),make('h3','',of(wars[i].name)),group(soldiers,'soldiers','soldiers','Soldaten'),group(civilians,'civilians','civilians','Zivilisten'))
      })),
      make('p','tollNote',t('Among the dead of the Second World War are six million Jews murdered in the Holocaust. The Soviet Union lost about 24 million people, China about 20 million. All figures are estimates, and other counts differ by millions.','Unter den Toten des Zweiten Weltkriegs sind sechs Millionen Juden, die im Holocaust ermordet wurden. Die Sowjetunion verlor etwa 24 Millionen Menschen, China etwa 20 Millionen. Alle Zahlen sind Schätzungen, andere Zählungen weichen um Millionen ab.')),
      make('p','tollSources',sources.map(([name,href])=>Object.assign(link('',href,of(name)),{target:'_blank',rel:'noopener'}))))
    return box
  }
  function all(){
    const box=make('section','warThemes')
    box.id='warThemes'
    box.append(make('h2','',t('All themes','Alle Themen')),...themes.map(({id,name,cards})=>make('div','warRow '+id,make('h3','',of(name)),make('ul','',cards.filter(([href])=>known(href)).map(([href,image,belongs,years,title,text])=>{
      const cover=image?Object.assign(make('img'),{src:'./'+image,alt:'',loading:'lazy'}):make('b','',years)
      const marks=make('span','warMarks',belongs.map(war=>{const mark=make('i','war'+war);mark.title=of(wars[war-1].name);return mark}))
      return make('li','',link('',encodeURI(href),make('span','warCover',cover),make('small','',marks,years),make('strong','',of(title)),make('span','',of(text))))
    })))))
    return box
  }
  const jump=id=>{
    const target=page.querySelector('#'+id)
    if(target)page.scrollTo({top:target.offsetTop-page.querySelector('.warsNav').offsetHeight,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
  }
  function render(){
    halt()
    drawings=[]
    title.textContent=t('The World Wars','Die Weltkriege')
    el.setAttribute('aria-label',title.textContent)
    back.title=t('Back','Zurück')
    back.setAttribute('aria-label',back.title)
    const nav=make('nav','warsNav',make('div','',[['war1',...wars[0].name],['war2',...wars[1].name],['warToll','The dead','Die Toten'],['warThemes','All themes','Alle Themen']].map(([id,...name])=>button('',()=>jump(id),t(...name)))))
    nav.setAttribute('aria-label',t('On this page','Auf dieser Seite'))
    page.replaceChildren(make('div','warsHero',make('div','',make('small','','1914–1945'),make('h2','',t('The World Wars','Die Weltkriege')),
      make('p','',t('Two wars in one lifetime, on one page. Follow each on the map, then choose a theme: the fronts, the fleets, the bombing raids, single battles.','Zwei Kriege innerhalb eines Menschenlebens, auf einer Seite. Verfolgen Sie beide auf der Karte und wählen Sie dann ein Thema: Fronten, Flotten, Bombenkrieg, einzelne Schlachten.')))),nav,
      ...wars.map(course),dead(),all())
    drawings.forEach(d=>d.load())
  }
  const watch=new ResizeObserver(()=>drawings.forEach(d=>d.paint()))
  watch.observe(page)
  el.addEventListener('close',halt)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()})
  onLanguage(()=>{if(texts)render()})
  // Links lead away from a place that the back button shows again.
  el.place=()=>{
    const was=shown.map(({at,chapter,frame})=>({at,chapter,frame}))
    return ()=>{shown.forEach((s,i)=>Object.assign(s,was[i]));render()}
  }
  el.start=async address=>{
    if(!texts){
      const response=await fetch('./worldwars/overview.json',{cache:'no-cache'})
      if(!response.ok)throw Error(t('Could not load the overview','Übersicht nicht verfügbar'))
      texts=await response.json()
      render()
    }
    if(!el.open)el.showModal()
    drawings.forEach(d=>d.paint())
    const query=new URLSearchParams(address.split('?')[1]),part={1:'war1',2:'war2'}[query.get('war')]||{dead:'warToll',themes:'warThemes'}[query.get('part')]
    page.scrollTo({top:part?page.querySelector('#'+part).offsetTop-page.querySelector('.warsNav').offsetHeight:0,behavior:'instant'})
  }
  return el
}
