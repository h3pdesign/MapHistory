import {brass,copper,dark,drum,ease,gone,inductor,oak,place,post,steel,upright} from './tools.js'
export const motion=['Send three dots','Drei Punkte senden'],look=[20,17,1]
const zinc=['#9aa3a6','metal'],BEAT=3.4,dots=[.4,1.1,1.8]
export function draw(k){
  const press=t=>{const s=t%BEAT;return dots.reduce((m,a)=>Math.max(m,ease(s,a,a+.06)-ease(s,a+.32,a+.4)),0)}
  k.pad([-.62,.04,0],[1.14,.08,1],oak,[],.02);k.pad([.68,.04,0],[.9,.08,1],oak,[],.02)
  // Transmitter: the coil, large balls for the spark, the key, and a plate high up as aerial
  inductor(k,[-.66,.08,-.18],.86)
  for(const s of [-1,1]){k.bar([-.66+s*.206,.585,-.18],[-.66+s*.1,.73,-.18],.008,brass,.008,8);k.ball([-.66+s*.062,.75,-.18],.05,brass,{n:26})}
  for(let i=0;i<3;i++)k.moves(t=>press(t)>.6&&Math.floor(t*22+i)%3===0?place(-.66,.75,-.18,[i*2,0,0]):gone(),()=>{k.tube([[-.018,.006,0],[-.006,-.006,.004],[.006,.007,-.003],[.018,-.004,0]],.004,['#e8f4ff','shade'],{n:5,steps:3});if(!i)k.ball([0,0,0],.05,['#9ecbff','gem'],{n:12})})
  k.at([-.34,.08,.3],[],()=>{
    k.pad([0,.02,0],[.4,.04,.18],dark,[],.01);k.box([.03,.075,0],[.03,.07,.08],brass)
    k.moves(t=>place(.03,.105,0,[0,0,.03+.09*press(t)]),()=>{k.box([-.02,0,0],[.32,.016,.024],brass);upright(k,[[.008,.01],[.03,.01],[.035,.034],[.05,.038],[.06,.03],[.062,0]],['#17120f','enamel'],[-.155,0,0],22)});upright(k,drum(.04,.065,.014),brass,[-.125,0,0],12)
  })
  for(let i=0;i<3;i++)k.at([-1.03+i*.17,.08,.32],[],()=>{k.pad([0,.12,0],[.14,.24,.14],['#5b4636','leather'],[],.012);k.box([0,.245,0],[.13,.012,.13],['#1b1a1c','enamel']);for(const s of [-1,1])post(k,s*.035,.25,0,.55)})
  const wire=(p,look=copper)=>k.tube(p,.0065,look,{n:6,steps:7}),green=['#3f6b4e','cloth']
  const mast=(x,z)=>{upright(k,[[.08,.05],[.12,.05],[.14,.026],[1.75,.02],[1.76,0]],dark,[x,0,z],18);k.box([x,1.72,z+.04],[.5,.03,.03],dark);k.box([x,1.46,z+.055],[.44,.44,.008],zinc);for(const s of [-1,1])k.bar([x+s*.17,1.72,z+.05],[x+s*.17,1.67,z+.055],.004,copper,.004,5)}
  mast(-1.06,-.4);mast(1,-.4)
  wire([[-.867,.585,-.18],[-.95,.8,-.2],[-1.0,1.05,-.32],[-1.03,1.25,-.343]]);wire([[-.453,.585,-.18],[-.2,.5,-.25],[-.1,.12,-.3],[-.09,.02,-.4]])
  wire([[-.69,.38,.32],[-.6,.3,.38],[-.5,.17,.36],[-.42,.14,.3]],green);wire([[-1.06,.4,.32],[-1.12,.2,.12],[-1.1,.14,-.02],[-1.05,.2,-.06]],green)
  // Receiver: a small tube with filings that lets the current pass while waves arrive, a relay, and a bell whose hammer also taps the tube
  k.at([.5,.08,.16],[],()=>{for(const s of [-1,1])upright(k,[[0,.03],[.02,.03],[.03,.012],[.2,.012],[.22,.02],[.25,.02],[.26,0]],brass,[s*.17,0,0],16);k.turned([[-.13,0],[-.13,.02],[.13,.02],[.13,0]],['#d6ecee','lens'],{centre:[0,.235,0],n:22});for(const s of [-1,1])k.turned(drum(s>0?.012:-.09,s>0?.09:-.012,.015),['#d5dadc','bright'],{centre:[0,.235,0],n:18});for(let i=0;i<9;i++)k.ball([-.009+i*.0022,.224+(i%3)*.006,(i%4-1.5)*.005],.0032,['#5a5d5f','metal'],{n:6});for(const s of [-1,1])k.bar([s*.09,.235,0],[s*.17,.235,0],.004,steel,.004,6)})
  k.at([.5,.08,-.2],[],()=>{k.pad([0,.02,0],[.3,.04,.24],dark,[],.01);for(const s of [-1,1]){upright(k,drum(.04,.18,.045),['#1f4a3c','cloth'],[s*.055,0,0],24);for(const y of [.04,.18])upright(k,drum(y-.008,y+.008,.055),dark,[s*.055,0,0],24)}k.box([0,.215,0],[.2,.014,.05],steel)})
  const hit=t=>press(t)*(.5+.5*Math.sin(t*60))
  k.at([.98,.08,.1],[],()=>{
    k.box([0,.21,-.06],[.2,.42,.03],dark);k.turned([[-.05,.02],[-.02,.02],[-.02,.1],[.0,.125],[.03,.135],[.03,.128],[.002,.115],[-.012,.09],[-.012,0]],brass,{centre:[0,.3,0],turn:[0,-Math.PI/2,0],n:40});k.ball([0,.3,0],.016,steel,{n:12})
    k.box([0,.09,-.03],[.09,.06,.04],['#1f4a3c','cloth']);k.moves(t=>place(-.09,.09,.02,[0,0,.42-.34*hit(t)]),()=>{k.bar([0,0,0],[0,.17,0],.005,steel,.004,8);k.ball([0,.18,0],.02,brass,{n:14})})
  })
  wire([[.95,1.25,-.343],[.8,.9,-.2],[.4,.55,.05],[.33,.36,.16]]);wire([[.67,.34,.16],[.76,.24,.06],[.7,.14,-.1],[.62,.12,-.2]],green);wire([[.62,.12,-.24],[.75,.12,-.28],[.88,.2,-.1],[.95,.17,.06]],green);wire([[.67,.34,.18],[.8,.2,.32],[1.05,.04,.44],[1.16,.012,.5]])
}
