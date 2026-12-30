import {closeButton} from './closeDetail.js'
import {modelSound} from './modelSound.js'
import {fullScreenButton,leaveFullScreen} from './fullScreen.js'
import {createElement,ArrowLeft,Minus,Plus,RotateCcw} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {openLink} from './links.js'
import {goBack,leaving} from './trail.js'
import {yearText} from './artData.js'
import {fetch} from './files.js'
import {modelList} from './modelList.js'
import {buildMark,known} from './shipRegister.js'
import {landModels} from './land/register.js'
import {carModels} from './cars/data.js'
import {trainModels} from './trains/data.js'
import {castles3d} from './castles/index.js'
import {century,tileWall} from './tileWall.js'

// One overview of all models of the atlas. Each tile leads to the place where the model can be turned, flown or sailed.
const t=(en,de)=>language==='de'?de:en,of=([en,de=en])=>t(en,de)
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ß','ss').replaceAll('ø','o').replaceAll('æ','ae').replace(/[ʻ’'"“”„]/g,'')
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  el.className=name
  el.append(...parts.filter(Boolean))
  return el
}
const button=(name,action,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:action})
const number=n=>n.toLocaleString(language==='de'?'de':'en')
// The groups in their order: name, the gallery that holds the models, and how the picture lies in the tile.
const groups={
  ships:[['Ships','Schiffe'],'#ships'],
  detail:[['Ships cut open, in full detail','Aufgeschnittene Schiffe in allen Einzelheiten'],'#ships'],
  tanks:[['Tanks and armoured cars','Panzer und Spähwagen'],'#ships?type=tank'],
  cannons:[['Artillery','Geschütze'],'#ships?type=cannon'],
  ordnance:[['Torpedoes, bombs and shells','Torpedos, Bomben und Granaten'],'#ships?part=ordnance'],
  ancient:[['Soldiers of antiquity','Soldaten der Antike'],'#ships?part=units'],
  units:[['Soldiers from 632 to 1989','Soldaten von 632 bis 1989'],'#ships?part=units'],
  planes:[['Aircraft','Flugzeuge'],'#ships?part=planes'],
  airships:[['Airships','Luftschiffe'],'#zeppelins?list=ships','whole'],
  cars:[['Cars','Autos'],'#ships?part=cars'],
  trains:[['Trains','Züge'],'#ships?part=trains'],
  rockets:[['Rockets','Raketen'],'#moon','night'],
  craft:[['Spacecraft, landers and rovers','Raumschiffe, Landegeräte und Fahrzeuge'],'#moon','night'],
  machines:[['Machines in drawings','Maschinen in Zeichnungen'],'#history?specials','sheet'],
  castles:[['Castles','Burgen'],'#castles'],
  cities:[['Cities in 3D','Städte in 3D'],'#history'],
  battles:[['Battles in 3D','Schlachten in 3D'],'#battles']
}
const orders={group:['By kind','Nach Art'],year:['By year','Nach Jahr'],name:['By name','Nach Namen']}

export function createModels(leave){
  const el=make('dialog')
  el.id='models'
  el.innerHTML=`<header><button class="icon" data-back></button><h1></h1><div class="spacer"></div></header>
    <div class="shipTools"><input type="search"><select data-order></select><span role="status"></span><div class="shipPeriods" role="group"></div></div>
    <div class="shipWall" tabindex="-1"><p class="shipLead"></p><div class="shipTiles"></div><button class="shipMore"></button></div>`
  document.body.append(el)
  const q=s=>el.querySelector(s),wall=q('.shipWall'),tiles=q('.shipTiles'),search=q('[type=search]'),order=q('[data-order]'),chips=q('.shipPeriods'),more=q('.shipMore')
  musicButton(q('header'))
  languageButton(q('header'))
  q('[data-back]').append(createElement(ArrowLeft))
  let kinds=[],list=[],group=''
  // Render the chosen vehicle alone. The comparison renderer already knows the scale of each craft.
  const room=make('div','spaceRoom'),stand=make('div','spaceStand'),tools=make('div','spaceTools'),title=make('strong')
  room.hidden=true
  room.append(stand,tools)
  el.append(room)
  let current=null,stage=null
  function labels(){
    const control=(sign,label,action)=>{
      const b=button('icon',action,createElement(sign))
      b.title=label;b.setAttribute('aria-label',label);b.disabled=!stage
      return b
    }
    title.textContent=of(current.name)
    tools.replaceChildren(title,modelSound(current.model.rocket?'rocket':'craft',current.model.rocket||current.model.craft),control(Minus,t('Zoom out','Verkleinern'),()=>stage?.zoom(1/1.5)),control(Plus,t('Zoom in','Vergrößern'),()=>stage?.zoom(1.5)),control(RotateCcw,t('Reset view','Ansicht zurücksetzen'),()=>stage?.view('over')),button('',()=>{if(room.classList.contains('wholeScreen'))leaveFullScreen();openLink(current.mission)},'Mission'))
  }
  function clear(){
    if(!current)return
    if(room.classList.contains('wholeScreen'))leaveFullScreen()
    stage?.dispose();stage=current=null
    stand.replaceChildren()
    room.hidden=true
    wall.hidden=q('.shipTools').hidden=false
  }
  async function show(m){
    clear()
    current=m
    wall.hidden=q('.shipTools').hidden=true
    room.hidden=false
    labels()
    const preview=Object.assign(new Image(),{src:m.picture,alt:of(m.name)})
    stand.append(preview,fullScreenButton(room))
    try{
      const {compareStage}=await import('./compareStage.js')
      if(current!==m||!el.open||!preview.isConnected)return
      stage=compareStage(stand,{label:of(m.name)})
      if(await stage.set(0,{id:m.space,group:'space',model:m.model,n:m.name})){preview.remove();labels()}
    }catch(e){
      if(preview.isConnected){stage?.dispose();stage=null;labels()}
      console.warn(e)
    }
  }
  el.addEventListener('close',clear)
  closeButton({name:'models',view:el,watch:[room],open:()=>current&&'space',close:()=>openLink('#models?kind='+current.group)})
  function tile(m){
    const picture=Object.assign(new Image(432,288),{src:m.picture,alt:'',decoding:'async',loading:'lazy',className:groups[m.group][2]||''})
    const facts=[m.year!==undefined&&yearText({y:m.year}),m.land&&of(m.land)].filter(Boolean).join(' · ')
    return button('shipTile',()=>openLink(m.link),picture,buildMark(m.b),make('strong','',of(m.name)),facts&&make('small','',facts),m.about&&make('small','',of(m.about)),m.count&&make('small','',t(`${number(m.count)} ships`,`${number(m.count)} Schiffe`)),m.where&&make('small','',t(`Flies in the battle: ${of(m.where)}`,`Fliegt in der Schlacht: ${of(m.where)}`)))
  }
  const rows=tileWall({host:tiles,root:wall,more,tile})
  function filter(){
    const terms=normalize(search.value.trim()).split(/\s+/),found=list.filter(m=>(!group||m.group===group)&&terms.every(w=>m.words.includes(w)))
    const sorted=order.value==='name'?found.toSorted((a,b)=>of(a.name).localeCompare(of(b.name),language,{numeric:true})):order.value==='year'?found.filter(m=>m.year!==undefined).sort((a,b)=>a.year-b.year):found
    const parts=Object.keys(groups).map(id=>[id,sorted.filter(m=>m.group===id)]).filter(([,all])=>all.length)
    if(order.value==='group'&&(parts.length>1||group==='ships'&&!terms[0]))rows.groups(parts.map(([id,all])=>{
      const few=id==='ships'&&!terms[0]
      return {title:of(groups[id][0]),count:few&&all.length,items:few?kinds:all,open:few?()=>openLink('#ships'):()=>{
        leaving()
        group=id
        filter()
      }}
    }))
    else rows.list(sorted,order.value==='year'?m=>century(m.year):null)
    if(!found.length)tiles.append(make('p','nothing',t('No model matches. Try another word.','Kein Modell passt dazu. Versuchen Sie es mit einem anderen Wort.')))
    q('[role=status]').textContent=t(`${number(found.length)} models`,`${number(found.length)} Modelle`)
    for(const b of chips.children)b.setAttribute('aria-pressed',String(b.dataset.group===group))
  }
  function render(){
    const title=t('All models','Alle Modelle')
    el.setAttribute('aria-label',title)
    q('h1').textContent=title
    q('[data-back]').title=t('Back','Zurück')
    search.placeholder=t('Ship, tank, aircraft, castle, battle','Schiff, Panzer, Flugzeug, Burg, Schlacht')
    search.setAttribute('aria-label',t('Search the models','Modelle durchsuchen'))
    order.setAttribute('aria-label',t('Order','Sortierung'))
    const chosen=order.value||'group'
    order.replaceChildren(...Object.entries(orders).map(([id,name])=>new Option(of(name),id)))
    order.value=chosen
    more.textContent=t('Show more models','Weitere Modelle zeigen')
    chips.setAttribute('aria-label',t('Kind of model','Art des Modells'))
    chips.replaceChildren(...[['',[['All','Alle']]],...Object.entries(groups)].map(([id,[name]])=>{
      const b=button('',()=>{group=id;filter()},of(name))
      b.dataset.group=id
      return b
    }))
    q('.shipLead').textContent=t('Everything this atlas shows as a model: ships on their stands, tanks, cannons and soldiers, aircraft, airships, cars, trains, rockets and landers, the machines that drove them, castles, whole cities and the battles in 3D. Choose one to open it.','Alles, was dieser Atlas als Modell zeigt: Schiffe auf ihren Sockeln, Panzer, Kanonen und Soldaten, Flugzeuge, Luftschiffe, Autos, Züge, Raketen und Landegeräte, die Maschinen, die sie antrieben, Burgen, ganze Städte und die Schlachten in 3D. Wählen Sie eines, um es zu öffnen.')
    q('.shipLead').append(' ',button('',()=>openLink('#compare'),t('Compare the sizes of two models','Zwei Modelle in der Größe vergleichen')))
    if(current)labels()
    else filter()
  }
  let loading
  const load=()=>loading??=Promise.all(['ships/index','zeppelins/zeppelins','moon/missions','specials/specials'].map(n=>fetch(`./${n}.json`).then(r=>{if(!r.ok)throw Error(t('The models could not be loaded.','Die Modelle konnten nicht geladen werden.'));return r.json()}))).then(([ships,air,moon,machines])=>{
    ({kinds,list}=modelList({ships,airships:air.ships,missions:moon.missions,machines,known,land:landModels,cars:carModels,trains:trainModels,castles:castles3d}))
    for(const m of list)m.words=normalize([...m.name,...groups[m.group][0],...m.about||[],...m.land||[],...m.where||[],...m.b?known.builds[m.b]:[],m.year??''].join(' '))
    onLanguage(render)
  }).catch(e=>{loading=null;throw e})
  search.oninput=order.onchange=filter
  q('[data-back]').onclick=()=>current?goBack():leave()
  el.place=()=>{
    if(current){const m=current;return ()=>show(m)}
    const chosen=[search.value,order.value,group],count=rows.shown
    return ()=>{
      [search.value,order.value,group]=chosen
      filter()
      while(rows.shown<count&&!more.hidden)rows.draw()
    }
  }
  el.start=async link=>{
    await load()
    if(!el.open)el.showModal()
    const query=new URLSearchParams(link.split('?')[1])
    const vehicle=query.get('space')
    const m=vehicle&&list.find(entry=>entry.space===vehicle)
    if(m)return show(m)
    clear()
    search.value=query.get('q')||''
    order.value=Object.hasOwn(orders,query.get('order')||'')?query.get('order'):'group'
    group=Object.hasOwn(groups,query.get('kind')||'')?query.get('kind'):''
    filter()
  }
  return el
}
