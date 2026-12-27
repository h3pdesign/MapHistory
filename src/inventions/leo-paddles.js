import {num,say} from '../labs/bench.js'
import {chain,cog,limb,man} from './leonardo.js'
import {knock} from './sound.js'
import {turning} from './use.js'
import {across,dark,drum,iron,oak,pale,place} from './tools.js'
export const look=[-32,22,1.2]
const Y=.42,AX=[-.05,.66],GEAR=2.4
export function draw(k,o){
  Object.assign(o,{way:0,drift:0})
  k.pad([0,.05,0],[2.6,.1,1.5],dark,[],.015);k.box([0,.2,0],[2.54,.24,1.44],['#2f6b78','shade']);k.box([0,.325,0],[2.54,.012,1.44],['#74b3bb','lens'])
  // Waves and two floats drift past the boat
  for(let i=0;i<16;i++){const z=-.66+(i*.531)%1.32,x0=(i*.377)%1;if(Math.abs(z)<.26)continue;k.moves(()=>{const x=1.2-((x0+o.drift*.35)%1)*2.4;return place(x,.333,z,[],Math.max(1e-4,Math.min(1,(1.2-Math.abs(x))*6)))},()=>k.tube([[-.13,-.006,0],[0,.008,.008],[.13,-.006,0]],[[.004,.002],[.016,.007],[.004,.002]],['#b9dce0','shade'],{n:7}))}
  for(const [z,x0] of [[.6,.2],[-.6,.7]])k.moves(()=>{const x=1.15-((x0+o.drift*.35)%1)*2.3;return place(x,.335+.006*Math.sin(o.drift*9+z),z,[],Math.max(1e-4,Math.min(1,(1.15-Math.abs(x))*7)))},()=>{k.ball([0,0,0],[.045,.035,.045],['#c65a3a','shade'],{n:14});k.bar([0,.02,0],[0,.13,0],.006,pale)})
  const boat=()=>place(0,.012*Math.sin(o.way*2),0,[0,0,.012*Math.sin(o.way*2+1)])
  k.moves(boat,()=>{
    // Hull of planks
    const rib=(x,w,low,high)=>[[x,high,-w],[x,low+(high-low)*.45,-w*.92],[x,low+.02,-w*.6],[x,low,0],[x,low+.02,w*.6],[x,low+(high-low)*.45,w*.92],[x,high,w]]
    const ribs=[[-1.0,.03,.42,.56],[-.86,.15,.3,.5],[-.6,.235,.24,.46],[-.1,.26,.225,.44],[.4,.245,.235,.455],[.76,.16,.29,.5],[1.0,.02,.44,.6]].map(r=>rib(...r))
    const g=ribs.map(r=>r),inner=ribs.map(r=>r.map(([x,y,z])=>[x*.985,y+.018,z*.93]))
    for(let i=0;i<g.length-1;i++)for(let j=0;j<6;j++)k.loft([[g[i][j],g[i][j+1],inner[i][j+1],inner[i][j]],[g[i+1][j],g[i+1][j+1],inner[i+1][j+1],inner[i+1][j]]],j%2?oak:['#7d5530','wood'])
    for(const s of [0,6])k.tube(ribs.map(r=>r[s]),.017,dark,{n:8});k.bar([.98,.43,0],[1.06,.7,0],.022,dark,.014);k.bar([-.98,.42,0],[-1.04,.62,0],.02,dark,.014)
    k.box([-.52,.4,0],[.12,.02,.44],pale);k.box([.55,.4,0],[.12,.02,.44],pale);k.box([-.02,.3,0],[1.3,.014,.3],pale)
    // Frame of the drive
    for(const s of [-1,1]){k.pad([AX[0],.5,s*.255],[.09,.2,.05],oak,[],.01);k.pad([.3,.52,s*.19],[.05,.3,.04],oak,[],.008);k.pad([.12,.665,s*.19],[.5,.045,.04],oak,[],.008);k.pad([-.12,.53,s*.19],[.05,.28,.04],oak,[],.008)}
    k.bar([-.44,.4,-.13],[-.44,.9,-.13],.013,oak);k.bar([-.44,.4,.13],[-.44,.9,.13],.013,oak);k.bar([-.44,.9,-.17],[-.44,.9,.17],.016,oak)
    man(k,{hip:[-.62,.74,0],neck:[-.58,1.0,0],hands:[[-.44,.91,.12],[-.44,.91,-.12]],size:.8,coat:['#7b3b34','shade'],face:[1,0,0]})
  })
  // Two treadles pull the crank round
  const pedal=(t,s)=>.42+s*.045*Math.sin(o.way),crank=()=>o.way
  for(const s of [-1,1]){
    k.moves(()=>chain(boat(),place(-.28,.36,s*.07,[0,0,Math.atan2(pedal(0,s)-.36,-.34)-Math.PI])),()=>{k.pad([.17,0,0],[.4,.022,.075],pale,[],.006)})
    limb(k,()=>[-.62,.72,s*.045],()=>[-.45,.62+s*.02*Math.sin(o.way),s*.07],()=>[-.54,.4-s*.045*Math.sin(o.way)+.02,s*.07],.036,['#3b4a63','shade'],true)
  }
  k.moves(()=>chain(boat(),place(.22,.665,0,[0,0,-crank()])),()=>{across(k,drum(-.21,.21,.018),iron,[0,0,0],14);k.at([0,0,.0],[],()=>cog(k,.2,24,.035,oak,{tooth:pale,hub:.2}));for(const s of [-1,1]){k.bar([0,0,s*.09],[0,s*.055,s*.09],.012,iron);k.bar([0,s*.055,s*.055],[0,s*.055,s*.1],.012,iron)}})
  // The small wheel on the axle of the paddles runs faster
  const spin=()=>chain(boat(),place(AX[0],AX[1]-.055,0,[0,0,crank()*GEAR+.1]))
  k.moves(spin,()=>{
    across(k,drum(-.6,.6,.022),iron,[0,0,0],16);cog(k,.075,10,.04,pale,{tooth:oak,hub:.5,long:.045})
    for(const s of [-1,1])k.at([0,0,s*.4],[],()=>{
      across(k,drum(-.085,.085,.05),oak,[0,0,0],20);for(const z of [-.06,.06])k.ring([0,0,z],.225,.013,oak,[],44)
      for(let i=0;i<10;i++){const a=i/10*Math.PI*2;k.at([0,0,0],[0,0,a],()=>{for(const z of [-.06,.06])k.bar([.03,0,z],[.3,0,z],.011,oak);k.box([.285,0,0],[.11,.014,.18],pale)})}
    })
  })
  for(let i=0;i<8;i++)for(const s of [-1,1])k.moves(()=>{const f=(o.way*GEAR/6.28*1.6+i/8)%1;return o.fast>.05?place(AX[0]-.2-f*.28,.33+.16*f*(1-f)*4*o.fast,s*(.4+(i%3-1)*.05),[],(1-f)*o.fast):place(0,0,0,[],1e-5)},()=>k.ball([0,0,0],.018,['#e6f5f7','shade'],{n:7}))
}
export function use(b,m){
  const {s}=m,pace=b.reading(say('Boat','Boot')),beat=b.reading(say('Paddles','Schaufelräder'));let q=0
  s.fast=0
  b.tell(say('One man drives the boat with his feet, and his hands stay free for the helm. Set the pace.','Ein Mann treibt das Boot mit den Füßen, und die Hände bleiben frei für das Steuer. Gib den Takt vor.'))
  return turning(b,m,say('Step on the treadles','Tretbretter treten'),{max:1.6,where:[.22,.8,0],slow:1.2,show:v=>v?num(v*36)+say(' steps a minute',' Tritte je Minute'):say('at rest','in Ruhe')},(past,now)=>{
    s.way+=past*now*3.77;s.drift+=past*now;s.fast=Math.min(1,now);pace(num(now*3.2,1)+' km/h');beat(num(now*36*GEAR)+say(' a minute',' je Minute'))
    if((q+=past*now*3.77)>Math.PI){q=0;knock({f:380,long:.25,loud:.22,q:.6})}
    if(now>.1)b.tell(say('The large toothed wheel turns the small one more than twice as fast. Paddles push without a stroke back through the air, as an oar needs it. Steamers used the same wheels 300 years later.','Das große Zahnrad dreht das kleine mehr als doppelt so schnell. Schaufeln schieben ohne den leeren Weg zurück, den ein Ruder braucht. Dampfer nutzten dieselben Räder 300 Jahre später.'))
  })
}
