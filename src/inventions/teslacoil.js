import {num,say} from '../labs/bench.js'
import {swings} from '../labs/swings.js'
import {steady,wake} from './sound.js'
import {black,bolt,brass,copper,dark,drum,gone,halo,oak,place,upright} from './tools.js'
export const motion=['Let it flash','Blitzen lassen'],look=[24,10,1]
const TOP=1.62,BOLTS=9
export function draw(k,o){
  const on=t=>o.using?o.on:1,beat=t=>Math.floor(t*17)
  k.pad([0,.05,0],[2,.1,1.3],oak,[],.025);for(const x of [-.9,.9])for(const z of [-.55,.55])k.ball([x,.0,z],.045,dark,{n:14})
  // Second coil: many turns of thin wire on a tube
  upright(k,drum(.1,.17,.24),dark,[.25,0,0],40);upright(k,[[.17,0],[.17,.17],...Array.from({length:66},(_,i)=>[.19+i*.0185,i%2?.168:.175]),[1.4,.17],[1.4,0]],copper,[.25,0,0],44);upright(k,drum(1.4,1.44,.19),dark,[.25,0,0],40);upright(k,drum(1.44,TOP,.03),brass,[.25,0,0],18)
  k.ring([.25,TOP,0],.27,.1,['#c9d0d3','bright'],[Math.PI/2,0,0],56);upright(k,drum(TOP-.012,TOP+.012,.25),['#aab2b6','bright'],[.25,0,0],44)
  // First coil: a flat spiral of thick copper on six blocks
  for(let i=0;i<6;i++){const a=i*Math.PI/3+.3;k.box([.25+Math.cos(a)*.43,.18,Math.sin(a)*.43],[.34,.16,.03],black,[0,-a,0])}
  k.tube(Array.from({length:97},(_,i)=>{const a=i/16*Math.PI,r=.3+i/96*.28;return [.25+Math.cos(a)*r,.275,Math.sin(a)*r]}),.014,copper,{n:9,steps:2,across:[0,1,0]})
  // Leyden jars as condenser, and the gap where the spark closes the first circuit
  for(const z of [-.33,-.12]){upright(k,drum(.1,.36,.092),['#b4babc','bright'],[-.78,0,z],30);upright(k,[[.36,.09],[.45,.09],[.47,.06],[.47,.055],[.44,.082],[.36,.082]],['#cfe6e2','lens'],[-.78,0,z],30);upright(k,drum(.36,.55,.01),brass,[-.78,0,z],10);k.ball([-.78,.56,z],.026,brass,{n:16})}
  k.bar([-.78,.56,-.33],[-.78,.56,-.12],.008,brass,.008,8)
  for(const s of [-1,1]){upright(k,[[.1,.05],[.13,.05],[.14,.02],[.36,.02],[.38,0]],black,[-.66+s*.14,0,.34],18);k.bar([-.66+s*.18,.39,.34],[-.66+s*.05,.39,.34],.012,brass,.012,10);k.ball([-.66+s*.045,.39,.34],.034,brass,{n:20});k.ball([-.66+s*.2,.39,.34],.022,black,{n:14})}
  const wire=p=>k.tube(p,.009,copper,{n:7,steps:7})
  wire([[-.78,.56,-.12],[-.84,.6,.08],[-.86,.5,.3],[-.8,.39,.34]]);wire([[-.52,.39,.34],[-.42,.42,.3],[-.36,.36,.1],[-.33,.275,0]]);wire([[-.78,.12,-.42],[-.5,.13,-.5],[-.2,.16,-.35],[-.05,.27,-.02]])
  for(let i=0;i<3;i++)k.moves(t=>on(t)&&Math.floor(t*26)%3===i?place(-.695,.39,.34,[i*2,0,0]):gone(),()=>{k.tube([[0,.004,0],[.02,-.008,.006],[.045,.009,-.006],[.07,0,0]],.006,['#e8f4ff','shade'],{n:5,steps:3});if(!i)k.ball([.035,0,0],.06,['#a9b8ff','gem'],{n:12})})
  // Flashes, three at a time
  for(let i=0;i<BOLTS;i++)k.moves(t=>{const b=beat(t),far=o.using?o.long:1;if(!on(t)||far<.12||(b*5+i*7)%BOLTS>=3||t*17%1>.7)return gone();const a=(i*2.4+b*1.7)%6.283,up=.25+.8*((i*.37+b*.29)%1);return place(.25+Math.cos(a)*.35,TOP+.04,-Math.sin(a)*.35,[0,a,up],far*.95)},()=>bolt(k,.62,i+3))
  // A glass tube with thin gas on a stand that can be moved
  k.moves(()=>place(o.using?o.lamp:.92,0,.28),()=>{upright(k,[[.1,.08],[.12,.08],[.14,.016],[.72,.016],[.73,0]],dark,[0,0,0],20);k.bar([0,.7,0],[0,.98,0],.012,brass,.012,8);k.turned(drum(-.2,.2,.032),['#e4f1f4','lens'],{centre:[0,1.0,0],turn:[0,0,Math.PI/2],n:22});for(const s of [-1,1])upright(k,drum(1+s*.2-.02,1+s*.2+.02,.035),brass,[0,0,0],20)})
}
/** Charged, tuned and fired. The voltages are those of the two swinging circuits, see src/labs/swings.js. */
export function use(b,m){
  const {s}=m,buzz=steady({f:2400,q:.4}),hum=steady({f:240,q:1,tone:100}),glow=halo('#fff','#cfe8ff','#7fb4ff55','#0000'),crown=halo('#b9c2ff88','#8f9cff55','#6a78ff22','#0000')
  Object.assign(s,{using:true,on:0,long:0,lamp:.92})
  for(const h of [glow,crown]){h.userData.key='';m.own(h.material.map);m.own(h.material);m.group.add(h)}
  crown.position.set(.25,TOP,0);crown.scale.setScalar(2.3)
  let c1=27,peak=0
  const volts=b.reading(say('Voltage on top','Spannung oben')),tube=b.reading(say('Glass tube','Glasröhre')),bright=()=>Math.min(1,Math.max(0,peak/330*(1.25-(s.lamp-.75)*1.9)))
  const show=()=>{
    const {peak:p,f1,f2}=swings(c1,30);peak=p;s.long=Math.max(0,(peak-120)/200);volts(s.on?num(peak)+' kV':'0 kV');tube(!s.on?'—':bright()>.12?say('glows without a wire','leuchtet ohne Draht'):say('dark','dunkel'))
    b.tell(!s.on?say('Switch on. A spark in the gap closes the first circuit many times a second.','Schalte ein. Ein Funke in der Strecke schließt den ersten Kreis viele Male in der Sekunde.'):Math.abs(f1/f2-1)<.04?say('Both circuits swing in step, and long flashes leap from the ring. In his lectures Tesla held glowing tubes in his hand.','Beide Kreise schwingen im Takt, und lange Blitze springen vom Ring. Bei seinen Vorträgen hielt Tesla leuchtende Röhren in der Hand.'):say(`The first circuit swings ${num(f1)} thousand times a second, the second ${num(f2)} thousand times. Tune them to each other.`,`Der erste Kreis schwingt ${num(f1)}-tausendmal in der Sekunde, der zweite ${num(f2)}-tausendmal. Stimme sie aufeinander ab.`))
    m.at()
  }
  const flip=()=>{wake();s.on=s.on?0:1;key.textContent=s.on?say('Switch off','Ausschalten'):say('Switch on','Einschalten');show()}
  const key=b.button(say('Switch on','Einschalten'),flip);key.classList.add('main')
  b.slider(say('Tune the first circuit','Ersten Kreis abstimmen'),{min:18,max:58,step:.5,value:c1,show:v=>num(v,1)+' nF'},v=>{c1=v;show()})
  b.slider(say('Move the glass tube','Glasröhre verschieben'),{min:.72,max:1.3,step:.01,value:s.lamp,show:v=>num((v-.25)*100)+' cm'},v=>{s.lamp=v;show()})
  m.spot([-.66,.39,.34],.16,flip)
  b.onEnd(()=>{buzz.stop();hum.stop()});show()
  return past=>{
    const jump=b.calm?1:.75+Math.random()*.25,on=s.on
    buzz.set(on?.05+.2*Math.min(1,s.long):0,.8+Math.random()*.4);hum.set(on?.05:0)
    glow.position.set(s.lamp,1,.28);glow.scale.set(.35,.75,1);glow.material.opacity=on*bright()*jump;crown.material.opacity=on*Math.min(1,s.long)*.8*jump
    if(on)m.at(m.clock+past*(b.calm?.2:1))
  }
}
