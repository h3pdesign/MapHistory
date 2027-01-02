import {PI,bread,clay,dark,home,leaf,linen,pale,reed,stone,turnTo,wicker,wood} from './parts.js'

// A house of a craftsman in Deir el-Medina, about 1200 BCE: rooms one behind the other, shown from the street (left) to the kitchen yard (right).
export default bare=>home([20,24,1],h=>{
  const {box,bar,ball,at,wall,person,pad,tube,turned}=h,mud=['#b0885c','paint'],white=['#ece3d0','paint'],red=['#a33a28','paint'],W=10.4,D=3.8,x0=-W/2
  box([0,-.15,0],[W+.7,.3,D+.7],['#c7a673','paint']);box([0,.004,0],[W,.02,D],['#d2b684','paint'])
  const back=-D/2-.2
  wall([x0,back],[-2.2,back],2.7,.4,mud);wall([-2.2,back],[2.1,back],3.5,.4,mud,[[1.7,2.5,2.75,3.1]]);wall([2.1,back],[W/2,back],2.1,.4,mud)
  box([(x0-2.2)/2,1.35,-D/2+.01],[3,2.7,.02],white);box([-.05,1.75,-D/2+.01],[4.3,2,.02],white);box([-.05,.4,-D/2+.01],[4.3,.8,.022],white)
  for(let i=0;i<6;i++)box([-1.98+i*.085,2.92,-D/2+.02],[.03,.34,.03],white)
  wall([x0-.2,back-.2],[x0-.2,D/2],2.7,.4,mud,[[2.3,3.2,0,2]]);box([x0+.03,1,.85],[.05,2,.86],red);box([x0-.18,2.06,.85],[.46,.12,1.1],red)
  // Cross walls, cut in front
  for(const [x,hh] of [[-2.2,2.7],[2.1,2.6]]){wall([x,-D/2],[x,-.1],hh,.24,white);wall([x,-.1],[x,D/2],.35,.24,white,[[.3,1.15,0,.35]])}
  wall([W/2+.2,back-.2],[W/2+.2,D/2],.7,.4,mud)
  // Front room: brick shrine like a bed, with Bes painted in the texts; here bands of colour
  box([-4.2,.38,-1.25],[1.7,.76,1.1],white);box([-4.2,1.3,-1.72],[1.7,1.1,.12],white);box([-3.4,1.1,-1.25],[.1,.7,1.1],white);box([-4.2,.4,-.695],[1.5,.5,.02],['#d9a441','paint']);for(let i=0;i<6;i++)box([-4.85+i*.26,.4,-.68],[.1,.42,.02],i%2?red:['#2f6f7a','paint']);for(let i=0;i<3;i++)box([-3.25,.1+i*.17,-.95+i*-.16],[.3,.2+i*.3,.18],white)
  // Main room: column of palm trunk, divan of brick, false door, trapdoor to the cellar
  turned([[0,.27],[.1,.27],[.1,.17],[2.9,.13],[3.0,.2],[3.15,.24],[3.2,.24]],white,{centre:[.15,0,-.35],turn:[0,0,PI/2],n:24});turned([[1.0,.166],[1.3,.162]],red,{centre:[.15,0,-.35],turn:[0,0,PI/2],n:24})
  bar([-2.3,3.3,-.35],[2.2,3.3,-.35],.11,dark,.1,10);for(let i=0;i<8;i++)bar([-2+i*.55,3.46,back],[-2+i*.55,3.46,-.15],.05,wood,.05,8);box([-.05,3.56,-1.35],[4.5,.08,1.6],reed);box([-.05,3.66,-1.45],[4.5,.13,1.4],mud)
  pad([-.95,.22,-1.5],[1.9,.44,.72],white,[],.03);h.rug([-.95,.44,-1.5],[1.7,.6],['#b0502f','cloth'],linen);box([1.35,1.05,-D/2+.05],[.75,1.7,.08],red);box([1.35,.95,-D/2+.1],[.45,1.4,.04],['#d9a441','paint']);box([1.35,.9,-D/2+.13],[.2,1.2,.03],['#5a2a1c','paint'])
  box([1.35,.03,.85],[.75,.05,.75],dark);box([1.35,.06,.85],[.62,.03,.62],wood)
  // Kitchen under the open sky: domed oven, mortar, quern, stairs to the roof
  turned([[0,.42],[.3,.43],[.62,.34],[.85,.2],[.86,.14],[.6,.12]],clay,{centre:[4.55,0,-1.25],turn:[0,0,PI/2],n:28});box([4.16,.14,-1.05],[.1,.2,.2],['#f0702a','shade'],[0,-.5,0]);for(let i=0;i<4;i++)h.loaf([3.45+i*.17,.78,-1.6],.75);box([3.7,.38,-1.6],[.95,.75,.45],mud)
  for(let i=0;i<9;i++)box([2.45+i*.0,.13+i*.25,1.45-i*.3],[.66,.26,.34],mud),i&&box([2.45,i*.125,1.45-i*.3],[.66,i*.25,.3],mud)
  pad([3.75,.22,.35],[.62,.44,.42],mud,[],.04);pad([3.75,.47,.35],[.56,.08,.36],stone,[],.03);ball([3.75,.54,.35],[.05,.035,.15],stone,{n:10});for(const [x,z,s] of [[4.85,.5,1.1],[4.8,1.2,1.2],[4.3,1.45,.9]])h.jar([x,0,z],s*1.3,['#b5744d','paint'])
  h.table([-.55,0,.35],[.62,.42,.5],wood);h.loaf([-.68,.465,.35],.9);h.loaf([-.5,.465,.25],.8);h.fish([-.42,.45,.47],.3);h.cup([-.72,.42,.52],['#4f8f93','glass'],1.3);h.basket([-1.75,0,1.1],.18,.2,wicker,['#6a3b22','leather']);h.basket([-1.3,0,1.45],.16,.14,wicker,['#8fa851','leather']);h.jar([-.05,0,1.1],1.2,['#b5744d','paint']);h.stool([-1.35,0,.3],.36,pale)
  h.chest([-4.55,0,1.2],[.75,.4,.42],['#c9a24a','paint'],0,true)
  const skin='#a76c46',hair='#14100d',white2=['#eee8da','cloth']
  person([-1.35,0,.35],turnTo.right,{skin,hair,coat:[skin,'skin'],skirtColour:white2,skirt:.5,sleeves:'bare',pose:'sit',hold:'give',low:0,fringe:true})
  person([.55,0,.55],PI*.98,{skin,hair,coat:white2,skirt:.12,flare:.03,sleeves:'bare',hold:'give',loose:.3,fringe:true,bun:false})
  person([3.3,0,.4],turnTo.right,{skin,hair,coat:white2,skirt:.35,sleeves:'bare',hold:'work',pose:'kneel',loose:.25,fringe:true})
  person([-3.3,0,.75],turnTo.right+.3,{skin,hair,coat:[skin,'skin'],skirtColour:white2,skirt:.55,sleeves:'bare',size:.62,hold:'give',braid:true})
},bare)
