import {createElement,ChevronLeft,ChevronRight,Maximize,Minus,Pause,Play,Plus} from 'lucide'
import {readingTime} from './readingTime.js'
import {animate,colours,engineDrawing} from './steamEngine/drawing.js'
import {atmosphere,boiler,createEngine,falling,topTurn,valves} from './steamEngine/motion.js'
import {parts,tour} from './steamEngine/texts.js'
import './steamEngine.css'

const TAU=2*Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),whole=tour[0][0],shape=960/565
const speeds=[[.06,'1/16'],[.125,'1/8'],[.25,'1/4'],[.5,'1/2'],[1,'1']]

/** Watt's engine of 1788 at work: a section that runs, with a guided tour, all parts, gauges and an indicator diagram. */
export function steamEngine(section,{t,make,drawing,name}){
  const engine=createEngine(),s=engine.state,still=matchMedia('(prefers-reduced-motion: reduce)').matches
  const el=(tag,className,...inside)=>{const x=make(tag);x.className=className;x.append(...inside.filter(Boolean));return x}
  const button=(icon,label,act,words)=>{
    const b=el('button','',icon&&createElement(icon),words)
    b.type='button'
    b.setAttribute('aria-label',label)
    b.title=label
    b.onclick=act
    return b
  }
  section.className='enginePage'
  const paper=el('div','enginePaper'),now=el('p','engineNow'),zoom=el('div','engineZoom'),text=el('div','engineText'),steps=el('div','engineSteps')
  paper.innerHTML=engineDrawing(name)
  const svg=paper.querySelector('svg'),draw=animate(svg),signs=svg.querySelector('[data-at=signs]')
  let playing=!still,speed=.5,view=[...whole],goal=null,step=0,picked=null,guided=false,next=0,time=0

  // Numbers on the parts keep their size on the screen.
  signs.innerHTML=parts.map(([id],i)=>`<g class="engineSign" data-part="${id}"><circle r="9.500"/><text text-anchor="middle" dy=".36em">${i+1}</text></g>`).join('')
  const marks=[...signs.children]
  function look(){
    const [x,y,w]=view,h=w/shape
    svg.setAttribute('viewBox',`${(x-w/2).toFixed(1)} ${(y-h/2).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`)
    paper.classList.toggle('near',w<whole[2]-1)
  }
  const reach=v=>{
    const w=clamp(v[2],70,whole[2]),free=(whole[2]-w)/2
    return [clamp(v[0],whole[0]-free,whole[0]+free),clamp(v[1],whole[1]-free/shape,whole[1]+free/shape),w]
  }
  const zoomBy=(f,at=view)=>{goal=null;const w=clamp(view[2]*f,70,whole[2]),k=w/view[2];view=reach([at[0]+(view[0]-at[0])*k,at[1]+(view[1]-at[1])*k,w]);show()}
  const point=e=>{const r=svg.getBoundingClientRect();return [view[0]+((e.clientX-r.left)/r.width-.5)*view[2],view[1]+((e.clientY-r.top)/r.height-.5)*view[2]/shape]}

  // The text beside the drawing: a step of the tour or one part.
  function focus(ids){
    svg.classList.toggle('picked',!!ids.length)
    for(const g of svg.querySelectorAll('.part'))g.classList.toggle('on',ids.includes(g.dataset.part))
    for(const m of marks)m.classList.toggle('on',ids.includes(m.dataset.part))
  }
  function tell(){
    const part=picked&&parts.find(p=>p[0]===picked),[,ids,,en,de,english,german]=tour[step]
    text.replaceChildren(make('h3',part?parts.indexOf(part)+1+' · '+t(part[2],part[3]):t(en,de)),make('p',part?t(part[4],part[5]):t(english,german)))
    focus(part?[picked]:ids)
    for(const [i,b] of [...steps.children].entries())b.setAttribute('aria-current',i===step&&!part?'step':'false')
    before.disabled=!part&&!step
    after.disabled=!part&&step===tour.length-1
    for(const b of list.children)b.setAttribute('aria-pressed',String(b.dataset.part===picked))
    guide.replaceChildren(createElement(guided?Pause:Play),guided?t('Pause tour','Rundgang anhalten'):t('Play tour','Rundgang abspielen'))
  }
  function go(i){
    step=clamp(i,0,tour.length-1)
    picked=null
    const [where,,pace,,,english,german,at]=tour[step]
    goal=[...where]
    setSpeed(pace)
    if(at!==undefined)engine.turnTo((topTurn+at*TAU)%TAU)
    next=performance.now()+readingTime(t(english,german),9000)
    if(still){view=goal;goal=null}
    tell()
    show()
  }
  function pick(id){
    picked=picked===id?null:id
    guided=false
    tell()
    show()
  }
  const manual=i=>{guided=false;go(i)}
  const before=button(ChevronLeft,t('Previous step','Voriger Schritt'),()=>manual(picked?step:step-1)),after=button(ChevronRight,t('Next step','Nächster Schritt'),()=>manual(picked?step:step+1))
  const guide=el('button','engineGuide')
  guide.type='button'
  guide.onclick=()=>{
    guided=!guided
    if(guided){play(true);go(step===tour.length-1?0:step)}
    else tell()
  }
  steps.append(...tour.map(([,,,en,de],i)=>{
    const b=button(null,t(en,de),()=>manual(i))
    return b
  }))

  // Controls of the engine itself.
  const run=el('button','enginePlay')
  run.type='button'
  function play(on){
    playing=on
    run.replaceChildren(createElement(on?Pause:Play),on?t('Stop','Anhalten'):t('Start','Starten'))
  }
  run.onclick=()=>{play(!playing);if(!playing&&guided){guided=false;tell()}}
  const field=(label,input,out)=>{const x=el('label','',make('span',label),out,input);input.addEventListener('keydown',e=>{if(e.key.startsWith('Arrow'))e.stopPropagation()});return x}
  const range=(max,value,at)=>Object.assign(document.createElement('input'),{type:'range',min:0,max,step:at,value})
  const fill=input=>input.style.setProperty('--pct',input.value/input.max*100+'%')
  const pace=document.createElement('select')
  pace.append(...speeds.map(([v,words])=>new Option(v===1?t('Real speed','Echtes Tempo'):t(words+' speed',words+' Tempo'),v)))
  const setSpeed=v=>{speed=v;pace.value=v}
  pace.onchange=()=>{speed=+pace.value}
  const hand=range(360,0,1),load=range(43,s.machines,1),driven=make('output')
  hand.oninput=()=>{play(false);if(guided){guided=false;tell()}engine.turnTo((topTurn+hand.value*TAU/360)%TAU);fill(hand);show()}
  load.oninput=()=>{s.machines=+load.value;driven.textContent=load.value;fill(load)}
  driven.textContent=s.machines
  const numbers=Object.assign(document.createElement('input'),{type:'checkbox',checked:matchMedia('(min-width: 900px)').matches})
  const count=()=>signs.toggleAttribute('hidden',!numbers.checked)
  numbers.onchange=count
  const controls=el('div','engineControls',run,field(t('Speed','Tempo'),pace),field(t('Turn by hand','Von Hand drehen'),hand),field(t('Polishing machines driven','Angetriebene Poliermaschinen'),load,driven),field(t('Numbers','Nummern'),numbers))

  const list=el('div','engineParts',...parts.map(([id,,en,de],i)=>{
    const b=button(null,t(en,de),()=>{pick(id);if(picked)text.scrollIntoView({block:'nearest',behavior:still?'auto':'smooth'})})
    b.dataset.part=id
    b.append(make('b',String(i+1)),make('span',t(en,de)))
    return b
  }))

  // Gauges and the diagram that Watt's own indicator drew: pressure above the piston against its place.
  const gauges=el('dl','engineGauges'),values=[[t('Double strokes','Doppelhübe'),t('per minute','pro Minute')],[t('Flywheel','Schwungrad'),t('turns per minute','Umdrehungen pro Minute')],[t('Pressure above','Druck oben'),'bar'],[t('Pressure below','Druck unten'),'bar'],[t('Power of the steam','Leistung des Dampfs'),'kW']].map(([label,unit])=>{
    const value=make('strong'),row=el('div','',make('dt',label),el('dd','',value,' '+unit))
    gauges.append(row)
    return value
  })
  const number=(v,digits)=>v.toLocaleString(t('en','de'),{minimumFractionDigits:digits,maximumFractionDigits:digits})
  const chart=el('figure','engineChart'),X=v=>34+v*216,Y=p=>112-p/boiler*98
  chart.innerHTML=`<svg viewBox="0 0 262 140" role="img" aria-label="${t('Pressure above the piston during one round','Druck über dem Kolben während einer Runde')}"><path class="axis" d="M34 8V112H254"/><path class="air" d="M34 ${Y(atmosphere)}H254"/><text x="252" y="${Y(atmosphere)-4}" text-anchor="end">${t('pressure of the air','Luftdruck')}</text><text x="29" y="${Y(100)+3}" text-anchor="end">1</text><text x="29" y="115" text-anchor="end">0</text><text x="34" y="126">${t('piston at the top','Kolben oben')}</text><text x="252" y="126" text-anchor="end">${t('at the bottom','unten')}</text><text x="8" y="60" transform="rotate(-90 8 60)" text-anchor="middle">bar</text><path class="loop"/><path class="trace"/><circle r="3.500"/></svg>`
  chart.append(make('figcaption',t('Pressure above the piston. The larger the area inside the loop, the more work one stroke does. Watt’s workshop drew such diagrams with an instrument, the indicator, and kept it secret for years.','Druck über dem Kolben. Je größer die Fläche in der Schleife, desto mehr Arbeit leistet ein Hub. Watts Werkstatt zeichnete solche Diagramme mit einem Gerät, dem Indikator, und hielt es jahrelang geheim.')))
  const loop=chart.querySelector('.loop'),trace=chart.querySelector('.trace'),dot=chart.querySelector('circle')
  const line=points=>points.length?'M'+points.filter((_,i)=>!(i%4)||i===points.length-1).map(([x,p])=>X(x).toFixed(1)+' '+Y(p).toFixed(1)).join('L'):''

  let slow=0
  /** Shows the engine as it stands. */
  function show(){
    look()
    const joints=draw(s,time),small=view[2]/(svg.clientWidth||960)*.98
    parts.forEach(([,at],i)=>{
      const [x,y]=typeof at==='function'?at(joints):at
      marks[i].setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${small.toFixed(3)})`)
    })
    const {down,up}=valves(s.turn),phrase=down?t('Steam above, vacuum below: the piston goes down','Dampf oben, Vakuum unten: Der Kolben sinkt'):up?t('Steam below, vacuum above: the piston rises','Dampf unten, Vakuum oben: Der Kolben steigt'):t('The valves change over, the flywheel carries on','Die Ventile wechseln, das Schwungrad läuft weiter')
    if(now.textContent!==phrase)now.textContent=phrase
    if(document.activeElement!==hand||playing){hand.value=Math.round(((s.turn-topTurn)/TAU+1)%1*360);fill(hand)}
    if(performance.now()-slow<120&&playing)return
    slow=performance.now()
    ;[number(s.speed*60/TAU,0),number(s.speed*120/TAU,0),number(s.above/100,2),number(s.below/100,2),number(s.power,1)].forEach((v,i)=>{values[i].textContent=v})
    if(s.last)loop.setAttribute('d',line(s.last)+'Z')
    trace.setAttribute('d',line(s.trace))
    const [x,p]=s.trace.at(-1)||[0,s.above]
    dot.setAttribute('cx',X(x));dot.setAttribute('cy',Y(p))
  }

  // The loop rests while the drawing is out of sight and ends when the page is left.
  let seen=false,frame=0,last=0
  function tick(at){
    frame=0
    if(!section.isConnected){watch.disconnect();return}
    const by=Math.min(.1,(at-last)/1000)
    last=at
    if(goal){
      const f=1-Math.exp(-by*4)
      view=view.map((v,i)=>v+(goal[i]-v)*f)
      if(Math.abs(view[2]-goal[2])<.4&&Math.hypot(view[0]-goal[0],view[1]-goal[1])<.4){view=goal;goal=null}
    }
    if(playing){time+=by*Math.max(.35,speed);engine.run(by*speed)}
    if(guided&&at>next){if(step<tour.length-1)go(step+1);else{guided=false;tell()}}
    if(playing||goal)show()
    if(seen)frame=requestAnimationFrame(tick)
  }
  const watch=new IntersectionObserver(entries=>{
    seen=entries.at(-1).isIntersecting
    if(seen&&!frame){last=performance.now();frame=requestAnimationFrame(tick)}
  })

  // Drag to move, two fingers or ctrl and wheel to zoom, tap to name a part.
  const fingers=new Map()
  let moved=0,spread=0
  svg.onpointerdown=e=>{
    fingers.set(e.pointerId,[e.clientX,e.clientY])
    if(fingers.size===1)moved=0
    spread=0
  }
  svg.onpointermove=e=>{
    const was=fingers.get(e.pointerId)
    if(!was)return
    const k=view[2]/svg.clientWidth,dx=e.clientX-was[0],dy=e.clientY-was[1]
    moved+=Math.hypot(dx,dy)
    fingers.set(e.pointerId,[e.clientX,e.clientY])
    if(moved<5)return
    if(!svg.hasPointerCapture(e.pointerId))svg.setPointerCapture(e.pointerId)
    goal=null
    view=reach([view[0]-dx*k/fingers.size,view[1]-dy*k/fingers.size,view[2]])
    if(fingers.size===2){
      const [a,b]=[...fingers.values()],wide=Math.hypot(a[0]-b[0],a[1]-b[1])
      if(spread)zoomBy(spread/wide,point({clientX:(a[0]+b[0])/2,clientY:(a[1]+b[1])/2}))
      spread=wide
    }
    if(!playing)show()
  }
  svg.onpointerup=svg.onpointercancel=e=>{fingers.delete(e.pointerId);spread=0}
  svg.onclick=e=>{
    if(moved>=5)return
    const id=e.target.closest('[data-part]')?.dataset.part
    if(id)pick(id)
    else if(picked)pick(picked)
  }
  svg.addEventListener('wheel',e=>{
    if(!e.ctrlKey&&!e.metaKey)return
    e.preventDefault()
    zoomBy(Math.exp(clamp(e.deltaY,-60,60)*.006),point(e))
  },{passive:false})
  zoom.append(button(Plus,t('Zoom in','Vergrößern'),()=>zoomBy(.7)),button(Minus,t('Zoom out','Verkleinern'),()=>zoomBy(1/.7)),button(Maximize,t('Whole engine','Ganze Maschine'),()=>{goal=[...whole];if(still){view=goal;goal=null;show()}}))

  const key=el('p','engineKey',...[['steam','Fresh steam','Frischer Dampf'],['spent','Spent steam','Verbrauchter Dampf'],['cold','Cold water','Kaltes Wasser'],['warm','Warm water','Warmes Wasser']].map(([id,en,de])=>{
    const i=make('i')
    i.style.background=colours[id]
    return el('span','',i,t(en,de))
  }))
  const more=el('button','engineDrawingLink',t('Engraving of such an engine','Stich einer solchen Maschine'),createElement(ChevronRight))
  more.type='button'
  more.onclick=drawing
  paper.append(now,zoom)
  section.append(el('div','engineHead',make('h2',name),make('p',t('Boulton & Watt, 1788. The first engine with a centrifugal governor drove 43 polishing machines in the Soho Manufactory near Birmingham.','Boulton & Watt, 1788. Die erste Maschine mit Fliehkraftregler trieb 43 Poliermaschinen in der Manufaktur Soho bei Birmingham an.'))),
    el('div','engineStage',el('div','engineMain',paper,key,controls,gauges),el('div','engineSide',el('div','engineTour',text,steps,el('div','engineNav',before,guide,after)),chart)),
    make('h3',t('All parts','Alle Teile')),list,
    el('p','engineNote',t('Drawn for MapHistory. The arrangement follows an engraving in R. H. Thurston, A History of the Growth of the Steam-Engine, with the sun and planet wheels and the governor of the engine of 1788, which stands in the Science Museum in London. Cylinder and stroke have its size. Other sizes are estimated and some parts are moved side by side to be seen. Motion, pressures and power are calculated, not measured.','Gezeichnet für MapHistory. Die Anordnung folgt einem Stich in R. H. Thurston, A History of the Growth of the Steam-Engine, mit den Sonnen- und Planetenrädern und dem Regler der Maschine von 1788, die im Science Museum in London steht. Zylinder und Hub haben deren Größe. Andere Maße sind geschätzt, und einige Teile sind zur besseren Sicht nebeneinander gerückt. Bewegung, Drücke und Leistung sind berechnet, nicht gemessen.')+' '),more)
  section.querySelector('.engineNote').append(Object.assign(make('a','Science Museum ↗︎'),{href:'https://collection.sciencemuseumgroup.org.uk/objects/co50948/rotative-steam-engine-by-boulton-and-watt-1788',target:'_blank',rel:'noopener'}))
  count()
  setSpeed(speed)
  fill(load)
  play(playing)
  engine.run(.2)
  // One full round first, so that gauges and diagram have values from the start.
  for(let i=0;i<30;i++)engine.run(.2)
  tell()
  show()
  watch.observe(section)
}
