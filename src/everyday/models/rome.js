import {PI,brass,bread,clay,dark,home,iron,leaf,linen,pale,turnTo,wicker,wood} from './parts.js'

// A flat on an upper floor of a block of flats in Ostia, about 300 CE: one main room with plaster in red and yellow, and a small bedroom behind a wall.
export default ()=>home([22,19,1],h=>{
  const {box,bar,at,wall,person,bricks,ring,tube}=h,brick=[['#a8603f','paint'],['#b56c48','paint'],['#995338','paint'],['#bd7a55','paint']],plaster=['#dcc9a2','paint'],red=['#8e2f22','paint'],yellow=['#c99a3c','paint'],W=6.2,D=3.6,H=2.9
  box([0,-.14,0],[W+.5,.28,D+.3],['#9b8c78','paint']);for(let i=0;i<31;i++)for(let j=0;j<18;j++)box([-W/2+.1+i*.2,.003,-D/2+.1+j*.2],[.19,.012,.19],(i+j)%2?['#b9a887','paint']:['#8d5a44','paint'])
  // Brick-faced walls with plaster inside; windows with shutters to the street
  wall([-W/2,-D/2-.15],[W/2,-D/2-.15],H,.3,plaster,[[.9,1.7,.95,2.1],[4.3,5.1,.95,2.1]]);wall([-W/2-.15,-D/2-.3],[-W/2-.15,D/2],H,.3,plaster,[[1.9,2.7,0,2.05]]);wall([W/2+.15,-D/2-.3],[W/2+.15,D/2],.5,.3,plaster)
  bricks([-W/2-.3,H-.02,-D/2-.15],'x',W+.3,.08,[.28,.05],brick,.31);bricks([-W/2-.15,H-.02,-D/2-.3],'z',D+.3,.08,[.28,.05],brick,.31);bricks([-W/2-.15,0,D/2+.002],'x',.001,0,[.28,.05],brick);bricks([-W/2-.3,0,D/2+.006],'x',.3,H,[.15,.05],brick);bricks([W/2,0,D/2+.006],'x',.3,.5,[.15,.05],brick);bricks([W/2+.15,.48,-D/2],'z',D,.05,[.28,.05],brick,.31)
  box([0,.28,-D/2+.006],[W,.56,.012],red);for(const [x,w] of [[-2.85,.45],[-.75,1],[.75,1],[2.8,.5]])box([x,1.35,-D/2+.006],[w,1.35,.012],x<0?yellow:red),box([x,1.35,-D/2+.014],[w*.5,.6,.004],plaster)
  box([0,2.2,-D/2+.01],[W,.05,.014],red);box([-W/2+.006,.28,-.95],[.012,.56,1.6],red)
  for(const x of [-1.8,1.6]){box([x,.92,-D/2],[.95,.05,.34],pale);for(const s of [-1,1])at([x+s*.42,1.52,-D/2+.02],[0,s*1.15,0],()=>{box([s*.2,0,.02],[.4,1.1,.03],wood);for(let i=0;i<7;i++)box([s*.2,-.45+i*.15,.042],[.32,.02,.012],dark)})}
  // Wall to the sleeping corner, cut at the front
  wall([1.05,-D/2],[1.05,-.35],H,.14,plaster,[]);box([.97,.28,-1.07],[.012,.56,1.45],red);wall([1.05,-.35],[1.05,D/2],.28,.14,plaster,[[.5,1.3,0,.28]])
  h.bed([2.15,0,-1.2],[1.9,.85],{frame:dark,high:.42,cover:['#7d2f37','cloth']});h.chest([2.5,0,.55],[.9,.45,.5],wood,turnTo.front+PI/2);h.jar([1.5,0,.2],.8)
  // Table with bread, olives, lentils; brazier for cooking as there is no kitchen
  h.table([-.55,0,.25],[1.15,.68,.7],wood);h.loaf([-.75,.73,.3]);h.loaf([-.5,.72,.05],.85);h.bowl([-.25,.68,.35],.1,clay,['#4c5a2c','leather']);h.bowl([-.85,.68,.05],.1,clay,['#8a5c33','leather']);h.cup([-.45,.68,.45],clay);h.lamp([-.1,.68,.1])
  for(const [x,z] of [[-1.5,.25],[.42,.2]])h.stool([x,0,z],.44,wood)
  at([-2.45,0,-1.15],[],()=>{for(const i of [-1,1])for(const j of [-1,1])bar([i*.22,0,j*.17],[i*.2,.42,j*.15],.018,iron);box([0,.46,0],[.5,.1,.38],iron);box([0,.515,0],[.42,.02,.3],['#d9541e','shade']);h.pot([0,.53,0],[[0,.08],[.06,.15],[.15,.15],[.19,.11],[.21,.13],[.2,.1]],['#5a4438','iron'])})
  for(const [x,z,s] of [[-2.85,1.1,1],[-2.5,1.35,.9],[-2.85,-.1,.75]])h.amphora([x,0,z],s,clay)
  box([.1,1.75,-D/2+.15],[.9,.035,.26],wood);h.jar([-.15,1.77,-D/2+.15],.45);h.bowl([.15,1.77,-D/2+.15],.09);h.pot([.4,1.77,-D/2+.15],[[0,.04],[.05,.07],[.14,.05],[.2,.025],[.23,.035]],['#7fb0a8','glass'])
  h.basket([.1,0,1.35],.2,.2,wicker,leaf);h.sack([-1.35,0,-1.35],.95)
  // The family: short tunic for a man at work, long tunic and mantle for the woman
  const tunic={coat:['#cdbb98','cloth'],half:true,skirt:.5,belt:'brown',barefoot:false,sandals:true,hair:'#2f2018'}
  person([-1.5,0,.25],turnTo.right,{...tunic,pose:'sit',hold:'work',beard:'short'});
  person([-1.75,0,-.85],PI*.94,{...tunic,coat:['#a9683c','cloth'],skirt:.14,flare:.07,hold:'work',bun:true,sash:'#d9c08a',belt:undefined,cloak:undefined})
  person([.42,0,.2],turnTo.left,{...tunic,coat:['#7f8a55','cloth'],pose:'sit',hold:'give',size:.76})
})
