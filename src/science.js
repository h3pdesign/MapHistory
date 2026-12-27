import {createElement,ArrowLeft,ArrowRight,ChevronLeft,ChevronRight,Lightbulb,Map as MapIcon,X} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {links} from './links.js'
import {areas} from './maps.js'
import {yearName} from './civilisationYears.js'
import {cultures,fields,filtersOf,matching,periods,placeOf} from './scienceData.js'
import {fetch} from './files.js'
import {sharper} from './sharper.js'
import './science.css'

// Science and discoveries: a timeline with a row for each field, cards with pictures, and a page for each entry.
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
const event=(year,name)=>links.history+'?event='+encodeURIComponent(year+' '+name)
// Cards that a period shows before the rest is asked for.
const FIRST=12

export function createScience(leave){
  const el=make('dialog')
  el.id='science'
  const back=button('icon',()=>leave(),createElement(ArrowLeft)),heading=make('h1'),header=make('header','',back,heading,make('div','spacer')),page=make('div','sciPage')
  back.dataset.back=''
  page.tabIndex=-1
  const detail=make('dialog','sciEntry')
  detail.tabIndex=-1
  el.append(header,page,detail)
  document.body.append(el)
  musicButton(header)
  languageButton(header)
  // What the page shows, which stays when the language changes.
  const shown={field:'',culture:'',words:'',entry:null,open:new Set}
  let rows,credits,chart,results,bar,found=[]

  const image=(row,name)=>{
    const source=row[4]||row[18],box=make('span',name+(row[4]?'':row[18]?' drawn':' empty'))
    if(source)box.append(Object.assign(make('img'),{src:'./'+source,alt:'',loading:'lazy',decoding:'async'}))
    else box.append(createElement(fieldOf(row).icon))
    return box
  }
  function tell(){
    const query=new URLSearchParams
    if(shown.field)query.set('field',shown.field)
    if(shown.culture)query.set('culture',shown.culture)
    if(shown.entry)query.set('entry',key(shown.entry))
    el.dispatchEvent(new CustomEvent('sciencechange',{detail:String(query)}))
  }
  function choose(change){
    Object.assign(shown,change)
    refresh()
    tell()
  }

  // The timeline. Dots of one field that would touch are set off up and down.
  function paint(){
    if(!chart?.isConnected||!chart.clientWidth)return
    const wide=chart.clientWidth>=720,left=wide?118:34,right=10,lane=wide?32:26,top=24,width=chart.clientWidth,height=top+lane*fields.length+6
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
      picture.append(svg('line',{x1:left,x2:width-right,y1:y,y2:y,class:'lane'}))
      if(wide)picture.append(svg('text',{x:0,y:y+4,class:'name'+(shown.field&&shown.field!==field.id?' off':'')},of(field.name)))
      else{
        const sign=createElement(field.icon)
        for(const [name,value] of Object.entries({x:6,y:y-8,width:16,height:16,style:'color:'+field.colour}))sign.setAttribute(name,value)
        picture.append(sign)
      }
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

  function card(row){
    const field=fieldOf(row),box=button('sciCard',()=>open(row),image(row,'sciPicture'),
      make('span','sciWhen',createElement(field.icon),when(row)),make('strong','',title(row)),make('span','sciWho',row[15].length?row[15].map(of).join(', '):t(row[9],row[10])))
    box.style.setProperty('--tone',field.colour)
    return make('li','',box)
  }
  function about(){
    const field=fields.find(({id})=>id===shown.field),culture=cultures.find(({id})=>id===shown.culture),box=make('div','sciAbout')
    for(const item of [field,culture]){
      if(!item)continue
      const more=[...(item.links||[]).map(([href,...name])=>link('',href,of(name))),
        item.civ?link('','#civilisations?civ='+item.civ,t('Their technology compared with others','Ihre Technik im Vergleich mit anderen')):null,
        item===field?link('',links.inventions,t('Gallery of inventions','Galerie der Erfindungen')):null]
      box.append(make('div','',make('h2','',of(item.name)),item.text?make('p','',of(item.text)):null,make('p','sciMore',more)))
    }
    return box.childElementCount?box:''
  }
  function refresh(){
    found=matching(rows,shown)
    const plain=!shown.field&&!shown.culture&&!shown.words.trim()
    for(const chip of bar.querySelectorAll('.sciFields button'))chip.setAttribute('aria-pressed',String(chip.dataset.id===shown.field))
    bar.querySelector('select').value=shown.culture
    bar.querySelector('.sciCount').textContent=found.length===1?t('1 entry','1 Eintrag'):t(`${found.length} entries`,`${found.length} Einträge`)
    const parts=[about()]
    periods.forEach(([from,to,name,text],i)=>{
      const own=found.filter(([year])=>year>=from&&year<=to)
      if(!own.length)return
      const all=!plain||shown.open.has(i)||own.length<=FIRST+2,list=make('ul','sciCards',(all?own:own.slice(0,FIRST)).map(card))
      const section=make('section','sciPeriod',make('div','sciHead',make('h2','',of(name)),make('small','',`${yearName(from,true,language==='de')} – ${i<periods.length-1?yearName(to,true,language==='de'):t('today','heute')}`),make('p','',of(text))),list)
      if(!all){
        const rest=button('sciAll',()=>{
          shown.open.add(i)
          list.append(...own.slice(FIRST).map(card))
          list.children[FIRST].firstChild.focus()
          rest.remove()
        },t(`Show all ${own.length}`,`Alle ${own.length} zeigen`))
        section.append(rest)
      }
      parts.push(section)
    })
    if(!found.length)parts.push(make('p','sciNone',t('Nothing fits these filters. ','Zu diesen Filtern passt nichts. '),button('',()=>{bar.querySelector('input').value='';choose({field:'',culture:'',words:''})},t('Show everything','Alles zeigen'))))
    results.replaceChildren(...parts.filter(Boolean))
    paint()
  }

  // One entry with its picture, text, source and everything that belongs to it.
  function open(row){
    shown.entry=row
    fill()
    if(!detail.open)detail.showModal()
    detail.focus({preventScroll:true})
    detail.scrollTop=0
    paint()
    tell()
  }
  function fill(){
    const row=shown.entry
    if(!row)return
    const field=fieldOf(row),culture=cultureOf(row),order=found.includes(row)?found:rows,at=order.indexOf(row),picture=image(row,'sciLarge')
    detail.style.setProperty('--tone',field.colour)
    detail.setAttribute('aria-label',title(row))
    const step=(to,icon,label)=>{
      const b=button('icon',()=>open(to),createElement(icon))
      b.disabled=!to
      b.title=label
      b.setAttribute('aria-label',label)
      return b
    }
    const filter=(name,change)=>button('sciTag',()=>{detail.close();choose({field:'',culture:'',words:'',...change});bar.querySelector('input').value='';toResults()},name)
    const credit=row[4]&&credits.pictures[row[4].slice(8,-5)],shows=make('div','sciShows',picture)
    // The card's picture is there at once, the large one follows. A small file keeps its own size.
    if(credit?.[3])sharper(picture.firstChild,'./science/large/'+row[4].slice(8,-5)+'.avif')
    else if(credit)picture.classList.add('small')
    if(credit)shows.append(make('p','sciCredit',t('Picture: ','Bild: '),outside('https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(credit[0].replaceAll(' ','_')),credit[0].replace(/\.\w+$/,'')),credit[1]?' · '+credit[1]:'',' · ',credits.licences[credit[2]][1]?outside(credits.licences[credit[2]][1],credits.licences[credit[2]][0]):t('Public domain','Gemeinfrei')))
    // The simplified drawing explains the machine that the picture shows.
    if(row[4]&&row[18])shows.append(Object.assign(make('img','sciDrawing'),{src:'./'+row[18],alt:t('Simplified drawing','Vereinfachte Zeichnung')}))
    const people=row[15].map(([en])=>en),same=rows.filter(other=>other!==row&&other[15].some(([en])=>people.includes(en)))
    const listed=(name,items)=>items.length?[make('h3','',name),make('ul','sciTies',items.map(item=>make('li','',item)))]:[]
    const tie=(node,year,name,reason)=>{node.append(make('small','',year),make('span','',make('b','',name),reason?make('span','',reason):null));return node}
    const own=([year,name])=>rows.find(other=>other[0]===year&&other[1]===name),themes=areas.filter(({id})=>row[19].includes(id)&&!'AUMn9'.includes(id))
    detail.replaceChildren(
      make('div','sciBar',step(order[at-1],ChevronLeft,t('Earlier entry','Früherer Eintrag')),step(order[at+1],ChevronRight,t('Later entry','Späterer Eintrag')),make('span','',`${at+1} / ${order.length}`),Object.assign(button('icon',()=>detail.close(),createElement(X)),{title:t('Close','Schließen'),ariaLabel:t('Close','Schließen')})),
      make('div','sciBody',shows,make('div','sciText',
        make('p','sciWhen',createElement(field.icon),when(row)+' · '+t(row[9],row[10])),
        make('h2','',title(row)),
        people.length?make('p','sciPeople',row[15].map(of).join(', ')):null,
        make('p','sciTold',t(row[11],row[12])),
        make('p','sciTags',filter(of(field.name),{field:field.id}),filter(of(culture.name),{culture:culture.id})),
        link('sciOpen',event(row[0],row[1]),createElement(MapIcon),t('Show on the map','Auf der Karte zeigen')),
        listed(t('Connected with','Verbunden mit'),row[16].map(([year,en,de,why,warum,here])=>{
          const other=here&&own([year,en])
          return tie(other?button('',()=>open(other)):link('',event(year,en)),yearName(year,true,language==='de'),t(en,de),t(why,warum))
        })),
        listed(people.length===1?t('More by '+row[15][0][0],'Mehr von '+row[15][0][1]):t('More by the same people','Mehr von denselben Menschen'),same.map(other=>tie(button('',()=>open(other)),when(other),title(other)))),
        themes.length?[make('h3','',t('Part of these themes','Teil dieser Themen')),make('p','sciMore',themes.map(({id,name})=>link('','#history?area='+encodeURIComponent(id),of(name))))]:null,
        make('p','sciSource',t('Source: ','Quelle: '),outside(row[13],(row[14]||new URL(row[13]).hostname.replace(/^www\./,''))+' ↗︎')))))
  }
  // The event comes late, when another entry may be open already.
  detail.addEventListener('close',()=>{if(detail.open)return;shown.entry=null;paint();if(el.open)tell()})
  detail.addEventListener('click',e=>{if(e.target===detail)detail.close()})
  detail.addEventListener('keydown',e=>{
    const side={ArrowLeft:0,ArrowRight:1}[e.key]
    if(side===undefined)return
    e.preventDefault()
    detail.querySelectorAll('.sciBar button')[side].click()
  })

  const toResults=(behavior=matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth')=>page.scrollTo({top:results.offsetTop-bar.offsetHeight,behavior})
  function render(){
    heading.textContent=t('Science and discoveries','Wissenschaft und Entdeckungen')
    el.setAttribute('aria-label',heading.textContent)
    back.title=t('Back','Zurück')
    back.setAttribute('aria-label',back.title)
    const years=rows.map(([year])=>year),greek=rows.filter(row=>row[3]==='greek'||row[3]==='roman').length
    const hero=make('div','sciHero',make('div','',make('div','',make('small','',`${yearName(years[0],false,language==='de')} – ${years.at(-1)}`),make('h2','',heading.textContent),
      make('p','',t(`How people learned what the world is made of: ${rows.length} discoveries and inventions with pictures and sources, ${greek} of them by Greeks and Romans. Every entry also stands on the map.`,`Wie Menschen lernten, woraus die Welt besteht: ${rows.length} Entdeckungen und Erfindungen mit Bildern und Quellen, ${greek} davon von Griechen und Römern. Jeder Eintrag steht auch auf der Karte.`)),
      make('p','sciWays',link('',links.history+'?area=ś',createElement(MapIcon),t('On the map','Auf der Karte')),link('',links.inventions,createElement(Lightbulb),t('Gallery of inventions','Galerie der Erfindungen')),link('',links.civilisations,createElement(ArrowRight),t('Civilisations compared','Kulturen im Vergleich')))),
      make('div','sciWall',['Dürer draws a rhinoceros he never saw','Antikythera mechanism','The largest flower in the world','Copernicus places the Sun at the centre','Butterflies in disguise','The first picture of a black hole'].map(name=>rows.find(row=>row[1]===name)).filter(Boolean).map(row=>{
        const b=button('',()=>open(row),image(row,''))
        b.title=title(row)
        b.setAttribute('aria-label',title(row))
        return b
      }))))
    const chips=make('div','sciFields',[{id:'',name:['All fields','Alle Gebiete']},...fields].map(({id,name,icon,colour})=>{
      const b=button('',()=>choose({field:id}),icon?createElement(icon):null,of(name))
      b.dataset.id=id
      if(colour)b.style.setProperty('--tone',colour)
      return b
    }))
    const select=make('select','',new Option(t('All cultures','Alle Kulturen'),''),cultures.map(({id,name})=>new Option(`${of(name)} (${rows.filter(row=>row[3]===id).length})`,id)))
    select.setAttribute('aria-label',t('Culture','Kultur'))
    select.onchange=()=>choose({culture:select.value})
    const search=Object.assign(make('input'),{type:'search',value:shown.words,placeholder:t('Search for a name, thing or place','Nach Name, Sache oder Ort suchen'),oninput:()=>choose({words:search.value})})
    search.setAttribute('aria-label',search.placeholder)
    const count=make('span','sciCount')
    count.setAttribute('aria-live','polite')
    bar=make('div','sciFilters',make('div','',chips,make('div','sciTools',select,search,count)))
    chart=make('div','sciChart')
    results=make('div','sciResults')
    page.replaceChildren(hero,make('section','sciTime',make('h2','',t('Every entry in time','Alle Einträge in der Zeit')),make('p','',t('Each dot is an entry. Periods with many entries take more room.','Jeder Punkt ist ein Eintrag. Zeiten mit vielen Einträgen bekommen mehr Platz.')),chart),bar,results,
      make('section','sciNotes',make('h2','',t('About this page','Zu dieser Seite')),
        make('p','',t('Early years are often estimates, marked with “c.”. Portraits of ancient and medieval people were made much later and show what artists imagined. The culture stands for the language and world in which someone worked, not for a modern nation.','Frühe Jahre sind oft geschätzt und mit „um“ gekennzeichnet. Bildnisse von Menschen aus Antike und Mittelalter entstanden viel später und zeigen, was Künstler sich vorstellten. Die Kultur steht für die Sprache und Welt, in der jemand arbeitete, nicht für eine heutige Nation.')),
        make('p','',t('Every entry names its source. The pictures come from Wikimedia Commons, each with its author and licence, and the simplified drawings from MapHistory.','Jeder Eintrag nennt seine Quelle. Die Bilder stammen von Wikimedia Commons, jeweils mit Urheber und Lizenz, die vereinfachten Zeichnungen von MapHistory.'))))
    refresh()
    fill()
  }
  new ResizeObserver(paint).observe(page)
  onLanguage(()=>{if(rows)render()})
  // Links lead away from a place that the back button shows again.
  el.place=()=>{
    const was={...shown,open:new Set(shown.open)}
    return ()=>{
      if(!rows)return
      Object.assign(shown,was,{entry:null})
      render()
      if(was.entry)open(was.entry)
      else tell()
    }
  }
  el.start=async address=>{
    if(!rows){
      const [data,pictures]=await Promise.all(['science','pictures'].map(async name=>{
        const response=await fetch(`./science/${name}.json`,{cache:'no-cache'})
        if(!response.ok)throw Error(t('Could not load the discoveries','Entdeckungen nicht verfügbar'))
        return response.json()
      }))
      rows=data.rows
      credits=pictures
    }
    const {field,culture,entry}=filtersOf(address,rows)
    if(detail.open)detail.close()
    Object.assign(shown,{field,culture,words:'',entry:null})
    render()
    if(!el.open)el.showModal()
    paint()
    page.scrollTo({top:0,behavior:'instant'})
    if(field||culture)toResults('instant')
    if(entry)open(entry)
  }
  return el
}
