// The hull and the rooms of the Pennsylvania in metres, measured on her Booklet of General Plans (archive.org, bb38bogp1945v2, 1:192), as last
// corrected by the Puget Sound Naval Shipyard after the torpedo of August 1945: outboard and
// inboard profile, all decks and bridges. The form under water is that of her sister Arizona, corrected where her own decks are wider or narrower.
// n is the frame, four feet apart, counted from the forward perpendicular; x starts at the after one. Everything above the hull is traced in profile.js.
import {usGuns,usTurrets} from '../../iowa.js'
import {area,box,line,many,part,ring,span} from '../../resolution/pen.js'
import {armour,cutsOf,decks,L,N,skins,stem,stern,table,under,water,Z} from '../arizona/hull.js'
import {lineAt} from '../bismarck/plan.js'
import {steelDraw} from '../steel/draw.js'
import {furnish} from '../steel/liner.js'
import {DIM,GUN,PALE,bar} from '../steel/parts.js'
import {onHull,place as X,profile} from './profile.js'
import {rooms} from './rooms.js'

const both=f=>[1,-1].map(f),step=N(87.8),{T,P,F,D,S,M,U,O}=decks
/** Levels of the bridge and of the tower behind the funnel, from the inboard profile. */
const FORE={flag:22.9,cabins:25.4,bridge:27.7,lookout:30.4,guns:36.7,control:41.7,top:43.6},AFT=[18.6,20.85,23.1,25.4,28.8]
/** Her own half breadths by frame, read from the plans of the decks: the two platforms, the third deck, the main deck behind frame 120. */
const wide={[P]:[[135,.95],[130,4.7],[127,6.7],[125,9.5],[123,11],[120,12.5],[115,13.9],[109,15.1],[100,15.9],[90,16.1],[60,16.1],[54,15.9],[48,15.5],[43,14.8],[40,13.9],[35,12.5],[30,10.8],[25,8.6],[20,6.4],[14,4.5],[9,3.1],[5,1.9],[0,.7]],
  [F]:[[147,.25],[144,1],[140,1.7],[136,3.8],[132,6.4],[130,7.5],[128.5,9],[127,10.3],[125,11.3],[120,12.95],[115,14.1],[110,15],[105,15.5],[100,15.95],[90,16.19],[60,16.15],[55,15.9],[50,15.55],[45,14.9],[41,14.4],[37.3,13.1],[30,10.9],[25,8.7],[20,6.8],[14,4.3],[9,2.8],[5,1.6],[0,.4]],
  [D]:[[149,.3],[147,1.2],[145,2.9],[140,5.2],[135,7.9],[132,9],[130,10],[127,11.4],[125,12],[120,13.2],[115,13.9],[110,14.5],[105,14.9],[100,15.1],[90,15.5],[75,15.5],[60,15.2],[55,15.1],[50,14.9],[45,14.3],[40,13.5],[35,12.5],[30,11.1],[25,9.3],[20,7.1],[14,4.3],[9,2.4],[5,1.2]],
  [M]:[[147.6,1],[145.7,3],[140,6.4],[139.3,6.7],[136,6.8],[135,7.9],[133,9],[131.5,9.65],[127,9.85],[126,10.7],[125,11.1],[120,12.2]]}
const own=(z,n,y)=>{const l=wide[z]&&[...wide[z]].reverse();return l&&n>=l[0][0]&&n<=l.at(-1)[0]?lineAt(l,n):y}
/** Her bulge ends 25 cm lower than that of the Arizona and is narrower there. */
const heights=Z.map(z=>z===11.3?11.05:z===11.45?11.2:z),more=[139.3,135,131,127,126],find=(n,i)=>{const l=table.filter(r=>r[1][i]!=null).map(([q,p])=>[q,p[i]]).reverse();return n>l.at(-1)[0]?undefined:lineAt(l,n)}
const lines=[...table,...more.map(n=>[n,Z.map((z,i)=>z===U?undefined:find(n,i))])].sort((a,b)=>b[0]-a[0]).map(([n,list])=>{const l=Z.map((z,i)=>own(z,n,list[i]));return [n,l.map((y,i)=>i===4&&l[3]?Math.max(l[5],Math.min(y,l[3]-.5)):y).slice(0,list.length)]})
const cuts=cutsOf(heights,lines),rim=cuts.map(([x,p])=>[x,p.at(-1)[1]])
const f=x=>1-x/L,at=list=>list.map(([n,y])=>[N(n),y]).sort((a,b)=>a[0]-b[0]),form=(z,z2,edge,id,how)=>[z-water,z2-z,edge.map(([x,h])=>[f(x),h]),how,id]
/** Outlines from above, by frame, deck above deck. */
const casemates=at([[88.3,6.2],[87.2,6.2],[87.1,10],[84.4,10],[84.3,11.9],[76.5,12],[76.4,14],[65.4,14],[65.3,12.1],[57.2,12.1],[57.1,9.9],[51,9.9],[48.5,4.2]]),afterHouse=at([[94.8,9],[92.2,9],[92,2.6],[90.4,3],[88.3,3.1]])
const gunDeck=at([[95.6,8],[95,9],[93.4,9.65],[91.8,9],[91.2,7.9],[90.2,3.4],[88.4,4],[88,10],[84.6,10],[84.2,11.8],[80.4,11.8],[80.2,12],[76.6,12],[76.4,14],[65,14],[64.8,11.8],[56.6,11.8],[56.3,10],[52.2,10.1],[50.4,9.2],[49.7,7.5],[47.7,3.8]])
const flag=at([[70.9,8.55],[69.7,8.55],[69.6,9.73],[68.5,9.73],[68.4,7.87],[65.4,7.87],[64.1,7],[64,8.29],[61.8,8.29],[61.7,6.58],[60,6.58],[58.9,6.19],[57.4,6.19],[57.2,6.84],[55.7,6.84],[55.6,5.53],[53.8,4.3],[52.8,2.78]]),flagHouse=at([[63.7,5.19],[58.3,5.25],[55.1,4.36],[53.7,2.65]])
const cabinDeck=at([[66.7,7.37],[66.3,7.98],[65.1,8.13],[63.6,6.92],[63,6.92],[61.8,7.33],[61,7.22],[53.8,3.74],[53.3,2.91],[51.7,2.38],[50.3,1.63],[49.9,.1]]),cabins=at([[66.7,1.7],[64.3,2.46],[59.4,2.61],[57.3,.95]]),tower=at([[58.1,1.63],[55.6,2.01],[54.5,1.18]])
const bridgeDeck=at([[67,6.92],[65.5,7.93],[63.8,6.37],[54.6,1.16]]),pilot=at([[64.4,2.5],[63.8,5.13],[59.9,3.08],[57,1.16]]),lookout=at([[67.4,8.58],[66.7,9.07],[64.2,8.22],[63.1,5.2],[56.5,.9]]),topGuns=at([[63.8,1.84],[61.7,3.43],[59.9,3.43],[59.2,2.25],[58.5,.3]]),control=at([[64.7,.67],[63.3,2.72],[61.6,2.72],[60.5,1.23]])
const sights=at([[96.2,2.05],[94.8,2.05],[92,3.74],[89.3,3.74],[88.9,2.17],[87.5,2.17],[86.7,.2]]),lower=at([[96.2,3.01],[95.7,4.77],[93.8,5.09],[92.8,2.81],[90.2,2.49]]),afterTower=at([[94.4,2.6],[90.2,2.6]])
const turret=(n,z,dir)=>[f(N(n)),0,z-water,dir,'t14'],pair=(type,n,y,z,dir)=>both(s=>[f(N(n)),s*y,z-water,dir,type])
/** 40 mm mounts in their round tubs: frame, breadth, height, direction. */
const quads=[[103.5,8.7,M+1.1,180],[89,12.5,U+1.1,180],[93.4,7.3,O+1,180],[52.2,7.6,O+1,0],[47.6,8.8,U+1.1,0]]
const lights=[[147.6,2.6,M+1.3,180],[106.6,6.6,M,180],[84.4,14.1,U,180],[82.2,14.1,U,180],[79.5,14.1,U,180],[77.1,14.1,U,180],[62.5,14.1,U,0],[60.4,14.1,U,0],[53.4,12.6,U,0],[51,12.3,U,0],[59.4,5.7,FORE.cabins,0],[57.1,4.6,FORE.cabins,0],[54.8,3.6,FORE.cabins,0],[60.9,2.6,FORE.guns,0]]
const model={L,B:32.38,deck:[[0,U-water],[f(step),M-water]],sheer:[[0,0],[1,0]],lines:rim.map(([x,y])=>[f(x),y,y]).reverse(),
  guns:[turret(34.43,17.35,0),turret(45.8,20.8,0),turret(106,18.95,180),turret(117.4,15.55,180),...pair('u38',58.6,9.6,O,0),...pair('u38',82.5,9.6,O,180),...quads.flatMap(([n,y,z,d])=>pair('u40',n,y,z,d)),[f(N(51.7)),0,FORE.cabins+.6-water,0,'twin'],...lights.flatMap(([n,y,z,d])=>pair('u20',n,y,z,d))],
  funnels:[[f(X(4009)),5.8,5.3,32.1-water]],masts:[[f(N(62)),53.5-water,'t'],[f(X(3507)),36-water,'t']],
  forms:[form(U,O-.1,casemates,'house'),form(M,O-.1,afterHouse,'house'),form(O-.1,O,gunDeck,'gunDeck','slab'),form(O,21.4,at([[90.2,2.8],[87.1,2.8]]),'house'),form(O,FORE.flag-.1,at([[66.5,3.8],[63.9,3.9],[60.9,4.2],[60,1.7]]),'house'),form(O,FORE.flag-.1,at([[58.7,4.2],[56.6,4.2],[55,3.3],[52.7,2.2]]),'house'),
    form(FORE.flag-.1,FORE.flag,flag,'flagBridge','slab'),form(FORE.flag,FORE.cabins-.1,flagHouse,'flagBridge'),form(FORE.cabins-.1,FORE.cabins,cabinDeck,'platforms','slab'),form(FORE.cabins,FORE.bridge-.1,cabins,'cabins'),form(FORE.cabins,FORE.bridge-.1,tower,'control'),form(FORE.bridge-.1,FORE.bridge,bridgeDeck,'bridge','slab'),form(FORE.bridge,FORE.lookout-.1,pilot,'bridge'),
    form(FORE.lookout-.1,FORE.lookout,lookout,'platforms','slab'),form(FORE.lookout,32.6,at([[63.1,1.3],[61.1,1.3]]),'tops'),form(FORE.guns-.1,FORE.guns,topGuns,'platforms','slab'),form(FORE.guns,39,at([[63.8,1.1],[61.9,1.1]]),'tops'),form(FORE.control,FORE.top,control,'tops'),
    form(O,AFT[3]-.1,afterTower,'tower'),form(23.6,23.7,lower,'platforms','slab'),form(AFT[3]-.1,AFT[3],sights,'platforms','slab'),form(AFT[3],AFT[4],at([[93.1,1.5],[90.9,1.5]]),'tower'),form(15.4,15.5,[[X(1658),.8],[X(2200),.8]],'catapult','slab')],
  finders:[[f(N(62.6)),FORE.top-water,1.7,2.2,0,1.6],[f(N(92)),AFT[4]-water,2.6,2,0,1.3]],balls:[],lamps:[...both(s=>[f(N(88.2)),s*1.6,26.2+1.2-water]),...both(s=>[f(N(66)),s*7.6,FORE.flag+1.2-water])],
  drums:[...quads.flatMap(([n,y,z])=>both(s=>[f(N(n)),s*y,z-1.1-water,z+.2-water,2.6,2.6,'open'])),...both(s=>[f(N(65.4)),s*7.3,FORE.lookout-water,FORE.lookout+2.4-water,1.2,1.1])],
  struts:[[[f(N(62)),0,O-water],[f(N(62)),0,FORE.control-water],.42],[[f(N(67.9)),4.44,O-water],[f(N(63.5)),.9,FORE.control-water],.36],[[f(X(3507)),0,21.4-water],[f(X(3507)),0,34.5-water],.25]],craft:both(s=>[f(N(98.6)),s*4.1,15.8-water,8]),aircraft:[]}

/* ---- from the lists of rooms to the sections ---- */
const fill={casemates:'casemate',officers:'cabin',captain:'cabin',admiral:'cabin',sick:'cabin',prison:'cabin',crew:'bunk',mess:'dining',galley:'galley',stores:'shelves',cold:'shelves',uptake:'uptake',shops:'bench',laundry:'bench',gas:'gas',oil:'oil',water:'water',void:'void',boiler:'boiler',turbine:'turbine',generator:'generator',magazine:'magazine',handing:'magazine',chain:'chain',windlass:'winch',blower:'winch',pumps:'pumps',steering:'steering',radio:'radio',flagBridge:'plot',tops:'plot',control:'plot',plot:'plot',conning:'plot',switches:'plot',offices:'office'}
const place=(list,z,z2)=>list.map(([id,a,b,y,y2,name])=>[id,N(a),N(b),z,z2,fill[id]||'room',y,y2,name]),tall=r=>['boiler','turbine'].includes(r[0]),abaft=r=>r[2]>87.8
// The oil tanks and cells in the side are drawn by the walls, so the lists of the lowest decks give only what lies inside them.
const inside=key=>rooms[key].filter(r=>!(r[1]<=127&&r[2]>=24.5&&['oil','void','water'].includes(r[0])&&Math.min(Math.abs(r[3]),Math.abs(r[4]))>7.5))
// The fire rooms stand on the tanks of feed water. Boilers and turbines lie off the middle: the lengthwise section shows those to port.
const feed=r=>r[5]==='Reserve feed water',engines=rooms.first.filter(tall).flatMap(r=>place([r],r[0]==='boiler'?2.15:T+.05,D-.1)),holds=[...engines.filter(r=>r[6]>0).map(r=>[...r.slice(0,6),0,0,r[8]]),...engines,...place(rooms.hold.filter(feed),T+.05,2.05),...place(inside('hold').filter(r=>!feed(r)),T+.05,P-.1),...place(inside('platform'),P+.05,F-.1),...place(inside('first').filter(r=>!tall(r)),F+.05,D-.1),...place(rooms.third,D+.05,S-.1),...place(rooms.second,S+.05,M-.1),...place(rooms.main.filter(r=>!abaft(r)),M+.05,U-.1)]
const topHolds=[...place(rooms.main.filter(abaft),M+.05,U-.05),...place(rooms.upper.filter(r=>r[2]<90.4),U+.05,O-.1),...place(rooms.upper.filter(r=>r[2]>=90.4),U+.05,AFT[0]-.1),...place(rooms.super.filter(r=>r[2]>=90.2),AFT[0]+.05,AFT[1]-.1),...place(rooms.super.filter(r=>r[2]<90.2&&r[2]>87),O+.05,21.3),...place(rooms.super.filter(r=>r[2]<87),O+.05,FORE.flag-.1),
  ...place(rooms.after3,AFT[1]+.05,AFT[2]-.1),...place(rooms.after4,AFT[2]+.05,AFT[3]-.1),...place(rooms.flag,FORE.flag+.05,FORE.cabins-.1),...place(rooms.cabins,FORE.cabins+.05,FORE.bridge-.1),...place(rooms.bridge,FORE.bridge+.05,FORE.lookout-.1),...place(rooms.lookout,FORE.lookout+.05,32.6),...place(rooms.guns,FORE.guns+.05,39),...place(rooms.control,FORE.control+.05,FORE.top-.1)]
const thin={w:.3},bench=(a,b,z)=>span(a+.5,b-1.6,2.6).map(q=>[box(q,z+.8,q+1.6,z+.92,'#b98d5d',thin),many([[[q+.2,z],[q+.2,z+.8]],[[q+1.4,z],[q+1.4,z+.8]]],{w:.4}),ring(q+.9,z+1.15,.2,{f:PALE,w:.25})])
const inRoom={...Object.fromEntries(['cabin','bunk','dining','galley','shelves','uptake','winch'].map(k=>[k,furnish[k]])),bench},deckLine=(a,b,z,w)=>['decks',[[N(a),z],[N(b),z]],w]
const pit=(gun,name,floors)=>({gun,name,r:4.92,wall:.33,stalk:2.3,floors:[...floors,S,D],foot:F+.05,shells:[S,D],charges:[F+.05]})
/** The uptake from the six fire rooms to the one funnel: pixels of the inboard profile (sheet 2). */
const duct=(...p)=>p.map(([a,b])=>[(a-1465)/26.18,(3680.5-b)/26.18]),frame=x=>Math.round((182.88-x)/1.2192)
const strip=key=>rooms[key].map(([id,a,b,y,y2,name])=>[id,N(a),N(b),y,y2,name]),level=(name,id,z,edge,key,dx=0)=>({name,id,z,edge,dx,rooms:strip(key)})
export const ship={model,profile,name:'USS Pennsylvania',ownStaffs:true,water,base:water,height:56,tall:50,at:N(68.5),gunTypes:{t14:[12,9.26,3.05,3,9.3,.3,140],u38:usGuns.u38,u40:usGuns.u40,twin:[2.2,1.9,1.7,2,2.1,.06,150],u20:usGuns.u20},ids:{t14:'turret',u38:'second',u40:'medium',twin:'medium',u20:'light'},
  turrets:{t14:[[[0,[[5.35,2.95],[0,4.63],[-6.2,2.97],[-7.5,1.9]]],[3.05,[[3,2.9],[0,4.4],[-6.1,2.95],[-7.4,1.9]]]],[-5.8,3.85,1.4,1.7,.8,.8],1.37],u38:usTurrets.u38},
  colours:{hull:'#5d6c7c',house:'#7c8c99',deck:'#7f8d97',roof:'#8b98a2',funnel:'#7c8c99'},bottom:'#7d3f38',stern,stem,cuts,asPlanned:true,abreast:1,furnish:inRoom,across:inRoom,fills:{bunk:'#efe9d6',dining:'#f3ead0',galley:'#f0d9c4',shelves:'#e9e2cd',uptake:'#ecd9cf',winch:'#dfe3e4',bench:'#e6dfcf',gas:'#f3dccb',water:'#dbe9ee',pumps:'#d8e0e4'},
  tank:[N(127),N(9),T],holds,topHolds,bulkheadTop:S,platforms:[deckLine(149.8,.8,S),deckLine(149,.5,D),deckLine(127,103,F),deckLine(83.9,78,F),deckLine(60,9,F),deckLine(127,103.3,P),deckLine(83.9,78,P),deckLine(60,9,P),['decks',[[step,M],[182.4,M]]]],
  bulkheads:[142,135,127,120,115,109,103,92.5,83.9,78,72,66,60,54,48,43,37,30,23,20,14.3,9,5].map(n=>N(n)),sections:[[N(145),N(103),'D'],[N(103),N(78),'C'],[N(78),N(60),'B'],[N(60),N(2),'A']],place:x=>`Frame ${frame(x)}`,where:x=>[`Frame ${frame(x)}`,`Spant ${frame(x)}`],
  ...skins(cuts),...armour(cuts),pits:[pit(0,'1',[17.35,M]),pit(1,'2',[20.8,U,M]),pit(2,'3',[18.95,M]),pit(3,'4',[15.55])],...under,
  uptakes:[duct([3927,2835],[3927,2885],[4000,3205],[4003,3232],[3975,3297],[3975,3343],[3900,3425],[3900,3450],[3851,3500],[3925,3500],[3950,3448],[3955,3425],[4018,3368],[4060,3430],[4060,3450],[4040,3500],[4105,3500],[4110,3450],[4115,3427],[4080,3375],[4095,3372],[4155,3430],[4160,3452],[4180,3500],[4255,3500],[4210,3452],[4215,3425],[4135,3345],[4135,3297],[4110,3205],[4028,2885],[4028,2835])],
  skegs:[[[8.2,6.4],[11.6,3.95],[14.9,4.65]],[[184.7,4.9],[186.1,3.8],[186.61,2.1],[186.2,1],[185.1,0],[184.2,.05],[183.4,1],[185.05,2.1]]],keels:[N(108),N(45),1.75],
  onSide:onHull,aerials:[],rails:[[1,step-5],[step,N(-.3)]],man:N(27),
  capstans:[[N(24.8),2.6,N(5)],[N(125),0]],hatches:[[N(41),5.3],[N(26),2.4],[N(22),-3.4],[N(123.8),5.2],[N(108.9),6.4]],breakwaters:[],
  tones:{casemates:'#dfe3e4',handing:'#cfd8dc',steering:'#cfd8dc',switches:'#dbe2cf',cold:'#d7e6ea',pumps:'#cfd8dc',generator:'#b9c9a8',windlass:'#cfd8dc',blower:'#dfe3e4',chain:'#cbbfae',stores:'#e4ddc8',uptake:'#e9d6cc',conning:'#b9c1c6',control:'#c9d6dd',plot:'#c9d6dd',flagBridge:'#c9d6dd',tops:'#c9d6dd',admiral:'#ecd3b4',captain:'#ecd3b4',officers:'#efe3c3',sick:'#f2dcd8',galley:'#f0d9c4',service:'#dfe8ea',laundry:'#dfe8ea',offices:'#dbe2cf',mess:'#f3ead0',shops:'#e2dccb',shaft:'#e6e3da',passage:'#eceeec',gas:'#e7bf9f',water:'#cfe0e6',prison:'#cfc7c0',lift:'#d9d4c4'},
  levels:[[level('Main battery control station','tops',FORE.control,control,'control',-32),level('20 mm platform on the foremast','platforms',FORE.guns,topGuns,'guns'),level('Lookout platform','platforms',FORE.lookout,lookout,'lookout',30)],[level('Navigating bridge','bridge',FORE.bridge,bridgeDeck,'bridge',-20),level('Emergency cabins and fire control tower','cabins',FORE.cabins,cabinDeck,'cabins',20)],
    [level('After tower, upper floor','tower',AFT[2],sights,'after4'),level('Flag bridge','flagBridge',FORE.flag,flag,'flag')],[level('Superstructure deck','gunDeck',O,gunDeck,'super')],
    [{name:'Upper deck',id:'upperDeck',z:U,edge:[...afterHouse,...rim.filter(p=>p[0]>step)],rooms:strip('upper'),more:()=>part('house',both(s=>line(casemates.map(([x,y])=>[x,s*y]),{w:.9})))}],
    ...[['Main deck',M-.02,'main'],['Second deck',S,'second'],['Third deck',D,'third'],['First platform',F,'first'],['Second platform',P,'platform',137],['Hold',2,'hold',136],['Double bottom',T,'bottom',129]].map(([name,z,key,from])=>[{name,id:'decks',hull:true,z,rooms:[...strip(key),...strip('first').filter(r=>key==='platform'?tall(r):key==='hold'&&r[0]==='turbine')],...from&&{from:N(from)}}])]}
/** Seen from above: the rings on which four more 5-inch mounts had stood, the turntable of the catapult, the hand crane folded on it and the booms for boats and aircraft. */
ship.flat=()=>[part('catapult',ring(N(135.9),0,1.35,{f:DIM,w:.6}))]
ship.over=()=>[part('rings',both(s=>[66.5,75.1].map(n=>[ring(N(n),s*11.85,1.85,{f:PALE,w:.6}),ring(N(n),s*11.85,1.45,{f:DIM,w:.3})]))),part('crane',area([[N(147),-1.1],[N(147),1.1],[N(137),.2],[N(137),-.2]],GUN,{w:.5}),many(span(N(146),N(138),1.1).map((x,i)=>[[x,(i%2?1:-1)*.8*(N(137)-x)/12.2],[x+1.1,(i%2?-1:1)*.8*(N(137)-x-1.1)/12.2]]),{w:.4,c:PALE})),part('columns',both(s=>ring(N(99),s*7,1.15,{f:DIM,w:.5}))),part('booms',both(s=>bar([N(99),s*7],[N(95.2),s*9.8],.3,PALE)))]
export const {draw,hull,kit}=steelDraw(ship)
