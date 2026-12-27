import {black,brass,dark,drum,ease,iron,oak,place,steel,upright} from './tools.js'
import {face,steps} from './panels.js'
export const motion=['Count cards','Karten zählen'],look=[24,16,1.02]
const white=['#efeadb','shade'],ink=['#1e1b18','shade'],card=['#e3d2a4','shade'],PACE=1.4
/** Herman Hollerith's machine for the census of 1890: press for the cards on the right, forty counters behind, the sorting box beside it. */
export function draw(k){
  const TOP=.78,press=t=>{const s=t%PACE;return t>0?ease(s,.1,.35)-ease(s,.6,.9):0}
  // Desk
  k.pad([-.18,TOP-.03,.05],[1.7,.06,.84],oak,[],.015);k.box([-.18,TOP-.12,.05],[1.6,.13,.74],oak)
  for(const x of [-.94,.58])for(const z of [-.28,.38])upright(k,[[0,.028],[.05,.035],[.1,.025],[.3,.04],[.55,.028],[.6,.045],[.66,.045],[.68,0]],oak,[x,0,z],20)
  k.box([-.18,.16,-.28],[1.5,.05,.03],oak)
  // Upright case with the clocks, four rows of ten
  k.box([-.18,TOP+.47,-.24],[1.66,.94,.2],oak);k.pad([-.18,TOP+.97,-.24],[1.78,.07,.28],oak,[],.02);k.box([-.18,TOP+.02,-.22],[1.74,.05,.28],oak)
  face(k,[-.18,TOP+.47,-.138],()=>{
    k.box([0,0,0],[1.56,.012,.84],dark)
    for(let r=0;r<4;r++)for(let c=0;c<10;c++){
      const x=(c-4.5)*.153,z=(r-1.5)*.2,n=r*10+c,much=[1,.5,.22,.7,.05,.34,.12][(n*5+r)%7]
      upright(k,[[.004,0],[.004,.066],[.02,.071],[.02,.064],[.01,.062],[.01,0]],brass,[x,0,z],28);upright(k,drum(.004,.012,.061),white,[x,0,z],28)
      for(let i=0;i<20;i++){const a=i*Math.PI/10;k.box([x+Math.sin(a)*.052,.0125,z+Math.cos(a)*.052],[.0025,.002,i%5?.007:.014],ink,[0,a,0])}
      const at=t=>steps(t-.2,PACE,v=>Math.floor(v*much+n*7),ease)
      for(const [l,w,h,slow] of [[.046,.004,.016,1],[.03,.006,.0145,10]])k.moves(t=>place(x,h,z,[0,-at(t)/slow*Math.PI/10,0]),()=>{k.box([0,0,-l/2+.005],[w,.002,l],ink);upright(k,drum(-.001,.003,.006),ink,[0,0,0],10)})
    }
  })
  // Card press: a bed with cups of mercury and a box of pins on a lever
  k.at([.42,TOP,.2],[],()=>{
    k.pad([0,.035,0],[.36,.07,.3],iron,[],.01);k.box([0,.075,.01],[.29,.012,.19],black);for(let i=0;i<14;i++)for(let j=0;j<7;j++)upright(k,drum(0,.003,.005),steel,[(i-6.5)*.019,.081,(j-3)*.022+.01],6)
    k.box([0,.086,.01],[.27,.003,.17],card)
    for(const s of [-1,1])k.box([s*.16,.14,-.12],[.03,.16,.05],iron)
    k.moves(t=>place(0,.2,-.12,[-.55+.5*press(t),0,0]),()=>{
      k.pad([0,.0,.14],[.3,.06,.2],iron,[],.008);for(let i=0;i<14;i++)for(let j=0;j<5;j++)k.box([(i-6.5)*.019,-.04,.08+j*.03],[.004,.03,.004],steel)
      for(const s of [-1,1])k.bar([s*.16,0,0],[s*.16,.02,.3],.011,steel,.011,8);k.bar([-.19,.02,.3],[.19,.02,.3],.017,oak,.017,12);k.bar([-.18,0,0],[.18,0,0],.012,steel,.012,10)
    })
  })
  k.at([-.55,TOP+.004,.24],[0,.14,0],()=>{for(let i=0;i<18;i++)k.box([(i%3)*.002,i*.0036,(i%4)*.0015],[.27,.0032,.15],card)})
  // Sorting box: the lid of one compartment opens for each card.
  k.at([.98,0,.08],[],()=>{
    k.box([0,.42,0],[.52,.62,.42],oak);for(const x of [-.22,.22])for(const z of [-.17,.17])k.box([x,.06,z],[.05,.12,.05],oak);k.at([0,.74,0],[.12,0,0],()=>{
      k.box([0,0,0],[.52,.03,.44],oak)
      for(let r=0;r<2;r++)for(let c=0;c<6;c++){
        const x=(c-2.5)*.08,z=-.2+r*.2,n=r*6+c,open=t=>Math.floor(t/PACE)*5%12===n?ease(t%PACE,.35,.45)-ease(t%PACE,1.1,1.3):0
        k.box([x,.0155,z+.095],[.066,.003,.17],black)
        k.moves(t=>place(x,.02,z+.01,[-1.1*open(t),0,0]),()=>{k.box([0,.004,.086],[.07,.008,.172],brass);k.box([0,.012,.16],[.02,.01,.01],steel)})
      }
    })
  })
  k.tube([[.56,TOP+.02,.02],[.68,TOP-.1,-.05],[.72,.5,-.1],[.8,.45,-.1]],.02,['#3a2c20','cloth'],{n:10,steps:7})
}
