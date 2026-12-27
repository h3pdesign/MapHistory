import {say} from '../labs/bench.js'
import {chain} from './leonardo.js'
import {knock,wake} from './sound.js'
import {brass,dark,ease,oak,pale,place,upright} from './tools.js'
export const look=[36,14,1.3]
const GOLD=['#b8863a','shade'],MANE=['#8f5a25','fur'],LIGHT=['#d1a558','shade'],STEP=2.6,END=.42
export function draw(k,o){
  Object.assign(o,{way:-.3,open:0,sway:0})
  // The floor of a hall, chequered
  k.pad([0,.03,0],[2.7,.06,1.2],dark,[],.012);for(let i=0;i<9;i++)for(let j=0;j<4;j++)k.box([-1.2+i*.3,.062,-.45+j*.3],[.292,.008,.292],(i+j)%2?['#d6cbb4','shade']:['#7d3a33','shade'])
  const body=()=>place(o.way,.66+.012*Math.cos(o.sway*2),0,[0,.025*Math.sin(o.sway),0])
  k.moves(body,()=>{
    // Trunk of wood, joined from staves and gilded, with the joints to be seen
    k.tube([[-.56,.06,0],[-.42,.09,0],[-.18,.05,0],[.1,.07,0],[.3,.1,0],[.36,.1,0]],[[.09,.1],[.16,.17],[.15,.16],[.18,.2],[.17,.21],[.165,.2]],GOLD,{n:26});for(const [x,w,h] of [[-.42,.166,.176],[-.18,.156,.166],[.1,.186,.206]])k.at([x,x<-.3?.09:x<0?.05:.07,0],[0,Math.PI/2,0],()=>k.ring([0,0,0],1,.03,LIGHT,[],36),[w,h,.2])
    k.tube([[-.6,.1,0],[-.78,.12,.02],[-.9,.26,.03],[-.86,.42,.02],[-.95,.5,0]],[.03,.026,.022,.02,.018],GOLD,{n:12});k.ball([-.98,.52,0],[.075,.05,.05],MANE,{n:16,turn:[0,0,.5]})
    // Key and winding square on the flank
    k.turned([[0,.04],[.012,.04],[.012,0]],brass,{centre:[-.05,.08,.158],turn:[0,-Math.PI/2,0],n:20});k.bar([-.05,.08,.16],[-.05,.08,.24],.01,brass);k.ring([-.05,.08,.27],.035,.009,brass,[0,Math.PI/2,0],20)
    // Mane: rows of carved locks
    for(let r=0;r<4;r++){const n=17-r*1,rad=.215-r*.012;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+r*.2,y=Math.cos(a)*rad,z=Math.sin(a)*rad;if(y<-.1&&Math.abs(z)<.13)continue;const x=.3+r*.055,up=.13+r*.052;k.tube([[x+.03,up+y*.82,z*.82],[x-.02,up+y*1.15,z*1.15],[x-.1,up+y*1.3-.02,z*1.28]],[[.04,.026],[.036,.022],[.008,.006]],MANE,{n:8,steps:3})}}
    // Head
    k.ball([.49,.33,0],[.145,.14,.13],GOLD,{n:26});k.tube([[.54,.31,0],[.63,.285,0],[.69,.275,0]],[[.085,.08],[.072,.065],[.056,.045]],LIGHT,{n:18});k.pad([.66,.235,0],[.1,.03,.085],GOLD,[0,0,.12],.014);k.ball([.735,.3,0],[.022,.02,.032],['#3b231b','shade'],{n:12});k.tube([[.6,.355,0],[.67,.335,0],[.73,.312,0]],[[.034,.016],[.028,.014],[.024,.012]],GOLD,{n:10})
    for(const s of [-1,1]){k.ball([.6,.375,s*.058],.02,['#f0e6c8','enamel'],{n:14});k.ball([.614,.376,s*.062],.011,['#1b1512','enamel'],{n:10});k.tube([[.56,.415,s*.03],[.61,.405,s*.06],[.6,.385,s*.09]],[.012,.014,.008],GOLD,{n:8});k.ball([.46,.45,s*.105],[.022,.05,.042],GOLD,{n:14,turn:[s*.5,0,.2]});for(let i=0;i<3;i++)k.ball([.69,.278-i*.014,s*(.045+.004*i)],.005,dark,{n:6})}
    // The hollow breast behind the doors
    k.box([.3,.02,0],[.1,.26,.24],['#241611','shade'])
  })
  // Two doors in the breast
  for(const s of [-1,1])k.moves(()=>chain(body(),place(.4,.03,s*.125,[0,-s*o.open*2.2,0])),()=>{k.tube([[0,-.12,-s*.062],[.02,.0,-s*.062],[0,.12,-s*.062]],[[.062,.022],[.0635,.03],[.058,.02]],GOLD,{n:18});for(const y of [-.07,.07])k.box([0,y,-s*.004],[.02,.03,.012],brass)})
  // Lilies of France come forward out of the breast
  for(let i=0;i<7;i++){const a=(i-3)*.32,h=.1+.05*Math.cos(a*2)+(i%2)*.05
    k.moves(()=>{const f=ease(o.open,.35+Math.abs(i-3)*.06,1);return f<=0?place(0,0,0,[],1e-5):chain(body(),place(.36+f*.02,.0,0,[0,-a*.9,.6*(1-f)-.55+(i%2)*.3],.3+f*.9))},()=>{
      k.tube([[0,0,0],[h*.7,.03,0],[h*1.6,.04,0]],.006,['#4f7a3d','shade'],{n:7});for(let q=0;q<6;q++){const b=q*Math.PI/3,r=q%2?.05:.056;k.tube([[h*1.6,.04,0],[h*1.6+.045,.04+Math.cos(b)*r*.55,Math.sin(b)*r*.55],[h*1.6+.075,.04+Math.cos(b)*r*1.25,Math.sin(b)*r*1.25]],[[.006,.004],[.019,.006],[.003,.002]],['#fbf8ee','shade'],{n:8,steps:3,across:[0,-Math.sin(b),Math.cos(b)]})}
      for(let q=0;q<3;q++)k.bar([h*1.6+.01,.04,0],[h*1.6+.075,.04+Math.cos(q*2.1)*.014,Math.sin(q*2.1)*.014],.0025,['#e2a21f','shade'],.004,5)
    })}
  // Legs in two parts; those across from each other step together
  for(const [x,s,ph] of [[.24,1,0],[.24,-1,Math.PI],[-.42,1,Math.PI],[-.42,-1,0]]){
    const p=()=>o.sway+ph,upper=()=>chain(body(),place(x,-.0,s*.14,[0,0,.36*Math.sin(p())])),fore=x>0
    const lower=()=>chain(upper(),place(fore?-.02:-.03,-.29,0,[0,0,-(fore?.1:-.05)-.42*Math.max(0,Math.cos(p()))*(o.walk?1:0)-.18*Math.sin(p())]))
    k.moves(upper,()=>{k.tube([[0,.06,0],[fore?.01:.03,-.08,0],[fore?-.01:0,-.2,0],[fore?-.02:-.03,-.29,0]],[[.1,.07],[fore?.085:.115,.07],[.062,.05],[.045,.042]],GOLD,{n:16});k.ball([fore?-.02:-.03,-.29,0],.047,brass,{n:14})})
    k.moves(lower,()=>{k.tube([[0,0,0],[0,-.12,0],[.005,-.25,0]],[.043,.034,.036],GOLD,{n:14});k.tube([[-.03,-.27,0],[.03,-.265,0],[.09,-.28,0]],[[.045,.028],[.052,.032],[.03,.02]],GOLD,{n:14});for(let q=-1;q<2;q++)k.ball([.105,-.283,q*.027],[.026,.02,.017],LIGHT,{n:10})})
  }
}
export function use(b,m){
  const {s}=m;let goes=false,opens=0,beat=0
  s.way=-.42;s.walk=0
  const key=b.button(say('Let the lion walk','Den Löwen laufen lassen'),()=>{wake();if(opens>=1){opens=0;s.open=0;s.way=-.42;s.sway=0;goes=false;m.at();return}goes=true});key.classList.add('main')
  m.spot(()=>[s.way-.05,.8,.27],.22,()=>key.click(),{active:()=>!goes&&!opens})
  const way=b.reading(say('State','Zustand'))
  return past=>{
    s.walk=goes?1:0
    if(goes){s.way+=past*.17;s.sway+=past*STEP;if((beat+=past*STEP)>Math.PI/2){beat=0;knock({f:700,long:.05,loud:.4})}if(s.way>=END-.1){goes=false;opens=.001;knock({f:1200,long:.08,loud:.5})}}
    else if(opens){s.sway+=(Math.round(s.sway/Math.PI)*Math.PI-s.sway)*Math.min(1,past*4);opens=Math.min(1,opens+past*.55);s.open=opens}
    way(goes?say('walking','läuft'):opens?say('breast open','Brust offen'):say('wound up','aufgezogen'));key.textContent=opens>=1?say('Wind up again','Neu aufziehen'):say('Let the lion walk','Den Löwen laufen lassen')
    b.tell(opens?say('Lilies, the flowers of the kings of France, fill the breast. The lion stood for Florence, which wished for the friendship of the new king Francis I.','Lilien, die Blumen der Könige von Frankreich, füllen die Brust. Der Löwe stand für Florenz, das die Freundschaft des neuen Königs Franz I. suchte.')
      :goes?say('It walked a few steps before the king, by the force of springs, as those who saw it told.','Er lief einige Schritte vor dem König, getrieben von Federn, wie Augenzeugen erzählten.')
      :say('The lion greeted the king at a feast in Lyon in 1515. No drawing of it survives; its shape and its legs here are invented.','Der Löwe begrüßte 1515 den König bei einem Fest in Lyon. Keine Zeichnung ist erhalten; Gestalt und Beine sind hier erfunden.'))
    m.at(m.clock+past)
  }
}
