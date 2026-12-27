import {bodywork,hole,rings,span,table} from '../bodywork.js'
import {amber,black,chrome,dark,lamp,plate,red,rolling,seat,steering,wheel} from '../parts.js'

// Citroën Traction Avant 11 BL (Légère) with the large boot of 1952. Shaped after its wheelbase and photographs from the side, front and rear.
const paint=['#1d2738','lacquer'],cream=['#e4dcc0','lacquer'],cloth=['#8d8a7e','cloth'],alloy=['#b9bcbd','metal']
const lines=table(`
  -2.1,.42,0 -2.09,.42,.34 -2.0,.42,.49 -1.6,.34,.58 -1.1,.3,.64 -.4,.3,.665 .2,.3,.66 .6,.32,.58 1.1,.36,.44 1.5,.4,.27 1.8,.42,.16 1.86,.42,.08 1.87,.42,0
  -2.2,.55,0 -2.185,.55,.38 -2.08,.55,.54 -1.65,.5,.62 -1.1,.48,.68 -.4,.48,.7 .2,.48,.695 .6,.5,.62 1.1,.53,.45 1.5,.55,.31 1.79,.56,.21 1.84,.56,.1 1.845,.56,0
  -2.13,.77,0 -2.115,.77,.39 -2.0,.77,.53 -1.65,.75,.615 -1.1,.74,.69 -.4,.73,.715 .2,.73,.71 .6,.74,.625 1.1,.76,.45 1.5,.77,.325 1.76,.78,.23 1.8,.78,.12 1.805,.78,0
  -2.03,.93,0 -2.01,.93,.34 -1.9,.93,.47 -1.62,.92,.56 -1.1,.92,.665 -.4,.92,.7 .2,.92,.687 .6,.92,.59 1.1,.93,.42 1.5,.935,.31 1.73,.94,.22 1.77,.94,.11 1.775,.94,0
  -1.93,1.02,0 -1.905,1.02,.27 -1.8,1.02,.39 -1.58,1.01,.5 -1.1,.985,.62 -.4,.985,.675 .2,.985,.655 .6,1.0,.51 1.1,1.012,.34 1.5,1.012,.25 1.71,1.005,.17 1.745,1.005,.09 1.75,1.005,0
  -1.83,1.065,0,-2.5 -1.6,1.09,0 -1.1,1.02,0 -.4,1.0,0 .2,1.02,0 .6,1.085,0 1.1,1.085,0 1.5,1.075,0 1.735,1.05,0,2.05`,[-2.5,-2.25,-2.03],[1.5,1.8,1.92,2.05])
const cabin=rings(`
  -1.68,.94,0 -1.655,.94,.33 -1.52,.94,.48 -1.18,.93,.61 -.4,.93,.692 .3,.93,.668 .46,.98,.56 .6,1.05,0
  -1.6,1.06,0 -1.575,1.06,.33 -1.46,1.05,.475 -1.16,1.04,.592 -.4,1.03,.672 .27,1.03,.648 .43,1.06,.55 .565,1.1,0
  -1.54,1.2,0 -1.515,1.2,.315 -1.41,1.19,.45 -1.13,1.18,.562 -.4,1.17,.643 .225,1.17,.617 .375,1.19,.52 .49,1.215,0
  -1.46,1.34,0 -1.43,1.34,.28 -1.33,1.33,.4 -1.07,1.33,.505 -.4,1.34,.585 .155,1.33,.557 .285,1.335,.465 .385,1.355,0
  -1.34,1.445,0 -1.31,1.44,.2 -1.21,1.435,.3 -.98,1.44,.39 -.42,1.455,.46 .06,1.435,.435 .16,1.425,.355 .24,1.445,0
  -1.2,1.49,0,0 -1.05,1.505,0,1.2 -.8,1.52,0,2 -.42,1.525,0,3 -.1,1.508,0,4 .1,1.485,0,5`)
/** Lines of a wing from [x, y] of its lip, its crown and the valley at the body, with their distances from the middle. */
const wings=(lip,crown,wide,valley)=>[
  lip.map(([x,y],i)=>[x,y,wide[i]-.012]),lip.map(([x,y],i)=>[(x+crown[i][0])/2,(y+crown[i][1])/2,wide[i]]),
  crown.map(([x,y],i)=>[x+(lip[i][0]-x)*.16,y+(lip[i][1]-y)*.16,wide[i]-.045]),crown.map(([x,y],i)=>[x,y,wide[i]-.13]),
  valley.map(([y,z],i)=>[crown[i][0]*.7+lip[i][0]*.3,(y*2+crown[i][1])/3,(z*1.6+wide[i]-.13)/2.6]),valley.map(([y,z],i)=>[crown[i][0]*.6+lip[i][0]*.4,y,z])
]

export function build(){
  const {kit,draw,s,c,both,seam,handle,fit,wing}=bodywork({paint,
    body:{lines,below:4,open:{from:-1.5,to:.42,z:t=>t<-1.1?.4:.55,lo:4}},
    cabin:{lines:cabin,panes:{quarter:[hole([2.0,2.9],[.5,3.05],.24,.75),{trim:paint}],door:[hole([3.06,3.93],[.5,3.1],.13,.55),{trim:paint}],screen:[hole([4.12,5],[.85,3.35],.12,.55,{ends:'a'}),{middle:'b',r:.012}],hatch:[hole([0,.72],[1.4,2.95],.25,.6,{ends:'b'}),{middle:'a',r:.006}]}}
  }),{at,box,bar,pad,ball,tube,ring:hoop}=kit
  // Wings: those in front run on as a narrow step below the door
  const ahead=wing(wings([[.42,.33],[.8,.34],[1.08,.38],[1.15,.5],[1.3,.61],[1.47,.64],[1.66,.615],[1.82,.56],[1.95,.49]],[[.44,.385],[.79,.53],[1.05,.665],[1.25,.775],[1.46,.835],[1.62,.835],[1.77,.79],[1.9,.69],[2.0,.53]],[.69,.755,.79,.805,.81,.81,.8,.77,.7],[[.4,.62],[.55,.53],[.64,.44],[.7,.385],[.7,.33],[.66,.29],[.6,.25],[.52,.22],[.44,.2]]))
  const behind=wing(wings([[-1.95,.37],[-1.82,.48],[-1.7,.59],[-1.57,.655],[-1.43,.68],[-1.28,.645],[-1.16,.56],[-1.09,.45],[-1.06,.35]],[[-2.02,.4],[-1.9,.6],[-1.77,.75],[-1.61,.85],[-1.42,.88],[-1.24,.85],[-1.1,.735],[-1.01,.56],[-.96,.37]],[.71,.77,.795,.8,.8,.79,.765,.735,.71],[[.42,.5],[.6,.53],[.74,.55],[.83,.56],[.86,.585],[.82,.62],[.7,.65],[.53,.66],[.36,.655]]))
  // Radiator shell of chrome, a shield with upright slats and the double chevron
  const face=(y,z)=>[1.775+(1.05-y)*.2-z*z*.5,y,z],shield=[[.4,0],[.415,.05],[.46,.115],[.54,.178],[.66,.215],[.8,.228],[.93,.222],[1.0,.2],[1.035,.15],[1.047,.08],[1.05,0]]
  const half=y=>{for(let i=0;i<shield.length-1;i++)if(y<=shield[i+1][0]){const [a,p]=shield[i],[b,q]=shield[i+1];return p+(q-p)*(y-a)/(b-a)}return 0},off=(p,d)=>[p[0]+d,p[1],p[2]]
  draw.grid(span(.402,1.046,26).map(y=>span(1,-1,12).map(k=>off(face(y,k*half(y)),-.012))),dark)
  both(z=>{
    tube(shield.map(([y,q])=>off(face(y,q*z),.004)),.017,chrome,{n:10,steps:4})
    draw.grid(shield.map(([y,q])=>[.02,-.05,-.15].map((d,i)=>off(face(y,(q+(i?.012:.004))*z),d))),paint)
    for(let i=0;i<10;i++){const q=(i+.5)*.0215;let lo=.4,hi=1.05;while(half(lo)<q+.008)lo+=.004;while(half(hi)<q+.008)hi-=.004;tube(span(lo,hi,4).map(y=>face(y,q*z)),span(0,4,4).map(()=>[.0036,.009]),['#4a4e52','metal'],{n:6,steps:2})}
    for(const y of [.955,.82])tube([[y,0],[y-.15,.095],[y-.3,.19]].map(([h,q])=>off(face(h,q*z),.018)),[[.007,.026],[.007,.026],[.007,.026]],chrome,{n:8,steps:3})
    // Lamps on brackets between the wing and the bonnet
    const L=[1.79,.905,.435*z];lamp(kit,L,.098,{bowl:paint,deep:.06});at(L,[],()=>hoop([.004,0,0],.102,.011,chrome,[0,Math.PI/2,0],44));tube([[1.72,.83,.435*z],[1.7,.76,.44*z],[1.69,.7,.45*z]],.016,paint,{n:8});bar([1.7,.8,.43*z],[1.62,.86,.27*z],.01,chrome)
    at([1.93,.7,.7*z],[0,-.35*z,-.6],()=>ball([0,0,0],[.02,.022,.036],amber))
    at([-1.965,.62,.655*z],[0,-.25*z,-.35],()=>{ball([.012,0,0],[.05,.062,.05],chrome);ball([-.008,0,0],[.05,.05,.04],red)})
    // Stone guards of polished metal
    draw.skin(behind,{cols:span(6.6,7.9,12),from:()=>.05,to:()=>2.6,look:chrome,off:.004,dense:6,sides:[z]});draw.skin(ahead,{cols:span(.02,.55,8),from:()=>.05,to:()=>3.2,look:alloy,off:.004,dense:6,sides:[z]})
    // Bumpers with their horns
    for(const [x,y,q] of [[2.15,.43,.44],[-2.21,.445,.42]]){const e=Math.sign(x);tube([[x-.02*e,y-.1,q*z],[x+.02*e,y-.05,q*z],[x+.035*e,y+.02,q*z],[x+.005*e,y+.105,q*z]],[[.012,.012],[.026,.02],[.028,.022],[.01,.01]],chrome,{n:12});bar([x-.02*e,y,q*.8*z],[x-.38*e,y+.02,q*.75*z],.017,black)}
    // Doors: both hang on the post between them
    seam([[-.425,.95],[-.42,.4]],.0035);seam([[-.42,.4],[-.95,.42],[-1.06,.5],[-1.12,.66]],.0032,black,{smooth:true});seam([[-.42,.4],[.2,.4],[.42,.42],[.52,.5],[.53,.65],[.47,.93]],.0032,black,{smooth:true})
    for(const [x,e] of [[.38,1],[-1.04,-1]])fit(x,.935,()=>{ball([.03*e,.012,0],[.022,.014,.02],chrome);tube([[.03*e,.02,0],[-.02*e,.027,0],[-.075*e,.024,0]],[[.009,.009],[.008,.008],[.005,.005]],chrome,{n:8})})
    for(const y of [.86,.56])fit(-.423,y,()=>pad([0,.004,0],[.014,.016,.06],paint,[],.005))
    seam([[-1.13,.905],[-.4,.905],[.47,.905]],.0065,chrome,{n:6,off:.003})
    // Louvres of the bonnet, each a slanting rib
    for(let i=0;i<34;i++){const x=.78+i*.027,lo=.765-(x-.78)*.0+Math.max(0,x-1.2)*.09;draw.trim(s,draw.side(s,[[x+.03,lo],[x-.03,.925]],{below:4}),.0055,paint,{n:5,off:.002})}
    seam([[.66,1.0],[.66,.8],[.72,.66]],.0032,black,{smooth:true});seam([[.72,.66],[1.2,.72],[1.72,.86]],.0032,black,{smooth:true})
    seat(kit,[-.1,.52,.31*z],.54,cloth,{back:.56,lean:.26,pleats:5,deep:.48})
    tube([[.5,1.115,(z>0?.38:-.1)],[.455,1.19,(z>0?.28:-.2)],[.39,1.28,(z>0?.17:-.31)]],.0032,chrome,{n:6})
    tube([[.38,.96,.67*z],[.42,1.0,.75*z],[.42,1.09,.78*z]],.0065,chrome,{n:8});at([.42,1.12,.785*z],[],()=>{ball([.012,0,0],[.03,.05,.05],chrome);ball([-.012,0,0],[.012,.045,.045],['#c9d3d8','chrome'])})
    ball([-1.42,1.16,.45*z],[.026,.018,.02],red)
  })
  // The bonnet with its hinge, the winged ornament and the lid of the boot
  draw.strip(span(.64,2.03,20).map(t=>[s.at(t,5),s.normal(t,5)]),.007,chrome,{n:6});tube([[1.77,1.07,0],[1.73,1.085,0],[1.6,1.1,0]],[[.016,.014],[.012,.012],[.004,.004]],chrome,{n:8});draw.trim(s,span(1.4,5,24).map(v=>[.64,v]),.0032,black,{n:4})
  draw.trim(s,[...span(.75,4.2,24).map(v=>[-2.13,v]),...span(-2.13,-2.5,8).map(t=>[t,4.45])],.0035,black,{n:4});tube([[-1.985,1.0,-.05],[-2.03,1.0,0],[-1.985,1.0,.05]],.008,chrome,{n:8});plate(kit,[-2.17,.72,0],[.44,.11]);at([-2.13,.81,0],[0,0,.2],()=>pad([0,0,0],[.04,.03,.16],chrome,[],.012));plate(kit,[2.175,.4,0],[.46,.1])
  for(const [x,y,w,k] of [[2.15,.43,.77,-.11],[-2.21,.445,.76,.1]]){const e=Math.sign(x);tube(span(-1,1,12).map(q=>[x+k*q*q,y,w*q]),span(-1,1,12).map(()=>[.012,.036]),chrome,{n:10,steps:2});for(const q of [-1,1])ball([x+k,y,w*q],[.014,.036,.012],chrome)}
  // Inside
  box([-.35,.34,0],[1.75,.03,1.2],['#3b3936','cloth']);pad([.47,.98,0],[.1,.13,.96],['#55524b','paint'],[0,0,-.25],.04);at([.44,1.02,-.3],[0,Math.PI/2,0],()=>{hoop([0,0,0],.062,.006,chrome,[],32);ball([0,0,-.008],[.058,.058,.016],['#e9e4d2','paint'])});steering(kit,[.2,1.0,-.31],.205,{look:['#4b2f1c','paint'],arms:3,lean:.75,column:.32,metal:black})
  bar([.52,.9,-.02],[.34,.92,-.02],.008,chrome);ball([.33,.92,-.02],.017,black)
  seat(kit,[-.86,.52,0],1.08,cloth,{back:.5,lean:.24,pleats:9,deep:.48})
  // Below: the open space in the middle, for the engine drives the front wheels
  box([-.4,.3,0],[2.0,.05,1.14],dark);box([1.35,.42,0],[.8,.2,.5],dark);box([-1.7,.42,0],[.6,.1,.8],dark);bar([-1.455,.34,-.6],[-1.455,.34,.6],.035,dark);both(z=>{bar([1.455,.34,.2*z],[1.455,.34,.62*z],.024,['#8d9196','metal']);bar([1.2,.28,.25*z],[1.455,.26,.6*z],.022,black)});tube([[.9,.26,-.3],[-1.6,.27,-.35],[-2.15,.27,-.4]],.022,['#6d6f71','metal'],{n:8})
  const w=wheel({r:.34,wide:.155,rim:.222,style:'disc',colour:cream,capR:.07,n:0,draw:({kit,h,rim,across})=>{across([[h*.44,.115],[h*.52,.11],[h*.56,.075],[h*.5,.06]],paint);for(let i=0;i<10;i++){const a=i/10*Math.PI*2;kit.ball([Math.cos(a)*rim*.82,Math.sin(a)*rim*.82,h*.21],[.013,.013,.004],dark,{n:8})}}})
  return rolling(kit.made(),[[-1.455,.34,.665,w],[-1.455,.34,-.665,w],[1.455,.34,.67,w],[1.455,.34,-.67,w]])
}
