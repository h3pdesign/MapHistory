import {num,say} from '../labs/bench.js'
import {chain,lerp} from './leonardo.js'
import {knock,wake} from './sound.js'
import {brass,dark,drum,iron,oak,pale,place,steel,upright} from './tools.js'
export const look=[24,34,1.25]
const R=.3,B=.062,N=8,X=[-.55,.55],TAU=Math.PI*2
export function draw(k,o){
  Object.assign(o,{a:[0,0],lift:.55})
  k.pad([0,.05,0],[2.2,.1,1.06],dark,[],.02)
  for(const [i,x] of X.entries()){
    // Below: a bench with a ring-shaped groove
    upright(k,[[.1,0],[.1,.42],[.13,.44],[.2,.44],[.23,.42],[.23,R+.07],[.215,R+.045],[.21,R],[.215,R-.045],[.23,R-.07],[.23,.05],[.23,0]],oak,[x,0,0],64)
    k.bar([x,.1,0],[x,.98,0],.022,steel,.018,18)
    const high=()=>.21+2*B+(i?-.075:0)+o.lift*.34
    k.moves(()=>place(x,high(),0,[0,o.a[i],0]),()=>{
      upright(k,[[0,.03],[0,R-.05],[.004,R],[0,R+.05],[0,.4],[.02,.42],[.07,.42],[.09,.4],[.09,.03],[0,.03]],i?oak:pale,[0,0,0],64)
      for(let q=0;q<4;q++){const t=q*TAU/4+.4;k.bar([Math.cos(t)*.42,.045,Math.sin(t)*.42],[Math.cos(t)*.58,.045,Math.sin(t)*.58],.017,dark)}
      // The load: iron balls in a tray, and a pointer
      k.ring([0,.1,0],.26,.02,dark,[Math.PI/2,0,0],40);for(let q=0;q<6;q++){const t=q*TAU/6;k.ball([Math.cos(t)*.17,.16,Math.sin(t)*.17],.07,iron,{n:16})}
      k.box([.34,.095,0],[.1,.01,.025],['#b43c2c','shade'])
    })
  }
  // Eight balls run in the groove. A spool with a hollow waist stands between each pair, so that they never touch.
  for(let i=0;i<N;i++){
    const at=()=>i/N*TAU+o.a[0]/2,between=()=>at()+TAU/N/2
    k.moves(()=>chain(place(X[0],0,0,[0,at(),0]),place(R,.21+B,0,[0,0,0]),place(0,0,0,[0,0,-o.a[0]*R/2/B])),()=>{k.ball([0,0,0],B,brass,{n:22});k.ring([0,0,0],B*.995,.0022,dark,[],24)})
    k.moves(()=>chain(place(X[0],0,0,[0,between(),0]),place(R,.21+B,0),place(0,0,0,[0,-o.a[0]*2,0])),()=>upright(k,[[-B*.72,0],[-B*.72,.05],[-B*.6,.05],[-.012,.03],[.012,.03],[B*.6,.05],[B*.72,.05],[B*.72,0]],dark,[0,0,0],20))
  }
  k.ring([X[1],.232,0],R,.014,['#6b4526','wood'],[Math.PI/2,0,0],56)
  for(const [i,x] of X.entries())k.box([x,.115,.5],[.34,.03,.05],i?oak:brass)
}
export function use(b,m){
  const {s}=m,w=[0,0],MU=[.09,1.5];let lift=.55
  const names=[say('On balls','Auf Kugeln'),say('Wood on wood','Holz auf Holz')],reads=names.map(n=>b.reading(n)),count=[0,0]
  const slider=b.slider(say('Lift the plates','Platten heben'),{min:0,max:1,step:.05,value:.55,show:v=>num(v*100)+' %'},v=>{lift=v})
  const push=b.button(say('Push both','Beide anstoßen'),()=>{wake();lift=0;slider.value=0;count.fill(0);w.fill(3.6);knock({f:500,long:.12,loud:.5})});push.classList.add('main')
  m.spot(()=>[X[0]+.5,.4+s.lift*.34,.0],.24,()=>push.click(),{active:()=>w[0]===0})
  return past=>{
    s.lift=lerp(s.lift,lift,Math.min(1,past*6))
    w.forEach((v,i)=>{if(!v)return;const n=Math.max(0,v-MU[i]*past);w[i]=n;s.a[i]+=(v+n)/2*past;count[i]+=(v+n)/2*past/TAU})
    reads.forEach((r,i)=>r(num(count[i],1)+say(' turns',' Drehungen')))
    b.tell(w[0]&&!w[1]?say('The plate on bare wood has stopped. The one on balls runs on, for they roll and hardly rub.','Die Platte auf blankem Holz steht. Die auf Kugeln läuft weiter, denn sie rollen und reiben kaum.')
      :w[0]?say('Both got the same push.','Beide bekamen denselben Stoß.'):count[0]?say('Balls that touch each other rub, because their sides run against each other. So he put a spool with a hollow waist between each pair.','Kugeln, die sich berühren, reiben aneinander, weil ihre Seiten gegeneinander laufen. Darum setzte er zwischen je zwei eine Spule mit hohler Taille.')
      :say('Two plates carry the same load of iron. The left one lies on eight balls, the right one on wood. Push both.','Zwei Platten tragen dieselbe Last aus Eisen. Die linke liegt auf acht Kugeln, die rechte auf Holz. Stoße beide an.'))
    m.at(m.clock+past)
  }
}
