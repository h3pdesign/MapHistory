import {brass,dark,drum,ease,gone,iron,oak,pale,place,steel,upright} from './tools.js'
export const motion=['Print a sheet','Einen Bogen drucken'],look=[33,17,1.02]
const lead=['#7d8286','metal'],skin=['#dccba4','leather'],sheet=['#ede4cd','shade'],ink=['#2a241f','shade'],LAST=9
export function draw(k){
  // One sheet takes nine seconds: close the frames, slide in, pull the bar, slide out, open.
  const time=t=>t%LAST,hold=(t,a,b,c,d)=>ease(time(t),a,b)-ease(time(t),c,d)
  const slide=t=>-.8+.8*hold(t,2.2,3.1,4.9,5.8),pull=t=>hold(t,3.2,3.8,4.1,4.7),down=t=>pull(t)*.05,lid=t=>2-1.995*hold(t,1.5,2.2,5.9,6.6),leaf=t=>2.7-2.695*hold(t,.8,1.5,6.6,7.3)
  // Cheeks, cap, head and winter, all of heavy oak
  for(const s of [-1,1]){
    const z=s*.5
    k.pad([0,1.04,z],[.2,1.96,.15],oak,[],.012);k.pad([-.02,.06,z],[1,.12,.19],oak,[],.015)
    for(const x of [-1,1])k.bar([x*.43,.1,z],[x*.08,.62,z],.042,oak,.042,4)
    for(const y of [.6,1.24,1.62])for(const x of [-.05,.05])k.turned(drum(.075,.1,.018),pale,{centre:[x,y,s*.5-(s<0?.18:0)],turn:[0,-Math.PI/2,0],n:10})
  }
  k.pad([0,2.05,0],[.32,.15,1.36],oak,[],.02);k.pad([0,2.14,0],[.38,.04,1.44],dark,[],.012);k.pad([0,1.64,0],[.24,.28,.88],oak,[],.012);k.pad([0,.58,0],[.24,.2,.88],oak,[],.012)
  k.box([0,1.24,0],[.2,.07,.86],oak);k.pad([0,.14,0],[.12,.1,.9],oak,[],.01)
  // The hose keeps the platen from turning with the screw.
  k.moves(t=>place(0,-down(t),0),()=>{
    k.box([0,1.09,0],[.17,.34,.17],pale);for(const y of [.96,1.2])k.box([0,y,0],[.182,.022,.182],iron)
    k.pad([0,.87,0],[.42,.085,.56],dark,[],.01);k.box([0,.918,0],[.2,.016,.2],iron)
    for(const x of [-1,1])for(const z of [-1,1])k.bar([x*.08,.98,z*.08],[x*.18,.915,z*.25],.006,steel,.006,6)
  })
  k.moves(t=>place(0,-down(t),0,[0,pull(t)*1.25,0]),()=>{
    upright(k,[[1.24,.05],...Array.from({length:14},(_,i)=>[1.27+i*.018,i%2?.062:.048]),[1.53,.05]],steel,[0,0,0],24)
    upright(k,drum(1.29,1.41,.085),iron);k.at([0,1.35,0],[0,-.6,0],()=>k.turned([[.05,.02],[.2,.018],[.4,.02],[.42,.034],[.6,.04],[.76,.032],[.79,.02],[.8,0]],pale,{n:16}))
  })
  // The bed with its rails
  for(const z of [-.17,.17]){k.box([-.28,.715,z],[1.9,.045,.05],oak);k.box([-.28,.741,z],[1.88,.008,.018],steel)}
  for(const x of [-1.2,.64])k.box([x,.715,0],[.05,.05,.42],oak)
  for(const z of [-.17,.17])k.bar([-1.12,.69,z],[-1.2,0,z*1.3],.032,oak,.036,4)
  k.box([-1.16,.25,0],[.035,.05,.42],oak)
  k.moves(t=>place(slide(t),0,0),()=>{
    k.pad([0,.765,0],[.66,.035,.54],oak,[],.008);k.box([0,.79,0],[.5,.02,.42],['#a7a59c','iron'])
    for(const s of [-1,1]){k.box([s*.245,.803,0],[.03,.05,.46],dark);k.box([0,.803,s*.215],[.46,.05,.03],dark)}
    k.box([0,.802,0],[.42,.03,.38],['#6d5236','wood'])
    // Two columns of type, line by line
    for(const z of [-.09,.09])for(let i=0;i<21;i++)k.box([-.155+i*.0155,.815,z],[.011,.03,.145],lead)
  })
  const hinge=t=>[slide(t)-.33,.826,0]
  k.moves(t=>place(...hinge(t),[0,0,lid(t)]),()=>{
    for(const z of [-.25,.25])k.box([.31,.008,z],[.62,.022,.028],pale);for(const x of [.014,.606])k.box([x,.008,0],[.028,.022,.5],pale)
    k.box([.31,.012,0],[.58,.004,.49],skin);k.box([.33,.0085,0],[.46,.003,.42],sheet)
    for(const z of [-.2,.2])k.box([0,0,z],[.05,.012,.05],iron)
  })
  k.moves(t=>{const [x,y]=hinge(t),a=lid(t);return place(x+Math.cos(a)*.62,y+Math.sin(a)*.62,0,[0,0,a-leaf(t)])},()=>{
    for(const z of [-.24,.24])k.box([-.3,-.008,z],[.6,.014,.016],iron);for(const x of [-.592,-.008])k.box([x,-.008,0],[.016,.014,.48],iron)
    // Paper covers all but the two columns, so that the margins stay clean.
    for(const [z,w] of [[-.205,.06],[0,.025],[.205,.06]])k.box([-.3,-.008,z],[.58,.003,w],skin);for(const x of [-.51,-.07])k.box([x,-.008,0],[.15,.003,.47],skin)
  })
  // What has been printed is seen until the next sheet is laid on.
  k.moves(t=>{const s=time(t);if(s>.5&&s<4.2)return gone();const [x,y]=hinge(t);return place(x,y,0,[0,0,lid(t)])},()=>{
    for(const z of [-.09,.09])for(let i=0;i<21;i++)k.box([.175+i*.0155,.0055,z],[.0075,.003,i%7===6?.1:.14],ink)
  })
  // Two balls of leather to spread the ink, and paper
  k.at([.86,0,-.02],[],()=>{
    k.pad([0,.6,0],[.42,.035,.7],oak,[],.008);for(const x of [-.17,.17])for(const z of [-.3,.3])k.bar([x,.6,z],[x*1.1,0,z*1.06],.022,oak,.026,4)
    k.box([0,.2,0],[.36,.02,.62],oak)
    k.box([-.02,.625,.2],[.24,.016,.22],['#8c8a83','iron']);k.box([-.02,.634,.2],[.18,.004,.16],['#16120f','enamel'])
    for(const [x,z,r] of [[.06,.04,1.1],[-.08,-.02,.6]])k.at([x,.69,z],[0,r,.35],()=>{k.ball([0,0,0],[.055,.07,.07],['#2b1d14','leather'],{n:18});k.turned([[.04,.045],[.07,.022],[.12,.016],[.2,.022],[.22,.012],[.225,0]],pale,{n:14})})
    k.pad([0,.655,-.24],[.3,.07,.19],sheet,[],.004)
    for(let i=0;i<4;i++)k.box([.02*Math.sin(i*2),.216+i*.012,.02*Math.cos(i*3)],[.3,.01,.42],i%2?sheet:['#dcd1b6','shade'],[0,.05*Math.sin(i*5),0])
  })
}
