import {ink,num,say} from '../labs/bench.js'

// The bench for electricity. Every part joins two holes of a board. Currents and voltages follow from Kirchhoff's rules, solved for all
// holes at once; coils and capacitors are followed in small steps of time.
const W=20,H=12.5,STEP=1/4000
const resist={wire:.002,ammeter:.002,voltmeter:1e7}
/** The inverse of a square matrix. */
export function inverse(m){
  const n=m.length,a=m.map((row,i)=>[...row,...row.map((_,j)=>+(i===j))])
  for(let i=0;i<n;i++){
    let p=i;for(let r=i+1;r<n;r++)if(Math.abs(a[r][i])>Math.abs(a[p][i]))p=r
    [a[i],a[p]]=[a[p],a[i]]
    const d=a[i][i];for(let j=0;j<2*n;j++)a[i][j]/=d
    for(let r=0;r<n;r++)if(r!==i&&a[r][i]){const f=a[r][i];for(let j=0;j<2*n;j++)a[r][j]-=f*a[i][j]}
  }
  return a.map(row=>row.slice(n))
}
/** The board as equations. step() goes on by STEP seconds; u(part) and i(part) give voltage and current from its first to its second end. */
export function solver(parts){
  const nodes=new Map,own=parts.filter(p=>p.x2!==undefined),at=(x,y)=>{const key=x+'/'+y;if(!nodes.has(key))nodes.set(key,nodes.size);return nodes.get(key)}
  const list=own.map(p=>({p,a:at(p.x,p.y),b:at(p.x2,p.y2),i:0,u:0,on:false,charge:0,flow:0})),n=nodes.size,inv={m:null}
  let volts=new Float64Array(n)
  // Each part becomes a conductance g with a source j beside it.
  const model=q=>{
    const {p}=q
    switch(p.t){
      case 'battery':return [1/p.ri,p.u/p.ri]
      case 'resistor':return [1/p.r,0]
      case 'lamp':return [1/p.r,0]
      case 'switch':return [p.on?500:1e-10,0]
      case 'capacitor':{const g=2*p.c*1e-6/STEP;return [g,-g*q.u-q.i]}
      case 'coil':{const g=STEP/2/(p.l/1000),own=1/p.rl;return [g/(1+g/own),(q.i+g*(q.u-q.i/own))/(1+g/own)]}
      case 'led':return q.on?[1/12,-1.8/12]:[1e-9,0]
      default:return [1/resist[p.t],0]
    }
  }
  function solve(){
    for(let round=0;round<12;round++){
      const own=list.map(model)
      if(!inv.m){
        const m=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?1e-9:0))
        list.forEach(({a,b},k)=>{if(a===b)return;const g=own[k][0];m[a][a]+=g;m[b][b]+=g;m[a][b]-=g;m[b][a]-=g})
        inv.m=n?inverse(m):[]
      }
      const s=new Float64Array(n)
      list.forEach(({a,b},k)=>{s[a]-=own[k][1];s[b]+=own[k][1]})
      volts=Float64Array.from(inv.m,row=>row.reduce((sum,g,j)=>sum+g*s[j],0))
      let again=false
      list.forEach((q,k)=>{q.nextU=volts[q.a]-volts[q.b];q.nextI=own[k][0]*q.nextU+own[k][1];if(q.p.t==='led'){const on=q.on?q.nextI>0:q.nextU>1.8;if(on!==q.on){q.on=on;again=true;inv.m=null}}})
      if(!again)break
    }
    for(const q of list){q.u=q.nextU;q.i=q.nextI}
  }
  const of=new Map(list.map(q=>[q.p,q]))
  return {step(){solve()},list,u:p=>of.get(p)?.u??0,i:p=>of.get(p)?.i??0,moving:list.some(({p})=>p.t==='capacitor'||p.t==='coil')}
}
const R={k:'r',name:['Resistance','Widerstand'],min:1,max:1000,step:1,unit:'Ω'}
const tools={
  battery:{name:['Battery','Batterie'],base:{u:6,ri:.5},ends:3,props:[{k:'u',name:['Voltage','Spannung'],min:.5,max:24,step:.1,unit:'V',digits:1},{k:'ri',name:['Inner resistance','Innenwiderstand'],min:.1,max:20,step:.1,unit:'Ω',digits:1}]},
  wire:{name:['Wire','Draht'],base:{},ends:3,props:[]},
  resistor:{name:['Resistor','Widerstand'],base:{r:100},ends:3,props:[R]},
  lamp:{name:['Lamp','Lampe'],base:{r:30},ends:3,props:[{...R,min:2,max:200}]},
  switch:{name:['Switch','Schalter'],base:{on:true},ends:3,props:[{k:'on',name:['Switch','Schalter'],options:[[false,['Open','Offen']],[true,['Closed','Zu']]]}]},
  ammeter:{name:['Ammeter','Strommesser'],base:{},ends:3,props:[]},
  voltmeter:{name:['Voltmeter','Spannungsmesser'],base:{},ends:3,props:[]},
  capacitor:{name:['Capacitor','Kondensator'],base:{c:4700},ends:3,props:[{k:'c',name:['Capacity','Kapazität'],min:100,max:20000,step:100,unit:'µF'}]},
  coil:{name:['Coil','Spule'],base:{l:500,rl:1},ends:3,props:[{k:'l',name:['Inductance','Induktivität'],min:10,max:5000,step:10,unit:'mH'},{k:'rl',name:['Resistance of its wire','Widerstand ihres Drahts'],min:.1,max:50,step:.1,unit:'Ω',digits:1}]},
  led:{name:['Light diode','Leuchtdiode'],base:{},ends:3,props:[]},
  compass:{name:['Compass','Kompass'],base:{},reach:()=>1.1,props:[]}
}
function draw(c,p,px,info={}){
  if(p.t==='compass'){
    const g=c.createRadialGradient(-.3,-.3,.1,0,0,1.05);g.addColorStop(0,'#fbf6e6');g.addColorStop(1,'#d9cba4');c.fillStyle=g;c.strokeStyle='#b98d3e';c.lineWidth=.14;c.beginPath();c.arc(0,0,1,0,7);c.fill();c.stroke()
    c.strokeStyle='#5a4a26';c.lineWidth=.03;for(let i=0;i<24;i++){const a=i*Math.PI/12;c.beginPath();c.moveTo(Math.cos(a)*.9,Math.sin(a)*.9);c.lineTo(Math.cos(a)*(i%6?.82:.74),Math.sin(a)*(i%6?.82:.74));c.stroke()}
    c.rotate(info.turn||0);for(const [s,fill] of [[-1,'#c4322b'],[1,'#33424c']]){c.fillStyle=fill;c.beginPath();c.moveTo(0,s*.78);c.lineTo(.15,0);c.lineTo(-.15,0);c.fill()}
    c.fillStyle='#b98d3e';c.beginPath();c.arc(0,0,.08,0,7);c.fill();return
  }
  const l=Math.hypot(p.x2-p.x,p.y2-p.y),copper=c.createLinearGradient(0,-.12,0,.12);copper.addColorStop(0,'#f2b98c');copper.addColorStop(1,'#a85f2e')
  c.translate(p.x,p.y);c.rotate(Math.atan2(p.y2-p.y,p.x2-p.x))
  const line=(x1,x2)=>{c.strokeStyle=copper;c.lineWidth=.13;c.beginPath();c.moveTo(x1,.0001);c.lineTo(x2,0);c.stroke()},mid=l/2
  const half=Math.min(mid,{battery:1.05,resistor:.95,lamp:.62,switch:.7,ammeter:.62,voltmeter:.62,capacitor:.16,coil:1,led:.45}[p.t]||0)
  if(p.t==='wire')line(0,l);else{line(0,mid-half);line(mid+half,l)}
  const back=c.getTransform()
  c.translate(mid,0)
  switch(p.t){
    case 'battery':{const g=c.createLinearGradient(0,-.48,0,.48);g.addColorStop(0,'#3f4d55');g.addColorStop(.3,'#6c7d86');g.addColorStop(1,'#1d272c');c.fillStyle=g;c.beginPath();c.roundRect(-half,-.48,half*2-.12,.96,.1);c.fill();const o=c.createLinearGradient(0,-.48,0,.48);o.addColorStop(0,'#c97b2e');o.addColorStop(.3,'#f0b064');o.addColorStop(1,'#8a4d15');c.fillStyle=o;c.beginPath();c.roundRect(half-.72,-.48,.6,.96,.1);c.fill();c.fillStyle='#cdd6d8';c.fillRect(half-.12,-.16,.12,.32);c.strokeStyle='#fff';c.lineWidth=.07;c.beginPath();c.moveTo(half-.55,0);c.lineTo(half-.25,0);c.moveTo(half-.4,-.15);c.lineTo(half-.4,.15);c.moveTo(-half+.2,0);c.lineTo(-half+.5,0);c.stroke();break}
    case 'resistor':{const g=c.createLinearGradient(0,-.34,0,.34);g.addColorStop(0,'#cdb48a');g.addColorStop(.35,'#f0dfbd');g.addColorStop(1,'#8d7650');c.fillStyle=g;c.beginPath();c.roundRect(-half,-.32,half*2,.64,.2);c.fill();const two=Number(p.r).toExponential(1),bands=[+two[0],+two[2],+two.split('e')[1]-1],colours=['#141414','#7a4320','#c8322b','#e07a24','#e8c92f','#3f8f3f','#2f5fb0','#7d4a9d','#8a8a8a','#f4f4f4'];bands.forEach((v,i)=>{c.fillStyle=v<0?'#c9a227':colours[v];c.fillRect(-half+.35+i*.34,-.32,.17,.64)});c.fillStyle='#c9a227';c.fillRect(half-.42,-.32,.14,.64);break}
    case 'lamp':{const s=Math.min(1,info.glow||0);if(s>.01){const g=c.createRadialGradient(0,0,.1,0,0,1+2.6*s);g.addColorStop(0,`rgba(255,226,150,${.75*s})`);g.addColorStop(1,'rgba(255,200,90,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,1+2.6*s,0,7);c.fill()}c.fillStyle=`rgba(${190+65*s|0},${215+20*s|0},${225-50*s|0},${.16+.5*s})`;c.strokeStyle='#dcecf0';c.lineWidth=.05;c.beginPath();c.arc(0,0,.6,0,7);c.fill();c.stroke();c.strokeStyle=s>.02?`rgb(255,${150+100*s|0},${60+140*s|0})`:'#8d989b';c.lineWidth=.06;c.beginPath();c.moveTo(-.6,0);c.lineTo(-.3,0);for(let i=0;i<=24;i++)c.lineTo(-.3+i*.025,Math.sin(i*1.05)*.16);c.lineTo(.6,0);c.stroke();break}
    case 'switch':c.fillStyle='#39474d';c.beginPath();c.roundRect(-half-.1,-.3,half*2+.2,.6,.12);c.fill();c.strokeStyle='#e8c15a';c.lineWidth=.16;c.beginPath();c.moveTo(-half+.15,0);c.lineTo(p.on?half-.1:half*.62,p.on?0:-.85);c.stroke();c.fillStyle='#f6e2a4';for(const x of [-half+.15,half-.1]){c.beginPath();c.arc(x,0,.11,0,7);c.fill()}break
    case 'ammeter':case 'voltmeter':{const v=info.value||0,full=info.full||1,a=-Math.PI/2+Math.max(-1.1,Math.min(1.1,v/full*1.1));c.save();c.rotate(-Math.atan2(p.y2-p.y,p.x2-p.x));c.fillStyle='#f4efdf';c.strokeStyle='#26343a';c.lineWidth=.12;c.beginPath();c.arc(0,0,.62,0,7);c.fill();c.stroke();c.strokeStyle='#26343a';c.lineWidth=.025;for(let i=-5;i<=5;i++){const q=-Math.PI/2+i*.22;c.beginPath();c.moveTo(Math.cos(q)*.52,Math.sin(q)*.52);c.lineTo(Math.cos(q)*.44,Math.sin(q)*.44);c.stroke()}c.strokeStyle='#c4322b';c.lineWidth=.045;c.beginPath();c.moveTo(0,.1);c.lineTo(Math.cos(a)*.47,Math.sin(a)*.47);c.stroke();c.fillStyle='#26343a';c.font=`700 .34px Inter Variable,Inter,sans-serif`;c.textAlign='center';c.fillText(p.t==='ammeter'?'A':'V',0,.42);c.restore();break}
    case 'capacitor':for(const x of [-.16,.16]){c.fillStyle='#b9c7cc';c.fillRect(x-.05,-.62,.1,1.24)}if(info.u){const s=Math.min(1,Math.abs(info.u)/12);c.globalAlpha=s*.7;c.fillStyle=info.u>0?'#ff8f5c':'#5cc8ff';c.fillRect(-.26,-.62,.06,1.24);c.fillStyle=info.u>0?'#5cc8ff':'#ff8f5c';c.fillRect(.2,-.62,.06,1.24);c.globalAlpha=1}break
    case 'coil':{c.fillStyle='#5b4a3a';c.fillRect(-half,-.14,half*2,.28);c.strokeStyle=copper;c.lineWidth=.12;for(let i=0;i<9;i++){c.beginPath();c.ellipse(-half+.12+i*(half*2-.24)/8,0,.1,.42,.12,0,7);c.stroke()}break}
    case 'led':{const s=Math.min(1,(info.i||0)/.02);if(s>.02){const g=c.createRadialGradient(0,0,.1,0,0,1.8);g.addColorStop(0,`rgba(255,90,80,${.8*s})`);g.addColorStop(1,'rgba(255,60,60,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,1.8,0,7);c.fill()}c.fillStyle=s>.02?'#ff6b5e':'#8f3b38';c.beginPath();c.moveTo(-.4,-.42);c.lineTo(-.4,.42);c.lineTo(.36,0);c.fill();c.fillStyle='#dcecf0';c.fillRect(.34,-.42,.09,.84);break}
  }
  c.setTransform(back)
  if(!info.icon&&info.label){c.fillStyle=ink.text;const a=Math.atan2(p.y2-p.y,p.x2-p.x),flat=Math.abs(Math.cos(a))>.7;c.translate(mid,0);c.rotate(-a);c.textAlign=flat?'center':'left';c.fillText(info.label,flat?0:.85,flat?-.72:4*px)}
}
const EARTH=2e-5 // horizontal strength of the Earth's field in Europe, in tesla
function simulate(state){
  const board=solver(state.parts),past={t:[],all:[]};let time=0,shift=0,over=false
  const meters=state.parts.filter(({t})=>t==='ammeter'||t==='voltmeter'),shown=new Map
  const turnOf=p=>{
    // Wires run two centimetres above the needle; a hole is one centimetre from the next. The field lies across the wire.
    let bx=0,by=-EARTH
    for(const {p:q,i} of board.list){
      const dx=q.x2-q.x,dy=q.y2-q.y,l=Math.hypot(dx,dy);if(!l||Math.abs(i)<1e-6)continue
      const ux=dx/l,uy=dy/l,along=(p.x-q.x)*ux+(p.y-q.y)*uy,side=(p.x-q.x)*uy-(p.y-q.y)*ux,r2=(side*side+4)*1e-4,reach=(v)=>v/Math.hypot(v,Math.sqrt(side*side+4))
      const B=1e-7*i/Math.sqrt(r2)*(reach(along)+reach(l-along))*(2/Math.sqrt(side*side+4))
      bx+=-uy*B*-1;by+=ux*B*-1
    }
    return Math.atan2(bx,-by)
  }
  const go=dt=>{for(let left=dt;left>STEP/2;left-=STEP)board.step()}
  board.step()
  const look=()=>{for(const p of meters){const v=p.t==='ammeter'?board.i(p):board.u(p),was=shown.get(p)?.value??v;shown.set(p,{value:was+(v-was)*.35})}over=state.parts.some(p=>p.t==='battery'&&Math.abs(board.i(p))>8)}
  look()
  const scaleFor=v=>[.01,.05,.1,.5,1,5,10,50,100].find(s=>Math.abs(v)<=s*1.001)||500
  const amount=(v,unit)=>{const a=Math.abs(v);return unit==='A'&&a<1?num(v*1000,a<.01?2:1)+' mA':num(v,a<10?2:1)+' '+unit}
  return {
    step(dt){
      time+=dt;shift+=dt
      if(board.moving)go(dt)
      look()
      if(board.moving&&meters.length&&(!past.t.length||time-past.t.at(-1)>=.0199)){past.t.push(time);past.all.push(meters.map(p=>p.t==='ammeter'?board.i(p)*1000:board.u(p)));if(past.t.length>700){past.t.shift();past.all.shift()}}
    },
    info(p){
      if(p.t==='compass')return {turn:turnOf(p)}
      const i=board.i(p),u=board.u(p),meter=shown.get(p)
      if(meter)return {value:meter.value,full:scaleFor(p.t==='ammeter'?i:u),label:amount(p.t==='ammeter'?i:u,p.t==='ammeter'?'A':'V')}
      return {i,u,glow:p.t==='lamp'?Math.sqrt(i*i*p.r/1.5):0,label:{battery:()=>num(p.u,1)+' V',resistor:()=>num(p.r)+' Ω',capacitor:()=>num(p.c)+' µF',coil:()=>num(p.l)+' mH'}[p.t]?.()}
    },
    paint(c,px,top){
      if(!top)return
      // Charges on their way. Their pace grows with the current, but not in step with it, so that small currents can be seen too.
      for(const {p,i} of board.list){
        const l=Math.hypot(p.x2-p.x,p.y2-p.y);if(Math.abs(i)<2e-5||p.t==='voltmeter')continue
        const pace=Math.sign(i)*Math.min(3.2,.5+.75*Math.log10(1+Math.abs(i)*1000)),gap=.8,at=((shift*pace)%gap+gap)%gap
        c.fillStyle='#ffe9a8';for(let s=at;s<l;s+=gap){c.beginPath();c.arc(p.x+(p.x2-p.x)*s/l,p.y+(p.y2-p.y)*s/l,.085,0,7);c.fill()}
      }
      const holes=new Map;for(const p of state.parts)if(p.x2!==undefined)for(const [x,y] of [[p.x,p.y],[p.x2,p.y2]])holes.set(x+'/'+y,[x,y,(holes.get(x+'/'+y)?.[2]||0)+1])
      for(const [x,y,n] of holes.values()){c.fillStyle=n>1?'#e8edf0':'#ff8f5c';c.beginPath();c.arc(x,y,.15,0,7);c.fill();c.fillStyle='#0b1417';c.beginPath();c.arc(x,y,.05,0,7);c.fill()}
      if(over){c.fillStyle='#ff6b5e';c.textAlign='center';c.font=`600 ${16*px}px Inter Variable,Inter,sans-serif`;c.fillText(say('Short circuit','Kurzschluss'),W/2,26*px)}
    },
    values(chosen){
      const list=[],p=state.parts[chosen],tag=tagOf
      for(const t of ['voltmeter','ammeter']){const same=meters.filter(q=>q.t===t);for(const q of same.slice(0,4)){const no=tag(q,same),a=t==='ammeter';list.push({id:t[0]+same.indexOf(q),name:[(a?'Current':'Voltage')+no,(a?'Strom':'Spannung')+no],value:a?board.i(q)*1000:board.u(q),unit:a?'mA':'V',digits:2})}}
      state.parts.filter(({t})=>t==='compass').forEach((q,i,same)=>list.push({id:'c'+i,name:['Needle turned by'+tag(q,same),'Nadel gedreht um'+tag(q,same)],value:turnOf(q)*180/Math.PI,unit:'°',digits:1}))
      if(p&&p.x2!==undefined&&!meters.includes(p)&&p.t!=='wire'){const u=board.u(p),i=board.i(p);list.push({id:'u',name:['Voltage on the chosen part','Spannung am gewählten Teil'],value:Math.abs(u),unit:'V',digits:2},{id:'i',name:['Current through it','Strom hindurch'],value:Math.abs(i)*1000,unit:'mA',digits:2},{id:'p',name:['Power','Leistung'],value:Math.abs(u*i)*1000,unit:'mW',digits:1})}
      return list
    },
    course(){return past.t.length<3?null:{t:past.t,lines:meters.slice(0,4).map((p,k)=>{const same=meters.filter(q=>q.t===p.t),no=tagOf(p,same);return {name:p.t==='ammeter'?['Current in mA'+no,'Strom in mA'+no]:['Voltage in V'+no,'Spannung in V'+no],values:past.all.map(row=>row[k])}})}},
    told(){
      if(over)return say('So much current would heat a real wire until it glows, and ruin the battery.','So viel Strom würde einen echten Draht zum Glühen bringen und die Batterie zerstören.')
      if(!state.parts.some(({t})=>t==='battery'))return say('No battery is on the board, so nothing drives the charges.','Auf dem Brett ist keine Batterie, also treibt nichts die Ladungen an.')
      return board.list.some(({p,i})=>p.t!=='voltmeter'&&Math.abs(i)>2e-5)?'':say('No current flows. The way from one end of the battery to the other has to be closed.','Es fließt kein Strom. Der Weg von einem Ende der Batterie zum anderen muss geschlossen sein.')
    }
  }
  function tagOf(q,same){return same.length>1?` (${same.indexOf(q)+1})`:''}
}
const w=(x,y,x2,y2)=>({t:'wire',x,y,x2,y2}),on=(t,x,y,x2,y2,more)=>({t,x,y,x2,y2,...more})
export default {
  id:'electricity',world:[W,H],unit:'cm',live:true,snap:1,env:[],tools,draw,simulate,
  ground(c,width,h){
    const g=c.createLinearGradient(0,0,width,h);g.addColorStop(0,'#17302f');g.addColorStop(1,'#0c1a1c');c.fillStyle=g;c.fillRect(0,0,width,h)
    c.fillStyle='#5f8a8455';for(let x=1;x<width;x++)for(let y=1;y<h;y++){c.beginPath();c.arc(x,y,.055,0,7);c.fill()}
  },
  facts:[{name:['Resistance of a wire of 1 m length and 1 mm² thickness','Widerstand eines Drahts von 1 m Länge und 1 mm²'],rows:[[['Silver','Silber'],'0.016 Ω'],[['Copper','Kupfer'],'0.017 Ω'],[['Iron','Eisen'],'0.10 Ω'],[['Constantan','Konstantan'],'0.49 Ω']].map(([name,v])=>[name,[v,v.replace('.',',')]])},
    {name:['Colour rings of resistors','Farbringe der Widerstände'],rows:[['Black','Schwarz'],['Brown','Braun'],['Red','Rot'],['Orange','Orange'],['Yellow','Gelb'],['Green','Grün'],['Blue','Blau'],['Violet','Violett'],['Grey','Grau'],['White','Weiß']].map((name,i)=>[name,String(i)])}],
  presets:[
    {id:'volta',year:'1800',who:['Volta','Volta'],name:['Volta’s pile','Voltas Säule'],
      text:['Zinc, copper and wet cloth in layers: Volta’s pile was the first source of a lasting current. Each layer adds its voltage.','Zink, Kupfer und feuchtes Tuch in Schichten: Voltas Säule war die erste Quelle für dauernden Strom. Jede Schicht trägt ihre Spannung bei.'],
      tasks:[['Three cells of 0.8 volts lie in a row. Remove one and close the gap with a wire.','Drei Zellen zu 0,8 Volt liegen hintereinander. Entferne eine und schließ die Lücke mit einem Draht.'],['Wet cloth conducts badly. Raise the inner resistance and watch the voltage when the lamp is on.','Feuchtes Tuch leitet schlecht. Erhöhe den Innenwiderstand und beobachte die Spannung bei brennender Lampe.']],
      parts:[on('battery',4,9,7,9,{u:.8,ri:2}),on('battery',7,9,10,9,{u:.8,ri:2}),on('battery',10,9,13,9,{u:.8,ri:2}),w(13,9,16,9),on('switch',16,9,16,6),on('lamp',16,6,16,3,{r:20}),w(16,3,4,3),w(4,3,4,9),w(4,9,4,11),on('voltmeter',13,11,10,11),w(4,11,10,11),w(13,11,13,9)]},
    {id:'oersted',year:'1820',who:['Ørsted','Ørsted'],name:['A current moves a compass','Ein Strom bewegt den Kompass'],entry:'1820 Ørsted links electricity and magnetism',
      text:['During a lecture Ørsted saw a compass needle move when a current ran beside it. Electricity and magnetism belong together.','Während einer Vorlesung sah Ørsted eine Kompassnadel ausschlagen, als daneben ein Strom floss. Elektrizität und Magnetismus gehören zusammen.'],
      tasks:[['Open and close the switch. Then turn the battery round.','Öffne und schließ den Schalter. Dreh dann die Batterie um.'],['Write down current and angle. Does the needle ever reach 90 degrees?','Schreib Strom und Winkel auf. Erreicht die Nadel je 90 Grad?'],['Move the compass away from the wire.','Schieb den Kompass vom Draht weg.']],
      parts:[on('battery',5,11,9,11,{u:6,ri:.5}),w(9,11,15,11),on('ammeter',15,11,15,8),on('switch',15,8,15,5),w(15,5,15,2),w(15,2,10,2),w(10,2,10,9),w(10,9,5,9),on('resistor',5,9,5,11,{r:2}),{t:'compass',x:10,y:5}]},
    {id:'ohm',year:'1827',who:['Ohm','Ohm'],name:['Ohm’s law','Das ohmsche Gesetz'],formula:'I=\\frac{U}{R}',
      text:['Georg Simon Ohm made his own wires and measured with great patience. Current grows in step with voltage, and resistance holds it back.','Georg Simon Ohm zog seine Drähte selbst und maß mit großer Geduld. Der Strom wächst im Gleichschritt mit der Spannung, der Widerstand hemmt ihn.'],
      tasks:[['Change the voltage of the battery and write down five pairs of voltage and current. What curve do they make?','Ändere die Spannung der Batterie und schreib fünf Paare von Spannung und Strom auf. Welche Kurve ergeben sie?'],['Keep the voltage and change the resistance. Now try the curve 1 ÷ x.','Lass die Spannung und ändere den Widerstand. Probier jetzt die Kurve 1 ÷ x.']],
      parts:[on('battery',5,10,9,10,{u:6,ri:.1}),w(9,10,15,10),on('ammeter',15,10,15,6),w(15,6,15,3),on('resistor',12,3,8,3,{r:100}),w(15,3,12,3),w(8,3,5,3),w(5,3,5,10),w(12,3,12,6),on('voltmeter',12,6,8,6),w(8,6,8,3)],pick:0},
    {id:'bridge',year:'1843',who:['Wheatstone','Wheatstone'],name:['Wheatstone’s bridge','Wheatstones Brücke'],formula:'\\frac{R_1}{R_2}=\\frac{R_3}{R_4}',
      text:['Four resistors and a meter between them. If it shows nothing, the ratios are equal, and an unknown resistance is known exactly, whatever the battery does.','Vier Widerstände und ein Messgerät dazwischen. Zeigt es nichts an, sind die Verhältnisse gleich, und ein unbekannter Widerstand ist genau bekannt, was die Batterie auch macht.'],
      tasks:[['Change the resistor at the top right until the meter stands at zero.','Ändere den Widerstand oben rechts, bis das Messgerät auf null steht.'],['Change the voltage of the battery. Does the zero stay?','Ändere die Spannung der Batterie. Bleibt die Null?']],
      parts:[on('resistor',5,2,10,2,{r:120}),on('resistor',10,2,15,2,{r:200}),on('resistor',5,8,10,8,{r:180}),on('resistor',10,8,15,8,{r:450}),on('voltmeter',10,2,10,8),w(5,2,5,8),w(15,2,15,8),w(5,8,5,11),w(15,8,15,11),on('battery',8,11,12,11,{u:9}),w(5,11,8,11),w(12,11,15,11)],pick:1},
    {id:'jar',year:'1745',who:['Kleist and Musschenbroek','Kleist und Musschenbroek'],name:['Storing electricity','Strom auf Vorrat'],formula:'T=RC',
      text:['The Leyden jar was the first store for charge. Today it is called a capacitor. It fills quickly at first and then ever more slowly.','Die Leidener Flasche war der erste Speicher für Ladung. Heute heißt sie Kondensator. Sie füllt sich erst schnell und dann immer langsamer.'],
      tasks:[['Watch the voltage grow. After the time R · C it has reached 63 per cent.','Sieh zu, wie die Spannung wächst. Nach der Zeit R · C hat sie 63 Prozent erreicht.'],['Open the left switch, then close the right one: the lamp lives on the store.','Öffne den linken Schalter und schließ den rechten: Die Lampe lebt vom Vorrat.']],
      parts:[on('battery',3,10,3,6,{u:9}),w(3,6,3,3),on('switch',3,3,7,3),on('resistor',7,3,11,3,{r:470}),on('capacitor',11,3,11,10,{c:4700}),w(11,10,3,10),w(11,3,14,3),on('voltmeter',14,3,14,10),w(14,10,11,10),on('switch',14,3,18,3,{on:false}),on('lamp',18,3,18,10,{r:60}),w(18,10,14,10)]},
    {id:'swing',year:'1853',who:['Kelvin','Kelvin'],name:['A current that swings','Ein Strom, der schwingt'],entry:'1886 Hertz produces radio waves',formula:'T=2π\\sqrt{LC}',
      text:['A capacitor empties through a coil, and the coil drives the current on until the capacitor is full the other way round. William Thomson, later Lord Kelvin, worked it out; Hertz made radio waves with it.','Ein Kondensator entlädt sich über eine Spule, und die Spule treibt den Strom weiter, bis der Kondensator andersherum voll ist. William Thomson, der spätere Lord Kelvin, berechnete es, Hertz machte damit Radiowellen.'],
      tasks:[['When the capacitor is full, open the left switch and close the right one.','Wenn der Kondensator voll ist, öffne den linken Schalter und schließ den rechten.'],['Read the time of one swing from the graph and compare it with the formula.','Lies die Dauer einer Schwingung aus dem Diagramm ab und vergleiche sie mit der Formel.'],['Make the coil’s wire resist more. What dies away faster?','Lass den Draht der Spule stärker hemmen. Was klingt schneller ab?']],
      parts:[on('battery',3,10,3,6,{u:9}),w(3,6,3,3),on('switch',3,3,8,3,{on:true}),on('capacitor',8,3,8,10,{c:20000}),w(8,10,3,10),on('switch',8,3,13,3,{on:false}),on('coil',13,3,13,10,{l:1000,rl:1}),on('ammeter',13,10,8,10),w(8,3,8,1),w(8,1,17,1),on('voltmeter',17,1,17,12),w(17,12,8,12),w(8,12,8,10)]},
    {id:'rows',year:'1880',who:['Edison and others','Edison und andere'],name:['Lamps in a row or side by side','Lampen in Reihe oder nebeneinander'],
      text:['Lamps in a row share the voltage, and if one fails all go out. Side by side each has the full voltage. So houses are wired side by side.','Lampen in Reihe teilen sich die Spannung, und fällt eine aus, gehen alle aus. Nebeneinander hat jede die volle Spannung. Darum sind Häuser parallel verkabelt.'],
      tasks:[['Remove one lamp from the row above, then one from the pair below.','Entferne eine Lampe aus der Reihe oben, dann eine aus dem Paar unten.'],['Which circuit takes more current? Read both meters.','Welcher Kreis braucht mehr Strom? Lies beide Messgeräte ab.']],
      parts:[on('battery',2,4,2,1,{u:9}),on('lamp',2,1,7,1),on('lamp',7,1,12,1),w(12,1,17,1),on('ammeter',17,1,17,4),w(17,4,2,4),on('battery',2,11,2,7,{u:9}),w(2,7,8,7),on('lamp',8,7,8,11),w(8,7,13,7),on('lamp',13,7,13,11),w(13,11,8,11),on('ammeter',8,11,2,11)]}
  ]
}
