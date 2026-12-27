// The open laboratory for the Apple TV app: the nine benches of src/workshop with their own drawing and arithmetic. It does what
// src/workshop/shell.js does on the page, but tells the app what to show, see TV/WorkbenchTV.swift. A pointer that the remote moves takes the place of the finger.
import {language} from '../i18n.js'
import {parsed} from '../formula.js'
import {num,say} from '../labs/bench.js'
import {columnsOf,curves,fit,readSetup,ticks,writeSetup} from '../workshop/notebook.js'

const of=pair=>say(...pair),clone=value=>JSON.parse(JSON.stringify(value))
const yearOf=year=>Array.isArray(year)?of(year):year,united=(text,unit)=>unit?text+(unit==='°'?'':' ')+unit:text
const ink=['#0b5cc1','#c2410c','#0f766e','#9a1585'],DENSE=2
// Each control keeps its number, so that the app keeps the focus on it.
const numbers=new Map(),keyOf=name=>{let n=numbers.get(name);if(!n)numbers.set(name,n=numbers.size+1);return n}

/** Puts a bench into host. preset is the experiment to begin with, saved a setup that was kept on this Apple TV. */
export function openDesk(host,bench,{preset,saved}){
  const [W,H]=bench.world,canvas=document.createElement('canvas'),c=canvas.getContext('2d'),wide=host.clientWidth,scale=wide/W,px=1/scale
  let state,sim,chosen=-1,known=null,running=!!bench.live,pace=1,rows=[],before=[],x='',y='',curve='none',errors=false,fresh=0,acts=new Map,pull=null
  // What is new for the app: the picture, the list beside it, the readings, the graphs.
  let unpainted=true,untold=true,unread=true,ungraphed=true,uncoursed=true,keep_=null
  host.append(canvas)
  canvas.width=Math.round(wide*devicePixelRatio);canvas.height=Math.round(wide*H/W*devicePixelRatio)
  const sheets={graph:document.createElement('canvas'),course:document.createElement('canvas')},icons=[]
  const nameOf=(p,i=state.parts.indexOf(p))=>{const same=state.parts.filter(({t})=>t===p.t);return of(bench.tools[p.t].name)+(same.length>1?' '+(same.indexOf(state.parts[i])+1):'')}

  function drawn(c,p,px,info){
    c.save()
    if(!bench.tools[p.t].ends){c.translate(p.x,p.y);c.rotate((p.a||0)*Math.PI/180)}
    bench.draw(c,p,px,info)
    c.restore()
  }
  function paint(){
    const ratio=devicePixelRatio*scale
    c.setTransform(ratio,0,0,ratio,0,0)
    c.clearRect(0,0,W,H);c.lineCap=c.lineJoin='round';c.globalAlpha=1;c.textAlign='left';c.textBaseline='alphabetic';c.lineWidth=px;c.font=`${12*px}px Inter Variable,Inter,sans-serif`
    c.setLineDash([])
    bench.ground(c,W,H,px)
    sim.paint(c,px,false)
    state.parts.forEach(p=>drawn(c,p,px,sim.info?.(p)))
    sim.paint(c,px,true)
    const p=state.parts[chosen]
    if(p)frameOf(p)
  }
  // Points by which a chosen part is turned or stretched
  const grips=p=>{
    const tool=bench.tools[p.t]
    if(tool.ends)return [{x:p.x,y:p.y,set:(x,y)=>Object.assign(p,{x,y})},{x:p.x2,y:p.y2,set:(x,y)=>Object.assign(p,{x2:x,y2:y})}]
    if(!tool.turn)return []
    const r=tool.reach(p)+20/scale,a=((p.a||0)-90)*Math.PI/180,flip=p.y+Math.sin(a)*r<2||p.y+Math.sin(a)*r>H-2?-1:1
    return [{x:p.x+Math.cos(a)*r*flip,y:p.y+Math.sin(a)*r*flip,set:(x,y)=>{p.a=Math.round((Math.atan2((y-p.y)*flip,(x-p.x)*flip)*180/Math.PI+90)/tool.turn)*tool.turn;p.a=(p.a+540)%360-180}}]
  }
  function frameOf(p){
    const tool=bench.tools[p.t]
    c.strokeStyle='#ffd166';c.lineWidth=1.8*px
    if(!tool.ends){c.setLineDash([4*px,4*px]);c.beginPath();c.arc(p.x,p.y,tool.reach(p)+5*px,0,7);c.stroke();c.setLineDash([])}
    for(const g of grips(p)){
      const far=Math.hypot(g.x-p.x,g.y-p.y)||1
      if(!tool.ends){c.beginPath();c.moveTo(p.x+(g.x-p.x)*(1-14*px/far),p.y+(g.y-p.y)*(1-14*px/far));c.lineTo(g.x,g.y);c.stroke()}
      c.fillStyle='#0e191d';c.beginPath();c.arc(g.x,g.y,7.5*px,0,7);c.fill();c.stroke()
    }
  }

  // Changes. keep() remembers what was there for one step back.
  const keep=()=>{const now=JSON.stringify(state);if(before.at(-1)!==now)before.push(now);if(before.length>60)before.shift()}
  // changed() of a bench tells whether it has to begin anew, or has settled the change by itself.
  function rebuild(whole=true){
    if(whole||!sim?.changed||sim.changed(state)!==false)sim=bench.simulate(state)
    fresh=0;unpainted=untold=unread=uncoursed=true
  }
  const within=p=>{
    const r=bench.snap?0:2
    for(const [i,k] of [['x','y'],['x2','y2']])if(p[i]!==undefined){p[i]=Math.min(W-r,Math.max(r,p[i]));p[k]=Math.min(H-r,Math.max(r,p[k]))}
    return p
  }
  const round=v=>bench.snap?Math.round(v/bench.snap)*bench.snap:Math.round(v*10)/10
  const choose=i=>{chosen=i;unpainted=untold=unread=true}
  function put(type){
    keep()
    const tool=bench.tools[type],spots=[],gap=([x,y])=>Math.min(30,...state.parts.map(p=>Math.hypot((p.x+(p.x2??p.x))/2-x,(p.y+(p.y2??p.y))/2-y)))-Math.hypot(x-W/2,y-H/2)*.05
    for(let i=0;i<40;i++)spots.push([W*(.5+.36*Math.cos(i*2.4)*Math.sqrt(i/40)),H*(.5+.34*Math.sin(i*2.4)*Math.sqrt(i/40))])
    const [px,py]=tool.place?.(state,W,H)||spots.sort((a,b)=>gap(b)-gap(a))[0],p={t:type,x:round(px),y:round(py),a:0,...clone(tool.base)}
    if(tool.ends){p.x2=p.x+tool.ends;p.y2=p.y;delete p.a}
    state.parts.push(within(p));chosen=state.parts.length-1;rebuild()
  }
  function remove(){if(chosen<0)return;keep();state.parts.splice(chosen,1);chosen=-1;rebuild()}
  function twin(){if(chosen<0)return;keep();const p=clone(state.parts[chosen]),d=bench.snap||6;for(const k of ['x','x2','y','y2'])if(p[k]!==undefined)p[k]+=d;state.parts.push(within(p));chosen=state.parts.length-1;rebuild()}
  const turnBy=d=>{const p=state.parts[chosen];if(!p)return;keep();p.a=((p.a||0)+d+540)%360-180;rebuild()}

  // The pointer, in shares of the picture
  const near=(p,x,y)=>{
    const tool=bench.tools[p.t]
    if(!tool.ends)return Math.hypot(p.x-x,p.y-y)-tool.reach(p)
    const dx=p.x2-p.x,dy=p.y2-p.y,k=Math.max(0,Math.min(1,((x-p.x)*dx+(y-p.y)*dy)/(dx*dx+dy*dy||1)))
    return Math.hypot(p.x+dx*k-x,p.y+dy*k-y)-9/scale
  }
  function hit(x,y){
    const p=state.parts[chosen],grip=p?grips(p).findIndex(g=>Math.hypot(g.x-x,g.y-y)<18/scale):-1
    if(grip>=0)return {i:chosen,grip}
    let best=-1,least=12/scale
    state.parts.forEach((q,i)=>{const d=near(q,x,y)-(i===chosen?3/scale:0);if(d<=0&&best>=0&&least<=0?bench.tools[q.t].ends||bench.tools[q.t].reach(q)<bench.tools[state.parts[best].t].reach?.(state.parts[best]):d<least){best=i;least=d}})
    return best<0?null:{i:best,grip:-1}
  }
  function grab(x,y){
    const got=hit(x,y)
    if(!got){choose(-1);return}
    const p=state.parts[got.i]
    pull={...got,p,x,y,from:{...p},moved:false}
    choose(got.i)
  }
  function drag(x,y){
    if(!pull)return
    if(!pull.moved){keep();pull.moved=true}
    const {p,from}=pull
    if(pull.grip>=0){
      const held={...p}
      grips(p)[pull.grip].set(bench.snap?round(x):x,bench.snap?round(y):y)
      if(p.x2!==undefined&&p.x===p.x2&&p.y===p.y2)Object.assign(p,held)
    }else for(const [k,d] of [['x',x-pull.x],['y',y-pull.y],['x2',x-pull.x],['y2',y-pull.y]])if(from[k]!==undefined)p[k]=round(from[k]+d)
    within(p);rebuild(false)
  }

  // What the app shows beside the table. act() gives a control its number and what it does.
  const act=(name,run)=>{const key=keyOf(name);acts.set(key,run);return key}
  const button=(name,text,run,more)=>({kind:'button',key:act(name,run),name:text,...more})
  const picks=(name,text,options,value,change)=>({kind:'choice',key:keyOf(name),name:text,keys:options.map(([id,own])=>({key:act(name+'='+id,()=>change(id)),name:own,on:id===value}))})
  /** A setting of a part or of the surroundings. */
  function control(own,target,name,whole){
    const change=value=>{target[own.k]=value;rebuild(whole)}
    if(own.options)return picks(name+own.k,of(own.name),own.options.map(([id,text])=>[id,of(text)]),target[own.k],id=>{keep();change(id)})
    const value=target[own.k],step=own.step||1
    return {kind:'slider',key:act(name+own.k,v=>{keep();change(+(own.min+Math.round((Math.min(own.max,Math.max(own.min,v))-own.min)/step)*step).toFixed(6))}),name:of(own.name),shown:own.show?own.show(value,target):united(num(value,own.digits||0),own.unit),low:own.min,high:own.max,step,value}
  }
  const list=(props,target,name,whole)=>props.filter(own=>!own.when||own.when(target)).map(own=>control(own,target,name,whole))
  function describe(){
    acts=new Map
    const p=state.parts[chosen],tool=p&&bench.tools[p.t]
    return {
      bar:[
        ...bench.live?[button('run',running?say('Pause','Pause'):say('Run','Starten'),()=>{running=!running;untold=true},{icon:running?'pause.fill':'play.fill'}),picks('pace','',[[.25,'¼×'],[1,'1×'],[4,'4×']],pace,v=>{pace=v;untold=true})]:[],
        button('again',say('From the start','Von vorn'),()=>bench.live?rebuild():lay(known?bench.presets.find(({id})=>id===known.id):null),{icon:'arrow.counterclockwise'}),
        button('undo',say('Undo','Rückgängig'),()=>{if(!before.length)return;state=JSON.parse(before.pop());chosen=Math.min(chosen,state.parts.length-1);rebuild()},{icon:'arrow.uturn.backward',off:!before.length||undefined}),
        button('write',say('Write down','Aufschreiben'),write,{icon:'pencil.and.list.clipboard',off:!sim.values(chosen).length||undefined})],
      starts:[...bench.presets.map(one=>button('start'+one.id,of(one.name),()=>lay(one),{small:yearOf(one.year),on:one.id===known?.id||undefined})),
        button('empty',say('Start with an empty table','Mit leerem Tisch beginnen'),()=>lay(null),{small:'+'}),
        ...saved?[button('saved',say('My saved setup','Mein gemerkter Aufbau'),()=>{const setup=readSetup(bench,saved);if(setup)lay(null,setup)},{small:'★'})]:[]],
      story:known?{small:yearOf(known.year)+' · '+of(known.who),name:of(known.name),text:of(known.text),formula:known.formula?parsed(known.formula,language==='de'):undefined,tasks:known.tasks.map(of),entry:known.entry}
        :{name:say('Your own experiment','Dein eigener Versuch'),text:say('Take instruments from the shelf, set them up and measure. A question you can test helps: what changes if I change only this one thing?','Nimm Geräte aus dem Regal, bau sie auf und miss nach. Eine prüfbare Frage hilft: Was ändert sich, wenn ich nur diese eine Sache ändere?'),tasks:[]},
      shelf:Object.entries(bench.tools).map(([type,tool])=>button('put'+type,of(tool.name),()=>put(type),{small:'icon '+type})),
      parts:state.parts.map((own,i)=>button('part'+i,nameOf(own,i),()=>choose(i===chosen?-1:i),{on:i===chosen||undefined})),
      part:p?nameOf(p,chosen):undefined,
      settings:p?[...list(tool.props,p,`${known?.id||''}${chosen}${p.t}.`,false),
        ...tool.turn?[button('left',say('Turn left','Nach links drehen'),()=>turnBy(-Math.max(5,tool.turn)),{icon:'rotate.left'}),button('right',say('Turn right','Nach rechts drehen'),()=>turnBy(Math.max(5,tool.turn)),{icon:'rotate.right'})]:[],
        button('twin',say('Copy','Kopieren'),twin,{icon:'plus.square.on.square'}),button('remove',say('Remove','Entfernen'),remove,{icon:'trash'})]:[],
      around:list(bench.env,state.env,'env.',true),
      save:button('save',say('Keep this setup','Diesen Aufbau merken'),()=>{saved=keep_=writeSetup(bench,state);untold=true},{icon:'square.and.arrow.down'}),
      notes:notes(),
      facts:(bench.facts||[]).map(({name,rows})=>({name:of(name),rows:rows.map(([what,value])=>[of(what),Array.isArray(value)?of(value):String(value)])}))
    }
  }

  // Readings, and what has been written down
  const readings=()=>({told:sim.told?.()||'',list:sim.values(chosen).map(({name,value,unit='',digits=1,text})=>[of(name),text??(Number.isFinite(value)?united(num(value,digits),unit):'—')])})
  function write(){
    const row={},set=(key,label,value,unit,digits,kind)=>{row[key]={label,value:errors&&kind==='read'?value*(1+.01*Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.283*Math.random())):value,unit,digits,kind}}
    for(const {id,name,value,unit='',digits=1} of sim.values(chosen))if(Number.isFinite(value))set('r.'+id,of(name),value,unit,digits,'read')
    state.parts.forEach((p,i)=>{
      for(const own of bench.tools[p.t].props)if(!own.options&&(!own.when||own.when(p)))set(`p${i}.${own.k}`,nameOf(p,i)+': '+of(own.name),p[own.k],own.unit||'',own.digits||0,'set')
      if(!bench.tools[p.t].ends)for(const k of ['x','y','a'])if(p[k]!==undefined)set(`p${i}.${k}`,nameOf(p,i)+': '+{x:say('place across','Ort waagerecht'),y:say('place down','Ort senkrecht'),a:say('angle','Winkel')}[k],p[k],k==='a'?'°':bench.unit||'',1,'set')
    })
    for(const own of bench.env)if(!own.options)set('e.'+own.k,of(own.name),state.env[own.k],own.unit||'',own.digits||0,'set')
    rows.push(row);if(rows.length>40)rows.shift()
    untold=ungraphed=true
  }
  /** The columns with one row that has them all, and the axes of the graph. */
  function columns(){
    const keys=columnsOf(rows),pick=Object.fromEntries(keys.map(key=>[key,rows.findLast(row=>row[key])[key]]))
    if(rows.length>1){
      if(!keys.includes(x))x=keys.find(key=>pick[key].kind==='set')||keys[0]
      if(!keys.includes(y)||y===x)y=keys.find(key=>pick[key].kind==='read'&&key!==x)||keys.find(key=>key!==x)||x
    }
    return {keys,pick,points:rows.filter(row=>row[x]&&row[y]).map(row=>[row[x].value,row[y].value])}
  }
  const titled=({label,unit})=>label+(unit?` (${unit})`:'')
  function notes(){
    if(!rows.length)return undefined
    const {keys,pick,points}=columns(),own=rows.length>1&&curve!=='none'&&fit(curve,points),names=keys.map(key=>[key,pick[key].label]),draw=set=>v=>{set(v);untold=ungraphed=true}
    return {
      head:keys.map(key=>titled(pick[key])),rows:rows.map(row=>keys.map(key=>row[key]?num(row[key].value,row[key].digits):'–')),
      keys:[button('clear',say('Clear','Leeren'),()=>{rows=[];x=y='';untold=true},{icon:'eraser'}),
        button('errors',say('Small measuring errors (about 1 %)','Kleine Messfehler (rund 1 %)'),()=>{errors=!errors;untold=true},{on:errors||undefined}),
        ...rows.length>1?[picks('x',say('Across','Waagerecht'),names,x,draw(v=>{x=v})),picks('y',say('Up','Senkrecht'),names,y,draw(v=>{y=v})),picks('curve',say('Curve through the points','Kurve durch die Punkte'),curves.map(([id,name])=>[id,of(name)]),curve,draw(v=>{curve=v}))]:[]],
      graph:rows.length>1||undefined,
      fit:own?own.text(v=>num(+v.toPrecision(3),Math.max(0,Math.min(6,2-Math.floor(Math.log10(Math.abs(v)||1))))))+`   R² = ${num(own.r2,3)}`:undefined
    }
  }
  /** A graph as in src/workshop/graph.js: points with a curve, or lines over time. */
  function graph(canvas,{points,lines,t,xName='',yName='',curve}){
    const width=560,height=lines?210:290,left=62,right=14,top=lines?.length>1||yName?30:14,low=46,c=canvas.getContext('2d')
    if(canvas.width!==width*DENSE||canvas.height!==height*DENSE){canvas.width=width*DENSE;canvas.height=height*DENSE}
    const xs=points?points.map(([x])=>x):t,ys=points?points.map(([,y])=>y):lines.flatMap(({values})=>values)
    const range=all=>{let a=1e99,b=-1e99;for(const v of all)if(Number.isFinite(v)){a=Math.min(a,v);b=Math.max(b,v)}if(a>0&&(a<b*.7||a===b))a=0;if(b<0)b=0;if(a>=b){a-=1;b=a+2}const room=(b-a)*.06;return [a===0?0:a-room,b+room]}
    const [x0,x1]=t?[t[0],Math.max(t.at(-1),t[0]+.5)]:range(xs),[y0,y1]=range(ys),X=x=>left+(x-x0)/(x1-x0)*(width-left-right),Y=y=>height-low-(y-y0)/(y1-y0)*(height-low-top)
    c.setTransform(DENSE,0,0,DENSE,0,0);c.clearRect(0,0,width,height);c.font='17px Inter Variable,Inter,sans-serif';c.textBaseline='alphabetic';c.globalAlpha=1;c.lineJoin=c.lineCap='round'
    const across=ticks(x0,x1,5),up=ticks(y0,y1,4),line=(...all)=>{c.beginPath();all.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
    c.lineWidth=1;c.fillStyle='#51606a'
    for(const v of across.all){c.strokeStyle='#d9e0e2';line([X(v),top],[X(v),height-low]);c.textAlign='center';c.fillText(num(v,across.digits),X(v),height-low+20)}
    for(const v of up.all){c.strokeStyle=v===0?'#7d8b92':'#d9e0e2';line([left,Y(v)],[width-right,Y(v)]);c.textAlign='right';c.fillText(num(v,up.digits),left-8,Y(v)+6)}
    c.fillStyle='#1f2a30';c.textAlign='right';c.fillText(xName,width-right,height-6);c.textAlign='left'
    if(yName)c.fillText(yName,left,18)
    if(curve){
      const at=[]
      for(let i=0;i<=120;i++){const x=x0+(x1-x0)*i/120,y=curve(x);if(Number.isFinite(y)&&y>=y0-(y1-y0)*.02&&y<=y1+(y1-y0)*.02)at.push([X(x),Y(y)])}
      c.strokeStyle=ink[1];c.lineWidth=2.5;if(at.length>1)line(...at)
    }
    let along=left
    lines?.forEach(({name,values},k)=>{
      const skip=Math.max(1,Math.ceil(values.length/280)),at=[]
      for(let i=0;i<values.length;i+=skip)at.push([X(t[i]),Y(values[i])])
      c.strokeStyle=c.fillStyle=ink[k%4];c.lineWidth=2.5;if(at.length>1)line(...at)
      c.fillText(name,along,18);along+=c.measureText(name).width+22
    })
    c.fillStyle=ink[0]
    points?.forEach(([x,y])=>{c.beginPath();c.arc(X(x),Y(y),5.5,0,7);c.fill()})
  }

  function lay(own,setup){
    known=own||null;pull=null
    state=setup||{parts:clone(own?.parts||[]).map(p=>({...clone(bench.tools[p.t].base),a:0,...p})),env:{...Object.fromEntries(bench.env.map(({k,value})=>[k,value])),...own?.env}}
    chosen=own?.pick??-1;rows=[];before=[];x=y='';curve='none';pace=own?.pace||1;running=!!bench.live&&!own?.still
    rebuild()
  }
  // Each tool lies on the shelf as it will look on the table.
  for(const [type,tool] of Object.entries(bench.tools)){
    const icon=document.createElement('canvas'),i=icon.getContext('2d'),p={t:type,x:0,y:0,a:0,...clone(tool.base),...tool.icon},r=tool.ends?tool.ends*.75:tool.reach(p)*1.12,k=Math.min(57/r,tool.zoom*1.5||150)
    icon.width=192;icon.height=132
    if(tool.ends){p.x=-tool.ends/2;p.x2=tool.ends/2;p.y=p.y2=0}
    i.setTransform(k,0,0,k,96,66);i.lineCap=i.lineJoin='round';i.font=`${30/k}px Inter Variable,Inter,sans-serif`;i.lineWidth=3/k
    drawn(i,p,3/k,{icon:true})
    icons.push({id:icon.canvas.id,name:'icon '+type})
  }
  lay(bench.presets.find(({id})=>id===preset)||bench.presets[0])
  let first=true
  return {
    /** Lets the time go on by past seconds. Gives what is new. */
    frame(past){
      const out={},insets=first?icons:[]
      first=false
      if(running){
        sim.step(past*pace);unpainted=true
        // Numbers that change sixty times a second cannot be read.
        if((fresh+=past)>.16){fresh=0;unread=uncoursed=true}
      }
      if(unpainted){paint();out.canvas=canvas.canvas.id;unpainted=false}
      if(untold){out.desk=JSON.stringify(describe());untold=false}
      if(unread){out.readings=JSON.stringify(readings());unread=false}
      if(uncoursed){
        const past=sim.course?.()
        if(past&&past.t.length>1){graph(sheets.course,{xName:past.xName?of(past.xName):say('Time in s','Zeit in s'),lines:past.lines.map(line=>({...line,name:of(line.name)})),t:past.t});insets.push({id:sheets.course.canvas.id,name:'course'})}
        uncoursed=false
      }
      if(ungraphed&&rows.length>1){
        const {pick,points}=columns(),own=curve!=='none'&&fit(curve,points)
        graph(sheets.graph,{points,xName:titled(pick[x]),yName:titled(pick[y]),curve:own&&own.at});insets.push({id:sheets.graph.canvas.id,name:'graph'})
      }
      ungraphed=false
      if(insets.length)out.insets=insets
      if(keep_){out.keep=keep_;keep_=null}
      out.held=!!pull
      return out
    },
    act({key,act,value,x=0,y=0}){
      if(act==='grab')grab(x*W,y*H)
      else if(act==='drag')drag(x*W,y*H)
      else if(act==='release')pull=null
      else acts.get(key)?.(value)
    }
  }
}
