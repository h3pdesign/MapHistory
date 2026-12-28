import {num,say} from '../labs/bench.js'
import {steady,wake} from './sound.js'
import {across,black,brass,copper,dark,drum,gone,iron,place,steel,upright} from './tools.js'
export const motion=['Let in steam','Dampf einlassen'],look=[-30,14,1]
const Y=.86,R=.6,DISCS=11
export function draw(k,o){
  k.pad([0,.05,0],[1.7,.1,.95],dark,[],.02);k.pad([0,.14,0],[1.5,.08,.75],iron,[],.015)
  // Two stands with bearings
  for(const s of [-1,1]){k.loft([[-.2,.17],[-.09,.8]].map(([x,y])=>[[x,y,s*.36-.04],[-x,y,s*.36-.04],[-x,y,s*.36+.04],[x,y,s*.36+.04]]),iron);across(k,drum(-.055,.055,.1),['#3d5a4c','paint'],[0,Y,s*.36],36);across(k,drum(-.065,.065,.058),brass,[0,Y,s*.36],28)}
  // The casing is cut open in front: only its back plate, the lower half of its rim and the nozzle are left
  across(k,[[-.02,.0],[-.02,R+.09],[.02,R+.09],[.02,0]],['#3d5a4c','paint'],[0,Y,-.23],72)
  for(let i=0;i<24;i++){const a=Math.PI*(1.04+i/23*.92);k.box([Math.cos(a)*(R+.06),Y+Math.sin(a)*(R+.06),0],[.09,.05,.46],['#3d5a4c','paint'],[0,0,a+Math.PI/2])}
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2;k.turned(drum(-.012,.02,.02),brass,{centre:[Math.cos(a)*(R+.05),Y+Math.sin(a)*(R+.05),-.2],turn:[0,-Math.PI/2,0],n:6})}
  // Nozzle with valve: the steam enters along the rim
  k.turned([[-.3,.06],[-.27,.09],[-.24,.09],[-.23,.06],[-.06,.06],[.06,.03],[.06,.0]],brass,{centre:[-.42,Y+R-.03,0],n:28});k.bar([-.72,Y+R-.03,0],[-.95,Y+R-.03,0],.055,copper,.055,22);k.tube([[-.95,Y+R-.03,0],[-1.05,Y+R-.06,0],[-1.08,Y+R-.18,0],[-1.08,.6,0],[-1.08,.05,0]],.055,copper,{n:18,steps:6});upright(k,drum(0,.03,.1),iron,[-1.08,0,0],28)
  upright(k,drum(Y+R+.02,Y+R+.15,.016),steel,[-.58,0,0],12);k.moves(()=>place(-.58,Y+R+.16,0,[0,o.using?o.steam*5:1,0]),()=>{k.ring([0,0,0],.075,.011,['#a8332a','enamel'],[Math.PI/2,0,0],28);for(let i=0;i<3;i++)k.bar([0,0,0],[Math.cos(i*2.094)*.075,0,Math.sin(i*2.094)*.075],.008,['#a8332a','enamel'],.008,6)})
  // Smooth discs with holes round the shaft, through which the steam leaves
  k.moves(t=>place(0,Y,0,[0,0,o.using?-o.angle:-t*5]),()=>{
    across(k,drum(-.56,.56,.036),steel,[0,0,0],24)
    for(let i=0;i<DISCS;i++){const z=-.15+i*.03;across(k,[[z-.004,.2],[z-.004,R],[z+.004,R],[z+.004,.2],[z-.004,.2]],i%2?['#c4cacc','bright']:['#aeb6b9','bright'],[0,0,0],72);for(let j=0;j<3;j++)k.box([0,0,z],[.42,.05,.008],steel,[0,0,j*Math.PI/3])}
    for(let j=0;j<6;j++){const a=j*Math.PI/3+.5;across(k,drum(-.165,.165,.013),brass,[Math.cos(a)*.3,Math.sin(a)*.3,0],10)}
    across(k,drum(.47,.55,.16),black,[0,0,0],40);k.box([.1,0,.552],[.08,.02,.004],brass)
    k.box([.45,0,.158],[.1,.012,.004],['#b3392e','paint'])
  })
  // The brake presses on the pulley in front
  k.moves(()=>place(0,Y+.165+.03*(1-(o.using?o.brake:0)),.51),()=>{k.box([0,.02,0],[.16,.04,.08],['#6b4426','wood']);k.bar([0,.04,0],[0,.2,0],.014,iron,.014,10);k.ball([0,.21,0],.03,black,{n:14})})
  // Puffs of steam on their way inwards
  for(let i=0;i<34;i++)k.moves(t=>{
    const strong=o.using?o.steam:1;if(strong<.03)return gone()
    const f=((o.using?o.flow:t*.5)+i/34*3.7)%1,a=Math.PI*.62-f*Math.PI*3.6,r=R-.01-f*.41,z=-.135+(i*7%10)*.03
    return place(Math.cos(a)*r,Y+Math.sin(a)*r,z+(f>.85?(f-.85)*1.4:0),[0,0,0],(.4+strong*.6)*(1-f*.35))
  },()=>k.ball([0,0,0],.02,['#e4f4fa','gem'],{n:8}))
}
/** Steam drags the discs along; the brake shows at which speed they give most work. */
export function use(b,m){
  const {s}=m,hiss=steady({f:4600,q:.5}),whirr=steady({f:900,q:2,tone:130})
  Object.assign(s,{using:true,steam:0,brake:0,angle:0,flow:0})
  let speed=0
  const share=b.reading(say('Discs run at','Die Scheiben laufen mit')),work=b.reading(say('Work given to the pulley','Arbeit an der Scheibe'))
  // Drag grows with the steam's lead over the discs, so work is speed times lead: most at half the speed
  const tell=()=>b.tell(s.steam<.03?say('Open the valve.','Öffne das Ventil.'):s.brake<.12?say('No blade is hit. The steam clings to the smooth discs, runs inwards in a spiral and drags them along until they are almost as fast as it is. But nobody uses the turning yet: press the brake down.','Keine Schaufel wird getroffen. Der Dampf haftet an den glatten Scheiben, läuft spiralförmig nach innen und zieht sie mit, bis sie fast so schnell sind wie er. Aber noch nutzt niemand die Drehung: Senk die Bremse.')
    :s.brake>.85?say('Held so tightly the discs stand almost still. Great pull, hardly any work.','So festgehalten stehen die Scheiben fast still. Viel Kraft, kaum Arbeit.'):Math.abs(s.brake-.5)<.12?say('Here the turbine gives most: the discs run at half the speed of the steam. Tesla says so in his patent.','Hier gibt die Turbine am meisten ab: Die Scheiben laufen halb so schnell wie der Dampf. So steht es in Teslas Patent.'):say('The pulley now does work. Look for the best speed.','Jetzt leistet die Riemenscheibe Arbeit. Such das beste Tempo.'))
  const valve=b.slider(say('Steam','Dampf'),{min:0,max:1,step:.05,value:0,show:v=>num(v*100)+' %'},v=>{wake();s.steam=v;tell()})
  b.slider(say('Brake','Bremse'),{min:0,max:1,step:.05,value:0,show:v=>num(v*100)+' %'},v=>{s.brake=v;tell()})
  m.spot([-.58,Y+R+.16,0],.14,()=>{wake();s.steam=valve.value=s.steam?0:1;tell()})
  b.onEnd(()=>{hiss.stop();whirr.stop()});tell()
  return past=>{
    const goal=s.steam*(.97-s.brake*.95);speed+=(goal-speed)*Math.min(1,past*.9);if(speed<.002&&!goal)speed=0
    // Drawn far slower than the thousands of turns a minute of the real one
    s.angle+=past*speed*13;s.flow+=past*s.steam*.75;hiss.set(s.steam*.07);whirr.set(speed*.05,.4+speed*2)
    const q=s.steam?speed/s.steam:0;share(s.steam?num(q*100)+say(' % of the steam’s speed',' % des Dampftempos'):num(0));work(s.steam&&s.brake>.02?num(Math.min(1,4*q*(1-q))*s.steam**2*100)+' %':'0 %')
    if(speed||s.steam)m.at(m.clock+past)
  }
}
