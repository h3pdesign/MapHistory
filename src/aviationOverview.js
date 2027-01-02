import {createElement,ChevronLeft,ChevronRight,LayoutGrid,MapPin,Rotate3d,X} from 'lucide'
import {language} from './i18n.js'
import {sureMark} from './certainty.js'
import {personPage} from './personPage.js'
import {fullScreenButton,leaveFullScreen} from './fullScreen.js'
import {backButton,goBack,leaving} from './trail.js'
import {detailPage} from './closeDetail.js'
import {portrait} from './explorers.js'
import {nameOf,views} from './aviationMap.js'
import {craft,craftBy,craftOf,craftPicture,crewOf,firmOf,firms,people,personOf} from './aviationData.js'
import './ordersOverview.css'
import './raidsOverview.css'
import './aviationOverview.css'

// The aircraft from Lilienthal to the clippers as models, the pioneers, the makers and the first airlines, with a page for each.
const t=(en,de)=>language==='de'?de:en
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  if(name)el.className=name
  el.append(...parts.filter(part=>part||part===0))
  return el
}
const press=(name,run,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:run})
const link=(text,href)=>Object.assign(make('a','',text+' ↗︎'),{href,target:'_blank',rel:'noopener'})
const number=n=>n.toLocaleString(language==='de'?'de':'en'),metres=n=>number(n)+' m'
const groups=[['P','Pioneers and experiments','Pioniere und Versuche'],['R','Record flights','Rekordflüge'],['L','Airliners on wheels','Verkehrsflugzeuge auf Rädern'],['S','Flying boats','Flugboote']]
const eventLink=event=>'#history?event='+encodeURIComponent(event)
const yearsOf=f=>language==='de'&&f.jahre||f.years
const image=(p,alt='')=>Object.assign(make('img'),{src:craftPicture(p.id),alt,loading:'lazy',width:528,height:352})

/** Opens the overview. start is a view, an id of src/aviationData.js, or what place() kept. */
export function openAviationOverview(root,{visit},start='aircraft'){
  const el=make('dialog','ordersOverview raidsOverview aviationOverview'),tabs=make('div','overviewTabs'),body=make('div','overviewBody'),foot=make('footer'),heading=make('h2'),total=make('span')
  const backText=make('span'),back=press('overviewBack',()=>{leaving();choose(view)},createElement(LayoutGrid),backText),close=press('icon',()=>{if(shut())return;leaving();el.close()},createElement(X))
  let view='aircraft',open=null,stage=null,turn=0,scrolled=0
  el.tabIndex=body.tabIndex=-1
  heading.id='aviationTitle'
  el.setAttribute('aria-labelledby',heading.id)
  close.setAttribute('aria-label',t('Close','Schließen'))
  tabs.setAttribute('role','group')
  tabs.setAttribute('aria-label',t('View','Ansicht'))
  total.setAttribute('role','status')
  const walls={aircraft:hangar,pioneers:crew,airlines:()=>wall('A'),makers:()=>wall('M')}
  for(const [id,...names] of views)tabs.append(Object.assign(press('',()=>{leaving();scrolled=0;choose(id)},t(...names)),{value:id}))
  const steps=[press('',()=>step(-1),createElement(ChevronLeft),make('span')),press('onMap',()=>{leaving();el.close();visit({...open,span:yearSpan(open)})},createElement(MapPin),t('Show on the map','Auf der Karte zeigen')),press('',()=>step(1),make('span'),createElement(ChevronRight))]
  foot.append(...steps)
  el.append(make('div','overviewHead',backButton(),back,heading,total,close),tabs,body,foot)
  const yearSpan=f=>{const [from,until]=f.years.match(/\d{4}/g).map(Number);return [Math.min(from,1939),Math.min(1939,until||(f.years.startsWith('from')?1939:from))]}
  function choose(id){
    quiet()
    open=null;view=id
    back.hidden=foot.hidden=true
    tabs.hidden=false
    heading.textContent=t('Early aviation','Frühe Luftfahrt')
    for(const b of tabs.children)b.setAttribute('aria-pressed',b.value===view)
    body.replaceChildren(...walls[view]())
    body.scrollTop=scrolled
  }
  function hangar(){
    total.textContent=t(`${craft.length} aircraft`,`${craft.length} Flugzeuge`)
    return [make('p','overviewLead',t('From the glider on which Otto Lilienthal learned to fly to the clippers that crossed the oceans in 1939. Choose one to turn its model.','Vom Gleiter, auf dem Otto Lilienthal fliegen lernte, bis zu den Clippern, die 1939 die Ozeane überquerten. Wähle ein Flugzeug, um sein Modell zu drehen.')),
      ...groups.flatMap(([group,...names])=>[make('h3','overviewHeading',t(...names)),make('div','planeTiles',...craft.filter(p=>p.group===group).sort((a,b)=>a.year-b.year).map(p=>tile(p)))]),
      make('small','overviewNote',t('The shapes are simplified. Length and span follow the sources, other measures were read from drawings and photographs by eye. Paint and letters show a typical aircraft. The swastikas that German aircraft carried from 1935 are left out.','Die Formen sind vereinfacht. Länge und Spannweite folgen den Quellen, andere Maße sind nach Zeichnungen und Fotos geschätzt. Anstrich und Buchstaben zeigen ein typisches Flugzeug. Die Hakenkreuze, die deutsche Flugzeuge ab 1935 trugen, fehlen.'))]
  }
  const tile=p=>press('planeTile',()=>visitPage(p),image(p),make('strong','',nameOf(p)),make('small','',`${p.year} · ${t(...p.role)}`))
  function wall(kind){
    const list=firms.filter(f=>f.kind===kind)
    total.textContent=kind==='A'?t(`${list.length} airlines`,`${list.length} Fluglinien`):t(`${list.length} makers`,`${list.length} Hersteller`)
    return [make('p','overviewLead',kind==='A'?t('Who sold the first tickets, in the order of their founding. Below each are its aircraft.','Wer die ersten Flugscheine verkaufte, in der Reihenfolge der Gründung. Darunter stehen die Flugzeuge.'):t('Bicycle makers, professors and a timber merchant: who built the first working aircraft.','Fahrradbauer, Professoren und ein Holzhändler: wer die ersten brauchbaren Flugzeuge baute.')),
      make('div','firmTiles',...list.map(f=>{
        const own=craftBy(f.id)
        return press('firmTile',()=>visitPage(f),make('span','firmYears',yearsOf(f)),make('strong','',nameOf(f)),make('small','',t(...f.land)),own.length>0&&make('span','firmCraft',...own.slice(0,4).map(p=>image(p))))
      }))]
  }
  const flownBy=p=>p.craft.map(craftOf)
  function crew(){
    total.textContent=t(`${people.length} pages`,`${people.length} Seiten`)
    return [make('p','overviewLead',t('Men and women who dared to be the first, in the order of their great flights. Several paid with their lives.','Männer und Frauen, die sich als Erste trauten, in der Reihenfolge ihrer großen Flüge. Mehrere bezahlten mit dem Leben.')),
      make('div','firmTiles',...people.map(p=>press('firmTile',()=>visitPage(p),make('span','firmYears',String(p.year)),make('strong','',nameOf(p)),make('small','',t(...p.land)),p.craft.length>0&&make('span','firmCraft',...flownBy(p).map(c=>image(c))))))]
  }
  function quiet(){leaveFullScreen();stage?.dispose();stage=null;turn++}
  const visitPage=what=>{leaving();page(what)}
  const page=what=>(craftOf(what.id)?planePage:what.kind==='P'?crewPage:firmPage)(what)
  const order=()=>craftOf(open.id)?groups.flatMap(([g])=>craft.filter(p=>p.group===g).sort((a,b)=>a.year-b.year)):open.kind==='P'?people:firms.filter(f=>f.kind===open.kind)
  function show(what,about){
    quiet()
    if(!open)scrolled=body.scrollTop
    // Its list is the one the way back leads to.
    const own=craftOf(what.id)?'aircraft':what.kind==='P'?'pioneers':what.kind==='A'?'airlines':'makers'
    if(own!==view){view=own;scrolled=0}
    open=what
    body.replaceChildren(about)
    body.scrollTop=0
    tabs.hidden=true
    back.hidden=foot.hidden=false
    backText.textContent=view==='aircraft'?t('All aircraft','Alle Flugzeuge'):view==='pioneers'?t('All pioneers','Alle Pioniere'):view==='airlines'?t('All airlines','Alle Fluglinien'):t('All makers','Alle Hersteller')
    steps[1].hidden=view==='aircraft'||view==='pioneers'
    heading.textContent='';total.textContent=t('Early aviation','Frühe Luftfahrt')
    const all=order(),place=all.indexOf(what)
    for(const [b,by] of [[steps[0],-1],[steps[2],1]]){
      b.disabled=!all[place+by]
      b.querySelector('span').textContent=all[place+by]?nameOf(all[place+by]):''
    }
    body.focus({preventScroll:true})
  }
  const moment=what=>what.event&&Object.assign(make('a','momentLink',what.event.slice(0,4)+' · '+t('The moment in history','Der Moment in der Geschichte')),{href:eventLink(what.event)})
  const journey=p=>p.trip&&Object.assign(make('a','momentLink',t('Follow the flight stop by stop','Den Flug Station für Station verfolgen')),{href:'#forster?route='+p.trip})
  const chips=list=>make('div','raidCraft',...list.map(p=>press('',()=>visitPage(p),image(p),make('span','',nameOf(p)))))
  function planePage(p){
    const host=make('div','planeStage',image(p,t(`Model of the ${p.name}`,`Modell: ${nameOf(p)}`))),hint=make('figcaption','',createElement(Rotate3d),t('Drag to turn, scroll or pinch to come closer. Close up, two fingers or the right mouse button move it.','Ziehen zum Drehen, scrollen oder zwei Finger zum Heranholen. Aus der Nähe verschieben es zwei Finger oder die rechte Maustaste.'))
    const about=make('div','personPage orderPage planePage'),makers=p.firms.map(firmOf),flyers=crewOf(p.id)
    hint.hidden=true
    about.append(...personPage({portrait:[host,hint],dates:`${p.year} · ${t(...p.role)}`,name:nameOf(p),text:t(...p.text),
      facts:[p.seats&&[t('Passengers','Fahrgäste'),(p.seats>1?t('up to ','bis '):'')+p.seats],p.span&&[t('Wing span','Spannweite'),metres(p.span)],p.length&&[t('Length','Länge'),metres(p.length)],p.engine&&[t('Engines','Motoren'),t(...p.engine)],
        p.speed&&[t('Speed','Geschwindigkeit'),t('about ','etwa ')+number(p.speed)+' km/h'],Number(p.range)>0&&[t('Range','Reichweite'),t('about ','etwa ')+number(p.range)+' km'],p.built&&[t('Built','Gebaut'),t(...p.built)]].filter(Boolean),
      extra:[(p.event||p.trip)&&make('section','momentRow',...[moment(p),journey(p)].filter(Boolean)),
        flyers.length&&make('section','',make('h3','',t('Flown by','Geflogen von')),make('div','planeRaids',...flyers.map(f=>press('',()=>visitPage(f),make('strong','',nameOf(f)),make('small','',String(f.year)))))),
        makers.length&&make('section','',make('h3','',t('Makers and airlines','Hersteller und Fluglinien')),make('div','planeRaids',...makers.map(f=>press('',()=>visitPage(f),make('strong','',nameOf(f)),make('small','',f.kind==='M'?t('Maker','Hersteller'):t('Airline','Fluglinie'))))))].filter(Boolean),
      links:p.links.map(([name,url])=>link(name,url))}))
    show(p,about)
    const own=turn
    import('./airRegister.js').then(({planeSure})=>about.querySelector('h2').after(sureMark(...planeSure(p.id))))
    Promise.all([import('./modelTools.js'),import('./motors.js'),import('./planeStage.js'),import('./earlyPlaneModel.js')]).then(([{modelTools},{motorOf},{planeStage},{buildEarlyPlane}])=>{
      if(own!==turn||!host.isConnected)return
      stage=planeStage(host,buildEarlyPlane(p.id),{title:nameOf(p),sub:[p.year,p.span&&metres(p.span)].filter(Boolean).join(' · '),label:t(`Model of the ${p.name}. Turn it with the arrow keys, plus and minus bring it closer, Shift and the arrow keys move it.`,`Modell: ${nameOf(p)}. Mit den Pfeiltasten drehen, mit Plus und Minus heranholen, mit Umschalt und Pfeiltasten verschieben.`)})
      host.append(modelTools(stage,{id:'air-'+p.id,drive:motorOf('air-'+p.id),full:fullScreenButton(host)}));host.classList.add('ready');hint.hidden=false
    }).catch(error=>console.warn('The picture stays, the model cannot be shown.',error))
  }
  function firmPage(f){
    const own=craftBy(f.id),about=make('div','personPage orderPage firmPage')
    about.append(...personPage({portrait:own.length?[press('firmCover',()=>visitPage(own[0]),image(own[0],nameOf(own[0]))),make('figcaption','',nameOf(own[0]))]:[make('div','firmSign',nameOf(f))],dates:yearsOf(f),name:nameOf(f),text:t(...f.text),
      facts:[[t('Kind','Art'),f.kind==='M'?t('Aircraft maker','Flugzeughersteller'):t('Airline','Fluglinie')],[t('Country','Land'),t(...f.land)],[t('Home','Sitz'),f.home]],
      extra:[f.event&&make('section','momentRow',moment(f)),own.length&&make('section','',make('h3','',f.kind==='M'?t('Its aircraft','Ihre Flugzeuge'):t('Aircraft it flew','Flugzeuge der Linie')),chips(own))].filter(Boolean),
      links:f.links.map(([name,url])=>link(name,url))}))
    show(f,about)
  }
  function crewPage(p){
    const own=flownBy(p),about=make('div','personPage orderPage firmPage')
    about.append(...personPage({portrait:p.trip?portrait(p.trip):own.length?[press('firmCover',()=>visitPage(own[0]),image(own[0],nameOf(own[0]))),make('figcaption','',nameOf(own[0]))]:[make('div','firmSign',nameOf(p))],dates:[p.lives,t(...p.land)].filter(Boolean).join(' · '),name:nameOf(p),text:t(...p.text),
      extra:[make('section','momentRow',...[moment(p),journey(p)].filter(Boolean)),own.length&&make('section','',make('h3','',t('Aircraft','Flugzeuge')),chips(own))].filter(Boolean),
      links:p.links.map(([name,url])=>link(name,url))}))
    show(p,about)
  }
  const step=by=>{const all=order(),next=all[all.indexOf(open)+by];if(next)page(next)}
  const shut=detailPage({name:'aviation',view:el,open:()=>!back.hidden&&'page',close:()=>choose(view)})
  el.onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();shut()||goBack()}
    else if(open&&!e.target.closest('canvas')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
  }
  el.addEventListener('cancel',e=>{e.preventDefault();shut()||goBack()})
  el.addEventListener('close',()=>{quiet();el.remove()})
  // What the way back shows again.
  el.place=()=>{
    const was={view,open:open?.id,scrolled:open?scrolled:body.scrollTop,top:body.scrollTop}
    return ()=>openAviationOverview(root,{visit},was)
  }
  if(root.tagName==='DIALOG'&&!root.open)return
  root.querySelector('.ordersOverview')?.remove()
  root.append(el)
  if(start.view)({view,scrolled}=start)
  else if(walls[start])view=start
  choose(view)
  el.showModal()
  const wanted=start.view?start.open:start,first=craftOf(wanted)||firmOf(wanted)||personOf(wanted)
  body.scrollTop=scrolled
  if(first)page(first)
  else el.focus()
  if(start.view)body.scrollTop=start.top
}
