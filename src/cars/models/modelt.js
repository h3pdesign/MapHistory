import {span} from '../bodywork.js'
import {coach,shell} from '../shell.js'
import {landKit} from '../../land/kit.js'
import {black as plain,brass,dark,glass,lamp,rolling,seat,steel,wheel,can} from '../parts.js'

// Ford Model T of 1914 with the five-seat touring body. Shaped after its measurements and photographs from the front and side.
const black=['#17181b','lacquer'],hide=['#1a1918','leather'],cloth=['#232324','cloth'],oak=['#6b4022','wood']
const tub=[
  [[-1.34,.66,0,-1.7],[-1.31,.66,.36,-1.5],[-1.15,.66,.5],[-.6,.66,.54],[.1,.66,.5],[.43,.66,.44]],
  [[-1.43,.92,0,-1.7],[-1.39,.92,.42,-1.5],[-1.21,.92,.585],[-.6,.9,.61],[.1,.9,.57],[.43,.92,.46]],
  [[-1.49,1.13,0,-1.7],[-1.45,1.13,.44,-1.5],[-1.26,1.12,.61],[-.6,1.05,.63],[.1,1.02,.6],[.43,1.03,.465]],
  [[-1.55,1.36,0,-1.7],[-1.5,1.35,.45,-1.5],[-1.3,1.33,.63],[-1,1.2,.645],[-.62,1.12,.645],[-.36,1.2,.64],[-.1,1.15,.62],[.16,1.06,.59],[.43,1.06,.467]]
]
/** The outline of the bonnet at x: half its breadth, height of its shoulder and of its top */
const hood=[[.43,.29,1.0,1.135],[1.2,.245,.985,1.115]]

export function build(){
  const kit=landKit(),draw=coach(kit),{at,bar,ball,box,pad,tube,turned,ring}=kit,both=f=>{for(const z of [1,-1])f(z)}
  const s=shell(tub),rim=span(-1.7,.42,70).map(t=>[t,3])
  draw.skin(s,{cols:span(-1.7,.43,70),look:black,dense:8});draw.trim(s,rim.slice(0,58),k=>.028,hide,{n:10,flat:.8});draw.trim(s,rim.slice(57),.008,black,{n:6})
  for(const [x,to] of [[-.62,3],[-.16,3],[-.92,3]])draw.trim(s,span(.12,to,14).map(v=>[x,v]),.003,plain,{n:4});draw.trim(s,span(-.92,-.62,6).map(x=>[x,.12]),.003,plain,{n:4});draw.trim(s,span(-1.7,.43,50).map(t=>[t,0]),.008,black,{n:6})
  // Bonnet of flat sheets with its hinges and rivets
  const sheet=f=>hood.map(h=>f(...h))
  both(z=>{
    draw.grid(sheet((x,w,a)=>[[x,.62,w*z],[x,a,w*z]]),black);draw.grid(sheet((x,w,a,b)=>[[x,a,w*z],[x,b-.012,w*.52*z]]),black);draw.grid(sheet((x,w,a,b)=>[[x,b-.012,w*.52*z],[x,b,0]]),black)
    for(const k of [1,.52]){const [[x,w,a,b],[u,q,c,d]]=hood;bar([x,k===1?a:b-.012,w*k*z],[u,k===1?c:d-.012,q*k*z],.006,black);for(let i=0;i<14;i++){const f=(i+.5)/14;ball([x+(u-x)*f,(k===1?a:b-.012)+((k===1?c:d-.012)-(k===1?a:b-.012))*f+.004,(w+(q-w)*f)*k*z],.0065,black,{n:6})}}
    bar([.95,.72,.262*z],[1.02,.72,.262*z],.007,plain)
  })
  bar([.43,1.138,0],[1.2,1.118,0],.006,black)
  // Brass radiator
  const shape=[[-.255,.56],[-.255,.985],[-.15,1.125],[.15,1.125],[.255,.985],[.255,.56]],core=[[-.225,.59],[-.225,.96],[.225,.96],[.225,.59]]
  kit.loft([1.2,1.29].map(x=>shape.map(([z,y])=>[x,y,z])),brass);kit.loft([1.21,1.297].map(x=>core.map(([z,y])=>[x,y,z])),plain);tube([...core,core[0]].map(([z,y])=>[1.298,y,z]),.006,brass,{n:8,steps:6})
  for(let i=0;i<30;i++)bar([1.2985,.6+i*.0122,-.222],[1.2985,.6+i*.0122,.222],.0016,steel);for(let i=0;i<19;i++)bar([1.3,.592,(i-9)*.0235],[1.3,.958,(i-9)*.0235],.0024,['#303235','metal'])
  turned([[0,.03],[.02,.03],[.024,.036],[.045,.036],[.05,.02],[.09,.012],[.1,.001]],brass,{centre:[1.245,1.125,0],turn:[0,0,Math.PI/2]});ring([1.245,1.235,0],.022,.006,brass,[0,Math.PI/2,0],24)
  // Wooden wall, windscreen in two panes, top of cloth on bows
  pad([.44,.93,0],[.028,.66,.98],oak,[],.008);both(z=>{bar([.47,1.2,.53*z],[.44,1.98,.53*z],.012,black);bar([.45,1.25,.53*z],[1.1,.62,.24*z],.007,black);bar([.45,1.6,.545*z],[.45,1.6,.565*z],.02,brass)})
  for(const [y,x] of [[1.2,.47],[1.59,.455],[1.97,.44]])bar([x,y,-.53],[x,y,.53],.012,black)
  for(const [a,b,x,u] of [[1.21,1.58,.47,.456],[1.6,1.96,.455,.441]])draw.grid([[-.52,.52].map(z=>[x,a,z]),[-.52,.52].map(z=>[u,b,z])],glass)
  const roof=(x,z)=>{const k=(x+1.62)/2.24;return 2.0+.13*Math.sin(Math.PI*Math.min(1,k*.75+.2))+.035*(1-(z/.62)**2)-.02*Math.abs(Math.sin(k*Math.PI*4+.4))},xs=span(-1.62,.62,36),zs=span(-1,1,20)
  draw.grid(xs.map(x=>zs.map(k=>[x,roof(x,k*.62),k*.62])),cloth);both(z=>{draw.grid(xs.map(x=>[0,1].map(d=>[x,roof(x,.62)-d*.085,(.62+d*.008)*z])),cloth);draw.strip(xs.map(x=>[[x,roof(x,.62)-.085,.628*z],[0,0,z]]),.005,cloth,{n:5})})
  for(const x of [-1.62,.62])draw.grid([0,1].map(d=>zs.map(k=>[x,roof(x,k*.62)-d*.085,k*.625])),cloth)
  // Rear curtain with its window
  const back=(y,z)=>[-1.6+(1.98-y)*.06,y,z];draw.grid([1.33,2.02].map(y=>span(-.6,-.24,4).map(z=>back(y,z))),cloth);draw.grid([1.33,2.02].map(y=>span(.24,.6,4).map(z=>back(y,z))),cloth);draw.grid([1.33,1.6].map(y=>span(-.24,.24,4).map(z=>back(y,z))),cloth);draw.grid([1.82,2.05].map(y=>span(-.24,.24,4).map(z=>back(y,z))),cloth);draw.grid([1.6,1.82].map(y=>[-.24,.24].map(z=>back(y,z))),glass)
  both(z=>{
    for(const [x,y,u] of [[-1.05,1.22,-1.35],[-1.05,1.22,-.75],[-.4,1.2,-.2]])bar([x,y,.665*z],[u,roof(u,.6)-.02,.6*z],.012,black);for(const x of [-1.35,-.75,-.2])tube([[x,roof(x,.6)-.022,.6*z],[x,roof(x,0)-.02,0]],[[.012,.008],[.012,.008]],oak,{n:8});bar([-.4,1.2,.665*z],[-.4,1.1,.64*z],.012,black)
    bar([.5,2,.56*z],[.46,1.6,.55*z],.005,hide);bar([-.75,1.72,.63*z],[.5,1.98,.59*z],.007,black)
    // Wings, running boards and splash sheets: flat, with a bead
    const wing=points=>{tube(points.map(([x,y])=>[x,y,.725*z]),points.map(()=>[.125,.007]),black,{n:10,steps:6});for(const q of [.6,.85])tube(points.map(([x,y])=>[x,y,q*z]),.0075,black,{n:6,steps:6})}
    wing([[1.72,.845],[1.5,.885],[1.27,.885],[1.05,.83],[.86,.68],[.7,.5],[.56,.405]]);wing([[-1.78,.8],[-1.55,.86],[-1.3,.875],[-1.08,.83],[-.93,.68],[-.82,.52],[-.7,.41]])
    pad([-.07,.395,.72*z],[1.3,.022,.25],black,[],.006);for(let i=0;i<9;i++)bar([-.7,.408,(.62+i*.025)*z],[.56,.408,(.62+i*.025)*z],.0022,plain);draw.grid([[-.72,.4,.595],[.58,.4,.595]].map(([x,y,q])=>[[x,y,q*z],[x,.665,.52*z]]),plain)
    draw.grid(span(.58,1.25,8).map(x=>[[x,x<.9?.43+(x-.58)*1.05:.77+(x-.9)*.27,.6*z],[x,.64,.3*z]]),black)
    // Head and side lamps in brass
    lamp(kit,[1.44,.93,.4*z],.108,{bowl:brass,ringed:brass,deep:.07,dome:.1});at([1.44,.93,.4*z],[0,0,0],()=>{ring([-.02,0,0],.113,.01,brass,[0,Math.PI/2,0],44);for(let i=0;i<8;i++){const a=.5+i*.3;ball([-.06,Math.sin(a)*.112,Math.cos(a)*.112],.008,brass,{n:6})}});tube([[1.36,.82,.4*z],[1.36,.72,.36*z],[1.3,.66,.27*z]],.011,black,{n:8})
    at([.5,1.18,.44*z],[],()=>{pad([0,0,0],[.1,.12,.1],black,[],.012);turned([[0,.052],[.035,.036],[.04,.03],[.07,.028],[.075,.012],[.09,.001]],black,{centre:[0,.06,0],turn:[0,0,Math.PI/2]});ring([.053,0,0],.036,.006,brass,[0,Math.PI/2,0],28);can(kit,[0,-.08,0],.034,.05,brass)})
    // Chassis
    bar([1.35,.585,.29*z],[-1.4,.585,.29*z],.026,black);tube([[1.27,.44,.6*z],[1.27,.5,.4*z],[1.27,.58,.12*z],[1.27,.59,0]],[[.025,.012],[.025,.02],[.025,.026],[.025,.028]],black,{n:8});tube([[-1.33,.44,.56*z],[-1.33,.56,.35*z],[-1.33,.66,0]],[[.025,.012],[.025,.02],[.025,.028]],black,{n:8})
    bar([1.27,.4,.55*z],[.55,.45,0],.012,black);bar([-1.27,.38,.55*z],[-.2,.42,0],.012,black)
    for(const x of [-1.03,-.17])bar([x+.0,.95,.625*z],[x+.05,.95,.63*z],.004,plain);pad([-.67,1.04,.655*z],[.07,.014,.012],brass,[],.004)
  })
  tube([[1.27,.38,-.62],[1.27,.36,-.5],[1.27,.36,.5],[1.27,.38,.62]],[[.018,.024],[.016,.024],[.016,.024],[.018,.024]],black,{n:8});bar([1.17,.36,-.58],[1.17,.36,.58],.01,black);bar([-1.27,.38,-.6],[-1.27,.38,.6],.035,black);at([-1.27,.38,0],[],()=>ball([0,0,0],[.13,.14,.1],black));bar([1.2,.5,0],[1.42,.5,0],.011,steel);bar([1.42,.5,0],[1.43,.38,.02],.011,steel);bar([1.43,.38,.02],[1.52,.38,.02],.013,plain)
  // Engine below, tank, exhaust
  box([.85,.55,0],[.75,.3,.3],dark);can(kit,[-.35,.62,0],.12,.7,black,'z');bar([.5,.42,-.15],[-1.2,.42,-.15],.022,plain);can(kit,[-.75,.42,-.15],.06,.5,plain,'x');box([-.45,.655,0],[1.75,.02,.98],plain)
  // Two benches of buttoned leather, steering wheel on the left with its two levers, three pedals
  seat(kit,[-.28,.8,0],1.08,hide,{back:.5,lean:.22,pleats:12,deep:.5,thick:.2});seat(kit,[-1.12,.82,0],1.05,hide,{back:.56,lean:.22,pleats:12,deep:.5,thick:.2})
  at([.0,1.24,-.27],[0,0,-.82],()=>{ring([0,0,0],.2,.012,['#16161a','wood'],[0,Math.PI/2,0],48);for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2;bar([.02,0,0],[0,Math.sin(a)*.2,Math.cos(a)*.2],.008,plain)}bar([.02,0,0],[.75,0,0],.014,plain);ball([.02,0,0],[.02,.032,.032],brass);for(const z of [1,-1])bar([.05,0,0],[.03,.05,.13*z],.004,brass)})
  for(let i=0;i<3;i++)pad([.36,.74,-.36+i*.09],[.02,.07,.05],plain,[0,0,.6],.006);tube([[.1,.68,-.45],[.05,.85,-.46],[-.02,1,-.46]],.009,plain,{n:8})
  const w=wheel({r:.38,wide:.082,rim:.302,style:'wood',colour:['#1b1d22','lacquer'],cap:black,n:12,beaded:true,draw:({across,h})=>across([[h*1.15,.001],[h*1.15,.03],[h*.6,.032]],brass,24)})
  return rolling(kit.made(),[[-1.27,.38,.71,w],[-1.27,.38,-.71,w],[1.27,.38,.71,w,0,-.03],[1.27,.38,-.71,w,0,-.03]])
}
