import {brass,copper,drum,iron,steel,upright} from './tools.js'
export const look=[26,14,1.02]
const plastic=['#e8e2cf','lens'],gold=['#e2b44a','bright'],germanium=['#7c8287','metal'],base=['#8f8a80','metal']
/** The first transistor, with its wedge of plastic drawn about thirty times as large as it was. The stand around it is simplified. */
export function draw(k){
  k.pad([0,.05,0],[1.5,.1,.9],['#c9c2b0','enamel'],[],.03);k.pad([0,.13,0],[.8,.07,.5],base,[],.015)
  // The crystal of germanium on its metal plate
  k.loft([[[-.27,.165,-.13],[.25,.165,-.15],[.29,.165,.12],[-.23,.165,.16]],[[-.25,.265,-.11],[.23,.265,-.13],[.26,.265,.1],[-.21,.265,.14]]],germanium);k.box([0,.168,0],[.7,.012,.4],copper)
  // A wedge of plastic stands on its point. Gold foil runs down both sides and is slit at the point.
  const T=1.2,B=.27,H=.5,z=.05
  k.loft([-z,z].map(d=>[[-H,T,d],[H,T,d],[.012,B,d],[-.012,B,d]]),plastic)
  for(const s of [-1,1]){
    k.loft([-z*.8,z*.8].map(d=>[[s*(H+.004),T+.004,d],[s*(H+.016),T+.004,d],[s*.022,B-.004,d],[s*.012,B-.004,d]]),gold)
    k.pad([s*(H-.1),T+.012,0],[.22,.016,.082],gold,[],.004);upright(k,[[0,.026],[.03,.026],[.05,.014],[.06,0]],['#c8ccd0','metal'],[s*(H-.1),T+.018,0],16)
    k.tube([[s*(H-.1),T+.05,0],[s*(H+.02),T+.2,.02],[s*(H+.16),T+.02,.05],[s*.68,.6,.12],[s*.66,.22,.2]],.011,copper,{n:8,steps:8})
    upright(k,[[0,.045],[.07,.045],[.08,.025],[.13,.025],[.14,.036],[.17,.036],[.18,0]],brass,[s*.66,.1,.2],18)
  }
  // The spring presses the wedge onto the crystal.
  const coil=[];for(let i=0;i<=120;i++){const a=i/120*2*Math.PI*6;coil.push([Math.cos(a)*.075,T+.03+i/120*.34,Math.sin(a)*.075])}
  k.tube(coil,.011,steel,{n:7,steps:1})
  k.box([0,T+.4,-.16],[.16,.05,.52],base);k.box([0,.72,-.4],[.16,1.24,.05],base);upright(k,[[0,.03],[.12,.03],[.13,.07],[.2,.07],[.21,0]],brass,[0,T+.4,0],22);k.pad([0,.12,-.4],[.36,.05,.16],iron,[],.01)
  k.tube([[-.3,.172,.14],[-.42,.24,.26],[-.3,.14,.36],[0,.12,.4]],.011,copper,{n:8,steps:7});upright(k,[[0,.045],[.05,.045],[.06,.025],[.1,.025],[.11,0]],brass,[0,.1,.4],16)
}
