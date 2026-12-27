import * as T from 'three'
import {knock,ring,wake} from './sound.js'
import {say} from '../labs/bench.js'
import {black,brass,dark,drum,ease,gone,iron,letter,paper,place,steel,upright} from './tools.js'
export const motion=['Type','Schreiben'],look=[24,24,1.03]
const gold=['#d6ae52','bright'],rubber=['#1d1c1c','rubber'],PACE=.24,STEPS=30,LINE=STEPS*PACE+1.3
// The keys that go down, one after the other, as [row, place]. The others are drawn in one piece.
const signs=['ZXCVBNM,.?-'.split(''),'ASDFGHJKLM-'.split(''),'QWERTYUIOP-'.split(''),'23456789-,.'.split('')],words=[[1,4],[2,5],[1,2],[0,9],[1,4],[2,8],[1,8],[3,5],[1,7],[2,0]],moving=[...new Set(words.map(String))]
const row=n=>[.245+n*.052,.76-n*.115],shift=[0,.03,.055,.09]
// The way of the sheet over the roller
const curve=[[.9,-.14],[.93,-.158],[.97,-.164],[1.01,-.18],[1.05,-.22],[1.1,-.28],[1.2,-.36],[1.32,-.42],[1.44,-.455]]
export function draw(k,o){
  const step=t=>Math.floor((t%LINE)/PACE),back=t=>ease(t%LINE,STEPS*PACE+.15,LINE-.1)
  const carriage=t=>{if(o.using)return o.x;const s=t%LINE,n=Math.min(STEPS,step(t)),f=n<STEPS?ease(s-n*PACE,.09,.16):0;return .3-(n+f)*.02*(1-back(t))},roll=t=>o.using?-o.roll:-(Math.floor(t/LINE)+back(t))*.42
  const W=.66
  // Case of black japanned iron: the box with the types, the sloping front, the table of keys
  k.pad([0,.05,.12],[W*2+.12,.1,1.62],black,[],.035);for(const x of [-.6,.6])for(const z of [-.58,.82])upright(k,drum(-.03,.01,.05),rubber,[x,0,z],16)
  k.loft([[.1,-.62,.12],[.62,-.6,.1],[.74,-.56,.06]].map(([y,a,b])=>[[-W,y,a],[W,y,a],[W,y,b],[-W,y,b]]),black)
  for(const s of [-1,1])k.loft([s*(W-.055),s*W].map(x=>[[x,.1,.1],[x,.62,.1],[x,.5,.2],[x,.34,.42],[x,.3,.62],[x,.24,.86],[x,.1,.88]]),black)
  k.box([0,.13,.86],[W*2-.1,.1,.03],black);k.loft([[-W+.055,.4,.1],[W-.055,.4,.1]].map(([x,,z])=>[[x,.62,z],[x,.42,z+.12],[x,.4,z+.12],[x,.4,z]]),black)
  // Golden lines and flowers, as on a sewing machine
  const frame=(w,h,draw)=>{for(const s of [-1,1]){k.box([s*w/2,0,0],[.008,h,.006],gold);k.box([0,s*h/2,0],[w,.008,.006],gold)}draw?.()}
  const flower=(x,y,r,petal)=>{for(let i=0;i<6;i++){const a=i*Math.PI/3;k.ball([x+Math.cos(a)*r,y+Math.sin(a)*r,.001],[r*.62,r*.62,.006],petal,{n:10})}k.ball([x,y,.004],[r*.5,r*.5,.008],gold,{n:10})}
  const spray=(s=1)=>{flower(0,0,.034,['#b8423f','enamel']);flower(-.12*s,.035,.022,['#e3dccb','enamel']);flower(.12*s,-.03,.024,['#4f74a8','enamel']);k.tube([[-.24*s,-.03,0],[-.12*s,-.005,0],[0,-.04,0],[.12*s,.01,0],[.25*s,-.01,0]],.005,['#4e8a4f','enamel'],{n:6});for(let i=0;i<6;i++)k.ball([(-.2+i*.08)*s,(i%2?.022:-.05),.001],[.022,.009,.004],['#4e8a4f','enamel'],{turn:[0,0,i%2?.6:-.6],n:8})}
  for(const s of [-1,1])k.at([s*(W-.002),.37,-.25],[0,s*Math.PI/2,-.0],()=>frame(.58,.42,()=>spray(s)))
  k.at([0,.52,.163],[-.54,0,0],()=>{frame(1.1,.17);for(const x of [-.34,.34])k.at([x,0,0],[],()=>spray(Math.sign(x)),.8)})
  k.at([0,.37,-.618],[0,Math.PI,0],()=>frame(1.16,.42,spray))
  // Four rows of keys on levers, the board of wood below them
  const key=(r,i,own)=>{
    const [y,z]=row(r),x=-.53+i*.1+shift[r],draw=()=>{
      upright(k,[[0,0],[0,.013],[.012,.036],[.024,.039],[.03,.036],[.03,.031]],steel,[0,0,0],18);upright(k,[[.02,0],[.02,.031],[.0285,.031],[.0285,0]],['#201e1d','enamel'],[0,0,0],18);if(signs[r][i])letter(k,signs[r][i],[0,.0295,0],.034,['#efe9da','enamel'])
      k.bar([0,0,0],[0,-.055,0],.007,steel,.007,8);k.box([0,-.06,-(z-.12)/2],[.014,.02,z-.12+.02],dark)
    }
    own||r<4&&signs[r][i]?k.moves(t=>{if(o.using)return place(x,y-.032*(o.keys[r+' '+i]||0),z);if(!own)return place(x,y,z);const s=t%LINE,n=step(t),w=words[(n+Math.floor(t/LINE)*7)%words.length],f=s-n*PACE,hit=n<STEPS&&t>0&&String(w)===own;return place(x,y-(hit?.032*(ease(f,.01,.06)-ease(f,.1,.17)):0),z)},draw):k.at([x,y,z],[],draw)
  }
  for(let r=0;r<4;r++)for(let i=0;i<11;i++){const name=String([r,i]);key(r,i,moving.includes(name)?name:null)}
  k.pad([0,.215,.835],[.78,.022,.05],['#7a5130','wood'],[],.008)
  // Top plate with the round opening where the types strike from below
  k.pad([0,.75,-.25],[W*2+.02,.03,.66],black,[],.012);k.ring([0,.768,-.25],.23,.012,brass,[Math.PI/2,0,0],44);for(let i=0;i<28;i++){const a=i/28*Math.PI*2;k.bar([Math.cos(a)*.22,.77,-.25+Math.sin(a)*.22],[Math.cos(a)*.13,.735,-.25+Math.sin(a)*.13],.006,steel,.004,6)}
  for(const z of [-.5,.0]){k.bar([-W,.82,z],[W,.82,z],.012,steel,.012,12);for(const s of [-1,1]){k.box([s*(W-.03),.79,z],[.03,.07,.04],iron)}}
  // Spools of the ribbon
  for(const s of [-1,1])upright(k,[[0,0],[0,.075],[.008,.075],[.01,.05],[.045,.05],[.047,.075],[.055,.075],[.06,.02],[.08,.016],[.08,0]],brass,[s*.42,.768,-.25],28)
  k.moves(t=>place(carriage(t),0,0),()=>{
    for(const s of [-1,1]){
      const x=s*.5
      k.loft([x-.012,x+.012].map(q=>[[q,.8,-.53],[q,.8,.03],[q,.86,.03],[q,1.0,-.16],[q,1.03,-.25],[q,1.0,-.34],[q,.86,-.53]]),black)
      for(const z of [-.5,0])k.turned(drum(-.018,.018,.028),brass,{centre:[x,.835,z],n:16})
    }
    for(const z of [-.47,-.03])k.bar([-.5,.87,z],[.5,.87,z],.01,steel,.01,10);k.box([0,.92,-.045],[1,.03,.006],brass);for(let i=0;i<26;i++)k.box([-.48+i*.0384,.937,-.045],[.003,i%5?.008:.016,.007],brass)
    k.bar([.5,.96,-.25],[.62,.98,-.1],.011,steel,.011,10);k.bar([.62,.98,-.1],[.66,.9,.08],.011,steel,.011,10);k.ball([.66,.895,.085],.022,dark,{n:14})
  })
  k.moves(t=>place(carriage(t),.96,-.25,[roll(t),0,0]),()=>{
    k.turned(drum(-.46,.46,.082),rubber,{n:36});k.turned(drum(-.6,.6,.014),steel,{n:12})
    for(const s of [-1,1])k.turned([[-.02,0],[-.02,.05],...Array.from({length:7},(_,i)=>[-.016+i*.005,i%2?.05:.054]),[.02,.05],[.02,0]],dark,{centre:[s*.59,0,0],n:24})
  })
  // A sheet round the roller
  k.moves(t=>place(carriage(t),0,0),()=>{
    curve.slice(1).forEach(([y,z],i)=>{const [Y,Z]=curve[i],l=Math.hypot(y-Y,z-Z);k.at([0,(y+Y)/2,(z+Z)/2],[Math.atan2(z-Z,y-Y),0,0],()=>k.box([0,0,0],[.66,l+.004,.003],paper))})
  })
  k.moves(t=>o.using?gone():place(carriage(t),0,0),()=>{
    for(let i=0;i<4;i++){const y=1.38-i*.045,z=-.4375+i*.0165;let x=-.27;for(const w of [[.09,.05,.12,.07,.1],[.05,.13,.06,.09,.08],[.12,.04,.08,.11],[.07,.1]][i]){k.at([x+w/2,y,z],[-.27,0,0],()=>k.box([0,0,.003],[w,.011,.002],['#3c3a5a','shade']));x+=w+.018}}
  })
}
/** Typing on it: each letter strikes, the carriage moves on, the bell rings before the end of the line. */
export function use(b,m){
  const {s}=m,COLS=22,SPACE=.05,lines=['']
  Object.assign(s,{using:true,x:.27,roll:0,keys:{}})
  let typed='',goal=.27,turn=0
  // The sheet follows the way over the roller. The line that is written lies in front.
  const steps=curve.slice(1).reduce((all,p,i)=>[...all,all.at(-1)+Math.hypot(p[0]-curve[i][0],p[1]-curve[i][1])],[0]),LONG=steps.at(-1),shape=new T.PlaneGeometry(.62,LONG,1,40),spots=shape.attributes.position
  for(let i=0;i<spots.count;i++){const d=Math.max(0,spots.getY(i)+LONG/2),n=Math.min(curve.length-2,steps.findLastIndex(l=>l<=d+1e-9)),f=(d-steps[n])/(steps[n+1]-steps[n]),[y,z]=curve[n],[Y,Z]=curve[n+1],l=steps[n+1]-steps[n];spots.setY(i,y+(Y-y)*f-(Z-z)/l*.004);spots.setZ(i,z+(Z-z)*f+(Y-y)/l*.004)}
  shape.computeVertexNormals()
  const page=m.sheet(.62,LONG,1300,{shape})
  const paint=()=>{
    const {c,w,h}=page,dot=w/.62;c.fillStyle='#e9e0ca';c.fillRect(0,0,w,h);c.fillStyle='#34314f';c.textAlign='center';c.textBaseline='alphabetic';c.font=`600 ${.043*dot}px "Courier New",Courier,monospace`
    // The newest line stands on the front of the roller, the older ones have gone up.
    lines.forEach((line,i)=>{const y=h-(.085+(lines.length-1-i)*SPACE)*dot;if(y>-9)[...line].forEach((sign,n)=>c.fillText(sign,w*.06+(n+.5)*w*.88/COLS,y))})
    page.changed()
  }
  const line=()=>{lines.push('');turn+=.42;if(lines.length>14)lines.shift();knock({f:500,long:.09,loud:.5});paint()}
  const strike=sign=>{
    wake()
    for(let r=0;r<4;r++){const i=signs[r].indexOf(sign);if(i>=0){s.keys[r+' '+i]=1;break}}
    if(lines.at(-1).length>=COLS)line()
    lines[lines.length-1]+=sign
    if(sign===' ')knock({f:420,long:.05,loud:.4});else{knock({f:2600,long:.03,loud:.75});knock({f:900,long:.05,loud:.5})}
    if(lines.at(-1).length===COLS-5)ring({f:2350,long:1.1,loud:.3})
    paint()
  }
  const input=m.field(say('Type here','Hier tippen'),{max:400,only:/[a-z0-9 ,.?-]/gi},text=>{
    if(text.length<typed.length){typed=text;b.tell(say('It has no key to take a letter back. What is typed is typed.','Eine Taste zum Löschen gibt es nicht. Getippt ist getippt.'));return}
    for(const sign of text.slice(typed.length).toUpperCase())strike(sign)
    typed=text
  },()=>{wake();line()})
  b.button(say('New line','Neue Zeile'),()=>{wake();line()})
  b.button(say('New sheet','Neues Blatt'),()=>{wake();lines.splice(0,lines.length,'');turn+=2.5;typed=input.value='';paint();knock({f:600,long:.2,loud:.4})})
  // The keys of the model can be pressed too.
  signs.forEach((keys,r)=>keys.forEach((sign,i)=>{const [y,z]=row(r);m.spot([-.53+i*.1+shift[r],y+.03,z],.052,()=>strike(sign),{ring:r===1&&i===5})}))
  b.tell(say('It writes capitals only, on keys in the order QWERTY that is still used. On the real machine the types struck from below, so that the typist saw a line only some lines later.','Sie schreibt nur Großbuchstaben, auf Tasten in der Folge QWERTY, die es noch heute gibt. An der echten Maschine schlugen die Typen von unten an, eine Zeile war erst einige Zeilen später zu sehen.'))
  paint()
  return past=>{
    goal=.27-lines.at(-1).length*.0245
    s.x+=(goal-s.x)*Math.min(1,past*(goal>s.x?7:26));s.roll+=(turn-s.roll)*Math.min(1,past*9)
    for(const name in s.keys)if((s.keys[name]-=past*6)<=0)delete s.keys[name]
    m.at();page.mesh.position.x=s.x
  }
}
