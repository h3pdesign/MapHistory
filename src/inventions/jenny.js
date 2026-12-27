import {num,say} from '../labs/bench.js'
import {knock} from './sound.js'
import {turning} from './use.js'
import {across,brass,dark,drum,ease,iron,oak,pale,place,steel,stretch,upright} from './tools.js'
export const motion=['Spin','Spinnen'],look=[36,20,1.02]
const wool=['#e9dfc8','cloth'],cord=['#8d7a58','cloth'],rows=Array.from({length:8},(_,i)=>-.315+i*.09)
export function draw(k){
  // In six seconds the clasp draws the threads out while the wheel twists them, then it goes back and the threads are wound up.
  const clasp=t=>{const s=t%8;return .36-1.12*(ease(s,.2,5)-ease(s,5.6,7.8))},wheel=t=>t*2.6,tip=[.86,1.02]
  for(const s of [-1,1]){
    const z=s*.47
    for(const x of [-.96,.96])k.pad([x,.43,z],[.085,.86,.085],oak,[],.01)
    k.pad([0,.83,z],[2.06,.085,.075],oak,[],.01);k.pad([0,.26,z],[1.92,.07,.06],oak,[],.01)
    k.box([-.05,.876,z],[1.6,.008,.022],steel)
  }
  for(const x of [-.96,.96])for(const y of [.26,.72])k.pad([x,y,0],[.07,.07,.9],oak,[],.01)
  // Spindles in a row, each with a cop of yarn and a whorl for its cord
  k.pad([.86,.6,0],[.13,.05,.86],oak,[],.01);k.pad([.86,.8,0],[.07,.03,.86],oak,[],.008)
  for(const z of rows)k.moves(t=>place(.86,.6,z,[0,wheel(t)*9,0]),()=>{
    upright(k,[[.02,.004],[.03,.009],[.36,.008],[.42,.003],[.42,0]],steel,[0,0,0],10);upright(k,[[.08,0],[.08,.022],[.09,.014],[.11,.014],[.12,.022],[.12,0]],dark,[0,0,0],14)
    upright(k,[[.225,0],[.225,.012],[.26,.028],[.33,.024],[.38,.009],[.38,0]],wool,[0,0,0],14);k.box([.0225,.3,0],[.006,.05,.006],['#c9b98f','cloth'])
  })
  // Drum below them, driven by the great wheel
  k.moves(t=>place(.56,.56,0,[0,0,-wheel(t)*3]),()=>{across(k,drum(-.4,.4,.06),pale,[0,0,0],26);across(k,drum(-.5,.62,.014),steel,[0,0,0],10);across(k,[[.54,0],[.54,.075],[.555,.06],[.575,.06],[.59,.075],[.59,0]],dark);for(let i=0;i<4;i++)k.at([0,0,0],[0,0,i*Math.PI/2],()=>k.box([.0585,0,0],[.006,.012,.8],dark))})
  for(const z of [-.44,.44])k.box([.56,.56,z],[.09,.12,.05],oak)
  for(const z of [-.44,.44])k.box([.56,.42,z*1.02],[.05,.3,.045],oak)
  for(const z of rows)for(const s of [-1,1])k.bar([.56,.56+s*.058,z],[.86,.7,z+s*.013],.003,cord,.003,5)
  const W=[-.12,.93,.565],R=.5
  k.pad([W[0],.68,.53],[.1,.62,.05],oak,[],.01)
  k.moves(t=>place(...W,[0,0,-wheel(t)]),()=>{
    k.ring([0,0,0],R,.024,pale,[],72);k.ring([0,0,0],R-.028,.018,oak,[],72);across(k,[[-.05,0],[-.05,.06],[-.02,.075],[.03,.075],[.05,.05],[.05,0]],oak);across(k,drum(-.08,.13,.018),iron,[0,0,0],12)
    for(let i=0;i<12;i++){const a=i*Math.PI/6;k.bar([Math.cos(a)*.06,Math.sin(a)*.06,0],[Math.cos(a)*(R-.03),Math.sin(a)*(R-.03),0],.014,oak,.01,8)}
    k.box([.11,0,.115],[.26,.03,.02],iron);across(k,[[.12,0],[.12,.014],[.15,.022],[.24,.018],[.26,.022],[.27,0]],pale,[.23,0,0],14)
  })
  // The driving cord runs round both.
  for(const s of [-1,1])k.bar([W[0]+(s>0?.09:-.18)*.4,W[1]+s*(R+.02),W[2]],[.56,.56+s*.062,W[2]],.005,cord,.005,6)
  // Rovings below, and the clasp on small wheels that holds the threads
  k.pad([-.1,.36,0],[.75,.03,.86],oak,[],.008)
  rows.forEach((z,i)=>upright(k,[[0,0],[0,.036],[.012,.036],[.02,.03],[.1,.036],[.18,.026],[.2,.03],[.21,0]],i%2?wool:['#dccfb1','cloth'],[i%2?.08:-.24,.375,z],18))
  k.moves(t=>place(clasp(t),0,0),()=>{
    for(const y of [.935,.975])k.pad([0,y,0],[.09,.034,1.02],y>.95?dark:oak,[],.008)
    for(const s of [-1,1])for(const x of [-.07,.07])across(k,drum(-.014,.014,.032),brass,[x,.912,s*.47],18)
    for(const s of [-1,1])k.box([0,.918,s*.5],[.2,.026,.02],iron)
    k.at([0,.99,0],[],()=>k.pad([0,.03,0],[.035,.05,.2],pale,[],.012))
  })
  const thread=z=>k.bar([0,0,z],[1,0,z],.0035,wool,.0035,5)
  k.moves(t=>stretch([clasp(t),.956],tip),()=>rows.forEach(thread))
  for(const odd of [0,1])k.moves(t=>stretch([odd?.08:-.24,.585],[clasp(t),.956]),()=>rows.forEach((z,i)=>i%2===odd&&thread(z)))
}
export function use(b,m){
  let long=0,beat=0
  const jenny=b.reading(say('Thread from the jenny','Garn der Jenny')),wheel=b.reading(say('From a spinning wheel','Vom Spinnrad'))
  b.tell(say('One hand turns the wheel, the other pulls the clasp. Eight spindles twist eight threads at once, where a spinning wheel makes one. Spinners who feared for their bread broke into Hargreaves’s house and smashed his machines.','Eine Hand dreht das Rad, die andere zieht die Klemme. Acht Spindeln drehen acht Fäden zugleich, wo ein Spinnrad einen macht. Spinner, die um ihr Brot fürchteten, drangen in Hargreaves’ Haus ein und zerschlugen seine Maschinen.'))
  return turning(b,m,say('Turn the wheel','Rad drehen'),{max:2.5,step:.1,value:0,where:[.05,.87,.7],reach:.25,show:v=>num(v*25)+say(' a minute',' je Minute')},(past,now)=>{
    // Thread is made while the clasp goes out, not while it comes back.
    const at=m.clock%8;if(at>.2&&at<5)long+=past*now*.23
    wheel(num(long,1)+' m');jenny(num(long*8,1)+' m');if((beat+=past*now)>.6){beat=0;knock({f:480,long:.05,loud:.13})}
  })
}
