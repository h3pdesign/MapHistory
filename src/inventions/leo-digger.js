import {num,say} from '../labs/bench.js'
import {chain,cord,earth,grass,limb,man} from './leonardo.js'
import {knock} from './sound.js'
import {turning} from './use.js'
import {across,dark,drum,ease,iron,oak,pale,place,upright} from './tools.js'
export const look=[-36,28,1.2]
const BANK=.5,BED=.15,TOP=1.42,JIB=.66,X=.1,TAU=Math.PI*2
/** One round of a box: filled below, raised, swung out over the bank, emptied, swung back, let down. f runs from 0 to 1. */
const round=f=>({up:f<.14?0:f<.42?ease(f,.14,.42):f<.72?1:1-ease(f,.72,.98),out:f<.42?0:f<.54?ease(f,.42,.54):f<.62?1:1-ease(f,.62,.72),tip:f<.54||f>.63?0:f<.57?ease(f,.54,.57):1-ease(f,.6,.63),full:f>.1&&f<.565})
export function draw(k,o){
  Object.assign(o,{f:.2,turn:0,heap:.35})
  // The canal in a block of earth: its bed is finished on the left, on the right the ground still waits in steps
  k.pad([0,.05,0],[2.5,.1,1.9],dark,[],.015);k.box([0,.125,0],[2.46,.05,1.86],earth)
  for(const s of [-1,1]){k.loft([-1.23,1.23].map(x=>[[x,.14,s*.93],[x,BANK,s*.93],[x,BANK,s*.62],[x,.14,s*.46]]),earth);k.box([0,BANK+.006,s*.775],[2.46,.014,.31],grass)}
  k.box([1.0,.24,0],[.46,.2,.98],earth);k.box([1.12,.4,0],[.22,.14,1.12],earth)
  for(let i=0;i<14;i++)k.ball([.7+(i*.07)%.12,.15,-.42+(i*.23)%.84],[.035,.022,.03],['#5b4530','shade'],{n:7})
  // Rails and frame: posts, sills and the ring beam
  for(const z of [-.38,.38]){k.pad([-.2,BED+.025,z],[1.7,.05,.06],pale,[],.008);k.pad([X-.2,BED+.09,z],[1.05,.07,.07],oak,[],.012);for(const x of [X-.62,X+.22])k.bar([x,BED+.1,z],[X-.2+(x-X+.2)*.42,1.02,z*.62],.03,oak,.026);k.pad([X-.2,1.02,z*.62],[.5,.06,.06],oak,[],.01)}
  for(const x of [X-.62,X+.22])k.pad([x,BED+.09,0],[.07,.06,.76],oak,[],.012);for(const x of [X-.38,X-.02])k.pad([x,1.02,0],[.06,.06,.5],oak,[],.01)
  // Great wheel in which a man walks
  const hub=[X-.2,.62]
  k.moves(()=>place(hub[0],hub[1],0,[0,0,-o.turn]),()=>{
    for(const z of [-.17,.17]){k.ring([0,0,z],.37,.02,oak,[],56);for(let i=0;i<6;i++){const a=i*TAU/6;k.bar([0,0,z],[Math.cos(a)*.36,Math.sin(a)*.36,z],.015,oak)}}
    for(let i=0;i<26;i++){const a=i/26*TAU;k.at([Math.cos(a)*.355,Math.sin(a)*.355,0],[0,0,a],()=>k.box([0,0,0],[.012,.062,.34],pale))}
    across(k,drum(-.42,.42,.03),dark,[0,0,0],18);for(const s of [-1,1])across(k,[[-.05,0],[-.05,.075],[-.04,.075],[-.035,.055],[.035,.055],[.04,.075],[.05,.075],[.05,0]],oak,[0,0,s*.28],24)
  })
  const foot=hub[1]-.33
  man(k,{hip:[hub[0]+.03,foot+.22,0],neck:[hub[0]+.07,foot+.37,0],hands:[[hub[0]+.14,foot+.28,.05],[hub[0]+.0,foot+.23,-.06]],size:.44,coat:['#a8482f','shade'],face:[1,0,0]})
  for(const s of [-1,1])limb(k,()=>[hub[0]+.03,foot+.22,s*.02],()=>[hub[0]+.075+.03*Math.sin(o.turn*4+s*1.57),foot+.125,s*.022],()=>[hub[0]+.03+.07*Math.sin(o.turn*4+s*1.57),foot+.02+.03*Math.max(0,Math.cos(o.turn*4+s*1.57)),s*.022],.019,['#3b4a63','shade'],true)
  // Mast with two jibs, one above the other, each with its box
  upright(k,[[1.02,.05],[1.06,.05],[1.07,.034],[TOP+.26,.026],[TOP+.27,0]],oak,[X-.2,0,0],18)
  for(const s of [-1,1]){
    const f=()=>round((o.f+(s>0?0:.5))%1),y=TOP+(s>0?.12:0),jib=()=>place(X-.2,y,0,[0,-(f().out*Math.PI/2*s*1.02),0]),end=()=>{const e=chain(jib(),place(JIB,.02,0)).elements;return [e[12],e[13],e[14]]}
    k.moves(jib,()=>{k.bar([-.32,0,0],[JIB+.02,.02,0],.022,oak,.016);k.bar([.02,-.18,0],[JIB*.62,.01,0],.014,oak);upright(k,drum(-.03,.03,.05),iron,[0,0,0],20);across(k,drum(-.014,.014,.035),pale,[JIB,.02,0],20);k.pad([-.32,0,0],[.1,.09,.09],['#8b8374','shade'],[],.012);k.bar([JIB,.055,0],[.03,.04,0],.005,['#b79d6c','shade'])})
    const low=()=>{const a=f(),e=end();return [e[0],BED+.18+a.up*(y-BED-.52)*(s>0?.88:1),e[2]]}
    cord(k,low,()=>{const e=end();return [e[0],e[1]-.03,e[2]]},.006)
    k.moves(()=>chain(place(...low()),place(0,0,0,[s*f().tip*1.9,0,0])),()=>{for(const x of [-.11,.11]){k.bar([x,-.08,.09],[0,0,0],.005,iron);k.bar([x,-.08,-.09],[0,0,0],.005,iron);k.box([x*1.1,-.12,0],[.016,.11,.2],oak)}for(const z of [-.1,.1])k.box([0,-.12,z],[.25,.11,.016],pale);k.box([0,-.172,0],[.25,.014,.2],pale);for(const x of [-.09,.09])k.box([x,-.12,.109],[.018,.115,.006],iron)})
    k.moves(()=>f().full?chain(place(...low()),place(0,0,0,[s*f().tip*1.9,0,0])):place(0,0,0,[],1e-5),()=>k.ball([0,-.1,0],[.115,.075,.09],['#5b4530','shade'],{n:14}))
    k.moves(()=>{const q=(o.f+(s>0?0:.5))%1;return q>.56&&q<.6?place(X-.2,BANK+.05+(.6-q)/.04*.35,s*.7):place(0,0,0,[],1e-5)},()=>{for(let i=0;i<5;i++)k.ball([Math.cos(i*2.4)*.05,i*.025,Math.sin(i*2.4)*.05],.034,['#5b4530','shade'],{n:7})})
    k.moves(()=>place(X-.2,BANK,s*.74,[],.4+o.heap*.6),()=>k.ball([0,0,0],[.24,.15,.13],['#5b4530','shade'],{n:22}))
  }
  // Men with spades fill the boxes
  for(const [x,z,c] of [[.62,.2,'#52633b'],[.6,-.24,'#354f6b']]){man(k,{hip:[x,BED+.2,z],neck:[x-.03,BED+.34,z],hands:[[x-.12,BED+.22,z-.03],[x-.07,BED+.27,z+.02]],feet:[[x-.05,BED+.02,z+.03],[x+.06,BED+.02,z-.03]],size:.42,coat:[c,'shade'],hose:['#7a5a3c','shade'],face:[-1,0,0]});k.bar([x-.02,BED+.31,z+.03],[x-.18,BED+.13,z-.05],.006,pale);k.box([x-.2,BED+.1,z-.055],[.05,.07,.045],iron,[0,0,-.7])}
}
export function use(b,m){
  const {s}=m,boxes=b.reading(say('Boxes emptied','Geleerte Kästen')),out=b.reading(say('Earth moved','Bewegte Erde'));let n=0,was=0
  s.f=.0
  b.tell(say('Let the man walk in the wheel. It winds up one box while the other goes down.','Lass den Mann im Rad gehen. Es zieht einen Kasten hoch, während der andere hinabgeht.'))
  return turning(b,m,say('Walk in the wheel','Im Rad gehen'),{max:2,value:0,step:.1,where:[X-.2,.95,.2],show:v=>v?num(v*50)+' %':say('at rest','in Ruhe')},(past,now)=>{
    const f=s.f;s.f=(s.f+past*now*.085)%1;s.turn+=past*now*1.1
    for(const [a,at] of [[f,.56],[(f+.5)%1,.56]])if(a<at&&a+past*now*.085>=at){n++;s.heap=Math.min(1,s.heap+.04);knock({f:240,long:.35,loud:.5,q:.7})}
    if((was+=past*now*1.1)>.5){was=0;knock({f:600,long:.05,loud:.14})}
    boxes(String(n));out(num(n*.35,1)+' m³')
    if(now>.05)b.tell(say('The two jibs stand at different heights and swing out to both banks. The whole frame moves forward on rails as the canal grows. The size of the box is estimated.','Die beiden Ausleger stehen verschieden hoch und schwenken zu beiden Ufern. Das ganze Gerüst rückt auf Schienen vor, wenn der Kanal wächst. Die Größe des Kastens ist geschätzt.'))
  })
}
