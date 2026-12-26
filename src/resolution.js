import {createElement,Maximize,ZoomIn,ZoomOut} from 'lucide'
import {language,onLanguage} from './i18n.js'
import {side,long,cross,crossReach,deckUpper,deckGun,deckLower,deckHold,ends,fittings,ink} from './resolution/draw.js'
import {check,recorded,spars,fx} from './resolution/plan.js'
import {proofs,sources,sheets,notes,parts,nameYards,story,doubts} from './resolution/texts.js'
import './resolution.css'

const t=([en,de])=>language==='de'?de:en
const draw={side,long,cross:o=>cross(o.at,o),upper:deckUpper,gun:deckGun,lower:deckLower,hold:deckHold,ends,fittings}
/** Sheets that look different with Banks's works, and those that stay the same. */
const changing=new Set(['side','long','cross','upper','ends'])
const idsIn=svg=>new Set([...svg.matchAll(/data-part="(\w+)"/g)].map(m=>m[1]))
nameYards(spars)

/** The page on Cook's Resolution in the ships register: drawings from src/resolution, words from texts.js. */
export function createSpecial(host){
  const make=(tag,name='',...inside)=>{
    const e=document.createElement(tag)
    if(name)e.className=name
    e.append(...inside.flat().filter(x=>x||x===0))
    return e
  }
  const button=(name,act,...inside)=>Object.assign(make('button',name,...inside),{type:'button',onclick:act})
  // The browser may refuse storage. The drawing then starts in colour.
  const kept=v=>{try{if(v!=null)localStorage.setItem('resolutionPen',v);return localStorage.getItem('resolutionPen')==='1'}catch{return false}}
  const state={sheet:'side',banks:false,sail:true,at:62,part:null,pen:kept()},stage=make('div','resPaper'),label=make('span','resLabel'),key=make('div','resKey'),info=make('aside','resInfo'),chips=make('div','resChips'),bar=make('div','resBar'),options=make('div','resOptions'),note=make('p','resNote')
  const root=make('article','resolution')
  let svg,whole,view,where
  info.setAttribute('aria-live','polite')
  label.setAttribute('aria-hidden','true')

  /** Sheets on which a part can be seen in the chosen state, worked out once for each state. */
  const found={}
  const places=()=>found[state.banks]??=(()=>{
    const map={},add=(sheet,ids)=>{for(const id of ids)(map[id]??=new Set()).add(sheet)}
    for(const sheet of Object.keys(sheets))if(sheet!=='cross')add(sheet,idsIn(draw[sheet]({banks:state.banks,key:'f'})))
    for(const [id,part] of Object.entries(parts))if(part.cut!=null&&idsIn(cross(part.cut,{banks:state.banks,key:'f'})).has(id))add('cross',[id])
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
    // Wide sheets need less height.
    stage.style.maxHeight=Math.max(220,stage.clientWidth*box[3]/box[2])+'px'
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
  /** Name of the place where the cross-section cuts. */
  const place=x=>t([[fx(440),'Bread room','Brotkammer'],[fx(580),'After platform','Hintere Plattform'],[fx(660),'After hold','Hinterer Laderaum'],[fx(726),'Pumps and main mast','Pumpen und Großmast'],[fx(905),'Main hold','Laderaum'],[fx(1043),'Galley','Kombüse'],[200,'Magazine and fore mast','Pulverkammer und Fockmast']].find(p=>x<p[0]).slice(1))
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
      changing.has(state.sheet)?make('div','resSwitch',pick(!state.banks,t(['As she sailed, July 1772','Bei der Abfahrt, Juli 1772']),turn(false)),pick(state.banks,t(['Spring 1772, built up for Banks','Frühjahr 1772, für Banks aufgestockt']),turn(true))):'',
      state.sheet==='side'?pick(state.sail,t(['Sails','Segel']),()=>{state.sail=!state.sail;tools();paint(true)}):'',
      pick(state.pen,t(['Black and white line drawing','Strichzeichnung in Schwarzweiß']),()=>{state.pen=!state.pen;kept(state.pen?'1':'0');tools();paint(true)}))
    note.textContent=t(notes[state.sheet])
    key.hidden=state.sheet!=='cross'
    if(!key.hidden)cutKey()
  }
  function cutKey(){
    const slider=Object.assign(make('input'),{type:'range',min:crossReach[0],max:crossReach[1],step:.5,value:state.at}),small=make('div','resMini'),out=make('output')
    // The small lengthwise section shows where the ship is cut. Slider and drawing share the same measure.
    small.innerHTML=long({banks:state.banks,key:'m'}).replace(/data-part/g,'data-of')
    const mini=small.firstChild,cut=document.createElementNS('http://www.w3.org/2000/svg','line'),span=[-190,1500]
    mini.setAttribute('aria-hidden','true')
    mini.removeAttribute('role')
    for(const [k,v] of Object.entries({y1:-505,y2:30,class:'resCut'}))cut.setAttribute(k,v)
    mini.append(cut)
    const tell=()=>{
      cut.setAttribute('x1',state.at*10)
      cut.setAttribute('x2',state.at*10)
      const metres=(state.at*.3048).toLocaleString(language,{maximumFractionDigits:1})
      out.textContent=place(state.at)+' · '+t([`${state.at} feet from the after end of the lower deck`,`${metres} m vom hinteren Ende des unteren Decks`])
      slider.setAttribute('aria-valuetext',out.textContent)
    }
    const move=x=>{
      state.at=Math.min(crossReach[1],Math.max(crossReach[0],Math.round(x*2)/2))
      slider.value=state.at
      tell()
      paint(true)
    }
    slider.setAttribute('aria-label',t(['Place of the cut','Ort des Schnitts']))
    slider.oninput=()=>move(+slider.value)
    small.onpointerdown=small.onpointermove=e=>{
      if(e.type==='pointermove'&&!e.buttons)return
      const r=mini.getBoundingClientRect()
      move((span[0]+(e.clientX-r.left)/r.width*span[1])/10)
    }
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
    const got=check(),n=(v,d=1)=>v.toLocaleString(language,{minimumFractionDigits:d,maximumFractionDigits:d}),feet=(v,m=v)=>`${n(v)} ${t(['ft','Fuß'])} (${n(m*.3048,2)} m)`
    const rows=[[['Length on the lower deck','Länge im unteren Deck'],'110 ft 8 in',recorded.deck,got.deck],[['The same on the deck plan','Dieselbe im Decksplan'],'110 ft 8 in',recorded.deck,got.deckPlan],[['Greatest breadth','Größte Breite'],'30 ft 5½ in',recorded.breadth,got.breadth],[['The same on the deck plan','Dieselbe im Decksplan'],'30 ft 5½ in',recorded.breadth,got.planBreadth],[['Depth in hold','Raumtiefe'],'13 ft 1½ in',recorded.hold,got.hold]]
    const row=(tag,...cells)=>make('tr','',...cells.map((c,i)=>i?make(tag,'',c):Object.assign(make('th','',c),{scope:tag==='th'?'col':'row'})))
    const inches=v=>language==='de'?v.replace('ft','Fuß').replace('in','Zoll'):v
    return make('div','resTable',make('table','',make('thead','',row('th',t(['Measure','Maß']),t(['Written in 1771 and 1772','1771 und 1772 notiert']),t(['Measured on this page’s drawing','In der Zeichnung dieser Seite gemessen']),t(['Difference','Abweichung']))),
      make('tbody','',...rows.map(([name,old,was,is])=>row('td',t(name),inches(old),feet(is),`${n(Math.abs(is-was)/was*100)} %`)),row('td',t(['Tonnage by the old rule','Tonnage nach alter Regel']),'462',n(got.tons,0),`${n(Math.abs(got.tons-462)/462*100)} %`))))
  }
  const words=()=>{
    root.replaceChildren(
      make('div','resHead',make('small','',t(['Special · Whitby 1770 to 1782','Spezial · Whitby 1770 bis 1782'])),make('h2','',t(['Cook’s Resolution in detail','Cooks Resolution im Detail'])),
        make('p','',t(['James Cook wrote that she suited the voyage as well as if she had been built for it. These drawings are new. Their lines were measured on four plans which the Navy drew at Deptford in 1771 and 1772 and which are kept in Greenwich.','James Cook schrieb, sie eigne sich für die Reise so gut, als wäre sie dafür gebaut worden. Diese Zeichnungen sind neu. Ihre Linien wurden in vier Plänen gemessen, die die Marine 1771 und 1772 in Deptford zeichnete und die in Greenwich liegen.'])),
        make('dl','resFacts',...[[['Lower deck','Unteres Deck'],['110 ft 8 in · 33.7 m','33,7 m']],[['Breadth','Breite'],['30 ft 5½ in · 9.3 m','9,3 m']],[['Burthen','Tragfähigkeit'],['462 tons','462 Tonnen (alte Rechnung)']],[['Draught at sailing','Tiefgang bei Abfahrt'],['15 ft 10 in · 4.8 m','4,8 m']],[['Crew','Besatzung'],['112','112']],[['Guns','Kanonen'],['12, and 12 swivels','12, dazu 12 Drehbassen']]].map(([a,b])=>make('div','',make('dt','',t(a)),make('dd','',t(b)))))),
      bar,make('div','resDraw',make('div','resLeft',options,key,stage,note),info),
      make('details','resAll',make('summary','',t(['All parts on this sheet','Alle Teile auf diesem Blatt'])),chips),
      make('section','',make('h3','',t(['Checked against the original','Am Original geprüft'])),make('p','',t(['The figures stand on the plans themselves. The drawings were also laid over the pictures of the plans: hull, decks, ports, masts and cabin walls fall on the old lines. In the literature 35 feet 3½ inches is often given for the breadth. The plan has 30 feet 5½ inches, and only that gives 462 tons.','Die Zahlen stehen auf den Plänen selbst. Die Zeichnungen wurden außerdem über die Bilder der Pläne gelegt: Rumpf, Decks, Pforten, Masten und Kammerwände liegen auf den alten Linien. In der Literatur steht oft eine Breite von 35 Fuß 3½ Zoll. Der Plan nennt 30 Fuß 5½ Zoll, und nur damit ergeben sich 462 Tonnen.'])),checked(),make('h4','',t(['What stays uncertain','Was unsicher bleibt'])),make('ul','',...doubts.map(d=>make('li','',t(d))))),
      make('section','',make('h3','',t(['The life of the ship','Das Leben des Schiffes'])),make('ol','resStory',...story.map(([year,name,text])=>make('li','',make('time','',year),make('div','',make('strong','',t(name)),make('p','',t(text))))))),
      make('section','',make('h3','',t(['Sources','Quellen'])),make('ul','',...Object.keys(sources).map(k=>make('li','',link(k)))),make('p','resFine',t(['The four plans are in Royal Museums Greenwich. The links show the originals. No picture of them is copied here.','Die vier Pläne liegen in den Royal Museums Greenwich. Die Links zeigen die Originale. Kein Bild davon ist hier übernommen.']))))
    stage.setAttribute('aria-label',t(['Drawing. Arrow keys move, plus and minus zoom.','Zeichnung. Pfeiltasten verschieben, Plus und Minus vergrößern und verkleinern.']))
    const control=(icon,name,act)=>{
      const b=button('',act,createElement(icon))
      b.setAttribute('aria-label',t(name))
      b.title=t(name)
      return b
    }
    stage.replaceChildren(label,make('div','resZoom',control(ZoomIn,['Zoom in','Vergrößern'],()=>zoom(1.6)),control(ZoomOut,['Zoom out','Verkleinern'],()=>zoom(1/1.6)),control(Maximize,['Whole sheet','Ganzes Blatt'],()=>look(whole))))
    tools()
    paint()
    explain()
  }
  host.replaceChildren(root)
  const stop=onLanguage(words)
  let width=stage.clientWidth
  const watch=new ResizeObserver(()=>{
    if(stage.clientWidth===width||!stage.clientWidth)return
    width=stage.clientWidth
    paint()
  })
  watch.observe(stage)
  return ()=>{
    stop()
    watch.disconnect()
    root.remove()
  }
}
