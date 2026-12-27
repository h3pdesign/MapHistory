import {black,drum,steel,upright} from './tools.js'
import {words} from './panels.js'
export const look=[20,40,1.02]
const board=['#2f6b4a','lacquer'],pcb=['#3b7a57','lacquer'],gold=['#d9ae4a','bright'],chip=['#1d1e20','enamel'],white=['#e8ebe4','shade']
/** The bare board that the buyer had to complete, 40 by 24 centimetres. The order of the parts follows the original, some small ones are left out. */
export function draw(k){
  const W=2.0,D=1.18,Y=.11,top=Y+.016
  k.box([0,Y,0],[W,.03,D],board);for(const x of [-.95,.95])for(const z of [-.54,.54]){upright(k,drum(0,.1,.03),['#a58a5c','wood'],[x,0,z],14);upright(k,drum(0,.01,.024),steel,[x,top,z],12)}
  const ic=(x,z,legs,look=chip,w=.075)=>{
    const l=legs/2*.0255+.006
    k.box([x,top+.022,z],[w,.03,l],look);upright(k,drum(0,.002,.008),['#55575a','shade'],[x,top+.036,z-l/2+.012],10)
    for(let i=0;i<legs/2;i++)for(const s of [-1,1])k.box([x+s*(w/2+.006),top+.012,z+(i-(legs/2-1)/2)*.0255],[.012,.024,.011],steel)
    for(const s of [-1,1])k.box([x+s*(w/2+.02),top,z],[.012,.003,l*.96],gold)
  }
  // Rows A to D: logic for the picture above, processor, memory and input below
  for(let r=0;r<2;r++)for(let c=0;c<14;c++)ic(-.87+c*.107,-.42+r*.27,[14,16,14,16,14,14,16][(c+r*3)%7])
  ;['A','B','C','D'].forEach((s,r)=>words(k,s,[-.965,top+.002,-.42+r*.27],.045,white))
  const cream=['#e9e4d6','enamel']
  ic(-.8,.2,40,cream,.16);ic(-.55,.2,40,chip,.15);k.box([-.8,top+.039,.2],[.09,.004,.09],gold);words(k,'6502',[-.8,top+.0425,.32],.03,black)
  for(let c=0;c<2;c++)ic(-.36,.06+c*.27,16,['#d8b25a','bright'])
  for(let r=0;r<2;r++)for(let c=0;c<8;c++)ic(-.2+c*.098,.1+r*.27,16)
  // Socket for a card, plugs for keyboard and picture
  k.box([.68,top+.055,.22],[.075,.11,.62],['#2f5d86','enamel']);k.box([.68,top+.112,.22],[.022,.003,.58],black);for(let i=0;i<22;i++)for(const s of [-1,1])k.box([.68+s*.02,top+.113,.22+(i-10.5)*.026],[.01,.004,.01],gold)
  k.box([-.94,top+.018,.2],[.045,.03,.24],black);for(let i=0;i<4;i++)upright(k,drum(0,.07,.007),steel,[.92,top,-.05+i*.05],8)
  // Power supply: big blue capacitors, a cooler of black metal
  const blue=['#3f77b5','lacquer'];for(const [x,z,r,l] of [[.86,-.38,.075,.3],[.7,-.38,.075,.3],[.92,.3,.045,.2]]){k.turned([[-l/2,0],[-l/2,r*.94],[-l/2+.012,r],[l/2-.012,r],[l/2,r*.94],[l/2,0]],blue,{centre:[x,top+r,z],turn:[0,Math.PI/2,0],n:28});k.turned(drum(-.002,.002,r*.86),steel,{centre:[x,top+r,z+l/2],turn:[0,Math.PI/2,0],n:24});for(const s of [-1,1])k.box([x,top+r,z+s*l*.3],[r*2.01,r*.05,.01],['#e6e9ec','enamel'])}
  k.box([.86,top+.01,.52],[.2,.012,.1],black);for(let i=0;i<5;i++)k.box([.78+i*.04,top+.06,.52],[.007,.1,.1],black);k.box([.86,top+.025,.5],[.045,.02,.05],steel)
  // Small parts and tracks
  for(let i=0;i<26;i++){const x=-.86+i*.058,z=-.285+(i%3)*.01;k.turned([[-.02,.004],[-.014,.0085],[.014,.0085],[.02,.004]],[['#c79b62','#b9503a','#d9c9a0'][i%3],'enamel'],{centre:[x,top+.009,z],n:10});k.bar([x-.032,top+.008,z],[x+.032,top+.008,z],.0025,steel,.0025,6)}
  for(let i=0;i<14;i++){upright(k,drum(0,.02,.012),['#d3873f','enamel'],[-.85+i*.107+.05,top,-.01],10)}
  for(let i=0;i<40;i++){const z=-.555+(i%2)*1.105+(i%5)*.006,x=-.88+i*.043;k.box([x,top,z],[.03+(i%4)*.02,.002,.006],pcb)}
  for(let i=0;i<30;i++)k.box([-.12+(i%10)*.075,top,.235+(Math.floor(i/10)-1)*.012],[.06,.002,.005],pcb)
  words(k,'APPLE COMPUTER 1',[-.42,top+.002,.545],.06,white);words(k,'PALO ALTO CA. COPYRIGHT 1976',[.32,top+.002,.55],.036,white)
}
