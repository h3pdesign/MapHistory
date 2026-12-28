import {enlargeable} from './enlarge.js'
import {createElement,ArrowLeft,ArrowRight,ChevronLeft,ChevronRight,DoorOpen,Map as MapIcon,Route,X} from 'lucide'
import {museumNav,sizeSlider} from './museum.js'
import {language,onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {links} from './links.js'
import {areas} from './maps.js'
import {yearName} from './civilisationYears.js'
import {cultures,fields,filtersOf,halls,leads,matching,periods,placeOf,within} from './scienceData.js'
import {front,gates,onward,periodHall,pictureOf,roomsOf,thingOf,wallFor} from './scienceHalls.js'
import {labOf} from './scienceLabs.js'
import {doors,foundOut,hallOf,laboratory,stand,starDoor,table,welcome,workshop} from './scienceMuseum.js'
import {benches} from './workshop/list.js'
import {exhibitOf} from './exhibits/list.js'
import {leaving} from './trail.js'
import {closeButton} from './closeDetail.js'
import {fetch} from './files.js'
import {sharper} from './sharper.js'
import './science.css'

// Science and discoveries as a museum: an entrance with the plan of the halls, the laboratory, paths and a timeline, a hall for each
// field (src/scienceMuseum.js), the collection in rooms by period and a wing for the cultures
// (src/scienceHalls.js), and a page for each entry and path.
// The rows are described in scripts/science.py.
const t=(en,de)=>language==='de'?de:en,of=pair=>t(...pair)
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  if(name)el.className=name
  el.append(...parts.flat().filter(x=>x||x===0))
  return el
}
const button=(name,action,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:action})
const link=(name,href,...parts)=>Object.assign(make('a',name,...parts),{href})
const outside=(href,...parts)=>Object.assign(link('',href,...parts),{target:'_blank',rel:'noopener'})
const fieldOf=row=>fields.find(({id})=>id===row[2]),cultureOf=row=>cultures.find(({id})=>id===row[3])
const title=row=>t(row[1],row[5]),when=row=>yearName(row[0],row[6],language==='de'),key=row=>row[0]+' '+row[1]
// --tone is a field's colour for symbols and small text, --solid the ground for white ones.
const paint=(node,{colour})=>{
  node.style.setProperty('--tone',colour)
  node.style.setProperty('--solid',colour.match(/#\w+/)[0])
  return node
}
const badge=({icon})=>make('span','sciBadge',createElement(icon))
const load=async name=>{
  const response=await fetch(`./science/${name}.json`,{cache:'no-cache'})
  if(!response.ok)throw Error(t('Could not load the discoveries','Entdeckungen nicht verfügbar'))
  return response.json()
}
const event=(year,name)=>links.history+'?event='+encodeURIComponent(year+' '+name)
// Places for cards that a period shows before the rest is asked for. The large card takes two.
const FIRST=12

export function createScience(leave){
  const el=make('dialog')
  el.id='science'
  const back=button('icon',()=>leave(),createElement(ArrowLeft)),heading=make('h1'),header=make('header','',back,heading,make('div','spacer')),page=make('div','sciPage')
  back.dataset.back=''
  page.tabIndex=-1
  const detail=make('dialog','sciEntry')
  detail.tabIndex=-1
  // The open lab, which takes the place of the museum while a bench is in use.
  const lab=make('div','sciPage sciWorkshop')
  lab.tabIndex=-1
  lab.hidden=true
  // The great astronomers, a museum of their own inside this one.
  const sky=make('div','sciPage starHall')
  sky.tabIndex=-1
  sky.hidden=true
  el.append(header,page,lab,sky,detail)
  document.body.append(el)
  musicButton(header)
  languageButton(header)
  // What the page shows, which stays when the language changes.
  const shown={field:'',culture:'',words:'',entry:null,path:'',wing:false,all:false,open:new Set,bench:'',try:'',setup:'',star:''}
  // Credits, what followed and how things were found out load with the first hall or entry that is opened.
  let rows,paths,credits,followed,measured,more,chart,results,bar,room,nav,entry,onwards,time,standing,greeting,desk,working,found=[]
  const known=()=>more||=Promise.all([load('pictures'),load('followed'),load('measured')]).then(files=>{[credits,followed,measured]=files}).catch(error=>{more=null;throw error})

  const image=(row,name)=>{
    // Things stand free of their ground before the wall of their culture, paintings and prints stay whole.
    const own=pictureOf(row),box=make('span',name+(!own?' empty':own.photo&&'fs'.includes(own.kind)?'':' freed'))
    if(own)box.append(Object.assign(make('img'),{src:own.src,alt:'',loading:'lazy',decoding:'async'}))
    else box.append(createElement(fieldOf(row).icon))
    box.style.setProperty('--wall',wallFor(row))
    return box
  }
  function tell(){
    const query=new URLSearchParams
    if(shown.bench){
      query.set('bench',shown.bench)
      for(const k of ['try','setup'])if(shown[k])query.set(k,shown[k])
    }
    if(shown.star)query.set(shown.star==='all'?'astronomers':'astronomer',shown.star==='all'?'':shown.star)
    if(shown.wing&&!shown.culture)query.set('cultures','')
    if(shown.field)query.set('field',shown.field)
    if(shown.culture)query.set('culture',shown.culture)
    if(shown.path)query.set('path',shown.path)
    if(shown.entry)query.set('entry',key(shown.entry))
    el.dispatchEvent(new CustomEvent('sciencechange',{detail:String(query).replace(/(astronomers|cultures)=(?=&|$)/,'$1')}))
  }
  function choose(change){
    Object.assign(shown,change)
    refresh()
    tell()
  }
  // Through a door, which is a step for the back button.
  function enter(field){
    leaving()
    bar.querySelector('input').value=''
    choose({field,culture:'',words:'',wing:false,all:false})
    page.scrollTo({top:0,behavior:'instant'})
    page.focus({preventScroll:true})
  }
  // The wing of the cultures, or the halls of one.
  function enterCulture(culture=''){
    leaving()
    bar.querySelector('input').value=''
    choose({field:'',culture,words:'',wing:true,all:false})
    page.scrollTo({top:0,behavior:'instant'})
    page.focus({preventScroll:true})
  }
  function openLab(lab){
    open(rows.find(row=>key(row)===lab.entries[0]),true)
  }
  const openExhibit=own=>open(rows.find(row=>key(row)===own.entry))
  // The open lab. use is {try} for a known experiment or {setup} for one of the reader's own.
  async function openWorkshop(id,use={}){
    const bench=benches.find(own=>own.id===id),field=fields.find(own=>own.id===bench.field)
    closeWorkshop()
    Object.assign(shown,{bench:id,try:'',setup:'',...use,entry:null,path:''})
    const mine=working={},host=make('div','wsBench',make('p','wsWait',t('The table is being laid …','Der Tisch wird aufgebaut …')))
    page.hidden=true;lab.hidden=false
    paint(lab,field).replaceChildren(make('div','wsHead',make('div','',make('h2','',t('The open lab','Das offene Labor')),make('p','',of(bench.text))),
      make('nav','',benches.map(own=>{const b=button('',()=>{if(own.id!==id)openWorkshop(own.id)},of(own.name));if(own.id===id)b.setAttribute('aria-current','true');return paint(b,fields.find(({id})=>id===own.field))}))),host,
      make('p','wsEnd',t('The simulations calculate with known laws and measured constants, but leave out much that disturbs a real experiment. They are no instructions for experiments at home.','Die Simulationen rechnen mit bekannten Gesetzen und gemessenen Konstanten, lassen aber vieles weg, was einen echten Versuch stört. Sie sind keine Anleitung für Versuche zu Hause.')))
    lab.scrollTop=0
    tell()
    try{
      const [{openBench},{default:code}]=await Promise.all([import('./workshop/shell.js'),bench.load()])
      if(working!==mine)return
      // On a phone the row of benches is wider than the screen.
      const row=lab.querySelector('nav'),here=row.querySelector('[aria-current]')
      row.scrollLeft=here.offsetLeft-row.offsetLeft-20
      mine.table=openBench(host,code,{setup:shown.setup,preset:shown.try,rests:()=>detail.open||!el.open,open:name=>open(rows.find(row=>key(row)===name)),
        changed:({preset='',setup=''})=>{Object.assign(shown,{try:preset,setup});if(!detail.open)tell()}})
    }catch(error){
      console.error(error)
      if(working===mine)host.replaceChildren(make('p','wsWait',t('The table could not be laid. ','Der Tisch ließ sich nicht aufbauen. '),button('labKey',()=>openWorkshop(id,{try:shown.try,setup:shown.setup}),t('Try again','Noch einmal'))))
    }
  }
  // Leaves the lab and the astronomers for the museum.
  function closeWorkshop(){
    working?.table?.dispose()
    working=null
    shown.bench=shown.star=''
    lab.hidden=sky.hidden=true;page.hidden=false
    lab.replaceChildren();sky.replaceChildren()
  }
  const enterWorkshop=(id,use)=>{leaving();openWorkshop(id,use);lab.focus({preventScroll:true})}
  // The great astronomers: all of them, or the page of one.
  async function openSky(id='all',top=true){
    closeWorkshop()
    Object.assign(shown,{star:id,entry:null,path:''})
    const mine=working={},step=action=>(...given)=>{leaving();action(...given);sky.focus({preventScroll:true})}
    page.hidden=true;sky.hidden=false
    tell()
    try{
      const {astronomers}=await import('./astronomers.js')
      await astronomers(sky,id,{show:step(openSky),all:step(()=>openSky()),home:step(()=>{closeWorkshop();refresh();tell()}),openLab,openEntry:name=>open(rows.find(row=>key(row)===name))},()=>working===mine)
      if(top&&working===mine)sky.scrollTo({top:0,behavior:'instant'})
    }catch(error){
      console.error(error)
      if(working===mine)sky.replaceChildren(make('p','wsWait',t('The hall could not be opened. ','Der Saal ließ sich nicht öffnen. '),button('labKey',()=>openSky(id),t('Try again','Noch einmal'))))
    }
  }
  const enterSky=()=>{leaving();openSky();sky.focus({preventScroll:true})}
  // A hall stays as it is while only the words or the culture change.
  function furnish(){
    const id=shown.field&&!shown.culture&&!shown.words.trim()?shown.field:'',sign=id&&id+language
    if(standing?.sign===sign)return
    standing?.hall?.dispose()
    const mine=standing={sign}
    room.replaceChildren()
    page.querySelector('.sciNext')?.remove()
    if(!id)return
    const build=()=>{
      if(standing!==mine)return
      const field=halls.find(own=>own.id===id)
      mine.hall=hallOf(field,{rows:rows.filter(row=>within(row,id)),measured:measured||{},view:row=>[image(row,'sciBoardPicture'),when(row),title(row)],open,enter,rests:()=>detail.open||!el.open||!sky.hidden,openLab,openExhibit,enterSky})
      room.replaceChildren(paint(mine.hall.el,field))
      results.after(mine.hall.ways)
    }
    known().then(build,build)
  }

  // The timeline. Dots of one field that would touch are set off up and down.
  function draw(){
    if(!chart?.isConnected||!chart.clientWidth)return
    const wide=chart.clientWidth>=720,left=wide?136:34,right=10,lane=wide?32:26,top=24,width=chart.clientWidth,height=top+lane*fields.length+6
    const svg=(tag,attributes,...parts)=>{
      const node=document.createElementNS('http://www.w3.org/2000/svg',tag)
      for(const [name,value] of Object.entries(attributes))node.setAttribute(name,value)
      node.append(...parts)
      return node
    }
    const x=year=>left+placeOf(year)*(width-left-right),fits=new Set(found),radius=wide?4.4:3.4,picture=svg('svg',{style:`width:${width}px;height:${height}px`,'aria-hidden':'true'})
    periods.forEach(([from,to],i)=>{
      const a=x(from),b=i<periods.length-1?x(periods[i+1][0]):width-right
      if(i%2)picture.append(svg('rect',{x:a,y:top-4,width:b-a,height:height-top,class:'band'}))
      const label=String(yearName(from,true,language==='de'))
      if(b-a>(wide?label.length*6.6+6:26)&&(wide||i%2))picture.append(svg('text',{x:a+3,y:13,class:'year'},wide?label:String(from).replace('-','−')))
    })
    const dots=[]
    fields.forEach((field,i)=>{
      const y=top+lane*(i+.5)
      picture.append(svg('line',{x1:left,x2:width-right,y1:y,y2:y,class:'lane',style:'stroke:'+field.colour}))
      if(wide)picture.append(svg('text',{x:26,y:y+4,class:'name'+(shown.field&&shown.field!==field.id&&shown.field!=='atoms'?' off':'')},of(field.name)))
      const sign=createElement(field.icon)
      for(const [name,value] of Object.entries({x:wide?0:6,y:y-8,width:16,height:16,style:'color:'+field.colour}))sign.setAttribute(name,value)
      picture.append(sign)
      const last=[],space=radius*1.75,offsets=[0,-space,space,-2*space,2*space].filter(o=>Math.abs(o)+radius<lane/2+1)
      for(const row of rows)if(row[2]===field.id){
        const at=x(row[0]),spot=Math.max(0,offsets.findIndex((_,k)=>last[k]===undefined||at-last[k]>=space))
        last[spot]=at
        const on=fits.has(row)
        const dot=svg('circle',{cx:at,cy:y+offsets[spot],r:row===shown.entry?radius+2:radius,style:'fill:'+field.colour,class:on?'dot':'dot off'})
        picture.append(dot)
        if(on)dots.push([at,y+offsets[spot],row])
      }
    })
    const near=e=>{
      const box=chart.getBoundingClientRect(),px=e.clientX-box.left,py=e.clientY-box.top
      let best=null,least=18
      for(const [dx,dy,row] of dots){const d=Math.hypot(dx-px,dy-py);if(d<least){least=d;best=[dx,dy,row]}}
      return best
    }
    const tip=make('div','sciTip')
    tip.hidden=true
    picture.onpointermove=e=>{
      const hit=near(e)
      tip.hidden=!hit
      picture.style.cursor=hit?'pointer':''
      if(!hit)return
      tip.replaceChildren(make('small','',when(hit[2])),title(hit[2]))
      tip.style.top=hit[1]+12+'px'
      tip.style.left=Math.min(Math.max(0,hit[0]-110),width-220)+'px'
    }
    picture.onpointerleave=()=>{tip.hidden=true}
    picture.onclick=e=>{const hit=near(e);if(hit)open(hit[2])}
    chart.replaceChildren(picture,tip)
    chart.style.height=height+'px'
  }

  const pathOf=id=>paths.find(([own])=>own===id),steps=path=>path[6].map(([year,name])=>rows.find(row=>row[0]===year&&row[1]===name))
  const pathCard=path=>paint(button('sciPath',()=>openPath(path[0]),badge(fields.find(({id})=>id===path[1])),make('span','',make('strong','',t(path[2],path[3])),make('span','',t(path[4],path[5]))),make('small','',t(`${path[6].length} steps`,`${path[6].length} Stationen`))),fields.find(({id})=>id===path[1]))
  function about(){
    const field=halls.find(({id})=>id===shown.field)
    if(!field)return ''
    // In its hall a field has its name and text on the wall already.
    const alone=!shown.culture&&!shown.words.trim()
    return make('div','sciAbout',paint(make('div',alone?'':'sciBand',alone?null:createElement(field.icon),make('h2','',alone?t('The collection','Die Sammlung'):of(field.name)),alone?null:make('p','',of(field.text)),
      make('p','sciMore',field.links.map(([href,...name])=>link('',href,of(name))),link('',links.inventions,t('Gallery of inventions','Galerie der Erfindungen')))),field))
  }
  function refresh(){
    found=matching(rows,shown)
    const plain=!shown.field&&!shown.culture&&!shown.words.trim()
    page.classList.toggle('entrance',plain&&!shown.wing)
    page.classList.toggle('wing',plain&&shown.wing)
    page.classList.toggle('ofCulture',!!shown.culture)
    // In the halls of a culture the things come first and the timeline last.
    if(shown.culture)time.before(results)
    else time.after(results)
    const wing=shown.wing&&!shown.field||!!shown.culture,sign=language+(shown.culture||wing)
    if(entry.dataset.sign!==sign){
      entry.dataset.sign=sign
      entry.replaceChildren(...wing?[front(rows,shown.culture)]:[])
      onwards.replaceChildren(...shown.culture?[onward(shown.culture,enterCulture)]:[])
      const next=museumNav(wing?'cultures':'science')
      nav.replaceWith(next)
      nav=next
      heading.textContent=wing?t('Knowledge of the cultures','Wissen der Kulturen'):t('Science and discoveries','Wissenschaft und Entdeckungen')
      el.setAttribute('aria-label',heading.textContent)
    }
    furnish()
    for(const chip of bar.querySelectorAll('.sciFields button')){
      const on=!!shown.field&&chip.dataset.id===shown.field
      chip.setAttribute('aria-pressed',String(on))
      if(on)chip.parentNode.scrollLeft=chip.offsetLeft-chip.parentNode.offsetLeft-60
    }
    bar.querySelector('select').value=shown.culture
    bar.querySelector('.sciCount').textContent=found.length===1?t('1 entry','1 Eintrag'):t(`${found.length} entries`,`${found.length} Einträge`)
    const parts=[about()]
    if(plain&&!shown.all){
      results.replaceChildren(button('sciAll sciWhole',()=>{choose({all:true});results.querySelector('.exhibit')?.focus({preventScroll:true})},t(`Show the whole collection, ${rows.length} entries by period`,`Die ganze Sammlung zeigen, ${rows.length} Einträge nach Zeit`)))
      draw()
      return
    }
    for(const [at,[i,own]] of roomsOf(found,shown.culture).entries()){
      const all=!plain||shown.open.has(i)||own.length<=FIRST+2,lead=plain&&own.find(([,name])=>name===leads[i]),first=lead?[lead,...own.filter(row=>row!==lead)]:own
      const build=whole=>periodHall(i,whole?first:first.slice(0,FIRST),{open,shown,count:own.length,number:at+1,lead:plain,years:shown.culture&&[own[0][0],own.at(-1)[0]],more:whole?null:()=>{
        shown.open.add(i)
        const next=build(true)
        section.replaceWith(next)
        next.querySelector('.exhibit').focus({preventScroll:true})
      }})
      const section=build(all)
      parts.push(section)
    }
    if(!found.length)parts.push(make('p','sciNone',t('Nothing fits these filters. ','Zu diesen Filtern passt nichts. '),button('',()=>{bar.querySelector('input').value='';choose({field:'',culture:'',words:'',wing:false})},t('Show everything','Alles zeigen'))))
    results.replaceChildren(...parts.filter(Boolean))
    draw()
  }

  // One entry with its picture, text, source and everything that belongs to it.
  // Who comes for the experiment finds it above the text.
  function open(row,trying=false){
    shown.entry=row
    detail.classList.toggle('trying',trying)
    if(shown.path&&!steps(pathOf(shown.path)).includes(row))shown.path=''
    if(!measured)known().then(()=>{if(shown.entry)fill()},()=>{})
    show()
  }
  function openPath(id){
    Object.assign(shown,{path:id,entry:null})
    show()
  }
  function show(){
    fill()
    if(!detail.open)detail.showModal()
    detail.focus({preventScroll:true})
    detail.scrollTop=0
    draw()
    tell()
  }
  const closing=()=>Object.assign(button('icon',()=>detail.close(),createElement(X)),{title:t('Close','Schließen'),ariaLabel:t('Close','Schließen')})
  function fillPath(){
    clearDesk()
    const path=pathOf(shown.path),field=fields.find(({id})=>id===path[1]),stops=steps(path)
    detail.setAttribute('aria-label',t(path[2],path[3]))
    paint(detail,field).replaceChildren(
      make('div','sciBar',make('span','',t(`Path with ${stops.length} steps`,`Pfad mit ${stops.length} Stationen`)),closing()),
      make('div','sciPathHead',createElement(field.icon),make('h2','',t(path[2],path[3])),make('p','',t(path[4],path[5]))),
      make('ol','sciSteps',stops.map((row,i)=>paint(make('li','',button('',()=>open(row),image(row,'sciPicture'),make('span','',make('span','sciWhen',when(row)),make('strong','',title(row)),make('span','',t(path[6][i][2],path[6][i][3]))))),fieldOf(row)))))
  }
  const clearDesk=()=>{desk?.end();desk=null}
  // The experiment or exhibit of an entry goes on when its page is filled again.
  function deskOf(row){
    const lab=labOf(key(row)),own=!lab&&exhibitOf(key(row)),sign=(lab||own)&&(lab||own).id+language
    if(desk&&desk.sign===sign)return desk.node
    clearDesk()
    if(own){
      const one=stand(own,{rests:()=>!detail.open})
      desk={sign,end:one.dispose,node:make('div','sciDesk',one.el)}
      return desk.node
    }
    if(!lab)return null
    const bench=table(()=>!detail.open)
    desk={sign,end:bench.clear,node:make('div','sciDesk',bench.el)}
    bench.put(lab,!lab.space||detail.classList.contains('trying'))
    return desk.node
  }
  function fill(){
    const row=shown.entry,path=shown.path&&pathOf(shown.path)
    if(!row)return path&&fillPath()
    const field=fieldOf(row),culture=cultureOf(row),order=path?steps(path):found.includes(row)?found:rows,at=order.indexOf(row),seen=pictureOf(row),picture=make('div','sciLarge '+(seen?'on-'+seen.kind:'empty'),thingOf(row,'eager')),shot=picture.querySelector('img')
    picture.style.setProperty('--wall',wallFor(row))
    paint(detail,field).setAttribute('aria-label',title(row))
    const step=(to,icon,label)=>{
      const b=button('icon',()=>open(to),createElement(icon))
      b.disabled=!to
      b.title=label
      b.setAttribute('aria-label',label)
      return b
    }
    const filter=(name,change)=>button('sciTag',()=>{detail.close();change.field?enter(change.field):enterCulture(change.culture)},name)
    const credit=seen?.photo&&credits?.pictures[row[4].slice(8,-5)],shows=make('div','sciShows',picture)
    if(shot){
      shot.alt=title(row)
      enlargeable(shot)
    }
    // The card's picture is there at once, the large one follows. A small file keeps its own size.
    if(seen?.large)sharper(shot,seen.large)
    else if(credit?.[3]&&'fs'.includes(seen.kind))sharper(shot,'./science/large/'+row[4].slice(8,-5)+'.avif')
    if(credit)shows.append(make('p','sciCredit',t('Picture: ','Bild: '),outside('https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(credit[0].replaceAll(' ','_')),credit[0].replace(/\.\w+$/,'')),credit[1]?' · '+credit[1]:'',' · ',credits.licences[credit[2]][1]?outside(credits.licences[credit[2]][1],credits.licences[credit[2]][0]):t('Public domain','Gemeinfrei')))
    // The simplified drawing explains the machine that the picture shows.
    if(seen?.photo&&row[18])shows.append(enlargeable(Object.assign(make('img','sciDrawing'),{src:'./'+row[18],alt:t('Simplified drawing','Vereinfachte Zeichnung')})))
    const people=row[15].map(([en])=>en),same=rows.filter(other=>other!==row&&other[15].some(([en])=>people.includes(en)))
    const listed=(name,items)=>items.length?[make('h3','',name),make('ul','sciTies',items.map(item=>make('li','',item)))]:[]
    const tie=(node,year,name,reason)=>{node.append(make('small','',year),make('span','',make('b','',name),reason?make('span','',reason):null));return node}
    const own=([year,name])=>rows.find(other=>other[0]===year&&other[1]===name),themes=areas.filter(({id})=>row[19].includes(id)&&!'AUMn9'.includes(id))
    const how=measured?.[key(row)],tried=deskOf(row)
    detail.replaceChildren(
      make('div','sciBar',step(order[at-1],ChevronLeft,t('Earlier entry','Früherer Eintrag')),step(order[at+1],ChevronRight,t('Later entry','Späterer Eintrag')),make('span','',`${at+1} / ${order.length}`),path?button('sciWay',()=>openPath(path[0]),createElement(Route),make('span','',t(path[2],path[3]))):make('span','sciField',createElement(field.icon),of(field.name)),closing()),
      make('div','sciBody'+(tried?' withDesk':''),shows,make('div','sciText',
        make('p','sciWhen',when(row)+' · '+t(row[9],row[10])),
        make('h2','',title(row)),
        people.length?make('p','sciPeople',row[15].map(of).join(', ')):null,
        make('p','sciTold',t(row[11],row[12])),
        how?foundOut(how):null),
        tried,make('div','sciText sciRest',
        followed?.[key(row)]?make('div','sciFollowed',make('h3','',t('What followed','Was daraus wurde')),make('p','',of(followed[key(row)]))):null,
        make('p','sciTags',filter(of(field.name),{field:field.id}),filter(of(culture.name),{culture:culture.id})),
        link('sciOpen',event(row[0],row[1]),createElement(MapIcon),t('Show on the map','Auf der Karte zeigen')),
        listed(t('Connected with','Verbunden mit'),row[16].map(([year,en,de,why,warum,here])=>{
          const other=here&&own([year,en])
          return tie(other?button('',()=>open(other)):link('',event(year,en)),yearName(year,true,language==='de'),t(en,de),t(why,warum))
        })),
        listed(people.length===1?t('More by '+row[15][0][0],'Mehr von '+row[15][0][1]):t('More by the same people','Mehr von denselben Menschen'),same.map(other=>tie(button('',()=>open(other)),when(other),title(other)))),
        listed(t('On these paths','Auf diesen Pfaden'),paths.filter(other=>other!==path&&steps(other).includes(row)).map(other=>tie(button('',()=>openPath(other[0])),t(`${other[6].length} steps`,`${other[6].length} Stationen`),t(other[2],other[3])))),
        themes.length?[make('h3','',t('Part of these themes','Teil dieser Themen')),make('p','sciMore',themes.map(({id,name})=>link('','#history?area='+encodeURIComponent(id),of(name))))]:null,
        make('p','sciSource',t('Source: ','Quelle: '),outside(row[13],(row[14]||new URL(row[13]).hostname.replace(/^www\./,''))+' ↗︎')))))
  }
  // The event comes late, when another entry may be open already.
  detail.addEventListener('close',()=>{if(detail.open)return;clearDesk();Object.assign(shown,{entry:null,path:''});draw();if(el.open)tell()})
  detail.addEventListener('click',e=>{if(e.target===detail)detail.close()})
  detail.addEventListener('keydown',e=>{
    const side={ArrowLeft:0,ArrowRight:1}[e.key]
    // Sliders and models in space use the same keys.
    if(side===undefined||e.target.closest('.labBench'))return
    e.preventDefault()
    if(shown.entry)detail.querySelectorAll('.sciBar button')[side].click()
  })

  function render(){
    heading.textContent=t('Science and discoveries','Wissenschaft und Entdeckungen')
    el.setAttribute('aria-label',heading.textContent)
    back.title=t('Back','Zurück')
    back.setAttribute('aria-label',back.title)
    const years=rows.map(([year])=>year),greek=rows.filter(row=>row[3]==='greek'||row[3]==='roman').length
    const hero=make('div','sciHero',make('div','',make('div','',make('small','',`${yearName(years[0],false,language==='de')} – ${years.at(-1)}`),make('h2','',heading.textContent),
      make('p','',t(`How people learned what the world is made of: ${rows.length} discoveries and inventions from nine fields, with pictures and sources. ${greek} of them were made by Greeks and Romans. Every entry also stands on the map.`,`Wie Menschen lernten, woraus die Welt besteht: ${rows.length} Entdeckungen und Erfindungen aus neun Gebieten, mit Bildern und Quellen. ${greek} davon gelangen Griechen und Römern. Jeder Eintrag steht auch auf der Karte.`)),
      make('p','sciWays',link('',links.history+'?area=ś',createElement(MapIcon),t('On the map','Auf der Karte')),link('',links.civilisations,createElement(ArrowRight),t('Civilisations compared','Kulturen im Vergleich')))),
      make('div','sciWall',['Dürer draws a rhinoceros he never saw','Antikythera mechanism','The largest flower in the world','Copernicus places the Sun at the centre','Butterflies in disguise','The first picture of a black hole'].map(name=>rows.find(row=>row[1]===name)).filter(Boolean).map(row=>{
        const b=button('',()=>open(row),image(row,''))
        b.title=title(row)
        b.setAttribute('aria-label',title(row))
        return b
      }))))
    const chips=make('div','sciFields',[{id:'',name:['Entrance','Eingang']},...halls].map(field=>{
      const {id,name,icon}=field
      const b=button('',()=>enter(id),createElement(icon||DoorOpen),of(name))
      b.dataset.id=id
      return icon?paint(b,field):b
    }))
    const select=make('select','',new Option(t('All cultures','Alle Kulturen'),''),cultures.map(({id,name})=>new Option(`${of(name)} (${rows.filter(row=>row[3]===id).length})`,id)))
    select.setAttribute('aria-label',t('Culture','Kultur'))
    select.onchange=()=>shown.field||shown.words.trim()?choose({culture:select.value}):enterCulture(select.value)
    const search=Object.assign(make('input'),{type:'search',value:shown.words,placeholder:t('Search for a name, thing or place','Nach Name, Sache oder Ort suchen'),oninput:()=>choose({words:search.value})})
    search.setAttribute('aria-label',search.placeholder)
    const count=make('span','sciCount')
    count.setAttribute('aria-live','polite')
    bar=make('div','sciFilters',make('div','',chips,make('div','sciTools',select,search,count,sizeSlider(page,'.sciTry,.sciStand,.sciBenchCard,.exhibit,.sciBoard,.sciGate'))))
    chart=make('div','sciChart')
    results=make('div','sciResults')
    room=make('div','sciRoom')
    standing?.hall?.dispose()
    standing=null
    greeting?.dispose()
    greeting=welcome(()=>detail.open||!el.open,openExhibit)
    nav=museumNav('science')
    entry=make('div')
    onwards=make('div')
    page.replaceChildren(nav,hero,entry,bar,doors(rows,paint,enter),gates(rows,enterCulture),greeting.el,starDoor(enterSky),workshop(paint,enterWorkshop),laboratory(paint,openLab),room,
      make('section','sciPaths',make('h2','',t('Paths through the discoveries','Pfade durch die Entdeckungen')),make('p','',t('Ten stories, each told step by step.','Zehn Geschichten, jede Schritt für Schritt erzählt.')),make('div','',paths.map(pathCard))),
      time=make('section','sciTime',make('h2','',t('Every entry in time','Alle Einträge in der Zeit')),make('p','',t('Each dot is an entry. Periods with many entries take more room.','Jeder Punkt ist ein Eintrag. Zeiten mit vielen Einträgen bekommen mehr Platz.')),chart),results,onwards,
      make('section','sciNotes',make('h2','',t('About this page','Zu dieser Seite')),
        make('p','',t('The experiments are simplified models. They show the idea and leave out much, such as friction and measuring errors. Values marked “then” are given in today’s units.','Die Experimente sind vereinfachte Modelle. Sie zeigen den Gedanken und lassen vieles weg, etwa Reibung und Messfehler. Werte unter „Damals“ stehen in heutigen Einheiten.')),
        make('p','',t('Early years are often estimates, marked with “c.”. Portraits of ancient and medieval people were made much later and show what artists imagined. The culture stands for the language and world in which someone worked, not for a modern nation.','Frühe Jahre sind oft geschätzt und mit „um“ gekennzeichnet. Bildnisse von Menschen aus Antike und Mittelalter entstanden viel später und zeigen, was Künstler sich vorstellten. Die Kultur steht für die Sprache und Welt, in der jemand arbeitete, nicht für eine heutige Nation.')),
        make('p','',t('Every entry names its source. The pictures come from Wikimedia Commons, each with its author and licence, and the simplified drawings from Orbiseum.','Jeder Eintrag nennt seine Quelle. Die Bilder stammen von Wikimedia Commons, jeweils mit Urheber und Lizenz, die vereinfachten Zeichnungen von Orbiseum.'))))
    refresh()
    fill()
  }
  new ResizeObserver(draw).observe(page)
  onLanguage(()=>{if(!rows)return;render();if(shown.star)openSky(shown.star,false);if(shown.bench)openWorkshop(shown.bench,{try:shown.try,setup:shown.setup})})
  // Links lead away from a place that the back button shows again.
  el.place=()=>{
    const was={...shown,open:new Set(shown.open)}
    return ()=>{
      if(!rows)return
      closeWorkshop()
      Object.assign(shown,was,{entry:null,path:'',bench:'',star:''})
      if(detail.open)detail.close()
      render()
      if(was.bench)openWorkshop(was.bench,{try:was.try,setup:was.setup})
      if(was.star)openSky(was.star)
      shown.path=was.path
      if(was.entry)open(was.entry)
      else if(was.path)openPath(was.path)
      else if(!was.bench&&!was.star)tell()
    }
  }
  el.start=async address=>{
    if(!rows)({rows,paths}=await load('science'))
    const {field,culture,entry,path}=filtersOf(address,rows,paths),asked=new URLSearchParams(address.split('?')[1]),bench=benches.find(({id})=>id===asked.get('bench'))
    if(detail.open)detail.close()
    closeWorkshop()
    Object.assign(shown,{field,culture,words:'',entry:null,path:'',wing:!!culture||asked.has('cultures'),all:false})
    render()
    if(!el.open)el.showModal()
    if(bench)openWorkshop(bench.id,{try:asked.get('try')||'',setup:asked.get('setup')||''})
    else if(asked.has('astronomers')||asked.get('astronomer'))openSky(asked.get('astronomer')||'all')
    draw()
    page.scrollTo({top:0,behavior:'instant'})
    shown.path=path
    if(entry)open(entry,/[?&]lab=/.test(address))
    else if(path)openPath(path)
  }
  closeButton({name:'science',view:el,watch:[lab,sky],area:()=>lab.hidden?sky:lab,open:()=>shown.bench?'bench':shown.star==='all'?'astronomers':shown.star&&'astronomer',
    close(){if(shown.star&&shown.star!=='all')return openSky();closeWorkshop();refresh();tell()}})
  return el
}
