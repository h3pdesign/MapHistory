import {num,say} from '../labs/bench.js'
import {chain,rope} from './leonardo.js'
import {brass,dark,iron,oak,pale,paper,place,steel,upright} from './tools.js'
export const look=[20,14,1.25]
const TOP=1.46,ARM=.5,HIGH=.5
export function draw(k,o){
  Object.assign(o,{tilt:0,wet:0})
  k.pad([0,.05,0],[1.6,.1,.62],dark,[],.02);k.pad([0,.13,-.12],[1.2,.06,.26],oak,[],.014)
  // A post with an arm from which everything hangs, and behind it the scale
  k.pad([0,.82,-.18],[.07,1.36,.06],oak,[],.012);for(const s of [-1,1])k.bar([s*.26,.16,-.18],[0,.5,-.18],.018,oak);k.pad([0,TOP,-.08],[.12,.12,.2],oak,[],.012)
  k.loft([0,.012].map(z=>[...Array.from({length:17},(_,i)=>{const a=-Math.PI/2-.4+i/16*.8;return [Math.cos(a)*.86,TOP+Math.sin(a)*.86,z-.14]}),...Array.from({length:17},(_,i)=>{const a=-Math.PI/2+.4-i/16*.8;return [Math.cos(a)*.7,TOP+Math.sin(a)*.7,z-.14]})]),paper)
  for(let i=0;i<=20;i++){const a=-Math.PI/2-.36+i/20*.72,l=i%5?.03:.06;k.at([Math.cos(a)*(.845-l/2),TOP+Math.sin(a)*(.845-l/2),-.124],[0,0,a],()=>k.box([0,0,0],[l,i%5?.004:.007,.004],['#4b3423','shade']))}
  // The plumb line always hangs upright
  k.bar([0,TOP,.05],[0,TOP-.94,.05],.004,rope);k.turned([[-.06,0],[-.04,.022],[.03,.03],[.05,0]],brass,{centre:[0,TOP-.98,.05],turn:[0,0,Math.PI/2],n:16});k.bar([0,TOP,-.1],[0,TOP,.07],.014,steel)
  // The balance is a triangle of laths, as on the sheet
  const beam=()=>place(0,TOP,0,[0,0,o.tilt]),low=-HIGH
  k.moves(beam,()=>{
    for(const s of [-1,1]){k.bar([0,.01,0],[s*ARM,low,0],.02,pale,.017);k.ring([s*ARM,low-.03,0],.014,.004,iron,[],14);k.ball([s*ARM,low,0],.026,oak,{n:14})}
    k.pad([0,low,0],[ARM*2,.034,.03],pale,[],.01);k.ball([0,0,0],[.04,.04,.03],brass,{n:18});k.bar([0,low,-.02],[0,low-.13,-.1],.007,iron,.003);k.wedge([-.012,.012,.004],low-.17,[-.001,.001,.004],low-.12,['#a8362a','shade'])
  })
  // Two bowls hang from the ends: cotton on the left, wax on the right
  for(const s of [-1,1]){
    const end=()=>{const c=Math.cos(o.tilt),q=Math.sin(o.tilt),x=s*ARM,y=low-.03;return [x*c-y*q,TOP+x*q+y*c,0]}
    k.moves(()=>place(...end()),()=>{
      for(let i=0;i<3;i++){const a=i*Math.PI*2/3+.5;k.bar([0,0,0],[Math.cos(a)*.14,-.31,Math.sin(a)*.14],.0035,rope,.0035,6)}
      upright(k,[[-.355,0],[-.35,.06],[-.33,.115],[-.305,.145],[-.3,.15],[-.31,.138],[-.335,.1],[-.345,.05],[-.346,0]],brass,[0,0,0],36)
      if(s>0){for(let i=0;i<3;i++)k.ball([Math.cos(i*2.1)*.045,-.28+i*.012,Math.sin(i*2.1)*.045],[.055,.05,.05],['#e3c069','gem'],{n:20})}
    })
    if(s<0)k.moves(()=>chain(place(...end()),place(0,-.28,0,[],1+o.wet*.09)),()=>{for(let i=0;i<11;i++){const a=i*2.4,r=.02+.075*Math.sqrt(i/11);k.ball([Math.cos(a)*r,.012+.05*(1-r/.1)+(i%3)*.012,Math.sin(a)*r],[.05,.045,.05],['#f4f1ea','fur'],{n:14})}})
  }
  // Drops gather on the sill as the air grows damp
  for(let i=0;i<14;i++){const x=-.55+(i*.37)%1.1,z=.02+(i*.19)%.12;k.moves(()=>place(x,.162,z-.14,[],Math.max(1e-4,Math.min(1,o.wet*1.6-.4-i*.05))),()=>k.ball([0,0,0],[.014,.007,.014],['#bcd6dc','lens'],{n:10}))}
}
export function use(b,m){
  const {s}=m;let wet=.4,now=.4,swing=0,v=0
  const cotton=b.reading(say('Cotton','Baumwolle')),air=b.reading(say('Air','Luft'))
  b.slider(say('Dampness of the air','Feuchte der Luft'),{min:0,max:1,step:.05,value:.4,show:x=>num(x*100)+' %'},x=>{wet=x})
  return past=>{
    // Cotton takes up about a tenth of its weight in water in damp air, slowly
    now+=(wet-now)*Math.min(1,past*.8);const goal=(now-.4)*.5;v+=((goal-swing)*16-v*2.2)*past;swing+=v*past;s.tilt=swing;s.wet=now
    cotton(num(100+(now-.4)*18,1)+' g');air(wet>.75?say('rain is near','Regen naht'):wet<.3?say('dry','trocken'):say('fair','heiter'))
    b.tell(now>.6?say('Cotton draws water from the air and grows heavier, wax does not. The beam sinks: "a way to see when the weather breaks", he wrote beside it.','Baumwolle zieht Wasser aus der Luft und wird schwerer, Wachs nicht. Der Balken sinkt: „Art zu sehen, wann das Wetter umschlägt“, schrieb er daneben.')
      :now<.25?say('In dry air the cotton gives its water back and the wax weighs more.','In trockener Luft gibt die Baumwolle ihr Wasser wieder ab, und das Wachs wiegt mehr.')
      :say('Cotton on the left and wax on the right weigh the same. Make the air damper.','Baumwolle links und Wachs rechts wiegen gleich viel. Mach die Luft feuchter.'))
    m.at(m.clock+past)
  }
}
