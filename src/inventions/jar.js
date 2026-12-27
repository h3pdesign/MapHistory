import {num,say} from '../labs/bench.js'
import {knock,ring,steady,wake} from './sound.js'
import {brass,dark,drum,ease,gone,oak,place,upright} from './tools.js'
export const motion=['Discharge','Entladen'],look=[22,12,1]
const foil=['#b4babc','bright'],flash=['#dff2ff','shade']
export function draw(k,o){
  // The tongs touch the outer foil and swing towards the ball until the spark jumps.
  const near=t=>o.using?o.near:ease(t%3.2,.3,1.3)-ease(t%3.2,2.1,3)
  k.pad([.12,.045,0],[1.75,.09,.86],dark,[],.03);upright(k,[[.09,0],[.09,.4],[.115,.41],[.13,.38],[.13,0]],oak,[-.2,0,0],44)
  upright(k,[[.13,0],[.13,.33],[.15,.35],[1.02,.35],[1.12,.31],[1.18,.23],[1.24,.21],[1.33,.215],[1.35,.235],[1.37,.215],[1.37,.195],[1.24,.19],[1.12,.29],[1.02,.33],[.16,.33],[.16,0]],['#cfe6e2','lens'],[-.2,0,0],48)
  // Foil outside and inside, up to two thirds of the height
  upright(k,[[.132,.3],[.14,.353],[.82,.355],[.82,.35],[.15,.35]],foil,[-.2,0,0],48);upright(k,[[.165,.31],[.8,.328],[.8,.324],[.17,.3]],foil,[-.2,0,0],48)
  upright(k,[[1.27,0],[1.27,.19],[1.38,.2],[1.44,.19],[1.46,.05],[1.46,0]],['#8a5a35','wood'],[-.2,0,0],36)
  upright(k,drum(.55,1.72,.017),brass,[-.2,0,0],14);k.ball([-.2,1.78,0],.085,brass,{n:28})
  for(let i=0;i<9;i++)k.ring([-.2,.53-i*.038,0],.022,.006,brass,[0,i%2?Math.PI/2:0,0],14)
  // Tongs with a glass handle
  k.moves(t=>place(.62,.95,0,[0,0,.16-.16*near(t)]),()=>{
    k.tube([[-.42,-.4,0],[-.3,-.46,0],[-.1,-.32,0],[0,0,0],[-.1,.45,0],[-.38,.76,0],[-.7,.79,0]],.016,brass,{n:10,steps:8})
    k.ball([-.43,-.39,0],.045,brass,{n:18});k.ball([-.7,.79,0],.045,brass,{n:18})
    k.turned([[0,0],[.02,.03],[.1,.026],[.5,.026],[.52,.034],[.54,0]],['#cfe6e2','lens'],{n:18});k.turned(drum(.02,.1,.03),brass,{n:18})
  })
  for(const [a,b] of [[1.14,1.24],[1.29,1.36]])k.moves(t=>o.using?o.spark>.02&&a<1.2===!o.turn?place(-.12,1.775,0,[],.5+o.spark):gone():t%3.2>a&&t%3.2<b?place(-.12,1.775,0):gone(),()=>{
    const p=[[0,0,0],[.012,.014,.01],[.022,-.012,-.008],[.034,.012,.006],[.046,-.004,0]];p.slice(1).forEach((q,i)=>k.bar(p[i],q,.006,flash,.006,6));k.ball([.022,0,0],.085,['#a9d8ff','gem'],{n:12})
  })
  upright(k,[[.09,0],[.09,.1],[.12,.1],[.14,.03],[.16,0]],dark,[.62,0,0],28);upright(k,drum(.14,.95,.02),['#cfe6e2','lens'],[.62,0,0],18);k.turned(drum(-.03,.03,.05),brass,{centre:[.62,.95,-.02],turn:[0,Math.PI/2,0],n:20})
}
/** Charged with a rubbed glass rod, discharged with the tongs. */
export function use(b,m){
  const {s}=m,crackle=steady({f:4200,q:1.2})
  Object.assign(s,{using:true,near:0,spark:0,turn:0})
  let charge=0,rubbing=false,going=-1
  const full=b.reading(say('Charge','Ladung'))
  const fire=()=>{if(going<0){wake();going=0}},tell=text=>b.tell(text)
  m.hold(say('Rub and charge','Reiben und laden'),()=>{wake();rubbing=true;tell(say('The charge runs down the chain to the inner foil. The outer foil gathers the opposite one, and the glass keeps them apart.','Die Ladung läuft über die Kette zur inneren Folie. Die äußere sammelt die entgegengesetzte, und das Glas hält sie getrennt.'))},()=>{rubbing=false}).classList.add('main')
  b.button(say('Discharge','Entladen'),fire)
  m.spot([-.2,1.78,0],.2,()=>{wake();rubbing=true},{release:()=>{rubbing=false}});m.spot([.74,.98,0],.2,fire)
  b.onEnd(()=>crackle.stop())
  tell(say('Hold the button to charge the jar, then bring the tongs to the ball.','Halte den Knopf gedrückt, um die Flasche zu laden, dann führe die Zange zur Kugel.'))
  return past=>{
    charge=Math.max(0,Math.min(1,charge+(rubbing&&going<0?past*.3*(1.15-charge):-past*.003)));crackle.set(rubbing?.012+charge*.03:0,1)
    if(going>=0){
      const before=going;going+=past;s.near=ease(going,0,.7)-ease(going,1.2,2)
      if(before<.68&&going>=.68){
        if(charge>.05){
          s.spark=charge;knock({f:3600,long:.05+charge*.12,loud:.4+charge*.6,q:.7});knock({f:700,long:.12,loud:charge});if(charge>.5)ring({f:1900,long:.25,loud:.05})
          tell(charge<.4?say('A small spark. Charge the jar longer.','Ein kleiner Funke. Lade die Flasche länger.'):say('The whole charge leaps over at once, with a flash and a bang. In 1746 Nollet sent such a blow through 180 soldiers who held hands, and all of them jumped.','Die ganze Ladung springt auf einmal über, mit Blitz und Knall. 1746 schickte Nollet einen solchen Schlag durch 180 Soldaten, die sich an den Händen hielten, und alle zuckten zusammen.'))
          charge=0
        }else tell(say('Nothing happens. The jar is empty.','Nichts geschieht. Die Flasche ist leer.'))
      }
      if(going>2){going=-1;s.near=0}
      s.spark*=Math.exp(-past*9);s.turn=Math.floor(going*30)%2;m.at()
    }
    full(num(charge*100)+' %')
  }
}
