import {drum,upright} from './tools.js'
import {words} from './panels.js'
export const look=[24,34,1.02]
const ceramic=['#f1efe8','enamel'],gold=['#dfb04a','bright'],trace=['#a7a79f','shade']
/** The first package of white ceramic with sixteen gilded legs. The lid lies beside it, so that the chip can be seen. */
export function draw(k){
  const L=1.9,W=.72,Y=.42,wide=.98
  k.pad([0,Y,0],[L,.1,W],ceramic,[],.012)
  for(let i=0;i<8;i++)for(const s of [-1,1]){
    const x=(i-3.5)*.236
    k.box([x,Y+.002,s*(W/2+.035)],[.12,.022,.1],gold);k.box([x,Y-.1,s*(wide/2-.055)],[.12,.2,.02],gold);k.loft([[[x-.06,Y-.2,s*.427],[x+.06,Y-.2,s*.427],[x+.06,Y-.2,s*.447],[x-.06,Y-.2,s*.447]],[[x-.026,Y-.41,s*.43],[x+.026,Y-.41,s*.43],[x+.026,Y-.41,s*.445],[x-.026,Y-.41,s*.445]]],gold)
    // Grey tracks under the glaze lead to the middle.
    const inner=[(i-3.5)*.06,s*.17],outer=[x,s*W/2*.97],d=[outer[0]-inner[0],outer[1]-inner[1]],l=Math.hypot(...d)
    k.box([(inner[0]+outer[0])/2,Y+.0515,(inner[1]+outer[1])/2],[l,.003,.036],trace,[0,-Math.atan2(d[1],d[0]),0])
  }
  k.pad([0,Y+.053,0],[.52,.012,.44],gold,[],.004);k.box([0,Y+.06,0],[.4,.004,.32],['#8d8f8c','enamel'])
  // The chip itself, 3 by 4 millimetres in truth, with blocks of circuits
  k.box([0,Y+.07,0],[.27,.016,.2],['#5b6f86','lacquer'])
  const blocks=[[-.085,-.05,.08,.08],[-.02,-.055,.04,.07],[.07,-.05,.11,.08],[-.08,.045,.09,.07],[.01,.05,.07,.06],[.09,.045,.06,.075]]
  blocks.forEach(([x,z,w,d],n)=>{k.box([x,Y+.079,z],[w,.002,d],[['#8a9e6b','#a68a5e','#6f8fa8','#9c7f98','#7da08e','#a89a63'][n],'lacquer']);for(let i=1;i<9;i++)k.box([x-w/2+w*i/9,Y+.0806,z],[w/26,.0012,d*.92],['#d8d3bf','bright'])})
  for(let i=0;i<8;i++)for(const s of [-1,1]){const a=(i-3.5)*.032,b=(i-3.5)*.055;k.box([a,Y+.0805,s*.093],[.014,.003,.01],gold);k.tube([[a,Y+.082,s*.093],[(a+b)/2,Y+.115,s*.12],[b,Y+.066,s*.15]],.0028,gold,{n:6,steps:4})}
  // Lid and mark
  k.pad([.72,.012,.8],[.52,.018,.44],gold,[0,.3,0],.004);k.at([.72,.022,.8],[0,.3,0],()=>{words(k,'INTEL',[0,0,-.06],.075,['#5d4412','shade']);words(k,'C4004',[0,0,.07],.085,['#5d4412','shade'])})
  upright(k,drum(0,.004,.018),['#77776f','shade'],[-L/2+.07,Y+.05,-.1],16)
}
