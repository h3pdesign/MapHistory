import {PI,bread,clay,dark,home,leaf,linen,pale,reed,stone,turnTo,wicker,wood} from './parts.js'

// A house in Çatalhöyük, about 6500 BCE: no door and no window, one climbs in through the roof. Oven below the ladder, whitened platforms, a store.
export default bare=>home([24,24,1],h=>{
  const {box,bar,ball,at,wall,person,pad,ring,tube,turned,loft}=h,mud=['#a08260','paint'],white=['#e4dbc8','paint'],red=['#9c3426','paint'],W=6.4,D=4.2,H=2.6
  box([.0,-.15,0],[W+.9,.3,D+.9],['#8d7355','paint']);box([0,.004,0],[W,.02,D],['#cbb794','paint'])
  wall([-W/2,-D/2-.2],[W/2,-D/2-.2],H,.4,mud);wall([-W/2-.2,-D/2-.4],[-W/2-.2,D/2+.4],H,.4,mud);wall([W/2+.2,-D/2-.4],[W/2+.2,D/2+.4],.62,.4,mud);wall([-W/2,D/2+.2],[W/2,D/2+.2],.3,.4,mud)
  box([.0,H/2,-D/2+.012],[W,H,.025],white);box([-W/2+.012,H/2,0],[.025,H,D],white)
  // The store behind a thin wall with a crawl hole
  wall([1.55,-D/2],[1.55,D/2],1.5,.16,white,[[1.5,2.15,0,.75]])
  for(const [x,z,r] of [[2.1,-1.6,.34],[2.8,-1.6,.34]]){box([x,.42,z],[r*2,.84,r*2],white);box([x,.845,z],[r*1.6,.02,r*1.6],['#c89d4c','fur'])}
  h.basket([2.1,0,-.55],.24,.34,wicker,['#c89d4c','leather']);h.basket([2.75,0,-.5],.2,.28,wicker,leaf);h.sack([2.8,0,.35],.9);h.pot([2.15,0,.6],[[0,.1],[.1,.18],[.24,.2],[.34,.15],[.33,.12]],['#6a4d3b','paint'])
  // Platforms, whitened again and again, with mats of reed; the dead lie below them
  for(const [x,z,l,w] of [[-.15,-1.45,2.6,1.25],[-2.55,-1.35,1.3,1.4]]){pad([x,.14,z],[l,.28,w],white,[],.05);h.rug([x,.28,z],[l*.72,w*.74],reed,['#8a7444','cloth'])}
  for(const x of [-1.5,1.2])box([x,H/2,-D/2+.09],[.2,H,.16],red)
  // Heads of wild cattle in plaster with real horns
  const bull=(x,y,z,t)=>at([x,y,z],[0,t,0],()=>{tube([[0,.02,0],[.14,0,0],[.3,-.1,0]],[[.13,.12],[.11,.1],[.06,.05]],white,{n:14});for(const s of [-1,1])tube([[.06,.07,.1*s],[.08,.13,.32*s],[.16,.3,.44*s],[.24,.42,.38*s]],[.045,.04,.026,.006],['#5b4a38','leather'],{n:9});for(const s of [-1,1])ball([.17,.03,.085*s],.02,red,{n:8})})
  bull(-1.5,1.5,-D/2+.18,turnTo.front);bull(1.2,1.5,-D/2+.18,turnTo.front)
  // Painting in red: rows of lozenges, hands
  for(let i=0;i<9;i++)for(let j=0;j<3;j++)box([-1.15+i*.25,1.15+j*.25,-D/2+.03],[.13,.13,.012],j%2?['#3a2a22','paint']:red,[0,0,PI/4])
  for(let i=0;i<5;i++)at([-W/2+.03,1.45,-1.5+i*.34],[0,PI/2,0],()=>{pad([0,0,0],[.09,.1,.012],red,[],.005);for(let f=0;f<4;f++)box([-.034+f*.023,.085,0],[.015,.09,.012],red);box([.06,.02,0],[.05,.018,.012],red,[0,0,.5])})
  // Oven and hearth below the opening for the smoke
  turned([[0,.5],[.2,.5],[.42,.4],[.55,.22],[.6,0]],white,{centre:[-2.45,0,1.15],turn:[0,0,PI/2],n:30});box([-1.99,.16,1.15],[.12,.26,.34],['#2b1d16','paint']);box([-1.95,.05,1.15],[.16,.05,.28],['#f0702a','shade'])
  pad([-1.05,.05,1.2],[.9,.1,.8],white,[],.04);h.fire([-1.05,.1,1.2],.8)
  // Ladder to the roof, whose beams are shown over the back
  for(const s of [-1,1])bar([-2.05,0,.35+s*.2],[-2.75,3.3,.35+s*.2],.04,wood,.035,9);for(let i=1;i<9;i++)bar([-2.05-.7*i/9,3.3*i/9,.1],[-2.05-.7*i/9,3.3*i/9,.6],.025,wood,.025,8)
  for(let i=0;i<8;i++){const x=-W/2+.35+i*.83;bar([x,H+.06,-D/2-.4],[x,H+.06,-D/2+1.1+(i%2)*.14],.07,dark,.065,9)}
  box([0,H+.17,-D/2+.1],[W+.8,.07,1.05],reed);box([0,H+.28,-D/2+.02],[W+.8,.17,.84],mud)
  // Food: wheat ground on a stone, a joint of mutton, baskets
  pad([-.1,.06,.75],[.36,.12,.5],stone,[],.05);ball([-.1,.15,.72],[.06,.045,.14],['#6d6860','paint'],{n:12});h.bowl([.35,0,.9],.12,wood,['#e2cf9c','leather']);h.bowl([.5,0,.45],.11,['#6a4d3b','paint'],['#b98a4a','leather']);h.basket([.95,0,1.45],.18,.2,wicker,['#6b2a22','leather'])
  h.hanging([.75,2.5,-1.3],leaf,7);h.hanging([.3,2.5,-1.3],['#8d5a3a','cloth'],5)
  const skin='#b57f5d',hair='#21170f',bast={skin,hair,coat:['#b9a071','cloth'],skirt:.5,sleeves:'bare',belt:'brown'}
  person([-.62,0,.75],turnTo.right,{...bast,pose:'ground',hold:'work',loose:.28,skirt:.3})
  person([-.35,.28,-1.25],turnTo.front,{...bast,pose:'ground',hold:'rest',beard:true,coat:['#7d5a3c','fur'],skirt:.45})
  person([-1.05,0,-.2],turnTo.front+.35,{...bast,hold:'give',size:.64,coat:['#a88a5e','cloth'],fringe:true})
  person([1.05,0,.1],PI*1.1,{...bast,coat:['#8a6a48','cloth'],hold:'work',loose:.3,skirt:.35,fringe:true})
},bare)
