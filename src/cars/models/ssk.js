import * as T from 'three'
import {hole,shell,span} from '../shell.js'
import {bodywork,table} from '../bodywork.js'
import {black,can,chrome,dark,glass,lamp,plate,red,rolling,steel,wheel} from '../parts.js'

// Mercedes-Benz SSK of 1928 to 1930 with the short body of the works, its exhaust pipes outside and two spare wheels. Shaped after its wheelbase and photographs from all sides.
const white=['#e6e5de','lacquer'],hide=['#6d2020','leather'],oak=['#6a3a1f','wood'],strap=['#6b4423','leather'],hose=['#c9c6bb','chrome'],drum=['#5a3527','iron']
const hull=table(`
  -1.74,.6,0 -1.71,.6,.25 -1.6,.57,.35 -1.2,.5,.42 -.7,.48,.44 -.2,.47,.42 .5,.47,.34 1.2,.47,.25
  -1.79,.72,0 -1.76,.72,.29 -1.64,.7,.41 -1.2,.68,.5 -.7,.67,.51 -.2,.67,.48 .5,.67,.37 1.2,.67,.275
  -1.74,.88,0 -1.71,.88,.3 -1.59,.88,.415 -1.2,.88,.515 -.7,.88,.53 -.2,.88,.495 .5,.87,.38 1.2,.87,.285
  -1.62,1.01,0 -1.59,1.01,.26 -1.48,1.015,.365 -1.18,1.035,.475 -.7,1.045,.505 -.2,1.03,.475 .5,1.0,.365 1.2,.98,.28
  -1.5,1.08,0 -1.47,1.085,.17 -1.38,1.1,.25 -1.14,1.125,.335 -.7,1.145,.38 -.2,1.13,.355 .5,1.09,.27 1.2,1.065,.215
  -1.4,1.12,0,-1.95 -1.36,1.13,0,-1.8 -1.28,1.14,0,-1.6 -1.1,1.155,0,-1.2 -.7,1.195,0 -.2,1.19,0 .5,1.155,0 1.2,1.125,0`,[-1.95,-1.8,-1.6],[]).map(l=>l.map((p,i)=>[p[0],p[1],p[2],[-1.95,-1.8,-1.6,-1.2,-.7,-.2,.5,1.2][i]]))
const shield=[[.43,0],[.435,.17],[.49,.245],[.58,.275],[.96,.285],[1.05,.262],[1.115,.17],[1.155,.07],[1.165,0]]
const half=y=>{for(let i=0;i<shield.length-1;i++)if(y<=shield[i+1][0]){const [a,p]=shield[i],[b,q]=shield[i+1];return p+(q-p)*(y-a)/(b-a||1)}return 0}
/** A wing round a wheel at x: angles from its rear end to its front, with the distance of its crown from the axle at each of them. */
const guard=(x,list,wide)=>[[-.045,wide,0],[-.012,wide-.012,0],[0,wide-.07,0],[.002,wide-.14,0],[-.03,wide-.21,0]].map(([d,z])=>list.map(([a,r,o=0])=>[x+Math.cos(a)*(r+d),.419+Math.sin(a)*(r+d),z+o]))

export function build(){
  const s0=shell(hull),dip=t=>{const k=Math.abs((t+.8)/.4);return .8+.27*k**3},mouth=hole([-1.19,-.41],[t=>s0.find(t,dip(t),1,1,5),()=>5])
  const {kit,draw,s,both,seam,wing}=bodywork({paint:white,body:{lines:hull,below:4,ends:[-1.6,1.1],cols:span(-1.19,-.41,26),holes:[mouth]}}),{at,box,bar,pad,ball,tube,turned,ring:hoop}=kit
  // The rolled edge of the cockpit, lined with leather
  draw.trim(s,span(-1.19,-.41,40).map(t=>[t,mouth.low(t)]),.017,hide,{n:10,off:.002});for(const t of [-1.19,-.41])draw.trim(s,span(mouth.low(t),5,14).map(v=>[t,v]),.017,hide,{n:10,off:.002})
  both(z=>draw.grid([0,.05,.24].map((d,i)=>span(-1.19,-.41,26).map(t=>{const p=s.at(t,mouth.low(t));return [p[0],p[1]-d,(p[2]-.012-.045*i)*z]})),hide))
  // Radiator: a slight point in front, honeycomb behind a frame of nickel silver
  const face=(y,z)=>[1.345-Math.abs(z)*.17,y,z]
  both(z=>{
    const edge=shield.map(([y,q])=>[y,q*z])
    draw.grid(span(.435,1.16,24).map(y=>span(z>0?1:0,z>0?0:1,8).map(k=>{const p=face(y,k*half(y)*z);return [p[0]-.018,p[1],p[2]]})),dark)
    tube(edge.map(([y,q])=>face(y,q)),.013,chrome,{n:8,steps:4});draw.grid([[.004,1],[-.03,1.02],[-.17,1.0]].map(([d,k])=>edge.map(([y,q])=>{const p=face(y,q);return [p[0]+d,.8+(p[1]-.8)*k,p[2]*k]})),chrome)
    for(let i=0;i<14;i++){const q=(i+.5)*.02;let lo=.435,hi=1.16;while(half(lo)<q+.006)lo+=.004;while(half(hi)<q+.006)hi-=.004;tube([lo,hi].map(y=>{const p=face(y,q*z);return [p[0]-.008,p[1],p[2]]}),.0022,steel,{n:4,steps:1})}
    for(let i=0;i<34;i++){const y=.455+i*.0205,w=half(y)-.005;if(w>.01)bar([face(y,0)[0]-.007,y,0],[face(y,w)[0]-.007,y,w*z],.0022,steel,.0022,4)}
  })
  turned([[0,.045],[.012,.046],[.02,.036],[.04,.036],[.046,.044],[.066,.044],[.075,.02],[.08,.001]],chrome,{centre:[1.24,1.145,0],turn:[0,0,Math.PI/2]});at([1.24,1.285,0],[0,Math.PI/2,0],()=>{hoop([0,0,0],.05,.005,chrome,[],36);for(let i=0;i<3;i++){const a=Math.PI/2+i*Math.PI*2/3;tube([[0,0,0],[Math.cos(a)*.05,Math.sin(a)*.05,0]],[[.009,.006],[.003,.003]],chrome,{n:6,steps:1})}});bar([1.24,1.21,0],[1.24,1.24,0],.008,chrome);ball([1.345,1.085,0],[.006,.024,.024],['#26406b','gem'])
  // Bonnet: hinge, joints, louvres on top and at the sides, two straps
  draw.strip(span(-.2,1.2,20).map(t=>[s.at(t,5),s.normal(t,5)]),.007,chrome,{n:6});draw.trim(s,span(-.2,1.2,30).map(t=>[t,3.35]),.005,white,{n:6,off:.001});draw.trim(s,span(0,5,30).map(v=>[-.2,v]),.004,black,{n:4});seam([[-.2,.6],[1.18,.6]],.0035)
  for(const t of [.33,.93])draw.trim(s,span(.7,5,34).map(v=>[t,v]),.0165,strap,{n:8,off:.002,flat:.22});both(z=>{for(const t of [.33,.93]){const p=s.at(t,1.5);pad([p[0],p[1],(p[2]+.006)*z],[.045,.05,.012],chrome,[],.005)}})
  for(let i=0;i<44;i++){const t=-.13+i*.0295;if(Math.abs(t-.33)<.03||Math.abs(t-.93)<.03)continue;draw.trim(s,draw.side(s,[[t,.7],[t,.9]],{below:4}),.0055,white,{n:5,off:.001});if(i<24||i%2)draw.trim(s,span(4.1,4.7,4).map(v=>[t,v]),.0045,white,{n:5,off:.001})}
  // Exhaust pipes in flexible hoses on the right, joined below in one that runs to the tail
  for(const [i,x] of [.82,.58,.34].entries()){
    const way=new T.CatmullRomCurve3([[x+.04,.93,.34],[x+.02,.965,.44],[x-.02,.93,.505],[x-.05,.78,.52],[x-.1,.58,.5],[x-.2,.44,.46]].map(p=>new T.Vector3(...p))).getSpacedPoints(46)
    tube(way.map(p=>p.toArray()),way.map((_,k)=>{const r=k%2?.0405:.034;return [r,r]}),hose,{n:12,steps:1});at([x+.04,.93,.355],[0,-.2,0],()=>pad([0,0,0],[.12,.12,.012],chrome,[],.03))
  }
  tube([[.78,.46,.44],[.3,.42,.45],[-.2,.38,.45],[-.6,.34,.42],[-1.2,.33,.4],[-2.1,.33,.4]],[[.036,.036],[.05,.05],[.055,.055],[.045,.045],[.04,.04],[.04,.04]],hose,{n:14});can(kit,[-.75,.335,.42],.07,.6,steel,'x')
  // Wings, close to the wheels and flared behind those in front
  const A=Math.PI/180,ahead=wing(guard(1.475,[[196,.66],[186,.6],[172,.535],[155,.505],[130,.495],[105,.495],[80,.495],[55,.5],[33,.515]].map(([a,r])=>[a*A,r]),.835),{look:white}),behind=wing(guard(-1.475,[[-12,.5],[10,.495],[40,.49],[70,.49],[95,.49],[120,.49],[145,.5],[168,.53],[180,.6]].map(([a,r])=>[(180-a)*A,r]),.84),{look:white})
  both(z=>{
    for(const [x,y,X] of [[1.475,.9,1.475],[1.05,.68,1.0],[-1.475,.9,-1.475],[-1.02,.64,-1.0]])bar([x,y,.7*z],[X,.6,.38*z],.012,black)
    // Polished step on a bracket
    at([-.62,.4,.6*z],[],()=>{ball([0,0,0],[.12,.012,.055],chrome);bar([0,-.01,-.04*z],[0,.08,-.2*z],.01,black)})
    // Big lamps on a bar between the wings
    lamp(kit,[1.5,.955,.355*z],.118,{bowl:chrome,deep:.09,dome:.16});at([1.5,.955,.355*z],[],()=>hoop([.004,0,0],.122,.012,chrome,[0,Math.PI/2,0],48));bar([1.47,.83,.355*z],[1.45,.7,.37*z],.015,chrome)
    // Frame with its horns, springs of many leaves, shock absorbers
    tube([[-1.9,.62,.4*z],[-1.5,.69,.4*z],[-1.05,.56,.41*z],[-.4,.5,.4*z],[1.0,.52,.33*z],[1.5,.62,.33*z],[1.8,.58,.34*z],[2.02,.47,.34*z]],[[.015,.03],[.018,.045],[.018,.055],[.018,.06],[.018,.06],[.018,.045],[.016,.035],[.014,.022]],white,{n:8,steps:6})
    for(let i=0;i<4;i++){const d=i*.013,h=i*.1;tube([[.98+h,.5-d,.4*z],[1.475,.41-d,.41*z],[2.02-h,.46-d,.38*z]],[[.028,.006],[.028,.006],[.028,.006]],black,{n:6,steps:6});tube([[-1.0-h,.5-d,.47*z],[-1.475,.4-d,.47*z],[-1.95+h,.5-d,.47*z]],[[.028,.006],[.028,.006],[.028,.006]],black,{n:6,steps:6})}
    can(kit,[2.03,.465,.36*z],.026,.1,chrome,'z');can(kit,[1.62,.6,.41*z],.05,.05,steel,'z');bar([1.62,.6,.44*z],[1.5,.46,.46*z],.012,steel);can(kit,[-1.68,.62,.45*z],.05,.05,steel,'z')
    at([-1.93,.57,.42*z],[],()=>{can(kit,[0,0,0],.036,.07,chrome,'x');ball([-.036,0,0],[.014,.03,.03],red)})
    // Seats of pleated leather
    at([-.86,.72,.235*z],[0,0,.08],()=>{pad([.06,0,0],[.44,.12,.4],hide,[],.05);at([-.17,.05,0],[0,0,.24],()=>{pad([0,.19,0],[.1,.42,.41],hide,[],.05);for(let i=0;i<7;i++)pad([.045,.19,(i-3)*.054],[.035,.34,.05],hide,[],.015)})})
    // Windscreen that folds, on posts beside the scuttle
    bar([-.27,1.1,.43*z],[-.33,1.21,.455*z],.0085,chrome);bar([-.33,1.21,.455*z],[-.4,1.4,.455*z],.0085,chrome);ball([-.33,1.21,.465*z],.017,chrome)
  })
  draw.grid([[-.328,1.2],[-.4,1.4]].map(([x,y])=>[-.455,.455].map(z=>[x,y,z])),glass);for(const [x,y] of [[-.328,1.2],[-.4,1.4]])bar([x,y,-.455],[x,y,.455],.0075,chrome)
  bar([1.5,.83,-.7],[1.5,.83,.7],.016,chrome);bar([2.0,.47,-.34],[2.0,.47,.34],.018,white);pad([1.95,.52,0],[.18,.012,.6],white,[0,0,-.35],.004);plate(kit,[2.05,.46,0],[.48,.11])
  // Horn below the lamps
  at([1.5,.74,-.16],[],()=>{turned([[-.12,.001],[-.115,.035],[-.05,.045],[-.02,.02],[.03,.02],[.07,.045],[.075,.046]],chrome,{n:24});ball([-.08,.045,0],[.045,.03,.045],chrome)})
  // Axles and the engine tray
  tube([[1.475,.4,-.64],[1.475,.37,-.5],[1.475,.34,-.3],[1.475,.34,.3],[1.475,.37,.5],[1.475,.4,.64]],[[.02,.028],[.02,.03],[.02,.032],[.02,.032],[.02,.03],[.02,.028]],black,{n:8});bar([1.34,.37,-.58],[1.34,.37,.58],.013,steel);bar([-1.475,.419,-.6],[-1.475,.419,.6],.042,black);ball([-1.475,.419,0],[.17,.16,.14],black);bar([-1.35,.42,0],[-.3,.48,0],.035,black)
  box([.5,.44,0],[1.3,.2,.44],['#85898c','metal']);box([-.8,.52,0],[1.6,.04,.8],dark);pad([-1.78,.55,0],[.3,.24,.62],black,[],.05);can(kit,[1.05,.48,0],.09,.3,steel,'x')
  // Inside: wall of wood with its dials, wheel on the right, levers
  pad([-.44,1.03,0],[.02,.22,.86],oak,[0,0,-.18],.006);for(const [y,z,r] of [[1.05,-.32,.034],[1.05,-.2,.034],[1.04,-.05,.05],[1.04,.1,.05],[1.07,.3,.034],[.97,-.3,.026],[.97,.36,.026]])at([-.455-(y-1.03)*-.18,y,z],[0,0,-.18],()=>{hoop([-.002,0,0],r,.005,chrome,[0,Math.PI/2,0],28);ball([0,0,0],[.004,r*.95,r*.95],['#e8e4d6','paint']);bar([-.006,0,0],[-.006,r*.6,r*.3],.0016,black,.0016,4)})
  at([-.66,1.12,.235],[0,0,-.42],()=>{hoop([0,0,0],.215,.0135,['#8a5a2c','wood'],[0,Math.PI/2,0],56);hoop([.012,0,0],.115,.006,chrome,[0,Math.PI/2,0],40);for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2;bar([.028,0,0],[0,Math.sin(a)*.21,Math.cos(a)*.21],.0085,chrome)}ball([.015,0,0],[.022,.035,.035],chrome);bar([.02,0,0],[.6,0,0],.017,black)})
  bar([-.5,.62,0],[-.6,.95,0],.008,chrome);ball([-.6,.96,0],.02,black);tube([[-.42,.62,.44],[-.52,.9,.47],[-.55,1.0,.48]],.009,chrome,{n:8})
  can(kit,[-1.24,1.16,.2],.035,.03,chrome);at([-.36,1.28,-.55],[],()=>{bar([.03,-.12,.08],[0,0,0],.006,chrome);ball([0,0,-.02],[.014,.05,.05],chrome)})
  const w=wheel({r:.419,wide:.165,rim:.262,style:'wire',colour:chrome,spokes:56,draw:({across,h,rim})=>across([[-h*.05,.03],[-h*.05,rim*.8],[-h*.3,rim*.86],[-h*.95,rim*.86]],drum)})
  // Two spare wheels lean on the tail, held by a strap
  const body=kit.made(),out=new T.Vector3(-.87,.49,0).normalize()
  for(const k of [0,1]){const g=new T.Group();g.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),out);g.position.set(-1.8,.83,0).addScaledVector(out,k*.17);for(const m of w.group.children){const copy=new T.Mesh(m.geometry,m.material);copy.castShadow=copy.receiveShadow=true;g.add(copy)}body.group.add(g)}
  return rolling(body,[[-1.475,.419,.7125,w],[-1.475,.419,-.7125,w],[1.475,.419,.7125,w,0,-.02],[1.475,.419,-.7125,w,0,-.02]])
}
