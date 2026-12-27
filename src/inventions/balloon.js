import * as T from 'three'
import {num,say} from '../labs/bench.js'
import {steady} from './sound.js'
import {place,upright} from './tools.js'
export const motion=['Light the fire','Feuer entfachen'],look=[28,6,1]
const blue=['#2f5f9e','cloth'],gold=['#dcae4a','paint'],red=['#9c2f35','cloth'],wicker=['#a67c45','wood'],rope=['#c9b48a','cloth']
const shape=new T.SplineCurve([[.36,.2],[.5,.27],[.72,.42],[1,.585],[1.3,.67],[1.58,.655],[1.82,.53],[1.98,.32],[2.05,.1],[2.06,0]].map(([y,r])=>new T.Vector2(y,r))).getPoints(60).map(p=>[p.x,Math.max(0,p.y)])
const at=y=>{const i=shape.findIndex(([h])=>h>=y),[a,b]=[shape[i-1],shape[i]],f=(y-a[0])/(b[0]-a[0]);return [a[1]+(b[1]-a[1])*f,Math.atan2(b[1]-a[1],b[0]-a[0])]}
export function draw(k,o){
  const rise=t=>o.using?o.up*.62:.14*(1-Math.cos(Math.min(t,6)*Math.PI/6))/2
  upright(k,[[0,0],[0,.5],[.05,.5],[.06,.47],[.06,0]],['#8a6137','wood'],[0,0,0],48);for(let i=0;i<16;i++){const a=i/16*Math.PI*2;k.bar([Math.cos(a)*.47,0,Math.sin(a)*.47],[Math.cos(a)*.47,.1,Math.sin(a)*.47],.014,['#8a6137','wood'])}
  // Trestles on which the balloon waits
  for(let i=0;i<8;i++){const a=i*Math.PI/4+.2,c=Math.cos(a),s=Math.sin(a);k.bar([c*.32,.06,s*.32],[c*.27,.235,s*.27],.014,['#8a6137','wood'],.012,6)}
  k.moves(t=>place(Math.sin(t*.7)*.012*Math.min(1,t),rise(t)+Math.sin(t*1.1)*.012*Math.min(1,t/6),0,[Math.sin(t*.8)*.012,0,Math.sin(t*.6)*.015],o.using?1-o.up*.3:1),()=>{
    upright(k,shape,blue,[0,0,0],64)
    // On the skin at a height and an angle, x to the side, y up, z outwards
    const on=(y,a,draw)=>{const [r,lean]=at(y);k.at([Math.sin(a)*r,y,Math.cos(a)*r],[0,a,0],()=>k.at([0,0,0],[-lean*-1,0,0],draw))}
    const band=(y0,y1,look)=>{const p=[...Array(5)].map((_,i)=>{const y=y0+(y1-y0)*i/4;return [y,at(y)[0]+.005]});upright(k,[[y0,at(y0)[0]-.01],...p,[y1,at(y1)[0]-.01]],look,[0,0,0],64)}
    band(1.5,1.525,gold);band(1.78,1.8,gold);band(.86,.885,gold);band(.6,.66,red);band(.585,.6,gold);band(.66,.672,gold)
    const flat=(p,size,look,turn)=>k.ball(p,size,look,{n:8,turn})
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4
      // Suns with a face and the king's double L take turns round the middle
      if(i%2)on(1.2,a,()=>{flat([0,0,.004],[.075,.075,.016],gold);for(let j=0;j<16;j++)k.at([0,0,.002],[0,0,j*Math.PI/8],()=>k.box([.115,0,0],[j%2?.06:.09,.012,.006],gold));for(const s of [-1,1])flat([s*.026,.015,.018],[.01,.007,.004],['#7a5316','paint']);k.box([0,-.028,.018],[.034,.006,.004],['#7a5316','paint'])})
      else on(1.2,a,()=>{for(const s of [-1,1])k.tube([[s*.055,.075,.008],[s*.02,.085,.01],[s*-.005,.04,.012],[s*-.01,-.03,.012],[s*.01,-.07,.01],[s*.06,-.06,.008]],.0095,gold,{n:6});for(let j=0;j<18;j++){const q=j/18*Math.PI*2;flat([Math.cos(q)*.125,Math.sin(q)*.125,.002],[.016,.016,.008],gold)}})
      // Garlands below, held by masks, lilies above
      on(1.44,a+Math.PI/8,()=>flat([0,0,.004],[.03,.036,.014],gold))
      const swag=[...Array(9)].map((_,j)=>{const f=j/8,b=a+Math.PI/8+f*Math.PI/4,y=1.44-.09*Math.sin(f*Math.PI),r=at(y)[0]+.01;return [Math.sin(b)*r,y,Math.cos(b)*r]});k.tube(swag,[...Array(9)].map((_,j)=>.008+.013*Math.sin(j/8*Math.PI)),red,{n:8,steps:3})
      on(1.655,a,()=>{flat([0,.012,.004],[.014,.05,.01],gold);for(const s of [-1,1])flat([s*.027,.004,.004],[.011,.036,.008],gold,[0,0,-s*.6]);k.box([0,-.018,.006],[.06,.009,.008],gold)})
      on(1.655,a+Math.PI/8,()=>{for(let j=0;j<4;j++)k.box([0,0,.004],[.06,.008,.006],gold,[0,0,j*Math.PI/4])})
      on(.98,a,()=>{flat([0,0,.004],[.045,.03,.012],gold);for(const s of [-1,1])for(let j=0;j<3;j++)flat([s*(.05+j*.03),.012+j*.012,.002],[.03,.01,.008],gold,[0,0,s*(.25+j*.15)])})
      on(.75,a+Math.PI/8,()=>flat([0,0,.003],[.022,.022,.01],gold))
    }
    // Gallery of wicker round the neck, hung with cloth, and the iron basket of the fire
    k.at([0,.24,0],[],()=>{
      upright(k,[[0,.2],[0,.35],[.015,.35],[.015,.2]],wicker,[0,0,0],48);upright(k,[[.015,.335],[.015,.35],[.13,.352],[.13,.337]],red,[0,0,0],48);for(const y of [.012,.13])k.ring([0,y,0],.35,.01,gold,[Math.PI/2,0,0],56)
      for(let i=0;i<24;i++){const a=i/24*Math.PI*2;k.ball([Math.cos(a)*.352,.075,Math.sin(a)*.352],[.012,.04,.012],gold,{n:8})}
      for(let i=0;i<16;i++){const a=i/16*Math.PI*2,c=Math.cos(a),s=Math.sin(a);k.bar([c*.34,.13,s*.34],[c*.28,.29,s*.28],.004,rope,.004,5);k.bar([c*.2,.0,s*.2],[c*.205,.13,s*.205],.005,wicker,.005,5)}
    })
    k.ring([0,.26,0],.085,.006,['#34373a','iron'],[Math.PI/2,0,0],24);k.ring([0,.2,0],.06,.006,['#34373a','iron'],[Math.PI/2,0,0],24);for(let i=0;i<8;i++){const a=i*Math.PI/4;k.bar([Math.cos(a)*.06,.2,Math.sin(a)*.06],[Math.cos(a)*.085,.26,Math.sin(a)*.085],.004,['#34373a','iron'],.004,5)}
    for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;k.bar([Math.cos(a)*.085,.26,Math.sin(a)*.085],[Math.cos(a)*.21,.36,Math.sin(a)*.21],.004,['#34373a','iron'],.004,5)}
    // The two travellers, Pilâtre de Rozier and the Marquis d'Arlandes
    for(const [s,coat] of [[1,'#39597c'],[-1,'#7b3b34']])k.at([s*.275,.255,.06*s],[],()=>{upright(k,[[0,0],[0,.026],[.06,.03],[.1,.026],[.112,.01],[.112,0]],[coat,'cloth'],[0,0,0],14);k.ball([0,.13,0],[.017,.021,.017],['#d3a07c','skin'],{n:12});k.ball([0,.139,-.002],[.02,.016,.021],['#e8e2d6','cloth'],{n:12});k.box([0,.151,0],[.05,.008,.03],['#26221f','cloth']);k.bar([0,.09,.02],[s*-.05,.075,.05],.008,[coat,'cloth'],.007,8)})
    for(const s of [-1,1])k.at([0,.21,0],[0,s*.8,0],()=>k.box([0,0,0],[.1,.012,.03],['#c9a24e','fur']))
  })
  // The flames flare up and sink, one after the other.
  for(let i=0;i<3;i++)k.moves(t=>{const f=o.using?o.fire*(.9+.35*Math.sin(t*(7+i*2.3)+i*2))+.001:t?.75+.35*Math.sin(t*(7+i*2.3)+i*2):.35;return place((i-1)*.022*(i%2?1:-1),.215*(o.using?1-o.up*.3:1)+rise(t),(i-1)*.02).scale(new T.Vector3(1,f,1))},()=>upright(k,[[0,0],[.012,.026],[.05,.022],[.1,.008],[.13,0]],[i%2?'#ffd36b':'#ff9a3c','gem'],[0,0,0],12))
}
/** Straw on the fire makes the air light. Without it the balloon sinks again. */
export function use(b,m){
  const {s}=m,wind=steady({f:420,q:.6});Object.assign(s,{using:true,up:0,fire:0})
  let warm=0,high=0,speed=0,goal=0,time=0,top=0
  const lift=b.reading(say('Lift, share of the weight','Auftrieb, Anteil am Gewicht')),height=b.reading(say('Height','Höhe')),flight=b.reading(say('Time in the air','Zeit in der Luft'))
  const slider=b.slider(say('Straw on the fire','Stroh aufs Feuer'),{min:0,max:1,step:.05,value:0,show:v=>v?num(v*100)+' %':say('none','keins')},v=>{goal=v})
  m.spot([0,.28,.3],.2,()=>{goal=slider.value=goal?0:.8})
  b.onEnd(()=>wind.stop())
  return past=>{
    // A minute of the flight takes about two seconds.
    s.fire+=(goal-s.fire)*Math.min(1,past*3);warm+=(s.fire*1.45-warm)*past*.35
    const force=warm-1-high*.00025;speed+=(force*46-speed)*Math.min(1,past*1.2);if(high<=0&&speed<0)speed=0
    high=Math.max(0,Math.min(1000,high+speed*past*5));if(high>1){time+=past*.5;top=Math.max(top,high)}else if(warm<.2)time=0
    s.up+=(Math.min(1,high/900)-s.up)*Math.min(1,past*3);wind.set(Math.min(.05,high/9000),1);m.at(m.clock+past)
    lift(num(warm*100)+' %');height(num(Math.round(high/10)*10)+' m');flight(num(time)+' min')
    b.tell(high<2?warm<.05?say('Put straw on the fire below the opening.','Lege Stroh auf das Feuer unter der Öffnung.'):warm<1?say('Hot air is thinner than cold air. The balloon swells, but it still weighs more than the air it pushes aside.','Heiße Luft ist dünner als kalte. Der Ballon bläht sich auf, wiegt aber noch mehr als die Luft, die er verdrängt.'):say('Now it is lighter than the air around it.','Jetzt ist er leichter als die Luft ringsum.'):speed<-2?say('The air cools and the balloon sinks. More straw brings it up again.','Die Luft kühlt ab, und der Ballon sinkt. Mehr Stroh hebt ihn wieder.'):say('On 21 November 1783 Pilâtre de Rozier and the Marquis d’Arlandes flew over Paris for about 25 minutes, feeding the fire and putting out sparks in the cloth.','Am 21. November 1783 flogen Pilâtre de Rozier und der Marquis d’Arlandes rund 25 Minuten über Paris, schürten das Feuer und löschten Funken im Stoff.'))
  }
}
