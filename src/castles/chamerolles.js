import {pave,surveyed} from './survey.js'
import {clearOf,round,turned} from './valois.js'
import {loire} from './loire.js'
import {ASHLAR,at,BRICK,CLOTH,frame,IRON,LEAVES,PAVING,PLAIN,PLASTER,rect,RUBBLE,SLATE,TILES,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs from the garden through the court to the gate in
// the east, v to the pond in the south. The zero lies 120 m above the sea, on the gravel of the court; the moat is 2.3 m lower.
// The west wing and the gate stand a little turned against the rest: each has a plan of its own, W and G.
const D=turned(0,0,94),{P,box,ring,bear}=D,W=turned(...P(-20.65,0),95.8),G=turned(...P(29.5,1.95),103)
const BRICKS='#c9ab96',NET='#a27e6e',STONE='#e4dac2',CREAM='#ddd1b2',GREY='#cfc7b4',ROUGH='#a8998a',PANE='#7c4a48',SLATES='#5b626b',LEAD='#8f99a4',DARK='#33312f',OAK='#6d5a4a',HEDGE='#4b6636',WATER=-2.3,BED=-3.7
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-34,-28],[34,-26],[33,-2],[31,14],[26,31],[-31,29]],[[84,-27],[97,-27],[95,-4],[84,-4]],[[76,27],[88,28],[85,47],[76,45.5]],[[43,45],[76,45.5],[92,48],[90,60],[80,88],[64,88],[42,80]]]
const MOAT=ring([[-39,-43],[25,-39.5],[49.4,-37],[49.4,-24.5],[46.8,-18.3],[42.6,-8],[44,0],[43,8],[38.2,35],[32,42.6],[-43.6,40.6],[-41.6,0]]),INNER=ring([[-37,-41],[25,-37.6],[47.2,-35.2],[47.2,-24.5],[44.6,-18.3],[40.4,-8],[41.8,0],[40.8,7],[36.2,34],[31,40.6],[-41.4,38.6],[-39.4,0]])
const GARDEN=[[-131,-62],[-42,-37],[-47,26],[-144,16]]
const story=(name,text)=>({item:{name,text}}),spotAt=(u,y,v)=>{const [x,z]=P(u,v);return [x,y,z]}
const inks={wall:BRICKS,stone:STONE,shade:'#cbbfa6',pane:PANE,slate:SLATES,lead:LEAD,brick:'#b98a72',dark:DARK}
const lit=(o={})=>({cross:1,rows:4,cols:4,hood:'none',rim:.16,...o})

/** Dark bricks that cross in a net on a face; gaps: [from, to, foot, top] of the windows. */
const net=(t,k,f,y0,y1,gaps=[],{every=.62,u0=0,u1=f.long}={})=>t.loose(NET,PLAIN,()=>{
  const free=(u,y)=>!gaps.some(([a,b,c,d])=>u>a&&u<b&&y>c&&y<d),h=y1-y0,s=.8,q=.045
  for(const way of [1,-1])for(let c=u0-h*s;c<u1+h*s;c+=every){
    let from
    for(let y=y0;y<=y1+.21;y+=.2){const u=way>0?c+(y-y0)*s:c+(y1-y)*s,ok=y<=y1&&u>u0+.05&&u<u1-.05&&free(u,y);if(ok&&from===undefined)from=[u,y];if(!ok&&from){const Y=y-.2,U=way>0?c+(Y-y0)*s:c+(y1-Y)*s;if(Y>from[1]+.1)k.quad(...[[from[0]-q,from[1]],[from[0]+q,from[1]],[U+q,Y],[U-q,Y]].map(([a,b])=>t.spot(f,a,.014,b)));from=undefined}}
  }})
/** The same around a tower. */
const netRound=(t,k,x,z,r,y0,y1,gaps=[],n=60)=>t.loose(NET,PLAIN,()=>{
  const e=360/n,h=e/57.3*r*1.25,p=(a,y)=>[x+Math.sin(a/57.3)*(r+.03),y,z-Math.cos(a/57.3)*(r+.03)],d=.45/r*5.7
  for(let j=0;y0+j*h<y1-.1;j++)for(let i=0;i<n;i++){const a=i*e,y=y0+j*h,Y=Math.min(y1,y+h),w=(Y-y)/h,m=((a+e/2)%360+360)%360;if(gaps.some(([b,q,c,g])=>Math.abs((m-b+540)%360-180)<q&&Y>c&&y<g))continue
    const [A,B]=(i+j)%2?[a,a+e*w]:[a+e,a+e-e*w];k.quad(p(A+d,y),p(A-d,y),p(B-d,Y),p(B+d,Y))}})

function more(k,ground,p,data){
  pave(data,GARDEN)
  k.using({ink:BRICKS,kind:BRICK},()=>{
    const t=loire(k,D,inks),w=loire(k,W,inks),g=loire(k,G,inks)
    base(k,t,g);west(k,w,t);north(k,t);south(k,t);corners(k,t);gate(k,g);bridges(k,t,g);garden(k,t,p);farm(k,ground)
    k.water(MOAT,WATER)
  })
}
/** Walls out of the water and the ground of the court. */
function base(k,t){
  const {loose}=t,line=(pts,y0,y1,e,out=0)=>{for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[-d[1],d[0]],q=(s,o)=>[a[0]+d[0]*s+n[0]*o,a[1]+d[1]*s+n[1]*o];k.solid(ring([q(-e/2,out),q(l+e/2,out),q(l+e/2,out-e),q(-e/2,out-e)]),y0,y1)}}
  k.using({ink:ROUGH,kind:RUBBLE},()=>{
    k.solid(ring([[-24.9,-23.6],[28.6,-23.6],[28.6,-5],[27,8],[25.4,8],[24.4,20],[22,27],[-25.6,27]]),-4,-.12,{top:['#cdbfa4',CLOTH]})
    line([[28.9,-15.8],[28.9,-4.6]],-4,.75,.6);line([[25.4,8.4],[24.4,19.4]],-4,.75,.6)
    // The outer wall of the moat with its flat stones.
    line([[-39,-43],[25,-39.5],[49.4,-37]],-4,.55,.6);line([[49.4,-37],[49.4,-24.5],[46.8,-18.3],[42.6,-8],[44,-.3]],-4,-.3,.6);line([[44,5],[43,8],[38.2,35],[32,42.6]],-4,.75,.6);line([[32,42.6],[-43.6,40.6]],-4,.45,.7);line([[-43.6,40.6],[-42.3,16.9]],-4,.1,.7);line([[-42.1,14.8],[-41.6,0],[-39,-43]],-4,.1,.7)
  })
  k.using({ink:'#7f8a56',kind:CLOTH},()=>{line([[-39,-43],[25,-39.5],[49.4,-37]],-3,.4,2.4,-.5);line([[49.4,-37],[49.4,-24.5],[46.8,-18.3],[42.6,-8],[44,-.6]],-3,-.35,2.6,-.5);line([[43.6,5.4],[43,8],[38.2,35],[32,42.6]],-3,.2,2.6,-.5);line([[32,42.6],[-43.6,40.6]],-3,.36,2.6,-.6)})
  k.using({ink:'#cfc3aa',kind:CLOTH},()=>{line([[-43.6,40.6],[-41.6,0],[-39,-43]],-3,.02,2.6,-.6)})
  // A square of flat stones in the court, and the well.
  loose('#a99d88',PAVING,()=>{for(const [a,b,c,d] of [[-6.2,-5.9,5.2,-5.4],[-6.2,5,4.8,5.5],[-6.2,-5.5,-5.7,5.2],[4.6,-5.5,5.1,5.2]])k.solid(box(a,b,c,d),-.2,-.06)})
  k.using(story(['Well','Brunnen'],['The well stands before the arcade, under a small round roof.','Der Brunnen steht vor dem Laubengang unter einem kleinen runden Dach.']),()=>{
    const [x,z]=P(-8.6,10.9);k.using({ink:'#a59c8c',kind:RUBBLE},()=>{k.cone(x,z,2,2,-.2,-.05,20);k.cone(x,z,1.05,1,-.1,.85,18)});loose('#c4bba8',PLAIN,()=>k.cone(x,z,1.15,1.15,.8,1,18));loose(DARK,PLAIN,()=>k.cone(x,z,.72,.72,.95,1.03,14))
    loose('#5b4238',IRON,()=>{for(let i=0;i<4;i++){const a=i*1.5708+.5,q=[x+Math.sin(a)*.95,z-Math.cos(a)*.95];k.beam([q[0],1,q[1]],[q[0],3,q[1]],.08)}});t.o.bell(x,z,[[1.35,2.9],[1.2,3.4],[.85,3.85],[.3,4.2],[.12,4.9]],{n:16});loose(LEAD,PLAIN,()=>{k.cone(x,z,.1,.24,4.85,5,9);k.cone(x,z,.24,.05,5,5.25,9)})
  })
}
/** A wall between two faces with windows and its net of dark bricks. */
const gapsOf=(f,list)=>list.map(([c,y,w,h])=>{const u=f.c(c);return [u-w/2-.55,u+w/2+.55,y-.25,y+h+.45]})

function west(k,w,t){
  const E=6.4,H=4.3,A=-16.5,B=17,X=-H,Y=H+.05,{loose,block}=w
  k.using(story(['West wing','Westflügel'],['The house of the lord looks over the moat to the garden. Dark bricks form a net on its walls, and two dormers of carved stone rise from the roof on each side.','Das Wohnhaus des Schlossherrn blickt über den Graben zum Garten. Dunkle Ziegel bilden ein Netz auf den Mauern, und auf jeder Seite ragen zwei Gauben aus behauenem Stein aus dem Dach.']),()=>{
    const f=w.west(X,A,B),g=w.east(Y,A,B),op=[],out=[[-3.7,2.6,1.7,2.55],[-1,2.6,1.7,2.55],[4,2.6,1.7,2.55],[8.5,2.6,1.7,2.7],[-9.6,2.9,.55,.9],[14,4.1,.8,1]],yard=[[8.5,1.8,1.6,2.6],[5,1.8,1.6,2.6],[-.4,1.8,1.6,2.6],[-3.1,1.8,1.6,2.6],[-8.1,1.8,1.6,2.6]]
    for(const [c,y,a,h] of out)op.push(...w.framed(f,c,y,a,h,a>1?lit({rim:.1}):{cols:2,rows:2}))
    for(const [c,y,a,h] of yard)op.push(...w.framed(g,c,y,a,h,lit({rim:.1})))
    op.push(...w.framed(f,15.7,.75,1.1,1.95,{round:true,door:'wood'}));for(const c of [13.2,-13.6])op.push(...w.framed(g,c,.9,1.25,3,{door:true,rows:5}))
    k.solid(W.box(X,A,Y,B),-.2,E,{openings:op});net(w,k,f,.1,E-.15,[...gapsOf(f,out),[f.c(15.7)-1.2,f.c(15.7)+1.2,0,3.5]]);net(w,k,g,.5,E-.15,[...gapsOf(g,yard),...[13.2,-13.6].map(c=>[g.c(c)-1.2,g.c(c)+1.2,0,4.5])])
    for(const q of [f,g])w.belt(q,[[E-.22,.22,.14]]);w.belt(g,[[.35,.18,.08]])
    k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(W.box(X-.35,A-1,Y,B+1),-4,-.05));loose('#b9ad9c',PLAIN,()=>k.solid(W.box(X-.42,A-1,X+.1,B+1),-.12,.05))
    w.across(X,A-2,Y,B+2,E,11.1,{over:.35,mid:0})
    for(const c of [-8.1,8.5])for(const q of [f,g]){w.dorm(q,c,E,{w:1.5,h:1.85,side:.34,foot:.2,top:'gable',crest:1.15,cross:true,head:.25});const u=q.c(c);for(const [s,y,h] of [[-1.05,9,1],[1.05,9,1],[0,10.1,1.2]])w.o.pinnacle(...w.spot(q,u+s,-.08,y),h,.13)}
    const [x,z]=W.P(-.35,2.9),q=.9;k.solid(W.box(-1.25,2.2,.35,3.7),9.8,13.3);loose(STONE,PLAIN,()=>k.solid(W.box(-1.35,2.1,.45,3.8),12.95,13.12));loose(DARK,PLAIN,()=>k.lid(W.box(-1.05,2.4,.15,3.5),13.33))
    // Steps to the two doors in the corners of the court.
    k.using({ink:'#b5aa98',kind:ASHLAR},()=>{for(const [c,d] of [[13.2,-1],[-13.6,1]])for(let i=0;i<4;i++)k.solid(W.box(Y,c-.8-(d>0?0:i*.35),Y+1.5,c+.8+(d>0?i*.35:0)),-.2,.88-i*.24)})
    for(const s of [-1,1])loose(LEAD,PLAIN,()=>k.beam([...W.P(0,-15)].flatMap((v,i)=>i?[11.2,v]:[v]),[...W.P(0,15)].flatMap((v,i)=>i?[11.2,v]:[v]),.2,.3))
  })
}

function north(k,t){
  const N=-23.3,S=-15.1,E=6.5,A=-17,B=27,{loose,block}=t
  k.using(story(['North wing','Nordflügel'],['Stables and service rooms were in this wing. A small porch of stone leads down from the court.','In diesem Flügel lagen Stall und Wirtschaftsräume. Ein kleiner Vorbau aus Stein führt vom Hof hinein.']),()=>{
    const s=t.south(S,A,B),n=t.north(N,A,B),up=[[-9.4,4.45,.8,1.35],[-7.2,4.45,.8,1.35],[-2.4,4.45,1.25,1.4],[1.6,4.45,1.25,1.4],[5.4,4.45,1.25,1.4]],low=[[-9.4,1,.8,2.1],[-7.2,1,.8,2.1],[1.6,.7,1.3,2.5],[5.4,.7,1.3,2.5]],hid=[[-10,3.6,1.1,1.5],[-3,3.6,1.1,1.5],[8,3.6,1.1,1.5],[17,3.6,1.1,1.5]],op=[]
    for(const [c,y,w,h] of [...up,...low])op.push(...t.framed(s,c,y,w,h,{cross:w>1,rows:h>2?5:3,cols:2,rim:.08}));op.push(...t.framed(s,-2.4,.45,1.35,2.75,{door:true,rows:5}));for(const [c,y,w,h] of hid)op.push(...t.framed(n,c,y,w,h,{cols:2,rows:3}));op.push([s.at(s.c(16)),1.3,'rect',.3,1.1,.4,'dark'])
    k.solid(box(A,N,B,S),-.2,E,{openings:op});net(t,k,s,.1,E-.15,[...gapsOf(s,[...up,...low,[-2.4,.4,1.4,2.8]]),[s.c(12.4)-1.9,s.c(12.4)+1.9,0,3.7]]);net(t,k,n,.1,E-.15,gapsOf(n,hid),{every:1.1});for(const f of [s,n])t.belt(f,[[E-.22,.22,.14]])
    k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(A,N-.35,B,S),-4,-.05));t.along(A-2,N,B,S,E,10.6,{over:.35})
    for(const u of [-6.6,2])t.flue(u,-19.2,1.4,1.5,9.5,12.9)
    const a=10.9,b=13.9,V=-12.9,f=t.south(V,a,b);k.using({ink:'#cbbda0',kind:ASHLAR},()=>k.solid(box(a,S,b,V),-.2,2.9,{openings:[[f.at(1.5),0,'round',1.2,2.3,.8,'dark']]}));t.belt(f,[[2.7,.22,.12]]);t.hip([P(b,S),P(a,S),P(a,V),P(b,V)],P(12.42,S+.7),P(12.38,S+.7),2.9,5.7,{over:.25})
    loose('#5f7a3c',LEAVES,()=>{for(let i=0;i<7;i++){const u=s.c(15)+i*1.25;block(s,u,u+1.3,2.6+(i%3)*.25,3.9+(i%2)*.35,.35)}for(let i=0;i<9;i++){const u=s.c(9.3)+(i*5%4)*.42;block(s,u,u+.7,1+i*.3,1.45+i*.3,.12+(i%3)*.06)}})
    // Steps to the door.
    k.using({ink:'#b5aa98',kind:ASHLAR},()=>{for(let i=0;i<3;i++)k.solid(box(-4.4-i*.4,S,-.4+i*.4,S+1+i*.4),-.2,.42-i*.18)})
  })
}

function south(k,t){
  const N=15.35,S=26.6,E=6.5,A=-17,B=19.4,M=18.6,{loose,block}=t
  k.using(story(['South wing with its arcade','Südflügel mit Laubengang'],['Round arches carry a closed corridor on the side of the court. Towards the pond the wing is plastered; a sundial hangs between the windows.','Zur Hofseite tragen Rundbögen einen geschlossenen Gang. Zum Weiher hin ist der Flügel verputzt; zwischen den Fenstern hängt eine Sonnenuhr.']),()=>{
    const s=t.south(S,A,B),n=t.north(N,A+1.2,11.6),back=t.north(M,A+1.2,11.6),op=[],cols=[-13.3,-10.8,-4.7,-2.3,0,7.4,11.6]
    for(const c of cols)op.push(...t.framed(s,c,4,1.1,1.85,{cross:c<7,rows:4,cols:2}),...t.framed(s,c,.75,1.1,1.95,{cross:c<7,rows:4,cols:2}));op.push(...t.framed(s,14.6,4.1,.85,1.6,{rows:3,cols:2}))
    k.using({ink:CREAM,kind:PLASTER},()=>{k.solid(box(A,M,B,S),-.2,E,{openings:[...op,...[-9.9,-3.2,7,10.4].map(c=>[back.at(back.c(c)),.05,'rect',1.2,2.4,.25,'door'])]})})
    t.belt(s,[[E-.22,.24,.16]]);k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(A,M,B,S+.35),-4,-.02));loose('#c8bda6',PLAIN,()=>block(s,0,s.long,-.05,.1,.4))
    // Sundial.
    const d=s.c(3.6);loose('#f0ebdd',PLAIN,()=>{block(s,d-1.05,d+1.05,2.9,5.1,.05);t.slab(s,t.arcs(d,5.1,1.5,.55,10),.05,-.02)});loose('#b98474',PLAIN,()=>{for(let i=0;i<9;i++){const a=(200+i*17.5)/57.3;k.beam(t.spot(s,d+Math.cos(a)*.25,.07,4.7+Math.sin(a)*.25),t.spot(s,d+Math.cos(a)*.9,.07,4.7+Math.sin(a)*1.4),.03)}for(const [a,b,c,e] of [[-1.05,1.05,2.9,2.97],[-1.05,1.05,5.03,5.1],[-1.05,-.98,2.9,5.1],[.98,1.05,2.9,5.1]])block(s,d+a,d+b,c,e,.07)});loose(DARK,IRON,()=>k.beam(t.spot(s,d,.05,4.75),t.spot(s,d,.6,4.2),.04))
    // Arcade: eight bays on columns, the corridor above with strips of stone.
    const bays=8,L=n.long,W1=L/bays,r=W1/2-.27,mid=n.at(L/2,-.22),F=frame(mid[0],mid[1],Math.atan2(n.d[0],-n.d[1])*57.29578),arch=i=>{const c=-L/2+(i+.5)*W1;return [[c-r,0],...Array.from({length:11},(_,j)=>{const a=Math.PI-j/10*Math.PI;return [c+Math.cos(a)*r,1.75+Math.sin(a)*r]}),[c+r,0]]}
    k.using({ink:STONE,kind:ASHLAR},()=>k.plate(F,[[-L/2,-.1],...Array.from({length:bays},(_,i)=>arch(i)).flat().map(([a,b])=>[a,b||-.1]),[L/2,-.1],[L/2,3.62],[-L/2,3.62]],[],.44))
    loose('#d6cab0',PLAIN,()=>{for(let i=0;i<=bays;i++){const u=Math.max(.27,Math.min(L-.27,i*W1));block(n,u-.36,u+.36,1.6,1.8,.1);block(n,u-.36,u+.36,-.1,.35,.1)}for(let i=0;i<bays;i++)t.m.arch(n,(i+.5)*W1,1.75,1.75,r,.2,.05,12)})
    const wins=[.5,2.5,4.5,6.5].map(i=>i*W1),uo=wins.flatMap(u=>t.win(n,11.6-(L-u),3.95,1.15,1.95,{hood:'none',rim:.14,rows:4,cols:2,sill:false}));k.solid(box(A+1.2,N,11.6,M+.1),3.6,E,{openings:uo});net(t,k,n,3.7,E-.1,wins.map(u=>[L-u-.85,L-u+.85,3.7,E]))
    loose(STONE,PLAIN,()=>{for(let i=0;i<=bays;i++){const u=Math.max(.15,Math.min(L-.15,i*W1));block(n,u-.15,u+.15,3.6,E,.05)}for(const u of wins)for(const q of [-1,1])block(n,L-u+q*.72-.14,L-u+q*.72+.14,3.6,E,.05);block(n,0,L,3.5,3.72,.1);block(n,0,L,E-.25,E,.14);block(n,0,L,4.95,5.07,.04)})
    loose('#567236',LEAVES,()=>{for(let i=0;i<12;i++){const u=L-(3.4+i*.95);block(n,L-u-.55,L-u+.55,2.7+(i*7%3)*.2,4+(i*5%4)*.22,.4)}block(n,L-7.6,L-5.6,.2,3.4,.45)})
    // East of the stair the wall steps back; a wooden balcony closes the end below the roof.
    k.using({ink:BRICKS},()=>k.solid(box(15.4,16.9,B-1.5,M+.1),-.2,E));loose('#7a3f3c',WOOD,()=>{k.solid(box(B-1.5,17,B+.9,20),2.9,3.05);for(const v of [17.1,18.3,19.6])k.beam(spotAt(B+.8,-.1,v),spotAt(B+.8,6.4,v),.16);k.beam(spotAt(B+.8,3.95,17.1),spotAt(B+.8,3.95,19.8),.1);for(let i=0;i<10;i++)k.beam(spotAt(B+.8,3.05,17.2+i*.27),spotAt(B+.8,3.9,17.2+i*.27),.05);k.beam(spotAt(B-1.4,3.95,17.05),spotAt(B+.8,3.95,17.05),.1);k.beam(spotAt(B-1.4,6.3,17.05),spotAt(B+.8,6.3,17.05),.16)})
    t.along(A-2,N,B+1,S,E,11.25,{over:.35,mid:22.1});loose(OAK,WOOD,()=>k.solid(box(A,N+.1,B+1,S-.1),E-.02,E+.05))
    k.using({ink:CREAM,kind:PLASTER},()=>t.end(t.east(B+.9,N,S),E,11.1,.4,S-22.1))
    for(const [u,v] of [[-3.9,21.4],[6.2,22.4]])t.flue(u,v,1.5,1.5,9.8,13.4)
    // Round windows in the roof over the corridor.
    for(const u of [-14.2,-8.9,-3.6,1.9,7.4]){const f=t.north(16.5,u-.6,u+.6),q=f.at;k.using({ink:STONE,kind:ASHLAR},()=>k.solid([q(0),q(1.2),q(1.2,-2.2),q(0,-2.2)],7,8.95,{openings:[[q(.6),7.75,'ring',.62,.85,.25,'pane']]}));loose('#4a3636',PLAIN,()=>t.slab(f,Array.from({length:14},(_,i)=>[.6+Math.cos(i/14*6.2832)*.32,8.18+Math.sin(i/14*6.2832)*.42]),.03,-.02));loose(STONE,PLAIN,()=>{t.m.arch(f,.6,8.18,8.18,.33,.14,.07,14,0,360);t.slab(f,t.arcs(.6,8.9,1.5,.36,8),.12,-.2)});t.hip([q(0,-.1),q(0,-2.4),q(1.2,-2.4),q(1.2,-.1)],q(.6,-.1),q(.6,-2.4),8.9,9.25,{over:.12,gables:[1,1]})}
  })
  k.using(story(['Stair tower','Treppenturm'],['The stair of the south wing climbs in an eight-sided tower. Stones long and short frame its corners.','Die Treppe des Südflügels steigt in einem achteckigen Turm auf. Lange und kurze Steine fassen seine Ecken.']),()=>{
    const [x,z]=P(13.7,15.5),r=2.35,R=round(x,z,r,8,bear(22.5)),T=9.5,op=[],faces=[0,45,90,270,315].map(b=>[b,t.m,b]);const list=[]
    for(const b of [0,45,90,270,315]){const a=(bear(b))/57.29578,c=[x+Math.sin(a)*r*.924,z-Math.cos(a)*r*.924],l=r*.765,d=[-Math.cos(a),-Math.sin(a)],f=t.o.spot&&{...faceFrom([c[0]-d[0]*l/2,c[1]-d[1]*l/2],[c[0]+d[0]*l/2,c[1]+d[1]*l/2])};list.push([b,f])}
    for(const [b,f] of list)for(const y of b===0?[5.2]:b===45?[7.4,1.4]:b===315?[2.6]:b===90?[7.4]:[])op.push(...t.win(f,f.long/2,y,.62,1.15,{hood:'none',rim:.14,cols:2,rows:3}))
    k.solid(R,-.2,T,{openings:op});for(const [b,f] of list){net(t,k,f,.4,T-.2,(b===0?[5.2]:b===45?[7.4,1.4]:b===315?[2.6]:b===90?[7.4]:[]).map(y=>[.3,f.long-.3,y-.3,y+1.5]),{every:.6});for(const [u,q] of [[0,1],[f.long,-1]])t.teeth(f,u,q,0,T-.2,{w:.42,h:.36,out:.03});t.belt(f,[[5.9,.2,.1],[T-.25,.28,.18],[-.05,.35,.1]])}
    t.o.bell(x,z,[[r+.3,T-.05],[r*.8,11],[r*.42,13.9],[.06,17]],{n:8});for(const b of [45,315]){const a=bear(b)/57.3,q=frame(x+Math.sin(a)*1.75,z-Math.cos(a)*1.75,bear(b));loose('#7a3f3c',WOOD,()=>k.box(q,.8,.55,10.9,11.6))}t.point(x,z,16.9,1.8)
  })
}
const faceFrom=([x0,z0],[x1,z1])=>{const long=Math.hypot(x1-x0,z1-z0),d=[(x1-x0)/long,(z1-z0)/long],n=[-d[1],d[0]],f={long,d,n,at:(u,o=0)=>[x0+d[0]*u+n[0]*o,z0+d[1]*u+n[1]*o]};f.part=(a,b,o=0)=>faceFrom(f.at(a,o),f.at(b,o));return f}

function corners(k,t){
  const {loose}=t,foot=(x,z,r)=>{k.using({ink:ROUGH,kind:RUBBLE},()=>k.cone(x,z,r+.45,r+.22,-4,0,44));loose('#c4b9a4',PLAIN,()=>k.cone(x,z,r+.27,r+.1,0,.16,44))},roof=(x,z,r,y,top)=>{t.o.bell(x,z,[[r+.38,y-.08],[r*.8,y+(top-y)*.21],[.08,top]],{n:44});loose(LEAD,PLAIN,()=>k.cone(x,z,.3,.05,top-.55,top+.2,10));t.point(x,z,top,2.2)},eave=(x,z,r,y)=>loose(STONE,PLAIN,()=>k.cone(x,z,r+.04,r+.2,y-.3,y,44))
  k.using(story(['Chapel tower','Kapellenturm'],['The tower at the south-west corner holds the chapel, lit by tall pointed windows. During repairs in 1989 the Ten Commandments in gold letters came to light there, from the time when the family was Protestant.','Der Turm an der Südwestecke birgt die Kapelle mit hohen Spitzbogenfenstern. Bei Arbeiten kamen dort 1989 die Zehn Gebote in goldenen Buchstaben zutage, aus der Zeit, als die Familie protestantisch war.']),()=>{
    const [x,z]=P(-21.7,23),r=5.2,T=11.3,tall=[bear(268),bear(168)],op=[]
    const small=[[250,10,.6,.5,{hood:'none',rim:.2}],[50,10,.6,.5,{hood:'none',rim:.2}]]
    for(const b of tall){const f=t.m&&sideOf(x,z,r,b,2.2),c=1.1;op.push([f.at(c),3.4,'pointed',1.5,3.4,.4,'pane']);loose(STONE,PLAIN,()=>{for(let y=3.2,i=0;y<5.6;y+=.42,i++)for(const q of [-1,1]){const l=i%2?.28:.5,u=c+q*(.75+l/2);t.block(f,u-l/2,u+l/2,y,Math.min(y+.42,5.7),.06)}const a=.75,h=1.3;for(const q of [-1,1])for(let i=0;i<6;i++){const e=j=>{const w=j/6*Math.PI/3;return [c+q*(a-2*a*(1-Math.cos(w))),5.5+2*a*Math.sin(w)]},[p,s]=[e(i),e(i+1)];k.beam(t.spot(f,p[0]+q*.12,0,p[1]),t.spot(f,s[0]+q*.12,0,s[1]+.06),.32,.14)}
      t.block(f,c-1.1,c+1.1,3.12,3.4,.14);t.block(f,c-.05,c+.05,3.4,6,-.1,-.3);for(const q of [-1,1])for(let i=0;i<5;i++){const e=j=>{const w=j/5*Math.PI;return [c+q*.375+Math.cos(w)*.33,5.25+Math.sin(w)*.5]},[p,s]=[e(i),e(i+1)];k.beam(t.spot(f,p[0],-.18,p[1]),t.spot(f,s[0],-.18,s[1]),.09)}t.m.arch(f,c,6,6,.27,.08,-.12,12,0,360)})}
    const flats=[...tall.map(b=>[b,2.2])],o2=[];for(const [b,y,w,h] of small){const f=sideOf(x,z,r,bear(b),1.4);flats.push([bear(b),1.4]);o2.push(...t.win(f,.7,y,w,h,{hood:'none',rim:.18,rows:1,cols:2}))}
    k.solid(drumOf(x,z,r,flats),-.1,T,{openings:[...op,...o2]});netRound(t,k,x,z,r,.3,T-.4,[...tall.map(b=>[(b+360)%360,16,3,7.3]),...small.map(([b])=>[bear(b),11,9.6,10.9])],58);loose(BRICKS,BRICK,()=>k.cone(x,z,r+.02,r+.14,2.75,2.95,44));eave(x,z,r,T);foot(x,z,r);roof(x,z,r,T,20.4)})
  k.using(story(['North-west tower','Nordwestturm'],['Round corner towers from the older fortress were kept when the castle was built anew after 1500.','Runde Ecktürme der älteren Burg blieben stehen, als man das Schloss nach 1500 neu errichtete.']),()=>{
    const q={hood:'none',rim:.18},L=[[318,1,1.1,1.8,{...q,cross:1}],[318,4.9,1.1,1.9,{...q,cross:1}],[318,8.6,1.1,1.6,{...q,cross:1}],[262,10.2,.6,.5,{...q,rows:1,cols:2}],[130,10.2,.6,.5,{...q,rows:1,cols:2}]],[x,z]=t.tower(-20.4,-20,5.05,-.1,11.5,L,{n:44,kind:BRICK});netRound(t,k,x,z,5.05,.3,11.1,[[bear(318),13,.5,11],[bear(262),11,9.8,11.1],[bear(130),11,9.8,11.1]],58);eave(x,z,5.05,11.5);foot(x,z,5.05);roof(x,z,5.05,11.5,21.2)})
  k.using({ink:GREY,kind:PLASTER},()=>{
    k.using(story(['South-east tower','Südostturm'],['Plaster covers the towers on the side of the gate.','Auf der Seite des Tores sind die Türme verputzt.']),()=>{const q={hood:'none',rim:.16,rows:2,cols:2},[x,z]=t.tower(22,23.3,4.5,-.1,9.5,[[165,5.3,.7,1.05,q],[92,5.3,.7,1.05,q],[132,.8,.4,.45,{slit:1}]],{n:44,ink:GREY,kind:PLASTER});eave(x,z,4.5,9.5);foot(x,z,4.5);roof(x,z,4.5,9.5,15.4)})
    k.using(story(['North-east tower with its lantern','Nordostturm mit Laterne'],['An open lantern of slate and lead crowns the shortened roof of this tower.','Eine offene Laterne aus Schiefer und Blei krönt das gekappte Dach dieses Turms.']),()=>{const q={hood:'none',rim:.16,rows:2,cols:2},[x,z]=t.tower(28.6,-19.9,4.05,-.1,9.9,[[90,5.6,.7,1,q],[190,2,.9,2.1,{hood:'none',rim:.16,door:'wood'}],[20,5.6,.7,1,q]],{n:40,ink:GREY,kind:PLASTER});eave(x,z,4.05,9.9);foot(x,z,4.05);t.o.bell(x,z,[[4.45,9.8],[3,11.9],[1.75,14.05]],{n:40});loose(LEAD,PLAIN,()=>k.cone(x,z,1.95,1.95,14,14.15,24))
      loose('#565c62',IRON,()=>{for(let i=0;i<16;i++){const a=i*.3927,b=a+.3927,e=(w,y)=>[x+Math.sin(w)*1.85,y,z-Math.cos(w)*1.85];k.beam(e(a,14.1),e(a,15.1),.05);k.beam(e(a,15.1),e(b,15.1),.06)}for(let i=0;i<6;i++){const a=i*1.0472,q=[x+Math.sin(a)*.85,z-Math.cos(a)*.85];k.beam([q[0],14.1,q[1]],[q[0],16.6,q[1]],.18)}k.cone(x,z,.98,.98,14.1,14.75,12)});loose(SLATES,PLAIN,()=>k.cone(x,z,1.05,1.05,16.3,16.65,18));t.o.bell(x,z,[[1.2,16.6],[1.05,17.2],[.7,17.8],[.2,18.2]],{n:18});t.point(x,z,18.1,1.3)})
  })
}
const sideOf=(x,z,r,b,w)=>{const a=b/57.29578,e=Math.sqrt(r*r-w*w/4),c=[x+Math.sin(a)*e,z-Math.cos(a)*e],d=[-Math.cos(a)*w/2,-Math.sin(a)*w/2];return faceFrom([c[0]-d[0],c[1]-d[1]],[c[0]+d[0],c[1]+d[1]])}
const drumOf=(x,z,r,flats,n=44)=>{const near=(a,b)=>Math.abs(((a-b)%360+540)%360-180),half=w=>Math.asin(w/2/r)*57.2958,on=Array.from({length:n},(_,i)=>i*360/n).filter(a=>!flats.some(([b,w])=>near(a,b)<half(w)+1)),all=[...on,...flats.flatMap(([b,w])=>[(b-half(w)+360)%360,(b+half(w)+360)%360])].sort((a,b)=>b-a);return all.map(a=>[x+r*Math.sin(a/57.29578),z-r*Math.cos(a/57.29578)])}

function gate(k,g){
  const {loose,block}=g,T=13.4,H=5.9,A=-9.2,q={hood:'none',rim:.14,rows:2,cols:2},Q=G.P
  k.using({ink:GREY,kind:PLASTER,...story(['Gatehouse','Torhaus'],['The gatehouse stands alone between the wings. Beams in three slots raised the drawbridges for carts and for people on foot. Servants lived in the upper rooms.','Das Torhaus steht frei zwischen den Flügeln. Balken in drei Schlitzen hoben die Zugbrücken für Wagen und für Fußgänger. In den oberen Räumen wohnten Bedienstete.'])},()=>{
    const e=g.east(0,-H,H),w=g.west(A,-H,H),s=g.south(H,A,0),n=g.north(-H,A,0),op=[],way=-.8
    op.push([e.at(e.c(way)),.05,'round',2.1,3,1.2,'dark'],[e.at(e.c(1.75)),.05,'rect',.8,2.05,.8,'dark'])
    op.push(...g.framed(e,-.2,7.8,1.7,1.9,lit({rows:3,rim:.12})));for(const [c,y] of [[-3.4,5.1],[3.5,5.1],[-3.2,1.5],[3.6,1.3]])op.push(...g.win(e,c,y,c<-3&&y<2?.6:.35,c<-3&&y<2?.75:.6,{...q,rim:.12,cols:1}))
    op.push([w.at(w.c(-1)),.05,'round',2.4,3.2,1.2,'dark']);for(const [c,y,a,h] of [[.2,8,1.25,1.9],[.2,11.2,1.25,1.6],[-4.6,8,.7,1.5],[-4.6,11.2,.7,1.2],[-4.6,4.7,.6,1.1]])op.push(...g.framed(w,c,y,a,h,{cross:a>1,cols:2,rows:3,tooth:.45}))
    for(const [c,y,a,h] of [[-6.6,10.6,.8,1.2],[-6.6,7.4,.8,1.1],[-3.4,4.2,1,1.4]])op.push(...g.framed(s,c,y,a,h,{cols:2,rows:3,tooth:.4}));op.push([s.at(s.c(-2.6)),.3,'round',1.1,2.2,.4,'door']);for(const [c,y] of [[-6.6,10.6],[-6.6,7.4],[-4,4.4]])op.push(...g.framed(n,c,y,.8,1.2,{cols:2,rows:3,tooth:.4}))
    k.solid(G.box(A,-H,0,H),-.2,T,{openings:op});k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(G.box(A,-H-.15,.2,H+.15),-4,-.05))
    loose(STONE,PLAIN,()=>{g.m.arch(e,e.c(way),1.95,1.95,1.05,.3,.07,12);g.m.arch(w,w.c(-1),2,2,1.2,.3,.07,12);block(e,e.c(1.75)-.6,e.c(1.75)+.6,2.1,2.35,.07);for(const c of [2.3,1.15,-2.05])for(let y=c>0?2.6:.2,i=0;y<7.3;y+=.4,i++)block(e,e.c(c)-(i%2?.5:.35),e.c(c)+(i%2?.35:.5),y,y+.38,.03)})
    // Slots and beams of the drawbridges.
    for(const c of [2.15,.75,-1.95]){const u=e.c(c);loose(DARK,PLAIN,()=>block(e,u-.15,u+.15,3.7,7.2,.045));loose('#4b3d33',WOOD,()=>k.beam(g.spot(e,u,-.2,3.75),g.spot(e,u,3.1,4.45),.26,.28))}
    loose('#4b3d33',IRON,()=>{k.beam(g.spot(e,e.c(.75),3,4.45),g.spot(e,e.c(-1.95),3,4.45),.16);for(const c of [.75,-1.95])for(let i=0;i<6;i++)k.beam(g.spot(e,e.c(c),3,4.4-i*.72),g.spot(e,e.c(c),3,3.7-i*.72),.05)})
    for(const f of [e,w,s,n]){g.belt(f,[[T-.28,.3,.26]]);loose('#cbb98c',PLAIN,()=>{for(let u=.3;u<f.long-.2;u+=.42)block(f,u-.1,u+.1,T-.55,T-.27,.2)})}
    const C=[Q(0,H),Q(A,H),Q(A,-H),Q(0,-H)];g.o.hip([Q(0,-H),Q(0,H),Q(A,H),Q(A,-H)],Q(-4.75,-1.45),Q(-4.75,1.45),T,19.2,{over:.4})
    loose('#7d8792',IRON,()=>{for(let i=0;i<9;i++){const [x,z]=Q(-4.75,-1.4+i*.35);k.beam([x,19.2,z],[x,19.85,z],.05);k.cone(x,z,.1,.02,19.75,20.05,5)}const a=Q(-4.75,-1.4),b=Q(-4.75,1.4);k.beam([a[0],19.6,a[1]],[b[0],19.6,b[1]],.05)});for(const b of [-1.45,1.45]){const [x,z]=Q(-4.75,b);g.point(x,z,19.4,2.2)}
    for(const b of [-5.05,5.05])g.flue(-4.4,b,1.7,.95,12.5,20)
    g.dorm(e,-.2,T-1.75,{w:1.7,h:2,side:.42,foot:.05,deep:2.6,out:.04,top:'gable',crest:1.3,cross:true,head:.3});for(const [c,y,h] of [[-1.4,15.7-1.75+.15,1],[1,14.1,1],[-.2,15.3,1.3]])g.o.pinnacle(...g.spot(e,e.c(c),-.05,y),h,.15);loose(STONE,PLAIN,()=>block(e,e.c(-.2)-1.3,e.c(-.2)+1.3,10.8,11.55,.05))
    for(const b of [-5.85,5.85]){const out=b<0?20:160,[x,z]=g.tower(0,b,1.65,-.1,14.9,[[90,12.1,.5,.65,q],[90,8.3,.5,.65,q],[90,2.8,.4,.4,{slit:1}],[out,12.1,.5,.65,q],[out,5,.5,.65,q]],{n:24,ink:GREY,kind:PLASTER});k.using({ink:ROUGH,kind:RUBBLE},()=>k.cone(x,z,2.05,1.85,-4,0,28));loose('#c4b9a4',PLAIN,()=>k.cone(x,z,1.9,1.72,0,.14,28));loose(STONE,PLAIN,()=>k.cone(x,z,1.68,1.86,14.62,14.9,28));g.o.bell(x,z,[[2,14.8],[1.4,16.1],[.06,19]],{n:28});g.point(x,z,18.9,1.4)}
  })
}

/** Pavilions of the forecourt under slate and the long farm under tiles: outlines and ridges from the laser, windows by rule. */
function farm(k,ground){
  for(const [x,z,l,w,turn,rise,tile] of [[91,-16.2,18.5,6,9,2.6,0],[81.5,36.8,15,5.6,11,3.4,0],[63,54,33,8.6,100,4.9,1],[82.2,51.8,12,6.6,104,3.2,1],[73.4,72,25,7.6,10,4,1],[52.5,71.8,14.5,8,103,2.9,1]]){
    const f=frame(x,z,turn),y=ground(x,z)+(tile?3.1:2.7),n=Math.floor(l/5),o=[];for(let i=0;i<n;i++)for(const q of [-1,1]){const c=at(f,-l/2+(i+.5)*l/n,q*w/2),big=i%3===1;o.push([c,y-(tile?3:2.6)+(big?0:1.1),'rect',big?1.3:.8,big?2.2:1.1,.2,big?'door':'pane'])}
    k.using({ink:tile?'#cdb9a0':BRICKS,kind:tile?PLASTER:BRICK},()=>k.solid(rect(f,l,w),y-4,y,{openings:o}));k.using({ink:tile?'#a8735a':SLATES,kind:tile?TILES:SLATE},()=>k.roof(f,l,w,y,rise,{over:.35,gable:{ink:tile?'#cdb9a0':BRICKS,kind:tile?PLASTER:BRICK}}))
  }
}
function bridges(k,t,g){
  const {loose}=t,span=(l,T,F,width,ink,holes,y=.15,rail=.95,kind=RUBBLE)=>{
    // Two walls with arches, the way between them.
    const e=width/2-.2,plate=o=>{const [x,z]=T(l/2,o),[a,b]=T(l/2+1,o),turn=Math.atan2(a-x,-(b-z))*57.29578;k.plate(frame(x,z,turn),[[-l/2,-4],...holes.flatMap(([c,r])=>[[c-l/2-r,-4],...Array.from({length:9},(_,i)=>{const w=Math.PI-i/8*Math.PI;return [c-l/2+Math.cos(w)*r,-2+Math.sin(w)*r*.8]}),[c-l/2+r,-4]]),[l/2,-4],[l/2,y+rail],[-l/2,y+rail]],[],.42)}
    k.using({ink,kind},()=>{plate(e);plate(-e)});loose('#c9bfae',PLAIN,()=>{for(const o of [e,-e])k.solid([T(0,o-.27),T(l,o-.27),T(l,o+.27),T(0,o+.27)],y+rail-.02,y+rail+.12)})
    k.using({ink:'#a8998a',kind:RUBBLE},()=>{const n=holes.length;for(let i=0;i<=n;i++){const a=i?holes[i-1][0]+holes[i-1][1]:0,b=i<n?holes[i][0]-holes[i][1]:l;k.solid([T(a,-e),T(b,-e),T(b,e),T(a,e)],-4,-.3)}k.solid([T(0,-e),T(l,-e),T(l,e),T(0,e)],-.35,y,{top:['#c3b8a3',PAVING]})})}
  k.using(story(['Bridge to the gate','Brücke zum Tor'],['Three arches carry the way across the moat to the drawbridge.','Drei Bögen tragen den Weg über den Graben zur Zugbrücke.']),()=>{
    span(11.6,(a,b)=>G.P(3.2+a,b+.35),0,4.6,ROUGH,[[2.2,1.3],[5.8,1.5],[9.6,1.3]],.1);loose(OAK,WOOD,()=>{k.solid(G.box(0,-1.9,3.3,.5),-.1,.08);k.solid(G.box(0,1.25,3.3,2.25),-.1,.08)})
    loose('#b5764f',PLAIN,()=>{for(const b of [-3.4,4.1]){const [x,z]=G.P(16.6,b);k.cone(x,z,.35,.55,-.1,.7,10)}});loose(HEDGE,LEAVES,()=>{for(const b of [-3.4,4.1]){const [x,z]=G.P(16.6,b);k.cone(x,z,.45,.7,.65,1.1,10);k.cone(x,z,.7,.35,1.1,1.7,10)}})})
  k.using(story(['Bridge to the garden','Brücke zum Garten'],['A small bridge of brick leads from the chapel corner into the garden.','Eine kleine Brücke aus Ziegeln führt von der Kapellenecke in den Garten.']),()=>{
    span(16.6,(a,b)=>P(-42.2+a,15.75+b),0,2.3,'#b98f7c',[[5,1.9],[11.5,1.9]],.3,.8,BRICK);k.using({ink:'#b5aa98',kind:ASHLAR},()=>{const [x,z]=P(-42.3,15.75);for(let i=0;i<3;i++)k.cone(x,z,1.7+i*.45,1.7+i*.45,-.4,.28-i*.13,24)})
    for(const v of [12.2,19.3]){const [x,z]=P(-43.8,v);loose(HEDGE,LEAVES,()=>{k.cone(x,z,.95,1.05,-.1,1.6,14);k.cone(x,z,1.05,.6,1.6,2.1,14)})}})
}

function garden(k,t,p){
  const {loose}=t,BOX='#55703d',EARTH_='#94836e',LAWN='#7c9450',PURPLE='#8577a6'
  // Each square of the garden between its four corners [x, z]: north-west, north-east, south-east, south-west; s runs east, t south.
  const field=(a,b,c,d)=>(s,t)=>[0,1].map(i=>(a[i]*(1-s)+b[i]*s)*(1-t)+(d[i]*(1-s)+c[i]*s)*t)
  const bed=(q,pts,ink,y=.16,h=.4)=>{const r=pts.map(e=>q(...e)),m=[0,1].map(i=>r.reduce((s,e)=>s+e[i]/r.length,0)),n=r.map(e=>e.map((v,i)=>{const l=Math.hypot(e[0]-m[0],e[1]-m[1]);return v-(v-m[i])/l*.5}));loose(ink,h>.45||ink===LAWN?LEAVES:CLOTH,()=>k.lid(n,y+.1));loose(BOX,LEAVES,()=>{for(let i=0;i<r.length;i++){const j=(i+1)%r.length;k.beam([r[i][0],h/2,r[i][1]],[r[j][0],h/2,r[j][1]],.4,h)}})}
  const hedge=(q,high=1.15,w=1)=>loose(HEDGE,LEAVES,()=>{const c=[[0,0],[1,0],[1,1],[0,1]];for(let i=0;i<4;i++){const a=c[i],b=c[(i+1)%4],m=(e)=>q(a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e);for(const [e,f] of [[0,.45],[.55,1]]){const [A,B]=[m(e),m(f)];k.beam([A[0],high/2-.1,A[1]],[B[0],high/2-.1,B[1]],w,high+.2)}const [x,z]=q(...a);k.cone(x,z,.8,.75,0,high,8);k.cone(x,z,.75,.08,high,high+1.4,8)}})
  k.using(story(['Renaissance garden','Renaissancegarten'],['Six squares make up the garden west of the moat: beds in patterns behind clipped box, a maze of yew, kitchen beds and lawns with benches. An obelisk marks the middle of the first square.','Sechs Quadrate bilden den Garten westlich des Grabens: Beete in Mustern hinter geschnittenem Buchs, ein Irrgarten aus Eiben, Küchenbeete und Rasen mit Bänken. Ein Obelisk steht in der Mitte des ersten Quadrats.']),()=>{
    const A=field([-70,-37],[-48.5,-31],[-50,-9],[-73,-14.5]),B=field([-97,-44],[-74.5,-38.5],[-77.5,-15],[-100.5,-20.5]),C=field([-124,-51],[-101.5,-45],[-105.5,-20.5],[-128,-25]),E=field([-74.5,-8.5],[-51,-3],[-53.5,18],[-77,14.5]),M=field([-102,-14],[-79.5,-9],[-82.5,14.5],[-105.5,11]),L=field([-129,-18.5],[-107,-14.5],[-111.5,10],[-134,6.5])
    for(const [q,h] of [[A,1.15],[B,.9],[C,.9],[E,.9],[M,1.7],[L,.9]])hedge(q,h)
    // Diamonds and triangles around a square with the obelisk.
    const turn=(pts,n)=>pts.map(([s,t])=>{for(let i=0;i<n;i++)[s,t]=[1-t,s];return [s,t]})
    for(let n=0;n<4;n++){bed(A,turn([[.5,.15],[.7,.35],[.62,.37],[.38,.37],[.3,.35]],n),EARTH_);bed(A,turn([[.12,.1],[.42,.1],[.3,.22]],n),EARTH_);bed(A,turn([[.1,.14],[.22,.28],[.1,.42]],n),EARTH_);bed(A,turn([[.4,.41],[.48,.41],[.48,.45],[.44,.45],[.44,.48],[.4,.48]],n),LAWN)}
    const [ox,oz]=A(.5,.5);loose('#d8d0bd',PLAIN,()=>{k.box(frame(ox,oz,15),1.1,1.1,0,.9);k.box(frame(ox,oz,15),.8,.8,.9,1.1);k.cone(ox,oz,.42,.2,1.1,4.6,4);k.cone(ox,oz,.2,.02,4.6,4.95,4)})
    // Eight beds of lavender and roses around a stone basin, wooden pyramids for climbing plants among them.
    for(let n=0;n<4;n++){bed(B,turn([[.16,.1],[.44,.1],[.44,.38]],n),PURPLE,.35,.5);bed(B,turn([[.1,.16],[.38,.44],[.1,.44]],n),n%2?'#8a9a5c':PURPLE,.35,.5)
      const [x,z]=B(...turn([[.17,.33]],n)[0]);loose('#6b5b4a',WOOD,()=>{for(let i=0;i<4;i++){const a=i*1.5708;k.beam([x+Math.cos(a)*.55,0,z+Math.sin(a)*.55],[x,3.6,z],.07)}});loose(BOX,LEAVES,()=>k.cone(x,z,.4,.1,.1,2.4,7))}
    const [bx,bz]=B(.5,.5);loose('#c9c0ae',PLAIN,()=>{k.cone(bx,bz,2.1,2.1,-.1,.08,24);k.cone(bx,bz,1,1.35,.08,.55,20);k.cone(bx,bz,1.35,1.2,.55,.85,20);k.cone(bx,bz,1.4,1.4,.85,1.05,20)});loose('#4e5a55',PLAIN,()=>k.cone(bx,bz,1.05,1.05,1,1.07,18))
    // Nine lawns and beds.
    const cols=[[.12,.33],[.42,.67],[.76,.92]],rows=[[.12,.27],[.36,.68],[.77,.92]];for(const [i,[a,b]] of cols.entries())for(const [j,[c,d]] of rows.entries())bed(E,[[a,c],[b,c],[b,d],[a,d]],(i+j)%2?'#a08f74':'#86975a',.14,.3)
    // The maze: rings of yew around a tall tree.
    loose(HEDGE,LEAVES,()=>{for(const [r,g] of [[.44,0],[.37,30],[.3,0]])for(let q=0;q<4;q++)for(let i=0;i<8;i++){const e=j=>{const a=(q*90+g+7+j*9.5)/57.3;return M(.5+Math.sin(a)*r,.5-Math.cos(a)*r)},a=e(i),b=e(i+1);k.beam([a[0],.8,a[1]],[b[0],.8,b[1]],.8,1.8)}})
    const [mx,mz]=M(.5,.48);p.tree(mx,mz,{h:12.5,kind:'round',ink:'#4a6238'})
    for(const [a,b] of [[.17,.4],[.55,.8]])bed(C,[[a,.14],[b,.14],[b,.86],[a,.86]],'#a3927b',.14,.5);for(let i=0;i<9;i++)for(const s of [.22,.36,.61,.74]){const [x,z]=C(s,.2+i*.075);loose(i%3?LAWN:'#69854a',LEAVES,()=>k.cone(x,z,.5,.2,.1,.55,6))}
    bed(L,[[.18,.12],[.5,.12],[.5,.42],[.18,.42]],LAWN,.12,.5);bed(L,[[.56,.12],[.86,.12],[.86,.42],[.56,.42]],LAWN,.12,.5);bed(L,[[.14,.58],[.86,.58],[.86,.9],[.14,.9]],'#a89780',.12,.3)
    for(const [x,z,h] of [[-120,-23.5,6],[-110,-1,8]])p.tree(x,z,{h,kind:'round',ink:'#527040'})
    // Frames for climbing plants along both long sides, and the hedge with niches at the far end.
    const pergola=(a,b,n)=>{const at_=(e,o,y)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [a[0]+(b[0]-a[0])*e-(b[1]-a[1])/l*o,y,a[1]+(b[1]-a[1])*e+(b[0]-a[0])/l*o]};loose('#86765f',WOOD,()=>{for(let i=0;i<=n;i++){const e=i/n;for(const o of [-1.4,1.4])k.beam(at_(e,o,0),at_(e,o,2.3),.1);k.beam(at_(e,-1.4,2.3),at_(e,0,2.95),.08);k.beam(at_(e,0,2.95),at_(e,1.4,2.3),.08)}for(const [o,y] of [[-1.4,2.3],[1.4,2.3],[0,2.95]])k.beam(at_(0,o,y),at_(1,o,y),.08)});loose(BOX,LEAVES,()=>{for(let i=0;i<=n;i++)for(const o of [-1.4,1.4]){const [x,,z]=at_(i/n,o,0);k.cone(x,z,.4,.25,0,1.2+(i*7%5)*.25,6)}})}
    pergola([-125,-57.5],[-100,-51.5],7);pergola([-96,-49.5],[-73,-43],7);pergola([-70,-42],[-48,-35.5],7);pergola([-133,13.5],[-112,17],6);pergola([-107,18],[-83,21],7);pergola([-79,21.5],[-54,24],7)
    loose(HEDGE,LEAVES,()=>{for(let i=0;i<22;i++){const e=i/21,x=-131.5+e*-12,z=-60+e*73,f=frame(x,z,189);k.box(f,.9,3,-.2,2.6);k.box(frame(x-1.2,z,189),3.5,.8,-.2,2.6)}k.beam([-131.8,2.7,-61],[-143.8,2.7,14],2.6,.5)})
    loose('#d8d0bd',PLAIN,()=>{for(const v of [-28,-20,-11,-2,6,27]){const [x,z]=P(-41.5+(v<0?v*-.05:-v*.05)-1.6,v);k.box(frame(x,z,95),1.6,.5,.35,.5);k.box(frame(x,z,95),1.2,.35,-.1,.36)}})
  })
}

const eye=spotAt
export const castle=surveyed({
  id:'chamerolles',name:['Château de Chamerolles','Schloss Chamerolles'],place:['Chilleurs-aux-Bois, France','Chilleurs-aux-Bois, Frankreich'],spot:[2.164,48.0603],zero:120,survey:200,office:'fr',park:170,reach:240,woods:[60,0.25],themes:[['5',['Renaissance','Renaissance']]],
  clear:(x,z)=>Math.hypot(x,z)>190||clearOf([...BARE,MOAT,GARDEN])(x,z),
  level:[[INNER,BED],[GARDEN,-.08]],
  look:{loose:true,wall:['#d6c3ab',6],trim:'#e2d8c4',windows:{wide:.95,high:1.3,every:5,story:3},parts:[]},
  more,
  about:['The ground, the outlines and the heights of wings, towers and gatehouse come from the laser survey of the French mapping agency, the pattern of the garden from the aerial picture. The west and south fronts, the court and the gatehouse are drawn by hand after photographs, to about half a metre. Estimated are the outer side of the north wing, of which no photograph was at hand, and the heights of the stair tower and the lantern. The planting is simplified.','Gelände, Umrisse und Höhen von Flügeln, Türmen und Torhaus stammen aus der Laservermessung des französischen Kartenamts, das Muster des Gartens aus dem Luftbild. West- und Südfront, Hof und Torhaus sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Geschätzt sind die Außenseite des Nordflügels, von der keine Fotografie vorlag, sowie die Höhen des Treppenturms und der Laterne. Die Bepflanzung ist vereinfacht.'],
  stages:[[2026,['Today','Heute'],['The castle in its moat, with the garden laid out again to the west.','Das Schloss in seinem Wassergraben, mit dem neu angelegten Garten im Westen.']]],
  mini:{view:[eye(0,6,0),bear(135),24,150],foot:-5},home:[eye(0,5,1),bear(138),24,100],cover:[eye(1,5,0),bear(118),21,72],
  sights:[[['Gatehouse','Torhaus'],eye(28,8,2),bear(116),7,44],[['Garden front','Gartenfront'],eye(-24,6.5,1),bear(266),6,52],[['South wing and moat','Südflügel und Graben'],eye(4,5,24),bear(158),8,56],[['Court and arcade','Hof und Laubengang'],eye(-6,4.5,12),bear(38),9,30],[['Chapel tower','Kapellenturm'],eye(-22,7,20),bear(228),5,38],[['Gardens','Gärten'],[-86,0,-14],bear(92),34,92],[['From above','Von oben'],eye(-18,0,0),bear(180),50,170]],
  story:[['Lancelot du Lac, a chamberlain of King Louis XII, had the castle built between 1500 and 1530 on the site of an older fortress. Its moat and corner towers were kept.','Lancelot du Lac, Kammerherr König Ludwigs XII., ließ das Schloss zwischen 1500 und 1530 an der Stelle einer älteren Burg bauen. Ihr Graben und ihre Ecktürme blieben erhalten.'],
    ['In 1562, when the Wars of Religion began, his grandson joined the Protestant side.','1562, zu Beginn der Religionskriege, schloss sich sein Enkel der protestantischen Seite an.'],
    ['Plans for a larger garden were drawn around 1789; in the 19th century it became an English park and by about 1920 it was given up. Today the castle belongs to the department of Loiret, and six Renaissance squares lie west of the moat again.','Um 1789 entstanden Pläne für einen größeren Garten; im 19. Jahrhundert wurde er zum englischen Park, um 1920 gab man ihn auf. Heute gehört das Schloss dem Département Loiret, und westlich des Grabens liegen wieder sechs Quadrate im Stil der Renaissance.']],
  sources:[['Ministry of Culture: Château de Chamerolles','https://pop.culture.gouv.fr/notice/merimee/PA00098753'],['Département du Loiret: Chamerolles','https://loiret.fr/audiotour-castle-chamerolles'],['Loire Valley: park and gardens of Chamerolles','https://loirevalley-france.co.uk/discover/visit-garden/park-gardens-chateau-chamerolles'],['Musée protestant: Chamerolles','https://museeprotestant.org/en/notice/chamerolles-loiret-2']]
})
