import {num,say} from '../labs/bench.js'
import {cartwheel,chain,earth,grass,ground,lantern,man,pegs,stone} from './leonardo.js'
import {knock} from './sound.js'
import {turning} from './use.js'
import {across,brass,dark,drum,iron,oak,pale,place,upright} from './tools.js'
export const look=[-30,26,1.25]
const R=.3,N=12,ROAD=.72,Z=.3,GROUND=.09
export function draw(k,o){
  Object.assign(o,{way:0})
  // The road is a round one and turns below the barrow, so that it can be pushed for miles
  upright(k,[[0,0],[0,1.1],[.03,1.12],[.03,0]],dark,[0,0,Z-ROAD],72)
  k.moves(()=>place(0,.03,Z-ROAD,[0,-o.way/ROAD,0]),()=>{
    upright(k,[[0,0],[0,1.06],[.06,1.05],[.06,0]],grass,[0,0,0],72);k.ring([0,.052,0],ROAD,.012,earth,[Math.PI/2,0,0],80);upright(k,[[.055,ROAD-.17],[.065,ROAD-.16],[.065,ROAD+.16],[.055,ROAD+.17]],earth,[0,0,0],80)
    for(let i=0;i<8;i++){const a=i*Math.PI/4;k.at([Math.cos(a)*.98,.06,Math.sin(a)*.98],[0,-a,0],()=>{k.pad([0,.06,0],[.04,.13,.06],stone,[],.012)})}
    for(let i=0;i<5;i++){const a=i*1.26+.4;upright(k,[[.06,.02],[.18,.016],[.19,0]],dark,[Math.cos(a)*.35,0,Math.sin(a)*.35],8);k.ball([Math.cos(a)*.35,.28,Math.sin(a)*.35],[.09,.14,.09],['#50652f','shade'],{n:12})}
  })
  const roll=()=>o.way/R
  k.at([0,GROUND,Z],[],()=>{
    // The barrow: two long handles, a leg and the frame of the gears
    for(const s of [-1,1]){k.bar([.36,R+.0,s*.09],[-1.0,R+.18,s*.2],.022,oak,.018);k.bar([-.42,R+.09,s*.14],[-.5,.02,s*.17],.02,oak);k.pad([-.12,R+.3,s*.12],[.06,.52,.04],oak,[],.01);k.pad([-.47,R+.32,s*.15],[.05,.42,.04],oak,[],.01)}
    k.bar([-.42,R+.02,-.14],[-.42,R+.02,.14],.014,oak);k.pad([-.3,R+.53,0],[.5,.035,.34],oak,[],.01);k.box([-.3,R+.2,0],[.42,.03,.3],oak)
    k.moves(()=>place(0,R,0,[0,0,-roll()]),()=>{cartwheel(k,R,.06,8);across(k,drum(-.13,.13,.022),iron,[0,0,0],14);k.at([0,0,.075],[],()=>{across(k,drum(-.01,.01,.05),brass,[0,0,0],20);k.bar([.03,0,0],[.092,0,0],.011,brass)})})
    // Upright wheel: one peg of the road wheel pushes it on by a notch with each turn
    const notch=()=>{const t=roll()/(Math.PI*2),n=Math.floor(t),f=t-n;return (n+Math.min(1,Math.max(0,(f-.8)/.2)))/N}
    k.moves(()=>place(-.0,R+.31,.075,[0,0,notch()*Math.PI*2]),()=>{across(k,drum(-.012,.012,.15),oak,[0,0,0],40);for(let i=0;i<N;i++){const a=(i+.5)/N*Math.PI*2-Math.PI/2;k.bar([Math.cos(a)*.13,Math.sin(a)*.13,0],[Math.cos(a)*.235,Math.sin(a)*.235,0],.01,pale,.008,8)}across(k,drum(-.2,.05,.014),iron,[0,0,0],12);across(k,drum(-.15,-.1,.03),brass,[0,0,0],16);k.bar([0,0,-.125],[0,.055,-.125],.009,brass)})
    // Flat wheel with a hole for each stone. After a full round of the upright wheel a hole comes above the pipe
    const hole=()=>{const t=notch(),n=Math.floor(t+1e-6),f=t-n;return (n+Math.min(1,Math.max(0,(f-.92)/.08)))/N}
    k.moves(()=>place(-.3,R+.57,0,[0,hole()*Math.PI*2,0]),()=>{upright(k,[[0,0],[0,.19],[.03,.19],[.03,0]],pale,[0,0,0],48);for(let i=0;i<N;i++){const a=(i+.5)/N*Math.PI*2;k.bar([Math.cos(a)*.18,.015,Math.sin(a)*.18],[Math.cos(a)*.225,.015,Math.sin(a)*.225],.009,oak,.007,8)}upright(k,[[.03,.02],[.09,.016],[.1,0]],brass,[0,0,0],14)})
    const count=()=>Math.floor(notch()+1e-6)
    for(let i=0;i<N;i++)k.moves(()=>count()%N>i?(o.age>.45||count()%N>i+1?place(-.3+((i%4)-1.5)*.055,R+.075+Math.floor(i/8)*.04,((Math.floor(i/4)%2)-.5)*.08):place(-.3,R+.5-(o.age/.45)**2*.42,0)):(()=>{const a=-(i+.0)/N*Math.PI*2-hole()*-0;return chain(place(-.3,R+.57,0,[0,hole()*Math.PI*2,0]),place(Math.cos(a)*.13,.045,-Math.sin(a)*.13*-1))})(),()=>k.ball([0,0,0],.026,stone,{n:14}))
    // The box that counts: open at the side, so that the stones can be seen
    for(const s of [-1,1])k.box([-.3+s*.13,R+.1,0],[.012,.13,.2],pale);for(const s of [-1,1])k.box([-.3,R+.075,s*.1],[.26,.07,.012],pale);k.box([-.3,R+.045,0],[.26,.012,.2],pale);upright(k,[[R+.42,.03],[R+.51,.036]],dark,[-.3,0,0],20)
  })
  man(k,{hip:[-1.12,GROUND+.52,Z],neck:[-1.04,GROUND+.86,Z],hands:[[-1.0,GROUND+R+.18,Z-.2],[-1.0,GROUND+R+.18,Z+.2]].reverse(),feet:[[-1.0,GROUND+.03,Z+.05],[-1.28,GROUND+.05,Z-.05]],size:.86,coat:['#6a4a2c','shade'],hose:['#33506b','shade'],face:[1,0,0]})
}
const ROUND=2*Math.PI*.6
export function use(b,m){
  const {s}=m,way=b.reading(say('Way','Weg')),stones=b.reading(say('Stones in the box','Steine im Kasten'));let last=0
  s.age=9
  b.tell(say('Push the barrow. Each turn of its wheel moves the upright wheel on by one notch.','Schiebe die Karre. Jede Drehung ihres Rades rückt das stehende Rad um eine Kerbe weiter.'))
  return turning(b,m,say('Push','Schieben'),{max:3,step:.25,where:[0,.9,Z],show:v=>v?num(v*4,1)+' km/h':say('at rest','in Ruhe')},(past,now)=>{
    s.way+=past*now*.62;s.age+=past
    const turns=s.way/R/(Math.PI*2),n=Math.floor(turns/N+1e-6);if(Math.floor(turns)!==Math.floor(turns-past*now*.62/R/(Math.PI*2)))knock({f:1500,long:.04,loud:.3})
    if(n>last){last=n;s.age=0;knock({f:900,long:.09,loud:.6,delay:.4})}
    way(num(turns*ROUND)+' m');stones(String(n%N))
    if(n)b.tell(say('A stone has dropped. Count the stones at the end and you know how far you went. Here one stands for 45 metres; a real one had finer wheels.','Ein Stein ist gefallen. Zähle am Ende die Steine, und du weißt, wie weit du gegangen bist. Hier steht einer für 45 Meter; ein echter hätte feinere Räder.'))
  })
}
