import {num,say} from '../labs/bench.js'
import {knock,wake} from './sound.js'
import {dark,ease,oak,pale,place} from './tools.js'
export const look=[-32,22,1.1]
// One flat arch: half the span is 1.12. The deck climbs gently, the ends spread like a swallow's tail against the push of the wind.
const N=31,HALF=1.12,SEA=.22,rise=x=>SEA+.02+.36*(1-(x/HALF)**2),top=x=>SEA+.445-.27*(Math.abs(x)/1.3)**1.7,wide=x=>.075+.27*(Math.abs(x)/HALF)**2.6
export function draw(k,o){
  Object.assign(o,{laid:1,frame:0,apart:0,fall:0})
  k.pad([0,.05,0],[3.0,.1,1.5],dark,[],.015);k.box([0,.15,0],[2.94,.11,1.44],['#3a7382','shade']);k.box([0,SEA-.01,0],[2.94,.012,1.44],['#7db8c0','lens'])
  // Shores that can be drawn apart, with a few houses
  for(const s of [-1,1])k.moves(()=>place(s*o.apart*.035,0,0),()=>{
    k.loft([[.1,1.09],[SEA+.04,1.13]].map(([y,x])=>[[s*x,y,-.7],[s*1.44,y,-.7],[s*1.44,y,.7],[s*x,y,.7]]),['#a08d63','shade']);k.loft([[SEA+.02,1.14,.4],[SEA+.115,1.2,.34]].map(([y,x,w])=>[[s*x,y,-w],[s*1.43,y,-w],[s*1.43,y,w],[s*x,y,w]]),['#8d9a5c','shade'])
    for(const [x,z,h] of [[1.3,.52,.1],[1.24,.62,.07],[1.37,.62,.13],[1.3,-.5,.09],[1.38,-.6,.12],[1.24,-.62,.08]]){k.box([s*x,SEA+.04+h/2,z],[.08,h,.075],['#e0d2b4','shade']);k.at([0,0,z],[],()=>k.wedge([s*x-.045,s*x+.045,.042],SEA+.04+h,[s*x-.004,s*x+.004,.042],SEA+.075+h,['#a5533c','shade']))}
    if(s<0){k.ball([s*1.34,SEA+.15,.3],[.055,.05,.055],['#8fa3a8','shade'],{n:16,to:Math.PI/2});k.box([s*1.34,SEA+.125,.3],[.11,.055,.11],['#e0d2b4','shade']);for(const z of [.225,.375]){k.bar([s*1.34,SEA+.1,z],[s*1.34,SEA+.27,z],.008,['#efe6d0','shade'],.007,8);k.bar([s*1.34,SEA+.27,z],[s*1.34,SEA+.3,z],.008,['#8fa3a8','shade'],.001,8)}}
  })
  // The stones: each is a slice from one side of the arch to the other
  const edge=i=>-HALF+2*HALF*i/N
  for(let i=0;i<N;i++){
    const x0=edge(i),x1=edge(i+1),c=(x0+x1)/2,cy=(rise(c)+top(c))/2,from=Math.min(i,N-1-i),turn=(i*.618%1-.5)
    const pose=()=>{
      const f=ease(o.laid*(Math.floor(N/2)+1.5),from,from+1);if(f<=0)return place(0,0,0,[],1e-5)
      if(o.fall>0&&from>1){const t=Math.max(0,o.fall-(.5-from/N)*.6),y=Math.max(SEA-.16,cy-t*t*1.5);return place(c+turn*t*.12,y,0,[turn*t*1.4,0,turn*t*2])}
      // When the shores give way the crown sinks a little and the ends turn: the arch bends, but it does not break
      return place(c+o.apart*.035*(c/HALF),cy+.5*(1-f)-o.apart*.022*(1-(c/HALF)**2),0,[0,0,o.apart*.03*Math.sign(c)*(1-Math.abs(c/HALF))])
    }
    k.moves(pose,()=>{
      const cut=(x,q)=>{const s=.0014*q,w=wide(x),W=w+.012,r=rise(x)-cy,t=top(x)-cy;return [[x-c+s,r,-w*.8],[x-c+s,r,w*.8],[x-c+s,r+.018,w],[x-c+s,t-.02,W],[x-c+s,t,W],[x-c+s,t,-W],[x-c+s,t-.02,-W],[x-c+s,r+.018,-w]]}
      k.loft([cut(x0,1),cut(c,0),cut(x1,-1)],i%2?['#b7a98c','shade']:['#a8997b','shade'])
      for(const s of [-1,1]){k.loft([x0,x1].map(x=>{const w=wide(x);return [[x-c,top(x)-cy-.002,s*(w+.004)],[x-c,top(x)-cy+.022,s*(w+.004)],[x-c,top(x)-cy+.022,s*(w-.008)],[x-c,top(x)-cy-.002,s*(w-.008)]]}),['#cbbd9e','shade'])}
    })
  }
  // Timber that carries the stones until the last one is set
  k.moves(()=>o.frame>.01?place(0,-(1-o.frame)*.42,0):place(0,0,0,[],1e-5),()=>{
    for(let i=0;i<13;i++){const x=-.96+i*.16,y=rise(x)-.016;for(const z of [-1,1]){k.bar([x,.12,z*Math.min(.16,wide(x)*.7)],[x,y,z*Math.min(.16,wide(x)*.7)],.009,oak,.009,8);if(i<12){const X=x+.16,Y=rise(X)-.016,w=Math.min(.16,wide(X)*.7);k.bar([x,y,z*Math.min(.16,wide(x)*.7)],[X,Y,z*w],.009,pale,.009,8);k.bar([x,SEA+.03,z*Math.min(.16,wide(x)*.7)],[X,Y-.02,z*w],.006,oak,.006,6)}}k.bar([x,y,-wide(x)],[x,y,wide(x)],.008,pale,.008,8)}
  })
  // A ship with its mast up goes through
  k.moves(t=>place(.02,SEA-.012+.003*Math.sin(t*1.6),((t*.05+.62)%1.24-.62)*(o.frame>.01?0:1)+(o.frame>.01?.58:0),[0,-Math.PI/2,.02*Math.sin(t)]),()=>{const r=(x,w,l,h)=>[[x,l,-w*.4],[x,l,w*.4],[x,h,w],[x,h,-w]];k.loft([r(-.085,.018,.008,.05),r(-.05,.03,0,.034),r(.04,.028,0,.03),r(.09,.004,.015,.048)],oak);k.bar([0,.02,0],[0,.24,0],.004,pale,.003,8);k.loft([[.1,.05],[.15,.055],[.2,.035]].map(([y,w])=>[[.012,y,-w],[.012,y,w],[.008,y,w],[.008,y,-w]]),['#efe6d0','shade'])})
}
export function use(b,m){
  const {s}=m;let goal=0,frame=1,apart=0,broke=false;s.laid=0;s.frame=1
  const count=Math.floor(N/2)+1.5,stones=b.reading(say('Rings of stone','Ringe aus Stein')),shore=b.reading(say('Shores moved by','Ufer verschoben um'))
  const slider=b.slider(say('Lay the stones','Steine setzen'),{min:0,max:1,step:.05,value:0,show:v=>num(v*100)+' %'},v=>{wake();if(broke){broke=false;s.fall=0;frame=1;apart=0;s.laid=0}goal=v})
  const key=b.button(say('Lay the stones','Steine setzen'),()=>{wake();if(broke||!frame){broke=false;s.fall=0;frame=1;apart=0;s.laid=0;goal=slider.value=0;return}if(goal<.01){goal=slider.value=1;return}frame=0;knock({f:400,long:.3,loud:.5})});key.classList.add('main')
  const pull=b.button(say('Pull the shores apart','Ufer auseinanderziehen'),()=>{wake();if(frame||broke)return;apart=apart?0:1;knock({f:90,long:1.2,loud:1.1,q:.5})})
  m.spot(()=>[0,.86,0],.24,()=>{if(s.laid<.99){goal=slider.value=1;wake()}else key.click()},{active:()=>!!frame&&(s.laid<.01||s.laid>.99)})
  let last=0
  return past=>{
    s.laid+=Math.max(-past,Math.min(past*.22,goal-s.laid));const n=Math.min(N,Math.max(0,Math.floor(s.laid*count))*2);if(n>last)knock({f:900,long:.07,loud:.45});last=n
    s.frame+=(frame-s.frame)*Math.min(1,past*2.2);if(!frame&&s.frame<.02)s.frame=0
    if(!frame&&s.laid<.99&&s.frame<.7&&!broke){broke=true;knock({f:130,long:1.4,loud:1.4,q:.5})}
    if(broke)s.fall=Math.min(2,s.fall+past*1.2);s.apart+=(apart-s.apart)*Math.min(1,past*1.5)
    stones(n+say(' of ',' von ')+N);shore(num(s.apart*4.4,1)+' m');pull.disabled=!!frame||broke;key.textContent=broke||!frame?say('Build again','Neu bauen'):goal<.01?say('Lay the stones','Steine setzen'):say('Take the timber away','Gerüst wegnehmen')
    b.tell(broke?say('An arch stands only when its last stone is set. Lay them all before you take the timber away.','Ein Bogen steht erst, wenn der letzte Stein sitzt. Setze alle, bevor du das Gerüst wegnimmst.')
      :apart?say('The shores have moved, the crown has sunk a little, and still it stands. That is what a model of 126 blocks showed at MIT in 2019, too.','Die Ufer sind gewichen, der Scheitel ist etwas gesunken, und doch steht er. Das zeigte 2019 am MIT auch ein Modell aus 126 Blöcken.')
      :!frame?say('No iron, no mortar: every stone is pressed against its neighbour, and ships sail through with their masts up.','Kein Eisen, kein Mörtel: Jeder Stein wird an seinen Nachbarn gepresst, und Schiffe fahren mit stehendem Mast hindurch.')
      :s.laid>.99?say('The last stone sits. Now take the timber away.','Der letzte Stein sitzt. Nimm nun das Gerüst weg.')
      :say('One single arch from Galata to Istanbul. Lay the stones from both shores towards the middle.','Ein einziger Bogen von Galata nach Istanbul. Setze die Steine von beiden Ufern zur Mitte.'))
    m.at(m.clock+past)
  }
}
