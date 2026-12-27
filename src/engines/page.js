import {createElement,ChevronLeft,ChevronRight,Maximize,Minus,Pause,Play,Plus,X as Close} from 'lucide'
import {readingTime} from '../readingTime.js'
import {TAU,clamp} from './kit.js'
import {loadEngine} from './list.js'
import {sureMark} from '../certainty.js'
import './page.css'

const shape=960/565,speeds=[[1/64,'1/64'],[1/32,'1/32'],[1/16,'1/16'],[1/8,'1/8'],[1/4,'1/4'],[1/2,'1/2'],[1,'1']]

/** The page of a running engine: a section that moves, with a guided tour, all parts, gauges and an indicator diagram. machines names them. */
export async function enginePage(section,id,tools){
  const {machine}=await loadEngine(id)
  if(section.isConnected)show(section,machine,tools)
}
function show(section,machine,{t,make,drawing,name}){
  const {parts,tour}=machine,whole=tour[0][0],engine=machine.create(),s=engine.state,cycle=machine.cycle||TAU,start=machine.start||0,still=matchMedia('(prefers-reduced-motion: reduce)').matches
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
  paper.innerHTML=machine.drawing(name,t)
  const svg=paper.querySelector('svg'),draw=machine.animate(svg),signs=svg.querySelector('[data-at=signs]')
  let playing=!still,speed=machine.speed,view=[...whole],goal=null,step=0,picked=null,touring=false,guided=false,next=0,time=0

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
  const zoomBy=(f,at=view)=>{goal=null;const w=clamp(view[2]*f,70,whole[2]),k=w/view[2];view=reach([at[0]+(view[0]-at[0])*k,at[1]+(view[1]-at[1])*k,w]);paint()}
  const point=e=>{const r=svg.getBoundingClientRect();return [view[0]+((e.clientX-r.left)/r.width-.5)*view[2],view[1]+((e.clientY-r.top)/r.height-.5)*view[2]/shape]}

  // The text beside the drawing: how to play, a step of the tour or one part. The engine runs without the tour.
  function focus(ids){
    svg.classList.toggle('picked',!!ids.length)
    for(const g of svg.querySelectorAll('.part'))g.classList.toggle('on',ids.includes(g.dataset.part))
    for(const m of marks)m.classList.toggle('on',ids.includes(m.dataset.part))
  }
  function tell(){
    const part=picked&&parts.find(p=>p[0]===picked),[,ids,,en,de,english,german]=tour[step]
    text.replaceChildren(make('h3',part?parts.indexOf(part)+1+' · '+t(part[2],part[3]):touring?t(en,de):t('Play with it','Selbst ausprobieren')),
      make('p',part?t(part[4],part[5]):touring?t(english,german):t('Stop it, change its speed, move the sliders, or tap a part. The tour explains it step by step.','Halten Sie sie an, ändern Sie das Tempo, bewegen Sie die Regler oder tippen Sie auf ein Teil. Der Rundgang erklärt sie Schritt für Schritt.')))
    focus(part?[picked]:touring?ids:[])
    section.classList.toggle('touring',touring)
    for(const [i,b] of [...steps.children].entries())b.setAttribute('aria-current',i===step&&!part?'step':'false')
    before.disabled=!part&&!step
    after.disabled=!part&&step===tour.length-1
    for(const b of list.children)b.setAttribute('aria-pressed',String(b.dataset.part===picked))
    guide.replaceChildren(createElement(guided?Pause:Play),guided?t('Pause tour','Rundgang anhalten'):touring?t('Play tour','Rundgang abspielen'):t('Take the tour','Rundgang starten'))
  }
  function go(i){
    step=clamp(i,0,tour.length-1)
    picked=null
    const [where,,pace,,,english,german,at]=tour[step]
    goal=[...where]
    setSpeed(pace)
    if(typeof at==='function')at(s)
    else if(at!==undefined)engine.turnTo((start+at*cycle)%cycle)
    next=performance.now()+readingTime(t(english,german),9000)
    if(still){view=goal;goal=null}
    tell()
    paint()
  }
  function pick(id){
    picked=picked===id?null:id
    guided=false
    tell()
    paint()
  }
  const manual=i=>{guided=false;go(i)}
  const before=button(ChevronLeft,t('Previous step','Voriger Schritt'),()=>manual(picked?step:step-1)),after=button(ChevronRight,t('Next step','Nächster Schritt'),()=>manual(picked?step:step+1))
  const guide=el('button','engineGuide')
  guide.type='button'
  guide.onclick=()=>{
    guided=!guided
    if(guided){touring=true;play(true);go(step===tour.length-1?0:step)}
    else tell()
  }
  const leave=button(Close,t('End the tour','Rundgang beenden'),()=>{
    touring=guided=false
    step=0
    picked=null
    goal=[...whole]
    setSpeed(machine.speed)
    if(still){view=goal;goal=null}
    tell()
    paint()
  })
  leave.classList.add('engineLeave')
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
  const fill=input=>input.style.setProperty('--pct',(input.value-input.min)/(input.max-input.min)*100+'%')
  const pace=document.createElement('select')
  pace.append(...(machine.speeds?.map(([v,en,de])=>[v,t(en,de),true])||speeds.filter(([v])=>v>=machine.slowest)).map(([v,words,full])=>new Option(full?words:v===1?t('Real speed','Echtes Tempo'):t(words+' speed',words+' Tempo'),v)))
  const setSpeed=v=>{speed=v;pace.value=v}
  pace.onchange=()=>{speed=+pace.value}
  const hand=range(cycle*360/TAU,0,1),{load:{label,key:loaded,max,unit='',least=0}}=machine,load=range(max,s[loaded],1),driven=make('output')
  hand.oninput=()=>{play(false);if(guided){guided=false;tell()}engine.turnTo((start+hand.value*TAU/360)%cycle);fill(hand);paint()}
  const loading=()=>{s[loaded]=+load.value;driven.textContent=load.value+unit;fill(load)}
  load.min=least
  load.oninput=loading
  const numbers=Object.assign(document.createElement('input'),{type:'checkbox',checked:matchMedia('(min-width: 900px)').matches})
  const count=()=>signs.toggleAttribute('hidden',!numbers.checked)
  numbers.onchange=count
  const act=el('button','engineAct',machine.act&&t(...machine.act))
  const controls=el('div','engineControls',run,field(t('Speed','Tempo'),pace),field(t(...machine.hand||['Turn by hand','Von Hand drehen']),hand),field(t(...label),load,driven),machine.act&&act,field(t('Numbers','Nummern'),numbers))

  if(machine.act){act.type='button';act.onclick=()=>{machine.act[2](s);play(true)}}

  const list=el('div','engineParts',...parts.map(([id,,en,de],i)=>{
    const b=button(null,t(en,de),()=>{pick(id);if(picked)text.scrollIntoView({block:'nearest',behavior:still?'auto':'smooth'})})
    b.dataset.part=id
    b.append(make('b',String(i+1)),make('span',t(en,de)))
    return b
  }))

  // Gauges and the diagram of an indicator: pressure in the cylinder against the place of the piston.
  const gauges=el('dl','engineGauges'),values=machine.gauges.map(([label,unit])=>{
    const value=make('strong')
    gauges.append(el('div','',make('dt',t(...label)),el('dd','',value,' '+(Array.isArray(unit)?t(...unit):unit))))
    return value
  })
  const number=(v,digits)=>v.toLocaleString(t('en','de'),{minimumFractionDigits:digits,maximumFractionDigits:digits})
  const {highest,marks:levels,words:[left,right],about,unit:scale='bar',open}=machine.chart,chart=el('figure','engineChart'),X=v=>34+v*216,Y=p=>112-p/highest*98
  chart.innerHTML=`<svg viewBox="0 0 262 140" role="img" aria-label="${t('Diagram','Diagramm')}"><path class="axis" d="M34 8V112H254"/>${levels.map(([p,words,line])=>(line?`<path class="air" d="M34 ${Y(p)}H254"/><text x="252" y="${Y(p)-4}" text-anchor="end">${t(...line)}</text>`:'')+(words?`<text x="29" y="${Y(p)+3}" text-anchor="end">${words}</text>`:'')).join('')}<text x="34" y="126">${t(...left)}</text><text x="252" y="126" text-anchor="end">${t(...right)}</text><text x="8" y="60" transform="rotate(-90 8 60)" text-anchor="middle">${scale}</text><path class="loop"/><path class="trace"/><circle r="3.500"/></svg>`
  chart.append(make('figcaption',t(...about)))
  const loop=chart.querySelector('.loop'),trace=chart.querySelector('.trace'),dot=chart.querySelector('circle')
  const line=points=>points.length?'M'+points.filter((_,i)=>!(i%4)||i===points.length-1).map(([x,p])=>X(x).toFixed(1)+' '+Y(p).toFixed(1)).join('L'):''

  let slow=0
  /** Shows the engine as it stands. */
  function paint(){
    look()
    const joints=draw(s,time),small=view[2]/(svg.clientWidth||960)*.98
    parts.forEach(([,at],i)=>{
      const [x,y]=typeof at==='function'?at(joints):at
      marks[i].setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${small.toFixed(3)})`)
    })
    const phrase=t(...machine.phrase(s))
    if(now.textContent!==phrase)now.textContent=phrase
    if(document.activeElement!==hand||playing){hand.value=Math.round((s.turn-start+cycle)%cycle*360/TAU);fill(hand)}
    if(performance.now()-slow<120&&playing)return
    slow=performance.now()
    machine.gauges.forEach(([,,read,digits],i)=>{values[i].textContent=number(read(s),digits)})
    // An open curve runs along time or place, so the area below it is filled.
    if(s.last)loop.setAttribute('d',line(s.last)+(open?`L${X(s.last.at(-1)[0])} 112H${X(s.last[0][0])}Z`:'Z'))
    trace.setAttribute('d',line(s.trace))
    const [x,p]=s.trace.at(-1)||s.last?.at(-1)||[0,0]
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
    if(playing){time+=by*machine.pulse(speed);engine.run(by*speed)}
    if(guided&&at>next){if(step<tour.length-1)go(step+1);else{guided=false;tell()}}
    if(playing||goal)paint()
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
    if(!playing)paint()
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
  zoom.append(button(Plus,t('Zoom in','Vergrößern'),()=>zoomBy(.7)),button(Minus,t('Zoom out','Verkleinern'),()=>zoomBy(1/.7)),button(Maximize,t('Whole engine','Ganze Maschine'),()=>{goal=[...whole];if(still){view=goal;goal=null;paint()}}))

  const key=el('p','engineKey',...machine.key.map(([id,en,de])=>{
    const i=make('i')
    i.style.background=id
    return el('span','',i,t(en,de))
  }))
  const more=el('button','engineDrawingLink',t(...machine.more),createElement(ChevronRight))
  more.type='button'
  more.onclick=drawing
  paper.append(now,zoom)
  section.append(el('div','engineHead',make('h2',name),make('p',t(...machine.intro)),sureMark('model','estimated',machine.note)),
    el('div','engineStage',el('div','engineMain',paper,key,controls,gauges),el('div','engineSide',el('div','engineTour',leave,text,steps,el('div','engineNav',before,guide,after)),chart)),
    make('h3',t('All parts','Alle Teile')),list,
    el('p','engineNote',t(...machine.note),...machine.links.flatMap(([words,href])=>[' ',Object.assign(make('a',words+' ↗︎'),{href,target:'_blank',rel:'noopener'})])),more)
  count()
  setSpeed(speed)
  loading()
  play(playing)
  // Some rounds first, so that gauges and diagram have values from the start.
  for(let i=0;i<30;i++)engine.run(.2)
  tell()
  paint()
  watch.observe(section)
}
