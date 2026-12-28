import {num,say} from '../labs/bench.js'
import {knock,steady,wake} from './sound.js'
import {black,brass,copper,dark,drum,gone,halo,oak,place,upright} from './tools.js'
export const motion=['Let it sail','Fahren lassen'],look=[32,24,1]
const Y=.2,RING=.62
export function draw(k,o){
  // The pond, with a rim of wood
  upright(k,[[0,0],[0,1.3],[.2,1.34],[.25,1.34],[.25,1.24],[.16,1.22],[.16,0]],oak,[0,0,0],72);upright(k,drum(.15,Y,1.235),['#2c6f86','gem'],[0,0,0],72)
  const way=t=>o.using?[o.x,o.z,o.turn]:[Math.sin(t*.45)*RING,Math.cos(t*.45)*RING,t*.45],helm=t=>o.using?o.helm:-.45
  const boat=(draw,inner)=>k.moves(t=>{const [x,z,a]=way(t),base=place(x,Y+.012*Math.sin(t*2),z,[.02*Math.sin(t*1.7),a,0]);return inner?base.multiply(inner(t)):base},draw)
  boat(()=>{
    // Hull of iron, narrow at both ends, with a rounded deck
    const ring=(x,w,low,high)=>Array.from({length:18},(_,i)=>{const a=i/18*Math.PI*2,c=Math.cos(a),q=Math.sin(a);return [x,q>0?high+q*.03:high+q*(high-low)*(1-.25*c*c),c*w]})
    k.loft([ring(-.5,.012,-.0,.09),ring(-.44,.06,-.05,.085),ring(-.3,.11,-.075,.08),ring(-.05,.135,-.085,.08),ring(.2,.115,-.08,.085),ring(.38,.06,-.06,.095),ring(.47,.02,-.02,.105),ring(.5,.004,.03,.11)],['#7d8a8f','paint'],{smooth:true})
    k.box([-.12,-.09,0],[.62,.05,.02],['#5b3a24','paint'])
    // Two standards with lamps and the aerial between them
    for(const [x,look] of [[-.28,['#d8433a','gem']],[.24,['#4bb06a','gem']]]){upright(k,[[.09,.02],[.105,.02],[.11,.008],[.3,.008]],brass,[x,0,0],14);k.ball([x,.325,0],.028,look,{n:18});upright(k,drum(.295,.305,.022),brass,[x,0,0],14);upright(k,drum(.348,.358,.014),brass,[x,0,0],12)}
    upright(k,[[.1,.03],[.13,.03],[.14,.007],[.62,.005],[.63,0]],copper,[-.02,0,0],14);upright(k,drum(.62,.63,.055),copper,[-.02,0,0],24)
    k.pad([-.02,.115,0],[.2,.025,.1],dark,[],.008);k.bar([-.53,-.02,0],[-.44,-.02,0],.008,brass,.008,8)
  })
  boat(()=>{k.box([-.03,-.015,0],[.075,.13,.008],brass);k.bar([0,-.08,0],[0,.13,0],.006,brass,.006,8)},t=>place(-.555,0,0,[0,helm(t),0]))
  boat(()=>{for(let i=0;i<3;i++)k.at([0,0,0],[i*Math.PI*2/3,0,0],()=>k.box([0,.028,0],[.006,.05,.022],brass,[0,.6,0]))},t=>place(-.52,-.02,0,[(o.using?o.screw:t*14),0,0]))
  // Rings that run off behind the boat
  for(let i=0;i<5;i++)k.moves(t=>{if(o.using&&!o.speed)return gone();const age=((t*1.1+i/5)%1),[x,z,a]=way(t);return place(x-Math.cos(a)*(.55+age*.45),Y+.004,z+Math.sin(a)*(.55+age*.45),[],.4+age)},()=>k.ring([0,0,0],.09,.0035,['#d7eef2','pane'],[Math.PI/2,0,0],24))
  // The sender on the shore: a box with a lever and an aerial
  k.at([1.02,.25,.98],[0,.75,0],()=>{
    k.pad([0,.12,0],[.42,.24,.3],dark,[],.015);k.pad([0,.25,0],[.44,.02,.32],oak,[],.008);upright(k,drum(.26,.268,.1),brass,[-.04,0,.02],32);for(let i=0;i<4;i++){const a=i*Math.PI/2+.785;upright(k,drum(.268,.28,.012),i%2?black:copper,[-.04+Math.cos(a)*.08,0,.02+Math.sin(a)*.08],12)}
    upright(k,[[.26,.02],[.28,.02],[.29,.006],[.78,.004],[.79,0]],copper,[.16,0,-.1],12);k.ball([.16,.79,-.1],.018,brass,{n:12})
    k.moves(t=>place(-.04,.285,.02,[0,o.using?o.lever:-t*.6,0]),()=>{k.box([.05,0,0],[.13,.012,.02],brass);upright(k,[[0,.018],[.02,.018],[.03,.012],[.07,.02],[.09,.016],[.1,0]],black,[.1,0,0],16)})
  })
}
/** One signal after the other turns a switch in the boat by a quarter: left, straight on, right, straight on. */
export function use(b,m){
  const {s}=m,hum=steady({f:420,q:1.2,tone:62}),lamps=['#ff6a5e','#6ff09a'].map(colour=>halo('#fff',colour,colour+'44','#0000'))
  Object.assign(s,{using:true,x:0,z:RING,turn:0,helm:0,screw:0,speed:0,lever:.785})
  for(const h of lamps){h.userData.key='';h.scale.setScalar(.3);m.own(h.material.map);m.own(h.material);m.group.add(h)}
  let at=0,go=false,lit=true,lever=.785
  const helms=[0,.62,0,-.62],names=[say('straight on','geradeaus'),say('to the left','nach links'),say('straight on','geradeaus'),say('to the right','nach rechts')],rudder=b.reading(say('Rudder','Ruder')),count=b.reading(say('Signals sent','Gesendete Signale'));let sent=0
  const show=text=>{rudder(names[at]);count(num(sent));if(text)b.tell(text)}
  const signal=()=>{wake();knock({f:2100,long:.04,loud:.5});sent++;at=(at+1)%4;lever-=Math.PI/2;show(say('Every signal is the same. In the boat it lets a small switch move on by one step, and the step decides what the rudder does. In 1898 some onlookers believed that Tesla steered with his thoughts.','Jedes Signal ist gleich. Im Boot lässt es einen kleinen Schalter um einen Schritt weiterrücken, und der Schritt bestimmt, was das Ruder tut. 1898 glaubten manche Zuschauer, Tesla steuere mit seinen Gedanken.'))}
  b.button(say('Send a signal','Signal senden'),signal).classList.add('main')
  const run=()=>{wake();go=!go;motor.textContent=go?say('Stop the propeller','Schraube anhalten'):say('Start the propeller','Schraube starten')},motor=b.button(say('Start the propeller','Schraube starten'),run)
  b.button(say('Lamps','Lampen'),()=>{lit=!lit})
  m.spot([1,.58,1],.22,signal)
  b.onEnd(()=>hum.stop());show(say('Start the propeller, then steer with signals and keep the boat off the rim.','Starte die Schraube, steuere dann mit Signalen und halte das Boot vom Rand fern.'))
  return past=>{
    s.speed+=((go?.34:0)-s.speed)*Math.min(1,past*1.4);if(s.speed<.002)s.speed=0
    s.helm+=(helms[at]-s.helm)*Math.min(1,past*4);s.lever+=(lever-s.lever)*Math.min(1,past*12);s.screw+=past*s.speed*70
    s.turn+=past*s.speed*s.helm*4.4;s.x+=Math.cos(s.turn)*s.speed*past;s.z-=Math.sin(s.turn)*s.speed*past
    const far=Math.hypot(s.x,s.z),edge=.68
    if(far>edge){s.x*=edge/far;s.z*=edge/far;const out=Math.atan2(-s.z,s.x),side=Math.sin(s.turn-out)>=0?1:-1;if(Math.cos(s.turn-out)>0){s.turn+=side*past*2.2;if(s.speed>.2){s.speed*=.96}}}
    hum.set(go?.06:0,.7+s.speed*2);m.at(m.clock+past)
    for(const [i,x] of [-.28,.24].entries()){lamps[i].position.set(s.x+Math.cos(s.turn)*x,Y+.325,s.z-Math.sin(s.turn)*x);lamps[i].material.opacity=lit?.75:0}
  }
}
