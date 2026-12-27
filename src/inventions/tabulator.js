import {num,say} from '../labs/bench.js'
import {knock,ring,wake} from './sound.js'
import {black,brass,dark,drum,ease,iron,oak,place,steel,upright} from './tools.js'
import {face,steps} from './panels.js'
export const motion=['Count cards','Karten zählen'],look=[24,16,1.02]
const white=['#efeadb','shade'],ink=['#1e1b18','shade'],card=['#e3d2a4','shade'],PACE=1.4
/** Herman Hollerith's machine for the census of 1890: press for the cards on the right, forty counters behind, the sorting box beside it. */
export function draw(k,o){
  const TOP=.78,press=t=>{if(o.using)return o.press;const s=t%PACE;return t>0?ease(s,.1,.35)-ease(s,.6,.9):0}
  // Desk
  k.pad([-.18,TOP-.03,.05],[1.7,.06,.84],oak,[],.015);k.box([-.18,TOP-.12,.05],[1.6,.13,.74],oak)
  for(const x of [-.94,.58])for(const z of [-.28,.38])upright(k,[[0,.028],[.05,.035],[.1,.025],[.3,.04],[.55,.028],[.6,.045],[.66,.045],[.68,0]],oak,[x,0,z],20)
  k.box([-.18,.16,-.28],[1.5,.05,.03],oak)
  // Upright case with the clocks, four rows of ten
  k.box([-.18,TOP+.47,-.24],[1.66,.94,.2],oak);k.pad([-.18,TOP+.97,-.24],[1.78,.07,.28],oak,[],.02);k.box([-.18,TOP+.02,-.22],[1.74,.05,.28],oak)
  face(k,[-.18,TOP+.47,-.138],()=>{
    k.box([0,0,0],[1.56,.012,.84],dark)
    for(let r=0;r<4;r++)for(let c=0;c<10;c++){
      const x=(c-4.5)*.153,z=(r-1.5)*.2,n=r*10+c,much=[1,.5,.22,.7,.05,.34,.12][(n*5+r)%7]
      upright(k,[[.004,0],[.004,.066],[.02,.071],[.02,.064],[.01,.062],[.01,0]],brass,[x,0,z],28);upright(k,drum(.004,.012,.061),white,[x,0,z],28)
      for(let i=0;i<20;i++){const a=i*Math.PI/10;k.box([x+Math.sin(a)*.052,.0125,z+Math.cos(a)*.052],[.0025,.002,i%5?.007:.014],ink,[0,a,0])}
      const at=t=>steps(t-.2,PACE,v=>Math.floor(v*much+n*7),ease)
      for(const [l,w,h,slow] of [[.046,.004,.016,1],[.03,.006,.0145,10]])k.moves(t=>place(x,h,z,[0,o.using?-o.count[n]/(slow>1?5000:50)*Math.PI:-at(t)/slow*Math.PI/10,0]),()=>{k.box([0,0,-l/2+.005],[w,.002,l],ink);upright(k,drum(-.001,.003,.006),ink,[0,0,0],10)})
    }
  })
  // Card press: a bed with cups of mercury and a box of pins on a lever
  k.at([.42,TOP,.2],[],()=>{
    k.pad([0,.035,0],[.36,.07,.3],iron,[],.01);k.box([0,.075,.01],[.29,.012,.19],black);for(let i=0;i<14;i++)for(let j=0;j<7;j++)upright(k,drum(0,.003,.005),steel,[(i-6.5)*.019,.081,(j-3)*.022+.01],6)
    k.box([0,.086,.01],[.27,.003,.17],card)
    for(const s of [-1,1])k.box([s*.16,.14,-.12],[.03,.16,.05],iron)
    k.moves(t=>place(0,.2,-.12,[-.55+.5*press(t),0,0]),()=>{
      k.pad([0,.0,.14],[.3,.06,.2],iron,[],.008);for(let i=0;i<14;i++)for(let j=0;j<5;j++)k.box([(i-6.5)*.019,-.04,.08+j*.03],[.004,.03,.004],steel)
      for(const s of [-1,1])k.bar([s*.16,0,0],[s*.16,.02,.3],.011,steel,.011,8);k.bar([-.19,.02,.3],[.19,.02,.3],.017,oak,.017,12);k.bar([-.18,0,0],[.18,0,0],.012,steel,.012,10)
    })
  })
  k.at([-.55,TOP+.004,.24],[0,.14,0],()=>{for(let i=0;i<18;i++)k.box([(i%3)*.002,i*.0036,(i%4)*.0015],[.27,.0032,.15],card)})
  // Sorting box: the lid of one compartment opens for each card.
  k.at([.98,0,.08],[],()=>{
    k.box([0,.42,0],[.52,.62,.42],oak);for(const x of [-.22,.22])for(const z of [-.17,.17])k.box([x,.06,z],[.05,.12,.05],oak);k.at([0,.74,0],[.12,0,0],()=>{
      k.box([0,0,0],[.52,.03,.44],oak)
      for(let r=0;r<2;r++)for(let c=0;c<6;c++){
        const x=(c-2.5)*.08,z=-.2+r*.2,n=r*6+c,open=t=>o.using?(o.lid===n?o.open:0):Math.floor(t/PACE)*5%12===n?ease(t%PACE,.35,.45)-ease(t%PACE,1.1,1.3):0
        k.box([x,.0155,z+.095],[.066,.003,.17],black)
        k.moves(t=>place(x,.02,z+.01,[-1.1*open(t),0,0]),()=>{k.box([0,.004,.086],[.07,.008,.172],brass);k.box([0,.012,.16],[.02,.01,.01],steel)})
      }
    })
  })
  k.tube([[.56,TOP+.02,.02],[.68,TOP-.1,-.05],[.72,.5,-.1],[.8,.45,-.1]],.02,['#3a2c20','cloth'],{n:10,steps:7})
}
/** A card for each person: pins that find a hole close a circuit, and the clock for that answer moves on by one. */
export function use(b,m){
  const {s}=m,count=s.count=Array(40).fill(0);Object.assign(s,{using:true,press:0,open:0,lid:-1})
  let sex=1,abroad=0,age=34,stack=0,at=-1,fast=1,done=false
  const goal=count.slice(),all=b.reading(say('Cards','Karten')),women=b.reading(say('Women','Frauen')),born=b.reading(say('Born abroad','Im Ausland geboren')),old=b.reading(say('Average age','Alter im Schnitt'));let years=0
  const show=()=>{all(num(goal[0]));women(num(goal[2]));born(num(goal[4]));old(goal[0]?num(years/goal[0],1):'–')}
  // The clocks: all, men, women, born here, born abroad, then one for every five years of age, then those born abroad by sex
  const holes=()=>[0,1+sex,3+abroad,5+Math.min(17,Math.floor(age/5)),...abroad?[23+sex]:[]]
  const card=m.inset(say('The card','Die Karte'),(c,z)=>{
    const top=z*.2,h=z*.6;c.fillStyle='#17262a';c.fillRect(0,0,z,z);c.fillStyle='#e3d2a4';c.beginPath();c.moveTo(30,top);c.lineTo(z-8,top);c.lineTo(z-8,top+h);c.lineTo(8,top+h);c.lineTo(8,top+22);c.fill()
    const mine=new Set(holes().map(n=>(n*37+11)%240));for(let i=0;i<240;i++){const x=22+(i%20)*13.4,y=top+18+Math.floor(i/20)*12.6;c.fillStyle=mine.has(i)?'#17262a':'#b7a57a';if(mine.has(i)){c.beginPath();c.arc(x,y,5.6,0,7);c.fill()}else c.fillRect(x-1.2,y-1.2,2.4,2.4)}
  },{round:false})
  const press=()=>{wake();if(at<0){at=0;fast=1;done=false}}
  b.choice(say('Sex','Geschlecht'),[[0,say('Man','Mann')],[1,say('Woman','Frau')]],sex,v=>{sex=v;card()})
  b.choice(say('Born','Geboren'),[[0,say('Born in the USA','In den USA geboren')],[1,say('Born abroad','Im Ausland geboren')]],abroad,v=>{abroad=v;card()})
  const slider=b.slider(say('Age','Alter'),{min:0,max:90,value:age},v=>{age=v;card()})
  b.button(say('Press the card','Karte einlegen und drücken'),press).classList.add('main')
  const more=b.button(say('100 more people','100 weitere Menschen'),()=>{wake();stack=stack?0:100;if(stack&&at<0){at=0;done=false}})
  b.button(say('Clocks to zero','Uhren auf null'),()=>{stack=0;goal.fill(0);years=0;show();m.at()})
  m.spot([.42,1.02,.45],.2,press);card();show()
  b.tell(say('Make a card and press the lever down. Where a pin finds a hole, it dips into mercury below and closes a circuit: a clock moves on, a bell rings, and a lid of the box opens for the card.','Mache eine Karte und drücke den Hebel hinunter. Wo ein Stift ein Loch findet, taucht er darunter in Quecksilber und schließt einen Stromkreis: Eine Uhr rückt weiter, eine Glocke klingt, und ein Fach des Kastens springt für die Karte auf.'))
  const someone=()=>{sex=+(Math.random()<.488);abroad=+(Math.random()<.148);age=Math.min(90,Math.floor(-Math.log(Math.random())*24));slider.value=age;card()}
  return past=>{
    let moved=false
    if(at>=0){
      fast=stack?7:1;at+=past*fast;s.press=ease(at,.05,.3)-ease(at,.6,.9);moved=true
      if(at>.3&&!done){done=true;for(const n of holes())goal[n]++;years+=age;s.lid=Math.min(11,Math.floor(age/10));show();knock({f:1300,long:.04,loud:.5});ring({f:2300,long:stack?.12:.6,loud:stack?.05:.16})}
      if(done)s.open=ease(at,.3,.42)-ease(at,1,1.2)
      if(at>=1.2){at=-1;s.press=s.open=0;if(stack&&--stack){at=0;done=false;someone()}
        if(!stack&&goal[0]>=100)b.tell(say(`Of ${num(goal[0])} people ${num(goal[4]/goal[0]*100)} percent were born abroad. The census of 1890 counted about 63 million cards in this way and needed far less time than the one before.`,`Von ${num(goal[0])} Menschen sind ${num(goal[4]/goal[0]*100)} Prozent im Ausland geboren. Die Volkszählung von 1890 zählte so rund 63 Millionen Karten und brauchte weit weniger Zeit als die davor.`))}
      more.textContent=stack?say('Stop','Anhalten'):say('100 more people','100 weitere Menschen')
    }
    goal.forEach((to,i)=>{if(count[i]!==to){count[i]=Math.abs(to-count[i])<.01?to:count[i]+(to-count[i])*Math.min(1,past*14);moved=true}})
    if(moved)m.at()
  }
}
