import {black,drum,gone,place,steel,upright} from './tools.js'
import {face,words} from './panels.js'
export const motion=['Run a program','Ein Programm laufen lassen'],look=[20,16,1.02]
const blue=['#3f6f96','metallic'],panel=['#24272a','enamel'],pale=['#dcdcd4','shade'],off=['#4c1512','lacquer'],on=['#ff4a32','shade'],W=1.72,H=.7
export function draw(k){
  k.pad([0,H/2+.05,-.1],[W,H,1.6],blue,[],.015);for(const x of [-.72,.72])for(const z of [-.75,.55])upright(k,drum(0,.05,.045),black,[x,0,z],16)
  for(const s of [-1,1])for(let i=0;i<9;i++)k.box([s*(W/2+.001),.24+i*.042,-.45],[.004,.018,.5],black)
  face(k,[0,H/2+.05,.705],()=>{
    k.pad([0,0,0],[W-.02,.012,H-.02],['#c7cac8','enamel'],[],.004);k.box([0,.007,-.03],[W-.08,.004,H-.16],panel);words(k,'ALTAIR 8800',[-.4,.0075,.302],.045,['#22303c','shade']);words(k,'COMPUTER',[.35,.0075,.302],.045,['#22303c','shade'])
    // A counter runs through the memory: the lamps of address and data follow it.
    const count=t=>Math.floor(t/.12),lamp=(x,z,bit)=>{upright(k,[[.008,.0125],[.013,.0125],[.018,.009],[.02,0]],off,[x,0,z],14);k.moves(t=>bit(t)?place(x,.0085,z):gone(),()=>upright(k,[[0,.0128],[.006,.0126],[.012,.0092],[.0135,0]],on,[0,0,0],14))}
    const X=i=>.72-i*.072-Math.floor(i/3)*.024
    for(let i=0;i<16;i++)lamp(X(i),-.09,t=>count(t)>>i&1);words(k,'A',[X(15)-.06,.0095,-.09],.03,pale)
    for(let i=0;i<8;i++)lamp(X(i),-.23,t=>(count(t)*73+41>>2)%256>>i&1);words(k,'D',[X(7)-.06,.0095,-.23],.03,pale)
    for(let i=0;i<10;i++)lamp(-.76+i*.068,-.23,t=>i<6?(count(t)+i)%(i+2)===0:i===9&&t<=0);words(k,'STATUS',[-.46,.0095,-.17],.028,pale)
    for(let i=0;i<2;i++)lamp(-.76+i*.068,-.09,t=>i===1&&t<=0)
    // Switches with their figures
    const lever=(x,z,up)=>{upright(k,[[.008,.017],[.014,.017],[.016,.011],[.02,0]],steel,[x,0,z],6);k.bar([x,.012,z],[x,.066,z+(up===null?0:up?-.024:.024)],.0065,steel,.0095,10)}
    for(let i=0;i<16;i++){lever(X(i),.04,[1,0,0,1,1,0,1,0,0,0,1,0,0,0,0,1][i]);words(k,i,[X(i),.0095,-.012],.021,pale)}
    ;['STOP','STEP','EXAMINE','DEPOSIT','RESET','PROTECT','AUX','AUX'].forEach((name,i)=>{lever(-.36+i*.135,.17,null);words(k,name,[-.36+i*.135,.0095,.118],.0215,pale)})
    lever(-.76,.17,true);words(k,'ON',[-.76,.0095,.118],.024,pale)
    for(let i=0;i<5;i++)k.box([X(i*3+1),.0092,.092],[.19,.001,.003],pale)
  })
}
