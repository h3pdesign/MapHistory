// The hull and the rooms of the Saratoga in metres, measured on her Booklet of General Plans of 1945 (archive.org, cv3bogp1945v2, 1:192): inboard
// profile, eight decks, flight deck, the platforms of island and funnel and seven cross-sections. n is the frame, four feet apart, counted from the
// forward perpendicular. x starts at the after end of the main deck, the flight deck reaches 6 m further aft. All above the main deck is traced in profile.js.
import {area,box,line,many,part,ring,sheet,span,words} from '../../resolution/pen.js'
import {n as round} from '../../resolution/pen.js'
import {lineAt} from '../bismarck/plan.js'
import {steelDraw} from '../steel/draw.js'
import {gunSide,screw} from '../steel/fit.js'
import {BOOT,DIM,GUN,OIL,PALE,bar,man,ruler} from '../steel/parts.js'
import {planeAbove,planeSide} from '../yorktown/planes.js'
import {L,N,at,base,deckEdge,lines,sister} from './hull.js'
import {electricDrive,fill,interior,propellers} from './interior.js'
import {profile} from './profile.js'
import {rooms} from './rooms.js'

const both=f=>[1,-1].map(f),ISLAND=-12.3,thin={w:.3}
/** The blister at starboard: its outer face by frame, at 1.3, 4.3, 6.5, 10.6 and 14.3 m. It lies on the shell at both ends. */
const outer=[[173,[7.4,10,10.6,11.2,12.9]],[160,[10.2,13,14,14.9,15.3]],[148,[12.4,15.3,16.1,16.6,16.6]],[130,[15.3,17.5,17.95,18,18]],[109,[15.9,17.6,17.9,17.95,17.95]],[90,[15.2,17.2,17.6,17.7,17.7]],[76,[13.2,15.6,16.2,16.5,16.5]],[65,[11.3,13.6,14.27,14.55,14.55]],[52,[7.6,9.9,10.8,11.5,12.4]],[41,[4.6,6.5,7.3,7.9,9.6]]],levels=[1.3,4.3,6.5,10.6,14.3]
const swell=(x,z)=>{if(x<N(173)||x>N(41))return 0;const i=levels.findIndex(v=>v>=z),e=k=>lineAt(outer.map(([n,l])=>[N(n),l[k]]),x);return i<1?e(i<0?4:0):e(i-1)+(e(i)-e(i-1))*(z-levels[i-1])/(levels[i]-levels[i-1])}
const foot=x=>lineAt([[49,5.8],[68,3.4],[83.9,1.7],[99.8,1.3],[184,1.3],[199.9,2],[211,4.6]],x)
const blister=x=>{const low=foot(x);return [[raw.half(x,low),low],...span(low+.6,14.3,.6).map(z=>[Math.max(swell(x,z),raw.half(x,z)),z])]}
/** The edges of the flight deck, port and starboard. */
const port=at([[216.5,11.2],[210.3,11.2],[208.3,12.5],[163,12.5],[160.5,15.2],[59,15.6],[54,13.8],[39,12.5],[31,14.1],[18.5,12.4],[10,11.7],[8,11.2],[-8,9.8]]),starboard=at([[216.5,11.3],[210,11.3],[208.3,12.6],[163,13],[160.5,16],[59,16],[54,15.3],[48.5,13.35],[34,10.85],[24,12.8],[18.5,12.2],[15,11.75],[8,10.9],[-8,9.8]])
const other=list=>list.map(([x,y])=>[x,-y]).reverse(),flight=[...port,...other(starboard)]
/** The platforms of the guns beside the main deck, port and starboard. */
const gallery=[...at([[216.5,11.4],[215.5,14.6],[211.8,14.8],[210.3,12.6],[210,14.6],[209,15.1],[208,14],[207.5,15.5],[197.5,15.5],[197,12.4],[189.3,13.4],[188.7,14.8],[187.8,14.2],[186.8,15.7],[185.3,16.4],[183.6,15.7],[182.8,14.4],[182.2,15.2],[181.2,15.7],[180,15],[178.3,14],[178.2,15],[177,16.6],[175.7,17],[174.5,16.7],[172.6,15.5],[171,16.7],[169,16.6],[166.8,15.2],[164.5,16.7],[163.3,16.5],[160.3,15.2],[157.3,15.3],[156.7,17],[155.7,17.1],[155,15.4],[148.9,15.6],[148.6,17],[147.4,17],[147,15.7],[134.7,16],[134.2,17.5],[133.2,17.5],[132.7,16],[113.4,16.1],[113,17.6],[110.5,17.6],[110,16.1],[93.4,16.1],[92.8,17.7],[90.8,17.7],[90.3,16.1],[78,15.9],[77.7,19],[76.7,19.6],[74.8,19.6],[74.2,18.6],[73.9,15.7],[72.2,15.7],[71.8,17],[70.6,17],[70.2,15.6],[70,18.6],[69,19.6],[67,19.6],[66,18.4],[65.9,15.3],[62.4,15],[61.8,16.5],[60.5,17.4],[59.3,16.4],[59,14.8],[55,14.4],[54.5,15.5],[52.5,17.9],[50.5,17.8],[48.5,16.7],[46,17],[44,16.5],[42.2,17.2],[40,17.5],[38.5,16.5],[38,13],[33.7,13],[33.5,15.5],[32.7,16],[31.9,15.5],[31.7,12.8],[19.4,11.6],[19.2,14],[18,15.6],[16,15.6],[14.8,14.2],[14.7,11.8],[11.6,11.4],[11.4,12.8],[10.3,14.3],[9,14.7],[7.6,13.8],[7.1,10.9],[3.1,10.6],[2.4,12],[1.5,11.6],[1.3,9],[-8,8]]),
  ...other(at([[216.5,11.4],[216,15],[214.7,16.1],[213.4,15.7],[212.3,16.1],[211,15.7],[209.6,16.1],[208,15.4],[207.3,16.5],[198,16.4],[197.2,15.5],[197.1,12.9],[189.5,14.5],[188.8,15.4],[187.1,14.8],[186.6,16.5],[185,17.6],[183.5,16.9],[182.5,15],[181.9,16.3],[181,16.7],[180,16],[178.2,15.7],[177.6,17.2],[176,18.5],[174.5,18.2],[173,17],[171,18.2],[169.5,17.8],[167.5,16.3],[165,18.2],[163,17.6],[161,16.4],[157.5,16.4],[156.8,18.6],[155.8,18.6],[155.3,16.4],[144.7,16.4],[144,18.8],[143,18.6],[142.8,16.4],[115.3,16.3],[114.6,19],[113.6,20],[111.8,20],[110.9,18.6],[110.6,16.3],[107.4,16.3],[106.9,18.8],[106,20],[104,20],[103.1,18.6],[102.8,16.3],[100.4,16.3],[99.9,18.8],[99,20],[96.9,20],[96,18.6],[95.7,16.3],[62,15.8],[54.4,16.4],[49.9,14.4],[48.6,16.3],[47,16.9],[44.5,17.6],[42.3,16.7],[41,16.7],[38,17.2],[36,16.6],[33.5,17],[32,16.2],[31.3,12.7],[29.8,12.6],[29.6,15.5],[28.7,15.9],[28,15.3],[27.8,12.6],[19.4,11.4],[19.3,15.5],[18.3,16.9],[16.3,16.9],[15,15.5],[14.9,11.4],[11.4,11.2],[11.2,15],[10.5,15.9],[8.5,15.9],[7.5,14.9],[7.3,11],[3,10.6],[2.8,13.1],[2,13.4],[1.4,12.5],[1.3,9],[-8,8]]))]
/** An outline of the island or the funnel from its half breadths by frame, abreast counted from its own middle. */
const isle=list=>[...list,...list.map(([n,y])=>[n,-y]).reverse()].map(([n,y])=>[N(n),y+ISLAND]),tower=[[81,.05],[79.4,1.2],[77,2.2],[75,2.35],[62,2.35]],stack=[[126,2.3],[118,2.45],[104,2.9],[92,2.6],[87,2.2],[85.4,1.2],[85.1,.05]]

/* ---- the island and the funnel, deck by deck, abreast counted from their own middle ---- */
const pipes=[[116.5,111.9],[109.6,105.3],[103.5,99.2],[96.8,92.5]],smoke=pipes.map(([a,b],i)=>['uptake',a,b,-1.35,1.35,`Smoke pipe ${4-i}`])
const onDeck=[['guns',126.2,121.6,-2.3,2.3,'5-inch ready service and handling room'],['guns',121.5,117,-2.3,.8,'40-mm ready service'],['crew',121.5,117,.9,2.3,'Crew’s shelter'],...smoke,['fans',116.5,105.2,1.45,2.7,'Drying rooms'],['fans',103.7,92.5,1.45,2.7,'Drying rooms'],['guns',92.2,85.8,-2.3,.9,'40-mm ready service'],['passage',90.6,86,1,2.2,'Passage'],['passage',81,77.2,-1.1,1.1,'Passage and crew’s shelter'],['service',77.1,74.8,.2,2.3,'Gear locker and wash room'],['passage',77.1,74.8,-2.3,.1,'Passage'],['radio',74.7,71.1,-2.3,2.3,'Radar room 4'],['command',71,67.2,-2.3,2.3,'Flight deck control'],['guns',67.1,62,-2.3,2.3,'5-inch ready service and handling room']]
const aero=[['command',81,77,-1.2,1.2,'Aerological office'],['radio',76.9,72.5,.1,2.3,'Radar room 3'],['passage',76.9,74.5,-2.3,0,'Passage'],['radio',74.4,72.5,-2.3,0,'Radar room'],['radio',72.4,68.1,-2.2,2.2,'Coding room']],pipeDeck=[['stores',119.1,117.1,.1,1.5,'Deck gear'],['radio',119.1,117.1,-1.5,0,'Radar room 6'],...smoke,['water',90.5,89.1,.1,2,'Fresh water'],['water',90.5,89.1,-2,0,'Fresh water']]
const signals=[['generator',81,79.7,.2,1.1,'Batteries'],['radio',79.6,77.1,-1.4,1.4,'Main radio station'],['radio',77,74.8,-.3,2.2,'Main radio station'],['passage',77,74.8,-2.3,-.4,'Passage'],['radio',74.7,72.6,-2.3,2.2,'Main communication station'],['conning',72.5,69.8,-2.2,2.2,'Conning tower']]
const navigating=[['command',79.5,77.1,-.5,2.1,'Chart house'],['radio',80,78.7,-2.3,-.6,'Homing beacon'],['captain',77,74.8,-1,2.1,'Captain’s emergency cabin'],['passage',74.7,74.1,-2.1,2.1,'Passage'],['bridge',74,70,-2,2,'Pilot house']]
const flag=[['admiral',80,78.2,-.9,1.5,'Admiral’s emergency cabin'],['radio',78.1,75.1,-1.7,1.5,'Radio room'],['radio',79.8,76.2,-3,-1.8,'Radar room 1'],['command',75,71.6,-1.7,1.5,'Flag plot']],lookout=[['control',80,78.8,-1,1,'Anti-aircraft plot']]

/* ---- from the lists to the sections ---- */
const place=(list,z,z2)=>list.map(([id,a,b,y,y2,name])=>[id,N(a),N(b),z,z2,fill[id]||'room',y,y2,name]),tall=['boiler','turbine','motor'],rest=k=>rooms[k].filter(r=>!tall.includes(r[0])&&!/^(Forward elevator|Lift well)/.test(r[5]))
const HALL=[177,79.6],inHall=r=>r[1]<=173.2&&r[2]>=HALL[1]-1&&Math.min(Math.abs(r[3]),Math.abs(r[4]))<9.4&&!(r[4]<-9.3)
const holds=[...place(rooms.p16.filter(r=>tall.includes(r[0])),1,9.65),...place(rest('p16'),1,3.85),...place(rest('p15'),3.95,7.15),...place(rest('p14'),7.27,9.65),...rest('p12').flatMap(r=>place([r],9.75,inHall(r)?13.25:11.77)),...place(rest('p11'),11.87,14.7),...place(rest('p10'),14.81,17.25),...place(rest('p09'),17.35,19.7),
  ['hangar',N(HALL[0]),N(133),13.4,19.7,'planes',-10.9,11.1,'Hangar'],['hangar',N(133),N(HALL[1]),13.4,19.7,'planes',-9.6,11.1,'Hangar'],['elevator',N(79.6),N(67.2),9.8,19.8,'room',-9.2,4.9,'Forward elevator']]
const F=n=>1-N(n)/L,steps=[...new Set([...port,...starboard].map(p=>p[0]))].sort((a,b)=>a-b),reach=(x,s)=>s>0?lineAt(port,x):-lineAt(starboard,x)
// The flight deck is laid in short pieces, so that every cross-section has its true breadth.
const pieces=steps.slice(0,-1).flatMap((x,i)=>{const e=steps[i+1],k=Math.max(1,Math.ceil((e-x)/6)),q=(e-x)/k;return e-x<.1?[]:span(0,k-1,1).map(j=>{const m=x+(j+.5)*q;return ['flight',x+j*q,x+(j+1)*q,22.35,22.6,'wood',reach(m,-1),reach(m,1)]})})
const onIsland=(list,z,z2)=>place(list.map(([id,a,b,y,y2,name])=>[id,a,b,y+ISLAND,y2+ISLAND,name]),z,z2),TOP=39.6
const topHolds=[...place(rest('p08'),19.93,22.3),['elevator',N(79.8),N(67),19.93,22.3,'room',-9.3,4.9,'Forward elevator'],...pieces,...onIsland([['funnel',118,85.4,-2.7,2.7,'Funnel']],22.6,TOP),...onIsland(onDeck.filter(r=>r[0]!=='uptake'),22.6,25.7),...onIsland(smoke,22.6,TOP),
  ...onIsland(aero,25.8,28.6),...onIsland(signals,28.7,31.3),...onIsland(navigating,31.4,34.1),...onIsland(flag,34.2,36.6),...onIsland(lookout,36.7,38.9),...onIsland([['directors',77.9,75.5,-1.45,1.45,'Director']],36.7,39.9),...onIsland([['masts',82,81.5,-.3,.3,'']],25.8,56)]

/* ---- guns, as they stand on the platforms: the model counts from bow and waterline ---- */
const gun=(type,n,y,z,dir)=>[F(n),y,z-base,dir,type],row=(type,list,z)=>list.map(([n,y,dir])=>gun(type,n,y,z,dir)),off=y=>y>0?90:-90
const quads=[[185.3,14.4,180],[176,14.6,180],[40.4,15.2,0],[16.9,13.4,0],[9.2,12.5,0],[185.3,-14.9,180],[176,-15.7,180],[36,-14.8,0],[17.2,-14.7,0],[9.4,-13.4,0]],midships=[151.5,143.5,130,114.5,108,94,87.5].map(n=>[n,17,90]).concat([[152,-16.7,-90],[147,-16.7,-90]])
const guns=[gun('twin',131.5,-12,22.6,180),gun('twin',122.7,-12,25.8,180),gun('twin',64.3,-12,25.8,0),gun('twin',56.3,-12,22.6,0),...row('single',[[171,14.8,90],[164.2,15,90],[51.6,15.4,90],[45.6,15.2,90],[171,-15.9,-90],[164.2,-15.9,-90],[44.7,-15.3,-90],[38.7,-14.9,-90]],19.9),
  ...row('quad',quads,19.9),...row('quad',midships,17.4),...row('quad',[112.9,105.1,97.6].map(n=>[n,-17.7,-90]),19.9),gun('quad',86.6,ISLAND,25.8,0),...row('pair',[[76,17.7,90],[68.2,17.7,90]],19.9),
  ...row('twenty',[[206.6,14.3],[202.7,14.3],[200.6,14.3],[198.4,14.3],[209.3,13.7],...[214,211.5,209,206.5,203.6,201.2,198.8].map(n=>[n,-15])].map(([n,y])=>[n,y,off(y)]),19.9)]
const model={L,B:32.26,deck:[[0,19.83-base]],sheer:[[0,0],[1,0]],lines:deckEdge.map(([x,y])=>[1-x/L,y,y]).reverse(),guns}

export const ship={...sister,model,profile:(kit,o)=>o.banks===undefined?profile(kit):[],name:'USS Saratoga',water:9.45,base,height:62,tall:58,at:N(112),gunTypes:{twin:[4.72,4.4,3.1,2,3.1,.1],single:[2.4,2.6,2.9,1,4.4,.13],quad:[2.6,2.8,1.7,4,2,.05],pair:[2.2,1.8,1.7,2,2,.05],twenty:[1,.7,1.8,1,1.6,.035]},ids:{twin:'second',single:'second',quad:'medium',pair:'medium',twenty:'light'},
  turrets:{twin:[[[0,[[2.2,1.35],[1.5,2.05],[-1.9,2.05],[-2.4,1.5]]],[1.6,[[2.15,1.35],[1.4,2.05],[-1.9,2.05],[-2.4,1.5]]],[3,[[1.1,1.3],[.8,1.75],[-1.8,1.75],[-2.2,1.3]]],[3.1,[[.9,1.1],[.6,1.5],[-1.7,1.5],[-2,1.1]]]],null,.93],single:[[[0,[[1,.6],[.6,1],[-.6,1],[-1,.6]]],[.35,[[1,.6],[.6,1],[-.6,1],[-1,.6]]],[.36,[[.55,.4],[.4,.55],[-.6,.55],[-.8,.4]]],[1.3,[[.45,.35],[.3,.6],[-.9,.6],[-1.2,.35]]],[1.95,[[.35,.25],[.2,.5],[-1.1,.5],[-1.5,.25]]]]]},
  colours:{hull:'#8f9ca6',house:'#a9b4bc',deck:'#7e8b92'},bottom:'#8b4a3f',...interior('hellcat','avenger'),abreast:1,namesOnLong:true,
  holds,topHolds,
  // In the side view the sponsons, windows and gangways lie before the hull, so all is drawn on top of it.
  onSide:kit=>[outside(),...profile(kit)],
  aerials:false,rails:[],ports:{rows:[],r:.2},anchor:[],man:-2.6,capstans:[],hatches:[]}
const outside=()=>[part('blister',area([[35.35,11.9],[35.35,8.6],[52.1,5.5],[68,3.4],[83.9,1.7],[99.8,.6],[184,.6],[199.9,2],[211,4.6],[218.3,6.2],[218.3,12.1],[202.4,14.3],[40.2,14.3]],'#fff',{w:.7,o:.1})),
  propellers(ship.screws)]
ship.beside=x=>{const w=x<N(173)||x>N(41)?[]:blister(x);if(!w.length||Math.max(...w.map(([y,z])=>y-raw.half(x,z)))<.15)return '';const shell=w.map(([,z])=>[-raw.half(x,z),z]).reverse();return part('blister',area([...w.map(([y,z])=>[-y,z]),...shell],OIL,{w:1}),many([4.3,6.5,10.6].map(z=>[[-swell(x,z),z],[-raw.half(x,z),z]]),{w:.4}))}

/* ---- the plan of the flight deck ---- */
const wires=[201.3,194.4,187.4,181.2,175.2,168.6,162.2,155.7,149.2],across=x=>[[x,reach(x,-1)],[x,reach(x,1)]],free=x=>x>N(133)&&x<N(54)?[[x,-8.9],[x,reach(x,1)]]:across(x),lift=[N(79.8),-9.3,N(67),4.9]
const deckPlan=()=>[part('flight',area(flight,'#7e8b92',{w:.9}),many(span(-3,L-1,.9).map(free),{w:.14,c:'#56636b'}),line(port,{w:1.6,c:DIM}),line(starboard.map(([x,y])=>[x,-y]),{w:1.6,c:DIM})),
  part('elevator',box(...lift,'#95a1a7',{w:1}),box(lift[0]+.5,lift[1]+.5,lift[2]-.5,lift[3]-.5,'none',{w:.35})),
  part('wires',many(wires.map(n=>across(N(n))),{w:.7,c:'#e3e7e8'}),wires.flatMap(n=>both(s=>ring(N(n),reach(N(n),s)-s*.4,.42,{f:PALE,w:.35})))),
  part('barriers',[143.8,138.8,134.1,124.4,103].map(n=>[[N(n),n>136?-15:-8.6],[N(n),15]]).flatMap(l=>[line(l,{w:1.7,c:BOOT}),line(l,{w:.7,c:'#e6cfa3'})])),
  part('palisades',box(N(57.8),-8.6,N(55.3),13.6,'#6c7a82',{w:.5}),many(span(-8,13,.9).map(y=>[[N(57.8),y],[N(55.3),y]]),{w:.35})),
  part('catapult',[[17.5,-4.8,6.4],[15,-7.5,-6.8]].map(([a,b,y])=>[line([[N(a),y],[N(b),y]],{w:2.2,c:BOOT}),line([[N(a),y],[N(b),y]],{w:.8,c:PALE})]))]
const boatAbove=(x,y,l,w)=>part('boats',area([[x-l/2,y-w*.42],[x+l*.15,y-w/2],[x+l*.4,y-w*.3],[x+l/2,y],[x+l*.4,y+w*.3],[x+l*.15,y+w/2],[x-l/2,y+w*.42]],'#e6cfa3',{w:.5}),many(span(x-l*.38,x+l*.25,1.6).map(q=>[[q,y-w*.36],[q,y+w*.36]]),{w:.3}))
const swollen=()=>{const xs=span(N(173),N(41),3);return area([...xs.map(x=>[x,-Math.max(...blister(x).map(p=>p[0]))]),...xs.map(x=>[x,-raw.deckHalf(x)]).reverse()],'#8f9ca6',{w:.5})}
ship.flat=()=>[part('blister',swollen()),part('gallery',area(gallery,'#b4bfc6',{w:.6})),part('ramp',box(N(103),15.6,N(97),18.9,'#c3cace',{w:.5}),many(span(N(103)+1,N(97)-.5,1).map(x=>[[x,15.6],[x,18.9]]),{w:.25})),deckPlan()]
const parked=[['hellcat',N(203),6.3,8],['hellcat',N(203),-6.3,-8],['hellcat',N(192),6.3,8],['hellcat',N(192),-6.3,-8],['avenger',N(181),6.4,6],['avenger',N(181),-6.4,-6],['avenger',N(168),.2,0],['hellcat',N(25),0,0]]
ship.over=()=>{
  const q=(id,list,f='#a9b4bc',o={w:.6})=>part(id,area(isle(list),f,o)),c=(id,n,y,r,f=PALE)=>part(id,ring(N(n),y+ISLAND,r,{f,w:.5})),front=both
  return [parked.map(([k,x,w,t])=>part('plane',planeAbove(k,x,w,t,k==='avenger'))),boatAbove(N(78.3),-17.9,7.9,2.2),boatAbove(N(70),-17.9,7.9,2.2),boatAbove(N(122.5),-17.4,7.3,2.3),
    q('funnel',stack,'#8f9aa2',{w:.8}),part('funnel',pipes.map(([a,b])=>[box(N(a),ISLAND-1.35,N(b),ISLAND+1.35,BOOT,{w:.5}),many([.25,.5,.75].map(k=>[[N(a)+(N(b)-N(a))*k,ISLAND-1.35],[N(a)+(N(b)-N(a))*k,ISLAND+1.35]]),{w:.4,c:PALE})])),
    q('platforms',[[120.6,.1],[120,1.3],[118.6,2],[117.6,2.6],[116.8,2.6]],PALE,{w:.4}),front(s=>c('searchlights',118,s*1.9,.6,'#f8f4dc')),c('directors',119.6,0,1.35),c('directors',90.4,0,1.2),
    q('house',tower),q('bridge',[[82.2,3.9],[78.6,3.9],[78.5,3.4],[74,3.4],[73.9,4.2],[71.6,4.2],[69,1.1]],PALE,{w:.4}),q('bridge',[[79.5,2.1],[71.8,2.1],[70.4,1.4],[70,.6]]),q('platforms',[[80.2,1.4],[78.2,1.4],[76.3,2.9],[72.7,2.9],[72.6,1.4],[70,1.4]],PALE,{w:.5}),c('directors',76.7,0,1.45),c('directors',68.6,0,1),
    part('masts',ring(N(81.7),ISLAND,.35,{f:DIM,w:.4}),line([[N(81.7),ISLAND-5],[N(81.7),ISLAND+5]],{w:.8,c:DIM})),part('radar',box(N(81.7)-.4,ISLAND-2.6,N(81.7)+.4,ISLAND+2.6,PALE,{w:.5}),ring(N(83.6),ISLAND,1.2,{f:PALE,w:.5})),
    part('crane',ring(N(48.5),-12.6,.8,{f:PALE,w:.6}),bar([N(48.5),-12.6],[N(48.5)-13,-12.2],.6,DIM))]
}

/* ---- decks on the sheet, from the island down to the hold ---- */
const strip=rows=>rows.map(([id,a,b,y,y2,name])=>[id,N(a),N(b),y,y2,name]),whole=(name,id,z,outline,list,wide)=>({name,id,z,outline,edge:[[Math.min(...outline.map(p=>p[0])),1],[Math.max(...outline.map(p=>p[0])),1]],wide,rooms:strip(list)})
const moved=list=>list.map(([id,a,b,y,y2,name])=>[id,a,b,y+ISLAND,y2+ISLAND,name]),own=list=>isle(list).map(([x,y])=>[x,y-ISLAND]),inHull=(name,z,key,more={})=>({name,hull:true,z,rooms:strip(rooms[key]),...more}),hall=z=>()=>[part('hangar',area([[N(HALL[0]),11.1],[N(HALL[1]),11.1],[N(HALL[1]),-9.6],[N(133),-9.6],[N(133),-10.9],[N(HALL[0]),-10.9]],'#e9e4d2',{w:.6,o:.6}),words((N(HALL[0])+N(HALL[1]))/2,0,z,{s:22})),part('blister',swollen())]
ship.levels=[
  [{...whole('Flag bridge','bridge',34.2,own([[82,.6],[80.6,1],[80.5,3.6],[79.2,3.6],[78.9,3],[71.6,2.6],[70.4,1.6]]),flag,4.4),bare:true,dx:-62},{...whole('Navigating bridge','bridge',31.4,own([[82.2,3.9],[78.6,3.9],[78.5,3.4],[74,3.4],[73.9,4.2],[71.6,4.2],[69,1.1]]),navigating,4.4),bare:true,dx:-32},{...whole('Communication platform','house',28.7,own([[81.4,.05],[79.4,1.4],[77,2.3],[69.2,2.3],[67.9,1]]),signals,4.4),bare:true,dx:-2},{...whole('Aerological platform','house',25.8,own([[81.4,.05],[79.4,1.4],[77,2.3],[67.2,2.4],[67,3.1],[61.4,3.1],[60.4,2.2]]),aero,4.4),bare:true,dx:28,more:()=>part('second',box(N(64.3)-2.4,-2.05,N(64.3)+2.2,2.05,PALE,{w:.4}),both(s=>line([[N(64.3)+2.2,s*.93],[N(64.3)+5.1,s*.93]],{w:1.2,c:GUN})))}],
  [{...whole('Smoke pipe platform','house',25.8,own([[128,.9],[126.4,2.9],[117,2.9],[116.9,2.45],[104,2.9],[92,2.6],[88.4,1.9],[87.6,2.4],[86.4,2.7],[85.2,2.4],[84.4,1.2]]),pipeDeck,4.4),bare:true,dx:12,more:()=>[part('second',box(N(122.7)-2.4,-2.05,N(122.7)+2.2,2.05,PALE,{w:.4}),both(s=>line([[N(122.7)+(-2.4),s*.93],[N(122.7)+(-5.1),s*.93]],{w:1.2,c:GUN}))),part('medium',ring(N(86.6),0,1.3,{f:PALE,w:.4}))]}],
  [{...whole('Flight deck','flight',22.6,flight,moved(onDeck),16),more:()=>part('elevator',box(...lift,'#cfc7ad',{w:.7}),words(N(73.4),-2.2,'Elevator',{s:14}))}],
  [{...whole('Main deck','upperDeck',19.83,gallery,rooms.p08,18)}],[inHull('Upper half deck',17.35,'p09',{to:N(-5.6),more:hall('Hangar, upper part')})],[inHull('Middle half deck',14.81,'p10',{to:N(-2.2),more:hall('Hangar')})],[inHull('Second deck and hangar deck',11.87,'p11',{to:N(-.4),more:hall('Hangar deck')})],[inHull('Third deck',9.75,'p12',{to:N(.1)})],[inHull('First platform',7.27,'p14',{from:N(205),to:N(1)})],[inHull('Second platform',3.95,'p15',{from:N(204),to:N(3)})],[inHull('Hold',1,'p16',{from:N(200),to:N(3)})]]
for(const [q] of ship.levels.slice(4))q.rooms=q.rooms.filter(r=>r[4]>r[3])

/* ---- the last sheet: aircraft, guns, the electric drive, propeller and rudder, each at its own scale ---- */
ship.details=({ship:s})=>{
  const big=(k,x,y,...inner)=>`<g transform="translate(${round(x)} ${round(y)}) scale(${k})">${inner.flat(9).join('')}</g>`,{twin,quad}=s.gunTypes
  return sheet([0,30,2500,1760],s.name,[
    ['hellcat','avenger'].map((k,i)=>[big(5.6,700+i*1150,300,[line([[-13,0],[3.4,0]],{w:.2}),part('plane',planeSide(k,0,0,1,.18)),man(2.4,0),i?'':ruler(-9,-.5,5,1,.12,1.6)]),big(3.5,480+i*1210,720,[part('plane',planeAbove(k,0,0,90,false,.2))]),big(3.5,960+i*1210,720,[part('plane',planeAbove(k,0,0,90,true,.2))])]),
    big(6.5,330,1240,[part('second',gunSide(0,0,1,twin,s.turrets.twin)),man(-4,0),ruler(-2.4,-.4,5,1,.16,2)]),
    big(8,960,1240,[part('second',gunSide(0,0,1,s.gunTypes.single,s.turrets.single),bar([.4,1.51],[1,1.51],.36,GUN,{w:.2}),ring(-.9,1.5,.42,{f:PALE,w:.2}),ring(-.9,1.5,.28,{f:'#c9a24b',w:.15}),box(-1.75,1.32,-1.1,1.7,GUN,{w:.2}),bar([-1.5,1.95],[.5,1.95],.16,PALE,{w:.15})),man(-2.6,0)]),
    big(10,1640,1240,[part('medium',box(-.9,0,.9,.35,DIM,{w:.2}),area([[-.7,.35],[.7,.35],[.45,1.1],[-.45,1.1]],PALE,{w:.2}),both(k=>[box(-.95,1.05+k*.14,.1,1.32+k*.14,'#c3cace',{w:.18}),bar([.1,1.2+k*.14],[2.1,1.6+k*.14],.09,GUN,{w:.14}),bar([.1,1.2+k*.14],[.7,1.32+k*.14],.17,DIM,{w:.12}),box(-.6,1.32+k*.14,-.35,1.75+k*.14,'#c9a24b',{w:.12})]),box(.15,.6,.25,1.9,'#a9b4bc',{w:.2})),man(-1.9,0),ruler(-1.2,-.3,3,1,.12,1.6)]),
    big(2.6,2160,1240,[part('rudder',area(s.rudders[0].side.map(([a,b])=>[a-10,b]),DIM,{w:.3}),line([[.6,7],[.6,9]],{w:4,c:BOOT})),part('propeller',screw(9.6,2.4,2.25,3)),man(-8,0)]),
    `<g transform="translate(120 1600)">${big(1.18,0,0,electricDrive(rooms.p16,s.screws))}</g>`])
}
const drawing=steelDraw(ship),raw=drawing.hull,{draw,kit}=drawing
/** The figures of the check: the displacement without the blister, as the source gives it, the breadth with it. */
export const hull={...raw,check(){
  const got=raw.check();let more=0
  for(let x=N(173);x<N(41);x++)for(let z=1.4;z<9.45;z+=.2)more+=Math.max(0,swell(x,z)-raw.half(x,z))*.2
  return {...got,blister:more*1.025,beam:got.beam/2+17.95}
}}
export {draw,kit}
