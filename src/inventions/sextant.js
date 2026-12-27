import {num,say} from '../labs/bench.js'
import {knock,ring,wake} from './sound.js'
import {brass,dark,drum,ease,letter,place,steel,upright} from './tools.js'
export const motion=['Measure an angle','Winkel messen'],look=[14,8,1]
const C=[0,1.72],R=1.32,black=['#1c1d1e','enamel']
export function draw(k,s){
  // The index arm goes to nought and up again to 48 degrees. It moves half as far as the scale says.
  const arm=t=>s.using?Math.PI/6-s.angle*Math.PI/360:Math.PI/6-.42*(1-ease(t%9,.3,2.6)+ease(t%9,3.6,7.4))
  const dir=a=>[Math.sin(a),-Math.cos(a)],spot=(a,r)=>[C[0]+dir(a)[0]*r,C[1]+dir(a)[1]*r],half=Math.PI/6
  k.pad([0,.05,0],[1.3,.1,.6],dark,[],.03);upright(k,[[.1,0],[.1,.12],[.13,.12],[.15,.04],[.42,.03],[.44,0]],brass,[0,0,-.02],28);k.box([0,.42,-.02],[.3,.03,.05],brass);for(const s of [-1,1])k.box([s*.14,.44,-.02],[.03,.07,.09],brass)
  k.at([0,0,0],[],()=>{
    // Frame of brass bars and the arc with its silver scale of 120 degrees
    const bar=(a,b,w=.045,z=0)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);k.at([(a[0]+b[0])/2,(a[1]+b[1])/2,z],[0,0,Math.atan2(b[1]-a[1],b[0]-a[0])],()=>k.box([0,0,0],[l,w,.035],black))}
    const steps=48,arc=(r,w,deep,look,z,over=.06)=>{for(let i=0;i<steps;i++){const a=-half-over+(half+over)*2*(i+.5)/steps,[x,y]=spot(a,r);k.at([x,y,z],[0,0,a],()=>k.box([0,0,0],[r*(half+over)*2/steps*1.03,w,deep],look))}}
    arc(R-.03,.13,.04,black,0);arc(R,.05,.008,steel,.023)
    bar(C,spot(-half-.03,R-.05),.055);bar(C,spot(half+.03,R-.05),.055);bar(spot(-half,.62),spot(half,.62));bar(spot(-half,.62),spot(0,R-.05));bar(spot(half,.62),spot(0,R-.05))
    for(let i=0;i<=120;i++){const a=half-i/120*2*half,[x,y]=spot(a,R+(i%10?i%5?.012:.006:0));k.at([x,y,.0285],[0,0,a],()=>k.box([0,0,0],[.0025,i%10?i%5?.018:.03:.044,.002],['#22201e','shade']))}
    for(let i=0;i<=12;i++){const a=half-i/12*2*half,[x,y]=spot(a,R-.055);k.at([x,y,.024],[0,0,a],()=>k.at([0,0,0],[Math.PI/2,0,0],()=>[...String(i*10)].forEach((n,j,all)=>letterOf(k,n,(j-(all.length-1)/2)*.02))))}
    k.turned(drum(-.03,.03,.09),brass,{centre:[...C,0],turn:[0,-Math.PI/2,0],n:36})
  })
  // Arm with the large mirror above and the vernier with its clamp below
  k.moves(t=>place(...C,.036,[0,0,arm(t)]),()=>{
    k.loft([[.1,.055],[-.2,.045],[-R+.16,.035],[-R+.12,.07],[-R-.06,.07]].map(([y,w])=>[[-w,y,-.008],[w,y,-.008],[w,y,.008],[-w,y,.008]]),brass);k.box([0,-R,.012],[.12,.05,.006],steel);for(let i=0;i<13;i++)k.box([-.048+i*.008,-R+.012,.016],[.0016,.02,.002],['#22201e','shade'])
    k.at([0,0,.02],[0,0,.55],()=>{k.box([0,0,.09],[.02,.03,.18],brass);k.box([.014,0,.095],[.012,.2,.15],['#dfe8ea','chrome']);k.box([0,0,.012],[.09,.22,.012],brass);k.box([.014,0,.176],[.018,.21,.01],brass)})
    k.turned(drum(.01,.05,.035),brass,{centre:[0,-R-.085,0],turn:[0,-Math.PI/2,0],n:24});k.box([0,-R-.07,-.01],[.05,.06,.03],brass)
    k.at([-.02,-R+.13,.06],[],()=>{k.bar([0,-.02,0],[0,.12,-.04],.008,brass,.008,8);k.ring([0,-.03,.02],.05,.008,brass,[.3,0,0],28);k.ball([0,-.03,.02],[.047,.047,.01],['#d5ecf0','lens'],{n:18})})
  })
  // Small mirror on the left, half of it clear, the telescope on the right, dark glasses between
  const H=spot(-half,.66),E=spot(half,.58)
  k.at([H[0]-.02,H[1],.03],[0,0,.32],()=>{k.box([0,0,.08],[.02,.03,.16],brass);k.box([.014,0,.05],[.01,.15,.08],['#dfe8ea','chrome']);k.box([.014,0,.13],[.008,.15,.08],['#cfe3e8','pane']);k.box([0,0,.01],[.08,.17,.012],brass);k.box([.012,.08,.09],[.018,.012,.17],brass);k.box([.012,-.08,.09],[.018,.012,.17],brass)})
  k.box([E[0]+.02,E[1],.06],[.05,.1,.12],brass);k.at([E[0]+.02,E[1],.125],[0,0,Math.PI],()=>{k.ring([0,0,0],.052,.012,brass,[0,Math.PI/2,0],28);k.turned([[-.34,.02],[-.34,.045],[-.3,.045],[-.29,.032],[-.08,.034],[-.07,.044],[.2,.046],[.21,.056],[.3,.058],[.3,.05],[.22,.045]],brass,{n:32});k.ball([.28,0,0],[.01,.05,.05],['#9fc4cc','lens'],{n:18})})
  const mid=[(H[0]+C[0])/2-.02,(H[1]+C[1])/2];[['#b5382f',-.03],['#2f6f4a',.02],['#33393f',.07]].forEach(([c,d],i)=>k.at([mid[0]+d*.5,mid[1]+d,.03],[0,0,.75],()=>{k.box([0,0,.02],[.016,.05,.04],brass);k.ring([0,0,.09],.045,.007,brass,[0,Math.PI/2,0],24);k.ball([0,0,.09],[.006,.042,.042],[c,'gem'],{n:16})}))
  // Grip of wood behind the frame
  k.tube([[.18,.88,-.01],[.17,.89,-.14],[0,.9,-.19],[-.17,.89,-.14],[-.18,.88,-.01]],[.018,.022,.034,.022,.018],['#4a2b18','wood'],{n:14,steps:7})
}
// The figures of the scale stand upright on the arc.
const letterOf=(k,n,x)=>letter(k,n==='0'?'O':n==='1'?'I':n,[x,0,0],.03,['#e9d9a8','enamel'])
/** Brings the sun down to the horizon, as at noon on a ship. The angle gives the latitude. */
export function use(b,m){
  const {s}=m,places=[[38.7,say('Lisbon','Lissabon')],[51.5,say('London','London')],[23.1,say('Havana','Havanna')],[64.1,say('Reykjavík','Reykjavík')],[14.7,say('Dakar','Dakar')],[41.5,say('Newport','Newport')],[1.3,say('Singapore','Singapur')],[32.7,say('Madeira','Madeira')]]
  Object.assign(s,{using:true,angle:0})
  let n=0,time=0,found=false,goal=0
  const angle=b.reading(say('Height of the sun','Höhe der Sonne')),width=b.reading(say('Latitude','Breite')),up=()=>90-places[n][0]
  const view=m.inset(say('Through the telescope','Blick durchs Fernrohr'),(c,z)=>{
    const f=z/11,y=z*.56+Math.sin(time*1.1)*2,sun=y-(up()-s.angle)*f,half=z/2
    const sky=c.createLinearGradient(0,0,0,y);sky.addColorStop(0,'#7fb2d6');sky.addColorStop(1,'#dcebef');c.fillStyle=sky;c.fillRect(0,0,z,z);c.fillStyle='#2c5a6d';c.fillRect(0,y,z,z)
    for(let i=0;i<16;i++){c.fillStyle='#ffffff22';c.fillRect((i*67+time*9)%(z+50)-50,y+6+(i%7)*17,20+i%4*9,1.5)}
    // The right half is the mirror. It shows the piece of sky to which the arm points, through a dark glass.
    c.save();c.beginPath();c.rect(half,0,half,z);c.clip()
    const level=y+s.angle*f;c.fillStyle='#54616c';c.fillRect(half,0,half,z);if(level<z){c.fillStyle='#1d3640';c.fillRect(half,level,half,z)}
    c.restore();c.save();c.beginPath();c.rect(half-26,0,half+26,z);c.clip()
    const glow=c.createRadialGradient(half,sun,8,half,sun,64);glow.addColorStop(0,'#ffb45a');glow.addColorStop(.32,'#ff9b3c88');glow.addColorStop(1,'#ff9b3c00');c.fillStyle=glow;c.fillRect(0,sun-70,z,140);c.fillStyle='#ffdf9c';c.beginPath();c.arc(half,sun-15,15,0,7);c.fill()
    c.restore();c.strokeStyle='#0b1a2080';c.lineWidth=1.5;c.beginPath();c.moveTo(half,0);c.lineTo(half,z);c.stroke()
  })
  const show=()=>{
    const [lat,name]=places[n],off=Math.abs(s.angle-up()),hit=off<.16
    angle(num(s.angle,1)+'°');width(hit?num(lat,1)+say('° N','° N'):'?')
    if(hit&&!found){found=true;wake();ring({f:1568,long:.9,loud:.16});ring({f:2093,long:1.1,loud:.12,delay:.12})}
    b.tell(hit?say(`The sun rests on the horizon. 90° less ${num(s.angle,1)}° gives ${num(lat,1)}° north: the latitude of ${name}.`,`Die Sonne ruht auf dem Horizont. 90° weniger ${num(s.angle,1)}° ergibt ${num(lat,1)}° Nord: die Breite von ${name}.`):off<5?say('There is the sun. Go on in small steps until it stands on the horizon.','Da ist die Sonne. Weiter in kleinen Schritten, bis sie auf dem Horizont steht.'):say('It is noon on 21 March, somewhere at sea. Move the arm until the mirror brings the sun down to the horizon.','Es ist Mittag am 21. März, irgendwo auf See. Bewege den Arm, bis der Spiegel die Sonne auf den Horizont holt.'))
  }
  const slider=b.slider(say('Move the arm','Arm bewegen'),{min:0,max:100,step:.1,value:0,show:v=>num(v,1)+'°'},v=>{goal=v}),step=d=>{goal=slider.value=Math.max(0,Math.min(100,Math.round((goal+d)*10)/10));wake();knock({f:3400,long:.015,loud:.25})}
  b.button('− 0.1°'.replace('.',say('.',',')),()=>step(-.1));b.button('+ 0.1°'.replace('.',say('.',',')),()=>step(.1))
  b.button(say('Another place','Anderer Ort'),()=>{n=(n+1+Math.floor(Math.random()*(places.length-1)))%places.length;found=false;show()})
  m.at();show()
  return past=>{time+=past;if(Math.abs(goal-s.angle)>.001){s.angle+=(goal-s.angle)*Math.min(1,past*12);if(Math.abs(goal-s.angle)<.02)s.angle=goal;m.at();show()}view()}
}
