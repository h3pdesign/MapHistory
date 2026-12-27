import {num,say} from '../labs/bench.js'
import {turning} from './use.js'
import {across,black,brass,drum,iron,place,steel} from './tools.js'
export const motion=['Ride','Fahren'],look=[24,9,1]
const tyre=['#7d7a74','rubber'],hide=['#5c3a22','leather'],R=[-.52,.4],F=[.6,.44],C=[-.03,.33],RC=.098,RR=.05
export function draw(k){
  const crank=t=>t*2.6,wheel=t=>crank(t)*RC/RR
  const spokes=(r,n)=>{
    k.ring([0,0,0],r-.013,.013,tyre,[],72);k.ring([0,0,0],r-.031,.009,black,[],72);across(k,[[-.045,0],[-.045,.034],[-.038,.034],[-.034,.02],[.034,.02],[.038,.034],[.045,.034],[.045,0]],steel,[0,0,0],24);across(k,drum(-.075,.075,.009),steel,[0,0,0],10)
    for(let i=0;i<n;i++){const a=i/n*Math.PI*2,s=i%2?1:-1,b=a+(i%4<2?.55:-.55);k.bar([Math.cos(b)*.028,Math.sin(b)*.028,s*.038],[Math.cos(a)*(r-.035),Math.sin(a)*(r-.035),0],.0018,steel,.0018,4)}
  }
  const cog=(r,n)=>{k.ring([0,0,0],r-.008,.005,iron,[],40);for(let i=0;i<n;i++){const a=i/n*Math.PI*2;k.box([Math.cos(a)*r,Math.sin(a)*r,0],[.012,.007,.006],iron,[0,0,a])}for(let i=0;i<5;i++){const a=i*Math.PI*.4;k.bar([0,0,0],[Math.cos(a)*(r-.008),Math.sin(a)*(r-.008),0],.005,iron,.005,6)}}
  k.moves(t=>place(...R,0,[0,0,-wheel(t)]),()=>{spokes(.4,32);k.at([0,0,.062],[],()=>cog(RR,10))})
  k.moves(t=>place(...F,0,[0,0,-wheel(t)*.4/.44]),()=>spokes(.44,36))
  k.moves(t=>place(...C,0,[0,0,-crank(t)]),()=>{
    k.at([0,0,.062],[],()=>cog(RC,20));across(k,drum(-.09,.09,.012),steel,[0,0,0],14)
    for(const s of [-1,1])k.at([0,0,s*.092],[0,0,s>0?0:Math.PI],()=>{k.bar([0,0,0],[.15,0,0],.01,steel,.008,10);k.ball([0,0,0],.018,steel,{n:14})})
  })
  // The pedals stay level.
  for(const s of [-1,1])k.moves(t=>{const a=-crank(t)+(s>0?0:Math.PI);return place(C[0]+Math.cos(a)*.15,C[1]+Math.sin(a)*.15,s*.145)},()=>{across(k,drum(-.05,.045,.006),steel,[0,0,0],10);for(const x of [-.034,.034])k.box([x,0,0],[.014,.022,.085],['#1f1e1d','rubber']);for(const z of [-.045,.045])k.box([0,0,z],[.085,.02,.005],steel)})
  // Chain: links that run along the two straight sides and round both cogs
  const d=Math.hypot(C[0]-R[0],C[1]-R[1]),lean=Math.atan2(C[1]-R[1],C[0]-R[0]),off=Math.asin((RC-RR)/d),run=Math.sqrt(d*d-(RC-RR)**2),big=Math.PI+2*off,small=Math.PI-2*off,all=2*run+big*RC+small*RR,links=64
  const on=s=>{
    s=(s%all+all)%all;const n=[Math.PI/2+off,-Math.PI/2-off],dot=(c,r,a)=>[c[0]+Math.cos(a+lean)*r,c[1]+Math.sin(a+lean)*r]
    if(s<run){const [a,b]=[dot(R,RR,n[0]),dot(C,RC,n[0])],f=s/run;return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Math.atan2(b[1]-a[1],b[0]-a[0])]}
    s-=run;if(s<big*RC){const a=n[0]-s/RC;return [...dot(C,RC,a),a+lean-Math.PI/2]}
    s-=big*RC;if(s<run){const [a,b]=[dot(C,RC,n[1]),dot(R,RR,n[1])],f=s/run;return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Math.atan2(b[1]-a[1],b[0]-a[0])]}
    s-=run;const a=n[1]-s/RR;return [...dot(R,RR,a),a+lean-Math.PI/2]
  }
  // Each link only runs as far as the next one of its kind, which looks the same as if all went round.
  for(let i=0;i<links;i++)k.moves(t=>{const [x,y,a]=on(i/links*all+(crank(t)*RC)%(all/links*2));return place(x,y,.062,[0,0,a])},()=>i%2?k.box([0,0,0],[all/links*1.15,.009,.012],iron):k.box([0,0,0],[all/links*.9,.012,.005],steel))
  // Frame with its curved tubes, saddle on a long post, raked fork
  const H=[.33,.84],tube=(p,r=.0145)=>k.tube(p,r,black,{n:12,steps:8}),twin=(p,r)=>{for(const s of [-1,1])tube(p.map(([x,y,z=.055])=>[x,y,s*z]),r)}
  tube([[H[0],H[1],0],[.17,.72,0],[-.05,.63,0],[-.2,.6,0]],.017);tube([[H[0]+.03,H[1]-.12,0],[.24,.5,0],[.1,.37,0],[C[0],C[1]-.0,0]],.017)
  twin([[-.2,.6,.012],[-.33,.53,.05],[R[0],R[1],.062]],.0105);twin([[C[0],C[1],.04],[-.27,.35,.052],[R[0],R[1],.062]],.0105);tube([[-.2,.6,0],[-.13,.47,0],[C[0],C[1],0]],.014)
  across(k,drum(-.05,.05,.028),black,[...C,0],20);k.bar([H[0]+.05,H[1]-.17,0],[H[0]-.012,H[1]+.04,0],.022,black,.022,16)
  const lug=[H[0]+.055,H[1]-.19]
  twin([[lug[0],lug[1],.03],[lug[0]+.05,lug[1]-.1,.05],[F[0]-.05,F[1]+.06,.056],[F[0],F[1],.062]],.011);k.box([lug[0],lug[1],0],[.045,.03,.09],black)
  k.bar([H[0]-.012,H[1]+.04,0],[H[0]-.05,H[1]+.17,0],.012,steel);for(const s of [-1,1]){k.tube([[H[0]-.05,H[1]+.17,0],[H[0]-.02,H[1]+.175,s*.1],[H[0]-.06,H[1]+.16,s*.22],[H[0]-.2,H[1]+.13,s*.27]],.0105,steel,{n:10,steps:7});k.bar([H[0]-.18,H[1]+.134,s*.267],[H[0]-.29,H[1]+.11,s*.283],.016,['#3a2417','wood'],.018,14)}
  k.bar([-.2,.6,0],[-.23,.8,0],.0125,steel);k.box([-.24,.8,0],[.18,.014,.02],steel)
  for(const s of [-1,1])for(let i=0;i<5;i++)k.ring([-.31,.812+i*.009,s*.05],.019,.0032,steel,[Math.PI/2,0,0],16)
  k.loft([[-.37,.845,.03],[-.35,.865,.085],[-.29,.87,.095],[-.21,.862,.055],[-.12,.855,.026],[-.07,.845,.018],[-.06,.83,.01]].map(([x,y,w])=>k.oval(0,0,0,.013,w,18).map(([a,,b])=>[x,y+a-Math.abs(b)*.12,b])),hide,{smooth:true})
  // Mudguard, steps and a stand that keeps the wheels off the floor a little
  k.at([...R,0],[],()=>{for(let i=0;i<14;i++){const a=.35+i*.125;k.box([Math.cos(a+.3)*.43,Math.sin(a+.3)*.43,0],[.004,.056,.05],black,[0,0,a+.3])}})
  for(const [x,y] of [R,F])for(const s of [-1,1]){k.bar([x,y,s*.085],[x,.02,s*.2],.009,brass,.011,10);k.ball([x,y,s*.08],.018,brass,{n:12})}
  for(const [x] of [R,F])k.box([x,.012,0],[.06,.02,.46],brass)
}
export function use(b,m){
  const RATE=24.8,WAY=5.0,pace=b.reading(say('Speed','Tempo')),way=b.reading(say('With one turn of the pedals','Mit einer Pedalumdrehung'))
  way(num(WAY,1)+' m');b.tell(say('The chain turns the small wheel twice for each turn of the pedals. So the wheels can be low, and both feet reach the ground.','Die Kette dreht das Hinterrad zweimal bei jeder Umdrehung der Pedale. So können die Räder niedrig sein, und beide Füße reichen zum Boden.'))
  return turning(b,m,say('Pedal','Treten'),{max:100/RATE,step:5/RATE,where:[.1,.25,.16],reach:0.14,show:v=>num(v*RATE)+say(' a minute',' je Minute')},(past,now)=>pace(num(now*RATE*WAY*.06)+' km/h'))
}
