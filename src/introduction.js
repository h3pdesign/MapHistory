import {createElement,ChevronLeft,ChevronRight} from 'lucide'

const key='maphistory.introduction'
const make=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text})

// The introduction to a theme above its events: a text on all years, and one on the chapter in the visible years.
// It stays open or closed as the person leaves it.
export function introduction(box,{t,fmt,find,line,choose,event}){
  let shown=''
  try{box.open=localStorage.getItem(key)!=='closed'}catch{box.open=true}
  box.addEventListener('toggle',()=>{try{localStorage.setItem(key,box.open?'open':'closed')}catch{}})
  const years=([from,to])=>{
    const [a,b]=[fmt(from),to>=new Date().getFullYear()?t('today','heute'):fmt(to)],era=/ \D+$/
    // The era stands once if both years share it.
    return from===to?a:(a.match(era)[0]===b.match(era)?.[0]?a.replace(era,''):a)+' – '+b
  }
  function step(theme,chapter,by,icon,label){
    const list=theme.chapters,next=chapter?list[list.indexOf(chapter)+by]:by>0?list[0]:null,button=make('button')
    button.append(createElement(icon))
    button.ariaLabel=button.title=label
    button.disabled=!next
    button.onclick=()=>choose(...open(next))
    return button
  }
  // A chapter of a single year needs a second one to be a span on the timeline.
  const open=({years:[from,to]})=>[from,Math.max(from+1,to)]
  return {show(theme,chapter){
    const now=theme?t('en','de')+theme.text[0]+(chapter?.years||''):''
    if(now===shown)return
    shown=now
    box.hidden=!theme
    if(!theme)return
    const select=make('select'),row=make('div'),whole=new Option(t('Choose a chapter','Kapitel wählen'),'')
    whole.disabled=true
    select.append(whole,...theme.chapters.map((c,i)=>new Option(years(c.years)+' · '+t(...c.name),i)))
    select.value=chapter?theme.chapters.indexOf(chapter):''
    select.setAttribute('aria-label',t('Chapter','Kapitel'))
    select.onchange=()=>choose(...open(theme.chapters[select.value]))
    row.className='introChapters'
    row.append(step(theme,chapter,-1,ChevronLeft,t('Previous chapter','Voriges Kapitel')),select,step(theme,chapter,1,ChevronRight,t('Next chapter','Nächstes Kapitel')))
    // Steps through the chapters keep the focus on the same control.
    const focus=[...box.querySelectorAll('.introChapters>*')].indexOf(document.activeElement)
    box.replaceChildren(make('summary',t('Introduction','Einführung')),make('p',t(...theme.text)),row)
    if(focus>=0)(row.children[focus].disabled?select:row.children[focus]).focus({preventScroll:true})
    if(!chapter)return
    const events=make('div')
    events.className='introEvents'
    box.append(make('h3',t(...chapter.name)),make('p',t(...chapter.text)),events)
    Promise.all(chapter.events.map(find)).then(rows=>events.replaceChildren(...rows.filter(Boolean).map(r=>{
      const button=make('button')
      line(button,r)
      button.onclick=()=>event(r)
      return button
    }))).catch(()=>{})
  }}
}
