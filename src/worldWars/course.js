import {createElement,ArrowRight,Globe,Map as MapIcon,Pause,Play} from 'lucide'
import {language} from '../i18n.js'
import {fetch} from '../files.js'
import {readingTime} from '../readingTime.js'
import {warMap} from '../warMap.js'
import {button,make,of,t} from '../biology/parts.js'

// The course of each war on a small map, with its chapters.
export const link=(name,href,...parts)=>Object.assign(make('a',name,...parts),{href})
export const wars=[
  {id:'ww1',area:'1',name:['First World War','Erster Weltkrieg'],start:8},
  {id:'ww2',area:'2',name:['Second World War','Zweiter Weltkrieg'],start:8}
]
/** The last day on the map that belongs to a chapter, and the chapter of a day. */
export const stageFor=([,to],stages)=>Math.max(0,stages.findLastIndex(({date})=>+date.slice(0,4)<=to))
export const chapterFor=(date,chapters)=>Math.max(0,chapters.findLastIndex(({years})=>years[0]<=+date.slice(0,4)))

/** The two courses for the museum el. box(i) draws one, load() its map, halt() stops both, place() keeps what they show. */
export function warCourses(el){
  // What each war shows, which stays when the language changes.
  const shown=wars.map(({start})=>({at:start,chapter:3,frame:'europe',map:null,loading:null,play:null}))
  let texts,drawings=[]
  const day=date=>new Intl.DateTimeFormat(language==='de'?'de':'en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00Z'))

  function halt(){
    for(const s of shown){clearTimeout(s.play);s.play=null}
    drawings.forEach(d=>d.label?.())
  }
  function box(i){
    const war=wars[i],state=shown[i],{chapters}=texts[i],box=make('div','war war'+(i+1)),canvas=make('canvas'),caption=make('div','warDay'),key=make('div','warKey'),slider=make('input'),list=make('ol','warChapters')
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
    canvas.setAttribute('aria-label',t('Map of the war','Karte des Krieges'))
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
    box.append(make('div','warCourse',make('div','warStage',picture,controls,caption,key),list),
      link('warOpen','#history?area='+war.area,t('Open the large map','Große Karte öffnen'),createElement(ArrowRight)))
    box.dataset.war=i
    drawings[i]={paint,label,async load(){
      if(!state.map){
        caption.textContent=t('Loading the map…','Karte wird geladen …')
        state.loading??=warMap(war.id)
        try{state.map=await state.loading}
        catch(error){state.loading=null;console.error(error);caption.textContent=t('The map cannot be loaded.','Die Karte lässt sich nicht laden.');return}
      }
      if(box.isConnected)start()
    }}
    return box
  }
  const watch=new ResizeObserver(()=>drawings.forEach(d=>d.paint()))
  watch.observe(el)
  el.addEventListener('close',halt)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()})
  return {halt,box,text:i=>texts[i].text,
    async read(){
      if(texts)return
      const response=await fetch('./worldwars/overview.json',{cache:'no-cache'})
      if(!response.ok)throw Error(t('Could not load the overview','Übersicht nicht verfügbar'))
      texts=await response.json()
    },
    clear(){halt();drawings=[]},
    // The maps are only loaded once their hall comes near.
    near(scroller){
      const seen=new IntersectionObserver(list=>{for(const {target,isIntersecting} of list)if(isIntersecting){seen.unobserve(target);drawings[+target.dataset.war]?.load()}},{root:scroller,rootMargin:'600px'})
      scroller.querySelectorAll('[data-war]').forEach(box=>seen.observe(box))
      return ()=>seen.disconnect()
    },
    place(){
      const was=shown.map(({at,chapter,frame})=>({at,chapter,frame}))
      return ()=>shown.forEach((s,i)=>Object.assign(s,was[i]))
    }
  }
}
