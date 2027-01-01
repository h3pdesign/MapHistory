import {PI,bread,clay,dark,home,iron,leaf,linen,pale,reed,stone,straw,turnTo,wicker,wood} from './parts.js'

// A cruck house in an English village, about 1400: pairs of curved timbers carry the thatch, an open hearth burns in the middle of the hall, the chamber lies behind a partition.
export default ()=>home([20,17,1],h=>{
  const {box,bar,ball,at,wall,person,pad,tube,turned,thatch}=h,daub=['#cdb991','paint'],W=9.6,D=4.4,H=2,x0=-W/2,z0=-D/2,R=4.7
  box([0,-.12,0],[W+1.3,.24,D+1.2],['#66703c','paint']);box([0,.004,0],[W,.02,D],['#9a8360','paint'])
  for(const [a,b] of [[x0,W/2]]){wall([a,z0],[b,z0],.35,.36,stone);wall([a,z0],[b,z0],H,.14,daub,[[3.5,4.4,0,1.85],[1.3,1.95,1,1.6],[7.6,8.1,1.05,1.55]],.35)}wall([x0,z0],[x0,D/2],.35,.36,stone);wall([x0,z0],[x0,D/2],H,.14,daub,[],.35);wall([W/2,z0],[W/2,D/2],.5,.3,stone)
  box([x0+3.95,.92,z0-.03],[.84,1.84,.05],wood);for(const x of [x0+1.62,x0+7.85])for(let i=-1;i<2;i++)bar([x+i*.16,1,z0],[x+i*.16,1.6,z0],.018,dark,.018,6)
  for(let i=0;i<=8;i++){const x=x0+i*W/8;if(i===3)continue;box([x,H/2+.15,z0+.075],[.13,H-.3,.05],dark)}box([0,H,z0],[W+.1,.16,.2],dark);box([(x0+1.1),1.1,z0+.08],[2,.1,.05],dark);box([2.4,1.1,z0+.08],[4.6,.1,.04],dark)
  // Crucks: two halves of one curved tree. The front halves are shown only on the left.
  const blade=(x,s,to=1)=>tube([[x,0,s*D/2*.98],[x,1.2,s*D/2*1.0],[x,2.3,s*D/2*.8],[x,3.5,s*.95],[x,R,s*.02]].slice(0,to===1?5:3),[[.1,.13],[.1,.13],[.1,.13],[.09,.11],[.08,.09]].slice(0,to===1?5:3),dark,{n:10,steps:5,across:[1,0,0]})
  for(const x of [x0+.02,-1.5,1.75]){blade(x,-1);blade(x,1);box([x,2.75,0],[.12,.18,3.1],dark)}blade(W/2-.02,-1)
  bar([x0-.25,R,0],[W/2+.15,R,0],.09,dark,.08,9);bar([x0-.2,3.05,-1.45],[W/2+.1,3.05,-1.45],.07,dark,.07,8);for(let i=0;i<14;i++){const x=x0+.3+i*.7;bar([x,H,z0-.1],[x,R,0],.035,wood,.03,7)}
  thatch(x0-.3,W/2+.25,[H-.12,z0-.5],[3.7,-.75],['#9a8452','fur'],.3,6)
  h.loft([[[x0-.05,H,z0],[x0-.05,R,0],[x0-.05,H,D/2]],[[x0+.05,H,z0],[x0+.05,R,0],[x0+.05,H,D/2]]],daub)
  // Chamber with a bed below a loft for hay
  wall([1.75,z0],[1.75,-.2],2.3,.1,daub);wall([1.75,-.2],[1.75,D/2],.3,.1,daub,[[.3,1.2,0,.3]]);h.planks(1.75,W/2,z0,-.3,2.5,.3,[wood,pale],.05);pad([3.4,2.75,-1.3],[2.2,.5,1.4],straw,[],.2)
  for(const s of [-1,1])bar([2.25+.2*s,0,.55],[2.25+.2*s,2.9,-.35],.03,wood,.028,8);for(let i=1;i<9;i++)bar([2.05,2.9*i/9,.55-.9*i/9],[2.45,2.9*i/9,.55-.9*i/9],.02,wood,.02,7)
  h.bed([3.6,0,-1.5],[1.9,1.1],{frame:wood,high:.35,cover:['#7a6a4a','cloth']});h.chest([4.25,0,.2],[.95,.5,.5],wood,-PI/2);h.sack([3.1,0,1.45],1.1);h.sack([3.6,0,1.55],1);h.basket([4.25,0,1.4],.25,.3,wicker,leaf)
  // Hall: hearth on the floor with a tripod, trestle table with bench
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)box([-.85+i*.32,.03,-.25+j*.32],[.3,.05,.3],stone);h.fire([-.37,.06,.07],1.3);for(let i=0;i<3;i++){const a=i*2.1+.5;bar([-.37+.5*Math.cos(a),.05,.07+.5*Math.sin(a)],[-.37,1.35,.07],.018,iron,.016,7)}bar([-.37,1.32,.07],[-.37,.8,.07],.006,iron,.006,5);h.pot([-.37,.4,.07],[[0,.06],[.06,.17],[.2,.21],[.3,.17],[.33,.19],[.3,.14]],iron,24);for(let i=0;i<5;i++)tube([[-.37,.95+i*.1,.07],[-.3+i*.05,1.6+i*.2,.05],[-.37-i*.06,2.6+i*.1,-.1]],[.05,.13,.03],['#b9bcbd','pane'],{n:8})
  box([-3.1,.74,-.15],[1.9,.06,.75],wood);for(const s of [-1,1])for(const j of [-1,1])bar([-3.1+s*.7,0,-.15+j*.32],[-3.1+s*.7,.71,-.15-j*.05],.03,wood,.03,8);box([-3.1,.42,.65],[1.8,.05,.28],wood);for(const s of [-1,1])box([-3.1+s*.7,.2,.65],[.05,.4,.26],wood)
  h.loaf([-3.45,.81,-.1],1.15,['#6f4826','leather']);h.loaf([-3.2,.81,-.35],1.05,['#6f4826','leather']);h.bowl([-2.75,.77,.05],.12,pale,['#8a8a4c','leather']);h.bowl([-3.3,.77,.12],.11,pale,['#8a8a4c','leather']);h.pot([-2.5,.77,-.3],[[0,.06],[.08,.1],[.2,.08],[.28,.05],[.3,.06]],['#6f8a4a','enamel']);h.cup([-2.9,.77,-.3],wood,1.2)
  h.hanging([-2.1,2.6,-1.6],['#a8603f','leather'],4);h.hanging([-2.5,2.6,-1.6],leaf,6);h.pot([-.4,0,-1.75],[[0,.26],[.4,.3],[.75,.26],[.75,.22],[.6,.25]],wood,26);h.stool([.55,0,.55],.34);h.basket([1.1,0,1.5],.2,.2,wicker,linen)
  const hen=(x,z,t,c)=>at([x,0,z],[0,t,0],()=>{ball([0,.17,0],[.13,.1,.085],c,{n:13});tube([[.09,.2,0],[.14,.29,0],[.15,.33,0]],[.05,.03,.028],c,{n:9});ball([.17,.35,0],[.01,.026,.008],['#a33a28','paint'],{n:6});tube([[-.1,.2,0],[-.19,.29,0]],[[.04,.05],[.02,.045]],['#4a3526','fur'],{n:8});for(const s of [-1,1])bar([0,.1,.03*s],[.01,0,.035*s],.007,['#c98f3a','leather'],.007,5)});hen(-1.6,1.5,.5,['#d8cdb6','fur']);hen(-1.1,1.75,2.4,['#a65b2c','fur'])
  const w={barefoot:false,boots:['#4a3325','leather']}
  person([-3.35,0,.66],PI/2,{...w,pose:'sit',hold:'work',coat:['#8f7a54','cloth'],legs:'#6a6d70',hose:true,skirt:.5,belt:'brown',beard:'short',hair:'#7a5532',capOf:['#5b6a4a','cloth']})
  person([.1,0,.25],turnTo.left,{...w,coat:['#7c5a4a','cloth'],skirt:.08,flare:.06,hold:'work',veil:linen,hair:'#7a5532',apronCloth:linen})
  person([-2.6,0,.66],PI/2,{...w,size:.72,pose:'sit',hold:'give',coat:['#6f7f88','cloth'],legs:'#8a7a5c',hose:true,skirt:.5,hair:'#b08a50',capOf:linen})
  person([.55,0,.55],turnTo.front-.5,{...w,pose:'sit',hold:'work',coat:['#8a8f63','cloth'],skirt:.15,hair:'#9a9488',veil:linen})
})
