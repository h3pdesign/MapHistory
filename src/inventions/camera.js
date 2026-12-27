import {brass,dark,drum,ease,oak,place} from './tools.js'
export const motion=['Focus and expose','Scharf stellen und belichten'],look=[38,16,1]
const walnut=['#6d4427','wood'],inner=['#2a1c12','wood']
export function draw(k){
  // The rear box slides until the picture is sharp, then the cover of the lens swings open.
  const slide=t=>-.13*(ease(t%7,.2,1.6)-ease(t%7,5.8,6.8)),open=t=>-1.9*(ease(t%7,2.1,2.7)-ease(t%7,4.6,5.2))
  k.pad([-.1,.04,0],[2.05,.08,1.02],dark,[],.02);for(const z of [-.45,.45])k.box([-.35,.095,z],[1.3,.03,.035],walnut)
  const shell=(x0,x1,h,w,look)=>{const c=(x0+x1)/2,l=x1-x0;for(const s of [-1,1])k.box([c,.09+h/2,s*w],[l,h,.03],look);k.box([c,.09+h,0],[l,.03,w*2+.03],look);k.box([c,.105,0],[l,.03,w*2],look)}
  shell(-.2,.62,.92,.42,walnut);k.box([.62,.55,0],[.035,.95,.87],walnut)
  for(const s of [-1,1])for(const y of [.1,.99])k.box([.21,y,s*.437],[.84,.03,.012],dark)
  // Oval seal with the maker's name, that made a camera a true one
  k.ball([.2,.56,.437],[.16,.1,.012],brass,{n:32});k.ball([.2,.56,.442],[.14,.083,.012],['#efe6cf','enamel'],{n:32});for(const y of [-.035,0,.035])k.box([.2,.56+y,.455],[.16-Math.abs(y)*1.4,.008,.003],['#3a2a1a','shade'])
  k.moves(t=>place(slide(t),0,0),()=>{
    shell(-.72,.1,.86,.385,oak)
    for(const s of [-1,1]){k.box([-.735,.52,s*.36],[.05,.84,.06],oak);k.box([-.735,.52+s*.39,0],[.05,.06,.78],oak)}
    k.box([-.73,.52,0],[.012,.74,.68],['#dfe9e6','lens']);k.box([-.7,.52,0],[.006,.74,.68],['#93a5a2','lens'])
    // The mirror behind the ground glass shows the picture upright.
    k.at([-.76,.13,0],[0,0,-.78],()=>{k.box([-.33,0,0],[.68,.025,.72],oak);k.box([-.33,.015,0],[.58,.006,.62],['#cfd8da','chrome'])});for(const s of [-1,1])k.bar([-.76,.92,s*.375],[-1.21,.58,s*.375],.008,brass,.008,8)
    k.turned(drum(-.02,.03,.03),brass,{centre:[-.4,.13,.41],turn:[0,-Math.PI/2,0],n:18})
  })
  // Lens in its mount, with a stop in front
  k.turned([[.63,0],[.63,.21],[.66,.21],[.67,.17],[.7,.165],[1.02,.165],[1.03,.18],[1.1,.18],[1.1,.15],[1.04,.14],[1.04,0]],brass,{centre:[0,.54,0],n:48});k.turned([[1.03,0],[1.045,.1],[1.05,.1],[1.07,0]],['#24343c','glass'],{centre:[0,.54,0],n:36})
  k.turned([[1.09,.075],[1.09,.17],[1.115,.17],[1.115,.075]],brass,{centre:[0,.54,0],n:48});for(let i=0;i<6;i++){const a=i*Math.PI/3+.3;k.ball([.665,.54+Math.sin(a)*.19,Math.cos(a)*.19],.011,brass,{n:10})}
  k.moves(t=>place(1.125,.68,0,[open(t),0,0]),()=>{k.turned(drum(-.006,.008,.095),brass,{centre:[0,-.14,0],n:36});k.box([0,-.03,0],[.012,.12,.035],brass);k.turned(drum(-.012,.018,.02),brass,{n:16});k.ball([.012,-.24,0],.014,brass,{n:10})})
  // A silver plate in its case
  k.box([.9,.09,.36],[.34,.03,.24],dark);k.box([.9,.107,.36],[.28,.005,.19],['#cfd6d8','chrome'])
}
