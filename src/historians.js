import {createElement,ChevronLeft,ChevronRight,LayoutGrid,MapPin,Play,X} from 'lucide'
import {language} from './i18n.js'
import {read} from './vectorMap.js'
import {years} from './people.js'
import {personPage} from './personPage.js'
import {backButton,goBack,leaving} from './trail.js'
import {detailPage} from './closeDetail.js'
import './ordersOverview.css'
import './historians.css'

// The Greek and Roman historians: as cards, on a timeline with the years they tell of, with their journeys, and the
// passages behind the events of the map. scripts/historians.py builds the data. The window is that of the Christian orders.
const t=(en,de)=>language==='de'?de:en
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  if(name)el.className=name
  el.append(...parts.filter(part=>part||part===0))
  return el
}
const press=(name,run,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:run})
const link=(text,href)=>Object.assign(make('a','',text+' ↗︎'),{href,target:'_blank',rel:'noopener'})
const plain=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
// Years on the timeline. What the works tell of earlier times begins at its left edge.
const from=-800,to=600,at=year=>Math.max(0,Math.min(100,(year-from)/(to-from)*100))
const dated=text=>t(text,text.replace('BCE','v. Chr.').replace('c. ','um '))

let data,travels
/** Opens the overview. start is a view, the key of a historian, or what place() kept.
 *  play(key) follows a journey on the map, visit('year title') opens an event, show(key) a historian there. */
export async function openHistorians(root,actions,start='cards'){
  const {groups,people,places,meetings,passages,pictures}=await (data??=read('historians/map').catch(error=>{data=null;throw error}))
  const name=i=>t(...people[i].slice(4,6)),short=i=>t(...people[i].slice(2,4)),told=i=>passages.filter(p=>p[5]===i)
  const tone=(el,i)=>{el.style.setProperty('--tone',groups[people[i][1]][0]);return el}
  const picture=(i,large)=>{
    const [key]=people[i],el=make('span','historianFace')
    if(pictures[key])el.append(Object.assign(new Image(),{alt:large?name(i):'',src:'./art/people/'+key+'.webp',loading:large?'eager':'lazy',decoding:'async'}))
    else el.append(make('b','',short(i)[0]))
    return el
  }
  const chip=i=>tone(press('orderChip',()=>visitPage(i),picture(i),short(i)),i)
  const chips=list=>make('div','orderChips',...list.map(chip))
  const users=i=>people.map((_,k)=>k).filter(k=>people[k][11].used.includes(i))
  const el=make('dialog','ordersOverview historiansOverview'),tabs=make('div','overviewTabs'),body=make('div','overviewBody'),foot=make('footer'),heading=make('h2'),count=make('span')
  const back=press('overviewBack',()=>{leaving();choose(view)},createElement(LayoutGrid),t('All historians','Alle Historiker'))
  const close=press('icon',()=>{if(shut())return;leaving();el.close()},createElement(X))
  let view='cards',open=-1,scrolled=0,words='',who='',trip=''
  el.tabIndex=body.tabIndex=-1
  heading.id='historiansTitle'
  el.setAttribute('aria-labelledby',heading.id)
  close.setAttribute('aria-label',t('Close','Schließen'))
  tabs.setAttribute('role','group')
  tabs.setAttribute('aria-label',t('View','Ansicht'))
  count.setAttribute('role','status')
  const views={cards:['Historians','Historiker',cards],time:['Timeline','Zeitleiste',timeline],journeys:['Journeys','Reisen',journeys],references:['Passages','Textstellen',references]}
  for(const [id,[en,de]] of Object.entries(views))tabs.append(Object.assign(press('',()=>{leaving();scrolled=0;choose(id)},t(en,de)),{value:id}))
  // The map keeps this window for the way back, so it closes only once the next view has taken over.
  const go=run=>async()=>{await run();el.close()}
  const play=key=>go(()=>actions.play(key)),visit=(year,title)=>go(()=>actions.visit(year+' '+title))
  const steps=[press('',()=>step(-1),createElement(ChevronLeft),make('span')),press('onMap',()=>{leaving();el.close();actions.show(people[open][0])},createElement(MapPin),t('Show on the map','Auf der Karte zeigen')),press('',()=>step(1),make('span'),createElement(ChevronRight))]
  foot.append(...steps)
  el.append(make('div','overviewHead',backButton(),back,heading,count,close),tabs,body,foot)

  async function choose(id){
    if(open<0&&id===view)scrolled=body.scrollTop
    open=-1;view=id
    back.hidden=foot.hidden=true
    tabs.hidden=false
    heading.textContent=t('Greek and Roman historians','Griechische und römische Historiker')
    count.textContent=t(`${people.length} historians`,`${people.length} Historiker`)
    for(const b of tabs.children)b.setAttribute('aria-pressed',b.value===view)
    const parts=await views[id][2]()
    if(view!==id||open>=0)return
    body.replaceChildren(...parts)
    body.scrollTop=scrolled
  }
  function cards(){
    return groups.map(([colour,en,de],group)=>{
      const wall=make('div','orderCards',...people.map((_,i)=>i).filter(i=>people[i][1]===group).map(i=>{
        const {dates,covers,journey}=people[i][11],n=told(i).length
        return tone(press('orderCard',()=>visitPage(i),picture(i),make('span','',make('strong','',name(i)),make('span','years',t(...dates)),make('span','',t(...covers.slice(2))),
          (n||journey)&&make('span','',[n&&t(n===1?'1 passage':n+' passages',n===1?'1 Textstelle':n+' Textstellen'),journey&&t('journey','Reise')].filter(Boolean).join(' · ')))),i)
      }))
      const part=make('section','orderFamily',make('div','familyHead',make('i','historianMark'),make('h3','',t(en,de))),wall)
      part.style.setProperty('--tone',colour)
      part.setAttribute('aria-label',t(en,de))
      return part
    })
  }
  // The life of each as a strong bar, the years the works tell of as a pale one.
  function timeline(){
    const rows=make('div','treeRows'),ticks=[-800,-600,-400,-200,1,200,400,600]
    groups.forEach(([colour,en,de],group)=>{
      const head=make('div','treeFamily',make('i','historianMark'),make('h3','',t(en,de)))
      head.style.setProperty('--tone',colour)
      rows.append(head,...people.map((_,i)=>i).filter(i=>people[i][1]===group).map(i=>{
        const [,,,,,,born,died,,,,{dates,covers:[a,b,...what]}]=people[i],life=make('i','treeBar'),tells=make('i','treeBar tells'+(a<from?' older':''))
        life.style.cssText=`left:${at(born)}%;width:${at(died)-at(born)}%`
        tells.style.cssText=`left:${at(a)}%;width:${at(b)-at(a)}%`
        const row=tone(press('treeRow',()=>visitPage(i),make('span','',short(i)),make('span','lane',tells,life)),i)
        row.title=`${name(i)}, ${t(...dates)}. ${t('Tells of','Erzählt von')}: ${t(...what)}, ${years(a,b)}`
        row.setAttribute('aria-label',row.title)
        return row
      }))
    })
    const lane=()=>ticks.map(year=>{const tick=make('span','',year===1?t('1 CE','1 n. Chr.'):years(year));tick.style.left=at(year)+'%';return tick})
    const axis=make('div','treeAxis',make('div','lane',...lane())),grid=make('div','treeGrid',...ticks.map(year=>{const line=make('i');line.style.left=at(year)+'%';return line}))
    axis.setAttribute('aria-hidden','true')
    rows.append(grid)
    return [make('p','overviewLead historianKey',make('i','treeBar'),t('Life of the historian, often only roughly known. ','Leben des Historikers, oft nur ungefähr bekannt. '),make('i','treeBar tells'),t('Years of which the works tell. Some begin long before 800 BCE.','Jahre, von denen die Werke erzählen. Manche beginnen lange vor 800 v. Chr.')),
      make('div','orderTree',axis,rows)]
  }
  // All journeys on one drawing. The chosen one stands out and shows its stops.
  async function journeys(){
    const {size:[wide,high],land,travels:trips}=await (travels??=read('historians/travels').catch(error=>{travels=null;throw error}))
    const map=make('div','historianMap'),list=make('div','orderCards journeyCards'),index=key=>people.findIndex(p=>p[0]===key),colour=key=>groups[people[index(key)][1]][0]
    const cardsOf=new Map()
    function draw(){
      const chosen=trips[trip]
      map.innerHTML=`<svg viewBox="0 0 ${wide} ${high}" role="img" aria-label="${t('Map of the journeys','Karte der Reisen')}"><path class="land" d="${land}"/>${Object.entries(trips).filter(([key])=>key!==trip).map(([key,row])=>`<path class="way${chosen?' other':''}" data-key="${key}" style="--tone:${colour(key)}" d="${row[6]}"/>`).join('')}
        ${chosen?`<path class="way halo" d="${chosen[6]}"/><path class="way chosen" style="--tone:${colour(trip)}" d="${chosen[6]}"/>${chosen[7].map(([x,y,en,de],i)=>`<g class="stop" style="--tone:${colour(trip)}" transform="translate(${x} ${y})"><circle r="38"/><text y="17">${i+1}</text><title>${i+1}. ${t(en,de)}</title></g>`).join('')}`:''}</svg>`
      for(const [key,card] of cardsOf)card.classList.toggle('chosen',key===trip)
    }
    const pick=key=>{trip=trip===key?'':key;draw()}
    map.onclick=e=>{const key=e.target.closest('[data-key]')?.dataset.key;if(key){pick(key);cardsOf.get(key).scrollIntoView({block:'nearest',behavior:'smooth'})}}
    for(const [key,[,dates,en,de,about,kurz,,stops]] of Object.entries(trips)){
      const i=index(key),card=tone(make('article','journeyCard',picture(i),make('div','',make('strong','',name(i)),make('span','years',dated(dates)+' · '+t(`${stops.length} stops`,`${stops.length} Stationen`)),make('span','title',t(en,de)),make('p','',t(about,kurz)),
        make('div','personLinks',press('primary',play(key),createElement(Play),t('Follow the journey','Reise verfolgen')),press('',()=>pick(key),createElement(MapPin),t('On this map','Auf dieser Karte')),press('',()=>visitPage(i),t('Life and works','Leben und Werke'))))),i)
      cardsOf.set(key,card)
      list.append(card)
    }
    draw()
    return [make('p','overviewLead',t('Sixteen of them saw much of what they describe. The routes link the places that they name themselves or that are recorded. The way between is mostly inferred.','Sechzehn von ihnen haben vieles selbst gesehen, was sie beschreiben. Die Wege verbinden Orte, die sie selbst nennen oder die überliefert sind. Der Verlauf dazwischen ist meist erschlossen.')),map,list]
  }
  // Every passage by the event it tells of.
  function references(){
    const tools=make('div','overviewTools'),list=make('div','passageList'),box=make('select'),search=Object.assign(make('input'),{type:'search',value:words,placeholder:t('Event or word','Ereignis oder Wort')})
    search.setAttribute('aria-label',search.placeholder)
    box.setAttribute('aria-label',t('Historian','Historiker'))
    box.append(new Option(t('Every historian','Alle Historiker'),''),...people.map((p,i)=>[p[0],told(i).length,i]).filter(([,n])=>n).map(([key,n,i])=>new Option(short(i)+' ('+n+')',key)))
    box.value=who
    box.onchange=()=>{who=box.value;fill()}
    search.oninput=()=>{words=search.value;fill()}
    function fill(){
      const asked=plain(words.trim()),found=passages.filter(p=>(!who||people[p[5]][0]===who)&&(!asked||plain([...p.slice(1,3),...p.slice(6,11),...people[p[5]].slice(2,6)].join(' ')).includes(asked))),events=new Map()
      for(const p of found){const key=p[0]+' '+p[1];if(!events.has(key))events.set(key,[]);events.get(key).push(p)}
      list.replaceChildren(...[...events.values()].map(own=>{
        const [year,en,de]=own[0]
        return make('section','passageEvent',make('span','year',years(year)),make('div','',press('passageTitle',visit(year,en),t(en,de),createElement(MapPin)),...own.map(quote)))
      }))
      if(!found.length)list.append(make('p','overviewNone',t('No passage fits.','Keine Textstelle passt dazu.')))
      count.textContent=t(`${found.length} passages on ${events.size} events`,`${found.length} Textstellen zu ${events.size} Ereignissen`)
    }
    fill()
    tools.append(search,box)
    return [make('p','overviewLead',t('What the ancient historians say about events on the map, in short, with the place in the book. The link opens an English translation where one is free.','Was die antiken Historiker über Ereignisse auf der Karte sagen, kurz gefasst und mit der Stelle im Werk. Der Link öffnet eine freie englische Übersetzung.')),tools,list]
  }
  const cite=p=>link(short(p[5])+', '+t(p[6],p[7])+' '+p[8],p[11])
  const quote=p=>tone(make('div','passage',Object.assign(press('',()=>visitPage(p[5]),picture(p[5])),{title:name(p[5]),ariaLabel:name(p[5])}),make('p','',t(p[9],p[10])+' ',cite(p))),p[5])
  const visitPage=i=>{leaving();page(i)}
  function page(i){
    if(open<0)scrolled=body.scrollTop
    open=i
    const [key,group,,,,,,,en,de,homes,{dates,covers:[a,b,...what],works,used,quote:said,journey,source}]=people[i],own=told(i),lives=meetings.filter(m=>m[1].includes(i)),image=pictures[key],caption=make('figcaption')
    if(image){
      const [file,author,licence,address,...shows]=image,page='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file)
      caption.append(t(...shows)+'. ',make('small','',(author?author+' · ':'')+(licence==='Public domain'?t(licence,'Gemeinfrei'):licence)+' · ',link('Wikimedia Commons',address&&licence==='Public domain'?address:page)))
    }else caption.append(t('No portrait of him is known.','Ein Bildnis von ihm ist nicht bekannt.'))
    const facts=[[t('Tells of','Erzählt von'),`${t(...what)}, ${years(a,b)}`],
      [t('Lived in','Lebte in'),homes.map(([place,c,d,guess])=>`${t(...places[place].slice(2))} (${guess?t('c. ','um '):''}${years(c,d)})`).join(', ')],
      used.length&&[t('Used or continued','Benutzte oder setzte fort'),chips(used)],users(i).length&&[t('Used by','Benutzt von'),chips(users(i))]].filter(Boolean)
    const extra=[]
    if(journey){
      const slot=make('section','',make('h3','',t('Journey','Reise')),make('div','personLinks',press('primary',play(key),createElement(Play),t('Follow the journey','Reise verfolgen')),press('',()=>{leaving();trip=key;scrolled=0;choose('journeys')},t('All journeys on one map','Alle Reisen auf einer Karte'))))
      extra.push(slot)
    }
    if(lives.length)extra.push(make('section','',make('h3','',t('From the life','Aus dem Leben')),make('ul','personWorks',...lives.map(([year,,,,title,titel,text,wort])=>make('li','',make('span','year',years(year)),make('div','',press('workTitle',visit(year,title),t(title,titel)),text&&make('p','',t(text,wort))))))))
    if(own.length)extra.push(make('section','',make('h3','',t(`Events with a passage (${own.length})`,`Ereignisse mit Textstelle (${own.length})`)),make('ul','personWorks',...own.map(p=>make('li','',make('span','year',years(p[0])),make('div','',press('workTitle',visit(p[0],p[1]),t(p[1],p[2])),make('p','',t(p[9],p[10])+' ',link(t(p[6],p[7])+' '+p[8],p[11]))))))))
    const about=tone(make('div','personPage orderPage historianPage'),i)
    about.append(...personPage({portrait:[make('div','historianLarge',picture(i,true)),caption],dates:t(...dates),name:name(i),text:t(en,de),facts,
      heading:t('Works','Werke'),works:works.map(([title,titel,text,wort,url])=>({year:'',title:t(title,titel),text:t(text,wort),links:url?[link(t('Read in English','Auf Englisch lesen'),url)]:[]})),extra,links:[link(t('Source: ','Quelle: ')+source[0],source[1])]}))
    if(said)about.querySelector('.personText dl').before(make('blockquote','',make('p','',t(said[0],said[1])),link(short(i)+', '+t(said[2],said[3])+' '+said[4],said[5])))
    body.replaceChildren(about)
    body.scrollTop=0
    tabs.hidden=true
    back.hidden=foot.hidden=false
    heading.textContent=''
    count.textContent=t(...groups[group].slice(1))
    for(const [b,by] of [[steps[0],-1],[steps[2],1]]){
      b.disabled=!people[i+by]
      b.querySelector('span').textContent=people[i+by]?short(i+by):''
    }
    body.focus({preventScroll:true})
  }
  const step=by=>{if(people[open+by])page(open+by)}
  const shut=detailPage({name:'historians',view:el,open:()=>!back.hidden&&'page',close:()=>el.closest('#rulers')?el.close():choose(view)})
  el.onkeydown=e=>{
    // Escape leads back. Left to the browser, it can close the map behind as well.
    if(e.key==='Escape'){
      e.preventDefault();e.stopPropagation()
      shut()||goBack()
    }else if(open>=0&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
  }
  el.addEventListener('cancel',e=>{e.preventDefault();shut()||goBack()})
  el.addEventListener('close',()=>el.remove())
  // What the way back shows again.
  el.place=()=>{
    const was={view,open,words,who,trip,scrolled:open<0?body.scrollTop:scrolled,top:body.scrollTop}
    return ()=>openHistorians(root,actions,was)
  }
  // A view that closed while the data loaded must not lie over the next one.
  if(root.tagName==='DIALOG'&&!root.open)return
  root.querySelector('.ordersOverview')?.remove()
  root.append(el)
  if(start.view)({view,words,who,trip,scrolled}=start)
  else if(views[start])view=start
  open=0
  el.showModal()
  await choose(view)
  const first=start.view?start.open:people.findIndex(p=>p[0]===start)
  if(first>=0){page(first);body.scrollTop=start.view?start.top:0}
  else el.focus()
}
