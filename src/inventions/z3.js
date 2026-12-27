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
export function draw(k){
  // Two cabinets of the memory on the left, the calculating unit on the right
  cabinet(k,-.72,-.3,.5,1.15,.12,1,16,30);cabinet(k,-.17,-.35,.5,1.15,0,4,16,30);cabinet(k,.55,-.32,.74,1.15,-.1,8,22,26)
  k.tube([[-.42,1.2,-.4],[-.3,1.27,-.42],[.1,1.27,-.44],[.25,1.2,-.42]],.03,['#4a3b2c','cloth'],{n:10,steps:7})
  // Desk with keys for numbers, lamps for the result and the reader of the punched film
  k.at([-.05,0,.38],[],()=>{
    k.box([0,.36,0],[.86,.04,.36],oak);for(const x of [-.39,.39]){k.box([x,.17,0],[.04,.34,.32],oak)}
    k.box([.06,.5,-.12],[.62,.24,.1],grey)
    face(k,[.06,.5,-.069],()=>{
      const spots=[];for(let r=0;r<4;r++)for(let c=0;c<14;c++)spots.push([(c-6.5)*.04,.002,(r-1.5)*.05])
      for(const p of spots)upright(k,[[-.002,.0135],[.004,.0135],[.004,.0105],[0,.0105],[0,0]],black,p,12);lamps(k,spots,.0095,lit,{groups:7,pace:.38,share:.35})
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
