import {placeCard} from './placeCard.js'
import {geoDistance} from 'd3-geo'
import {createElement,Swords,Landmark,Leaf,Lightbulb,Star,UserRound,Palette,Play,Pause,ChevronLeft,ChevronRight,X} from 'lucide'
import {language,onLanguage} from './i18n.js'
import {download} from './export.js'
import './history.css'

const t=(a,b)=>language==='en'?a:b
const categories={
  b:['Battles','Schlachten','#bb3826',Swords],p:['Politics','Politik','#6f4aaa',Landmark],
  n:['Nature','Natur','#18795c',Leaf],i:['Inventions & science','Erfindungen & Wissen','#1166af',Lightbulb],
  d:['Births','Geburten','#ba5074',Star],l:['Lives','Lebenswege','#994c17',UserRound],c:['Culture','Kultur','#997216',Palette]
}
const areas={
  E:['Egypt','Ägypten',31,27,6],G:['Greek world','Griechische Welt',26,37,5],
  R:['Roman world','Römische Welt',15,41,4],M:['Mediterranean','Mittelmeer',19,37,3.8],
  U:['Europe','Europa',14,47,3],A:['All regions','Alle Regionen',20,36,2]
}
const fmt=y=>Math.abs(y)+(y<0?t(' BCE',' v. Chr.'):t(' CE',' n. Chr.'))
const date=r=>(r[1]?t('c. ','ca. '):'')+fmt(r[0])
const title=r=>t(r[9],r[10]),place=r=>t(r[7],r[8])
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ß','ss')
const make=(tag,label='')=>Object.assign(document.createElement(tag),{textContent:label})
const cache=new Map()
async function read(id){
  if(cache.has(id))return cache.get(id)
  const request=fetch('./history/'+id+'.json').then(response=>{
    if(!response.ok)throw Error(id)
    return response.json()
  }).catch(error=>{cache.delete(id);throw error})
  if(cache.size>=18)cache.delete(cache.keys().next().value)
  cache.set(id,request)
  return request
}

export function historyLayer(el,camera,draw,journeys,clear){
  const panel=make('section'),dock=make('section'),map=el.querySelector('.atlasMap')
  panel.className='historyPanel'
  dock.className='historyDock'
  panel.innerHTML=`
    <div class="atlasHeading"></div><select id="historyArea"></select>
    <input type="search" id="historySearch">
    <select id="historyKind"></select>
    <label><input id="majorEvents" type="checkbox"><span></span></label>
    <div class="linkTrips"><button id="historyRoutes"></button><button id="clearRoutes" hidden></button></div>
    <div id="historyCount" role="status"></div><div id="historyResults"></div>
    <button id="historyDB"></button><small></small>`
  dock.innerHTML=`
    <div class="eraRow"><strong></strong><button id="eraReset" disabled></button><div class="spacer"></div>
    <button id="eraPrev"></button><button id="eraPlay"></button><button id="eraNext"></button></div>
    <div id="eraBars"></div><div class="eraEnds"><span></span><span></span></div>
    <input id="eventScrub" type="range" min="0" step="1" value="0" style="--pct:0%">`
  el.querySelector('#switchAtlas').after(panel)
  el.append(dock)
  const markers=make('div'),card=make('article')
  markers.className='historyMarkers'
  card.className='eventCard'
  card.hidden=true
  card.innerHTML='<button id="hideEvent"></button><div class="placePicker"></div><div class="placeBody"></div>'
  map.append(markers,card)
  const q=id=>el.querySelector('#'+id)
  const area=q('historyArea'),kind=q('historyKind'),search=q('historySearch'),major=q('majorEvents')
  const scrub=q('eventScrub'),play=q('eraPlay'),results=q('historyResults'),count=q('historyCount')
  for(const [id,icon] of [['eraPrev',ChevronLeft],['eraNext',ChevronRight],['clearRoutes',X],['hideEvent',X]])q(id).append(createElement(icon))
  let range=null,rows=[],sites=[],selected=null,version=0,playing,visible=false,routeCount=0,group=[],page=0
  function home(){
    camera(...areas[area.value].slice(2))
  }
  function stop(){
    clearInterval(playing)
    playing=null
    play.replaceChildren(createElement(Play),t('Play','Start'))
  }
  function seek(index){
    scrub.value=index
    scrub.style.setProperty('--pct',(+scrub.max?index/scrub.max*100:0)+'%')
  }
  function routeLabel(n){
    routeCount=n
    q('historyRoutes').textContent=t('Expedition routes','Expeditionsrouten')+(n?' · '+n:' +')
    q('clearRoutes').hidden=!n
  }
  function labels(){
    const a=area.value||'E',k=kind.value
    area.replaceChildren(...Object.entries(areas).map(([v,n])=>new Option(t(...n),v)))
    area.value=a
    kind.replaceChildren(new Option(t('All categories','Alle Kategorien'),''),...Object.entries(categories).map(([v,c])=>new Option(t(...c),v)))
    kind.value=k
    panel.firstElementChild.textContent=t('Civilisation & region','Kulturraum & Region')
    search.placeholder=t('Event, person or place','Ereignis, Person oder Ort')
    panel.querySelector('label span').textContent=t('Highlights only','Nur Höhepunkte')
    panel.querySelector('small').textContent=t('Selected events · approximate locations. Negative years indicate BCE.','Auswahl · ungefähre Orte. Negative Jahre liegen vor Christus.')
    q('historyDB').textContent=t('Download SQLite','SQLite laden')
    routeLabel(routeCount)
    for(const [id,label] of Object.entries({historyArea:panel.firstElementChild.textContent,historyKind:kind.options[0].text,historySearch:search.placeholder,eraPrev:t('Previous event','Vorheriges Ereignis'),eraNext:t('Next event','Nächstes Ereignis'),eventScrub:t('Timeline','Zeitleiste'),hideEvent:t('Close','Schließen'),clearRoutes:t('Remove routes','Routen entfernen')})){
      q(id).setAttribute('aria-label',label)
    }
    q('eraReset').textContent=t('All years','Alle Jahre')
    stop()
  }
  function closeCard(){
    card.hidden=true
    selected=null
    draw()
  }
  function list(){
    results.replaceChildren()
    const slice=rows.slice(page*24,page*24+24)
    for(const row of slice){
      const b=make('button'),c=categories[row[3]]
      const badge=make('span'),text=make('span',title(row))
      b.className='historyRow'
      b.style.setProperty('--tone',c[2])
      badge.className='historyBadge'
      badge.append(createElement(c[3]))
      text.append(make('small',date(row)+' · '+place(row)))
      b.append(badge,text)
      b.setAttribute('aria-current',String(row===selected))
      b.onclick=()=>{stop();choose(row)}
      results.append(b)
    }
    if(rows.length>24){
      const nav=make('div')
      nav.className='historyPager'
      for(const delta of [-1,1]){
        const b=make('button',delta<0?t('Previous','Zurück'):t('Next','Weiter'))
        b.disabled=delta<0?!page:(page+1)*24>=rows.length
        b.onclick=()=>{page+=delta;list();results.scrollTop=0}
        nav.append(b)
      }
      results.append(nav)
    }
  }
  async function choose(row,cluster=null,centre=true){
    if(!row)return
    selected=row
    group=cluster||row.site.items
    page=Math.floor(row.index/24)
    list()
    const current=results.querySelector('[aria-current=true]')
    if(current)results.scrollTop=current.offsetTop-results.offsetTop-45
    seek(row.index)
    scrub.setAttribute('aria-valuetext',date(row)+' · '+title(row))
    q('eraPrev').disabled=row.index===0
    q('eraNext').disabled=row.index===rows.length-1
    if(centre)camera(row[5],row[6],Math.max(4,areas[area.value][4]))
    draw()
    const c=categories[row[3]]
    card.hidden=false
    card.style.setProperty('--tone',c[2])
    q('hideEvent').setAttribute('aria-label',t('Close','Schließen'))
    card.onpointerdown=stop
    placeCard(card,group,row,item=>date(item)+' · '+title(item),item=>{
      stop()
      choose(item,group,false)
    },note)
  }
  async function note(section,row){
    section.innerHTML='<small></small><h2></h2><p></p><a target="_blank" rel="noopener" hidden></a>'
    const c=categories[row[3]]
    section.style.setProperty('--tone',c[2])
    section.querySelector('small').textContent=date(row)+' · '+place(row)+' · '+t(...c)
    section.querySelector('h2').textContent=title(row)
    const p=section.querySelector('p'),a=section.querySelector('a')
    p.textContent='…'
    try{
      const data=await read('notes-'+row.batch)
      if(!section.isConnected)return
      const [en,de,url,vision]=data[row.offset]
      p.textContent=t(en,de)
      a.hidden=false
      a.href=url
      a.textContent=(vision?'History Vision · ':'')+new URL(url).hostname.replace(/^www\./,'')+' ↗'
    }catch{p.textContent=t('Entry unavailable','Eintrag nicht verfügbar')}
  }
  function histogram(){
    const bars=q('eraBars')
    bars.replaceChildren()
    q('eraReset').disabled=!range
    const [lo,hi]=range||[rows[0]?.[0],rows.at(-1)?.[0]]
    dock.querySelector('strong').textContent=rows.length?fmt(lo)+' – '+fmt(hi):'—'
    const ends=dock.querySelector('.eraEnds')
    ends.firstElementChild.textContent=rows.length?fmt(lo):''
    ends.lastElementChild.textContent=rows.length?fmt(hi):''
    if(!rows.length)return
    const step=Math.max(1,Math.ceil((hi-lo+1)/48))
    const bins=Array.from({length:Math.ceil((hi-lo+1)/step)},()=>[])
    for(const r of rows)bins[Math.floor((r[0]-lo)/step)].push(r)
    const max=Math.max(...bins.map(b=>b.length))
    bins.forEach((bin,i)=>{
      const b=make('button'),fill=make('span')
      const start=lo+i*step,end=Math.min(hi,start+step-1)
      b.disabled=!bin.length
      if(bin.length){
        b.title=fmt(start||1)+' – '+fmt(end||-1)+' · '+bin.length
        b.setAttribute('aria-label',b.title)
        b.onclick=()=>{
          stop()
          if(bin.length===1||step===1)choose(bin[0])
          else{range=[start||1,end||-1];filter()}
        }
        fill.style.height=(9+91*Math.sqrt(bin.length/max))+'%'
        if(bin.some(r=>r[4]))fill.className='major'
      }
      b.append(fill)
      bars.append(b)
    })
  }
  async function filter(){
    stop()
    closeCard()
    const token=++version,all=[]
    const terms=normalize(search.value.trim()).split(/\s+/)
    const [lo,hi]=range||[-Infinity,Infinity]
    q('eraPrev').disabled=q('eraNext').disabled=play.disabled=scrub.disabled=true
    count.textContent='…'
    try{
      const {pages}=await read('manifest')
      let last=performance.now()
      for(const [i,[start,end,groups]] of pages.entries()){
        if(end<lo||start>hi||area.value!=='A'&&!groups.includes(area.value))continue
        const batch=await read('index-'+i)
        if(token!==version)return
        batch.forEach((r,offset)=>{
          if(r[0]<lo||r[0]>hi||area.value!=='A'&&!r[2].includes(area.value)||kind.value&&kind.value!==r[3]||major.checked&&!r[4])return
          if(terms[0]&&!terms.every(w=>normalize(r.slice(7).join(' ')).includes(w)))return
          all.push(Object.assign([...r],{batch:i,offset,index:all.length}))
        })
        if(performance.now()-last>5){
          await new Promise(resolve=>setTimeout(resolve,0))
          if(token!==version)return
          last=performance.now()
        }
      }
      if(token!==version)return
      rows=all
      const byPlace=new Map()
      for(const r of rows){
        const id=r[5]+','+r[6]
        if(!byPlace.has(id))byPlace.set(id,{point:[r[5],r[6]],items:[]})
        r.site=byPlace.get(id)
        r.site.items.push(r)
      }
      sites=[...byPlace.values()]
      count.textContent=rows.length+t(' events · ',' Ereignisse · ')+sites.length+t(' places',' Orte')
      page=0
      list()
      results.scrollTop=0
      histogram()
      play.disabled=scrub.disabled=q('eraNext').disabled=!rows.length
      q('eraPrev').disabled=true
      scrub.max=Math.max(0,rows.length-1)
      seek(0)
      scrub.removeAttribute('aria-valuetext')
      draw()
    }catch(e){count.textContent=t('Could not load timeline','Zeitleiste nicht verfügbar');console.error(e)}
  }
  const pool=[]
  function render(projection,centre,w,h,n){
    if(routeCount!==n)routeLabel(n)
    const cells=new Map()
    for(const site of sites){
      if(centre&&geoDistance(site.point,centre)>Math.PI/2)continue
      const [x,y]=projection(site.point)
      if(x<0||x>w||y<0||y>h)continue
      const key=Math.floor(x/36)+','+Math.floor(y/36)
      if(!cells.has(key))cells.set(key,{x,y,items:[]})
      const cell=cells.get(key)
      for(const item of site.items)cell.items.push(item)
      if(selected?.site===site){cell.x=x;cell.y=y}
    }
    let i=0
    for(const {x,y,items} of cells.values()){
      if(!pool[i]){
        const button=make('button')
        button.onclick=()=>{stop();choose(button.group[0],button.group,false)}
        markers.append(button)
        pool.push(button)
      }
      const b=pool[i++],r=items.includes(selected)?selected:items[0],c=categories[r[3]]
      b.hidden=false
      b.group=items
      b.style.transform='translate('+Math.round(x-15)+'px,'+Math.round(y-15)+'px)'
      const name=date(r)+' · '+title(r)+' · '+place(r)+(items.length>1?' (+'+(items.length-1)+')':'')
      if(b.title!==name){
        b.title=name
        b.setAttribute('aria-label',name)
        b.replaceChildren(items.length>1?String(items.length):createElement(c[3]))
        b.style.background=items.length>1?'#133e44':c[2]
      }
      b.classList.toggle('chosen',r===selected)
    }
    for(;i<pool.length;i++)pool[i].hidden=true
  }
  area.onchange=()=>{range=null;home();filter()}
  kind.onchange=major.onchange=search.oninput=filter
  q('eraReset').onclick=()=>{range=null;filter()}
  q('eraPrev').onclick=()=>{stop();choose(rows[(selected?.index??0)-1])}
  q('eraNext').onclick=()=>{stop();choose(rows[(selected?.index??-1)+1])}
  q('hideEvent').onclick=()=>{stop();closeCard();list();q('eraPrev').disabled=true;q('eraNext').disabled=!rows.length}
  scrub.oninput=()=>{stop();choose(rows[+scrub.value])}
  play.onclick=()=>{
    if(playing)return stop()
    const step=()=>{
      choose(rows[((selected?.index??-1)+1)%rows.length])
      if(selected===rows.at(-1))stop()
    }
    playing=setInterval(step,4500)
    play.replaceChildren(createElement(Pause),'Pause')
    step()
  }
  q('historyRoutes').onclick=()=>{stop();journeys()}
  q('clearRoutes').onclick=clear
  q('historyDB').onclick=async()=>{
    try{
      const res=await fetch('./history/events.sqlite')
      if(!res.ok)throw Error()
      download(await res.blob(),'MapHistory-events.sqlite','application/vnd.sqlite3')
    }catch{count.textContent=t('Download failed','Download fehlgeschlagen')}
  }
  onLanguage(()=>{
    labels()
    if(visible){list();histogram();if(selected)choose(selected,group,false);else draw()
      count.textContent=rows.length+t(' events · ',' Ereignisse · ')+sites.length+t(' places',' Orte')
    }
  })
  return {render,home,open(){visible=true;home();filter()},close(){stop();visible=false;version++;closeCard()}}
}
