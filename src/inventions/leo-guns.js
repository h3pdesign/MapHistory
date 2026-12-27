import {num,say} from '../labs/bench.js'
import {cartwheel,chain,earth,ground,man,puff,stone} from './leonardo.js'
import {knock,wake} from './sound.js'
import {across,brass,dark,drum,iron,oak,pale,place,steel,upright} from './tools.js'
export const look=[-38,26,1.2]
const N=10,PIVOT=[.1,.5,0],turnOf=i=>(i-(N-1)/2)*.092
export function draw(k,o){
  Object.assign(o,{up:.12,fired:Array(N).fill(-1),kick:0})
  ground(k,1.3,earth,.04)
  const cart=()=>place(-o.kick,0,0)
  k.moves(cart,()=>{
    // A light carriage: axle, two trails that meet at the ground, and the arch with the screw
    k.bar([.1,.42,-.62],[.1,.42,.62],.035,oak);for(const s of [-1,1]){k.bar([.12,.42,s*.28],[-1.02,.09,s*.06],.036,oak,.03);k.bar([-.35,.3,s*.19],[-.35,.3,-s*.19],.018,oak)}
    k.pad([-1.02,.08,0],[.12,.07,.2],dark,[],.012);k.ring([-1.12,.1,0],.05,.012,iron,[Math.PI/2,0,0],20)
    for(const s of [-1,1])k.bar([-.42,.27,s*.17],[-.42,.62,s*.1],.022,oak);k.box([-.42,.28,0],[.07,.05,.34],oak)
  })
  for(const s of [-1,1])k.moves(()=>chain(cart(),place(.1,.42,s*.58),place(0,0,0,[0,0,o.kick/.38])),()=>{k.at([0,0,0],[],()=>cartwheel(k,.38,.05,10));across(k,drum(-.07,.07,.03),iron,[0,0,0],14)})
  const bed=()=>chain(cart(),place(...PIVOT,[0,0,o.up]))
  k.moves(bed,()=>{
    // The table of the ten barrels, a fan, turns on the axle
    k.loft([0,.035].map(y=>[[-.55,y,-.2],[.28,y,-.42],[.33,y,0],[.28,y,.42],[-.55,y,.2]]),oak)
    for(let i=0;i<N;i++)k.at([-.55,.085,turnOf(i)*.42],[0,-turnOf(i),0],()=>{
      k.turned([[-.02,0],[-.02,.02],[.0,.043],[.05,.045],[.06,.052],[.09,.052],[.1,.043],[.5,.038],[.51,.044],[.54,.044],[.55,.036],[1.0,.031],[1.02,.042],[1.06,.042],[1.065,.022],[1.0,.021],[.9,0]],brass,{n:18});k.ball([-.035,0,0],.018,brass,{n:10});k.box([.03,.045,0],[.03,.012,.018],dark)
    })
    for(const [x,w] of [[-.42,.44],[.2,.82]])k.box([x,.14,0],[.05,.02,w],iron)
    k.bar([-.5,-.02,0],[-.5,.02,0],.03,iron)
  })
  // The screw that lifts the breech, with its handles
  k.moves(()=>{const y=.5-Math.sin(o.up)*.6;return chain(cart(),place(-.42,y-.36,0,[0,o.up*60,0]))},()=>{upright(k,[[0,0],...Array.from({length:27},(_,i)=>[.01+i*.0125,i%2?.017:.024]),[.35,0]],steel,[0,0,0],14);for(let i=0;i<2;i++){const a=i*Math.PI/2;k.bar([Math.cos(a)*.13,.05,Math.sin(a)*.13],[-Math.cos(a)*.13,.05,-Math.sin(a)*.13],.011,pale)}})
  for(let i=0;i<N;i++){
    const a=turnOf(i),mouth=()=>{const e=o.up;return [PIVOT[0]+(-.55+1.07*Math.cos(a))*Math.cos(e)-.085*Math.sin(e),PIVOT[1]+(-.55+1.07*Math.cos(a))*Math.sin(e)+.085*Math.cos(e),a*.42+1.07*Math.sin(a)]},way=()=>[Math.cos(a)*Math.cos(o.up),Math.sin(o.up)*Math.cos(a),Math.sin(a)]
    k.moves(()=>puff(o.fired[i],mouth(),way().map(v=>v*.42),1.7),()=>{for(const [x,y,z,r] of [[0,0,0,.17],[.13,.05,.05,.12],[-.1,.07,-.05,.11]])k.ball([x,y,z],r,['#efece6','lens'],{n:12})})
    k.moves(()=>{const t=o.fired[i];if(t<=0||t>.35)return place(0,0,0,[],1e-5);const w=way();return place(...mouth().map((v,j)=>v+w[j]*t*4.2))},()=>k.ball([0,0,0],.021,stone,{n:10}))
  }
  man(k,{hip:[-.78,.42,.42],neck:[-.76,.7,.42],hands:[[-.52,.62,.3],[-.78,.42,.62]],feet:[[-.68,.05,.42],[-.9,.05,.45]],size:.7,coat:['#354f6b','shade'],hose:['#8a4a37','shade']})
  k.bar([-.55,.62,.31],[-.2,.72,.2],.007,pale);k.ball([-.2,.72,.2],.012,['#e2562a','shade'],{n:8})
  for(const [x,z] of [[-.75,-.6],[-.62,-.68],[-.86,-.7],[-.74,-.66]])k.ball([x,.075,z],.035,stone,{n:12});upright(k,[[.04,0],[.04,.09],[.14,.105],[.25,.09],[.25,0]],oak,[-.5,0,-.78],22);for(const y of [.09,.2])k.ring([-.5,y,-.78],.099,.006,iron,[Math.PI/2,0,0],24)
}
export function use(b,m){
  const {s}=m;let order='all',wait=[],push=0
  const range=b.reading(say('Barrels loaded','Geladene Rohre')),width=b.reading(say('Fan','Fächer'))
  const slider=b.slider(say('Raise the barrels','Rohre heben'),{min:0,max:24,step:1,value:7,show:v=>num(v)+'°'},v=>{s.up=v*Math.PI/180;m.at()})
  b.choice(say('Fire','Feuern'),[['all',say('Together','Zugleich')],['row',say('One by one','Nacheinander')]],'all',id=>{order=id})
  const key=b.button(say('Fire','Feuer'),()=>{wake();if(s.fired[0]>=0){if(s.fired[N-1]>1.6||s.fired[N-1]<0&&!wait.length){s.fired.fill(-1);knock({f:500,long:.1,loud:.4})}return}wait=s.fired.map((_,i)=>[i,order==='all'?i*.012:i*.22])});key.classList.add('main')
  m.spot(()=>[-.45,.72,0],.25,()=>key.click(),{active:()=>s.fired[0]<0&&!wait.length})
  return past=>{
    wait=wait.filter(w=>{if((w[1]-=past)>0)return true;s.fired[w[0]]=1e-4;push+=order==='all'?.05:.045;knock({f:150,long:.6,loud:order==='all'?.55:1.2,q:.6});return false})
    s.fired.forEach((t,i)=>{if(t>=0)s.fired[i]=t+past});push=Math.max(0,push-past*.35);s.kick+=(Math.min(.16,push)-s.kick)*Math.min(1,past*9)
    const left=s.fired.filter(t=>t<0).length;range(left+say(' of ',' von ')+N);width(num(turnOf(N-1)*2*180/Math.PI)+'°')
    key.textContent=left<N?say('Load again','Neu laden'):say('Fire','Feuer')
    b.tell(left===N?say('Ten light barrels lie side by side and spread like a fan. Set the height with the screw, then fire.','Zehn leichte Rohre liegen nebeneinander und spreizen sich wie ein Fächer. Stelle die Höhe mit der Schraube ein, dann feuere.')
      :say('Instead of one heavy ball that has to hit, ten small ones cover a broad front. Loading all ten again takes long, so he also drew guns with three rows of barrels that turn.','Statt einer schweren Kugel, die treffen muss, decken zehn kleine eine breite Front. Alle zehn neu zu laden dauert lange, darum zeichnete er auch Geschütze mit drei drehbaren Reihen von Rohren.'))
    m.at(m.clock+past)
  }
}
