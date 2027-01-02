import {createElement,ArrowDown,ArrowLeft,ArrowRight,ArrowUp,ChevronsDown,ChevronsUp,RotateCcw,Play} from 'lucide'
import {button,make,of,t} from '../biology/parts.js'
import {FAST,WIDE,begin,drift,push} from './docking.js'
import {fuels,goals,reach,reached} from './rocket.js'
import {heights,row,rung} from './row.js'
import {byId} from './halls.js'

// What visitors can do themselves below the halls: build a rocket, steer a docking, compare heights and rockets.
const number=(n,digits=1)=>n.toLocaleString(t('en','de'),{minimumFractionDigits:digits,maximumFractionDigits:digits})
const svg=(name,own,...parts)=>{const el=document.createElementNS('http://www.w3.org/2000/svg',name);for(const k in own)el.setAttribute(k,own[k]);el.append(...parts);return el}
const head=(title,text)=>[make('h2','',title),make('p','spLead',text)]
const section=(id,...parts)=>{const el=make('section','spBench',...parts);el.dataset.bench=id;return el}

/** A rocket of one to three stages. What it can carry follows from Tsiolkovsky's equation. */
export function rocketBench(){
  const own={payload:3,stages:1,fuel:0},picture=svg('svg',{viewBox:'0 0 120 330','aria-hidden':'true',class:'spRocket'}),answer=make('p','spAnswer'),scale=make('div','spScale')
  answer.setAttribute('role','status')
  const choose=(name,list,key)=>{
    const set=make('fieldset','spChoice',make('legend','',name),...list.map(([value,label])=>{
      const input=Object.assign(make('input'),{type:'radio',name:'sp-'+key,value,checked:own[key]===value,onchange(){own[key]=value;draw()}})
      return make('label','',input,make('span','',label))
    }))
    return set
  }
  const load=Object.assign(make('input'),{type:'range',min:-5,max:15,step:1}),tons=make('output')
  // Equal steps of the slider are equal factors: 0.3 to 30 tonnes
  load.value=5
  load.oninput=()=>{own.payload=Math.round(10**(load.value/10)*10)/10;draw()}
  const top=16,low=296,wide=46
  function draw(){
    const speed=reach({payload:own.payload,stages:own.stages,...fuels[own.fuel]}),goal=reached(speed),next=goals.find(g=>speed<g.need)
    tons.textContent=number(own.payload)+' t';load.style.setProperty('--pct',(+load.value+5)*5+'%');load.setAttribute('aria-valuetext',t(`${number(own.payload)} tonnes`,`${number(own.payload)} Tonnen`))
    answer.replaceChildren(make('strong','',number(speed)+' km/s'),' ',goal?t('Reached','Erreicht')+': '+of(goal.name)+'.':t('It does not reach space.','Sie erreicht den Weltraum nicht.'),' ',
      next?t(`${number(next.need-speed)} km/s are missing for the next goal.`,`Bis zum nächsten Ziel fehlen ${number(next.need-speed)} km/s.`):t('Well built!','Gut gebaut!'))
    const parts=[],above=(own.payload/100)**(1/own.stages),tone=own.fuel?['#d9a35c','#c98a3f','#b6752d']:['#8fa9c4','#6f8fb0','#55779b'];let y=low,weight=100
    for(let i=0;i<own.stages;i++){
      // The height follows the weight, but small stages stay visible
      const h=Math.max(26,(low-top-62)*(weight*(1-above)/100)**.72),w=wide*(.55+.45*(weight/100)**.3)
      parts.push(svg('path',{d:`M${60-w*.28} ${y} l-7 12 h${w*.56+14} l-7 -12z`,fill:'#3c4248'}),svg('rect',{x:60-w/2,y:y-h,width:w,height:h-2,rx:3,fill:'#e4e6e3'}),svg('rect',{x:60-w/2,y:y-h*.88,width:w,height:h*.76,fill:tone[i]}))
      y-=h;weight*=above
    }
    const size=14+own.payload**.5*5
    parts.push(svg('path',{d:`M${60-size*.6} ${y} v${-size*.5} q0 ${-size*.7} ${size*.6} ${-size*1.1} q${size*.6} ${size*.4} ${size*.6} ${size*1.1} v${size*.5}z`,fill:'#b0342a'}))
    picture.replaceChildren(...parts)
    const share=v=>Math.min(100,v/17*100).toFixed(1)+'%'
    const bar=make('i','spFill');bar.style.height=share(speed)
    scale.replaceChildren(bar,...goals.map(g=>{const mark=make('span',speed>=g.need?'done':'',of(g.name),make('small','',number(g.need)+' km/s'));mark.style.bottom=share(g.need);return mark}))
  }
  draw()
  return section('rocket',...head(t('Build a rocket','Eine Rakete bauen'),t('Your rocket weighs 100 tonnes at the start. Every kilogram you want to carry costs speed. Can you reach the Moon?','Ihre Rakete wiegt beim Start 100 Tonnen. Jedes Kilogramm Ladung kostet Tempo. Kommen Sie bis zum Mond?')),
    make('div','spPaper spBuild',make('div','spDrawn',picture,scale),make('div','spSet',
      choose(t('Stages','Stufen'),[1,2,3].map(n=>[n,String(n)]),'stages'),choose(t('Fuel','Treibstoff'),fuels.map((f,i)=>[i,of(f.name)]),'fuel'),
      make('label','spSlide',make('span','',t('Load','Ladung'),' ',tons),load),answer,
      make('p','spNote',t('Speed gained = speed of the jet × natural logarithm of (weight with fuel ÷ weight without). Tsiolkovsky published this in 1903. We assume that about a tenth of each stage is metal. Burnt-out stages are thrown away, and that is the whole trick: nobody has ever reached orbit with a single one.','Gewonnenes Tempo = Tempo des Strahls × natürlicher Logarithmus von (Gewicht mit Treibstoff ÷ Gewicht ohne). Ziolkowski veröffentlichte das 1903. Wir nehmen an, dass rund ein Zehntel jeder Stufe Metall ist. Ausgebrannte Stufen werden abgeworfen, und das ist der ganze Trick: Mit nur einer hat noch niemand die Umlaufbahn erreicht.')))))
}

/** The view through the camera of a ship that comes in to the station. quiet() stops it when the page closes. */
export function dockingBench(){
  const canvas=make('canvas'),say=make('p','spAnswer'),shown=make('dl','spGauges'),c=canvas.getContext('2d')
  let s=begin(),frame=0,last=0,running=false
  say.setAttribute('role','status');canvas.setAttribute('role','img')
  const words={
    docked:()=>t('Docked! Welcome aboard.','Angekoppelt! Willkommen an Bord.'),off:()=>t('You missed the port and had to break off. Line up first, then move in.','Am Anschluss vorbei, Sie mussten abbrechen. Erst ausrichten, dann annähern.'),
    fast:()=>t('Too fast, that would have damaged the station. Brake before you touch.','Zu schnell, das hätte die Station beschädigt. Bremsen Sie vor der Berührung.'),lost:()=>t('The station is out of sight. Try again.','Die Station ist außer Sicht. Versuchen Sie es noch einmal.')}
  function draw(){
    const w=canvas.clientWidth,h=canvas.clientHeight,k=Math.min(2,devicePixelRatio||1)
    if(!w)return
    if(canvas.width!==Math.round(w*k)){canvas.width=Math.round(w*k);canvas.height=Math.round(h*k)}
    c.setTransform(k,0,0,k,0,0)
    const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#04070d');sky.addColorStop(.72,'#0a1526');sky.addColorStop(.73,'#4f86b8');sky.addColorStop(1,'#1d4a78')
    c.fillStyle=sky;c.fillRect(0,0,w,h)
    c.fillStyle='#fff';for(let i=0;i<40;i++)c.fillRect((Math.sin(i*12.9898)*43758.5453%1+1)%1*w,(Math.sin(i*78.233)*12543.37%1+1)%1*h*.7,i%5?1:1.8,i%5?1:1.8)
    // Everything a metre wide at z metres; the ship's nose stands 1.5 m before its camera
    const f=h*1.1/(s.z+1.5),x=w/2-s.x*f,y=h/2+s.y*f,ring=(r,fill,line)=>{c.beginPath();c.arc(x,y,r*f,0,7);if(fill){c.fillStyle=fill;c.fill()}if(line){c.strokeStyle=line;c.lineWidth=Math.max(1,.04*f);c.stroke()}}
    c.fillStyle='#233a66';for(const side of [-1,1])for(let i=0;i<3;i++)c.fillRect(x+side*(4+i*3.6)*f-(side<0?3.3*f:0),y-1.6*f,3.3*f,3.2*f)
    c.fillStyle='#9aa1a8';c.fillRect(x-14*f,y-.15*f,28*f,.3*f)
    ring(2.1,'#b9bdb8','#7d8378');ring(1.35,'#8f958f','#5c625c');ring(.78,'#cfd2cd','#3a3f44');ring(.6,'#1c2126')
    // The target: a white cross on a black plate
    c.strokeStyle='#fff';c.lineWidth=Math.max(1,.07*f);c.beginPath();c.moveTo(x-.45*f,y);c.lineTo(x+.45*f,y);c.moveTo(x,y-.45*f);c.lineTo(x,y+.45*f);c.stroke()
    // Crosshair of the camera
    c.strokeStyle=s.end==='docked'?'#7be08a':'#ffcf5a';c.lineWidth=1.4;c.beginPath();c.moveTo(w/2-26,h/2);c.lineTo(w/2-7,h/2);c.moveTo(w/2+7,h/2);c.lineTo(w/2+26,h/2);c.moveTo(w/2,h/2-26);c.lineTo(w/2,h/2-7);c.moveTo(w/2,h/2+7);c.lineTo(w/2,h/2+26);c.stroke()
    const fact=(name,value,bad)=>{const dd=make('dd',bad?'bad':'',value);return make('div','',make('dt','',name),dd)}
    shown.replaceChildren(fact(t('Distance','Abstand'),number(s.z)+' m'),fact(t('Approach','Annäherung'),number(s.vz,2)+' m/s',s.z<8&&s.vz>FAST),fact(t('Beside the port','Neben dem Anschluss'),number(Math.hypot(s.x,s.y),2)+' m',s.z<8&&Math.hypot(s.x,s.y)>WIDE),fact(t('Bursts left','Schübe übrig'),String(s.fuel)))
  }
  function step(now){
    if(!running)return
    // Three times as fast as it would really be
    s=drift(s,Math.min(.1,(now-last)/1000)*3);last=now
    draw()
    if(s.end){running=false;say.textContent=words[s.end]();start.hidden=false;return}
    frame=requestAnimationFrame(step)
  }
  function go(){
    cancelAnimationFrame(frame);s=begin();running=true;last=performance.now();start.hidden=true
    say.textContent=t('Push the crosshair onto the white cross. Every push lasts until you push against it.','Schieben Sie das Fadenkreuz auf das weiße Kreuz. Jeder Schub wirkt, bis Sie dagegenhalten.')
    frame=requestAnimationFrame(step)
  }
  const fire=way=>{if(!running)return;s=push(s,way);draw()}
  const start=button('spStart',()=>{go();field.focus({preventScroll:true})},createElement(Play),t('Start the approach','Anflug beginnen'))
  const key=(way,icon,name,cls)=>{const b=button('icon '+cls,()=>fire(way),createElement(icon));b.title=name;b.setAttribute('aria-label',name);return b}
  const field=make('div','spView',canvas,start);field.tabIndex=0;field.setAttribute('role','group')
  field.setAttribute('aria-label',t('Docking: arrow keys move the ship, W moves it closer, S brakes.','Ankoppeln: Die Pfeiltasten bewegen das Schiff, W nähert, S bremst.'))
  canvas.setAttribute('aria-label',t('View of the station through the camera of the ship','Blick durch die Kamera des Schiffs auf die Station'))
  field.addEventListener('keydown',e=>{
    const way={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',w:'ahead',W:'ahead',s:'back',S:'back'}[e.key]
    if(!way||!running)return
    e.preventDefault();e.stopPropagation();fire(way)
  })
  const again=button('spAgain',go,createElement(RotateCcw),t('From the beginning','Von vorn'))
  const watch=new ResizeObserver(draw);watch.observe(canvas)
  const el=section('dock',...head(t('Dock with the station','An der Station ankoppeln'),t('Nothing brakes a ship in space. Whoever pushes once drifts on for ever, and that makes it so hard. Touch the port slower than 0.35 metres a second and no more than 25 centimetres beside its middle.','Im All bremst nichts. Wer einmal anschiebt, treibt für immer weiter, und genau das macht es so schwer. Berühren Sie den Anschluss langsamer als 0,35 Meter in der Sekunde und höchstens 25 Zentimeter neben seiner Mitte.')),
    make('div','spPaper spDock',field,make('div','spSet',shown,
      make('div','spKeys',key('up',ArrowUp,t('Up','Nach oben'),'up'),key('left',ArrowLeft,t('Left','Nach links'),'left'),key('right',ArrowRight,t('Right','Nach rechts'),'right'),key('down',ArrowDown,t('Down','Nach unten'),'down'),key('ahead',ChevronsUp,t('Closer','Näher'),'ahead'),key('back',ChevronsDown,t('Brake','Bremsen'),'back')),
      say,make('p','spNote',t('On a keyboard: arrow keys, W for closer and S to brake. The game runs three times faster than real life, and the numbers are simplified.','Mit Tastatur: Pfeiltasten, W für näher und S zum Bremsen. Das Spiel läuft dreimal so schnell wie in Wirklichkeit, und die Zahlen sind vereinfacht.')),again)))
  return {el,quiet(){running=false;cancelAnimationFrame(frame);watch.disconnect()}}
}

/** All rockets at one scale. visit(id) opens one. */
export function rocketRow(visit){
  const most=Math.max(...row.map(r=>r.height))
  const line=make('div','spRow',...row.map(r=>{
    const x=byId.get(r.id),img=Object.assign(new Image(),{src:`./spaceflight/row-${r.id}.webp`,alt:'',loading:'lazy',decoding:'async'}),el=button('',()=>visit(r.id),img,make('strong','',of(x.name)),make('small','',number(r.height,Number.isInteger(r.height)?0:1)+' m · '+r.year))
    img.style.setProperty('--part',(r.height/most).toFixed(4))
    return el
  }))
  const man=make('div','spMan',make('i'),make('strong','',t('A person','Ein Mensch')),make('small','',number(1.8)+' m'));man.firstChild.style.setProperty('--part',(1.8/most).toFixed(4));line.prepend(man)
  return section('row',...head(t('All rockets at one scale','Alle Raketen in einem Maßstab'),t('The small figure on the left is 1.8 metres tall.','Die kleine Figur links ist 1,8 Meter groß.')),line)
}

/** Distances on a ladder where each step is ten times as far. */
export function ladder(visit){
  return section('heights',...head(t('How far is that?','Wie weit ist das?'),t('The space station is closer to you than many a capital city. Each line on this ladder is ten times as far as the one before.','Die Raumstation ist Ihnen näher als manche Hauptstadt. Jede Linie auf dieser Leiter liegt zehnmal so weit weg wie die davor.')),
    make('div','spPaper spLadder',...heights.map(h=>{
      const bar=make('i'),parts=[make('span','spWho',of(h.name)),make('span','spTrack',bar),make('small','',of(h.text))],el=h.to?button('spRung',()=>visit(h.to),...parts):make('div','spRung',...parts)
      bar.style.setProperty('--part',rung(h.km).toFixed(4))
      return el
    })))
}
