import {num,say} from '../labs/bench.js'
import {steady} from './sound.js'
import {turning} from './use.js'
import {black,brass,dark,drum,iron,place,post,steel,upright} from './tools.js'
export const motion=['Turn the crank','Kurbel drehen'],look=[28,12,1]
const mahogany=['#6b2f1c','wood'],GEAR=3
export function draw(k,o){
  const turn=t=>o.using?t*2.2:t*2.2
  k.pad([0,.05,0],[1.2,.1,.8],mahogany,[],.02);for(const x of [-.5,.5])for(const z of [-.3,.3])k.ball([x,.0,z],.045,black,{n:14})
  // Frame with a cross-piece that carries the coils
  for(const x of [-.46,.46]){k.box([x,1.02,0],[.09,1.84,.09],mahogany);k.pad([x,.16,0],[.15,.12,.18],mahogany,[],.015);upright(k,[[1.94,.06],[1.97,.06],[1.99,.03],[2.03,.045],[2.07,.02],[2.08,0]],mahogany,[x,0,0],20)}
  k.box([0,1.86,0],[1.0,.1,.12],mahogany)
  // Horseshoe of soft iron with two coils, poles down
  k.tube([[-.17,1.28,0],[-.17,1.5,0],[-.17,1.64,0],[-.12,1.75,0],[0,1.79,0],[.12,1.75,0],[.17,1.64,0],[.17,1.5,0],[.17,1.28,0]],.045,iron,{n:20,steps:6})
  for(const x of [-.17,.17]){upright(k,[[1.33,0],[1.33,.115],...Array.from({length:23},(_,i)=>[1.345+i*.0118,i%2?.112:.119]),[1.62,.115],[1.62,0]],['#2f6b47','cloth'],[x,0,0],36);for(const y of [1.32,1.625])upright(k,drum(y-.012,y+.012,.135),dark,[x,0,0],36)}
  // Permanent magnet of steel plates, turning below with its poles up
  k.moves(t=>place(0,0,0,[0,turn(t),0]),()=>{
    for(const z of [-.034,0,.034])k.tube([[-.17,1.24,z],[-.17,1.05,z],[-.165,.9,z],[-.11,.79,z],[0,.75,z],[.11,.79,z],[.165,.9,z],[.17,1.05,z],[.17,1.24,z]],.03,z?steel:['#8d979b','metal'],{n:4,steps:6,across:[0,0,1]})
    k.box([-.17,1.2,0],[.066,.075,.105],['#b3392e','paint']);k.box([.17,1.2,0],[.066,.075,.105],['#2f5a86','paint'])
    upright(k,[[.2,0],[.2,.024],[.72,.024],[.72,.06],[.79,.06],[.79,0]],steel,[0,0,0],20)
    // The cam that rocks the commutator, and the small bevel wheel
    upright(k,drum(.585,.615,.05),brass,[.022,0,0],24);upright(k,[[.27,0],[.27,.085],[.31,.055],[.31,0]],brass,[0,0,0],30);for(let i=0;i<14;i++){const a=i/14*Math.PI*2;k.box([Math.cos(a)*.078,.283,Math.sin(a)*.078],[.02,.03,.013],brass,[0,-a,0])}
  })
  k.box([0,.44,0],[.84,.05,.09],mahogany);upright(k,drum(.41,.475,.045),brass,[0,0,0],20);upright(k,[[.1,.07],[.13,.07],[.15,.035],[.2,.03],[.2,0]],brass,[0,0,0],24)
  // Large wheel with crank in front
  k.box([0,.2,.32],[.1,.22,.05],brass);k.moves(t=>place(0,.29,.0,[0,0,-turn(t)/GEAR]),()=>{
    k.turned(drum(.1,.42,.016),steel,{turn:[0,-Math.PI/2,0],n:14});k.turned([[.085,.0],[.085,.15],[.12,.19],[.13,.19],[.13,.13],[.11,.12],[.11,0]],brass,{turn:[0,-Math.PI/2,0],n:48});for(let i=0;i<42;i++){const a=i/42*Math.PI*2;k.box([Math.cos(a)*.18,Math.sin(a)*.18,.103],[.02,.014,.03],brass,[0,0,a])}
    k.box([.1,0,.42],[.24,.03,.018],steel);k.turned([[.42,.012],[.44,.024],[.52,.028],[.56,.02],[.57,0]],dark,{centre:[.2,0,0],turn:[0,-Math.PI/2,0],n:18})
  })
  // Rocking commutator with four springs and two clamps
  k.at([-.3,.47,0],[],()=>{k.pad([0,.02,0],[.2,.03,.2],dark,[],.008);for(const z of [-.06,.06])k.box([0,.06,z],[.13,.05,.016],brass)});k.moves(t=>place(-.23,.6,0,[0,0,.1*Math.sign(Math.sin(turn(t)))]),()=>{k.bar([-.1,0,0],[.21,0,0],.011,steel,.011,8);k.box([-.05,-.03,0],[.02,.06,.15],brass)})
  const wire=(p,l=['#2f6b47','cloth'])=>k.tube(p,.008,l,{n:6,steps:7});wire([[-.28,1.36,0],[-.38,1.2,.06],[-.38,.8,.06],[-.32,.55,.06]]);wire([[.28,1.36,0],[.38,1.15,-.06],[.36,.7,-.06],[0,.56,-.12],[-.28,.55,-.06]])
  for(const z of [-.2,.2]){post(k,-.5,.1,z,.9);wire([[-.32,.52,z*.3],[-.42,.4,z*.7],[-.5,.18,z]])}
}
/** The current to and fro, and what Ampère's switch makes of it. */
export function use(b,m){
  const {s}=m,whirr=steady({f:700,q:.7}),past20=[],LONG=170;s.using=true
  let sorted=false,now=0,volts=0
  const beats=b.reading(say('Changes of direction a second','Richtungswechsel je Sekunde')),power=b.reading(say('Voltage','Spannung'))
  const plot=m.inset(say('Current','Strom'),(c,q)=>{
    c.fillStyle='#0e191d';c.fillRect(0,0,q,q);c.strokeStyle='#55686d';c.lineWidth=2;c.beginPath();c.moveTo(12,q/2);c.lineTo(q-12,q/2);c.stroke()
    c.strokeStyle=sorted?'#7fdc8a':'#ffd166';c.lineWidth=6;c.lineJoin='round';c.beginPath();past20.forEach((v,i)=>c.lineTo(14+i/(LONG-1)*(q-28),q/2-v*110));c.stroke()
  },{round:false})
  const tell=()=>b.tell(now<.05?say('Turn the crank. A magnet of steel goes round below two coils that stand still.','Dreh die Kurbel. Ein Magnet aus Stahl läuft unter zwei feststehenden Spulen um.'):sorted?say('Ampère’s switch changes the wires over whenever the current turns round. So it always flows the same way, as from a battery, but still in beats.','Ampères Schalter vertauscht die Drähte, sooft der Strom sich umkehrt. So fließt er immer in dieselbe Richtung wie aus einer Batterie, aber noch in Stößen.'):say('With each half turn north and south change places below the coils, and the current turns round: alternating current. In 1832 people thought it useless and wanted to be rid of it.','Mit jeder halben Drehung tauschen Nord und Süd unter den Spulen den Platz, und der Strom kehrt sich um: Wechselstrom. 1832 hielt man ihn für nutzlos und wollte ihn loswerden.'))
  const step=turning(b,m,say('Crank','Kurbel'),{max:3,step:.1,show:v=>num(v*2.2/GEAR/2/Math.PI*60)+say(' turns a minute',' Umdrehungen je Minute'),where:[.2,.29,.5],reach:.24},(past,speed)=>{
    if(now<.05!==speed<.05){now=speed;tell()}now=speed;const v=Math.sin(m.clock*2.2)*speed/3;volts=sorted?Math.abs(v):v
    if(speed||past20.some(Boolean)){past20.push(volts);while(past20.length>LONG)past20.shift();plot()}
    beats(num(speed*2.2/Math.PI,1));power(num(speed*4,1)+say(' V at most',' V höchstens'));whirr.set(speed*.02,.5+speed*.4)
  })
  past20.push(...Array(LONG).fill(0));plot()
  b.choice(say('Commutator','Umschalter'),[[false,say('Straight from the coils','Direkt von den Spulen')],[true,say('With Ampère’s switch','Mit Ampères Schalter')]],sorted,v=>{sorted=v;tell()})
  b.onEnd(()=>whirr.stop());tell();return step
}
