import {num,say} from '../labs/bench.js'
import {cartwheel,chain,ground,lantern,man,pegs,puff} from './leonardo.js'
import {knock,wake} from './sound.js'
import {across,brass,dark,drum,iron,oak,pale,place,upright} from './tools.js'
export const look=[32,22,1]
const GUNS=18,R=1,plank=['#8d6a45','wood'],plate=['#8a8b86','iron']
export function draw(k,o){
  Object.assign(o,{roof:.55,spin:0,wrong:1,way:0,shot:-9})
  ground(k,1.3,['#7b6b48','shade'],.04)
  const car=()=>place(Math.sin(o.way)*.12,.04,0)
  k.moves(car,()=>{
    // Floor with openings for four wheels, and the ring that carries roof and guns
    upright(k,[[.2,.78],[.2,.98],[.26,1],[.3,.98],[.3,.78],[.2,.78]],oak,[0,0,0],64)
    for(const s of [-1,1]){k.pad([0,.23,s*.47],[1.62,.06,.09],oak,[],.01);k.pad([s*.62,.23,0],[.09,.06,1.3],oak,[],.01);k.pad([s*.2,.23,0],[.07,.06,1.5],oak,[],.01);k.box([0,.265,s*.66],[.95,.015,.24],plank);k.box([s*.0,.265,0],[.3,.015,.8],plank)}
    for(let i=0;i<GUNS;i++)k.at([0,0,0],[0,i/GUNS*Math.PI*2+.08,0],()=>{k.turned([[.72,0],[.72,.035],[.75,.045],[.8,.042],[1.02,.033],[1.18,.028],[1.19,.036],[1.22,.036],[1.22,.02],[1.1,.02],[1.1,0]],brass,{centre:[0,.345,0],n:16});k.box([.83,.31,0],[.2,.035,.07],dark)})
    // Eight men, four at each side, at the cranks
    for(const s of [-1,1])for(const x of [-.42,.42])for(const q of [-1,1])k.at([x+q*.17,.27,s*.02],[0,q>0?Math.PI:0,0],()=>man(k,{hip:[-.03,.17,q*s*.1],neck:[.0,.29,q*s*.1],hands:[[.11,.23,q*s*.1+.02],[.11,.21,q*s*.1-.03]],feet:[[-.06,.01,q*s*.1+.03],[.05,.01,q*s*.1-.03]],size:.34,coat:[['#7b3b34','#40596f'][(q+1)/2],'shade']}))
  })
  // Wheels with pegs on their sides; the crank turns a lantern that grips both. As drawn, it drives them against each other.
  for(const x of [-1,1])for(const z of [-1,1])k.moves(()=>chain(car(),place(x*.42,.19,z*.47,[0,0,-o.spin*(x>0&&o.wrong?-1:1)])),()=>{cartwheel(k,.19,.05,6);k.at([0,0,-z*.05],[],()=>pegs(k,.12,12,.02,oak,{side:-z,long:.04,peg:.008}))})
  for(const x of [-1,1])k.moves(()=>chain(car(),place(x*.42,.19,0,[0,0,-o.spin*(x>0&&o.wrong?-1:1)])),()=>{across(k,drum(-.44,.44,.018),iron,[0,0,0],12);for(const z of [-.12,.12]){k.box([.045,0,z],[.11,.03,.02],iron);k.bar([.09,0,z-.05],[.09,0,z+.05],.012,pale)}for(const z of [-.3,.3])k.at([0,0,z],[Math.PI/2,0,0],()=>lantern(k,.05,7,.08))})
  // The roof: planks under plates, with a look-out on top. It can be lifted off to look inside.
  k.moves(()=>chain(car(),place(0,.3+o.roof,0)),()=>{
    for(let i=0;i<GUNS;i++)k.at([0,0,0],[0,(i+.5)/GUNS*Math.PI*2+.08,0],()=>{
      const half=Math.PI/GUNS*.985,p=(r,y,a)=>[Math.cos(a)*r,y,Math.sin(a)*r],face=(r0,y0,r1,y1,t,look)=>k.loft([[p(r0,y0,-half),p(r0,y0,half),p(r0-t,y0-t*.5,half),p(r0-t,y0-t*.5,-half)],[p(r1,y1,-half),p(r1,y1,half),p(r1-t,y1-t*.5,half),p(r1-t,y1-t*.5,-half)]],look)
      face(1.1,.1,.72,.36,.03,plank);face(.74,.355,.3,.6,.03,plank);k.at([0,0,0],[],()=>{for(const [r,y] of [[1.06,.142],[.76,.347],[.7,.386],[.36,.578]])for(const a of [-.6,0,.6])k.ball(p(r,y+.0,half*a),.011,iron,{n:7})})
      k.bar(p(1.1,.1,half),p(.73,.37,half),.011,plate,.011,6);k.bar(p(.73,.37,half),p(.3,.605,half),.011,plate,.009,6)
    })
    upright(k,[[.08,1.06],[.08,1.12],[.115,1.12],[.115,1.06],[.08,1.06]],plate,[0,0,0],64);upright(k,[[.35,.72],[.35,.76],[.385,.76],[.385,.7],[.35,.72]],plate,[0,0,0],56)
    for(let i=0;i<10;i++)k.at([0,0,0],[0,i*Math.PI/5,0],()=>{k.box([.29,.68,0],[.04,.18,.075],plank);k.box([.29,.64,Math.PI*.29/10],[.03,.06,.1],plank,[0,-Math.PI/10,0])})
    upright(k,[[.75,0],[.75,.33],[.77,.34],[.9,.12],[.98,.02],[.99,0]],plank,[0,0,0],20);k.ball([0,1,0],.03,brass);for(let i=0;i<8;i++)k.bar([0,0,0],[0,.001,0],.001,iron)
  })
  for(let i=0;i<GUNS;i++){const a=i/GUNS*Math.PI*2+.08,c=Math.cos(a),s=-Math.sin(a);k.moves(t=>puff(t-o.shot-(i%6)*.09,[c*1.25,.385,s*1.25],[c*.22,.05,s*.22]),()=>{k.ball([0,0,0],.09,['#d8d4ca','gem'],{n:12});k.ball([.05,.05,.03],.06,['#e8e5dc','gem'],{n:10})})}
}
export function use(b,m){
  const {s}=m;let speed=0,goal=0,beat=0
  b.slider(say('Lift the roof','Dach anheben'),{min:0,max:1,step:.02,value:s.roof,show:v=>v?num(v*100)+' %':say('closed','geschlossen')},v=>{s.roof=v;m.at()})
  const slider=b.slider(say('Turn the cranks','Kurbeln drehen'),{min:0,max:1,step:.05,value:0,show:v=>num(v*30)+say(' a minute',' je Minute')},v=>{goal=v})
  b.choice(say('Gears','Zahnräder'),[['1',say('As he drew them','Wie gezeichnet')],['0',say('Set right','Richtig gesetzt')]],'1',id=>{s.wrong=+id;say_()})
  const fire=b.button(say('Fire all round','Rundum feuern'),()=>{wake();s.shot=m.clock+.02;for(let i=0;i<6;i++)knock({f:110,long:.5,loud:.9,q:.7,delay:i*.09})})
  m.spot(()=>[.42,.3,0],.2,()=>{goal=slider.value=goal?0:.6},{active:()=>s.roof>.3})
  const pace=b.reading(say('Speed over the field','Tempo auf dem Feld')),crew=b.reading(say('Crew at the cranks','Mann an den Kurbeln'));crew('8')
  const say_=()=>b.tell(s.wrong?say('Look at the wheels: front and rear turn against each other, and the car does not move. Was it a slip, or a trap for whoever copied the sheet? Nobody knows.','Achte auf die Räder: Vorn und hinten drehen sie gegeneinander, und der Wagen kommt nicht vom Fleck. Ein Versehen oder eine Falle für den, der das Blatt abzeichnet? Das weiß niemand.'):say('With one pair of gears set the other way it rolls, on hard and level ground. Eight men would still have had to push several tons.','Setzt man ein Zahnradpaar andersherum, rollt er, auf hartem, ebenem Boden. Acht Mann hätten trotzdem mehrere Tonnen bewegen müssen.'))
  say_()
  return past=>{speed+=(goal-speed)*Math.min(1,past*1.6);s.spin+=past*speed*2.4;if(!s.wrong)s.way+=past*speed*.9;if((beat+=past*speed)>.35){beat=0;knock({f:420,long:.05,loud:.2})}pace(s.wrong?'0 km/h':num(speed*2,1)+' km/h');m.at(m.clock+past)}
}
