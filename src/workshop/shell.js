import {createElement,CirclePlay,Copy,Download,Eraser,Link2,Pause,Play,RotateCcw,RotateCw,Save,Trash2,Undo2} from 'lucide'
import {language} from '../i18n.js'
import {num,say} from '../labs/bench.js'
import {formula} from '../formula.js'
import {columnsOf,curves,fit,readSetup,writeSetup} from './notebook.js'
import {graph} from './graph.js'
import './workshop.css'

// The open lab: a table on which readers put instruments, run them and measure. What lies on the table is a list of parts
// {t:type,x,y,a,...settings}; a bench (src/workshop/optics.js and others, listed in list.js) says which parts there are, draws them
// and calculates what happens:
//   world [width,height] in its own unit   live: time runs   snap: parts lie on a grid   ground(c,w,h,px) draws the table
//   env    settings of the surroundings    tools {type:{name,base,props,turn,ends,reach}}   draw(c,part,px,info)
//   simulate(state) gives {step(seconds),paint(c,px,top),values(selected),told(),info(part),changed(state)}
//   changed(state) takes in a new setting and gives false; anything else asks for a new simulation
//   presets, facts
// A setting is {k,name,min,max,step,unit,digits} or {k,name,options}, with when(part) if it is not always there.
const of=pair=>say(...pair)
const make=(tag,name='',...parts)=>{const el=document.createElement(tag);if(name)el.className=name;el.append(...parts.flat().filter(x=>x||x===0));return el}
const button=(name,action,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:action})
const sign=(icon,label,action)=>{const b=button('wsKey',action,createElement(icon),make('span','',label));b.title=label;return b}
const KEEP='maphistory.lab.'
const yearOf=year=>Array.isArray(year)?of(year):year,united=(text,unit)=>unit?text+(unit==='°'?'':' ')+unit:text
const clone=value=>JSON.parse(JSON.stringify(value))
let count=0

/** Opens a bench in host. setup is what an address carries, open(entry) shows a discovery, told(address part) follows what lies on the table. */
export function openBench(host,bench,{setup,preset,open,changed,rests}){
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,[W,H]=bench.world,ends=[]
  let state,sim,chosen=-1,known=null,running=!!bench.live&&!calm,pace=1,frame=0,last=0,ended=false,rows=[],before=[],x='',y='',curve='none',errors=false,fresh=0
  const canvas=make('canvas'),c=canvas.getContext('2d'),stage=make('div','wsStage',canvas),told=make('p','wsTold'),readings=make('dl','wsReadings'),settings=make('div','wsSettings'),notes=make('div','wsNotes'),story=make('div','wsStory'),shelf=make('div','wsShelf'),starts=make('div','wsStarts'),bar=make('div','wsBar'),course=make('div','wsCourse')
  told.setAttribute('role','status')
  canvas.tabIndex=0
  canvas.setAttribute('role','application')
  canvas.setAttribute('aria-label',say('Table. Choose a part with the comma and full stop keys, move it with the arrows, turn it with R, remove it with Delete.','Tisch. Mit Komma und Punkt ein Teil wählen, mit den Pfeilen verschieben, mit R drehen, mit Entf entfernen.'))
  const nameOf=(p,i=state.parts.indexOf(p))=>{const same=state.parts.filter(({t})=>t===p.t);return of(bench.tools[p.t].name)+(same.length>1?' '+(same.indexOf(state.parts[i])+1):'')}

  // The picture. px is the size of a pixel in units of the table.
  let scale=1,waiting=0
  function paint(){
    waiting=0
    const w=stage.clientWidth,h=stage.clientHeight,ratio=Math.min(2,devicePixelRatio||1)
    if(!w||ended)return
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)}
    scale=w/W
    const px=1/scale
    c.setTransform(ratio*scale,0,0,ratio*scale,0,0)
    c.clearRect(0,0,W,H);c.lineCap=c.lineJoin='round';c.globalAlpha=1;c.textAlign='left';c.textBaseline='alphabetic';c.lineWidth=px;c.font=`${12*px}px Inter Variable,Inter,sans-serif`
    bench.ground(c,W,H,px)
    sim.paint(c,px,false)
    state.parts.forEach(p=>drawn(c,p,px,sim.info?.(p)))
    sim.paint(c,px,true)
    const p=state.parts[chosen]
    if(p)frameOf(p,px)
  }
  function drawn(c,p,px,info){
    c.save()
    if(!bench.tools[p.t].ends){c.translate(p.x,p.y);c.rotate((p.a||0)*Math.PI/180)}
    bench.draw(c,p,px,info)
    c.restore()
  }
  const redraw=()=>{waiting||=requestAnimationFrame(paint)}
  // Points by which a chosen part is turned or stretched
  const grips=p=>{
    const tool=bench.tools[p.t]
    if(tool.ends)return [{x:p.x,y:p.y,set:(x,y)=>Object.assign(p,{x,y})},{x:p.x2,y:p.y2,set:(x,y)=>Object.assign(p,{x2:x,y2:y})}]
    if(!tool.turn)return []
    const r=tool.reach(p)+20/scale,a=((p.a||0)-90)*Math.PI/180,flip=p.y+Math.sin(a)*r<2||p.y+Math.sin(a)*r>H-2?-1:1
    return [{x:p.x+Math.cos(a)*r*flip,y:p.y+Math.sin(a)*r*flip,set:(x,y)=>{p.a=Math.round((Math.atan2((y-p.y)*flip,(x-p.x)*flip)*180/Math.PI+90)/tool.turn)*tool.turn;p.a=(p.a+540)%360-180}}]
  }
  function frameOf(p,px){
    const tool=bench.tools[p.t]
    c.strokeStyle='#ffd166';c.lineWidth=1.4*px
    if(!tool.ends){c.setLineDash([4*px,4*px]);c.beginPath();c.arc(p.x,p.y,tool.reach(p)+5*px,0,7);c.stroke();c.setLineDash([])}
    for(const g of grips(p)){
      if(!tool.ends){c.beginPath();c.moveTo(p.x+(g.x-p.x)*(1-14*px/Math.hypot(g.x-p.x,g.y-p.y)),p.y+(g.y-p.y)*(1-14*px/Math.hypot(g.x-p.x,g.y-p.y)));c.lineTo(g.x,g.y);c.stroke()}
      c.fillStyle='#0e191d';c.beginPath();c.arc(g.x,g.y,6.5*px,0,7);c.fill();c.stroke()
    }
  }

  // Changes. keep() remembers what was there for one step back.
  const keep=()=>{const now=JSON.stringify(state);if(before.at(-1)!==now)before.push(now);if(before.length>60)before.shift();undo.disabled=!before.length}
  function rebuild(whole=true){
    if(whole||!sim?.changed||sim.changed(state)!==false)sim=bench.simulate(state)
    fresh=0
    show();redraw();trail()
  }
  const trail=()=>{clearTimeout(trail.wait);trail.wait=setTimeout(()=>{if(!ended)changed(known&&JSON.stringify(state)===known.sign?{preset:known.id}:{setup:writeSetup(bench,state)})},400)}
  ends.push(()=>clearTimeout(trail.wait))
  const within=p=>{
    const r=bench.snap?0:2
    for(const [i,k] of [['x','y'],['x2','y2']])if(p[i]!==undefined){p[i]=Math.min(W-r,Math.max(r,p[i]));p[k]=Math.min(H-r,Math.max(r,p[k]))}
    return p
  }
  const round=v=>bench.snap?Math.round(v/bench.snap)*bench.snap:Math.round(v*10)/10
  function choose(i){chosen=i;sheet();show();redraw()}
  function put(type){
    keep()
    const tool=bench.tools[type],spots=[]
    for(let i=0;i<40;i++)spots.push([W*(.5+.36*Math.cos(i*2.4)*Math.sqrt(i/40)),H*(.5+.34*Math.sin(i*2.4)*Math.sqrt(i/40))])
    const [px,py]=tool.place?.(state,W,H)||spots.toSorted((a,b)=>gap(b)-gap(a))[0]
    function gap([x,y]){return Math.min(30,...state.parts.map(p=>Math.hypot((p.x+(p.x2??p.x))/2-x,(p.y+(p.y2??p.y))/2-y)))-Math.hypot(x-W/2,y-H/2)*.05}
    const p={t:type,x:round(px),y:round(py),a:0,...clone(tool.base)}
    if(tool.ends){p.x2=p.x+tool.ends;p.y2=p.y;delete p.a}
    state.parts.push(within(p))
    chosen=state.parts.length-1
    rebuild();sheet()
    canvas.scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'})
  }
  function remove(){if(chosen<0)return;keep();state.parts.splice(chosen,1);chosen=-1;rebuild();sheet()}
  function twin(){if(chosen<0)return;keep();const p=clone(state.parts[chosen]),d=bench.snap||6;for(const k of ['x','x2'])if(p[k]!==undefined)p[k]+=d;for(const k of ['y','y2'])if(p[k]!==undefined)p[k]+=d;state.parts.push(within(p));chosen=state.parts.length-1;rebuild();sheet()}
  const turnBy=d=>{const p=state.parts[chosen];if(!p||!bench.tools[p.t].turn)return;keep();p.a=((p.a||0)+d+540)%360-180;rebuild();sheet()}

  // Hand and mouse. A finger beside the parts scrolls the page.
  const at=e=>{const box=canvas.getBoundingClientRect();return [(e.clientX-box.left)/scale,(e.clientY-box.top)/scale]}
  const near=(p,x,y)=>{
    const tool=bench.tools[p.t]
    if(!tool.ends)return Math.hypot(p.x-x,p.y-y)-tool.reach(p)
    const dx=p.x2-p.x,dy=p.y2-p.y,k=Math.max(0,Math.min(1,((x-p.x)*dx+(y-p.y)*dy)/(dx*dx+dy*dy||1)))
    return Math.hypot(p.x+dx*k-x,p.y+dy*k-y)-9/scale
  }
  function hit(x,y,wide){
    const p=state.parts[chosen],reach=(wide?22:11)/scale
    const grip=p?grips(p).findIndex(g=>Math.hypot(g.x-x,g.y-y)<reach):-1
    if(grip>=0)return {i:chosen,grip}
    let best=-1,least=(wide?14:5)/scale
    state.parts.forEach((q,i)=>{const d=near(q,x,y)-(i===chosen?3/scale:0);if(d<=0&&best>=0&&least<=0?bench.tools[q.t].ends||bench.tools[q.t].reach(q)<bench.tools[state.parts[best].t].reach?.(state.parts[best]):d<least){best=i;least=d}})
    return best<0?null:{i:best,grip:-1}
  }
  let pull=null
  canvas.addEventListener('touchstart',e=>{if(e.touches.length===1&&hit(...at(e.touches[0]),true))e.preventDefault()},{passive:false})
  canvas.onpointerdown=e=>{
    if(e.button)return
    const [x,y]=at(e),got=hit(x,y,e.pointerType==='touch')
    canvas.focus({preventScroll:true})
    if(!got){if(chosen>=0&&e.pointerType!=='touch')choose(-1);return}
    const p=state.parts[got.i]
    pull={...got,p,x,y,from:{...p},moved:false,id:e.pointerId}
    canvas.setPointerCapture(e.pointerId)
    if(got.i!==chosen)choose(got.i)
  }
  canvas.onpointermove=e=>{
    const [x,y]=at(e)
    if(!pull){canvas.style.cursor=hit(x,y)?'grab':'';return}
    if(!pull.moved){if(Math.hypot(x-pull.x,y-pull.y)*scale<4)return;keep();pull.moved=true;canvas.style.cursor='grabbing'}
    const {p,from}=pull
    if(pull.grip>=0){
      const held={...p}
      grips(p)[pull.grip].set(bench.snap?round(x):x,bench.snap?round(y):y)
      if(p.x2!==undefined&&p.x===p.x2&&p.y===p.y2)Object.assign(p,held)
    }else for(const [k,d] of [['x',x-pull.x],['y',y-pull.y],['x2',x-pull.x],['y2',y-pull.y]])if(from[k]!==undefined)p[k]=round(from[k]+d)
    within(p)
    rebuild(false);values()
  }
  canvas.onpointerup=canvas.onpointercancel=()=>{if(pull?.moved)sheet();pull=null;canvas.style.cursor=''}
  canvas.onkeydown=e=>{
    const move={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key],p=state.parts[chosen]
    if(move&&p){keep();const d=(bench.snap||1)*(e.shiftKey?5:1);for(const [k,v] of [['x',move[0]],['y',move[1]],['x2',move[0]],['y2',move[1]]])if(p[k]!==undefined)p[k]+=v*d;within(p);rebuild(false)}
    else if((e.key===','||e.key==='.')&&state.parts.length)choose((chosen+(e.key==='.'?1:-1)+state.parts.length+(chosen<0&&e.key===','?1:0))%state.parts.length)
    else if(e.key.toLowerCase()==='r'&&!e.metaKey&&!e.ctrlKey)turnBy(e.shiftKey?-5:5)
    else if(e.key==='Delete'||e.key==='Backspace')remove()
    else if(e.key.toLowerCase()==='z'&&(e.metaKey||e.ctrlKey))undo.click()
    else if(e.key===' '&&bench.live)run(!running)
    else return
    e.preventDefault();e.stopPropagation()
  }

  // Sliders and choices for the chosen part and for the surroundings
  function control(own,target,after){
    const change=value=>{target[own.k]=value;after(own)}
    if(own.options){
      if(own.options.length>4){
        const select=make('select','',own.options.map(([id,name])=>new Option(of(name),id)));select.value=target[own.k]
        select.onchange=()=>{keep();change(own.options.find(([id])=>String(id)===select.value)[0])}
        return make('label','wsPick',make('span','',of(own.name)),select)
      }
      const box=make('div','labChoice',own.options.map(([id,name])=>{const b=button('',()=>{keep();change(id);for(const other of box.children)other.setAttribute('aria-pressed',String(other===b))},of(name));b.setAttribute('aria-pressed',String(target[own.k]===id));return b}))
      box.setAttribute('role','group');box.setAttribute('aria-label',of(own.name))
      return make('div','wsPick',make('span','',of(own.name)),box)
    }
    const id='ws'+ ++count,input=Object.assign(make('input'),{type:'range',id,min:own.min,max:own.max,step:own.step||1,value:target[own.k]}),out=make('output'),label=Object.assign(make('label','',of(own.name)),{htmlFor:id})
    const tell=()=>{out.textContent=own.show?own.show(input.valueAsNumber,target):united(num(input.valueAsNumber,own.digits||0),own.unit);input.style.setProperty('--pct',(input.valueAsNumber-own.min)/(own.max-own.min)*100+'%');input.setAttribute('aria-valuetext',out.textContent)}
    input.onpointerdown=input.onkeydown=()=>keep()
    input.oninput=()=>{tell();change(input.valueAsNumber)}
    tell()
    return make('div','labSlider',label,out,input)
  }
  function sheet(){
    const p=state.parts[chosen],parts=make('select','',new Option(say('Nothing chosen','Nichts gewählt'),-1),state.parts.map((own,i)=>new Option(nameOf(own,i),i)))
    parts.value=chosen;parts.setAttribute('aria-label',say('Chosen part','Gewähltes Teil'));parts.onchange=()=>choose(+parts.value)
    const list=(props,target,whole)=>props.filter(own=>!own.when||own.when(target)).map(own=>control(own,target,now=>{rebuild(whole);if(now.options||props.some(other=>other.when))if(props.some(other=>other.when))sheet()}))
    // A slider that is being pulled must stay, so the sheet is only filled again if other settings come or go.
    const shown=p?bench.tools[p.t].props.filter(own=>!own.when||own.when(p)).map(({k})=>k).join():'',key=[chosen,shown,JSON.stringify(state.parts.map(({t})=>t)),language].join('|')
    if(sheet.key===key&&settings.contains(document.activeElement)&&document.activeElement.type==='range')return
    sheet.key=key
    settings.replaceChildren(
      make('div','wsPart',make('h3','',say('Settings','Einstellungen')),parts,
        p?make('div','wsPartKeys',bench.tools[p.t].turn?sign(RotateCw,say('Turn','Drehen'),()=>turnBy(15)):null,sign(Copy,say('Copy','Kopieren'),twin),sign(Trash2,say('Remove','Entfernen'),remove)):make('p','wsHint',say('Tap a part on the table to change it. Drag it to move it, and turn it by the round handle.','Tippe ein Teil auf dem Tisch an, um es zu ändern. Zieh es, um es zu verschieben, und dreh es am runden Griff.')),
        p?list(bench.tools[p.t].props,p,false):null),
      bench.env.length?make('div','wsPart',make('h3','',say('Surroundings','Umgebung')),list(bench.env,state.env,true)):'')
  }

  // Readings, and what has been written down
  let shownValues=[]
  function values(){
    shownValues=sim.values(chosen)
    const boxes=shownValues.map(({name,value,unit='',digits=1,text})=>[of(name),text??(Number.isFinite(value)?united(num(value,digits),unit):'—')])
    if(readings.children.length!==boxes.length)readings.replaceChildren(...boxes.map(()=>make('div','',make('dt'),make('dd'))))
    boxes.forEach(([name,value],i)=>{const [dt,dd]=readings.children[i].children;if(dt.textContent!==name)dt.textContent=name;if(dd.textContent!==value)dd.textContent=value})
    const text=sim.told?.()||''
    if(told.textContent!==text)told.textContent=text
  }
  const lines=()=>{
    const past=sim.course?.()
    if(!past||past.t.length<2){course.hidden=true;return}
    course.hidden=false
    if(!course.firstChild)course.append(make('h3','',say('Course in time','Verlauf in der Zeit')),make('div','wsGraph'))
    graph(course.lastChild,{xName:past.xName?of(past.xName):say('Time in s','Zeit in s'),lines:past.lines.map(line=>({...line,name:of(line.name)})),t:past.t})
  }
  const show=()=>{values();lines()}
  function write(){
    const row={}
    const set=(key,label,value,unit,digits,kind)=>{row[key]={label,value:errors&&kind==='read'?value*(1+.01*Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.283*Math.random())):value,unit,digits,kind}}
    for(const {id,name,value,unit='',digits=1} of shownValues)if(Number.isFinite(value))set('r.'+id,of(name),value,unit,digits,'read')
    state.parts.forEach((p,i)=>{for(const own of bench.tools[p.t].props)if(!own.options&&(!own.when||own.when(p)))set(`p${i}.${own.k}`,nameOf(p,i)+': '+of(own.name),p[own.k],own.unit||'',own.digits||0,'set');if(!bench.tools[p.t].ends)for(const k of ['x','y','a'])if(p[k]!==undefined)set(`p${i}.${k}`,nameOf(p,i)+': '+{x:say('place across','Ort quer'),y:say('place down','Ort hoch'),a:say('angle','Winkel')}[k],p[k],k==='a'?'°':bench.unit,1,'set')})
    for(const own of bench.env)if(!own.options)set('e.'+own.k,of(own.name),state.env[own.k],own.unit||'',own.digits||0,'set')
    rows.push(row);noted()
  }
  function noted(){
    const keys=columnsOf(rows),pick=rows.findLast(row=>keys.every(key=>row[key]))||rows.at(-1)||{}
    const head=make('div','wsNotesHead',make('h3','',say('My measurements','Meine Messungen')),
      sign(CirclePlay,say('Write down','Aufschreiben'),write),
      rows.length?[sign(Download,say('Table as file','Tabelle als Datei'),()=>{
        const cell=text=>`"${String(text).replaceAll('"','""')}"`,csv='\ufeff'+[keys.map(key=>cell(pick[key].label+(pick[key].unit?` (${pick[key].unit})`:''))).join(';'),...rows.map(row=>keys.map(key=>row[key]?String(+row[key].value.toPrecision(6)).replace('.',language==='de'?',':'.'):'').join(';'))].join('\n')
        const a=Object.assign(make('a'),{href:URL.createObjectURL(new Blob([csv],{type:'text/csv'})),download:`${bench.id}.csv`});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
      }),sign(Eraser,say('Clear','Leeren'),()=>{rows=[];x=y='';noted()})]:null)
    const wrong=Object.assign(make('input'),{type:'checkbox',checked:errors,onchange:()=>{errors=wrong.checked}})
    if(!rows.length){notes.replaceChildren(head,make('p','wsHint',say('Set something, write down the readings, change one setting and write them down again. From two rows on a graph shows how they depend on each other.','Stell etwas ein, schreib die Messwerte auf, ändere eine Einstellung und schreib sie wieder auf. Ab zwei Zeilen zeigt ein Diagramm, wie sie zusammenhängen.')),make('label','wsCheck',wrong,say('With small measuring errors, as in a real lab (about 1 %)','Mit kleinen Messfehlern wie im echten Labor (rund 1 %)')));return}
    const table=make('table','',make('thead','',make('tr','',make('th','','#'),keys.map(key=>make('th',pick[key].kind,pick[key].label,pick[key].unit?make('small','',pick[key].unit):null)))),make('tbody','',rows.map((row,i)=>make('tr','',make('th','',i+1),keys.map(key=>make('td','',row[key]?num(row[key].value,row[key].digits):'—')),make('td','',Object.assign(button('wsDrop',()=>{rows.splice(i,1);noted()},'×'),{ariaLabel:say('Delete row ','Zeile löschen: ')+(i+1)}))))))
    const parts=[head,make('div','wsTable',table),make('label','wsCheck',wrong,say('With small measuring errors (about 1 %)','Mit kleinen Messfehlern (rund 1 %)'))]
    if(rows.length>1){
      if(!keys.includes(x))x=keys.find(key=>pick[key].kind==='set')||keys[0]
      if(!keys.includes(y)||y===x)y=keys.find(key=>pick[key].kind==='read'&&key!==x)||keys.find(key=>key!==x)||x
      const choice=(label,value,options,change)=>{const s=make('select','',options.map(([id,name])=>new Option(name,id)));s.value=value;s.onchange=()=>{change(s.value);noted()};return make('label','wsPick',make('span','',label),s)}
      const names=keys.map(key=>[key,pick[key].label]),points=rows.filter(row=>row[x]&&row[y]).map(row=>[row[x].value,row[y].value]),own=curve!=='none'&&fit(curve,points)
      const area=make('div','wsGraph')
      parts.push(make('div','wsAxes',choice(say('Across','Waagerecht'),x,names,v=>{x=v}),choice(say('Up','Senkrecht'),y,names,v=>{y=v}),choice(say('Curve through the points','Kurve durch die Punkte'),curve,curves.map(([id,name])=>[id,of(name)]),v=>{curve=v})),area)
      requestAnimationFrame(()=>graph(area,{points,xName:pick[x].label+(pick[x].unit?` (${pick[x].unit})`:''),yName:pick[y].label+(pick[y].unit?` (${pick[y].unit})`:''),curve:own&&own.at}))
      if(own)parts.push(make('p','wsFit',own.text(v=>num(+v.toPrecision(3),Math.max(0,Math.min(6,2-Math.floor(Math.log10(Math.abs(v)||1)))))),make('small','',`R² = ${num(own.r2,3)}`)))
    }
    notes.replaceChildren(...parts)
  }

  // The known experiments, the shelf and the keys
  function lay(own,setup){
    known=own||null
    state=setup||{parts:clone(own?.parts||[]).map(p=>({...clone(bench.tools[p.t].base),a:0,...p})),env:{...Object.fromEntries(bench.env.map(({k,value})=>[k,value])),...own?.env}}
    if(known&&!setup)known={...own,sign:JSON.stringify(state)}
    chosen=own?.pick??-1;rows=[];before=[];x=y='';curve='none';undo.disabled=true;sheet.key=''
    pace=own?.pace||1;run(!!bench.live&&!calm&&!own?.still)
    rebuild();sheet();noted();tale();mark()
  }
  const mark=()=>{for(const b of starts.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.id===(known?.id??'')))}
  function tale(){
    if(!known){story.replaceChildren(make('h2','',say('Your own experiment','Dein eigener Versuch')),make('p','',say('Take instruments from the shelf, set them up and measure. A question you can test helps: what changes if I change only this one thing?','Nimm Geräte aus dem Regal, bau sie auf und miss nach. Eine prüfbare Frage hilft: Was ändert sich, wenn ich nur dieses eine ändere?')));return}
    story.replaceChildren(make('small','',yearOf(known.year)+' · '+of(known.who)),make('h2','',of(known.name)),make('p','',of(known.text)),known.formula?make('figure','sciFormula',formula(known.formula,language==='de')):'',
      make('ol','wsTasks',known.tasks.map(task=>make('li','',of(task)))),known.entry?button('sciOwn',()=>open(known.entry),say('About this discovery','Zu dieser Entdeckung')):'')
  }
  const undo=sign(Undo2,say('Undo','Rückgängig'),()=>{if(!before.length)return;state=JSON.parse(before.pop());undo.disabled=!before.length;chosen=Math.min(chosen,state.parts.length-1);sheet.key='';rebuild();sheet()})
  const go=sign(Play,'',()=>run(!running))
  function run(next){
    running=next
    go.replaceChildren(createElement(running?Pause:Play),make('span','',running?say('Pause','Pause'):say('Run','Starten')));go.title=go.textContent
    if(running&&!frame&&!ended){last=performance.now();frame=requestAnimationFrame(tick)}
  }
  function tick(now){
    frame=running&&!ended?requestAnimationFrame(tick):0
    const past=Math.min(.05,(now-last)/1000);last=now
    if(!seen||document.hidden||rests())return
    sim.step(past*pace);paint()
    // Numbers that change sixty times a second cannot be read.
    if((fresh+=past)>.12){fresh=0;show()}
  }
  let seen=true
  const sight=new IntersectionObserver(([entry])=>{seen=entry.isIntersecting});sight.observe(stage);ends.push(()=>sight.disconnect())
  const size=new ResizeObserver(()=>{redraw();lines()});size.observe(stage);ends.push(()=>size.disconnect())
  const speed=make('div','labChoice',[[.25,'¼×'],[1,'1×'],[4,'4×']].map(([value,name])=>{const b=button('',()=>{pace=value;for(const other of speed.children)other.setAttribute('aria-pressed',String(other===b))},name);b.setAttribute('aria-pressed',String(value===1));return b}))
  speed.setAttribute('role','group');speed.setAttribute('aria-label',say('Pace of time','Tempo der Zeit'))
  const kept=()=>{try{return JSON.parse(localStorage.getItem(KEEP+bench.id))}catch{return null}}
  const toast=(b,text)=>{const s=b.querySelector('span'),was=s.textContent;s.textContent=text;setTimeout(()=>{s.textContent=was},1600)}
  const saving=sign(Save,say('Save','Merken'),()=>{let text=say('Saved here','Hier gemerkt');try{localStorage.setItem(KEEP+bench.id,JSON.stringify(writeSetup(bench,state)))}catch{text=say('Not possible','Nicht möglich')}toast(saving,text);list()})
  const sharing=sign(Link2,say('Copy link','Link kopieren'),async()=>{let text=say('Copied','Kopiert');try{await navigator.clipboard.writeText('https://h3pdesign.github.io/MapHistory/#science?bench='+bench.id+(known&&JSON.stringify(state)===known.sign?'&try='+known.id:'&setup='+encodeURIComponent(writeSetup(bench,state))))}catch{text=say('Not possible','Nicht möglich')}toast(sharing,text)})
  bar.append(bench.live?go:'',bench.live?speed:'',sign(RotateCcw,say('From the start','Von vorn'),()=>{if(bench.live){rebuild()}else lay(known?bench.presets.find(({id})=>id===known.id):null)}),undo,saving,sharing)
  function list(){
    const own=kept()
    starts.replaceChildren(make('h3','',say('Known experiments','Bekannte Versuche')),...bench.presets.map(one=>{const b=button('',()=>lay(one),make('small','',yearOf(one.year)),of(one.name));b.dataset.id=one.id;return b}),
      Object.assign(button('wsEmpty',()=>lay(null),make('small','','+'),say('Start with an empty table','Mit leerem Tisch beginnen')),{}),own?button('wsEmpty',()=>{const setup=readSetup(bench,own);if(setup)lay(null,setup)},make('small','','★'),say('My saved setup','Mein gemerkter Aufbau')):'')
    mark()
  }
  // Each tool lies on the shelf as it will look on the table.
  shelf.append(make('h3','',say('Instruments and materials','Geräte und Materialien')),make('div','',Object.entries(bench.tools).map(([type,tool])=>{
    const icon=Object.assign(make('canvas'),{width:128,height:88}),i=icon.getContext('2d'),p={t:type,x:0,y:0,a:0,...clone(tool.base),...tool.icon},r=tool.ends?tool.ends*.75:tool.reach(p)*1.12,k=Math.min(38/r,tool.zoom||99)
    if(tool.ends){p.x=-tool.ends/2;p.x2=tool.ends/2;p.y=p.y2=0}
    i.setTransform(k,0,0,k,64,44);i.lineCap=i.lineJoin='round';i.font=`${20/k}px Inter Variable,Inter,sans-serif`;i.lineWidth=2/k
    drawn(i,p,2/k,{icon:true})
    return button('',()=>put(type),icon,of(tool.name))
  })))
  const facts=bench.facts?.length?make('details','wsFacts',make('summary','',say('Reference values','Nachschlagen')),make('div','',bench.facts.map(({name,rows,source})=>make('table','',make('caption','',of(name)),make('tbody','',rows.map(([what,value])=>make('tr','',make('th','',of(what)),make('td','',Array.isArray(value)?of(value):value)))),source?make('tfoot','',make('tr','',Object.assign(make('td','',of(source)),{colSpan:2}))):null)))):''
  host.replaceChildren(make('div','wsSide',starts,shelf),make('div','wsMain',make('div','wsDesk',stage,bar,make('div','wsLive',readings,told)),make('div','wsBelow',settings,make('div','wsPaper',course,notes)),make('div','wsBelow wsLast',story,facts)))
  stage.style.aspectRatio=`${W} / ${H}`
  list()
  const given=setup&&readSetup(bench,setup)
  lay(given?null:bench.presets.find(({id})=>id===preset)||bench.presets[0],given||undefined)
  return {dispose(){ended=true;cancelAnimationFrame(frame);for(const end of ends)end();host.replaceChildren()},get state(){return state},get sim(){return sim},run,stage}
}
