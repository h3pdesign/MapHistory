import {bodywork,hole,span,table} from '../bodywork.js'
import {shell} from '../shell.js'
import {black,bumper,chrome,dark,glass,lamp,lens,red,rolling,seat,steering,wheel} from '../parts.js'

// Cadillac Eldorado Biarritz of 1959, open. Shaped after its measurements and photographs from the front, rear and side.
const paint=['#e58f98','lacquer'],hide=['#efebe2','leather']
const lines=table(`
  -2.85,.36,0 -2.84,.36,.6 -2.78,.34,.82 -2.2,.28,.88 -1.65,.24,.9 -.8,.2,.9 .5,.19,.9 1.65,.21,.88 2,.24,.86 2.3,.3,.8 2.45,.32,.55 2.48,.32,.27 2.49,.32,0
  -3,.45,0 -2.99,.45,.62 -2.95,.44,.88 -2.2,.41,.97 -1.65,.39,.985 -.8,.36,.99 .5,.36,.985 1.65,.38,.98 2.1,.4,.96 2.42,.42,.88 2.55,.43,.6 2.57,.43,.3 2.58,.43,0
  -3,.56,0 -2.99,.56,.62 -2.96,.57,.9 -2.2,.6,1 -1.65,.6,1.015 -.8,.58,1.01 .5,.58,1 1.65,.6,1 2.1,.61,.98 2.44,.61,.9 2.53,.6,.6 2.55,.6,.3 2.56,.6,0
  -2.97,.65,0 -2.96,.65,.62 -2.92,.68,.85 -2.2,.745,.92 -1.65,.77,.95 -.8,.78,.975 .5,.77,.98 1.65,.775,.97 2.1,.775,.955 2.46,.775,.89 2.53,.765,.6 2.54,.76,.3 2.55,.76,0
  -2.93,.72,0 -2.92,.72,.6 -2.86,.75,.74 -2.2,.82,.79 -1.65,.85,.83 -.8,.885,.88 .5,.89,.89 1.65,.87,.88 2.1,.855,.87 2.47,.835,.8 2.52,.825,.58 2.53,.825,.3 2.53,.825,0
  -2.85,.76,0 -2.84,.76,.45 -2.76,.78,.52 -2.2,.85,.56 -1.65,.885,.6 -.8,.915,.7 .5,.92,.7 1,.93,.66 1.65,.9,.64 2.1,.875,.62 2.32,.855,.56 2.4,.85,.4 2.41,.85,.2 2.42,.85,0
  -2.75,.8,0,-3.5 -2.2,.87,0 -1.65,.905,0 -.8,.93,0 .5,.95,0 1,.95,0 1.65,.925,0 2,.9,0 2.2,.88,0,2.5 2.3,.87,0,3.05`,[-3.5,-3.3,-3.1],[2.3,2.6,2.85,3.05])
// A tail fin from its outer foot over the edge to its inner foot, and the windscreen from the door to the middle
const fin=[
  [[-2.92,.72,.87],[-2.4,.79,.9],[-1.8,.83,.92],[-1.1,.868,.92]],[[-3,.88,.85],[-2.4,.885,.872],[-1.8,.88,.9],[-1.1,.88,.915]],[[-3.03,1.065,.82],[-2.4,.99,.855],[-1.8,.928,.885],[-1.1,.887,.91]],
  [[-2.96,.9,.775],[-2.4,.88,.81],[-1.8,.87,.84],[-1.1,.88,.88]],[[-2.88,.73,.68],[-2.4,.78,.7],[-1.8,.83,.74],[-1.1,.87,.82]]
]
const screen=[
  [[.5,.9,.85,0],[.82,.92,.81,1],[1.05,.94,.6,2],[1.15,.955,.3,3],[1.18,.96,0,4]],[[.46,1.14,.8,0],[.7,1.15,.74,1],[.86,1.16,.54,2],[.93,1.165,.26,3],[.945,1.17,0,4]],[[.38,1.35,.71,0],[.48,1.36,.63,1],[.58,1.37,.44,2],[.625,1.375,.21,3],[.635,1.378,0,4]]
]
const tyre={r:.36,wide:.2,rim:.212,style:'disc',colour:chrome,capR:.19,n:20,white:.225,whiteTo:.312}

export function build(){
  const mouth=hole([2.52,3.05],[1.02,3.65],.05,.2,{ends:'a'}),back=hole([-3.5,-3.29],[1.15,3.1],.03,.2,{ends:'b'})
  const {kit,draw,s,both,seam,handle,wing}=bodywork({paint,deepWell:.42,
    body:{lines,below:3.6,arches:[{x:-1.651,y:.36,r:.42,high:.13},{x:1.651,y:.36,r:.46,high:.33}],cols:span(2.3,3.05,14),holes:[mouth,back],open:{from:-1.3,to:.98,z:t=>t>.8?.62:.76,lo:4}}
  }),{at,box,bar,pad,ball,tube,turned}=kit
  // Grille of small bright studs above and below a bar, and its twin at the rear
  draw.sink(s,mouth,.05,dark);draw.frame(s,mouth,.012,chrome,{middle:'b'});draw.sink(s,back,.03,dark);draw.frame(s,back,.012,chrome,{middle:'a'})
  const grate=(low,high,rows,wide,x)=>{for(let j=0;j<rows;j++){const y=low+(high-low)*(j+.5)/rows;bar([x,y,-wide],[x,y,wide],.0045,chrome);for(let i=0;i<34;i++)ball([x+Math.sign(x)*.012,y,((i+.5)/17-1)*wide],[.016,.0145,.0125],chrome,{n:8})}}
  grate(.455,.575,3,.61,2.53);grate(.625,.79,4,.61,2.51);grate(.485,.625,4,.6,-2.985)
  draw.strip([[2.545,.6,.66],[2.565,.6,.3],[2.57,.6,0],[2.565,.6,-.3],[2.545,.6,-.66]].map(p=>[p,[1,0,0]]),.018,chrome,{n:8,flat:.6})
  const fins=wing(fin,{creases:[2],lip:.003});draw.trim(fins,span(0,3,40).map(t=>[t,2]),.007,chrome,{n:6})
  both(z=>{
    for(const q of [.7,.865])lamp(kit,[q>.8?2.545:2.575,.705,q*z],.071,{yaw:(q>.8?.22:.05)*z,bowl:chrome,deep:.05,dome:.18})
    // The brow over the lamps
    draw.strip([[2.3,.822,.95],[2.47,.815,.9],[2.56,.812,.78],[2.575,.812,.6]].map(([x,y,q])=>[[x,y,q*z],[.5,.8,.2*z]]),.016,chrome,{n:8,flat:.6})
    // The ends of the bumper hold two round lamps each
    for(const [q,x] of [[.68,2.6],[.86,2.52]])at([x,.39,q*z],[0,-.12*z,0],()=>{turned([[-.22,.05],[-.14,.092],[0,.1],[.02,.094],[.015,.075]],chrome,{n:32});turned([[0,.075],[.012,.05],[.016,.001]],lens,{n:28});turned([[-.03,.074],[-.03,.001]],['#8d9196','metal'],{n:24})})
    // Rear: two red bullets at the fin, a round nozzle below
    for(const q of [.775,.865])at([-3,.905,q*z],[],()=>{turned([[.3,.004],[.12,.03],[0,.038],[-.01,.035]],chrome,{n:24});turned([[-.01,.034],[-.05,.03],[-.09,.018],[-.115,.001]],red,{n:24})})
    at([-2.97,.525,.79*z],[0,.06*z,0],()=>{turned([[.3,.09],[.12,.135],[0,.14],[-.05,.125],[-.045,.1],[-.01,.095]],chrome,{n:40});turned([[-.015,.095],[-.035,.05],[-.04,.001]],lens,{n:32});turned([[0,.095],[0,.001]],['#a9adb0','metal'],{n:24})})
    tube([[-2.9,.62,.83*z],[-3.01,.72,.83*z],[-3.03,.84,.82*z]],[[.05,.075],[.03,.05],[.018,.055]],chrome,{n:12})
    tube([[.75,.92,.83*z],[.76,.97,.88*z],[.77,.99,.91*z]],.008,chrome,{n:8});ball([.77,1.01,.93*z],[.03,.05,.055],chrome)
    pad([-.15,.7,.83*z],[1.7,.36,.04],hide,[],.012);tube([[1.03,.955,(z>0?.5:-.05)],[.98,1,(z>0?.33:-.22)],[.9,1.07,(z>0?.16:-.4)]],.004,chrome,{n:6})
  })
  bumper(draw,[[2.18,.4,.97],[2.44,.4,.94],[2.58,.39,.72],[2.63,.36,.4],[2.645,.345,0]],{r:.075,thin:.45});bumper(draw,[[-2.7,.41,.9],[-2.96,.41,.86],[-3.04,.4,.6],[-3.05,.4,0]],{r:.06,thin:.45})
  // Chrome from the windscreen over the back, along the wings and the sill
  seam([[.95,.872],[.3,.872],[-.8,.862],[-1.65,.815],[-2.2,.755],[-2.75,.69]],.012,chrome,{n:8,flat:.5,off:.003,smooth:true,below:4.1});draw.trim(s,span(.95,2.42,24).map(x=>[x,4.05]),.011,chrome,{n:8,flat:.5,off:.002})
  seam([[-1.2,.235],[1.16,.235]],.028,chrome,{n:10,flat:.35,off:.003});seam([[-2.85,.4],[-2.05,.335]],.02,chrome,{n:10,flat:.4,off:.003})
  // Windscreen that runs round to the doors
  const w=shell(screen);draw.skin(w,{cols:span(0,4,28),look:glass,dense:8});for(const [v,r] of [[0,.012],[2,.014]])draw.trim(w,span(0,4,40).map(t=>[t,v]),r,chrome,{n:8});draw.trim(w,span(0,2,12).map(v=>[0,v]),.013,chrome,{n:8})
  pad([.66,1.32,0],[.015,.055,.24],chrome,[],.006)
  // Joints
  seam([[-.72,.86],[-.72,.32]]);seam([[-.72,.32],[-.68,.27],[.72,.27],[.76,.32]]);seam([[.76,.32],[.78,.87]])
  draw.trim(s,span(0,1,40).map(k=>[1.08+1.97*k,4.72-.1*k]),.0032,black,{n:4});draw.trim(s,span(4.72,6,14).map(v=>[1.08,v]),.0032,black,{n:4});draw.trim(s,span(0,1,30).map(k=>[-1.75-1.75*k,4.85-.35*k]),.0032,black,{n:4});draw.trim(s,span(4.85,6,14).map(v=>[-1.75,v]),.0032,black,{n:4})
  handle(-.6,.8,.17);for(const z of [1,-1])bar([2.45,.875,0],[2.38,.888,.13*z],.007,chrome)
  // Inside
  box([-.2,.26,0],[2.3,.03,1.8],['#c9767e','cloth']);seat(kit,[-.1,.52,0],1.5,hide,{back:.52,lean:.25,pleats:12,deep:.55,thick:.18,piping:paint});seat(kit,[-1,.55,0],1.42,hide,{back:.46,lean:.25,pleats:12,deep:.5,thick:.16,piping:paint})
  pad([.86,.88,0],[.3,.2,1.6],paint,[0,0,-.12],.06);pad([.71,.84,0],[.04,.07,1.46],chrome,[],.014);pad([-1.42,.93,0],[.34,.09,1.5],hide,[0,0,.03],.04)
  steering(kit,[.42,.93,-.4],.21,{look:hide,arms:2,lean:.55,column:.35,horn:true})
  pad([2.735,.36,0],[.008,.13,.32],black,[],.004);pad([-3.1,.41,0],[.008,.13,.32],black,[],.004)
  box([0,.2,0],[2.4,.05,1.7],dark);box([2,.34,0],[.7,.06,1.1],dark);box([-2.2,.34,0],[1.1,.06,1.3],dark);for(const x of [-1.651,1.651])bar([x,.36,-.65],[x,.36,.65],.04,dark)
  const wheels=wheel(tyre)
  return rolling(kit.made(),[[-1.651,.36,.775,wheels],[-1.651,.36,-.775,wheels],[1.651,.36,.775,wheels],[1.651,.36,-.775,wheels]])
}
