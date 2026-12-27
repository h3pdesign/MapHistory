import {hole,span,table} from '../bodywork.js'
import {coach,shell} from '../shell.js'
import {landKit} from '../../land/kit.js'
import {black,dark,nickel,red,rolling,steel,wheel,can} from '../parts.js'

// Bugatti Type 35 of 1924, as raced: no lamps, no wings. Shaped after its measurements and photographs from the front, side and rear.
const paint=['#1f69b4','lacquer'],cast=['#a7abad','metal'],hide=['#181716','leather'],strap=['#4a2a18','leather'],wood=['#5b3a22','wood']
const lines=table(`
  -2.06,.43,.004 -1.7,.35,.1 -1.2,.28,.24 -.6,.25,.32 0,.25,.34 .5,.27,.32 1.04,.3,.25
  -2.06,.51,.004,-2.06 -1.7,.48,.17 -1.2,.46,.32 -.6,.46,.4 0,.47,.405 .5,.5,.36 1.04,.52,.265
  -2.05,.6,.004,-2.06 -1.7,.64,.17 -1.2,.7,.33 -.6,.72,.42 0,.73,.41 .5,.75,.345 1.04,.735,.25
  -2,.675,.003,-2.06 -1.7,.755,.1 -1.2,.86,.24 -.6,.9,.34 0,.92,.33 .5,.905,.265 1.04,.875,.17
  -1.93,.71,0,-2.06 -1.7,.79,0 -1.2,.92,0 -.6,.97,0 0,1.005,0 .5,.965,0 1.04,.925,0`,[],[])
// The outline of the radiator on the right side, from its foot to its crown: z, y
const shoe=[[.13,.4],[.165,.45],[.19,.56],[.205,.68],[.195,.79],[.15,.875],[.08,.92],[0,.935]]

export function build(){
  const kit=landKit(),draw=coach(kit),{at,bar,ball,box,pad,tube,turned}=kit,s=shell(lines),ring=kit.ring
  const seats=hole([-.97,-.1],[2.35,4],.2,1.1,{foot:.7})
  draw.skin(s,{cols:span(-2.06,1.04,64),holes:[seats],look:paint,dense:9})
  const edge=span(seats.a+.001,seats.b-.001,40);draw.trim(s,edge.map(t=>[t,seats.low(t)]),.011,hide,{n:8});for(const t of [seats.a,seats.b])draw.trim(s,span(seats.low(t),4,14).map(v=>[t,v]),.011,hide,{n:8})
  draw.trim(s,span(-2.06,1.04,50).map(x=>[x,.02]),.007,paint,{n:6})
  // Radiator: a shell of nickel silver like a horseshoe, with its core and filler
  const both=f=>{for(const z of [1,-1])f(z)},outline=[...shoe,...shoe.slice(0,-1).reverse().map(([z,y])=>[-z,y])]
  tube(outline.map(([z,y])=>[1.1,y+.012,z*1.05]),outline.map(()=>[.066,.022]),nickel,{n:18,steps:4,across:[1,0,0]})
  const fill=(x,look)=>draw.grid([outline.map(([z,y])=>[x,y,z]),outline.map(([,y])=>[x,y,0])],look);fill(1.145,black)
  for(let i=0;i<24;i++){const y=.42+i*.0215,j=shoe.findIndex(p=>p[1]>=y),[a,b]=[shoe[Math.max(0,j-1)],shoe[j]],w=j<1?.13:a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]);bar([1.15,y,-w],[1.15,y,w],.0022,steel)}
  for(let i=-8;i<=8;i++){const z=i*.022,j=shoe.findIndex((p,k)=>k>3&&p[0]<=Math.abs(z)),y=shoe[j<0?7:j];bar([1.152,.42,z],[1.152,Math.min(.93,y[1]+.01),z],.0016,steel)}
  turned([[0,.001],[.0,.034],[.03,.036],[.034,.03],[.036,.001]],nickel,{centre:[1.1,.955,0],turn:[0,0,Math.PI/2]});at([1.182,.895,0],[],()=>ball([0,0,0],[.006,.018,.036],red))
  // Two rows of louvres on the bonnet, its straps and hinge
  both(z=>{
    for(const [y,n,h] of [[.665,34,.1],[.86,30,.045]])for(let i=0;i<n;i++){const x=.12+i*(.82/n),lo=s.at(x,s.find(x,y-h/2,1,1,4)),hi=s.at(x,s.find(x,y+h/2,1,1,4));bar([lo[0],lo[1],(lo[2]+.002)*z],[hi[0],hi[1],(hi[2]+.002)*z],.0055,paint,.0055,6)}
    for(const x of [.06,.97])draw.trim(s,span(1.3,4,20).map(v=>[x,v]),k=>.016,strap,{n:6,flat:.25,sides:[z]});
    draw.trim(s,draw.side(s,[[-1.1,.47],[1,.5]],{below:3}),.0035,steel,{n:4,sides:[z]});for(let i=0;i<24;i++){const x=-1+i*.085,p=s.at(x,s.find(x,.45,1,0,3));ball([p[0],p[1],(p[2]+.001)*z],.005,steel,{n:6})}
    for(let i=0;i<22;i++){const x=-.1+i*.036,a=s.at(x,s.find(x,.3,1,0,3)),b=s.at(x,s.find(x,.37,1,0,3));bar([a[0],a[1],(a[2]+.002)*z],[b[0],b[1],(b[2]+.002)*z],.0045,paint,.0045,6)}
    // Frame ends, springs that pass through the axle, dampers
    tube([[1,.42,.25*z],[1.25,.41,.24*z],[1.5,.37,.23*z],[1.6,.33,.23*z]],[[.018,.045],[.016,.04],[.014,.03],[.012,.02]],paint,{n:10})
    for(let i=0;i<4;i++)tube([[1.58-i*.05,.33+i*.007,.24*z],[1.2,.375+i*.008,.25*z],[.8+i*.05,.33+i*.007,.25*z]],[[.02,.0035],[.02,.0035],[.02,.0035]],steel,{n:8})
    at([1.08,.45,.29*z],[Math.PI/2,0,0],()=>can(kit,[0,0,0],.045,.05,steel));bar([1.08,.45,.31*z],[1.2,.36,.4*z],.01,steel)
    for(let i=0;i<4;i++)tube([[-1.85+i*.04,.4+i*.008,.24*z],[-1.5,.4+i*.008,.29*z],[-1.2,.37+i*.008,.33*z]],[[.02,.0035],[.02,.0035],[.02,.0035]],steel,{n:8});bar([-1.9,.42,.15*z],[-1.85,.4,.24*z],.014,steel)
    bar([.2,.33,.41*z],[1.17,.33,.5*z],.007,steel);bar([-.3,.4,.44*z],[-1.15,.36,.46*z],.006,steel)
  })
  // Hollow front axle, drums and rear axle
  tube([[1.2,.36,-.55],[1.2,.35,-.4],[1.2,.32,-.2],[1.2,.32,.2],[1.2,.35,.4],[1.2,.36,.55]],.024,cast,{n:14});bar([-1.2,.36,-.55],[-1.2,.36,.55],.035,black);at([-1.2,.36,0],[0,0,0],()=>ball([0,0,0],[.12,.11,.1],cast));bar([1.32,.36,-.5],[1.32,.36,.5],.009,steel)
  // Apron with its slots, tie bar and starting handle
  draw.grid(span(1.16,1.52,8).map(x=>span(-.23,.23,8).map(z=>[x,.445-(x-1.16)*.22-z*z*.3,z])),paint);for(const z of [-.12,-.04,.04,.12])for(let i=0;i<3;i++)pad([1.24+i*.045,.436-i*.01-z*z*.3,z],[.01,.004,.06],black,[0,0,-.2],.002)
  bar([1.59,.33,-.24],[1.59,.33,.24],.014,paint);bar([1.2,.3,0],[1.68,.29,0],.009,steel);bar([1.68,.29,0],[1.69,.19,.05],.009,steel);bar([1.69,.19,.05],[1.77,.185,.05],.011,steel)
  // Cockpit: engine turned dash, steering wheel on the right, two leather seats
  draw.grid([1,-1].map(k=>span(1.6,4,12).map(v=>{const p=s.at(-.12,v);return [p[0]-.02,p[1]-.012,p[2]*.985*k]})),cast)
  for(const [z,y,r] of [[-.2,.84,.03],[-.08,.88,.034],[.02,.8,.028],[-.13,.77,.026],[.27,.8,.026]])at([-.15,y,z],[0,Math.PI/2,0],()=>{ring([0,0,0],r,.004,nickel,[],24);can(kit,[0,0,.006],r*.95,.004,['#e8e4d6','paint'],'z')})
  at([-.33,.86,.14],[0,0,-.32],()=>{ring([0,0,0],.2,.012,wood,[0,Math.PI/2,0],48);for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2;at([0,0,0],[a,0,0],()=>box([.004,.1,0],[.004,.2,.026],steel))}ball([.004,0,0],[.012,.03,.03],nickel);bar([0,0,0],[.35,0,0],.014,steel)})
  for(const z of [-.17,.17]){pad([-.62,.45,z],[.46,.1,.31],hide,[0,0,.12],.04);at([-.86,.5,z],[0,0,.3],()=>{pad([0,.21,0],[.08,.44,.32],hide,[],.035);for(let i=0;i<6;i++)pad([.045,.22,(i-2.5)*.05],[.03,.36,.045],hide,[],.013)})}
  box([-.5,.3,0],[1,.02,.6],black);box([0,.33,0],[2.2,.05,.46],dark);box([-.12,.5,0],[.02,.4,.7],black)
  // Outside brake lever, exhaust, small screen, filler on the tail
  tube([[-.05,.45,.45],[-.02,.62,.47],[-.1,.8,.47]],[[.006,.012],[.006,.01],[.008,.008]],steel,{n:8});tube([[.9,.52,-.31],[.75,.42,-.39],[.3,.34,-.43],[-1,.3,-.4],[-1.9,.32,-.3]],.027,steel,{n:14})
  at([-.03,1.03,.13],[0,0,.5],()=>{draw.grid([[-.12,.12].map(z=>[0,0,z]),[-.11,.11].map(z=>[0,.14,z])],['#9fb4b2','glass']);tube([[0,0,-.12],[0,.14,-.11],[0,.145,0],[0,.14,.11],[0,0,.12]],.004,nickel,{n:6})})
  turned([[0,.055],[.012,.05],[.016,.03],[.04,.028],[.044,.001]],nickel,{centre:[-1.22,.915,0],turn:[0,0,Math.PI/2+.12]});bar([-1.255,.965,-.045],[-1.255,.965,.045],.007,nickel)
  // Wheels cast in one piece with their drums: eight flat spokes and a ring of bolts
  const w=wheel({r:.36,wide:.125,rim:.262,style:'cast',colour:cast,draw:({kit,h,rim,across})=>{
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2;kit.at([Math.cos(a)*.145,Math.sin(a)*.145,h*.34],[0,0,a],()=>kit.pad([0,0,0],[.2,.056,.01],cast,[],.003));}
    for(let i=0;i<24;i++){const a=(i+.5)/24*Math.PI*2;kit.ball([Math.cos(a)*(rim-.018),Math.sin(a)*(rim-.018),h*.5],.0055,steel,{n:6})}
    across([[h*.4,rim-.01],[h*.46,rim-.03],[h*.3,rim-.034]],cast);across([[h*.95,.001],[h*.95,.024],[h*.6,.04],[h*.4,.062],[h*.1,.064]],nickel,28);across([[-h*.1,.05],[-h*.1,.165],[-h*.95,.165],[-h*.95,.05]],cast,48);for(let i=0;i<5;i++)across([[-h*.2-i*h*.14,.166],[-h*.24-i*h*.14,.172],[-h*.28-i*h*.14,.166]],cast,48)
  }})
  return rolling(kit.made(),[[-1.2,.36,.6,w,0,-.01],[-1.2,.36,-.6,w,0,-.01],[1.2,.36,.6,w,0,-.03],[1.2,.36,-.6,w,0,-.03]])
}
