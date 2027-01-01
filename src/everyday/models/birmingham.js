import {PI,brass,bread,clay,dark,home,iron,leaf,linen,pale,reed,stone,turnTo,wicker,wood} from './parts.js'

// A back-to-back in a court of Birmingham, about 1845: one room on each of three floors, a neighbour behind the back wall. In front the yard with pump and tub.
export default ()=>home([24,14,1],h=>{
  const {box,bar,ball,at,wall,person,pad,tube,turned,bricks,chair}=h,brick=[['#8c4a37','paint'],['#7d4030','paint'],['#9a5641','paint'],['#6f3a2d','paint']],lime=['#c9c8b6','paint'],blue=['#a9b9b8','paint'],W=4.3,D=3.9,x0=-W/2,z0=-D/2,H=2.3,all=7.1
  box([.35,-.13,.75],[W+1.9,.26,D+1.9],['#5c5a55','paint']);for(let i=0;i<26;i++)for(let j=0;j<8;j++)box([-2.5+i*.235,.01,D/2+.28+j*.18],[.215,.05,.16],[stone,['#77736b','paint'],['#827d73','paint']][(i*3+j)%3])
  wall([x0-.12,z0-.12],[W/2+.12,z0-.12],all,.24,lime);wall([x0-.12,z0-.24],[x0-.12,D/2],all,.24,lime);bricks([x0-.24,all,z0-.12],'x',W+.36,.075,[.24,.075],brick,.25);bricks([x0-.12,all,z0-.24],'z',D+.24,.075,[.24,.075],brick,.25);bricks([x0-.24,0,D/2+.006],'x',.25,all,[.25,.075],brick);bricks([x0-.246,0,z0-.24],'z',D+.24,all,[.24,.075],brick)
  wall([W/2+.12,z0-.24],[W/2+.12,D/2],.5,.24,lime);bricks([W/2+.12,.5,z0-.24],'z',D+.24,.075,[.24,.075],brick,.25);bricks([W/2,0,D/2+.006],'x',.24,.5,[.24,.075],brick)
  box([0,.01,0],[W,.03,D],['#8b5a45','paint']);for(let i=0;i<14;i++)for(let j=0;j<12;j++)box([x0+.16+i*.307,.03,z0+.17+j*.325],[.295,.015,.313],(i+j)%3?['#93604a','paint']:['#82523f','paint'])
  // Floors of boards on joists; they stop short so that one looks in
  for(const y of [H,H*2]){h.planks(x0,W/2,z0,y===H?1.25:.95,y+.06,.2,[wood,['#6d4b31','wood']],.04);for(let i=0;i<7;i++)box([x0+.3+i*.62,y-.06,(z0+1.1)/2],[.06,.15,1.1-z0],dark)}
  // Chimney breast with a fire on every floor
  box([-.25,all/2,z0+.2],[1.35,all,.4],blue);const grate=(y,w,hh)=>{box([-.25,y+hh/2,z0+.4],[w,hh,.03],['#1c1817','paint']);box([-.25,y+hh+.07,z0+.47],[w+.45,.05,.2],dark);for(let i=0;i<7;i++)bar([-.25-w*.3+i*w*.1,y+.2,z0+.5],[-.25-w*.3+i*w*.1,y+.36,z0+.5],.01,iron,.01,5)}
  grate(0,.95,1.05);box([-.25,.3,z0+.45],[.55,.12,.14],['#f0702a','shade']);for(const s of [-1,1])box([-.25+.36*s,.3,z0+.48],[.2,.6,.18],iron);box([-.25,.03,z0+.75],[1.3,.05,.45],stone);h.pot([-.25,.42,z0+.55],[[0,.1],[.1,.14],[.18,.1],[.2,.03],[.23,.0]],iron);grate(H+.06,.5,.65)
  for(const [x,c] of [[-.7,brass],[-.5,linen],[0,linen],[.2,brass]])h.cup([x,1.15,z0+.47],c,1.2);h.jar([-.25,1.15,z0+.47],.35,['#3d5a78','enamel'])
  // Winding stair behind a door to the left at the back; cupboard to the right
  box([-1.6,1,z0+.03],[.72,2,.05],['#6a5138','wood']);ball([-1.32,1,z0+.08],.03,brass,{n:10});for(const y of [H+.06,H*2+.06])box([-1.6,y+.95,z0+.03],[.7,1.9,.05],['#6a5138','wood'])
  box([1.45,.45,z0+.25],[1.1,.9,.42],['#7a5535','wood']);for(let i=0;i<2;i++){box([1.45,1.2+i*.36,z0+.13],[1.1,.025,.24],wood);for(let j=0;j<5;j++)h.plate([1.05+j*.2,1.3+i*.36,z0+.08],.075,['#d7e0e6','enamel'])}h.loaf([1.3,.95,z0+.3],1.2);h.pot([1.75,.9,z0+.3],[[0,.05],[.06,.08],[.12,.05],[.14,.0]],['#6a3b22','enamel'])
  // Ground floor: table with tea, bread; button work
  h.table([.55,.03,.35],[1.15,.7,.72],pale);h.loaf([.35,.775,.3],1.3);h.cup([.7,.73,.2],linen);h.cup([.25,.73,.55],linen);h.plate([.6,.73,.5],.09,['#d7e0e6','enamel']);h.bowl([.9,.73,.35],.09,['#8a5a3a','enamel'],brass);for(let i=0;i<12;i++)ball([.78+(i%4)*.05,.735,.52+Math.floor(i/4)*.05],[.014,.005,.014],brass,{n:8});chair([-.3,.03,.35],0,dark);chair([1.35,.03,.3],PI,dark);h.basket([-1.7,.03,.2],.22,.25,wicker,linen);bar([x0+.05,2.0,.6],[W/2,2.0,.6],.006,linen,.006,4);for(const [x,c] of [[-1.3,linen],[-.85,['#6f7f88','cloth']]])box([x,1.72,.6],[.36,.56,.015],c)
  // First floor: bed of the parents, cradle. Attic: two beds for children and a lodger
  const y1=H+.06,y2=H*2+.06;h.bed([1.15,y1,-1.0],[1.85,1.2],{frame:iron,high:.38,cover:['#7a5a5f','cloth']});h.chest([-1.55,y1,.1],[.8,.45,.45],wood,PI/2);at([.35,y1,.45],[],()=>{h.loft([[[-.33,.12,-.15],[.33,.12,-.15],[.33,.12,.15],[-.33,.12,.15]],[[-.4,.42,-.22],[.4,.38,-.22],[.4,.38,.22],[-.4,.42,.22]]],wood);pad([0,.42,0],[.68,.1,.36],linen,[],.04);for(const s of [-1,1])tube([[s*.27,.07,-.25],[s*.27,.03,0],[s*.27,.07,.25]],.02,wood,{n:6})});chair([-.75,y1,.35],-.6,dark);h.pot([-1.0,y1,-1.3],[[0,.06],[.1,.1],[.2,.06],[.25,.08]],linen)
  h.bed([1.2,y2,-1.3],[1.75,.85],{frame:wood,high:.3,cover:['#6b7a5c','cloth']});h.bed([1.2,y2,-.2],[1.7,.75],{cover:['#8a7a5a','cloth']});h.sack([-1.7,y2,-.9],.9);h.chest([-.9,y2,.2],[.7,.35,.4],wood)
  // Yard: pump, tub for washing
  at([1.55,.0,D/2+.95],[],()=>{box([0,.6,0],[.18,1.2,.18],dark);box([0,1.22,0],[.24,.05,.24],dark);tube([[0,.85,.08],[0,.85,.25],[0,.78,.27]],.025,iron,{n:8});tube([[-.08,1.0,0],[-.3,1.1,0],[-.5,.9,0]],.014,iron,{n:6});h.pot([0,.03,.32],[[0,.12],[.24,.15],[.24,.13],[.03,.11],[.03,0]],pale,20)})
  h.pot([-.95,.03,D/2+1.0],[[0,.3],[.42,.36],[.42,.33],[.34,.3],[.34,0]],pale,28);ball([-.95,.38,D/2+1.0],[.28,.05,.28],linen,{n:12});bar([-.95,.4,D/2+1.0],[-.8,1.25,D/2+.95],.016,wood,.016,7)
  const v={barefoot:false,boots:['#241d1a','leather'],hair:'#4b3322'}
  person([-.3,.05,.35],turnTo.right,{...v,pose:'sit',hold:'work',coat:['#d3cbb8','cloth'],waistcoat:'#5b4a3d',cut:'tails',legs:'#6b6250',skirt:.88,scarf:'#7a2f2a',moustache:true})
  person([-.95,.03,D/2+.58],turnTo.front,{...v,hold:'work',coat:['#5f6a78','cloth'],skirt:.08,flare:.12,apronCloth:linen,bonnet:linen})
  person([1.3,.05,.3],turnTo.left,{...v,size:.78,pose:'sit',hold:'work',coat:['#8a5a4a','cloth'],skirt:.2,braid:true})
  person([-.5,y1,-.3],turnTo.right+.5,{...v,hold:'work',coat:['#4f5f52','cloth'],skirt:.08,flare:.1,bonnet:linen})
  person([-.35,y2,-.35],turnTo.front,{...v,size:.66,coat:['#8d8471','cloth'],legs:'#5a5348',skirt:.72,capOf:['#3a3630','cloth']})
})
