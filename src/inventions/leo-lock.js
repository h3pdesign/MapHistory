import {num,say} from '../labs/bench.js'
import {chain,grass} from './leonardo.js'
import {knock,steady,wake} from './sound.js'
import {brass,dark,iron,oak,pale,place,upright} from './tools.js'
export const look=[-24,30,1.25]
const GATE=[-.5,.42],LOW=.3,HIGH=.62,FLOOR=.14,W=.34,WALL=.72,SLOPE=.36
const brick=['#a0674d','shade'],cap=['#c9bfa8','shade']
export function draw(k,o){
  Object.assign(o,{level:LOW,gates:[1,0],wickets:[0,0],boat:-1.02})
  k.pad([0,.06,0],[2.6,.12,1.3],dark,[],.015);k.box([0,FLOOR,0],[2.56,.02,2*W+.04],['#7e7461','shade'])
  // The far wall stands to full height, the near one is cut open so that the water can be seen
  const wall=(x0,x1,z,top,s)=>{k.box([(x0+x1)/2,(top+.12)/2+.0,z+s*.06],[x1-x0,top-.12,.12],brick);k.box([(x0+x1)/2,top+.012,z+s*.06],[x1-x0+.004,.026,.14],cap)}
  wall(-1.28,1.28,-W,WALL,-1);k.box([0,.4,-.555],[2.56,.56,.17],['#7a6a48','shade']);k.box([0,.69,-.555],[2.56,.03,.17],grass)
  wall(-1.28,1.28,W,.2,1);k.box([0,.17,.54],[2.56,.06,.16],['#7a6a48','shade'])
  for(const x of GATE)for(const s of [-1,1]){k.box([x-.045,(WALL+.12)/2,s*(W+.05)],[.1,WALL-.12,.13],cap)}
  // Water: below, in the chamber, above
  const blue=['#3f8fa0','lens'],basin=(x0,x1,h)=>k.moves(()=>place((x0+x1)/2,FLOOR,0).scale({x:1,y:h()-FLOOR,z:1}),()=>k.box([0,.5,0],[x1-x0,1,2*W-.004],blue))
  basin(-1.27,GATE[0]-.0,()=>LOW);basin(GATE[0]+.004,GATE[1]-.004,()=>o.level);basin(GATE[1],1.27,()=>HIGH)
  k.box([GATE[1]+.02,.19,0],[.05,.1,2*W],cap)
  // Two leaves that meet in a blunt angle against the higher water, so that it presses them together
  GATE.forEach((x,g)=>{for(const s of [-1,1]){
    const long=Math.hypot(W,SLOPE*W)+.004,shut=Math.atan(SLOPE),leaf=()=>place(x,.16,s*W,[0,s*((Math.PI/2-shut)*-1+o.gates[g]*(Math.PI/2-shut-.05)),0])
    const flip=s>0?1:-1
    k.moves(leaf,()=>k.at([0,0,0],[],()=>{
      const h=WALL-.16
      for(let i=0;i<5;i++)k.box([long*(i+.5)/5,h/2,0],[long/5-.004,h,.026],i%2?oak:['#7d5530','wood']);for(const y of [.05,h*.5,h-.03])k.box([long/2,y,-flip*.018],[long,.035,.02],dark);k.bar([.0,-.01,0],[0,h+.03,0],.02,dark);k.bar([.0,h+.05,0],[long*1.05,h+.05,0],.018,oak);k.box([long*.55,.12,flip*.0],[.115,.115,.032],['#1d1a18','shade'])
      k.bar([long*.55,.17,-flip*.02],[long*.55,h+.1,-flip*.02],.006,iron)
    }))
    // The small door in the leaf turns on a pin and lets the water through
    k.moves(()=>chain(leaf(),place(long*.55,.12,0,[0,o.wickets[g]*1.35,0])),()=>{k.box([0,0,0],[.112,.112,.036],pale);k.box([0,0,0],[.012,.125,.042],iron)})
  }})
  // Water that shoots through the wickets
  GATE.forEach((x,g)=>{for(let i=0;i<6;i++)k.moves(t=>{const f=(t*1.6+i/6)%1,d=(g?HIGH:o.level)-(g?o.level:LOW),q=o.wickets[g]*Math.min(1,d*6);return q<.05?place(0,0,0,[],1e-5):place(x-.05-f*.3,.28+(1-f)*.02,(i%2?1:-1)*.13+.02*Math.sin(i*4),[],q*(.4+f))},()=>k.ball([0,0,0],[.04,.022,.022],['#eaf6f7','shade'],{n:8}))})
  // A barge with bales
  k.moves(t=>place(o.boat,(o.boat<GATE[0]-.1?LOW:o.boat>GATE[1]+.1?HIGH:o.level)-.035+.004*Math.sin(t*2),0,[0,0,0]),()=>{
    const r=(x,w,l,h)=>[[x,l,-w*.7],[x,l,w*.7],[x,h,w],[x,h,-w]];k.loft([r(-.33,.05,.05,.12),r(-.26,.1,.01,.095),r(0,.12,0,.085),r(.24,.1,.01,.095),r(.33,.04,.05,.13)],oak);k.loft([r(-.28,.075,.09,.1),r(.27,.075,.09,.1)],pale)
    for(const [x,z,c] of [[-.12,-.03,'#d8c9a2'],[-.02,.03,'#c9b98f'],[.08,-.02,'#d8c9a2'],[-.03,-.02,'#bca97c']])k.pad([x,c==='#bca97c'?.21:.135,z],[.1,.08,.09],[c,'shade'],[],.014)
    k.bar([-.2,.1,0],[-.2,.24,0],.012,['#4f6b52','shade']);k.ball([-.2,.27,0],.021,['#cf9f7c','skin'],{n:10});k.bar([-.27,.14,.02],[-.4,.02,.06],.005,pale)
  })
  for(const x of [-.95,.95])upright(k,[[.72,.012],[.85,.012],[.86,.03],[.88,.03],[.89,0]],brass,[x,0,-.44],10)
}
export function use(b,m){
  const {s}=m,want={gates:[1,0],wickets:[0,0]},roar=steady({f:700,q:.5});let up=true,told=''
  s.boat=-1.02
  const level=b.reading(say('Water in the chamber','Wasser in der Kammer')),push=[b.reading(say('Force on the lower gates','Kraft auf die unteren Tore')),b.reading(say('Force on the upper gates','Kraft auf die oberen Tore'))]
  const drop=g=>g?HIGH-s.level:s.level-LOW,metres=v=>v*2/(HIGH-LOW)
  const tell=t=>{told=t}
  const wicket=g=>{wake();if(want.gates[1-g]||s.gates[1-g]>.03){tell(say('First close the other gates, or the water would run right through.','Schließe zuerst die anderen Tore, sonst liefe das Wasser einfach durch.'));return}want.wickets[g]=want.wickets[g]?0:1;if(want.wickets[g])want.wickets[1-g]=0;knock({f:1300,long:.06,loud:.5});tell(want.wickets[g]?g?say('The small doors in the gates are open. Water runs in and lifts the barge.','Die kleinen Türen in den Toren sind offen. Wasser läuft ein und hebt den Kahn.'):say('The chamber runs empty through the small doors.','Die Kammer läuft durch die kleinen Türen leer.'):'')}
  const gate=g=>{
    wake();if(want.gates[g]){if(Math.abs(s.boat-GATE[g])<.42)return;want.gates[g]=0;knock({f:300,long:.3,loud:.5});tell('');return}
    if(drop(g)>.012){knock({f:180,long:.2,loud:.8});tell(say('No man can open them now: the water presses the two leaves together. Level it first through the small doors.','Niemand kann sie jetzt öffnen: Das Wasser presst die beiden Flügel zusammen. Gleiche es zuerst durch die kleinen Türen aus.'));return}
    want.gates[g]=1;knock({f:300,long:.3,loud:.5});tell(say('The water stands equally high on both sides, and the gates swing open with ease.','Das Wasser steht auf beiden Seiten gleich hoch, und die Tore schwingen leicht auf.'))
  }
  const keys=[[say('Lower gates','Untere Tore'),()=>gate(0)],[say('Lower wickets','Untere Schütze'),()=>wicket(0)],[say('Upper wickets','Obere Schütze'),()=>wicket(1)],[say('Upper gates','Obere Tore'),()=>gate(1)]].map(([n,f])=>[n,b.button(n,f)])
  GATE.forEach((x,g)=>m.spot(()=>[x,.78,0],.17,()=>gate(g)))
  b.onEnd(()=>roar.stop())
  return past=>{
    for(const g of [0,1]){s.gates[g]+=Math.max(-past*.6,Math.min(past*.6,want.gates[g]-s.gates[g]));s.wickets[g]+=Math.max(-past*2,Math.min(past*2,want.wickets[g]-s.wickets[g]))}
    const flow=s.wickets[1]*Math.sqrt(Math.max(0,HIGH-s.level))-s.wickets[0]*Math.sqrt(Math.max(0,s.level-LOW));s.level=Math.max(LOW,Math.min(HIGH,s.level+flow*past*.13));for(const g of [0,1])if(s.wickets[g]&&drop(g)<.0015)s.level=g?HIGH:LOW
    roar.set(Math.min(.25,Math.abs(flow)*.5))
    // The barge goes on when a gate before it stands open, and comes back the same way
    const goal=up?s.gates[1]>.97?1.02:s.gates[0]>.97||s.boat>GATE[0]+.36?-.04:-1.02:s.gates[0]>.97?-1.02:s.gates[1]>.97||s.boat<GATE[1]-.36?-.04:1.02
    if(!(want.gates[0]===0&&s.gates[0]>.03&&Math.abs(s.boat-GATE[0])<.4))s.boat+=Math.max(-past*.2,Math.min(past*.2,goal-s.boat));if(up&&s.boat>1.01)up=false;if(!up&&s.boat<-1.01)up=true
    level(num(metres(s.level-LOW),1)+' m')
    // Half of density times gravity times the square of the difference, for a lock five metres wide
    push.forEach((r,g)=>r(num(.5*9.81*metres(drop(g))**2*5/9.81,1)+' t'))
    keys.forEach(([n,key],i)=>{key.setAttribute('aria-pressed',String(!!(i%3?want.wickets[i-1]:want.gates[i/3])))})
    b.tell(told||(up?s.boat<-1?say('Take the barge up: the lower gates are open.','Bring den Kahn hinauf: Die unteren Tore sind offen.'):s.level<HIGH-.01?say('The barge lies in the chamber. Close the lower gates, then open the upper wickets.','Der Kahn liegt in der Kammer. Schließe die unteren Tore, dann öffne die oberen Schütze.'):say('The chamber is full. Open the upper gates.','Die Kammer ist voll. Öffne die oberen Tore.'):say('The barge is up. Take it down again: every part works the other way round too.','Der Kahn ist oben. Bring ihn wieder hinunter: Alles geht auch umgekehrt.')))
    m.at(m.clock+past)
  }
}
