import {createElement,Camera,Ellipsis,Focus,Minus,Plus} from 'lucide'
import {language,onLanguage} from './i18n.js'
import {photoNow} from './photoStage.js'
import {takePhoto} from './photoButton.js'
import './stageDock.css'

// The controls of every 3D place: one bar at the foot of the picture, always in the same order, see docs/3d-controls.md.
const t=(en,de)=>language==='de'?de:en
/** The order of the bar. */
export const order=['view','light','sea','year','places','walk','cut','names','craft','route','clouds','fire','info','sound','photo','full']
// On a narrow picture these go behind the button "More", the first ones first.
const yielding=['home','away','closer','sound','info','clouds','craft','cut','route','names','fire','sea','walk','places','year','view','light','full','photo']

let count=0

/** Which of the controls stand in a bar with room for so many, and which behind "More". */
export function share(ids,room){
  if(ids.length<=room)return [ids,[]]
  const behind=new Set(yielding.filter(id=>ids.includes(id)).slice(0,ids.length-Math.max(1,room-1)))
  return [ids.filter(id=>!behind.has(id)),ids.filter(id=>behind.has(id))]
}

/**
 * host: the box of the picture, which is positioned. zoom(factor) brings the view closer or takes it away, home() shows the usual view.
 * set(items) writes the bar. An item has an id of `order`, a sign of Lucide, a name, and
 *   run(), for what happens at once; on tells whether a switch is on
 *   tray, an element that opens above the bar; once: it closes when something in it is chosen on a narrow picture
 *   shown(), called when its tray has opened
 *   value, a word that stands in the bar instead of the name, as the year
 *   state, a word for the ear alone, as on or off; short, a word for narrow pictures
 *   button, a button that is there already and looks after itself
 * The camera for photos comes by itself. open(id) and close() are for the trays, remove() ends the bar.
 * The host gets --dock, the height that the bar and an open tray take: what else lies at the foot of the picture stands above it.
 */
export function stageDock(host,{zoom,home}={}){
  const make=(tag,name)=>Object.assign(document.createElement(tag),{className:name}),el=make('div','stageDock'),tray=make('div','dockTray'),bar=make('div','dockBar'),side=make('div','dockZoom'),gone=new AbortController()
  const buttons=new Map(),more=press(),shutter=press()
  let items=[],opened='',seen='',slim=false,behind=[]
  tray.hidden=true;tray.id='dockTray'+ ++count
  tray.setAttribute('role','group');bar.setAttribute('role','group');side.setAttribute('role','group')
  el.append(tray,bar);host.append(el,side)
  function press(){const b=make('button','dockButton');b.type='button';b.append(document.createElement('span'));return b}
  function dress(b,sign,name,full=name){
    if(b.sign!==sign){b.sign=sign;b.querySelector('svg')?.remove();b.prepend(createElement(sign))}
    b.querySelector('span').textContent=name;b.title=full;b.setAttribute('aria-label',full)
  }
  const steps={closer:[Plus,['Closer','Näher'],()=>zoom(1.3)],away:[Minus,['Further away','Weiter weg'],()=>zoom(1/1.3)],home:[Focus,['Whole view','Ganze Ansicht'],()=>home()]}
  for(const [id,[,,run]] of Object.entries(steps))if(id==='home'?home:zoom){const b=press();b.onclick=run;buttons.set(id,b)}
  more.onclick=()=>toggle('more');shutter.onclick=takePhoto;buttons.set('photo',shutter);shutter.hidden=true
  const steps_=()=>Object.keys(steps).filter(id=>buttons.has(id))
  const known=()=>order.filter(id=>id==='photo'?!shutter.hidden:items.some(i=>i.id===id))
  function toggle(id){if(opened===id)close();else open(id)}
  function open(id){
    const item=items.find(i=>i.id===id)
    if(id!=='more'&&!item?.tray)return
    opened=id;draw()
  }
  function close(){
    if(!opened)return
    const back=tray.contains(document.activeElement)&&(behind.includes(opened)||opened==='more'?more:buttons.get(opened))
    opened='';draw();if(back)back.focus({preventScroll:true})
  }
  function set(next){
    items=next.filter(Boolean)
    for(const item of items){
      let b=item.button||buttons.get(item.id)
      if(!b)b=press()
      buttons.set(item.id,b);b.classList.add('dockButton')
      if(item.button)continue
      const value=item.value??item.name
      dress(b,item.icon,value,item.value??item.state?`${item.name}: ${item.value??item.state}`:item.name)
      if(item.short)b.querySelector('span').dataset.short=item.short
      b.onclick=item.tray?()=>toggle(item.id):item.run
      if(item.on===undefined)b.removeAttribute('aria-pressed');else b.setAttribute('aria-pressed',String(item.on))
    }
    if(opened&&opened!=='more'&&!items.some(i=>i.id===opened&&i.tray))opened=''
    words();draw()
  }
  function words(){
    dress(more,Ellipsis,t('More','Mehr'),t('More controls','Mehr Bedienung'));dress(shutter,Camera,t('Photo','Foto'),t('Photo: take and share','Foto aufnehmen und teilen'))
    for(const id of steps_())dress(buttons.get(id),steps[id][0],t(...steps[id][1]))
    bar.setAttribute('aria-label',t('Controls of the view','Bedienung der Ansicht'));side.setAttribute('aria-label',t('Distance','Entfernung'))
  }
  function fill(box,list){if(list.length!==box.children.length||list.some((b,i)=>box.children[i]!==b))box.replaceChildren(...list)}
  function draw(){
    const held=document.activeElement,ids=known(),all=id=>buttons.get(id),wide=host.clientWidth
    if(!wide)return
    // Words beside the signs where there is room, below them where there is not.
    el.classList.remove('slim');fill(bar,ids.map(all))
    slim=wide<620||bar.scrollWidth>wide-(steps_().length?140:28)
    el.classList.toggle('slim',slim);el.classList.toggle('thumb',wide<620);el.classList.toggle('aside',wide>=620&&steps_().length>0)
    const phone=wide<620,every=phone?[...ids,...steps_()]:ids,cell=Math.max(48,(parseFloat(getComputedStyle(bar.querySelector('span')||bar).fontSize)||11)*4.6)
    el.style.setProperty('--cell',cell+'px')
    const [front,rest]=slim?share(every,Math.floor((wide-(phone?24:140))/cell)):[ids,[]]
    behind=rest;side.hidden=phone
    fill(bar,[...front.map(all),...rest.length?[more]:[]]);if(!phone)fill(side,steps_().map(all))
    if(opened==='more'&&!rest.length)opened=''
    const item=items.find(i=>i.id===opened)
    tray.hidden=!opened;tray.classList.toggle('moreTray',opened==='more')
    if(opened==='more')fill(tray,rest.map(all));else if(item)fill(tray,[item.tray]);else if(rest.length||tray.children.length)tray.replaceChildren()
    tray.setAttribute('aria-label',item?.name||t('More','Mehr'))
    for(const i of items)if(i.tray){const b=all(i.id);b.setAttribute('aria-expanded',String(i.id===opened));b.setAttribute('aria-controls',tray.id)}
    more.setAttribute('aria-expanded',String(opened==='more'||rest.includes(opened)));more.setAttribute('aria-controls',tray.id)
    if(held&&held!==document.activeElement&&el.contains(held))held.focus({preventScroll:true})
    // On a phone an open tray has the foot of the picture for itself.
    host.classList.toggle('dockOpen',phone&&!!opened)
    room()
    if(item&&opened!==seen)item.shown?.()
    seen=opened
  }
  function room(){host.style.setProperty('--dock',el.hidden?'0px':el.offsetHeight+'px')}
  const camera=()=>{const stage=photoNow(),off=!stage||!host.contains(stage.canvas);if(off!==shutter.hidden){shutter.hidden=off;draw()}}
  addEventListener('photostage',camera,{signal:gone.signal})
  // Escape closes an open tray before anything else.
  addEventListener('keydown',e=>{if(e.key==='Escape'&&opened&&host.clientWidth&&!document.pointerLockElement&&!e.defaultPrevented&&!host.querySelector('.photoMode')&&host.closest('dialog')?.contains(e.target)){e.preventDefault();e.stopImmediatePropagation();close()}},{capture:true,signal:gone.signal})
  tray.addEventListener('click',e=>{if(slim&&items.find(i=>i.id===opened)?.once&&e.target.closest('button,a'))close()})
  // A touch on the picture puts the list away that lies over it.
  host.addEventListener('pointerdown',e=>{if(host.clientWidth<620&&(opened==='more'||items.find(i=>i.id===opened)?.once)&&e.target.matches('canvas'))close()},{signal:gone.signal})
  const sizes=new ResizeObserver(entries=>{if(entries.some(e=>e.target===host))draw();else room()});sizes.observe(host);sizes.observe(el)
  const quiet=onLanguage(()=>{words();draw()})
  camera()
  return {el,set,open,close,get opened(){return opened},hide(off){el.hidden=off;side.classList.toggle('dockAway',off);if(off)opened='';draw()},
    remove(){gone.abort();sizes.disconnect();quiet?.();el.remove();side.remove();host.style.removeProperty('--dock');host.classList.remove('dockOpen')}}
}
/** A row of choices for a tray: [id, name, sign]. show(id) marks the one that is on. */
export function dockChoice(name,list,pick){
  const el=document.createElement('div');el.className='dockChoice';el.setAttribute('role','group');el.setAttribute('aria-label',name)
  for(const [id,text,sign] of list){const b=document.createElement('button');b.type='button';b.value=id;b.onclick=()=>pick(id);if(sign)b.append(createElement(sign));const s=document.createElement('span');s.textContent=text;b.append(s);el.append(b)}
  return Object.assign(el,{show(id){for(const b of el.children)b.setAttribute('aria-pressed',String(b.value===String(id)));return el}})
}
