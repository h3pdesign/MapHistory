import {num,say} from '../labs/bench.js'
import {chain,cord,earth,grass,ground,lerp,man,rope,stone} from './leonardo.js'
import {knock,wake} from './sound.js'
import {across,brass,dark,drum,iron,oak,pale,place,steel,upright} from './tools.js'
export const look=[-128,28,1.12]
const Y=.52,FRONT=.72,LIMB=[.36,.36,.34]
/** Where the joints of a bow limb lie when the string is drawn so far. */
const limb=(f,s)=>{const turn=lerp(.12,.36,f),list=[];let x=FRONT+.1,z=.05,a=0;for(const l of LIMB){a+=turn;list.push([x,z*s,a*s]);x-=Math.sin(a)*l;z+=Math.cos(a)*l}list.push([x,z*s,a*s]);return list}
const SLACK=.5
export function draw(k,o){
  Object.assign(o,{pull:0,shot:9,turns:0})
  ground(k,1.32,grass,.04);k.box([-.05,.043,0],[2.1,.006,.75],earth)
  const nut=()=>lerp(limb(0,1)[3][0],-.62,o.pull)
  // The stock: two long beams with a groove between them, bound with iron
  for(const s of [-1,1]){k.pad([-.15,Y,s*.075],[2.0,.11,.06],oak,[],.01);for(const x of [-1.05,-.6,-.1,.35,.72])k.box([x,Y,s*.107],[.03,.118,.006],iron)}
  k.box([-.15,Y-.035,0],[1.98,.03,.1],dark)
  // Braced frame below it and six wheels that lean outwards, for a firm stand
  for(const x of [-.85,-.12,.6]){
    k.pad([x,.3,0],[.08,.07,.82],oak,[],.01);for(const s of [-1,1]){k.bar([x,.32,s*.34],[x,Y-.04,s*.07],.02,oak);k.bar([x,.3,s*.4],[x,.27,s*.5],.02,iron)}
    for(const s of [-1,1])k.at([x,.25,s*.49],[s*-.24,0,0],()=>{k.ring([0,0,0],.185,.022,oak,[],40);across(k,[[-.02,.196],[-.02,.212],[.02,.212],[.02,.196],[-.02,.196]],iron,[0,0,0],40);across(k,drum(-.05,.05,.045),oak,[0,0,0],18);for(let i=0;i<6;i++){const a=i*Math.PI/3;k.bar([0,0,0],[Math.cos(a)*.18,Math.sin(a)*.18,0],.015,pale,.012,8)}})
  }
  for(const s of [-1,1])k.bar([-.95,.3,s*.3],[.7,.3,s*.3],.024,oak)
  // The bow of laminated wood, bound with cord: three pieces a side that bend in turn
  k.pad([FRONT+.1,Y+.02,0],[.12,.13,.2],dark,[],.015);k.box([FRONT+.1,Y+.02,0],[.135,.06,.21],iron)
  const f=()=>o.shot<9?0:o.pull,quiver=()=>o.shot<1.4?.05*Math.sin(o.shot*46)*Math.exp(-o.shot*4):0
  for(const s of [-1,1])LIMB.forEach((l,i)=>k.moves(()=>{const p=limb(f()+quiver(),s)[i];return place(p[0],Y+.02,p[1],[0,-p[2],0])},()=>{
    const a=.052-i*.011,b=.052-(i+1)*.011;k.tube([[0,0,-s*.012],[0,0,s*l/2],[0,0,s*(l+.012)]],[[a,a*.8],[(a+b)/2,(a+b)*.4],[b,b*.8]],pale,{n:12,across:[1,0,0],steps:2})
    for(const q of [.25,.75])k.ring([0,0,s*l*q],lerp(a,b,q)*.98,.007,rope,[],18)
  }))
  const tip=s=>()=>{const p=limb(f()+quiver(),s)[3];return [p[0],Y+.02,p[1]]},hook=()=>[o.shot<9?limb(0,1)[3][0]+quiver():nut(),Y+.035,0]
  for(const s of [-1,1])cord(k,tip(s),hook,.011)
  // The block that holds the string, drawn back by a long screw
  k.moves(()=>place(nut(),Y+.05,0),()=>{k.pad([-.1,0,0],[.18,.09,.1],dark,[],.012);k.bar([-.04,.03,-.035],[-.04,.1,-.035],.01,steel);k.bar([-.04,.03,.035],[-.04,.1,.035],.01,steel);k.box([-.12,.055,0],[.1,.018,.03],iron)})
  k.moves(()=>place(nut()-.02,Y+.12,0,[0,0,o.shot<9&&o.shot>=0?-.9:0]),()=>{k.bar([0,-.04,0],[-.02,.11,0],.012,steel);k.ball([-.02,.12,0],.02,brass)})
  k.moves(()=>place(0,Y+.045,0,[o.turns*Math.PI*2,0,0]),()=>{
    k.turned([[-1.1,0],...Array.from({length:49},(_,i)=>[-1.08+i*.019,i%2?.019:.026]),[-.13,0]],steel,{n:14})
    k.turned(drum(-1.17,-1.1,.05),oak);for(let i=0;i<4;i++){const a=i*Math.PI/2;k.bar([-1.135,0,0],[-1.135,Math.cos(a)*.2,Math.sin(a)*.2],.014,pale)}
  })
  // The stone lies in the groove before the string
  k.moves(()=>o.shot>=9?place(nut()+.07,Y+.085,0):o.shot>1.1?place(0,0,0,[],1e-5):place(nut()+.07+o.shot*5.2,Y+.085+o.shot*1.5-o.shot**2*1.4,0),()=>k.ball([0,0,0],.034,stone,{n:18}))
  // Men beside it, for the bow is 24 metres wide. One stands ready with the hammer.
  man(k,{hip:[-.76,Y+.14,.08],neck:[-.76,Y+.205,.08],hands:[[-.73,Y+.24,.07],[-.74,Y+.24,.09]],feet:[[-.745,Y+.06,.09],[-.78,Y+.06,.07]],size:.17,face:[1,0,0]});k.bar([-.735,Y+.225,.08],[-.7,Y+.29,.08],.004,pale);k.box([-.7,Y+.29,.08],[.035,.016,.016],iron)
  for(const [x,z,c] of [[-1.12,.24,'#354f6b'],[-.98,.68,'#52633b'],[.28,.74,'#7b3b34']])man(k,{hip:[x,.125,z],neck:[x,.19,z],hands:[[x+.03,.12,z+.03],[x+.05,.17,z-.02]],feet:[[x+.02,.045,z+.01],[x-.02,.045,z-.01]],size:.17,face:[1,0,0],coat:[c,'shade']})
}
export function use(b,m){
  const {s}=m;let goal=0,tick=0
  const string=b.reading(say('String drawn','Sehne gespannt')),open=b.reading(say('From tip to tip','Von Spitze zu Spitze'))
  const slider=b.slider(say('Turn the screw','Schraube drehen'),{min:0,max:1,step:.02,value:0,show:v=>num(v*100)+' %'},v=>{wake();if(s.shot<9)s.shot=9;goal=v})
  const key=b.button(say('Strike the pin','Stift lösen'),()=>{wake();if(s.shot<9){s.shot=9;s.pull=goal=slider.value=0;return}if(s.pull<.4){slider.value=goal=1;return}s.shot=0;goal=0;knock({f:900,long:.05,loud:.9});knock({f:170,long:.5,loud:1.3,q:.8,delay:.03})});key.classList.add('main')
  m.spot(()=>[-1.14,Y+.05,0],.24,()=>{wake();if(s.shot<9)s.shot=9;goal=slider.value=1},{active:()=>s.pull<.1&&s.shot>=9})
  m.spot(()=>[lerp(limb(0,1)[3][0],-.62,s.pull),Y+.2,0],.2,()=>key.click(),{active:()=>s.pull>.4&&s.shot>=9})
  return past=>{
    if(s.shot<9){s.shot+=past;if(s.shot>2.2&&s.pull>0){s.pull=Math.max(0,s.pull-past*.7);if(!s.pull){s.shot=9;slider.value=0}}}
    else{const d=Math.max(-past*.3,Math.min(past*.22,goal-s.pull));s.pull+=d;s.turns+=d*9;if((tick+=Math.abs(d))>.05){tick=0;knock({f:1300,long:.03,loud:.2})}}
    const f=s.shot<9?0:s.pull;key.textContent=s.shot<9?say('Load again','Neu laden'):s.pull<.4?say('Draw the string','Sehne spannen'):say('Strike the pin','Stift lösen')
    string(num(f*100)+' %');open(num(24.5*(limb(f,1)[3][1]/limb(0,1)[3][1]),1)+' m')
    b.tell(s.shot<9?say('A blow with the hammer sets the string free. The sheet speaks of stones of a hundred pounds.','Ein Schlag mit dem Hammer gibt die Sehne frei. Das Blatt nennt Steine von hundert Pfund.')
      :s.pull<.4?say('The screw at the end draws the block with the string back. Six wheels lean outwards to give the frame a firm stand.','Die Schraube am Ende zieht den Block mit der Sehne zurück. Sechs Räder stehen schräg, damit der Rahmen fest steht.')
      :say('The bow is bent. It is glued from many layers of wood, so that it does not break. Strike the pin.','Der Bogen ist gespannt. Er ist aus vielen Schichten Holz geleimt, damit er nicht bricht. Löse den Stift.'))
    m.at(m.clock+past)
  }
}
