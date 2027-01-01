import {PI,bread,clay,dark,home,iron,leaf,linen,pale,reed,stone,turnTo,wicker,wood} from './parts.js'

// A house on a street of Kaifeng, about 1120: the noodle and bun shop in front opens to the street, the family lives beside and behind it. After the scroll "Along the River during the Qingming Festival".
export default ()=>home([20,17,1],h=>{
  const {box,bar,ball,at,wall,person,pad,tube,turned,tiles,ring}=h,plaster=['#d9cdb4','paint'],post=['#6d3b27','wood'],W=8.4,D=4,H=2.9,x0=-W/2,z0=-D/2,cela=['#8fb09a','enamel'],grey=['#5c6064','paint']
  box([0,-.16,.15],[W+1,.32,D+1],['#8b8578','paint']);h.planks(x0,W/2,z0,D/2,.012,.36,[['#8f8b82','paint'],['#99958b','paint'],['#858178','paint']],.03)
  wall([x0,z0],[W/2,z0],H,.14,plaster,[[1,2.6,1,2.1],[5.9,7.5,1,2.1]]);wall([x0,z0],[x0,D/2],H,.14,plaster)
  const lattice=(x,w,y,hh,z)=>{for(let i=0;i<=10;i++)box([x-w/2+i*w/10,y,z],[.022,hh,.03],post);for(let j=0;j<=6;j++)box([x,y-hh/2+j*hh/6,z],[w,.022,.03],post);box([x,y,z-.02],[w,hh,.008],['#efe6cf','shade'])};lattice(x0+1.8,1.6,1.55,1.1,z0);lattice(x0+6.7,1.6,1.55,1.1,z0)
  const xs=[x0,-1.4,1.4,W/2];for(const x of xs)for(const z of [z0+.08,0,D/2-.1]){if(z>0&&x===W/2||z===0&&(x===-1.4||x===W/2))continue;turned([[0,.16],[.08,.17],[.12,.12]],stone,{centre:[x,0,z],turn:[0,0,PI/2],n:16});bar([x,.1,z],[x,H,z],.1,post,.09,12)}
  for(const z of [z0+.08,0])box([0,H+.06,z],[W+.3,.2,.14],post);for(const x of xs)box([x,H+.1,z0/2-.2],[.13,.18,2.5],post);box([x0/2+.2,H+.06,D/2-.1],[W/2+.4,.2,.14],post)
  for(let i=0;i<=16;i++)bar([x0-.2+i*(W+.4)/16,H+.2,z0-.5],[x0-.2+i*(W+.4)/16,H+1.05,.1],.04,wood,.04,7)
  tiles(x0-.4,W/2+.4,[H+.22,z0-.65],[H+1.05,z0+1.35],['#5e6468','paint'],.24,5,.045);tube([[x0-.5,H+1.12,z0+1.45],[0,H+1.12,z0+1.45],[W/2+.5,H+1.12,z0+1.45]],[.11,.09,.11],['#4c5155','paint'],{n:12})
  for(const x of xs)bar([x,H+.1,z0+.75],[x,H+.72,z0+.75],.06,post,.055,9),x&&bar([x,H+.1,z0+1.45],[x,H+1.06,z0+1.45],.06,post,.055,9)
  // Counter with steamers and dishes, stove beside it, signboard
  box([-2.75,.42,.95],[2.2,.84,.5],wood);box([-2.75,.86,.95],[2.35,.06,.62],dark);for(let j=0;j<3;j++)at([-3.35,.9+j*.13,.95],[],()=>{h.pot([0,0,0],[[0,.24],[.12,.24],[.12,.22],[.03,.22],[.03,0]],['#b08a4e','wood'],28);if(j===2)for(let i=0;i<7;i++){const a=i*1.05;ball([i?.14*Math.cos(a):0,.11,i?.14*Math.sin(a):0],[.055,.045,.055],linen,{n:12})}})
  for(let i=0;i<4;i++)h.bowl([-2.75+i*.25,.89,1.05],.1,cela,i%2?['#d9c08a','leather']:['#eee6d4','cloth']);h.fish([-2.3,.92,.82],.2);h.jar([-1.85,.89,.9],.6,['#4a2f22','enamel'])
  box([-3.55,.35,-.6],[.9,.7,.8],['#a06a4c','paint']);box([-3.09,.25,-.6],[.03,.26,.3],['#f0702a','shade']);h.pot([-3.55,.66,-.6],[[0,.1],[.1,.27],[.2,.34],[.22,.3]],iron,28);for(let i=0;i<4;i++)tube([[-3.6+i*.05,.9,-.6],[-3.65+i*.09,1.2,-.55],[-3.55+i*.05,1.6,-.6]],[.05,.07,.01],['#dfe3e4','pane'],{n:8})
  at([-1.4,2.1,D/2+.1],[0,0,0],()=>{box([.0,0,0],[.36,1.1,.05],['#6b2a22','paint']);for(const y of [-.47,.47])box([0,y,.03],[.3,.03,.01],['#e0b657','paint']);box([0,.62,0],[.44,.06,.07],dark)})
  // Guests: high table with chairs and benches, tea bowls
  h.table([0,0,.35],[1.15,.74,.75],dark);for(const s of [-1,1])h.chair([.85*s,0,.35],s>0?PI:0,dark);h.bowl([-.3,.74,.3],.1,cela,['#e6d8b0','leather']);h.bowl([.3,.74,.4],.1,cela,['#e6d8b0','leather']);for(const s of [-1,1])h.cup([.05+.15*s,.74,.12],['#2c211d','enamel'],1.1);h.pot([.02,.74,.5],[[0,.05],[.08,.07],[.13,.05],[.17,.02],[.18,.0]],cela)
  // Behind a screen: bed with curtains, hanging picture, loom for hemp
  wall([1.4,z0],[1.4,-.05],H-.1,.06,['#a97c52','wood']);at([2.85,0,z0+.72],[],()=>{h.bed([0,0,0],[2,1.1],{frame:post,high:.42,cover:['#476a72','cloth']});for(const i of [-1,1])for(const j of [-1,1])bar([i*.97,0,j*.52],[i*.97,2,j*.52],.03,post,.03,8);box([0,2,0],[2.05,.06,1.15],post);for(const s of [-1,1])tube([[s*.85,1.97,.55],[s*.9,1.2,.56],[s*.93,.5,.56]],[[.13,.04],[.07,.05],[.09,.04]],['#b9c4b0','cloth'],{n:16,steps:6,relief:(u,w)=>.012*Math.sin(w*6)})})
  box([0,1.75,z0+.09],[.5,1.1,.01],['#e9dfc6','cloth']);tube([[-.1,1.5,z0+.1],[.0,1.8,z0+.1],[.1,2.1,z0+.1]],[.012,.008,.003],['#3a3a34','cloth'],{n:5});for(let i=0;i<5;i++)ball([-.08+i*.05,1.7+i*.07,z0+.1],[.05,.02,.006],['#4d5a48','cloth'],{n:8,turn:[0,0,.6]});for(const y of [1.18,2.32])bar([-.28,y,z0+.1],[.28,y,z0+.1],.016,dark,.016,8)
  h.chest([3.6,0,.55],[.9,.5,.5],post,-PI/2);h.jar([2.05,0,1.2],1.15,['#4a2f22','enamel']);h.jar([2.55,0,1.45],.95,cela);h.sack([3.1,0,1.45],1);h.basket([-.6,0,1.55],.2,.2,wicker,leaf)
  const c={hair:'#15110f',head:'topknot',barefoot:false,boots:['#2a2422','leather']}
  person([-2.6,0,.45],turnTo.front,{...c,coat:['#7d8f96','cloth'],legs:'#d8cfba',skirt:.55,hold:'give',sash:'#d8cfba',capOf:['#2a2a2e','cloth'],head:'bare'})
  person([-.8,0,.35],turnTo.right,{...c,pose:'sit',coat:['#5c5148','cloth'],legs:'#cfc4ab',skirt:.2,hold:'work',beard:'long'})
  person([.8,0,.35],turnTo.left,{...c,pose:'sit',coat:['#8a6a48','cloth'],legs:'#cfc4ab',skirt:.45,hold:'give',moustache:'long',sash:'#3b3430'})
  person([2.1,0,.25],turnTo.front-.3,{...c,head:'bare',bun:'high',coat:['#a5584e','cloth'],skirt:.08,flare:.03,hold:'work',sash:'#e5d6ad'})
  person([2.8,0,.55],turnTo.front+.2,{...c,coat:['#5f7f6b','cloth'],legs:'#d8cfba',skirt:.5,size:.6,sash:'#a5584e'})
})
