import {num,say} from '../labs/bench.js'
import {cord,rope} from './leonardo.js'
import {turning} from './use.js'
import {dark,iron,oak,pale,place,steel,upright} from './tools.js'
export const look=[28,20,1.2]
const Y=.92,WOOL=['#e7ddc6','fur']
export function draw(k,o){
  Object.assign(o,{yarn:.12,phase:0})
  k.pad([0,.05,0],[1.7,.1,.86],dark,[],.018)
  // Frame: two uprights for the great wheel below and the spindle above
  for(const x of [-.5,.42])for(const z of [-.2,.2])k.pad([x,.58,z],[.07,.96,.06],oak,[],.01)
  for(const x of [-.5,.42]){k.pad([x,Y+.11,0],[.09,.08,.56],oak,[],.012);k.pad([x,.44,0],[.08,.07,.4],oak,[],.01);k.pad([x,Y,0],[.05,.14,.38],oak,[],.01)}
  for(const z of [-.2,.2])k.pad([-.04,.14,z],[1.0,.08,.07],oak,[],.012)
  const w=t=>t*1.6
  // The great wheel turns two pulleys of different size at once, so flyer and bobbin run at different speeds
  k.moves(t=>place(.62,.44,0,[w(t),0,0]),()=>{
    k.ring([0,0,0],.31,.028,oak,[0,Math.PI/2,0],56);k.ring([.035,0,0],.31,.022,oak,[0,Math.PI/2,0],56);for(let i=0;i<6;i++){const a=i*Math.PI/3;k.bar([.015,Math.cos(a)*.04,Math.sin(a)*.04],[.015,Math.cos(a)*.3,Math.sin(a)*.3],.016,pale)}
    k.turned([[-.05,0],[-.05,.05],[-.01,.06],[.05,.06],[.08,.045],[.08,0]],oak);k.bar([-1.18,0,0],[.16,0,0],.018,iron);k.bar([.15,0,0],[.15,.16,0],.014,iron);k.bar([.15,.16,0],[.29,.16,0],.02,pale)
  })
  const spin=t=>t*11,slow=t=>t*7.6
  k.moves(t=>place(0,Y,0,[spin(t),0,0]),()=>{
    // The flyer: two arms around the bobbin that lay the thread on it
    k.bar([-.72,0,0],[.6,0,0],.012,steel);k.turned([[.5,0],[.5,.075],[.515,.06],[.53,.075],[.53,0]],pale,{n:26})
    k.turned([[-.44,0],[-.44,.035],[-.38,.045],[-.36,0]],oak);for(const s of [-1,1]){k.tube([[-.4,0,0],[-.385,s*.1,0],[-.33,s*.185,0],[-.2,s*.195,0],[.17,s*.195,0]],[.022,.02,.016,.014,.011],pale,{n:10});for(let i=0;i<8;i++)k.bar([-.24+i*.055,s*.2,0],[-.24+i*.055,s*.228,0],.004,iron,.004,6)}
    k.bar([-.56,0,0],[-.4,.1,0],.004,rope);k.bar([-.4,.11,0],[-.24,.205,0],.004,rope)
  })
  const to=t=>.115*(Math.abs((t*.35)%2-1)*2-1)
  k.moves(t=>place(-.02+to(t),Y,0,[slow(t),0,0]),()=>{k.turned([[-.17,0],[-.17,.1],[-.15,.1],[-.14,.03],[.14,.03],[.15,.1],[.17,.1],[.17,.03],[.34,.03],[.345,.055],[.355,.045],[.365,.055],[.37,.02],[.37,0]],oak,{n:30})})
  k.moves(t=>place(-.02+to(t),Y,0,[slow(t),0,0]).scale({x:1,y:.034+o.yarn*.056,z:.034+o.yarn*.056}),()=>k.turned([[-.138,0],[-.138,.7],[-.12,1],...Array.from({length:17},(_,i)=>[-.11+i*.01375,i%2?1:1.06]),[.12,1],[.138,.7],[.138,0]],WOOL,{n:26}))
  // A fork at the end of a swinging lever pushes the bobbin to and fro, so that the thread fills it evenly
  k.moves(t=>place(.16+to(t),Y,0),()=>{for(const s of [-1,1])k.box([0,-.08,s*.042],[.018,.24,.012],iron);k.box([0,-.2,0],[.026,.05,.12],iron);k.bar([0,-.2,0],[0,-.34,0],.012,iron)})
  k.bar([-.45,Y-.34,0],[.4,Y-.34,0],.012,steel)
  for(const [z,x,r] of [[1,.515,.066],[-1,.515,.066]])cord(k,()=>[.62,.44,z*.33],()=>[x,Y+.0,z*r],.006)
  for(const z of [1,-1])cord(k,()=>[.65,.44,z*.33],t=>[.335+to(t),Y,z*.05],.006)
  // Distaff with wool, and the thread that runs into the hollow axle
  upright(k,[[.1,.05],[.13,.05],[.14,.016],[1.02,.014],[1.03,0]],oak,[-.74,0,.24],14);k.ball([-.74,1.12,.24],[.11,.2,.11],WOOL,{n:22});for(const y of [1.05,1.13,1.2])k.ring([-.74,y,.24],.112,.007,['#a5402f','cloth'],[Math.PI/2,0,0],26)
  k.bar([-.735,.96,.2],[-.71,Y+.01,.0],.005,WOOL)
}
export function use(b,m){
  const {s}=m,fly=b.reading(say('Flyer','Flügel')),bob=b.reading(say('Bobbin','Spule')),long=b.reading(say('Thread','Faden'));let metres=0
  b.tell(say('Turn the wheel. It twists the thread and winds it up in one go, with no stop between.','Drehe das Rad. Es dreht den Faden und wickelt ihn zugleich auf, ohne Pause dazwischen.'))
  return turning(b,m,say('Turn the wheel','Rad drehen'),{max:1.5,where:[.77,.6,0],show:v=>v?num(v*40)+say(' turns a minute',' Drehungen je Minute'):say('at rest','in Ruhe')},(past,now)=>{
    fly(num(now*40*6.9)+say(' a minute',' je Minute'));bob(num(now*40*4.75)+say(' a minute',' je Minute'));metres+=now*past*.35;long(num(metres,1)+' m');s.yarn=Math.min(1,.12+metres*.03)
    if(now>.05)b.tell(say('The flyer runs faster than the bobbin and so lays the thread around it. The bobbin slides to and fro and fills evenly. On ordinary spinning wheels one had to stop and move the thread by hand.','Der Flügel läuft schneller als die Spule und legt so den Faden um sie. Die Spule gleitet hin und her und füllt sich gleichmäßig. An gewöhnlichen Spinnrädern musste man anhalten und den Faden von Hand umhängen.'))
  })
}
