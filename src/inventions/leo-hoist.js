import {num,say} from '../labs/bench.js'
import {between,chain,lantern,pegs,rope} from './leonardo.js'
import {knock,wake} from './sound.js'
import {across,brass,dark,drum,iron,oak,pale,place,steel,upright} from './tools.js'
export const look=[40,24,1.15]
const Y=1.0,R=.34,L=.14,D=.075
export function draw(k,o){
  Object.assign(o,{rock:0,turn:0,apart:0})
  k.pad([.1,.04,0],[2.2,.08,1.3],dark,[],.015)
  // Two frames carry the axle of the lever, a third the axle of the rope
  for(const s of [-1,1]){for(const x of [-.3,.3])k.pad([x*.9,.54,s*.52],[.07,1.0,.06],oak,[0,0,-x*.24],.01);k.pad([0,Y,s*.52],[.5,.1,.07],oak,[],.012);k.pad([0,.12,s*.52],[.78,.08,.09],oak,[],.012)}
  for(const z of [-.24,.24])k.pad([.92,.55,z],[.07,.96,.06],oak,[],.01);k.pad([.92,Y+.05,0],[.09,.09,.62],oak,[],.012);k.pad([.92,.12,0],[.1,.08,.7],oak,[],.012);for(const z of [-.52,.52])k.bar([.92,.12,z*.5],[0,.12,z],.03,oak)
  const out=s=>s*o.apart*.42
  // The square axle rocks to and fro with the lever, and with it two hubs with pawls
  k.moves(()=>place(0,Y,0,[0,0,o.rock]),()=>{k.box([0,0,.05],[.07,.07,1.34],dark);k.bar([0,-.12,.66],[0,.82,.66],.024,oak,.018);k.ball([0,.83,.66],.034,brass);k.pad([0,0,.66],[.12,.14,.08],dark,[],.01)})
  for(const s of [-1,1]){
    k.moves(()=>place(0,Y,s*.235+out(s)*1.0,[0,0,o.rock]),()=>{across(k,drum(-.03,.03,.15),dark,[0,0,0],30);for(let i=0;i<3;i++)k.at([0,0,0],[0,0,i*Math.PI*2/3],()=>{k.bar([.12,-.03*s,0],[.205,.05*s,0],.013,steel);k.tube([[.05,.12*s,0],[.12,.115*s,0],[.17,.05*s,0]],.005,iron,{n:6})})})
    // The ring turns only one way: inside are the saw teeth for the pawls, on its side the pegs
    k.moves(()=>place(0,Y,s*.235+out(s)*.55,[0,0,-s*o.turn]),()=>{
      pegs(k,R,20,.055,oak,{side:-s,long:.075,peg:.014,ring:.1,tooth:pale});for(let i=0;i<20;i++){const a=i/20*Math.PI*2;k.at([Math.cos(a)*.225,Math.sin(a)*.225,0],[0,0,a],()=>k.wedge([0,.035,.024],0,[.006,.012,.024],.035,iron))}
    })
  }
  // Lantern pinion between the rings: both drive it the same way
  k.moves(()=>place(R+.0,Y,0,[o.turn*R/L,0,0]),()=>{k.at([0,0,0],[0,0,Math.PI/2],()=>lantern(k,L,8,.13));k.bar([-.09,0,0],[.98,0,0],.026,dark)})
  k.moves(()=>place(.7,Y,0,[o.turn*R/L,0,0]),()=>{k.turned([[-.13,0],[-.13,.13],[-.11,.13],[-.1,D],[.1,D],[.11,.13],[.13,.13],[.13,0]],oak,{n:32});for(let i=0;i<9;i++)k.ring([-.09+i*.0225,0,0],D+.006,.012,rope,[0,Math.PI/2,0],24)})
  const low=()=>.4+(o.turn*R/L*D%.36)
  k.moves(()=>between([.7,low()+.12,D],[.7,Y,D]),()=>k.bar([0,0,0],[0,1,0],.011,rope,.011,8))
  k.moves(()=>place(.7,low(),D),()=>{k.pad([0,-.06,0],[.3,.2,.26],['#9a8f7d','shade'],[],.014);k.box([0,-.06,0],[.31,.02,.27],rope);k.ring([0,.09,0],.03,.008,iron,[],16);for(const x of [-.14,.14])k.bar([x,.04,0],[0,.07,0],.007,rope)})
}
export function use(b,m){
  const {s}=m;let speed=0,now=0,phase=0,apart=0,side=0
  const up=b.reading(say('Load raised','Last gehoben')),force=b.reading(say('Pull for 100 kg','Zug für 100 kg'))
  const slider=b.slider(say('Work the lever','Hebel bewegen'),{min:0,max:1,step:.1,value:0,show:v=>num(v*100)+' %'},v=>{speed=v;wake()})
  b.slider(say('Take apart','Zerlegen'),{min:0,max:1,step:.05,value:0,show:v=>num(v*100)+' %'},v=>{apart=v})
  m.spot(()=>[-Math.sin(s.rock)*.83,Y+Math.cos(s.rock)*.83,.66],.22,()=>{wake();speed=slider.value=speed?0:.6})
  force(num(100*D/L*R/.82)+' kg')
  return past=>{
    s.apart+=(apart-s.apart)*Math.min(1,past*6);now+=(speed-now)*Math.min(1,past*3);if(!speed&&now<.004)now=0
    const before=s.rock;phase+=past*now*3.4;s.rock=.42*Math.sin(phase);const d=Math.abs(s.rock-before);if(s.apart<.12)s.turn+=d
    if(d&&Math.sign(s.rock-before)!==side){side=Math.sign(s.rock-before);knock({f:1500,long:.05,loud:.4})}
    up(num(s.turn*R/L*D*2,2)+' m')
    b.tell(s.apart>.12?say('Beside the assembled hoist Leonardo drew all its parts pulled apart in the right order, one of the first exploded views.','Neben die fertige Winde zeichnete Leonardo alle Teile auseinandergezogen in der richtigen Folge, eine der ersten Explosionszeichnungen.')
      :now?say('Forwards one ring is caught by its pawls, backwards the other. Both turn the pinion the same way, so the load never stops rising.','Vorwärts greifen die Klinken des einen Rings, rückwärts die des anderen. Beide drehen das Ritzel in dieselbe Richtung, so steigt die Last ohne Pause.')
      :say('Move the lever to and fro. The load goes only up.','Bewege den Hebel hin und her. Die Last geht nur nach oben.'))
    m.at(m.clock+past)
  }
}
