// The hull and the rooms of the Yorktown in metres, measured on her Booklet of General Plans of 1940 (archive.org, cv5bogp1940, 1:192): inboard
// profile, nine decks, flight deck and the platforms of the island. n is the frame, four feet apart, counted from the forward perpendicular. x starts
// at the after end of the main deck, the flight deck reaches 4.4 m further aft. Everything above the hull is traced in profile.js.
import {area,areas,box,line,many,part,ring,sheet,span,words} from '../../resolution/pen.js'
import {n as round} from '../../resolution/pen.js'
import {lineAt} from '../bismarck/plan.js'
import {steelDraw} from '../steel/draw.js'
import {gunSide,screw} from '../steel/fit.js'
import {furnish} from '../steel/liner.js'
import {BOOT,DIM,GLASS,GUN,PALE,bar,man,ruler} from '../steel/parts.js'
import {planeAbove,planeFront,planeSide} from './planes.js'
import {profile} from './profile.js'
import {rooms} from './rooms.js'

const N=n=>241.3-1.2192*n,both=f=>[1,-1].map(f),L=246.83,base=7.455,ISLAND=-11.05,thin={w:.3}
/** Half breadths by frame at the inner bottom, 3.5 and 5.9 m, the fourth, third, second and main deck, and forward the forecastle deck. */
const Z=[.95,3.51,5.94,8.35,10.75,13.25,16.05,18.7]
const table=[
  [197.9,16,[]],[197.6,15.4,[,,,,,,2.2]],[196.5,11.7,[,,,,,2,4.8]],[194,8.8,[,,,,2.8,4.7,6.8]],[190,6.75,[,,,3.9,6,7.6,9.75]],[186,5.84,[,,.5,5.9,7.9,9.4,11.6]],[180,4.6,[,,3.6,7.9,9.9,10.9,13.15]],[175,3.75,[,,5.3,9.25,10.9,11.8,13.6]],[170,2.85,[,1.1,6.7,10.15,11.46,12.4,13.75]],[166.7,1.6,[,2,7.6,10.6,11.7,12.6,13.8]],
  [162,0,[.38,3.2,8.85,11.1,12,12.78,13.83]],[155,0,[1.22,5.8,10.05,11.64,12.27,12.92,13.9]],[145,0,[3.38,9.2,11.3,12.14,12.5,13.05,13.95]],[130,0,[6.96,11.3,12.15,12.5,12.7,13.13,13.98]],[118,0,[9.4,12.2,12.4,12.6,12.7,13.12,14]],[98,0,[9.78,12.5,12.5,12.56,12.65,13.08,14.02]],
  [82,0,[9.12,11.65,11.9,12.05,12.31,12.85,14]],[70,0,[7.43,10.6,10.9,11.16,11.53,12.1,13.9]],[57,0,[5.83,8.9,9.2,9.6,10.07,10.65,13.3]],[43,0,[4.23,6.75,6.95,7.4,7.81,8.4,11.95]],[38.65,0,[3.76,6,6.2,6.6,7.05,7.6,11.1]],[38.55,0,[3.76,6,6.2,6.6,7.05,7.6,11.1,13.8]],
  [34,0,[3.1,4.9,5.15,5.75,6.2,6.55,10,13.2]],[26,0,[1.97,3.22,3.6,4.3,4.77,5,8.65,12]],[18,0,[1.5,2.32,2.45,3,3.34,3.75,7,10.35]],[11,0,[1.27,1.7,1.8,1.9,2.05,2.5,5.6,8.4]],[5,.02,[.94,1.22,1.15,.85,.97,1.4,3.6,5.9]],[1,.3,[.42,.6,.45,.2,.25,.55,1.75,3.8]],[-2.6,16.05,[,,,,,,.05,1.7]],[-4.5,18.7,[]]]
const cuts=table.map(([n,low,list])=>{const p=[];list.forEach((y,i)=>{if(y!=null&&Z[i]>low+.05)p.push([Z[i],y])});const top=n>38.6?16.05:18.7;if(p[0]?.[0]===.95&&p[1]?.[0]===3.51)p.splice(1,0,[1.9,p[0][1]+(p[1][1]-p[0][1])*.66]);return [N(n),p.length?[[low,low>.05?.06:Math.max(.1,p[0][1]*(n>150||n<30?.55:.86))],...low||n>150||n<30?[]:[[.25,p[0][1]*.94]],...p]:[[low,.03],[top,.05]]]})
const deckEdge=cuts.map(([x,p])=>[x,p.at(-1)[1]])
/** The edges of the flight deck, port and starboard. */
const at=list=>list.map(([n,y])=>[N(n),y]),port=at([[201.8,11.9],[173,11.9],[165.8,12.25],[146.5,13.4],[112.4,15.3],[69.7,15.25],[39.3,13.45],[39.25,12.05],[34,11.75],[8.1,11.7],[-2.1,8.5]]),starboard=at([[201.8,11.9],[128.2,11.9],[128.15,14.1],[115.3,14.1],[113.5,15.6],[111,16.6],[63.3,16.6],[62.2,13.05],[39.3,12.05],[34,11.85],[8.1,11.85],[-2.1,8.8]])
const flight=[...port,...starboard.map(([x,y])=>[x,-y]).reverse()]
/** The gallery below it, with the platforms of the guns. */
const gallery=[...at([[201,11.9],[186,11.9],[186,15.1],[172.8,15.3],[172.8,12],[152,13.6],[145,15.9],[131,15.9],[112,17],[70,17],[56,15.8],[52,16.9],[43,16.5],[38,13.7],[36.6,15.5],[25.2,15.5],[24,12.9],[13,12.9],[1.4,9]]),...at([[201,11.9],[186,11.9],[186,14.9],[172.8,14.9],[172.8,12.9],[145,15],[131,15],[126.5,16.3],[113,16.3],[111,17],[63,17],[62,14.8],[52,15.5],[43,15],[38,13.4],[36.6,15.6],[25.2,15.6],[24,13.2],[13,13.2],[1.4,9.5]]).map(([x,y])=>[x,-y]).reverse()]
const isle=(n,n2,w=2.05,cut=0)=>cut?[[N(n),-w*.4],[N(n),w*.4],[N(n)+cut,w],[N(n2),w],[N(n2),-w],[N(n)+cut,-w]]:[[N(n),w],[N(n2),w],[N(n2),-w],[N(n),-w]]

/* ---- the island, deck by deck, abreast counted from its own middle ---- */
const onDeck=[['shelter',111.7,107.6,-5.6,-1.6,'Clipping room, 1.1-inch'],['shops',106.2,102.2,-2,2,'Repair party station'],['uptake',102.2,98.2,-2,2,'Uptake'],['uptake',98,94,-2,2,'Uptake'],['ready',94,90.1,-2,2,'Passage and ammunition handling'],['uptake',90.1,86.2,-2,2,'Uptake'],['sanitary',86.1,84.2,-2,.2,'Crew’s toilets'],['sanitary',84.1,82.2,-2,.2,'Officers’ toilets'],['passage',86.1,82.2,.3,2,'Passage'],['pilots',82.1,75.2,-2,2,'Aviators’ ready room'],['pilots',75.1,71.2,-2,2,'Aviators’ ready room'],['ready',70,66.3,-4.3,1.7,'Clipping room, 1.1-inch']]
const signals=[['stores',106.2,102.2,-2,2,'Flight deck gear'],['uptake',102.1,98.2,-2,2,'Uptake'],['uptake',98.1,94.2,-2,2,'Uptake'],['control',94.1,90.7,-2,2,'Flight deck amplifier'],['uptake',90.6,86.7,-2,2,'Uptake'],['weather',86.6,82.3,-2,.2,'Aerological office'],['passage',86.6,82.3,.3,2,'Passage'],['radio',82,75.1,-2,2,'Radio central'],['radio',73.6,71.2,.2,2,'Coding room'],['radio',73.6,71.2,-2,.1,'Main communication station']]
const flag=[['shops',106.2,102.2,-2,2,'Optical repair shop'],['uptake',102.1,98.3,-2,2,'Uptake'],['uptake',98.2,94.3,-2,2,'Uptake'],['searchlights',94.2,91.6,-2,2,'Searchlight rheostats'],['uptake',91.5,87.5,-2,2,'Uptake'],['admiral',87.4,85.2,-2,.2,'Admiral’s emergency cabin'],['admiral',85.1,83.2,-2,.2,'Chief of staff’s emergency cabin'],['passage',87.4,83.2,.3,2,'Passage'],['radio',82.1,79,-2,1,'Flag radio'],['admiral',78.9,76.2,-2,2,'Flag plot'],['admiral',73.4,70.8,-2,2,'Flag plot']]
const navigating=[['conning',105.5,101.6,-1.9,1.9,'Secondary conning station'],['uptake',101.5,97.7,-2,2,'Uptake'],['uptake',97.6,93.7,-2,2,'Uptake'],['ready',93.6,91.4,-2,2,'Ready service, .50 calibre'],['uptake',91.3,87.5,-2,2,'Uptake'],['passage',87.4,84.3,-2,2,'Passage and toilets'],['command',84.1,80.1,-2,2,'Air plot'],['command',80,76.4,-2,2,'Chart house'],['bridge',73.9,69.7,-1.9,1.9,'Pilot house'],['command',80.7,76.9,2.2,4.1,'Primary fly control']]
const top=[['uptake',101.4,97.6,-1.9,1.9,'Uptake'],['uptake',97.5,93.6,-1.9,1.9,'Uptake'],['void',93.5,91.6,-1.9,1.9,'Void'],['uptake',91.5,87.6,-1.9,1.9,'Uptake']]
const tower=[[N(76.5),0],[N(76.2),.8],[N(75.3),1.25],[N(74.4),.8],[N(74.1),0]]

/* ---- from the lists to the sections ---- */
const fill={cabins:'cabin',officers:'cabin',captain:'cabin',admiral:'cabin',crew:'bunk',mess:'dining',pilots:'dining',galley:'galley',stores:'shelves',cold:'shelves',uptake:'uptake',shops:'bench',torpedo:'fish',bombs:'bombs',gas:'gas',oil:'oil',water:'water',void:'void',boiler:'boiler',turbine:'turbine',generator:'generator',magazine:'magazine',chain:'chain',windlass:'winch',steering:'steering',catapult:'winch',radio:'radio',control:'plot',command:'plot',bridge:'plot',conning:'plot',switches:'plot',hangar:'planes',offices:'office',sick:'cabin',hospital:'cabin'}
const place=(list,z,z2)=>list.map(([id,a,b,y,y2,name])=>[id,N(a),N(b),z,z2,fill[id]||'room',y,y2,name])
const tall=['boiler','turbine'],lower=k=>rooms[k].filter(r=>!tall.includes(r[0])),floors={d15:[1,3.7],d14:[3.8,5.95],d13:[6.05,8.25],d12:[8.35,10.65],d11:[10.75,13.15],d10:[13.25,15.95]}
const main=rooms.d09.filter(r=>r[0]!=='mooring'),ahead=main.filter(r=>r[1]<37),lifts=main.filter(r=>r[0]==='elevator'),aft=main.filter(r=>r[1]>=37&&!['elevator','hangar'].includes(r[0])),halls=main.filter(r=>r[0]==='hangar')
const holds=[...place(rooms.d15.filter(r=>tall.includes(r[0])),1,8.25),...Object.entries(floors).flatMap(([k,[z,z2]])=>place(lower(k),z,z2)),...place(ahead,16.05,18.6)]
// The flight deck is laid in short pieces, so that every cross-section has its true breadth.
const steps=[...new Set([...port,...starboard].map(p=>p[0]))].sort((a,b)=>a-b),pieces=steps.slice(0,-1).flatMap((x,i)=>{const e=steps[i+1],k=Math.max(1,Math.ceil((e-x)/6)),q=(e-x)/k;return e-x<.1?[]:span(0,k-1,1).map(j=>{const m=x+(j+.5)*q;return ['flight',x+j*q,x+(j+1)*q,24.12,24.4,'wood',-lineAt(starboard,m),lineAt(port,m)]})})
const onIsland=(list,z,z2)=>place(list.map(([id,a,b,y,y2,name])=>[id,a,b,y+ISLAND,y2+ISLAND,name]),z,z2)
const topHolds=[['hangar',N(173),N(38),16.05,21.5,'room',0,.5,'Hangar'],...place(halls,16.05,21.5),...place(aft,16.05,18.6),...place(rooms.d08.filter(r=>r[0]!=='hangar'&&r[0]!=='elevator'),18.7,21.5),...place(rooms.d07.filter(r=>r[0]!=='elevator'),21.6,24.1),...place(lifts,16.05,24),...pieces,
  ...onIsland(onDeck,24.4,26.4),...onIsland(signals,26.5,28.7),...onIsland(flag,28.8,31),...onIsland(navigating,31.1,33.3),...onIsland(top,33.4,39.6),...onIsland([['conning',76.4,74.1,-1.2,1.2,'Conning tower'],['directors',106,103.6,-1.35,1.35,'Director']],33.5,36.3).map(r=>r[0]==='conning'?[...r.slice(0,3),31.1,34.3,...r.slice(5)]:r),...onIsland([['directors',74.8,72.6,-1.35,1.35,'Director']],34.3,37.2),...onIsland([['masts',82.6,77.9,-.3,.3,'']],33.4,41),
  ...onIsland([['platforms',84,77.8,-2.1,2.1,'Fire control']],41.1,43.3),...onIsland([['platforms',83.5,78.4,-3.7,3.7,'Machine guns']],44.2,45.4)]
const inRoom={cabin:furnish.cabin,bunk:furnish.bunk,dining:furnish.dining,galley:furnish.galley,shelves:furnish.shelves,uptake:furnish.uptake,winch:furnish.winch,
  bench:(a,b,z)=>span(a+.5,b-1.6,2.6).map(q=>[box(q,z+.8,q+1.6,z+.92,'#b98d5d',thin),many([[[q+.2,z],[q+.2,z+.8]],[[q+1.4,z],[q+1.4,z+.8]]],{w:.4}),ring(q+.9,z+1.15,.2,{f:PALE,w:.25})]),
  bombs:(a,b,z,z2)=>span(a+.6,b-.5,.95).map((q,i)=>area([[-.22,0],[.22,0],[.24,.9],[.1,1.3],[-.1,1.3],[-.24,.9]].map(([u,v])=>[q+u,z+.05+Math.min(1,(z2-z)/1.7)*v*(i%3?1:1.15)]),i%3?'#7a8d5f':'#5d6b52',thin)),
  fish:(a,b,z)=>[.3,1.15].map(k=>span(a+.2,b-4.4,4.9).map(q=>[box(q,z+k,q+3.6,z+k+.57,'#8d959a',thin),area([[q+3.6,z+k],[q+4.2,z+k+.14],[q+4.2,z+k+.43],[q+3.6,z+k+.57]],'#c9a24b',thin)])),
  gas:(a,b,z,z2)=>b-a<1?'':[box(a+.3,z+.25,b-.3,z2-.25,'#e7bf9f',{w:.5}),many(span(a+1.4,b-1,1.6).map(q=>[[q,z+.25],[q,z2-.25]]),{w:.2})],
  planes:(a,b,z)=>b-a>20?span(a+.8,b-11,11.8).map((q,i)=>part('plane',planeSide(['dauntless','wildcat','dauntless','devastator'][i%4],q+10.6,z,1,.3))):''}
const inBreadth={planes:(y,y2,z)=>{const k=Math.max(1,Math.floor((y2-y)/6.6)),w=(y2-y)/k;return part('plane',span(0,k-1,1).map(i=>planeFront(['wildcat','devastator','dauntless'][i%3],y+(i+.5)*w,z)))}}

/* ---- guns, as they stand on the platforms: the model counts from bow and waterline ---- */
const F=n=>1-N(n)/L,gun=(type,n,y,z,dir)=>[F(n),y,z-base,dir,type],pair=(type,n,y,y2,z,dir)=>[gun(type,n,y,z,dir),gun(type,n,-y2,z,dir)]
const guns=[...[182.4,175.3].flatMap(n=>pair('five',n,13.1,13.05,21.3,180)),...[33.2,26.4].flatMap(n=>pair('five',n,13.1,13.1,21.3,0)),
  gun('quad',114,-14.4,25,180),gun('quad',108.8,-13.8,26.7,180),gun('quad',68,-12.6,26.7,0),gun('quad',63.8,-14.7,25,0),
  ...[144.8,141.8,137.7,133.7].flatMap(n=>pair('fifty',n,14.7,13.3,23.2,90)),...[51.7,48.8,45.7,42.6].flatMap(n=>pair('fifty',n,15.3,14,23.2,90)),...[103.8,81.7].flatMap(n=>[gun('fifty',n,ISLAND+2.9,33.6,90),gun('fifty',n,ISLAND-2.7,33.6,-90)]),...[[81.8,0],[79.4,0],[80.6,2.2],[80.6,-2.2]].map(([n,y])=>gun('fifty',n,ISLAND+y,44.3,0))]
const model={L,B:28.04,deck:[[0,18.7-base],[F(38.6),16.05-base]],sheer:[[0,.2],[.08,0],[1,0]],lines:deckEdge.map(([x,y])=>[1-x/L,y,y]).reverse(),guns}

const wall=(lean,list)=>({at:5.9,lean,to:8.3,list:at(list)}),skin=[[162,3.95],[155,4.35],[145,5.35],[130,6.05],[129.9,7],[118,7.2],[117.9,8.05],[106,8.2],[105.9,9.15],[82,9],[71,8.1],[64,7.4],[57,6.6],[50,5.6],[43,4.4],[37,3.3]],further=d=>skin.map(([n,y])=>[n,y+d*(n>140||n<60?.85:1)])
export const ship={model,profile,name:'USS Yorktown',water:7.9,base,height:55,tall:47,at:N(92),gunTypes:{five:[1.2,2.6,2.9,1,4.4,.13],quad:[2.4,2.4,1.6,4,1.9,.04],fifty:[.8,.5,1.7,1,1.2,.03]},fills:{bunk:'#efe9d6',dining:'#f3ead0',galley:'#f0d9c4',shelves:'#e9e2cd',uptake:'#ecd9cf',winch:'#dfe3e4',bench:'#e6dfcf',bombs:'#dbe0c8',fish:'#dfe6e8',gas:'#f3dccb',water:'#dbe9ee',planes:'#f3efdf',wood:'#96705a',chain:'#e2ddd3',steering:'#d5dde0',plot:'#cfd8dc'},ids:{five:'second',quad:'medium',fifty:'light'},
  turrets:{five:[[[0,[[1,.6],[.6,1],[-.6,1],[-1,.6]]],[.35,[[1,.6],[.6,1],[-.6,1],[-1,.6]]],[.36,[[.55,.4],[.4,.55],[-.6,.55],[-.8,.4]]],[1.3,[[.45,.35],[.3,.6],[-.9,.6],[-1.2,.35]]],[1.95,[[.35,.25],[.2,.5],[-1.1,.5],[-1.5,.25]]]]]},
  colours:{hull:'#a3adb3',house:'#bcc4c8',deck:'#8f9ba1'},wood:false,bottom:'#8b4a3f',ownStaffs:true,furnish:inRoom,across:inBreadth,abreast:1,namesOnLong:true,
  // Outline of the hull below the deck, from the inboard profile
  stern:[[0,16.05],[.55,13.95],[1.2,12.2],[2.3,10.7],[4.25,9.05],[7,7.6],[10.55,6.5],[14.5,5.84],[18.4,5],[24.1,4.3],[30.2,3.4],[37,2.37],[38.2,0]],
  stem:[[239.5,0],[240.7,.25],[241.3,1.05],[241.2,2],[241.25,8.6],[241.4,10.9],[242.3,13.4],[244.35,16],[246.7,18.3],[246.83,18.9]],cuts,
  asPlanned:true,tank:[N(157),N(35),.95],holds,topHolds,bulkheadTop:13.2,
  platforms:[[193,.3,10.72],[193,.5,8.32],[184,130,6],[82,.8,6],[162,130,3.76],[82,.8,3.76]].map(([a,b,z])=>['decks',[[N(a),z],[N(b),z]]]).concat([['hangarDeck',[[.5,16.03],[N(-2),16.03]],1.2],['decks',[[1.2,13.2],[N(-.6),13.2]]]]),
  bulkheads:[...[185.8,172.9,157,142,130,118,106,98,90,82,71,64,57,50,43].map(N),...[162,35,26,18,8].map(n=>[N(n),13.2]),...[[14,18.6],[4.8,18.6],[191,13.2]].map(([n,z])=>[N(n),z])],
  sections:[[N(185),N(130),'D'],[N(130),N(106),'C'],[N(106),N(82),'B'],[N(82),N(0),'A']],place:x=>`Frame ${Math.round((241.3-x)/1.2192)}`,where:x=>{const n=Math.round((241.3-x)/1.2192);return [`Frame ${n}`,`Spant ${n}`]},
  walls:[wall(0,skin),wall(0,further(.95)),wall(0,further(2.05))],wallFill:['void','oil','oil'],torpedoWall:0,
  plates:[['belt',N(162),N(37),4.9,8.35,102,0,0,'',64],['steeringBelt',N(184),N(172.9),5.9,8.25,102,(x,z)=>x<N(178)?2.2:2.9,(x,z)=>x<N(178)?2.2:2.9,'inner']],
  deckPlates:[['armourDeck',N(162),N(37),8.35,38],['aftDeck',N(184),N(172.9),8.25,38]],endPlates:[['endBulkhead',N(162),1,8.35,102],['endBulkhead',N(37),1,8.35,102]],thick:{},boxes:[['conning',N(76.4),N(74.1),31.1,34.3,102]],
  shafts:[[[N(175.2),1.9],[N(106),2.5]]],screws:[{x:N(175.2),y:3.75,z:1.95,r:1.92,blades:3,shaft:22,rise:.2},{x:N(161),y:8.1,z:2.05,r:1.92,blades:3,shaft:20,rise:.2}],
  rudders:[{x:15.6,x2:24.3,y:0,z:.15,z2:5.2,side:[[15.65,5.2],[19.5,4.85],[20.2,3.2],[24.3,3.05],[23.8,.15],[15.6,.15]]}],keels:[N(140),N(62),1.6],
  aerials:[[[N(103.1),50.5],[N(84),52.4]],[[N(84),52],[-4,24.6]],[[N(84),52],[N(-1.5),24.6]]],
  rails:[[0,N(187)],[N(13.4),L-.3]],ports:{rows:[[2,192.6,1.2,1.75],[6,192.6,3.9,1.9],[195,237,1.2,1.7],[195,226,3.9,1.9]],r:.2},anchor:[[N(1.3),15.6]],man:-2.6,capstans:[],hatches:[],
  tones:{hangar:'#e9e4d2',elevator:'#cfc7ad',gas:'#e7bf9f',bombs:'#c3cbaa',torpedo:'#c9d3d6',cold:'#d7e6ea',water:'#cfe0e6',uptake:'#e9d6cc',generator:'#b9c9a8',steering:'#cfd8dc',shaft:'#e6e3da',switches:'#dbe2cf',control:'#cfd8dc',command:'#cfd8dc',bridge:'#cfd8dc',conning:'#b9c1c6',weather:'#cfd8dc',passage:'#eceeec',shops:'#e2dccb',galley:'#f0d9c4',mess:'#f3ead0',ready:'#d9d9bf',pilots:'#e3d3ad',admiral:'#ecd3b4',captain:'#ecd3b4',officers:'#efe3c3',sick:'#f2dcd8',hospital:'#f2dcd8',stores:'#e4ddc8',sanitary:'#dfe8ea',service:'#dfe8ea',photo:'#d6cfe0',print:'#d6cfe0',lift:'#d9d4c4',searchlights:'#eee7c2',chain:'#d5d0c6',mooring:'#dfe3e4',void:'#f8f6ef'}}

/* ---- the plan of the flight deck ---- */
const wires=[186.9,174.2,162,151.1,140.6,129.9,117.8,108,92.4,83.4,74.5,66.6,57.8,49,40.1,33.6,26.6,18.7,11.7].map(n=>n),barriers=[136,130.8,125,109.4,101.7,91.8,83.1,67.3,60.5],joints=[155.8,127.5,105.9,70.1,39.5]
const elevators=lifts.map(([,a,b,y,y2])=>[N(a),N(b),y,y2]),reach=(x,s)=>s>0?lineAt(port,x):-lineAt(starboard,x),across=x=>[[x,reach(x,-1)],[x,reach(x,1)]],free=(x,list)=>{const c=list[0][1],d=list[1][1];return N(107)<x&&x<N(66)?[[x,Math.max(c,-8.9)],[x,d]]:[[x,c],[x,d]]}
const slats=(a,b)=>many(span(a,b,.75).map(x=>free(x,across(x))),{w:.16,c:'#6b4a36'})
/** The four letters stand across the deck at both ends, to be read by pilots who come in from aft. */
const strokes={Y:[[[0,1],[.5,.5],[1,1]],[[.5,.5],[.5,0]]],K:[[[0,0],[0,1]],[[1,1],[0,.45],[1,0]]],T:[[[0,1],[1,1]],[[.5,1],[.5,0]]],N:[[[0,0],[0,1],[1,0],[1,1]]]}
const letters=(x,s,wide)=>['Y','K','T','N'].map((c,i)=>strokes[c].map(l=>line(l.map(([u,v])=>[x+s*v*3.9,s*(wide*(1.5-i)/1.5+1.35-u*2.7)]),{w:4.4,c:'#e6dfcf'})))
const parked=[['devastator',N(178),6.4,8],['devastator',N(178),-6.4,-8],['dauntless',N(168.5),7.2,10],['dauntless',N(168.5),-7.2,-10],['dauntless',N(161.5),.2,0],['wildcat',N(153.6),6.5,0],['wildcat',N(153.6),-6.5,0],['wildcat',N(20),0,0]]
const deckPlan=()=>[part('flight',area(flight,'#96705a',{w:.9}),slats(-4,N(-1.8)),line(port,{w:1.6,c:DIM}),line(starboard.map(([x,y])=>[x,-y]),{w:1.6,c:DIM}),many(joints.map(x=>across(N(x))),{w:.9,c:BOOT}),letters(N(194.6),1,8.6),letters(N(5.2),-1,7.4)),
  part('elevator',elevators.map(([a,b,y,y2])=>[box(a,y,b,y2,'#a37c64',{w:1}),box(a+.5,y+.5,b-.5,y2-.5,'none',{w:.35})])),
  part('wires',many(wires.map(n=>free(N(n),across(N(n)))),{w:.7,c:'#dfe3e4'}),wires.flatMap(n=>both(s=>ring(N(n),reach(N(n),s)-s*.4,.42,{f:PALE,w:.35})))),
  part('barriers',barriers.map(n=>free(N(n),across(N(n)))).flatMap(l=>[line(l,{w:1.7,c:BOOT}),line(l,{w:.7,c:'#e6cfa3'})])),
  part('palisades',[[67.3-3.7,61.4],[25.4,22.2]].map(([a,b])=>[box(N(a),reach(N(a),-1)+.6,N(b),reach(N(a),1)-.6,'#8a6650',{w:.5}),many(span(reach(N(a),-1)+1.2,reach(N(a),1)-1,.9).map(y=>[[N(a),y],[N(b),y]]),{w:.35})])),
  part('catapult',both(s=>[line([[N(20.3),s*6.75],[N(.2),s*6.75]],{w:2.2,c:BOOT}),line([[N(20.3),s*6.75],[N(.2),s*6.75]],{w:.8,c:PALE})]))]
const boatAbove=(x,y,l,w)=>part('boats',area([[x-l/2,y-w*.42],[x+l*.15,y-w/2],[x+l*.4,y-w*.3],[x+l/2,y],[x+l*.4,y+w*.3],[x+l*.15,y+w/2],[x-l/2,y+w*.42]],'#e6cfa3',{w:.5}),many(span(x-l*.38,x+l*.25,1.6).map(q=>[[q,y-w*.36],[q,y+w*.36]]),{w:.3}))
ship.flat=kit=>[part('gallery',area(gallery,'#c3cace',{w:.6})),part('outriggers',[[151.5,1],[151.5,-1],[128.7,1],[128.7,-1],[107.6,1],[82.9,1],[59.2,1],[55,-1],[40,1],[40,-1]].map(([n,s])=>{const x=N(n),y=reach(x,s);return [bar([x,y],[x,y+s*8.4],.35,DIM),many([[[x-4,y],[x,y+s*7.8]],[[x+4,y],[x,y+s*7.8]]],{w:.3})]})),deckPlan()]
ship.over=()=>{
  const y=ISLAND,q=(id,list,f='#bcc4c8',o={w:.6})=>part(id,area(list.map(([a,b])=>[a,b+y]),f,o))
  return [parked.map(([k,x,w,t])=>part('plane',planeAbove(k,x,w,t,k==='devastator'))),boatAbove(N(101),-15.2,12.2,3),boatAbove(N(88),-15.2,12.2,3),boatAbove(N(76),-15.2,12.2,3),
    q('house',isle(106.2,71.2)),q('bridge',[[N(109),1.6],[N(109),3.2],[N(106),4.2],[N(99),4.2],[N(98),3.5],[N(80.5),3.5],[N(80.5),5],[N(76),5],[N(76),4],[N(69.5),4],[N(69.5),-4],[N(76),-4],[N(83),-3.2],[N(104),-3.2],[N(104),-2],[N(106),-2]],PALE,{w:.4}),q('house',isle(105.5,84.2,2.05,3)),q('bridge',[...isle(84.2,73.5),[N(73.5),2]].slice(0,4)),q('bridge',[[N(73.5),2.6],[N(71.5),2.6],[N(70),1.4],[N(70),-1.4],[N(71.5),-2.6],[N(73.5),-2.6]]),
    part('conning',ring(N(75.3),y,1.25,{f:DIM,w:.7})),q('searchlights',[[N(97.6),4.8],[N(93.8),4.8],[N(93.8),-4.8],[N(97.6),-4.8]],PALE,{w:.4}),both(s=>[96.7,94.7].map(n=>part('searchlights',ring(N(n),y+s*3.5,.62,{f:'#f8f4dc',w:.5})))),
    q('funnel',[[N(102.6),1.2],[N(101.8),2],[N(88.8),2],[N(88),1.2],[N(88),-1.2],[N(88.8),-2],[N(101.8),-2],[N(102.6),-1.2]],DIM,{w:.8}),part('funnel',[99.5,95.6,91.4].map(n=>[ring(N(n),y,1.55,{f:BOOT,w:.5}),many(span(0,3,1).map(i=>{const a=i*Math.PI/4;return [[N(n)-1.55*Math.cos(a),y-1.55*Math.sin(a)],[N(n)+1.55*Math.cos(a),y+1.55*Math.sin(a)]]}),{w:.4,c:PALE})])),
    q('platforms',[[N(85),.4],[N(83.4),1.1],[N(81.6),3.7],[N(80),3.7],[N(78.2),1],[N(78.2),-1],[N(80),-3.7],[N(81.6),-3.7],[N(83.4),-1.1],[N(85),-.4]],PALE,{w:.6}),part('masts',ring(N(84.8),y,.3,{f:DIM,w:.4}),ring(N(103.1),y,.3,{f:DIM,w:.4}),line([[N(84),y-6],[N(84),y+6]],{w:.8,c:DIM}),line([[N(103),y-5],[N(103),y+5]],{w:.8,c:DIM})),
    part('directors',[[105.4,-1],[73.6,1]].map(([n,s])=>[ring(N(n),y,1.35,{f:'#bcc4c8',w:.6}),box(N(n)+s*1.1-.35,y-2.3,N(n)+s*1.1+.35,y+2.3,PALE,{w:.5})])),part('crane',[[110.8,0,113.5,-13,-1.4],[82.2,-3.3,72.5,0,-4.6]].map(([n,a,m,,b])=>[ring(N(n),y+a,.75,{f:PALE,w:.6}),bar([N(n),y+a],[N(m)-(n>100?6:0),y+b],.5,DIM)]))]
}
/* ---- decks on the sheet, from the island down to the hold ---- */
const strip=rows=>rows.map(([id,a,b,y,y2,name])=>[id,N(a),N(b),y,y2,name]),whole=(name,id,z,outline,list,wide)=>({name,id,z,outline,edge:[[Math.min(...outline.map(p=>p[0])),1],[Math.max(...outline.map(p=>p[0])),1]],wide,rooms:strip(list)})
const moved=list=>list.map(([id,a,b,y,y2,name])=>[id,a,b,y+ISLAND,y2+ISLAND,name]),shore=[...deckEdge,...deckEdge.map(([x,y])=>[x,-y]).reverse()],inHull=(name,z,key)=>({name,hull:true,z,...key?{rooms:strip(rooms[key])}:{}})
const circle=()=>part('conning',area([...tower,...tower.map(([x,y])=>[x,-y]).reverse()],'#8d959a',{w:.8}))
ship.levels=[
  [{...whole('Navigating bridge','bridge',31.1,[[N(105.6),-1],[N(105.6),1],[N(103.4),2.1],[N(81),2.1],[N(81),4.3],[N(76.4),4.3],[N(76.4),2.1],[N(74),2.6],[N(71),2.6],[N(69.4),1.3],[N(69.4),-1.3],[N(71),-2.6],[N(74),-2.6],[N(76.4),-2.1],[N(103.4),-2.1]],navigating,3),dx:-58,more:circle},{...whole('Flag bridge','house',28.8,isle(106.4,70.6,2.2),flag,3),dx:-8,more:circle},{...whole('Communication platform','house',26.5,isle(106.4,71,2.2),signals,3),dx:42,more:circle}],
  [{...whole('Flight deck','flight',24.4,flight,moved(onDeck),16),more:()=>[part('elevator',elevators.map(([a,b,y,y2])=>[box(a,y,b,y2,'#cfc7ad',{w:.7}),words((a+b)/2,(y+y2)/2,'Elevator',{s:12})])),part('conning',ring(N(75.2),ISLAND,.7,{f:'#8d959a',w:.5}))]}],
  [whole('Gallery deck','gallery',21.6,gallery,rooms.d07,17)],[whole('Forecastle deck and upper hangar','shell',18.7,shore,rooms.d08,14)],[inHull('Main deck, the hangar deck',16.05,'d09')],[inHull('Second deck',13.25)],[inHull('Third deck',10.75)],[inHull('Fourth deck',8.35)],[{...inHull('First platform',6.05),from:N(186),to:N(1)}],[{...inHull('Second platform',3.8),from:N(166),to:N(1)}],[{...inHull('Hold',.98),from:N(162),to:N(1)}]]

/* ---- the last sheet: aircraft, guns, propeller and rudder, each at its own scale ---- */
ship.details=({ship:s})=>{
  const big=(k,x,y,...inner)=>`<g transform="translate(${round(x)} ${round(y)}) scale(${k})">${inner.flat(9).join('')}</g>`,kinds=['wildcat','dauntless','devastator'],[five,quad]=[s.gunTypes.five,s.gunTypes.quad]
  return sheet([0,30,2500,1470],s.name,[
    kinds.map((k,i)=>[big(5.6,680+i*820,300,[line([[-12,0],[3.4,0]],{w:.2}),part('plane',planeSide(k,0,0,1,.18)),man(2.4,0),i?'':ruler(-9,-.5,5,1,.12,1.6)]),big(3.5,[330,1230,1790][i],690,[part('plane',planeAbove(k,0,0,90,false,.2))]),k==='dauntless'?'':big(3.5,[640,0,2240][i],690,[part('plane',planeAbove(k,0,0,90,true,.2))])]),
    big(12,370,1400,[part('second',gunSide(0,0,1,five,s.turrets.five),ring(-.9,1.5,.42,{f:PALE,w:.2}),ring(-.9,1.5,.28,{f:'#c9a24b',w:.15}),box(-1.75,1.32,-1.1,1.7,GUN,{w:.2}),bar([-1.5,1.95],[.5,1.95],.16,PALE,{w:.15}),box(-.55,.8,.05,1.2,DIM,{w:.15})),man(-2.6,0),ruler(-1.8,-.35,4,1,.12,1.6)]),
    big(13,1120,1400,[part('medium',box(-.9,0,.9,.35,DIM,{w:.2}),area([[-.7,.35],[.7,.35],[.45,1.1],[-.45,1.1]],PALE,{w:.2}),span(0,3,1).map(i=>[bar([-.5,1+i*.16],[2+i*.04,1.55+i*.16],.07,GUN,{w:.12}),box(-.75,.92+i*.16,-.1,1.04+i*.16,'#c9a24b',{w:.1})]),box(-.35,.9,.15,1.75,'#bcc4c8',{w:.2}),line([[-1.2,.35],[-1.2,1.25],[-.75,1.25]],{w:.3})),man(-1.9,0),ruler(-1.2,-.3,3,1,.12,1.6)]),
    big(9.5,1670,1400,[part('propeller',screw(0,1.95,1.92,3))]),big(6.4,2160,1400,[part('rudder',area(s.rudders[0].side.map(([a,b])=>[a-19.5,b]),DIM,{w:.3}),line([[-.6,5.1],[-.6,6.6]],{w:4,c:BOOT})),man(-5.6,0)])])
}
export const {draw,hull,kit}=steelDraw(ship)
