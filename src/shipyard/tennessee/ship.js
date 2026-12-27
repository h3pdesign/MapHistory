// The hull and the rooms of the Tennessee in metres, measured on her Booklet of General Plans of 1945 (archive.org, bb43bogp1945, 1:192): outboard and
// inboard profile, all decks and bridges. The plans have no cross-sections. n is the frame, four feet apart, counted from the forward perpendicular;
// x starts at the after one, where the stern ends. Everything above the hull is traced in profile.js.
import {usGuns,usTurrets} from '../../iowa.js'
import {area,box,line,many,part,ring,span} from '../../resolution/pen.js'
import {lineAt} from '../bismarck/plan.js'
import {steelDraw} from '../steel/draw.js'
import {furnish} from '../steel/liner.js'
import {DIM,GUN,PALE,bar,man} from '../steel/parts.js'
import {onHull,profile} from './profile.js'
import {rooms} from './rooms.js'

const N=n=>182.88-1.2192*n,water=10.1,L=190.2,both=f=>[1,-1].map(f),step=N(88)
/** Heights of the decks above the keel: inner bottom, second and first platform, third, second, main, upper and superstructure deck. */
const T=.97,P=3.95,F=6.5,D=9.45,S=11.9,M=14.4,U=16.8,O=19
/** The levels of the forward tower from the signal bridge to the director, then those of the after one. */
const SB=21.5,QD=23.8,AA=26.1,FB=28.35,AS=30.5,CS=32.75,FC=35,DS=37.5,TOP=39.2,A1=21.35,A2=23.65,A3=26.65,A4=29.2,A5=30.7
const stern=[[1.1,M],[.4,12],[0,9.6],[.1,8.4],[.9,7.2],[2.4,6.9],[6.6,6.75],[6.95,6.5],[6.96,3.25],[14.2,3.2],[17.3,0]]
const stem=[[182.4,0],[182.88,.2],[182.88,9.4],[183.1,10],[183.6,11],[184.2,12],[185.7,13],[187.3,14.2],[188.4,14.8],[189.2,15.8],[190.2,U]]
/** Half breadths of the outside by frame, blister included: at 2.2 and 3.7 m, on the second and first platform, the third, the second and the main deck, on the upper deck. */
const heights=[2.2,3.7,4.2,F,D,S,M,U],hold=[[138,1.9],[134.9,4.6],[131,6.37],[128,7.5],[125,8.55],[122,9.45],[119,10.28],[115,11.2],[112,11.88],[109.5,12.45],[109,13.8],[108,14.4],[105,15.55],[103,16.02],[99,16.62],[95,16.9],[90,17.1],[80,17.2],[70,17.15],[65,17.02],[60,16.78],[56,16.49],[52,16.03],[48,15.38],[44,14.47],[40,13.39],[35,11.6],[31,9.75],[28,8.7],[24,7.42],[20,6.07],[16,4.76],[12,3.51],[8,2.4],[5,1.66],[3,1.21],[1,.7]]
const breadths=[hold.map(([n,y])=>[n,y*(n<109.2&&n>31?.965:.9)]),hold,
  [[144.3,1.4],[140,2.9],[137,3.85],[134,5.2],[131,6.5],[128,7.7],[125,9.9],[122,11],[120,12.5],[117,13.85],[115,14.5],[112,15.26],[109,15.8],[106,16.22],[103,16.53],[99,16.83],[95,17.04],[90,17.15],[70,17.17],[65,17.05],[60,16.8],[56,16.5],[52,16.1],[48,15.6],[44,14.82],[40,13.9],[36,12.8],[32,11.5],[28,9.95],[24.1,8.1],[23.9,7.6],[20,6.2],[16,4.86],[12,3.65],[8,2.5],[5,1.7],[3,1.25],[1,.78]],
  [[148.5,.15],[146,.76],[144,1.5],[142,2.4],[139,3.9],[137,5],[134,6.4],[131.1,7.6],[130.9,9.04],[128,10.02],[125,11.96],[122,13],[119,13.9],[115,14.87],[112,15.42],[109,15.86],[106,16.2],[103,16.48],[99,16.76],[95,17],[90,17.16],[75,17.21],[65,17.09],[60,16.85],[56,16.57],[52,16.15],[48,15.6],[44,14.85],[40,13.84],[36,12.73],[32,11.5],[28,9.95],[24,8.4],[20,6.7],[16,4.92],[12,3.47],[8,2.14],[5,1.27],[2,.45]],
  [[149.9,.1],[146,2.3],[144,3.51],[142,4.44],[139,5.76],[137,6.6],[134,7.75],[131.4,8.7],[128,10.5],[125,11.91],[122,13.02],[119,13.95],[115,14.91],[112,15.46],[109,15.95],[106,16.32],[103,16.62],[99,16.9],[95,17.11],[90,17.23],[80,17.3],[70,17.27],[65,17.2],[60,16.93],[56,16.65],[52,16.2],[48,15.63],[44,14.9],[40,13.89],[36,12.75],[32,11.44],[28,10],[24.3,8.61],[22,7.67],[20,6.8],[16,4.92],[12,3.49],[8,2.17],[5,1.25],[3,.7],[1,.17]],
  [[149.8,.1],[148,1.3],[146,2.86],[144,3.91],[142,4.98],[139,6.4],[137,7.28],[134,8.47],[131,9.63],[128,10.93],[125,12.12],[122,13.13],[119,14.02],[115,14.96],[112,15.5],[109,15.95],[106,16.32],[103,16.63],[99,16.94],[95,17.16],[90,17.29],[80,17.38],[70,17.37],[65,17.2],[60,17.01],[56,16.6],[52,16.15],[48,15.66],[45,15.1],[40,13.95],[35,12.5],[30,10.9],[24,8.7],[20,7],[16,5.23],[12,3.74],[8,2.4],[5,1.45],[3,.86],[1,.3],[-.6,.05]],
  [[149.2,.5],[148,1.3],[146,2.65],[144,3.95],[142,5.28],[139,6.65],[137,7.46],[134,8.57],[131,9.61],[128,10.96],[125,12.13],[122,13.11],[119,13.94],[115,14.82],[112,15.38],[109,15.87],[106,16.28],[103,16.6],[99,16.91],[95,17.14],[90,17.27],[80,17.39],[70,17.3],[65,17.19],[60,16.97],[56,16.45],[52,16.1],[50,15.85],[46,15.2],[42,14.3],[40,13.7],[36,12.65],[32,11.35],[28,10.03],[24.3,8.79],[20,7.59],[16,6.41],[12,5.19],[8,3.93],[5,2.95],[2,2],[0,1.3],[-2,.65],[-3.6,.1]],
  [[88,17],[70,17],[61,17.02],[59,16.75],[56,15.5],[52,13.71],[51,13.25],[48,12.97],[44,12.59],[40,12.18],[36,11.69],[32,11.13],[28,10.49],[24.3,9.65],[22,9.37],[20,8.94],[16,8.05],[12,7.04],[8,5.87],[5,4.9],[3,4.19],[1,3.44],[-2,2.15],[-4.4,.85],[-5.7,.2]]]
/** Forward the blister ends as a shelf on the main deck: the old side above it. */
const shelf=[[57,16.2],[56,15.4],[52,13.6],[48,12.9],[43,12.45],[38,11.9],[30,10.4],[26,9.15]]
/** Half breadth at a frame, nothing where the hull does not reach that height. */
const wide=(list,n)=>{const l=[...list].reverse();return n<l[0][0]||n>l.at(-1)[0]?null:lineAt(l,n)}
const low=x=>Math.max(0,lineAt([...stern.slice(3),...stem],x))
const frames=[149.65,149,148,147,146,145,144,142,140,138,136,135,132,131.2,130.8,128,125,122,120,116,113,110,109.2,108,106,104,101,98,95,92,88.01,87.99,80,74,68,62,58,56.9,55,52,50,47,44,41,38,35,32,30,28,26,24.05,23.95,21,20,18,15,12,9,7,5,3,2,.4,-.5,-1.6,-3,-4.4]
const cuts=[...frames.map(n=>{
  const x=N(n),foot=low(x),p=breadths.flatMap((l,i)=>{const y=heights[i]>foot+.1?wide(l,n):null;return y==null?[]:[...i===7&&n<57&&n>26?[[M+.06,lineAt([...shelf].reverse(),n)]]:[],[heights[i],y]]}),[z,y]=p[0],full=n<109.2&&n>31
  return [x,z<3&&foot<1.2?[[foot,y*(n<30?.48:full?.7:.66)],[foot+(2.2-foot)*.14,y*(n<30?.7:full?.85:.84)],[foot+(2.2-foot)*.45,y*(n<30?.88:full?.93:.95)],...p]:[[foot,Math.min(.3,y)],...p]]
}),[L,[[U-.3,.02],[U,.08]]]]
const rim=cuts.map(([x,p])=>[x,p.at(-1)[1]]),f=x=>1-x/L,at=list=>list.map(([n,y])=>[N(n),y]).sort((a,b)=>a[0]-b[0]),form=(z,z2,edge,id,how)=>[z-water,z2-z,edge.map(([x,h])=>[f(x),h]),how,id]

/* Outlines from above, by frame. */
const house1=at([[87,11],[83.4,11],[81.5,12.9],[79,12.9],[78.98,16.95],[67,16.95],[66.98,12.8],[64,12.8],[62.5,10.9],[51,10.7],[49.8,9],[48,4.4]])
const superDeck=at([[99,2.4],[98,4.4],[97,5.5],[94,5.5],[93,4],[92,3.9],[91,3.4],[88,3.4],[87.9,9.8],[87,11.9],[84.2,11.9],[83.4,11.2],[81.5,13],[80,13],[79.98,16.4],[79.3,17.25],[66.2,17.25],[65.5,16],[65.4,12.95],[63.6,12.9],[62.6,11.6],[61.4,10.9],[59,11.1],[57.2,10.4],[56.5,8.6],[56.4,3.5],[54,3.4],[53,2.4]])
const signal=at([[79.4,.4],[77.9,2.4],[76.75,2.4],[76.7,9.6],[76,10.9],[75,11.1],[71,11.1],[69.3,10.3],[68.9,7.95],[68,7.9],[67.9,4.9],[64.05,4.9],[64,6.1],[62,6.1],[61.9,3.65],[56.5,3.4],[54,3.3],[52.8,2.1]]),signalHouse=at([[66,3.65],[60,3.65],[56.6,3.4],[56.5,2.4],[55.9,2.3]])
const quadDeck=at([[79.4,.4],[77,2.45],[66,2.45],[65.95,5.6],[65.4,6.1],[64.3,5.8],[63.9,6.3],[63,6.75],[61.9,6.2],[61.7,4.6],[61,3.6],[60.4,3.55],[60.35,5.6],[59.9,6.2],[59.2,6.2],[58.6,5.5],[58.5,3.5],[56.7,3.35],[55.2,2]]),quadHouse=at([[66,2.4],[58,2.4],[56.8,1.7]])
const defence=at([[79.3,.4],[78,2],[77,2.45],[66,2.45],[65.95,3.3],[64.6,3.3],[64.5,2.45],[62.9,2.45],[62.6,3.3],[61.8,3.75],[60.9,3.35],[57.9,3.35],[56.65,1.9]]),flag=at([[79.7,.4],[78.6,2.3],[77.4,3.2],[72,3.2],[71.9,3.4],[67.5,3.4],[67.4,3.6],[66.2,3.6],[64.6,2.2]])
const airSupport=at([[79.2,.4],[78,2],[77,2.4],[74.1,2.4],[74,3.6],[72.85,4.35],[71.7,3.6],[71.65,2.45],[70.9,2.45],[70.2,3],[68,3],[67.95,2.45],[66,2.45]]),station=at([[71.6,.4],[71,1.6],[69.9,2.6],[69,2.8],[67.1,3.2],[66.8,3.6],[66.3,3.55],[64.3,2.6],[63.9,2.1]]),stationHouse=at([[71.5,.4],[70.6,1.5],[69.6,2.1],[66,2.1],[65.3,1.6],[64.9,.9]])
const fire1=at([[72.5,.4],[72,.7],[71.2,.7],[69.9,1.8],[68.8,2],[66,2],[65,.8]]),after1=at([[99.1,.4],[98.4,2.3],[96.7,2.95],[95,2.4],[94.9,2.1],[84,2.15],[83.95,.65],[81.2,.65],[80.8,.2]]),after2=at([[94.6,.4],[93.9,3],[93.2,3.1],[91.9,3.1],[91.5,2.5],[89.5,2.5],[89.3,3.6],[88.9,4.1],[88.3,3.8],[88.1,2.2],[84,2.15]]),lights=at([[84.3,3.1],[83.3,4.1],[82.3,3.7],[81.9,2.6]]),after3=at([[87.7,.8],[87.1,1.6],[86.6,1.85],[84.8,1.85],[84.3,1.4]])
const turret=(n,z,dir)=>[f(N(n)),0,z-water,dir,'t14'],pair=(type,n,y,z,dir)=>both(s=>[f(N(n)),s*y,z-water,dir,type]),one=(type,n,y,z,dir)=>[f(N(n)),y,z-water,dir,type],tub=(n,y,r,z,z2,how)=>(y?both(s=>s*y):[0]).map(q=>[f(N(n)),q,z-water,z2-water,r,r,how])
/** A director for the 5-inch guns: a turning box on a round tower. */
const mark37=(n,y,z,z2)=>[...tub(n,y,1.42,z,z2),...tub(n,y,1.6,z2,z2+2)]
const model={L,B:34.78,deck:[[0,U-water],[f(step),M-water]],sheer:[[0,0],[1,0]],lines:rim.map(([x,y])=>[f(x),y,y]).reverse(),
  guns:[turret(34.25,17.7,0),turret(45.75,21.05,0),turret(106.2,18.7,180),turret(117.6,15.3,180),
    ...pair('u38',84.75,15,U+.1,180),...pair('u38',76.8,14.95,O+.1,180),...pair('u38',68.6,14.95,O+.1,0),...pair('u38',60.8,14.7,U+.1,0),
    one('quad',53.5,0,25.5,0),...pair('quad',59,8.25,O+.1,0),...pair('quad',64,9.6,22,0),...pair('quad',80,9.6,22,180),one('quad',96.7,0,21.6,180),...pair('quad',101.1,13.5,M+.2,180),
    one('u20',12.9,0,U+.4,0),...pair('u20',15.8,1.4,U+1,0),...pair('u20',48.2,7.8,U+.2,0),...pair('u20',49.1,9.9,U+.2,0),...[[55.7,10.55],[54.1,9.6],[52.5,8.6],[50.9,7.65]].flatMap(([n,y])=>pair('u20',n,y,O+.2,0)),
    ...pair('u20',63,5.2,QD+.1,0),...[75.5,73.8,72,70.2].flatMap(n=>pair('u20',n,9.55,SB+.1,0)),...[84.45,87].flatMap(n=>pair('u20',n,10.4,O+.2,180)),...pair('u20',89.4,12.45,U+.2,180),...pair('u20',89.25,15.7,M+.2,180),...[94.2,96.7].flatMap(n=>pair('u20',n,4,O+.2,180)),
    one('u20',104,10.9,M+.2,180),one('u20',104,-9.2,M+.2,180),...pair('u20',105.25,3.3,21.9,180),...pair('u20',145.8,3.1,M+.6,180)],
  funnels:[[f(N(76.6)),3.3,2.45,34.9-water]],masts:[[f(N(71.4)),48-water,'t'],[f(N(82.8)),37-water,'t']],
  forms:[form(U,O-.1,house1,'house'),form(O-.1,O,superDeck,'superDeck','slab'),form(M,O-.1,at([[98,2.4],[87.9,2.4]]),'house'),form(M,U,at([[101,2.4],[98,2.4]]),'house'),
    form(O,SB-.1,at([[74,2.4],[66.02,2.4],[66,3.6],[60,3.6],[54,3.3],[53,2.4]]),'cabins'),form(O,SB-.1,at([[65,6.1],[62,6.1]]),'vents'),form(SB-.1,SB,signal,'flagBridge','slab'),form(SB,QD-.1,at([[73.9,2.4],[66,2.4]]),'cabins'),form(SB,QD-.1,signalHouse,'cabins'),form(22.3,25.4,at([[55.3,.4],[54.9,1.4],[53.1,1.4],[52.8,.4]]),'conning'),
    form(QD-.1,QD,quadDeck,'platforms','slab'),form(QD,AA-.1,at([[73.9,2.4],[66,2.4]]),'cabins'),form(QD,AA-.1,quadHouse,'house'),form(AA-.1,AA,defence,'platforms','slab'),form(AA,FB-.1,at([[73.9,2.4],[66,2.4]]),'bridge'),form(FB-.1,FB,flag,'flagBridge','slab'),form(FB,AS-.1,at([[73.9,2.4],[66,2.4]]),'flagBridge'),
    form(AS-.1,AS,airSupport,'platforms','slab'),form(AS,CS-.1,at([[72,.4],[71,1.7],[69,2.4],[66,2.4]]),'tower'),form(CS-.1,CS,station,'bridge','slab'),form(CS,FC-.1,stationHouse,'bridge'),form(FC-.1,FC,fire1,'platforms','slab'),form(FC,TOP,at([[68.7,1.1],[68.2,1.75],[66.4,1.75],[65.9,1.1]]),'tower'),
    form(O,A1-.1,at([[98,2.4],[84,2.4]]),'house'),form(A1-.1,A1,after1,'platforms','slab'),form(A1,A2-.1,at([[93,2.1],[84,2.1]]),'house'),form(A2-.1,A2,after2,'platforms','slab'),form(A2,A3,at([[87,2.15],[83.95,2.15]]),'aftTower'),form(A3-.1,A3,lights,'platforms','slab'),form(A3,A5,after3,'aftTower')],
  finders:[[f(N(67.25)),TOP-water,1.4,3.3,0,1.6],[f(N(85.7)),A5-water,1.4,3,0,1.6]],balls:[],lamps:[...both(s=>[f(N(72.85)),s*2.8,AS+1.3-water]),...both(s=>[f(N(83.3)),s*2.65,A3+1.3-water]),...both(s=>[f(N(65.2)),s*5,QD+1.2-water])],
  drums:[...mark37(60,0,AA,28.6),...mark37(73.4,5.75,O,25.5),...mark37(90.9,0,A1,25.8),...tub(53.5,0,2.9,25.4,26.8,'open'),...tub(59,8.25,2.85,O,20.4,'open'),...tub(64,9.6,2.95,21.9,23.3,'open'),...tub(80,9.6,2.95,21.9,23.3,'open'),...tub(96.7,0,2.9,A1,23,'open'),...tub(101.1,13.5,2.85,M,15.7,'open'),
    ...tub(53.5,0,1.3,25.4,25.45),...tub(56.7,0,1.15,AA,29.2,'open'),...tub(59.1,5.1,1.1,QD,25.2,'open'),...tub(67,7.75,1.1,SB,24.4,'open'),...tub(77.1,7.8,1.1,SB,24.4,'open'),...tub(93.5,0,1.1,A2,25,'open')],
  struts:[[[f(N(71.4)),0,FC-water],[f(N(71.4)),0,48-water],.2],[[f(N(83.9)),0,A3-water],[f(N(82.8)),0,28-water],.2],[[f(N(82.8)),0,28-water],[f(N(82.8)),0,37-water],.25]],
  craft:[[f(N(95.4)),9.1,M+1-water,8],[f(N(95.4)),6.5,M+1-water,8]],aircraft:[]}

/* ---- from the lists of rooms to the sections ---- */
const fill={officers:'cabin',captain:'cabin',admiral:'cabin',sick:'cabin',prison:'cabin',crew:'bunk',mess:'dining',galley:'galley',stores:'shelves',cold:'shelves',uptake:'uptake',shops:'bench',laundry:'bench',gas:'gas',oil:'oil',water:'water',void:'void',boiler:'fire',engine:'turbo',motor:'drive',generator:'generator',magazine:'magazine',shellRoom:'shellRoom',handing:'magazine',chain:'chain',windlass:'winch',blower:'winch',pumps:'pumps',steering:'steering',radio:'radio',bridge:'plot',flagBridge:'plot',control:'plot',tops:'plot',plot:'plot',conning:'plot',switches:'plot',offices:'office'}
const place=(list,z,z2)=>list.map(([id,a,b,y,y2,name])=>[id,N(a),N(b),z,z2,fill[id]||'room',y,y2,name]),tall=r=>['boiler','engine','motor'].includes(r[0]),abaft=r=>r[2]>=87.9
/** Walls in the side by frame, from inside: five layers of tanks within the old hull and two in the blister outside it. */
const skins=[[135,2.4,3.5,4.7,5.75,5.8,5.85,5.9],[131.1,3.6,5.05,6.35,7.45,7.5,7.55,7.6],[127,4.7,5.8,6.4,7.1,8,9.2,10.3],[122,6.1,7,7.85,8.8,9.7,10.85,11.5],[116,7.4,8.5,9.4,10.3,11.2,12.5,13.45],[110,8.4,9.55,10.4,11.3,12.05,13.3,14.45],[100,9.2,10.3,11.2,12.1,13.05,14.2,15.5],[86,9.35,10.55,11.5,12.45,13.3,14.5,16],[60,9.2,10.4,11.35,12.3,13.1,14.3,15.6],[55,8.9,10.05,11,11.95,12.8,13.95,15.25],[50,8.4,9.6,10.5,11.4,12.35,13.5,14.7],[48.02,8.3,9.4,10.25,11.1,12,13.2,14.45],[47.98,9.6,10.5,11.4,12.3,12.35,13.4,14.45],[45,9.1,10,10.9,11.7,11.75,12.95,13.9],[40,8.2,9,9.9,10.75,10.8,12.05,12.8],[35,7.1,8,8.8,9.6,9.65,10.9,12.3],[30,5.7,6.75,7.7,8.4,8.45,9.5,10.7],[26,4.5,5.4,6.2,6.9,6.95,8.2,9.2],[24,3.8,4.7,5.5,6.35,6.4,7.5,7.55]]
const wall=(i,to)=>({at:P,lean:0,to,list:at(skins.map(q=>[q[0],q[i]]))}),walls=[...[1,2,3,4,5].map(i=>wall(i,D)),wall(6,S),wall(7,S)],side=x=>lineAt(walls[5].list,x)
/** Heights of floors that are not on the level of their platform. */
const floorOf=r=>r[2]>=127?6.7:r[1]<=24?7.4:F
// Turbines, boilers and motors stand beside each other: the lengthwise section shows the engine rooms in the middle and the centre motor room.
const machines=rooms.hold.filter(tall).flatMap(r=>place([r],r[0]==='boiler'?2:r[0]==='motor'?1.05:1.95,D-.1)),rest=key=>rooms[key].filter(r=>!tall(r)&&!(['oil','void'].includes(r[0])&&r[1]<=135&&r[2]>=24&&Math.min(Math.abs(r[3]),Math.abs(r[4]))>1.5))
const holds=[...place(rooms.bottom.filter(r=>r[0]==='water'),.1,T-.05),...machines,
  ...rest('hold').flatMap(r=>place([r],T+.05,r[5]==='Lubricating oil relay pumps'?2.15:P-.1)),...rest('platform').flatMap(r=>place([r],r[5]==='Main control room'?2.3:P+.05,floorOf(r)-.1)),...rest('first').flatMap(r=>place([r],floorOf(r)+.05,D-.1)),
  ...place(rooms.third,D+.05,S-.1),...place(rooms.second,S+.05,M-.1),...place(rooms.main.filter(r=>!abaft(r)&&r[0]!=='uptake'),M+.05,U-.1)]
const levelOf=[['upper',U,O],['super',O,SB,r=>r[1]<83],['super',O,A1,r=>r[1]>=83],['signal',SB,QD,r=>r[0]!=='conning'],['quad',QD,AA],['defence',AA,FB],['flag',FB,AS],['airSupport',AS,CS],['station',CS,FC],['fire',FC,DS],['after',A1,A2],['afterDefence',A2,A3],['afterLookout',A3,A4]]
const topHolds=[...place(rooms.main.filter(r=>abaft(r)&&r[0]!=='uptake'),M+.05,U-.1),...levelOf.flatMap(([key,z,z2,only=()=>true])=>place(rooms[key].filter(r=>r[0]!=='uptake'&&only(r)),z+.05,z2-.15)),...place(rooms.signal.filter(r=>r[0]==='conning'),22.35,25.3)]
const thin={w:.3},IRON='#aab4b8'
/** One of the two sets that made the current: the turbine, the generator with its coils, the condenser below. */
const turbo={side:(a,b)=>{const c=6.9,x=a+1.6,w=b-a-3.2;return [box(x,5.35,x+w,5.5,DIM,thin),bar([x,c],[x+w,c],.45,DIM),area([[x+w*.52,c-1.2],[x+w*.94,c-.7],[x+w*.94,c+.7],[x+w*.52,c+1.35]],PALE,{w:.6}),many(span(x+w*.56,x+w*.9,.8).map(q=>[[q,c-.9],[q,c+.95]]),{w:.25}),box(x+w*.08,c-1.35,x+w*.45,c+1.35,'#b9c9a8',{w:.6}),many(span(x+w*.1,x+w*.43,.45).map(q=>[[q,c-1.35],[q,c+1.35]]),{w:.25}),box(x,c-.7,x+w*.06,c+.7,'#c9a24b',{w:.4}),area([[x+w*.54,2.6],[x+w*.86,2.6],[x+w*.86,4.9],[x+w*.54,4.9]],IRON,{w:.5}),many(span(2.9,4.7,.3).map(z=>[[x+w*.55,z],[x+w*.85,z]]),{w:.2,c:DIM}),man(a+1,5.5),man(b-1,2)]},
  across:(a,b)=>{const y=(a+b)/2;return [box(a+.3,5.35,b-.3,5.5,DIM,thin),ring(y,6.9,1.35,{f:'#b9c9a8',w:.6}),ring(y,6.9,.95,{w:.3}),ring(y,6.9,.3,{f:DIM,w:.4}),box(y-1.7,2.6,y+1.7,4.9,IRON,{w:.5}),many(span(y-1.4,y+1.4,.35).map(q=>[[q,2.8],[q,4.7]]),{w:.2,c:DIM}),man(a+1,5.5)]}}
/** The motors on their shafts: a ring of coils as high as two men. The two middle ones stand side by side, so the lengthwise section shows one. */
const AXIS=3.2,drive={side:(a,b)=>{const m=a+(b-a)*.42;return [bar([a,AXIS],[b,AXIS],.45,DIM),box(m-1.05,1.4,m+1.05,5.05,'#b9c9a8',{w:.6}),many(span(m-.8,m+.8,.4).map(q=>[[q,1.4],[q,5.05]]),{w:.25}),box(m+1.3,2.4,m+1.9,4,'#c9a24b',{w:.4}),man(b-.9,1.1)]},
  across:(a,b)=>(a*b<0?[-2.45,2.45]:[Math.sign(a+b)*7.2]).map(y=>[ring(y,AXIS,1.83,{f:'#b9c9a8',w:.6}),ring(y,AXIS,1.35,{w:.3}),many(span(0,23,1).map(i=>{const t=i*Math.PI/12;return [[y+1.35*Math.cos(t),AXIS+1.35*Math.sin(t)],[y+1.83*Math.cos(t),AXIS+1.83*Math.sin(t)]]}),{w:.2}),ring(y,AXIS,.25,{f:DIM,w:.4}),box(y-1.5,1.05,y+1.5,1.45,IRON,thin)])}
/** A boiler with one steam drum above a bank of tubes and the fire below, after its usual shape. */
const fire={side:(a,b)=>{const m=(a+b)/2,l=2;return [box(m-l,2.05,m+l,3.4,PALE,{w:.4}),span(m-l+.6,m+l-.5,1).map(x=>ring(x,2.8,.25,{f:DIM,w:.3})),box(m-l,3.4,m+l,6.6,'#efe3dc',{w:.6}),many(span(3.8,6.2,.4).map(z=>[[m-l+.3,z],[m+l-.3,z+.25]]),{w:.2,c:DIM}),bar([m-l-.2,7],[m+l+.2,7],1.1,PALE)]},
  across:(a,b)=>{const y=(a+b)/2;return [box(y-2.2,2.05,y+2.2,3.4,PALE,{w:.4}),area([[y-2.2,3.4],[y+2.2,3.4],[y+1.9,6.6],[y-1.9,6.6]],'#efe3dc',{w:.6}),many(span(4.6,6.3,.3).map(z=>[[y-1.8,z],[y+1.8,z+.35]]),{w:.25,c:DIM}),area([[y-1.1,3.5],[y+1.1,3.5],[y,4.5]],'#e2a33c',thin),ring(y-1.2,7,.55,{f:PALE,w:.6})]}}
const inRoom={...Object.fromEntries(['cabin','bunk','dining','galley','shelves','uptake','winch'].map(k=>[k,furnish[k]])),bench:(a,b,z)=>span(a+.5,b-1.6,2.6).map(q=>[box(q,z+.8,q+1.6,z+.92,'#b98d5d',thin),many([[[q+.2,z],[q+.2,z+.8]],[[q+1.4,z],[q+1.4,z+.8]]],{w:.4}),ring(q+.9,z+1.15,.2,{f:PALE,w:.25})])}
/** An uptake in the lengthwise section, by pixels of the inboard profile. */
const duct=(...p)=>p.map(([x,y])=>[(x-262)/20.563,(2721-y)/20.6])
const deckLine=(a,b,z,w)=>['decks',[[N(a),z],[N(b),z]],w],belt=[N(127),N(24)]
const pit=(gun,name,floors,foot=F+.05)=>({gun,name,r:4.6,wall:.32,stalk:2,floors:[...floors,S,D],foot,shells:[D],charges:[foot]})
const strip=key=>rooms[key].map(([id,a,b,y,y2,name])=>[id,N(a),N(b),y,y2,name]),level=(name,id,z,edge,key,dx=0)=>({name,id,z,edge,dx,rooms:key?strip(key):[]}),frame=x=>Math.round(150-x/1.2192)
export const ship={model,profile,name:'USS Tennessee',ownStaffs:true,water,base:water,height:56,tall:52,at:N(64),gunTypes:{t14:[13.3,10.2,3.1,3,10.7,.27,140],u38:usGuns.u38.with(4,2.9),quad:[2.4,2.6,1.8,4,2,.06],u20:usGuns.u20,mg:[.8,.5,1.5,1,1.5,.035]},ids:{t14:'turret',u38:'second',quad:'quads',u20:'light',mg:'light'},
  turrets:{t14:[[[0,[[4.9,2.95],[3.9,3.5],[-.6,5.1],[-7.45,3.35],[-8.3,.4]]],[3.1,[[2.6,2.8],[-1.3,4.1],[-7.45,2.5],[-8.1,.4]]]],[-6.2,4.6,1.1,1.5,.8,1.4],1.95],u38:usTurrets.u38},
  colours:{hull:'#55626d',house:'#74828d',deck:'#64727d',roof:'#64727d',funnel:'#74828d',slab:'#6c7a85'},wood:false,bottom:'#7d3f38',stern,stem,cuts,asPlanned:true,abreast:1,furnish:{...inRoom,turbo:turbo.side,drive:drive.side,fire:fire.side},across:{...inRoom,turbo:turbo.across,drive:drive.across,fire:fire.across},
  fills:{bunk:'#efe9d6',dining:'#f3ead0',galley:'#f0d9c4',shelves:'#e9e2cd',uptake:'#ecd9cf',winch:'#dfe3e4',bench:'#e6dfcf',gas:'#f3dccb',water:'#dbe9ee',pumps:'#d8e0e4',turbo:'#dde4e7',drive:'#e3e8d8',fire:'#ecd9cf'},
  tank:[N(135),N(9),T],holds,topHolds,bulkheadTop:S,platforms:[deckLine(149.7,-.6,S),deckLine(149.9,0,D),deckLine(148,127,6.7),deckLine(127,97.5,F),deckLine(60,24,F),deckLine(24,.5,7.4),deckLine(144,97.5,P),deckLine(60,.5,P),deckLine(97.5,92,2.25),deckLine(92,60,1.95),deckLine(88,-3.5,M)],
  bulkheads:[144,135,131,127,124,120,115,109,103,97.5,92,76,75,60,55,48,43,37,31,25,24,20,15,9,5].map(n=>N(n)),sections:[[N(149),N(103),'D'],[N(103),N(92),'C'],[N(92),N(60),'B'],[N(60),N(0),'A']],place:x=>`Frame ${frame(x)}`,where:x=>[`Frame ${frame(x)}`,`Spant ${frame(x)}`],
  walls,wallFill:['void','oil','void','void','void','void','oil'],torpedoWall:0,
  plates:[['belt',...belt,8.75,S,343,side,side],['lowBelt',...belt,6.75,8.75,343,side,side,'',203],['steeringBelt',N(142),belt[0],7,D,203]],
  deckPlates:[['armourDeck',...belt,S+.06,140,,'',side],['splinterDeck',...belt,D+.02,38,null,'low',side],['aftDeck',N(146),belt[0],D+.04,159]],endPlates:[['endBulkhead',belt[0],6.75,S,343],['endBulkhead',belt[1],6.75,S,343]],thick:{turret:'178-457',barbette:'102-320',torpedo:''},boxes:[['conning',N(55.3),N(52.9),22.3,25.4,127]],
  pits:[pit(0,'1',[17.7,M]),pit(1,'2',[21.05,U,M]),pit(2,'3',[18.7,M]),pit(3,'4',[15.3],P+.05)],shell:{r:.178,l:1.42,kinds:[[1.42,'#5d6b52']],charge:[[.45,.18],[.9,.18],[1.35,.18],[1.8,.18]]},
  uptakes:[duct([1829,2528],[1829,2479],[1846,2450],[2020,2340],[2033,2300],[2033,2021],[2098,2005],[2098,2300],[2084,2343],[1922,2456],[1909,2479],[1909,2528]),duct([2130,2528],[2130,2479],[2113,2366],[2113,2002],[2157,1990],[2157,2366],[2210,2479],[2210,2528])],
  shafts:[[[12.4,2.4],[N(120),2.8],[N(99),AXIS]]],screws:[{x:12.4,y:3.6,z:2.45,r:1.9,blades:3,shaft:15,rise:.06},{x:23.6,y:8.45,z:2.6,r:1.9,blades:3,shaft:15,rise:.03}],
  rudders:[{x:.85,x2:9.27,y:0,z:.15,z2:6.6,side:[[.85,6.2],[1.2,6.55],[6.2,6.6],[6.3,3.3],[8.9,3.15],[9.27,2.8],[9.27,.6],[8.9,.2],[1.3,.15],[.9,.55]]}],keels:[],
  onSide:onHull,aerials:[],rails:[],man:N(20),capstans:[[N(25.5),3.6,N(4)],[N(126),0]],hatches:[[N(20.4),1.5],[N(39.1),5],[N(41.7),-5.4],[N(8.4),.4]],breakwaters:[],
  tones:{shellRoom:'#d8cfae',handing:'#cfd8dc',steering:'#cfd8dc',switches:'#dbe2cf',cold:'#d7e6ea',pumps:'#cfd8dc',generator:'#b9c9a8',windlass:'#cfd8dc',blower:'#dfe3e4',chain:'#cbbfae',stores:'#e4ddc8',uptake:'#e9d6cc',conning:'#b9c1c6',bridge:'#c9d6dd',flagBridge:'#c9d6dd',tops:'#c9d6dd',control:'#c9d6dd',plot:'#c9d6dd',admiral:'#e8c9a2',captain:'#ecd3b4',officers:'#efe3c3',sick:'#f2dcd8',galley:'#f0d9c4',service:'#dfe8ea',laundry:'#dfe8ea',offices:'#dbe2cf',mess:'#f3ead0',shops:'#e2dccb',shaft:'#e6e3da',passage:'#eceeec',gas:'#e7bf9f',water:'#cfe0e6',prison:'#cfc7c0',lift:'#d9d4c4',engine:'#a9bcc6',motor:'#b9c9a8'},
  levels:[[level('Main battery fire control platform','platforms',FC,fire1,'fire',10),level('After surface lookout','tops',A3,after3,'afterLookout',-10)],[level('Conning station','bridge',CS,station,'station')],[level('Air support control platform','platforms',AS,airSupport,'airSupport')],[level('Flag bridge','flagBridge',FB,flag,'flag')],
    [level('Forward air defence platform','platforms',AA,defence,'defence',10),level('After air defence platform','platforms',A2,after2,'afterDefence',-10)],[level('Forward 40 mm level','platforms',QD,quadDeck,'quad',10),level('After 40 mm level','platforms',A1,after1,'after',-10)],[level('Signal bridge','flagBridge',SB,signal,'signal')],[level('Superstructure deck','superDeck',O,superDeck,'super')],
    [{name:'Upper deck',id:'upperDeck',z:U,edge:[[N(98),2.4],[step-.03,2.4],...rim.filter(p=>p[0]>step)],rooms:strip('upper'),more:()=>part('house',both(s=>line(house1.map(([x,y])=>[x,s*y]),{w:.9})))}],
    ...[['Main deck',M-.02,'main'],['Second deck',S+.12,'second'],['Third deck',D,'third'],['First platform',F+.1,'first',148],['Second platform',P+.25,'platform',144],['Hold',3.7,'hold',138],['Double bottom',T,'bottom',135]].map(([name,z,key,from])=>[{name,id:'decks',hull:true,z,rooms:strip(key),...from&&{from:N(from)}}])]}
/** Seen from above: the catapult on the quarterdeck, the crane laid down over it, winches, the platforms of the 20 mm guns beside turret 2. */
const beam=(x,x2,y,y2,w)=>{const l=Math.hypot(x2-x,y2-y),[u,v]=[(y-y2)/l*w,(x2-x)/l*w];return [area([[x+u,y+v],[x2+u,y2+v],[x2-u,y2-v],[x-u,y-v]],GUN,{w:.5}),many(span(1,l-1,1.1).map((d,i)=>[[x+(x2-x)*d/l+(i%2?u:-u),y+(y2-y)*d/l+(i%2?v:-v)],[x+(x2-x)*(d+1.1)/l+(i%2?-u:u),y+(y2-y)*(d+1.1)/l+(i%2?-v:v)]]),{w:.35,c:PALE})]}
const lobe=[[56.8,8.8],[56.8,11],[56.2,11.9],[55.5,12.05],[50.1,8.95],[49.6,7.7],[50.4,5.1]].map(([n,y])=>[N(n),y])
/** The top of the blister beside the old hull, seen where the upper deck is narrower. */
const ledge=span(26,60,1).reverse().map(n=>[n,Math.min(wide(breadths[6],n),wide(breadths[7],n))-.1])
ship.flat=()=>[part('blister',both(s=>area([...ledge.map(([n,y])=>[N(n),s*wide(breadths[6],n)]),...[...ledge].reverse().map(([n,y])=>[N(n),s*y])],ship.colours.hull,{w:.5}))),part('decks',line([[step,-17],[step,17]],{w:.9})),part('superDeck',both(s=>area(lobe.map(([x,y])=>[x,s*y]),ship.colours.slab,{w:.55}))),part('catapult',ring(N(136),0,1.85,{f:DIM,w:.6}),beam(N(143.5),N(128.2),0,0,.52)),part('winches',both(s=>box(N(99.9),s*8.4-1.1,N(98),s*8.4+1.1,PALE,{w:.5})),both(s=>box(N(46.5),s*8.4-1.05,N(44.8),s*8.4+1.05,PALE,{w:.5})))]
ship.over=()=>[part('crane',ring(N(148.7),0,.6,{f:PALE,w:.6}),bar([N(148.7),0],[N(138),0],.45,GUN))]
export const {draw,hull,kit}=steelDraw(ship)
