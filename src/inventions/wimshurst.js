import {num,say} from '../labs/bench.js'
import {knock,steady} from './sound.js'
import {turning} from './use.js'
import {black,brass,dark,drum,gone,oak,place,upright} from './tools.js'
export const motion=['Turn the crank','Kurbel drehen'],look=[26,10,1]
const Y=1.06,R=.6,SECTORS=20,glass=['#c6e2e4','pane'],foil=['#c2c8ca','bright']
export function draw(k,o){
  k.pad([0,.06,0],[1.75,.12,.9],oak,[],.025);for(const x of [-.76,.76])for(const z of [-.36,.36])k.ball([x,.0,z],.05,black,{n:14})
  for(const z of [-.3,.3]){k.box([0,.6,z],[.11,.98,.055],dark);k.pad([0,.16,z],[.3,.1,.09],dark,[],.012)}
  k.turned(drum(-.36,.36,.02),['#b4babd','metal'],{centre:[0,Y,0],turn:[0,-Math.PI/2,0],n:16})
  // Two discs of glass with strips of foil, one against the other
  for(const s of [1,-1])k.moves(t=>place(0,Y,s*.03,[0,0,-s*t*1.6]),()=>{
    k.turned(drum(-.006,.006,R),glass,{turn:[0,-Math.PI/2,0],n:72});k.ring([0,0,0],R,.007,['#a9cdd0','lens'],[],72)
    for(let i=0;i<SECTORS;i++){const a=i/SECTORS*Math.PI*2;k.at([0,0,s*.009],[0,0,a],()=>{k.box([.44,0,0],[.2,.05,.004],foil);k.turned(drum(-.002,.002,.025),foil,{centre:[.54,0,0],turn:[0,-Math.PI/2,0],n:14});k.ball([.45,0,s*.005],.011,brass,{n:8})})}
    k.turned([[-.02,.0],[-.02,.07],[s*.1,.07],[s*.1,.0]].sort((a,b)=>a[0]-b[0]),dark,{centre:[0,0,s*.06],turn:[0,-Math.PI/2,0],n:28})
  })
  // Rods with brushes that join opposite strips, one in front and one behind
  for(const s of [1,-1])k.at([0,Y,s*.2],[0,0,s*Math.PI/4],()=>{k.bar([-.5,0,0],[.5,0,0],.011,brass,.011,10);k.turned(drum(-.03,.03,.035),brass,{turn:[0,-Math.PI/2,0],n:18});for(const e of [-1,1]){k.ball([e*.5,0,0],.02,brass,{n:12});k.tube([[e*.5,0,0],[e*.52,0,-s*.07],[e*.5,0,-s*.145]],.005,brass,{n:6,steps:5})}})
  // Combs, Leyden jars and the two balls between which the spark leaps
  for(const s of [-1,1]){
    upright(k,[[.12,.0],[.12,.115],[.42,.115],[.42,.0]],['#aeb5b8','bright'],[s*.68,0,0],36);upright(k,[[.42,.113],[.6,.113],[.63,.08],[.63,.074],[.59,.105],[.42,.105]],['#cfe6e2','lens'],[s*.68,0,0],36);upright(k,drum(.62,.65,.082),dark,[s*.68,0,0],28);upright(k,drum(.42,Y,.014),brass,[s*.68,0,0],14);k.ball([s*.68,Y,0],.05,brass,{n:24})
    for(const z of [-.09,.09]){k.tube([[s*.68,Y,0],[s*.67,Y,z*.8],[s*.62,Y,z],[s*.38,Y,z]],.01,brass,{n:8,steps:6});for(let i=0;i<7;i++)k.bar([s*(.4+i*.026),Y,z],[s*(.4+i*.026),Y,z*.62],.0028,brass,.001,5)}
    k.moves(()=>{const gap=o.using?o.gap:.2;return place(s*(.0325+gap/2),0,0)},()=>k.ball([0,Y+R+.2,0],.042,brass,{n:24}))
    k.tube([[s*.68,Y,0],[s*.72,Y+.3,0],[s*.66,Y+.62,0],[s*.5,Y+R+.18,0],[s*.38,Y+R+.2,0]],.013,brass,{n:10,steps:8});upright(k,drum(-.03,.03,.024),brass,[s*.38,Y+R+.2,0],14)
    k.moves(()=>{const gap=o.using?o.gap:.2;return place(s*(gap/2+.05),Y+R+.2,0)},()=>{k.bar([0,0,0],[s*.52,0,0],.01,brass,.01,10);k.bar([s*.52,0,0],[s*.72,0,0],.022,['#1b1a1c','enamel'],.022,14)})
  }
  for(let i=0;i<4;i++)k.moves(t=>{const lit=o.using?o.flash>.02&&o.turn%4===i:t%.8<.1&&Math.floor(t/.8)%4===i;if(!lit)return gone();const gap=o.using?o.gap:.2;return place(-gap/2,Y+R+.2,0,[i*1.6,0,0],gap/.2)},()=>{
    const p=[[0,0,0],[.035,.02,.01],[.07,-.014,-.012],[.1,.022,.006],[.14,-.012,.01],[.17,.012,-.005],[.2,0,0]];p.slice(1).forEach((q,j)=>k.bar(p[j],q,.0055,['#eef3ff','shade'],.0055,6));k.ball([.1,0,0],.07,['#a9b8ff','gem'],{n:14})
  })
  // Crank below with two pulleys; one of the two cords is crossed
  k.moves(t=>place(0,.42,0,[0,0,-t*.8]),()=>{k.turned(drum(-.36,.44,.018),['#b4babd','metal'],{turn:[0,-Math.PI/2,0],n:14});for(const z of [-.2,.2])k.turned([[z-.025,0],[z-.025,.15],[z,.135],[z+.025,.15],[z+.025,0]],dark,{turn:[0,-Math.PI/2,0],n:40});k.box([.09,0,.45],[.24,.035,.02],brass);k.turned([[.45,.012],[.47,.026],[.56,.03],[.6,.02],[.61,0]],dark,{centre:[.19,0,0],turn:[0,-Math.PI/2,0],n:18})})
  const cord=['#d8c79f','cloth'];for(const [z,x] of [[.16,1],[-.16,-1]])for(const s of [-1,1])k.bar([s*.142,.42,z+.02*Math.sign(z)],[s*x*.068,Y,z*.85],.006,cord,.006,6)
}
/** Charge grows with each turn, until the air between the balls gives way. */
export function use(b,m){
  const {s}=m,crackle=steady({f:3800,q:.8}),whirr=steady({f:500,q:.8})
  Object.assign(s,{using:true,gap:.2,flash:0,turn:0})
  // Dry air holds about three kilovolts for each millimetre; the balls are drawn at two and a half times their size
  let mm=25,charge=0,sparks=0,now=0,times=[],time=0
  const volts=b.reading(say('Voltage','Spannung')),count=b.reading(say('Sparks','Funken')),need=()=>mm*3,TOP=95
  const tell=()=>b.tell(now<.05&&!sparks?say('Turn the crank. Both discs run against each other.','Dreh die Kurbel. Beide Scheiben laufen gegeneinander.'):need()>TOP?say('The gap is too wide. The charge leaks away into the air before a spark can leap.','Die Strecke ist zu lang. Die Ladung entweicht in die Luft, bevor ein Funke springen kann.'):say('Nothing rubs here. Each charged strip of foil drives charge to and fro in the strips that run past it, so a tiny charge grows by itself. The combs collect it in two Leyden jars. A wide gap gives rare, long sparks, a narrow one many short ones.','Hier wird nichts gerieben. Jeder geladene Folienstreifen verschiebt Ladung in den Streifen, die an ihm vorbeilaufen, so wächst eine winzige Ladung von selbst. Die Kämme sammeln sie in zwei Leidener Flaschen. Weit auseinander gibt es seltene, lange Funken, nah beieinander viele kurze.'))
  const step=turning(b,m,say('Crank','Kurbel'),{max:4,step:.1,show:v=>num(v*.8/2/Math.PI*60)+say(' turns a minute',' Umdrehungen je Minute'),where:[.19,.42,.54],reach:.22},(past,speed)=>{
    if(now<.05!==speed<.05){now=speed;tell()}now=speed;time+=past
    charge=Math.min(TOP,Math.max(0,charge+past*(speed*(8+charge*.35)-charge*(speed?.02:.12))));whirr.set(speed*.025,.5+speed*.2);crackle.set(charge/TOP*.012)
    if(charge>=need()){s.flash=1;s.turn++;sparks++;const loud=Math.min(1,mm/30);knock({f:3400,long:.06+mm*.003,loud:.35+loud*.65,q:.6});knock({f:800,long:.1,loud:loud*.7});charge=0;count(num(sparks));if(sparks===1)tell()}
    volts(num(charge)+' kV');if(s.flash>.02||speed===0){s.flash*=Math.exp(-past*13);m.at()}
  })
  b.slider(say('Gap between the balls','Abstand der Kugeln'),{min:4,max:40,value:mm,show:v=>num(v)+' mm'},v=>{mm=v;s.gap=v*.008;tell();m.at()})
  count('0');b.onEnd(()=>{crackle.stop();whirr.stop()});tell();return step
}
