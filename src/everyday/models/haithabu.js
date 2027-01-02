import {PI,bread,clay,dark,home,iron,leaf,linen,pale,reed,stone,straw,turnTo,wicker,wood} from './parts.js'

// A house in Haithabu, about 890: walls of wattle and daub held by sloping posts outside, a hearth in the middle room, a workshop and a small room with an oven.
export default bare=>home([20,20,1],h=>{
  const {box,bar,ball,at,wall,person,pad,tube,turned,thatch,ring}=h,daub=['#b59b72','paint'],W=10.2,D=4.6,H=2,x0=-W/2,z0=-D/2
  box([0,-.12,0],[W+1.4,.24,D+1.3],['#6f6a42','paint']);box([0,.004,0],[W,.02,D],['#8f7a5a','paint'])
  wall([x0,z0],[W/2,z0],H,.16,daub,[[4.4,5.3,0,1.8]]);wall([x0,z0],[x0,D/2],H,.16,daub);wall([W/2,z0],[W/2,D/2],.5,.16,daub);box([-.3,.9,z0-.05],[.86,1.8,.05],wood)
  for(let i=0;i<11;i++){const x=x0+i*W/10;if(i===5)continue;bar([x,0,z0+.1],[x,H+.1,z0+.1],.075,dark,.07,9);bar([x,0,z0-.75],[x,H-.05,z0-.1],.07,dark,.06,9)}
  // Wattle shows where the plaster has come off
  for(let i=0;i<7;i++)tube(Array.from({length:7},(_,j)=>[2.3+j*.2,.95+i*.07,z0+.085+(j%2?.02:-.005)]),.022,['#7a6342','wood'],{n:7});for(let j=0;j<3;j++)bar([2.5+j*.4,.85,z0+.085],[2.5+j*.4,1.45,z0+.085],.022,dark,.02,7)
  for(const x of [x0,-1.9,2,W/2]){if(x<4){bar([x,H,z0],[x,4.1,0],.07,dark,.06,9)}if(x<4&&x>x0)wall([x,z0],[x,-.35],H,.12,daub),wall([x,-.35],[x,D/2],.3,.12,daub,[[.3,1.2,0,.3]])}
  loftGable();function loftGable(){h.loft([[[x0-.07,H,z0],[x0-.07,4.1,0],[x0-.07,H,-z0]],[[x0+.07,H,z0],[x0+.07,4.1,0],[x0+.07,H,-z0]]],['#8a6a45','wood'])}
  bar([x0-.3,4.12,0],[W/2-.3,4.12,0],.08,dark,.07,9);bar([x0,H+.1,z0+.05],[W/2,H+.1,z0+.05],.09,dark,.09,9);for(let i=0;i<9;i++){const x=x0+.6+i*1.15;bar([x,H+.1,z0-.1],[x,4.1,0],.045,wood,.04,8)}
  thatch(x0-.35,W/2+.2,[H-.1,z0-.65],[3.25,z0+1.0],['#a58c56','fur'],.24,5)
  // Benches along the wall, hearth with a hanging kettle
  box([.1,.2,z0+.55],[3.6,.4,.8],['#8a7452','paint']);h.planks(-1.7,1.9,z0+.16,z0+.95,.44,.26,[wood,pale]);h.rug([.9,.44,z0+.55],[1.3,.6],['#7a5a46','fur']);h.rug([-.9,.44,z0+.55],[1,.6],['#c7bba5','fur'])
  for(let i=0;i<14;i++){const a=i/14*2*PI;ball([.1+.62*Math.cos(a),.05,.35+.42*Math.sin(a)],[.1,.07,.08],stone,{n:9})}h.fire([.1,.03,.35],1.3);bar([.1,3.6,.35],[.1,.82,.35],.007,iron,.007,5);h.pot([.1,.42,.35],[[0,.05],[.05,.16],[.2,.2],[.3,.17],[.32,.19],[.3,.15]],iron);tube([[.1,.72,.17],[.1,.88,.35],[.1,.72,.53]],.009,iron,{n:6})
  h.table([1.35,0,1.1],[.8,.5,.5],wood);h.loaf([1.2,.545,1.05]);h.bowl([1.5,.5,1.2],.1,wood,['#d6c9a0','leather']);h.fish([1.45,.53,.97],.2);h.cup([1.15,.5,1.27],wood,1.2);h.stool([-.65,0,.85],.32);h.stool([.55,0,1.25],.32)
  // Left: a comb maker's bench with antler, chest, loom. Right: oven, barrel, dried fish
  h.loom([-4.1,0,z0+.72],1.25,1.75,['#8c3f33','cloth']);h.chest([-2.5,0,z0+.55],[.95,.5,.5],wood);h.table([-3.35,0,1.05],[1.15,.62,.55],pale);for(let i=0;i<4;i++)box([-3.7+i*.13,.635,1.1],[.09,.012,.16],['#e0d2ae','skin'],[0,.2*i,0]);tube([[-3.2,.66,.95],[-3.0,.72,1.0],[-2.9,.85,1.05]],[.025,.02,.005],['#cdb88e','skin'],{n:8});tube([[-3.05,.69,.98],[-3.0,.72,1.15]],[.016,.005],['#cdb88e','skin'],{n:7});h.basket([-4.35,0,1.35],.22,.26,wicker,['#cdb88e','skin'])
  turned([[0,.55],[.2,.55],[.45,.42],[.58,.2],[.62,0]],['#a5805a','paint'],{centre:[4.2,0,z0+.75],turn:[0,0,PI/2],n:28});box([3.72,.15,z0+.95],[.12,.24,.3],['#f0702a','shade'],[0,-.4,0]);at([2.65,0,z0+.55],[],()=>{h.pot([0,0,0],[[0,.24],[.35,.29],[.7,.24],[.7,.21],[.5,.24]],wood,26);for(const y of [.1,.35,.6])ring([0,y,0],y===.35?.29:.265,.012,reed,[PI/2,0,0],26)});bar([2.3,1.75,-.3],[W/2-.2,1.75,-.3],.02,wood,.02,7);for(let i=0;i<7;i++)at([2.6+i*.32,1.6,-.3],[0,0,PI/2],()=>h.fish([0,0,0],0,['#b6a684','leather'],1.1))
  h.sack([4.5,0,.6],1);h.sack([4.1,0,1.05],.9);h.jar([2.8,0,1.3],.9,['#4b4440','paint']);h.jar([3.2,0,1.5],.75,['#4b4440','paint'])
  const wool={barefoot:false,boots:['#5a3d28','leather']}
  person([-3.35,0,.55],turnTo.front,{...wool,coat:['#4f6a7a','cloth'],legs:'#6b5a46',skirt:.56,belt:'brown',beard:true,hair:'#8a5f35',hold:'work'})
  person([-.65,0,.85],turnTo.right,{...wool,pose:'sit',hold:'give',coat:['#7c8a58','cloth'],legs:'#57483a',skirt:.5,belt:'brown',beard:'short',hair:'#6b4526'})
  person([.95,0,.15],turnTo.left,{...wool,coat:['#d9cfb8','cloth'],skirt:.1,flare:.05,hold:'work',scarf:['#d9cfb8','cloth'],hair:'#a9763f',extra:()=>{h.loft([[.14,.33],[.5,.27],[.95,.19],[1.3,.175]].map(([y,r])=>Array.from({length:30},(_,i)=>{const a=i/30*2*PI,q=r+.01*Math.cos(a*9);return [q*Math.cos(a)*.86,y,q*Math.sin(a)*1.05]})),['#8c3f33','cloth'],{smooth:true});for(const s of [-1,1])tube([[.12,1.28,.1*s],[.08,1.44,.1*s],[0,1.5,.1*s],[-.1,1.4,.1*s],[-.13,1.28,.1*s]],[.014,.014,.014,.014,.014],['#8c3f33','cloth'],{n:7}),ball([.135,1.3,.1*s],[.02,.034,.026],['#c39a46','metal'],{n:12});tube([[.145,1.29,-.1],[.155,1.25,0],[.145,1.29,.1]],.006,['#d98a2b','gem'],{n:6})}})
  person([-.95,0,-.55],turnTo.front+.5,{...wool,size:.62,coat:['#a8794a','cloth'],legs:'#6b5a46',skirt:.5,hair:'#c79a5a'})
},bare)
