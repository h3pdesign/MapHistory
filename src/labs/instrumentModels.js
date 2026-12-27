import {landKit} from '../land/kit.js'

// Models of scientific instruments for src/planeStage.js, drawn ten times their size so that the tools for soldiers and guns fit.
const oak=['#5b3a20','wood'],lignum=['#3f2a18','wood'],brass=['#c39a45','metal'],iron=['#4b4a47','iron'],paper=['#b08a5c','leather'],gold=['#d8ad4c','metal'],card=['#7c2f26','leather'],glass=['#cfe8ee','pane'],flame=['#ffc65a','gem'],clay=['#9a5f3b','paint']

/** Galileo's telescope with the leather tube, 0.93 m long, in Florence (Museo Galileo 2428), on a stand. The stand is made up. */
export function buildTelescope(){
  const k=landKit(),{at,turned,ring,bar,tube,box}=k
  at([0,8.4,0],[0,0,.42],()=>{
    turned([[-4.6,.16],[-4.6,.2],[4.35,.24],[4.35,.18]],card,{n:40})
    // Bands of gilt tooling, wider at both ends
    for(let i=0;i<13;i++){const x=-4.2+i*.68,r=.2+(x+4.6)/8.95*.04;turned([[x-.05,r],[x-.05,r+.008],[x+.05,r+.008],[x+.05,r]],gold,{n:40});if(i<12)for(let q=0;q<10;q++){const a=q/10*Math.PI*2+i*.3,R=r+.012;k.ball([x+.34,Math.cos(a)*R,Math.sin(a)*R],[.07,.012+Math.abs(Math.cos(a))*.02,.012+Math.abs(Math.sin(a))*.02],gold,{n:8})}}
    // Housing of the object glass with its ring that lets light through the middle only, and the eyepiece
    turned([[4.3,.24],[4.3,.3],[4.75,.31],[4.78,.26],[4.78,.15],[4.7,.15],[4.7,0]],lignum,{n:40});turned([[4.71,0],[4.73,.148],[4.75,0]],glass,{n:32})
    turned([[-4.6,.1],[-4.95,.1],[-4.95,.15],[-5.05,.17],[-5.05,.06],[-4.98,.05],[-4.98,0]],lignum,{n:32})
    for(const x of [-.55,.55])turned([[x-.09,.2],[x-.09,.27],[x+.09,.275],[x+.09,.2]],brass,{n:36})
    box([0,-.34,0],[1.5,.14,.3],oak);for(const x of [-.55,.55])box([x,-.24,0],[.18,.1,.2],brass)
  })
  // Pillar with a joint, on three feet
  k.ball([.13,7.9,0],.24,brass,{n:24});turned([[1.1,.34],[1.3,.38],[1.5,.26],[2.4,.2],[4.2,.17],[5.6,.19],[6.9,.16],[7.1,.26],[7.35,.28],[7.5,.14],[7.75,.12]],oak,{n:32,turn:[0,0,Math.PI/2],centre:[.13,0,0]})
  for(let i=0;i<3;i++){const a=i*Math.PI*2/3+.5,c=Math.cos(a),s=Math.sin(a);tube([[.13,1.45,0],[.13+c*.9,1.5,s*.9],[.13+c*1.7,.75,s*1.7],[.13+c*2.4,.14,s*2.4]],[.2,.18,.15,.17],oak,{n:14,steps:7,across:[-s,0,c]});k.ball([.13+c*2.45,.12,s*2.45],[.24,.12,.24],oak,{n:18})}
  ring([.13,1.5,0],.3,.05,brass,[Math.PI/2,0,0]);bar([.13,7.7,-.4],[.13,7.7,.4],.05,brass)
  return k.made()
}
/** Robert Hooke's microscope with its lamp, after the first plate of his Micrographia of 1665. */
export function buildMicroscope(){
  const k=landKit(),{at,turned,ring,bar,tube,box,ball}=k,up=[0,0,Math.PI/2]
  // Board, pillar and the arm with its ball joint
  k.pad([.3,.14,0],[7.2,.28,3.4],oak,[],.06);turned([[.28,.34],[.4,.34],[.5,.2],[.62,.13],[5.9,.12],[6,.18],[6.1,.12]],brass,{n:28,turn:up,centre:[-1.4,0,0]})
  turned([[3.5,.2],[3.5,.27],[4.05,.27],[4.05,.2]],brass,{n:28,turn:up,centre:[-1.4,0,0]});bar([-1.15,3.78,0],[-.55,3.86,0],.09,brass);ball([-.45,3.88,0],.2,brass,{n:24});bar([-1.4,3.78,.25],[-1.4,3.78,.6],.05,brass);ball([-1.4,3.78,.62],[.13,.13,.05],brass,{n:14})
  // The tube leans towards the reader of the plate. Four drawers of pasteboard, covered with leather, tooled in gold.
  at([.35,1.35,0],[0,0,Math.PI/2+.2],()=>{
    turned([[-.42,.05],[-.42,.09],[-.2,.12],[-.05,.16],[.05,.34],[.3,.52],[.42,.52]],lignum,{n:40})
    turned([[.4,.5],[.4,.58],[1.9,.6],[1.9,.5]],paper,{n:48});turned([[1.85,.5],[1.85,.66],[3.5,.68],[3.5,.55]],card,{n:48})
    turned([[3.45,.55],[3.45,.72],[4.5,.74],[4.5,.6]],paper,{n:48});turned([[4.45,.6],[4.45,.8],[4.65,.82],[4.85,.7],[5,.42],[5.2,.36],[5.25,.2],[5.18,.16],[5.18,0]],lignum,{n:48})
    for(const [x,r] of [[.5,.59],[1.78,.605],[1.98,.67],[3.36,.685],[3.58,.73],[4.36,.745],[2.67,.68]])ring([x,0,0],r,.022,gold,[0,Math.PI/2,0],48)
    for(const [x,r,n] of [[1.14,.597,9],[2.32,.672,10],[3.02,.678,10],[3.97,.733,11]])for(let q=0;q<n;q++){const a=q/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);at([x,c*r,s*r],[a,0,0],()=>{for(const [dx,dz] of [[0,0],[.12,0],[-.12,0],[0,.09],[0,-.09]])ball([dx,.004,dz],[.045,.01,.032],gold,{n:8})})}
    ring([2.35,0,0],.72,.06,brass,[0,Math.PI/2,0],48);bar([2.35,.7,0],[2.35,.98,0],.08,brass)
  })
  // The pin that holds what is looked at, on its small plate
  turned([[.28,.36],[.34,.36],[.36,.08],[.62,.06]],brass,{n:28,turn:up,centre:[.45,0,0]});bar([.45,.62,0],[.47,.86,0],.018,iron);k.box([.47,.88,0],[.2,.05,.16],['#c39a68','wood'])
  // The oil lamp, the globe with water and the lens that gather its light
  turned([[.28,.42],[.36,.42],[.42,.14],[2.3,.1],[2.4,.3],[2.55,.4],[2.75,.42],[2.9,.28],[2.95,.1]],clay,{n:32,turn:up,centre:[3.4,0,-.4]});bar([3.2,2.75,-.4],[2.82,2.96,-.4],.1,clay,.06);ball([2.8,3.12,-.4],[.07,.2,.07],flame,{n:14})
  turned([[.28,.3],[.35,.3],[.4,.07],[2.2,.06]],brass,{n:24,turn:up,centre:[2.05,0,-.2]});ball([2.05,2.72,-.2],.52,['#bfe2ea','lens'],{n:36});turned([[2.18,.06],[2.24,.24],[2.34,.3]],brass,{n:24,turn:up,centre:[2.05,0,-.2]});turned([[3.2,.12],[3.45,.1],[3.45,.13],[3.5,.13]],brass,{n:24,turn:up,centre:[2.05,0,-.2]})
  turned([[.28,.2],[.34,.2],[.38,.05],[1.35,.045]],brass,{n:20,turn:up,centre:[1.3,0,-.1]});at([1.3,1.62,-.1],[0,0,-.62],()=>{ring([0,0,0],.26,.035,brass,[0,Math.PI/2,0],36);ball([0,0,0],[.07,.25,.25],['#d5ecf0','lens'],{n:24})})
  return k.made()
}
