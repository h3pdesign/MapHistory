import {num,say} from '../labs/bench.js'
import {brass,dark,iron,pale,place,stretch} from '../inventions/tools.js'
import {band,drum,person,rad,turnBy,upright} from './parts.js'
export const look=[-32,12,1.35]
// The tube was 12 metres long. One metre is .15 here.
const L=1.86,FOOT=[.72,.3],TOP=2.32,wood=['#7d6446','wood'],tin=['#4c555b','enamel'],grass=['#5f7040','shade'],gravel=['#a89a80','shade'],brick=['#9a5c45','shade']
export function draw(k,s){
  Object.assign(s,{turn:0,lift:42})
  upright(k,[[0,0],[0,1.62],[.02,1.62],[.02,0]],grass,[0,0,0],72);upright(k,[[.02,1.0],[.02,1.24],[.03,1.24],[.03,1.0]],gravel,[0,0,0],72)
  k.at([0,.04,0],[Math.PI/2,0,0],()=>{band(k,1.17,.03,.02,brick,{n:64});band(k,1.06,.03,.02,brick,{n:64})})
  person(k,[-.62,.02,1.34],.27,'#6b2f2a','#1d1d20',.7);person(k,[-.42,.02,1.42],.25,'#4b5872','#e8e1d2',2.6)
  const base=()=>place(0,0,0,[0,s.turn*rad,0])
  const mouth=(a=s.lift)=>[FOOT[0]-Math.cos(a*rad)*L,FOOT[1]+Math.sin(a*rad)*L]
  k.moves(base,()=>{
    // The platform turns on rollers over two rings of brick.
    for(const z of [-.5,.5])k.box([0,.095,z],[2.12,.05,.06],wood);for(const x of [-.95,-.45,.1,.6,.95])k.box([x,.12,0],[.06,.04,1.12],wood);for(let i=0;i<12;i++){const a=i*30*rad;k.turned(drum(-.012,.012,.026),iron,{centre:[Math.cos(a)*1.11,.075,Math.sin(a)*1.11],turn:[0,-a,0],n:14})}
    // Two frames of ladders lean against the beam on top, with braces between them.
    for(const z of [-1,1]){
      for(const x of [-1,1]){
        const from=[x*.98,.12,z*.5],to=[x*.05,TOP,z*.4],at=f=>from.map((v,i)=>v+(to[i]-v)*f)
        for(const e of [-.028,.028])k.bar([from[0],from[1],from[2]+e],[to[0],to[1],to[2]+e],.011,wood,.009,6);for(let i=1;i<34;i++){const p=at(i/34);k.bar([p[0],p[1],p[2]-.028],[p[0],p[1],p[2]+.028],.0045,wood,.0045,5)}
        const p=at(.02),q=at(.5);k.bar(p,[x*.36,.12,z*.5].map((v,i)=>i===1?.12:v),.011,wood,.011,6);k.bar(q,[x*.2,.12,z*.5],.011,wood,.01,6);k.bar(at(.74),[-x*.36,TOP*.62,z*.44],.008,wood,.008,6)
      }
      for(const f of [.32,.6,.82])k.bar([-.98*(1-f)-.05*f,.12+(TOP-.12)*f,z*(.5-.1*f)],[.98*(1-f)+.05*f,.12+(TOP-.12)*f,z*(.5-.1*f)],.011,wood,.011,6)
    }
    k.bar([0,TOP+.01,-.5],[0,TOP+.01,.5],.022,wood,.022,10);for(const x of [-1,1])for(const f of [.6,.82])k.bar([x*(.98*(1-f)+.05*f),.12+(TOP-.12)*f,-.5+.1*f],[x*(.98*(1-f)+.05*f),.12+(TOP-.12)*f,.5-.1*f],.01,wood,.01,6)
    for(const z of [-.2,.2])k.turned(drum(-.012,.012,.04),iron,{centre:[0,TOP-.05,z],turn:[0,-Math.PI/2,0],n:16})
    // Two huts: one for Caroline with clock and lists, one for the workman at the winch
    for(const [x,z,w] of [[.56,.33,.3],[.56,-.33,.3]]){k.box([x,.27,z],[w,.26,.24],pale);k.loft([[[x-w/2-.02,.4,z-.14],[x+w/2+.02,.4,z-.14],[x+w/2+.02,.4,z+.14],[x-w/2-.02,.4,z+.14]],[[x-w/2-.02,.5,z-.005],[x+w/2+.02,.5,z-.005],[x+w/2+.02,.5,z+.005],[x-w/2-.02,.5,z+.005]]],dark);k.box([x,.28,z+Math.sign(z)*.122],[.09,.09,.005],['#f6d58a','gem']);k.box([x-w/2-.003,.23,z],[.005,.17,.08],dark)}
  })
  k.moves(()=>base().multiply(place(...FOOT,0,[0,0,-s.lift*rad])),()=>{
    // The tube of iron sheet. Its mouth is at the left end, the mirror at the right.
    k.turned([[-L,.106],[-L,.114],[.1,.114],[.1,.106],[-L,.106]],tin,{n:36});for(let i=0;i<=14;i++)k.turned(drum(-.006,.006,.1165),['#3a4247','enamel'],{centre:[-L+.006+i*(L+.09)/14,0,0],n:36})
    k.turned([[.06,0],[.062,.06],[.068,.104],[.1,.104],[.1,0]],['#e8e4da','chrome'],{n:36});k.turned(drum(.1,.13,.118),iron,{n:36})
    k.bar([-L+.02,.03,.122],[.02,-.02,.122],.007,brass,.007,8);k.turned([[-.03,.02],[0,.008]],brass,{centre:[-L+.02,.03,.122],n:12});k.bar([-L-.02,-.105,0],[-L+.05,-.105,0],.012,brass,.012,10)
    for(const z of [-.12,.12])k.box([0,0,z],[.09,.09,.02],iron)
  })
  // The gallery for the observer hangs at the mouth and stays level.
  k.moves(()=>{const [x,y]=mouth();return base().multiply(place(x-.05,y-.25,0))},()=>{
    k.box([0,0,0],[.22,.012,.56],wood);for(const x of [-.1,.1])for(const z of [-.27,.27])k.bar([x,0,z],[x,.13,z],.005,wood,.005,6);for(const z of [-.27,.27])k.bar([-.1,.13,z],[.1,.13,z],.005,wood,.005,6);k.bar([-.1,.13,-.27],[-.1,.13,.27],.005,wood,.005,6)
    person(k,[-.045,.006,.02],.26,'#27364e','#1b1b1e')
  })
  // Ropes from the beam to the mouth of the tube
  for(const z of [-.2,.2])k.moves(()=>{const [x,y]=mouth();return base().multiply(stretch([0,TOP-.05],[x+.12*Math.cos(s.lift*rad),y-.12*Math.sin(s.lift*rad)]))},()=>{k.bar([0,0,z],[1,0,z*.62],.0035,['#c9b48c','shade'],.0035,5);k.bar([0,0,z*.86],[1,0,z*.6],.0035,['#c9b48c','shade'],.0035,5)})
}
const goals=[
  [say('Saturn','Saturn'),-24,38,say('Saturn. In 1789 Herschel saw its moon Enceladus with this telescope, and soon after Mimas, close to the ring.','Saturn. 1789 sah Herschel mit diesem Fernrohr seinen Mond Enceladus und bald darauf Mimas, dicht am Ring.')],
  [say('the nebula in Orion','der Orionnebel'),20,32,say('The nebula in Orion. Herschel looked at it in 1787 while the tube was still being built: he crept inside and searched for the focus with the eyepiece in his hand.','Der Orionnebel. Herschel sah ihn 1787, als das Rohr noch im Bau war: Er kroch hinein und suchte mit dem Okular in der Hand den Brennpunkt.')],
  [say('the nebula in Andromeda','der Andromedanebel'),46,64,say('The nebula in Andromeda. Herschel guessed that it is a system of stars like the Milky Way, but thought it far too near.','Der Andromedanebel. Herschel vermutete ein System von Sternen wie die Milchstraße, hielt ihn aber für viel zu nah.')],
  [say('a cluster of stars in Hercules','ein Sternhaufen im Herkules'),-46,56,say('The cluster in Hercules, number 13 of Messier’s list. Where Messier saw a round spot without stars, Herschel saw thousands of them.','Der Haufen im Herkules, Nummer 13 in Messiers Liste. Wo Messier einen runden Fleck ohne Sterne sah, sah Herschel Tausende.')]
]
/** The great telescope is turned and raised until the thing looked for stands in it. */
export function use(b,m){
  const {s}=m
  let goal=0,turn=s.turn,lift=s.lift,found=false,time=0
  const side=b.reading(say('Direction','Richtung')),high=b.reading(say('Height','Höhe')),off=()=>Math.hypot((goals[goal][1]-s.turn)*Math.cos(s.lift*rad),goals[goal][2]-s.lift)
  const noise=i=>{const v=Math.sin(i*127.1+3.7)*43758.5453;return v-Math.floor(v)}
  const eye=m.inset(say('What Herschel sees','Was Herschel sieht'),(c,z)=>{
    c.fillStyle='#04070f';c.fillRect(0,0,z,z);const mid=z/2
    if(off()>1.2){
      // The bare sky, thirty degrees wide
      const f=z/30;for(let i=0;i<260;i++){const x=mid+((noise(i)*150-75)-s.turn)*f*.8,y=mid-((noise(i+500)*90)-s.lift)*f;if(x>0&&x<z&&y>0&&y<z){c.fillStyle=`rgba(255,248,226,${.35+noise(i+90)*.5})`;c.beginPath();c.arc(x,y,.7+noise(i+40)*1.7,0,7);c.fill()}}
      const x=mid+(goals[goal][1]-s.turn)*f*.8,y=mid-(goals[goal][2]-s.lift)*f;c.fillStyle='#ffd98a';c.beginPath();c.arc(x,y,goal?4:4.6,0,7);c.fill();c.fillStyle='#ffd98a30';c.beginPath();c.arc(x,y,13,0,7);c.fill()
      c.strokeStyle='#e9c46a';c.lineWidth=2;c.beginPath();c.arc(mid,mid,f*1.2,0,7);c.stroke()
    }else{
      const x=mid+(goals[goal][1]-s.turn)*60,y=mid-(goals[goal][2]-s.lift)*60;c.save();c.translate(x,y)
      if(goal===0){
        c.rotate(-.18);const ring=(from,to)=>{for(const [a,b,colour] of [[104,88,'#cbb68a'],[84,62,'#efdcae']]){c.strokeStyle=colour;c.lineWidth=a-b;c.beginPath();c.ellipse(0,0,(a+b)/2,(a+b)/2*.3,0,from,to);c.stroke()}}
        ring(Math.PI,2*Math.PI);const g=c.createRadialGradient(-10,-12,4,0,0,46);g.addColorStop(0,'#fff0c4');g.addColorStop(1,'#b9955c');c.fillStyle=g;c.beginPath();c.ellipse(0,0,45,41,0,0,7);c.fill();c.fillStyle='#8f6e4140';for(const q of [-18,2,17])c.fillRect(-43,q,86,5);ring(0,Math.PI)
        c.fillStyle='#fffbe9';for(const [far,days,r] of [[128,1.37,2.1],[116,.94,1.6]]){const a=time/days*.8;c.beginPath();c.arc(Math.cos(a)*far,Math.sin(a)*far*.3,r,0,7);c.fill()}
      }else if(goal===3){for(let i=0;i<900;i++){const r=(noise(i)**2.4)*130,a=noise(i+1000)*6.283;c.fillStyle=`rgba(255,${230+noise(i+7)*25},${190+noise(i+9)*60},${.5+noise(i+3)*.5})`;c.beginPath();c.arc(Math.cos(a)*r,Math.sin(a)*r,.6+noise(i+30)*1.2,0,7);c.fill()}}
      else{
        const cloud=(X,Y,r,flat,turned,colour,power)=>{c.save();c.translate(X,Y);c.rotate(turned);c.scale(1,flat);const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,`rgba(${colour},${power})`);g.addColorStop(.4,`rgba(${colour},${power*.4})`);g.addColorStop(1,`rgba(${colour},0)`);c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.restore()}
        if(goal===2){cloud(0,0,170,.3,-.65,'222,226,240',.55);cloud(0,0,40,.6,-.65,'255,246,220',.95);cloud(66,34,18,.8,0,'222,226,240',.7)}
        else{for(const [X,Y,r,flat,a,p] of [[0,10,120,.7,.2,.42],[-50,-20,80,.5,-.7,.34],[56,-24,84,.45,.6,.34],[0,0,38,.8,0,.6]])cloud(X,Y,r,flat,a,'196,222,214',p);cloud(8,-40,34,.7,.4,'4,7,15',.7);c.fillStyle='#fff';for(const [X,Y] of [[-6,2],[6,-4],[9,7],[-3,-9]]){c.beginPath();c.arc(X,Y,2,0,7);c.fill()}}
        for(let i=0;i<40;i++){c.fillStyle='#ffffff90';c.beginPath();c.arc(noise(i)*300-150,noise(i+60)*300-150,.6+noise(i+20)*1.1,0,7);c.fill()}
      }
      c.restore()
    }
  })
  const tell=()=>{
    const [name,to,up,text]=goals[goal],a=to-s.turn,h=up-s.lift
    side(num(Math.abs(s.turn))+'° '+(s.turn<0?say('left','links'):say('right','rechts')));high(num(s.lift)+'°');found=off()<1.2
    b.tell(found?text:say(`Two workmen turn and raise the tube, Caroline writes in the hut below. Look for ${name}: `,`Zwei Arbeiter drehen und heben das Rohr, Caroline schreibt unten in der Hütte. Gesucht: ${name}. `)+[a>1?say('turn right','Nach rechts drehen'):a<-1?say('turn left','Nach links drehen'):'',h>1?say('raise it','heben'):h<-1?say('lower it','senken'):''].filter(Boolean).join(', ')+'.')
  }
  const around=b.slider(say('Turn the platform','Plattform drehen'),{min:-70,max:70,step:.5,value:turn,show:v=>num(v)+'°'},v=>{turn=v}),raise=b.slider(say('Raise the tube','Rohr heben'),{min:20,max:82,step:.5,value:lift,show:v=>num(v)+'°'},v=>{lift=v})
  b.button(say('Another goal','Anderes Ziel'),()=>{goal=(goal+1)%goals.length;tell();eye()});b.button(say('Let the workmen do it','Arbeiter machen lassen'),()=>{turn=around.value=goals[goal][1];lift=raise.value=goals[goal][2]})
  m.at();tell()
  return past=>{
    time+=past
    // Twelve metres of iron move slowly.
    const step=(now,to,most)=>Math.abs(to-now)<.02?to:now+Math.max(-most,Math.min(most,(to-now)*turnBy(2.4,past)))
    if(turn!==s.turn||lift!==s.lift){s.turn=step(s.turn,turn,past*16);s.lift=step(s.lift,lift,past*12);m.at();tell()}
    eye()
  }
}
