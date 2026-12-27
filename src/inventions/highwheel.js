import {num,say} from '../labs/bench.js'
import {turning} from './use.js'
import {across,black,brass,drum,iron,place,steel} from './tools.js'
export const motion=['Ride','Fahren'],look=[24,9,1]
const tyre=['#3a3835','rubber'],F=[.32,.64],R=[-.62,.2]
export function draw(k){
  const turn=t=>t*1.7
  const wheel=(r,n)=>{
    k.ring([0,0,0],r-.011,.011,tyre,[],96);k.ring([0,0,0],r-.026,.009,black,[],96);across(k,[[-.06,0],[-.06,.05],[-.05,.05],[-.046,.02],[.046,.02],[.05,.05],[.06,.05],[.06,0]],brass,[0,0,0],28)
    for(let i=0;i<n;i++){const a=(i+(i%2)*.5)/n*Math.PI*2,s=i%2?1:-1;k.bar([Math.cos(a)*.042,Math.sin(a)*.042,s*.052],[Math.cos(a)*(r-.03),Math.sin(a)*(r-.03),0],.002,steel,.002,4)}
  }
  k.moves(t=>place(...F,0,[0,0,-turn(t)]),()=>{
    wheel(.64,48)
    // Two levers on the hub pull all the spokes tight, the new idea of this wheel.
    for(const s of [-1,1]){k.box([0,0,s*.03],[.34,.02,.008],steel);for(const e of [-1,1])k.bar([e*.17,0,s*.03],[e*.36,e*.49,0],.004,steel,.004,6)}
    across(k,drum(-.13,.13,.012),steel,[0,0,0],14);for(const s of [-1,1])k.at([0,0,s*.135],[0,0,s>0?-.6:Math.PI-.6],()=>{k.bar([0,0,0],[.15,0,0],.011,steel,.008,10);k.ball([0,0,0],.02,steel,{n:14})})
  })
  for(const s of [-1,1])k.moves(t=>{const a=-turn(t)+(s>0?-.6:Math.PI-.6);return place(F[0]+Math.cos(a)*.15,F[1]+Math.sin(a)*.15,s*.185)},()=>{across(k,drum(-.05,.045,.006),steel,[0,0,0],10);for(const x of [-.026,.026])across(k,drum(-.042,.042,.014),['#1f1e1d','rubber'],[x,0,0],12);for(const z of [-.045,.045])k.box([0,0,z],[.08,.018,.005],steel)})
  k.moves(t=>place(...R,0,[0,0,-turn(t)*.64/.2]),()=>{wheel(.2,20);across(k,drum(-.09,.09,.009),steel,[0,0,0],12)})
  // Spine, forks and head
  const H=[.27,1.36]
  const spine=[[H[0]-.02,H[1]-.02,0],[.06,1.35,0],[-.2,1.18,0],[-.4,.87,0],[-.53,.53,0],[-.59,.36,0]];k.tube(spine,[.021,.022,.02,.018,.016,.015],black,{n:14,steps:9})
  for(const s of [-1,1]){k.tube([[H[0],H[1]-.04,s*.03],[.285,1.27,s*.062],[.305,.95,s*.078],[F[0],F[1],s*.08]],[.014,.015,.013,.012],black,{n:12,steps:7});k.tube([[-.59,.37,s*.01],[-.6,.31,s*.05],[R[0],R[1],s*.055]],.0105,black,{n:10,steps:6});k.ball([F[0],F[1],s*.083],.024,brass,{n:14})}
  k.bar([H[0]+.004,H[1]-.09,0],[H[0]-.004,H[1]+.09,0],.024,black,.02,20);k.ball([H[0]-.005,H[1]+.095,0],.02,brass,{n:14})
  for(const s of [-1,1]){k.tube([[H[0],H[1]+.05,0],[H[0]+.015,H[1]+.055,s*.12],[H[0]-.01,H[1]+.045,s*.26]],.0105,steel,{n:10,steps:6});k.bar([H[0]-.008,H[1]+.045,s*.25],[H[0]-.022,H[1]+.037,s*.36],.013,['#3a2417','wood'],.019,14)}
  // The cord at the bar pulls a spoon brake against the small wheel.
  k.tube([[H[0],H[1]+.02,.03],[.0,1.38,.03],[-.24,1.18,.03],[-.44,.85,.026],[-.57,.5,.02],[-.655,.42,0]],.0035,['#a8936a','cloth'],{n:5,steps:7});k.at([-.665,.42,0],[0,0,.35],()=>k.box([0,0,0],[.09,.012,.04],iron))
  // Saddle on a long leaf spring, step for mounting
  k.tube([[H[0]-.05,H[1]+.012,0],[.1,1.43,0],[-.04,1.41,0],[-.19,1.27,0],[-.24,1.16,0]],[...Array(5)].map(()=>[.018,.004]),steel,{n:8,steps:7})
  k.loft([[-.13,1.44,.025],[-.11,1.465,.085],[-.05,1.475,.095],[.03,1.465,.05],[.11,1.455,.024],[.15,1.445,.014]].map(([x,y,w])=>k.oval(0,0,0,.013,w,18).map(([a,,b])=>[x,y+a-Math.abs(b)*.14,b])),['#5c3a22','leather'],{smooth:true});for(const s of [-1,1])k.bar([-.06,1.405,0],[-.06,1.455,s*.05],.006,steel,.006,6);k.bar([.07,1.425,0],[.07,1.45,0],.006,steel,.006,6)
  k.box([-.535,.62,.035],[.05,.01,.07],iron)
  for(const [[x,y],z] of [[F,.17],[R,.11]])for(const s of [-1,1]){k.bar([x,y,s*(z-.045)],[x,.02,s*(z+.12)],.01,brass,.013,10);k.box([x,.012,s*(z+.12)],[.07,.02,.07],brass)}
}
export function use(b,m){
  const RATE=16.2,WAY=4.0,pace=b.reading(say('Speed','Tempo')),way=b.reading(say('With one turn of the pedals','Mit einer Pedalumdrehung'))
  way(num(WAY,1)+' m');b.tell(say('The pedals sit on the wheel itself, so only a larger wheel goes further with each turn. The rider sat high above the ground, and a stone in the road could throw him over the handlebar.','Die Pedale sitzen am Rad selbst, deshalb kommt nur ein größeres Rad mit jeder Umdrehung weiter. Gesessen wurde hoch über dem Boden, und ein Stein konnte den Fahrer über den Lenker werfen.'))
  return turning(b,m,say('Pedal','Treten'),{max:100/RATE,step:5/RATE,where:[.44,.56,.2],reach:0.16,show:v=>num(v*RATE)+say(' a minute',' je Minute')},(past,now)=>pace(num(now*RATE*WAY*.06)+' km/h'))
}
