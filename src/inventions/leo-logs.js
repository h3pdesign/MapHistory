import {num,say} from '../labs/bench.js'
import {grass,man} from './leonardo.js'
import {knock,wake} from './sound.js'
import {dark,ease,oak,pale,place} from './tools.js'
export const look=[-28,18,1.1]
// Cross logs lie on a circle. Each long log rests on two of them and passes below the one between: that fixes the angle from one to the next.
const R=1.5,E=.034,STEP=Math.acos((R-E)/(R+E)),BARS=7,MID=.86-R,at=(i,r=R)=>{const a=(i-(BARS-1)/2)*STEP;return [Math.sin(a)*r,MID+Math.cos(a)*r]}
const LONGS=[];for(let i=0;i<BARS-2;i++)for(const z of (i%2?[-.23,-.03,.17]:[-.13,.07,.27]))LONGS.push([i,z-.02])
const ORDER=[];for(let i=0;i<BARS;i++){ORDER.push(['bar',i]);if(i>1)LONGS.forEach((l,q)=>l[0]===i-2&&ORDER.push(['long',q]))}
const ALL=ORDER.length,END=at(0)
export function draw(k,o){
  Object.assign(o,{done:ALL,walk:-1,men:0,press:0})
  k.pad([0,.05,0],[2.9,.1,1.3],dark,[],.015);const foot=END[1]-.03
  k.box([0,.16,0],[1.96,.12,1.24],['#3c7886','shade']);k.box([0,.225,0],[1.96,.012,1.24],['#7db8c0','lens'])
  for(const s of [-1,1]){const x=Math.abs(END[0]);k.loft([[.1,0],[foot-.02,.12]].map(([y,c])=>[[s*(x-.16+c),y,-.62],[s*1.42,y,-.62],[s*1.42,y,.62],[s*(x-.16+c),y,.62]]),['#7a6a48','shade']);k.box([s*(1.42+x-.03)/2,foot-.012,0],[1.42-x+.05,.026,1.24],grass)}
  for(const [x,z,r] of [[-.75,.45,.05],[-.6,-.5,.06],[.7,.5,.06],[.78,-.42,.045]])k.ball([x,.22,z],[r*1.3,r*.8,r],['#a39a89','shade'],{n:10})
  ORDER.forEach(([kind,q],n)=>{
    // Each log comes down from above to its place
    const fall=()=>{const f=ease(o.done,n,n+1);return f<=0?null:.7*(1-f)}
    if(kind==='bar'){const p=at(q);k.moves(()=>{const y=fall();return y===null?place(0,0,0,[],1e-5):place(p[0],p[1]+y-o.press*.012*Math.sin(Math.PI*q/(BARS-1)),0)},()=>{k.bar([0,0,-.4],[0,0,.4],.021,['#7b5431','wood'],.019,14);for(const s of [-1,1])k.bar([0,0,s*.4],[0,0,s*.403],.018,pale,.018,14)})}
    else{const [i,z]=LONGS[q],a=at(i,R+E),b=at(i+2,R+E),d=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...d),u=[d[0]/l,d[1]/l],over=.045
      k.moves(()=>{const y=fall();return y===null?place(0,0,0,[],1e-5):place(0,y-o.press*.012*Math.sin(Math.PI*(i+1)/(BARS-1)),0)},()=>{k.bar([a[0]-u[0]*over,a[1]-u[1]*over,z],[b[0]+u[0]*over,b[1]+u[1]*over,z],.0145,q%2?oak:['#93683d','wood'],.0135,12)})}
  })
  // Soldiers walk over it
  for(let q=0;q<4;q++)k.moves(()=>{const f=o.walk-q*.13;if(f<0||f>1||q>=o.men)return place(0,0,0,[],1e-5);const x=(f*2-1)*(Math.abs(END[0])+.18),e=Math.abs(END[0]),y=Math.abs(x)<e?MID+Math.sqrt((R+E+.02)**2-x*x)-.012:foot;return place(x,y+.008*Math.abs(Math.sin(f*70)),.02+(q%2?-.09:.09),[0,0,0])},()=>{
    man(k,{hip:[0,.175,0],neck:[.012,.3,0],hands:[[.07,.27,.05],[.055,.19,-.05]],feet:[[.055,.012,.02],[-.05,.015,-.02]],size:.35,coat:[['#8a3a30','#3f5a78','#56683d','#8a3a30'][q],'shade'],face:[1,0,0]});k.bar([.07,.02,.055],[.07,.56,.055],.004,pale);k.at([.07,.56,.055],[],()=>k.wedge([-.008,.008,.003],0,[-.001,.001,.001],.045,['#b4babd','bright']))
  })
}
export function use(b,m){
  const {s}=m;let goal=0,load=0;s.done=0;s.men=0
  const logs=b.reading(say('Logs laid','Gelegte Stämme')),nails=b.reading(say('Nails and ropes','Nägel und Seile')),slider=b.slider(say('Lay the logs','Stämme legen'),{min:0,max:ALL,step:1,value:0,show:v=>num(v)+say(' of ',' von ')+ALL},v=>{goal=v;wake()})
  const key=b.button(say('Build the bridge','Brücke bauen'),()=>{wake();if(s.done<ALL-.01){goal=slider.value=ALL;return}s.men=4;s.walk=0});key.classList.add('main')
  m.spot(()=>[0,s.done>=ALL-.01?1.0:.55,0],.25,()=>key.click(),{active:()=>s.walk<0&&(goal===Math.round(s.done))})
  nails('0')
  return past=>{
    const before=Math.floor(s.done);s.done+=Math.max(-past*7,Math.min(past*3.2,goal-s.done));if(Math.floor(s.done)>before)knock({f:520,long:.12,loud:.5,q:1})
    if(s.walk>=0){s.walk+=past*.16;load=s.done<ALL-.01?0:Math.min(1,Math.max(0,Math.min(s.walk*3,(1.4-s.walk)*3)));if(s.walk>1.4)s.walk=-1;if(s.done<ALL-.01)s.walk=-1}else load=0
    s.press+=(load-s.press)*Math.min(1,past*3)
    logs(num(Math.floor(s.done+.001))+say(' of ',' von ')+ALL);key.textContent=s.done<ALL-.01?say('Build the bridge','Brücke bauen'):say('Send soldiers across','Soldaten hinüberschicken')
    b.tell(s.walk>=0?say('Their weight presses the logs more firmly together. That is why it needs no nail, no rope and no peg.','Ihr Gewicht presst die Stämme nur fester zusammen. Darum braucht sie keinen Nagel, kein Seil und keinen Zapfen.')
      :s.done>=ALL-.01?say('Each long log lies on two cross logs and passes below the one between. All hold each other. Send soldiers across.','Jeder Längsstamm liegt auf zwei Querstämmen und geht unter dem mittleren hindurch. Alle halten einander. Schicke Soldaten hinüber.')
      :say('Logs that two men can carry, cut in the nearest wood. Lay them one by one.','Stämme, die zwei Männer tragen können, geschlagen im nächsten Wald. Lege sie einen nach dem anderen.'))
    m.at(m.clock+past)
  }
}
