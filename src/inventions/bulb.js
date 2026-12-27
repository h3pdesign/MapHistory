import * as T from 'three'
import {num,say} from '../labs/bench.js'
import {knock,ring,wake} from './sound.js'
import {brass,copper,dark,glass,halo,oak,post,steel,upright} from './tools.js'
export const motion=['Switch on','Einschalten'],look=[20,10,1]
const coal=['#241a14','shade']
export function draw(k){
  k.pad([0,.06,0],[1.05,.12,.8],dark,[],.04);k.pad([0,.135,0],[.9,.03,.66],dark)
  upright(k,[[.15,0],[.15,.25],[.18,.26],[.2,.22],[.25,.17],[.42,.15],[.46,.18],[.5,.18],[.52,.15],[.52,0]],oak,[0,0,0],40)
  for(const y of [.29,.36])k.ring([0,y,0],.163,.006,brass,[Math.PI/2,0,0],40)
  // The glass, blown with a long neck and closed at the top with a point
  const shape=[[.5,.12],[.62,.125],[.78,.14],[.9,.2],[1.02,.3],[1.16,.38],[1.32,.415],[1.48,.39],[1.62,.31],[1.74,.18],[1.8,.08],[1.84,.03],[1.9,.012],[1.92,0]],line=new T.SplineCurve(shape.map(([y,r])=>new T.Vector2(y,r))).getPoints(48).map(p=>[p.x,Math.max(0,p.y)])
  upright(k,line,['#e8f3f4','pane'],[0,0,0],48)
  // The inner stem of glass with the wires melted in
  upright(k,[[.5,0],[.5,.1],[.62,.085],[.82,.04],[.95,.05],[.98,.03],[.98,0]],glass,[0,0,0],24)
  for(const s of [-1,1]){
    k.tube([[s*.03,.52,0],[s*.028,.8,0],[s*.034,.98,0],[s*.1,1.08,0],[s*.115,1.14,0]],.0075,steel,{n:8})
    k.box([s*.115,1.155,0],[.03,.055,.03],copper);k.turned(drumlet,brass,{centre:[s*.115,1.155,0],turn:[0,Math.PI/2,0],n:12})
    post(k,s*.36,.15,.12,1.25);k.tube([[s*.36,.24,.12],[s*.28,.2,.1],[s*.21,.24,.05],[s*.14,.31,0]],.011,copper,{n:8})
  }
  // The horseshoe of charred paper
  k.tube([[-.115,1.17,0],[-.118,1.3,0],[-.095,1.42,0],[-.05,1.485,0],[0,1.5,0],[.05,1.485,0],[.095,1.42,0],[.118,1.3,0],[.115,1.17,0]],.0085,coal,{n:8,steps:8})
}
const drumlet=[[-.026,0],[-.026,.009],[.026,.009],[.026,0]]
/** The thread glows, and the glass and the board are lit by it. */
export function finish({group}){
  const thread=group.children.find(m=>m.userData.key.includes(coal[0])),light=new T.PointLight('#ffb765',0,0,1.7),shine=halo('#ffd08a','#ffa64a90','#ff8f302e','#ff8f3000')
  thread.castShadow=false;thread.material.emissive.set('#ff8420');thread.material.emissiveIntensity=0
  light.position.set(0,1.36,0);shine.position.copy(light.position);shine.scale.setScalar(1.5);group.add(light,shine)
  return {glow(power){thread.material.emissiveIntensity=power*power*3.4;light.intensity=power*power*3.2;shine.material.opacity=power*.75},free(){shine.material.map.dispose();shine.material.dispose()}}
}
/** More current gives more light and a shorter life, until the thread burns through. */
export function use(b,m){
  const thread=m.group.children.find(o=>o.userData.key?.includes(coal[0]))
  let volts=0,now=0,wear=0,broken=false
  const light=b.reading(say('Light','Licht')),life=b.reading(say('Life of the thread','Lebensdauer des Fadens'))
  const slider=b.slider(say('Current','Strom'),{min:0,max:150,step:5,value:0,show:v=>num(v)+' %'},v=>{volts=v;tell()})
  const tell=()=>b.tell(broken?say('The thread has burnt through. Edison’s people tried thousands of materials to find one that lasted.','Der Faden ist durchgebrannt. Edisons Leute probierten Tausende Stoffe, um einen zu finden, der hält.'):!volts?say('Turn up the current until the charred thread glows.','Drehe den Strom auf, bis der verkohlte Faden glüht.'):volts<70?say('The thread is warm and glows dark red. Most of the current becomes heat.','Der Faden ist warm und glüht dunkelrot. Der meiste Strom wird zu Wärme.'):volts<=110?say('It shines yellow. There is almost no air in the glass, or the carbon would burn at once.','Er leuchtet gelb. Im Glas ist fast keine Luft, sonst würde die Kohle sofort verbrennen.'):say('Much brighter, but the carbon wears away fast. Watch the thread.','Viel heller, aber die Kohle zehrt sich rasch auf. Achte auf den Faden.'))
  const swap=b.button(say('New lamp','Neue Lampe'),()=>{wake();knock({f:3200,long:.09,loud:.4});broken=false;wear=now=0;thread.visible=true;swap.disabled=true;slider.value=volts=100;tell()})
  swap.disabled=true
  m.spot([0,1.3,.1],.34,()=>{if(broken)return swap.click();wake();knock({f:1800,long:.03});slider.value=volts=volts?0:100;tell()})
  tell()
  return past=>{
    now+=((broken?0:volts/100)-now)*Math.min(1,past*4)
    if(now>1.12&&!broken&&(wear+=past*(now-1.1)*1.1)>1){broken=true;thread.visible=false;swap.disabled=false;wake();knock({f:5200,long:.05,loud:.7});ring({f:3900,long:.5,loud:.12});tell()}
    m.glow(broken?now*.3:now)
    light(broken||now<.02?'0 %':num(100*now**6)+' %');life(broken?say('over','vorbei'):now<.4?'–':now<=1.02&&now>=.98?say('as planned','wie geplant'):now<.98?say('longer','länger'):say('only 1/','nur 1/')+num(now**14))
  }
}
