import {createElement,ArrowLeft,ArrowRight,Anvil,Bomb,Calculator,CircleDot,Coins,Droplets,ExternalLink,Globe,Hammer,HeartPulse,Landmark,Map as MapIcon,MoonStar,Newspaper,Pause,PenLine,Play,Ship,Wheat,X} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {readingTime} from './readingTime.js'
import {coasts,techMap} from './techMap.js'
import {steps,yearName} from './civilisationYears.js'
import {leaving} from './trail.js'
import {onEscape} from './closeDetail.js'
import {links} from './links.js'
import {fetch} from './files.js'
import './civilisations.css'

// The comparison of civilisations: a table of who knew what since when, the way of each technology around the world, and
// a card for every civilisation. It shows no scores and no order of rank. scripts/civilisations.py builds the data.
const symbols={Anvil,Bomb,Calculator,CircleDot,Coins,Droplets,Hammer,HeartPulse,Landmark,MoonStar,Newspaper,PenLine,Ship,Wheat}
const t=(en,de)=>language==='de'?de:en,of=pair=>t(...pair)
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  if(name)el.className=name
  el.append(...parts.flat().filter(x=>x||x===0))
  return el
}
const button=(name,action,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:action})
const link=(name,href,...parts)=>Object.assign(make('a',name,...parts),{href})
const eventLink=([key,...names])=>link('','#history?event='+encodeURIComponent(key),make('span','',of(names)),createElement(ArrowRight))
// Names of these civilisations in the science section, once the app has it.
const cultures={greece:'greek',rome:'roman',egypt:'egyptian',mesopotamia:'mesopotamian',persia:'persian',india:'indian',china:'chinese',caliphates:'islamic',maya:'maya',europe:'european',andes:'american',mexico:'american',kush:'african',westafrica:'african'}
const when=({year,exact})=>yearName(year,exact,language==='de')
export function createCivilisations(leave){
  const el=make('dialog')
  el.id='civilisations'
  const back=button('icon',()=>leave(),createElement(ArrowLeft)),title=make('h1'),header=make('header','',back,title,make('div','spacer')),page=make('div','civPage')
  back.dataset.back=''
  page.tabIndex=-1
  el.append(header,page)
  document.body.append(el)
  musicButton(header)
  languageButton(header)
  // What the page shows, which stays when the language changes: the step of the slider, the open cell, the technology
  // around the world and the place in its list.
  const shown={at:null,cell:null,tech:'writing',item:null,near:false}
  let data,land,years,timer=null,playing=null,drawMap=()=>{},label=()=>{},light=()=>{},openCell=()=>{},showTech=()=>{}
  const civ=id=>data.civs.find(c=>c.id===id),tech=id=>data.techs.find(x=>x.id===id),find=(c,x)=>data.cells.find(({civ,tech})=>civ===c&&tech===x)
  const nameOf=id=>civ(id)?of(civ(id).name):of(data.places[id].slice(2)),placeOf=id=>civ(id)?.at||data.places[id].slice(0,2)
  const list=names=>new Intl.ListFormat(language==='de'?'de':'en-GB').format(names)
  const smooth=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'
  const mark=origin=>{const i=make('i','mark '+origin);i.setAttribute('aria-hidden','true');return i}

  function halt(){
    clearTimeout(timer)
    playing=null
    label()
  }
  // Runs through steps; next() shows one and returns its text, or nothing at the end.
  function run(name,next){
    if(playing===name)return halt()
    halt()
    playing=name
    const step=()=>{
      const time=el.open?next():0
      if(!time)return halt()
      timer=setTimeout(step,time)
    }
    step()
    label()
  }
  const origin=cell=>{
    const from=list(cell.from.map(nameOf))
    return {
      own:t('Arose here, as far as we know','Entstand hier, soweit bekannt'),
      from:t('Came from ','Kam aus ')+from,
      mixed:from?t('Own steps on foundations from ','Eigene Schritte auf Grundlagen aus ')+from:t('Origin debated, or own steps on older foundations','Herkunft umstritten oder eigene Schritte auf älteren Grundlagen'),
      none:t('Did without it','Kam ohne aus'),
      known:t('Known here long before','Hier schon lange zuvor bekannt')
    }[cell.origin]
  }
  const sourceLink=cell=>{
    if(cell.source===undefined)return null
    const [name,href]=data.sources[cell.source]
    return Object.assign(link('civSource',href,name,createElement(ExternalLink)),{target:'_blank',rel:'noopener'})
  }
  const tell=cell=>cell.text?of(cell.text):t(`When this civilisation began, people in the region had long known it. See ${nameOf(cell.from[0])}.`,`Als diese Kultur begann, kannte man es in der Region schon lange. Siehe ${nameOf(cell.from[0])}.`)

  // Who knew what since when.
  function table(){
    const box=make('section','civTable'),frame=make('div','civFrame'),grid=make('table'),slider=make('input'),now=make('strong')
    box.id='civTable'
    const play=button('civPlay',()=>{
      if(playing!=='table'&&shown.at===null)shown.at=-1
      run('table',()=>{
        if(shown.at===null)return 0
        light(shown.at+1<years.length-1?shown.at+1:null)
        return 650
      })
    })
    const cells=[]
    slider.type='range';slider.min=0;slider.max=years.length-1;slider.step=1
    slider.setAttribute('aria-label',t('Year','Jahr'))
    slider.oninput=()=>{halt();light(+slider.value===years.length-1?null:+slider.value)}
    light=at=>{
      shown.at=at
      const step=at??years.length-1
      slider.value=step
      slider.style.setProperty('--pct',step/(years.length-1)*100+'%')
      now.textContent=at===null?t('All dates','Alle Daten'):yearName(years[step],true,language==='de')
      slider.setAttribute('aria-valuetext',now.textContent)
      for(const [cell,b] of cells)b.classList.toggle('later',at!==null&&(cell.origin==='none'||cell.year>years[step]))
    }
    const head=make('tr','',make('th','corner'),data.techs.map(x=>{
      const th=make('th','',button('',()=>{leaving();showTech(x.id);jump('civTech')},createElement(symbols[x.icon]),make('span','',of(x.name))))
      th.scope='col'
      return th
    }))
    const more=make('tr','civMore'),room=make('td')
    room.colSpan=data.techs.length+1
    more.append(room)
    const rows=data.civs.map(c=>{
      const th=make('th','',button('',()=>jump('civ-'+c.id),of(c.name)))
      th.scope='row'
      const row=make('tr','',th,data.techs.map(x=>{
        const cell=find(c.id,x.id),td=make('td')
        if(!cell)return td
        const text=cell.origin==='none'?t('without','ohne'):cell.origin==='known'?t('known','bekannt'):cell.year<0?-cell.year+t(' BCE',' v. Chr.'):cell.year<100?cell.year+t(' CE',' n. Chr.'):String(cell.year)
        const b=button(cell.origin,()=>{halt();openCell(shown.cell===cell?null:cell)},mark(cell.origin),make('span','',text))
        b.setAttribute('aria-label',`${of(c.name)}, ${of(x.name)}: ${text}. ${origin(cell)}`)
        b.setAttribute('aria-expanded','false')
        cells.push([cell,b])
        td.append(b)
        return td
      }))
      row.id='row-'+c.id
      return row
    })
    openCell=(cell,move=false)=>{
      shown.cell=cell
      for(const [other,b] of cells)b.setAttribute('aria-expanded',String(other===cell))
      if(!cell)return more.remove()
      const whole=civ(cell.civ),subject=tech(cell.tech),close=button('icon',()=>{openCell(null);cells.find(([c])=>c===cell)[1].focus()},createElement(X))
      close.title=t('Close','Schließen')
      close.setAttribute('aria-label',close.title)
      room.replaceChildren(make('div','civStory',make('div','',
        make('h3','',of(subject.name)+' · '+of(whole.name)),
        make('p','civOrigin',mark(cell.origin),cell.origin==='none'||cell.origin==='known'?'':make('b','',when(cell)),origin(cell)),
        make('p','',tell(cell)),
        make('div','civLinks',cell.event&&eventLink(cell.event),button('',()=>{leaving();showTech(cell.tech);jump('civTech')},make('span','',t(`${of(subject.name)} around the world`,`${of(subject.name)} weltweit`)),createElement(ArrowRight)),sourceLink(cell))),close))
      grid.querySelector('#row-'+cell.civ).after(more)
      if(!move)return
      const row=grid.querySelector('#row-'+cell.civ),place=cells.find(([c])=>c===cell)[1],over=(part,whole)=>part.getBoundingClientRect().top-whole.getBoundingClientRect().top
      // A narrow page scrolls the table in its frame.
      if(getComputedStyle(frame).overflowY==='auto'){
        page.scrollTo({top:over(frame,page)+page.scrollTop-60,behavior:'instant'})
        frame.scrollTo({top:over(row,frame)+frame.scrollTop-90,left:place.parentElement.offsetLeft-frame.clientWidth/2,behavior:'instant'})
      }else page.scrollTo({top:over(row,page)+page.scrollTop-160,behavior:'instant'})
    }
    grid.append(make('thead','',head),make('tbody','',rows))
    frame.append(grid)
    const width=new ResizeObserver(()=>frame.style.setProperty('--room',frame.clientWidth+'px'))
    width.observe(frame)
    const key=make('ul','civKey',[['own','Arose here','Hier entstanden'],['mixed','Debated, or own steps on older foundations','Umstritten oder eigene Schritte auf älteren Grundlagen'],['from','Came from elsewhere','Von anderswo übernommen'],['known','Known in the region long before','In der Region schon lange bekannt'],['none','Did without it','Kam ohne aus']].map(([id,...names])=>make('li','',mark(id),t(...names))))
    box.append(make('h2','',t('Side by side','Nebeneinander')),make('p','civLead',t('Each date is the first that we can prove, most of them rounded. A new find can move it. Tap a date for the story behind it. An empty field only means that we have no sure date with a source.','Jedes Datum ist das erste, das sich belegen lässt, meist gerundet. Ein neuer Fund kann es verschieben. Tippen Sie auf ein Datum, um mehr zu erfahren. Ein leeres Feld heißt nur, dass uns ein sicheres Datum mit Quelle fehlt.')),
      key,make('div','civControls',play,slider,now),frame)
    const old=label
    label=()=>{
      old()
      play.replaceChildren(createElement(playing==='table'?Pause:Play))
      play.title=playing==='table'?t('Pause','Pause'):t('Play through time','Zeit ablaufen lassen')
      play.setAttribute('aria-label',play.title)
    }
    return box
  }

  // One technology on the map of the world.
  function around(){
    const box=make('section','civTech'),chips=make('div','civChips'),about=make('p','civLead'),canvas=make('canvas'),events=make('ol','civSteps')
    box.id='civTech'
    canvas.setAttribute('role','img')
    let spots=[],items=[]
    const play=button('civPlay',()=>{
      if(playing!=='tech'&&(shown.item===null||shown.item===items.length-1))shown.item=-1
      run('tech',()=>{
        if(shown.item+1>=items.length)return 0
        choose(shown.item+1)
        return readingTime(tell(items[shown.item]))
      })
    })
    drawMap=()=>{
      const at=shown.item
      spots=techMap(canvas,land,items.map((cell,i)=>({at:placeOf(cell.civ),name:nameOf(cell.civ),origin:cell.origin,from:cell.from.map(placeOf),lit:at===null||i<=at,chosen:i===at})),shown.near)
    }
    function choose(i){
      shown.item=i
      ;[...events.children].forEach((item,n)=>{
        const on=n===i
        item.classList.toggle('open',on)
        item.firstChild.setAttribute('aria-expanded',String(on))
        item.lastChild.hidden=!on
        // The list scrolls by itself, the page stays.
        if(on)events.scrollTo({top:item.offsetTop-events.offsetTop-60,behavior:smooth()})
      })
      drawMap()
    }
    showTech=(id,item=null)=>{
      halt()
      shown.tech=id
      const x=tech(id)
      for(const chip of chips.children){
        const on=chip.dataset.tech===id
        chip.setAttribute('aria-pressed',String(on))
        if(on)chips.scrollTo({left:chip.offsetLeft-chips.offsetLeft-40,behavior:'instant'})
      }
      items=data.cells.filter(c=>c.tech===id&&c.origin!=='none'&&c.origin!=='known').sort((a,b)=>a.year-b.year)
      const without=data.cells.filter(c=>c.tech===id&&c.origin==='none')
      about.textContent=of(x.text)
      canvas.setAttribute('aria-label',t('Map of the world: ','Weltkarte: ')+of(x.name))
      events.replaceChildren(...items.map((cell,i)=>make('li','',button('',()=>{halt();choose(shown.item===i?null:i)},make('small','',when(cell)),mark(cell.origin),make('strong','',nameOf(cell.civ))),
        make('div','',make('p','civOrigin',origin(cell)),make('p','',tell(cell)),make('div','civLinks',cell.event&&eventLink(cell.event),sourceLink(cell))))))
      box.querySelector('.civWithout').textContent=without.length?t('Did without it: ','Kamen ohne aus: ')+list(without.map(c=>nameOf(c.civ)))+'.':''
      choose(item)
      events.scrollTop=0
    }
    chips.append(...data.techs.map(x=>{
      const b=button('',()=>{leaving();showTech(x.id)},createElement(symbols[x.icon]),of(x.name))
      b.dataset.tech=x.id
      return b
    }))
    chips.setAttribute('role','group')
    chips.setAttribute('aria-label',t('Technology','Technologie'))
    const frames=make('div','civFrames',[[false,Globe,'World','Welt'],[true,MapIcon,'Near East','Naher Osten']].map(([near,icon,...name])=>{
      const b=button('',()=>{
        shown.near=near
        for(const other of frames.children)other.setAttribute('aria-pressed',String(other===b))
        drawMap()
      },createElement(icon),t(...name))
      b.setAttribute('aria-pressed',String(near===shown.near))
      return b
    }))
    frames.setAttribute('role','group')
    frames.setAttribute('aria-label',t('Part of the world','Ausschnitt'))
    canvas.onclick=e=>{
      const far=spots.map(([x,y])=>Math.hypot(x-e.offsetX,y-e.offsetY)),near=Math.min(...far)
      if(near>24)return
      halt()
      choose(far.indexOf(near))
    }
    box.append(make('h2','',t('One technology around the world','Eine Technologie rund um die Welt')),chips,about,
      make('div','civCourse',make('div','civPicture',canvas,frames,play,make('ul','civKey',[['own','Arose here','Hier entstanden'],['mixed','Debated or mixed','Umstritten oder gemischt'],['from','Came along the arrow','Kam auf dem Weg des Pfeils']].map(([id,...names])=>make('li','',mark(id),t(...names))))),events),make('p','civWithout'),link('civMap','#history?area=ń',createElement(MapIcon),t('All ways on the history map','Alle Wege auf der Geschichtskarte')))
    const old=label
    label=()=>{
      old()
      play.replaceChildren(createElement(playing==='tech'?Pause:Play))
      play.title=playing==='tech'?t('Pause','Pause'):t('Follow it step by step','Schritt für Schritt verfolgen')
      play.setAttribute('aria-label',play.title)
    }
    return box
  }

  function cards(){
    const box=make('section','civCards')
    box.id='civCards'
    const from=-8000,to=1900,at=year=>Math.max(0,(year-from)/(to-from)*100)
    box.append(make('h2','',t('The civilisations','Die Kulturen')),make('p','civLead',t('From the Near East by way of Africa and Europe to Asia, the Americas and the Pacific. The bar shows their time between 8000 BCE and today.','Vom Nahen Osten über Afrika und Europa nach Asien, Amerika und in den Pazifik. Der Balken zeigt ihre Zeit zwischen 8000 v. Chr. und heute.')),
      make('ul','',data.civs.map(c=>{
        const [start,end]=c.span,bar=make('span','civSpan',make('i'))
        bar.firstChild.style.cssText=`left:${at(start)}%;width:${Math.max(1.5,at(end)-at(start))}%`
        bar.setAttribute('aria-hidden','true')
        const item=make('li','',make('small','',`${yearName(start,true,language==='de')} – ${yearName(end,true,language==='de')}`),make('h3','',of(c.name)),bar,make('p','',of(c.text)),
          [['own',t('Arose here: ','Hier entstanden: ')],['mixed',t('Own steps on older foundations: ','Eigene Schritte auf älteren Grundlagen: ')]].map(([origin,words])=>{
            const own=data.cells.filter(cell=>cell.civ===c.id&&cell.origin===origin)
            return own.length?make('p','civOwn',make('b','',words),own.flatMap((cell,i)=>[i?', ':'',button('',()=>{leaving();openCell(cell,true)},of(tech(cell.tech).name))])):null
          }),
          c.inventions.length?make('div','civInventions',make('b','',t('Inventions','Erfindungen')),c.inventions.slice(0,4).map(eventLink)):null,
          links.science&&cultures[c.id]?link('civMap',links.science+'?culture='+cultures[c.id],createElement(ArrowRight),t('Science and discoveries','Wissenschaft und Entdeckungen')):null,
          link('civMap','#history?area='+c.area,createElement(MapIcon),t('Map and events','Karte und Ereignisse')))
        item.id='civ-'+c.id
        return item
      })))
    return box
  }
  function notes(){
    const box=make('section','civNotes')
    box.id='civNotes'
    box.append(make('h2','',t('How to read this page','So lesen Sie diese Seite')),
      make('p','',t('The page does not rank anyone. People solved the tasks that their land set them: the Inca built roads for llamas and runners, not for carts, and Polynesians crossed an ocean without metal. What counts as the beginning is also a choice: a single early find, or the time when something became common.','Die Seite stellt keine Rangfolge auf. Menschen lösten die Aufgaben, die ihr Land ihnen stellte: Die Inka bauten Straßen für Lamas und Läufer, nicht für Wagen, und Polynesier überquerten einen Ozean ohne Metall. Auch was als Anfang gilt, ist eine Entscheidung: ein einzelner früher Fund oder die Zeit, in der etwas üblich wurde.')),
      make('p','',t('An arrow links two of the regions on this page. The real way often led through many hands, and the point of a civilisation stands for a large area.','Ein Pfeil verbindet zwei Regionen dieser Seite. Der wirkliche Weg führte oft durch viele Hände, und der Punkt einer Kultur steht für ein großes Gebiet.')),
      make('details','',make('summary','',t(`All ${data.sources.length} sources`,`Alle ${data.sources.length} Quellen`)),make('ul','',[...data.sources].sort((a,b)=>a[0].localeCompare(b[0])).map(([name,href])=>make('li','',Object.assign(link('',href,name),{target:'_blank',rel:'noopener'}))))))
    return box
  }
  const jump=(id,behavior=smooth())=>{
    const target=page.querySelector('#'+id)
    if(!target)return
    page.scrollTo({top:target.getBoundingClientRect().top-page.getBoundingClientRect().top+page.scrollTop-page.querySelector('.civNav').offsetHeight-(target.matches('li')?14:0),behavior})
    target.classList.add('found')
    setTimeout(()=>target.classList.remove('found'),2500)
  }
  function render(){
    halt()
    label=()=>{}
    title.textContent=t('Civilisations and their technology','Kulturen und ihre Technik')
    el.setAttribute('aria-label',title.textContent)
    back.title=t('Back','Zurück')
    back.setAttribute('aria-label',back.title)
    const nav=make('nav','civNav',make('div','',[['civTable','Side by side','Nebeneinander'],['civTech','One technology','Eine Technologie'],['civCards','The civilisations','Die Kulturen'],['civNotes','Sources','Quellen']].map(([id,...name])=>button('',()=>jump(id),t(...name)))))
    nav.setAttribute('aria-label',t('On this page','Auf dieser Seite'))
    page.replaceChildren(make('div','civHero',make('div','',make('h2','',title.textContent),
      make('p','',t(`Who could write, sail, cast iron or count with zero, and since when? ${data.civs.length} civilisations side by side, from the first farmers to the printing press: what arose on the spot, what travelled, and which way it went.`,`Wer konnte schreiben, segeln, Eisen gießen oder mit der Null rechnen, und seit wann? ${data.civs.length} Kulturen nebeneinander, von den ersten Bauern bis zum Buchdruck: was vor Ort entstand, was wanderte und auf welchem Weg.`)),
      make('p','civOthers',link('','#history?inventions',t('All inventions on the globe','Alle Erfindungen auf dem Globus'),createElement(ArrowRight))))),nav,table(),around(),cards(),notes())
    label()
    light(shown.at)
    const {cell,item}=shown
    if(cell)openCell(cell)
    showTech(shown.tech,item)
  }
  const watch=new ResizeObserver(()=>drawMap())
  watch.observe(page)
  // Escape closes the open field of the table before the view.
  onEscape(el,()=>{if(!shown.cell)return false;openCell(null);return true})
  el.addEventListener('close',halt)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()})
  onLanguage(()=>{if(data)render()})
  // What the back button shows again.
  el.place=()=>{
    const was={...shown}
    return ()=>{Object.assign(shown,was);render()}
  }
  el.start=async address=>{
    if(!data){
      const response=await fetch('./civilisations/overview.json',{cache:'no-cache'})
      if(!response.ok)throw Error(t('Could not load the comparison','Vergleich nicht verfügbar'))
      data=await response.json()
      land=coasts(data.land)
      years=steps(data.cells)
      render()
    }
    if(!el.open)el.showModal()
    drawMap()
    light(null)
    const query=new URLSearchParams(address.split('?')[1]),c=civ(query.get('civ')),x=tech(query.get('tech')),cell=c&&x&&find(c.id,x.id)
    if(cell)return openCell(cell,true)
    if(x)showTech(x.id)
    if(x||c)jump(x?'civTech':'civ-'+c.id,'instant')
    else page.scrollTo({top:0,behavior:'instant'})
  }
  return el
}
