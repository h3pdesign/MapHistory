import {PI,bread,clay,dark,home,iron,leaf,linen,pale,reed,stone,straw,turnTo,wicker,wood} from './parts.js'

// Two rooms of a row house in a back lane of Edo, about 1840: each 2.7 by 3.6 m with an earthen entrance, a stove and a raised floor. Left a carpenter's family, right a seamstress.
export default bare=>home([26,24,1],h=>{
  const {box,bar,ball,at,wall,person,pad,tube,turned,roll}=h,mud=['#b9a57c','paint'],post=['#8b6a45','wood'],paper=['#f4ecd8','shade'],mat=['#b9b278','cloth'],edge=['#2f3a34','cloth'],blue=['#2f4666','cloth'],W=5.5,D=3.64,H=2.35,x0=-W/2,z0=-D/2,F=.42
  box([0,-.13,.35],[W+.9,.26,D+1.5],['#8e7a5c','paint']);h.planks(x0,W/2,D/2+.3,D/2+.62,.02,.2,[pale,wood],.04)
  for(const [n,a] of [[0,x0],[1,0]]){
    const b=a+W/2,m=(a+b)/2
    wall([a,z0],[b,z0],H,.07,mud,[[.35,2.35,F,2.15]]);for(let i=0;i<2;i++){const x=m-.5+i;for(let j=0;j<=4;j++)box([x-.48+j*.24,1.28,z0+.01],[.018,1.7,.025],post);for(let j=0;j<=6;j++)box([x,.45+j*.28,z0+.01],[.98,.018,.025],post);box([x,1.28,z0-.01],[.98,1.7,.006],paper)}
    // Raised floor with mats, earth in front
    box([m,F/2-.03,-.42],[b-a-.06,F-.06,D-.95],post);const half=(b-a-.08)/3;for(let i=0;i<3;i++){const x=a+.04+half*(i+.5);box([x,F,-.85],[half-.012,.05,1.78],mat);for(const s of [-1,1])box([x+s*(half/2-.03),F+.027,-.85],[.04,.004,1.78],edge)}box([a+.04+half*1.0,F,.48],[half*2-.02,.05,.86],mat);for(const s of [-1,1])box([a+.04+half,F+.027,.48+s*.4],[half*2-.02,.004,.04],edge);box([b-.04-half/2,F-.01,.48],[half-.02,.05,.86],wood)
  }
  wall([x0,z0],[x0,D/2],H,.07,mud);wall([0,z0],[0,-.35],H,.06,mud);wall([0,-.35],[0,D/2],.75,.06,mud);wall([W/2,z0],[W/2,D/2],.55,.07,mud)
  for(const x of [x0,0,W/2])for(const z of [z0,.0,D/2])if(x<W/2||z===z0)box([x,H/2+.05,z],[.1,H+.1,.1],post)
  for(const z of [z0,0])box([0,H+.05,z],[W+.1,.12,.1],post);box([x0/2,H+.05,D/2],[W/2+.1,.12,.1],post)
  for(let i=0;i<9;i++)bar([x0+i*W/8,H+.1,z0-.35],[x0+i*W/8,H+.75,.1],.03,post,.03,7);for(let r=0;r<5;r++)for(let i=0;i<13;i++)box([x0+.2+i*.43,H+.2+r*.11,z0-.25+r*.3],[.42,.02,.36],r%2^i%2?['#6f6558','wood']:['#7d7264','wood'],[-.36,0,0])
  // Entrance: sliding doors with paper, cut off low like the walls in front
  for(const [x,c] of [[-.45,0],[-1.25,1]]){box([x,.3,D/2+.03*c],[.78,.6,.03],post);box([x,.52,D/2+.03*c+.012],[.68,.16,.014],paper)}
  // Left: stove, water jar, sink, rice tub, trays; tools, folded bedding behind a screen; shelf with the household altar
  const stove=(x,z)=>{pad([x,.24,z],[.72,.48,.5],['#a58b6a','paint'],[],.05);for(const s of [-1,1]){box([x+s*.17,.14,z+.252],[.17,.16,.02],['#1d1613','paint']);box([x+s*.17,.1,z+.262],[.12,.06,.01],['#f0702a','shade'])}turned([[0,.15],[.02,.2],[.05,.2],[.12,.15]],iron,{centre:[x-.17,.48,z],turn:[0,0,PI/2],n:22});turned([[0,.16],[.05,.165],[.055,.03],[.09,.03],[.095,0]],wood,{centre:[x-.17,.58,z],turn:[0,0,PI/2],n:22});h.pot([x+.18,.48,z],[[0,.08],[.06,.13],[.14,.13],[.15,.11]],iron,22)}
  stove(x0+.45,1.38);stove(.45,1.38);h.jar([x0+1.05,0,1.5],1.1,['#5a3a28','enamel']);h.jar([1.1,0,1.5],1.1,['#5a3a28','enamel']);h.pot([-1.45,0,1.52],[[0,.14],[.22,.17],[.22,.15],[.03,.13],[.03,0]],pale,22)
  const y=F+.03;h.pot([-2.4,y,.35],[[0,.15],[.16,.17],[.16,.15],[.05,.14],[.05,0]],pale,24);ball([-2.4,y+.13,.35],[.14,.06,.14],['#f5f1e6','fur'],{n:14});turned([[0,.18],[.03,.18],[.035,0]],pale,{centre:[-2.45,y+.01,.05],turn:[0,0,PI/2.3],n:22})
  const tray=(x,z)=>{h.table([x,y,z],[.34,.2,.34],['#7a2c22','enamel'],.02);h.bowl([x-.08,y+.2,z+.07],.055,['#e6e9ea','enamel'],['#f5f1e6','fur']);h.bowl([x+.08,y+.2,z+.07],.055,['#3a1c18','enamel'],['#a88a5a','leather']);h.plate([x,y+.2,z-.08],.06,['#5f7fa8','enamel']);h.fish([x,y+.225,z-.08],0,['#8d989d','metal'],.35);for(const s of [0,.014])bar([x-.1,y+.205,z+.145+s],[x+.1,y+.205,z+.145+s],.003,wood,.002,5)}
  tray(-1.75,-.1);tray(-1.15,-.1);tray(-1.45,.52)
  for(let i=0;i<3;i++)pad([-2.25,y+.06+i*.1,z0+.42],[.75,.1,.55],[['#5b7a8c','cloth'],['#a5584e','cloth'],['#d9cfb4','cloth']][i],[],.04);for(let i=0;i<2;i++)box([-2.05+i*.36,y+.4,z0+.78+(i%2)*.03],[.36,.8,.02],['#d9c48c','cloth'],[0,i?.2:-.2,0])
  box([-.45,1.9,z0+.2],[.7,.03,.28],post);box([-.45,2.03,z0+.2],[.24,.22,.16],pale);box([-.45,2.16,z0+.2],[.32,.02,.22],wood);h.cup([-.7,1.92,z0+.2],linen,.7)
  at([-.35,y,-1.15],[0,.2,0],()=>{h.chest([0,0,0],[.6,.24,.28],pale,0,false);bar([-.22,.27,-.03],[.25,.27,-.03],.012,wood,.012,6);box([.2,.29,-.03],[.05,.05,.1],iron);box([-.05,.27,.07],[.34,.02,.06],['#b8bdbf','metal']);box([-.28,.27,.07],[.14,.025,.03],wood)})
  box([-1.9,1.55,z0+.06],[.5,1.0,.03],blue);box([-1.9,2.0,z0+.05],[.9,.03,.03],wood);for(const s of [-1,1])box([-1.9+s*.36,1.82,z0+.06],[.25,.42,.03],blue);ball([-1.9,1.6,z0+.085],[.13,.13,.006],linen,{n:18})
  // Right: seamstress with a kimono to sew, lamp of paper, charcoal basin, chest of drawers, a cat
  box([2.3,y+.45,z0+.35],[.7,.9,.4],['#8a5a34','wood']);for(let i=0;i<4;i++){box([2.3,y+.12+i*.215,z0+.556],[.64,.19,.012],['#a06c40','wood']);for(const s of [-1,1])box([2.3+s*.18,y+.12+i*.215,z0+.57],[.08,.02,.015],iron)}
  at([.5,y,-.9],[],()=>{box([0,.03,0],[.24,.05,.24],dark);for(const i of [-1,1])for(const j of [-1,1])bar([i*.1,.03,j*.1],[i*.1,.75,j*.1],.009,dark,.009,5);box([0,.52,0],[.2,.42,.2],['#fff0c4','shade'])})
  pad([1.5,y+.015,.1],[1.0,.03,.55],['#b36a73','cloth'],[0,.15,0],.012);for(let i=0;i<6;i++)ball([1.2+i*.13,y+.035,.0+(i%2)*.16],[.035,.006,.035],['#f0dfc8','cloth'],{n:8});h.pot([2.25,y,.1],[[0,.14],[.2,.18],[.22,.17],[.17,.15],[.17,0]],['#3d5a78','enamel'],24);ball([2.25,y+.17,.1],[.12,.02,.12],['#d9541e','shade'],{n:12});h.pot([2.25,y+.2,.1],[[0,.05],[.05,.08],[.11,.07],[.14,.02]],iron,18);tray(1.0,.5)
  at([2.3,y,.62],[0,2.4,0],()=>{const c=['#e3dccd','fur'];ball([0,.09,0],[.17,.09,.1],c,{n:14});ball([.15,.13,.02],[.06,.055,.055],c,{n:12});for(const s of [-1,1])tube([[.15,.17,.02+.03*s],[.155,.21,.02+.035*s]],[.02,.003],['#a5683a','fur'],{n:5});ball([-.05,.14,.03],[.08,.045,.06],['#a5683a','fur'],{n:10});tube([[-.14,.06,0],[-.12,.04,.12],[.02,.03,.14]],.018,['#2a211c','fur'],{n:7})})
  const e={hair:'#14110f',skin:'#cfa27c'}
  person([-2.05,y,-.1],turnTo.right,{...e,head:'topknot',pose:'ground',hold:'work',coat:blue,skirt:.3,sash:'#c9b98f'})
  person([-.8,y,-.1],turnTo.left,{...e,bun:'high',pose:'ground',hold:'give',coat:['#7a8a6a','cloth'],skirt:.3,sash:'#8a3f3a'})
  person([-1.45,y,.88],PI/2,{...e,bun:'high',size:.62,pose:'ground',hold:'give',coat:['#c08a4a','cloth'],skirt:.3,sash:'#8a3f3a'})
  person([1.55,y,-.55],turnTo.front,{...e,bun:'high',pose:'ground',hold:'work',coat:['#75607f','cloth'],skirt:.3,sash:'#d8c79a'})
  person([.05,0,2.3],PI*.9,{...e,coat:['#8d7a5a','cloth'],head:'topknot',skirt:.62,hold:'give',legs:'#39465a',sash:'#39465a',capOf:undefined,barefoot:false,sandals:true})
},bare)
