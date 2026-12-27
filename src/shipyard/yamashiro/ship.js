// The hull and the rooms of the Yamashiro in metres, measured on plans in the U.S. National Archives (archive.org, ijnbb04bogp19xx): profile, 16 cross-sections,
// bridges and eight decks. x counts from the stern, z from the keel, starboard is negative. Everything above the hull is traced in profile.js.
import {area,box,line,part,ring,span} from '../../resolution/pen.js'
import {lineAt} from '../bismarck/plan.js'
import {steelDraw} from '../steel/draw.js'
import {furnish} from '../steel/liner.js'
import {DIM,PALE,bar} from '../steel/parts.js'
import {onHull,profile} from './profile.js'
import {rooms} from './rooms.js'

const water=8.75,L=205.13,step=47.3,both=f=>[1,-1].map(f)
/** Heights above the keel: inner bottom, boiler room ceiling, main, upper and flying deck, shelter deck. The lower decks change along the ship. */
const T=1.18,M=11.06,U=13.5,O=15.84,S=18.15
const middle=x=>x<21?lineAt([[0,7.25],[4,7.6],[12,8.5],[21,8.74]],x):x<50?8.74:x<160.6?9.58:8.92,lower=x=>x<42.4?5.93:x>150?7.12:6.95,platform=x=>x<28.4?5.1:x<41.5?3.7:x<49.3?4.34:x>150?4.15:4.7,under=x=>x>150?1.95:2.15
const stern=[[.23,13.75],[0,11.09],[0,8.68],[.14,7.24],[.67,5.79],[1.39,5.15],[2.1,5.04],[6.9,4.83],[12.8,4.69],[14.85,3.76],[15.6,2.81],[18.6,2.72],[20.2,1.88],[20.9,1.01],[21.3,0]],stem=[[193.05,0],[195.8,.5],[197.4,.9],[200.9,1.6],[201.6,2],[202.3,3],[202.5,4.1],[202.5,11.1],[202.66,12.8],[203,14.4],[203.6,15.6],[204.6,16.6],[205.12,17.02]]
/** Edge of the flying deck, and the wall below it on the upper deck: between them stand the casemates. */
const rim=[[47.31,6.07],[53.2,9.37],[62.54,9.77],[65.78,11.56],[71.88,11.86],[73.38,12.68],[74.8,13.7],[92.87,13.78],[107.82,13.6],[119.1,13.48],[129.56,13.2],[140.8,12.2],[141.9,10.8],[144.63,10.36],[151.49,9.99],[153.85,8.35],[164.69,7.87],[178.46,7.42],[187.67,5.8],[196.64,3.59],[203.87,1.47],[L,.02]]
const wall0=[[44.9,4.54],[53.05,9.37],[64.52,9.86],[67.65,11.68],[73.9,12.05],[74.8,13.6],[98.74,13.66],[106.69,13.6],[125.29,13.36],[133.17,12.96],[140.6,12.1],[141.9,10.7],[143.49,10.38],[149.47,10.02],[152.66,8.34],[164,7.85]]
const upperEdge=[[.49,1.55],[7.88,5.21],[14.61,7.52],[21.68,9.4],[32.54,11.4],[41.77,12.7],[53.45,13.4],[77.42,14.1],[110.36,14.1],[123.94,13.75],[140.78,12.6],[153,11.1],[163.39,9.6],[173.17,7.88]]
const sheerAt=x=>x>step?lineAt([[0,0],[155,0],[174.7,.16],[196,.76],[L,1.18]],x):lineAt([[0,.25],[40,0],[50,0]],x),deckAt=x=>(x>step?O:U)+sheerAt(x)
/** Cross-sections: place, then [height, half breadth] from the keel up to the upper deck. */
const table=[
  [.3,[[7,.1],[9,.3],[11,.5]]],[1.45,[[5.2,.12],[6,.7],[7.2,1.1],[9,1.15],[11,1.2]]],[6.9,[[4.9,.15],[5.6,1.6],[7,3.2],[9.2,3.85],[11.2,4.2]]],[10.6,[[4.8,.15],[5.15,1.9],[6,3.4],[7.4,4.7],[9.2,5.46],[11.2,5.7]]],[16,[[2.8,.25],[4,1.9],[5.4,4],[7.1,6.4],[9.2,7.2],[11.2,7.6]]],
  [21.5,[[0,.3],[1.3,.56],[2.55,1.33],[3.8,2.7],[4.5,4.2],[5.9,6.5],[7.5,8.06],[9.2,8.83],[11.2,9.13]]],[32.24,[[0,.3],[.25,.6],[1.5,2.1],[2.55,4.4],[3.8,7],[5.36,9],[7.4,10.3],[9.2,10.9],[11.2,11.07]]],[48.15,[[0,.8],[.66,2.96],[1.6,6],[2.8,8.6],[4.3,10.7],[5.9,12],[7.5,12.75],[9.2,13],[11.2,13.2]]],
  [54.31,[[0,1.2],[.25,2.9],[.9,6],[2.04,9.5],[3.3,11.8],[5.1,13.1],[7.1,13.5],[10.2,13.7]]],[68.84,[[0,2.6],[.2,4.2],[.87,8.3],[1.94,11.1],[3.6,13.2],[5.36,13.8],[7.4,14.2],[9.95,14.3]]],[74.86,[[0,6],[.17,10.1],[.87,12.15],[2.5,13.6],[4.8,14.32],[7.15,14.32],[11.2,14.2]]],[89.58,[[0,9.8],[.5,12.1],[1.9,13.7],[4.5,14.32],[7.15,14.32],[11,14.2]]],[106.58,[[0,9.5],[.5,12.1],[2.2,13.8],[4.8,14.32],[7.15,14.32],[11,14.15]]],
  [124.89,[[0,8.3],[.5,10.9],[1.9,12.6],[4.2,13.5],[7.4,13.6],[11,13.7]]],[134.72,[[0,5.4],[.27,8.7],[1,10.8],[2.78,12.4],[4.84,13.1],[6.8,13.25],[7.5,13.1],[11,13]]],[141.95,[[0,3],[.1,4.8],[.5,7.5],[1.7,9.7],[3.5,11.1],[5.3,11.8],[7.5,12.1],[11,12.35]]],[159.06,[[0,.3],[.27,2.2],[.93,4.1],[2.26,6.2],[4.5,7.9],[7.7,9.1],[11.2,9.8]]],[167.59,[[0,.3],[.4,2.55],[2.16,5.2],[4.5,6.6],[7.4,7.25],[11.2,7.95]]],
  [178.3,[[0,.3],[.1,1.1],[1.13,2.75],[4.2,4.6],[7.3,5.45],[11.2,6.1],[13.6,7.05]]],[187.6,[[0,.25],[1.18,1.3],[4.1,2.45],[7.3,2.95],[11.2,3.6],[13.7,4.6]]],[195.87,[[.6,.12],[1.5,.7],[3,1.01],[4.2,1.18],[7.1,1.4],[8.9,1.71],[11,2.1],[13.8,2.75]]],[201.5,[[2,.05],[4,.25],[9,.35],[11.2,.5],[14,1.15]]],[L,[[1.5,.02],[4,.03]]]]
const low=x=>Math.max(0,lineAt([...stern.slice(2),...stem.slice(0,7)],x)),below=x=>{const i=Math.max(1,table.findIndex(q=>q[0]>=x)),[a,p]=table[i-1],[b,q]=table[i],k=(x-a)/(b-a);return [...new Set([...p,...q].map(r=>r[0]))].sort((a,b)=>a-b).map(z=>[z,lineAt(p,z)*(1-k)+lineAt(q,z)*k])}
const cuts=[...new Set([...table.map(q=>q[0]),step-.02,step+.01,62.6,65.8,73.4,141.9,144.6,151.5,153.9,164.7])].sort((a,b)=>a-b).map(x=>{
  const p=(table.find(q=>q[0]===x)?.[1]||below(x)).filter(q=>q[0]>=low(x)-.05),edge=lineAt(rim,x)
  if(x===L)return [x,[...p,[deckAt(x),.02]]]
  if(x<step)return [x,[...p,[deckAt(x),lineAt(upperEdge,x)]]]
  return [x,x<172?[...p,[U,lineAt(upperEdge,x)],[U+.03,Math.min(edge,lineAt(wall0,x))],[deckAt(x),edge]]:[...p,[deckAt(x),edge]]]})
const deckRim=cuts.map(([x,p])=>[x,p.at(-1)[1]]),f=x=>1-x/L,up=(x,z)=>z-water-sheerAt(x)
const form=(z,z2,edge,id,how)=>[z-water,z2-z,[...edge].sort((a,b)=>a[0]-b[0]).map(([x,h])=>[f(x),h]),how,id]
/* Outlines of the bridges from above, sheet 4: pixels of the sheet, counted from the mast. */
const fore=(mast,...l)=>l.map(([x,y])=>[126.75+(x-mast)*.02932,y*.02932]),aft=(mast,...l)=>l.map(([x,y])=>[58.36+(x-mast)*.02932,y*.02932])
const shelter=fore(5940,[5700,190],[5965,305],[6240,305],[6490,160]),towerBridge=fore(5137,[4910,60],[5015,155],[5088,205],[5170,205],[5320,115],[5433,5]),chart=fore(4470,[4300,123],[4420,123],[4470,80],[4540,43]),compass=fore(4042,[3878,123],[3995,123],[3998,95],[4090,43],[4160,43],[4185,2]),lights=fore(3747,[3557,165],[3580,170],[3640,170],[3765,85])
const aftShelter=aft(1005,[770,40],[830,48],[1050,165],[1060,165]),aftUpper=aft(1350,[1178,45],[1300,118],[1350,118]),aftLights=aft(1657,[1490,48],[1607,118],[1657,118]),aftCompass=aft(2012,[1805,2],[1850,60],[1888,85],[1905,83],[1990,25]),funnelDeck=[[85.4,9.4],[92.8,9.3]].map(([x,y])=>[x,y]),gunDeck=[[83.6,2.8],[85.3,2.8],[85.4,5.5],[92.8,5.5]]
const tower=span(0,12,1).map(i=>{const a=Math.PI*(1-i/12);return [132.18+3*Math.cos(a),Math.max(.05,3*Math.sin(a))]})
/** Middle of each turret, height of its floor, the way it points. */
const turrets=[[156.4,17.3,0],[143,20.4,0],[107,17.2,180],[74.9,18.9,180],[46,17.95,180],[32.4,14.7,180]],guns=[[65.88,10.4,-1],[74.92,12.44,-1],[87.15,12.49,-1],[101.81,12.44,-1],[115.38,12.36,1],[128.69,11.87,1],[142.13,10.92,1],[151.3,8.77,1]]
const pair=(type,x,y,z,dir)=>both(s=>[f(x),s*y,up(x,z),dir,type])
const model={L,B:28.65,deck:[[0,O-water],[f(step),U-water]],sheer:[0,.02,.044,.1,.148,.2,.244,f(step+.01),f(step-.01),.805,1].map(q=>[q,sheerAt(L*(1-q))]),lines:deckRim.map(([x,y])=>[f(x),y,y]).reverse(),
  guns:[...turrets.map(([x,z,dir])=>[f(x),0,up(x,z),dir,'t14']),...guns.flatMap(([x,y,s])=>pair('c6',x,y,U,s>0?0:180)),...pair('aa3',126.6,5.04,21.16,0),...pair('aa3',90.3,4.16,18.35,0)],
  funnels:[[f(87.9),5.2,4,31.36-water],[f(118.2),5.2,4,32.4-water]],masts:[[f(126.75),52-water,'t'],[f(58.36),55-water,'t']],
  forms:[form(O-.1,O,[...rim.filter(p=>p[0]<152),[152.7,9.3]],'upperDeck','slab'),form(O,18.2,aftShelter.map(([x,y])=>[x,y*.8]),'house'),form(18.2,18.3,aftShelter,'platforms','slab'),form(18.3,20.4,aftUpper.map(([x,y])=>[x,y*.7]),'aftBridge'),form(20.45,20.55,aftUpper,'platforms','slab'),form(20.55,22.6,aftLights.map(([x,y])=>[x,y*.6]),'aftBridge'),form(22.65,22.75,aftLights,'platforms','slab'),form(25.85,25.95,aftCompass,'platforms','slab'),form(29.5,29.6,[[56.1,.8],[59.6,.8]],'platforms','slab'),form(32.5,32.6,[[55.8,1],[60.4,1]],'platforms','slab'),
    form(O,18.2,[[85.3,5.4],[92.7,5.4]],'house'),form(O,18.2,[[85.5,9.3],[91.6,9.3]],'house'),form(18.2,18.3,gunDeck,'platforms','slab'),form(18.25,18.35,funnelDeck,'platforms','slab'),form(20.95,21.05,[[87.3,4.16],[92.7,4.16]],'platforms','slab'),
    form(O,18.05,shelter.map(([x,y])=>[x,Math.max(1,y-1.6)]),'house'),form(18.05,18.15,shelter,'platforms','slab'),form(S,21,fore(5940,[5815,130],[5958,200],[6050,200]),'cabins'),form(S,21,tower,'conning'),form(21.05,21.15,towerBridge,'platforms','slab'),form(21.15,24.3,tower.map(([x,y])=>[x,y*.92]),'conning'),
    form(21.15,23.2,fore(5137,[4978,52],[5085,52]),'bridge'),form(23.2,23.3,chart,'platforms','slab'),form(26.8,26.9,compass,'platforms','slab'),form(26.9,29.2,compass.map(([x,y])=>[x,Math.max(.05,y-.3)]),'compass'),form(29.6,29.7,lights,'platforms','slab')],
  finders:[[f(131.7),25-water,1,2.6,0,.5],[f(54.8),26.4-water,1.6,3.3,0,.5]],balls:[],lamps:[[122.15,3.96,30.6],[126.2,1.67,30.6],[89.04,3.37,22],[57.04,2.5,23.8]].flatMap(([x,y,z])=>both(s=>[f(x),s*y,z-water])),drums:[],
  struts:[[[f(126.75),0,O-water],[f(126.75),0,38-water],.6],...both(s=>[[f(120.6),s*4.8,O-water],[f(125.1),s*.9,33-water],.42]),[[f(58.36),0,O-water],[f(58.36),0,38-water],.45]],
  craft:[],aircraft:[]}

/* ---- from the lists of rooms to the sections ---- */
const fill={cabins:'cabin',officers:'cabin',captain:'cabin',admiral:'cabin',sick:'cabin',prison:'cabin',crew:'bunk',mess:'dining',galley:'galley',stores:'shelves',cold:'shelves',uptake:'uptake',shops:'bench',coal:'coal',oil:'oil',water:'water',void:'void',boiler:'boiler',turbine:'turbine',generator:'generator',magazine:'magazine',shellRoom:'shellRoom',chain:'chain',hoisting:'winch',blower:'winch',pumps:'pumps',hydraulic:'pumps',steering:'steering',radio:'radio',control:'plot',switches:'plot',offices:'office'}
const of=v=>typeof v==='function'?v:()=>v,place=(list,z,z2)=>list.map(([id,a,b,y,y2,name])=>[id,a,b,of(z)((a+b)/2)+.05,of(z2)((a+b)/2)-.1,fill[id]||'room',y,y2,name]).filter(r=>r[4]-r[3]>.5)
// Boilers, engines and the bunkers beside them fill the whole height: they are taken from the lowest sheet only.
const tall=r=>['boiler','turbine'].includes(r[0])||r[0]==='coal'&&r[2]>79&&r[1]<133,rest=key=>rooms[key].filter(r=>!tall(r)&&!(r[0]==='torpedoRoom'))
const holds=[...place(rooms.hold.filter(r=>tall(r)&&r[0]!=='turbine'),T,middle),...place(rooms.hold.filter(r=>r[0]==='turbine'),T,middle),...place(rest('hold'),x=>x<28.4?1:T,x=>x<28.4?4.9:x<41.5?3.7:x<49.3?4.34:under(x)),...place(rest('under'),under,platform),...place(rooms.under.filter(r=>r[0]==='torpedoRoom'),under,x=>x>150?5:platform(x)),
  ...place(rest('platform'),platform,x=>x<28.4?middle(x):lower(x)),...place(rest('lower'),lower,middle),...place(rest('middle'),middle,M),...place(rooms.main,M,U),...place(rooms.upper,U,O)]
const topHolds=place(rooms.flying,O+.05,18.05)
const thin={w:.3},inRoom={...Object.fromEntries(['cabin','bunk','dining','galley','shelves','uptake','winch'].map(k=>[k,furnish[k]])),
  bench:(a,b,z)=>span(a+.5,b-1.6,2.6).map(q=>[box(q,z+.8,q+1.6,z+.92,'#b98d5d',thin),ring(q+.9,z+1.15,.2,{f:PALE,w:.25})])}
const deckLine=(a,b,z,w)=>['decks',(typeof z==='function'?[a,...span(Math.ceil(a),Math.floor(b),1),b]:[a,b]).map(x=>[x,of(z)(x)]),w]
const pit=(gun,name,floors,shells,foot)=>({gun,name,r:4.6,wall:.305,stalk:2.1,floors,foot,shells:[shells],charges:[foot]})
/** Wall in the side, from the plan of the platform deck: outside it lie empty cells, inside it the bunkers. */
const inmost=[[28.63,7.89],[37.17,9.71],[44.41,10.72],[49.32,10.89],[62.88,12.04],[72.54,12.35],[85.95,12.52],[102.87,12.43],[121.27,11.93],[132.15,11.11],[138.22,11.06],[144.33,10.27],[150.45,9.26],[155.38,8.56],[160.31,7.55]]
/** Six torpedo tubes under water: place, inner and outer end. */
const tubes=[[77.9,5.6,12.8],[77.9,-5.6,-12.8],[135.3,3.3,11.1],[136.5,-3.4,-11.8],[163.9,-2,6.5],[166.6,2.9,-5.3]]
const belt=[28.4,160.6],fr=x=>Math.round(lineAt([[1.39,292],[10.6,282],[21.51,270],[32.24,256],[48.15,230],[54.31,220],[68.84,196],[74.86,186],[89.58,162],[106.58,134],[124.89,104],[134.72,88],[141.95,76],[159.06,48],[167.59,38],[180.37,24],[185.76,18],[194.87,8],[202.55,0]],x))
// The uptakes of the boiler rooms to the two funnels, from the profile (sheet 1)
const q2=(...p)=>p.map(([x,y])=>[50.22+x*.02895,(1240-y)*.02895]),q3=(...p)=>p.map(([x,y])=>[101.8+x*.02895,(1277-y)*.02895])
export const ship={model,profile,name:'Yamashiro',ownStaffs:true,water,base:water,height:58,at:89,guns,gunTypes:{t14:[10.4,9.2,2.55,2,8.89,.3,140],c6:[2.6,2.4,1.9,1,4.5,.13],aa3:[1.6,1.5,1.7,1,2.4,.08]},ids:{t14:'turret',c6:'second',aa3:'flak'},
  turrets:{t14:[[[0,[[3.04,2.2],[0,3.9],[-6.2,3.4],[-7.4,1.5]]],[2.5,[[2.2,1.8],[-6.2,3],[-7.3,1.4]]]],,1.13],c6:[[[0,[[.9,.7],[-.9,.7]]],[.8,[[.7,.95],[-.7,.95]]],[1.7,[[.6,.9],[-.8,.9]]]]]},
  colours:{hull:'#6d777d',house:'#8b969b',deck:'#d3b483',roof:'#87939a',funnel:'#8b969b',slab:'#cdb089'},bottom:'#7d3f38',stern,stem,cuts,asPlanned:true,abreast:4,furnish:inRoom,across:inRoom,fills:{bunk:'#efe9d6',dining:'#f3ead0',galley:'#f0d9c4',shelves:'#e9e2cd',uptake:'#ecd9cf',winch:'#dfe3e4',bench:'#e6dfcf',water:'#dbe9ee',pumps:'#d8e0e4',coal:'#b9b2a8'},
  tall:40,tank:[41.5,183.9,T],holds,topHolds,bulkheadTop:M,platforms:[deckLine(1,202.3,M),deckLine(.4,202.3,middle),deckLine(28.4,79.5,lower),deckLine(103,110,lower),deckLine(132.4,202.4,lower),deckLine(2,79.5,platform),deckLine(103,110,platform),deckLine(132.4,195.9,platform),deckLine(72.5,79.5,under),deckLine(103,110,under),deckLine(132.4,183.9,under),['decks',[[step,U],[202.8,U]]]],
  bulkheads:[7,16.1,21.5,28.4,37.1,42.4,49.2,57.8,71.8,79.8,90.8,102.6,110.3,121.2,132.3,138.3,150.5,160.4,168.5,174.8,183.9,189.5,195.9],sections:[[1,49.2,'D'],[49.2,79.8,'C'],[79.8,132.3,'B'],[132.3,202,'A']],place:x=>`Frame ${fr(x)}`,where:x=>[`Frame ${fr(x)}`,`Spant ${fr(x)}`],
  walls:[{at:4,lean:0,to:9.5,list:inmost}],wallFill:['void'],torpedoWall:0,
  plates:[['belt',belt[0],50,7.2,M,305,,,,102],['belt',50,152,8.1,10.4,305],['belt',152,belt[1],7.1,M,305,,,,102],['lowBelt',50,152,6.95,8.1,305,,,,102],['upperBelt',50,152,10.4,U,203],['casemates',50,152,U+.05,O-.05,152],['endBelt',7,belt[0],7,10.1,102],['endBelt',belt[1],196,7.1,M,102]],
  deckPlates:[['armourDeck',belt[0],50,8.76,50,[4,7.2,.35]],['armourDeck',50,132.3,9.6,50],['armourDeck',132.3,belt[1],9.6,50,[3.4,7.1,.35]],['armourDeck',8,belt[0],8.3,76,[1.8,6.9,.15]],['armourDeck',belt[1],196,7.14,50],['weatherDeck',50,152,O-.02,35]],endPlates:[['endBulkhead',belt[0],7,M,203],['endBulkhead',belt[1],7.1,M,203]],thick:{turret:'114-305',barbette:'203-305',torpedo:''},boxes:[['conning',129.4,135.2,21.15,24.3,350]],
  pits:[pit(0,'1',[17.3,O,U,M,9.58],7.12,4.2),pit(1,'2',[20.4,O,U,M,9.58],6.95,4.75),pit(2,'3',[17.2,O,U,M,9.58],6.95,2.2),pit(3,'4',[18.9,O,U,M,9.58],6.95,2.2),pit(4,'5',[17.95,U,M,9.58],6.95,4.4),pit(5,'6',[14.7,M,8.74],5.93,3.75)],show:1,shell:{r:.178,l:1.525,kinds:[[1.525,'#5d6b52']],charge:[[.5,.17],[1,.17]]},
  uptakes:[q2([1210,608],[1390,608],[1470,860],[1677,1012],[1515,1012],[1300,870],[1297,1012],[1125,1012],[1180,860]),q3([478,730],[655,730],[755,870],[937,1048],[787,1048],[600,890],[560,1048],[415,1048],[440,870])],
  shafts:[[[18.2,2.25],[57.8,3.75]]],screws:[{x:18.1,y:3.12,z:2.25,r:1.7,blades:3,shaft:15,rise:.55},{x:22.8,y:7.11,z:2.6,r:1.7,blades:3,shaft:16,rise:.6}],skegs:[],
  rudders:both(s=>({x:5.97,x2:12.98,y:s*1.45,z:.38,z2:4.8,side:[[6.9,4.78],[6.1,4.05],[5.96,2.9],[6.6,1.45],[8.2,.58],[10.5,.38],[12.1,.87],[12.97,2.3],[13.1,3.76],[12.8,4.63]]})),keels:[62,140,1.2],
  onSide:onHull,aerials:[[[58.36,53],[126.75,50]],[[56,41],[1.5,18]],[[126.75,41],[203.4,20]]],rails:[[1,28],[50.6,69],[80,102],[111,137],[161,204]],man:176,
  capstans:[[175.6,1.6,199],[182,0]],hatches:[[166,2.8],[172,0],[190,0],[14,2],[8.2,0],[24,3.6],[19,5.2],[69,8]],breakwaters:[],
  tones:{steering:'#cfd8dc',switches:'#dbe2cf',cold:'#d7e6ea',pumps:'#cfd8dc',hydraulic:'#cfd8dc',generator:'#b9c9a8',hoisting:'#cfd8dc',blower:'#dfe3e4',chain:'#cbbfae',stores:'#e4ddc8',uptake:'#e9d6cc',conning:'#b9c1c6',control:'#c9d6dd',admiral:'#ecd3b4',captain:'#ecd3b4',officers:'#efe3c3',sick:'#f2dcd8',galley:'#f0d9c4',service:'#dfe8ea',offices:'#dbe2cf',mess:'#f3ead0',shops:'#e2dccb',shaft:'#e6e3da',passage:'#eceeec',water:'#cfe0e6',music:'#e3d3ad',prison:'#cfc7c0',lift:'#d9d4c4',trim:'#f4f2ea',torpedoRoom:'#b9c9d2',torpedoStore:'#d3cbb6',bridge:'#c9d6dd',compass:'#c9d6dd',platforms:'#eceeec',second:'#c3ccd0'},
  levels:[[level('Searchlight platform','platforms',29.7,lights)],[level('Compass bridge','compass',26.9,compass,[['compass',122.4,125.3,-3.2,3.2,'Chart table'],['compass',125.4,130.6,-1.2,1.2,'Compass']]),level('After compass bridge','platforms',25.95,aftCompass,[],10)],[level('Conning tower bridge','platforms',21.15,towerBridge,[['bridge',122.1,125.2,-1.5,1.5,'Chart house'],['bridge',127.5,128.6,-2.2,2.2,'Signal station'],['conning',129.4,135.1,-2,2,'Conning tower']]),level('After bridge','platforms',22.75,aftLights,[],10)],
    [level('Shelter deck','platforms',S,shelter,[['admiral',130.6,134.6,.1,2.4,'Admiral’s resting cabin'],['captain',130.6,134.6,-2.4,-.1,'Captain’s resting cabin'],['officers',127.3,130,1.8,6,'Staff officers’ resting cabin'],['officers',127.3,130,-6,-1.8,'Navigating officer’s resting cabin'],['radio',123.1,126.7,-3.6,3.6,'Wireless office']]),level('After shelter deck','platforms',18.3,aftShelter,[['bridge',53.2,55.4,-1.9,1.9,'Chart house']],10)],
    [{name:'Flying deck',id:'upperDeck',z:O,edge:rim,rooms:rooms.flying}],
    ...[['Upper deck',U-.02,'upper'],['Main deck',M,'main'],['Middle deck',9.6,'middle'],['Lower deck',7,'lower'],['Platform deck',6.7,'platform'],['Lower platform',3.4,'under'],['Hold',2.6,'hold']].map(([name,z,key])=>[{name,id:'decks',hull:true,z,rooms:rooms[key],...key==='under'&&{from:26,more:()=>part('torpedoTube',tubes.map(([x,y,y2])=>bar([x,y],[x,y2],.8,DIM,thin)))},...key==='hold'&&{from:17}}])]}
function level(name,id,z,edge,list=[]){return {name,id,z,edge:[...edge].sort((a,b)=>a[0]-b[0]),rooms:list,bare:true}}
/** Seen from above: the strip of the upper deck beside the casemates and the stern of the flying deck. */
ship.flat=({half})=>[part('planks',both(s=>area([...span(45,172,1).map(x=>[x,s*half(x,U)]),...span(45,172,1).reverse().map(x=>[x,s*Math.min(half(x,U),lineAt(rim,x))])],'#d3b483',{w:.6}))),part('casemates',both(s=>line(wall0.map(([x,y])=>[x,s*y]),{w:.8,c:DIM})))]
export const {draw,hull,kit}=steelDraw(ship)
