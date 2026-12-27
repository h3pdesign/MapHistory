import {createElement,ArrowLeft,ArrowUpRight,Camera,Globe,LayoutGrid,Map as MapIcon,Maximize,Minimize,Minus,Plus,Scissors,Tag,X} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {sureMark} from './certainty.js'
import {musicButton} from './musicSwitch.js'
import {openLink} from './links.js'
import {leaving} from './trail.js'
import {fetch} from './files.js'
import {app} from './app.js'
import {castles3d} from './castles/index.js'
import {spanText} from './routeCard.js'
import {century,grouped,tileWall} from './tileWall.js'
import './shipRegister.css'
import './castles.css'

const t=(en,de)=>language==='de'?de:en,of=pair=>t(...pair)
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  if(name)el.className=name
  el.append(...parts.flat().filter(x=>x||x===0))
  return el
}
const button=(name,action,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:action})
const label=(b,text)=>{b.title=text;b.setAttribute('aria-label',text);return b}
const icon=createElement
const plain=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ß','ss').replaceAll('ø','o').replaceAll('æ','ae')
const orders={place:['By country','Nach Land'],year:['By year','Nach Jahr'],name:['By name','Nach Namen']}

/** The section with the castles in 3D: a gallery of all, and one castle on the stage, its building stages, sights and cuts, and its story beside it. */
export function createCastles(leave){
  const el=make('dialog')
  el.id='castles'
  el.innerHTML=`<header><button class="icon" data-back></button><h1></h1><div class="spacer"></div></header>
    <div class="shipTools"><input type="search"><select></select><span role="status"></span><div class="shipPeriods" role="group"></div></div>
    <div class="shipWall" tabindex="-1"><p class="shipLead"></p><div class="shipTiles"></div><button class="shipMore"></button></div>
    <section class="castleStage"><div class="castleView"></div><div class="castleNames"></div><p class="castleWait" role="status"></p>
      <div class="castleSwitches" role="group"></div><div class="castleZoom"></div>
      <div class="castleCuts" hidden></div><div class="castleTold" hidden></div><div class="castleTimes" role="group"></div></section>
    <article class="castlePage" tabindex="-1"></article>`
  document.body.append(el)
  const q=s=>el.querySelector(s),header=q('header'),view=q('.castleView'),names=q('.castleNames'),wait=q('.castleWait'),switches=q('.castleSwitches'),cuts=q('.castleCuts'),told=q('.castleTold'),times=q('.castleTimes'),page=q('.castlePage')
  musicButton(header)
  languageButton(header)
  q('[data-back]').append(icon(ArrowLeft))
  q('[data-back]').onclick=()=>leave()
  const search=q('[type=search]'),order=q('select'),chips=q('.shipPeriods'),lands=grouped(castles3d,c=>c.place[0]).sort((a,b)=>b[1].length-a[1].length).map(([,all])=>all[0].place)
  const wall=tileWall({host:q('.shipTiles'),root:q('.shipWall'),more:q('.shipMore'),tile:c=>button('shipTile',()=>{leaving();show(c)},Object.assign(new Image(480,320),{src:c.picture,alt:'',decoding:'async',loading:'lazy'}),make('strong','',of(c.name)),make('small','',[of(c.place),spanText(c.years)].join(' · ')),make('small','',of(c.about)))})
  let land=''
  let entry=null,castle=null,stage=null,year=0,cut=null,named=false,asked=0,labels=[]

  const whole=()=>el.classList.contains('immersive')
  function fullscreen(on){
    if(on===whole())return
    el.classList.toggle('immersive',on)
    drawSwitches()
    if(app)app.postMessage({fullscreen:on?'on':'off'})
    else if(on)document.documentElement.requestFullscreen?.().then(()=>{if(!whole())return document.exitFullscreen()}).catch(()=>{})
    else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
  }
  document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&whole()){el.classList.remove('immersive');drawSwitches()}})
  el.addEventListener('cancel',e=>{if(whole()){e.preventDefault();fullscreen(false)}})

  /** The gallery: all castles as tiles, by country, year or name. */
  function filter(){
    const terms=plain(search.value.trim()).split(/\s+/),found=castles3d.filter(c=>(!land||c.place[0]===land)&&terms.every(w=>plain([...c.name,...c.place,...c.about,...c.years].join(' ')).includes(w)))
    if(order.value==='place')wall.groups(grouped(found,c=>c.place[0],lands.map(l=>l[0])).map(([,items])=>({title:of(items[0].place),items})))
    else wall.list(order.value==='name'?found.toSorted((a,b)=>of(a.name).localeCompare(of(b.name),language)):found.toSorted((a,b)=>a.years[0]-b.years[0]),order.value==='year'?c=>century(c.years[0]):null)
    if(!found.length)q('.shipTiles').append(make('p','nothing',t('No castle matches. Try another word.','Keine Burg passt dazu. Versuchen Sie es mit einem anderen Wort.')))
    q('[role=status]').textContent=found.length===1?t('1 castle','1 Burg'):t(`${found.length} castles`,`${found.length} Burgen`)
    for(const b of chips.children)b.setAttribute('aria-pressed',String(b.dataset.land===land))
  }
  function drawWall(){
    search.placeholder=t('Castle or country','Burg oder Land');search.setAttribute('aria-label',t('Search the castles','Burgen durchsuchen'))
    const chosen=order.value||'place'
    order.setAttribute('aria-label',t('Order','Sortierung'));order.replaceChildren(...Object.entries(orders).map(([id,name])=>new Option(of(name),id)));order.value=chosen
    chips.setAttribute('aria-label',t('Country','Land'))
    chips.replaceChildren(...[['','All','Alle'],...lands.map(l=>[l[0],...l])].map(([id,...name])=>{const b=button('',()=>{land=id;filter()},of(name));b.dataset.land=id;return b}))
    q('.shipLead').textContent=t('Castles and palaces, rebuilt from official surveys and measured plans, with walls, roofs, gardens and the land around them. Choose one to walk around it. Krak, Bodiam and Conwy can also be seen in their building stages and cut open.','Burgen und Schlösser, nachgebaut nach amtlichen Vermessungen und Plänen, mit Mauern, Dächern, Gärten und dem Land ringsum. Wählen Sie eines, um es zu umrunden. Krak, Bodiam und Conwy lassen sich auch in ihren Bauphasen ansehen und aufschneiden.')
    q('.shipMore').textContent=t('Show more castles','Weitere Burgen zeigen')
    filter()
  }
  search.oninput=order.onchange=filter
  function gallery(){
    asked++;clear();entry=castle=cut=null;el.classList.remove('one')
    drawWall();el.dispatchEvent(new CustomEvent('castlechange',{detail:''}))
  }

  const tell=()=>el.dispatchEvent(new CustomEvent('castlechange',{detail:`castle=${entry.id}${castle&&year!==castle.usual?'&year='+year:''}`}))
  const stageNow=()=>castle.stages.find(s=>s[0]===year)||castle.stages[0]
  function drawSwitches(){
    const one=(sign,name,on,run)=>{const b=label(button('',run,icon(sign),make('span','',name)),name);if(on!==null)b.setAttribute('aria-pressed',String(on));return b}
    switches.replaceChildren(
      ...castle.cuts.length?[one(Scissors,t('Cut open','Aufschneiden'),!!cut,()=>setCut(cut?null:castle.cuts[0]))]:[],
      one(Tag,t('Names','Namen'),named,()=>{named=!named;drawSwitches();drawNames()}),
      one(whole()?Minimize:Maximize,whole()?t('Exit full screen','Vollbild beenden'):t('Full screen','Vollbild'),null,()=>fullscreen(!whole())))
    switches.lastChild.classList.add('castleFull')
  }
  function setCut(next,move=true){
    cut=next
    stage?.setCut(cut&&[cut[1],cut[2]]);stage?.select(null);told.hidden=true
    if(move&&stage)stage.look(cut?cut[3]:castle.home)
    drawSwitches();drawCuts()
  }
  function drawCuts(){
    cuts.hidden=!cut
    if(!cut)return
    const reach=castle.reach||150,range=Object.assign(make('input'),{type:'range',min:-reach*.8,max:reach*.8,step:.5,value:cut[2]})
    range.setAttribute('aria-label',t('Place of the cut','Lage des Schnitts'))
    range.oninput=()=>{cut=[...cut.slice(0,2),+range.value,cut[3]];stage?.setCut([cut[1],cut[2]])}
    cuts.replaceChildren(...castle.cuts.map(c=>{const b=button('',()=>setCut(c),of(c[0]));b.setAttribute('aria-pressed',String(c[0]===cut[0]));return b}),range)
  }
  function drawTimes(){
    times.hidden=castle.stages.length<2
    times.setAttribute('aria-label',t('Building stages','Bauphasen'))
    times.replaceChildren(...castle.stages.map(([y,name])=>{const b=button('',()=>{leaving();setYear(y)},make('b','',String(y)),make('span','',of(name)));b.setAttribute('aria-pressed',String(y===year));return b}))
    const on=times.querySelector('[aria-pressed=true]')
    if(on&&times.scrollWidth>times.clientWidth)times.scrollLeft=on.offsetLeft-(times.clientWidth-on.offsetWidth)/2
  }
  function setYear(y){
    year=y
    stage?.setYear(y);told.hidden=true
    const now=page.querySelector('.castleNow')
    if(now)now.replaceWith(phase())
    drawTimes();drawNames();tell()
  }
  /** Names over the parts of the castle. The nearest win where two would touch. */
  function drawNames(){
    labels=named&&stage?stage.names().map(({item,at})=>({at,b:button('',()=>{stage.select(item);tellPart(item)},of(item.name))})):[]
    names.replaceChildren(...labels.map(l=>l.b))
    for(const l of labels){l.w=l.b.offsetWidth;l.h=l.b.offsetHeight}
    placeNames()
  }
  function placeNames(){
    if(!labels.length)return
    const w=view.clientWidth,h=view.clientHeight,taken=[]
    for(const l of labels){l.spot=stage.place(l.at)}
    for(const l of [...labels].sort((a,b)=>(a.spot?.[2]??1e9)-(b.spot?.[2]??1e9))){
      const s=l.spot,box=s&&[s[0]-l.w/2-3,s[1]-l.h-2,s[0]+l.w/2+3,s[1]+2],fits=box&&box[0]>0&&box[2]<w&&box[1]>52&&box[3]<h-70&&!taken.some(q=>box[0]<q[2]&&box[2]>q[0]&&box[1]<q[3]&&box[3]>q[1])
      l.b.style.visibility=fits?'':'hidden'
      if(fits){taken.push(box);l.b.style.transform=`translate(${s[0]-l.w/2}px,${s[1]-l.h}px)`}
    }
  }
  function tellPart(item){
    told.hidden=!item
    if(!item)return
    told.replaceChildren(label(button('castleShut',()=>{stage.select(null);told.hidden=true},icon(X)),t('Close','Schließen')),make('strong','',of(item.name)),item.text&&make('p','',of(item.text)))
  }

  const outward=([text,href])=>Object.assign(make('a','',text,icon(ArrowUpRight)),{href,target:'_blank',rel:'noopener'})
  function phase(){
    const [y,name,text]=stageNow()
    return make('div','castleNow',make('small','',String(y)),make('strong','',of(name)),make('p','',of(text)))
  }
  function story(){
    const near=castles3d.filter(c=>c!==entry&&c.place[0]===entry.place[0]),others=[...near,...castles3d.filter(c=>c!==entry&&!near.includes(c))].slice(0,4)
    page.replaceChildren(...[make('p','castleKicker',of(entry.place)),make('h2','',of(entry.name)),castle&&make('p','',sureMark('model','reconstructed',castle.about)),make('p','castleLead',of(entry.about)),castle&&phase(),
      castle&&make('h3','',t('Look around','Umsehen')),
      castle&&make('div','castleSights',button('',()=>visit(null),icon(Camera),t('Whole castle','Ganze Burg')),...castle.sights.map(s=>button('',()=>visit(s),of(s[0])))),
      castle?.cuts.length&&make('h3','',t('Cut open','Aufgeschnitten')),
      castle?.cuts.length&&make('div','castleSights',...castle.cuts.map(c=>button('',()=>{shown();setCut(c)},icon(Scissors),of(c[0])))),
      castle?.story&&make('div','castleStory',...castle.story.map(p=>make('p','',of(p)))),
      make('div','castleActions',button('',()=>openLink('#history?area=ã'),icon(Globe),t('Castles on the map','Burgen auf der Karte')),...(castle?.themes||[]).map(([area,name])=>button('',()=>openLink('#history?area='+area),icon(MapIcon),of(name)))),
      castle&&make('details','',make('summary','',t('How exact is this?','Wie genau ist das?')),make('p','',of(castle.about)),make('p','',castle.survey?t('Beyond the garden the land follows the Copernicus elevation model; its fields and trees are made up.','Jenseits des Gartens folgt das Land dem Höhenmodell Copernicus, Felder und Bäume darauf sind erfunden.'):t('The land around follows the Copernicus elevation model. Its fields, trees and rocks are made up, and so are colours, people and tents.','Das Land ringsum folgt dem Höhenmodell Copernicus. Felder, Bäume und Felsen darauf sind erfunden, ebenso Farben, Menschen und Zelte.')),make('p','castleSources',t('Sources: ','Quellen: '),...castle.sources.flatMap((s,i)=>[i?', ':'',outward(s)]))),
      others.length&&make('h3','',t('More castles in 3D','Weitere Burgen in 3D')),
      others.length&&make('div','castleTiles',...others.map(c=>button('',()=>{leaving();show(c)},Object.assign(new Image(),{src:c.picture,alt:'',loading:'lazy'}),make('strong','',of(c.name)),make('small','',of(c.place))))),
      make('div','castleActions',button('',()=>{leaving();gallery()},icon(LayoutGrid),t('All castles in 3D','Alle Burgen in 3D')))].filter(Boolean))
  }
  const shown=()=>{if(innerWidth<=900)q('.castleStage').scrollIntoView({block:'start'})}
  function visit(sight){
    shown()
    if(cut)setCut(null,false)
    if(sight?.[5]&&sight[5]!==year)setYear(sight[5])
    stage?.setSun(sight?.[6])
    stage?.look(sight?sight.slice(1,5):castle.home)
  }
  function clear(){stage?.dispose();stage=null;labels=[];names.replaceChildren();told.hidden=true}
  async function show(next,at){
    const mine=++asked
    if(entry!==next){clear();castle=null;cut=null}
    entry=next;el.classList.add('one')
    if(!castle){
      wait.hidden=false;wait.textContent=t('The castle is being built…','Die Burg wird gebaut…')
      view.style.backgroundImage=`url(${entry.picture})`
      switches.replaceChildren();times.replaceChildren();cuts.hidden=true
      story();page.scrollTop=0
      const [made,buffer,{castleStage}]=await Promise.all([entry.load(),fetch(`./castles/${entry.id}.dem`).then(r=>{if(!r.ok)throw Error(t('The land could not be loaded.','Das Gelände konnte nicht geladen werden.'));return r.arrayBuffer()}),import('./castles/view.js')])
      if(mine!==asked||!el.open)return
      castle=made;year=castle.stages.some(s=>s[0]===at)?at:castle.usual
      story();drawTimes();tell()
      await new Promise(done=>setTimeout(done,30))
      if(mine!==asked||!el.open)return
      try{
        stage=castleStage(view,castle,buffer,{small:innerWidth<=900,onPick:tellPart,onMove:placeNames})
        stage.canvas.setAttribute('aria-label',t(`Model of ${castle.name[0]}. Drag to turn, two fingers or the wheel to come closer.`,`Modell von ${castle.name[1]}. Ziehen zum Drehen, zwei Finger oder Mausrad für nah und fern.`))
        stage.setYear(year);wait.hidden=true;view.style.backgroundImage=''
        drawSwitches();drawNames()
      }catch(e){
        console.warn(e)
        wait.textContent=t('This device cannot draw the castle in 3D.','Dieses Gerät kann die Burg nicht in 3D zeichnen.')
      }
    }else if(at&&at!==year)setYear(at)
  }
  function render(){
    el.setAttribute('aria-label',t('Castles in 3D','Burgen in 3D'))
    q('h1').textContent=t('Castles in 3D','Burgen in 3D')
    label(q('[data-back]'),t('Back','Zurück'))
    q('.castleZoom').replaceChildren(...[[Plus,.72,['Closer','Näher heran']],[Minus,1/.72,['Farther','Weiter weg']],[Camera,0,['Whole castle','Ganze Burg']]].map(([sign,by,name])=>label(button('icon',()=>by?stage?.zoom(by):castle&&stage?.look(cut?cut[3]:castle.home),icon(sign)),of(name))))
    if(!entry)return drawWall()
    story()
    if(!castle)return
    drawTimes()
    if(stage){drawSwitches();drawCuts();drawNames();tellPart(stage.chosen)}
  }
  onLanguage(render)
  el.addEventListener('close',()=>{asked++;fullscreen(false);clear();castle=null})
  document.addEventListener('visibilitychange',()=>stage?.show(!document.hidden))
  el.place=()=>{
    const was=entry,at=year,c=cut,n=named,eye=stage?.state(),chosen=[search.value,order.value,land],top=q('.shipWall').scrollTop
    return async()=>{
      if(!was){[search.value,order.value,land]=chosen;gallery();q('.shipWall').scrollTop=top;return}
      named=n;await show(was,at);if(c)setCut(c,false);if(eye)stage?.restore(eye)
    }
  }
  el.start=async address=>{
    if(!el.open)el.showModal()
    const query=new URLSearchParams(address.split('?')[1])
    named=false
    const one=castles3d.find(c=>c.id===query.get('castle'))
    if(one)await show(one,+query.get('year')||undefined)
    else gallery()
  }
  el.stage=()=>stage
  return el
}
