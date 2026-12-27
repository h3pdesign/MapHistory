// The hull and the rooms of the Indianapolis in metres, measured on her Booklet of General Plans, corrected to January 1945 (archive.org, ca35bogp1945, 1:192):
// outboard and inboard profile, bridges, all decks. n is the frame, four feet apart, counted from the bow; x starts at the after perpendicular, frame 148.
// Everything above the hull is traced in profile.js. The plans have no cross-sections, so the bilge below the hold is worked out.
import {area,box,many,part,ring,span} from '../../resolution/pen.js'
import {lineAt} from '../bismarck/plan.js'
import {steelDraw} from '../steel/draw.js'
import {furnish} from '../steel/liner.js'
import {DIM,GUN,PALE,bar} from '../steel/parts.js'
import {deckAt,onHull,place as X,profile} from './profile.js'
import {rooms} from './rooms.js'

const N=n=>180.44-1.2192*n,water=5.93,L=185.8,both=f=>[1,-1].map(f)
/** Heights above the keel: inner bottom, second and first platform, upper deck aft, deck over the hangar, communication platform, radio room, director platform, bridges, fire control station. */
const T=1.05,P=3.95,U=13.6,H=16.6,C=16.95,R=18.4,W=20.05,SB=20.3,NB=22.9,FC=28.45
const by=list=>n=>lineAt(list,n),main=by([[0,12.3],[20,11.9],[30,11.77],[50,11.57],[60,11.35],[75,11.1],[105,11.03],[120,11.1],[130,11.3],[148,11.55]]),second=by([[0,9.8],[5,9.75],[20,9.57],[30,9.38],[50,9.13],[78,8.8],[100,8.69],[118,8.78],[130,8.96],[148,9.2]]),first=by([[0,6.7],[52,6.7],[104,6.2],[125,6.3],[148,6.65]]),platform=n=>n>129?4.35:P,upper=n=>n>70?U:deckAt(N(n))
const stern=[[.64,deckAt(0)],[.18,9.15],[0,6.6],[0,5.6],[11.9,3.8],[23.75,2.05],[24.5,1.2],[25.8,0]],stem=[[179.6,0],[180.4,.6],[180.4,8.05],[180.7,9.15],[181.05,9.9],[181.8,11.1],[182.8,12.2],[185.8,deckAt(185.8)]]
/** Half breadths by frame at the hold (2.2 m), second platform, first platform, second deck, main deck and forecastle deck. */
const table=[[146,[,,2.35,2.2,1.9]],[144,[,,3.6,3.4,3.05]],[142,[,,4.2,4.3,3.94]],[140,[,,4.82,4.97,4.65]],[137,[,5.1,5.46,5.75,5.71]],[134,[,5.7,5.98,6.36,6.4]],[131,[,6.25,6.5,6.85,6.95]],[128,[3.3,6.9,7.05,7.35,7.3]],[124,[5,7.55,7.65,7.9,7.84]],[120,[6.17,8.08,8.18,8.32,8.25]],[116,[7.05,8.54,8.57,8.67,8.6]],[112,[7.74,8.92,8.94,8.98,8.83]],[108,[8.38,9.18,9.18,9.17,9]],[104,[8.9,9.36,9.4,9.33,9.13]],[100,[9.22,9.55,9.56,9.44,9.2]],
  [95,[9.5,9.69,9.67,9.54,9.25]],[90,[9.68,9.77,9.72,9.58,9.27]],[85,[9.8,9.82,9.74,9.58,9.27]],[80,[9.84,9.82,9.74,9.54,9.25]],[75,[9.83,9.77,9.7,9.47,9.22]],[70,[9.72,9.65,9.6,9.4,9.18]],[66.2,[9.53,9.51,9.46,9.32,9.12]],[65,[9.47,9.46,9.41,9.28,9.09,9.15]],[62,[9.3,9.3,9.27,9.19,9.02,9.05]],[58,[8.98,9.02,9,9.01,8.84,8.82]],[54,[8.6,8.64,8.67,8.75,8.62,8.55]],[50,[8.1,8.2,8.26,8.42,8.38,8.42]],[46,[7.53,7.66,7.82,8,8.08,8.24]],[42,[6.93,7.06,7.32,7.52,7.74,8.02]],[38,[6.28,6.43,6.74,6.97,7.32,7.7]],[34,[5.66,5.78,6.12,6.4,6.78,7.24]],[30,[5.04,5.12,5.44,5.76,6.16,6.68]],[26,[4.42,4.46,4.72,5.02,5.5,6.08]],
  [22,[3.8,3.8,3.98,4.2,4.78,5.42]],[18,[3.17,3.13,3.21,3.4,4.02,4.76]],[14,[2.5,2.46,2.44,2.58,3.28,4.08]],[10,[1.8,1.77,1.7,1.8,2.56,3.42]],[7,[1.26,1.22,1.15,1.24,2.02,2.95]],[4,[.78,.7,.6,.7,1.47,2.46]],[2,[.42,.37,.35,.4,1.14,2.15]],[0,[.1,.1,.1,.14,.66,1.8]]]
const low=x=>Math.max(0,lineAt([...stern.slice(2),...stem.slice(0,3)],x)),flat=by([[0,0],[36,.02],[46,.08],[56,.25],[70,.5],[85,.57],[96,.38],[106,.12],[114,.03],[148,0]]),high=by([[0,3.4],[30,3.3],[45,3],[60,2.5],[85,2.3],[100,2.7],[116,3.4],[128,3.5],[131,3.5]])
const cuts=[...table.map(([n,[hold,...rest]])=>{
  const x=N(n),foot=low(x),q=rest.map((y,i)=>[[platform,first,second,main,()=>deckAt(x)][i](n),y]).filter(p=>p[1]!=null&&p[0]>foot+.3),start=hold!=null&&foot<2?[[high(n),hold],...q]:q
  // The turn of the bilge, an ellipse from the flat bottom to the lowest measured point.
  const [z,y]=start[0],k=flat(n),v=lineAt([[0,1],[.4,.6],[.6,.15]],k),turn=[0,.06,.18,.35,.55,.78].map(t=>[foot+(z-foot)*t,y*(k+(1-k)*((1-v)*Math.sqrt(1-(1-t)**2)+v*(1-(1-t)**1.35)))])
  return [x,[...turn.map(([z,y])=>[z,Math.max(.05,y)]),...start]]}),[185.3,[[14.6,.05],[deckAt(185.3),.45]]]].sort((a,b)=>a[0]-b[0])
const rim=cuts.map(([x,p])=>[x,p.at(-1)[1]]),f=x=>1-x/L,at=list=>list.map(([n,y])=>[N(n),y]).sort((a,b)=>a[0]-b[0])
const form=(z,z2,edge,id,how)=>[z-water,z2-z,edge.map(([x,h])=>[f(x),h]),how,id],tub=(n,y,r,z,z2)=>both(s=>[f(N(n)),s*y,z-water,z2-water,r,r])
/* Outlines from above, by frame. */
const house=at([[118.6,1.6],[116.1,3.3],[108.7,3.3],[108.6,2.4],[102,2.9]]),gallery=at([[107,9],[104.5,9.6],[101.5,8.9],[98.5,9.6],[96,9.2],[91,9.2]]),aftDeck=at([[118.7,3.1],[117.9,3.5],[112,3.95],[111.1,3.3],[111,1.35],[102.3,1.35]]),hangarDeck=at([[96,1.2],[95.9,9.9],[93.8,9.9],[92,9],[89.6,10.35],[86.7,9.2],[84,9.55],[80.3,9.2],[79.9,2.6],[78,2.6]]),
  radioDeck=at([[94,1.3],[92,3],[86.7,3.05],[86.6,3.75],[83.8,3.75],[83.1,2.9]]),directorDeck=at([[94.1,1.6],[93.3,2.7],[90.2,3.7],[88.6,4.4],[87,3.7],[85.5,4.2],[84,4.4],[83.1,2.9]]),comm=at([[64.8,6.9],[55.4,6.9],[54.8,8],[53.6,9.1],[52.4,9.4],[51.2,8.9],[50.2,7],[41.6,6.6],[34.2,1.5]]),
  signal=at([[57.3,4.1],[50.6,4.1],[50,4.9],[48.9,5],[48.4,4],[47,1.6],[46.7,1.2]]),nav=at([[54.9,2.8],[54.7,5.3],[54,5.3],[53.4,3.8],[52,3.7],[51.8,4.55],[50.2,4.55],[49.9,3.6],[44.9,2.35]]),chartTop=at([[54.4,4.1],[52.5,4.1],[50.5,2.8],[50,2.8]]),station=at([[55.7,2.8],[52.3,2.8],[50.6,1.6],[49.9,.6]])
const turret=(n,z,dir)=>[f(N(n)),0,z-water-(deckAt(N(n))-deckAt(0)),dir,'t8'],pair=(type,n,y,z,dir)=>both(s=>[f(N(n)),s*y,z-water-(deckAt(N(n))-deckAt(0)),dir,type])
const model={L,B:20.12,deck:[[0,deckAt(0)-water]],sheer:span(0,1,.02).map(q=>[q,deckAt(L*(1-q))-deckAt(0)]),lines:rim.map(([x,y])=>[f(x),y,y]).reverse(),
  guns:[turret(27.7,14.93,0),turret(40.1,17.73,0),turret(125.1,11.6,180),...pair('c5',104.8,6.85,U,180),...pair('c5',98.9,7.75,U,180),...pair('c5',89.3,7.7,H,180),...pair('c5',83.4,6.9,H,180),
    ...pair('quad',139.4,2.8,12.6,180),...pair('quad',94.8,7.35,17.35,180),...pair('quad',52.7,6.4,18.2,0),...[[117.9,2.3,16.9,180],[112,2.75,16.9,180],[48.4,5.2,17.95,0],[16.8,3.25,15.1,0],[13.4,2.5,15.2,0]].flatMap(q=>pair('mg',...q)),...[107.5,105.1].map(n=>[f(N(n)),0,16.9-water-(deckAt(N(n))-deckAt(0)),180,'mg'])],
  funnels:[[f(N(60.4)),5,3.2,28.4-water,,-1.5],[f(N(86.4)),4.9,3.3,27-water,,-1.5]],masts:[[f(X(8540)),43.1,'t'],[f(X(6530)),35.8,'t']],
  forms:[form(11.05,U,at([[118.6,1.5],[116.4,3.2],[91,3.4]]),'house'),form(11.05,U,at([[107,9],[91,9.2]]),'house'),form(U-.1,U,gallery,'gunDeck','slab'),form(U,15.8,house,'house'),form(15.8,15.9,aftDeck,'platforms','slab'),form(U,H,at([[102.1,1.6],[91.3,1.6]]),'house'),form(11.05,H,at([[91,9.2],[80,9.2]]),'hangar'),form(H-.1,H,hangarDeck,'gunDeck','slab'),form(11.05,H,at([[82.7,2.3],[78,2.3]]),'hangar'),
    form(H,R,at([[94,1.3],[92,3],[89.2,3]]),'radarRoom'),form(R-.1,R,radioDeck,'radio','slab'),form(R,W,at([[94,1.3],[92,3],[88.1,3]]),'radio'),form(W-.1,W,directorDeck,'platforms','slab'),form(H,19.6,at([[102.3,1],[101.9,1.6],[99.2,1.7]]),'aftTower'),form(19.6,22.2,at([[102.2,.6],[101.4,1.55],[100.1,1.5],[99.4,.5]]),'directors'),
    form(U+.2,C-.1,at([[65,7.2],[41.5,7],[36,2]]),'cabins'),form(C-.1,C,comm,'comm','slab'),form(C,19.9,at([[57,2.4],[54.8,2.4]]),'comm'),form(C,19.4,at([[58.3,5.6],[55.1,5.6]]),'radarRoom'),form(C,SB,at([[53,3.7],[49.7,3.7],[47,1]]),'comm'),form(SB-.1,SB,signal,'signalBridge','slab'),form(SB,NB,at([[55.2,2.45],[49.8,2.45]]),'signalBridge'),form(SB,NB,at([[48.9,2.6],[46.8,1.3]]),'signalBridge'),
    form(NB-.1,NB,nav,'bridge','slab'),form(NB,25.3,at([[53.8,2.6],[49.9,2.6]]),'bridge'),form(25.2,25.3,chartTop,'bridge','slab'),form(FC-.1,FC,station,'platforms','slab'),form(FC,30.9,at([[54.3,2.1],[52.2,2.1],[50.8,.9]]),'tops'),form(30.9,33.1,at([[53.2,.6],[52.5,1.4],[51.4,1.4],[50.8,.6]]),'directors')],

  finders:[],balls:[],lamps:[...both(s=>[f(N(84.1)),s*3.2,W+1.2-water]),...both(s=>[f(N(55.4)),s*3.9,SB+1.2-water])],
  drums:[...tub(69.05,7.4,1.9,11.05,15.3),...tub(136.2,1.75,.8,12.9,14),...tub(90.3,2.85,.75,W,W+1.1),...tub(88.7,3.2,.85,W,W+1),...tub(54.4,4.4,.9,NB,NB+1.1),...tub(103,3,.4,H,H+1.2),[f(N(81.9)),0,H-water,H+.5-water,1.15,1.15],[f(N(81.9)),0,H+.5-water,25.6-water,.25,.25]],
  struts:[...both(s=>[[f(N(54.6)),s*5.1,C-water],[f(N(52.7)),s*1.9,FC-water],.38]),[[f(N(49.4)),0,C-water],[f(N(51)),0,FC-water],.42],...both(s=>[[f(N(87)),s*3.7,W-water],[f(N(85.4)),s*.4,35.5-water],.3]),[[f(N(83.3)),0,W-water],[f(N(84.9)),0,35.5-water],.32]],
  craft:both(s=>[f(N(111.7)),s*7.4,12.2-water,7.9]),aircraft:[['seagull',f(X(6960)),-7.85,16.3-water,0]]}

/* ---- from the lists of rooms to the sections ---- */
const fill={officers:'cabin',captain:'cabin',admiral:'cabin',sick:'cabin',prison:'cabin',crew:'bunk',mess:'dining',galley:'galley',stores:'shelves',cold:'shelves',uptake:'uptake',shops:'bench',gas:'gas',oil:'oil',water:'water',void:'void',boiler:'boiler',turbine:'turbine',generator:'generator',magazine:'magazine',handing:'magazine',chain:'chain',windlass:'winch',blower:'winch',pumps:'pumps',steering:'steering',radio:'radio',control:'plot',gyro:'plot',switches:'plot',offices:'office'}
const of=v=>typeof v==='function'?v:()=>v,place=(list,z,z2)=>list.map(([id,a,b,y,y2,name])=>[id,N(a),N(b),of(z)((a+b)/2)+.05,of(z2)((a+b)/2)-.1,fill[id]||'room',y,y2,name]),tall=r=>['boiler','turbine'].includes(r[0])
// Boilers and turbines stand on both sides of the middle: the lengthwise section shows those to port, without any breadth of their own there.
const engines=rooms.first.filter(tall),behind=place(engines.filter(r=>r[4]>.5&&r[3]>=0),T,second).map(([id,a,b,z,z2,f,,,name])=>[id,a,b,z,z2,f,0,0,name])
const holds=[...behind,...place(engines,T,second),...place(rooms.hold,n=>n>112?2.1:T,platform),...place(rooms.platform.filter(r=>r[2]>=104||r[1]<=52),platform,first),...place(rooms.first.filter(r=>!tall(r)),first,second),...place(rooms.second,second,main),...place(rooms.main.filter(r=>r[1]<=66),main,n=>deckAt(N(n)))]
const topHolds=[...place(rooms.main.filter(r=>r[1]>66),main,n=>n>90&&n<119?U:n>66&&n<71?15.3:H),...place(rooms.upper.filter(r=>r[1]<=66),upper,C),...place(rooms.upper.filter(r=>r[1]>66),U,n=>n<102&&n>78?H:n<72?15.3:15.8),...place(rooms.comm.filter(r=>r[2]>78),H,R),...place(rooms.comm.filter(r=>r[2]<78),C,SB),...place(rooms.radio,R,W),...place(rooms.aft,H,19.6),...place(rooms.signal,SB,NB),...place(rooms.nav,NB,25.2),...place(rooms.fire,FC,30.9)]
const thin={w:.3},inRoom={...Object.fromEntries(['cabin','bunk','dining','galley','shelves','uptake','winch'].map(k=>[k,furnish[k]])),
  bench:(a,b,z)=>span(a+.5,b-1.6,2.6).map(q=>[box(q,z+.8,q+1.6,z+.92,'#b98d5d',thin),many([[[q+.2,z],[q+.2,z+.8]],[[q+1.4,z],[q+1.4,z+.8]]],{w:.4}),ring(q+.9,z+1.15,.2,{f:PALE,w:.25})])}
const deckLine=(a,b,z,w)=>['decks',[a,...[130,120,105,75,60,50,30,20].filter(n=>n<a&&n>b),b].map(n=>[N(n),of(z)(n)]),w]
/** The turrets turn with a well of one or two decks. The shells stand round its foot, the powder comes up beside it. */
const pit=(gun,name,floors)=>({gun,name,r:3.07,wall:.2,stalk:1.1,floors,foot:floors.at(-1),shells:[floors.at(-1)],charges:[]}),hoists=[[129.1,P,11.3],[120.9,P,11.1],[44.2,P,C],[36.3,P,C],[31.5,P,11.7],[24.1,P,11.8]]
/** The inner wall in the side, between the tanks and the machinery. */
const wall={at:P,lean:0,to:8.7,list:at([[104,8.15],[96,8.2],[92,7.35],[80,7.3],[78,7.45],[74,8.2],[70,8.2],[66,7.85],[59,7.45],[52,6.95]])}
// The uptakes of the two boiler rooms under each funnel, from the inboard profile (sheet 1)
const duct=(...p)=>p.map(([a,b])=>[X(4700+a*1.684),(4573-3200-b*1.684)/62.1])
const uptake=dx=>duct(...[[903,335],[1080,315],[1082,335],[1185,455],[1185,560],[1062,560],[1062,445],[990,335],[985,560],[862,560],[862,455]].map(([a,b])=>[a+dx,b]))
/** The outer propeller and its shaft stand in front of the hull. */
const outer=()=>{const x=28.6,z=2,blade=s=>area([[x-.4,z+s*.4],[x-.25,z+s*1.45],[x,z+s*1.73],[x+.25,z+s*1.45],[x+.4,z+s*.4]],'#c9a24b',thin);return part('propeller',bar([x,z],[45,2.25],.45,DIM,thin),blade(1),blade(-1),area([[x-1.3,z],[x-.5,z+.42],[x+.7,z+.36],[x+.7,z-.36],[x-.5,z-.42]],'#c9a24b',thin))}
/** Half breadth of the box of armour round the magazines, inside the ship, by the lengthwise walls on the plan of the second platform. */
const boxed=x=>lineAt(at([[129.3,2.5],[123,3.55],[111.5,3.55],[52,6.55],[42,4.95],[36,4.1],[30,3.35],[23,2.4]]),x)
export const ship={model,profile,name:'USS Indianapolis',ownStaffs:true,water,base:water,height:52,at:N(57),gunTypes:{t8:[10.3,6.14,3.2,3,5.57,.19,140],c5:[2.2,1.9,1.9,1,2.5,.11],quad:[2.4,2.6,1.8,4,2,.06],mg:[.8,.5,1.5,1,1.5,.035]},ids:{t8:'turret',c5:'flak',quad:'quads',mg:'light'},
  turrets:{t8:[[[0,[[3.15,1.9],[2.9,3.07],[-7,3.07],[-7.2,2.5]]],[1.7,[[3.15,1.9],[2.9,3.07],[-7,3.07],[-7.2,2.5]]],[3.2,[[1.6,2.9],[-7,3.05],[-7.2,2.5]]]],,1.12]},
  colours:{hull:'#66757f',house:'#83929c',deck:'#6b7a84',roof:'#6b7a84',funnel:'#83929c'},bottom:'#7d3f38',stern,stem,cuts,asPlanned:true,abreast:1,furnish:inRoom,across:inRoom,fills:{bunk:'#efe9d6',dining:'#f3ead0',galley:'#f0d9c4',shelves:'#e9e2cd',uptake:'#ecd9cf',winch:'#dfe3e4',bench:'#e6dfcf',gas:'#f3dccb',water:'#dbe9ee',pumps:'#d8e0e4'},
  tank:[N(121),N(4),T],holds,topHolds,bulkheadTop:8.75,platforms:[deckLine(147.8,.4,second),deckLine(148,104,first),deckLine(52,.2,first),deckLine(142,129.2,4.35),deckLine(129,104,P),deckLine(52,.2,P),deckLine(66,-1,main)],
  bulkheads:[142,136,132,129,123,118,114,104,92,85,78,66,59,52,47,42,36,30,23,18,12,8,4].map(n=>N(n)),sections:[[N(147),N(104),'D'],[N(104),N(92),'C'],[N(92),N(78),'B'],[N(78),N(66),'C'],[N(66),N(52),'B'],[N(52),N(1),'A']],place:x=>`Frame ${Math.round((180.44-x)/1.2192)}`,where:x=>{const n=Math.round((180.44-x)/1.2192);return [`Frame ${n}`,`Spant ${n}`]},
  walls:[wall],wallFill:['oil'],torpedoWall:0,
  plates:[['belt',N(104),N(52),4.45,8.95,127,.05,.05,'',83],['magazineBelt',N(129.3),N(111.5),P,6.28,146,boxed,boxed,'inner'],['magazineBelt',N(52),N(23),P,6.7,146,boxed,boxed,'inner']],
  deckPlates:[['armourDeck',N(104),N(52),8.78,64],['armourDeck',N(129.3),N(111.5),6.28,54,,'',boxed],['armourDeck',N(52),N(23),6.74,54,,'',boxed]],endPlates:[['endBulkhead',N(129.3),P,6.3,64],['endBulkhead',N(104),T,8.75,25],['endBulkhead',N(52),T,8.95,25],['endBulkhead',N(23),P,6.7,64]],thick:{turret:'19-64',barbette:'38',torpedo:''},
  pits:[pit(0,'1',[14.93,11.8,9.35]),pit(1,'2',[17.73,14.1,11.7]),pit(2,'3',[11.6,8.9,6.35])],show:1,shell:{r:.1015,l:.914,kinds:[[.914,'#5d6b52']],charge:[[.75,.1],[1.5,.1]]},
  uptakes:[uptake(0),uptake(-903+(8130-4700)/1.684)],inner:()=>part('hoist',hoists.map(([n,z,z2])=>box(N(n)-.5,z,N(n)+.5,z2,'#cdd6da',{w:.45}))),
  shafts:[[[14,1.95],[N(103),3.4]],[[28.7,2],[N(77),3.4]]],screws:[{x:13.6,y:3.5,z:1.95,r:1.73,blades:3,shaft:18,rise:.35},{x:28.6,y:7.3,z:2,r:1.73,blades:3,shaft:18,rise:.25}],skegs:[],
  rudders:[{x:4.76,x2:11.97,y:0,z:-.45,z2:4.65,side:[[4.76,-.45],[4.76,4.5],[5,4.65],[8.6,4.3],[8.6,2],[8.1,2],[8.1,1.6],[11.97,1.6],[11.97,-.45]]}],keels:[N(105),N(50),1.1],
  onSide:k=>[...onHull(k),outer()],aerials:[],rails:[],man:N(8),
  capstans:[[N(8.6),1.2,N(1)]],hatches:[[N(17.5),0],[N(24.6),1.6],[N(142),0],[N(128.5),-1.2],[N(112),4.2],[N(112),-4.2],[N(103.5),4.8],[N(103.5),-4.8],[N(66.8),0]],breakwaters:[],
  tones:{handing:'#cfd8dc',steering:'#cfd8dc',switches:'#dbe2cf',gyro:'#dbe2cf',cold:'#d7e6ea',pumps:'#cfd8dc',generator:'#b9c9a8',windlass:'#cfd8dc',blower:'#dfe3e4',chain:'#cbbfae',stores:'#e4ddc8',uptake:'#e9d6cc',control:'#c9d6dd',admiral:'#ecd3b4',captain:'#ecd3b4',officers:'#efe3c3',sick:'#f2dcd8',galley:'#f0d9c4',service:'#dfe8ea',offices:'#dbe2cf',mess:'#f3ead0',shops:'#e2dccb',passage:'#eceeec',gas:'#e7bf9f',water:'#cfe0e6',prison:'#cfc7c0',hangar:'#e6e3da',catapult:'#d9d4c4',crane:'#d9d4c4',flags:'#e3d3ad',bridge:'#c9d6dd'},
  levels:[[{name:'Forward fire control station',id:'platforms',z:FC,edge:station,rooms:strip('fire')}],[{name:'Navigating bridge',id:'bridge',z:NB,edge:nav,rooms:strip('nav')}],[{name:'Director platform and radio rooms',id:'platforms',z:R,edge:directorDeck,rooms:strip('radio')},{name:'Signal bridge',id:'signalBridge',z:SB,edge:signal,rooms:strip('signal')}],
    [{name:'After platform',id:'platforms',z:15.9,edge:[...aftDeck,...at([[102.2,1.7],[101,3.7],[99,1.7],[96.2,1]])],rooms:strip('aft')},{name:'Deck over the hangar',id:'gunDeck',z:H,edge:hangarDeck,rooms:strip('comm').filter(r=>r[1]<90)},{name:'Communication platform',id:'comm',z:C,edge:comm,rooms:strip('comm').filter(r=>r[1]>90)}],
    [{name:'Upper deck',id:'gunDeck',z:U,edge:[...house.filter(p=>p[0]<N(107)),...gallery,...at([[80,9.2],[79.9,2.4],[78,2.4]])],rooms:strip('upper').filter(r=>r[2]<90)},{name:'Forecastle deck',id:'decks',z:15,edge:rim.filter(p=>p[0]>=N(65)),rooms:strip('upper').filter(r=>r[1]>100)}],
    ...[['Main deck',10.95,'main'],['Second deck',9.1,'second'],['First platform',6.4,'first'],['Second platform',4.4,'platform'],['Hold',2.3,'hold']].map(([name,z,key])=>[{name,id:'decks',hull:true,z,rooms:key==='platform'||key==='hold'?[...strip(key),...strip('first').filter(tall)]:strip(key),...key==='hold'&&{from:N(131)}}])]}
function strip(key){return rooms[key].map(([id,a,b,y,y2,name])=>[id,N(a),N(b),y,y2,name])}
/** Seen from above: the two catapults and the beam of the aircraft crane, stowed towards the bow. */
ship.over=()=>[part('catapult',both(s=>[box(X(6982),s*7.85-.55,X(7940),s*7.85+.55,PALE,{w:.5}),many(span(X(7050),X(7900),1).map(x=>[[x,s*7.85-.55],[x,s*7.85+.55]]),{w:.25,c:DIM})])),part('crane',bar([N(81.9),0],[X(7560),.1],.5,GUN))]
export const {draw,hull,kit}=steelDraw(ship)
