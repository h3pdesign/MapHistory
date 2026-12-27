// The hull and the rooms of the Saratoga in metres, measured on her Booklet of General Plans of 1945 (archive.org, cv3bogp1945v2, 1:192): inboard
// profile, eight decks, flight deck, the platforms of island and funnel and seven cross-sections. n is the frame, four feet apart, counted from the
// forward perpendicular. x starts at the after end of the main deck, the flight deck reaches 6 m further aft. All above the main deck is traced in profile.js.
import {area,box,line,many,part,ring,sheet,span,words} from '../../resolution/pen.js'
import {n as round} from '../../resolution/pen.js'
import {lineAt} from '../bismarck/plan.js'
import {steelDraw} from '../steel/draw.js'
import {gunSide,screw} from '../steel/fit.js'
import {furnish} from '../steel/liner.js'
import {BOOT,DIM,GUN,OIL,PALE,bar,man,ruler} from '../steel/parts.js'
import {planeAbove,planeFront,planeSide} from '../yorktown/planes.js'
import {profile} from './profile.js'
import {rooms} from './rooms.js'

const N=n=>260.84-1.2192*n,both=f=>[1,-1].map(f),L=270.25,base=8.446,ISLAND=-12.3,thin={w:.3},at=list=>list.map(([n,y])=>[N(n),y])
/** The after end below the deck and the stem, from the inboard profile. */
const stern=[[0,19.83],[1.47,15.8],[1.68,14.35],[1.74,8.23],[10.65,7.08],[10.7,2.8],[16.4,2.8],[17.15,2.1],[19.4,0]],stem=[[260.9,0],[261.2,.9],[261.1,2.6],[260.87,5.5],[260.87,10.5],[261.4,12.6],[262.5,14.1],[264.15,15.2],[265.8,16.1],[267.5,17.05],[269,18.05],[270.15,19.45],[270.25,19.83]]
/** The lines of the hull: height above the keel, then half breadths by frame, at port, where no blister lies. */
const lines=[
  [.05,[[197,.1],[176,.7],[148,1],[130,7],[118,11],[109,12],[98,11.4],[82,7],[65,1.8],[38,.7],[8,1],[1,.2]]],
  [.4,[[197.5,.15],[176,.95],[148,4.8],[130,11.4],[118,14],[109,14.7],[98,14.3],[82,10.8],[65,5.5],[38,2.1],[8,1.55],[1,.4]]],
  [.95,[[198,.2],[176,1.3],[162,3.8],[148,7.9],[130,13.2],[118,15],[109,15.35],[98,15.1],[82,12.8],[65,8.75],[50,5.6],[38,3.4],[20,2.1],[8,2.12],[1,.7]]],
  [2.4,[[198.5,.3],[190,.9],[176,2.7],[162,7],[148,11.25],[130,14.9],[118,15.8],[109,16],[98,15.9],[82,14.3],[65,11.2],[50,7.5],[41,5.7],[38,5.15],[25,3.6],[14,2.75],[8,2.45],[3,1.1],[.6,.4]]],
  [3.95,[[204.9,.4],[204,.78],[198,1.2],[190,2.3],[183,3.4],[176,4.45],[162,9.1],[148,12.75],[130,15.4],[118,15.95],[109,16.05],[98,16],[82,14.7],[65,12.15],[55,9.2],[45,7.1],[38,5.98],[25,4.1],[14,2.7],[8,2.1],[3,.9],[.3,.2]]],
  [5.9,[[205,1.2],[204,1.56],[198,2.3],[190,3.7],[183,5.1],[176,6.5],[162,10.4],[148,13.58],[130,15.6],[118,16],[109,16.02],[98,16],[82,14.85],[65,12.55],[55,9.9],[45,7.6],[38,6.45],[25,4.1],[14,2.35],[8,1.54],[3,.6],[.1,.1]]],
  [7.27,[[211.5,.3],[209,1],[204,2.02],[198,3.1],[190,4.8],[183,6.3],[176,7.6],[162,11],[148,13.8],[130,15.6],[118,15.95],[109,15.95],[98,15.95],[82,14.9],[65,12.7],[55,10.1],[45,7.8],[38,6.6],[25,4.15],[14,2.3],[8,1.27],[3,.5],[.1,.1]]],
  [9.75,[[211.8,.4],[210,.9],[205,1.95],[200,3.2],[195,4.75],[190,6.3],[183,8.1],[176,9.2],[173,9.95],[160,12],[148,14.4],[130,15.6],[118,15.8],[109,15.8],[98,15.75],[82,14.9],[65,12.95],[55,10.35],[47,8.6],[41,7.45],[38,6.9],[33,5.75],[25,4.5],[20,3.6],[14,2.6],[8,1.25],[3,.5],[.1,.1]]],
  [11.87,[[212,.8],[209,1.8],[204,3.7],[200,5],[195,6.6],[187,8.9],[176,10.3],[170,11.6],[160,13],[148,14.26],[130,15.6],[118,15.85],[109,15.85],[98,15.8],[82,15],[65,12.8],[55,10.8],[47,9],[38,7.3],[30,5.9],[24,4.7],[18,3.3],[12,2.1],[8,1.35],[4,.75],[0,.2],[-.4,.05]]],
  [14.81,[[212.4,1],[211,2.4],[208,4.1],[204,5.65],[199,7.7],[191,9.6],[184,10.8],[176,12],[166,13.4],[158,14.2],[148,14.85],[130,15.8],[118,15.95],[109,15.95],[98,15.9],[82,15.1],[65,13.5],[55,11.7],[47,10.6],[38,9.02],[30,7.4],[24,6],[18,4.9],[12,3.8],[8,2.6],[4,1.8],[0,.7],[-2.2,.1]]],
  [17.35,[[212.7,1.2],[212,2.8],[210,4.85],[205,7.6],[200,9.4],[195,10.7],[190,11.6],[183,12.9],[177,13.8],[170,14.5],[160,15.1],[148,15.6],[130,15.95],[118,16.05],[109,16.07],[98,16.05],[82,15.45],[65,14.4],[55,13.1],[47,12],[41,11.2],[38,10.98],[33,10.1],[27,9],[20,7.8],[14,6.7],[8,5.3],[3,4.1],[0,3.1],[-3,1.9],[-5.6,.2]]],
  [19.83,[[213.6,.8],[213,3],[211,6.5],[208,9],[204,10.6],[200,11.8],[195,12.7],[190,13.5],[183,14.5],[176,15.1],[165,15.6],[148,16.05],[109,16.13],[90,16.1],[76,15.7],[65,15.13],[55,14.3],[47,13.6],[38,12.8],[30,11.7],[20,10.1],[14,9],[8,7.65],[3,6.2],[0,5.1],[-4,3.3],[-6.8,1.4],[-7.7,.1]]]]
const keelAt=x=>x<10.68?lineAt([...stern].slice(0,5).sort((a,b)=>a[0]-b[0]),x):x<19.4?lineAt(stern.slice(5),x):x<260.9?0:lineAt(stem.slice(2),x)
const stations=[213.6,213,211.5,210,208,205.2,205.1,204,200,195,190,183,176,170,162,155,148,139,130,118,109,98,90,82,74,65,55,47,38,30,24,18,12,8,4,1,-.6,-2.4,-5,-6.8]
/** From the lines to a section at each station; ahead of the first and behind the last frame of a line the hull does not reach its height. */
const cuts=[[0,[[15.8,.05],[19.83,.1]]],...stations.map(n=>{const x=N(n),low=keelAt(x),list=lines.filter(([z,l])=>z>low+.12&&n<=l[0][0]&&n>=l.at(-1)[0]).map(([z,l])=>[z,lineAt([...l].reverse(),n)]);return [x,[[low,Math.max(.05,(list[0]?.[1]||.1)*(low<.01?.8:.4))],...list]]}),[L,[[19.6,.03],[19.83,.05]]]]
const deckEdge=[[0,.1],...at(lines.at(-1)[1]),[L,.05]].filter((p,i,a)=>!i||p[0]>a[i-1][0])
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
const fill={officers:'cabin',captain:'cabin',admiral:'cabin',crew:'bunk',mess:'dining',pilots:'dining',galley:'galley',stores:'shelves',cold:'shelves',uptake:'uptake',shops:'bench',torpedoes:'fish',bombs:'bombs',gas:'gas',oil:'oil',water:'water',void:'void',boiler:'boiler',turbine:'turbo',motor:'drive',generator:'generator',magazine:'magazine',chain:'chain',windlass:'winch',steering:'steering',catapult:'winch',radio:'radio',control:'plot',command:'plot',bridge:'plot',conning:'plot',switches:'plot',hangar:'planes',offices:'office',hospital:'cabin'}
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
const inRoom={cabin:furnish.cabin,bunk:furnish.bunk,dining:furnish.dining,galley:furnish.galley,shelves:furnish.shelves,uptake:furnish.uptake,winch:furnish.winch,
  bench:(a,b,z)=>span(a+.5,b-1.6,2.6).map(q=>[box(q,z+.8,q+1.6,z+.92,'#b98d5d',thin),many([[[q+.2,z],[q+.2,z+.8]],[[q+1.4,z],[q+1.4,z+.8]]],{w:.4}),ring(q+.9,z+1.15,.2,{f:PALE,w:.25})]),
  bombs:(a,b,z,z2)=>span(a+.6,b-.5,.95).map((q,i)=>area([[-.22,0],[.22,0],[.24,.9],[.1,1.3],[-.1,1.3],[-.24,.9]].map(([u,v])=>[q+u,z+.05+Math.min(1,(z2-z)/1.7)*v*(i%3?1:1.15)]),i%3?'#7a8d5f':'#5d6b52',thin)),
  fish:(a,b,z)=>[.3,1.15].map(k=>span(a+.2,b-4.4,4.9).map(q=>[box(q,z+k,q+3.6,z+k+.57,'#8d959a',thin),area([[q+3.6,z+k],[q+4.2,z+k+.14],[q+4.2,z+k+.43],[q+3.6,z+k+.57]],'#c9a24b',thin)])),
  gas:(a,b,z,z2)=>b-a<1?'':[box(a+.3,z+.25,b-.3,z2-.25,'#e7bf9f',{w:.5}),many(span(a+1.4,b-1,1.6).map(q=>[[q,z+.25],[q,z2-.25]]),{w:.2})],
  // The turbine stands forward of its generator, the condenser hangs below it.
  turbo:(a,b,z)=>[box(a+1,z+.4,b-1,z+1.2,DIM,thin),box(b-7.4,z+1.2,b-2.6,z+3.4,'#cfe0e6',{w:.5}),area([[b-7.2,z+4.2],[b-5.6,z+6.1],[b-3.6,z+5.8],[b-2.2,z+4.7],[b-2.2,z+3.9],[b-7.2,z+3.4]],PALE,{w:.6}),many(span(b-6.8,b-2.8,.5).map(q=>[[q,z+3.9],[q,z+5.2]]),{w:.2}),box(a+2.6,z+2.2,b-8.2,z+6,'#b9c9a8',{w:.6}),many(span(a+3,b-8.6,.45).map(q=>[[q,z+2.4],[q,z+5.8]]),{w:.2}),box(a+1.5,z+3.3,a+2.6,z+4.9,PALE,thin),bar([b-8.2,z+4.2],[b-7.2,z+4.2],.5,DIM),man(a+.9,z)],
  // Two motors stand one behind the other on each shaft.
  drive:(a,b,z)=>[.06,.53].map(k=>{const x=a+(b-a)*k,w=(b-a)*.36;return [box(x,z+.1,x+w,z+1,DIM,thin),box(x+w*.12,z+.4,x+w*.88,z+5,'#b9c9a8',{w:.6}),many(span(x+w*.2,x+w*.8,.35).map(q=>[[q,z+.6],[q,z+4.8]]),{w:.2}),box(x-.2,z+2.2,x+w*.12,z+3.2,PALE,thin),box(x+w*.88,z+2.2,x+w+.2,z+3.2,PALE,thin)]}).concat(bar([a,z+2.7],[b,z+2.7],.45,DIM),man(b-.7,z)),
  planes:(a,b,z)=>b-a>20?span(a+.8,b-13,12.6).map((q,i)=>part('plane',planeSide(i%3?'hellcat':'avenger',q+(i%3?10.8:12.2),z,1,.3))):''}
const inBreadth={planes:(y,y2,z)=>{const k=Math.max(1,Math.floor((y2-y)/6)),w=(y2-y)/k;return part('plane',span(0,k-1,1).map(i=>planeFront(i%3===1?'avenger':'hellcat',y+(i+.5)*w,z)))},
  turbo:(y,y2,z)=>{const m=(y+y2)/2;return [box(m-3.4,z+.4,m+3.4,z+3,'#cfe0e6',{w:.5}),ring(m,z+4.4,1.95,{f:'#b9c9a8',w:.7}),ring(m,z+4.4,1.25,{f:PALE,w:.5}),span(0,11,1).map(q=>line([[m+1.25*Math.cos(q*Math.PI/6),z+4.4+1.25*Math.sin(q*Math.PI/6)],[m+1.95*Math.cos(q*Math.PI/6),z+4.4+1.95*Math.sin(q*Math.PI/6)]],{w:.3})),man(m+3.6,z)]},
  drive:(y,y2,z)=>{const m=(y+y2)/2,r=Math.min(2.29,(y2-y)*.42);return [box(m-r,z+.05,m+r,z+.7,DIM,thin),ring(m,z+2.7,r,{f:'#b9c9a8',w:.7}),ring(m,z+2.7,r*.72,{f:PALE,w:.5}),span(0,11,1).map(q=>line([[m+r*.72*Math.cos(q*Math.PI/6),z+2.7+r*.72*Math.sin(q*Math.PI/6)],[m+r*Math.cos(q*Math.PI/6),z+2.7+r*Math.sin(q*Math.PI/6)]],{w:.3})),ring(m,z+2.7,.28,{f:DIM,w:.4})]}}

/* ---- guns, as they stand on the platforms: the model counts from bow and waterline ---- */
const gun=(type,n,y,z,dir)=>[F(n),y,z-base,dir,type],row=(type,list,z)=>list.map(([n,y,dir])=>gun(type,n,y,z,dir)),off=y=>y>0?90:-90
const quads=[[185.3,14.4,180],[176,14.6,180],[40.4,15.2,0],[16.9,13.4,0],[9.2,12.5,0],[185.3,-14.9,180],[176,-15.7,180],[36,-14.8,0],[17.2,-14.7,0],[9.4,-13.4,0]],midships=[151.5,143.5,130,114.5,108,94,87.5].map(n=>[n,17,90]).concat([[152,-16.7,-90],[147,-16.7,-90]])
const guns=[gun('twin',131.5,-12,22.6,180),gun('twin',122.7,-12,25.8,180),gun('twin',64.3,-12,25.8,0),gun('twin',56.3,-12,22.6,0),...row('single',[[171,14.8,90],[164.2,15,90],[51.6,15.4,90],[45.6,15.2,90],[171,-15.9,-90],[164.2,-15.9,-90],[44.7,-15.3,-90],[38.7,-14.9,-90]],19.9),
  ...row('quad',quads,19.9),...row('quad',midships,17.4),...row('quad',[112.9,105.1,97.6].map(n=>[n,-17.7,-90]),19.9),gun('quad',86.6,ISLAND,25.8,0),...row('pair',[[76,17.7,90],[68.2,17.7,90]],19.9),
  ...row('twenty',[[206.6,14.3],[202.7,14.3],[200.6,14.3],[198.4,14.3],[209.3,13.7],...[214,211.5,209,206.5,203.6,201.2,198.8].map(n=>[n,-15])].map(([n,y])=>[n,y,off(y)]),19.9)]
const model={L,B:32.26,deck:[[0,19.83-base]],sheer:[[0,0],[1,0]],lines:deckEdge.map(([x,y])=>[1-x/L,y,y]).reverse(),guns}

/** The skins inside the hull: the innermost runs beside the boilers and the magazines, three more divide the four metres outside it. */
const skin=[[173,5.35],[161,5.5],[160.9,8.4],[153,9.6],[141,9.8],[133,11.1],[118,11.15],[83,11.1],[75,10.5],[74.9,8.6],[67,7.1],[60,5.8],[55,5.2],[48,4.5],[41,4.2]],shellAt=n=>lineAt([...lines[5][1]].reverse(),n)
const wall=k=>({at:5.9,lean:0,to:9.7,list:at(skin.map(([n,y])=>[n,y+Math.max(.4,shellAt(n)-y)*k]))})
const place5=[['A',75,0],['B',133,75],['C',161,133],['D',205,161]]
export const ship={model,profile:(kit,o)=>o.banks===undefined?profile(kit):[],name:'USS Saratoga',water:9.45,base,height:62,tall:58,at:N(112),gunTypes:{twin:[4.72,4.4,3.1,2,3.1,.1],single:[2.4,2.6,2.9,1,4.4,.13],quad:[2.6,2.8,1.7,4,2,.05],pair:[2.2,1.8,1.7,2,2,.05],twenty:[1,.7,1.8,1,1.6,.035]},ids:{twin:'second',single:'second',quad:'medium',pair:'medium',twenty:'light'},
  fills:{bunk:'#efe9d6',dining:'#f3ead0',galley:'#f0d9c4',shelves:'#e9e2cd',uptake:'#ecd9cf',winch:'#dfe3e4',bench:'#e6dfcf',bombs:'#dbe0c8',fish:'#dfe6e8',gas:'#f3dccb',water:'#dbe9ee',planes:'#f3efdf',wood:'#7e8b92',chain:'#e2ddd3',steering:'#d5dde0',plot:'#cfd8dc',turbo:'#e6ecee',drive:'#e9eddf'},
  turrets:{twin:[[[0,[[2.2,1.35],[1.5,2.05],[-1.9,2.05],[-2.4,1.5]]],[1.6,[[2.15,1.35],[1.4,2.05],[-1.9,2.05],[-2.4,1.5]]],[3,[[1.1,1.3],[.8,1.75],[-1.8,1.75],[-2.2,1.3]]],[3.1,[[.9,1.1],[.6,1.5],[-1.7,1.5],[-2,1.1]]]],null,.93],single:[[[0,[[1,.6],[.6,1],[-.6,1],[-1,.6]]],[.35,[[1,.6],[.6,1],[-.6,1],[-1,.6]]],[.36,[[.55,.4],[.4,.55],[-.6,.55],[-.8,.4]]],[1.3,[[.45,.35],[.3,.6],[-.9,.6],[-1.2,.35]]],[1.95,[[.35,.25],[.2,.5],[-1.1,.5],[-1.5,.25]]]]]},
  colours:{hull:'#8f9ca6',house:'#a9b4bc',deck:'#7e8b92'},wood:false,bottom:'#8b4a3f',ownStaffs:true,furnish:inRoom,across:inBreadth,abreast:1,namesOnLong:true,
  stern,stem,cuts,asPlanned:true,tank:[N(173),N(20),.95],holds,topHolds,bulkheadTop:17.3,
  platforms:[['decks',[[1.6,14.81],[262.9,14.81]]],['decks',[[1.7,11.87],[261.2,11.87]]],['hangarDeck',[[N(173),13.4],[N(79.6),13.4]],1.2],['decks',[[1.5,17.35],[267.9,17.35]]],['decks',[[N(173),7.27],[N(4),7.27]]],['decks',[[N(173),3.95],[N(133),3.95]]],['decks',[[N(75),3.95],[N(5),3.95]]]],
  bulkheads:[[205,17.3],[200,17.3],[190,17.3],[183,17.3],[173,13.3],[161,13.3],[153,13.3],[145,9.7],[140,9.7],...[133,125,118,111,104,97,90,83,75].map(n=>[n,9.7]),[67,17.3],[61,11.8],[55,14.8],[49,17.3],[41,17.3],[33,14.8],[25,17.3],[20,14.8],[14,17.3],[5,17.3]].map(([n,z])=>[N(n),z]),
  sections:place5.map(([k,a,b])=>[N(a),N(b),k]).reverse(),place:x=>`Frame ${Math.round((260.84-x)/1.2192)}`,where:x=>{const n=Math.round((260.84-x)/1.2192);return [`Frame ${n}`,`Spant ${n}`]},
  walls:[0,.18,.42,.66].map(wall),wallFill:['void','oil','oil','oil'],torpedoWall:0,
  plates:[['belt',N(173),N(41),6.9,9.75,178,0,0,'',127]],deckPlates:[['armourDeck',N(173),N(41),9.75,51],['aftDeck',N(205),N(173),8.3,51]],thick:{},boxes:[['conning',N(72.5),N(69.8),28.7,31.3,51]],
  shafts:[[[17,3.68],[N(161),3.7]]],screws:[{x:17,y:3.6,z:3.68,r:2.25,blades:3,shaft:33,rise:.02},{x:41.1,y:8.9,z:3.75,r:2.25,blades:3,shaft:28,rise:0}],
  // In the side view the sponsons, windows and gangways lie before the hull, so all is drawn on top of it.
  onSide:kit=>[outside(),...profile(kit)],
  rudders:[{x:3.95,x2:15.5,y:0,z:.24,z2:7.4,side:[[3.95,7.4],[10.6,6.9],[10.6,2.65],[15.5,2.65],[15.2,.24],[4.4,.24]]}],keels:[N(140),N(70),1.6],
  aerials:false,rails:[],ports:{rows:[],r:.2},anchor:[],man:-2.6,capstans:[],hatches:[],
  tones:{hangar:'#e9e4d2',elevator:'#cfc7ad',gas:'#e7bf9f',bombs:'#c3cbaa',torpedoes:'#c9d3d6',cold:'#d7e6ea',water:'#cfe0e6',uptake:'#e9d6cc',fans:'#dfe8ea',turbine:'#a9bcc6',motor:'#b9c9a8',generator:'#cfd9bf',steering:'#cfd8dc',shaft:'#e6e3da',switches:'#dbe2cf',control:'#cfd8dc',command:'#cfd8dc',bridge:'#cfd8dc',conning:'#b9c1c6',passage:'#eceeec',shops:'#e2dccb',galley:'#f0d9c4',mess:'#f3ead0',guns:'#d9d9bf',conveyor:'#d9d9bf',pilots:'#e3d3ad',admiral:'#ecd3b4',captain:'#ecd3b4',officers:'#efe3c3',crew:'#ece5cf',hospital:'#f2dcd8',stores:'#e4ddc8',offices:'#e8e2d6',sanitary:'#dfe8ea',service:'#dfe8ea',photo:'#d6cfe0',cells:'#d8d3cc',pumps:'#d3dce0',catapult:'#cfd4d6',windlass:'#cfd4d6',floats:'#e9dcb8',chain:'#d5d0c6',void:'#f8f6ef'}}
const outside=()=>[part('blister',area([[35.35,11.9],[35.35,8.6],[52.1,5.5],[68,3.4],[83.9,1.7],[99.8,.6],[184,.6],[199.9,2],[211,4.6],[218.3,6.2],[218.3,12.1],[202.4,14.3],[40.2,14.3]],'#fff',{w:.7,o:.1})),
  part('propeller',ship.screws.map(({x,z,r,shaft})=>[bar([x,z],[x+shaft,z+.25],.62,DIM),line([[x+3,z],[x+4,z+3.6]],{w:3,c:DIM}),area([[x-1.7,z],[x-.6,z+.6],[x+.9,z+.55],[x+.9,z-.55],[x-.6,z-.6]],'#c9a24b',{w:.4}),both(s=>area([[x-.4,z+s*.4],[x-.6,z+s*r],[x+.2,z+s*r*.92],[x+.6,z+s*.4]],'#c9a24b',{w:.4}))]))]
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
  const big=(k,x,y,...inner)=>`<g transform="translate(${round(x)} ${round(y)}) scale(${k})">${inner.flat(9).join('')}</g>`,{twin,quad}=s.gunTypes,of=id=>rooms.p16.filter(r=>r[0]===id)
  const at2=([,a,b,y,y2])=>[N(a),y,N(b),y2],mid=([,a,b,y,y2])=>[(N(a)+N(b))/2,(y+y2)/2],hub=[N(136.5),0]
  const drive=[part('boiler',of('boiler').map(r=>[box(...at2(r),'#efe3dc',{w:.25}),ring(...mid(r),1.7,{f:PALE,w:.2})]),of('boiler').map(r=>{const [x,y]=mid(r),t=of('turbine').map(mid).sort((a,b)=>Math.abs(a[0]-x)-Math.abs(b[0]-x))[0];return line([[x,y-Math.sign(y)*1.7],[x,Math.sign(y)*4.6],[t[0]+3,Math.sign(y)*4.6],[t[0]+3,Math.sign(y)*1.6]],{w:.5,c:'#b86a5a'})})),
    part('turbine',of('turbine').map(r=>{const [x,,x2]=at2(r);return [box(...at2(r),'none',{w:.25}),box(x2-7,-1.5,x2-2.2,1.5,PALE,{w:.4}),box(x+2.6,-1.9,x2-8,1.9,'#a9bcc6',{w:.4})]})),
    part('switches',box(N(139.9),-4.4,N(133.2),4.8,'#dbe2cf',{w:.4}),of('turbine').map((r,i)=>line([[mid(r)[0]-3,(i-1.5)*.7],[hub[0],(i-1.5)*.7]],{w:.45,c:'#c9a24b'}))),
    part('motor',of('motor').map(r=>{const [x,y,x2,y2]=at2(r),m=(y+y2)/2,p=s.screws.find(q=>Math.sign(m)&&Math.abs(q.y-Math.abs(m))<3);return [box(x,y,x2,y2,'none',{w:.25}),[.08,.55].map(k=>box(x+(x2-x)*k,m-1.7,x+(x2-x)*(k+.34),m+1.7,'#b9c9a8',{w:.4})),line(Math.abs(m)>5?[[N(139.9),Math.sign(m)*3.6],[x2-2,Math.sign(m)*3.6],[x2-2,m]]:[[N(139.9),Math.sign(m)*1.2],[x2+1.5,Math.sign(m)*1.2],[x2+1.5,m],[x2-2,m]],{w:.45,c:'#c9a24b'}),line([[x,m],[p.x,Math.sign(m)*p.y]],{w:1,c:DIM}),area([[p.x-1.1,Math.sign(m)*p.y-2.2],[p.x+.2,Math.sign(m)*p.y-2.2],[p.x+.9,Math.sign(m)*p.y],[p.x+.2,Math.sign(m)*p.y+2.2],[p.x-1.1,Math.sign(m)*p.y+2.2],[p.x-.5,Math.sign(m)*p.y]],'#c9a24b',{w:.3})]}))]
  return sheet([0,30,2500,1760],s.name,[
    ['hellcat','avenger'].map((k,i)=>[big(5.6,700+i*1150,300,[line([[-13,0],[3.4,0]],{w:.2}),part('plane',planeSide(k,0,0,1,.18)),man(2.4,0),i?'':ruler(-9,-.5,5,1,.12,1.6)]),big(3.5,480+i*1210,720,[part('plane',planeAbove(k,0,0,90,false,.2))]),big(3.5,960+i*1210,720,[part('plane',planeAbove(k,0,0,90,true,.2))])]),
    big(6.5,330,1240,[part('second',gunSide(0,0,1,twin,s.turrets.twin)),man(-4,0),ruler(-2.4,-.4,5,1,.16,2)]),
    big(8,960,1240,[part('second',gunSide(0,0,1,s.gunTypes.single,s.turrets.single),bar([.4,1.51],[1,1.51],.36,GUN,{w:.2}),ring(-.9,1.5,.42,{f:PALE,w:.2}),ring(-.9,1.5,.28,{f:'#c9a24b',w:.15}),box(-1.75,1.32,-1.1,1.7,GUN,{w:.2}),bar([-1.5,1.95],[.5,1.95],.16,PALE,{w:.15})),man(-2.6,0)]),
    big(10,1640,1240,[part('medium',box(-.9,0,.9,.35,DIM,{w:.2}),area([[-.7,.35],[.7,.35],[.45,1.1],[-.45,1.1]],PALE,{w:.2}),both(k=>[box(-.95,1.05+k*.14,.1,1.32+k*.14,'#c3cace',{w:.18}),bar([.1,1.2+k*.14],[2.1,1.6+k*.14],.09,GUN,{w:.14}),bar([.1,1.2+k*.14],[.7,1.32+k*.14],.17,DIM,{w:.12}),box(-.6,1.32+k*.14,-.35,1.75+k*.14,'#c9a24b',{w:.12})]),box(.15,.6,.25,1.9,'#a9b4bc',{w:.2})),man(-1.9,0),ruler(-1.2,-.3,3,1,.12,1.6)]),
    big(2.6,2160,1240,[part('rudder',area(s.rudders[0].side.map(([a,b])=>[a-10,b]),DIM,{w:.3}),line([[.6,7],[.6,9]],{w:4,c:BOOT})),part('propeller',screw(9.6,2.4,2.25,3)),man(-8,0)]),
    `<g transform="translate(120 1600)">${big(1.18,0,0,drive)}</g>`])
}
const drawing=steelDraw(ship),raw=drawing.hull,{draw,kit}=drawing
/** The figures of the check: the displacement without the blister, as the source gives it, the breadth with it. */
export const hull={...raw,check(){
  const got=raw.check();let more=0
  for(let x=N(173);x<N(41);x++)for(let z=1.4;z<9.45;z+=.2)more+=Math.max(0,swell(x,z)-raw.half(x,z))*.2
  return {...got,blister:more*1.025,beam:got.beam/2+17.95}
}}
export {draw,kit}
