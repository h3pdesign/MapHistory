import {PI,bread,clay,dark,home,leaf,linen,pale,reed,stone,turnTo,wicker,wood} from './parts.js'

// A house in Athens, about 420 BCE: the men's room with couches, the yard with altar and well, and a room with a loom.
export default ()=>home([20,23,1],h=>{
  const {box,bar,ball,at,wall,person,pad,tube,turned,tiles,ring}=h,mud=['#c2a077','paint'],white=['#e6dcc8','paint'],red=['#9a3a2a','paint'],black=['#201a17','enamel'],pot=['#b85f35','enamel'],W=9.6,D=3.9,x0=-W/2,back=-D/2-.2
  box([0,-.15,0],[W+.8,.3,D+.7],['#b5a487','paint'])
  for(const [a,b] of [[x0,-1.7],[1.9,W/2]]){wall([a,back],[b,back],2.7,.4,mud);box([(a+b)/2,1.35,-D/2+.01],[b-a,2.7,.02],white)}wall([-1.7,back],[1.9,back],2.3,.4,mud,[[1.3,2.2,0,2]]);box([.05,.25,back+.205],[3.6,.5,.02],stone);box([.05,1,back-.1],[.9,2,.05],wood)
  box([x0/2-.85,.3,-D/2+.02],[3.1,.6,.02],red);box([x0/2-.85,1.9,-D/2+.02],[3.1,.05,.02],red)
  wall([x0-.2,back-.2],[x0-.2,D/2],2.7,.4,mud);box([x0+.01,.3,0],[.02,.6,D],red);box([x0+.01,1.6,0],[.02,2.0,D],white);wall([W/2+.2,back-.2],[W/2+.2,D/2],.6,.4,mud)
  for(const x of [-1.7,1.9]){wall([x,-D/2],[x,-.2],2.7,.26,white);wall([x,-.2],[x,D/2],.35,.26,white,[[.25,1.2,0,.35]])}
  // Men's room: raised rim with couches, floor of pebbles with a pattern
  box([-3.25,.03,0],[3.05,.06,D],['#d8cdb6','paint']);for(let i=0;i<14;i++)for(let j=0;j<11;j++)box([-4.05+i*.165,.065,-.72+j*.165],[.12,.02,.12],(i===1||i===12||j===1||j===9||(i+j)%5===0)?['#e9e2d2','paint']:['#4b4a4a','paint'])
  const couch=(x,z,t)=>at([x,.06,z],[0,t,0],()=>{h.bed([0,0,0],[1.75,.75],{frame:dark,high:.42,cover:['#7a3346','cloth']})});couch(-3.0,-1.45,0);couch(-4.3,.25,PI/2)
  for(const [x,z] of [[-2.9,-.75],[-3.6,.35]]){h.table([x,.06,z],[.75,.42,.42],wood,.03)}
  const kylix=p=>at(p,[],()=>{h.pot([0,0,0],[[0,.045],[.01,.045],[.02,.012],[.05,.012],[.06,.05],[.1,.11],[.095,.1],[.065,.04],[.06,.001]],black,22);for(const s of [-1,1])tube([[0,.085,.1*s],[0,.1,.15*s],[0,.095,.1*s]],.007,black,{n:6})});kylix([-2.75,.48,-.72]);kylix([-3.5,.48,.42]);h.loaf([-3.05,.52,-.78],.8);h.bowl([-3.75,.48,.3],.08,pot,['#3f3b22','leather'])
  // A mixing bowl for wine and water
  h.pot([-2.25,.06,.95],[[0,.12],[.04,.12],[.09,.06],[.16,.1],[.28,.2],[.42,.21],[.5,.25],[.48,.2]],pot,28);h.pot([-2.25,.3,.95],[[0,.214],[.1,.216]],black,28);h.jar([-2.2,.06,1.5],.7,black);for(const x of [-2.4,-4.0])h.lamp([x,1.4,-D/2+.1],black)
  // Yard: altar, well, ladder, herbs, a hen
  h.planks(-1.55,1.75,-D/2,D/2,.01,.55,[['#b0a084','paint'],['#a89778','paint'],['#b9a98c','paint']],.03)
  pad([.95,.32,-1.2],[.46,.64,.46],stone,[],.02);pad([.95,.67,-1.2],[.58,.08,.58],stone,[],.02);h.fire([.95,.71,-1.2],.42)
  turned([[0,.42],[.45,.4],[.5,.44],[.52,.44],[.52,.33],[.1,.33]],clay,{centre:[-.95,0,1.1],turn:[0,0,PI/2],n:28});h.pot([-.42,0,1.35],[[0,.07],[.08,.12],[.25,.17],[.36,.1],[.42,.07],[.45,.1]],pot,24)
  for(const z of [-D/2+.3])for(const x of [-1.3])turned([[0,.13],[2.25,.1],[2.3,.14]],wood,{centre:[x,0,z],turn:[0,0,PI/2],n:14})
  h.amphora([1.55,0,-1.55],.95,clay);h.amphora([1.6,0,-.95],.9,clay);at([.55,0,1.35],[0,.7,0],()=>{ball([0,.17,0],[.14,.1,.085],['#a65b2c','fur'],{n:14});tube([[.1,.2,0],[.15,.3,0],[.16,.34,0]],[.05,.03,.03],['#a65b2c','fur'],{n:9});ball([.18,.36,0],[.01,.03,.008],red,{n:6});tube([[-.1,.2,0],[-.2,.3,0]],[[.04,.05],[.02,.05]],['#3b2a1e','fur'],{n:8});for(const s of [-1,1])bar([0,.1,.03*s],[.01,0,.035*s],.007,['#c98f3a','leather'],.007,5)})
  // Room with the loom, wool and the hearth
  box([3.35,.01,0],[2.7,.04,D],['#c9b48d','paint']);h.loom([3.0,0,-D/2+.62],1.25,1.85,['#b8863b','cloth']);h.basket([4.15,0,-.65],.2,.28,wicker,linen);h.basket([4.3,0,-1.3],.18,.24,wicker,['#a04a3a','cloth']);h.chest([4.25,0,.95],[.8,.42,.45],wood,-PI/2);h.fire([2.65,.03,1.3],.6);h.pot([2.65,.22,1.3],[[0,.06],[.06,.13],[.16,.14],[.21,.09],[.23,.11]],['#3a2c25','iron'])
  for(const s of [-1,1])bar([2.65+.2*s,.03,1.3],[2.65+.12*s,.24,1.3],.015,clay,.015,6)
  tiles(x0-.45,-1.6,[2.62,-D/2+.35],[3.0,-D/2-.5],['#8f4a30','paint'],.3,2);tiles(1.8,W/2+.45,[2.62,-D/2+.35],[3.0,-D/2-.5],['#8f4a30','paint'],.3,2)
  const d={hair:'#33231a',sleeves:'bare',skirt:.45}
  person([-2.55,0,-.35],turnTo.left+.4,{...d,coat:['#d8ccb0','cloth'],beard:true,skirt:.16,hold:'give',cloak:['#74402f','cloth']})
  person([.0,0,.75],turnTo.left,{...d,coat:['#b9793f','cloth'],hold:'work',skirt:.5,belt:'brown'})
  person([2.75,0,-.75],PI*.5,{...d,coat:['#d2a24b','cloth'],skirt:.07,flare:.04,bun:true,hold:'work',sash:'#7a3346'})
  person([3.6,0,.55],turnTo.front+.5,{...d,coat:['#8a9a7a','cloth'],skirt:.1,hold:'give',size:.7,braid:true})
  person([.9,0,-.45],PI/2,{...d,coat:['#9b8a6a','cloth'],hold:'give',size:.58})
})
