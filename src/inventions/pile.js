import * as T from 'three'
import {num,say} from '../labs/bench.js'
import {knock,steady,wake} from './sound.js'
import {brass,copper,drum,glass,oak,gone,place,upright} from './tools.js'
export const look=[24,14,1]
const silver=['#d9dcdd','bright'],zinc=['#7c868c','metal'],board=['#a88d63','cloth']
export function draw(k,o){
  const share=()=>o.using?o.pairs/20:1
  k.pad([0,.045,0],[1.75,.09,.8],['#6b4527','wood'],[],.03)
  upright(k,[[.09,0],[.09,.34],[.13,.36],[.17,.34],[.18,.3],[.2,.28],[.2,0]],oak,[0,0,0],44)
  // Pairs of silver and zinc, wet pasteboard between them
  const step=.0635,n=20
  for(let i=0;i<n;i++){
    const y=.2+i*step,wobble=[Math.sin(i*2.3)*.006,0,Math.cos(i*1.7)*.006]
    upright(k,[[0,0],[0,.193],[.004,.2],[.016,.2],[.02,.193],[.02,0]],silver,[wobble[0],y,wobble[2]],40)
    upright(k,[[0,0],[0,.196],[.004,.203],[.02,.203],[.024,.196],[.024,0]],zinc,[wobble[2],y+.02,wobble[0]],40)
    if(i<n-1)upright(k,drum(0,step-.044,.186),board,[wobble[0],y+.044,-wobble[2]],32)
  }
  const top=.2+n*step-.02
  upright(k,[[0,0],[0,.28],[.02,.3],[.06,.3],[.08,.28],[.1,.12],[.14,.05],[.19,.06],[.22,.04],[.23,0]],oak,[0,top+.005,0],44)
  for(const a of [.5,2.6,4.7])k.bar([Math.cos(a)*.243,.18,Math.sin(a)*.243],[Math.cos(a)*.243,top+.05,Math.sin(a)*.243],.017,glass,.017,14)
  // From both ends a wire leads into a cup of salt water.
  // The wire on the right can be led to any pair. It keeps its end in the cup.
  const lift=()=>new T.Matrix4().makeTranslation(0,.18*(1-share()),0).scale(new T.Vector3(1,share(),1))
  for(const s of [-1,1]){
    k.at([s*.62,.09,.06],[],()=>{
      upright(k,[[0,0],[0,.13],[.02,.14],[.24,.17],[.26,.175],[.26,.16],[.24,.155],[.03,.125],[.03,0]],glass,[0,0,0],36)
      upright(k,drum(.035,.17,.138),['#a9cdd0','lens'],[0,0,0],32)
    })
    const end=[s*.6,.18,.07]
    const lead=draw=>s<0?draw():k.moves(lift,draw)
    lead(()=>k.tube(s<0?[[-.19,.215,0],[-.3,.23,.02],[-.4,.36,.05],[-.52,.44,.07],[-.59,.36,.07],end]:[[.19,top-.012,0],[.34,top+.02,.01],[.5,top-.2,.03],[.6,.9,.05],[.62,.5,.07],end],.0115,copper,{n:8,steps:8}))
    lead(()=>k.box([s*.2,s<0?.215:top-.012,0],[.05,.016,.05],brass))
  }
  // Bubbles rise at both ends of the wire, twice as many on one side: hydrogen there, oxygen here.
  for(let i=0;i<24;i++)k.moves(t=>{
    if(!o.using||!o.flow)return gone()
    const side=i%3?-1:1,f=(t*(.5+(i%5)*.06)+i*.37)%1
    return i/24>o.flow?gone():place(side*.61+Math.sin(i*4.1)*.05,.16+f*.095,.07+Math.cos(i*2.7)*.05,[],.5+f*.7)
  },()=>k.ball([0,0,0],.0085,['#ffffff','lens'],{n:8}))
}
/** The wire goes to the second, the tenth, the twentieth pair: each adds the same tension. */
export function use(b,m){
  const {s}=m,VOLT=.8,buzz=steady({f:3800,q:2})
  Object.assign(s,{using:true,pairs:20,flow:0})
  let closed=true
  const tension=b.reading(say('Tension, about','Spannung, etwa')),pairs=b.reading(say('Pairs of discs','Scheibenpaare'))
  const show=()=>{
    const v=s.pairs*VOLT;tension(num(v,1)+' V');pairs(String(s.pairs));s.flow=closed?Math.max(0,Math.min(1,(v-1.6)/14)):0
    b.tell(!closed?say('The circuit is open. The tension is there, but nothing flows.','Der Stromkreis ist offen. Die Spannung ist da, aber es fließt nichts.'):v<2?say('Too little to split water. A wet tongue at the wires would feel a prickle.','Zu wenig, um Wasser zu zerlegen. Eine nasse Zunge am Draht spürte ein Prickeln.'):v<10?say('Bubbles rise: the current takes water apart into hydrogen and oxygen. Nicholson and Carlisle saw this a few weeks after Volta’s letter.','Bläschen steigen auf: Der Strom zerlegt Wasser in Wasserstoff und Sauerstoff. Nicholson und Carlisle sahen das wenige Wochen nach Voltas Brief.'):say('With so many pairs Volta felt a blow in his fingers when he put a hand into each cup.','Bei so vielen Paaren spürte Volta einen Schlag in den Fingern, wenn er in jeden Becher eine Hand tauchte.'))
  }
  b.slider(say('Lead the wire to pair','Draht an Paar'),{min:1,max:20,value:20},v=>{s.pairs=v;wake();knock({f:2900,long:.03,loud:.35});show();m.at()})
  const key=b.button(say('Lift the wire out','Draht herausheben'),()=>{wake();closed=!closed;key.textContent=closed?say('Lift the wire out','Draht herausheben'):say('Dip the wire in','Draht eintauchen');knock({f:4300,long:.06,loud:.5});show()})
  m.spot(()=>[.22,.18+1.29*s.pairs/20-.02,.05],.13,()=>key.click())
  b.onEnd(()=>buzz.stop());show()
  return past=>{buzz.set(s.flow*.02,1);if(s.flow)m.at(m.clock+past)}
}
