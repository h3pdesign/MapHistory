import {num,say} from '../labs/bench.js'
import {knock,wake} from './sound.js'
import {black,brass,copper,dark,drum,ease,iron,oak,place,upright} from './tools.js'
export const motion=['Lift and let go','Heben und loslassen'],look=[24,10,1]
const TOP=1.24
export function draw(k,o){
  k.pad([0,.05,0],[1.9,.1,.9],oak,[],.02)
  // Gallows from which the magnet hangs
  for(const x of [-.55,.55])k.box([x,.9,-.12],[.09,1.6,.09],dark);k.box([0,1.74,-.12],[1.34,.1,.11],dark);for(const s of [-1,1])k.box([s*.43,1.6,-.12],[.05,.3,.05],dark,[0,0,s*.78])
  k.bar([0,1.72,-.12],[0,1.58,0],.012,iron,.012,8);k.ring([0,1.555,0],.035,.009,iron,[0,Math.PI/2,0],18)
  // Horseshoe of soft iron, varnished, with eighteen loose turns of bare wire
  const arch=Array.from({length:25},(_,i)=>{const a=Math.PI*(1-i/24);return [Math.cos(a)*.2,TOP+.09+Math.sin(a)*.2,0]});k.tube([[-.2,.98,0],[-.2,1.1,0],[-.2,TOP,0],...arch,[.2,TOP,0],[.2,1.1,0],[.2,.98,0]],.052,['#3a3230','enamel'],{n:22,steps:2})
  const turns=[];for(let i=0;i<=18*14;i++){const f=i/252,a=i/14*Math.PI*2,l=f*(.2*Math.PI+.44);let x,y,nx,ny;if(l<.22){x=-.2;y=TOP-.13+l;nx=-1;ny=0}else if(l<.22+.2*Math.PI){const q=Math.PI-(l-.22)/.2;x=Math.cos(q)*.2;y=TOP+.09+Math.sin(q)*.2;nx=Math.cos(q);ny=Math.sin(q)}else{x=.2;y=TOP+.09-(l-.22-.2*Math.PI);nx=1;ny=0}turns.push([x+nx*Math.cos(a)*.066,y+ny*Math.cos(a)*.066,Math.sin(a)*.066])}
  k.tube(turns,.0085,copper,{n:7,steps:1})
  // Bowls of mercury as switch, and the battery: a jar with zinc and copper
  for(const x of [-.36,-.22]){upright(k,[[.1,.045],[.12,.05],[.16,.05],[.165,.043],[.15,.04]],black,[x,0,.28],22);upright(k,drum(.14,.152,.041),['#d8dee0','bright'],[x,0,.28],22)}
  k.moves(t=>place(-.29,.16+.1*(o.using?1-o.on:ease(t%6,3.6,3.8)-ease(t%6,5.4,5.8)),.28),()=>k.tube([[-.07,-.02,0],[-.07,.06,0],[0,.085,0],[.07,.06,0],[.07,-.02,0]],.009,copper,{n:8,steps:6}))
  k.at([-.75,.1,.12],[],()=>{upright(k,[[0,.14],[.3,.14],[.31,.132],[.02,.128]],['#cfe6e2','lens'],[0,0,0],36);upright(k,drum(.02,.24,.125),['#7fb5c4','gem'],[0,0,0],32);k.tube(Array.from({length:21},(_,i)=>{const a=.5+i/20*5.2;return [Math.cos(a)*.09,.2,Math.sin(a)*.09]}),.008,copper,{n:5});for(let i=0;i<18;i++){const a=.5+i/17*5.2;k.box([Math.cos(a)*.09,.19,Math.sin(a)*.09],[.006,.3,.03],copper,[0,-a,0])}upright(k,drum(.03,.38,.04),['#9aa3a6','metal'],[0,0,0],20)})
  const wire=p=>k.tube(p,.007,copper,{n:6,steps:7});wire([[-.75,.48,.12],[-.7,.56,.18],[-.5,.4,.3],[-.36,.15,.28]]);wire([[-.22,.15,.28],[-.1,.3,.3],[-.32,.8,.12],[-.266,TOP-.13,0]]);wire([[.266,TOP-.13,0],[.4,.85,.1],[.42,.3,.3],[.1,.12,.38],[-.4,.12,.4],[-.68,.2,.32],[-.72,.42,.2]])
  // Keeper of iron with its hook, pan and weights. It falls when the current stops.
  const down=t=>o.using?o.fall:ease(t%6,3.7,3.95)-ease(t%6,5,5.7)
  k.moves(t=>place(0,.945-.36*down(t),0),()=>{
    k.pad([0,0,0],[.54,.07,.1],iron,[],.012);k.ring([0,-.06,0],.03,.008,iron,[0,Math.PI/2,0],16);for(const a of [0,2.094,4.189])k.bar([0,-.09,0],[Math.cos(a)*.18,-.36,Math.sin(a)*.18],.004,brass,.004,6);upright(k,[[-.39,0],[-.39,.18],[-.36,.21],[-.35,.21],[-.37,.17],[-.375,0]],brass,[0,0,0],40)
  })
  for(let i=0;i<6;i++)k.moves(t=>i<(o.using?o.load:4)?place((i%3-1)*.105,.945-.36*down(t)-.372+(i>2?.09:0),(i>2?-.02:.02)):place(.42+i%3*.13,.1,.2+(i>2?.14:0)),()=>upright(k,[[0,0],[0,.05],[.07,.05],[.075,.02],[.09,.02],[.1,.028],[.115,0]],brass,[0,0,0],22))
}
/** The magnet carries as much as its current allows. */
export function use(b,m){
  const {s}=m
  Object.assign(s,{using:true,on:1,fall:0,load:2})
  // Sturgeon's small magnet carried about four kilograms. The iron takes on less and less more as the current grows.
  let amps=6,speed=0,held=true,lift=0
  const can=()=>s.on*4.1*Math.tanh(amps/7)**2/Math.tanh(10/7)**2,force=b.reading(say('It can hold','Er kann halten')),hangs=b.reading(say('Hanging on it','Daran hängen'))
  const show=()=>{
    force(num(can(),1)+' kg');hangs(num(s.load*.75,2)+' kg')
    b.tell(!s.on?say('Without current the iron lets go at once. That is what a steel magnet cannot do, and it makes telegraphs, bells and cranes possible.','Ohne Strom lässt das Eisen sofort los. Das kann kein Stahlmagnet, und es macht Telegrafen, Klingeln und Hebekräne möglich.'):held?say('Eighteen loose turns of bare wire round varnished iron are enough to carry about twenty times its own weight. In 1831 Joseph Henry wound insulated wire in many layers, and his magnet for Yale held 936 kilograms.','Achtzehn lose Windungen aus blankem Draht um lackiertes Eisen genügen, um etwa das Zwanzigfache des eigenen Gewichts zu tragen. 1831 wickelte Joseph Henry isolierten Draht in vielen Lagen, und sein Magnet für Yale hielt 936 Kilogramm.'):say('Too heavy for this current. Take a weight off or give more current, then lift the keeper again.','Zu schwer für diesen Strom. Nimm ein Gewicht weg oder gib mehr Strom, dann hebe den Anker wieder an.'))
  }
  const check=()=>{if(held&&can()<s.load*.75+.12)held=false;show();m.at()}
  const flip=()=>{wake();s.on=s.on?0:1;knock({f:1500,long:.04,loud:.4});key.textContent=s.on?say('Break the current','Strom unterbrechen'):say('Close the circuit','Stromkreis schließen');check()}
  const key=b.button(say('Break the current','Strom unterbrechen'),flip);key.classList.add('main')
  const raise=()=>{wake();if(!held&&!lift)lift=1};b.button(say('Lift the keeper','Anker anheben'),raise)
  b.slider(say('Current','Strom'),{min:0,max:10,step:.5,value:amps,show:v=>num(v,1)+' A'},v=>{amps=v;check()})
  b.slider(say('Weights','Gewichte'),{min:0,max:6,value:s.load,show:v=>num(v)},v=>{s.load=v;check()})
  m.spot([-.29,.24,.28],.13,flip);m.spot(()=>[0,.94-.36*s.fall,.06],.16,raise,{active:()=>!held})
  show()
  return past=>{
    if(lift){s.fall=Math.max(0,s.fall-past*1.1);speed=0;if(!s.fall){lift=0;held=can()>=s.load*.75+.12;if(held)knock({f:1900,long:.05,loud:.6});show()}m.at()}
    else if(!held&&s.fall<1){speed+=past*27;s.fall=Math.min(1,s.fall+speed*past);if(s.fall===1){speed=0;knock({f:420,long:.16,loud:.9});knock({f:2300,long:.08,loud:.4})}m.at()}
  }
}
