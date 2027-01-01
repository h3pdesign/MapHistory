// The Colossus of Rhodes on its mole between two harbours, from src/castles/colossus.js, whose sources hold here too. Goods, stalls and people are invented.
import {kit,luck} from './kit.js'
import {donkey} from './pharos.js'
import {crowd,flame,looks} from './wonders.js'
import {plots} from './wonderPlots.js'

const {sin,cos,PI}=Math
export const about={id:'colossus',eye:1.62,pace:2.3,walk:{cell:.28,box:plots.colossus.box,low:-5,high:60,figure:{tall:1.72,step:.5,body:.24}}}
/** An amphora for wine from Rhodes. */
const amphora=(k,lie)=>k.at(lie?{tip:90,y:.17}:{},()=>{k.use('terra',[.86,.58,.38],()=>{k.lathe(0,0,[[.02,0],[.05,.06],[.16,.3],[.18,.52],[.14,.68],[.05,.76],[.045,.92],[.065,.95],[.045,.95]],14);for(const s of [-1,1])k.pipe([[s*.05,.91,0],[s*.14,.92,0],[s*.135,.7,0]],.014,5,{round:.03})})})
export function build({solid,folk}){
  const k=kit({grid:.8}),next=luck(4),start={at:[9,2,78],to:[0,24,0]}
  k.zone('street',{bare:true,sees:[]})
  // Goods on the mole.
  for(const [x,z] of [[3,66],[15,58],[3.4,48],[14.6,82]])k.at({x,y:1.9,z,turn:next()*40},()=>{for(let i=0;i<5;i++)for(let j=0;j<3;j++)k.at({x:i*.4,z:j*.4,y:0},()=>amphora(k));for(let i=0;i<3;i++)k.at({x:-.6-i*.05,z:i*.45},()=>amphora(k,true))})
  for(const [x,z,ink] of [[14.5,70,'#b8473a'],[3.2,57,'#d8b45a']])k.at({x,y:1.9,z,turn:x>9?0:180},()=>{k.use('pine',()=>{for(const a of [-1,1])for(const b of [-1.4,1.4])k.cyl(a,b,.04,0,2.3,6);k.box(-.9,-.3,.8,.86,-1.3,1.3);for(const b of [-1.2,1.2])k.box(-.85,-.35,0,.8,b-.04,b+.04)});k.use('cloth',ink,()=>k.sheet(12,8,(u,v)=>[-1.3+2.5*u,2.35+.25*u-.12*sin(u*PI)-.05*sin(v*PI*4),1.6-3.2*v],{both:true}));for(let i=0;i<9;i++)k.use(i%2?'leaves':'terra',i%2?[1,1,.5]:[.9,.5,.2],()=>k.ball(-.75+(i%3)*.15,.92,-1.1+i*.27,.07,7));k.at({x:.35,turn:180},()=>looks.greek(k,next))})
  for(const [x,z,t] of [[6,62,90],[12,50,-80],[7.5,72,95]])k.at({x,y:1.9,z,turn:t},()=>donkey(k,next,{load:false}))
  // The fire on the altar of Helios, in the place of the model's own.
  for(let i=0;i<5;i++)flame(k,17.2-.47*.9*(i-2),4.5,-9.15-.88*-.9*(i-2)*-1,.2+.04*(i%2),{ink:[1.6,.55,.08]})
  crowd(k,folk,looks.greek,next,{most:72,near:[3,20]})
  const done=k.done();done.solid=solid;done.start=start;return done
}
