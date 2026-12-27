import {createElement,RotateCcw,ZoomIn,ZoomOut} from 'lucide'
import {language,onLanguage} from './i18n.js'
import {ink} from './resolution/pen.js'
import {fullScreenButton,leaveFullScreen} from './fullScreen.js'
import './resolution.css'

const t=([en,de])=>language==='de'?de:en
const idsIn=svg=>new Set([...svg.matchAll(/data-part="(\w+)"/g)].map(m=>m[1]))

/**
 * The page on one ship in the ships register. ship gives everything that differs from ship to ship:
 * draw: a function for each sheet, cross with the place of the cut in at. sheets, notes, parts, proofs, sources, story, doubts: words, see texts.js of a ship.
 * reach: first and last place of the cut in feet, at: where it starts, place(x): name of the place, from: what the feet are counted from.
 * mini: left end and width of the lengthwise section, its top and its height, in drawing units.
 * foot: length of the foot in metres, if it is not the English one. 1 for a ship measured in metres.
 * shown: name of the switch for state.sail on the side view, if it is not the sails.
 * states: names of two states of the ship, changing: the sheets that show them. head, checked, rights: words and figures of the page.
 */
export function createDrawing(host,ship){
  const {draw,sheets,notes,parts,proofs,sources,story,doubts,changing,foot=.3048}=ship
  const make=(tag,name='',...inside)=>{
    const e=document.createElement(tag)
    if(name)e.className=name
    e.append(...inside.flat().filter(x=>x||x===0))
    return e
  }
  const button=(name,act,...inside)=>Object.assign(make('button',name,...inside),{type:'button',onclick:act})
  // The browser may refuse storage. The drawing then starts in colour.
  const kept=v=>{try{if(v!=null)localStorage.setItem('resolutionPen',v);return localStorage.getItem('resolutionPen')==='1'}catch{return false}}
  const state={sheet:'side',banks:false,sail:true,at:ship.at,part:null,pen:kept()},stage=make('div','resPaper'),label=make('span','resLabel'),key=make('div','resKey'),info=make('aside','resInfo'),chips=make('div','resChips'),bar=make('div','resBar'),options=make('div','resOptions'),note=make('p','resNote')
  const root=make('article','resolution')
  let svg,whole,view,where
  info.setAttribute('aria-live','polite')
  label.setAttribute('aria-hidden','true')

  /** Sheets on which a part can be seen in the chosen state, worked out once for each state. */
  const found={}
  const places=()=>found[state.banks]??=(()=>{
    const map={},add=(sheet,ids)=>{for(const id of ids)(map[id]??=new Set()).add(sheet)}
    for(const sheet of Object.keys(sheets))if(sheet!=='cross')add(sheet,idsIn(draw[sheet]({banks:state.banks,key:'f'})))
    for(const [id,part] of Object.entries(parts))if(part.cut!=null&&idsIn(draw.cross({at:part.cut,banks:state.banks,key:'f'})).has(id))add('cross',[id])
    return map
  })()

  const fit=box=>{
    const {clientWidth:w,clientHeight:h}=stage,scale=Math.max(box[2]/w,box[3]/h)
    return [box[0]-(w*scale-box[2])/2,box[1]-(h*scale-box[3])/2,w*scale,h*scale]
  }
  const show=()=>{
    svg.setAttribute('viewBox',view.join(' '))
    stage.classList.toggle('near',view[2]<whole[2]*.98)
    // Nails and other dots only once they can be told apart. The pen keeps its width at every size.
    const unit=view[2]/stage.clientWidth
    stage.classList.toggle('close',unit<1.5)
    svg.style.setProperty('--pen',unit)
  }
  function look(next){
    // Never farther out than the whole sheet, and always some of it in sight.
    const w=Math.min(whole[2],Math.max(whole[2]/24,next[2])),h=w*whole[3]/whole[2],keep=(v,a,l,s)=>Math.min(a+l-s,Math.max(a,v))
    view=[keep(next[0],whole[0],whole[2],w),keep(next[1],whole[1],whole[3],h),w,h]
    show()
  }
  function zoom(by,x=.5,y=.5){look([view[0]+view[2]*x*(1-1/by),view[1]+view[3]*y*(1-1/by),view[2]/by,view[3]/by])}
  function paint(keep=false){
    stage.querySelector('svg.resSheet')?.remove()
    const holder=make('div')
    const sheet=draw[state.sheet]({banks:state.banks,sail:state.sail,at:state.at,key:'r'})
    holder.innerHTML=state.pen?ink(sheet):sheet
    stage.classList.toggle('pen',state.pen)
    svg=holder.firstChild
    svg.classList.add('resSheet')
    svg.setAttribute('aria-label',t(sheets[state.sheet]))
    const box=svg.getAttribute('viewBox').split(' ').map(Number),old=view
    // Wide sheets need less height, but a long ship keeps room above and below it, so that zooming in shows more than a strip.
    stage.style.maxHeight=Math.max(280,stage.clientWidth*Math.max(.56,box[3]/box[2]))+'px'
    whole=fit(box)
    view=keep&&old?old:whole
    stage.prepend(svg)
    look(view)
    mark()
    listParts()
  }
  function mark(){
    svg.classList.toggle('pick',!!state.part&&!!svg.querySelector(`[data-part="${state.part}"]`))
    for(const g of svg.querySelectorAll('[data-part]'))g.classList.toggle('on',g.dataset.part===state.part)
  }
  function listParts(){
    const ids=[...new Set([...svg.querySelectorAll('[data-part]')].map(g=>g.dataset.part))].filter(id=>parts[id]).sort((a,b)=>t(parts[a].name).localeCompare(t(parts[b].name),language))
    chips.replaceChildren(...ids.map(id=>{
      const b=button('',()=>choose(id),make('i',parts[id].proof),t(parts[id].name))
      b.dataset.id=id
      b.setAttribute('aria-pressed',id===state.part)
      return b
    }))
  }
  const badge=proof=>make('span','resProof '+proof,t(proofs[proof]))
  function explain(){
    const part=parts[state.part]
    if(!part)return info.replaceChildren(make('h3','',t(['Tap a part','Teil antippen'])),make('p','',t(['Every part of the drawing is explained. The mark tells how sure it is.','Jeder Teil der Zeichnung wird erklärt. Die Marke zeigt, wie sicher er ist.'])),make('ul','resLegend',...Object.keys(proofs).map(k=>make('li','',badge(k)))))
    const other=[...places()[state.part]??[]].filter(s=>s!==state.sheet)
    info.replaceChildren(make('h3','',t(part.name)),badge(part.proof),make('p','',t(part.text)),
      part.from.length?make('p','resFrom',t(['Source: ','Quelle: ']),...part.from.flatMap((k,i)=>[i?', ':'',link(k)])):'',
      other.length?make('div','resOther',make('small','',t(['Also on','Auch auf'])),...other.map(s=>button('',()=>open(s,part),t(sheets[s])))):'')
  }
  const link=k=>Object.assign(make('a','',t(sources[k])),{href:sources[k][2],target:'_blank',rel:'noopener'})
  function choose(id){
    state.part=id===state.part?null:id
    mark()
    explain()
    for(const b of chips.children)b.setAttribute('aria-pressed',b.dataset.id===state.part)
  }
  function open(sheet,part){
    state.sheet=sheet
    if(sheet==='cross'&&part?.cut!=null)state.at=part.cut
    tools()
    paint()
    explain()
  }
  function tools(){
    bar.replaceChildren(...Object.entries(sheets).map(([id,name])=>{
      const b=button('',()=>open(id),t(name))
      b.setAttribute('aria-pressed',id===state.sheet)
      return b
    }))
    const pick=(on,name,act)=>{
      const b=button('',act,name)
      b.setAttribute('aria-pressed',on)
      return b
    }
    const turn=banks=>()=>{state.banks=banks;tools();paint(true);explain()}
    options.replaceChildren(
      changing.has(state.sheet)?make('div','resSwitch',pick(!state.banks,t(ship.states[0]),turn(false)),pick(state.banks,t(ship.states[1]),turn(true))):'',
      state.sheet==='side'?pick(state.sail,t(ship.shown||['Sails','Segel']),()=>{state.sail=!state.sail;tools();paint(true)}):'',
      pick(state.pen,t(['Black and white line drawing','Strichzeichnung in Schwarzweiß']),()=>{state.pen=!state.pen;kept(state.pen?'1':'0');tools();paint(true)}))
    note.textContent=t(notes[state.sheet])
    key.hidden=state.sheet!=='cross'
    if(!key.hidden)cutKey()
  }
  function cutKey(){
    const slider=Object.assign(make('input'),{type:'range',min:ship.reach[0],max:ship.reach[1],step:.5,value:state.at}),small=make('div','resMini'),out=make('output')
    // The small lengthwise section shows where the ship is cut. Slider and drawing share the same measure.
    small.innerHTML=draw.long({banks:state.banks,key:'m'}).replace(/data-part/g,'data-of')
    const mini=small.firstChild,cut=document.createElementNS('http://www.w3.org/2000/svg','line'),[left,wide,top,high]=ship.mini
    mini.setAttribute('aria-hidden','true')
    mini.removeAttribute('role')
    for(const [k,v] of Object.entries({y1:top,y2:top+high-30,class:'resCut'}))cut.setAttribute(k,v)
    mini.append(cut)
    const tell=()=>{
      cut.setAttribute('x1',state.at*10)
      cut.setAttribute('x2',state.at*10)
      const metres=(state.at*foot).toLocaleString(language,{maximumFractionDigits:1})
      out.textContent=t(ship.place(state.at))+' · '+t([`${foot===1?metres+' m':state.at+' feet'} from ${ship.from[0]}`,`${metres} m ${ship.from[1]}`])
      slider.setAttribute('aria-valuetext',out.textContent)
    }
    const move=x=>{
      state.at=Math.min(ship.reach[1],Math.max(ship.reach[0],Math.round(x*2)/2))
      slider.value=state.at
      tell()
      paint(true)
    }
    slider.setAttribute('aria-label',t(['Place of the cut','Ort des Schnitts']))
    slider.oninput=()=>move(+slider.value)
    small.onpointerdown=small.onpointermove=e=>{
      if(e.type==='pointermove'&&!e.buttons)return
      const r=mini.getBoundingClientRect()
      move((left+(e.clientX-r.left)/r.width*wide)/10)
    }
    // Both ends of the slider lie below the places on the small section that they stand for.
    mini.style.aspectRatio=wide+'/'+high
    slider.style.marginLeft=`calc(${(ship.reach[0]*10-left)/wide*100}% - 8px)`
    slider.style.width=`calc(${(ship.reach[1]-ship.reach[0])*1000/wide}% + 16px)`
    tell()
    key.replaceChildren(small,slider,out)
  }

  // Drag, pinch and buttons. The wheel alone keeps scrolling the page.
  const fingers=new Map()
  let moved=0,spread=0
  stage.onpointerdown=e=>{
    if(e.target.closest('button'))return
    fingers.set(e.pointerId,[e.clientX,e.clientY])
    if(fingers.size===1)moved=0
    spread=0
  }
  stage.onpointermove=e=>{
    const last=fingers.get(e.pointerId)
    if(!last){
      const id=e.target.closest('[data-part]')?.dataset.part
      if(id!==where){where=id;label.textContent=parts[id]?t(parts[id].name):''}
      return
    }
    const box=stage.getBoundingClientRect(),dx=e.clientX-last[0],dy=e.clientY-last[1]
    moved+=Math.abs(dx)+Math.abs(dy)
    fingers.set(e.pointerId,[e.clientX,e.clientY])
    if(moved>6&&!stage.hasPointerCapture(e.pointerId))stage.setPointerCapture(e.pointerId)
    if(fingers.size===1)return look([view[0]-dx*view[2]/box.width,view[1]-dy*view[3]/box.height,view[2],view[3]])
    const [a,b]=[...fingers.values()],now=Math.hypot(a[0]-b[0],a[1]-b[1])
    if(spread)zoom(now/spread,((a[0]+b[0])/2-box.left)/box.width,((a[1]+b[1])/2-box.top)/box.height)
    spread=now
  }
  stage.onpointerup=stage.onpointercancel=stage.onpointerleave=e=>{
    fingers.delete(e.pointerId)
    spread=0
    if(e.type==='pointerleave')label.textContent=where=''
  }
  stage.onclick=e=>{
    const id=e.target.closest('[data-part]')?.dataset.part
    if(moved<=6&&!e.target.closest('button')&&(id?parts[id]:state.part))choose(id||state.part)
  }
  const wheel=e=>{
    if(!e.ctrlKey&&!e.metaKey)return
    e.preventDefault()
    const box=stage.getBoundingClientRect()
    zoom(Math.exp(-e.deltaY*.006),(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height)
  }
  stage.addEventListener('wheel',wheel,{passive:false})
  stage.tabIndex=0
  stage.onkeydown=e=>{
    const step=view[2]*.08,go={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[e.key]
    if(e.target!==stage)return
    if(go)look([view[0]+go[0],view[1]+go[1],view[2],view[3]])
    else if(e.key==='+')zoom(1.4)
    else if(e.key==='-')zoom(1/1.4)
    else return
    e.preventDefault()
    e.stopPropagation()
  }

  function checked(){
    const n=(v,d=1)=>v.toLocaleString(language,{minimumFractionDigits:d,maximumFractionDigits:d}),off=(is,was)=>`${n(Math.abs(is-was)/was*100)} %`
    const row=(tag,...cells)=>make('tr','',...cells.map((c,i)=>i?make(tag,'',c):Object.assign(make('th','',c),{scope:tag==='th'?'col':'row'})))
    const inches=v=>language==='de'?v.replace('ft','Fuß').replace('in','Zoll'):v
    // Every row: name, the figure as written, the same in feet, the drawing in feet. A plain number such as the tonnage has no unit.
    return make('div','resTable',make('table','',make('thead','',row('th',t(['Measure','Maß']),t(ship.checked.written),t(['Measured on this page’s drawing','In der Zeichnung dieser Seite gemessen']),t(['Difference','Abweichung']))),
      make('tbody','',...ship.checked.rows.map(([name,old,was,is,plain])=>row('td',t(name),inches(old),plain?n(is,0):foot===1?`${n(is)} m`:`${n(is)} ${t(['ft','Fuß'])} (${n(is*foot,2)} m)`,off(is,was))))))
  }
  // The full screen holds the drawing with its switches and what is said about the chosen part.
  const draws=make('div','resDraw',make('div','resLeft',options,key,stage,note),info),full=on=>on?draws.prepend(bar):draws.before(bar)
  const words=()=>{
    leaveFullScreen()
    root.replaceChildren(
      make('div','resHead',make('small','',t(ship.head.small)),make('h2','',t(ship.head.title)),make('p','',t(ship.head.text)),
        make('dl','resFacts',...ship.head.facts.map(([a,b])=>make('div','',make('dt','',t(a)),make('dd','',t(b)))))),
      bar,draws,
      make('details','resAll',make('summary','',t(['All parts on this sheet','Alle Teile auf diesem Blatt'])),chips),
      make('section','',make('h3','',t(ship.checked.title||['Checked against the original','Am Original geprüft'])),make('p','',t(ship.checked.text)),checked(),make('h4','',t(['What stays uncertain','Was unsicher bleibt'])),make('ul','',...doubts.map(d=>make('li','',t(d))))),
      make('section','',make('h3','',t(['The life of the ship','Das Leben des Schiffes'])),make('ol','resStory',...story.map(([year,name,text])=>make('li','',make('time','',year),make('div','',make('strong','',t(name)),make('p','',t(text))))))),
      make('section','',make('h3','',t(['Sources','Quellen'])),make('ul','',...Object.keys(sources).map(k=>make('li','',link(k)))),make('p','resFine',t(ship.rights))))
    stage.setAttribute('aria-label',t(['Drawing. Arrow keys move, plus and minus zoom.','Zeichnung. Pfeiltasten verschieben, Plus und Minus vergrößern und verkleinern.']))
    const control=(icon,name,act)=>{
      const b=button('',act,createElement(icon))
      b.setAttribute('aria-label',t(name))
      b.title=t(name)
      return b
    }
    stage.replaceChildren(label,make('div','resZoom',control(ZoomIn,['Zoom in','Vergrößern'],()=>zoom(1.6)),control(ZoomOut,['Zoom out','Verkleinern'],()=>zoom(1/1.6)),fullScreenButton(draws,full),Object.assign(control(RotateCcw,['Show the whole sheet again','Wieder das ganze Blatt zeigen'],()=>look(whole)),{className:'resBack'})))
    tools()
    paint()
    explain()
  }
  host.replaceChildren(root)
  const stop=onLanguage(words)
  // On the page the height follows the width. Only in full screen it changes by itself.
  const size=()=>stage.clientWidth+(draws.classList.contains('wholeScreen')?'/'+stage.clientHeight:'')
  let last=size()
  const watch=new ResizeObserver(()=>{
    if(size()===last||!stage.clientWidth)return
    last=size()
    paint(stage.classList.contains('near'))
  })
  watch.observe(stage)
  return ()=>{
    stop()
    watch.disconnect()
    root.remove()
  }
}
