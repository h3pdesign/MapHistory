// The hull and the rooms of the Graf Zeppelin in metres, measured on the drawings of her yard of 1938 (archive.org, yn252bogp1938v2, 1:200): lengthwise
// section, 24 cross-sections, ten decks, island and view from above. n is the frame: they stand a metre apart and are counted forward from the after
// perpendicular. x starts at the stern, 5 m behind it. Port is positive. All that stands on the side is traced in profile.js.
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

const N=n=>n+5,both=f=>[1,-1].map(f),L=262.5,base=8.5,TOP=22.45,thin={w:.3},at=list=>list.map(([n,y])=>[N(n),y])
const stern=[[0,15.15],[.05,13],[.9,10.7],[2.6,8],[3.8,7.2],[7.65,5.96],[13.2,5.46],[16.7,5.2],[19.2,4.88],[21.2,3.95],[22.5,2.95],[23.35,1.57],[23.7,0]],stem=[[253.8,0],[254.6,3.8],[255.7,7.3],[256.4,9.1],[257.3,10.7],[258.3,12.3],[259.5,13.9],[260.8,15.2],[261.5,15.7],[262.2,15.9],[262.4,16.6],[L,18.1]]
/** The cross-sections: frame, then the half breadth at each of these heights, without the bulge. Nothing where the hull does not reach the height. */
const heights=[.25,.5,1,1.5,2,3,4,5,6,7,8.16,9.5,10.86,12.9,15.15,17.6,20.1,22.2],sections=[
  [4.4,[,,,,,,,,1.53,2.92,3.97,4.83,5.49,6.26,6.82,,,]],
  [10,[,,,,,,,,3.35,4.62,5.48,6.18,6.75,7.47,8.24,8.95,9.63,10.12]],
  [18,[,,,,,.31,1.29,3.49,5.14,6.19,7.08,7.75,8.29,8.93,9.6,10.18,10.66,11.1]],
  [30,[.25,.39,.7,1.14,1.65,3.35,4.98,6.39,7.43,8.15,8.78,9.3,9.84,10.35,10.76,11.15,11.47,12.06]],
  [40.6,[.31,.6,1.27,2.08,3.32,5.27,6.77,7.9,8.82,9.52,10.12,10.6,10.99,11.43,11.9,12.14,12.39,12.52]],
  [50.65,[1.27,1.91,3.17,4.27,5.11,7.17,8.55,9.48,10.16,10.75,11.25,11.62,12,12.31,12.61,12.71,12.86,13.18]],
  [62.25,[2.34,3.66,5.7,7.02,7.84,9.16,10.28,11.15,11.81,11.88,12.28,12.53,12.78,13.03,13.26,13.3,13.36,13.37]],
  [81.9,[6.62,7.43,8.7,9.57,10.33,11.3,12.04,12.52,12.93,13.2,13.4,13.45,13.54,13.59,13.92,14.24,14.66,14.74]],
  [91.25,[8.04,8.75,9.87,10.59,11.18,12.22,12.83,13.11,13.28,13.45,13.54,13.6,13.64,13.71,13.94,14.24,14.79,14.81]],
  [99,[8.61,9.37,10.49,11.15,11.63,12.52,13.03,13.32,13.5,13.59,13.64,13.69,13.72,13.79,13.99,14.34,14.76,14.77]],
  [108,[9.26,9.98,10.99,11.66,12.11,12.83,13.23,13.44,13.6,13.71,13.75,13.77,13.81,13.74,13.92,14.35,15.19,15.19]],
  [118.95,[9.06,9.98,11.1,11.66,12.06,12.67,13.08,13.34,13.44,13.47,13.5,13.4,13.43,13.48,13.59,14.02,14.64,14.73]],
  [128,[8.46,9.52,10.94,11.66,12.13,12.84,13.26,13.5,13.62,13.62,13.62,13.63,13.65,13.72,13.85,14.23,14.82,14.78]],
  [138.5,[8.43,9.06,10.47,11.1,11.67,12.35,12.71,13.09,13.33,13.45,13.51,13.53,13.56,13.59,13.73,14.15,14.69,14.7]],
  [150.5,[8.03,8.68,9.59,10.18,10.66,11.52,12.04,12.48,12.78,12.98,13.13,13.21,13.33,13.4,13.6,14.07,14.55,14.6]],
  [162.5,[7.22,7.88,8.54,9.16,9.74,10.49,11.11,11.46,11.83,12.13,12.42,12.61,12.78,12.94,13.19,13.75,14.37,14.38]],
  [173,[5.43,6.1,7.08,7.97,8.45,9.31,9.95,10.45,10.84,11.24,11.64,11.81,11.95,12.27,12.63,13.36,14.11,14.15]],
  [185.35,[3.3,4,4.82,6.04,6.67,7.73,8.44,9.04,9.55,9.95,10.39,10.72,11.09,11.6,12.05,12.82,13.61,13.84]],
  [194.5,[2.35,3.01,4.18,4.95,5.55,6.49,7.21,7.8,8.31,8.71,9.2,9.62,10.02,10.68,11.56,12.18,12.81,13.53]],
  [210,[1.44,1.93,2.66,2.97,3.65,4.44,5,5.49,5.98,6.43,6.93,7.47,8.02,9.17,10.18,10.69,11.2,12.01]],
  [221.3,[1.34,1.67,2.1,2.39,2.62,2.95,3.28,3.65,4.05,4.42,4.85,5.45,6.08,7.26,8.45,9.67,,]],
  [236.35,[1.03,1.28,1.6,1.67,1.69,1.53,1.47,1.53,1.56,1.95,2.31,2.76,3.27,4.47,6.42,7.11,,]],
  [245.5,[.78,1.01,1.31,1.39,1.32,.95,.66,.52,.52,.58,.72,1.07,1.51,2.51,3.83,4.57,,]]]
const keelAt=x=>x<23.7?lineAt(stern,x):x<253.8?0:lineAt(stem,x)
const halfAt=(n,j)=>{const l=sections.filter(s=>s[1][j]!=null).map(s=>[s[0],s[1][j]]);return lineAt([...ends[j]||[],...l,...tip[j]||[]],n)}
/** Stern and bow beyond the first and the last section, from the decks. */
const ends={12:[[-4,.1],[-2,3.2],[1,5]],13:[[-4.8,.1],[-3,3.2],[0,5.2]],14:[[-5,.2],[-4.5,2],[-3,4],[0,5.6]]},tip={12:[[252,.1]],13:[[250,1.3],[253.4,.1]],14:[[250,2.5],[254,1],[255.6,.1]],15:[[250,3.1],[254,1.75],[256.5,.6],[257.4,.1]],10:[[250.8,.1]],8:[[249.8,.1]],5:[[249.1,.1]]}
const topAt=n=>n<9.5?14:n<218?17:15
const stations=[-4.9,-4,-2,0,2,4.4,7,9.48,9.52,14,18,24,30,35,40.6,50.65,62.25,72,81.9,91.25,99,108,118.95,128,138.5,150.5,162.5,173,185.35,194.5,202,210,217.98,218.02,221.3,229,236.35,241,245.5,249,252,255]
const cuts=[[0,[[14.6,.05],[15.15,.2]]],...stations.map(n=>{const low=keelAt(N(n)),list=heights.slice(0,topAt(n)+1).map((z,j)=>[j===17?TOP:z,halfAt(n,j)]).filter(([z,b])=>z>low+.12&&b>.02);return [N(n),[[low,Math.max(.05,list[0][1]*(low<.01?.8:.4))],...list]]}),[L,[[17,.05],[17.6,.08]]]]
const deckEdge=[[0,.2],...stations.map(n=>[N(n),halfAt(n,topAt(n))]),[L,.08]]
/** The bulge on both sides, from its upper edge round to its foot: frame, then half breadth and height. It lies on the shell at both ends. */
const bulge=[[52,[[10.9,8.2],[10.8,7.4],[10.6,6.6],[10.4,5.9],[10,5],[9.6,4.2],[9.2,3.7]]],[62.3,[[12.4,8.5],[12.3,7.6],[12,6.7],[11.6,5.9],[11,5],[10.2,4.2],[9.6,3.7]]],[72.5,[[13,8.7],[13.4,7.7],[13.5,6.8],[13.3,5.9],[12.8,4.8],[11.9,3.6],[10.7,2.9]]],[81.9,[[13.4,9],[14.4,7.7],[14.75,6.5],[14.6,5.2],[13.85,3.85],[12.9,2.7],[11.6,1.75]]],[91.25,[[13.7,10.8],[14.9,8.1],[15.45,6.4],[15.4,5],[14.7,3.5],[13.65,2.3],[12,1.4]]],
  [99,[[13.7,11],[14.95,8.6],[15.75,6.7],[15.7,5.4],[14.95,3.5],[13.85,2.1],[12.1,1.05]]],[119,[[13.4,11.3],[14.65,8.6],[15.7,6.7],[15.8,5.6],[15.3,3.85],[14.05,2.1],[12.5,.8]]],[138.5,[[13.5,11.9],[14.5,9.2],[15.6,6.5],[15.55,5.4],[14.95,4],[13.85,2.7],[12.5,1.35]]],[150.5,[[13.4,11.9],[14.25,9],[14.9,6.9],[14.95,5.6],[14.45,4],[13.4,2.9],[12.2,2.2]]],[162.5,[[12.85,10.4],[13.4,8.5],[13.65,7.2],[13.6,6.1],[13.3,4.6],[12.6,3.9],[11.9,3.5]]],[176,[[11.6,9],[11.8,8.1],[11.8,7.2],[11.7,6.2],[11.1,5.1],[10.4,4.4],[9.9,4]]],[181,[[10.8,8],[10.6,7.3],[10.4,6.6],[10.2,5.9],[9.8,5.1],[9.3,4.5],[9,4.1]]]]
const bulged=x=>{const n=x-5;if(n<52||n>181)return [];return span(0,6,1).map(i=>[0,1].map(k=>lineAt(bulge.map(([m,l])=>[m,l[i][k]]),n)))}
/** The edges of the flight deck, port and starboard. */
const port=at([[-3.6,8.5],[-2.2,8.9],[2,10],[6,10.7],[10,11.3],[15,11.9],[20,12.4],[26,12.9],[35,13.6],[45,14.1],[55,14.5],[62,14.7],[70,14.8],[85,14.9],[160,14.8],[177,14.5],[186,14.1],[202,12.9],[207,11.6],[211,11.9],[219,12.4],[224,12],[227,11.2],[231,10.1],[238.8,9.8],[239.6,9.2]]),starboard=at([[-3.6,7.7],[-2.2,8],[2,8.9],[6,9.5],[10,10],[15,10.6],[20,11],[26,11.5],[35,12.2],[45,12.7],[55,13.1],[66,13.5],[80,14],[95,14.4],[107,14.6],[110,15.7],[112,15.9],[128,15.9],[130,15.1],[156,15.2],[170,15],[184.5,14.4],[186,15.3],[188,15.9],[193,15.2],[198,14.7],[200,13.8],[202,13.5],[203.5,14.2],[205.3,14.9],[207.5,14.3],[211.6,11.7],[219,12.3],[224,12],[228,10.8],[231,10],[238.8,9.8],[239.6,9.2]])
const other=list=>list.map(([x,y])=>[x,-y]).reverse(),flight=[...port,[N(239.6),4.8],[N(239),3.5],[N(239),-3.5],[N(239.6),-4.8],...other(starboard)],reach=(x,s)=>s>0?lineAt(port,x):-lineAt(starboard,x)
/** Stands for guns and searchlights beside the flight deck: frame aft, frame forward, how far out, what stands there; and the crane. */
const stands=[[15,20.3,15,'pair'],[27,33.1,16.2,'pair'],[61.6,66.4,20,'quad'],[80.7,88.2,18.6,'pair'],[116,125.4,18.7,'pair'],[130.2,134.9,19.8,'quad'],[142.4,147,19.8,'quad'],[157.7,161.8,19,'lamp'],[166,171.5,18.1,'pair'],[177.2,181.4,18.5,'lamp'],[187.6,193.1,17.6,'pair'],[204.5,209.3,16.5,'quad'],
  [15,20.3,-13.8,'pair'],[27,33.1,-14.7,'pair'],[61.6,66.4,-18.2,'quad'],[80.7,88.2,-17.7,'pair'],[95.2,98.4,-19.3,'crane'],[130.2,136.5,-18.5,'quad']],LOW=21.35
/** Walkways: frame, distance from the middle. */
const walks=[[[-1.3,10.3],[6,11.9],[15,13.1],[28,14.7],[40,15.4],[60,16.3],[83,16.5],[118,16.7],[160,16.6],[186,16],[204.5,13.8],[204.5,11]],[[-1.2,-9.2],[6,-10.8],[15,-11.8],[28,-13.3],[40,-14.2],[60,-15],[82,-15.6],[95.5,-15.9],[95.5,-13]]]

/* ---- from the lists to the sections ---- */
const fill={officers:'cabin',captain:'cabin',admiral:'cabin',petty:'cabin',crew:'bunk',mess:'dining',galley:'galley',stores:'shelves',cold:'shelves',uptake:'uptake',shops:'bench',torpedoes:'fish',bombs:'bombs',gas:'gas',oil:'oil',water:'water',void:'void',boiler:'boiler',turbine:'turbo',generator:'generator',magazine:'magazine',chain:'chain',windlass:'winch',steering:'steering',radio:'radio',control:'plot',conning:'plot',switches:'plot',hangar:'planes',offices:'office',hospital:'cabin',second:'mount',shaft:'shaft',boats:'boats'}
// Rooms that touch the middle line are cut by it.
const place=(list,z,z2)=>list.map(([id,a,b,y,y2,name])=>[id,N(a),N(b),z,z2,fill[id]||'room',y>0&&y<=.2?0:y,y2,name])
const bulkhead=[[56.5,9.2],[72.5,10.1],[85,10.5],[97.5,10.8],[111,10.8],[132.5,10.6],[144.5,10.1],[156.5,9.6],[168.5,8.6],[176,8.2]],tall=r=>r[0]==='boiler'||r[0]==='turbine'
/** The oil in the sides is drawn with the torpedo bulkhead, not as rooms. */
const inSide=r=>r[1]>=56&&r[2]<=176.2&&Math.min(Math.abs(r[3]),Math.abs(r[4]))>=lineAt(bulkhead,(r[1]+r[2])/2)-1.4&&['oil','water'].includes(r[0])
const deep=k=>rooms[k].filter(r=>!tall(r)&&!inSide(r)),lift=r=>/^(Gear|Motor|Machinery) of the/.test(r[5]),LIFTS=[[30.4,43.5,'After lift'],[98,111,'Middle lift'],[176.6,189.7,'Forward lift']]
const hall=(from,z,z2,name)=>[[from,30.3],[43.6,97.9],[111.1,176.5],[189.8,199]].filter(([a,b])=>b-a>1).map(([a,b])=>['hangar',N(a),N(b),z,z2,'planes',a>189?-3.6:-7.3,a>189?5.6:8.3,name])
const holds=[...place(rooms.p05.filter(tall),1.55,8.05),...place(deep('p05'),1.55,3.42),...place(deep('p06'),3.5,5.9),...place(deep('p07'),5.97,8.05),...place(rooms.p08.filter(r=>!lift(r)),6,8.05),...rooms.p09.flatMap(r=>place([r],8.25,Math.abs(r[3]+r[4])<13&&r[1]>43&&r[2]<199?11.25:10.78)),...place(rooms.p10,10.86,12.82),...place(rooms.p11,12.9,15.07),...place(rooms.p12,15.15,17.5),...place(rooms.p13,17.6,20),...place(rooms.p14,20.1,22.4),
  ...hall(30.3,11.35,16.85,'Lower hangar'),...hall(17.4,17,22.4,'Upper hangar'),...LIFTS.map(([a,b,name])=>['elevator',N(a),N(b),11.35,22.4,'lift',-6.7,7.4,name])]
const F=n=>1-N(n)/L,steps=[...new Set([...port,...starboard].map(p=>p[0]))].sort((a,b)=>a-b)
// The flight deck is laid in short pieces, so that every cross-section has its true breadth.
const pieces=steps.slice(0,-1).flatMap((x,i)=>{const e=steps[i+1],k=Math.max(1,Math.ceil((e-x)/6)),q=(e-x)/k;return e-x<.1?[]:span(0,k-1,1).map(j=>{const m=x+(j+.5)*q;return ['flight',x+j*q,x+(j+1)*q,TOP,22.7,'steel',reach(m,-1),reach(m,1)]})})
const island=[[126,185,-15.2,22.7,25.4],[130,138,-15,25.45,28],[156.2,184,-14.6,25.45,28]].map(([a,b,y,z,z2])=>['house',N(a),N(b),z,z2,'island',y,-8.9,''])
const topHolds=[...pieces,...island,...place(rooms.p15,22.75,25.4),...place([['funnel',139.7,154.3,-13.3,-9,'']],22.75,25.4),...place([['funnel',141,152.2,-12.5,-9.4,'']],25.4,35.4),...place(rooms.p16,25.5,28)]
const inRoom={cabin:furnish.cabin,bunk:furnish.bunk,dining:furnish.dining,galley:furnish.galley,shelves:furnish.shelves,uptake:furnish.uptake,winch:furnish.winch,
  bench:(a,b,z)=>span(a+.5,b-1.6,2.6).map(q=>[box(q,z+.8,q+1.6,z+.92,'#b98d5d',thin),many([[[q+.2,z],[q+.2,z+.8]],[[q+1.4,z],[q+1.4,z+.8]]],{w:.4})]),
  bombs:(a,b,z,z2)=>span(a+.6,b-.5,.95).map((q,i)=>area([[-.22,0],[.22,0],[.24,.9],[.1,1.3],[-.1,1.3],[-.24,.9]].map(([u,v])=>[q+u,z+.05+Math.min(1,(z2-z)/1.7)*v*(i%3?1:1.15)]),i%3?'#7a8d5f':'#5d6b52',thin)),
  fish:(a,b,z)=>b-a<4.8?'':[.3,1.05].map(k=>span(a+.2,b-5,5.6).map(q=>[box(q,z+k,q+4.4,z+k+.45,'#8d959a',thin),area([[q+4.4,z+k],[q+4.9,z+k+.12],[q+4.9,z+k+.33],[q+4.4,z+k+.45]],'#c9a24b',thin)])),
  gas:(a,b,z,z2)=>b-a<1?'':[box(a+.3,z+.25,b-.3,z2-.25,'#e7bf9f',{w:.5}),many(span(a+1.4,b-1,1.6).map(q=>[[q,z+.25],[q,z2-.25]]),{w:.2})],
  shaft:(a,b,z,z2)=>[bar([a,(z+z2)/2],[b,(z+z2)/2],.45,DIM),span(a+1.5,b-1,4).map(q=>box(q,z+.2,q+1,(z+z2)/2+.4,PALE,thin))],
  lift:(a,b,z,z2)=>[box(a+.1,z2-.7,b-.1,z2-.1,'#cfc7ad',{w:.5}),box(a+.1,z,b-.1,z+.4,'#cfc7ad',{w:.5}),many([[[a+.3,z],[a+.3,z2]],[[b-.3,z],[b-.3,z2]]],{w:.5})],
  // The gear wheel stands behind its turbines: one ahead for high, one for low pressure.
  turbo:(a,b,z)=>[box(a+1,z+.1,b-1,z+.8,DIM,thin),ring((a+b)/2-1.6,z+2.9,1.9,{f:'#b9c9a8',w:.6}),ring((a+b)/2-1.6,z+2.9,.5,{f:PALE,w:.4}),box((a+b)/2+.4,z+1.4,b-1.4,z+4.4,'#a9bcc6',{w:.6}),many(span((a+b)/2+.8,b-1.8,.45).map(q=>[[q,z+1.6],[q,z+4.2]]),{w:.2}),bar([a,z+2.2],[(a+b)/2-3.4,z+2.2],.45,DIM),man(a+1.2,z)],
  planes:(a,b,z)=>[part('hangarDeck',line([[a,z],[b,z]],{w:1.4})),b-a>12?span(a+.6,b-10.6,b-a>30?11.8:10).map((q,i)=>part('plane',planeSide(i%3?'bf109':'stuka',q+(i%3?9:10.9),z,1,.3))):'']}
const inBreadth={planes:(y,y2,z)=>{const k=Math.max(1,Math.floor((y2-y)/5.1)),w=(y2-y)/k;return part('hangarDeck',line([[y,z],[y2,z]],{w:1.4}))+part('plane',span(0,k-1,1).map(i=>planeFront(i%3===1?'stuka':'bf109',y+(i+.5)*w,z)))},
  shaft:(y,y2,z,z2)=>ring((y+y2)/2,(z+z2)/2,.35,{f:DIM,w:.5}),lift:(y,y2,z,z2)=>[box(y+.1,z2-.7,y2-.1,z2-.1,'#cfc7ad',{w:.5}),box(y+.1,z,y2-.1,z+.4,'#cfc7ad',{w:.5}),both(s=>line([[(y+y2)/2+s*(y2-y)*.48,z],[(y+y2)/2+s*(y2-y)*.48,z2]],{w:.6}))],
  boats:(y,y2,z)=>{const m=(y+y2)/2;return part('boats',area([[-1.4,1.7],[-1.2,.5],[0,.1],[1.2,.5],[1.4,1.7]].map(([a,b])=>[m+a,z+b]),'#e6cfa3',{w:.5}))},
  mount:(y,y2,z)=>{const m=(y+y2)/2+Math.sign(y)*1.4;return [box(m-1.3,z,m+1.3,z+.5,DIM,thin),area([[m-1.5,z+.5],[m+1.5,z+.5],[m+1.3,z+2],[m-1.3,z+2]],PALE,{w:.5}),both(s=>ring(m+s*.5,z+1.3,.24,{f:GUN,w:.4}))]},
  turbo:(y,y2,z)=>[-4.4,4.2].map(m=>[box(m-2.6,z+.1,m+2.6,z+.7,DIM,thin),ring(m,z+2.9,1.9,{f:'#b9c9a8',w:.6}),ring(m-1.7,z+4.2,.8,{f:PALE,w:.5}),ring(m+1.8,z+3.6,1.1,{f:'#a9bcc6',w:.5}),ring(m,z+2.9,.3,{f:DIM,w:.4})]).concat(man(0,z))}

/* ---- guns, as they stand on deck and platforms: the model counts from bow and waterline ---- */
const gun=(type,n,y,z,dir)=>[F(n),y,z-base,dir,type]
const guns=[gun('twin',109,-12.4,23.3,180),gun('twin',116,-12.4,24.2,180),gun('twin',122.6,-12.4,25.4,180),gun('twin',188.6,-12.3,23.8,0),gun('twin',196.8,-11.4,22.7,0),gun('twin',205.2,-11.4,22.7,0),
  ...stands.filter(s=>s[3]==='pair'||s[3]==='quad').map(([a,b,y,k])=>gun(k,(a+b)/2,y-Math.sign(y)*2.1,LOW,a>125?0:180)),gun('pair',162.7,-15.9,25.4,0),gun('pair',247.5,-.1,18.8,0)]
const model={L,B:31.6,deck:[[0,17.6-base],[F(218),TOP-base],[F(9.5),15.15-base]],sheer:[[0,.5],[.05,.25],[.12,0],[1,0]],lines:deckEdge.map(([x,y])=>[1-x/L,y,y]).reverse(),guns}

const parts=[['I',-5,30],['II',30,43.5],['III',43.5,56.5],['IV',56.5,72.5],['V',72.5,85],['VI',85,97.5],['VII',97.5,111],['VIII',111,120.5],['IX',120.5,132.5],['X',132.5,144.5],['XI',144.5,156.5],['XII',156.5,168.5],['XIII',168.5,176],['XIV',176,190],['XV',190,202],['XVI',202,218],['XVII',218,228],['XVIII',228,238],['XIX',238,250]]
const slope=[4.2,5.8,0]
export const ship={model,profile:(kit,o)=>o.banks===undefined?profile(kit):[],name:'Graf Zeppelin',water:8.5,base,camber:0,height:56,tall:44,at:N(137),gunTypes:{twin:[4.4,3.6,2.4,2,4.6,.075],pair:[2.2,1.8,1.7,2,2.1,.045],quad:[2,2,1.6,4,1.7,.035]},ids:{twin:'flak',pair:'light',quad:'quads'},
  fills:{island:'#dfe5e7',bunk:'#efe9d6',dining:'#f3ead0',galley:'#f0d9c4',shelves:'#e9e2cd',uptake:'#ecd9cf',winch:'#dfe3e4',bench:'#e6dfcf',bombs:'#dbe0c8',fish:'#dfe6e8',gas:'#f3dccb',water:'#dbe9ee',planes:'#f3efdf',steel:'#7e8b92',chain:'#e2ddd3',steering:'#d5dde0',plot:'#cfd8dc',turbo:'#e6ecee',lift:'#efe9d3',mount:'#dfe3e4',shaft:'#eceae3',boats:'#e9eef0'},
  colours:{hull:'#9aa5aa',house:'#b4bdc1',deck:'#7e8b92'},wood:false,ownStaffs:true,furnish:inRoom,across:inBreadth,abreast:2,namesOnLong:true,stern,stem,cuts,asPlanned:true,tank:[N(30),N(238),1.5],holds,topHolds,bulkheadTop:TOP,
  platforms:[['decks',[[N(9.5),20.1],[N(218),20.1]],.6,[N(17.4),N(199),-7.3,8.3]],['decks',[[N(9.5),17.6],[N(218),17.6]],.6,[N(17.4),N(199),-7.3,8.3]],['decks',[[.5,12.9],[258.4,12.9]],.6,[N(30.3),N(199),-7.3,8.3]],['decks',[[1,10.86],[257.3,10.86]],.6,[N(30.3),N(199),-7.3,8.3]],['armourDeck',[[2.7,8.16],[N(43.5),8.16]],.8],['armourDeck',[[N(202),8.16],[255.8,8.16]],.8],['decks',[[7.6,5.97],[N(72.5),5.97]]],['decks',[[N(111),5.97],[N(120.5),5.97]]],['decks',[[N(168.5),5.97],[254.9,5.97]]],['decks',[[22,3.5],[N(72.5),3.5]]],['decks',[[N(111),3.5],[N(120.5),3.5]]],['decks',[[N(168.5),3.5],[254.4,3.5]]],['decks',[[N(9.5),15.15],[260.5,15.15]],.6,[N(30.3),N(199),-7.3,8.3]]],
  bulkheads:parts.slice(1).map(([,a])=>[N(a),a>=43&&a<=190?8.16:a>210?17.6:12.9]),
  sections:parts.map(([k,a,b])=>[N(a),N(b),k]),place:x=>`Frame ${Math.round(x-5)}`,where:x=>{const n=Math.round(x-5);return [`Frame ${n}`,`Spant ${n}`]},
  walls:[{at:5.9,lean:0,to:5.9,list:at(bulkhead)}],wallFill:['oil'],torpedoWall:0,
  plates:[['belt',N(43.5),N(56.5),5.8,10.86,60,0,0],['belt',N(56.5),N(72.5),5.8,10.86,100,0,0],['belt',N(72.5),N(176),5.8,10.86,80,0,0],['belt',N(176),N(218),5.8,10.86,100,0,0],['casemate',N(56.2),N(72.1),15.15,17.6,30,0,0],['casemate',N(202),N(218),15.15,17.6,30,0,0]],
  deckPlates:[['flight',N(-3),N(239),22.7,20],['armourDeck',N(5),N(43.5),8.16,20],['armourDeck',N(43.5),N(202),8.16,40,slope]],endPlates:[['ends',N(43.5),5.8,10.86,20],['ends',N(218),5.8,10.86,20]],boxes:[['conning',N(169.9),N(183.4),25.5,28,150]],thick:{torpedo:'20'},
  shafts:[[[22.7,1.4],[N(76),2.7]]],screws:[{x:22.7,y:3.55,z:1.4,r:2.2,blades:3,shaft:13,rise:.3},{x:36.5,y:7.6,z:1.4,r:2.2,blades:3,shaft:14,rise:.35}],rudders:[{x:13.3,x2:19.1,y:2,z:1.5,z2:5.6,side:[[13.3,5.6],[19.1,5.1],[18.6,1.5],[14,1.5]]}],
  keels:null,aerials:false,rails:[[.5,N(9)]],ports:{rows:[],r:.2},anchor:[],man:N(5),capstans:[],hatches:[],
  // In the side view recesses, windows and casemates lie before the hull, so all is drawn on top of it.
  onSide:kit=>[outside(),...profile(kit)],inner:()=>bowScrews(),
  tones:{hangar:'#e9e4d2',elevator:'#cfc7ad',gas:'#e7bf9f',bombs:'#c3cbaa',torpedoes:'#c9d3d6',cold:'#d7e6ea',water:'#cfe0e6',uptake:'#e9d6cc',fans:'#dfe8ea',turbine:'#a9bcc6',generator:'#cfd9bf',steering:'#cfd8dc',shaft:'#e6e3da',switches:'#dbe2cf',control:'#cfd8dc',conning:'#b9c1c6',passage:'#eceeec',shops:'#e2dccb',galley:'#f0d9c4',mess:'#f3ead0',admiral:'#ecd3b4',captain:'#ecd3b4',officers:'#efe3c3',petty:'#eadfc6',crew:'#ece5cf',hospital:'#f2dcd8',stores:'#e4ddc8',offices:'#e8e2d6',sanitary:'#dfe8ea',service:'#dfe8ea',photo:'#d6cfe0',cells:'#d8d3cc',pumps:'#d3dce0',windlass:'#cfd4d6',chain:'#d5d0c6',void:'#f8f6ef',second:'#d3d7d8',boats:'#e9dcb8',bowscrew:'#d9c79a'}}
/** Where the bulge stands out from the shell at x: its lowest and highest point. */
const proud=x=>{const l=bulged(x).map(([y,z])=>[z,y]).reverse(),z=l.length?span(l[0][0],l.at(-1)[0],.1).filter(z=>lineAt(l,z)-raw.half(x,z)>.05):[];return z.length?[x,z[0],z.at(-1)]:null}
const outside=()=>{const xs=span(N(52),N(181),2).map(proud).filter(Boolean)
  return [part('blister',area([...xs.map(([x,,z])=>[x,z]),...xs.map(([x,z])=>[x,z]).reverse()],'#fff',{w:.7,o:.1})),
  part('propeller',ship.screws.map(({x,z,r,shaft})=>[bar([x,z],[x+shaft,z+.3],.6,DIM),line([[x+3,z],[x+4.4,z+3.2]],{w:3,c:DIM}),area([[x-2.6,z],[x-1.2,z+.5],[x+1.5,z+.65],[x+3.4,z+.6],[x+3.4,z-.6],[x+1.5,z-.65],[x-1.2,z-.5]],'#c9a24b',{w:.4}),both(s=>area([[x-.4,z+s*.4],[x-.6,z+s*r],[x+.2,z+s*r*.92],[x+.6,z+s*.4]],'#c9a24b',{w:.4}))]))]}
/** The two propellers in the bow that can be let down through the bottom, with motor and shaft. */
const bowScrews=(at=[216.2,230.1])=>part('bowscrew',at.map(n=>{const x=N(n);return [box(x-.12,2.6,x+.12,10.6,DIM,thin),box(x-1.5,5,x-.4,6.8,'#b9c9a8',{w:.4}),box(x-1.1,2.4,x+1.1,3.3,PALE,{w:.4}),box(x-.95,1.7,x+.95,2.4,DIM,thin),span(-.8,.8,.4).map(q=>area([[x+q-.12,1.7],[x+q+.12,1.7],[x+q+.05,.4],[x+q-.05,.4]],'#c9a24b',thin))]}))
ship.beside=x=>{
  const n=x-5,w=bulged(x),out=[]
  if(w.length&&Math.max(...w.map(([y,z])=>y-raw.half(x,z)))>.12){const zs=w.map(p=>p[1]);out.push(part('blister',both(s=>area([...w.map(([y,z])=>[s*Math.max(y,raw.half(x,z)),z]),...[...zs.slice(0,-1),zs.at(-1)+.6].reverse().map(z=>[s*raw.half(x,z),z])],'#e9eef0',{w:1}))))}
  if(n>56&&n<72.2)out.push(part('second',both(s=>box(s*raw.half(x,15.2),15.15,s*15.5,17.6,PALE,{w:.8}))))
  const put=(y,a)=>out.push(part('gallery',box(a,LOW-.15,y,LOW,DIM,{w:.4}),line([[a,LOW-1.6],[y,LOW-.15]],{w:.5}),line([[y,LOW],[y,LOW+1.1]],{w:.4})))
  for(const l of walks){const s=Math.sign(l[0][1]),xs=l.slice(0,-1);if(n>9.5&&n<xs.at(-1)[0])put(s*Math.abs(lineAt(xs,n)),s*raw.half(x,LOW))}
  for(const [m,z,z0] of [[130.2,29.6,26.5],[135.7,31.2,28],[160.4,33.2,28],[165.6,31.4,28]])if(Math.abs(n-m)<2)out.push(part('directors',box(-12.8,z0,-10,z-1,PALE,{w:.5}),ring(-11.4,z,2,{f:PALE,w:.7}),both(s=>box(-11.4+s*2-.3,z-.3,-11.4+s*2+.3,z+.3,DIM,{w:.3}))))
  if(Math.abs(n-158)<1.6)out.push(part('tower',box(-14.2,28,-11,45.2,PALE,{w:.6})))
  for(const [a,b,y] of stands)if(n>a&&n<b)put(y,Math.sign(y)*raw.half(x,LOW))
  return out
}

/* ---- the plan of the flight deck ---- */
const across=x=>[[x,reach(x,-1)],[x,reach(x,1)]],octagon=a=>[[a,3.8],[a+4.05,7.4],[a+10.85,7.4],[a+13,3.8],[a+13,-3.2],[a+10.85,-6.7],[a+4.05,-6.7],[a,-3.2]].map(([n,y])=>[N(n),y])
const rounded=(x,y,x2,y2)=>{const s=Math.sign(y2-y),r=1.4;return [[x,y],[x+.8,y2-s*r],[x+.8+r*.4,y2-s*r*.3],[x+.8+r,y2],[x2-.8-r,y2],[x2-.8-r*.4,y2-s*r*.3],[x2-.8,y2-s*r],[x2,y]]}
const RAIL=[[[98.2,.5],[158,.5],[161,.9],[164.5,3],[168,6.2],[171,7.7],[175,8.2],[190,8.2],[205,7],[219,7]],[[158,.5],[161,0],[164,-1.6],[168,-2.4],[198,-2.4],[202,-3.2],[208,-5.8],[212,-6.9],[219,-7.2]]].map(at)
const deckPlan=()=>[part('flight',area(flight,'#7e8b92',{w:.9}),many([10.2,25.8,44.8,54.3,66.1,97.5,111.4,176.2,189.8].map(n=>across(N(n))),{w:.3,c:'#56636b'}),line(port,{w:1.4,c:DIM}),line(starboard.map(([x,y])=>[x,-y]),{w:1.4,c:DIM}),box(N(-3.6),-7.7,N(-2.2),8.4,'#9aa5aa',{w:.4})),
  part('elevator',[30.45,98.1,176.7].map(a=>[area(octagon(a),'#95a1a7',{w:1}),line(octagon(a).concat([octagon(a)[0]]),{w:.4})])),
  part('wires',[25.8,44.8,54.3,66.1].map(n=>[line(across(N(n)),{w:.9,c:'#e3e7e8'}),both(s=>ring(N(n)+.3,reach(N(n),s)-s*.4,.42,{f:PALE,w:.35}))])),
  part('palisades',[[119,122.9,1.2,7],[119,122.9,-6.4,-.2],[122.8,126.8,7.1,12],[190.6,194.6,1.2,6.8],[190.6,194.6,-6.3,-.2]].map(([a,b,y,y2])=>[box(N(a),y,N(b),y2,'#6c7a82',{w:.5}),many(span(y+.5,y2-.3,.7).map(q=>[[N(a),q],[N(b),q]]),{w:.2})])),
  part('track',RAIL.map(l=>[line(l,{w:4,c:'#56636b'}),line(l,{w:1.2,c:PALE})]),box(N(207.7),6.2,N(211.2),7.9,'#95a1a7',{w:.6}),box(N(195.2),-3.4,N(198.6),-1.6,'#95a1a7',{w:.6})),
  part('catapult',[[6.1,8,4.9],[-6.2,-8.2,-5.1]].map(([y,y2,y3])=>[box(N(216.6),Math.min(y,y2),N(239.6),Math.max(y,y2),'#5e6b73',{w:.6}),line([[N(216.6),(y+y2)/2],[N(239.6),(y+y2)/2]],{w:.8,c:PALE}),box(N(216.6),Math.min(y,y3),N(239.6),Math.max(y,y3),'#8f9ba1',{w:.4}),many(span(217.4,239,.8).map(n=>[[N(n),y],[N(n),y3]]),{w:.2})])),
  part('trolley',[7,-7.3].map(y=>[box(N(239.8),y-1.4,N(243.2),y+1.4,PALE,{w:.5}),line([[N(239.8),y],[N(243.2),y]],{w:.5}),many([[[N(240.4),y-Math.sign(y)*1.4],[N(240.4),Math.sign(y)*.4]],[[N(242.8),y-Math.sign(y)*1.4],[N(242.8),Math.sign(y)*.4]],[[N(240.4),y-Math.sign(y)*1.4],[N(242.8),y-Math.sign(y)*3.8]],[[N(242.8),y-Math.sign(y)*3.8],[N(240.4),Math.sign(y)*.8]]],{w:.6,c:DIM})])),
  part('lights',[[238.3,12],[238.3,-12]].map(([n,y])=>[line([[N(n),y-Math.sign(y)*2],[N(n),y]],{w:1,c:DIM}),ring(N(n),y,.5,{f:PALE,w:.4})]))]
const netting=(a,b,y,y2)=>part('nets',area([[N(a),y],[N(b),y2],[N(b),y2+Math.sign(y)*3.2],[N(a),y+Math.sign(y)*3.2]],'none',{w:.35}),many(span(a,b,1.6).map(n=>{const m=y+(y2-y)*(n-a)/(b-a);return [[N(n),m],[N(n),m+Math.sign(y)*3.2]]}),{w:.2}),many([1,2.1].map(d=>[[N(a),y+Math.sign(y)*d],[N(b),y2+Math.sign(y)*d]]),{w:.2}))
const pale='#b4bfc6',platform=([a,b,y])=>rounded(N(a),Math.sign(y)*11,N(b),y)
ship.flat=()=>[part('blister',both(s=>{const xs=span(N(52),N(181),3);return area([...xs.map(x=>[x,s*Math.max(raw.half(x,6),...bulged(x).map(p=>p[0]))]),...xs.map(x=>[x,s*raw.half(x,6)]).reverse()],'#9aa5aa',{w:.5})})),
  part('second',both(s=>area([[56.2,12],[56.2,15.4],[64,15.4],[64,14.6],[64.1,15.6],[72,15.6],[72,12]].map(([n,y])=>[N(n),s*y]),pale,{w:.5}))),
  part('gallery',walks.map(l=>area([...at(l),[N(l[0][0]),Math.sign(l[0][1])*7]],pale,{w:.5})),stands.map(s=>area(platform(s),pale,{w:.6}))),
  netting(34.8,60.4,14.1,14.8),netting(68.5,80.7,15.1,15.2),netting(89.9,112.9,15.2,15.2),netting(34.8,58.8,-12.7,-13.8),netting(68.6,80.4,-13.9,-14.5),
  deckPlan()]
const parked=[['stuka',N(56),7,0],['stuka',N(56),-7,0],['bf109',N(71),6,0],['bf109',N(71),-6,0],['bf109',N(84),0,0],['stuka',N(138),6.5,0],['bf109',N(150),7,0],['bf109',N(222),7,0]]
const oval=(a,b,y,y2)=>{const r=(y2-y)/2,m=(y+y2)/2;return [...span(-90,90,15).map(t=>[N(b)-r+r*Math.cos(t*Math.PI/180),m+r*Math.sin(t*Math.PI/180)]),...span(90,270,15).map(t=>[N(a)+r+r*Math.cos(t*Math.PI/180),m+r*Math.sin(t*Math.PI/180)])]}
ship.over=()=>{
  const q=(id,list,f='#b4bdc1',o={w:.6})=>part(id,area(at(list),f,o)),c=(id,n,y,r,f=PALE)=>part(id,ring(N(n),y,r,{f,w:.5})),lamp=(n,y,s=0)=>part('searchlights',ring(N(n),y,1.05,{f:DIM,w:.4}),ring(N(n),y,.75,{f:'#f8f4dc',w:.4}))
  return [parked.map(([k,x,y,t])=>part('plane',planeAbove(k,x,y,t))),lamp(159.8,17),lamp(179.4,16.6),
    q('house',[[112.4,-8.9],[126,-8.9],[126,-15.9],[112.4,-15.9]],'#a3adb2',{w:.5}),
    q('house',[[126,-8.9],[185,-8.9],[185,-16.6],[173.6,-16.6],[173,-17.2],[150.8,-17.1],[149.6,-18.6],[146.3,-18.6],[145.4,-15.2],[130,-15.2],[128.2,-15.9],[126,-15.9]]),
    q('platforms',[[136,-12.4],[138.3,-9],[153.4,-9],[153.4,-13.7],[150,-13.8],[150,-16.4],[149.4,-16.9],[145.2,-17.4],[141,-16.4],[138,-13.7]],PALE,{w:.5}),
    part('funnel',area(oval(140.2,153.6,-13.3,-9),'#8f9aa2',{w:.8}),area(oval(140.8,152.5,-12.6,-9.4),BOOT,{w:.6})),
    [130.2,135.7,160.4,165.6].map(n=>c('directors',n,-11.4,2.1)),lamp(138.5,-11),lamp(143.4,-14.9),lamp(157.8,-15.4),
    q('conning',[[169.9,-11.1],[173.7,-11.1],[174.2,-10.5],[183.4,-10.5],[183.4,-14.6],[167.4,-14.6],[167.4,-13.4],[169.9,-13.4]],'#a3adb2'),c('conning',171.8,-11.8,.9),c('conning',171.7,-14,.9),part('finder',box(N(172.7)-.45,-16.3,N(172.7)+.45,-9.7,PALE,{w:.5}),ring(N(172.7),-13,.8,{f:PALE,w:.5})),
    c('tower',156,-12.6,.95),c('tower',158,-12.6,1.7),part('masts',ring(N(183.7),-12.8,.3,{f:DIM,w:.4}),line([[N(183.7),-20],[N(183.7),-9]],{w:.7,c:DIM}),ring(N(155),-12.6,.3,{f:DIM,w:.4}),line([[N(155),-20.5],[N(155),-12.6]],{w:.6,c:DIM})),
    part('derrick',line([[N(126),-13.4],[N(137.6),-13.3]],{w:2.2,c:DIM}),line([[N(126),-13.4],[N(137.6),-13.3]],{w:.8,c:PALE})),
    part('crane',ring(N(97.7),-16.9,1.5,{f:PALE,w:.6}),area([[N(98.6),-15.6],[N(109.6),-16.5],[N(109.6),-17.4],[N(98.6),-18.2]],'#a3adb2',{w:.5}),many(span(99.5,109,1).map(n=>[[N(n),-15.7],[N(n),-18.1]]),{w:.2})),
    part('masts',[72.8,98,129.7,156.8].map(n=>[line([[N(n),17],[N(n),21.4]],{w:1,c:DIM}),line([[N(n)-1.5,17],[N(n),20]],{w:.4}),line([[N(n)+1.5,17],[N(n),20]],{w:.4})]))]
}

/* ---- decks on the sheet, from the island down to the double bottom ---- */
const strip=rows=>rows.map(([id,a,b,y,y2,name])=>[id,N(a),N(b),y,y2,name]),inHull=(name,z,key,more={})=>({name,hull:true,z,rooms:strip(rooms[key].filter(r=>!lift(r)||key!=='p08')),...more}),mid=12.6,moved=(list,d=mid)=>list.map(([id,a,b,y,y2,name])=>[id,a,b,y+d,y2+d,name])
const isle=(name,z,outline,key,dx)=>{const o=at(outline.map(([n,y])=>[n,y+mid]));return {name,id:'house',z,outline:o,edge:[[Math.min(...o.map(p=>p[0])),1],[Math.max(...o.map(p=>p[0])),1]],wide:5,bare:true,dx,rooms:strip(moved(rooms[key]))}}
const halls=(from,name)=>()=>[part('hangar',area(at([[from,8.3],[189.8,8.3],[199,5.6],[199,-3.6],[189.8,-7.3],[from,-7.3]]),'#e9e4d2',{w:.6,o:.6}),words(N(137),0,name,{s:22})),part('elevator',LIFTS.map(([a,,t])=>[area(octagon(a),'#cfc7ad',{w:.7}),words(N(a+6.5),0,t,{s:11})]))]
const casemates=()=>part('second',both(s=>[[59.8,14,-1],[68,14.2,-1],[207.2,7.6,1],[215,6.9,1]].map(([n,y,d])=>[box(N(n)-1.5,s*y-1.4,N(n)+1.5,s*y+1.4,PALE,{w:.5}),both(k=>line([[N(n)+d*1.5,s*y+k*.45],[N(n)+d*6.2,s*y+k*.45]],{w:1.6,c:GUN}))])))
ship.levels=[
  [{...isle('Island deck',25.5,[[119.3,-8.8],[185,-8.8],[185,-16.6],[173.6,-16.6],[173,-17.1],[150.8,-17],[149.6,-18.5],[146.3,-18.5],[145.4,-15],[129.8,-15],[128.2,-15.9],[119.3,-15.9]],'p16',-78),more:()=>[part('directors',[130.3,135.7,160.4,165.7].map(n=>ring(N(n),-11.3+mid,1.5,{f:PALE,w:.5}))),part('funnel',area(oval(141,152.5,-12.5+mid,-9.4+mid),'#8f9aa2',{w:.6}))]},
   {...isle('Island at the flight deck',22.7,[[112.6,-8.9],[191,-8.9],[191.8,-9.5],[191.8,-15.6],[188,-16.2],[186,-15.6],[184.5,-14.5],[184.4,-16.5],[173.5,-16.5],[169.3,-16.1],[169.3,-15.1],[137.5,-15.2],[129.6,-15.2],[128.2,-16.1],[112.6,-16.1]],'p15',8),more:()=>part('funnel',area(oval(138.8,154.2,-13.3+mid,-8.95+mid),'#8f9aa2',{w:.6}),words(N(146.5),-11.2+mid,'Funnel',{s:9}))}],
  [inHull('Superstructure deck',20.1,'p14',{from:N(9.5),to:N(218),more:halls(17.4,'Upper hangar')})],[inHull('Forecastle deck',17.6,'p13',{from:N(9.5),to:N(256.8),more:()=>[halls(17.4,'Upper hangar')(),part('capstan',both(s=>ring(N(221.8),s*2.4,.8,{f:DIM,w:.5})))]})],[inHull('Battery deck',15.15,'p12',{to:N(255.4),more:()=>[halls(30.3,'Lower hangar')(),casemates()]})],[inHull('Middle deck',12.9,'p11',{to:N(253.4),more:halls(30.3,'Lower hangar')})],[inHull('Lower hangar deck',10.86,'p10',{to:N(252),more:halls(30.3,'Lower hangar')})],[inHull('Tween deck',8.25,'p09',{from:N(-3),to:N(250.8)})],
  [inHull('Spaces above the slopes of the armoured deck',7.6,'p08',{from:N(43),to:N(218),bare:true})],[inHull('Upper platform',5.97,'p07',{from:N(3),to:N(249.8)})],[inHull('Lower platform',3.5,'p06',{from:N(16.5),to:N(249.4)})],[inHull('Hold and double bottom',1.6,'p05',{from:N(18),to:N(249)})]]
for(const [q] of ship.levels.slice(1))q.rooms=q.rooms.filter(r=>r[4]>r[3])

/* ---- the last sheet: aircraft, guns, engines, bow propeller, propeller and rudder, each at its own scale ---- */
ship.details=({ship:s})=>{
  const big=(k,x,y,...inner)=>`<g transform="translate(${round(x)} ${round(y)}) scale(${k})">${inner.flat(9).join('')}</g>`,{twin,quad}=s.gunTypes,line2=(l,c,w=1)=>line(l,{w,c})
  const engines=[part('boiler',[120.5,132.5,144.5,156.5].flatMap((a,i)=>[box(N(a)+.1,-6.7,N(a)+11.8,6.7,'#f3e6de',{w:.3}),[2.7,8.8].flatMap(d=>both(k=>[box(N(a+d)-1.7,k*1.2,N(a+d)+1.7,k*5.1,'#efe3dc',{w:.4}),ring(N(a+d),k*1.2,.45,{f:PALE,w:.3})])),words(N(a)+6,-.4,`Boiler room ${i+1}`,{s:7})])),
    part('turbine',[[72.5,85,3.1,77.5,'1'],[85,97.5,-2.6,90,'2'],[97.5,111,5.3,103,'3'],[97.5,111,-5.3,103,'4']].map(([a,b,y,g,t],i)=>[i<3?box(N(a)+.1,-8,N(b)-.1,8,'#e6ecee',{w:.3}):'',box(N(g),y-2.1,N(g)+1.9,y+2.1,'#b9c9a8',{w:.4}),box(N(g)+3.6,y-1.7,N(g)+6.4,y-.1,'#a9bcc6',{w:.4}),box(N(g)+3.2,y+.4,N(g)+6.6,y+2.6,'#a9bcc6',{w:.4}),box(N(g)-3.8,y+.4,N(g)-.6,y+1.9,'#a9bcc6',{w:.4}),words(N(g)+1,y+2.6,`Turbine ${t}`,{s:5})])),
    part('shafts',[[17.7,3.55,77.5,2.6],[17.7,-3.55,90,-2.5],[31.5,7.6,103,5.2],[31.5,-7.6,103,-5.2]].map(([a,y,b,y2])=>line2([[N(a),y],[N(b),y2]],DIM,1.6))),
    part('propeller',[[17.7,3.55],[17.7,-3.55],[31.5,7.6],[31.5,-7.6]].map(([n,y])=>area([[N(n)-.5,y-2.2],[N(n)+.3,y-2.2],[N(n)+.7,y],[N(n)+.3,y+2.2],[N(n)-.5,y+2.2]],'#c9a24b',{w:.3}))),part('rudder',both(k=>box(N(8.3),k*1.8,N(14),k*2.3,DIM,{w:.3})))]
  return sheet([0,30,2500,1760],s.name,[
    ['bf109','stuka'].map((k,i)=>[big(6.4,640+i*1200,300,[line([[-11.8,0],[3.4,0]],{w:.2}),part('plane',planeSide(k,0,0,1,.18)),man(2.4,0),i?'':ruler(-8,-.5,5,1,.12,1.6)]),big(3.6,480+i*1210,720,[part('plane',planeAbove(k,0,0,90,false,.2))]),big(3.6,960+i*1210,720,[part('plane',planeAbove(k,0,0,90,true,.2))])]),
    big(7.4,330,1240,[part('flak',gunSide(0,0,1,twin)),man(-3.4,0),ruler(-2.4,-.4,5,1,.16,2)]),
    big(7,1010,1240,[part('second',box(-1.6,0,1.6,.45,DIM,{w:.2}),area([[-1.5,.45],[1.5,.45],[1.35,2.1],[-1.2,2.1]],PALE,{w:.35}),bar([1.4,1.35],[3.2,1.35],.42,GUN,{w:.2}),bar([3.2,1.35],[6.6,1.35],.28,GUN,{w:.2})),man(-2.6,0)]),
    big(9,1680,1240,[part('quads',box(-.8,0,.8,.3,DIM,{w:.2}),area([[-.6,.3],[.6,.3],[.35,.9],[-.35,.9]],PALE,{w:.2}),both(k=>[bar([-.7,1.05+k*.16],[1.7,1.5+k*.16],.08,GUN,{w:.14}),box(-.75,.95+k*.16,.1,1.15+k*.16,'#c3cace',{w:.16})]),area([[.25,.6],[.4,.6],[.55,1.9],[.4,1.9]],'#a9b4bc',{w:.2})),man(-1.8,0),ruler(-1.2,-.3,3,1,.12,1.6)]),
    big(4,2000,1240,[`<g transform="translate(${-N(216.2)*10} 0)">${part('bowscrew',box(N(216.2)-1.7,0,N(216.2)+1.7,10.8,'#fbf7ec',{w:.4}))}</g>`,`<g transform="translate(${-N(216.2)*10} 0)">${bowScrews([216.2])}</g>`,man(-2.8,0)]),
    big(3.4,2200,1240,[part('propeller',screw(0,2.2,2.2,3)),part('rudder',area(s.rudders[0].side.map(([a,b])=>[a-10.6,b-1.5]),DIM,{w:.3})),man(-3.2,0)]),
    `<g transform="translate(120 1600)">${big(1.35,-120,0,engines)}</g>`])
}
const drawing=steelDraw(ship),raw=drawing.hull,{draw,kit}=drawing
/** The figures of the check, with the water that the bulges push away. */
export const hull={...raw,check(){
  const got=raw.check();let more=0,wide=0
  for(let x=N(52);x<N(181);x++){const w=bulged(x),l=w.map(([y,z])=>[z,y]).reverse();for(let z=l[0][0]+.3;z<8.5;z+=.2)more+=2*Math.max(0,lineAt(l,z)-raw.half(x,z))*.2;wide=Math.max(wide,...w.map(p=>p[0]))}
  return {...got,mass:got.mass+more*1.025,bulges:more*1.025,beam:wide*2}
}}
export {draw,kit}
