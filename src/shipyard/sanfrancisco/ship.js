// The hull and the rooms of the San Francisco in metres, measured on her Booklet of General Plans, corrected to October 1944 (archive.org, ca38bogp1944, 1:192):
// outboard and inboard profile, bridges, all decks and three small sections of the bottom. n is the frame, four feet apart, counted from the bow; x starts at the end of the stern.
// Everything above the hull is traced in profile.js. The breadths below the first platform belong to the waterlines named on the plans; between them the bottom is worked out.
import {area,box,many,part,ring,span} from '../../resolution/pen.js'
import {lineAt} from '../bismarck/plan.js'
import {steelDraw} from '../steel/draw.js'
import {furnish} from '../steel/liner.js'
import {DIM,GUN,PALE,bar} from '../steel/parts.js'
import {onHull,place as X,profile} from './profile.js'
import {rooms} from './rooms.js'

const N=n=>176.784-1.2192*n,water=6.553,L=179.22,both=f=>[1,-1].map(f),STEP=75.7
/** Heights above the keel: inner bottom, upper deck, deck over the hangar, communication platform, after director platform, signal bridge, navigating bridge, battle lookout and fire control platform. */
const T=1,U=12.95,H=16.84,C=15.47,D=20.19,SB=18.95,NB=21.64,BL=24.38,FC=26.52
const by=list=>n=>lineAt(list,n),main=by([[0,11.35],[8,11],[15,10.7],[25,10.5],[40,10.4],[60,10.35],[100,10.35],[115,10.45],[128,10.7],[144,11.4]]),second=by([[0,8.35],[15,8.1],[25,7.97],[100,7.97],[112,8.1],[128,8.3],[134,8.45],[144,8.75]])
const first=n=>n>128?6.6:n>=53?5.49:5,platform=n=>n>128?4.4:n>=53?3.15:2.72
const aftDeck=[[0,11.39],[16.06,10.59],[28.9,10.36],[52.2,10.24],[84.2,10.2]],foreDeck=[[84.4,12.75],[133.7,12.85],[148.4,13.23],[169,14.3],[176.8,15.1],[179.22,15.4]],deckAt=x=>x<N(STEP)?lineAt(aftDeck,x):lineAt(foreDeck,x)
const stern=[[0,deckAt(0)],[.6,6.35],[13.4,3.8],[23.2,1.85],[25.6,0]],stem=[[174.8,0],[176,.6],[176.75,2],[176.8,6.5],[177.1,8.4],[177.9,11.5],[179.22,deckAt(179.22)]]
/** Half breadths by frame: hold (waterline of 10 feet, before frame 53 of 8 feet), waterline of 16 feet, first platform, second deck, main deck, upper deck. */
const table=[[111,[5.95,8.19,8.35,8.45,8.37]],[107,[6.7,8.58,8.62,8.66,8.55]],[103,[7.34,8.85,8.82,8.82,8.69]],[99,[7.81,9.03,9,8.93,8.78]],[95,[8.16,9.18,9.15,9.01,8.84]],[90,[8.46,9.3,9.28,9.06,8.88]],[85,[8.67,9.36,9.36,9.08,8.9]],[80,[8.72,9.4,9.41,9.09,8.91]],[75.75,[8.71,9.39,9.42,9.08,8.9]],[75.65,[8.71,9.39,9.42,9.08,8.9,8.62]],[70,[8.6,9.35,9.4,9.05,8.88,8.6]],[65,[8.38,9.25,9.32,8.96,8.83,8.55]],[60,[8.05,9.07,9.13,8.78,8.73,8.48]],[56,[7.75,8.83,8.88,8.58,8.59,8.38]],[52.9,[7.18,,8.6,8.33,8.4,8.2]],
  [48,[6.6,,8.02,7.85,7.99,7.95]],[44,[6.09,,7.41,7.42,7.53,7.68]],[40,[5.56,,6.82,6.86,7.04,7.45]],[36,[5.06,,6.19,6.24,6.51,7.12]],[32,[4.54,,5.51,5.55,5.91,6.8]],[28,[4.02,,4.8,4.87,5.26,6.45]],[24,[3.5,,4.06,4.2,4.59,6.02]],[20,[3,,3.35,3.51,3.92,5.6]],[16,[2.47,,2.68,2.8,3.24,5.08]],[12,[1.97,,2,2.11,2.57,4.47]],[8,[1.47,,1.39,1.43,1.88,3.76]],[5,[1.07,,.92,.92,1.37,3.15]],[3,[.66,,.57,.57,.97,2.7]],[1,[.24,,.2,.22,.6,2.05]]]
/** The narrow stern by height and half breadth; frame 124.5 has a section of its own on sheet 12. */
const aft=[[144.45,[[6.4,.05],[6.7,.9],[8.75,1.9],2.25]],[143,[[5.95,.05],[6.2,1.2],[6.6,2.6],[8.75,3],3.3]],[141,[[5.45,.05],[6.2,2.72],[6.6,3.85],[8.7,4.25],4.3]],[139,[[4.97,.05],[6.2,3.44],[6.6,4.6],[8.6,4.95],5.1]],[137,[[4.5,.05],[6.2,4.16],[6.6,5.2],[8.5,5.45],5.6]],[134,[[3.8,.05],[4.37,1.4],[6.2,5.1],[6.6,5.85],[8.45,6.05],6.15]],[131,[[3.15,.05],[4.37,2.75],[6.2,5.86],[6.6,6.3],[8.35,6.57],6.55]],[128,[[2.46,.05],[3.05,1.5],[4.37,3.65],[6.2,6.5],[6.6,6.75],[8.3,7.02],6.95]],
  [124.5,[[.9,.1],[1.3,.33],[1.7,.63],[2.2,1.24],[2.75,2.1],[3.68,3.64],[4.88,6.2],[5.5,6.95],[8.25,7.42],7.35]],[122,[[0,.1],[.9,.25],[1.5,.7],[2.2,1.9],[3.05,3.35],[4.88,6.67],[5.5,7.2],[8.2,7.71],7.61]],[119,[[0,.15],[.5,.4],[1.2,1.3],[2.1,2.8],[3.05,4.15],[4.88,7.16],[5.5,7.6],[8.15,7.98],7.84]],[115,[[0,.3],[.35,1.1],[1,2.4],[2,3.9],[3.05,5.1],[4.88,7.72],[5.5,8],[8.1,8.24],8.14]]]
const low=x=>Math.max(0,lineAt([...stern.slice(1),...stem.slice(0,3)],x)),flat=by([[0,0],[34,.04],[46,.1],[56,.22],[70,.45],[85,.47],[96,.35],[106,.12],[114,.03],[144,0]]),slack=by([[0,.6],[6,.4],[15,.17],[33,.2],[46,.17],[56,.15],[64,.25],[85,.3],[92,.3],[99,.05],[111,.15]])
const cuts=[...table.map(([n,[hold,...rest]])=>{
  const x=N(n),foot=low(x),q=rest.map((y,i)=>[[()=>4.88,first,second,main,()=>deckAt(x)][i](n),y]).filter(p=>p[1]!=null)
  if(n>STEP)q.at(-1)[0]=deckAt(x)
  // The turn of the bilge, from the flat bottom to the lowest measured point, by the small sections at frames 15 and 33 and the edge of the double bottom one metre up.
  const z=n<53?2.44:3.05,k=flat(n),v=slack(n),turn=[0,.06,.18,.35,.55,.78].map(t=>[foot+(z-foot)*t,hold*(k+(1-k)*((1-v)*Math.sqrt(1-(1-t)**2)+v*(1-(1-t)**1.35)))])
  return [x,[...turn.map(([z,y])=>[z,Math.max(.05,y)]),[z,hold],...q]]}),...aft.map(([n,p])=>[N(n),[...p.slice(0,-1),[deckAt(N(n)),p.at(-1)]]]),[.12,[[10.6,.5],[deckAt(.12),1.35]]],[178.9,[[14.6,.05],[deckAt(178.9),1.3]]]].sort((a,b)=>a[0]-b[0])
const rim=cuts.map(([x,p])=>[x,p.at(-1)[1]]),f=x=>1-x/L,at=list=>list.map(([n,y])=>[N(n),y]).sort((a,b)=>a[0]-b[0])
const form=(z,z2,edge,id,how)=>[z-water,z2-z,edge.map(([x,h])=>[f(x),h]),how,id],tub=(n,y,r,z,z2)=>both(s=>[f(N(n)),s*y,z-water,z2-water,r,r])
/* Outlines from above, by frame. */
const hangarHouse=at([[112.4,2.2],[110,3.5],[106,5.9],[101.9,8.7],[96,8.7]]),hangarRoof=at([[115.3,1],[112.9,2.75],[111.3,2.8],[102,8.7],[96,8.7]]),gallery=at([[82.4,4.6],[80.5,4.8],[77.8,5.5],[77.4,8.6],[75.2,9.6],[73,8.7],[71.7,8],[69.7,8],[67.2,8.7],[64.2,8],[62.5,8.1],[60,9.6],[58,8.6],[56.5,8.3]]),
  comm=at([[57.3,2.1],[53.9,6.2],[52,6.2],[51.6,8.6],[50,9.5],[48.8,9.4],[46.2,8.2],[45.8,5.9],[38.3,5.8],[33,2.1]]),stow=at([[56.7,3.5],[47,3.5],[45.5,2.3]]),directorDeck=at([[113.9,2.5],[112.7,2.6],[109,5.3],[107.8,5.3],[107.7,4.1],[107,4.1],[105.9,2.1],[105.3,1.9]]),
  signal=at([[58,4],[57.4,4],[56.2,5],[55.8,6.8],[54.5,8.1],[53.5,8.4],[52.2,7.6],[51.4,6],[51.3,3.7],[50.1,3.6],[50,4.3],[49.2,4.3],[48.8,3.9],[46.5,3.9],[44,1.7]]),nav=at([[57.4,.5],[56.8,1],[56.05,1],[56,2.9],[54.5,3.7],[49.2,3.7],[48,4.25],[47.7,4.2],[47.3,3.1],[46,1.35]]),lookout=at([[55,.8],[54.4,.9],[54.3,2.7],[49.6,2.7],[49.5,4.35],[47.3,4.3],[44,3]]),station=at([[54.5,2],[53.4,3.2],[51.5,3.7],[48.4,3.7],[47.1,.2]]),
  funnelDeck=at([[77,2.4],[76,3.9],[72,3.9],[71,2.6]]),lampDeck=at([[70.1,4.5],[69.5,5],[65.5,5],[64.9,4.5]]),lampTop=at([[69.2,2.4],[68.8,2.8],[65.4,2.8],[65,2.4]])
const gun=(type,n,y,z,dir)=>[f(N(n)),y,z-water-(deckAt(N(n))-deckAt(0)),dir,type],pair=(...q)=>both(s=>gun(q[0],q[1],s*q[2],q[3],q[4]))
const model={L,B:18.85,deck:[[0,deckAt(0)-water]],sheer:span(0,1,.02).map(q=>[q,deckAt(L*(1-q))-deckAt(0)]),lines:rim.map(([x,y])=>[f(x),y,y]).reverse(),
  guns:[gun('t8',26,0,14.33,0),gun('t8',38,0,17.1,0),gun('t8',118.9,0,11.72,180),...pair('c5',49.2,7,C,0),...pair('c5',59.9,7,U,0),...pair('c5',67.2,6.15,U,0),...pair('c5',74.5,7.1,U,0),
    ...pair('quad',134.7,3.95,12.2,180),gun('quad',104.6,5.1,17.8,90),gun('quad',99.7,-6.9,17.8,-90),...pair('quad',53.6,5.5,19.9,0),
    ...[[113.4,4.2,10.9,180],[32,4,13.4,0],[4,2,14.9,0],[44.3,5.1,C+.3,0],[108.7,3.65,D+.3,180],[44.9,1.5,SB+.3,0],[75.8,3,16.8,180],[72.3,3,16.8,0],[69.3,3.8,16.8,180],[65.2,3.8,16.8,0]].flatMap(q=>pair('mg',...q)),gun('mg',114.6,0,H+.3,180),gun('mg',105.8,-5.5,H+.3,-90),gun('mg',103.8,-6.9,H+.3,-90),gun('mg',98,8.7,H+.3,180),gun('mg',65.9,1.35,19.3,0),gun('mg',68.3,-1.35,19.3,180)],
  funnels:[[f(N(60)),5.2,3.4,27.6-water,,-1.5],[f(N(74)),5.2,3.4,27.2-water,,-1.5]],masts:[[f(X(8080)),43.4,'t'],[f(X(4300)),43.3,'t']],
  forms:[form(10.3,H,hangarHouse,'hangar'),form(H-.1,H,hangarRoof,'gunDeck','slab'),form(10.3,U-.1,at([[82.2,4.3],[81,6],[76,6]]),'house'),form(U-.1,U,gallery,'gunDeck','slab'),form(U,15.2,at([[82.4,2.8],[79.3,2.9]]),'house'),form(U,15.4,at([[68.9,2.8],[65.5,2.8]]),'house'),form(U,15.4,at([[56.5,2.8],[53.8,2.8]]),'cabins'),
    form(U,C-.1,at([[54,4.5],[53,5.9],[38.1,5.8],[33,2.2]]),'cabins'),form(C-.1,C,comm,'comm','slab'),form(C,17.9,at([[56.5,2.7],[53.7,2.7]]),'comm'),form(C,17.9,at([[51.8,3.5],[48.4,3.5],[45.5,.9]]),'comm'),form(17.9,SB,stow,'signalBridge'),form(SB-.1,SB,signal,'signalBridge','slab'),form(SB,NB-.1,at([[54.5,2.7],[48.9,2.7]]),'signalBridge'),form(SB,NB-.1,at([[48.8,1.6],[46.9,1.6],[46,.7]]),'signalBridge'),
    form(NB-.1,NB,nav,'bridge','slab'),form(NB,BL-.1,at([[54.4,2.8],[47.6,2.8],[46,1.4]]),'bridge'),form(BL-.1,BL,lookout,'platforms','slab'),form(BL,FC-.1,at([[52.8,2],[48.8,2],[47.5,.2]]),'tops'),form(FC-.1,FC,station,'platforms','slab'),form(FC,28.9,at([[51.6,2],[48.4,2],[47.6,.3]]),'tops'),
    form(H,D-.1,at([[112.4,2.1],[109,2.1],[108.9,2.3],[106.5,2.3]]),'aftTower'),form(D-.1,D,directorDeck,'platforms','slab'),form(D,22.6,at([[113.2,.7],[112.2,2],[108.5,2],[106.7,1.8]]),'directors'),form(16.4,16.5,funnelDeck,'platforms','slab'),form(16.4,16.5,lampDeck,'platforms','slab'),form(18.9,19,lampTop,'platforms','slab')],
  finders:[],balls:[],lamps:[[f(N(68.2)),1.6,20.2-water],[f(N(66)),-1.6,20.2-water],...both(s=>[f(N(56.5)),s*4.2,SB+1.2-water])],
  drums:[...tub(86.1,6.95,1.75,10.3,16.2),...tub(131.2,2.5,.75,10.8,11.9),...tub(107.1,3.5,.5,D,D+1.1),...tub(53,3,.95,FC,FC+1.2),...tub(74.1,3.4,.4,16.5,17.6),...tub(67.1,3.8,.4,16.5,17.6),[f(N(100.6)),7.85,H-water,H+2.2-water,1.15,1.15]],struts:[],
  craft:[[f(N(80.6)),7.35,12.8-water,9.1],[f(N(80.9)),-7.35,12.8-water,7.9]],aircraft:[['seagull',f(N(86)),-7.2,17.5-water,0]]}

/* ---- from the lists of rooms to the sections ---- */
const fill={officers:'cabin',captain:'cabin',admiral:'cabin',sick:'cabin',prison:'cabin',crew:'bunk',mess:'dining',galley:'galley',stores:'shelves',cold:'shelves',uptake:'uptake',shops:'bench',gas:'gas',oil:'oil',water:'water',void:'void',boiler:'boiler',turbine:'turbine',generator:'generator',magazine:'magazine',chain:'chain',windlass:'winch',blower:'winch',pumps:'pumps',steering:'steering',radio:'radio',control:'plot',gyro:'plot',switches:'plot',offices:'office'}
const of=v=>typeof v==='function'?v:()=>v,seen=r=>!/^(Funnel|Uptake|Hangar, upper)/.test(r[5]),place=(list,z,z2)=>list.filter(seen).map(([id,a,b,y,y2,name])=>[id,N(a),N(b),of(z)((a+b)/2)+.05,of(z2)((a+b)/2)-.1,fill[id]||'room',y,y2,name])
// Boilers and turbines stand on both sides of the middle: the lengthwise section shows those to port, without any breadth of their own there.
const engines=rooms.machine.filter(r=>r[0]!=='fireRoom'),behind=place(engines.filter(r=>r[4]>.5&&r[3]>=0),T,second).map(([id,a,b,z,z2,f,,,name])=>[id,a,b,z,z2,f,0,0,name])
const holds=[...behind,...place(engines,T,second),...place(rooms.hold,T,platform),...place(rooms.platform,platform,first),...place(rooms.first,first,second),...place(rooms.second,second,main),...place(rooms.main.filter(r=>r[1]<=76),main,n=>deckAt(N(n)))]
const topHolds=[...place(rooms.main.filter(r=>r[1]>76),main,n=>n>96&&n<106?H:12.7),...place(rooms.middle,12.75,14.75),...place(rooms.transmitter,14.8,H),...place(rooms.upper.filter(r=>r[1]>53.5),U,15.35),...place(rooms.upper.filter(r=>r[1]<=53.5),U,C),...place(rooms.comm,C,17.85),...place(rooms.stowage,17.9,SB),...place(rooms.roof,H,D),...place(rooms.director,D,22.6),...place(rooms.signal,SB,NB),...place(rooms.nav,NB,BL),...place(rooms.lookout,BL,FC),...place(rooms.fire,FC,28.8)]
const thin={w:.3},inRoom={...Object.fromEntries(['cabin','bunk','dining','galley','shelves','uptake','winch'].map(k=>[k,furnish[k]])),
  bench:(a,b,z)=>span(a+.5,b-1.6,2.6).map(q=>[box(q,z+.8,q+1.6,z+.92,'#b98d5d',thin),many([[[q+.2,z],[q+.2,z+.8]],[[q+1.4,z],[q+1.4,z+.8]]],{w:.4}),ring(q+.9,z+1.15,.2,{f:PALE,w:.25})])}
const deckLine=(a,b,z,w)=>['decks',[a,...[134,128,115,100,60,40,25,15,8].filter(n=>n<a&&n>b),b].map(n=>[N(n),of(z)(n)]),w]
/** The turrets turn with a well of two decks. The shells stand round its foot, the powder comes up in a tube in the middle. */
const pit=(gun,name,floors)=>({gun,name,r:3.05,wall:.2,stalk:1.1,floors,foot:floors.at(-1),shells:[floors.at(-1)],charges:[]}),hoists=[[118.9,3.15,5.5],[38,2.72,10.7],[26,2.72,8.05],[43.8,2.72,C],[52.1,2.72,C]]
/** The inner wall in the side, between the tanks and the machinery. */
const wall={at:4.88,lean:0,to:7.97,list:at([[103,7.3],[99,7.75],[92,7.8],[74,7.8],[64,7.75],[60,7.6],[53,7.25]])}
// The uptakes of the two boiler rooms under each funnel, from the inboard profile (sheet 4)
const duct=(ox,oy,k,p)=>p.map(([a,b])=>[X(ox+a*k),(4502-oy-b*k)/62.1])
const uptakes=[duct(3900,2400,1.684,[[1525,800],[1440,895],[1437,948],[1590,948],[1590,880],[1617,838],[1640,880],[1640,948],[1785,948],[1785,900],[1703,780]]),duct(6900,1800,1.61,[[383,1212],[290,1335],[290,1365],[445,1365],[445,1290],[480,1252],[500,1290],[500,1365],[645,1365],[645,1335],[565,1192]])]
/** The outer propeller and its shaft stand in front of the hull. */
const outer=()=>{const x=N(121),z=2.05,blade=s=>area([[x-.4,z+s*.4],[x-.25,z+s*1.5],[x,z+s*1.8],[x+.25,z+s*1.5],[x+.4,z+s*.4]],'#c9a24b',thin);return part('propeller',bar([x,z],[N(110),2.65],.45,DIM,thin),blade(1),blade(-1),area([[x-1.3,z],[x-.5,z+.42],[x+.7,z+.36],[x+.7,z-.36],[x-.5,z-.42]],'#c9a24b',thin))}
/** Half breadth of the box of armour round the magazines, inside the ship, by the lengthwise walls on the plan of the second platform. */
const boxed=x=>lineAt(at([[124,3.2],[117,3.6],[110,3.95],[103,3.95],[53,6],[47,5.75],[40,5.2],[36,4.3],[28,3.1],[22,2.5]]),x)
export const ship={model,profile,name:'USS San Francisco',ownStaffs:true,water,base:water,height:52,at:N(51),gunTypes:{t8:[9.9,6.14,3.2,3,5.57,.19,140],c5:[2.2,1.9,1.9,1,2.5,.11],quad:[2.4,2.6,1.8,4,2,.06],mg:[.8,.5,1.5,1,1.5,.035]},ids:{t8:'turret',c5:'flak',quad:'quads',mg:'light'},
  turrets:{t8:[[[0,[[3.3,1.9],[2,3.05],[-1.5,3.05],[-5.85,2.72]]],[1.7,[[3.3,1.9],[2,3.05],[-1.5,3.05],[-5.85,2.72]]],[3.1,[[1.9,2.8],[-1.5,2.95],[-5.85,2.72]]]],,1.12]},
  colours:{hull:'#66757f',house:'#83929c',deck:'#6b7a84',roof:'#6b7a84',funnel:'#83929c'},bottom:'#7d3f38',stern,stem,cuts,asPlanned:true,abreast:1,furnish:inRoom,across:inRoom,fills:{bunk:'#efe9d6',dining:'#f3ead0',galley:'#f0d9c4',shelves:'#e9e2cd',uptake:'#ecd9cf',winch:'#dfe3e4',bench:'#e6dfcf',gas:'#f3dccb',water:'#dbe9ee',pumps:'#d8e0e4'},
  tank:[N(123),N(4),T],holds,topHolds,bulkheadTop:8.05,platforms:[deckLine(144.5,.4,second),deckLine(144,128.1,6.6),deckLine(128,103,5.49),deckLine(53,.4,first),deckLine(137,128.1,4.4),deckLine(128,103,3.15),deckLine(53,20,2.72),deckLine(76,.4,main)],
  bulkheads:[141,134,128,123,119,115,110,103,92,81,74,67,60,53,48,44,40,34,28,22,20,17.5,12,8,4].map(N),sections:[[N(144),N(103),'D'],[N(103),N(81),'C'],[N(81),N(53),'B'],[N(53),N(1),'A']],place:x=>`Frame ${Math.round((176.784-x)/1.2192)}`,where:x=>{const n=Math.round((176.784-x)/1.2192);return [`Frame ${n}`,`Spant ${n}`]},
  walls:[wall],wallFill:['oil'],torpedoWall:0,
  plates:[['belt',N(103),N(53),3.6,7.95,127,.05,.05,'',76],['magazineBelt',N(124),N(103),3.15,5.49,102,boxed,boxed,'inner'],['magazineBelt',N(53),N(22),2.72,5,102,boxed,boxed,'inner']],
  deckPlates:[['armourDeck',N(103),N(53),7.97,57],['armourDeck',N(124),N(103),5.49,57,,'',boxed],['armourDeck',N(53),N(22),5,57,,'',boxed]],endPlates:[['endBulkhead',N(124),3.15,5.5,38],['endBulkhead',N(103),T,7.97,76],['endBulkhead',N(53),T,7.97,76],['endBulkhead',N(22),2.72,5,38]],thick:{turret:'38-203',barbette:'152',torpedo:''},
  pits:[pit(0,'1',[14.33,10.9,8.05]),pit(1,'2',[17.1,13.9,10.7]),pit(2,'3',[11.72,8.4,5.5])],show:1,shell:{r:.1015,l:.914,kinds:[[.914,'#5d6b52']],charge:[[.75,.1],[1.5,.1]]},
  uptakes,inner:()=>part('hoist',hoists.map(([n,z,z2])=>box(N(n)-.5,z,N(n)+.5,z2,'#cdd6da',{w:.45}))),
  shafts:[[[N(133),2.05],[N(103),3.45]],[[N(121),2.05],[N(92),3.55]]],screws:[{x:N(133),y:3.05,z:2.05,r:1.8,blades:3,shaft:18,rise:.4},{x:N(121),y:6.7,z:2.05,r:1.8,blades:3,shaft:18,rise:.35}],skegs:[],
  rudders:[{x:6.66,x2:13.36,y:0,z:.1,z2:5,side:[[6.66,.1],[6.66,4.9],[6.9,5],[11.4,4.15],[11.4,2.95],[13.36,2.95],[13.36,.1]]}],keels:[N(102),N(47),1.1],
  onSide:k=>[...onHull(k),outer()],aerials:[],rails:[],man:N(8),
  capstans:[[N(21.2),.65,N(6.2)]],hatches:[[N(135),0],[N(126.1),1.9],[N(126.1),-1.9],[N(122.5),2],[N(122.5),-2],[N(19.7),1.1],[N(19.7),-1.1],[N(13.3),0],[N(7.6),0]],breakwaters:[],
  tones:{steering:'#cfd8dc',switches:'#dbe2cf',gyro:'#dbe2cf',cold:'#d7e6ea',pumps:'#cfd8dc',generator:'#b9c9a8',windlass:'#cfd8dc',blower:'#dfe3e4',chain:'#cbbfae',stores:'#e4ddc8',uptake:'#e9d6cc',control:'#c9d6dd',admiral:'#ecd3b4',captain:'#ecd3b4',officers:'#efe3c3',sick:'#f2dcd8',galley:'#f0d9c4',service:'#dfe8ea',offices:'#dbe2cf',mess:'#f3ead0',shops:'#e2dccb',passage:'#eceeec',gas:'#e7bf9f',water:'#cfe0e6',prison:'#cfc7c0',hangar:'#e6e3da',crane:'#d9d4c4',bridge:'#c9d6dd',fireRoom:'#f3e6df',shafts:'#cfd8dc'},
  levels:[[{name:'Fire control platform',id:'platforms',z:FC,edge:station,rooms:strip('fire')}],[{name:'Battle lookout platform',id:'platforms',z:BL,edge:lookout,rooms:strip('lookout')}],[{name:'After director platform',id:'platforms',z:D,edge:directorDeck,rooms:strip('director')},{name:'Navigating bridge',id:'bridge',z:NB,edge:nav,rooms:strip('nav')}],
    [{name:'Deck over the hangar',id:'gunDeck',z:H,edge:hangarRoof,rooms:strip('roof')},{name:'Signal bridge',id:'signalBridge',z:SB,edge:signal,rooms:strip('signal')}],[{name:'After deckhouse, middle level',id:'house',z:12.7,edge:hangarHouse,rooms:strip('middle').filter(r=>r[1]<N(95))},{name:'Below the signal bridge',id:'signalBridge',z:17.9,edge:stow,rooms:strip('stowage')}],[{name:'Communication platform',id:'comm',z:C,edge:comm,rooms:strip('comm')}],
    [{name:'Upper deck',id:'decks',z:13.1,edge:[...gallery.filter(p=>p[0]<N(56.6)),...rim.filter(p=>p[0]>=N(56.5))],rooms:strip('upper')}],
    ...[['Main deck',10.15,'main'],['Second deck',8.05,'second'],['First platform',5.6,'first'],['Second platform',4.6,'platform'],['Hold',2.9,'hold'],['Double bottom',.95,'bottom']].map(([name,z,key])=>[{name,id:'decks',hull:true,z,rooms:[...strip(key),...['first','platform','hold'].includes(key)?strip('machine'):[]],...key==='hold'&&{from:N(128.2)},...key==='bottom'&&{from:N(125)}}])]}
function strip(key){return rooms[key].map(([id,a,b,y,y2,name])=>[id,N(a),N(b),y,y2,name])}
/** Seen from above: the two catapults, which run a little inwards to the bow, and the beam of the crane, stowed across the hangar. */
ship.over=()=>[part('catapult',both(s=>{const y=x=>s*(7.55-(x-N(94.5))*.038);return [area([[N(94.5),y(N(94.5))-.5],[N(77.2),y(N(77.2))-.5],[N(77.2),y(N(77.2))+.5],[N(94.5),y(N(94.5))+.5]],PALE,{w:.5}),many(span(N(94),N(77.5),1).map(x=>[[x,y(x)-.5],[x,y(x)+.5]]),{w:.25,c:DIM})]})),part('crane',bar([N(100.6),7.85],[N(96.8),-6.8],.5,GUN))]
export const {draw,hull,kit}=steelDraw(ship)
