import {enlargeable} from './enlarge.js'
import {createElement,ChevronLeft,ChevronRight,LayoutGrid,MapPin,X} from 'lucide'
import {language} from './i18n.js'
import {fetch} from './files.js'
import {maps} from './maps.js'
import {openLink} from './links.js'
import {personPage} from './personPage.js'
import {box,throneTree} from './familyTree.js'
import {dateText,forest,joined,spanText,yearOf} from './lineageData.js'
import {backButton,goBack,leaving} from './trail.js'
import {detailPage} from './closeDetail.js'
import './ordersOverview.css'
import './lineage.css'

// People who followed each other in an office, such as the emperors of Rome or the shoguns: as cards, as family trees and
// each on a page of its own. A map file with `lineage` offers them, scripts/lineages.py builds the data. The consuls of
// Rome add a list of their own, see consuls.js. The dialog has the class of the overview of the orders and so its looks.
const extras={rome:()=>import('./consuls.js')}
const t=(en,de)=>language==='de'?de:en
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  if(name)el.className=name
  el.append(...parts.filter(part=>part||part===0))
  return el
}
const press=(name,run,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:run})
const link=(text,href)=>Object.assign(make('a','',text+' ↗︎'),{href,target:'_blank',rel:'noopener'})
const plain=text=>text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ß','ss')

const loaded=new Map()
/** Reads the people of a file. Gives the data of scripts/lineages.py with people as a map by key. */
export function load(name){
  if(!loaded.has(name))loaded.set(name,(async()=>{
    const response=await fetch(`./lineages/${name}.json`,{cache:'no-cache'})
    if(!response.ok)throw Error(name)
    const data=await response.json()
    data.people=new Map(data.people.map(p=>[p.key,Object.assign(p,{folder:name,ruler:Boolean(p.terms)&&p.group!=='-'})]))
    data.name=name
    data.extra=await extras[name]?.().then(m=>m.add(data))
    return data
  })().catch(error=>{loaded.delete(name);throw error}))
  return loaded.get(name)
}

// Ratings and figures of the rulers and consuls. Without them the pages show the rest.
const profilesOf=data=>data.profiles??=import('./rulerProfile.js').then(m=>m.openProfiles(data)).catch(error=>{console.error(error);data.profiles=null;return null})

/** Opens the people of the region `area`. start is a view, the key of a person, or what place() kept. */
export async function openLineage(root,area,start='cards'){
  const theme=maps.find(map=>map.area?.id===area&&map.lineage)
  if(!theme)return
  const data=await load(theme.lineage[0]),profiles=await profilesOf(data),{people,groups,offices,extra}=data
  const words=pair=>pair?.[language==='de'?1:0]||pair?.[0]||'',name=p=>words(p.name),groupOf=p=>groups.find(g=>g.id===p.group)
  const holders=[...people.values()].filter(p=>p.ruler)
  const tone=(el,p)=>{el.style.setProperty('--tone',(p.color?p:groupOf(p))?.color||'#8a9691');return el}
  const date=(text,exact)=>dateText(text,language,exact),span=(a,b)=>spanText(a,b,language)
  // The years of all terms in one office, one after the other.
  const years=(p,office)=>p.terms.filter(term=>term[0]===office).map(([,a,b])=>span(a,b)).join(', ')
  const chief=p=>p.terms?.[0][0]&&Object.keys(offices).find(id=>p.terms.some(term=>term[0]===id))
  const life=({born,died})=>born&&died?span(born[0],died[0]):born?t('born ','geb. ')+date(born[0]):died?t('died ','gest. ')+date(died[0]):''
  const head=p=>p.terms?years(p,chief(p)):life(p)
  const picture=(p,small)=>p.picture&&Object.assign(new Image(),{alt:'',decoding:'async',loading:'lazy',draggable:false,src:`./lineages/${p.folder}/${p.key}${small?'-s':''}.webp`})
  const face=p=>make('span','lineFace',picture(p,true)||make('b','',name(p).replace(/^\P{L}+/u,'')[0]))
  const chip=(p,detail)=>tone(press('orderChip lineChip',()=>visit(p.key),face(p),make('span','',name(p),detail&&make('small','',detail))),p)

  const el=make('dialog','ordersOverview lineage'),tabs=make('div','overviewTabs'),body=make('div','overviewBody'),foot=make('footer'),heading=make('h2'),count=make('span')
  const back=press('overviewBack',()=>{leaving();choose(view)},createElement(LayoutGrid),t('All','Alle'))
  const close=press('icon',()=>{if(shut())return;leaving();el.close()},createElement(X))
  let view='cards',open='',search='',office='',scrolled=0
  el.tabIndex=body.tabIndex=-1
  heading.id='lineageTitle'
  el.setAttribute('aria-labelledby',heading.id)
  close.setAttribute('aria-label',t('Close','Schließen'))
  tabs.setAttribute('role','group')
  tabs.setAttribute('aria-label',t('View','Ansicht'))
  count.setAttribute('role','status')
  const context={t,make,press,words,name,face,chip,date,tone,leaving,body,plain,box,say:text=>{count.textContent=text},visit:key=>visit(key),drawing}
  const views={cards:[extra?.rulers||['People','Personen'],cards],...extra&&{[extra.id]:[extra.name,()=>extra.view(context)]},tree:[['Family trees','Stammbäume'],tree]}
  for(const [id,[title]] of Object.entries(views))tabs.append(Object.assign(press('',()=>{leaving();scrolled=0;choose(id)},words(title)),{value:id}))
  const steps=[press('',()=>step(-1),createElement(ChevronLeft),make('span')),press('onMap',()=>onMap(),createElement(MapPin),t('Show on the map','Auf der Karte zeigen')),press('',()=>step(1),make('span'),createElement(ChevronRight))]
  foot.append(...steps)
  el.append(make('div','overviewHead',backButton(),back,heading,count,close),tabs,body,foot)

  function choose(id){
    if(!open&&id===view)scrolled=body.scrollTop
    open='';view=id
    back.hidden=foot.hidden=true
    tabs.hidden=false
    heading.textContent=words(data.title)
    count.textContent=''
    for(const b of tabs.children)b.setAttribute('aria-pressed',b.value===view)
    body.replaceChildren(...views[view][1]())
    body.scrollTop=scrolled
  }
  // Cards in the groups of the data, with a search and a choice of the office.
  function cards(){
    const own=Object.entries(offices).filter(([id])=>holders.some(p=>p.terms.some(term=>term[0]===id))),tools=make('div','overviewTools'),grid=make('div','orderFamilies')
    const find=Object.assign(make('input'),{type:'search',value:search,placeholder:t('Search a name','Name suchen'),oninput(){search=find.value;fill()}})
    find.setAttribute('aria-label',find.placeholder)
    tools.append(find)
    if(own.length>1){
      const list=make('select')
      list.setAttribute('aria-label',t('Office','Amt'))
      list.append(new Option(t('All offices','Alle Ämter'),''),...own.map(([id,title])=>new Option(words(title),id)))
      list.value=office
      list.onchange=()=>{office=list.value;fill()}
      tools.append(list)
    }
    function fill(){
      const asked=plain(search.trim()).split(/\s+/).filter(Boolean),fits=p=>(!office||p.terms?.some(term=>term[0]===office))&&asked.every(word=>plain([...p.name,p.native].join(' ')).includes(word))
      let shown=0
      const parts=groups.map(group=>{
        // Relatives who never ruled show in a search only.
        const some=[...people.values()].filter(p=>p.group===group.id&&(p.ruler||asked.length)&&fits(p))
        if(!some.length)return null
        shown+=some.length
        const wall=make('div','orderCards',...some.map(p=>tone(press('orderCard lineCard',()=>visit(p.key),face(p),make('span','',make('strong','',name(p)),p.native&&make('span','',p.native),make('span','years',head(p)),
          p.terms&&own.length>1&&make('span','',words(offices[chief(p)])))),p)))
        const part=tone(make('section','orderFamily',make('div','familyHead',make('i','lineDot'),make('h3','',words(group.name)),make('span','',String(some.length)),group.text&&make('p','',words(group.text))),wall),group)
        part.setAttribute('aria-label',words(group.name))
        return part
      }).filter(Boolean)
      if(!asked.length&&!office)parts.unshift(make('p','overviewLead',words(data.lead)))
      grid.replaceChildren(...shown?parts:[make('p','overviewNone',t('Nobody found.','Niemand gefunden.'))])
      count.textContent=shown+t(' people',' Personen')
    }
    fill()
    return [tools,grid]
  }
  // A drawing with a box for each person. rows are those of forest() in lineageData.js.
  function drawing(rows,all=people){
    const {width,height,boxes,lines}=throneTree({tree:rows}),sheet=make('div','treeDrawing')
    sheet.style.cssText=`width:${width}px;height:${height}px`
    sheet.innerHTML=`<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true">${lines.map(({kind,points})=>`<path class="${kind}" d="M${points.map(p=>p.join(' ')).join('L')}"/>`).join('')}</svg>`
    sheet.append(...boxes.map(({id,x,y})=>{
      const p=all.get(id),b=tone(press('lineBox'+(p.ruler||p.list&&p.terms?' holder':''),()=>visit(id),face(p),make('span','',make('strong','',name(p)),make('small','',head(p)))),p)
      b.style.cssText+=`;left:${x}px;top:${y}px;width:${box.width}px;height:${box.height}px`
      b.title=name(p)
      return b
    }))
    const scroll=Object.assign(make('div','lineScroll',sheet),{tabIndex:0}),[first]=boxes
    // A wide tree opens at the person it begins with.
    requestAnimationFrame(()=>{scroll.scrollLeft=first.x+(box.width-scroll.clientWidth)/2})
    return scroll
  }
  function tree(){
    const {trees,alone}=joined(people,forest(people,new Set(holders.map(p=>p.key)))),used=new Set(trees.flat().flatMap(row=>row[2]))
    const key=[[0,'',t('child','Kind')],[1,'mother',t('through the mother','über die Mutter')],[2,'adopted',t('adopted','adoptiert')],[3,'partner',t('married','verheiratet')]].filter(([kind])=>used.has(kind))
    const parts=trees.map(rows=>{
      const own=rows.map(([k])=>people.get(k)).filter(p=>p.ruler),houses=groups.filter(g=>own.some(p=>p.group===g.id))
      return tone(make('section','orderFamily',make('div','familyHead',make('i','lineDot'),make('h3','',houses.map(g=>words(g.name)).join(' · ')),make('span','',own.length+t(' of them ruled',' davon regierten'))),drawing(rows)),houses[0])
    })
    count.textContent=''
    return [make('p','overviewLead lineKey',...key.map(([,kind,label])=>make('span','',make('i',kind),label))),...parts,
      alone.length&&make('section','orderFamily',make('h3','overviewHeading',t('Without a known relative among them','Ohne bekannte Verwandte unter ihnen')),make('div','orderChips',...alone.map(k=>chip(people.get(k),head(people.get(k))))))].filter(Boolean)
  }

  const visit=key=>{leaving();page(key)}
  // Everybody in the order in which the list or the cards show them.
  const line=p=>(p.list?extra.order:holders.map(h=>h.key))
  function onMap(){
    const p=people.get(open),all=p.terms.filter(term=>!p.list||term[0]===chief(p)).flatMap(([,a,b])=>[yearOf(a),yearOf(b)])
    openLink(`#history?area=${encodeURIComponent(area)}&years=${Math.min(...all)}-${Math.max(...all)}`)
    el.close()
  }
  function page(key){
    const p=people.get(key)
    if(!open)scrolled=body.scrollTop
    open=key
    const group=groupOf(p),same=k=>k&&people.get(k),list=(...some)=>{const found=some.flat().filter(Boolean);return found.length&&make('div','orderChips',...found.map(one=>chip(one,head(one))))}
    const kids=[...people.values()].filter(c=>c.father===key||c.mother===key).sort((a,b)=>(yearOf(a.born?.[0])??0)-(yearOf(b.born?.[0])??0)),heirs=[...people.values()].filter(c=>c.adopted===key&&!kids.includes(c))
    const event=(text,place)=>[date(text,true),place&&words(place)].filter(Boolean).join(', ')
    const facts=[
      ...Object.keys(offices).filter(id=>p.terms?.some(term=>term[0]===id)).map(id=>[words(offices[id]),p.terms.filter(term=>term[0]===id).map(([,a,b])=>a===b||!/-?\d+-/.test(a+b)?span(a,b):`${date(a,true)} – ${date(b,true)}`).join('; ')]),
      p.born&&[t('Born','Geboren'),event(p.born[0],p.born.slice(1))],p.died&&[t('Died','Gestorben'),event(p.died[0],p.died.slice(1))],
      ...(p.facts||[]).map(([a,b,c,d])=>[t(a,b),t(c,d)]),
      [t('Father','Vater'),list(same(p.father))],[t('Mother','Mutter'),list(same(p.mother))],[t('Adopted by','Adoptiert von'),list(same(p.adopted))],
      [p.partners?.length>1?t('Partners','Ehen und Verbindungen'):t('Partner','Ehe oder Verbindung'),list((p.partners||[]).map(same))],[t('Children','Kinder'),list(kids)],[t('Adopted','Adoptierte'),list(heirs)],
      ...(p.list?extra.facts(p,context):[])
    ].filter(fact=>fact&&fact[1])
    const cut=p.picture&&profiles?.has(p)&&profiles.cut(p),shown=p.picture&&Object.assign(picture(p),{alt:words(p.picture.caption)||name(p),loading:'eager'})
    // Of a picture that was cut out, the whole one is shown.
    if(shown)enlargeable(shown,cut&&shown.src)
    if(cut)shown.src=cut
    const portrait=p.picture?[cut?make('div','rulerStage'+(/Coin/.test(p.picture.caption[0])?' coin':''),shown):shown,make('figcaption','',words(p.picture.caption)&&make('span','',words(p.picture.caption).replace(/\.$/,'')+'. '),make('small','',
      ...[p.picture.author&&p.picture.author+' · ',(p.picture.licence==='Public domain'?t('Public domain','Gemeinfrei'):p.picture.licence)+' · ',cut&&t('cut out','freigestellt')+' · ',link('Wikimedia Commons',p.picture.url)].filter(Boolean)))]
      :[p.native?make('div','lineNone lineScrollName',make('b','',...[...p.native].map(sign=>make('span','',sign)))):make('div','lineNone',make('b','',name(p).replace(/^\P{L}+/u,'')[0])),make('figcaption','',words(p.nopicture)||t('No portrait of this person has been found that is certain and free to use.','Ein gesichertes und frei nutzbares Bildnis dieser Person wurde nicht gefunden.'))]
    const onEvent=(year,en)=>{openLink(`#history?area=${encodeURIComponent(area)}&event=${encodeURIComponent(year+' '+en)}`);el.close()}
    const events=(p.events||[]).map(([year,en,de])=>press('',()=>onEvent(year,en),createElement(MapPin),`${date(String(year))} · ${t(en,de||en)}`))
    const about=tone(make('div','personPage orderPage linePage'),p)
    about.append(...personPage({portrait,dates:[p.terms&&words(offices[chief(p)]),head(p)].filter(Boolean).join(' '),name:name(p),text:p.text?words(p.text):p.list?extra.about(p,context):[],facts,
      extra:events.length?[make('section','',make('h3','',t('Events on the map','Ereignisse auf der Karte')),make('div','personLinks',...events))]:[],
      links:[...(p.sources||[]).map(([label,url])=>link(label,url)),...(p.wd?[link('Wikidata','https://www.wikidata.org/wiki/'+p.wd)]:[])]}))
    if(profiles?.has(p)){
      // Name and figures first, then the board over the whole width, then family, dates and events.
      const {intro,board}=profiles.page(p,{t,make,press,words,name,face,date,visit,chip,event:onEvent}),told=about.querySelector('.personText'),more=make('div','personText rulerMore',...told.querySelectorAll(':scope>:is(dl,section,.personLinks)'))
      about.classList.add('rulerPage')
      told.append(...intro)
      about.append(board,more)
    }
    if(p.native)about.querySelector('.personText h2').append(make('small','lineNative',p.native))
    body.replaceChildren(about)
    body.scrollTop=0
    tabs.hidden=true
    back.hidden=foot.hidden=false
    heading.textContent=''
    count.textContent=group?words(group.name):''
    steps[1].hidden=!p.terms
    const row=line(p),at=row.indexOf(key)
    for(const [b,by] of [[steps[0],-1],[steps[2],1]]){
      const next=at<0?undefined:row[at+by]
      b.disabled=!next
      b.querySelector('span').textContent=next?name(people.get(next)):''
    }
    body.focus({preventScroll:true})
  }
  const step=by=>{const row=line(people.get(open)),at=row.indexOf(open),next=at<0?undefined:row[at+by];if(next)page(next)}
  const shut=detailPage({name:'lineage',view:el,open:()=>!back.hidden&&'page',close:()=>el.closest('#rulers')?el.close():choose(view)})
  el.onkeydown=e=>{
    // Escape leads back. Left to the browser, it can close the map behind as well.
    if(e.key==='Escape'){
      e.preventDefault();e.stopPropagation()
      shut()||goBack()
    }else if(open&&['ArrowLeft','ArrowRight'].includes(e.key)&&!e.target.closest('.lineScroll')){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
  }
  el.addEventListener('cancel',e=>{e.preventDefault();shut()||goBack()})
  el.addEventListener('close',()=>el.remove())
  // What the way back shows again.
  el.place=()=>{
    const was={view,open,search,office,extra:extra?.keep(),scrolled:open?scrolled:body.scrollTop,top:body.scrollTop}
    return ()=>openLineage(root,area,was)
  }
  // A view that closed while the data loaded must not lie over the next one.
  if(root.tagName==='DIALOG'&&!root.open)return
  root.querySelector('.ordersOverview')?.remove()
  root.append(el)
  if(start.view){
    ({view,search,office,scrolled}=start)
    extra?.restore(start.extra)
  }else if(views[start])view=start
  open='-'
  choose(view)
  el.showModal()
  body.scrollTop=scrolled
  const first=start.view?start.open:start
  if(people.has(first))page(first)
  else el.focus()
  if(start.view)body.scrollTop=start.top
}
