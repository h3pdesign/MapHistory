import {num,say} from '../labs/bench.js'
import {knock,wake} from './sound.js'
import {black,brass,drum,ease,iron,oak,place,steel,upright} from './tools.js'
import {face,lamps} from './panels.js'
export const motion=['Calculate','Rechnen'],look=[22,15,1.02]
const copper=['#a55a33','bright'],card=['#cfc7b2','enamel'],grey=['#8b8e88','enamel'],lit=['#ffd98a','shade']
/** Relays of one cabinet: coil, iron and contacts, in rows. Some of them pull in time. */
function relays(k,W,H,columns,rows,seed){
  const dx=W/columns,dz=H/rows
  for(let g=0;g<5;g++){
    const draw=()=>{for(let r=0;r<rows;r++)for(let c=0;c<columns;c++)if((r*3+c*7+seed)%11===g)k.box([(c-(columns-1)/2)*dx+dx*.2,.03,(r-(rows-1)/2)*dz],[dx*.16,.024,dz*.62],brass)}
    k.moves(t=>{const s=Math.floor(t/.19),q=Math.sin(s*(7.1+g)+g*3.3+seed)*43758.5;return place(0,t>0&&q-Math.floor(q)<.5?-.008:0,0)},draw)
  }
  for(let r=0;r<rows;r++){
    k.box([0,.004,(r-(rows-1)/2)*dz+dz*.44],[W,.012,dz*.07],iron)
    for(let c=0;c<columns;c++){const x=(c-(columns-1)/2)*dx,z=(r-(rows-1)/2)*dz;k.box([x-dx*.14,.018,z],[dx*.42,.036,dz*.6],(r+c*3)%5?copper:card);if((r*3+c*7+seed)%11>4)k.box([x+dx*.2,.03,z],[dx*.16,.024,dz*.62],brass)}
  }
}
function cabinet(k,x,z,W,H,turn,seed,columns,rows){
  k.at([x,0,z],[0,turn,0],()=>{
    k.box([0,H/2+.05,-.06],[W+.08,H+.1,.05],oak);for(const s of [-1,1])k.box([s*(W/2+.02),H/2+.05,0],[.04,H+.1,.17],oak);for(const y of [.03,H+.08])k.box([0,y,0],[W+.08,.05,.17],oak)
    face(k,[0,H/2+.055,-.03],()=>relays(k,W-.04,H-.02,columns,rows,seed))
  })
}
export function draw(k,o){
  // Two cabinets of the memory on the left, the calculating unit on the right
  cabinet(k,-.72,-.3,.5,1.15,.12,1,16,30);cabinet(k,-.17,-.35,.5,1.15,0,4,16,30);cabinet(k,.55,-.32,.74,1.15,-.1,8,22,26)
  k.tube([[-.42,1.2,-.4],[-.3,1.27,-.42],[.1,1.27,-.44],[.25,1.2,-.42]],.03,['#4a3b2c','cloth'],{n:10,steps:7})
  // Desk with keys for numbers, lamps for the result and the reader of the punched film
  k.at([-.05,0,.38],[],()=>{
    k.box([0,.36,0],[.86,.04,.36],oak);for(const x of [-.39,.39]){k.box([x,.17,0],[.04,.34,.32],oak)}
    k.box([.06,.5,-.12],[.62,.24,.1],grey)
    face(k,[.06,.5,-.069],()=>{
      const spots=[];for(let r=0;r<4;r++)for(let c=0;c<14;c++)spots.push([(c-6.5)*.04,.002,(r-1.5)*.05])
      for(const p of spots)upright(k,[[-.002,.0135],[.004,.0135],[.004,.0105],[0,.0105],[0,0]],black,p,12);lamps(k,spots,.0095,lit,{groups:7,pace:.38,share:.35,off:()=>o.using})
    })
    for(let r=0;r<4;r++)for(let c=0;c<10;c++){upright(k,drum(0,.022,.011),black,[-.12+c*.032,.38,.02+r*.034],10);upright(k,drum(.022,.025,.0085),['#e9e3d2','enamel'],[-.12+c*.032,.38,.02+r*.034],10)}
    for(let c=0;c<17;c++)upright(k,drum(0,.016,.008),['#8c2f22','enamel'],[-.14+c*.024,.38,.158],8)
    // Film with holes, eight in a row
    k.box([-.33,.47,.0],[.12,.18,.12],iron)
    const film=['#1d1a17','lacquer'],reel=(x,y,s)=>k.moves(t=>place(x,y,.075,[0,0,-t*s]),()=>{k.turned(drum(-.012,.012,.055),film,{turn:[0,-Math.PI/2,0],n:28});for(const e of [-.015,.015])k.ring([0,0,e],.058,.003,steel,[],28);for(let i=0;i<3;i++){const a=i*2.094;k.bar([0,0,.016],[Math.cos(a)*.055,Math.sin(a)*.055,.016],.004,steel,.004,6)}})
    reel(-.33,.63,1.1);k.bar([-.33,.55,.0],[-.33,.63,.06],.008,steel,.008,8);k.box([-.33,.49,.066],[.04,.2,.003],film)
    for(let i=0;i<9;i++)k.moves(t=>place(-.33,.585-((t*.045+i*.021)%.19),.0685),()=>{for(let h=0;h<8;h++)if((i*5+h*3)%4<2)k.box([(h-3.5)*.0046,0,0],[.003,.003,.001],['#e9e3d2','shade'])})
    k.box([-.33,.4,.068],[.06,.03,.02],steel)
  })
  // The motor with the drum that gives the beat
  k.at([.62,.0,.36],[0,.3,0],()=>{k.box([0,.06,0],[.36,.1,.2],oak);k.turned(drum(-.15,-.02,.06),black,{centre:[0,.18,0],n:24});k.moves(t=>place(.08,.18,0,[t*6,0,0]),()=>{k.turned(drum(-.08,.08,.04),['#6d4a2c','enamel'],{n:24});for(let i=0;i<8;i++)k.box([-.07+i*.02,Math.cos(i*.8)*.04,Math.sin(i*.8)*.04],[.012,.012,.02],brass,[i*.8,0,0])});k.bar([-.02,.18,0],[.18,.18,0],.009,steel,.009,8);k.box([.165,.13,0],[.02,.12,.05],steel)})
}
/** A number as the Z3 held it: 14 places after the point in zeros and ones, and the power of two beside it. */
export const held=x=>{if(!x)return {value:0,power:0,bits:0};const power=Math.floor(Math.log2(Math.abs(x))),bits=Math.trunc(Math.abs(x)/2**power*2**14);return {value:Math.sign(x)*bits*2**(power-14),power,bits}}
/** Two numbers are set, the relays clatter, and the answer stands in lamps. Or a film with holes gives the orders one after the other. */
export function use(b,m){
  m.s.using=true
  const signs={add:'+',take:'−',times:'×',by:':'},act={add:(p,q)=>p+q,take:(p,q)=>p-q,times:(p,q)=>p*q,by:(p,q)=>p/q},long={add:.8,take:.8,times:3,by:3,root:3}
  let x=12.5,y=7.25,how='times',queue=[],now=null,left=0,answer=0,tick=0,film=false
  const shown=b.reading(say('Result','Ergebnis')),bits=b.reading(say('In zeros and ones','In Nullen und Einsen')),busy=b.reading(say('Relays','Relais'))
  // Lamps: first number, second number, result, and the powers of two
  const board=m.lights([.01,.5,.337],[.62,.24],900),f=v=>{const q=+v.toPrecision(5);return num(q,(String(q).split('.')[1]||'').length)}
  const lamp=(row,n,wide,colour='#ffd98a')=>{for(let i=0;i<14;i++)if(n>>(13-i)&1)board.dot((i-6.5)*.04,(row-1.5)*.05,.0095,colour)}
  const lamps=()=>{board.clear();const p=held(x),q=held(y),r=held(answer);lamp(0,p.bits&16383);lamp(1,q.bits&16383);if(answer!==null){lamp(2,r.bits&16383,0,'#ffb35c');lamp(3,(r.power&127)<<7)}board.changed()}
  const show=()=>{shown(answer===null?'…':f(answer));bits(answer===null?'…':(answer<0?'−':'')+(answer?'1,':'0,').replace(',',say('.',','))+(held(answer).bits&16383).toString(2).padStart(14,'0')+' · 2^'+held(answer).power);lamps()}
  const about=()=>b.tell(say('Zuse’s machine reckoned in zeros and ones with about 2,000 telephone relays. An addition took 0.8 seconds, a multiplication 3. The lamps show both numbers, the result and its power of two.','Zuses Maschine rechnete in Nullen und Einsen mit rund 2.000 Telefonrelais. Eine Addition dauerte 0,8 Sekunden, eine Multiplikation 3. Die Lampen zeigen beide Zahlen, das Ergebnis und seine Zweierpotenz.'))
  const run=(list,strip)=>{wake();queue=list;film=strip;now=null;left=0;answer=null;if(!strip)about();show()}
  const single=()=>run([[how,()=>act[how](held(x).value,held(y).value)]],false)
  const tape=()=>{
    const store=[],p=held(x).value,q=held(y).value
    run([['times',()=>store[0]=held(p*p).value,`${f(x)} × ${f(x)}`],['times',()=>store[1]=held(q*q).value,`${f(y)} × ${f(y)}`],['add',()=>store[2]=held(store[0]+store[1]).value,say('add the two','beide addieren')],['root',()=>Math.sqrt(store[2]),say('square root','Quadratwurzel')]],true)
  }
  const one=b.slider(say('First number','Erste Zahl'),{min:0,max:99,step:.25,value:x,show:v=>f(v)},v=>{x=v;lamps()}),two=b.slider(say('Second number','Zweite Zahl'),{min:.25,max:99,step:.25,value:y,show:v=>f(v)},v=>{y=v;lamps()})
  b.choice(say('Kind of sum','Rechenart'),Object.entries(signs),how,id=>{how=id})
  b.button(say('Calculate','Rechnen'),single).classList.add('main')
  b.button(say('Let the film run','Film ablaufen lassen'),tape)
  m.spot([-.02,.44,.5],.16,single);m.spot([-.38,.6,.46],.13,tape);answer=act.times(x,y);show();about()
  return past=>{
    if(!now){now=queue.shift();if(!now){busy(say('at rest','in Ruhe'));return}left=long[now[0]];if(film)b.tell(say(`Order ${4-queue.length} of 4 on the film: ${now[2]}. The program works out the long side of a right-angled triangle. Zuse punched it into old cinema film, eight holes in a row.`,`Befehl ${4-queue.length} von 4 auf dem Film: ${now[2]}. Das Programm berechnet die lange Seite eines rechtwinkligen Dreiecks. Zuse stanzte es in alten Kinofilm, acht Löcher in einer Reihe.`))}
    left-=past;busy(num(Math.max(0,left),1)+say(' s left',' s noch'));m.at(m.clock+past)
    if((tick-=past)<0){tick=.05+Math.random()*.06;knock({f:1500+Math.random()*1700,long:.022,loud:.35+Math.random()*.25,q:2.5})}
    if(left<=0){answer=held(now[1]()).value;now=null;show()}
  }
}
