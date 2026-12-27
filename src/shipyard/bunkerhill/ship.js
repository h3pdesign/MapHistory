// The Bunker Hill as she was at the beginning of 1946, in metres, measured on her Booklet of General Plans of that year (archive.org, cv17bogp1946, 1:192): both outboard
// profiles, the inboard profile, six platforms of the island, the flight deck and ten decks. Her hull stands in hull.js, all above the main deck is traced in profile.js.
import {area,box,line,many,part,ring,sheet,span,words} from '../../resolution/pen.js'
import {n as round} from '../../resolution/pen.js'
import {usGuns,usTurrets} from '../../iowa.js'
import {lineAt} from '../bismarck/plan.js'
import {fill as filled,interior,propellers} from '../saratoga/interior.js'
import {steelDraw} from '../steel/draw.js'
import {gunAbove,gunSide,screw} from '../steel/fit.js'
import {BOOT,DIM,GUN,PALE,bar,man,ruler} from '../steel/parts.js'
import {planeAbove,planeSide} from '../yorktown/planes.js'
import {L,N,at,base,cuts,deckEdge,stem,stern} from './hull.js'
import {profile} from './profile.js'
import {rooms} from './rooms.js'

const both=f=>[1,-1].map(f),ISLAND=-12.09,TOP=40.4,fill={...filled,turbine:'turbine',steering:'steering',gear:'winch',windlass:'winch',handing:'shelves',bombs:'bombs',flag:'cabin',intake:'uptake'},other=list=>list.map(([x,y])=>[x,-y]).reverse()
/** The edges of the flight deck, port and starboard. */
const port=at([[213,15.4],[177.7,15.4],[173.3,18.85],[52.1,19],[44,15.5],[-4.7,15.1]]),starboard=at([[213,13.8],[150,13.95],[149.9,14.25],[60.9,14.2],[60.8,13.95],[40,13.9],[-4.7,14.35]])
const flight=[...port,...other(starboard)]
/** The gallery deck with the platforms of the guns, port and starboard. */
const gallery=[...at([[212,14.2],[207,14.2],[203,16],[198.4,16],[198.2,18.5],[197.2,19.8],[193.2,19.8],[192,18.5],[189.8,19.8],[185.8,19.8],[184.4,18.6],[183.6,18.6],[182.3,20.2],[180.2,20.2],[179,18.6],[176,20.6],[173.2,20.6],[173.1,24],[172.6,24.77],[169.2,24.77],[168.7,24],[168.6,20.6],[162,20.6],[162,21.7],[161,22.45],[150,22.45],[150,20.6],[142.7,20.6],[142.6,24],[142.2,24.77],[138.6,24.77],[138.2,24],[138.1,20.6],[121.6,20.6],[121.6,22.45],[110.9,22.45],[110.9,20.6],[98.9,20.6],[98.8,14.1],[83.4,14.1],[83.3,20.6],[78,20.6],[77.8,21.8],[76.9,22.6],[68.8,22.6],[67.9,21.8],[67.7,20.6],[53.1,20.6],[46.6,17.4],[46,18.5],[41,18.5],[40,19.6],[37.6,19.6],[36.5,18.5],[35,18.5],[33.9,19.8],[31.9,19.8],[30.8,18.5],[27.3,18.5],[26.2,19.8],[24.2,19.8],[23.1,18.5],[15,16.4],[14.3,18.6],[1,18.6],[.5,15.9],[-3.6,15.2]]),
  ...other(at([[212,14],[202.8,14],[178,14.3],[157.5,14.4],[157,16.6],[156,17.4],[145.4,17.4],[144.4,16.6],[144,14.4],[133.5,14.4],[132.5,15.4],[131,16.2],[129,16.2],[127.5,15.4],[126.5,14.4],[68.5,14.4],[67.5,15.4],[66,16.2],[64,16.2],[62.5,15.4],[61.5,14.4],[34.8,14.3],[34.5,16.6],[33.5,17.4],[24.9,17.4],[23.9,16.6],[23.7,14.3],[15.6,14.3],[15.3,16.2],[14.3,17],[3.7,17],[2.7,16.2],[2.5,14.3],[-3.6,14.3]]))]

/* ---- the island, platform by platform, abreast counted from its own middle: read on the sheet in its own units ---- */
const own=(mid,n0,x0,a,b)=>list=>list.map(([x,y])=>[N(n0-(x-x0)/a),(mid-y)/b]),comm=own(175,104,936,36,29.57),flag=own(937.6,103.4,759.5,36,29.57),nav=own(358,102.7,690,47.25,38.8),top=own(1008.8,99.5,837,47.25,38.8),sky=own(352,103.4,655,47.25,38.8),radar=own(1076,103.4,167.5,47.25,38.8),moveTo=list=>list.map(([x,y])=>[x,y+ISLAND])
const commHouse=comm([[640,175],[655,140],[680,118],[710,113],[1795,113],[1815,130],[1822,175],[1815,222],[1795,240],[700,240],[670,228],[650,205]]),walks=[[[645,240],[885,240],[885,325],[700,325],[670,310],[648,285]],[[1293,240],[1595,240],[1595,310],[1570,338],[1320,338],[1293,315]]].map(comm)
const flagWalk=flag([[965,818],[1265,818],[1265,832],[1440,832],[1600,855],[1660,880],[1700,935],[1660,985],[1600,1015],[1440,1047],[1395,1050],[1340,1030],[1215,1030],[1215,1052],[965,1052]]),flagHouse=flag([[443,938],[455,895],[480,877],[1600,877],[1620,895],[1622,935],[1620,985],[1600,1003],[480,1003],[455,985]])
const navWalk=nav([[400,305],[490,225],[685,225],[685,240],[1185,240],[1185,215],[1210,196],[1285,196],[1310,215],[1310,240],[1360,215],[1590,215],[1780,290],[1795,325],[1795,390],[1770,425],[1590,498],[1505,498],[1465,440],[1255,440],[1255,505],[1215,522],[1180,500],[1180,440],[590,440],[590,470],[490,470],[400,400]]),navHouse=nav([[440,357],[455,305],[490,275],[1535,275],[1705,305],[1710,410],[1540,440],[490,440],[455,415]])
const topWalk=top([[320,1005],[345,970],[420,940],[445,912],[640,910],[660,880],[735,865],[765,897],[985,897],[1010,910],[1010,1105],[985,1125],[765,1125],[735,1158],[660,1140],[640,1113],[445,1110],[420,1085],[345,1050]]),topHouse=top([[1220,928],[1600,928],[1690,960],[1697,1065],[1600,1093],[1220,1093]]),funnel=top([[640,1010],[660,965],[710,935],[740,928],[980,928],[1010,950],[1015,1010],[1010,1070],[980,1093],[740,1093],[710,1085],[660,1055]])
const skyWalk=sky([[1133,250],[1150,235],[1310,232],[1375,300],[1375,405],[1310,475],[1150,473],[1133,455]]),radarWalk=radar([[372,1076],[385,1040],[410,1027],[600,1027],[650,1050],[655,1076],[650,1105],[600,1125],[410,1125],[385,1110]])

/* ---- from the lists to the sections ---- */
const place=(list,z,z2,y0=0)=>list.map(([id,a,b,y,y2,name])=>[id,N(a),N(b),z,z2,fill[id]||'room',y+y0,y2+y0,name]),tall=r=>['boiler','turbine'].includes(r[0])||/auxiliary machinery/.test(r[5]),well=r=>/^Forward elevator$/.test(r[5]),cells=[165,159,150,142,135,131,121,100,93,86,79,74,67,63,58,54,50,44,40],skin=[5.7,6.7,8,8.7,8.9,9,9.2,9.2,8.9,8.6,8.2,7.6,6.9,6.3,5.6,5,4.2,3.5,3.3].map((y,i)=>[N(cells[i]),y])
// The cells in the side are drawn by their walls, the lists hold them for the deck plans.
const inside=r=>!(['oil','void','fans'].includes(r[0])&&r[1]<=165&&r[1]>40&&Math.min(Math.abs(r[3]),Math.abs(r[4]))>lineAt([...skin].reverse().sort((a,b)=>a[0]-b[0]),(N(r[1])+N(r[2]))/2)-.75),rest=k=>rooms[k].filter(r=>!tall(r)&&!well(r)&&inside(r)),fore=r=>r[1]<=40
const holds=[...place(rooms.bottom,.06,1.85),...place(rooms.hold.filter(r=>tall(r)&&r[0]!=='generator'),1.95,8.85),...place(rooms.hold.filter(r=>r[0]==='generator'),1.95,6.35),...place(rest('hold').filter(r=>r[1]>50),1.95,3.85),...place(rest('hold').filter(r=>r[1]<=50),1,3.85),...place(rest('plat2'),4.05,6.35),...place(rest('plat1'),6.55,8.85),...place(rest('fourth'),9.05,11.2),...place(rest('third'),11.4,13.8),...place(rest('second'),14,16.55),...place(rest('main').filter(fore),16.77,19.1)]
const hall=[[202.5,198,-7.8,8.5],[198,194.3,-13.8,8.5],[194.3,190.2,-8.5,8.5],[190.2,184,-13.8,8.5],[184,164.2,-13.8,13.9],[164.2,160.8,-9.9,13.9],[160.8,149.1,-13.9,13.9],[149.1,123.7,-9.2,13.9],[123.7,111,-5.5,13.9],[111,100.2,-6.8,13.9],[100.2,89.2,-5.7,13.9],[89.2,76,-8.6,13.9],[76,61.3,-10.4,13.9],[61.3,41.2,-13.8,13.9],[41.2,39,-10,10.7]].map(([a,b,y,y2])=>['hangar',N(a),N(b),16.72,22,'planes',y,y2,'Hangar']),wells=[[144.8,132.6,-7.9,5.75,'Lift 3'],[38.6,26.5,-6.9,6.85,'Lift 1']]
const steps=[...new Set([...port,...starboard].map(p=>p[0]))].sort((a,b)=>a-b),reach=(x,s)=>s>0?lineAt(port,x):-lineAt(starboard,x)
// The flight deck is laid in short pieces, so that every cross-section has its true breadth.
const pieces=steps.slice(0,-1).flatMap((x,i)=>{const e=steps[i+1],k=Math.max(1,Math.ceil((e-x)/6)),q=(e-x)/k;return e-x<.2?[]:span(0,k-1,1).map(j=>{const m=x+(j+.5)*q;return ['flight',x+j*q,x+(j+1)*q,24.6,24.85,'wood',reach(m,-1),reach(m,1)]})})
const onDeck=rest('flight').map(([id,a,b,y,y2,name])=>[id,a,b,y-ISLAND,y2-ISLAND,name])
const topHolds=[...hall,...place(rest('main').filter(r=>!fore(r)),16.77,19.5),...place(rest('forecastle').filter(r=>!fore(r)),19.7,22),...place(rest('forecastle').filter(fore),19.3,22),...place(rest('gallery'),22.2,24.55),...wells.map(([a,b,y,y2,name])=>['elevator',N(a),N(b),16.72,24.8,'room',y,y2,name]),...pieces,['edgeLift',N(98.7),N(83.5),24.5,24.85,'wood',14.1,24.45,'Lift 2'],
  ...place(onDeck,24.9,26.9,ISLAND),...place(rooms.comm,27.05,29.3,ISLAND),...place(rooms.flag,29.45,31.5,ISLAND),...place(rooms.nav,31.65,33.8,ISLAND),...place(rooms.top,33.95,35.95,ISLAND),...place([['funnel',103.4,96.3,-2.1,2.1,'Funnel']],33.95,TOP,ISLAND),...place([['uptake',102.9,99.9,-1.6,1.6,'Uptake'],['uptake',99.4,96.8,-1.6,1.6,'Uptake']],33.95,TOP,ISLAND),...place([['masts',94.4,94,-.3,.3,'']],33.95,44.8,ISLAND),...place([['directors',108,105.8,-1.5,1.5,'5-inch director aft']],36.1,38.4,ISLAND)]

/* ---- guns, as they stand on the platforms: the model counts from bow and waterline ---- */
const F=n=>1-N(n)/L,gun=(type,n,y,z,dir)=>[F(n),y,z-base,dir,type],row=(type,z,y,list,dir=y>0?90:-90)=>list.map(n=>gun(type,n,y,z,dir))
const guns=[gun('u38',65,ISLAND,25,0),gun('u38',71.5,ISLAND,27.6,0),gun('u38',123.5,ISLAND,27.6,180),gun('u38',130,ISLAND,25,180),...row('five',22.3,15.5,[195.2,187.8,32.9,25.2]),
  gun('quad',-1.2,0,19.6,0),...row('quad',17,4,[212.7],180),...row('quad',17,-3.6,[212.7],180),gun('quad',85.9,ISLAND,34.6,0),gun('quad',111.3,ISLAND,31.7,180),gun('quad',118.6,ISLAND,29.5,180),
  ...row('quad',17,-15.5,[189]),...row('quad',17,-16.4,[160.2]),...row('quad',19.8,-17,[108.6,88.7,81.7]),...row('quad',17,16.3,[53.8,49]),...row('quad',22.3,17,[38.7,181.3]),...row('quad',22.3,22.2,[170.9,140.4]),
  ...row('twin',22.4,20.95,[160.2,157.6,154.4,151.8,120.4,118,115.4,112.9,76.8,74.3,71.8,69.1]),...row('twin',22.4,17.3,[12.6,10.1,7.6,5.2,2.5]),...row('twin',22.4,-15.7,[14,11.7,9.2,6.7,4.2]),...row('twin',22.4,-16.2,[33,30.4,27.8,25.4]),...row('twin',22.4,-16,[155.5,153,150.6,148.4,145.9]),...row('twin',27.1,ISLAND-4,[109.2,106.4,91.2,88.6])]
const model={L,B:49.54,deck:[[0,19.23-base],[F(40.005),16.67-base]],sheer:[[0,0],[1,0]],lines:deckEdge.map(([x,y])=>[1-x/L,y,y]).reverse(),guns}
const kept=interior('corsair','helldiver')
/** The tubs of the 40 mm guns beside the hull. */
const tubs=[[189,-15.5,2.9,13.6,17.9],[160.2,-16.4,2.9,13.6,17.9],[108.6,-17,2.9,16.4,20.7],[88.7,-17,2.9,16.4,20.7],[81.7,-17,2.9,16.4,20.7],[53.8,16.3,2.9,14.5,17.9],[49,16.3,2.9,14.5,17.9]]

export const ship={model,name:'USS Bunker Hill',water:base,base,height:62,tall:58,at:N(92),gunTypes:{...usGuns,quad:usGuns.u40,twin:[1.1,.9,1.7,2,1.3,.05,150],five:[1.2,2.6,2.9,1,4.4,.13]},ids:{u38:'second',five:'second',quad:'medium',twin:'light'},
  turrets:{u38:usTurrets.u38,five:[[[0,[[1,.6],[.6,1],[-.6,1],[-1,.6]]],[.35,[[1,.6],[.6,1],[-.6,1],[-1,.6]]],[.36,[[.55,.4],[.4,.55],[-.6,.55],[-.8,.4]]],[1.3,[[.45,.35],[.3,.6],[-.9,.6],[-1.2,.35]]],[1.95,[[.35,.25],[.2,.5],[-1.1,.5],[-1.5,.25]]]]]},
  colours:{hull:'#8797a5',house:'#a3b0ba',deck:'#8c989f'},wood:false,bottom:'#8b4a3f',ownStaffs:true,stern,stem,cuts,asPlanned:true,abreast:1,namesOnLong:true,holds,topHolds,bulkheadTop:16.5,tank:[N(166),N(26),1.9],
  beside:x=>tubs.filter(([n,,r])=>Math.abs(N(n)-x)<r).map(([n,y,r,z,z2])=>part('splinter',area([[y-Math.sign(y)*r,z],[y,z],[y+Math.sign(y)*r*.8,z+1],[y+Math.sign(y)*r,z+2],[y+Math.sign(y)*r,z2],[y-Math.sign(y)*r,z2]],'#a3b0ba',{w:.5}))),
  furnish:kept.furnish,across:kept.across,
  fills:{bunk:'#efe9d6',dining:'#f3ead0',galley:'#f0d9c4',shelves:'#e9e2cd',uptake:'#ecd9cf',winch:'#dfe3e4',bench:'#e6dfcf',bombs:'#dbe0c8',fish:'#dfe6e8',gas:'#f3dccb',water:'#dbe9ee',planes:'#f3efdf',wood:'#5f7282',chain:'#e2ddd3',steering:'#d5dde0',plot:'#cfd8dc'},
  platforms:[['decks',[[N(209.8),13.9],[N(-1.1),13.9]]],['decks',[[N(208.7),11.3],[N(-.5),11.3]]],['decks',[[N(206.4),8.95],[N(-.1),8.95]]],['decks',[[N(198),6.45],[N(142),6.45]]],['decks',[[N(86),6.45],[N(0),6.45]]],['decks',[[N(188),3.95],[N(150),3.95]]],['decks',[[N(79),3.95],[N(.2),3.95]]],['decks',[[N(166),1.9],[N(26),1.9]]],['hangarDeck',[[.2,16.67],[N(-2.2),16.67]],1.2]],
  bulkheads:[...[202.5,198,191,184,176,166,159,150,142,79,74,67,58,50,44,39,32,26,19,15,8,4].map(n=>[n,16.5]),...[131,121,111,100,93,86].map(n=>[n,13.8])].map(([n,z])=>[N(n),z]),place:x=>`Frame ${Math.round(214.94-x/1.2192)}`,where:x=>{const n=Math.round(214.94-x/1.2192);return [`Frame ${n}`,`Spant ${n}`]},
  walls:[0,1.2,2.45,3.65].map(d=>({at:3.9,lean:0,to:8.95,list:skin.map(([x,y])=>[x,y+d])})),wallFill:['void','void','oil','oil'],torpedoWall:0,
  plates:[['belt',N(166),N(39),6.1,9.15,102,.35,0,,64]],deckPlates:[['hangarArmour',N(184),N(39),16.6,64],['armourDeck',N(166),N(39),8.92,38,null,'low']],thick:{},boxes:[],
  shafts:[[[N(182),2.4],[N(141),3.4]],[[N(173),2.35],[N(110),3.6]]],screws:[{x:N(182),y:4.6,z:2.35,r:2.05,blades:4,shaft:20,rise:.4},{x:N(173),y:9.15,z:2.3,r:2.05,blades:4,shaft:28,rise:.5}],
  rudders:[{x:N(198.6),x2:N(190),y:0,z:0,z2:6,side:at([[198.6,6],[194,5.3],[190,4.6],[191.4,0],[198.6,0]])}],keels:[N(140),N(75),1.7],
  tones:{hangar:'#e9e4d2',elevator:'#cfc7ad',gas:'#e7bf9f',bombs:'#c3cbaa',torpedoes:'#c9d3d6',cold:'#d7e6ea',water:'#cfe0e6',uptake:'#e9d6cc',intake:'#dfe8ea',fans:'#dfe8ea',turbine:'#a9bcc6',generator:'#cfd9bf',steering:'#cfd8dc',shaft:'#e6e3da',control:'#cfd8dc',command:'#cfd8dc',flag:'#ecd3b4',bridge:'#cfd8dc',conning:'#b9c1c6',radar:'#cfd8dc',weather:'#dfe6e8',passage:'#eceeec',shops:'#e2dccb',galley:'#f0d9c4',mess:'#f3ead0',pilots:'#e3d3ad',captain:'#ecd3b4',officers:'#efe3c3',crew:'#ece5cf',hospital:'#f2dcd8',stores:'#e4ddc8',offices:'#e8e2d6',sanitary:'#dfe8ea',service:'#dfe8ea',photo:'#d6cfe0',cells:'#d8d3cc',pumps:'#d3dce0',gear:'#cfd4d6',catapult:'#cfd4d6',windlass:'#cfd4d6',mooring:'#dfe3e4',chain:'#d5d0c6',handing:'#d9ceb0',void:'#f8f6ef'},
  // In the side view the platforms, boats and gangways lie before the hull, so all is drawn on top of it.
  profile:(kit,o)=>o.banks===undefined?profile(kit):[],onSide:kit=>[propellers(ship.screws),...profile(kit)],aerials:false,rails:[],ports:{rows:[],r:.2},anchor:[],man:256,capstans:[],hatches:[]}
const wood='#5f7282'

/* ---- the plan of the flight deck ---- */
const wires=[196.95,191.9,187,182,176.9,171.65,166.4,161.4,155.3,150.85,145.4,137.5,130,122.3],barriers=[131.8,124.5,119.4,114,105.2],joints=[149.2,112.2,78,40.1],free=x=>x>N(132.5)&&x<N(62)?[[x,-10],[x,reach(x,1)]]:[[x,reach(x,-1)],[x,reach(x,1)]]
/** Her number stands at both ends of the deck, to be read by pilots who come in from aft or from ahead. */
const number=(x,s)=>[[[[0,0],[0,1]],[[0,1],[.16,.8]]],[[[-.1,1],[.7,1],[.2,0]]]].map((c,i)=>c.map(l=>line(l.map(([u,v])=>[x+s*v*8.5,s*(3.4-i*4.4-u*5)]),{w:9,c:'#e6e2d6'})))
const elevators=()=>part('elevator',wells.map(([a,b,y,y2])=>[box(N(a),y,N(b),y2,'#7d8f9d',{w:1}),box(N(a)+.5,y+.5,N(b)-.5,y2-.5,'none',{w:.35})]))
/** The lift at the edge of the deck: its platform reaches out over the side and folds up for narrow waters. */
const edgeLift=()=>part('edgeLift',box(N(98.7),14.1,N(83.5),24.45,'#7d8f9d',{w:1}),many([[[N(98.7),18.95],[N(83.5),18.95]],...span(14.8,24,.9).map(y=>[[N(98.5),y],[N(83.7),y]])],{w:.25}),both(s=>box(N(91.1)+s*9.4-.35,14.1,N(91.1)+s*9.4+.35,20.5,DIM,{w:.4})))
const deckPlan=()=>[part('flight',area(flight,wood,{w:.9}),many(span(1.9,N(-4.2),.9).map(free),{w:.14,c:'#43525e'}),line(port,{w:1.6,c:DIM}),line(starboard.map(([x,y])=>[x,-y]),{w:1.6,c:DIM}),number(N(210.5),1),number(N(-2),-1)),part('joints',many(joints.map(n=>free(N(n))),{w:.9,c:BOOT})),elevators(),edgeLift(),
  part('wires',many(wires.map(n=>free(N(n))),{w:.7,c:'#e6e8e6'}),wires.flatMap(n=>both(s=>ring(N(n),free(N(n))[s>0?1:0][1]-s*.4,.42,{f:PALE,w:.35})))),
  part('barriers',barriers.map(n=>free(N(n))).flatMap(l=>[line(l,{w:1.7,c:BOOT}),line(l,{w:.7,c:'#e6cfa3'})])),
  part('catapult',[[39,3.2,10.3],[31.6,-4.3,-9.1]].map(([a,b,y])=>[line([[N(a),y],[N(b),y]],{w:2.2,c:BOOT}),line([[N(a),y],[N(b),y]],{w:.8,c:PALE})])),part('signalman',box(N(206),15.6,N(203),17.4,PALE,{w:.5}))]
const tubsAbove=()=>part('splinter',tubs.map(([n,y,r])=>ring(N(n),y,r,{f:'#b4bfc6',w:.6})))
ship.flat=()=>[tubsAbove(),part('gallery',area(gallery,'#b4bfc6',{w:.6}))]
const parked=[...[[-8.5,-6],[0,0],[8.8,6]].flatMap(([y,t])=>[203.5,193,182.5].map((n,i)=>[i<2?'helldiver':'avenger',N(n),y,t,true])),...[-9.4,-3.2,3,9.2].flatMap(y=>[171.5,162.8].map(n=>['corsair',N(n),y,0,true])),['corsair',N(153.5),9,0,true],['corsair',N(153.5),-9.5,0,true],['corsair',N(33),10.3,0],['hellcat',N(25),-8.9,0]]
ship.over=()=>{
  const q=(id,list,f='#a3b0ba',o={w:.6})=>part(id,area(moveTo(list),f,o)),c=(id,n,y,r,f=PALE)=>part(id,ring(N(n),y+ISLAND,r,{f,w:.5})),deckHouse=(a,b)=>box(N(a),ISLAND-2.1,N(b),ISLAND+2.1,'#a3b0ba',{w:.5})
  // The flight deck lies above the guns on the decks below it.
  return [deckPlan(),parked.map(([k,x,w,t,folded])=>part('plane',planeAbove(k,x,w,t,folded))),part('platforms',walks.map(l=>area(moveTo(l),PALE,{w:.45}))),part('light',[109.2,106.4,91.2,88.6].map(n=>[ring(N(n),ISLAND-4,.45,{f:DIM,w:.3}),line([[N(n),ISLAND-4],[N(n),ISLAND-5.4]],{w:.8,c:GUN})])),
    part('house',deckHouse(125.2,121.2),deckHouse(74,70)),part('second',[[65,0],[71.5,0],[123.5,180],[130,180]].map(([n,t])=>gunAbove(N(n),ISLAND,t,usGuns.u38,usTurrets.u38,'#a3b0ba'))),q('house',commHouse),q('flagBridge',flagWalk,PALE,{w:.45}),q('house',flagHouse),c('splinter',118.6,0,2.77),c('directors',115.3,0,1.2),c('directors',77.5,0,1.28),
    q('bridge',navWalk,PALE,{w:.45}),q('bridge',navHouse),c('splinter',111.4,0,2.76),q('controls',topWalk,PALE,{w:.45}),q('house',topHouse),...both(s=>c('searchlights',s>0?91:91.6,s*3.25,.6,'#f8f4dc')),c('directors',81.8,0,1.1),c('controls',107.1,0,1.4),q('funnel',funnel,'#7d8a93',{w:.8}),part('funnel',[[102.9,99.9],[99.4,96.8]].map(([a,b])=>[box(N(a),ISLAND-1.5,N(b),ISLAND+1.5,BOOT,{w:.5}),many([[[N(a),ISLAND-1.5],[N(b),ISLAND+1.5]],[[N(a),ISLAND+1.5],[N(b),ISLAND-1.5]]],{w:.4,c:PALE})])),
    q('controls',skyWalk,PALE,{w:.5}),c('controls',90.6,0,1.4,'#a3b0ba'),c('splinter',85.9,0,2.78),part('medium',[[85.9,1],[111.3,-1],[118.6,-1]].map(([n,s])=>[box(N(n)-1.3,ISLAND-1.7,N(n)+.4*s,ISLAND+1.7,'#a3b0ba',{w:.4}),[-1.1,-.75,.75,1.1].map(y=>line([[N(n),ISLAND+y],[N(n)+s*2.4,ISLAND+y]],{w:.8,c:GUN}))])),
    part('directors',box(N(108.2),ISLAND-1.5,N(105.8),ISLAND+1.5,'#a3b0ba',{w:.6}),box(N(106.8),ISLAND-2.4,N(106.4),ISLAND+2.4,PALE,{w:.4})),q('platforms',radarWalk,PALE,{w:.5}),part('radar',ring(N(98.2),ISLAND,.4,{f:DIM,w:.4}),box(N(98.4),ISLAND-2.6,N(98),ISLAND+2.6,DIM,{w:.4}),ring(N(93.8),ISLAND,1.1,{f:PALE,w:.5}),line([[N(93),ISLAND-1.4],[N(92.7),ISLAND],[N(93),ISLAND+1.4]],{w:1.4,c:DIM})),part('masts',box(N(94)-.12,ISLAND-4.6,N(94)+.12,ISLAND+4.6,DIM,{w:.3}),ring(N(96),ISLAND,.35,{f:DIM,w:.4}),ring(N(103.1),ISLAND,.3,{f:DIM,w:.4}))]
}

/* ---- decks on the sheet, from the island down to the double bottom ---- */
const strip=rows=>rows.map(([id,a,b,y,y2,name])=>[id,N(a),N(b),y,y2,name]),whole=(name,id,z,outline,list,wide)=>({name,id,z,outline,edge:[[Math.min(...outline.map(p=>p[0])),1],[Math.max(...outline.map(p=>p[0])),1]],wide,rooms:strip(list)}),inHull=(name,z,key,more={})=>({name,hull:true,z,rooms:strip(rooms[key]),...more})
const inHall=()=>[part('hangar',area([...hall.map(r=>[r[1],r[6]]).flatMap((p,i)=>[p,[hall[i][2],p[1]]]),...[...hall].reverse().flatMap(r=>[[r[2],r[7]],[r[1],r[7]]])],'#e9e4d2',{w:.6,o:.6}),words((N(176)+N(150))/2,-1,'Hangar',{s:22}))]
const lifts=()=>wells.map(([a,b,y,y2,name])=>words((N(a)+N(b))/2,(y+y2)/2,name,{s:14})),both2=()=>[...deckEdge,...other(deckEdge)]
ship.levels=[
  [{...whole('Navigating bridge','bridge',31.6,navWalk,rooms.nav,5.6),bare:true,dx:-62},{...whole('Flag bridge','flagBridge',29.4,[...flagHouse.slice(0,3),...flagWalk,...flagHouse.slice(-2)],rooms.flag,5.6),bare:true,dx:2}],
  [{...whole('Communication platform','platforms',27,[...commHouse.slice(0,9),...walks[1].slice(1),walks[1][0],...walks[0].slice(1),walks[0][0]],rooms.comm.filter(r=>r[1]<113),6),bare:true,dx:-20}],
  [{...whole('Flight deck','flight',24.85,flight,rooms.flight,20),more:()=>[elevators(),edgeLift(),lifts()]}],
  [whole('Gallery deck','gallery',22.1,gallery,rooms.gallery.filter(r=>!well(r)),25)],[{...whole('Forecastle deck and upper hangar','shell',19.23,both2(),rooms.forecastle.filter(r=>!well(r)),17),more:()=>part('elevator',box(N(38.9),-7,N(26.2),7,'#cfc7ad',{w:.5}))}],
  [{...inHull('Main deck, the hangar deck',16.67,'main'),more:()=>[inHall(),tubsAbove()]}],[inHull('Second deck',13.9,'second',{from:N(210),to:N(-1.4)})],[inHull('Third deck',11.3,'third',{from:N(208.9),to:N(-.5)})],[inHull('Fourth deck',8.95,'fourth',{from:N(207),to:N(-.1)})],[inHull('First platform',6.45,'plat1',{from:N(202.6),to:N(0)})],[inHull('Second platform',3.95,'plat2',{from:N(188),to:N(.2)})],
  [{name:'Hold',hull:true,z:2,from:N(180),to:N(1),rooms:[...strip(rooms.hold),...strip(rooms.plat2.filter(r=>!inside(r)))]}],[inHull('Double bottom',1,'bottom',{from:N(166),to:N(1)})]]

/* ---- the last sheet: aircraft, guns, the lift at the deck edge, propeller and rudder, each at its own scale ---- */
ship.details=({ship:s})=>{
  const big=(k,x,y,...inner)=>`<g transform="translate(${round(x)} ${round(y)}) scale(${k})">${inner.flat(9).join('')}</g>`,light=()=>part('light',area([[-.42,0],[.42,0],[.14,.95],[-.14,.95]],DIM,{w:.12}),both(q=>[box(-.7,1.13+q*.09,.25,1.27+q*.09,PALE,{w:.12}),bar([.25,1.2+q*.09],[1.45,1.45+q*.09],.07,GUN,{w:.1})]),ring(-.25,1.5,.19,{f:'#c9a24b',w:.12}),box(.06,.75,.12,1.85,'#a3b0ba',{w:.12}))
  return sheet([0,30,2500,2030],s.name,[
    ['corsair','helldiver','avenger'].map((k,i)=>[big(5.4,640+i*820,300,[line([[-13.4,0],[3.2,0]],{w:.2}),part('plane',planeSide(k,0,0,1,.18)),man(2.4,0),i?'':ruler(-9,-.5,5,1,.12,1.6)]),big(3.2,[290,1060,1850][i],700,[part('plane',planeAbove(k,0,0,90,false,.2))]),big(3.2,[590,1430,2240][i],700,[part('plane',planeAbove(k,0,0,90,true,.2))])]),
    big(7.4,300,1290,[part('second',gunSide(0,0,1,s.gunTypes.u38,s.turrets.u38)),man(-4.4,0),ruler(-3,-.45,5,1,.12,1.6)]),
    big(9,900,1290,[part('second',gunSide(0,0,1,s.gunTypes.five,s.turrets.five),ring(-.9,1.5,.42,{f:PALE,w:.2}),ring(-.9,1.5,.28,{f:'#c9a24b',w:.15}),box(-1.75,1.32,-1.1,1.7,GUN,{w:.2}),bar([-1.5,1.95],[.5,1.95],.16,PALE,{w:.15})),man(-2.6,0)]),
    big(11,1620,1290,[part('medium',box(-1.5,0,1.1,.35,DIM,{w:.2}),area([[-1.3,.35],[.9,.35],[.5,1.2],[-.8,1.2]],PALE,{w:.2}),[0,.28].map(z=>[bar([.1,1.35+z],[3.1,2.05+z],.07,GUN,{w:.12}),box(-.9,1.02+z,.2,1.3+z,'#c9a24b',{w:.1}),bar([.2,1.37+z],[.9,1.54+z],.17,DIM,{w:.1})]),area([[-1.6,.35],[-1.6,1.5],[-1.35,1.5],[-1.35,.35]],'#a3b0ba',{w:.2}),line([[-1.9,.5],[-1.35,.5]],{w:.4})),man(-2.5,0)]),big(14,2150,1290,[light(),man(-1.4,0)]),
    `<g transform="translate(580 1870)">${big(4,0,0,part('flight',area([[-13,-3],[13,-3],[13,4.9],[-13,4.9]],wood,{w:.4})),part('edgeLift',box(-9.25,0,9.25,10.35,'#7d8f9d',{w:.4}),line([[-9.25,4.9],[9.25,4.9]],{w:.2})),part('plane',planeAbove('corsair',0,5.2,0,true,.2)))}</g>`,
    big(9,1300,1900,[part('propeller',screw(0,2.1,2.05,4))]),big(7.4,1950,1900,[part('rudder',area(s.rudders[0].side.map(([a,b])=>[a-N(194.3),b]),DIM,{w:.3}),line([[.6,5.5],[.6,7.6]],{w:4,c:BOOT})),man(-7.4,0)])])
}
export const {draw,hull,kit}=steelDraw(ship)
