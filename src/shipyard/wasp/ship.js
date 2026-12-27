// The Wasp as she was early in 1942, in metres, measured on her Booklet of General Plans of that year (archive.org, cv7bogp1942, 1:192): both outboard profiles, the inboard
// profile, nine decks, the flight deck and the platforms of the island. Her hull stands in hull.js, all above the main deck is traced in profile.js.
import {area,box,line,many,part,ring,sheet,span,words} from '../../resolution/pen.js'
import {n as round} from '../../resolution/pen.js'
import {lineAt} from '../bismarck/plan.js'
import {fill as filled,interior,propellers} from '../saratoga/interior.js'
import {steelDraw} from '../steel/draw.js'
import {gunSide,screw} from '../steel/fit.js'
import {BOOT,DIM,GUN,PALE,bar,man,ruler} from '../steel/parts.js'
import {planeAbove,planeSide} from '../yorktown/planes.js'
import {L,N,at,base,cuts,deckEdge,stem,stern,wide,wider} from './hull.js'
import {profile} from './profile.js'
import {rooms} from './rooms.js'

const both=f=>[1,-1].map(f),ISLAND=-9.82,TOP=42.1,fill={...filled,turbine:'turbine',boats:'boats',steering:'steering'},flat=list=>at(list).map(([x,y])=>[x,y*wide]),other=list=>list.map(([x,y])=>[x,-y]).reverse()
/** The edges of the flight deck, port and starboard. */
const port=flat([[178.5,13.4],[154,13.4],[143,14.5],[120,16.5],[104,17.9],[71,17.9],[66,17.3],[54,15.9],[43,14.5],[34,13.5],[4,13.5],[0,11.5],[-4.5,10.5]]),starboard=flat([[178.5,11.9],[138,11.9],[137,13.3],[104.1,13.5],[104,15],[66,15],[62,12.3],[34,12.3],[4,12.4],[0,11],[-4.5,10.4]])
const flight=[...port,...other(starboard)]
/** Half a round platform beside the hull, from frame to frame and out to y. */
const bulge=(a,b,y,y2)=>span(0,6,1).map(i=>[(a+b)/2+(a-b)/2*Math.cos(i*Math.PI/6),y+(y2-y)*Math.sin(i*Math.PI/6)])
/** The gallery deck with the platforms of the guns, port and starboard. */
const gallery=[...flat([[176,13.3],[168,13.5],[168,15.8],...bulge(167.6,161,15.8,17.2),...bulge(160.8,155.4,15.8,17.2),[155,13.2],...bulge(151.5,146.5,14.4,18),[137,14.1],[137,15.4],...[134.7,131.5,128.3,125,121.8,118.6,115.4,112.2].flatMap(n=>bulge(n+1.5,n-1.5,16.2+(134.7-n)*.05,17.6+(134.7-n)*.05)),[103.5,18.1],[71,18.1],[66,17.8],...[63.2,60.9,58.6,56.3,54].flatMap(n=>bulge(n+1.1,n-1.1,17,18.6)),[52,15.6],[37.5,13.6],...bulge(37,31,14.5,17.2),...bulge(30.8,24.5,14.5,17.2),[23.5,14.2],[23.5,11.4],[9,10],[0,8.6],[-4,7.8]]),
  ...other(flat([[176,12.3],[168,12.3],[168,14.3],...bulge(167.6,161,14.3,16),...bulge(160.8,155.4,14.3,16),[155,12.4],...[153.2,150.2,146.2,144.1,141.2,138.8].flatMap(n=>bulge(n+1,n-1,13.4,15)),[137,14.8],[105,14.9],[104,15.2],[66,15.2],[60,13],...[54.7,52,49.1,47.1,44,42].flatMap(n=>bulge(n+1,n-1,13.4,15)),[38,12.4],...bulge(37,31,14.3,16),...bulge(30.8,24.5,14.3,16),[23.5,13.2],[23.5,11.5],[9,10.2],[0,8.8],[-4,7.9]]))]

/* ---- the island, deck by deck, abreast counted from its own middle: read on the sheet of the bridges in its own units ---- */
const own=(mid,n0,x0)=>list=>list.map(([x,y])=>[N(n0-(x-x0)/74.75),(mid-y)/62.8]),nav=own(1435,95,7915),comm=own(2145,95,7915),light=own(1300,90,5765),moveTo=list=>list.map(([x,y])=>[x,y+ISLAND]),oval=(a,b,w,k=1.6)=>[...span(-2,2,1).map(i=>[N(a)+k*(1-Math.cos(i*Math.PI/4)),-w*Math.sin(i*Math.PI/4)]),[N(b)-.6,-w],[N(b),-w+.6],[N(b),w-.6],[N(b)-.6,w]]
const bridge=nav([[7480,1350],[7655,1350],[7655,1215],[7680,1188],[8175,1188],[8210,1222],[8880,1222],[8880,1155],[9150,1155],[9150,1095],[9225,1095],[9225,1200],[9760,1200],[9785,1225],[9785,1595],[9720,1650],[9480,1650],[9380,1635],[8000,1635],[7850,1630],[7480,1500]]),pilots=nav([[7700,1282],[9640,1282],[9770,1350],[9770,1530],[9640,1585],[7700,1585]])
const lower=comm([[6995,2240],[7030,2160],[7085,2115],[7240,2115],[7480,2075],[7480,2005],[9700,1990],[9960,2090],[10160,2090],[10230,2150],[10245,2240],[10210,2310],[10130,2350],[10050,2310],[9950,2285],[9700,2300],[7480,2305],[7250,2305],[7250,2345],[7110,2365],[7030,2320]]),house=comm([[7690,1995],[9690,1995],[9690,2300],[7690,2300]]),lights=light([[5330,1230],[5390,1120],[5400,950],[5770,950],[5770,1650],[5400,1650],[5390,1490],[5330,1380]]),funnel=oval(94.9,87.8,2.4),sky=[[83.3,2],[83.1,3.5],[82.6,3.5],[78.3,.6],[78.3,-.6],[82.6,-3.5],[83.1,-3.5],[83.3,-2]].map(([n,y])=>[N(n),y])
const onDeck=[['stores',104,101,-2.4,2.4,'Flight deck gear'],['uptake',98,94.2,-2.4,2.4,'Uptake of boilers 8 to 10'],['control',94,91.6,-2.4,2.4,'Damage control station'],['magazine',91.6,90,-2.4,2.4,'Ready ammunition'],['uptake',90,87,-2.4,2.4,'Uptake of boilers 2 to 4'],['pilots',87,81.2,-2.4,2.4,'Squadron ready room 2'],['pilots',81.2,76.1,-2.4,2.4,'Squadron ready room 1'],['pilots',76.1,71.3,-2.4,2.4,'Squadron service room 1'],['magazine',71.3,68.3,-2.4,2.4,'Clipping room'],['magazine',107,104.5,-3.2,0,'Clipping room, 1.1-inch'],['magazine',67,64.5,-3.2,0,'Clipping room, 1.1-inch']]
const signals=[['stores',98,96.5,-2.4,0,'Pilot balloons'],['stores',98,96.5,.1,2.4,'Aviation lubricating oil'],['uptake',96.5,93.1,-2.4,2.4,'Uptake'],['magazine',93.1,90.1,-2.4,2.4,'Ready service ammunition'],['uptake',90.1,87,-2.4,2.4,'Uptake'],['weather',87,84.5,-2.4,0,'Aerological office and laboratory'],['passage',87,84.5,.1,2.4,'Passage'],['weather',84.4,81.2,-2.4,1.2,'Pilot balloon plot'],['radio',81,79.4,-2.4,1.2,'Coding room'],['radio',79.2,76.1,-2.4,1.2,'Main communication station'],['radio',76,71.3,-2.4,2.4,'Radio central']]
const navigating=[['sanitary',100.8,98,-1,1.3,'Toilets'],['captain',97.9,96.3,.1,2.4,'Captain’s emergency cabin'],['captain',97.9,96.3,-2.4,0,'Navigator’s emergency cabin'],['conning',96.3,95.3,-2.4,2.4,'Secondary conning station'],['uptake',95.3,91.6,-2.4,2.4,'Uptake'],['magazine',91.6,90,-2.4,2.4,'Ammunition handling'],['uptake',90,86.9,-2.4,2.4,'Uptake'],['passage',86.9,86,-2.4,2.4,'Passage'],['command',86,82,-2.4,2.4,'Air plot'],['radar',81.8,78.6,0,2.4,'Radar control room'],['control',81.8,78.6,-2.4,-.1,'Control room'],['command',78.5,75.1,-2.4,1.3,'Chart house'],['bridge',75.1,70.2,-2.4,2.4,'Pilot house'],['command',81.9,78.4,2.5,4.4,'Primary fly control']]
const tower=()=>part('conning',area(nav([[9400,1345],[9510,1345],[9560,1380],[9575,1435],[9560,1490],[9510,1525],[9400,1525]]),'#8d959a',{w:.8}))

/* ---- from the lists to the sections ---- */
const place=(list,z,z2,y0=0)=>list.map(([id,a,b,y,y2,name])=>[id,N(a),N(b),z,z2,fill[id]||'room',y+y0,y2+y0,name]),tall=['boiler','turbine'],well=r=>r[0]==='elevator'&&/^Lift \d/.test(r[5]),rest=k=>rooms[k].filter(r=>!tall.includes(r[0])&&!well(r)),fore=r=>r[1]<=36.7
const holds=[...place(rooms.p17.filter(r=>tall.includes(r[0])),1.13,8.3),...place(rest('p17'),1.13,3.35),...place(rest('p16'),3.45,5.85),...place(rest('p15'),5.97,8.28),...place(rest('p14'),8.38,10.85),...place(rooms.p13.filter(r=>!tall.includes(r[0])),10.97,13.3),...place(rest('p12'),13.42,15.95),...place(rest('p11').filter(fore),16.08,18.35)]
const hall=[[155,137,-12.2,14.2],[137,105,-8.5,14.8],[105,98,-5.9,14.8],[98,87.1,-2.8,14.8],[87,68,-7.2,14.8],[68,37,-11.9,14.4]].map(([a,b,y,y2])=>['hangar',N(a),N(b),16.12,21.5,'planes',y,y2,'Hangar']),wells=[[167.7,155.7,-6.2,7.2,'Lift 3'],[86.4,74.4,-7,6.4,'Lift 2']]
const steps=[...new Set([...port,...starboard].map(p=>p[0]))].sort((a,b)=>a-b),reach=(x,s)=>s>0?lineAt(port,x):-lineAt(starboard,x)
// The flight deck is laid in short pieces, so that every cross-section has its true breadth.
const pieces=steps.slice(0,-1).flatMap((x,i)=>{const e=steps[i+1],k=Math.max(1,Math.ceil((e-x)/6)),q=(e-x)/k;return e-x<.1?[]:span(0,k-1,1).map(j=>{const m=x+(j+.5)*q;return ['flight',x+j*q,x+(j+1)*q,24.13,24.38,'wood',reach(m,-1),reach(m,1)]})})
const topHolds=[...hall,...place(rest('p11').filter(r=>!fore(r)),16.12,18.35),...place(rest('p10'),18.65,21.6),...place(rest('p09'),21.7,24.05),...wells.map(([a,b,y,y2,name])=>['elevator',N(a),N(b),16.12,24.1,'room',y,y2,name]),...pieces,
  ...place(onDeck,24.4,26.65,ISLAND),...place(signals,26.75,29.4,ISLAND),...place(navigating,29.5,31.75,ISLAND),...place([['funnel',94.9,87.8,-2.4,2.4,'Funnel']],31.8,TOP,ISLAND),...place([['uptake',93.1,91.7,-1.2,1.2,'Uptake'],['uptake',90,88.5,-1.2,1.2,'Uptake']],31.8,TOP,ISLAND),...place([['directors',100.4,97.7,-1.5,1.5,'5-inch director aft']],33.2,35.4,ISLAND),...place([['directors',74.8,72.2,-1.5,1.5,'5-inch director ahead']],33.8,36,ISLAND),...place([['masts',80.4,80,-.3,.3,'']],31.8,44,ISLAND),...place([['controls',80.2,78.3,-1.4,1.4,'Sky control']],37.4,39.7,ISLAND)]

/* ---- guns, as they stand on the platforms: the model counts from bow and waterline ---- */
const F=n=>1-N(n)/L,gun=(type,n,y,z,dir)=>[F(n),y*wide,z-base,dir,type],row=(type,z,y,list,dir=y>0?90:-90)=>list.map(n=>gun(type,n,y,z,dir))
const guns=[...row('five',21.2,-13.5,[165.3,158.4],180),...row('five',21.2,15.5,[164,158.7],180),...row('five',21.2,-13.5,[33.6,26.7],0),...row('five',21.2,15.5,[33.5,27.5],0),
  gun('quad',108.5,-13.3,24.4,180),gun('quad',105.5,-11.6,26.8,180),gun('quad',65.5,-11.6,26.8,0),gun('quad',62.3,-13.2,24.4,0),gun('forty',149,16.6,22.6,90),
  ...row('twenty',23,-14.1,[153.2,150.2,146.2,144.1,141.2,139.3]),...row('twenty',23,-14.1,[54.7,52,49.1,47.1,44,42]),...row('twenty',24,-14.4,[77.3,73.9,71.3,68.8]),...[134.7,131.5,128.3,125,121.8,118.6,115.4,112.2].map(n=>gun('twenty',n,16.7+(134.7-n)*.05,23,90)),...row('twenty',23,17.7,[63.2,60.9,58.6,56.3,54]),
  ...row('twenty',16.3,-3,[173.2],180),...row('twenty',16.3,3,[173.2],180),gun('twenty',-1.9,0,19.7,0),...row('fifty',18.3,-8.5,[171.9,170],180),...row('fifty',18.3,8.5,[171.9,170],180),gun('fifty',136.2,-14.2,23,-90)]
const model={L,B:37,deck:[[0,18.6-base],[F(36.605),16.06-base]],sheer:[[0,0],[1,0]],lines:deckEdge.map(([x,y])=>[1-x/L,y,y]).reverse(),guns}
const kept=interior('wildcat','vindicator'),craft=(m,z)=>area([[-1.5,1.7],[-1.25,.6],[-.3,.05],[.3,.05],[1.25,.6],[1.5,1.7]].map(([a,b])=>[m+a,z+b]),'#e6cfa3',{w:.5})

export const ship={model,name:'USS Wasp',water:7.08,base,height:58,tall:56,at:N(80),gunTypes:{five:[1.2,2.6,2.9,1,4.4,.13],quad:[2.4,2.4,1.6,4,1.9,.04],forty:[2.2,2.2,1.6,4,2.2,.045],twenty:[.8,.5,1.6,1,1.4,.035],fifty:[.8,.5,1.7,1,1.2,.03]},ids:{five:'second',quad:'medium',forty:'medium',twenty:'light',fifty:'light'},
  turrets:{five:[[[0,[[1,.6],[.6,1],[-.6,1],[-1,.6]]],[.35,[[1,.6],[.6,1],[-.6,1],[-1,.6]]],[.36,[[.55,.4],[.4,.55],[-.6,.55],[-.8,.4]]],[1.3,[[.45,.35],[.3,.6],[-.9,.6],[-1.2,.35]]],[1.95,[[.35,.25],[.2,.5],[-1.1,.5],[-1.5,.25]]]]]},
  colours:{hull:'#8797a5',house:'#a3b0ba',deck:'#8c989f'},wood:false,bottom:'#8b4a3f',ownStaffs:true,stern,stem,cuts,wider,asPlanned:true,abreast:1,namesOnLong:true,holds,topHolds,bulkheadTop:15.9,tank:[N(132),N(25),1.13],
  furnish:kept.furnish,across:{...kept.across,boats:(y,y2,z)=>part('boats',[.6,2.9].map(h=>craft((y+y2)/2,z+h)))},
  fills:{bunk:'#efe9d6',dining:'#f3ead0',galley:'#f0d9c4',shelves:'#e9e2cd',uptake:'#ecd9cf',winch:'#dfe3e4',bench:'#e6dfcf',bombs:'#dbe0c8',fish:'#dfe6e8',gas:'#f3dccb',water:'#dbe9ee',planes:'#f3efdf',wood:'#6f7f8c',chain:'#e2ddd3',steering:'#d5dde0',plot:'#cfd8dc',boats:'#e9e4d2'},
  platforms:[['decks',[[N(174.9),13.4],[N(-1.1),13.4]]],['decks',[[N(174.2),10.95],[N(-.6),10.95]]],['decks',[[N(161),8.36],[N(-.2),8.36]]],['decks',[[N(172.7),7.46],[N(161),7.46]]],['decks',[[N(168),5.95],[N(110.5),5.95]]],['decks',[[N(76),5.95],[N(2),5.95]]],['decks',[[N(155),3.43],[N(110.5),3.43]]],['decks',[[N(76),3.43],[N(4),3.43]]],['hangarDeck',[[.4,16.06],[N(-2.1),16.06]],1.2]],
  bulkheads:[...[168,161,155,147,139,131,121].map(n=>[n,15.9]),...[118,110.5,100,95,91.5,86.5,76].map(n=>[n,10.8]),...[68,62,56,49.5,43,36.6,31,25,19,13,8,4].map(n=>[n,15.9])].map(([n,z])=>[N(n),z]),place:x=>`Frame ${Math.round((214.82-x)/1.2192)}`,where:x=>{const n=Math.round((214.82-x)/1.2192);return [`Frame ${n}`,`Spant ${n}`]},
  walls:[{at:5.9,lean:0,to:8.36,list:flat([[110.5,10.1],[68,10.1],[62,9.5],[43,6.6],[36.6,5.4]])}],wallFill:['oil'],torpedoWall:0,
  plates:[['belt',N(118),N(62),5.95,10.95,16],['steeringBelt',N(167),N(156),5.95,8.28,87,2,2,'inner']],deckPlates:[['armourDeck',N(118),N(62),16.02,32],['aftDeck',N(167),N(156),8.3,31]],thick:{},boxes:[],
  shafts:[[[N(159.6),2.5],[N(110.5),3.9]]],screws:[{x:N(159.6),y:5.71,z:2.5,r:2.36,blades:3,shaft:33,rise:.8}],
  rudders:[{x:N(168.2),x2:N(160.8),y:0,z:.1,z2:4.4,side:at([[168.2,4.4],[164.4,3.9],[164.3,2.75],[160.8,2.65],[161.5,.1],[168.2,.1]])}],skegs:[at([[164,3.9],[164,2.8],[160.6,2.7],[160.3,3.35]])],keels:[N(125),N(60),1.6],
  tones:{hangar:'#e9e4d2',boats:'#e6d9b8',elevator:'#cfc7ad',gas:'#e7bf9f',bombs:'#c3cbaa',torpedoes:'#c9d3d6',cold:'#d7e6ea',water:'#cfe0e6',uptake:'#e9d6cc',fans:'#dfe8ea',turbine:'#a9bcc6',generator:'#cfd9bf',steering:'#cfd8dc',shaft:'#e6e3da',switches:'#dbe2cf',control:'#cfd8dc',command:'#cfd8dc',bridge:'#cfd8dc',conning:'#b9c1c6',radar:'#cfd8dc',weather:'#dfe6e8',passage:'#eceeec',shops:'#e2dccb',galley:'#f0d9c4',mess:'#f3ead0',pilots:'#e3d3ad',captain:'#ecd3b4',officers:'#efe3c3',crew:'#ece5cf',hospital:'#f2dcd8',stores:'#e4ddc8',offices:'#e8e2d6',sanitary:'#dfe8ea',service:'#dfe8ea',photo:'#d6cfe0',cells:'#d8d3cc',pumps:'#d3dce0',catapult:'#cfd4d6',windlass:'#cfd4d6',mooring:'#dfe3e4',chain:'#d5d0c6',void:'#f8f6ef'},
  // In the side view the platforms, boats and gangways lie before the hull, so all is drawn on top of it.
  profile:(kit,o)=>o.banks===undefined?profile(kit):[],onSide:kit=>[propellers(ship.screws),...profile(kit)],aerials:false,rails:[],ports:{rows:[],r:.2},anchor:[],man:-2.6,capstans:[],hatches:[]}
const wood='#6f7f8c'

/* ---- the plan of the flight deck ---- */
const wires=[165.3,160,155,149.9,144.9,140,134.9,129.9,124,116.5,110],forward=[63,54.7,49.5,43,36.5,30.8,24.5,20,14.4,9.3],barriers=[113.5,108.5,97,88.5,72,66],joints=[138,104,67,37.5],free=x=>x>N(104)&&x<N(66)?[[x,-7.3],[x,reach(x,1)]]:[[x,reach(x,-1)],[x,reach(x,1)]]
/** The four letters stand across the deck at both ends, to be read by pilots who come in from aft or from ahead. */
const strokes={W:[[[0,1],[.22,0],[.5,.75],[.78,0],[1,1]]],A:[[[0,0],[.5,1],[1,0]],[[.2,.4],[.8,.4]]],S:[[[1,.85],[.75,1],[.25,1],[0,.8],[.1,.58],[.9,.42],[1,.2],[.75,0],[.25,0],[0,.15]]],P:[[[0,0],[0,1],[.8,1],[1,.85],[1,.6],[.8,.45],[0,.45]]]}
const letters=(x,s)=>['W','A','S','P'].map((c,i)=>strokes[c].map(l=>line(l.map(([u,v])=>[x+s*v*3.6,s*(6*(1.5-i)/1.5+1.2-u*2.4)]),{w:4,c:'#e6e2d6'})))
const elevators=()=>part('elevator',wells.map(([a,b,y,y2])=>[box(N(a),y,N(b),y2,'#8593a0',{w:1}),box(N(a)+.5,y+.5,N(b)-.5,y2-.5,'none',{w:.35})]))
/** The first lift at the edge of a deck: a T of girders for the wheels of one aircraft, folded up against the side when not in use. */
const edgeLift=()=>{const x=N(46.2),y=reach(x,1);return part('edgeLift',area([[N(49),y],[N(43.5),y],[N(43.5),y+1.5],[x+.9,y+1.5],[x+.9,y+6.6],[x-.9,y+6.6],[x-.9,y+1.5],[N(49),y+1.5]],'#8593a0',{w:.8}),many([[[N(49),y+.75],[N(43.5),y+.75]],[[x,y+1.5],[x,y+6.6]]],{w:.4}))}
const deckPlan=()=>[part('flight',area(flight,wood,{w:.9}),many(span(-2.4,N(-4.2),.9).map(free),{w:.14,c:'#4a5661'}),line(port,{w:1.6,c:DIM}),line(starboard.map(([x,y])=>[x,-y]),{w:1.6,c:DIM}),many(joints.map(n=>free(N(n))),{w:.9,c:BOOT}),letters(N(175.6),1),letters(N(1),-1)),elevators(),edgeLift(),
  part('wires',many([...wires,...forward].map(n=>free(N(n))),{w:.7,c:'#e6e8e6'}),[...wires,...forward].flatMap(n=>both(s=>ring(N(n),reach(N(n),s)-s*.4,.42,{f:PALE,w:.35})))),
  part('barriers',barriers.map(n=>free(N(n))).flatMap(l=>[line(l,{w:1.7,c:BOOT}),line(l,{w:.7,c:'#e6cfa3'})])),
  part('palisades',[[63,60],[23,21]].map(([a,b])=>[box(N(a),reach(N(a),-1)+.6,N(b),reach(N(a),1)-.6,'#5d6d7a',{w:.5}),many(span(reach(N(a),-1)+1.2,reach(N(a),1)-1,.9).map(y=>[[N(a),y],[N(b),y]]),{w:.35})])),
  part('catapult',both(s=>[line([[N(20),s*6.64],[N(-3.5),s*6.64]],{w:2.2,c:BOOT}),line([[N(20),s*6.64],[N(-3.5),s*6.64]],{w:.8,c:PALE})])),part('masts',ring(N(13),-.7,.35,{f:DIM,w:.4}))]
ship.flat=()=>[part('gallery',area(gallery,'#b4bfc6',{w:.6})),deckPlan()]
const parked=[...[[-7,-8],[0,0],[7,8]].flatMap(([y,t])=>[['vindicator',N(166.5),y,t,true],['vindicator',N(157),y,t,true]]),['devastator',N(147),7.6,8,true],['devastator',N(147),0,0,true],['devastator',N(147),-7,-8,true],['wildcat',N(137.5),7.6,8],['wildcat',N(137.5),-5.6,-8],['wildcat',N(129),8,8],['wildcat',N(129),-5.6,-8],['wildcat',N(28),0,0]]
ship.over=()=>{
  const q=(id,list,f='#a3b0ba',o={w:.6})=>part(id,area(moveTo(list),f,o)),c=(id,n,y,r,f=PALE)=>part(id,ring(N(n),y+ISLAND,r,{f,w:.5}))
  return [parked.map(([k,x,w,t,folded])=>part('plane',planeAbove(k,x,w,t,folded))),q('platforms',lower,PALE,{w:.45}),q('island',house),q('bridge',bridge,PALE,{w:.45}),q('bridge',pilots),q('platforms',lights,PALE,{w:.45}),q('funnel',funnel,'#8f9aa2',{w:.8}),part('funnel',[[93.1,91.7],[90,88.5]].map(([a,b])=>[box(N(a),ISLAND-1.15,N(b),ISLAND+1.15,BOOT,{w:.5}),many([[[N(a),ISLAND-1.15],[N(b),ISLAND+1.15]],[[N(a),ISLAND+1.15],[N(b),ISLAND-1.15]]],{w:.4,c:PALE})])),
    ...both(s=>c('searchlights',92.3,s*3.95,.6,'#f8f4dc')),...both(s=>c('searchlights',81.3,s*3.2,.4,'#f8f4dc')),c('platforms',83.6,0,3.9),c('controls',83.4,0,1.2),q('controls',sky,PALE,{w:.5}),part('radar',box(N(83.5),ISLAND-2.7,N(83.1),ISLAND+2.7,DIM,{w:.4})),part('masts',both(s=>ring(N(82.5),ISLAND+s*1.4,.3,{f:DIM,w:.4})),ring(N(80.2),ISLAND,.4,{f:DIM,w:.4})),
    part('directors',[[99,-1],[73.5,1]].map(([n,s])=>[ring(N(n),ISLAND,1.5,{f:'#a3b0ba',w:.6}),box(N(n)+s*1.1-.35,ISLAND-2.3,N(n)+s*1.1+.35,ISLAND+2.3,PALE,{w:.5})]),both(s=>ring(N(s>0?68.5:102.5),ISLAND-.3,.6,{f:PALE,w:.4}))),part('cranes',ring(N(103),ISLAND-1.2,.75,{f:PALE,w:.6}),bar([N(103),ISLAND-1.2],[N(103)-13,ISLAND-3.6],.6,DIM))]
}

/* ---- decks on the sheet, from the island down to the hold ---- */
const strip=rows=>rows.map(([id,a,b,y,y2,name])=>[id,N(a),N(b),y,y2,name]),whole=(name,id,z,outline,list,wide)=>({name,id,z,outline,edge:[[Math.min(...outline.map(p=>p[0])),1],[Math.max(...outline.map(p=>p[0])),1]],wide,rooms:strip(list)}),inHull=(name,z,key,more={})=>({name,hull:true,z,rooms:strip(rooms[key]),...more})
const inHall=()=>[part('hangar',area([...hall.map(r=>[r[1],r[6]]).flatMap((p,i)=>[p,[hall[i][2],p[1]]]),...[...hall].reverse().flatMap(r=>[[r[2],r[7]],[r[1],r[7]]])],'#e9e4d2',{w:.6,o:.6}),words((N(137)+N(105))/2,4,'Hangar',{s:22})),part('catapult',box(N(49),-11.6,N(46.6),13.8,'#cfd4d6',{w:.5}),many([[[N(48.2),-11.6],[N(48.2),13.8]],[[N(47.4),-11.6],[N(47.4),13.8]]],{w:.4}))]
ship.levels=[
  [{...whole('Navigating bridge','bridge',29.5,bridge,navigating,5.6),bare:true,dx:-52,more:tower},{...whole('Communication platform','platforms',26.7,lower,signals,5.6),bare:true,dx:6}],
  [{...whole('Flight deck','flight',24.38,flight,onDeck.map(r=>[...r.slice(0,3),r[3]+ISLAND,r[4]+ISLAND,r[5]]),18.4),more:()=>[elevators(),edgeLift(),wells.map(([a,b,y,y2,name])=>words((N(a)+N(b))/2,(y+y2)/2,name,{s:14}))]}],
  [whole('Gallery deck','gallery',21.68,gallery,rooms.p09,18.4)],[whole('Forecastle deck, poop and upper hangar','shell',18.6,[...deckEdge.map(([x,y])=>[x,y+wider(x,x>N(36.6)?18.6:16.06)]),...deckEdge.map(([x,y])=>[x,-y]).reverse()],rooms.p10,16)],
  [{...inHull('Main deck, the hangar deck',16.06,'p11',{to:N(-2.2)}),more:inHall}],[inHull('Second deck',13.42,'p12',{from:N(175.1),to:N(-1.2)})],[inHull('Third deck',10.97,'p13',{from:N(174.4),to:N(-.6)})],[inHull('Fourth deck',8.38,'p14',{from:N(173.2),to:N(0)})],[inHull('First platform',5.97,'p15',{from:N(171.4),to:N(.2)})],[inHull('Second platform',3.45,'p16',{from:N(160),to:N(.5)})],[inHull('Hold',1.15,'p17',{from:N(155),to:N(1)})]]

/* ---- the last sheet: aircraft, guns, the lift at the deck edge, propeller and rudder, each at its own scale ---- */
ship.details=({ship:s})=>{
  const big=(k,x,y,...inner)=>`<g transform="translate(${round(x)} ${round(y)}) scale(${k})">${inner.flat(9).join('')}</g>`,edge=N(46.2),y0=reach(edge,1)
  return sheet([0,30,2500,2030],s.name,[
    ['wildcat','vindicator','spitfire'].map((k,i)=>[big(5.6,640+i*820,300,[line([[-12,0],[3.4,0]],{w:.2}),part('plane',planeSide(k,0,0,1,.18)),man(2.4,0),i?'':ruler(-9,-.5,5,1,.12,1.6)]),big(3.6,[300,1080,2040][i],700,[part('plane',planeAbove(k,0,0,90,false,.2))]),k==='spitfire'?'':big(3.6,[610,1420][i],700,[part('plane',planeAbove(k,0,0,90,true,.2))])]),
    big(9,330,1290,[part('second',gunSide(0,0,1,s.gunTypes.five,s.turrets.five),ring(-.9,1.5,.42,{f:PALE,w:.2}),ring(-.9,1.5,.28,{f:'#c9a24b',w:.15}),box(-1.75,1.32,-1.1,1.7,GUN,{w:.2}),bar([-1.5,1.95],[.5,1.95],.16,PALE,{w:.15}),box(-.55,.8,.05,1.2,DIM,{w:.15})),man(-2.6,0),ruler(-1.8,-.35,4,1,.12,1.6)]),
    big(13,1180,1290,[part('medium',box(-.9,0,.9,.35,DIM,{w:.2}),area([[-.7,.35],[.7,.35],[.45,1.1],[-.45,1.1]],PALE,{w:.2}),span(0,3,1).map(i=>[bar([-.5,1+i*.16],[2+i*.04,1.55+i*.16],.07,GUN,{w:.12}),box(-.75,.92+i*.16,-.1,1.04+i*.16,'#c9a24b',{w:.1})]),box(-.35,.9,.15,1.75,'#a3b0ba',{w:.2}),line([[-1.2,.35],[-1.2,1.25],[-.75,1.25]],{w:.3})),man(-1.9,0)]),
    big(14,1900,1290,[part('light',area([[-.42,0],[.42,0],[.14,.95],[-.14,.95]],DIM,{w:.12}),box(-.7,1.05,.25,1.24,PALE,{w:.12}),bar([.25,1.15],[1.45,1.4],.08,GUN,{w:.1}),ring(-.25,1.42,.19,{f:'#c9a24b',w:.12}),box(.06,.75,.12,1.75,'#a3b0ba',{w:.12})),man(-1.4,0)]),
    `<g transform="translate(560 1900)">${[big(6,0,0,part('flight',area([[-7,-1],[7,-1],[7,2],[-7,2]],wood,{w:.4})),part('edgeLift',area([[-3.4,2],[3.4,2],[3.4,3.5],[.9,3.5],[.9,8.6],[-.9,8.6],[-.9,3.5],[-3.4,3.5]],'#8593a0',{w:.4})),part('plane',planeAbove('wildcat',0,3.9,-90,false,.2)))].join('')}</g>`,
    big(9,1300,1900,[part('propeller',screw(0,2.4,2.36,3))]),big(7.4,1950,1900,[part('rudder',area(s.rudders[0].side.map(([a,b])=>[a-14,b]),DIM,{w:.3}),line([[.4,4.3],[.4,6.4]],{w:4,c:BOOT})),man(-6.8,0)])])
}
export const {draw,hull,kit}=steelDraw(ship)
