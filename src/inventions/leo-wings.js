import {num,say} from '../labs/bench.js'
import {between,chain,cloth,cord,ground,linen,man,rope} from './leonardo.js'
import {knock,wake} from './sound.js'
import {across,brass,dark,drum,oak,pale,place,upright} from './tools.js'
export const look=[-48,24,1.25]
const Y=.92
export function draw(k,o){
  Object.assign(o,{beat:0,high:0,power:0})
  ground(k,1.02,['#8d9a5c','shade'])
  // The machine lies on a stand, held by a peg that it can rise from
  upright(k,[[.05,0],[.05,.2],[.09,.2],[.1,.05],[Y-.2,.035],[Y-.19,0]],dark,[-.08,0,0],24);for(const s of [-1,1])k.bar([-.08,Y-.24,0],[-.08+s*.2,Y-.1,0],.018,dark)
  const body=()=>place(0,Y+o.high+.018*Math.sin(o.beat+Math.PI)*Math.min(1,o.power),0),angle=()=>.3*Math.sin(o.beat)*Math.min(1,o.power*1.4)+.1,fold=()=>.34*Math.min(1,o.power*1.4)*Math.cos(o.beat)
  k.moves(body,()=>{
    // Board and hoops on which the pilot lies, face down
    k.pad([-.05,-.05,0],[1.05,.035,.16],oak,[],.012);for(const x of [-.3,.3])k.ring([x,.02,0],.15,.013,pale,[0,Math.PI/2,0],30)
    man(k,{hip:[-.12,.05,0],neck:[.22,.075,0],hands:[[.3,-.09,.13],[.3,-.09,-.13]],feet:[[-.6,.01,.06],[-.6,.01,-.06]],size:.8,face:[.5,-.86,0],knee:[0,-.02,0],elbow:[0,-.08,0]})
    // A mast with pulleys for the ropes of the wings
    for(const s of [-1,1])k.bar([.1,-.04,s*.1],[.1,.36,0],.014,oak);across(k,drum(-.02,.02,.045),dark,[.1,.36,0],20);k.bar([.1,.3,0],[-.55,.1,0],.008,pale)
    // Tail on a long rod, moved by the head in one of his sketches
    k.bar([-.5,-.04,0],[-1.05,.03,0],.014,pale,.009);cloth(k,[[[-.78,.02,-.02],[-.78,.02,.02]],[[-1.12,.05,-.2],[-1.12,.05,.2]]],linen);for(const s of [-1,0,1])k.bar([-.75,.0,0],[-1.14,.05,s*.21],.007,pale,.004);k.bar([-1.12,.05,-.2],[-1.12,.05,.2],.005,pale)
  })
  for(const s of [-1,1]){
    const root=()=>chain(body(),place(.12,.02,s*.13,[-s*angle(),0,0])),tip=()=>chain(root(),place(0,0,s*.6,[-s*(fold()-.12),0,0]))
    k.moves(root,()=>{
      k.tube([[0,0,0],[.05,.02,s*.3],[0,0,s*.6]],[.021,.018,.015],oak,{n:9})
      const back=[[-.42,.62],[-.5,.46],[-.52,.3],[-.44,.14],[-.4,0]].map(([x,z])=>[x,-.03,s*z]),front=[[0,.6],[.03,.45],[.05,.3],[.03,.15],[0,.0]].map(([x,z])=>[x,.01,s*z])
      cloth(k,[front,front.map((p,i)=>[(p[0]+back[i][0])/2,.035,(p[2]+back[i][2])/2]),back],linen)
      back.forEach((p,i)=>i&&k.tube([front[i],[(p[0]+front[i][0])/2,.045,(p[2]+front[i][2])/2],p],[.01,.007,.004],pale,{n:7}))
      k.tube(back,.004,rope,{n:6})
      k.ball([0,0,s*.6],.028,brass,{n:12})
    })
    k.moves(tip,()=>{
      const ends=[[.02,.78],[-.2,.72],[-.36,.56],[-.42,.36],[-.42,.02]].map(([x,z])=>[x,-.03,s*z])
      ends.forEach(p=>k.tube([[0,0,0],[p[0]*.5,.03,p[2]*.5],p],[.013,.008,.003],pale,{n:7}))
      cloth(k,[ends.map(()=>[0,.004,0]),ends.map(p=>[p[0]*.5,.024,p[2]*.5]),ends],linen);k.tube(ends,.004,rope,{n:6})
    })
    cord(k,()=>[.1,Y+o.high+.36,s*.02],()=>{const p=root().elements;return [.12+p[8]*s*.45,Y+o.high+.02+p[9]*s*.45,s*.13+p[10]*s*.45]},.005)
    // Stirrups pull the wings down
    cord(k,()=>[-.6,Y+o.high+.0,s*.06],()=>{const p=root().elements;return [.0,Y+o.high-.1+p[9]*s*.12,s*.2]},.004)
  }
}
const WEIGHT=120,AIR=Math.sqrt(2*1.225*Math.PI*5.5**2)
export function use(b,m){
  const {s}=m;let goal=0,now=0,engine=false,tick=0
  const kilos=b.reading(say('Carried by the air','Von der Luft getragen')),power=b.reading(say('Power','Leistung'))
  const slider=b.slider(say('Beat the wings','Mit den Flügeln schlagen'),{min:0,max:1,step:.05,value:0,show:v=>num(v*100)+' %'},v=>{goal=v;wake()})
  b.choice(say('Driven by','Antrieb'),[['0',say('The pilot','Der Pilot')],['1',say('An engine of today','Ein Motor von heute')]],'0',id=>{engine=id==='1'})
  m.spot(()=>[-.6,Y+s.high,0],.24,()=>{wake();goal=slider.value=goal?0:1})
  return past=>{
    now+=(goal-now)*Math.min(1,past*1.6);if(goal===0&&now<.004)now=0
    const watt=now*(engine?3600:400),lift=(watt*AIR)**(2/3)/9.81
    s.power=now;s.beat+=past*now*(engine?9:5.4);s.high=Math.max(0,Math.min(.42,s.high+past*(lift>WEIGHT?(lift/WEIGHT-1)*1.1:-.3)))
    if((tick+=past*now*(engine?9:5.4))>Math.PI*2){tick=0;knock({f:260,long:.22,loud:.3,q:.7})}
    kilos(num(Math.min(lift,199))+say(' of ',' von ')+WEIGHT+' kg');power(num(watt/1000,2)+' kW')
    b.tell(!now?say('The pilot lies on the board and beats the wings with feet and hands. Move the slider.','Der Pilot liegt auf dem Brett und schlägt die Flügel mit Füßen und Händen. Bewege den Regler.')
      :engine&&lift>WEIGHT?say('With about 3 kilowatts it would rise, if the wood held. No man can give a tenth of that for long.','Mit rund 3 Kilowatt würde es steigen, wenn das Holz hielte. Kein Mensch schafft auf Dauer auch nur ein Zehntel davon.')
      :say('A strong person gives some 400 watts for a short while. That carries about a quarter of machine and pilot, even without any loss.','Ein kräftiger Mensch leistet für kurze Zeit etwa 400 Watt. Das trägt selbst ohne jeden Verlust nur etwa ein Viertel von Maschine und Pilot.'))
    m.at(m.clock+past)
  }
}
