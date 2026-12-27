// The hull and the rooms of the Titanic in metres, measured on plates III to VI of The Shipbuilder, June 1911 (archive.org): profile and ten decks,
// drawn there for the Olympic and the Titanic together. x counts from the stern, heights from the keel. There are no cross-sections among the plates:
// down to the tank top the breadths are measured, the bilge below is assumed.
import {part,line,area,box,many,ring,span,arc} from '../../resolution/pen.js'
import {lineAt} from '../bismarck/plan.js'
import {steelDraw} from '../steel/draw.js'
import {BOOT,DIM,GLASS,HEAT,PALE,bar,man,railing} from '../steel/parts.js'
import {THREE,across,boilerEnd,boilerSide,cowlAbove,davits,details,domeAbove,furnish} from '../steel/liner.js'
import {hullSide,profile} from './profile.js'
import {plan} from './rooms.js'

const L=269.06,base=10.52,F=x=>1-x/L,both=f=>[1,-1].map(f),at=list=>x=>lineAt(list,x)
/** Heights of the decks along the ship. rim: the gold line on the hull, about a metre above deck C. */
const rim=at([[0,23.15],[20,22.45],[30,22.15],[43,21.8],[65,21.5],[100,21.35],[135,21.35],[165,21.5],[190,21.75],[215,22.3],[230,22.7],[245,23.35],[257,24.15],[269,25]])
const A=at([[44,26],[60,25.9],[100,25.8],[135,25.7],[165,25.9],[185,26.2],[200,26.6],[212,27]]),boatDeck=at([[60,28.75],[135,28.7],[165,29.1],[185,29.4],[200,29.7],[212,30]]),B=at([[0,24.2],[32,23.7],[49,23.1],[135,23],[165,23.15],[185,23.5],[200,23.9],[213,24.1],[229,24.7],[250,25.5],[269,26.3]])
const C=at([[2.5,21.4],[20,20.9],[40,20.5],[65,20.3],[95,20.15],[135,20.15],[165,20.5],[190,20.85],[214,21.45],[235,22.05],[250,22.45],[257,22.75],[267.5,23.35]]),D=at([[10,18.25],[30,17.75],[50,17.25],[73,16.95],[110,16.85],[135,16.95],[165,17.25],[195,17.65],[215,18.1],[240,18.95],[257,19.7],[267,20.5]])
const E=at([[10,15.55],[20,15.2],[37,14.7],[55,14.35],[90,14],[112,14.15],[135,14.25],[165,14.55],[192,14.9],[210,15.35],[230,15.75],[255,16.8],[267,17.55]]),G=at([[10,10.65],[20,10.5],[37,9.8],[65,8.95],[73,8.9],[208,8.9],[208.1,10.15],[225,10.75],[238,11],[254,11.75],[266,12.45]])
const Fdeck=at([[10,12.95],[20,12.6],[37,12.05],[55,11.6],[73,11.45],[111,11.5],[135,11.6],[157,11.65],[157.6,11.2],[192.2,11.35],[192.8,12],[208,12.25],[218,12.85],[240,13.4],[254,14.25],[267,15]]),O=at([[20,7.25],[37.2,6.1],[37.3,6.9],[73,6.5],[208,6.5],[208.1,7.6],[224.8,8],[225,7.35],[239.8,7.75],[240,8.5],[254.5,9.25],[266,9.85]])
const stern=[[.4,23.1],[2.5,21.2],[5,20.2],[9,18.4],[9.4,18.2],[9.5,7.6],[10.2,7.5],[13.4,7],[14.6,4],[15,1.6],[17,.4],[20,0]],stem=[[243,0],[250,.35],[255,1],[260,2.5],[263.5,4.3],[265.5,6],[267,8.5],[267.4,10.5],[268,15],[268.6,20],[269.06,25]],low=[...stern,...stem]
/** Half breadths measured on the tank top and the decks above it, [place, half breadth]. */
const wide=[
  [()=>1.6,[[15,.4],[19,1.3],[30,3],[37,4.6],[50,8],[54,8.8],[60,9.9],[65,10.8],[74,11.8],[85,12.9],[95,13.5],[110,14],[175,14],[180,13.8],[190,13.3],[200,12.3],[209,11.5],[215,10.4],[224,8.8],[232,7],[240,5.1],[247,3.6],[254,2.2],[260,1],[266,.1]]],
  [O,[[9.6,.2],[20,3.1],[30,6],[40,8.7],[50,10.5],[55,11.3],[60,12],[70,13],[80,13.7],[90,14.05],[178,14.05],[190,13.5],[200,12.9],[210,11.8],[220,10],[230,8],[240,6],[250,3.9],[258,2],[265,.5],[267,.1]]],
  [G,[[9.6,.2],[15,1.9],[20,3.5],[25,5],[30,6.5],[35,8],[40,9.3],[45,10.5],[50,11.4],[55,12.1],[60,12.7],[70,13.5],[80,13.9],[90,14.08],[178,14.08],[190,13.6],[200,13],[210,12],[220,10.5],[225,9.8],[235,7.9],[245,5.7],[255,3.2],[262,1.6],[267.5,.1]]],
  [Fdeck,[[9.6,.3],[15,3],[20,5.3],[25,7.4],[30,9],[35,10],[40,11],[45,11.7],[50,12.3],[60,13.2],[70,13.7],[80,14],[90,14.1],[178,14.1],[190,13.7],[200,13.2],[210,12.6],[217,11.8],[225,10.6],[235,8.6],[245,6.3],[255,3.7],[262,1.8],[267.7,.1]]],
  [E,[[9.6,.6],[12,3.5],[15,5.7],[20,8],[25,9.5],[30,10.5],[35,11.3],[40,11.8],[45,12.2],[50,12.6],[60,13.3],[70,13.8],[80,14.05],[90,14.1],[178,14.1],[190,13.8],[200,13.4],[210,12.8],[217,12.4],[225,11.5],[235,9.8],[245,7.6],[255,4.6],[262,2.2],[268,.1]]],
  [D,[[9.2,8.7],[10,9],[15,10.2],[20,10.9],[25,11.5],[30,11.9],[35,12.2],[45,12.8],[55,13.3],[65,13.7],[80,14.1],[178,14.1],[190,13.9],[200,13.6],[210,13.1],[215,12.8],[220,12.5],[230,11.3],[240,9.6],[250,7.3],[258,4.7],[262,3.1],[268.3,.1]]],
  [C,[[2.3,4.6],[5,8],[10,9.6],[15,10.8],[20,11.6],[25,12.1],[30,12.6],[33,12.8],[50,13.5],[60,13.8],[75,14.1],[180,14.1],[190,13.9],[200,13.6],[210,13.2],[220,12.6],[230,11.9],[240,10.7],[250,8.6],[255,7],[260,4.9],[265,2.3],[268.7,.1]]],
  [rim,[[.4,.3],[1.5,4.4],[3,6.2],[5,8.1],[10,9.8],[15,11],[20,11.8],[25,12.2],[30,12.6],[50,13.5],[60,13.8],[75,14.1],[180,14.1],[190,13.95],[200,13.6],[210,13.2],[220,12.7],[230,12.1],[240,11],[250,8.9],[255,7.2],[260,5.1],[265,2.6],[269,.1]]]]
const fine=[[15,1],[30,1.05],[54,1.2],[74,1.7],[95,1.9],[110,2.1],[175,2.1],[200,1.8],[224,1.6],[245,1.2],[262,1]]
const cuts=[.4,2.4,5,9.3,9.55,13.5,15.2,20,25,30,37,45,54,62,74,85,95,110,140,175,190,200,210,218,226,234,242,250,256,261,265,267.6,269.06].map(x=>{
  const foot=Math.max(0,lineAt(low,x)),p=lineAt(fine,x),bottom=lineAt(wide[0][1],x),sides=wide.map(([z,w])=>[z(x),lineAt(w,x)]).filter(([z])=>z>foot+.25)
  return [x,[...foot<1.4?[0,.01,.03,.06,...span(1,7,1).map(i=>i/8)].map(t=>[foot+(1.6-foot)*t,Math.max(.1,bottom*(1-(1-t)**p)**(1/p))]):[[foot,.1]],...sides]]})
const lines=cuts.map(([x,list])=>[F(x),list.at(-1)[1],lineAt(list,base)]).reverse()

const X=list=>list.map(([x,w])=>[F(x),w]),hull=(a,b,out=0)=>span(a,b,6).concat(b).map(x=>[F(x),lineAt(wide.at(-1)[1],x)+out])
const slab=(z,edge,h=.16)=>[z-base,h,X(edge),'slab','decks'],house=(z,z2,edge,id='house')=>[z-base,z2-z,X(edge),undefined,id],glass=(x,x2,w,z,h=1)=>[z-base,h,X([[x,w*.7],[x+1,w],[x2-1,w],[x2,w*.7]]),'glass','dome']
const boats=[[70.1,9.1],[80.4,9.1],[90.4,9.1],[100.7,9.1],[168,9.1],[178.1,9.1],[188.3,9.1],[198.3,7.7]],cowls=[[94.2,5,31.2],[112.8,6,31.2],[131,4.6,31.2],[149,5,31.4],[182.6,5.6,31.6],[185.4,5.6,31.6]]
const poopEdge=[[.3,1.2],[1.5,4.5],[3,6.3],[5,8.1],[10,9.9],[20,11.7],[32.6,12.7]]
const model={L,B:28.2,lines,deck:[[0,10.8]],sheer:span(0,100,1).map(i=>[i/100,rim(L*(1-i/100))-21.32]),guns:[],
  forms:[[rim(16)-base,1.4,X(poopEdge),undefined,'house'],slab(24,poopEdge),[rim(249)-base,1.6,hull(229.4,269,.05),undefined,'house'],[25.6-base,.16,hull(229.4,269,.05),'slab','decks'],[21.4-base,1.6,hull(49,213.4),undefined,'house'],
    slab(23.05,[[44,4],[48.7,7],[48.8,13.6],[100,14.3],[170,14.3],[200,13.7],[213.5,13.1]]),slab(25.8,[[44.4,3],[52.6,3.1],[52.7,7.4],[56.2,7.5],[56.3,9.7],[58.2,9.8],[58.3,14.3],[190,14.3],[211.5,13.9]]),slab(28.8,[[60.4,10],[65,10.1],[65.1,14.3],[190,14.3],[206.9,14.1],[208.4,12],[210,8],[211.6,3],[211.8,.3]]),
    house(23.2,25.7,[[44.2,3],[51.2,3]]),house(23.2,25.7,[[53.4,8.5],[64.4,9.6],[64.5,8.5],[70,8.5],[70.1,13.8],[109,13.9],[212,13.2]]),
    house(25.9,28.7,[[61.7,3],[64.6,3.1],[64.7,9.6],[74,10.5],[94,9.5],[98,9],[103.9,9.8],[104,5],[124.2,5],[124.5,9.6],[142.4,9.6],[142.6,8.8],[154.8,8.8],[155,4.9],[164.5,4.9],[164.8,8.7],[174.8,8.7],[175,9.7],[208.5,9.6]]),
    house(28.9,31.2,[[65,3],[73,3]]),house(28.9,29.8,[[74.2,8.6],[93.9,8.6]]),house(29.8,31.4,[[80.5,3.2],[94.6,3.2]]),house(28.9,31.8,[[103.3,7],[111.8,7]]),house(28.9,31.4,[[115.1,3.2],[129.3,3.2]]),house(28.9,31.2,[[118.8,7.6],[124.5,7.6]]),house(28.9,29.8,[[124.6,9.6],[142.6,9.6],[142.8,8.8],[154.6,8.8]]),
    house(29.8,31.6,[[150.4,8.7],[164.8,8.7],[175,8.7],[175.2,7],[201.2,6.9]],'officers'),house(29.9,32.2,[[201.3,4.2],[205,4.2],[206.4,2.5]],'bridge'),[30-base,2.4,X([[207.2,14.6],[209,13.6],[210,8],[211.4,3]]),'open','bridge'],
    glass(96.7,103.1,3,28.9,1.6),glass(165.8,173.4,3.2,31.6,1.2),glass(130.5,140,2.4,29.8,.8)],
  funnels:[193.5,157.3,121.3,86].map(x=>[F(x),7.47,5.8,52.6-base,,-3.3]),
  struts:[[[F(51),0,23-base],[F(43.1),0,72.9-base],.36,.2],[[F(233),0,25-base],[F(225.7),0,72.5-base],.36,.2],[[F(29),7.3,24-base],[F(37.4),4,30.2-base],.16],[[F(48),7.5,26-base],[F(39.4),6,28.4-base],.16],[[F(60),11,28-base],[F(52.3),9,32.2-base],.16],[[F(216.3),7,25-base],[F(221.5),4,29-base],.16]],
  craft:boats.flatMap(([x,l])=>both(s=>[F(x),s*13.7,29.3-base,l]))}

/* ---- rooms ---- */
const spread=list=>list.flatMap(([id,a,b,y,y2,name,k=1,m=1,two])=>span(0,k*m-1,1).flatMap(i=>{const l=(b-a)/k,w=(y2-y)/m,u=a+i%k*l,v=y+Math.floor(i/k)*w,q=[id,u,u+l,v,v+w,name];return two?[q,[id,u,u+l,-v-w,-v,name]]:[q]}))
const all=Object.fromEntries(Object.entries(plan).map(([k,list])=>[k,spread(list)]))
const fill={cabins:'cabin',cabins2:'cabin',cabins3:'bunk',suites:'cabin',captain:'cabin',officers:'cabin',engineers:'cabin',musicians:'bunk',sick:'cabin',crew:'bunk',firemen:'bunk',lounge:'lounge',lounge2:'lounge',lounge3:'lounge',cafe:'lounge',reception:'lounge',gym:'gym',turkish:'plain',bath:'pool',squash:'open',restaurant:'dining',dining:'dining',dining2:'dining',dining3:'dining',mess:'dining',galley:'galley',hall:'stair',hall2:'stair',hall3:'stair',hatch:'uptake',mails:'mail',baggage:'stowage',cargoHatch:'open',cargo:'stowage',cold:'stowage',coal:'coal',ash:'coal',auxiliary:'generator',dynamo:'generator',steering:'steering',chain:'chain',windlass:'winch',fans:'winch',engines:'open',stores:'shelves',shops:'shelves',workshop:'shelves',bridge:'plot',marconi:'radio',stokehold:'coalFire',well:'open',ballast:'water'}
const hold=(floor,top)=>([id,a,b,y,y2,name])=>[id,a,b,floor((a+b)/2),top((a+b)/2)-.08,fill[id]||'plain',y,y2,/^\d*$/.test(name)?'':name]
const boilers=plan.tank.filter(q=>q[0]==='boiler').map(([id,a,b,y,y2,,,m])=>[id,a,b,1.7,7.6,'scotch',y,y2,'']),deep=()=>1.65
const holds=[...all.orlop.filter(q=>!['turbine','engines','stokehold','coal'].includes(q[0])).map(q=>hold(q[0]==='chain'||q[0]==='ballast'?deep:O,q[0]==='chain'?Fdeck:G)(q)),...all.orlop.filter(q=>q[0]==='stokehold'||q[0]==='coal').map(hold(deep,Fdeck)),...boilers,
  ...all.tank.filter(q=>['tunnel','dynamo','cargo','passage','ballast'].includes(q[0])).map(hold(deep,x=>x>209&&x<240?4.5:O(x))),['cargo',209,239.8,4.6,7.5,'stowage',-9,9,'Cargo'],
  ...all.lower.filter(q=>(q[1]<73||q[1]>208.9)&&q[0]!=='squash').map(hold(G,Fdeck)),...all.lower.filter(q=>['stores','workshop','auxiliary'].includes(q[0])&&q[1]>73&&q[1]<120).map(hold(G,Fdeck)),...all.middle.filter(q=>q[0]!=='squash'&&q[0]!=='engines').map(hold(Fdeck,E)),['squash',209.3,218.3,10.2,15.2,'court',-3.2,3.2,'Squash racquet court'],
  ...all.upper.filter(q=>q[0]!=='engines').map(hold(E,D)),...all.saloon.map(hold(D,C)),['turbine',73.2,90.1,1.7,14,'lp',-6.4,6.4,''],['condenser',76.2,81.7,1.9,8,'pumps',5.4,9.6,''],['condenser',76.2,81.7,1.9,8,'pumps',-9.6,-5.4,''],['engines',90.4,111,2.1,16.7,'recip',-8.4,8.4,'']]
const topHolds=[...all.shelter.map(hold(C,x=>B(x)-.05)),...all.bridge.map(hold(B,x=>A(x)-.05)),...all.prom.map(hold(A,x=>boatDeck(x)-.05)),...all.boat.map(hold(boatDeck,x=>boatDeck(x)+(x>120&&x<143?1:2.4)))]

/* ---- what this ship has in her rooms and other liners have not ---- */
const thin={w:.25},IRON='#c3ccce'
const crank=(x,z)=>[line([[x,z],[x,z+.9]],{w:1.1,c:DIM}),line([[x,z+.9],[x,z+4.6]],{w:.9,c:PALE}),line([[x,z+.9],[x,z+4.6]],{w:.3})]
const own={...furnish,
  scotch:(a,b,z)=>boilerSide(a,b,2.25,4.8,b-a>5?2:1),
  // Four cylinders on columns over one crankshaft, after the profile
  recip:()=>[box(91.2,2.1,110,3.6,IRON,{w:.4}),bar([86,4.6],[110.6,4.6],.5,DIM),[[93.4,3.6],[98,3.1],[102.7,3.1],[107.3,3.6]].map(([x,w])=>[both(s=>area([[x+s*.5,9.9],[x+s*1.1,9.9],[x+s*2,3.6],[x+s*1.2,3.6]],IRON,{w:.4})),crank(x,4.6),box(x-w*.32,9.4,x+w*.32,10.3,DIM,thin),box(x-w/2,10.1,x+w/2,12.8,PALE,{w:.6}),box(x-w/2-.15,12.8,x+w/2+.15,13.1,DIM,thin),many([[[x-w/2,11],[x+w/2,11]],[[x-w/2,11.9],[x+w/2,11.9]]],{w:.2,c:DIM})]),many([[[91.2,7],[110,7]],[[91.2,7.9],[110,7.9]],...span(92,110,1.5).map(x=>[[x,7],[x,7.9]])],{w:.25,c:DIM}),man(100.4,7),man(95.7,3.65),man(109.4,3.65)],
  pool:(a,b,z)=>b-a<4?box(a+.1,z,b-.1,z+1.9,'#e8d9b8',thin):[area([[a+2.7,z],[b-1.8,z],[b-1.8,z+1.6],[a+2.7,z+1.6]],GLASS,{w:.4}),line([[a+2.7,z+1.35],[b-1.8,z+1.35]],{w:.5,c:'#5b8ba0'}),man(a+1.3,z)],
  court:(a,b,z)=>[line([[a,z+2.6],[b,z+2.6]],{w:.4,c:'#a8452f'}),man(a+2.5,z+.05),man(b-2,z+.05)],
  gym:(a,b,z)=>[both(s=>ring((a+b)/2+s*2.6,z+.5,.42,{w:.35})),line([[a+1.2,z],[a+1.2,z+1.7],[a+2,z+1.7]],{w:.5}),man((a+b)/2,z+.05)]
}
const ownAcross={...across,
  scotch:(a,b,z)=>{const k=Math.max(1,Math.round((b-a)/5.1)),w=(b-a)/k;return span(0,k-1,1).map(i=>boilerEnd(a+(i+.5)*w,2.25,2.4,.5,false,THREE))},
  recip:()=>both(s=>{const y=s*5;return [box(y-2.6,2.1,y+2.6,3.6,IRON,{w:.4}),both(q=>area([[y+q*.7,9.9],[y+q*1.3,9.9],[y+q*2.4,3.6],[y+q*1.5,3.6]],IRON,{w:.4})),ring(y,4.6,1.1,{f:PALE,w:.4}),ring(y,4.6,.35,{f:DIM,w:.4}),line([[y+.5,5.3],[y,9.4]],{w:1,c:DIM}),box(y-1.8,10.1,y+1.8,12.8,PALE,{w:.6}),man(y+s*3.4,2.15)]}),
  lp:()=>[ring(0,4.7,2.7,{f:PALE,w:.6}),ring(0,4.7,1.9,{w:.4}),many(span(0,23,1).map(i=>{const t=i*Math.PI/12;return [[1.9*Math.cos(t),4.7+1.9*Math.sin(t)],[2.6*Math.cos(t),4.7+2.6*Math.sin(t)]]}),{w:.25}),both(s=>box(s*2.1-.3,1.7,s*2.1+.3,3.4,DIM,thin))],
  pumps:(a,b,z)=>[ring((a+b)/2,z+2.6,2,{f:PALE,w:.6}),many(span(-3,3,1).map(i=>[[(a+b)/2+i*.5,z+1.2],[(a+b)/2+i*.5,z+4]]),{w:.25,c:DIM})]
}
const deckAt=(id,f,from,to,w)=>[id,span(from,to-.1,8).concat(to).map(x=>[x,f(x)]),...w?[w]:[]]
const bulk=[20.1,37.3,53.7,73,90.2,111.1,122,140.5,157.5,175.1,192.7,208.8,224.9,240.1,254.5]
const zones=[[20.1,'Stern','Heck'],[53.7,'Shaft tunnels','Wellentunnel'],[73,'Dynamos','Dynamos'],[90.2,'Turbine engine room','Turbinenraum'],[111.1,'Reciprocating engine room','Kolbenmaschinenraum'],[122,'Boiler room 1','Kesselraum 1'],[140.5,'Boiler room 2','Kesselraum 2'],[157.5,'Boiler room 3','Kesselraum 3'],[175.1,'Boiler room 4','Kesselraum 4'],[192.7,'Boiler room 5','Kesselraum 5'],[208.8,'Boiler room 6','Kesselraum 6'],[224.9,'Hold 3','Laderaum 3'],[240.1,'Hold 2','Laderaum 2'],[254.5,'Hold 1','Laderaum 1'],[270,'Bow','Bug']]
const area1=x=>zones.find(q=>x<q[0])||zones.at(-1),PAINT='#f3efe4'
const level=(name,z,list,from=1,to=L-1,id='decks')=>[{name,id,hull:1,z:typeof z==='function'?span(0,L,8).concat(L).map(x=>[x,z(x)-.02]):z,height:typeof z==='function'?z(120)-.02:z,wide:14.1,from,to,rooms:list}]
const rudderSide=[[8.75,18.2],[8,14.9],[5.7,11.2],[4.9,10],[4.6,8],[4.8,6],[5.6,4.2],[6.7,2.8],[8.3,1.3],[9.3,.9],[9.4,18.2]]
/** Uptakes from the boilers to a funnel: [foot of each branch], where they meet. */
const uptake=(feet,x)=>feet.map(b=>[[b-2.4,7.1],[b+2.4,7.1],[b<x?x+.5:x+3.4,17.2],[b<x?x-3.4:x-.5,17.2]])
export const ship={model,profile,name:'Titanic',water:base,base,height:75,tall:55,ownStaffs:true,at:149,gunTypes:{},ids:{},stern,stem,cuts,camber:.08,
  colours:{hull:'#2f2c2b',house:PAINT,deck:'#d8bb88',funnel:'#c98d4e',roof:'#ddd8ca',slab:'#d8bb88'},bottom:'#8c2f25',asPlanned:true,tank:[20.5,243,1.6],holds,topHolds,furnish:own,across:ownAcross,namesOnLong:true,
  fills:{cabin:'#efe6cd',bunk:'#eee9dc',dining:'#ecd9bd',lounge:'#e6d3c4',galley:'#dfe3e4',stair:'#f3e6c8',uptake:'#e9d6cc',mail:'#dbe2cf',stowage:'#e3d3ad',shelves:'#ead9b5',water:'#cfe0e6',pool:'#e4eef0',court:'#efe0bd',gym:'#e6d3c4',open:'#fbf7ec',lp:'#d5dfe4',recip:'#d5dfe4',scotch:'#f0e2da',coalFire:'#f0e2da',pumps:'#d5dfe4',winch:'#e6e3da',plain:'#eef0ee',steering:'#e6e3da'},
  platforms:[deckAt('decks',D,9.5,268),deckAt('decks',E,9.6,267.5),deckAt('decks',Fdeck,9.6,267),deckAt('decks',G,9.6,73),deckAt('decks',G,208.8,266.5),deckAt('decks',O,21,73),deckAt('decks',O,208.8,266),deckAt('decks',()=>4.55,208.8,239.8),deckAt('upperDeck',C,2.6,268.6,.9)],
  bulkheads:bulk.map(x=>[x,x<30||x>250?C(x):x>111&&x<200?E(x):D(x)]),sections:zones.map((q,i)=>[i?zones[i-1][0]:9,Math.min(q[0],266),['','Tunnels','Dynamos','Turbine','Engines','Boiler 1','Boiler room 2','Boiler room 3','Boiler room 4','Boiler room 5','Boiler room 6','Hold 3','Hold 2','Hold 1','Peak'][i]]),
  uptakes:[...uptake([184.2,199.5],194),...uptake([149,166.5],158),...uptake([114,130.8],122.5)],
  place:x=>area1(x)[1],where:x=>area1(x).slice(1),
  shafts:[[[13,4.1],[76,4.7]],[[18.5,4.1],[92,4.6]]],screws:[{x:12.1,y:0,z:4.1,r:2.51,blades:4,shaft:3,rise:0},{x:17.6,y:6.2,z:4.1,r:3.58,blades:3,shaft:3,rise:.1}],rudders:[{x:4.6,x2:9.4,y:0,z:.9,z2:18.2,side:rudderSide}],keels:[88,180,1.7],
  zones:[],aerials:[[[43.9,68.9],[130,64],[225.4,68.2]],[[43.9,69.2],[130,64.6],[225.4,68.6]]],
  rails:[],anchor:[[262.6,20.2]],man:222,capstans:[[6.9,4.2],[15,6.4],[247.6,3.9],[256.2,2.6],[251.4,1.4,262]],hatches:[[34.2,0,3,5.6],[43.2,0,3.8,5.6],[221.2,0,3.8,6],[228.5,0,4.6,6],[244.8,0,3.6,4.4]],
  funnelMarks:[[.71,1.01,BOOT]],plainFunnel:true,davits:true,
  extra:()=>[],
  onSide:kit=>[...hullSide(kit),
    part('rudder',area([[9.4,18.2],[10.1,18.2],[10.1,7.4],[9.95,1.2],[15,.75],[15,.1],[10,.15],[9.2,.75],[9.4,1.2]],BOOT,{w:.4})),
    part('propeller',area([[19.6,4.75],[30,6],[34,5.5],[34,3.6],[30,3],[19.6,3.5]],'#7a2c24',{w:.4}),area([[19.6,4.7],[17.9,4.75],[16.4,4.3],[16.4,3.9],[17.9,3.45],[19.6,3.5]],'#c9a24b',{w:.3}),area([[17.3,4.7],[16.9,6.6],[17.3,7.7],[17.9,7.5],[18.1,4.7]],'#c9a24b',{w:.4}),area([[17.2,3.5],[17.4,1.2],[18,.6],[18.5,1.1],[18.2,3.5]],'#c9a24b',{w:.4}))],
  over:()=>[domeAbove(97,102.8,2.6),domeAbove(166,173.2,3),cowls.flatMap(([x,y])=>both(s=>cowlAbove(x,s*y,DIM))),part('masts',ring(47,0,.45,{f:DIM,w:.5}),ring(229.6,0,.45,{f:DIM,w:.5}))],
  details:details({boiler:[6.1,4.8],blades:[3,4],r:3.58,small:2.51,fires:THREE,funnel:[7.47,5.8],rudder:rudderSide,paint:'#d39a57'}),
  tones:{cabins:'#f1e3bf',cabins2:'#dfe6cf',cabins3:'#d9dfe6',suites:'#ecd2a4',lounge:'#e3c3b2',reception:'#e3c3b2',restaurant:'#e9b99c',lounge2:'#cfd9b8',lounge3:'#c6d0db',cafe:'#dcc9a0',gym:'#e3c3b2',turkish:'#d6cbe0',bath:'#bcdbe4',squash:'#efe0bd',dining:'#e9b99c',dining2:'#c3d1a6',dining3:'#b4c2d2',hall:'#f3d9b0',hall2:'#d5dfbf',hall3:'#cbd4de',hatch:'#e9d6cc',stokehold:'#f0e2da',boiler:'#d8a08a',turbine:'#a9bcc6',engines:'#c9d6dc',auxiliary:'#c9d6dc',dynamo:'#c9d6dc',condenser:'#b9ccd4',coal:'#8d8680',ash:'#8d8680',cold:'#d7e6ea',galley:'#dfe3e4',service:'#e4e8e8',mails:'#c5d6bd',well:'#fbf7ec',crew:'#eee9dc',firemen:'#e6dccd',musicians:'#f2c9c0',engineers:'#e3e0d0',ballast:'#cfe0e6'},
  levels:[
    [{name:'Boat deck',id:'decks',z:28.8,edge:[[60.4,10],[65,10.1],[65.1,14.3],[190,14.3],[206.9,14.1],[208.4,12],[210,8],[211.6,3],[211.8,.3]],rooms:all.boat}],
    [{name:'Promenade deck A',id:'decks',z:25.8,edge:[[44.4,3],[52.6,3.1],[52.7,7.4],[56.2,7.5],[56.3,9.7],[58.2,9.8],[58.3,14.3],[190,14.3],[211.5,13.9]],rooms:all.prom}],
    [{name:'Bridge deck B',id:'decks',z:23.1,edge:[[44,4],[48.7,7],[48.8,13.6],[75,14.2],[180,14.2],[200,13.7],[213.5,13.1]],rooms:all.bridge}],
    level('Shelter deck C',C,all.shelter,2.6,268.5),level('Saloon deck D',D,all.saloon,9.3,268),level('Upper deck E',E,all.upper,9.7,267.5),level('Middle deck F',Fdeck,all.middle,9.7,267),level('Lower deck G',G,all.lower,9.7,266.8),level('Orlop deck',O,all.orlop,14,266),level('Tank top',1.7,all.tank,20,263)]}
export const {draw,hull:measured,kit}=steelDraw(ship)
export {measured as hull}
