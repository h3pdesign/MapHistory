// The hull and the rooms of the Texas in metres, measured on her Booklet of General Plans of 1944 (archive.org, bb35bogp1944v2, 1:192): outboard and inboard
// profile, all decks and bridges, and on the 22 cross-sections of the older edition (bb35bogp1944v4). n is the frame, four feet apart, counted from the bow;
// x starts at the after perpendicular, 6 feet aft of frame 140, where the stern ends. Everything above the hull is traced in profile.js.
import {area,box,line,many,part,ring,span} from '../../resolution/pen.js'
import {lineAt} from '../bismarck/plan.js'
import {steelDraw} from '../steel/draw.js'
import {furnish} from '../steel/liner.js'
import {DIM,GUN,PALE,bar,man} from '../steel/parts.js'
import {deckAt,onHull,place as X,profile} from './profile.js'
import {rooms} from './rooms.js'

const N=n=>1.83+1.2192*(140-n),water=8.69,L=174.65,both=f=>[1,-1].map(f)
/** Heights above the keel: inner bottom, second and first platform, third deck, superstructure deck, signal, navigating and flag bridge. */
const T=1.02,P=4.35,F=6.6,D=9.7,O=18.05,SB=19.97,NB=26.54,FB=28.85
/** The second deck rises towards the bow. */
const second=n=>lineAt([[0,14.7],[20,14.3],[43,14],[48,13.55],[74,13.15],[78,13],[90,12.45],[104,12.4],[140,12.3]],n),S=12.4
const stern=[[.55,deckAt(0)],[0,9.6],[.02,8.6],[.3,7.4],[1.5,6],[3.6,5.6],[6.7,5.35],[8.1,5.25],[8.3,2.25],[16,2.25],[18.1,0]],stem=[[164.4,0],[166.8,.4],[170.7,.8],[173.6,1.1],[174.2,1.47],[174.55,2.05],[174.65,2.65],[174.2,3.9],[172.95,6.87],[172.25,8.7],[171.96,12.6],[172,14.6],[172.4,deckAt(172.4)]]
/** Half breadths by frame at these heights, the last one at the main deck. Amidships the bulge ends as a ledge at 12 m. */
const Z=[.4,.8,1.2,2,3.2,4.4,6,7.2,water,10,11.2,12,12.15,13.4],table=[
  [140,[,,,,,,.1,.35,.75,.9,1,1],1.1],[137,[,,,,,,.3,1.1,2.5,3.1,3.4,3.5],3.7],[134,[,,,,.5,.8,1.6,2.9,4.4,5.1,5.4,5.5],5.8],[132,[,,,.3,.99,1.66,2.83,4.12,5.63,6.38,6.64,6.8],7.1],[128,[,.5,.75,1.3,2.4,3.2,4.4,5.4,6.5,7.1,7.4,7.7],9.1],
  [124,[2.21,2.9,3.41,4.14,4.96,5.55,6.24,6.71,7.33,7.79,8.08,8.4],9.7],[117,[2.4,3.3,3.95,5.3,7.72,9.8,11.06,11.6,11.87,11.88,11.71,11.55],11.9],[112,[3.9,5.3,6.4,8.4,10.78,12.13,13.06,13.35,13.29,13.06,12.9,12.68],12.8],[108,[6.2,7.9,9.1,10.78,12.19,13.01,13.52,13.6,13.45,13.25,13.08,12.97],13.4],[104,[7.8,9.5,10.6,12,13.1,13.94,14.54,14.65,14.39,14.12,13.85,13.68],13.9],
  [96,[10.8,12.2,13,14.2,15.2,15.7,16.04,15.87,15.44,15.05,14.72,14.5,14.3],14.2],[91,[12.6,13.7,14.4,15.4,16,16.16,16.16,16,15.75,15.42,15.14,14.95,14.3],14.2],[86,[13.4,14.6,15.3,15.95,16.16,16.16,16.16,16,15.75,15.51,15.28,15.11,14.3],14.15],[79,[13.3,14.5,15.2,15.85,16.16,16.16,16.13,15.98,15.64,15.38,15.11,14.94,14.3],13.9],
  [77.9,[13.3,14.5,15.2,15.85,16.16,16.16,16.1,15.95,15.6,15.3,15,14.8,14.8,14.2],13.85],[71,[13.21,14.49,15.11,15.73,16,16,16,15.91,15.41,14.96,14.54,14.4,14.4,14.1],13.8],[64.5,[13.2,14.4,15.05,15.7,15.95,15.95,15.95,15.85,15.4,14.95,14.55,14.4,14.4,14.1],13.85],[63.2,[13.15,14.35,15,15.65,15.9,15.9,15.9,15.8,15.35,14.95,14.55,14.4,14.4,14.2],15.9],[56,[12.7,14,14.6,15.2,15.5,15.5,15.5,15.4,15,14.7,14.4,14.25,14.25,14.1],15.9],
  [53.5,[12.4,13.75,14.4,15,15.25,15.25,15.25,15.1,14.8,14.5,14.25,14.1,14.1,13.9],14.3],[50,[11.88,13.34,14.05,14.7,14.98,14.98,14.98,14.83,14.55,14.34,14.14,14.01,14,13.75],14],[45,[9.58,11.02,11.88,12.88,13.79,14.18,14.21,14.05,13.74,13.48,13.23,12.91],12.2],[40,[7,8.81,10.36,11.77,12.77,13.28,13.52,13.54,13.46,13.3,13.18,12.97],12],[35,[5.66,7.61,8.81,10.36,11.37,11.75,11.95,11.99,11.99,11.93,11.88,11.84],11.85],[29,[4.71,6.26,7.17,8.28,9.23,9.65,9.65,9.67,9.85,10.1,10.33,10.4],10.7],
  [24,[4.2,5.31,6.04,6.97,7.59,7.81,7.77,7.68,7.76,8.01,8.28,8.42],9.1],[21,[3.43,4.47,5.13,5.91,6.44,6.55,6.53,6.57,6.78,7.06,7.37,7.55],8.85],[17,[2.7,3.27,3.83,4.45,4.82,4.89,4.76,4.95,5.3,5.55,5.75,5.95],7],[12,[1.62,2.06,2.35,2.68,2.94,3.05,3.05,2.99,3,3.14,3.54,3.8],6.6],[7,[,1.48,1.7,1.86,1.99,2.01,1.95,1.88,1.86,1.93,2.12,2.4],5.2],[2,[,,.7,.95,1.05,1.06,.98,.92,.8,.72,.7,.72],1.9],[.5,[,,.5,.72,.7,.5,.3,.2,.1,.08,.1,.12],.4]]
const low=x=>Math.max(0,lineAt([...stern.slice(2),...stem.slice(0,7)],x)),cuts=[...table.map(([n,list,edge])=>{
  const x=N(n),foot=low(x),p=[];list.forEach((y,i)=>{if(y!=null&&Z[i]>foot+.1)p.push([Z[i],y])});return [x,[[foot,foot<.3?p[0][1]*.8:Math.min(.12,p[0][1]*.8)],...p,[deckAt(x),edge]]]}),[L,[[1.5,.02],[4,.05],[deckAt(L),.02]]]].sort((a,b)=>a[0]-b[0])
const rim=cuts.map(([x,p])=>[x,p.at(-1)[1]]),f=x=>1-x/L,at=list=>list.map(([n,y])=>[N(n),y]).sort((a,b)=>a[0]-b[0]),px=list=>list.map(([x,y])=>[X(x),y]),foot=deckAt(0)
/** Outline of the hull at one height between two frames. */
const outline=(z,a,b)=>[N(a),...cuts.map(q=>q[0]).filter(x=>x>N(a)&&x<N(b)),N(b)].map(x=>[x,lineAt(cuts.map(([q,p])=>[q,lineAt(p,z)]),x)])
const form=(z,z2,edge,id,how)=>[z-water,z2-z,edge.map(([x,h])=>[f(x),h]),how,id]
/* Outlines from above, by frame. */
const superDeck=at([[78.4,3],[75.8,5.9],[65.2,5.9],[65.1,14.2],[63.8,15.8],[62.8,16.1],[57.6,16.1],[53.2,13.1],[50.7,13.2],[47.8,12.1],[45.4,12.1],[44.6,10.8],[43.6,10],[41.8,6.6],[42.3,1]]),aerie=at([[65,13.6],[63.2,15.7],[56,15.7],[53.4,14],[50,13.8],[47.6,13.4],[45.6,11.9],[44.1,11.8],[41,5],[42.3,1]])
const cabins=at([[54.2,7.6],[52.1,7.6],[44.6,2.7]]),signal=at([[57.4,10.3],[56,10.3],[55.8,5],[54.6,10.2],[53,11],[51,11],[49.4,9.6],[49,6.4],[46.6,4.6],[43.8,.7]]),tower=at([[48,3.3],[46.4,3.3],[45,2.1],[44.5,1]])
const navBridge=at([[58.2,1.5],[57.8,7.3],[56.2,7.3],[55.2,3.9],[51.8,3.9],[51.6,5.3],[48.6,5.3],[47.4,4.4],[44.6,.5]]),flagBridge=at([[56.8,4.8],[54.6,4.7],[53.4,2.6],[52.2,4.6],[50.2,4.7],[48.7,3.4],[45.2,.4]]),house=at([[69.7,6],[56.1,6],[56,4.5],[54.2,4.5],[54.1,9],[51.1,9],[51,8],[44,8]])
const up=(n,z)=>z-water-(deckAt(N(n))-foot),turret=(n,z,dir)=>[f(N(n)),0,up(n,z),dir,'t14'],pair=(type,n,y,z,dir)=>both(s=>[f(N(n)),s*y,up(n,z??deckAt(N(n))),dir,type])
const tops=[[34.7,37.1],[37.1,39.6],[39.6,41.8]]
const model={L,B:32.33,deck:[[0,foot-water]],sheer:[0,.05,.1,.2,.3,.4,.5,.6,.7,.8,.9,1].map(q=>[q,deckAt(L*(1-q))-foot]),lines:rim.map(([x,y])=>[f(x),y,y]).reverse(),
  guns:[turret(28.3,17.45,0),turret(38.4,20.3,0),turret(86.7,16.65,180),turret(107.5,19.1,180),turret(118,16.1,180),...pair('c51',62.8,14.6,null,180),...pair('c51',55.9,14.6,null,0),...pair('c51',50.3,12.4,null,0),...pair('aa3',107.5,8.7,null,180),...pair('aa3',100,10,null,180),...[[59.2,14.7],[53.7,11.7],[48.9,10.6]].flatMap(([n,y])=>pair('aa3',n,y,O,0)),
    ...pair('quad',134,2.9,16.4,180),...pair('quad',76.3,10,17,180),...pair('quad',63,14,O+.6,180),...pair('quad',43.8,7.5,O+.6,0),...pair('quad',52,7.8,SB+.6,0),...[[129,3.8,180],[126,6.1,180],[122.6,6.1,180],[120.6,8.7,180],[118,9.7,180],[96,11.6,180],[93,11,180],[90,10.5,0],[87,11.3,180],[84,11.3,0],[38,9.1,0],[35.3,7.5,0]].flatMap(([n,y,d])=>pair('mg',n,y,null,d)),...pair('mg',102.8,3.3,27,180),...pair('mg',98.2,3.3,27,0)],
  funnels:[[f(N(65)),4.1,4.1,30.3-water]],masts:[[f(X(9225)),41.7,'t'],[f(X(16000)),46.8,'t']],
  forms:[form(15.3,O-.1,house,'house'),form(15.6,O-.1,aerie,'casemates'),form(O-.1,O,superDeck,'superDeck','slab'),form(15.2,O-.1,at([[78,4.8],[69.8,5.9]]),'house'),
    form(O,20.4,at([[73.7,2.4],[67.8,2.1]]),'house'),form(O,SB-.1,at([[59,3.1],[56.5,3.1]]),'cabins'),form(O,SB-.1,cabins,'cabins'),form(SB-.1,SB,signal,'signalBridge','slab'),form(SB,22.3,at([[57,2.6],[49.7,2.6]]),'signalBridge'),form(16,22.3,tower,'conning'),form(22.3,24.9,tower,'conning'),form(22.3,25.2,at([[55.2,2.6],[50.6,2.6]]),'plot'),
    form(NB-.1,NB,navBridge,'bridge','slab'),form(NB,28.7,at([[55.3,1.8],[52.7,2.9],[50.4,2.9],[50.2,2.4],[47.4,2.4],[46,.6]]),'bridge'),form(FB-.1,FB,flagBridge,'flagBridge','slab'),form(FB,31,at([[54.9,2.1],[52,2.1],[50.2,1.9],[48.6,.5]]),'flagBridge'),form(31,31.1,at([[54.6,3],[53.5,3.2],[49,2.9],[47.4,2.2],[46.7,.8]]),'platforms','slab'),
    form(30,38,at([[53.5,.8],[50.5,.8]]),'masts'),...tops.map(([a,b],i)=>form(a,b,px([[15790+i*25,1.6],[15900,2.9],[16290,2.9],[16410-i*25,1.6]]),i>1?'directors':'tops')),
    form(23.2,26.4,at([[75,1.7],[74.4,2.6],[71.4,2.6],[70.8,1.7]]),'aftTower'),form(26.4,28.8,at([[75,1.5],[74.4,2.5],[71.4,2.5],[70.8,1.5]]),'aftTower'),
    form(21.9,22,at([[103.2,5.6],[98.4,6]]),'platforms','slab'),form(24.4,24.5,at([[102.4,1.4],[101.4,3.4],[98.3,2.6],[97,.6]]),'platforms','slab'),form(26.9,27,at([[103.7,.8],[102.6,4.4],[99.2,4.7],[97.2,2.2]]),'platforms','slab'),form(29.2,29.3,at([[102.4,.8],[101.4,2],[98.6,1.9],[97,.6]]),'platforms','slab'),form(29.5,32.4,at([[100.9,1.3],[98.7,1.3]]),'directors'),form(34.1,34.2,at([[98.4,1.2],[95.3,.6]]),'platforms','slab'),form(20.6,21,[[X(9150),.7],[X(12200),.7]],'catapult','slab')],
  finders:[],balls:[],lamps:both(s=>[f(N(100)),s*5.6,14.5]),drums:both(s=>[f(N(65.7)),s*10,15.3-water,22.6-water,.6,.6]).concat(both(s=>[f(N(65.7)),s*10,22.6-water,25-water,.95,.95])),
  struts:[[[f(N(100.8)),0,15-water],[f(N(100.8)),0,31-water],.42],...both(s=>[[f(N(97.3)),s*5.5,15-water],[f(N(99.6)),s*.9,27-water],.36]),[[f(N(51.6)),0,O-water],[f(N(51.6)),0,34.7-water],.45],...both(s=>[[f(N(57)),s*5,O-water],[f(N(52.8)),s*.9,34.7-water],.4])],
  craft:both(s=>[f(N(72)),s*4.5,O+.4-water,7.9]),aircraft:[['kingfisher',f(X(10700)),-.9,20.2-water,170]]}

/* ---- from the lists of rooms to the sections ---- */
const fill={cabins:'cabin',officers:'cabin',captain:'cabin',admiral:'cabin',sick:'cabin',prison:'cabin',crew:'bunk',mess:'dining',galley:'galley',stores:'shelves',cold:'shelves',uptake:'uptake',shops:'bench',gas:'gas',oil:'oil',water:'water',void:'void',boiler:'boiler',engine:'recip',generator:'generator',magazine:'magazine',shellRoom:'shellRoom',handing:'magazine',chain:'chain',windlass:'winch',blower:'winch',pumps:'pumps',steering:'steering',radio:'radio',control:'plot',plot:'plot',conning:'plot',switches:'plot',offices:'office'}
const of=v=>typeof v==='function'?v:()=>v,place=(list,z,z2)=>list.map(([id,a,b,y,y2,name])=>[id,N(a),N(b),of(z)((a+b)/2)+.05,of(z2)((a+b)/2)-.1,fill[id]||'room',y,y2,name]),tall=r=>['boiler','engine'].includes(r[0])
const third=n=>n>122?7.3:D,first=n=>n<50?7:F,platform=n=>n>123.5?5.4:P,half=n=>n>100?9.8:11.95,main=n=>deckAt(N(n))
// Boilers and engines stand on both sides of the middle: the lengthwise section shows those to port, without any breadth of their own there.
const behind=place(rooms.first.filter(r=>tall(r)&&r[3]>0),T,D).map(([id,a,b,z,z2,f,,,name])=>[id,a,b,z,z2,f,0,0,name])
const holds=[...behind,...place(rooms.first.filter(tall),T,D),...place(rooms.hold,n=>n>122?2.4:T,n=>n>122?4.3:P),...place(rooms.platform,platform,n=>n>123.5?7.3:first(n)),...place(rooms.first.filter(r=>!tall(r)),first,D),...place(rooms.third,third,n=>n>122?9.8:n<49?11.95:second(n)),...place(rooms.half,half,second),...place(rooms.second,second,main)]
const topHolds=[...place(rooms.main,main,n=>Math.min(O,main(n)+2.6)),...place(rooms.super,O,SB),...place(rooms.signal,SB,22.4),...place(rooms.nav,NB,28.8),...place(rooms.flag,FB,31.1)]
const thin={w:.3},IRON='#aab4b8',crank=(x,z)=>[box(x-.75,z-.85,x-.45,z+.35,IRON,thin),box(x+.45,z-.85,x+.75,z+.35,IRON,thin)]
/** The piston engines: cylinders of 0.99, 1.60 and twice 2.11 m, stroke 1.22 m, on frames over the shaft. */
const cylinders=[[49.4,2.1],[52.7,2.1],[56,1.6],[58.9,1]],AXIS=3.15
const inRoom={...Object.fromEntries(['cabin','bunk','dining','galley','shelves','uptake','winch'].map(k=>[k,furnish[k]])),
  bench:(a,b,z)=>span(a+.5,b-1.6,2.6).map(q=>[box(q,z+.8,q+1.6,z+.92,'#b98d5d',thin),many([[[q+.2,z],[q+.2,z+.8]],[[q+1.4,z],[q+1.4,z+.8]]],{w:.4}),ring(q+.9,z+1.15,.2,{f:PALE,w:.25})])}
const recip={side:()=>[box(47.6,T+.1,60.4,2.2,IRON,{w:.4}),bar([45.8,AXIS],[60.6,AXIS],.42,DIM),cylinders.map(([x,w])=>[both(s=>area([[x+s*.4,6.2],[x+s*.85,6.2],[x+s*1.45,2.2],[x+s*.85,2.2]],IRON,{w:.4})),crank(x,AXIS),box(x-.12,AXIS+.3,x+.12,6.2,DIM,thin),box(x-w/2-.15,6.2,x+w/2+.15,8.2,PALE,{w:.6}),box(x-w/2-.25,8.2,x+w/2+.25,8.4,DIM,thin),many([[[x-w/2,6.9],[x+w/2,6.9]],[[x-w/2,7.5],[x+w/2,7.5]]],{w:.2,c:DIM})]),many([[[47.6,5],[60.4,5]],[[47.6,5.9],[60.4,5.9]],...span(48,60.4,1.4).map(x=>[[x,5],[x,5.9]])],{w:.25,c:DIM}),man(57.4,5),man(61.8,T+.1),man(51,5)],
  across:(a,b)=>{const y=(a+b)/2;return [box(y-2,T+.1,y+2,2.2,IRON,{w:.4}),both(q=>area([[y+q*.5,6.2],[y+q,6.2],[y+q*1.8,2.2],[y+q*1.1,2.2]],IRON,{w:.4})),ring(y,AXIS,.75,{f:PALE,w:.4}),ring(y,AXIS,.24,{f:DIM,w:.4}),line([[y+.35,AXIS+.5],[y,6]],{w:.9,c:DIM}),box(y-1.2,6.2,y+1.2,8.3,PALE,{w:.6}),man(y+(y>0?-2.8:2.8),T+.1)]}}
const deckLine=(a,b,z,w)=>['decks',(typeof z==='function'?[a,...[104,90,78,74,48,43,20].filter(n=>n<a&&n>b),b]:[a,b]).map(n=>[N(n),of(z)(n)]),w]
const pit=(gun,name,top,n)=>({gun,name,r:4.65,wall:.32,stalk:2.1,floors:[top,main(n),second(n),D],foot:first(n)+.05,shells:[D],charges:[first(n)+.05]})
/** Walls in the side, from inside: the wall of the boiler and engine rooms, the old side of the ship and the tanks between them. */
const inmost=[[122,3.3],[116,5.2],[110,8.4],[104,9.8],[99,10.6],[94,11.2],[84,11.9],[51,11.9],[47,10.9],[41,9.9],[37,8.4],[31,6.5],[24,4.9]],shell=x=>lineAt(cuts.map(([q,p])=>[q,lineAt(p,P)]),x),wall=k=>({at:P,lean:0,to:D,list:at(inmost).map(([x,y])=>[x,y+(shell(x)-y)*k])})
const belt=[N(122),N(24)],old=x=>Math.min(14.45,lineAt(cuts.map(([q,p])=>[q,lineAt(p,12.15)]),x)+.25)
// The uptakes to the funnel, from the inboard profile (sheet 4)
const duct=(...p)=>p.map(([a,b])=>[(14000+a*3.235-18680)/129.9+N(38.4),(4695-b*3.235)/131])
export const ship={model,profile,name:'USS Texas',ownStaffs:true,water,base:water,height:58,at:N(67),gunTypes:{t14:[10.3,9,2.6,2,9.8,.3,140],c51:[2.2,1.8,1.9,1,4.9,.12],aa3:[1.6,1.5,1.7,1,3,.09],quad:[2.4,2.6,1.8,4,2,.06],mg:[.8,.5,1.5,1,1.5,.035]},ids:{t14:'turret',c51:'second',aa3:'flak',quad:'quads',mg:'light'},
  turrets:{t14:[[[0,[[3.7,2.85],[2.2,3.7],[0,4.1],[-2.1,3.8],[-6.1,2.85],[-6.6,1.3]]],[2.6,[[1.9,2.85],[-6.1,2.85],[-6.6,1.3]]]],,1.15]},
  colours:{hull:'#5f6f7e',house:'#7c8c98',deck:'#6d7c86',roof:'#6d7c86',funnel:'#7c8c98'},bottom:'#7d3f38',stern,stem,cuts,asPlanned:true,abreast:1,furnish:{...inRoom,recip:recip.side},across:{...inRoom,recip:recip.across},fills:{bunk:'#efe9d6',dining:'#f3ead0',galley:'#f0d9c4',shelves:'#e9e2cd',uptake:'#ecd9cf',winch:'#dfe3e4',bench:'#e6dfcf',gas:'#f3dccb',water:'#dbe9ee',pumps:'#d8e0e4',recip:'#dde4e7'},
  tank:[N(122),N(8),T],holds,topHolds,bulkheadTop:S,platforms:[deckLine(141,1,second),deckLine(139.5,122,9.8),deckLine(137,122,7.3),deckLine(122,5,D),deckLine(48.8,1.5,11.95),deckLine(122,104,F),deckLine(89,50,F),deckLine(50,5,7),deckLine(137,123.5,5.4),deckLine(123.5,104,P),deckLine(89,77.6,P),deckLine(51,5,P)],
  bulkheads:[139,131,122,116,110,104,89,84,77.5,69,60.6,52,47,41,37,31,24,18,14,9,5].map(n=>N(n)),sections:[[N(141),N(104),'D'],[N(104),N(77.5),'C'],[N(77.5),N(52),'B'],[N(52),N(1),'A']],place:x=>`Frame ${Math.round(140-(x-1.83)/1.2192)}`,where:x=>{const n=Math.round(140-(x-1.83)/1.2192);return [`Frame ${n}`,`Spant ${n}`]},
  walls:[wall(0),wall(.5)],wallFill:['oil','void'],torpedoWall:0,
  plates:[['belt',...belt,7.25,D,305,old,old],['upperBelt',...belt,D,S,254,old,old]],
  deckPlates:[['armourDeck',belt[0],N(78),S+.04,114],['armourDeck',N(78),N(47),13.3,114],['armourDeck',N(47),belt[1],14.1,114]],endPlates:[],thick:{turret:'356',barbette:'127-305',torpedo:''},boxes:[['conning',N(48),N(44.5),22.3,24.9,305],['conning',N(46.4),N(45),D,22.2,305]],
  pits:[pit(0,'1',17.45,28.3),pit(1,'2',20.3,38.4),pit(2,'3',16.65,86.7),pit(3,'4',19.1,107.5),pit(4,'5',16.1,118)],show:1,shell:{r:.178,l:1.26,kinds:[[1.26,'#5d6b52']],charge:[[.62,.18],[1.24,.18]]},
  uptakes:[duct([73,700],[258,700],[262,742],[420,820],[447,893],[447,935],[548,1048],[460,1048],[352,935],[352,893],[340,850],[240,812],[212,820],[218,893],[214,935],[130,1048],[22,1048],[118,935],[118,893],[105,820],[90,812],[-5,850],[-17,893],[-17,935],[-100,1048],[-200,1048],[-112,935],[-112,893],[-85,820],[69,742])],
  shafts:[[[7.6,3.05],[N(104),AXIS]]],screws:[{x:7.47,y:3.7,z:3.05,r:2.835,blades:3,shaft:16,rise:.2}],skegs:[],
  rudders:[{x:1.4,x2:9.9,y:0,z:.1,z2:5.55,side:[[1.4,5],[1.9,5.55],[4.5,5.1],[7.2,4.9],[7.6,2.2],[9.9,2.1],[9.9,.15],[1.9,.1],[1.45,.6]]}],keels:[N(100),N(46),1.75],
  onSide:onHull,aerials:[[[X(8960),26.9],[X(15680),39.7]],[[X(12500),33.9],[X(13730),31]],[[X(12800),34.4],[X(13730),31.2]],[[X(16460),43],[X(16700),32]]],rails:[[.8,N(78)],[N(44),N(0)]],man:N(21),
  capstans:[[N(19.4),1.2,N(4)],[N(128.7),0]],hatches:[[N(34.2),3.9],[N(110.2),6.2],[N(122.6),3.4],[N(90.3),5.6],[N(16),0]],breakwaters:[],
  tones:{handing:'#cfd8dc',steering:'#cfd8dc',switches:'#dbe2cf',gyro:'#dbe2cf',cold:'#d7e6ea',pumps:'#cfd8dc',generator:'#b9c9a8',windlass:'#cfd8dc',blower:'#dfe3e4',chain:'#cbbfae',stores:'#e4ddc8',uptake:'#e9d6cc',hatch:'#e9d6cc',conning:'#b9c1c6',control:'#c9d6dd',plot:'#c9d6dd',admiral:'#ecd3b4',captain:'#ecd3b4',officers:'#efe3c3',sick:'#f2dcd8',galley:'#f0d9c4',service:'#dfe8ea',offices:'#dbe2cf',mess:'#f3ead0',shops:'#e2dccb',shaft:'#e6e3da',passage:'#eceeec',gas:'#e7bf9f',water:'#cfe0e6',music:'#e3d3ad',prison:'#cfc7c0',lift:'#d9d4c4',trim:'#f4f2ea',engine:'#a9bcc6',casemates:'#e3dcc8',flags:'#e3d3ad',bridge:'#c9d6dd',flagBridge:'#c9d6dd'},
  levels:[[{name:'Flag bridge',id:'flagBridge',z:FB,edge:flagBridge,rooms:strip('flag')}],[{name:'Navigating bridge',id:'bridge',z:NB,edge:navBridge,rooms:strip('nav')}],[{name:'Signal bridge',id:'signalBridge',z:SB,edge:signal,rooms:strip('signal')}],[{name:'Superstructure deck',id:'superDeck',z:O,edge:superDeck,rooms:strip('super')}],
    [{name:'Main deck',id:'decks',hull:true,z:15.1,rooms:strip('main'),more:()=>part('casemates',both(s=>line(aerie.map(([x,y])=>[x,s*y]),{w:.9})))}],[{name:'Second deck',id:'decks',hull:true,z:13.3,rooms:strip('second')}],
    [{name:'Berth deck',id:'decks',z:9.8,edge:outline(9.8,140,122),rooms:strip('half').filter(r=>r[1]<60)},{name:'Half deck',id:'decks',z:11.95,edge:outline(11.95,49,.5),rooms:strip('half').filter(r=>r[1]>60)}],
    ...[['Third deck',D,'third'],['First platform',6.7,'first'],['Second platform',P+.6,'platform'],['Hold',2.6,'hold']].map(([name,z,key])=>[{name,id:'decks',hull:true,z,rooms:key==='platform'||key==='hold'?[...strip(key),...strip('first').filter(tall)]:strip(key),...key==='hold'&&{from:N(135)}}])]}
function strip(key){return rooms[key].map(([id,a,b,y,y2,name])=>[id,N(a),N(b),y,y2,name])}
/** Seen from above: the after control tower on its legs and the boat cranes. */
ship.over=()=>[part('crane',both(s=>[ring(N(65.7),s*10,1,{f:PALE,w:.6}),bar([N(65.7),s*10],[X(16250),s*9.4],.6,GUN)]))]
export const {draw,hull,kit}=steelDraw(ship)
