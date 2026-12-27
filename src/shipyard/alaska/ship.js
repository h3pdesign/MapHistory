// The hull and the rooms of the Alaska in metres, measured on her Booklet of General Plans of 1946 (archive.org, cb1bogp1946, 1:192):
// outboard and inboard profile, ten cross-sections, superstructure and all decks. n is the frame, four feet apart, counted from the bow; x starts at the sternmost point.
// Everything above the hull is traced in profile.js.
import {usGuns,usTurrets} from '../../iowa.js'
import {area,box,line,many,part,ring,span} from '../../resolution/pen.js'
import {lineAt} from '../bismarck/plan.js'
import {steelDraw} from '../steel/draw.js'
import {furnish} from '../steel/liner.js'
import {DIM,GUN,PALE,bar} from '../steel/parts.js'
import {deckAt,onHull,place as X,profile} from './profile.js'
import {rooms} from './rooms.js'

const N=n=>241.99-1.2192*n,water=9.14,L=246.66,both=f=>[1,-1].map(f)
const by=list=>{const l=[...list].sort((a,b)=>a[0]-b[0]);return n=>lineAt(l,n)},main=n=>deckAt(N(n))
/** Heights above the keel by frame: the decks, then the levels of the superstructure, which stand higher before the funnel than behind it. */
const second=by([[197.9,11.82],[178,11.84],[159,11.63],[144.8,11.55],[92.8,11.61],[71.1,11.76],[53.2,11.95],[39.1,12.21],[26.1,12.66],[15.1,13.09],[7.2,13.59],[-.7,14.12]]),third=by([[197.5,9.55],[176,9.57],[168.1,9.42],[159,9.27],[144.8,9.15],[123.3,9.18],[92.8,9.26],[53.2,9.28],[37.2,9.34],[26.1,9.63],[15.1,9.9],[7.2,10.16],[.4,10.44]])
const first=by([[190.4,7.75],[184.2,7.48],[176,7.22],[168.1,7.02],[159,6.82],[144.8,6.57],[133.1,6.61],[89,6.67],[71.1,6.73],[26.1,6.77],[1,6.82]]),platform=by([[168.1,4.65],[161.2,4.29],[152,4],[140,4],[77.1,3.8],[26.1,3.94],[7.2,3.92]]),bottom=by([[176,5.6],[168,4],[161,2.9],[154,2.1],[148.1,1.45],[144.8,.94],[123.1,.94],[92.8,1.03],[53.2,1.05],[26.1,1.13],[15,1.6],[7,2]])
const T=1,S1=16.9,AFT=[19.07,21.41,23.7],FORE=[19.78,22.3,24.66],up=i=>n=>(n>103?AFT:FORE)[i],[S2,S3,S4]=[0,1,2].map(up),[L5,L6,L7,L8,L9,L10]=[27.2,29.5,31.7,34.1,36.3,38.6]
const stern=[[0,14.6],[.39,14.19],[.52,12.99],[.77,11.79],[1.15,9.55],[1.3,8.2],[1.9,7.83],[5.37,7.34],[9.59,6.78],[14.71,6.08],[19.38,5.75],[24.38,4.93],[31.01,4.29],[37.04,3.48],[41.25,2.89],[46.6,2.2],[54.09,1.25],[61.32,.33],[65.09,0]],stem=[[240.91,0],[241.36,.3],[241.81,.6],[242.04,1.21],[242.04,6.91],[241.99,10.51],[242.04,12.01],[242.26,12.92],[242.79,14.09],[243.32,14.79],[243.77,15.39],[244.52,16.29],[245.12,17.04],[245.8,17.87],[246.36,18.55],[L,18.8]]
/** Cross-sections: frame, then [height, half breadth]. Ten are on the plan, those marked with 0 are worked out between them from the tanks and the decks. */
const table=[
  [196.5,[[7.9,.05],[8.6,2.2],[9.6,4.6],[11.5,6],[14.6,6.2]],0],
  [191,[[6.97,.25],[7.1,1],[7.6,2.8],[8.25,5],[9,6.4],[9.65,6.9],[11.65,7.38],[13.8,7.58],[14.65,7.6]]],
  [184,[[6.15,.53],[6.35,1.36],[6.75,3],[7.1,4.1],[7.45,5.2],[7.9,6.2],[8.45,7.25],[8.9,7.81],[9.8,8.16],[12,8.64],[13.3,8.83],[14.6,9.15]]],
  [176,[[4.7,.5],[5.2,2],[5.7,3.6],[6.3,5.4],[7,7.1],[7.7,8.2],[8.5,8.9],[10,9.5],[12,10],[14.45,10.5]],0],
  [168,[[3.5,.5],[3.7,2],[4,3.4],[4.5,5.5],[5,7.2],[5.5,8.3],[6.3,9.3],[7.2,9.9],[8,10.1],[10,10.6],[12,11.2],[14.4,11.6]],0],
  [161,[[2.35,.8],[2.6,2.6],[3,4.6],[3.5,6.8],[4,8.3],[4.5,9.4],[5.5,10.3],[7,10.8],[8,11],[10,11.5],[12,12],[14.35,12.35]],0],
  [154,[[1.28,1],[1.5,3],[1.8,5.4],[2.3,7.5],[2.8,8.6],[3.5,10],[4.2,10.9],[5,11.2],[6.9,11.6],[8,11.85],[10,12.3],[12,12.75],[14.35,13]],0],
  [140,[[.1,1.5],[.3,4],[.6,6.4],[1,8],[1.4,8.9],[2,9.9],[3,11],[4,11.7],[5,12.1],[6.8,12.5],[8,12.85],[10,13.3],[12,13.5],[14.35,13.6]],0],
  [126,[[.05,.7],[.1,2.2],[.25,5.06],[.5,6.95],[.75,8.23],[1,9.07],[1.4,9.75],[1.95,10.57],[2.8,11.25],[3.5,11.6],[4.35,11.98],[5,12.16],[6.5,12.54],[8.2,12.88],[9.5,13.14],[11.8,13.47],[14.25,13.67]]],
  [112,[[.05,1.3],[.15,4.09],[.3,6.4],[.5,8.56],[.75,10],[1,10.79],[1.5,11.49],[2,11.91],[3,12.25],[4.3,12.43],[6,12.76],[8,13.1],[9.4,13.44],[11.8,13.69],[14.3,13.84]]],
  [93,[[.05,2.9],[.15,5.8],[.35,8.1],[.6,9.47],[.9,10.47],[1.4,11.2],[2,11.69],[3.3,12],[5,12.32],[7.1,12.73],[9.3,13.15],[11,13.48],[13,13.6],[14.25,13.6]]],
  [77,[[.03,1.6],[.15,3.5],[.4,5.5],[.7,7.2],[1.2,8.6],[1.9,9.9],[2.8,10.6],[4.5,11.1],[7,11.8],[9.5,12.6],[12,12.85],[14.45,12.95]],0],
  [62,[[.1,1.6],[.35,3.1],[.7,4.5],[1.2,5.9],[1.9,7.1],[2.8,8],[4.2,8.9],[6.9,10.1],[9.4,11.1],[12,11.55],[14.7,11.7]],0],
  [49,[[.04,.9],[.25,1.7],[.6,2.6],[1.1,3.6],[1.8,4.7],[2.7,5.6],[4.1,6.5],[6.9,7.85],[9.4,8.95],[12.1,9.9],[15.1,10.2]],0],
  [39,[[.05,.71],[.4,1.62],[.8,2.33],[1.3,2.93],[1.9,3.65],[2.6,4.26],[3.6,4.86],[4.3,5.24],[5.4,5.77],[6.5,6.2],[7.5,6.45],[9.4,6.72],[10.8,6.9],[12.1,7.1],[13,7.39],[14.35,8.03],[15,8.46],[15.55,8.95]]],
  [20,[[0,.65],[.2,.8],[.6,1.26],[1,1.59],[1.5,1.94],[2.2,2.31],[3,2.56],[3.9,2.69],[5,2.8],[6.7,2.92],[8,2.96],[9.8,3.02],[11,3.15],[12,3.33],[13,3.6],[14.3,4.1],[15,4.54],[16,5.41],[16.85,6.29]]],
  [16,[[.1,.71],[.6,1.09],[1.1,1.47],[1.7,1.81],[2.4,2.1],[3,2.22],[4,2.28],[7,2.3],[10,2.31],[11,2.37],[12,2.52],[13.3,2.95],[14,3.31],[15,3.96],[16,4.79],[17.1,5.8]]],
  [14.5,[[.05,.71],[.5,1.01],[1,1.44],[1.6,1.77],[2.3,2.01],[3,2.13],[7,2.17],[10,2.15],[11,2.18],[12,2.3],[13,2.52],[14,2.95],[15,3.6],[16,4.38],[17,5.44]]],
  [6,[[.05,.73],[.3,.91],[.7,1.21],[1.3,1.44],[2,1.51],[3.2,1.48],[4,1.4],[5.5,1.2],[6.8,1.05],[8,.95],[10,.89],[11,.88],[12,.98],[13.8,1.41],[15,2],[16.5,2.72],[17.8,3.95]]],
  [2,[[.1,.35],[.7,.75],[1.5,.95],[2.5,.95],[4,.8],[6,.55],[8,.42],[10,.38],[12,.45],[14,.9],[16,1.75],[18.1,3]],0]]
const cuts=[[.3,[[14.2,.02],[14.7,3]]],...table.map(([n,p])=>[N(n),p]),[L,[[18.4,.02],[18.8,.1]]]].sort((a,b)=>a[0]-b[0])
const at=list=>list.map(([n,y])=>[N(n),y]).sort((a,b)=>a[0]-b[0])
const rim=[[0,.3],[.35,3.6],[1,4.5],...at([[193.9,6.75],[190.9,7.65],[183,9.35],[176,10.5],[168,11.6],[161,12.35],[154,13],[147,13.4],[140,13.6],[130,13.7],[112,13.84],[95,13.7],[89,13.5],[80,13.2],[71,12.6],[62,11.7],[56,11.1],[49,10.2],[44,9.65],[37,8.7],[30,7.85],[23,6.8],[15,5.75],[7,4.4],[2,3],[0,2.35],[-2.5,1.1]]),[L,.1]],f=x=>1-x/L
const form=(z,z2,edge,id,how)=>[z-water,z2-z,edge.map(([x,h])=>[f(x),h]),how,id]
/** Outlines from above: pixels of sheets 3 and 4, counted by the frames of each view. */
const plan=c=>(...l)=>l.map(([x,h])=>[N((c-x)/74.7),h/61.3]),p1=plan(16274),p2=plan(16250),p3=plan(21065),pa=plan(21074),p4=plan(14349),pb=plan(14352),p5=plan(21525),p6=plan(15693),p7=plan(10869),p8=plan(22500),p9=plan(18695)
const houseA=at([[139,1.5],[134,8],[120,8],[104,7.5]]),houseB=at([[98,9.8],[80,9.6],[70,9],[58,6.3]])
const deck1A=p1([5690,110],[5900,230],[6080,170],[6400,170],[6420,640],[6780,640],[6800,560],[6980,560],[7000,830],[7470,830],[7480,370],[7740,370],[7760,540],[8330,540]),deck1B=p1([9130,620],[9780,620],[9800,810],[10280,810],[10310,560],[10950,530],[11700,470],[11820,380]),house1A=p1([5760,120],[6060,160],[7560,150],[8320,200]),house1B=p1([9130,620],[9750,620],[9950,430],[10720,420],[10980,330],[11000,120])
const deck2A=p2([5720,110],[5860,220],[6020,130],[6780,130],[6800,520],[7050,520],[7110,215],[7820,215],[7880,380],[8040,460],[8130,400],[8190,140],[8270,115]),deck2B=p2([9100,605],[9800,605],[9900,420],[10780,410],[10960,280],[11050,220],[11052,120]),house2A=p2([6180,140],[7050,140]),house2B=p2([9170,145],[10500,145])
const deck3A=pa([10900,10],[11010,120],[11180,150],[11230,290],[11350,270],[11400,200],[11600,200],[11650,230],[11800,230],[11890,150],[12000,100]),deck3B=p3([13980,140],[14165,140],[14168,390],[14250,390],[14260,330],[14700,310],[15100,310],[15250,200],[15400,110],[15450,5]),house3A=pa([11000,60],[11090,100],[11568,90],[11758,140],[11886,140]),house3B=p3([13977,138],[15019,138])
const deck4A=pb([4850,20],[4900,90],[5000,110],[5020,290],[5110,290],[5130,110],[5180,40]),deck4B=p4([7250,140],[7500,140],[7520,330],[7700,350],[7830,220],[7850,130],[8140,90],[8150,140],[8290,140],[8310,40],[8450,50]),house4=p4([7250,140],[7635,140]),guns4=p4([7807,88],[8089,88],[8090,140],[8297,140])
const deck5=p5([14430,140],[14460,210],[14510,280],[14580,210],[14600,145],[14800,145]),front5=p5([14990,90],[15270,90],[15280,140],[15470,140],[15500,60]),deck6=p6([8595,130],[8640,143],[8930,143],[8960,110]),deck7=p7([3575,150],[3580,195],[3770,195],[3775,237],[4090,237],[4330,10]),house7=p7([3620,144],[4000,144],[4270,20]),deck8=p8([15130,10],[15260,125],[15390,125],[15400,145],[15450,150],[15720,150],[15740,60],[15830,60],[15870,10]),house8=p8([15407,125],[15729,125]),house9=p9([11580,60],[11610,110],[11870,110],[11900,70]),deck10=p9([11330,20],[11560,100],[11770,210],[11950,180],[12120,15])
const own=[[[0,[[4.4,3.6],[2.6,4.05],[-.2,5],[-7.4,3.6],[-8,0]]],[2.95,[[2.6,4],[-.2,4.9],[-7.4,3.55],[-8,0]]]],[-6.4,4,1.7,1.2,1.5,1.3],2.35]
/** Guns by frame, breadth and height of their foot. */
const gun=(type,n,y,z,dir)=>{const x=N(n);return [f(x),y,z-water-(deckAt(x)-deckAt(0)),dir,type]},pair=(type,n,y,z,dir)=>both(s=>gun(type,n,s*y,z,dir))
const quads=[[2.9,0,main(2.9)+1.3,0],[178.2,6.1,main(178)+1.3,180],[195.4,3.7,main(195)+1.3,180],[77.6,5.1,21,0],[87.3,6.4,22.5,0],[78.4,0,27.3,0],[125.4,5.9,21.5,180],[129.7,7.9,18,180]]
const lights=[[23.5,5,0],[26,5.2,0],[59.4,10.05,0],[62,10.6,0],[75.7,11.9,0],[78.2,12.15,0],[109.4,12.4,180],[112,12.4,180],[115.6,12.3,180],[126.2,12.2,180],[128.8,12.2,180],[135.5,11.1,180],[138,11.1,180],[161.5,9.7,180],[164,9.3,180]]
const model={L,B:27.68,deck:[[0,deckAt(0)-water]],sheer:span(0,1,.02).map(q=>[q,deckAt(L*(1-q))-deckAt(0)]),lines:rim.map(([x,y])=>[f(x),y,y]).reverse(),
  guns:[gun('t12',49.1,0,15.75,0),gun('t12',61.9,0,18.6,0),gun('t12',149,0,15.55,180),gun('u38',72.4,0,S2(72)+.4,0),...pair('u38',83.6,11,S1+.3,0),...pair('u38',120.5,11.2,S1+.3,180),gun('u38',139,0,S2(139)+.3,180),...quads.flatMap(([n,y,z,d])=>y?pair('u40',n,y,z,d):[gun('u40',n,0,z,d)]),
    ...lights.flatMap(([n,y,d])=>pair('u20',n,y,main(n)+.2,d)),...pair('u20',112.8,7.4,S1+.2,180),...pair('u20',107.7,7.4,S1+.2,0)],
  funnels:[[f(N(111.9)),8.4,4.8,33.4-water]],masts:[[f(N(98.6)),52.9-water,'t'],[f(N(107.2)),43.7-water,'t']],
  forms:[form(14.3,S1-.1,houseA,'house'),form(14.3,S1-.1,houseB,'house'),form(S1-.1,S1,deck1A,'gunDeck','slab'),form(S1-.1,S1,deck1B,'gunDeck','slab'),form(S1,AFT[0]-.1,house1A,'house'),form(S1,FORE[0]-.1,house1B,'hangar'),form(AFT[0]-.1,AFT[0],deck2A,'gunDeck','slab'),form(FORE[0]-.1,FORE[0],deck2B,'gunDeck','slab'),
    form(AFT[0],AFT[1]-.1,house2A,'house'),form(FORE[0],FORE[1]-.1,house2B,'house'),form(AFT[1]-.1,AFT[1],deck3A,'platforms','slab'),form(FORE[1]-.1,FORE[1],deck3B,'flagBridge','slab'),form(AFT[1],AFT[2]-.1,house3A,'house'),form(FORE[1],FORE[2]-.1,house3B,'flagBridge'),form(AFT[2]-.1,AFT[2],deck4A,'platforms','slab'),form(FORE[2]-.1,FORE[2],deck4B,'platforms','slab'),
    form(FORE[2],L5-.1,house4,'tower'),form(FORE[2],L5-.1,guns4,'house'),form(L5-.1,L5,deck5,'platforms','slab'),form(L5-.1,L5,front5,'platforms','slab'),form(L5,L6-.1,p5([14428,143],[14795,143]),'tower'),form(L6-.1,L6,deck6,'platforms','slab'),form(L6,L7-.1,p6([8602,143],[8951,143]),'tower'),form(L7-.1,L7,deck7,'bridge','slab'),form(L7,L8-.1,house7,'bridge'),form(L8-.1,L8,deck8,'platforms','slab'),
    form(L8,L9-.1,house8,'tower'),form(L9,L10-.1,house9,'tower'),form(L10-.1,L10,deck10,'platforms','slab'),form(28.8,28.9,p6([7170,100],[7200,250],[7270,285],[7340,250],[7400,190],[7560,190],[7700,120]),'platforms','slab'),form(AFT[2],28.4,at([[127.4,1.6],[125.8,1.65],[124.2,1.6]]),'tower'),form(L10,40.6,at([[93.7,1.5],[92.4,1.6],[91.1,1.5]]),'tower'),form(FORE[2],26,at([[79.6,1.3],[78.4,1.5],[77.2,1.3]]),'house')],
  finders:[[f(N(92.4)),40.6-water,1.7,4,0,1.6],[f(N(125.9)),28.4-water,1.7,4,0,1.6]],balls:[],lamps:[...both(s=>[f(N(112.8)),s*3.6,28.9+1.2-water]),...both(s=>[f(N(93.6)),s*3.8,L5+1.1-water])],
  drums:[...quads.flatMap(([n,y,z])=>(y?both(s=>s*y):[0]).map(q=>[f(N(n)),q,z-1.3-water,z-water,2.8,2.8,'open'])),[f(N(84.9)),0,FORE[2]-water,27.6-water,1.4,1.4],[f(N(84.9)),0,27.6-water,30.3-water,2,1.9],[f(N(133)),0,AFT[1]-water,24-water,1.4,1.4],[f(N(133)),0,24-water,26.7-water,2,1.9]],
  struts:[[[f(N(98.6)),0,38-water],[f(N(98.6)),0,52-water],.2],[[f(N(107.2)),0,30-water],[f(N(107.2)),0,43-water],.18]],craft:[],aircraft:[]}

/* ---- from the lists of rooms to the sections ---- */
const fill={officers:'cabin',captain:'cabin',admiral:'cabin',sick:'cabin',prison:'cabin',crew:'bunk',mess:'dining',galley:'galley',stores:'shelves',cold:'shelves',uptake:'uptake',shops:'bench',laundry:'bench',gas:'gas',oil:'oil',water:'water',void:'void',boiler:'boiler',turbine:'turbine',gear:'gear',generator:'generator',magazine:'magazine',handing:'magazine',hangar:'hangar',foam:'shelves',chain:'chain',windlass:'winch',blower:'winch',pumps:'pumps',steering:'steering',radio:'radio',control:'plot',plot:'plot',gyro:'plot',switches:'plot',offices:'office',machinery:'engine'}
const of=v=>typeof v==='function'?v:()=>v,place=(list,z,z2)=>list.map(([id,a,b,y,y2,name])=>[id,N(a),N(b),of(z)((a+b)/2)+.05,of(z2)((a+b)/2)-.1,fill[id]||'room',y,y2,name]).filter(r=>r[4]-r[3]>.5)
// The seven machinery rooms are drawn on two or three of the plans, for they are that high. Each is taken from one list only.
const low=['plat1','plat2','hold'],engineRoom=r=>/ire room No|engine room|Evaporator room|diesel generator/.test(r[5]),halfHigh=rooms.plat2.filter(r=>/Evaporator|diesel generator/.test(r[5])),full=rooms.plat1.filter(r=>r[0]==='machinery')
// The tanks and cells in the side are drawn by the walls, so the lists of the lowest decks give only what lies inside them.
const rest=key=>rooms[key].filter(r=>!(low.includes(key)&&(engineRoom(r)||r[1]<=154&&r[2]>=44&&['oil','void','water'].includes(r[0])&&Math.min(Math.abs(r[3]),Math.abs(r[4]))>(key==='hold'?4:5))))
const FLAT=4.6,FLOOR=1.7,rise={boiler:[2.2,8.7],turbine:[FLAT,8],gear:[FLOOR,7.4]},engines=rooms.machines.map(r=>place([r],...rise[r[0]])[0])
// Boilers and turbines stand off the middle: the lengthwise section shows those to port.
const behind=engines.filter(r=>r[6]>0).map(([id,a,b,z,z2,f,,,name])=>[id,a,b,z,z2,f,0,0,name])
const holds=[...place(full,T,third),...place(halfHigh,T,first),...behind,...engines,...place(rest('hold'),bottom,platform),...place(rest('plat2'),platform,first),...place(rest('plat1'),first,third),...place(rooms.third,third,second),...place(rooms.second,second,main)]
/** The armoured conning tower, an oval on the third level. */
const TOWER=['conning',79.7,76.9,-2.3,2.3,'Conning tower']
const topHolds=[...place(rooms.main,main,S1),...place(rooms.sup1,S1,S2),...place(rooms.sup2,S2,S3),...place([...rooms.sup3,...rooms.aft3,TOWER],S3,S4),...place(rooms.sup4,S4,L5),...place(rooms.sup5,L5,L6),...place(rooms.sup6,L6,L7),...place(rooms.sup7,L7,L8),...place(rooms.sup8,L8,L9),...place(rooms.sup9,L9,L10)]
const thin={w:.3},bench=(a,b,z)=>span(a+.5,b-1.6,2.6).map(q=>[box(q,z+.8,q+1.6,z+.92,'#b98d5d',thin),many([[[q+.2,z],[q+.2,z+.8]],[[q+1.4,z],[q+1.4,z+.8]]],{w:.4}),ring(q+.9,z+1.15,.2,{f:PALE,w:.25})])
const inRoom={...Object.fromEntries(['cabin','bunk','dining','galley','shelves','uptake','winch'].map(k=>[k,furnish[k]])),bench,engine:(a,b,z)=>[line([[a,z+FLOOR-T],[b,z+FLOOR-T]],{w:.6}),line([[a,z+FLAT-T],[b,z+FLAT-T]],{w:.6})],
  gear:(a,b,z,z2)=>[ring((a+b)/2,z+(z2-z)*.55,Math.min((b-a),(z2-z))*.42,{f:PALE,w:.6}),ring((a+b)/2,z+(z2-z)*.55,.35,{f:DIM,w:.4}),span(0,11,1).map(i=>{const q=i*Math.PI/6,r=Math.min(b-a,z2-z)*.42,c=[(a+b)/2,z+(z2-z)*.55];return line([[c[0]+Math.cos(q)*.4,c[1]+Math.sin(q)*.4],[c[0]+Math.cos(q)*r,c[1]+Math.sin(q)*r]],{w:.25})})]}
const deckLine=(a,b,z,w)=>['decks',[a,...span(Math.ceil(b)+1,Math.floor(a)-1,3).reverse(),b].map(n=>[N(n),of(z)(n)]),w]
/** A turret turns with its floors; the shells stand on two of them, the powder comes from the magazines round the foot. */
const pit=(gun,name,floors,foot,shells=floors.slice(2,4))=>({gun,name,r:4.77,wall:.305,stalk:1.2,floors,foot,shells,charges:[foot]})
/** The two walls against torpedoes at 6.7 m above the keel. */
const skins=[[154,8.7,9.9],[151,8.8,10.05],[146,9,10.2],[142,9.2,10.4],[136,9.5,10.5],[133,9.6,10.7],[84,9.6,10.7],[80.5,9.1,10.3],[74,8.2,9.5],[68.5,7.8,9],[64,7.4,8.6],[59,6.9,8.1],[52.5,6,7.2],[47,5.2,6.4],[44,4.9,6.1]],walls=[1,2].map(i=>({at:6.7,lean:.15,to:9.2,list:at(skins.map(q=>[q[0],q[i]]))}))
const smoke=(...p)=>p.map(([n,z])=>[N(n),z]),frame=x=>Math.round((241.99-x)/1.2192)
export const ship={model,profile,name:'USS Alaska',ownStaffs:true,water,base:water,height:58,tall:47,at:N(92),gunTypes:{t12:[13,9.6,2.95,3,8.44,.4,140],u38:usGuns.u38,u40:usGuns.u40,u20:usGuns.u20},ids:{t12:'turret',u38:'second',u40:'medium',u20:'light'},turrets:{t12:own,u38:usTurrets.u38},
  colours:{hull:'#7b8892',house:'#98a5ae',deck:'#c0ab87',roof:'#8c99a3',funnel:'#98a5ae',slab:'#8c99a3'},bottom:'#7d3f38',stern,stem,cuts,asPlanned:true,abreast:1,furnish:inRoom,across:{...inRoom,engine:null},fills:{bunk:'#efe9d6',dining:'#f3ead0',galley:'#f0d9c4',shelves:'#e9e2cd',uptake:'#ecd9cf',winch:'#dfe3e4',bench:'#e6dfcf',gas:'#f3dccb',water:'#dbe9ee',pumps:'#d8e0e4',engine:'#f1efe6',gear:'#c3ced4',hangar:'#e8ebe6'},
  tank:[N(154),N(44),T],holds,topHolds,bulkheadTop:14.3,platforms:[deckLine(197.7,-.6,second),deckLine(197.3,.4,third),deckLine(190,133,first),deckLine(89,.2,first),deckLine(168,140,platform),deckLine(77,2,platform)],
  bulkheads:[...[193.5,188.5,182.5,175.8,168,161].map(n=>[N(n),second(n)]),...[154,148,140,133,123,117,111,101,95,89,84,77,71,62,56,49,44].map(n=>[N(n),second(n)]),...[37,30,23,15,7].map(n=>[N(n),main(n)])],sections:[[N(197.9),N(133),'C'],[N(133),N(89),'B'],[N(89),N(-3),'A']],place:x=>`Frame ${frame(x)}`,where:x=>[`Frame ${frame(x)}`,`Spant ${frame(x)}`],
  walls,wallFill:['void','oil'],torpedoWall:0,plates:[['belt',N(154),N(44),7,11.6,229,.05,.05,'',127]],
  deckPlates:[['weatherDeck',N(154),N(44),14.33,36],['armourDeck',N(154),N(44),11.65,102],['splinterDeck',N(154),N(44),9.22,16,null,'low'],['armourDeck',N(188.9),N(182.9),11.85,102]],endPlates:[['endBulkhead',N(154),4.1,11.55,260],['endBulkhead',N(44),3.9,12.05,260]],thick:{turret:'127-325',barbette:'278-330'},boxes:[['conning',N(79.7),N(76.9),22.3,24.66,269],['steeringArmour',N(188.9),N(182.9),7.6,9.7,270]],
  pits:[pit(0,'1',[15.71,12.94,10.89,9.06,6.51],3.6),pit(1,'2',[18.57,15.58,13.49,11.57,9.28],6),pit(2,'3',[15.52,12.85,10.87,8.65,6.39],3.8)],show:1,shell:{r:.1524,l:1.372,kinds:[[1.372,'#5d6b52']],charge:[[.4,.16],[.8,.16]]},
  uptakes:[smoke([122.6,9.4],[111.5,9.4],[111.5,31],[115.8,31],[116,17],[117,14.6],[122.6,14]),smoke([100.6,9.4],[91.5,9.4],[91.5,14],[105,14.1],[107,17],[107.8,31],[111.3,31],[111.3,11.8],[100.6,11.8])],
  shafts:[[[22.8,3.2],[N(126),3.4]],[[37.4,2.9],[N(106),3.4]]],screws:[{x:23.8,y:3.4,z:3.2,r:2.185,blades:4,shaft:14,rise:.3},{x:37.2,y:7.6,z:2.9,r:2.185,blades:4,shaft:10,rise:.2}],
  rudders:[{x:9.63,x2:18.86,y:0,z:.15,z2:6.8,side:[[9.63,6.8],[15.92,5.94],[16.5,3.39],[18.86,3.34],[18.1,.13],[10.6,.15]]}],keels:[N(125),N(66),1],
  zones:[['directors',N(86.5),N(83.4),27,30.5],['directors',N(134.6),N(131.4),23.9,26.8],['tower',N(86.5),N(83.4),24,27.6],['tower',N(134.6),N(131.4),21,24]],onSide:onHull,aerials:[],rails:[[1,N(150)],[N(140),N(65)],[N(38),N(1)]],man:N(30),
  capstans:[[N(20.7),3.1],[N(167.3),0]],hatches:[[N(193.8),0],[N(172.8),4.6],[N(164.6),1.9],[N(141.4),6.3],[N(104.6),8.4],[N(35.3),.7],[N(14.5),3.2]],breakwaters:[[[N(41.2),0],[N(42.8),6]]],
  tones:{hangar:'#e8ebe6',foam:'#d9e4d6',machinery:'#f1efe6',gear:'#c3ced4',handing:'#e0d3a4',steering:'#cfd8dc',switches:'#dbe2cf',gyro:'#dbe2cf',cold:'#d7e6ea',pumps:'#cfd8dc',generator:'#b9c9a8',windlass:'#cfd8dc',hoist:'#cfd8dc',blower:'#dfe3e4',chain:'#cbbfae',stores:'#e4ddc8',uptake:'#e9d6cc',control:'#c9d6dd',admiral:'#ecd3b4',captain:'#ecd3b4',officers:'#efe3c3',sick:'#f2dcd8',galley:'#f0d9c4',service:'#dfe8ea',laundry:'#dfe8ea',offices:'#dbe2cf',mess:'#f3ead0',shops:'#e2dccb',passage:'#eceeec',lift:'#d9d4c4',shaft:'#e6e3da',gas:'#e7bf9f',water:'#cfe0e6',prison:'#cfc7c0',bridge:'#c9d6dd',flagBridge:'#c9d6dd',tops:'#c9d6dd',conning:'#b9c1c6'},
  levels:[...[['Air defence platform','platforms',L10,deck10],['Surface lookout station','tops',L9,house9,'sup9'],['Main battery control','plot',L8,deck8,'sup8'],['Navigating bridge','bridge',L7,deck7,'sup7'],['Sea cabins','tower',L6,deck6,'sup6'],['Fifth superstructure deck','platforms',L5,deck5,'sup5']].map(q=>[level(...q)]),
    [level('Top of the after station','platforms',AFT[2],deck4A),level('Top of the conning tower','platforms',FORE[2],deck4B,'sup4')],[level('After air defence level','conning',AFT[1],deck3A,'aft3'),level('Flag bridge and conning tower','flagBridge',FORE[1],deck3B,'sup3')],
    [level('Second superstructure deck aft','gunDeck',AFT[0],deck2A,'sup2',n=>n>103),level('Second superstructure deck forward','gunDeck',FORE[0],deck2B,'sup2',n=>n<=103)],[level('First superstructure deck aft','gunDeck',S1,deck1A,'sup1',n=>n>103),level('First superstructure deck forward','gunDeck',S1,deck1B,'sup1',n=>n<=103)],
    ...[['Main deck',14.2,'main'],['Second deck',11.7,'second'],['Third deck',9.3,'third'],['First platform',6.9,'plat1'],['Second platform',5.6,'plat2'],['Hold',3.2,'hold'],['Double bottom',1.2,'bottom']].map(([name,z,key])=>[{name,id:key==='main'?'upperDeck':'decks',hull:true,z,rooms:[...strip(key),...key==='hold'?strip('machines'):[]],...{plat1:{from:N(191),to:N(0)},plat2:{from:N(179),to:N(0)},hold:{from:N(166),to:N(0)},bottom:{from:N(153.5),to:N(2)}}[key]}])]}
function strip(key,which=()=>true){return [...rooms[key],...key==='sup3'?[TOWER]:[]].filter(r=>which(r[1])&&r[0]!=='foam').map(([id,a,b,y,y2,name])=>[id,N(a),N(b),y,y2,name])}
function level(name,id,z,edge,key,which){return {name,id,z,edge:[...edge].sort((a,b)=>a[0]-b[0]),rooms:key?strip(key,which):[]}}
/** Seen from above: catapults on both sides amidships, the cranes behind them, two whaleboats at the funnel. */
ship.over=()=>[part('boats',both(s=>area([[N(123.4),s*5.2],[N(122),s*4.3],[N(119),s*4.2],[N(117.4),s*5],[N(119),s*5.8],[N(122),s*5.9]],'#e6cfa3',{w:.5}))),
  part('catapult',both(s=>[ring(N(97.6),s*12,1.15,{f:DIM,w:.5}),bar([N(104.5),s*12],[N(86.3),s*12],1.35,PALE,{w:.5}),many(span(0,22,1).map(i=>{const x=N(104.5)+i;return [[x,s*11.4],[x,s*12.6]]}),{w:.25,c:DIM})])),
  part('crane',both(s=>[ring(N(110.2),s*5.1,1.1,{f:DIM,w:.5}),bar([N(110.2),s*5.1],[N(127.5),s*2.6],.7,GUN)]))]
export const {draw,hull,kit}=steelDraw(ship)
