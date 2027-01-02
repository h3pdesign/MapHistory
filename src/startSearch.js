import {createElement,ArrowRight} from 'lucide'
import {language,onLanguage} from './i18n.js'
import {links} from './links.js'
import {search,termsOf} from './searchRank.js'

const t=(en,de)=>language==='de'?de:en
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  el.className=name
  el.append(...parts)
  return el
}
/** The window with results below the search field of the start page. go opens a section by its link. */
export function startSearch(form,go){
  const input=form.querySelector('input'),box=make('div','searchResults')
  box.hidden=true
  box.id='searchResults'
  // Safari gives no focus to a clicked link. It then stays in the window, which would otherwise close before the click.
  box.tabIndex=-1
  box.setAttribute('role','region')
  form.append(box)
  input.setAttribute('role','combobox')
  input.setAttribute('aria-controls',box.id)
  // Where the entries of each group are: a list, null while they load, or false after an error.
  const entries=new Map(),loading=new Map()
  let index,turn=0
  const show=on=>{box.hidden=!on;input.setAttribute('aria-expanded',String(on))}
  show(false)
  /** The window ends above the keyboard of a phone, or above the tab bar. Without this, its last results could not be reached. */
  function fit(){
    if(box.hidden)return
    const seen=globalThis.visualViewport,tabs=document.querySelector('#start .sections')?.getBoundingClientRect(),end=tabs?.top>innerHeight/2?tabs.top:innerHeight
    const room=()=>Math.min(seen?seen.offsetTop+seen.height:innerHeight,end)-form.getBoundingClientRect().bottom-16
    // On a touch screen with little room the field moves up, to the top of what is seen: iOS shifts that part down for the keyboard. On a phone held sideways start.css hides the header, too.
    if(room()<360&&matchMedia('(pointer:coarse)').matches)form.closest('.page').scrollTop+=form.getBoundingClientRect().top-Math.max(seen?.offsetTop||0,form.closest('.page').getBoundingClientRect().top)-10
    box.style.maxHeight=Math.max(90,Math.min(560,room()))+'px'
  }
  for(const change of ['resize','scroll'])globalThis.visualViewport?.addEventListener(change,fit)
  async function load(typed){
    try{index??=await import('./searchIndex.js')}catch(error){console.error(error);return fail()}
    for(const {id,load,late} of index.sources){
      if(late&&!typed||entries.get(id)||entries.get(id)===null)continue
      entries.set(id,null)
      loading.set(id,load().then(list=>entries.set(id,list),error=>{console.error(error);entries.set(id,false)}).then(()=>{if(!box.hidden)fill()}))
    }
  }
  function fail(){
    box.replaceChildren(make('p','',t('The search could not be loaded. Please try again.','Die Suche konnte nicht geladen werden. Bitte noch einmal versuchen.')))
  }
  const everyEvent=()=>'#history?area=A&q='+encodeURIComponent(input.value.trim())
  function find(){
    const terms=termsOf(input.value)
    return index.sources.map(source=>({...source,...search(entries.get(source.id)||[],terms,source.id==='events'?6:4,language)})).filter(g=>g.count)
  }
  function fill(){
    if(!index)return box.replaceChildren(make('p','',t('Searching …','Suche läuft …')))
    const words=input.value.trim(),groups=find(),all=[...entries.values()],waiting=all.length<index.sources.length||all.includes(null)
    const at=[...box.querySelectorAll('a')].indexOf(document.activeElement)
    box.replaceChildren(...groups.map(group=>{
      const list=make('ul','',...group.best.map(e=>{
        const link=make('a','',make('strong','',t(...e.names)),make('small','',t(...e.note)))
        link.href=e.to
        return make('li','',link)
      }))
      const head=make('h2','',t(...group.name),make('span','',group.count.toLocaleString(language)))
      const part=make('div','resultGroup',head,list)
      const more={events:everyEvent(),models:links.ships+'?q='+encodeURIComponent(words),journeys:links.expeditions+'?list=&q='+encodeURIComponent(words)}[group.id]
      if(more&&group.count>group.best.length){
        const link=make('a','allResults',group.id==='events'?t('Show all on the map','Alle auf der Karte zeigen'):t('Show all','Alle zeigen'),createElement(ArrowRight))
        link.href=more
        part.append(link)
      }
      return part
    }))
    if(waiting)box.append(make('p','',t('Searching …','Suche läuft …')))
    else if(all.includes(false))box.append(make('p','',t('A part of the search could not be loaded.','Ein Teil der Suche konnte nicht geladen werden.')))
    else if(!groups.length)box.append(make('p','',t(`Nothing found for “${words}”. Try a shorter or another word.`,`Nichts gefunden zu „${words}“. Versuchen Sie ein kürzeres oder anderes Wort.`)))
    if(at>=0)box.querySelectorAll('a')[at]?.focus()
  }
  function open(){
    if(!input.value.trim())return show(false)
    show(true)
    fit()
    fill()
    load(true)
  }
  input.addEventListener('focus',()=>{load();if(input.value.trim())open()})
  input.addEventListener('input',()=>{const now=++turn;box.scrollTop=0;setTimeout(()=>{if(now===turn)open()},80)})
  form.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!box.hidden){
      e.preventDefault()
      input.focus()
      return show(false)
    }
    const step={ArrowDown:1,ArrowUp:-1}[e.key],all=[...box.querySelectorAll('a')]
    if(!step||box.hidden||!all.length)return
    e.preventDefault()
    const at=all.indexOf(document.activeElement)+step
    ;(at<0?input:all[Math.min(at,all.length-1)]).focus()
  })
  // A click beside the window closes it, and one on a result leaves the page.
  document.addEventListener('pointerdown',e=>{if(!form.contains(e.target))show(false)})
  form.addEventListener('focusout',e=>{if(e.relatedTarget&&!form.contains(e.relatedTarget))show(false)})
  box.addEventListener('click',e=>{if(e.target.closest('a'))show(false)})
  // Enter shows the events on the map. Without any, the window stays with what else was found.
  form.onsubmit=async e=>{
    e.preventDefault()
    const now=++turn
    if(!input.value.trim())return
    show(true)
    fit()
    fill()
    await load(true)
    await loading.get('events')
    if(now!==turn||!index)return
    if(entries.get('events')===false||find().some(g=>g.id==='events')){
      show(false)
      go('history',everyEvent())
    }else open()
  }
  onLanguage(()=>{
    box.setAttribute('aria-label',t('Search results','Suchergebnisse'))
    if(!box.hidden)fill()
  })
}
