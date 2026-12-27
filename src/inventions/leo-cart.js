import {num,say} from '../labs/bench.js'
import {chain,cog,lantern,lerp} from './leonardo.js'
import {knock,wake} from './sound.js'
import {across,brass,dark,drum,iron,oak,pale,place,steel,upright} from './tools.js'
export const look=[38,34,1.2]
const R=.27,W=.52,WAY=2.1
export function draw(k,o){
  Object.assign(o,{way:0,curve:0,wound:1})
  // The course over the boards: straight, or an arc that ends beside the start
  const ride=()=>{const s=o.way-WAY/2;if(!o.curve)return place(s,.07,0);const r=.62,a=(s+WAY/2)/r-1.7;return place(Math.sin(a)*r,.07,Math.cos(a)*r*o.curve-.1*o.curve,[0,o.curve*a,0])}
  for(let i=0;i<9;i++)k.pad([0,.035,-1.2+i*.3],[3.5,.07,.292],i%2?['#7d5a3a','wood']:['#865f3d','wood'],[],.008)
  const F=.4
  k.moves(ride,()=>{
    // Square frame, as in the plan on the sheet, with boards crossed below
    for(const s of [-1,1]){k.pad([0,F,s*.47],[1.02,.07,.06],oak,[],.008);k.pad([s*.48,F,0],[.06,.07,1],oak,[],.008);k.box([.17,F,s*.0+s*.2],[.62,.035,.04],oak);k.bar([-.45,F-.03,s*.45],[.45,F-.03,-s*.45],.014,oak)}
    k.box([-.14,F+.005,0],[.05,.05,.94],oak);k.box([-.2,F+.1,0],[.05,.05,.94],oak)
    for(const s of [-1,1]){k.box([-.2,F+.04,s*.44],[.05,.13,.05],oak);k.box([W*0-.3,(F+R)/2-.01,s*.4],[.07,F-R+.12,.04],oak)}
    // Drums below the great wheels hold the springs that drive the cart
    for(const s of [-1,1])upright(k,[[F-.16,0],[F-.16,.19],[F-.15,.2],[F-.03,.2],[F-.02,.19],[F-.02,0]],['#a57c4c','wood'],[-.02,0,s*.225],40)
    // Front wheel in its fork, with the pole
    k.bar([.46,F,0],[.74,.13,0],.02,oak);for(const s of [-1,1])k.bar([.62,.25,s*.045],[.74,.12,s*.05],.012,oak);k.bar([.5,F+.02,0],[.72,F+.36,0],.017,oak,.012);k.ball([.72,F+.36,0],.026,dark)
  })
  // The two toothed wheels that lie flat and hold each other in step
  const turn=()=>o.way/R/3.2
  for(const s of [-1,1])k.moves(()=>chain(ride(),place(-.02,F+.055,s*.225,[Math.PI/2,0,0]),place(0,0,0,[0,0,s*turn()+(s>0?.0:Math.PI/30)])),()=>{cog(k,.215,30,.03,pale,{tooth:oak,hub:.12});for(let i=0;i<4;i++)k.at([0,0,-.022],[0,0,i*Math.PI/4],()=>k.box([0,0,0],[.36,.022,.014],oak));across(k,drum(-.06,.03,.02),iron,[0,0,0],14)})
  // The bows of ash press on small wheels and even out the run
  for(const s of [-1,1])k.moves(()=>chain(ride(),place(.4,F+.07,s*.42,[0,s*(.1+.05*Math.sin(o.way*24)),0])),()=>{
    k.tube([[0,0,0],[-.05,0,-s*.12],[-.18,.0,-s*.2],[-.3,0,-s*.19],[-.42,0,-s*.1]],[[.022,.012],[.022,.012],[.018,.01],[.014,.009],[.01,.008]],pale,{n:8,across:[0,1,0]});k.tube([[-.03,.012,-s*.02],[-.08,.012,-s*.13],[-.19,.012,-s*.165]],[[.016,.01],[.014,.008],[.01,.006]],oak,{n:8,across:[0,1,0]})
  })
  // Wheels with pegs, driven by lantern pinions
  for(const s of [-1,1]){
    k.moves(()=>chain(ride(),place(-.3,R,s*.52,[0,0,-o.way/R*(o.curve?1-s*o.curve*.42:1)])),()=>{
      across(k,[[-.022,0],[-.022,R-.02],[-.016,R],[.016,R],[.022,R-.02],[.022,0]],oak,[0,0,0],48);across(k,drum(-.17,.05,.03),iron,[0,0,0],14)
      for(let i=0;i<18;i++){const a=i/18*Math.PI*2;k.bar([Math.cos(a)*(R-.05),Math.sin(a)*(R-.05),-s*.05],[Math.cos(a)*(R-.05),Math.sin(a)*(R-.05),s*.03],.011,pale)}
      for(let i=0;i<4;i++)k.at([0,0,s*.026],[0,0,i*Math.PI/4+.2],()=>k.box([0,0,0],[R*1.7,.035,.012],dark))
    })
    k.moves(()=>chain(ride(),place(-.3,F-.06,s*.44,[0,s*o.way/R*2,0])),()=>lantern(k,.045,7,.1))
  }
  k.moves(()=>chain(ride(),place(.74,.12,0,[0,o.curve*.5,0]),place(0,0,0,[0,0,-o.way/.12])),()=>{across(k,[[-.018,0],[-.018,.11],[-.012,.12],[.012,.12],[.018,.11],[.018,0]],oak,[0,0,0],36);across(k,drum(-.06,.06,.014),iron,[0,0,0],12);for(let i=0;i<3;i++)k.at([0,0,0],[0,0,i*Math.PI/3],()=>k.box([0,0,0],[.2,.022,.044],dark))})
  // The wooden pin that holds the brake, pulled out by a cord from behind the scene
  k.moves(()=>chain(ride(),place(-.5-(o.way>0?0:0),F+.05,0,[0,0,o.way>0&&o.way<WAY?.7:0])),()=>{k.bar([0,-.03,0],[0,.17,0],.014,steel);k.ball([0,.18,0],.026,brass)})
}
export function use(b,m){
  const {s}=m;let speed=0,goes=false,force=1,tick=0
  const spring=b.reading(say('Force left in the springs','Kraft in den Federn')),way=b.reading(say('Way','Weg')),pace=b.reading(say('Speed','Tempo'))
  const back=()=>{s.way=0;speed=0;goes=false;force=1}
  b.choice(say('Course','Kurs'),[['0',say('Straight on','Geradeaus')],['1',say('Curve left','Bogen links')],['-1',say('Curve right','Bogen rechts')]],'0',id=>{back();s.curve=+id;m.at()})
  const key=b.button(say('Pull the pin','Stift ziehen'),()=>{wake();if(s.way>=WAY-.01||goes){back();key.textContent=say('Pull the pin','Stift ziehen');knock({f:700,long:.2,loud:.3});return}goes=true;key.textContent=say('Back and wind up','Zurück und aufziehen');knock({f:1900,long:.05,loud:.6})});key.classList.add('main')
  m.spot(()=>[s.curve?-.45:-1.4,.62,s.curve?0:0],.22,()=>key.click(),{active:()=>!goes&&s.way===0})
  b.tell(say('Two springs in drums are wound up and held by a pin. Set the course, then pull the pin.','Zwei Federn in Trommeln sind aufgezogen und werden von einem Stift gehalten. Stelle den Kurs ein, dann zieh den Stift.'))
  return past=>{
    if(goes){
      force=Math.max(0,1-s.way/WAY);speed+=((force>.02?.34+.35*force:0)-speed)*Math.min(1,past*2.4);s.way=Math.min(WAY,s.way+speed*past)
      if((tick+=speed*past)>.09){tick=0;knock({f:900,long:.03,loud:.16})}
      if(s.way>=WAY-.02){goes=false;speed=0;force=0;s.way=WAY}
      b.tell(say('The wheels hold each other in step, and the bows of ash let the springs unwind evenly. Nobody drives.','Die Räder halten einander im Takt, und die Bögen aus Esche lassen die Federn gleichmäßig ablaufen. Niemand fährt.'))
      if(!goes)b.tell(say('Enough for a stage. In 2004 a rebuilt cart was shown running in Florence, five centuries after the sheet was drawn.','Genug für eine Bühne. 2004 wurde in Florenz ein fahrender Nachbau gezeigt, fünf Jahrhunderte nach der Zeichnung.'))
    }
    spring(num(force*100)+' %');way(num(s.way/WAY*15,1)+' m');pace(num(speed*7*.36*3,1)+' km/h');m.at(m.clock+past)
  }
}
