import {pave,surveyed} from './survey.js'
import {clearOf,round,turned} from './valois.js'
import {logis} from './logis.js'
import {ASHLAR,LEAVES,PLAIN,PLASTER,SLATE} from './kit.js'

// Drawn by hand after photographs of the river side and the town side, on outlines and heights measured by laser. u runs along the
// river front to the north-east, v from the church through the court to the Loir. The zero lies 39.5 m above the sea, in the court;
// the car park below the river front is 14 m lower.
const D=turned(10,20,58),{P,box,ring,bear}=D
/** The church of Our Lady behind the castle: its ridge is turned by 8 degrees. */
const N=turned(-5.1,-19.3,65.9)
const GOLD='#d3bb8b',STONE='#e6dcc4',SHADE='#c8bc9f',PANE='#7d7468',SLATES='#5c6168',BRICKS='#b98465',ROUGH='#bfa67c',DARK='#33312f'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-22.4,33.2],[-7.6,23.9],[-15.8,10.8],[17.3,-9.9],[12.8,-17.1],[25.5,-25.0],[34.1,-11.6],[28.9,-8.3],[35.8,2.7],[38.7,0.9],[46.7,13.6],[43.7,15.4],[53.2,30.7],[13.4,55.6],[15.5,59.0],[-0.2,68.8]],[[-28.9,-18.5],[-12.4,-25.9],[-14.9,-31.4],[10.7,-42.8],[13.1,-37.3],[20.9,-40.8],[27.8,-25.3],[18.4,-19.4],[-21.3,-1.6]]]
const YARD=ring([[-17.5,-14],[18.5,-14],[18.5,20.6],[-17.5,20.6]])
const story=(name,text)=>({item:{name,text}}),at=(u,y,v)=>{const [x,z]=P(u,v);return [x,y,z]}
const lit=(o={})=>({cross:true,rows:4,cols:2,hood:'none',rim:.16,...o}),thin=(o={})=>({hood:'none',rim:.13,cols:2,...o})
/** A face whose places are metres along it. */
const free=f=>({...f,c:undefined})

function more(k,ground,p,data){
  pave(data,YARD);pave(data,ring([[-29,-14],[-17,-14],[-17,4],[-25,4]]))
  k.using({ink:GOLD,kind:PLASTER},()=>{
    const t=logis(k,D,{wall:GOLD,stone:STONE,shade:SHADE,pane:PANE,slate:SLATES,brick:BRICKS}),x=extras(k,t)
    river(k,t,x);pavilion(k,t,x);keep(k,t,x);corner(k,t,x);tower(k,t,x);north(k,t,x);terrace(k,t);church(k)
  })
}

function extras(k,t){
  const {loose,o,block,slab}=t
  const cross=(x,y,z,s=1)=>loose(STONE,PLAIN,()=>{k.cone(x,z,.13*s,.06*s,y-.3,y+1.05*s,6);k.beam([x-.26*s,y+.7*s,z-.26*s],[x+.26*s,y+.7*s,z+.26*s],.16*s,.14*s);k.beam([x+.26*s,y+.7*s,z-.26*s],[x-.26*s,y+.7*s,z+.26*s],.16*s,.14*s)})
  const lean=(a,b,c,d,ink=SLATES,kind=SLATE)=>k.using({ink,kind},()=>{const q=[a,b,c,d],l=q.map(([x,y,z])=>[x,y-.16,z]);o.up(...q);k.polygon(l);k.polygon([...l].reverse());for(let i=0;i<4;i++){const j=(i+1)%4;k.quad(q[i],q[j],l[j],l[i]);k.quad(q[j],q[i],l[i],l[j])}})
  /** A dormer of the 16th and 17th centuries: a window between flat posts, a cornice and a round top. */
  const lucarne=(f,c,y,{w=1.3,h=1.9,foot=.9}={})=>{t.dorm(f,c,y,{w,h,side:.42,foot,top:'arc',crest:.85,head:.3,deep:2.4,cross:true,vase:true});const u=f.c?f.c(c):c;loose(STONE,PLAIN,()=>{for(const q of [-1,1])slab(f,[[u+q*(w/2+.42),y+.1],[u+q*(w/2+1),y+.1],[u+q*(w/2+.42),y+foot+.9]],.04,-.2)});loose(SHADE,PLAIN,()=>block(f,u-.2,u+.2,y+foot+h+.6,y+foot+h+1,.14))}
  /** A tall late Gothic dormer with a pointed gable. */
  const gothic=(f,c,y,{w=1.6,h=2.6,foot=1.1,crest=4.2}={})=>{t.dorm(f,c,y,{w,h,side:.5,foot,crest,top:'gable',cross:true,head:.35,deep:2.6});const u=f.c?f.c(c):c,b=y+foot+h+.5,W=w+1;loose(STONE,PLAIN,()=>{for(const q of [-1,1])for(let i=1;i<5;i++){const s=i/5,[a,e]=f.at(u+q*W/2*(1-s),.02);k.cone(a,e,.16,.05,b+crest*s,b+crest*s+.32,5)}});loose(SHADE,PLAIN,()=>slab(f,[[u-W*.22,b+.35],[u+W*.22,b+.35],[u,b+crest*.62]],.16,-.05));const [a,e]=f.at(u,-.05);cross(a,b+crest+.15,e,.9)}
  /** Square holes and slits under the eaves of a wall walk. */
  const holes=(f,y,step,from=1.2)=>{const op=[];for(let u=from,i=0;u<f.long-1;u+=step,i++){op.push([f.at(u),y,'rect',.65,.75,.35,'dark']);loose(DARK,PLAIN,()=>block(f,u+step/2-.04,u+step/2+.04,y-.2,y+.8,.012))}return op}
  return {cross,lean,lucarne,gothic,holes}
}

function river(k,t,x){
  const {loose}=t,a=-18,b=23.5,N=20.6,S=30.3,E=7.8
  k.using(story(['River wing','Flügel zum Fluss'],['François de Scépeaux, Marshal of Vieilleville, built the south wing in the 16th century. A gallery 40 m long with wall paintings looks out over the town and the forest.','François de Scépeaux, Marschall von Vieilleville, baute den Südflügel im 16. Jahrhundert. Eine 40 m lange Galerie mit Wandmalereien blickt über Stadt und Wald.']),()=>{
    const s=t.south(S,a,b),n=t.north(N,a,b),op=[],on=[],US=[-11,-5,1,7,13]
    for(const u of US){op.push(...t.win(s,u,3.9,1.45,3.1,lit({rows:5})),...t.win(s,u,-1.9,1.45,3.4,lit({rows:5})),...t.win(s,u,-6.2,1.1,1.5,thin()));x.lucarne(s,u,E)}for(const [y,h] of [[4.6,2],[-1.4,2.7]])op.push(...t.win(s,17.4,y,.85,h,thin({rows:4})))
    for(const u of [-14,-7.4,-1,5,11.4]){on.push(...t.win(n,u,4.2,1.4,2.8,lit({rows:5})),...(u===-1?[[n.at(n.c(u)),.05,'round',1.7,2.9,.4,'door']]:t.win(n,u,.9,1.4,2.3,lit())));x.lucarne(n,u,E)}loose(STONE,PLAIN,()=>t.m.arch(n,n.c(-1),.05,2.1,.87,.26,.1,10))
    k.solid(box(a,N,b,S),-16,E,{openings:[...op,...on]});t.belt(s,[[-6.9,.28,.18],[-3.1,.3,.2],[-2.5,.16,.1],[2.4,.3,.2],[3.2,.16,.1],[E-.42,.42,.3]]);t.belt(n,[[3.6,.24,.14],[E-.42,.42,.3]])
    t.along(a,N,b,S,E,15.4,{over:.4});for(const [u,v,y] of [[-15.6,25.6,20.4],[4,24.6,17.6]])t.flue(u,v,1,1.5,13.5,y)
  })
}

function pavilion(k,t,x){
  const {loose}=t,a=-33.4,b=-17.6,N=14.6,S=34.8,E=12.2
  k.using(story(['West pavilion','Westpavillon'],['The big square pavilion is the youngest part, from the 17th century. Bands of white stone tie its golden walls together, and tall chimneys stand around its steep roof.','Der große viereckige Pavillon ist der jüngste Teil, aus dem 17. Jahrhundert. Bänder aus weißem Stein gliedern seine goldgelben Mauern, und hohe Schornsteine umstehen sein steiles Dach.']),()=>{
    const s=t.south(S,a,b),w=t.west(a,N,S),e=t.east(b,N,S),n=t.north(N,a,b),op=[]
    for(const u of [-27.9,-21.2]){op.push(...t.win(s,u,6.6,1.6,3.9,lit({rows:6})),...t.win(s,u,.9,1.6,3.9,lit({rows:6})));for(const [y,h] of [[-4.9,1.1],[-7.2,1.1],[-9.8,1.4]])if(u<-25)op.push(...t.win(s,u,y,.9,h,thin()));x.lucarne(s,u,E,{w:1.5,h:2.5})}
    for(const v of [17.6,22.2,27,31.8]){op.push(...t.win(w,v,6.6,1.4,3.7,lit({rows:6})),...t.win(w,v,.9,1.4,3.7,lit({rows:6})),...t.win(w,v,-4.8,1,1.6,thin()));if(v>20)x.lucarne(w,v,E,{w:1.3,h:2.2})}for(const [v,y] of [[32.6,6.6],[32.6,.9]])op.push(...t.win(e,v,y,1.2,3.5,lit({rows:5})));op.push(...t.win(e,17.4,6.2,1.4,3.2,lit({rows:5})),...t.win(e,17.4,1,1.4,2.8,lit({rows:5})));for(const v of [18.2,32])x.lucarne(e,v,E,{w:1.3,h:2.2})
    k.solid(box(a,N,b,S),-16,E,{openings:op});for(const f of [s,w,e,n]){t.belt(f,[[-6,.34,.24],[-.7,.34,.24],[.1,.18,.1],[5.4,.34,.24],[6,.16,.1],[E-.5,.5,.36]]);for(const [u,d] of [[0,1],[f.long,-1]])t.teeth(f,u,d,-13,E-.6,{w:.95,h:.52})}
    k.using({ink:SHADE,kind:ASHLAR},()=>k.solid(box(a-.22,N-.1,b+.22,S+.22),-16,-6));t.across(a,N,b,S,E,24.4,{mid:-25.7,e0:7.6,e1:7.6,over:.5})
    for(const [u,v,l,q] of [[-32.2,20,1.1,2.2],[-31.4,25,1.2,2.4],[-19.6,26.4,1.3,1.8]])t.flue(u,v,l,q,12.5,25.4)
    // The older part behind it, towards the town gate.
    const M=4.6,W=t.west(-30.4,M,N),G=t.north(M,-30.4,-18),C=t.east(-18,M,N),q=[];for(const v of [7.4,11.6])for(const y of [5.6,1]){q.push(...t.win(W,v,y,1.2,2.4,lit()),...t.win(C,v,y,1.2,2.4,lit()))}for(const u of [-27,-21.6])for(const y of [5.6,1])q.push(...t.win(G,u,y,1.2,2.4,lit()));k.solid(box(-30.4,M,-18,N+.1),-13,11,{openings:q});for(const f of [W,G,C])t.belt(f,[[4.6,.24,.14],[10.65,.35,.26]]);t.across(-30.4,M,-18,N+4,11,18,{mid:-24.4,over:.35});t.end(G,11,17.9,.45,G.c(-24.4));t.flue(-24.4,6,1.1,1.6,16.5,20)
    k.using({ink:ROUGH,kind:PLASTER},()=>k.solid(box(-33.2,-4,-26,4.8),-9,2.4,{openings:t.win(t.south(4.8,-33.2,-26),-29.6,.2,.9,1.3,thin())}));t.across(-33.2,-4,-26,4.8,2.4,5.4,{over:.3,e0:2})
  })
}

function keep(k,t,x){
  const {loose}=t,a=18.6,b=29,N=-16.5,S=21,E=11.4,R=19.2,M=23
  k.using(story(['East wing','Ostflügel'],['The east wing of the 15th century still looks like a fortress. Towards the town a covered wall walk on brackets runs under its roof, which keeps its timber frame of that time.','Der Ostflügel aus dem 15. Jahrhundert sieht noch wie eine Festung aus. Zur Stadt hin läuft ein gedeckter Wehrgang auf Konsolen unter dem Dach, dessen Holzwerk aus jener Zeit stammt.']),()=>{
    const e=t.east(b,N,-.2),e2=t.east(b,12.6,S),w=t.west(a,N,S),op=[],F=33.4,f=t.east(F,-.2,12.6),X=.6,wo=[],fo=[]
    for(const v of [-10,-4])op.push(...t.win(e,v,5.2,1.3,2.4,lit()),...t.win(e,v,.6,1.3,2.4,lit()));for(const v of [16.8])op.push(...t.win(e2,v,5.2,1.3,2.4,lit()),...t.win(e2,v,.6,1.3,2.2,lit()));for(const v of [3,9.4])for(const y of [5.2,.6,-4])fo.push(...t.win(f,v,y,1.3,2.3,lit()))
    for(const v of [-10,-3.4,3.4,10.2,16.4]){wo.push(...t.win(w,v,6.6,1.7,3,lit({rows:5})),...(v===3.4?[[w.at(w.c(v)),.05,'segment',1.6,2.7,.45,'door']]:t.win(w,v,1.2,1.6,2.8,lit({rows:5}))));if(v>-11)x.gothic(w,v,E)}
    k.using({ink:ROUGH,kind:PLASTER},()=>{k.solid(box(a+.5,N,b,S),-14,8.6,{openings:op});k.solid(box(b-.4,-.2,F,12.6),-14,8.6,{openings:fo})});k.using({ink:STONE,kind:ASHLAR},()=>k.solid(box(a,N,a+.5,S),-3,E,{openings:wo}))
    // The wall walk.
    const outer=[[e,b,N,-.2],[e2,b,12.6,S],[f,F,-.2,12.6]],holes=[];for(const [,u,p,q] of outer)holes.push(...x.holes(t.east(u+X,p,q),9.6,2.6));k.using({ink:STONE,kind:ASHLAR},()=>{k.solid(box(a+.4,N,b+X,S),8.6,E,{openings:holes});k.solid(box(b,-.8,F+X,13.2),8.6,E,{openings:holes})});k.using({ink:STONE},()=>{k.corbels(box(a+2,N,b,S),7.6,{out:X,high:1,wide:.3,every:.95});k.corbels(box(b-2,-.2,F,12.6),7.6,{out:X,high:1,wide:.3,every:.95})});for(const [,u,p,q] of outer)t.belt(t.east(u+X,p,q),[[E-.28,.28,.14],[8.7,.16,.08]])
    t.belt(w,[[5.4,.26,.16],[E-.4,.4,.28]]);t.across(a,N,b+X,S,E,R,{mid:M,over:.35});for(const g of [t.south(S,a,b+X),t.north(N,a,b+X)])t.end(g,E,R-.1,.5,g.c(M))
    // The part that steps forward lies under a flatter slope.
    x.lean(at(F+X+.35,E-.05,13.5),at(F+X+.35,E-.05,-1.1),at(M+.4,R+.25,-1.1),at(M+.4,R+.25,13.5));for(const [g,d] of [[t.south(13.2,M,F+X),1],[t.north(-.8,M,F+X),-1]])k.using({ink:ROUGH,kind:PLASTER},()=>t.slab(g,d>0?[[0,E],[g.long,E],[0,R+.1]]:[[0,E],[g.long,E],[g.long,R+.1]],0,-.4))
    for(const [u,v,l,q,y] of [[22.8,-11,1.4,1,21.6],[23.4,-1.4,1.6,1.1,22.2],[24,13.6,1.4,1.1,21.4],[20.6,20.2,1.6,1.3,23.4],[26,20.2,1.7,1.3,23.8]])t.flue(u,v,l,q,14.6,y)
  })
}

/** Shaft of a round tower in bands of rubble and white stone, with a crown on brackets. */
function banded(k,t,x,u,v,r,R,foot,Y,top,windows,holes,bands){
  const {loose}=t,[X,Z]=t.tower(u,v,r,foot,Y,windows,{n:44,ink:ROUGH,kind:PLASTER});k.using({ink:STONE,kind:PLAIN},()=>{for(const y of bands)k.cone(X,Z,r+.05,r+.05,y,y+.62,44);k.cone(X,Z,r+.7,r+.06,foot,foot+5,44)})
  t.tower(u,v,R,Y,top,holes.map(([b,w])=>[b,Y+1.2,w||.65,.75,{slit:1}]),{n:44,ink:STONE});k.using({ink:STONE},()=>{k.corbels(round(X,Z,r,44),Y-1.15,{out:R-r,high:1.12,wide:.34,every:1});k.using({kind:PLAIN},()=>{k.cone(X,Z,R-.02,R+.02,Y-.1,Y+.04,44);k.cone(X,Z,R+.02,R+.16,top-.3,top,44);k.cone(X,Z,R+.01,R+.09,Y+.65,Y+.85,44)})});return [X,Z]
}

function corner(k,t,x){
  const u=24.9,v=26,r=5.1,R=5.8
  k.using(story(['South-east tower','Südostturm'],['The round tower at the corner towards the river carries the same crown on brackets as its bigger neighbour.','Der runde Turm an der Ecke zum Fluss trägt denselben Kranz auf Konsolen wie sein größerer Nachbar.']),()=>{
    const [X,Z]=banded(k,t,x,u,v,r,R,-16,8.6,11.4,[[165,3.9,1,2,thin({rows:4})],[165,-1.2,1,2.2,thin({rows:4})],[100,4.4,1.3,2.3,lit()],[100,-.6,1.3,2.3,lit()],[130,-6,.5,1,{slit:1}]],[[80],[104,1.2],[128],[150,1.2],[174],[196],[58]],[-9.6,-6.4,-3,.6,3.2,6.8])
    t.o.bell(X,Z,[[R+.3,11.3],[4,12.8],[3,15.2],[1.5,19],[.1,22.4]],{n:40});t.point(X,Z,22.3,1.6)
  })
}

function tower(k,t,x){
  const {loose}=t,u=29.3,v=-21.6,r=6.5,R=7.25,Y=14.2,T=17.5
  k.using(story(['North-east tower','Nordostturm'],['The great tower of the 15th century rises in bands of dark rubble and white stone. Above the wall walk stands a second, narrower drum with a tall pointed roof.','Der große Turm des 15. Jahrhunderts steigt in Bändern aus dunklem Bruchstein und weißem Stein auf. Über dem Wehrgang steht ein zweiter, schmalerer Zylinder mit hohem spitzem Dach.']),()=>{
    const w=[];for(const [y,h] of [[10,2.7],[5.6,2.9],[1,2.6]])w.push([95,y,1.7,h,lit({rows:5})]);for(const y of [9.6,3])w.push([10,y,1.2,2.2,lit()]);w.push([50,-5,.4,1.1,{slit:1}],[140,-4,.4,1.1,{slit:1}])
    const [X,Z]=banded(k,t,x,u,v,r,R,-14,Y,T,w,[...[0,22,44,66,122,144,166,188,300,322,344].map(b=>[b]),[91,.8],[101,.8]],[-7,-4.2,-1.4,.0,3.9,8.7,12.2])
    t.o.bell(X,Z,[[R+.3,T-.05],[5.2,19.9]],{n:44});const q=5.2;t.tower(u,v,q,17,22.3,[[95,20,1.5,1.7,lit({rows:3})]],{n:48,ink:ROUGH,kind:PLASTER});loose(STONE,PLAIN,()=>{k.cone(X,Z,q+.02,q+.2,21.95,22.3,48);k.cone(X,Z,q+.05,q+.05,19.9,20.15,48)})
    t.o.bell(X,Z,[[q+.35,22.25],[4.4,24],[3.2,27],[1.7,31.2],[.1,36.2]],{n:48});t.point(X,Z,36.1,2.6);const f=t.east(u+q-.25,v-1.5,v+2.4);x.gothic(free(f),f.long/2,22,{w:1.5,h:2.2,foot:.8,crest:3.8})
    t.flue(u-.6,v-4,2,1.1,20.5,31.4);t.flue(u-.6,v+4,1.8,1.1,20.5,28.4)
    const [A,B]=t.tower(23.6,-17,1.75,-1,22.2,[[270,14,.5,1.1,thin({rim:.1})],[270,19,.5,1.1,thin({rim:.1})],[230,8,.5,1.1,thin({rim:.1})]],{n:24,ink:STONE});loose(STONE,PLAIN,()=>k.cone(A,B,1.77,1.95,21.9,22.2,24));t.o.bell(A,B,[[2.05,22.15],[1.3,23.8],[.08,27.4]],{n:24});t.point(A,B,27.3,1.2)
  })
}

function north(k,t,x){
  const a=-19,m=9.4,b=19,N=-20,S=-14.4
  k.using(story(['North range','Nordtrakt'],['A low range closes the court towards the church, which was first built between 1047 and 1060 as the chapel of the castle.','Ein niedriger Trakt schließt den Hof zur Kirche, die zwischen 1047 und 1060 zuerst als Burgkapelle entstand.']),()=>{
    const s=t.south(S,a,b),n=t.north(N,a,b),so=[],no=[];for(const u of [-16,-11.6,-7.2,-2.8,1.6,6])so.push(...(u===-7.2||u===1.6?[[s.at(s.c(u)),.05,'segment',1.5,2.5,.4,'door']]:t.win(s,u,1,1.2,2,lit()))),no.push(...t.win(n,u,1.4,1,1.6,thin()));for(const u of [12,16]){so.push(...t.win(s,u,1,1.2,2.2,lit()),...t.win(s,u,4.6,1.2,2,lit()));no.push(...t.win(n,u,4.6,1,1.7,thin()))}
    k.solid(box(a,N,m+.1,S),-6,4.6,{openings:[...so.filter(q=>q[1]<4),...no.filter(q=>q[1]<4)]});k.solid(box(m,N,b,S),-7,7.6,{openings:[...so,...no]});t.belt(t.south(S,a,m),[[4.3,.3,.2]]);t.belt(t.south(S,m,b),[[7.3,.3,.2]]);t.along(a,N,m,S,4.6,7.5,{mid:-17.1,e0:2.5});t.along(m,N,b,S,7.6,11.2,{mid:-17.1});t.end(t.west(m,N,S),7.6,11,.4,2.9)
    for(const u of [-8,-2.4,14.6])t.flue(u,-17.6,1,.8,u>10?10:6.6,u>10?13.2:9)
  })
}

function terrace(k,t){
  const {loose}=t,line=(pts,y0,y1,w=.7)=>{for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l],r=e=>ring([[a,1,-1],[b,1,1],[b,-1,1],[a,-1,-1]].map(([q,s,g])=>[q[0]-d[1]*s*(w/2+e)+d[0]*g*w*.3,q[1]+d[0]*s*(w/2+e)+d[1]*g*w*.3]));k.using({ink:ROUGH,kind:PLASTER},()=>k.solid(r(0),y0,y1));loose(STONE,PLAIN,()=>k.solid(r(.07),y1-.02,y1+.12))}}
  k.using(story(['Terraces','Terrassen'],['The castle stands on a spur of rock above the Loir. The Marshal of Schomberg laid out three terraces down to the river, which impressed King Louis XIII.','Das Schloss steht auf einem Felssporn über dem Loir. Der Marschall von Schomberg legte drei Terrassen bis zum Fluss an, die König Ludwig XIII. beeindruckten.']),()=>{
    line([[-15.4,36.2],[20,36.4],[29,32],[33.4,24],[36.2,14]],-15,-9.6);line([[-17,-13.6],[-17.2,4.2]],-1,2.2,.6);loose('#5d7340',LEAVES,()=>{for(let i=0;i<17;i++){const [x,z]=P(-13.6+i*2.1,33.2+(i%3)*.5);k.cone(x,z,.9,1.1,-11.5,-7.8+(i%2)*.7,8);k.cone(x,z,1.1,.3,-7.8+(i%2)*.7,-6.8+(i%2)*.7,8)}})
  })
}

function church(k){
  const t=logis(k,N,{wall:ROUGH,stone:STONE,shade:SHADE,pane:PANE,slate:SLATES,brick:BRICKS}),{loose}=t,a=-20.8,b=20.4,n=-8,s=8,M=N.box,tall=(f,u,y,w,h)=>[f.at(f.c(u)),y,'round',w,h,.45,'glass']
  k.using({...story(['Church of Our Lady','Kirche Notre-Dame'],['The parish church began between 1047 and 1060 as the chapel of the castle. Its outline and heights are measured, its windows are simplified.','Die Pfarrkirche entstand zwischen 1047 und 1060 als Burgkapelle. Umriss und Höhen sind gemessen, die Fenster vereinfacht.']),ink:ROUGH,kind:PLASTER},()=>{
    const S=t.south(s,a,b),L=t.north(n,a,b),W=t.west(a,n,s),op=[tall(W,0,4,1.8,4),[W.at(W.c(0)),-1.4,'round',2,3.4,.5,'door']];for(const u of [-10,-3,4,11])op.push(tall(S,u,2,1.5,5),tall(L,u,4.6,1.4,3))
    k.solid(M(a,n,b,s),-13,9,{openings:op});t.belt(S,[[8.7,.3,.2]]);t.belt(L,[[8.7,.3,.2]]);t.along(a,n,b,s,9,16.4,{over:.35});for(const g of [W,t.east(b,n,s)])t.end(g,9,16.3,.5,g.c(0))
    loose(STONE,PLAIN,()=>{for(const u of [-13.5,-6.5,.5,7.5,14.5])for(const [v0,v1] of [[s-.1,s+1],[n-1,n+.1]])k.solid(M(u-.45,v0,u+.45,v1),-10,6.6)})
    k.solid(M(a+.2,-4.4,-13.4,4.4),6,15.2);t.o.hip([[a+.2,4.4],[a+.2,-4.4],[-13.4,-4.4],[-13.4,4.4]].map(q=>N.P(...q)),N.P(-17.1,.3),N.P(-17.1,-.3),15.2,20.6)
    const ch=N.ring([[b-.2,-4.7],[28,-4.7],[31.4,-2],[31.4,2],[28,4.7],[b-.2,4.7]]),CS=t.south(4.7,b,28),CN=t.north(-4.7,b,28),E=t.east(31.4,-2,2);k.solid(ch,-14,8.2,{openings:[tall(CS,24.4,1,1.4,5),tall(CN,24.4,1,1.4,5),tall(E,0,1,1.4,5)]})
    k.using({ink:SLATES,kind:SLATE},()=>{const at=(u,y,v)=>{const [x,z]=N.P(u,v);return [x,y,z]},e=[[b,5],[28.1,5],[31.8,2.2],[31.8,-2.2],[28.1,-5],[b,-5]].map(([u,v])=>at(u,8.15,v)),r0=at(b,12.2,0),r1=at(27.4,12.2,0);t.o.up(e[0],e[1],r1,r0);for(let i=1;i<4;i++)t.o.up(e[i],e[i+1],r1);t.o.up(e[4],e[5],r0,r1)})
    k.solid(M(-3.4,-14,23,n+.2),-13,2.4);t.along(-3.4,-14,23,n+.1,2.4,4.2,{over:.2})
  })
}

export const castle=surveyed({
  id:'durtal',name:['Château de Durtal','Schloss Durtal'],place:['Durtal, France','Durtal, Frankreich'],spot:[-0.2447,47.6706],zero:39.5,survey:165,office:'fr',park:150,reach:230,woods:[60,0.05],themes:[['5',['Renaissance','Renaissance']]],
  clear:(x,z)=>Math.hypot(x,z)>190||clearOf([...BARE,ring([[-15,-55],[36,-55],[42,-26],[-15,-26]]),ring([[-17,30],[22,30],[38,12],[60,12],[40,56],[-20,56],[-36,40]])])(x,z),
  level:[[YARD,0]],
  look:{loose:true,wall:['#d8c9a8',6],trim:'#e6dcc8',windows:{wide:0.95,high:1.4,every:7,story:3},parts:[]},
  more,
  about:['The ground, the outlines and most heights come from the laser survey of the French mapping agency. The river front with the west pavilion, the south-east tower and the side to the town with the great tower are drawn by hand after photographs, taken from the bridge, the bank and the streets below. The laser caught the dark tips of the towers too low, so their heights follow the photographs. No photographs of the court were found that show whole fronts: the court sides of all wings, the north range, the west side of the pavilion, the walls of the church and the lower storeys behind the houses of the town are estimated. The rooms are not shown.','Gelände, Umrisse und die meisten Höhen stammen aus der Laservermessung des französischen Kartenamts. Die Flussfront mit dem Westpavillon, der Südostturm und die Stadtseite mit dem großen Turm sind von Hand nach Fotografien gezeichnet, die von der Brücke, vom Ufer und aus den Straßen darunter aufgenommen wurden. Die dunklen Turmspitzen hat der Laser zu niedrig erfasst, ihre Höhen folgen den Fotografien. Vom Hof fanden sich keine Fotografien, die ganze Fronten zeigen: Geschätzt sind die Hofseiten aller Flügel, der Nordtrakt, die Westseite des Pavillons, die Mauern der Kirche und die unteren Geschosse hinter den Häusern der Stadt. Die Räume fehlen.'],
  stages:[[2026,['Today','Heute'],['Three wings of three centuries around the court, high above the town and the Loir.','Drei Flügel aus drei Jahrhunderten um den Hof, hoch über der Stadt und dem Loir.']]],
  table:[...P(1,2),52,bear(190)],mini:{view:[at(0,0,8),bear(160),22,150],foot:-16},home:[at(0,2,24),bear(192),12,86],cover:[at(-2,3,24),bear(202),8,96],
  sights:[[['River front','Flussfront'],at(0,2,30),bear(180),4,58],[['West pavilion','Westpavillon'],at(-25,5,28),bear(205),5,52],[['South-east tower','Südostturm'],at(24,5,24),bear(150),8,40],[['Great tower','Großer Turm'],at(28,14,-18),bear(100),8,52],[['Wall walk to the town','Wehrgang zur Stadt'],at(30,6,-2),bear(70),16,56],[['From above','Von oben'],at(0,2,6),bear(196),44,125]],
  story:[['A first fortress stood on this rock in the 11th century, begun by Fulk Nerra and strengthened by his son Geoffrey Martel, to watch the crossing of the Loir.','Eine erste Festung stand schon im 11. Jahrhundert auf diesem Felsen, begonnen von Fulko Nerra und verstärkt von seinem Sohn Gottfried Martel, um den Übergang über den Loir zu bewachen.'],
    ['From the 15th to the 17th century it grew into a palace of nearly 100 rooms. Henry II, Charles IX, Catherine de’ Medici and Louis XIII are said to have stayed here.','Vom 15. bis zum 17. Jahrhundert wuchs sie zu einem Palast mit fast 100 Räumen. Heinrich II., Karl IX., Katharina von Medici und Ludwig XIII. sollen hier zu Gast gewesen sein.'],
    ['Looted in the Revolution and given to the town, it became a hospice and then a home for the elderly until 1996. Today it can be visited.','In der Revolution geplündert und der Stadt übergeben, wurde es Hospiz und dann bis 1996 Altersheim. Heute kann man es besichtigen.']],
  sources:[['Ministry of Culture: Château de Durtal','https://pop.culture.gouv.fr/notice/merimee/PA00109090'],['Durtal: Sentier d’interprétation','https://cdt49.media.tourinsoft.eu/upload/Sentier-interpretation-Durtal.pdf'],['Château de Durtal: visitor leaflet 2026','https://cdt49.media.tourinsoft.eu/upload/depliant-durtal-2026-comprime.pdf'],['Pays de la Loire: Château de Durtal','https://www.enpaysdelaloire.com/visites/chateaux/chateau-de-durtal']]
})
