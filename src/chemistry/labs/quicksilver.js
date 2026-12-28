import {disc,ink,num,say} from '../../labs/bench.js'
import {beats,liquids,poolHeight,sunk} from './laws.js'
import {LIMIT,drops} from './drops.js'
import {DOME,EDGE,N,WET,dish,rod,spot} from './mirror.js'
import {TAU,blend,frame,glass,shape,top} from './glass.js'

// Mercury that moves: drops in a watch glass, what floats on it, and the heart that beats.
const cm3='cm³',dense=v=>num(v,v<10?2:1)+' g/'+cm3
const never=()=>say('Never with real mercury: its vapour is poisonous and cannot be smelled.','Nie mit echtem Quecksilber: Sein Dampf ist giftig, und man riecht ihn nicht.')

// A watch glass 10 cm wide. A particle stands for so much of the pool, in cm³ of mercury.
const GRAIN=.0115
export function mercury(b){
  const all=drops(),field=new Float32Array(N*N),view=dish(b),lean=[0,0]
  let kind='mercury',tilt=0,swirl=!b.calm,t=0,held=null,place,wait=0,old=0,calm=0
  const start=()=>{all.clear();all.pour(-.12,.05,210);all.pour(.42,-.3,60);all.pour(-.5,-.42,28);all.pour(.35,.45,16);all.pour(-.62,.3,7)}
  start()
  const words=()=>kind==='mercury'
    ?say('Mercury does not wet the glass. Its atoms hold on to one another so firmly that every splash becomes a ball, and balls that touch become one. Push it with the rod: drag across the dish. ','Quecksilber benetzt das Glas nicht. Seine Atome halten so fest zusammen, dass jeder Spritzer zur Kugel wird, und Kugeln, die sich berühren, werden eins. Schieben Sie es mit dem Stab: Ziehen Sie über die Schale. ')+never()
    :say('Water on clean glass: it clings, creeps along and leaves its shape only slowly. Its surface pulls together with less than a sixth of the force of mercury.','Wasser auf sauberem Glas: Es haftet, kriecht und ändert seine Form nur langsam. Seine Oberfläche zieht sich mit weniger als einem Sechstel der Kraft von Quecksilber zusammen.')
  b.choice(say('Liquid','Flüssigkeit'),[['mercury',say('Mercury','Quecksilber')],['water',say('Water, to compare','Wasser zum Vergleich')]],kind,id=>{kind=all.kind=id;show();draw()})
  const slope=b.slider(say('Tilt the dish','Schale neigen'),{min:-10,max:10,value:0,show:v=>num(v)+'°'},v=>{tilt=v;still();draw()})
  b.button(say('Strike it','Daraufschlagen'),()=>{const [x,y]=middle();all.hit(x,y,.5,3);still();draw()}).classList.add('main')
  b.button(say('Add a drop','Tropfen dazu'),()=>{if(all.count+34>LIMIT)start();const a=Math.random()*TAU;all.pour(.6*Math.cos(a),.6*Math.sin(a),34,-Math.cos(a)*.5,-Math.sin(a)*.5);draw()})
  const turn=b.button(say('Swirl the dish','Schale schwenken'),()=>{swirl=!swirl;mark();draw()}),mark=()=>turn.setAttribute('aria-pressed',String(swirl)),still=()=>{swirl=false;mark()}
  mark()
  const count=b.reading(say('Drops','Tropfen')),weight=b.reading(say('Weight','Gewicht')),pull=b.reading(say('Surface tension','Oberflächenspannung')),high=b.reading(say('Height of a wide pool','Höhe einer breiten Lache'))
  const show=()=>{const [force]=liquids[kind];pull(num(force*1e3)+' mN/m');high(num(poolHeight(kind),1)+' mm');b.tell(words())}
  const middle=()=>{let x=0,y=0;for(let i=0;i<all.count;i++){x+=all.x[i];y+=all.y[i]}return [x/all.count,y/all.count]}
  const tally=()=>{const n=all.pieces();if(n!==old)count(num(old=n));weight(num(all.count*GRAIN*liquids[kind][1])+' g')}
  const draw=b.sheet((c,w,h)=>{
    const sheet=frame(c,w,h);top(c,sheet.W,0);place=view.place(c,sheet)
    all.paint(field,N,EDGE)
    view.liquid(c,place,field,{water:kind==='water',plain(c,grow){for(let i=0;i<all.count;i++){const r=.036*grow;c.moveTo(all.x[i]+r,all.y[i]);c.arc(all.x[i],all.y[i],r,0,TAU)}}},sheet.k*Math.min(2,devicePixelRatio||1))
    if(held)rod(c,...place.to(held.x,held.y))
  })
  const el=draw.canvas,find=e=>{const [px,py]=spot(el,e);let x=(px-place.x)/place.S,y=(py-place.y)/(place.S*.68);const r=Math.hypot(x,y);if(r>.95){x*=.95/r;y*=.95/r}return [x,y]}
  el.style.cursor='grab';el.style.touchAction='none'
  const release=()=>{held=null;draw()}
  el.onpointerdown=e=>{if(!place)return;const [x,y]=find(e);if(held){held.toX=x;held.toY=y;return}held={x,y,u:0,v:0,toX:x,toY:y};el.setPointerCapture?.(e.pointerId);still();run.set(true)}
  el.onpointermove=e=>{if(held)[held.toX,held.toY]=find(e)}
  el.onpointerup=el.onpointercancel=release
  const run=b.clock(dt=>{
    t+=dt
    if(swirl){lean[0]=1.1*Math.cos(t*2.1)*(.7+.3*Math.sin(t*.37));lean[1]=1.1*Math.sin(t*2.1)*(.7+.3*Math.sin(t*.37))}
    else{const k=1-Math.exp(-dt*6);lean[0]+=(tilt*.2-lean[0])*k;lean[1]*=1-k}
    if(held&&dt){const k=Math.min(1,dt*22),x=held.x+(held.toX-held.x)*k,y=held.y+(held.toY-held.y)*k;held.u=(x-held.x)/dt;held.v=(y-held.y)/dt;held.x=x;held.y=y}
    all.move(dt,lean,held)
    if((wait-=dt)<0){wait=.3;tally();calm=old===1?calm+.3:0;if(swirl&&calm>4){calm=0;const [x,y]=middle();all.hit(x,y,.5,2.6)}}
    draw()
  })
  show();tally()
}

// Balls 3 cm wide: density in g/cm³ (values.json for the metals), colours, and what is special.
const balls={
  cork:[say('Cork','Kork'),.24,'#d6a56c','#7d5227'],ice:[say('Ice','Eis'),.917,'#e4f5fa','#86b7c8'],granite:[say('Granite','Granit'),2.7,'#b9aba4','#5b514e'],iron:[say('Iron','Eisen'),7.87,'#a9b2b6','#343b3f'],
  lead:[say('Lead','Blei'),11.3,'#8d959d','#3c4147'],gold:['Gold',19.3,'#ffd76a','#8d5f0c'],tungsten:[say('Tungsten','Wolfram'),19.3,'#a7a39c','#46423d']
}
const HG=13.53
export function floating(b){
  const R=26,floor=338,rests=196,many=90,wave=new Float32Array(many),speed=new Float32Array(many)
  let list=[],water=0,wet=false,last='iron',t=0,wide=460,next=null
  const level=()=>rests-water*62,at=x=>Math.max(0,Math.min(many-1,Math.round((x/wide+.5)*(many-1))))
  const drop=id=>{
    last=id;if(list.length>5)list.shift()
    list.push({id,x:(Math.random()-.5)*(wide-150),y:-30,vx:0,v:60,turn:0,out:true});tell()
  }
  const tell=()=>{
    const [name,d]=balls[last],below=Math.max(0,d-(wet?1:0))/(HG-(wet?1:0))
    density(dense(d));weight(num(d*14.14)+' g')
    if(d>HG){share(say('sinks','sinkt'));b.tell(last==='gold'
      ?say('Gold is heavier than mercury and sinks. It also dissolves: the ball turns white, and in the end an amalgam is left. Gold miners use this to this day, and poison themselves and their rivers.','Gold ist schwerer als Quecksilber und geht unter. Es löst sich auch: Die Kugel wird weiß, und am Ende bleibt ein Amalgam. Goldgräber nutzen das bis heute und vergiften damit sich und ihre Flüsse.')
      :say('Tungsten is as heavy as gold and goes down too, but mercury does not dissolve it.','Wolfram ist so schwer wie Gold und geht ebenfalls unter, doch Quecksilber löst es nicht.'));return}
    share(num(100*Math.max(0,below))+' %')
    if(wet&&d<1)b.tell(name+say(' floats on the water already and never reaches the mercury.',' schwimmt schon auf dem Wasser und erreicht das Quecksilber nie.'))
    else if(wet)b.tell(name+say(' sinks through the water and comes to rest on the mercury. The water carries a part of its weight, so the ball lies a little higher than before.',' sinkt durch das Wasser und bleibt auf dem Quecksilber liegen. Das Wasser trägt einen Teil des Gewichts, deshalb liegt die Kugel etwas höher als zuvor.'))
    else b.tell(name+say(` floats. It sinks in until it has pushed aside as much mercury as it weighs itself, and mercury weighs 13.5 times as much as water. `,` schwimmt. Es taucht ein, bis es so viel Quecksilber verdrängt, wie es selbst wiegt, und Quecksilber wiegt 13,5-mal so viel wie Wasser. `)+never())
  }
  const pick=b.choice(say('What is dropped','Was fällt hinein'),Object.entries(balls).map(([id,[name]])=>[id,name]),last,drop)
  const pour=b.button(say('Pour water on top','Wasser daraufgießen'),()=>{wet=!wet;pour.textContent=wet?say('Take the water away','Wasser abnehmen'):say('Pour water on top','Wasser daraufgießen');tell()})
  b.button(say('Empty','Leeren'),()=>{list=[];draw()})
  const density=b.reading(say('Density','Dichte')),weight=b.reading(say('Weight','Gewicht')),share=b.reading(say('Below the mercury','Im Quecksilber'))
  const step=dt=>{
    t+=dt;water+=((wet?1:0)-water)*Math.min(1,dt*2.5)
    if(next!==null&&(next-=dt)<0){next=null;pick.set('lead');drop('lead')}
    for(let k=0;k<4;k++){
      for(let i=0;i<many;i++)speed[i]+=((wave[Math.max(0,i-1)]+wave[Math.min(many-1,i+1)]-2*wave[i])*900-wave[i]*30)*dt/4
      for(let i=0;i<many;i++){speed[i]*=1-dt*.45;wave[i]+=speed[i]*dt/4}
    }
    for(const o of list){
      const d=balls[o.id][1],hg=rests+wave[at(o.x)]*.5,deep=sunk((o.y+R-hg)/R),any=sunk((o.y+R-level())/R),light=water>.05?any-deep:0
      // Buoyancy, a share of the liquid that moves along, and drag
      const load=d+.5*(deep*HG+light),force=620*(d-deep*HG-light)-(deep*HG*1.6+light*2.2)*o.v-(deep*HG+light)*.012*o.v*Math.abs(o.v)
      const was=deep
      o.v+=force/load*dt;o.y+=o.v*dt
      if(o.y>floor-R){o.y=floor-R;o.v*=-.15}
      const now=sunk((o.y+R-hg)/R);if(Math.abs(o.v)>8)for(let i=-3;i<=3;i++){const j=at(o.x)+i;if(j>=0&&j<many)speed[j]-=(now-was)*(420-Math.abs(i)*90)}
      if(deep>.01&&deep<.99)o.vx+=(wave[Math.max(0,at(o.x)-3)]-wave[Math.min(many-1,at(o.x)+3)])*dt*9
      o.vx*=1-dt*(deep+light?.9:.05);o.x+=o.vx*dt;o.turn+=o.vx*dt/R
      const side=wide/2-R-8;if(Math.abs(o.x)>side){o.x=side*Math.sign(o.x);o.vx*=-.5}
      if(o.id==='gold'&&deep>.9)o.white=Math.min(1,(o.white||0)+dt*.09)
    }
    for(let i=0;i<list.length;i++)for(let j=0;j<i;j++){
      const p=list[i],q=list[j],dx=p.x-q.x||.1,dy=p.y-q.y,r=Math.hypot(dx,dy);if(r>=2*R)continue
      const s=(2*R-r)/2,mp=balls[p.id][1],mq=balls[q.id][1],a=2*mq/(mp+mq),z=2*mp/(mp+mq),nx=dx/r,ny=dy/r,hit=(p.vx-q.vx)*nx+(p.v-q.v)*ny
      p.x+=nx*s*a;p.y+=ny*s*a;q.x-=nx*s*z;q.y-=ny*s*z
      if(hit<0){p.vx-=hit*nx*a*.65;p.v-=hit*ny*a*.65;q.vx+=hit*nx*z*.65;q.v+=hit*ny*z*.65}
    }
    draw()
  }
  const ball=(c,o,X)=>{
    const [,,light,dark]=balls[o.id],k=o.white||0,g=c.createRadialGradient(X-R*.36,o.y-R*.42,R*.06,X,o.y,R)
    g.addColorStop(0,'#ffffff');g.addColorStop(.28,blend(light,'#dfe3e4',k));g.addColorStop(1,blend(dark,'#6d7679',k));c.fillStyle=g;disc(c,X,o.y,R)
    if(o.id==='granite'||o.id==='cork'){c.fillStyle=dark+'90';for(let i=0;i<13;i++){const a=i*2.4+o.turn,r=R*.86*Math.sqrt((i+.5)/13);disc(c,X+r*Math.cos(a),o.y+r*Math.sin(a),1+i%3*.7)}}
  }
  const draw=b.sheet((c,w,h)=>{
    const sheet=frame(c,w,h),{W}=sheet;wide=Math.min(W-40,560)
    const l=W/2-wide/2,r=W/2+wide/2,line=i=>[l+wide*i/(many-1),rests+wave[i]*.5],X=o=>W/2+o.x
    top(c,W)
    const inside=()=>{c.beginPath();c.moveTo(l+3,40);c.lineTo(l+3,floor);c.lineTo(r-3,floor);c.lineTo(r-3,40);c.closePath()}
    c.save()
    if(water>.02){c.fillStyle='#8fd0e034';c.fillRect(l+3,level(),wide-6,rests-level()+6);c.fillStyle='#d9f4fa80';c.fillRect(l+3,level(),wide-6,1.4)}
    for(const o of list)ball(c,o,X(o))
    // The mercury hides what lies in it. Its surface bends down at the glass.
    const surface=()=>{c.moveTo(l+3,rests+wave[0]*.5+9);c.quadraticCurveTo(l+5,rests+wave[0]*.5,l+20,rests+wave[2]*.5);for(let i=3;i<many-3;i++)c.lineTo(...line(i));c.lineTo(r-20,rests+wave[many-3]*.5);c.quadraticCurveTo(r-5,rests+wave[many-1]*.5,r-3,rests+wave[many-1]*.5+9)}
    const g=c.createLinearGradient(l,0,r,0);for(const [k,v] of [[0,'#59646a'],[.06,'#e9eef0'],[.13,'#a3adb2'],[.3,'#6e797f'],[.52,'#8e999e'],[.72,'#5d686e'],[.88,'#cdd5d8'],[.95,'#7a858a'],[1,'#3f494e']])g.addColorStop(k,v)
    c.beginPath();surface();c.lineTo(r-3,floor);c.lineTo(l+3,floor);c.closePath();c.fillStyle=g;c.fill()
    const dim=c.createLinearGradient(0,rests,0,floor);dim.addColorStop(0,'#ffffff30');dim.addColorStop(.12,'#ffffff00');dim.addColorStop(1,'#0a121560');c.fillStyle=dim;c.fill()
    c.strokeStyle='#ffffffd0';c.lineWidth=1.8;c.beginPath();surface();c.stroke()
    // What the eye could not see: the part below, as a dashed line
    c.save();inside();c.clip();for(const o of list)if(o.y+R>rests){
      c.save();c.beginPath();c.rect(l,rests,wide,floor-rests);c.clip();c.globalAlpha=o.y>rests+R*.6?.5:.2;ball(c,o,X(o));c.globalAlpha=1;c.setLineDash([5,5]);c.strokeStyle='#10181bb0';c.lineWidth=1.4;c.beginPath();c.arc(X(o),o.y,R-.7,0,TAU);c.stroke();c.restore()
    }
    c.restore();c.restore()
    glass(c,()=>{c.beginPath();c.moveTo(l,34);c.lineTo(l,floor+3);c.lineTo(r,floor+3);c.lineTo(r,34)},{streak:[l+12,58,110]})
    c.fillStyle='#cfe6ea38';c.fillRect(l,floor+3,wide,10)
    sheet.words(say('Mercury','Quecksilber'),l+18,floor-13,{color:'#f4f8f9',bold:true});if(water>.6)sheet.words(say('Water','Wasser'),l+26,level()+22,{color:ink.text})
  })
  drop('iron');list[0].x=-70;if(b.calm){const d=balls.iron[1]/HG;let y=0;while(sunk(y)<d)y+=.01;list[0].y=rests-R+y*R;list[0].v=0}else next=2.2
  b.clock(step)
}

const figures={2:['Ellipse','Ellipse'],3:['Triangle','Dreieck'],4:['Cross','Kreuz'],5:['Star','Stern'],6:['Six tips','Sechs Spitzen']}
/** A drop beside an iron nail. film is the skin of the oxidised surface (0 to 1), out how far the tips stand out, in parts of the radius; gap is the way to the nail. The skin makes the drop slack and wide, the iron takes it away. */
export function pulse(state,dt,turns,gap){
  const w=turns*TAU,steps=Math.max(1,Math.ceil(dt*w/.08)),s=dt/steps;let beats=0
  for(let i=0;i<steps;i++){
    const touch=state.out>=gap
    if(touch&&!state.touch)beats++
    state.touch=touch
    state.film+=(touch?-state.film*w*1.6:(1-state.film)*w*.22)*s
    state.speed+=(-w*w*(state.out-SPREAD*state.film)-.13*w*state.speed)*s
    state.out+=state.speed*s
  }
  return beats
}
export const SPREAD=.17
export function heart(b){
  const field=new Float32Array(N*N),view=dish(b),state={film:0,out:0,speed:0,touch:false}
  let tips=3,size=11,gap=.5,slow=4,t=0,ring=9,hits=[],place,spark=0
  const gas=[],turns=()=>beats(tips,size),mm=30,limit=()=>gap/size
  b.choice(say('Shape','Gestalt'),Object.entries(figures).map(([n,[en,de]])=>[+n,say(en,de)]),tips,n=>{tips=n;again()})
  b.slider(say('Drop, half its width','Tropfen, halbe Breite'),{min:8,max:14,step:.5,value:size,show:v=>num(v,1)+' mm'},v=>{size=v;again()})
  const nail=b.slider(say('Gap to the iron nail','Abstand zum Eisennagel'),{min:-.6,max:3,step:.1,value:gap,show:v=>num(v,1)+' mm'},v=>{gap=v;again()})
  b.choice(say('Time','Zeit'),[[1,say('Real speed','Echtzeit')],[4,say('4 times slower','4-mal langsamer')],[12,say('12 times slower','12-mal langsamer')]],slow,v=>{slow=v;again()})
  const own=b.reading(say('Natural rhythm of the drop','Eigentakt des Tropfens')),seen=b.reading(say('Beats counted','Gezählte Schläge')),skin=b.reading(say('Skin on the mercury','Haut auf dem Quecksilber'))
  const again=()=>{hits=[];own(num(turns(),1)+' Hz');told='';draw()}
  let told=''
  const tell=()=>{
    const beating=hits.length>1&&t-hits.at(-1)<3/turns(),now=beating?'beat':state.touch?'tied':t>1.5?'far':'wait'
    seen(beating&&hits.length>3?num((hits.length-1)/(hits.at(-1)-hits[0]),1)+' Hz':'–')
    skin(num(100*state.film)+' %')
    if(now!==told){told=now;b.tell({
      wait:say('A drop of mercury in dilute sulphuric acid with an oxidiser, beside it an iron nail.','Ein Tropfen Quecksilber in verdünnter Schwefelsäure mit einem Oxidationsmittel, daneben ein Eisennagel.'),
      beat:say('In the acid the mercury gets a skin, grows slack and spreads until it touches the nail. The iron gives it electrons, the skin vanishes, the drop pulls together and lets go. Then it starts again, until the iron or the oxidiser is used up.','In der Säure bekommt das Quecksilber eine Haut, wird schlaff und breitet sich aus, bis es den Nagel berührt. Das Eisen gibt ihm Elektronen, die Haut verschwindet, der Tropfen zieht sich zusammen und lässt los. Dann beginnt es von vorn, bis das Eisen oder das Oxidationsmittel verbraucht ist.'),
      tied:say('The nail sits in the drop. The iron keeps the surface free of its skin, so nothing moves. Pull the nail back a little.','Der Nagel steckt im Tropfen. Das Eisen hält die Oberfläche frei von Haut, also bewegt sich nichts. Ziehen Sie den Nagel etwas zurück.'),
      far:say('The drop lies slack and wide in the acid, but it does not reach the nail. Push the nail closer.','Der Tropfen liegt schlaff und breit in der Säure, erreicht den Nagel aber nicht. Schieben Sie den Nagel näher heran.')
    }[now])}
  }
  const edge=a=>{const o=state.out-SPREAD*.35,f=Math.cos(tips*a);return size/mm*(1+.012*state.film-o*o/4+o*f+Math.min(.12,o*o*.9)*Math.cos(2*tips*a))}
  const tipAt=()=>{const o=limit()-SPREAD*.35;return size/mm*(1.006-o*o/4+o+Math.min(.12,o*o*.9))}
  const draw=b.sheet((c,w,h)=>{
    const sheet=frame(c,w,h);top(c,sheet.W,0);place=view.place(c,sheet,.8)
    for(let r=0;r<N;r++)for(let q=0;q<N;q++){
      const x=((q+.5)/N*2-1)*EDGE,y=((r+.5)/N*2-1)*EDGE,d=Math.hypot(x,y),i=r*N+q
      if(d>.8){field[i]=0;continue}
      const inner=edge(Math.atan2(y,x))-d,from=Math.hypot(x-size/mm,y)
      field[i]=Math.max(0,Math.min(WET+DOME+.05,WET+DOME*inner/.085))+(inner>.05?.13*Math.sin((from-ring*.9)*34)*Math.exp(-ring*2.2)*Math.min(1,(inner-.05)*12):0)
    }
    view.liquid(c,place,field,{acid:.75,plain(c,grow){for(let i=0;i<=96;i++){const a=i/96*TAU,r=edge(a)*(.7+.3*grow);c[i?'lineTo':'moveTo'](r*Math.cos(a),r*Math.sin(a))}}},sheet.k*Math.min(2,devicePixelRatio||1))
    // The nail lies in the dish, its point towards the drop
    const [x,y]=place.to(tipAt(),0),[ex,ey]=place.to(1.16,-.2),a=Math.atan2(ey-y,ex-x),long=Math.hypot(ex-x,ey-y)
    c.save();c.translate(x,y);c.rotate(a)
    c.fillStyle='#00000045';shape(c,[[2,6],[22,2+8],[long,17],[long,8]],true);c.fill()
    const g=c.createLinearGradient(0,-6,0,6);g.addColorStop(0,'#5c6468');g.addColorStop(.3,'#d2d8da');g.addColorStop(.6,'#7b8387');g.addColorStop(1,'#33393c')
    c.fillStyle=g;shape(c,[[0,0],[20,-5],[long,-5.5],[long,5.5],[20,5]],true);c.fill();c.beginPath();c.roundRect(long-2,-12,7,24,2.5);c.fill();c.restore()
    c.save();c.strokeStyle='#fff3dcb0';c.fillStyle='#ffffff40';c.lineWidth=.8;for(const o of gas){c.globalAlpha=Math.min(1,o.life*2);c.beginPath();c.arc(x+(ex-x)*o.at+o.dx,y+(ey-y)*o.at+o.dy,o.r,0,TAU);c.fill();c.stroke()}c.restore()
    if(spark>0){const g=c.createRadialGradient(x,y,0,x,y,26);g.addColorStop(0,'#fff6d8'+Math.round(200*spark).toString(16).padStart(2,'0'));g.addColorStop(1,'#fff6d800');c.fillStyle=g;disc(c,x,y,26)}
    sheet.words(say('Iron nail','Eisennagel'),Math.min(ex+16,sheet.W-8),ey+(ex+90>sheet.W?-22:-14),{color:ink.text,align:ex+90>sheet.W?'right':'left'})
  })
  b.clock(dt=>{
    const s=dt/slow;t+=s;ring+=dt*1.6;spark=Math.max(0,spark-dt*4)
    if(pulse(state,s,turns(),limit())){hits.push(t);if(hits.length>12)hits.shift();ring=0;spark=1}
    if(Math.random()<dt*9&&gas.length<30)gas.push({at:.04+Math.random()*.4,dx:0,dy:(Math.random()-.5)*8,r:.8+Math.random()*1.7,life:1})
    for(const o of gas){o.life-=dt*.7;o.dy-=dt*7;o.r+=dt*.5}for(let i=gas.length;i--;)if(gas[i].life<=0)gas.splice(i,1)
    tell();draw()
  })
  again();tell()
}
