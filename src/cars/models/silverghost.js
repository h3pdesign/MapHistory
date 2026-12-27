import {span} from '../bodywork.js'
import {coach,shell} from '../shell.js'
import {landKit} from '../../land/kit.js'
import {black,can,chrome,dark,glass,lamp,plate,red,rolling,steel,wheel} from '../parts.js'

// Rolls-Royce 40/50 HP of 1907, chassis 60551 with the touring body by Barker: the Silver Ghost. Shaped after its wheelbase and photographs from the front and side.
const silver=['#a4abaf','lacquer'],polished=['#dfe3e5','chrome'],hide=['#1f3a2e','leather'],oak=['#5b2f1a','wood'],floor=['#5d4a34','wood']
/** Half of the breadth of the body at x: narrow at the wall of the engine, widest at the seat behind */
const tub=[
  [[-1.86,.7,0,-2.4],[-1.83,.7,.36,-2.15],[-1.68,.7,.5,-1.75],[-1.2,.7,.55],[-.72,.7,.55],[-.2,.7,.53],[.2,.7,.47],[.42,.7,.4]],
  [[-1.96,.98,0,-2.4],[-1.92,.98,.42,-2.15],[-1.76,.98,.59,-1.75],[-1.2,.98,.63],[-.72,.98,.625],[-.2,.98,.58],[.2,.98,.5],[.42,.98,.41]],
  [[-1.99,1.13,0,-2.4],[-1.95,1.13,.45,-2.15],[-1.79,1.13,.625,-1.75],[-1.2,1.13,.66],[-.72,1.12,.65],[-.45,1.06,.62],[-.1,1.02,.575],[.2,1.0,.5],[.42,1.0,.411]]
]
/** Sides and back of the seat behind, with the upper part of its doors */
const rear=[
  [[-1.988,1.12,0,-2.4],[-1.948,1.12,.449,-2.15],[-1.788,1.12,.623,-1.75],[-1.2,1.12,.659],[-.72,1.12,.649]],
  [[-2.02,1.3,0,-2.4],[-1.98,1.3,.462,-2.15],[-1.825,1.25,.645,-1.75],[-1.55,1.225,.672],[-1.2,1.22,.677],[-.72,1.21,.665]],
  [[-2.05,1.49,0,-2.4],[-2.01,1.48,.47,-2.15],[-1.86,1.38,.655,-1.75],[-1.6,1.325,.68],[-1.2,1.31,.685],[-.72,1.285,.675]]
]
/** The wrap of the front seat over the side of the body */
const front=[
  [[-.78,1.0,0,-1.2],[-.76,1.0,.46,-.98],[-.62,.99,.628,-.66],[-.42,.99,.625],[-.2,.985,.6]],
  [[-.81,1.2,0,-1.2],[-.79,1.2,.48,-.98],[-.65,1.18,.652,-.66],[-.42,1.12,.645],[-.2,1.09,.615]],
  [[-.85,1.42,0,-1.2],[-.83,1.41,.49,-.98],[-.7,1.37,.665,-.66],[-.46,1.24,.655],[-.2,1.2,.62]]
]

export function build(){
  const kit=landKit(),draw=coach(kit),{at,bar,ball,box,pad,tube,turned,ring}=kit,both=f=>{for(const z of [1,-1])f(z)}
  const s=shell(tub,{creases:[1]}),r=shell(rear),f=shell(front)
  draw.skin(s,{cols:span(-2.4,.42,80),look:silver,dense:9});draw.skin(r,{cols:span(-2.4,-.72,56),look:silver,dense:8});draw.skin(f,{cols:span(-1.2,-.2,44),look:silver,dense:8})
  // Rolled edges of buttoned green leather
  draw.trim(r,span(-2.4,-1.5,40).map(t=>[t,2]),k=>.045*Math.min(1,(1-k)*2.5+.2),hide,{n:12,flat:.85});draw.trim(r,span(-1.5,-.72,24).map(t=>[t,2]),.008,silver,{n:6});draw.trim(r,span(0,2,12).map(v=>[-.72,v]),.006,silver,{n:6});draw.trim(s,span(-.72,.42,30).map(t=>[t,2]),.008,silver,{n:6});draw.trim(f,span(-1.2,-.2,40).map(t=>[t,2]),k=>.042*Math.min(1,(1-k)*2.2+.2),hide,{n:12,flat:.85})
  draw.trim(s,span(-2.4,.42,70).map(t=>[t,1]),.0075,polished,{n:6});draw.trim(s,span(-2.4,.42,60).map(t=>[t,0]),.009,silver,{n:6})
  // The two doors behind, their hinges and handles; a panel line before them
  for(const x of [-1.35,-.735]){draw.trim(s,span(.24,2,12).map(v=>[x,v]),.0035,dark,{n:4});draw.trim(r,span(0,2,8).map(v=>[x,v]),.0035,dark,{n:4})}draw.trim(s,span(-1.35,-.735,12).map(x=>[x,.24]),.0035,dark,{n:4});draw.trim(s,span(.1,1.9,12).map(v=>[-.62-.05*v,v]),.0035,dark,{n:4})
  both(z=>{pad([-.82,1.18,.678*z],[.085,.022,.02],chrome,[],.008);for(const y of [1.1,.86])can(kit,[-1.36,y,.657*z],.011,.05,polished);bar([-1.36,1.31,.69*z],[-1.36,1.24,.69*z],.007,chrome)})
  // Bonnet of polished aluminium: a ridge in the middle, hinges along it and at the shoulder
  const hood=[[.42,.405,1.0,1.17,1.315],[1.42,.27,.985,1.135,1.31]],sheet=f=>hood.map(h=>f(...h))
  both(z=>{
    draw.grid(sheet((x,w,a)=>[[x,.64,w*z],[x,a,w*z]]),silver);draw.grid(sheet((x,w,a,b)=>[[x,a,w*z],[x,b,w*z*.985]]),polished);draw.grid(sheet((x,w,a,b,c)=>[[x,b,w*z*.985],[x,b+(c-b)*.55,w*z*.45],[x,c,0]]),polished)
    const [[x,w,a,b,c],[u,q,d,e,g]]=hood;bar([x,b,w*z*.985],[u,e,q*z*.985],.0065,polished);bar([x,a,(w+.002)*z],[u,d,(q+.002)*z],.0075,polished)
    for(const k of [.12,.88]){const X=x+(u-x)*k,W=w+(q-w)*k;bar([X,.99,(W+.012)*z],[X,1.05,(W+.012)*z],.006,chrome);ball([X,1.055,(W+.014)*z],.011,chrome)}
  })
  bar([.42,1.317,0],[1.42,1.312,0],.0075,polished)
  // The radiator with its gable, in nickel silver; dark tubes behind the frame
  const gable=[[-.275,.62],[-.275,1.135],[-.27,1.165],[0,1.345],[.27,1.165],[.275,1.135],[.275,.62]],core=[[-.245,.66],[-.245,1.125],[.245,1.125],[.245,.66]]
  kit.loft([[1.42,1],[1.545,1],[1.555,.985]].map(([x,k])=>gable.map(([z,y])=>[x,.95+(y-.95)*k,z*k])),polished);kit.loft([1.5,1.557].map(x=>core.map(([z,y])=>[x,y,z])),dark);tube([...core,core[0]].map(([z,y])=>[1.557,y,z]),.006,polished,{n:8,steps:6})
  for(let i=0;i<27;i++)bar([1.559,.663,(i-13)*.018],[1.559,1.122,(i-13)*.018],.0032,black);for(let i=0;i<22;i++)bar([1.558,.672+i*.021,-.243],[1.558,.672+i*.021,.243],.0022,steel)
  turned([[0,.034],[.012,.036],[.02,.028],[.035,.028],[.042,.038],[.062,.038],[.068,.02],[.085,.012],[.09,.001]],polished,{centre:[1.49,1.345,0],turn:[0,0,Math.PI/2]});pad([1.558,1.18,0],[.005,.055,.04],polished,[],.003)
  pad([1.6,.7,0],[.006,.115,.5],black,[],.004)
  // Wall, dials and the folding windscreen
  pad([.41,.97,0],[.03,.62,.8],oak,[],.008);pad([.39,1.15,0],[.02,.2,.72],oak,[0,0,-.12],.006)
  for(const [y,z,r] of [[1.16,-.24,.045],[1.17,-.1,.038],[1.17,.03,.038],[1.16,.2,.05]])at([.372,y,z],[0,0,-.12],()=>{kit.turned([[0,r],[-.018,r],[-.02,r*.9]],chrome,{centre:[0,0,0],n:28});ball([-.016,0,0],[.004,r*.88,r*.88],['#e9e6da','paint'])})
  draw.grid([[.42,1.17,.41],[.2,1.29,.47]].map(([x,y,w])=>span(-1,1,8).map(k=>[x,y,w*k])),polished)
  for(const [a,b,x,u] of [[1.3,1.52,.15,.11],[1.54,1.76,.11,.07]]){draw.grid([[-.48,.48].map(z=>[x,a,z]),[-.48,.48].map(z=>[u,b,z])],glass);for(const [X,y] of [[x,a],[u,b]])bar([X,y,-.49],[X,y,.49],.0085,chrome);both(z=>bar([x,a,.49*z],[u,b,.49*z],.0085,chrome))}
  both(z=>{for(const y of [1.3,1.53,1.76])ball([.15-(y-1.3)*.174,y,.5*z],.017,chrome);bar([.12,1.5,.495*z],[.44,1.08,.42*z],.007,chrome)
    // Seats: buttoned leather lining the body
    for(const [x,y,w] of [[-1.76,1.13,.5],[-.62,1.09,.46]])at([x,y,0],[0,0,.18],()=>{for(let i=0;i<5;i++)for(let j=0;j<4;j++){const q=(i+.5)/5*w*z;pad([.02+j*.004,-.13+j*.125,q],[.12,.128,w/5+.003],hide,[],.035)}})
    // Wings of flat metal with a bead, sweeping into the running board
    const wing=(points,w)=>{tube(points.map(([x,y])=>[x,y,.725*z]),points.map(()=>[w,.006]),silver,{n:10,steps:6});for(const q of [-w,w])tube(points.map(([x,y])=>[x,y,.725*z+q]),.008,silver,{n:6,steps:6})}
    wing([[2.1,.955],[1.9,.985],[1.68,.975],[1.46,.9],[1.3,.76],[1.18,.56],[1.06,.41],[.9,.345],[.7,.34]],.13);wing([[-2.3,1.02],[-2.0,1.02],[-1.72,.995],[-1.45,.89],[-1.28,.74],[-1.18,.56],[-1.12,.46]],.13)
    draw.grid(span(.72,1.42,10).map(x=>{const y=x<1.06?.36:x<1.3?.41+(x-1.06)*1.45:.76+(x-1.3)*.9;return [[x,y,.6*z],[x,Math.max(y,.64),.42*z]]}),silver)
    // Long boxes along the board, tank of gas, valance
    pad([-.2,.372,.74*z],[1.84,.19,.24],silver,[],.012);pad([-.2,.475,.725*z],[1.84,.016,.28],floor,[],.005);for(const x of [-.66,0,.45])pad([x,.44,.863*z],[.07,.03,.01],chrome,[],.004);pad([-.2,.37,.862*z],[.004,.18,.004],dark,[],.001)
    draw.grid([-1.12,.72].map(x=>[[x,.48,.6*z],[x,.7,.53*z]]),silver)
    // Frame with its horns and springs
    tube([[-1.95,.64,.4*z],[-1.4,.7,.4*z],[-1,.62,.4*z],[1.6,.62,.34*z],[1.95,.61,.35*z],[2.14,.52,.36*z],[2.24,.45,.36*z]],[[.016,.03],[.016,.034],[.016,.036],[.016,.034],[.015,.028],[.014,.024],[.013,.018]],silver,{n:8,steps:6})
    for(const [d,h] of [[0,0],[.011,.12],[.022,.24]])tube([[1.22+h,.5-d,.36*z],[1.715,.4-d,.36*z],[2.24-h,.45-d,.36*z]],[[.024,.005],[.024,.005],[.024,.005]],silver,{n:8,steps:8});bar([1.22,.5,.36*z],[1.2,.6,.36*z],.012,silver);ball([2.24,.45,.36*z],[.03,.03,.034],chrome)
    for(const [d,h] of [[0,0],[.011,.12],[.022,.24]])tube([[-1.15-h,.55-d,.5*z],[-1.715,.36-d,.5*z],[-2.3+h,.5-d,.5*z]],[[.026,.005],[.026,.005],[.026,.005]],silver,{n:8,steps:8});bar([-2.3,.5,.5*z],[-2.0,.63,.42*z],.018,silver)
    // Acetylene lamps on brackets, lamps at the wall, tail lamps
    lamp(kit,[1.86,.93,.32*z],.125,{bowl:polished,ringed:chrome,deep:.08,dome:.12});at([1.86,.93,.32*z],[],()=>{ring([-.03,0,0],.131,.011,chrome,[0,Math.PI/2,0],44);can(kit,[-.09,.13,0],.04,.07,polished);ball([-.09,.17,0],[.045,.012,.045],chrome);can(kit,[-.09,-.12,0],.045,.04,polished)});tube([[1.77,.8,.32*z],[1.76,.7,.34*z],[1.7,.63,.34*z]],.013,silver,{n:8})
    at([.6,1.13,.45*z],[],()=>{turned([[-.06,.001],[-.055,.03],[-.02,.055],[.03,.06],[.05,.062]],chrome,{n:32});ball([.05,0,0],[.012,.055,.055],['#f3f6f4','lens']);turned([[0,.035],[.02,.035],[.025,.045],[.035,.045],[.04,.03],[.06,.03],[.07,.04],[.078,.04],[.09,.001]],chrome,{centre:[0,.055,0],turn:[0,0,Math.PI/2],n:24});can(kit,[0,-.085,0],.042,.05,chrome)});bar([.5,1.08,.4*z],[.6,1.06,.45*z],.01,chrome)
    at([-2.13,.6,.4*z],[],()=>{can(kit,[0,0,0],.05,.1,chrome);ball([-.04,0,0],[.02,.035,.035],red);ball([0,.065,0],[.03,.03,.03],chrome)});bar([-2.13,.6,.4*z],[-1.95,.64,.4*z],.01,silver)
  })
  pad([-1.5,.95,0],[.52,.17,1.12],hide,[0,0,.08],.05);pad([-.38,.93,0],[.5,.16,1.04],hide,[0,0,.08],.05);box([-.72,.72,0],[2.2,.03,1.02],floor);box([-1.5,.79,0],[.5,.16,1.0],oak);box([-.4,.78,0],[.46,.15,.95],oak);pad([-.74,1.06,0],[.03,.62,.96],silver,[0,0,.12],.012);pad([.31,.79,0],[.02,.2,.72],floor,[0,0,.75],.004)
  // Driver on the right: wheel of wood, levers outside, pedals
  at([-.02,1.27,.24],[0,0,-.68],()=>{ring([0,0,0],.215,.0145,oak,[0,Math.PI/2,0],48);for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2;bar([.02,0,0],[0,Math.sin(a)*.21,Math.cos(a)*.21],.008,chrome)}bar([.02,0,0],[.72,0,0],.017,polished);can(kit,[-.005,0,0],.045,.03,chrome,'x');for(const z of [1,-1])bar([-.02,0,0],[-.015,.04,.1*z],.005,chrome)})
  for(const [x,u,y] of [[.02,.1,1.12],[-.1,-.04,1.08]]){tube([[u,.62,.62],[(x+u)/2,.85,.665],[x,y,.67]],[[.012,.008],[.011,.007],[.009,.009]],chrome,{n:8});ball([x,y,.67],[.016,.045,.016],chrome)}tube([[.16,.72,.6],[.14,.9,.64],[-.16,.9,.64],[-.16,.72,.6]],.008,chrome,{n:8});for(let i=0;i<3;i++)pad([.24,.84,.13+i*.1],[.02,.07,.055],chrome,[0,0,.6],.006)
  tube([[.18,1.2,.56],[.05,1.17,.61],[-.12,1.14,.64]],.012,chrome,{n:8});ball([-.16,1.13,.645],[.055,.04,.04],black);turned([[0,.012],[.12,.02],[.18,.04],[.2,.065]],chrome,{centre:[.18,1.2,.56],n:24})
  // Spare tyre strapped to the side, tank of acetylene
  at([.1,.885,.79],[],()=>{turned([.0,.7,1.4,2.1,2.8,3.5,4.2,4.9,5.6,6.2832].map(a=>[Math.sin(a)*.058,.37+Math.cos(a)*.06]),['#1b1b1c','rubber'],{turn:[0,-Math.PI/2,0],n:72});ring([0,0,0],.312,.012,polished,[],64);for(const a of [.6,2.5,4.71])pad([Math.cos(a)*.37,Math.sin(a)*.37,0],[.13,.03,.135],hide,[0,0,a],.01)})
  can(kit,[.58,.59,.74],.062,.22,chrome);ball([.58,.71,.74],[.05,.025,.05],chrome);tube([[.55,.72,.74],[.58,.8,.74],[.61,.72,.74]],.006,chrome,{n:6})
  // Axles, engine tray, exhaust, tank behind
  tube([[1.715,.445,-.62],[1.715,.37,-.5],[1.715,.34,-.2],[1.715,.34,.2],[1.715,.37,.5],[1.715,.445,.62]],[[.02,.026],[.018,.028],[.018,.028],[.018,.028],[.018,.028],[.02,.026]],silver,{n:8});bar([1.56,.36,-.56],[1.56,.36,.56],.013,silver);tube([[2.14,.5,-.36],[2.14,.5,.36]],.016,silver,{n:8});bar([-1.715,.445,-.62],[-1.715,.445,.62],.05,silver);ball([-1.715,.445,0],[.17,.17,.12],silver);bar([-1.6,.45,0],[-.2,.55,0],.035,silver)
  box([.9,.6,0],[.95,.24,.4],['#8f9496','metal']);can(kit,[-.35,.56,0],.13,.5,['#8f9496','metal'],'x');bar([.6,.45,-.22],[-1.0,.42,-.22],.025,steel);can(kit,[-.9,.42,-.22],.075,.7,steel,'x');bar([-1.25,.42,-.22],[-2.1,.36,-.22],.022,steel);can(kit,[-1.98,.66,0],.14,.72,silver,'z');plate(kit,[-2.17,.8,0],[.46,.11]);bar([1.6,.45,0],[1.72,.45,0],.015,steel);bar([1.72,.45,0],[1.72,.32,.03],.012,steel);bar([1.72,.32,.03],[1.82,.32,.03],.014,black)
  const make=n=>wheel({r:.445,wide:.13,rim:.325,style:'wood',colour:silver,cap:polished,n,beaded:true})
  const ahead=make(10),behind=make(14)
  return rolling(kit.made(),[[-1.715,.445,.715,behind],[-1.715,.445,-.715,behind],[1.715,.445,.715,ahead,0,-.03],[1.715,.445,-.715,ahead,0,-.03]])
}
