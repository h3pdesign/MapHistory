// The hull and the rooms of the West Virginia in metres, measured on her Booklet of General Plans (archive.org, bb48bogp1939, 1:192): outboard and
// inboard profile, all decks and bridges. The plans have no cross-sections, and the sheets with the decks are stretched abreast, which is corrected.
// n is the frame, four feet apart, counted from the forward perpendicular; x starts at the after one, where the stern ends. Everything above the hull is traced in profile.js.
import {area,box,line,many,part,ring,span} from '../../resolution/pen.js'
import {lineAt} from '../bismarck/plan.js'
import {steelDraw} from '../steel/draw.js'
import {furnish} from '../steel/liner.js'
import {DIM,GUN,PALE,SIDE,bar,man} from '../steel/parts.js'
import {onHull,place as X,profile} from './profile.js'
import {rooms} from './rooms.js'

const N=n=>182.88-1.2192*n,water=9.254,L=190.2,both=f=>[1,-1].map(f),step=N(87.2)
/** Heights of the decks above the keel: inner bottom, second and first platform, third, second, main, upper and superstructure deck, then the bridges. */
const T=.97,P=3.95,F=6.5,D=9.5,S=11.95,M=14.5,U=16.8,O=19.2,LAND=21.85,EM=24.3,SB=26.6,NB=30.4,RF=32.7
const stern=[[1.1,M],[.4,12],[0,9.6],[.1,8.4],[.9,7.2],[2.4,6.9],[6.6,6.75],[6.95,6.5],[6.96,3.25],[14.2,3.2],[17.3,0]]
const stem=[[182.4,0],[182.88,.2],[182.88,9.4],[183.1,10],[183.6,11],[184.2,12],[185.7,13],[187.3,14.2],[188.4,14.8],[189.2,15.8],[190.2,U]]
/** Half breadths of the outside by frame: at 2.2 m, at the platforms, the third, the second, the main and the upper deck. */
const heights=[2.2,P,F,D,S,M,U],breadths=[
  [[138,1.06],[135,2.22],[131,3.76],[127,5.21],[122,7.33],[116,9.84],[110,11.77],[104,13.03],[98,14.01],[92,14.36],[80,14.4],[68,14.36],[62,14.16],[56,13.61],[50,12.4],[44,11.19],[38,9.6],[32,7.91],[26,6.22],[24,5.89],[20,5.25],[15,4.16],[9,2.57],[5,1.63],[2,0.94],[.3,0.4]],
  [[144.2,.4],[142,1.3],[140,1.9],[138,2.7],[136,3.6],[135,4.2],[132,5.6],[127,8.05],[122,10.05],[116,12],[110,13.3],[104,14.15],[98,14.55],[92,14.75],[86,14.83],[80,14.855],[62,14.82],[56,14.45],[50,13.85],[44,13],[38,11.85],[32,10.25],[26,8.4],[24,7.65],[20,6.25],[15,4.55],[9,2.7],[5,1.6],[2,.85],[.3,.3]],
  [[148.1,.5],[146,1.5],[143,2.8],[139,4.6],[135,6.55],[132,7.85],[127,9.65],[122,11.3],[116,12.65],[110,13.5],[104,14.1],[98,14.5],[92,14.75],[86,14.855],[68,14.855],[62,14.65],[56,14.3],[50,13.85],[44,13.05],[38,11.95],[32,10.35],[26,8.5],[24,7.75],[21,6.75],[18,5.6],[14,4.05],[9,2.35],[5,1.15],[2,.3]],
  [[149.9,.1],[146,2.25],[142,4.45],[138,6.35],[134,8.1],[130,9.55],[127,10.5],[122,11.65],[117,12.6],[110,13.6],[103,14.35],[98,14.6],[93,14.75],[86,14.855],[80,14.8],[71,14.65],[60,14.4],[53,13.95],[48,13.3],[43,12.7],[38,11.85],[32,10.5],[27,8.95],[24,8],[21,6.9],[18,5.85],[14,4.4],[9,2.55],[5,1.15],[2,.3],[0,.05]],
  [[149.7,.1],[147,2.2],[142,5.2],[139,6.6],[134,8.7],[131,9.8],[125.3,11.3],[120,12.5],[115,13.3],[108,13.95],[103,14.25],[98,14.45],[92,14.6],[68,14.6],[60,14.45],[55,14.1],[51,13.85],[43,12.95],[38,12],[33,10.8],[28,9.25],[26,8.5],[21,6.95],[14,4.4],[9,2.6],[5,1.4],[1,.3],[-.8,.05]],
  [[149.1,.3],[148.9,.9],[148,1.7],[145,3.75],[140,6.25],[135,8.4],[130,10.05],[125,11.4],[120,12.5],[115,13.3],[110,13.85],[105,14.25],[100,14.4],[92,14.5],[80,14.6],[68,14.5],[60,14.3],[55,14.05],[51,13.8],[43,12.95],[38,12.2],[34,11.5],[30,10.6],[25,9.25],[20,7.85],[15,6.25],[9,4.3],[5,3],[0,1.35],[-3.6,.05]],
  [[87.2,14.45],[60,14.1],[55,13.85],[50,13.5],[43,12.85],[38,12.2],[34,11.5],[30,10.9],[25,10.05],[20,9.05],[15,7.9],[10,6.65],[5,5.2],[0,3.2],[-3,1.55],[-4.6,1.1],[-5.7,.1]]]
/** Half breadth at a frame, nothing where the hull does not reach that height. */
const wide=(list,n)=>{const l=[...list].reverse();return n<l[0][0]||n>l.at(-1)[0]?null:lineAt(l,n)}
const low=x=>Math.max(0,lineAt([...stern.slice(3),...stem],x))
const frames=[149.65,149,148,147,146,145,144,142,140,138,136,135,132,130,127,125,122,120,116,113,110,107,104,101,98,95,92,87.21,87.19,80,74,68,62,58,55,52,50,47,44,41,38,35,32,30,28,26,24,21,20,18,15,12,9,7,5,3,2,.4,-.5,-1.6,-3,-4.4]
const cuts=[...frames.map(n=>{
  const x=N(n),foot=low(x),p=breadths.flatMap((l,i)=>{const y=heights[i]>foot+.1?wide(l,n):null;return y==null?[]:[[heights[i],y]]}),[z,y]=p[0]
  return [x,z<3&&foot<1.2?[[foot,y*(n<30?.48:.66)],[foot+(2.2-foot)*.14,y*(n<30?.7:.84)],[foot+(2.2-foot)*.45,y*(n<30?.88:.95)],...p]:[[foot,Math.min(.3,y)],...p]]
}),[L,[[U-.3,.02],[U,.08]]]]
const rim=cuts.map(([x,p])=>[x,p.at(-1)[1]]),f=x=>1-x/L,at=list=>list.map(([n,y])=>[N(n),y]).sort((a,b)=>a[0]-b[0]),form=(z,z2,edge,id,how)=>[z-water,z2-z,edge.map(([x,h])=>[f(x),h]),how,id]

/* Outlines from above, by frame. */
const superDeck=at([[90.7,.8],[90,1.75],[88.6,1.75],[87.9,3.4],[87.6,10.3],[82.8,10.05],[82,10.9],[78.7,10.9],[76.2,12.9],[69.8,12.9],[67.4,11.2],[66,11.2],[64.7,12],[63.7,11.6],[62.2,10.4],[60.5,10.35],[59.3,8.75],[54.2,8.7],[53.1,7.45],[51.3,7.35],[48.5,3.85]])
const casemates=at([[87,7.65],[86.4,8.4],[85.4,8.4],[85.2,9.6],[84.4,10],[83.3,9.75],[82.2,11.4],[77.7,11.4],[77.4,12.7],[76.6,13],[75.4,12.6],[75,13],[71.3,13],[70.8,12.8],[69.8,13],[68.5,11.4],[62.7,11.4],[61.9,10.25],[60.7,10.65],[59.4,8.8],[54.3,8.8],[53.1,7.35],[51.8,7.8],[50.6,5.75],[49.9,5.75],[48.4,3.8]])
const block=at([[66,6.3],[62.1,6.3],[62,3.8],[60,3.8]]),landing=at([[67,3.4],[66,3.4],[65.9,6.4],[62.1,6.4],[62,3.8],[60,3.8]]),emergency=at([[68.2,3.2],[67.2,3.8],[66.1,3.8],[66,6.4],[62.1,6.4],[62,3.8],[57,3.6],[53.3,3.6]]),under=at([[57.9,2],[56.1,4.6],[53.3,4.3],[52.5,3.1]])
const signal=at([[68.2,7.5],[61,7.5],[60.8,4.4],[57,2.8],[55.4,4.75],[53.4,5.1],[52.5,3.9],[51.6,3],[51.2,2],[50.6,.4]]),conning=at([[56.8,1.2],[55.9,2.6],[54.7,3.45],[53.7,3.1],[53.1,1.8]]),nav=at([[66,6],[65.3,9.2],[64,9.2],[62.9,7.9],[62.9,5.6],[60.3,5.6],[59.8,4.9],[59.8,3.3],[58.4,3.3]]),pilot=at([[62,3.25],[58.5,3.25]])
const sights=at([[66.05,4.5],[65.4,6.4],[64,7],[62.6,6.4],[62,4.2],[60.1,3.3],[58,3.3],[57.6,2]]),searchDeck=at([[97.8,2.6],[96.6,4],[95.4,2.6],[93.8,2.6],[92.6,4],[91.4,2.6]]),mainTop=at([[96.7,3.9],[92.4,3.9]]),lowerTop=at([[96.3,3.75],[92.9,3.75]]),foreTop=at([[65.65,3.75],[62.25,3.75]]),gunLobes=at([[67.3,.95],[65.6,1.2],[62.3,1.2],[60.6,.95]])
const LIGHTS=28.1,TOPS=[40.2,42.5,44.6],turret=(n,z,dir)=>[f(N(n)),0,z-water,dir,'t16'],pair=(type,n,y,z,dir)=>both(s=>[f(N(n)),s*y,z-water,dir,type])
const model={L,B:29.71,deck:[[0,U-water],[f(step),M-water]],sheer:[[0,0],[1,0]],lines:rim.map(([x,y])=>[f(x),y,y]).reverse(),
  guns:[turret(34.4,17.6,0),turret(45.75,20.95,0),turret(106.1,18.7,180),turret(117.5,15.25,180),
    ...pair('c51',84.4,9.05,U,180),...pair('c51',76.6,11.75,U,180),...pair('c51',69.8,11.75,U,0),...pair('c51',60.7,9.4,U,0),...pair('c51',51.8,6.5,U,0),...pair('c51',51.6,6.4,O,0),
    ...[[75.6,11],[70.6,11]].flatMap(([n,y])=>pair('aa25',n,y,O,180)),...[[64.6,10.1],[57.6,6.6]].flatMap(([n,y])=>pair('aa25',n,y,O,0)),
    ...pair('mg',52.1,2.2,SB,0),...pair('mg',57.7,1.4,28.8,0),[f(N(66.5)),0,TOPS[1]-water,180,'mg'],[f(N(61.6)),0,TOPS[1]-water,0,'mg'],...pair('mg',95.6,2.7,TOPS[1],180),...pair('mg',93.6,2.7,TOPS[1],0)],
  funnels:[[f(N(85.92)),3.5,3.5,30.5-water],[f(N(73.9)),3.5,3.5,30.5-water]],masts:[[f(N(64)),TOPS[2]-water,'t'],[f(N(94.6)),TOPS[2]-water,'t']],
  forms:[form(U,O-.1,casemates,'house'),form(O-.1,O,superDeck,'superDeck','slab'),form(M,16.2,at([[93.2,9],[89.9,9]]),'vents'),form(M,17.8,at([[90,.4],[88.3,2.4],[87.2,3.6]]),'house'),form(O,21.8,at([[83,3.1],[80,3.1]]),'house'),form(O,SB-.1,block,'cabins'),form(O,SB-.4,at([[57,2.2],[53.2,2.2]]),'house'),
    form(LAND-.1,LAND,landing,'platforms','slab'),form(EM-.1,EM,emergency,'platforms','slab'),form(EM-.1,EM,under,'platforms','slab'),form(SB-.1,SB,signal,'flagBridge','slab'),form(SB,NB-.1,at([[66,2.7],[58.6,2.4]]),'control'),form(SB-.4,28.8,conning,'conning'),form(NB-.1,NB,nav,'bridge','slab'),form(NB,RF-.1,pilot,'bridge'),form(RF-.1,RF,sights,'platforms','slab'),
    form(LIGHTS-.1,LIGHTS,searchDeck,'platforms','slab'),form(TOPS[0],TOPS[1],lowerTop,'tops'),form(TOPS[1],TOPS[2],mainTop,'tops'),form(TOPS[0],TOPS[1],foreTop,'tops'),form(TOPS[1]-.1,TOPS[1],gunLobes,'platforms','slab'),form(TOPS[1],TOPS[2]+.4,at([[65.4,3.5],[62.6,3.5]]),'tops')],
  finders:[[f(N(58.3)),RF+.4-water,1.2,2,0,.9]],balls:both(s=>[f(N(64)),s*4.5,RF+1.3-water,1.4]),lamps:[...both(s=>[f(N(66.6)),s*6.7,SB+1.2-water]),[f(N(50.8)),0,SB+1.2-water],...both(s=>[f(N(96.6)),s*2.6,LIGHTS+1.2-water]),...both(s=>[f(N(92.4)),s*2.6,LIGHTS+1.2-water])],
  // The cage masts seen from ahead: tubes that cross on their way up.
  drums:[],struts:[[64,30.4,1.75,40.2,1.35],[94.6,M,3.3,40.2,1.4]].flatMap(([n,z,r,z2,r2])=>[-1,-.55,0,.55,1].flatMap(k=>both(s=>[[f(N(n)),k*r,z-water],[f(N(n)),Math.max(-1,Math.min(1,k+s*.75))*r2,z2-water],.12]))),
  craft:[...both(s=>[f(N(82)),s*4.8,O+.6-water,15.2]),...both(s=>[f(N(81.3)),s*9,O+.6-water,15.2]),[f(N(80)),1.5,O+.6-water,12.2],...both(s=>[f(N(66.2)),s*7.8,O+2.6-water,10.7]),...both(s=>[f(N(81.6)),s*11.9,O+.3-water,9.1])],aircraft:[]}

/* ---- from the lists of rooms to the sections ---- */
const fill={casemates:'casemate',officers:'cabin',captain:'cabin',admiral:'cabin',sick:'cabin',prison:'cabin',crew:'bunk',mess:'dining',galley:'galley',stores:'shelves',cold:'shelves',uptake:'uptake',shops:'bench',laundry:'bench',gas:'gas',oil:'oil',water:'water',void:'void',boiler:'fire',engine:'turbo',motor:'drive',magazine:'magazine',shellRoom:'shellRoom',handing:'magazine',chain:'chain',windlass:'winch',blower:'winch',pumps:'pumps',steering:'steering',radio:'radio',bridge:'plot',flagBridge:'plot',control:'plot',plot:'plot',conning:'plot',switches:'plot',offices:'office'}
const place=(list,z,z2)=>list.map(([id,a,b,y,y2,name])=>[id,N(a),N(b),z,z2,fill[id]||'room',y,y2,name]),tall=r=>['boiler','engine','motor'].includes(r[0]),abaft=r=>r[2]>=87
/** Walls in the side by frame, from inside: five layers amidships, two of them empty and three filled with oil. Forward of frame 48 the third layer of oil is missing. */
const wall1=[[135,2.5],[131,3.8],[125,5.4],[120,6.5],[115,7.65],[109,8.65],[103,9.2],[98,9.4],[92,9.6],[68,9.65],[60,9.55],[55,9.3],[48.02,8.75],[47.98,9.75],[43,9.05],[39,8.4],[33,7],[27,5.55],[24,4.2]],wall2=[[135,2.9],[131,4.3],[123,7],[120,8.6],[115,9.1],[111,9.6],[105,10.15],[99,10.5],[93,10.75],[63,10.8],[57,10.6],[51,10.05],[48.02,9.75],[47.98,10.65],[43,10],[37,8.7],[33,7.75],[27,6.1],[24,5.05]]
const wall3=[[135,3.3],[131,4.9],[123,7.9],[120,8.9],[115,9.85],[109,10.65],[103,11.35],[97,11.65],[91,11.8],[61,11.8],[55,11.5],[48.02,10.85],[47.98,11.6],[43,10.9],[37,9.65],[31,7.95],[24,5.8]],wall5=[[135,4.75],[131,6.45],[125,8.9],[120,10.55],[115,11.5],[112,12.2],[107,12.8],[101,13.35],[95,13.6],[89,13.75],[65,13.7],[59,13.45],[53,13.05],[48,12.6],[44,12.1],[38,10.85],[32,9.4],[26,7.35],[24,6.7]],wall4=[[135,4],[131,5.6],[125,8.15],[120,9.5],[115,10.75],[109,11.6],[103,12.3],[97,12.65],[89,12.8],[65,12.8],[59,12.55],[53,12.1],[48.02,11.6],[47.98,12.55],[44,12.05],[38,10.8],[32,9.35],[24,6.65]]
/** Heights of floors that are not on the level of their platform. */
const floorOf=r=>r[5]==='Main control room'?3.05:r[2]>=127?6.55:r[1]<=24?7.35:F
// Turbines, boilers and motors stand beside each other: the lengthwise section shows the engine rooms in the middle and the centre motor room.
const machines=rooms.hold.filter(tall).flatMap(r=>place([r],r[0]==='boiler'?2:r[0]==='motor'?1.05:1.95,r[0]==='motor'?6.4:D-.1)),rest=key=>rooms[key].filter(r=>!tall(r)&&!(['oil','void'].includes(r[0])&&r[1]<=135&&r[2]>=24&&Math.min(Math.abs(r[3]),Math.abs(r[4]))>1.5))
const holds=[...place(rooms.bottom.filter(r=>r[5]==='Reserve feed water'||r[5]==='Fresh water'),.1,T-.05),...machines,
  ...place(rest('hold').filter(r=>r[5]!=='Stores'||r[1]!==97.5),T+.05,P-.1),...place(rest('hold').filter(r=>r[5]==='Stores'&&r[1]===97.5),T+.05,3),...rest('platform').flatMap(r=>place([r],r[5]==='Main control room'?3.1:P+.05,r[5]==='Main control room'?F-.1:floorOf([,r[1],r[2]])-.1)),...rest('first').flatMap(r=>place([r],floorOf(r)+.05,D-.1)),
  ...place(rooms.third,D+.05,S-.1),...place(rooms.second,S+.05,M-.1),...place(rooms.main.filter(r=>!abaft(r)),M+.05,U-.1)]
const topHolds=[...place(rooms.main.filter(r=>abaft(r)&&r[0]!=='uptake'),M+.05,U-.1),...place(rooms.upper,U+.05,O-.1),...place(rooms.super,O+.05,LAND-.15),...place(rooms.landing,LAND+.05,EM-.15),...place(rooms.emergency,EM+.05,SB-.15),...place(rooms.signal,SB+.05,NB-.15),...place(rooms.bridge,NB+.05,RF-.15),...place(rooms.rangefinder,RF+.05,RF+2.1)]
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
const deckLine=(a,b,z,w)=>['decks',[[N(a),z],[N(b),z]],w],belt=[N(127),N(24)],skin=x=>lineAt(cuts.map(([q,p])=>[q,lineAt(p,D)]),x)
const pit=(gun,name,floors,r)=>({gun,name,r,wall:.33,stalk:2.25,floors:[...floors,S,D],foot:F+.05,shells:[D],charges:[F+.05]})
/** An uptake in the lengthwise section by frame and height: from the fire rooms beside the middle through the casing to the funnel. */
const duct=(a,b,a2,b2)=>[[a,D],[a,S],[a2,U],[a2,20],[b2,20],[b2,U],[b,S],[b,D]].map(([n,z])=>[N(n),z])
const strip=key=>rooms[key].map(([id,a,b,y,y2,name])=>[id,N(a),N(b),y,y2,name]),level=(name,id,z,edge,key,dx=0)=>({name,id,z,edge,dx,rooms:key?strip(key):[]}),frame=x=>Math.round(150-x/1.2192)
export const ship={model,profile,name:'USS West Virginia',ownStaffs:true,water,base:water,height:56,tall:54,at:N(65),gunTypes:{t16:[13.5,10.7,3.1,2,10.4,.34,140],c51:[2.2,1.8,2.2,1,4.9,.12],aa25:[1.8,2.2,2.4,1,2.9,.12],mg:[.8,.5,1.7,1,1.2,.03]},ids:{t16:'turret',c51:'second',aa25:'flak',mg:'light'},
  turrets:{t16:[[[0,[[4.75,3.05],[1.5,4.9],[-.6,5.35],[-3.6,4.6],[-7.6,3.4],[-8.3,1.6]]],[3.1,[[2.3,2.3],[-2.1,3.9],[-7.6,2.5],[-8.1,1.6]]]],[-6.4,4.6,1.1,1.5,.8,1.4],1.05],
    c51:[[[0,[[.7,.6],[-.7,.6]]],[.8,[[.45,.35],[-.45,.35]]],[1.6,[[.5,.4],[-.9,.4]]]]],aa25:[[[0,[[.8,.75],[-.8,.75]]],[.35,[[.7,.7],[-.7,.7]]],[1.1,[[.5,.45],[-.6,.45]]],[1.8,[[.35,.35],[-1,.35]]]]]},
  colours:{hull:'#5f6f7e',house:'#7c8c98',deck:'#b79a6c',roof:'#7f8d97',funnel:'#7c8c98'},bottom:'#7d3f38',stern,stem,cuts,asPlanned:true,abreast:1,furnish:{...inRoom,turbo:turbo.side,drive:drive.side,fire:fire.side},across:{...inRoom,turbo:turbo.across,drive:drive.across,fire:fire.across},
  fills:{bunk:'#efe9d6',dining:'#f3ead0',galley:'#f0d9c4',shelves:'#e9e2cd',uptake:'#ecd9cf',winch:'#dfe3e4',bench:'#e6dfcf',gas:'#f3dccb',water:'#dbe9ee',pumps:'#d8e0e4',turbo:'#dde4e7',drive:'#e3e8d8',fire:'#ecd9cf'},
  tank:[N(135),N(5),T],holds,topHolds,bulkheadTop:S,platforms:[deckLine(149.7,-.6,S),deckLine(149.9,0,D),deckLine(148,97.5,F),deckLine(60,24,F),deckLine(24,.5,7.35),deckLine(144,97.5,P),deckLine(60,.5,P),deckLine(97.5,92,3.05),deckLine(92,60,1.95),deckLine(87.2,-3.5,M)],
  bulkheads:[144,135,131,127,124,120,115,109,103,97.5,92,76,75,60,55,48,43,37,31,24,20,15,9,5].map(n=>N(n)),sections:[[N(149),N(103),'D'],[N(103),N(92),'C'],[N(92),N(60),'B'],[N(60),N(0),'A']],place:x=>`Frame ${frame(x)}`,where:x=>[`Frame ${frame(x)}`,`Spant ${frame(x)}`],
  walls:[wall1,wall2,wall3,wall4,wall5].map(list=>({at:P,lean:0,to:D,list:at(list)})),wallFill:['void','oil','oil','oil','void'],torpedoWall:0,
  plates:[['belt',...belt,8.75,S,343],['lowBelt',...belt,6.75,8.75,343,0,0,'',203],['steeringBelt',N(142),belt[0],7,D,203]],
  deckPlates:[['armourDeck',...belt,S+.06,89],['splinterDeck',...belt,D+.02,38,[2.6,7.4,1.1],'low'],['aftDeck',N(146),belt[0],D+.04,159]],endPlates:[['endBulkhead',belt[0],6.75,S,343],['endBulkhead',belt[1],6.75,S,343]],thick:{turret:'127-457',barbette:'102-320',torpedo:''},boxes:[['conning',N(56.8),N(53.1),SB,28.7,406]],
  pits:[pit(0,'1',[17.6,M],4.85),pit(1,'2',[20.95,U,M],4.85),pit(2,'3',[18.7,M],4.85),pit(3,'4',[15.25],4.85)],shell:{r:.203,l:1.435,kinds:[[1.435,'#5d6b52']],charge:[[.62,.2],[1.24,.2]]},
  uptakes:[duct(89.1,83.1,87.2,84.6),duct(77,71,75.2,72.6)],
  shafts:[[[12.4,2.4],[N(120),2.8],[N(99),AXIS]]],screws:[{x:12.4,y:3.6,z:2.45,r:1.9,blades:3,shaft:15,rise:.06},{x:23.6,y:8.45,z:2.6,r:1.9,blades:3,shaft:15,rise:.03}],
  rudders:[{x:.85,x2:9.27,y:0,z:.15,z2:6.6,side:[[.85,6.2],[1.2,6.55],[6.2,6.6],[6.3,3.3],[8.9,3.15],[9.27,2.8],[9.27,.6],[8.9,.2],[1.3,.15],[.9,.55]]}],keels:[N(116),N(38),1.6],
  onSide:onHull,aerials:[],rails:[[1.4,step-3],[step,N(0)]],man:N(20),capstans:[[N(25.5),3.65,N(4)],[N(136.5),0]],hatches:[[N(28.5),0],[N(124.5),3.5],[N(98),5.5],[N(19),2]],breakwaters:[],
  tones:{casemates:'#dfe3e4',shellRoom:'#d8cfae',handing:'#cfd8dc',steering:'#cfd8dc',switches:'#dbe2cf',cold:'#d7e6ea',pumps:'#cfd8dc',windlass:'#cfd8dc',blower:'#dfe3e4',chain:'#cbbfae',stores:'#e4ddc8',uptake:'#e9d6cc',conning:'#b9c1c6',bridge:'#c9d6dd',flagBridge:'#c9d6dd',control:'#c9d6dd',plot:'#c9d6dd',admiral:'#e8c9a2',captain:'#ecd3b4',officers:'#efe3c3',sick:'#f2dcd8',galley:'#f0d9c4',service:'#dfe8ea',laundry:'#dfe8ea',offices:'#dbe2cf',mess:'#f3ead0',shops:'#e2dccb',shaft:'#e6e3da',passage:'#eceeec',gas:'#e7bf9f',water:'#cfe0e6',prison:'#cfc7c0',lift:'#d9d4c4',engine:'#a9bcc6',motor:'#b9c9a8'},
  levels:[[level('Searchlight platform on the mainmast','platforms',LIGHTS,searchDeck,'',-10),level('Rangefinder platform','platforms',RF,sights,'rangefinder',10)],[level('Navigating bridge','bridge',NB,nav,'bridge')],[level('Signal bridge','flagBridge',SB,signal,'signal')],[level('Emergency platform','platforms',EM,emergency,'emergency',-10),level('Landing platform','platforms',LAND,landing,'landing',10)],[level('Superstructure deck','superDeck',O,superDeck,'super')],
    [{name:'Upper deck',id:'upperDeck',z:U,edge:[[N(90),.3],[N(88.4),3.5],[step-.02,3.8],...rim.filter(p=>p[0]>step)],rooms:strip('upper'),more:()=>part('house',both(s=>line(casemates.map(([x,y])=>[x,s*y]),{w:.9})))}],
    ...[['Main deck',M-.02,'main'],['Second deck',S+.12,'second'],['Third deck',D,'third'],['First platform',F+.1,'first',148],['Second platform',P,'platform',144],['Hold',2.2,'hold',138],['Double bottom',T,'bottom',135]].map(([name,z,key,from])=>[{name,id:'decks',hull:true,z,rooms:strip(key),...from&&{from:N(from)}}])]}
/** Seen from above: both catapults, the cranes for boats and aircraft, the booms, the winches. */
const beam=(x,x2,y,y2,w)=>{const l=Math.hypot(x2-x,y2-y),[u,v]=[(y-y2)/l*w,(x2-x)/l*w];return [area([[x+u,y+v],[x2+u,y2+v],[x2-u,y2-v],[x-u,y-v]],GUN,{w:.5}),many(span(1,l-1,1.1).map((d,i)=>[[x+(x2-x)*d/l+(i%2?u:-u),y+(y2-y)*d/l+(i%2?v:-v)],[x+(x2-x)*(d+1.1)/l+(i%2?-u:u),y+(y2-y)*(d+1.1)/l+(i%2?-v:v)]]),{w:.35,c:PALE})]}
ship.flat=()=>[part('catapult',ring(N(136),0,1.85,{f:DIM,w:.6}),beam(N(144.9),N(127.4),0,0,.52)),part('winches',both(s=>box(N(102.8),s*8.5-1.2,N(100.8),s*8.5+1.2,PALE,{w:.5})),both(s=>box(N(42.7),s*7.7-1.9,N(41),s*7.7+1.9,PALE,{w:.5}))),part('masts',ring(N(94.6),0,3.55,{f:SIDE,w:.8}))]
ship.over=()=>[part('catapult',beam(N(115),N(97.6),-2.7,-1.25,.55)),part('booms',both(s=>[ring(N(93.05),s*6,.35,{f:PALE,w:.5}),bar([N(93.05),s*6],[N(106.5),s*5.5],.3,GUN)])),part('crane',ring(N(147.4),0,.6,{f:PALE,w:.6}),bar([N(147.4),0],[N(137.8),0],.45,GUN),both(s=>[ring(N(74.1),s*8.5,.75,{f:PALE,w:.6}),bar([N(74.1),s*8.5],[N(82.2),s*7.6],.5,GUN)])),part('masts',ring(N(64),0,1.75,{f:SIDE,w:.6}))]
export const {draw,hull,kit}=steelDraw(ship)
