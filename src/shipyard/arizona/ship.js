// The hull and the rooms of the Arizona in metres, measured on her Booklet of General Plans of June 1941 (archive.org, bb39bogp1941, 1:192): outboard and
// inboard profile, eight decks and the platforms of the masts. n is the frame, four feet apart, counted from the forward perpendicular; x starts at the
// after one, where the stern ends. Everything above the hull is traced in profile.js.
import {area,box,line,many,part,ring,span} from '../../resolution/pen.js'
import {lineAt} from '../bismarck/plan.js'
import {steelDraw} from '../steel/draw.js'
import {furnish} from '../steel/liner.js'
import {DIM,GUN,PALE,bar} from '../steel/parts.js'
import {onHull,profile,sheetX} from './profile.js'
import {rooms} from './rooms.js'

const N=n=>182.88-1.2192*n,water=8.79,L=185.32,step=N(87.8),both=f=>[1,-1].map(f)
/** Heights of the decks above the keel: inner bottom, second and first platform, third, second, main, upper and superstructure deck. */
const T=1.02,P=3.92,F=6.4,D=9.1,S=11.58,M=14.15,U=16.5,O=19.05
const stern=[[.75,M],[0,9.6],[.15,8.6],[1.2,7],[2.9,6.4],[8.3,6.35],[14.9,4.6],[18.2,3.7],[22.2,1.9],[26.7,0]],stem=[[172,0],[178,.25],[182.3,.55],[184.2,1.2],[185.05,2.1],[185.32,3],[185.15,3.9],[184.5,5.5],[182.95,8.79],[182.3,10.6],[182.25,12.3],[182.6,14.3],[183.6,U]]
/** Half breadths by frame at 2.2 m, at the platforms, the third deck, the upper edge of the bulge, the hull above it, the main and the upper deck. */
const Z=[2.2,P,F,D,11.3,11.45,M,U],table=[
  [149.3,[,,,.3,.6,.6,.95]],[147,[,,,1.9,2.3,2.3,2.4]],[144,[,,.3,3.6,4.15,4.15,4.4]],[140,[,,2.1,5.6,6.15,6.15,6.6]],[136,[,.2,4,7.4,7.85,7.85,8.25]],[133.4,[,2.2,5.2,8.7,9,9,9.35]],[132,[,3.6,8,11.2,10.8,9.6,9.85]],[128,[1.6,6.5,12.3,12.85,11.6,11.1,11.25]],[124,[5.5,9,12.7,13.5,12.6,12,12.1]],[120,[9.3,11.65,13.3,14,13.4,12.5,12.6]],
  [114,[12.5,13.8,14.4,14.6,14.1,13.3,13.5]],[108,[14.4,15,15.5,15.6,15,13.9,14.1]],[102,[15.3,15.65,16,15.8,15.4,14.05,14.15]],[90,[16,16.05,16.19,16,15.6,14.1,14.25]],[87.81,[16,16.05,16.19,16,15.6,14.1,14.25]],[87.79,[16,16.05,16.19,16,15.6,14.1,14.25,14.25]],[77.6,[16.05,16.1,16.19,16.1,15.6,14.1,14.25,14.25]],[77,[16.05,16.1,16.19,16.1,15.6,14.1,14.25,15]],[64.4,[16,16.05,16.19,16.05,15.55,14.1,14.25,15]],[64,[16,16.05,16.15,16,15.5,14.1,14.2,14.6]],
  [54,[15.6,15.75,16.05,15.8,15.25,14,14.1,14.6]],[48,[15,15.3,15.5,15.3,14.8,13.8,13.9,14.4]],[44,[14.4,14.7,14.95,14.9,14.4,13.4,13.55,14]],[40,[13.5,13.85,14.15,14.1,13.6,13,13.1,13.1]],[36,[12.3,12.7,13.05,13.2,12.95,12.3,12.45,12.45]],[32,[10.9,11.35,11.85,12,11.85,11.5,11.7,11.6]],[30.5,[10.3,10.8,11.3,11.4,11.4,11.1,11.3,9.9]],[28,[9.3,9.9,10.45,10.6,10.6,10.5,10.8,9.75]],[24,[7.7,8.3,8.9,9,9.2,9.2,9.8,9.5]],
  [20,[6.1,6.6,7.1,7.2,7.4,7.4,8.55,8.7]],[16,[4.8,4.95,5.2,5.15,5.4,5.45,7.2,7.6]],[12,[3.85,3.6,3.7,3.4,3.7,3.75,5.5,6.3]],[9,[3.15,2.7,2.7,2.3,2.5,2.55,4,5.8]],[6,[2.3,2.1,1.85,1.3,1.4,1.45,2.6,5.3]],[4,[1.7,1.75,1.35,.85,.8,.85,1.7,4.6]],[2,[1.15,1.35,.75,.4,.4,.45,.9,3.5]],[.2,[.75,.8,.4,.1,.1,.1,.3,2]],[-.55,[.5,.6,.25,.05,.05,.05,.05,.3]]]
const cuts=[...table.map(([n,list])=>{const x=N(n),low=Math.max(0,lineAt([...stern.slice(1),...stem.slice(0,6)],x)),p=[];list.forEach((y,i)=>{if(y!=null&&Z[i]>low+.1)p.push([Z[i],y])});const [,w]=p[0];return [x,p[0][0]<3&&low<1.2?[[low,w*.56],[low+(2.2-low)*.14,w*.76],[low+(2.2-low)*.45,w*.91],...p]:[[low,.12],...p]]}),[185.32,[[1.5,.02],[4,.05],[U,.02]]]]
const rim=cuts.map(([x,p])=>[x,p.at(-1)[1]])
const f=x=>1-x/L,level=x=>x>step?U:M,at=list=>list.map(([n,y])=>[N(n),y]).sort((a,b)=>a[0]-b[0]),X=sheetX
const form=(z,z2,edge,id,how)=>[z-water,z2-z,edge.map(([x,h])=>[f(x),h]),how,id]
/** Outlines from above, by frame: the casemates, the deck over them, bridges and platforms of the masts. */
const casemates=at([[87.6,5.9],[87.5,9.9],[83.3,9.9],[82.5,11.4],[81.8,11.95],[77.4,11.95],[76.8,13.3],[75.8,14.2],[67.2,14.3],[66.8,13.4],[66.1,11.9],[60.1,11.9],[59.3,11.2],[58.7,9.95],[55.5,9.95],[54,8.6],[52.4,6.9],[50.5,6.8],[50,5.6],[48,4.2]])
const superDeck=at([[93.9,1.6],[90.75,1.6],[90.7,3.65],[87.9,3.65],[87.8,4.6],[89,7],[88.9,8],[88,9.9],[83.5,9.95],[81.5,11.95],[77.5,12],[75.8,13.9],[66.2,13.95],[64.4,12],[58.8,11.95],[57,9.9],[54.6,9.8],[53,8.3],[51,8],[49.9,6.5],[47.3,3.8]]),flagBridge=at([[67.7,9.6],[67.4,8.5],[65.7,7.05],[62.6,7],[59.95,5],[59.9,5.7],[58.7,5.7],[58.65,4.95],[56.7,4.9],[53,3],[52.5,1.4]])
const tower=at([[56.4,3.3],[53.6,3.3],[52.7,2]]),between=(p,q,w)=>[[X(p),w],[X(q),w]]
const turret=(n,z,dir)=>[f(N(n)),0,z-water,dir,'t14'],pair=(type,n,y,z,dir)=>both(s=>[f(N(n)),s*y,z-water,dir,type]),TOP=[38.8,41.1,43.4,45.2]
const model={L,B:32.38,deck:[[0,U-water],[f(step),M-water]],sheer:[[0,0],[1,0]],lines:rim.map(([x,y])=>[f(x),y,y]).reverse(),
  guns:[turret(34.43,17.35,0),turret(45.8,20.8,0),turret(106,18.95,180),turret(117.4,15.55,180),...pair('c51',50.1,6.3,U,0),...pair('c51',57.5,10.9,U,0),...pair('c51',65.7,12.2,U,0),...pair('c51',74.1,12.1,U,180),...pair('c51',82.2,10.4,U,180),...[[56.4,7.4],[63.4,9.2]].flatMap(([n,y])=>pair('aa25',n,y,O,0)),...[[71.5,11.1],[79.4,9.35]].flatMap(([n,y])=>pair('aa25',n,y,O,180)),...pair('mg',60.8,2.35,36.6,0),...pair('mg',71.8,4.1,27.3,180),...pair('mg',92.3,1.5,46.3,0),...pair('mg',94.6,1.5,46.3,180)],
  funnels:[[f(97),5.9,5.3,31.9-water]],masts:[[f(X(5345)),44.2,'t'],[f(X(7665)),42.2,'t']],
  forms:[form(U,O-.1,casemates,'casemates'),form(M,O-.1,at([[93.8,1.6],[90.9,1.6],[90.8,3.6],[87.7,3.6]]),'house'),form(O-.1,O,superDeck,'superDeck','slab'),
    form(O,22.75,at([[66.6,2.8],[63.9,2.8]]),'house'),form(O,22.75,at([[62.7,1.9],[60.1,1.9]]),'house'),form(O,22.75,at([[58.7,5.7],[56.5,5.7]]),'house'),form(U,22.75,tower,'conning'),form(22.75,22.85,flagBridge,'flagBridge','slab'),form(22.85,25.3,at([[56.5,1.5],[55.6,3.2],[54.6,3.45],[53.2,3.2],[52.4,1.9],[52.1,.5]]),'conning'),
    form(22.85,25.25,at([[64.2,2.6],[60,2.6],[58.6,1.9],[58,.6]]),'flagBridge'),form(25.25,25.35,at([[66.9,2.2],[66.6,4.7],[62.5,4.7],[60.6,3.4],[56.7,3.3],[55.3,1.2]]),'cabins','slab'),form(25.35,27.7,at([[64.2,2.55],[60.4,2.55],[59.4,2.4],[58.1,1.2],[57.6,.4]]),'cabins'),form(27.7,27.8,at([[65.7,4.57],[62.5,4.57],[60.7,3.4],[59,3.4],[55.8,1.2]]),'bridge','slab'),form(27.8,30.1,at([[64,2.55],[60,2.5],[56.8,.4]]),'bridge'),
    form(30.1,30.2,at([[65.6,2.2],[64.6,3.4],[60.6,3.4],[58.5,1.9],[58,1.5],[56.6,1.9],[55.1,.8]]),'platforms','slab'),form(34.3,34.4,at([[64.9,1.8],[64,1.8],[61.6,.5]]),'platforms','slab'),form(36.5,36.6,at([[64,1.9],[61.7,1.9],[61.6,3.2],[60,3.2],[59.6,1.9]]),'platforms','slab'),
    form(TOP[0],TOP[1],[[X(7680),1.6],[X(7730),3.65],[X(7915),3.65],[X(7965),1.6]],'tops'),form(TOP[1],TOP[2],[[X(7680),1.4],[X(7730),2.75],[X(7915),2.75],[X(7965),1.4]],'tops'),form(TOP[2],TOP[3],[[X(7720),.8],[X(7770),1.7],[X(7875),1.7],[X(7925),.8]],'directors'),
    form(24.15,24.25,at([[73.5,1.8],[73.1,4.3],[69.3,4.3],[68.7,1.8]]),'funnelDecks','slab'),form(27.2,27.3,at([[73.5,3.5],[73,5],[69.3,5],[68.8,3.5],[68,1.5]]),'funnelDecks','slab'),
    form(27.6,27.7,at([[98.1,.3],[97.1,1.35],[90,3.8],[89,3.4]]),'platforms','slab'),form(31.8,31.9,at([[95.5,4.1],[94.3,5.5],[93.2,4.3],[92.4,3.6],[90,4.6],[88.7,3.2]]),'platforms','slab'),form(34.3,34.4,at([[94.3,.5],[92,1.8],[91.6,1.8]]),'platforms','slab'),
    form(TOP[0],TOP[1],[[X(5295),1.6],[X(5345),3.65],[X(5540),3.65],[X(5590),1.6]],'tops'),form(TOP[1],TOP[2],[[X(5295),1.4],[X(5345),2.75],[X(5540),2.75],[X(5590),1.4]],'tops'),form(TOP[2],TOP[3],[[X(5335),.8],[X(5390),1.7],[X(5495),1.7],[X(5550),.8]],'directors'),form(46.2,46.3,[[X(5345),.3],[X(5480),2.6],[X(5580),2.6],[X(5715),.3]],'platforms','slab'),form(15.4,15.5,[[X(1625),.8],[X(2930),.8]],'catapult','slab'),form(23.1,23.2,[[X(4000),.8],[X(5350),.8]],'catapult','slab')],
  finders:[[f(N(56.6)),31.1-water,1.9,3.05,0,1.15],[f(N(97.2)),28.2-water,1,2.05,0,.55]],balls:[],lamps:[[94.3,4.1],[89.9,3.2]].flatMap(([n,y])=>both(s=>[f(N(n)),s*y,33-water])),
  drums:[[88.6,7.55,O,24.3,.55,.55],[88.6,7.55,24.3,26.2,.9,.9],[88.6,7.55,26.2,31,.4,.4]].map(([n,...p])=>[f(N(n)),p[0],p[1]-water,p[2]-water,p[3],p[4]]),
  struts:[[[f(N(94.3)),0,M-water],[f(N(94.3)),0,38.8-water],.42],[[f(N(88.2)),4.4,O-water],[f(X(5560)),.9,38.8-water],.36],[[f(N(62)),0,O-water],[f(N(62)),0,38.8-water],.42],[[f(N(67.9)),4.44,O-water],[f(X(7740)),.9,38.8-water],.36],[[f(N(88.6)),7.4,25.5-water],[f(N(81.5)),6.9,31-water],.25]],
  craft:[[N(81),0,20,15],[N(79.5),-4.55,20,15],[N(78),4.6,20,12],[N(87),10,19.7,9],[N(87),-10,19.7,9],[N(96.7),3.05,14.8,12],[N(96.7),-3.05,14.8,12]].map(([x,y,z,l])=>[f(x),y,z-water,l]),aircraft:[['kingfisher',f(17),0,15.6-water,180],['kingfisher',f(56),0,23.1-water,180]]}

/* ---- from the lists of rooms to the sections ---- */
const fill={cabins:'cabin',officers:'cabin',captain:'cabin',admiral:'cabin',sick:'cabin',prison:'cabin',crew:'bunk',mess:'dining',galley:'galley',stores:'shelves',cold:'shelves',uptake:'uptake',shops:'bench',gas:'gas',oil:'oil',water:'water',void:'void',boiler:'boiler',turbine:'turbine',generator:'generator',magazine:'magazine',handing:'magazine',chain:'chain',windlass:'winch',blower:'winch',pumps:'pumps',steering:'steering',radio:'radio',control:'plot',plot:'plot',conning:'plot',switches:'plot',offices:'office'}
const place=(list,z,z2)=>list.map(([id,a,b,y,y2,name])=>[id,N(a),N(b),z,z2,fill[id]||'room',y,y2,name]),tall=r=>['boiler','turbine'].includes(r[0]),abaft=r=>r[2]>87.8
const holds=[...place([...rooms.first.filter(tall)],T+.05,D-.1),...place([['turbine',98.9,85,-.5,.7,'Centre engine room']],T+.05,6.65),...place([['pumps',77.8,71.9,-.9,.9,'Pump room 3'],['pumps',71.8,65.9,-.9,.9,'Pump room 2'],['pumps',65.9,60.1,-.9,.9,'Pump room 1']],2,6.65),
  ...place(rooms.hold,T+.05,P-.1),...place(rooms.platform,P+.05,F-.1),...place(rooms.first.filter(r=>!tall(r)&&r[2]>=60&&r[1]<=103),6.75,D-.1),...place(rooms.first.filter(r=>!tall(r)&&!(r[2]>=60&&r[1]<=103)),F+.05,D-.1),...place(rooms.third,D+.05,S-.1),...place(rooms.second,S+.05,M-.1),...place(rooms.main.filter(r=>!abaft(r)),M+.05,U-.1)]
const topHolds=[...place(rooms.main.filter(abaft),M+.05,U-.05),...place(rooms.upper,U+.05,O-.1),...place(rooms.super,O+.05,22.7)]
const thin={w:.3},inRoom={...Object.fromEntries(['cabin','bunk','dining','galley','shelves','uptake','winch'].map(k=>[k,furnish[k]])),
  bench:(a,b,z)=>span(a+.5,b-1.6,2.6).map(q=>[box(q,z+.8,q+1.6,z+.92,'#b98d5d',thin),many([[[q+.2,z],[q+.2,z+.8]],[[q+1.4,z],[q+1.4,z+.8]]],{w:.4}),ring(q+.9,z+1.15,.2,{f:PALE,w:.25})])}
const deckLine=(a,b,z,w)=>['decks',[[N(a),z],[N(b),z]],w]
const pit=(gun,name,floors)=>({gun,name,r:4.92,wall:.33,stalk:2.3,floors:[...floors,S,D],foot:F+.05,shells:[S,D],charges:[F+.05]})
/** Walls in the side, from inside: the torpedo bulkhead, two of the oil tanks and the old side of the ship behind the bulge. */
const inmost=[[127,8.2],[115,8.4],[109,10.65],[103,11.1],[60,11.2],[54,11.1],[48,10.5],[43,9.7],[37,8.1],[30,6.6],[24.5,5.2]],shell=x=>lineAt(cuts.map(([q,p])=>[q,lineAt(p,P)]),x),wall=k=>({at:P,lean:0,to:D,list:at(inmost).map(([x,y])=>[x,y+(shell(x)-y)*k])})
const belt=[N(127),N(24.5)],old=x=>lineAt(cuts.map(([q,p])=>[q,lineAt(p,11.45)]),x)+.35
// The uptake to the funnel, from the inboard profile (sheet 1)
const duct=(...p)=>p.map(([a,b])=>[(7000+(a-119)*1.684-1338)/61.53,(8187-5800-(b-59)*1.6835)/62.4])
export const ship={model,profile,name:'USS Arizona',ownStaffs:true,water,base:water,height:56,at:N(68.5),gunTypes:{t14:[12,9.26,3.05,3,9.3,.3,140],c51:[2.2,1.8,2.2,1,4.9,.12],aa25:[1.8,2.2,2.4,1,2.9,.12],mg:[.8,.5,1.7,1,1.2,.03]},ids:{t14:'turret',c51:'second',aa25:'flak',mg:'light'},
  turrets:{t14:[[[0,[[5.35,2.95],[0,4.63],[-6.2,2.97],[-7.5,1.9]]],[3.05,[[3,2.9],[0,4.4],[-6.1,2.95],[-7.4,1.9]]]],[-5.8,3.85,1.4,1.7,.8,.8],1.37],
    c51:[[[0,[[.7,.6],[-.7,.6]]],[.8,[[.45,.35],[-.45,.35]]],[1.6,[[.5,.4],[-.9,.4]]]]],aa25:[[[0,[[.8,.75],[-.8,.75]]],[.35,[[.7,.7],[-.7,.7]]],[1.1,[[.5,.45],[-.6,.45]]],[1.8,[[.35,.35],[-1,.35]]]]]},
  colours:{hull:'#6f7d88',house:'#8fa0ab',deck:'#cdb48a',roof:'#8b98a2',funnel:'#8fa0ab'},bottom:'#7d3f38',stern,stem,cuts,asPlanned:true,abreast:1,furnish:inRoom,across:inRoom,fills:{bunk:'#efe9d6',dining:'#f3ead0',galley:'#f0d9c4',shelves:'#e9e2cd',uptake:'#ecd9cf',winch:'#dfe3e4',bench:'#e6dfcf',gas:'#f3dccb',water:'#dbe9ee',pumps:'#d8e0e4'},
  tank:[N(127),N(5),T],holds,topHolds,bulkheadTop:S,platforms:[deckLine(149.8,.8,S),deckLine(149,.5,D),deckLine(127,103,F),deckLine(103,60,6.7),deckLine(60,9,F),deckLine(127,103,P),deckLine(85,78,P),deckLine(60,9,P),deckLine(120,103,3.07),deckLine(54,37,3.07),['decks',[[step,M],[182.4,M]]]],
  bulkheads:[142,134.9,127,120,115,109,103,85,78,72,66,60,54,48,43,37,30,23,20,14.1,9,5].map(n=>N(n)),sections:[[N(145),N(103),'D'],[N(103),N(78),'C'],[N(78),N(60),'B'],[N(60),N(2),'A']],place:x=>`Frame ${Math.round((182.88-x)/1.2192)}`,where:x=>{const n=Math.round((182.88-x)/1.2192);return [`Frame ${n}`,`Spant ${n}`]},
  walls:[wall(0),wall(.36),wall(.66)],wallFill:['oil','oil','void'],torpedoWall:0,
  plates:[['belt',...belt,8.1,S,343,old,old],['lowBelt',...belt,6.25,8.1,343,old,old,'',203],['steeringBelt',N(142),belt[0],6.5,D,203]],
  deckPlates:[['armourDeck',...belt,S+.06,121],['splinterDeck',...belt,D+.02,38,[3.6,6.3,2.4],'low'],['aftDeck',N(142),belt[0],D+.04,63]],endPlates:[['endBulkhead',belt[0],6.25,S,330],['endBulkhead',belt[1],6.25,S,330],['endBulkhead',N(142),6.5,D,343]],thick:{turret:'127-457',barbette:'114-330',torpedo:76},boxes:[['conning',N(56.4),N(52.3),22.85,25.3,406],['conning',N(55),N(53),D,22.8,406]],
  pits:[pit(0,'1',[17.35,M]),pit(1,'2',[20.8,U,M]),pit(2,'3',[18.95,M]),pit(3,'4',[15.55])],shell:{r:.178,l:1.26,kinds:[[1.26,'#5d6b52']],charge:[[.62,.18],[1.24,.18]]},
  uptakes:[duct([197,278],[333,278],[333,350],[455,795],[480,925],[485,1015],[605,1120],[500,1120],[380,1060],[330,1050],[215,1120],[138,1120],[245,1015],[250,925],[305,840],[197,350])],
  shafts:[[[14.4,2.25],[N(103),3.2]],[[23.2,2.75],[N(103),3.45]]],screws:[{x:14.32,y:2.25,z:2.25,r:1.85,blades:3,shaft:14,rise:.29},{x:23,y:7.96,z:2.75,r:1.85,blades:3,shaft:16,rise:.33}],skegs:[[[8.2,6.4],[11.6,3.95],[14.9,4.65]]],
  rudders:[{x:2.1,x2:10.3,y:0,z:.1,z2:6.05,side:[[2.35,6.05],[6.9,5.5],[7.1,3.3],[10,3.25],[10.35,2.8],[10.3,.5],[9.8,.1],[2.4,.1],[2.1,.6],[2.1,5.6]]}],keels:[N(108),N(45),1.75],
  onSide:onHull,aerials:[[[X(5345),52.6],[X(7665),50.5]],[[X(5715),46.5],[X(7010),31.8]],[[X(5240),41],[1.2,20.5]],[[X(7680),43],[182.6,18]]],rails:[[1,step-5],[step,N(-.3)]],man:N(27),
  capstans:[[N(24.8),2.6,N(5)],[N(125),0]],hatches:[[N(42.7),5.2],[N(27.8),2.6],[N(27.8),-1.5],[N(26),4.9],[N(131),0,4.7,2.5],[N(123.5),5.3],[N(108.2),6.8],[N(125.5),2.6]],breakwaters:[],
  tones:{handing:'#cfd8dc',steering:'#cfd8dc',switches:'#dbe2cf',gyro:'#dbe2cf',cold:'#d7e6ea',pumps:'#cfd8dc',generator:'#b9c9a8',windlass:'#cfd8dc',blower:'#dfe3e4',chain:'#cbbfae',stores:'#e4ddc8',uptake:'#e9d6cc',conning:'#b9c1c6',control:'#c9d6dd',plot:'#c9d6dd',admiral:'#ecd3b4',captain:'#ecd3b4',officers:'#efe3c3',sick:'#f2dcd8',galley:'#f0d9c4',service:'#dfe8ea',offices:'#dbe2cf',mess:'#f3ead0',shops:'#e2dccb',shaft:'#e6e3da',passage:'#eceeec',gas:'#e7bf9f',water:'#cfe0e6',music:'#e3d3ad',prison:'#cfc7c0',lift:'#d9d4c4',trim:'#f4f2ea'},
  levels:[[{name:'Superstructure deck',id:'superDeck',z:O,edge:superDeck,rooms:strip('super')}],[{name:'Upper deck',id:'upperDeck',z:U,edge:[...at([[93.8,1.6],[90.95,1.6],[90.9,3.9],[87.85,3.9]]),...rim.filter(p=>p[0]>step)],rooms:strip('upper'),more:()=>part('casemates',both(s=>line(casemates.map(([x,y])=>[x,s*y]),{w:.9})))}],
    ...[['Main deck',M,'main'],['Second deck',S,'second'],['Third deck',D,'third'],['First platform',F,'first'],['Second platform',P,'platform'],['Hold',2,'hold']].map(([name,z,key])=>[{name,id:'decks',hull:true,z:key==='main'?M-.02:z,rooms:key==='platform'||key==='hold'?[...strip(key),...strip('first').filter(tall)]:strip(key),...key==='hold'&&{from:N(135)},...key==='platform'&&{from:N(136.5)}}])]}
function strip(key){return rooms[key].map(([id,a,b,y,y2,name])=>[id,N(a),N(b),y,y2,name])}
/** Seen from above: the stand of the catapult, the crane at the stern and the parts of the boat cranes that reach over the boats. */
ship.flat=()=>[part('catapult',ring(N(135.9),0,2.2,{f:DIM,w:.6}))]
ship.over=()=>[part('crane',area([[3.8,-1.1],[3.8,1.1],[16,.25],[16,-.25]],GUN,{w:.5}),many(span(4.6,14.8,1.1).map((x,i)=>[[x,(i%2?1:-1)*.8*(16.5-x)/12.6],[x+1.1,(i%2?-1:1)*.8*(15.4-x)/12.6]]),{w:.4,c:PALE}),both(s=>bar([N(88.6),s*7.55],[X(6940),s*6.6],.45,DIM)))]
export const {draw,hull,kit}=steelDraw(ship)
