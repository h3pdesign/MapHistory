import {num,say} from '../labs/bench.js'
import {cloth,chain,linen,man,rope} from './leonardo.js'
import {steady,wake} from './sound.js'
import {brass,dark,iron,oak,pale,place,upright} from './tools.js'
export const look=[28,12,1]
const N=72,R=1
export function draw(k,o){
  Object.assign(o,{turn:0,up:0})
  upright(k,[[0,0],[0,1.02],[.03,1.05],[.05,1.02],[.05,0]],['#77715c','shade'],[0,0,0],64)
  const lift=(...more)=>chain(place(0,o.up,0),...more)
  k.moves(()=>lift(),()=>{
    // Round platform with a track for the men, and four struts up to the bearing of the mast
    upright(k,[[.06,.42],[.06,.66],[.1,.68],[.12,.66],[.12,.42],[.06,.42]],oak,[0,0,0],56);upright(k,[[.06,0],[.06,.16],[.12,.16],[.14,.12],[.14,0]],dark,[0,0,0],32)
    for(let i=0;i<8;i++)k.at([0,.085,0],[0,i*Math.PI/4,0],()=>k.box([.3,0,0],[.5,.04,.05],oak))
    for(let i=0;i<4;i++){const a=i*Math.PI/2+.4,c=Math.cos(a),s=Math.sin(a);k.bar([c*.62,.12,s*.62],[c*.08,.93,s*.08],.018,oak,.013)}
    upright(k,[[.9,.05],[.9,.1],[.97,.1],[.97,.05],[.9,.05]],dark,[0,0,0],28)
  })
  k.moves(()=>lift(place(0,0,0,[0,-o.turn,0])),()=>{
    upright(k,[[.13,0],[.13,.035],[1.0,.032],[1.95,.02],[2.05,.012],[2.12,0]],oak,[0,0,0],16);upright(k,[[.34,.03],[.34,.09],[.36,.1],[.5,.1],[.52,.09],[.52,.03]],pale,[0,0,0],26)
    // Screw of linen: one turn and a half, its rim hemmed with wire
    const at=(f,r)=>{const a=f*Math.PI*3.1,wide=(1-.18*f)*R*Math.min(1,.4+f*9);return [Math.cos(a)*(.02+wide*r),1.05+f*.86-(1-r)*.0+.035*Math.sin(r*Math.PI),Math.sin(a)*(.02+wide*r)]}
    cloth(k,[...Array(N+1)].map((_,i)=>[...Array(9)].map((_,j)=>at(i/N,j/8))),linen)
    k.tube([...Array(37)].map((_,i)=>at(i/36,1)),.012,cane,{n:6,steps:3})
    for(let i=0;i<=15;i++){const f=i/15;k.bar(at(f,0),at(f,1),.008,cane,.005,6)}
    for(let i=1;i<9;i++){const f=i/9;const [x,y,z]=at(f,1),l=Math.hypot(x,z);k.bar([x,y,z],[x/l*.09,.98,z/l*.09],.0035,rope,.0035,5)}
    // Bars at which four men push
    for(let i=0;i<4;i++)k.at([0,.42,0],[0,i*Math.PI/2,0],()=>{k.bar([.08,0,0],[.6,0,0],.013,pale);k.at([.52,-.3,.13],[0,Math.PI/2,0],()=>man(k,{hip:[-.02,.17,0],neck:[.05,.3,0],hands:[[.13,.3,.05],[.13,.3,-.05]],feet:[[-.1,.012,.03],[.08,.012,-.03]],size:.36,coat:[['#7b3b34','#40596f','#77703c','#5d3f63'][i],'shade'],knee:[.06,.02,0]}))})
    k.ball([0,2.13,0],.022,brass)
  })
  for(let i=0;i<3;i++){const a=i*2.1+1;k.box([Math.cos(a)*.86,.055,Math.sin(a)*.86],[.08,.01,.03],iron,[0,-a,0])}
}
const cane=['#8d6d35','wood']
/** Lift of an ideal screw as wide as his, 8 braccia: P = T^1.5 / √(2ρA). */
export const idealLift=watts=>(watts*Math.sqrt(2*1.2*Math.PI*2.33**2))**(2/3)/9.81
export function use(b,m){
  const {s}=m,wind=steady({f:300,q:.6}),WEIGHT=460;let who='men',power=0,now=0,goal=0
  const pull=b.reading(say('Lift at the very best','Auftrieb im besten Fall')),load=b.reading(say('Screw and four men, about','Schraube und vier Männer, etwa')),force=b.reading(say('Power','Leistung'))
  load(WEIGHT+' kg')
  const slider=b.slider(say('How hard it is turned','Wie stark gedreht wird'),{min:0,max:1,step:.02,value:0,show:v=>num(v*100)+' %'},v=>{wake();goal=v})
  b.choice(say('Who turns it','Wer dreht'),[['men',say('Four men','Vier Männer')],['motor',say('An engine of today','Ein Motor von heute')]],'men',id=>{who=id})
  m.spot(()=>[.4,.55+s.up,.55],.25,()=>{goal=slider.value=goal?0:1});b.onEnd(()=>wind.stop())
  return past=>{
    now+=(goal-now)*Math.min(1,past*1.2);power=now*(who==='men'?1000:70000)
    const kg=power>5?idealLift(power):0,over=kg/WEIGHT-1
    s.turn+=past*now*(who==='men'?1.6:9);s.up+=((over>0?Math.min(.75,over*1.6+.05):0)-s.up)*Math.min(1,past*1.1);wind.set(now*(who==='men'?.02:.08),1+now);m.at(m.clock+past)
    pull(num(kg)+' kg');force(who==='men'?num(power)+' W':num(power/1000)+' kW')
    b.tell(now<.03?say('“If this instrument, made like a screw, is well made of linen, its pores closed with starch, and turned quickly, the screw will find its female in the air and rise.” So Leonardo writes beside it.','„Wenn dieses Gerät, gebaut wie eine Schraube, gut aus Leinen gemacht ist, dessen Poren mit Stärke geschlossen sind, und schnell gedreht wird, findet die Schraube ihre Mutter in der Luft und steigt.“ So schreibt Leonardo daneben.'):who==='men'?say('Four strong men give about one kilowatt for a short time. Even a perfect screw of this size would lift no more than one half of a man with it.','Vier kräftige Männer leisten kurz etwa ein Kilowatt. Selbst eine perfekte Schraube dieser Größe höbe damit nur einen halben Mann.'):s.up>.02?say('With some 65 horsepower it would rise. The body would then turn the other way, as nothing holds it. In 2022 a small drone with four such screws flew in Maryland.','Mit rund 65 PS würde sie steigen. Der Rumpf drehte sich dann in die Gegenrichtung, denn nichts hält ihn. 2022 flog in Maryland eine kleine Drohne mit vier solchen Schrauben.'):say('More power. It has to carry its own weight and the men.','Mehr Leistung. Sie muss sich selbst und die Männer tragen.'))
  }
}
