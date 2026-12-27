import {num,say} from '../labs/bench.js'
import {cane,man,rope,stone} from './leonardo.js'
import {knock,wake} from './sound.js'
import {brass,dark,glass,pale,place,steel,upright} from './tools.js'
export const look=[-26,10,1.15]
const TOP=1.95,suit=['#8a5c34','leather'],W=.62
export function draw(k,o){
  Object.assign(o,{deep:.55})
  // A block of sea with its bed
  k.pad([0,.05,0],[2*W+.1,.1,2*W+.1],dark,[],.015);k.loft([[.1,1],[.2,.99]].map(([y,f])=>k.rect(-W*f,W*f,W*f,y)),['#a8905f','shade'])
  k.box([0,(TOP+.2)/2,0],[2*W,TOP-.2,2*W],['#3f8796','pane']);k.box([0,TOP,0],[2*W,.006,2*W],['#6fb0ba','lens'])
  for(const [x,z,r] of [[-.42,-.35,.1],[.42,-.42,.13],[.3,.44,.07],[-.48,.3,.06]])k.ball([x,.2,z],[r*1.2,r*.8,r],stone,{n:12})
  for(let i=0;i<9;i++){const x=-.5+(i*.41)%1,z=-.52+(i*.27)%.5;k.tube([[x,.18,z],[x+.03,.3,z+.01],[x-.02,.42,z],[x+.02,.5+(i%3)*.05,z+.02]],[[.012,.004],[.014,.004],[.01,.003],[.002,.001]],['#4d6b38','shade'],{n:6})}
  const feet=()=>1.62-1.42*o.deep
  // The float of cork keeps the ends of both tubes above the water
  k.moves(t=>place(0,TOP+.012*Math.sin(t*1.7),0,[.03*Math.sin(t*1.3),0,.03*Math.cos(t*1.1)]),()=>{upright(k,[[-.02,0],[-.02,.15],[0,.17],[.04,.17],[.06,.15],[.07,.09],[.2,.03],[.21,0]],['#c59b62','wood'],[0,0,0],32);for(const s of [-1,1]){k.bar([0,-.08,s*.045],[0,.17,s*.045],.017,cane);k.ring([0,.1,s*.045],.02,.005,steel,[Math.PI/2,0,0],14)}upright(k,[[.21,.09],[.225,.09],[.27,.01],[.27,0]],pale,[0,0,0],26);for(let i=0;i<4;i++){const a=i*Math.PI/2+.7;k.bar([Math.cos(a)*.075,.08,Math.sin(a)*.075],[Math.cos(a)*.075,.215,Math.sin(a)*.075],.005,pale)}k.ring([0,.02,0],.172,.007,rope,[Math.PI/2,0,0],30)})
  const s=.86
  k.moves(()=>place(0,feet(),0),()=>{
    man(k,{hip:[0,.38*s+.02,0],neck:[.02,.66*s,0],hands:[[.27,.5*s,.2],[.22,.36*s,-.17]],feet:[[.1,.02,.08],[-.13,.03,-.07]],size:s*.82,coat:suit,hose:suit,cap:suit,face:[1,0,0]})
    // The mask with round panes, seams, the bag for air on the breast and sand bags on the belt
    k.ball([.02,.76*s,0],[.075,.09,.072],suit,{n:20});for(const z of [-1,1]){k.at([.077,.778*s,z*.027],[0,z*-.35,0],()=>{k.ring([0,0,0],.019,.005,brass,[0,Math.PI/2,0],18);k.ball([-.002,0,0],[.005,.017,.017],glass,{n:12})})}
    k.tube([[.085,.735*s,0],[.12,.72*s,0],[.11,.79*s,0],[.03,.9*s,0]],[.017,.017,.016,.015],suit,{n:10});k.ring([.03,.9*s,0],.018,.005,steel,[Math.PI/2,0,0],14)
    k.tube([[.09,.6*s,0],[.12,.53*s,0],[.1,.45*s,0]],[[.05,.03],[.062,.04],[.04,.026]],['#a57844','leather'],{n:14});for(let i=0;i<8;i++){const a=i*Math.PI/4;k.pad([Math.cos(a)*.085,.385*s,Math.sin(a)*.095],[.035,.055,.035],['#6b4526','leather'],[0,-a,0],.01)}k.ring([0,.41*s,0],.088,.008,dark,[Math.PI/2,0,0],24)
    for(const x of [[.1,.08],[-.13,-.07]])k.ball([x[0]+.03,.02,x[1]],[.075,.022,.045],suit,{n:12})
  })
  // Tubes of cane, joined with leather and stiffened with rings of steel
  for(const z of [-1,1])k.moves(t=>{const from=[.03,feet()+.9*s,z*.012],to=[0,TOP-.07,z*.045],l=Math.max(.02,Math.hypot(to[0]-from[0],to[1]-from[1]));return place(...from,[0,0,Math.atan2(from[0]-to[0],to[1]-from[1])]).scale({x:1,y:l,z:1})},()=>{k.bar([0,0,0],[0,1,z*.0],.015,cane,.015,10);for(let i=1;i<9;i++)k.bar([0,i/9-.012,0],[0,i/9+.012,0],i%2?.021:.019,i%2?suit:steel,i%2?.021:.019,12)})
  for(let i=0;i<7;i++)k.moves(t=>{const f=(t*.32+i/7)%1,y=feet()+.8*s;return y+f*(TOP-y)>TOP-.02?place(0,0,0,[],1e-5):place(.12+.03*Math.sin(t*3+i*2),y+f*(TOP-y),.05+.03*Math.cos(t*2+i),[],.5+f*.8)},()=>k.ball([0,0,0],.014,['#e4f4f6','lens'],{n:8}))
}
export function use(b,m){
  const {s}=m;let goal=0,breath=0;s.deep=0
  const depth=b.reading(say('Depth of the breast','Tiefe der Brust')),load=b.reading(say('Water on the breast','Wasser auf der Brust')),air=b.reading(say('Breathing','Atmen'))
  const slider=b.slider(say('Go down','Abtauchen'),{min:0,max:5,step:.1,value:0,show:v=>num(v,1)+' m'},v=>{goal=v;wake()})
  m.spot(()=>[0,1.6-1.42*s.deep+.4,.16],.25,()=>{wake();goal=slider.value=goal>2?.5:5})
  return past=>{
    s.deep+=(goal/5-s.deep)*Math.min(1,past*1.2);const d=.2+s.deep*4.8;depth(num(d,1)+' m')
    // One tenth of a square metre of breast
    load(num(d*100)+' kg');air(d<.6?say('possible','möglich'):d<1.2?say('hardly','kaum'):say('impossible','unmöglich'))
    if((breath+=past)>2.6&&d<1.2&&goal){breath=0;knock({f:500,long:.7,loud:.12,q:.6})}
    b.tell(d<.6?say('He breathes through tubes of cane that a float holds above the water. Send him deeper.','Er atmet durch Rohre aus Schilf, die ein Schwimmer über Wasser hält. Schicke ihn tiefer.')
      :d<1.2?say('The water presses on the breast, but the air in the tube does not press back. Nobody breathes in against this for long.','Das Wasser drückt auf die Brust, aber die Luft im Rohr drückt nicht dagegen. Lange atmet niemand dagegen an.')
      :say('Below about a metre no muscle can fill the lungs through a tube to the surface. Air must come at the pressure of the water, as pumps gave it to divers centuries later. He also drew a bag of air to carry along.','Unter etwa einem Meter kann kein Muskel die Lunge durch ein Rohr zur Oberfläche füllen. Die Luft muss mit dem Druck des Wassers kommen, wie Pumpen sie Tauchern Jahrhunderte später gaben. Er zeichnete auch einen Beutel mit Luft zum Mitnehmen.'))
    m.at(m.clock+past)
  }
}
