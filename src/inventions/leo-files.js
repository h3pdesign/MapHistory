import {num,say} from '../labs/bench.js'
import {between,cog,rope,stone} from './leonardo.js'
import {knock,wake} from './sound.js'
import {across,brass,dark,drum,iron,oak,pale,place,steel,upright} from './tools.js'
export const look=[34,24,1.2]
const TEETH=60,STEP=.012,BED=.42,LONG=TEETH*STEP
export function draw(k,o){
  Object.assign(o,{cut:0,hammer:0,angle:0})
  k.pad([0,.05,0],[2.0,.1,1.0],dark,[],.018)
  // Frame with four posts; above it the pulley for the weight
  for(const z of [-.3,.3])for(const x of [-.86,.86])k.pad([x,.27,z],[.07,.36,.07],oak,[],.01)
  for(const z of [-.3,.3])k.pad([0,BED-.02,z],[1.86,.08,.07],oak,[],.012);for(const x of [-.86,.86])k.pad([x,BED-.02,0],[.07,.08,.6],oak,[],.012)
  for(const x of [-.72,-.3])k.pad([x,.86,-.3],[.06,.86,.06],oak,[],.01);k.pad([-.51,1.3,-.3],[.56,.07,.08],oak,[],.012)
  // The bed with the bar of iron slides along, drawn by a screw
  const slide=()=>-.36+o.cut*STEP
  k.moves(()=>place(slide(),BED+.05,0),()=>{
    k.pad([0,0,0],[LONG+.24,.05,.26],pale,[],.01);k.box([0,.035,0],[LONG+.14,.022,.12],['#8d9498','bright']);for(const s of [-1,1])k.box([s*(LONG/2+.09),.045,0],[.04,.05,.18],iron)
    k.box([.0,-.05,0],[.09,.06,.09],brass)
  })
  // All teeth lie ready below a smooth cover that grows shorter with each stroke
  k.moves(()=>place(slide(),BED+.05,0),()=>{for(let i=0;i<TEETH;i++)k.at([LONG/2-(i+1)*STEP,0,0],[],()=>k.wedge([0,STEP,.055],.045,[STEP*.7,STEP*.85,.055],.056,steel))})
  k.moves(()=>{const l=Math.max(1e-4,1-o.cut/TEETH);return place(slide()-LONG/2,BED+.107,0).scale({x:l,y:1,z:1})},()=>k.box([LONG/2,-.004,0],[LONG,.014,.114],['#8d9498','bright']))
  k.moves(()=>place(0,BED-.0,0,[o.angle*4,0,0]),()=>k.turned([[-.86,0],...Array.from({length:91},(_,i)=>[-.85+i*.019,i%2?.012:.019]),[.87,0]],steel,{n:12}))
  // The hammer with its chisel turns on an axle between two cheeks
  for(const z of [-.13,.13])k.pad([.52,.62,z],[.09,.36,.04],oak,[],.01)
  k.moves(()=>place(.52,.7,0,[0,0,-o.hammer*.5]),()=>{across(k,drum(-.17,.17,.018),iron,[0,0,0],14);k.pad([-.26,0,0],[.62,.05,.055],pale,[],.012);k.pad([.12,0,0],[.2,.05,.055],pale,[],.012);k.pad([-.56,.0,0],[.13,.15,.13],iron,[],.012);k.wedge([-.572,-.548,.05],-.165,[-.6,-.52,.055],-.07,steel)})
  // Wheel with pegs that press the tail of the hammer down
  k.moves(()=>place(.8,.68,0,[0,0,o.angle]),()=>{across(k,drum(-.07,.07,.075),oak,[0,0,0],26);for(let i=0;i<4;i++){const a=i*Math.PI/2+.5;k.bar([Math.cos(a)*.06,Math.sin(a)*.06,0],[Math.cos(a)*.15,Math.sin(a)*.15,0],.015,iron)}across(k,drum(-.44,.34,.024),dark,[0,0,0],16);k.at([0,0,-.4],[],()=>cog(k,.15,20,.04,oak,{tooth:pale}))})
  for(const z of [-.3,.3])k.pad([.8,.53,z],[.09,.36,.05],oak,[],.01)
  // Long axle with the drum of the falling weight
  k.moves(()=>place(.4,.88,-.4,[0,0,-o.angle*.75]),()=>{cog(k,.2,27,.04,oak,{tooth:pale});across(k,drum(-.03,.2,.09),oak,[0,0,0],30);for(let i=0;i<6;i++)across(k,[[.03+i*.025,.09],[.0425+i*.025,.105],[.055+i*.025,.09]],rope,[0,0,0],26)})
  k.pad([.4,.64,-.31],[.08,.5,.05],oak,[],.01)
  across(k,drum(-.03,.03,.09),pale,[-.51,1.18,-.27],30);k.ring([-.51,1.18,-.27],.09,.012,oak,[],30);across(k,drum(-.07,.07,.014),iron,[-.51,1.18,-.27],12);for(const z of [-.32,-.22])k.box([-.51,1.24,z],[.05,.18,.015],iron)
  k.bar([.4,.98,-.27],[-.5,1.28,-.27],.008,rope)
  const low=()=>1.02-o.cut/TEETH*.72
  k.moves(()=>between([-.6,low(),-.27],[-.6,1.18,-.27]),()=>k.bar([0,0,0],[0,1,0],.008,rope,.008,7))
  k.moves(()=>place(-.6,low(),-.27),()=>{upright(k,[[-.2,0],[-.2,.085],[-.18,.095],[-.03,.095],[-.01,.08],[-.01,0]],stone,[0,0,0],26);k.ring([0,.01,0],.022,.007,iron,[],14)})
}
export function use(b,m){
  const {s}=m;let run=false,t=0
  const teeth=b.reading(say('Teeth cut','Gehauene Zähne')),apart=b.reading(say('Distance','Abstand'))
  const key=b.button(say('Let the weight go','Gewicht loslassen'),()=>{wake();if(s.cut>=TEETH){s.cut=0;t=0;run=false;m.at();return}run=!run});key.classList.add('main')
  m.spot(()=>[-.6,.95-s.cut/TEETH*.72,-.27],.24,()=>key.click(),{active:()=>!run})
  apart(say('always the same','immer gleich'))
  return past=>{
    if(run){
      const n=Math.floor(t);t+=past*2.4;const f=t%1
      s.hammer=f<.72?(f/.72)**1.3:Math.max(0,1-((f-.72)/.1)**2);s.angle=t*Math.PI/2
      if(Math.floor(t+.18)>Math.floor(n+.0)&&f>=.82&&s.cut<Math.floor(t)+1){s.cut=Math.floor(t)+1;knock({f:2600,long:.09,loud:.8,q:3});knock({f:700,long:.06,loud:.5})}
      if(s.cut>=TEETH){run=false;s.hammer=0}
    }
    teeth(s.cut+say(' of ',' von ')+TEETH);key.textContent=s.cut>=TEETH?say('New file, wind up','Neue Feile, aufziehen'):run?say('Stop','Anhalten'):say('Let the weight go','Gewicht loslassen')
    b.tell(s.cut>=TEETH?say('The weight has reached the ground, and the file is cut from end to end. Nobody touched it.','Das Gewicht ist unten, und die Feile ist von einem Ende zum anderen gehauen. Niemand hat sie berührt.')
      :run?say('The pegs lift the hammer and let it fall, and in the meantime the screw moves the bed on by one tooth.','Die Zapfen heben den Hammer und lassen ihn fallen, und inzwischen rückt die Schraube das Bett um einen Zahn weiter.')
      :say('A file needs hundreds of cuts, all as deep and as far apart as the last. Here a falling weight does the work.','Eine Feile braucht Hunderte Hiebe, alle gleich tief und gleich weit auseinander. Hier erledigt das ein fallendes Gewicht.'))
    m.at(m.clock+past)
  }
}
