import {pave,surveyed} from './survey.js'
import {side} from './facade.js'
import {clearOf,round,turned} from './valois.js'
import {logis} from './logis.js'
import {arc,ASHLAR,BRICK,CLOTH,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. No two wings stand at a right angle, so each has a plan of
// its own: u to the east, v to the south. The zero lies 97 m above the sea, at the gate; the court is 1 to 2 m higher, the moat 6 m lower.
const A=turned(1.5,0,98.4),N=turned(10.5,-19,96),S=turned(-.6,25.6,93),K=turned(-35,16,71),C=turned(0,42.5,87),G=turned(23.1,47,88)
const WALL='#ddd3bd',STONE='#e6dcc6',OCHRE='#c6ae86',PLASTERED='#cfbe9b',ROUGH='#b9ab8f',SLATES='#5f6367',OLD='#62605c',BRICKS='#b0755a',OAK='#6a4a33',HEDGE='#4c6a35',DARK='#33312f'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-9,-19],[5,-19],[6,-27],[16,-27],[15,-9],[9,-9],[8,32],[6,47],[-5,47],[-13,28],[-13,19],[-6,12],[-9,-3],[-5,-12]],[[-50,8],[-38,0],[-35,8],[-31,24],[-41,28],[-46,15]],[[13,42],[31,42],[31,52],[13,52]],[[-38,45],[-31,45],[-31,51],[-38,51]],[[-32,-4],[-20,0],[-20,6],[-34,5]]]
const COURT=[[-39,2],[-31,3],[-20,5.4],[-8,8.4],[-5,10],[-6,20],[-12,21],[-12,28],[-7,30.4],[3.4,31],[3.4,43.6],[-33,46.4],[-38,30],[-33,24],[-37.4,10]],MOAT=[[7,20.6],[15.4,21.4],[15.6,46],[13,58],[-34,58],[-37.4,50],[-34.4,48.8],[-20,47.4],[-4,45.8],[5,45],[5.4,31],[6,24]]
const LOWER=[[-7.4,5],[-20.4,2.6],[-24,-3],[-25.6,-7.4],[-10,-12.8],[-4,-15],[-3.2,-5],[-8,-3]],UPPER=[[-4.6,-15.4],[-10.4,-13],[-26,-7.6],[-26.6,-9],[-23,-14.6],[-16.6,-20],[-9.6,-21],[-4.6,-18.6]]
const story=(name,text)=>({item:{name,text}}),lit=(o={})=>({cross:true,rows:4,cols:4,hood:'none',rim:.13,...o}),thin=(o={})=>({hood:'none',rim:.13,cols:2,...o})
const at=(D,u,y,v)=>{const [x,z]=D.P(u,v);return [x,y,z]}

function more(k,ground,p,data){
  pave(data,COURT);pave(data,[[7,11],[20,13],[40,-2],[44,1],[30,14],[27,24],[27,44],[18,44],[19,20],[7,18]])
  k.using({ink:WALL,kind:ASHLAR},()=>{
    const ink={wall:WALL,stone:STONE,slate:SLATES,brick:BRICKS},t=Object.fromEntries(Object.entries({A,N,S,K,C,G}).map(([n,D])=>[n,logis(k,D,ink)])),x=extras(k,t.A)
    long(k,t.A,x);north(k,t,x);stairs(k,t.A,x);pavilion(k,t,x);little(k,t.K,x);chapel(k,t.C,x);gate(k,t.G,x);walls(k,t.A,x);garden(k,t.A,x)
  })
}

function extras(k,t){
  const {loose,o,slab}=t
  /** A body with eight sides, and its pointed roof. */
  const eight=(D,u,v,r,y0,y1,top,openings=[],{ink=WALL,roof=SLATES,over=.25,kind=ASHLAR}={})=>{const [x,z]=D.P(u,v),q=arc(x,z,r,D.bear(22.5),D.bear(22.5)+360,8);k.using({ink,kind},()=>k.solid(q,y0,y1,{openings}));loose(STONE,PLAIN,()=>k.solid(arc(x,z,r+.1,D.bear(22.5),D.bear(22.5)+360,8),y1-.22,y1));if(top)k.using({ink:roof,kind:SLATE},()=>{const e=arc(x,z,r+over,D.bear(22.5),D.bear(22.5)+360,8).map(([a,b])=>[a,y1-.08,b]);e.forEach((a,i)=>o.up(a,e[(i+1)%8],[x,top,z]));k.polygon(e);k.polygon([...e].reverse())});if(top)t.point(x,z,top,1);return [x,z]}
  const facet=(D,u,v,r,b)=>side(...D.P(u,v),r*Math.cos(Math.PI/8),D.bear(b),r*.765)
  /** A flower of stone with four arms on a gable. */
  const cross=(x,y,z,s=1)=>loose(STONE,PLAIN,()=>{k.cone(x,z,.14*s,.08*s,y-.2,y+.5*s,6);k.cone(x,z,.08*s,.07*s,y+.4*s,y+1.05*s,6);k.beam([x-.32*s,y+.72*s,z],[x+.32*s,y+.72*s,z],.16*s,.16*s);k.beam([x,y+.72*s,z-.32*s],[x,y+.72*s,z+.32*s],.16*s,.16*s)})
  /** A gable wall with a stone edge along its slopes. */
  const gable=(T,f,y,top,{mid=f.long/2,ink=WALL,kind=ASHLAR,openings=[],flower=true}={})=>{k.using({ink,kind},()=>T.m.gable(f,y,top,{thick:.45,cope:null,mid,openings:openings.map(([[a,b],y,,w,h])=>[(a-f.at(0)[0])*f.d[0]+(b-f.at(0)[1])*f.d[1],y,'rect',w,h])}));loose(STONE,PLAIN,()=>{const p=(u,h)=>{const [x,z]=f.at(u,-.2);return [x,h,z]};for(const e of [-.15,f.long+.15])k.beam(p(e,y+.05),p(mid,top+.2),.6,.26)});const [x,z]=f.at(mid,-.2);if(flower)cross(x,top+.25,z)}
  /** A roof that leans one way: its low edge from a to b, its high edge from d to c, all [x, y, z]. */
  const lean=(a,b,c,d,ink=SLATES,kind=SLATE)=>k.using({ink,kind},()=>{const q=[a,b,c,d],l=q.map(([x,y,z])=>[x,y-.16,z]);o.up(...q);k.polygon(l);k.polygon([...l].reverse());for(let i=0;i<4;i++){const j=(i+1)%4;k.quad(q[i],q[j],l[j],l[i]);k.quad(q[j],q[i],l[i],l[j])}})
  /** What stands above an arch: from a to b on a face, thick into the wall. */
  const over=(f,a,b,spring,rise,top,thick)=>{const n=10,p=i=>[a+(b-a)*i/n,spring+rise*Math.sqrt(Math.max(0,1-(2*i/n-1)**2))];for(let i=0;i<n;i++)slab(f,[p(i),p(i+1),[p(i+1)[0],top],[p(i)[0],top]],0,-thick)}
  /** A wall along points [x, z], with a coping. */
  const line=(pts,y0,y1,w,{ink=ROUGH,kind=RUBBLE,cap=STONE}={})=>{for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l],h=j=>Array.isArray(y1)?y1[j]:y1,ring=e=>[[a,1,-1],[b,1,1],[b,-1,1],[a,-1,-1]].map(([q,s,g])=>[q[0]-d[1]*s*(w/2+e)+d[0]*g*w*.3,q[1]+d[0]*s*(w/2+e)+d[1]*g*w*.3]),Y=(h(i)+h(i+1))/2;k.using({ink,kind},()=>k.solid(ring(0),y0,Y));if(cap)loose(cap,PLAIN,()=>k.solid(ring(.08),Y-.02,Y+.14))}}
  return {eight,facet,cross,gable,lean,over,line}
}
/** Dormers of stone with tall gables, a big and a small kind, and their flowers. */
function lucarne(t,x,f,c,y,big,opt={}){
  const s={...big?{w:1.5,h:2.1,side:.55,foot:1.2,crest:3.8,cross:true}:{w:.85,h:1.6,side:.42,foot:.85,crest:2.2},top:'gable',head:.3,deep:2.2,...opt};t.dorm(f,c,y,s)
  const u=f.c?f.c(c):c,[a,b]=f.at(u,-.05);x.cross(a,y+s.foot+s.h+s.head+.3+s.crest,b,big?.9:.7)
}

const EAVE=14.6,RIDGE=21.5,a0=-4.7,a1=5.1
function long(k,t,x){
  const {loose,block}=t,g0=11,g1=14
  k.using(story(['Long wing','Langer Flügel'],['The great castle was built of pale limestone from the late 15th century on. Four drawing rooms on its first floor form a row 47 m long.','Das große Schloss entstand ab dem späten 15. Jahrhundert aus hellem Kalkstein. Vier Salons im ersten Stock bilden eine 47 m lange Flucht.']),()=>{
    const e=t.east(a1,-13,17.4),w=t.west(a0,-13,17.4),op=[]
    for(const v of [7.6,.1,-6,-11.4])op.push(...t.win(e,v,11.5,1.5,2.2,lit()))
    for(const v of [12.5,7.6,4.5,.1,-6,-11.4])op.push(...t.win(e,v,6.7,1.5,2.6,lit({rows:5})))
    op.push(...t.win(e,13.9,12.1,1.3,1.2,lit({rows:2})),...t.win(e,3.3,12.2,.4,.8,thin()),...t.win(e,-3,3.4,.6,1.4,thin()),...t.win(e,-6.8,3.6,.6,.9,thin()))
    for(const v of [8.2,4.3,.8])for(const q of [-.42,.42])op.push(...t.win(e,v+q,3.6,.55,1.5,thin({rim:.1})))
    op.push([e.at(e.c(16)),.1,'rect',.9,2,.3,'door'],...t.win(w,13,6.3,1.6,2.6,lit({rows:5})),...t.win(w,16,6.3,1.5,2.5,lit({rows:5})),...t.win(w,12.6,11.7,.8,1.9,thin()),...t.win(w,16.2,11.7,.7,1.8,thin()),...t.win(w,14.4,12.2,.45,.7,thin()),...t.win(w,-10,7,1.2,2.2,lit()),...t.win(w,-6.6,11,1.2,2,lit()),...t.win(w,-10,11,1.2,2,lit()))
    const low=op.filter(q=>q[1]<4.4&&q[1]+q[4]<5.5),high=op.filter(q=>!low.includes(q))
    k.solid(A.box(a0,-13,a1,g0),-1,5.6,{openings:low});k.solid(A.box(a0,g1,a1,17.4),-1,5.6,{openings:low});k.solid(A.box(a0,-13,a1,17.4),5.6,EAVE,{openings:high})
    // The passage: a pointed arch to the front, a round one to the court.
    x.over(e,e.c(g1),e.c(g0),1.9,2,5.62,.7);x.over(w,w.c(g0),w.c(g1),3,1.2,5.62,.7);loose(STONE,PLAIN,()=>{for(const [f,s,r] of [[e,1.9,2],[w,3,1.2]])for(let i=0;i<12;i++){const c=f.c(12.5),q=j=>[c-1.55+3.1*j/12,s+(r+.05)*Math.sqrt(Math.max(0,1-(j/6-1)**2))];k.beam(t.spot(f,q(i)[0],.05,q(i)[1]),t.spot(f,q(i+1)[0],.05,q(i+1)[1]),.2,.22)}})
    loose('#a69a85',PAVING,()=>t.o.up(at(A,a1+.6,.3,g0),at(A,a0-.3,1.3,g0),at(A,a0-.3,1.3,g1),at(A,a1+.6,.3,g1)))
    // Grooves of the drawbridge and the panel above the gate.
    loose(DARK,PLAIN,()=>{for(const [v,y0,y1] of [[14.35,3.7,8.8],[10.65,3.7,8.8],[15.7,3.4,7.6]])block(e,e.c(v)-.13,e.c(v)+.13,y0,y1,.015)});loose(STONE,PLAIN,()=>{block(e,e.c(13.8),e.c(11.2),4.5,4.7,.1);block(e,e.c(13.3),e.c(11.7),4.85,6.1,.06);block(e,e.c(13.8),e.c(11.2),6.3,6.5,.12)})
    for(const f of [e,w])t.belt(f,[[EAVE-.3,.3,.2]]);loose(ROUGH,PLAIN,()=>block(e,0,e.c(g1)-.2,-.6,.35,.12))
    t.across(a0,-13.6,a1,20.5,EAVE,RIDGE,{mid:.3,over:.35})
    for(const [v,b] of [[13.9,1],[9.2,0],[4.5,0],[-.2,1],[-6,0],[-11.6,1]])lucarne(t,x,e,v,EAVE,b);for(const v of [12.6,16.2])lucarne(t,x,w,v,EAVE,0,{h:1.9,crest:2.6});for(const v of [-10,-6.6])lucarne(t,x,w,v,EAVE,0)
    for(const [u,v,l,q,y0,top] of [[.4,16.6,1.5,1.8,19,24],[.4,9.8,.8,1,20,24],[2.7,2.2,1.6,.8,17,23.9],[1.2,-8,1,1.2,19,23.4],[-2.6,19.2,1.1,1.2,17,24]])t.flue(u,v,l,q,y0,top)
  })
}

function north(k,t,x){
  const n=t.N,a=t.A,{loose,block}=n,e=n.east(2.9,-7.2,1.3),p=n.east(3.2,1.3,6.4),s=n.south(6.4,-4.5,3.2),g=n.north(-7.2,-4.5,2.9)
  k.using(story(['North pavilion','Nordpavillon'],['The north end steps forward under a roof of its own. Buttresses hold its corner towards the lawn, and a small round turret sits on its far gable.','Das Nordende springt unter einem eigenen Dach vor. Strebepfeiler stützen seine Ecke zur Wiese, und auf dem hinteren Giebel sitzt ein rundes Türmchen.']),()=>{
    const op=[];for(const v of [-.2,-3.9])for(const y of [11.6,7.6])op.push(...n.win(e,v,y,.8,2.2,thin()));op.push(...n.win(e,-3.9,4,.8,1.7,thin()),...n.win(g,-1,11,.9,1.8,thin()),...n.win(g,-1,7,.9,1.8,thin()))
    k.solid(N.box(-4.5,-7.2,2.9,1.4),0,16,{openings:op});k.solid(N.box(-4.5,1.3,3.2,6.4),0,17.2,{openings:[...n.win(p,3.6,11.9,.65,1.4,thin()),...n.win(p,3.6,7.5,.85,2.1,thin()),...n.win(s,1.4,12,.55,1,thin()),...n.win(s,1.4,7.9,.55,1,thin())]})
    n.belt(e,[[15.7,.3,.18]]);for(const f of [p,s,n.north(1.3,-4.5,3.2)])n.belt(f,[[16.9,.3,.2]]);n.across(-4.5,-7.2,2.9,1.8,16,21.2,{mid:-.9});x.gable(n,g,16,21.1,{mid:g.c(-.9)});n.across(-4.5,1.3,3.2,6.4,17.2,22.6,{e0:2.5,e1:2.5,over:.3})
    lucarne(n,x,p,3.6,17.2,0,{foot:.4});lucarne(n,x,e,-.4,16,0);lucarne(n,x,e,-3.7,16,0);n.flue(-1.4,.7,1.9,1.4,19,24.2);n.flue(-1.2,-3.6,1.5,1.1,19.5,23.6)
    const d=N.F(2.3,6.7,3.5,5.5);loose(WALL,ASHLAR,()=>{n.m.buttress(d,d.long/2,1.3,0,7.2,{out:1.1,low:2.4,cap:2.2});n.m.buttress(e,e.c(-6.4),1.1,0,5.5,{out:.7,low:1.7,cap:1.4})});loose('#8d8578',PLAIN,()=>k.quad(...[[-.72,7.24,1.2],[.72,7.24,1.2],[.72,9.44,.02],[-.72,9.44,.02]].map(([u,y,q])=>n.spot(d,d.long/2+u,q,y))))
    const [X,Z]=N.P(1.5,-7);k.using({ink:STONE},()=>{k.cone(X,Z,.15,1.05,13.2,15,20);k.cone(X,Z,1.05,1.05,15,21.8,20);k.cone(X,Z,1.05,1.2,21.6,21.85,20)});n.o.bell(X,Z,[[1.35,21.8],[.95,23],[.08,26.4]],{n:20});n.point(X,Z,26.3,1)
    const h=n.south(6.6,-13.6,-4.5),w=n.west(-13.6,2.6,6.6),q=[...n.win(h,-12,10.4,1.1,1.7,lit({rows:3})),...n.win(h,-12,6.6,1,1.8,thin())];k.solid(N.box(-13.6,2.6,-4.4,6.6),2,15.4,{openings:q})
    k.solid(N.box(-13.6,2.6,-4.4,3.1),15.3,20.7);n.slab(w,[[.1,15.3],[w.long,15.3],[.1,20.7]],0,-.4);x.lean(at(N,-13.9,15.1,7),at(N,-3,15.1,7),at(N,-3,21,2.4),at(N,-13.9,21,2.4))
  })
}

function stairs(k,t,x){
  const {loose,block}=t,L=-8.2,T=8.2
  k.using(story(['Stair tower and terrace door','Treppenturm und Terrassentür'],['The part towards the hill carries a square tower. From the terrace a door under a pointed arch leads in; Marie Bibesco had it remodelled in the 19th century.','Der Teil zum Hang trägt einen viereckigen Turm. Von der Terrasse führt eine Tür unter einem Spitzbogen hinein; Marie Bibesco ließ sie im 19. Jahrhundert umgestalten.']),()=>{
    const w=t.west(L,-3.4,T),n=t.north(-3.4,L,a0),s=t.south(T,L,a0),d=w.c(4.3),op=[]
    for(const [v,y,b,h] of [[2,12,.65,1.1],[2,9.5,.6,1],[2,7.2,.45,.8],[-2.4,12,.6,1.2]])op.push(...t.win(w,v,y,b,h,thin()));op.push(...t.win(w,6.7,12.3,1,1.5,lit({rows:3})),...t.win(w,7,7.6,.9,2.9,thin({door:true,rows:6})),[w.at(d),5.7,'pointed',1.4,2.7,.5,'door'],[s.at(1.4),1.2,'rect',.8,2,.3,'door'],...t.win(n,-6.4,8,.9,1.6,thin()))
    k.solid(A.box(L,-3.4,a0+.2,T),-1,14.2,{openings:op});x.lean(at(A,L-.35,14,T+.25),at(A,L-.35,14,-3.65),at(A,-1.6,18.8,-3.65),at(A,-1.6,18.8,T+.25));for(const f of [n,s])t.slab(f,f===n?[[0,14.1],[f.long,14.1],[0,16.3]]:[[0,14.1],[f.long,14.1],[f.long,16.3]],0,-.3);t.belt(w,[[13.8,.25,.16]])
    loose(STONE,PLAIN,()=>{for(let i=0;i<12;i++){const p=j=>{const u=j/6-1;return [d+u*1.05,8.1+1.6*(1-Math.abs(u)**1.5)]};k.beam(t.spot(w,...[p(i)[0],.1,p(i)[1]]),t.spot(w,p(i+1)[0],.1,p(i+1)[1]),.22,.24)}for(const q of [-1,1])block(w,d+q*1.05-.11,d+q*1.05+.11,5.6,8.15,.16);t.slab(w,[[d-.55,10.4],[d,9.6],[d+.55,10.4],[d+.5,11],[d-.5,11]],.12,0);for(let i=0;i<4;i++)block(w,d-1.9-i*.3,d+1.9+i*.3,3,5.65-i*.28,.7+i*.4)
      // The stair to the upper door.
      for(let i=0;i<8;i++)block(w,w.c(4.95)+i*.2,w.c(4.95)+i*.2+.21,3,5.9+i*.21,1.1);block(w,w.c(6.5),w.c(8),7.2,7.55,1.2);block(w,w.c(7.7),w.c(8),1,7.2,1);for(let i=0;i<8;i++)block(w,w.c(5)+i*.42,w.c(5)+i*.42+.14,5.9+Math.min(i,4)*.4,6.9+Math.min(i,4)*.4,1.15,1);k.beam(t.spot(w,w.c(4.9),1.08,6.95),t.spot(w,w.c(6.6),1.08,8.55),.2,.2);k.beam(t.spot(w,w.c(6.6),1.08,8.55),t.spot(w,w.c(8),1.08,8.55),.2,.2)})
    const q=t.west(L-.02,-.9,4.5),r=t.south(4.5,L,-3.4),m=t.north(-.9,L,-3.4);k.solid(A.box(L-.02,-.9,-3.4,4.5),13,20.7,{openings:[...t.win(q,1.9,15.2,.7,1.8,thin()),...t.win(q,1.9,19.1,.6,1.1,thin()),...t.win(m,-6,17,.6,1.2,thin())]});for(const f of [q,r,m,t.east(-3.4,-.9,4.5)])t.belt(f,[[14.1,.2,.1],[20.45,.28,.16]]);t.across(L-.02,-.9,-3.4,4.5,20.7,26.2,{e0:2.6,e1:2.6,over:.3});t.flue(-5.2,5,1.1,.9,14,27.2)
  })
  k.using(story(['Turret at the court','Türmchen am Hof'],['Behind the turret the way runs through the wing: from the bridge over the moat into the upper court.','Neben dem Türmchen führt der Weg durch den Flügel: von der Brücke über den Graben in den oberen Hof.']),()=>{
    const f=x.facet(A,-5.2,9.5,1.75,225),g=x.facet(A,-5.2,9.5,1.75,270),c=f.long/2,op=[];for(const [y,h] of [[5,.8],[7.6,.9],[10.6,1.5],[14.7,1.5]])op.push(...t.win(f,c,y,.5,h,thin({rim:.1})));op.push(...t.win(g,c,13.2,.35,.7,thin({rim:.1})),[g.at(c),1.2,'rect',.8,1.9,.3,'door']);x.eight(A,-5.2,9.5,1.75,-1,17,21.6,op)
  })
}

function pavilion(k,t,x){
  const s=t.S,a=t.A,{loose,block}=s,U=-7,V=6.8,H=4.75,E=16.3,R=22.7
  k.using(story(['South pavilion','Südpavillon'],['The tall south pavilion rises straight out of the moat, the only part of the old moat that is left. Its gable is plastered in ochre between edges of white stone.','Der hohe Südpavillon steigt gerade aus dem Graben auf, dem einzigen Rest des alten Burggrabens. Sein Giebel ist zwischen Kanten aus weißem Stein ocker verputzt.']),()=>{
    const f=s.south(H,U,V),e=s.east(V,-H,H),w=s.west(U,-H,H),op=[],ep=[]
    for(const [y,h] of [[12.6,2.5],[8.7,2.5],[4.7,2.5]]){for(const u of [-3.8,3.7])op.push(...s.win(f,u,y,1.5,h,lit({rows:5})));op.push(...s.win(f,0,y,.85,h-.1,lit({rows:5,cols:2})))}for(const u of [-4.6,-1.4])op.push(...s.win(f,u,2.3,.5,.9,thin()))
    for(const [v,y,b,h] of [[1.7,14.2,.6,1.5],[-1.3,13.1,.65,1.4],[1.7,10,.6,1.3],[-1.3,9.2,.6,1.4],[-1.3,5.6,.65,1.7],[-3.6,5.4,.6,1.4],[1.6,2.4,1,1.9],[-1.7,2,.9,1.7],[1.4,-1.4,.3,1.3]])ep.push(...s.win(e,v,y,b,h,thin()))
    k.using({ink:OCHRE,kind:PLASTER},()=>{k.solid(S.box(U,-H,V,H),-6.5,E,{openings:[...op,...ep]});x.gable(s,e,E,R,{ink:OCHRE,kind:PLASTER,openings:s.win(e,-1.1,17.2,.6,1.3,thin())});x.gable(s,w,E,R,{ink:OCHRE,kind:PLASTER})})
    for(const [g,d,c] of [[f,-1,f.long],[f,1,0],[e,1,0],[e,-1,e.long]])s.teeth(g,c,d,g===f&&d>0?1:-5.6,E-.1,{w:.95,h:.5});for(const u of [-3.8,0,3.7])for(const y of [4.7,8.7,12.6])for(const q of [-1,1])s.teeth(f,f.c(u)+q*(u?.88:.56),q,y-.2,y+2.8,{w:.5,h:.42});for(const [v,y,b,h] of [[1.7,14.2,.6,1.5],[-1.3,13.1,.65,1.4],[1.7,10,.6,1.3],[-1.3,9.2,.6,1.4]])for(const q of [-1,1])s.teeth(e,e.c(v)+q*(b/2+.13),q,y-.2,y+h+.4,{w:.45,h:.4})
    s.belt(f,[[E-.3,.3,.2]]);s.along(U,-H,V,H,E,R-.1,{over:.35});for(const u of [-3.8,3.7])lucarne(s,x,f,u,E,1,{foot:.9,crest:2.9,h:1.9});lucarne(s,x,f,0,E,0,{foot:.7,crest:1.9})
    s.flue(-5.9,-.2,1.2,2.2,19,26);s.flue(1.6,-.3,1.7,1,20.5,25.4)
  })
  k.using(story(['Square tower','Viereckiger Turm'],['A square tower stands beside the gate, where the wing and the south pavilion meet.','Ein viereckiger Turm steht neben dem Tor, wo Flügel und Südpavillon zusammentreffen.']),()=>{
    const u=8.1,e=a.east(u,16.8,21.2),n=a.north(16.8,3,u),op=[];for(const [v,y,b,h] of [[18.4,15.9,.6,1.2],[18.2,12.3,.6,1],[18.4,8.2,.55,1.1],[18.4,3.8,.85,1.7],[18.4,1.4,.5,.8]])op.push(...a.win(e,v,y,b,h,thin()));for(const [y,h] of [[15.8,1.1],[12.4,1.4],[8.4,1.4],[4.6,1.3]])op.push(...a.win(e,20.3,y,.5,h,thin()));for(const y of [15.9,9])op.push(...a.win(n,6.6,y,.55,1.1,thin()))
    k.solid(A.box(2.4,16.8,u,21.2),-6.5,17.7,{openings:op});for(const f of [e,n])a.belt(f,[[14.7,.22,.14],[17.4,.3,.2]]);a.along(2.4,16.8,u,21.2,17.7,24.8,{e0:2.7,e1:2.7,over:.3});a.dorm(e,18.8,17.7,{w:.7,h:1.2,side:.35,foot:.45,crest:1.3,top:'gable',deep:1.6})
  })
  k.using(story(['Corner to the garden','Ecke zum Garten'],['An eight-sided stair tower and a narrow annex with a bay on brackets close the court side of the pavilion.','Ein achteckiger Treppenturm und ein schmaler Anbau mit Erker auf Konsolen schließen die Hofseite des Pavillons.']),()=>{
    const w=s.west(-10.4,-4.9,-.6),n=s.north(-4.9,-10.4,-6.8),g=s.south(2.6,-9,-6.8),op=[...s.win(n,-8.8,13,.55,1.2,thin()),...s.win(n,-8.8,9.4,.7,1.9,lit({cols:2})),[w.at(w.c(-2.2)),1.6,'rect',.9,2.1,.35,'door']],q=[...s.win(g,-7.9,13.3,.7,1.2,thin()),...s.win(g,-7.9,8.8,.9,2.5,lit({cols:2})),...s.win(g,-7.9,4.4,.8,1.9,thin())]
    k.solid(S.box(-10.4,-4.9,-6.8,-.6),-1,15.4,{openings:op});k.solid(S.box(-9,-.8,-6.8,2.6),-1,15.6,{openings:q});s.along(-10.4,-4.9,-5,-.6,15.4,19.4,{over:.2,gables:[1,1]});x.gable(s,w,15.4,19.5,{flower:false});x.lean(at(S,-10,15.4,3),at(S,-6.9,15.4,3),at(S,-6.9,20.3,-.8),at(S,-10,18.6,-.8))
    loose(STONE,ASHLAR,()=>{block(w,w.c(-1.7),w.c(-.7),8,9.7,.75);for(const v of [-1.55,-.85])block(w,w.c(v)-.15,w.c(v)+.15,7.1,8,.7,-.1,.1)});loose(OLD,SLATE,()=>s.slab(w,[[w.c(-1.8),9.7],[w.c(-.6),9.7],[w.c(-.6),10.5],[w.c(-1.8),10.5]],.5,0))
    s.flue(-8.4,-3.4,1,1.2,16.5,24)
    const b=[270,225,180],F=b.map(q=>x.facet(S,-9.5,1.1,2.2,q)),c=F[0].long/2,o=[];for(const [y,h] of [[13.5,1.2],[9.2,1.5]])o.push(...s.win(F[1],c,y,.65,h,thin()));for(const [i,y] of [[0,11.6],[0,5],[2,11.4],[1,5.6],[2,3.4]])o.push([F[i].at(c),y,'rect',.2,1.1,.4,'dark']);x.eight(S,-9.5,1.1,2.2,-1,15.2,21,o)
    loose(SLATES,SLATE,()=>{const [X,Z]=F[1].at(c,.1);k.cone(X,Z,.75,.05,7,7.8,4)})
  })
}

function little(k,t,x){
  const {loose,block}=t,a=-8.3,b=-.5,n=-7.2,s=6.2,E=12.3,o={ink:PLASTERED,kind:PLASTER}
  k.using(story(['Little castle','Kleines Schloss'],['Jacques Berziau built this older house around 1455. The clock hangs on its eight-sided stair tower.','Jacques Berziau baute dieses ältere Haus um 1455. Die Uhr hängt an seinem achteckigen Treppenturm.']),()=>{
    const e=t.east(b,n,s),f=t.south(s,a,b),w=t.west(a,n,s),op=[]
    for(const v of [3.9,-.7,-4.9])for(const [y,h] of [[9.5,1.8],[6.4,1.8],[2.6,2.3]]){if(v===-.7&&y<3){op.push([e.at(e.c(v)),1.8,'rect',1.1,2.2,.35,'door'],...t.win(e,v,4.3,1.1,.65,thin({cols:4,rows:1})))}else op.push(...t.win(e,v,y,1.35,h,lit()))}
    for(const y of [6.3,9.7])op.push(...t.win(f,-4.2,y,1.3,1.8,lit()));op.push([f.at(f.c(-4.6)),1.8,'rect',1,2.1,.3,'door']);for(const v of [3,-1,-4.6])for(const y of [6.4,9.5])op.push(...t.win(w,v,y,1,1.6,lit()))
    k.using({ink:PLASTERED,kind:PLASTER},()=>k.solid(K.box(a,n,b,s),0,E,{openings:op}));x.gable(t,f,E,17.4,{ink:OCHRE,kind:PLASTER,flower:false,openings:t.win(f,-4.4,13,1.1,1.6,lit({rows:3}))});loose(OCHRE,PLASTER,()=>{for(const [p,q,r,z] of [[0,f.long,1,12.3]]){const c=f.c(-4.4),W=.95,d=f.c(-4.6);for(const [u0,u1,y0,y1] of [[p,Math.min(c,d)-W,r,z],[Math.max(c,d)+W,q,r,z]])block(f,u0,u1,y0,y1,.03)}})
    for(const [g,c,d] of [[e,0,1],[f,f.long,-1],[f,0,1],[e,e.long,-1]])t.teeth(g,c,d,1.6,E-.2,{w:.6,h:.42});t.belt(e,[[E-.2,.2,.14]]);t.across(a,n-.4,b,s,E,17.3,{ink:OLD,over:.3});t.dorm(e,-.7,E,{w:1.2,h:1.5,side:.42,foot:.3,crest:1.4,top:'gable',cross:true,roof:OLD});t.flue(-4.5,3.6,.9,1.6,16,20);t.flue(-3.9,-6.6,1.2,1.3,16,21)
    const A0=-11.3,N0=-12.9,g=t.east(-.4,N0,n),h=t.south(n,A0,-.4),W=t.west(A0,N0,n),q=[];for(const [y,l] of [[14,1.1],[11.6,1.1],[9,1.2],[6,1],[2.6,2.2]])q.push(...t.win(g,-8.5,y,y<3?1:.6,l,thin()));for(const y of [6.4,10])q.push(...t.win(W,-10,y,1,1.6,lit()),...t.win(h,-9.8,y,1,1.6,lit()))
    k.using({ink:OCHRE,kind:PLASTER},()=>{k.solid(K.box(A0,N0,-.4,n),0,16.2,{openings:q});for(const z of [g,W])x.gable(t,z,16.2,20.9,{ink:OCHRE,kind:PLASTER,flower:false})});for(const [z,c,d] of [[g,0,1],[W,0,1],[W,W.long,-1],[h,0,1]])t.teeth(z,c,d,1.6,16,{w:.6,h:.42});t.along(A0,N0,-.4,n,16.2,20.8,{over:.25});t.flue(-9.4,-10,1.2,1.6,20,22.8)
    const y=90,r=1.8,u=.5,v=-12.6,F=x.facet(K,u,v,r,y),c=F.long/2,p=[];for(const [z,l] of [[13.6,.9],[10.8,.7],[7,.6]])p.push(...t.win(F,c,z,.4,l,thin({rim:.08})));p.push([F.at(c),1.8,'rect',.95,2.1,.3,'door']);x.eight(K,u,v,r,0,17.4,20.4,p,{ink:OCHRE,kind:PLASTER});for(const q of [45,90,135,0])for(const [z,d] of [[0,1],[F.long,-1]])t.teeth(x.facet(K,u,v,r,q),z,d,1.7,17,{w:.42,h:.4})
    loose('#4d5b66',PLAIN,()=>t.slab(F,Array.from({length:18},(_,i)=>[c+Math.cos(i/9*Math.PI)*.62,16.1+Math.sin(i/9*Math.PI)*.62]),.1,0));loose('#e8e2d2',PLAIN,()=>{for(let i=0;i<12;i++)block(F,c+Math.cos(i/6*Math.PI)*.5-.03,c+Math.cos(i/6*Math.PI)*.5+.03,16.07+Math.sin(i/6*Math.PI)*.5,16.14+Math.sin(i/6*Math.PI)*.5,.12,.09);k.beam(t.spot(F,c,.12,16.1),t.spot(F,c+.25,.12,16.35),.04);k.beam(t.spot(F,c,.12,16.1),t.spot(F,c+.3,.12,15.8),.04)})
    const [X,Z]=K.P(u,v);for(let i=0;i<4;i++)loose(OLD,SLATE,()=>{const f=side(X,Z,1.25,K.bear(45+i*90),.6);block(f,0,.6,18.3,18.8,.1,-.5)})
  })
}

function chapel(k,t,x){
  const {loose,block}=t,a=-4.4,b=4.2,n=-4.2,s=2.6,E=6,R=11.4
  k.using(story(['Chapel','Kapelle'],['The chapel of Our Lady of Loreto was first named in 1454. Marie Bibesco had it changed in 1893 with the architect Victor Laloux; its canopy at the door dates from then.','Die Kapelle Unserer Lieben Frau von Loreto wurde 1454 zuerst genannt. Marie Bibesco ließ sie 1893 mit dem Architekten Victor Laloux verändern; aus dieser Zeit stammt das Vordach an der Tür.']),()=>{
    const w=t.west(a,n,s),e=t.east(b,n,s),f=t.south(s,a,b),g=t.north(n,a,b),c=w.c(-.8),op=[[w.at(c),2,'pointed',1.4,2.6,.4,'door'],...t.win(f,1.5,3.2,.7,1.4,thin({round:true})),...t.win(g,-1.6,3.2,.7,1.6,thin({round:true})),...t.win(g,1.8,3.2,.7,1.6,thin({round:true})),[e.at(e.c(-.8)),2.6,'pointed',1.5,3.2,.4,'glass']]
    k.using({ink:PLASTERED,kind:PLASTER},()=>{k.solid(C.box(a,n,b,s),-7,E,{openings:op});for(const q of [w,e])x.gable(t,q,E,R,{ink:PLASTERED,kind:PLASTER})});t.along(a,n,b,s,E,R-.15,{over:.25});for(const [q,u,d] of [[f,0,1],[f,f.long,-1],[e,0,1],[e,e.long,-1],[w,0,1],[w,w.long,-1]])t.teeth(q,u,d,q===w?1.7:-6,E-.1,{w:.55,h:.42})
    loose(STONE,PLAIN,()=>{for(const q of [e.c(-.8)]){t.m.arch(e,q,2.6,4.3,.78,.18,.08,8);block(e,q-.05,q+.05,2.6,5.6,-.05,-.3)}for(const q of [-1.2,1.2]){const [X,Z]=w.at(c+q,1.7);k.column?.(X,Z,.14,1.8,4.1,{n:8});block(w,c+q-.12,c+q+.12,4,4.25,1.85)}block(w,c-1.4,c+1.4,4.2,4.5,1.9);t.slab(w,[[c-1.4,4.5],[c+1.4,4.5],[c,6.2]],1.85,1.6)});x.lean(t.spot(w,c-1.6,2,4.4),t.spot(w,c-1.6,0,4.4),t.spot(w,c,0,6.3),t.spot(w,c,2,6.3));x.lean(t.spot(w,c+1.6,0,4.4),t.spot(w,c+1.6,2,4.4),t.spot(w,c,2,6.3),t.spot(w,c,0,6.3))
  })
  const watch=(D,u,v,r,foot,y0,y1,top,looks)=>{const F=looks.map(q=>x.facet(D,u,v,r,q)),[X,Z]=D.P(u,v);k.solid(D.box(u-r*.72,v-r*.72,u+r*.72,v+r*.72),foot,y0-.7);k.using({ink:STONE,kind:PLAIN},()=>{for(let i=0;i<3;i++)k.solid(arc(X,Z,r*(.84+i*.08),D.bear(22.5),D.bear(22.5)+360,8),y0-.75+i*.25,y0-.49+i*.25)});x.eight(D,u,v,r,y0,y1,top,F.flatMap(f=>t.win(f,f.long/2,y0+(y1-y0)*.5,.5,.6,thin({rim:.08,rows:2}))))}
  k.using(story(['Watch turrets','Wachttürmchen'],['Two eight-sided turrets stand at the corners of the terrace wall and look down the valley.','Zwei achteckige Türmchen stehen an den Ecken der Terrassenmauer und blicken ins Tal.']),()=>{watch(C,3.6,3.5,1.35,-7,.7,3.9,6.6,[180,135,90]);watch(turned(-35.4,48.6,82),0,0,2,-7.5,.9,4.2,7.5,[225,180,90])})
}

function gate(k,t,x){
  const {loose,block}=t,Y=-1.75,V=.6
  k.using(story(['Gatehouse','Torbau'],['The Renaissance gate between two round towers was probably built between 1547 and 1552 for Antoine de Souvré. It has been a protected monument since 1948.','Das Renaissancetor zwischen zwei Rundtürmen entstand wohl zwischen 1547 und 1552 für Antoine de Souvré. Es steht seit 1948 unter Denkmalschutz.']),()=>{
    for(const [u,b] of [[-5.8,175],[4.1,185]]){
      const [X,Z]=t.tower(u,V,2.45,-7,4.3,[[b,-.4,.95,1.4,thin({cross:true})],[b,2.3,.85,1.4,{hood:'flat',rim:.18,blind:true}]],{n:36});loose(STONE,PLAIN,()=>{k.cone(X,Z,2.47,2.62,3.85,4.05,36);k.cone(X,Z,2.62,2.68,4.2,4.4,36)});k.using({ink:STONE,kind:PLAIN},()=>k.corbels(round(X,Z,2.45,36),4,{out:.18,high:.2,wide:.14,every:.34}))
      t.o.bell(X,Z,[[2.78,4.3],[2.62,4.8],[2.45,5.5],[2.1,6.3],[1.6,7],[1.05,7.5],[.78,7.8]],{n:36,ink:OLD});t.o.bell(X,Z,[[.72,7.7],[.72,9.8]],{n:8});t.o.bell(X,Z,[[.92,9.75],[.82,10.2],[.5,10.65],[.18,10.95]],{n:16});t.point(X,Z,10.9,1.5)
      const f=side(X,Z,2.25,G.bear(b),1.7),c=.85;loose(STONE,ASHLAR,()=>{block(f,.05,1.65,4.2,6.3,.35,-1.2);block(f,-.08,1.78,6.25,6.45,.5,-1);t.slab(f,t.arcs(c,6.45,1.5,.5,8),.35,-.8);block(f,.1,1.6,3.5,4.2,.4,-.1,.24)});for(const q of [-.34,.34])loose(DARK,PLAIN,()=>t.slab(f,[[c+q-.2,4.8],[c+q+.2,4.8],...t.arcs(c+q,5.7,.4,.2,6)],.37,.34))
    }
    const a=-3.9,b=2.2,f=t.south(1.5,a,b),c=f.c(-.85),g=t.north(-3,-7.6,6);
    // The screen with its arch, and the low rooms behind it to the park.
    const l=c-1.55,r=c+1.55;for(const [p,q] of [[a,-2.4],[.7,b]])k.solid(G.box(p,-.6,q,1.5),-7,4.2);x.over(f,l,r,.6,1.5,4.2,2.1);loose(STONE,PLAIN,()=>{block(f,0,f.long,3.95,4.25,.22);block(f,0,f.long,2.55,2.7,.08);t.m.arch(f,c,Y,.62,1.55,.25,.08,14);for(const u of [.45,1.15,4.55,5.2,5.8]){block(f,u-.09,u+.09,2.7,3.95,.12)}t.slab(f,Array.from({length:14},(_,i)=>[c+Math.cos(i/7*Math.PI)*.6,3.35+Math.sin(i/7*Math.PI)*.55]),.16,0)});loose('#cbbfa4',PLAIN,()=>{for(const u of [.8,4.9,5.5])block(f,u-.2,u+.2,2.85,3.7,.03)});t.along(a-.3,-.8,b+.3,1.6,4.2,5,{over:.2,ends:0})
    k.using({ink:ROUGH,kind:RUBBLE},()=>{for(const [p,q,us] of [[-7.7,-2.4,[-6.2,-3.4]],[.7,6.1,[4]]])k.solid(G.box(p,-3.1,q,-.4),-6,1.35,{openings:us.map(u=>[g.at(g.c(u)),Y+.1,'round',.9,2.1,.35,u===-6.2?'dark':'door'])})});for(const [p,q] of [[-8,-2.3],[.6,6.4]])x.lean(at(G,q,1.2,-3.4),at(G,p,1.2,-3.4),at(G,p,2.9,-.5),at(G,q,2.9,-.5));x.lean(at(G,.75,2.3,-3.3),at(G,-2.45,2.3,-3.3),at(G,-2.45,3.3,-.4),at(G,.75,3.3,-.4),STONE,PLAIN);x.over(g,g.c(.7),g.c(-2.4),.7,1,2.3,2.6)
    // The bridge over the moat.
    k.using({ink:ROUGH,kind:RUBBLE},()=>{k.solid(G.box(-3.6,1.4,1.9,3.2),-8,Y);k.solid(G.box(-3.6,6.4,1.9,16),-8,Y);k.solid(G.box(-3.6,3.1,1.9,6.5),-2.9,Y);for(const u of [-3.6,1.5])k.solid(G.box(u,2.6,u+.4,16),Y-.1,Y+.95)});for(const u of [-3.6,1.9]){const h=u<0?t.west(u,3.2,6.4):t.east(u,3.2,6.4);x.over(h,0,h.long,-5,2,-2.8,.8)}loose(STONE,PLAIN,()=>{for(const u of [-3.68,1.42])k.solid(G.box(u,2.6,u+.56,16.1),Y+.95,Y+1.12)});loose('#a69a85',PAVING,()=>k.lid(G.box(-3.2,-3,1.5,16),Y+.04))
  })
}

function walls(k,t,x){
  const {loose,block}=t,{line}=x
  k.using(story(['Terraces against the hill','Terrassen am Hang'],['Two high terraces lead from the slope straight to the upper floors. They were laid out in the 19th century. Below lies a bakehouse with two ovens.','Zwei hohe Terrassen führen vom Hang direkt zu den oberen Stockwerken. Sie wurden im 19. Jahrhundert angelegt. Darunter liegt ein Backhaus mit zwei Öfen.']),()=>{
    line([[-4,-15.7],[-10.4,-12.6],[-26,-7.4]],2,11.3,.8);line([[-3.8,-18.2],[-6.4,-20.4],[-10,-21.4],[-14,-21.2],[-17.4,-20.2],[-21,-17.4],[-24.4,-13.6],[-26.8,-8.8],[-27.4,-5]],6,15.2,.8,{ink:PLASTERED,kind:PLASTER})
    line([[-27.4,-5],[-30,-1.4],[-38.6,1.4]],0,11.6,.7,{ink:PLASTERED,kind:PLASTER});line([[-8,7],[-14.6,5.2],[-21,3.6]],0,4.75,.6)
    // The arcade of the bakehouse with its terrace.
    const D=turned(-26,1.6,105),f=D.F(-5.4,2.4,5.4,2.4),u=[1.9,5.1,8.3];k.using({ink:PLASTERED,kind:PLASTER},()=>{k.solid(D.box(-5.4,-4,5.4,2.4),0,6.2,{openings:u.map((c,i)=>[f.at(c),1.9,'round',2.1,2.6,.5,i<2?'pane':'dark'])})});loose(STONE,PLAIN,()=>{for(const c of u)t.m.arch(f,c,1.9,3.45,1.06,.2,.08,10);block(f,-.1,f.long+.1,5.9,6.25,.3)});loose('#e9e4d6',PLAIN,()=>{for(const c of u.slice(0,2))for(let i=-2;i<3;i++)k.beam(t.spot(f,c+i*.4,-.42,1.95),t.spot(f,c+i*.4,-.42,4.2),.07)});t.m.balustrade(f,0,f.long,6.2,{h:.95,every:3.6,step:.4,ink:STONE})
    for(const [a,b] of [[0,1]])loose(HEDGE,LEAVES,()=>line([[-8.4,6.2],[-14.6,4.4],[-21,2.8]],3.6,6.2,.9,{ink:HEDGE,kind:LEAVES,cap:null}));loose('#efece2',WOOD,()=>{const q=[[-8.2,7],[-14.6,5.1],[-21,3.5]];for(let i=0;i<2;i++){for(const y of [6,6.6])k.beam([q[i][0],y,q[i][1]],[q[i+1][0],y,q[i+1][1]],.09);for(let j=0;j<4;j++){const s=j/4,X=q[i][0]+(q[i+1][0]-q[i][0])*s,Z=q[i][1]+(q[i+1][1]-q[i][1])*s;k.beam([X,4.8,Z],[X,6.7,Z],.12)}}})
    loose(STONE,PLAIN,()=>{k.cone(-14.9,-5.6,1.1,1.1,4.4,5.2,16);k.cone(-14.9,-5.6,1.2,1.2,5.2,5.35,16)})
  })
  k.using(story(['Terrace wall and moat','Terrassenmauer und Graben'],['A high wall carries the upper court above the valley. In the dry moat a garden was laid out in 1964, where tennis was once played.','Eine hohe Mauer trägt den oberen Hof über dem Tal. Im trockenen Graben entstand 1964 ein Garten, wo man einst Tennis spielte.']),()=>{
    line([[-34.4,49],[-20,47.6],[-4,46]],-8,3.1,.9,{ink:PLASTERED,kind:PLASTER});line([[-36,47],[-37.6,40],[-39.6,31]],-5,[3.1,2.9,2.7],.7);line([[5,39],[5.7,34],[6.1,30]],-7,2.9,.8);loose('#a9a08d',CLOTH,()=>{k.solid([[-35.6,45],[-35.6,48.6],[-4,45.6],[-4,42.2]],0,1.88);k.solid([[2,30],[2,39],[4.8,39],[5.8,30]],0,1.88)});line([[6.6,20.4],[15.8,20.9]],-6,.35,.7);for(let i=0;i<5;i++)line([[15.9,21+i*4.7],[15.9,25.7+i*4.7]],-8,.15-i*.28,.6)
    loose('#e9e6dc',PLAIN,()=>{for(let i=0;i<5;i++){const X=15.9,Z=22+i*5,y=.3-i*.29;k.cone(X,Z,.28,.2,y,y+.3,10);k.cone(X,Z,.12,.45,y+.3,y+.95,10);k.cone(X,Z,.52,.46,y+.95,y+1.06,10)}})
    loose('#b05a58',LEAVES,()=>{for(let i=0;i<26;i++)k.cone(16.9+(i%2)*.5,21.6+i*.86,.5,.15,ry(21.6+i*.86)-.2,ry(21.6+i*.86)+.55,6)});loose(HEDGE,LEAVES,()=>{for(let i=0;i<4;i++)for(const u of [8.4,12.2])k.solid([[u,24+i*5],[u+2.2,24+i*5],[u+2.2,27.4+i*5],[u,27.4+i*5]],-6.5,floor(26+i*5)+.35)})
    // Bushes and two slim trees before the east front.
    loose('#3f5a33',LEAVES,()=>{for(const [v,r,h] of [[-1.6,.85,7],[-13.8,1.2,6],[9,.6,3.2]]){const [X,Z]=A.P(6.9,v);k.cone(X,Z,r*.8,r,0,h*.35,10);k.cone(X,Z,r,.1,h*.35,h,10)}for(const [v,r] of [[7,.8],[5.2,.7],[3.4,1],[1.4,1.1],[-4.4,1.2],[-6.6,1],[-9,1],[-11,1.1]]){const [X,Z]=A.P(6.8,v);k.cone(X,Z,r*.8,r,.2,.2+r*.7,9);k.cone(X,Z,r,r*.3,.2+r*.7,.2+r*1.6,9)}})
  })
}
const floor=z=>-4.1-Math.max(0,z-20)*.07,ry=z=>-.35-(z-21)*.05

function garden(k,t){
  const {loose}=t,Y=1.85
  k.using(story(['French garden','Französischer Garten'],['Low hedges and clipped yews frame the flower beds of the upper court. The garden dates from 1966.','Niedrige Hecken und beschnittene Eiben rahmen die Blumenbeete des oberen Hofs. Der Garten stammt von 1966.']),()=>{
    const hedge=(pts,w=.4)=>loose(HEDGE,LEAVES,()=>{for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2],d=[(b[0]-a[0])/l*w/2,(b[1]-a[1])/l*w/2];k.solid([[a[0]-d[0]+n[0],a[1]-d[1]+n[1]],[b[0]+d[0]+n[0],b[1]+d[1]+n[1]],[b[0]+d[0]-n[0],b[1]+d[1]-n[1]],[a[0]-d[0]-n[0],a[1]-d[1]-n[1]]],Y-.6,Y+.5)}})
    const bed=(ring,ink)=>{hedge([...ring,ring[0]]);const cx=ring.reduce((s,q)=>s+q[0],0)/ring.length,cz=ring.reduce((s,q)=>s+q[1],0)/ring.length,inner=ring.map(([a,b])=>[cx+(a-cx)*.8,cz+(b-cz)*.8]);loose(ink,LEAVES,()=>k.solid(inner,Y-.6,Y+.3))}
    const curve=(cx,cz,r,a,b,n=8)=>Array.from({length:n+1},(_,i)=>{const q=(a+(b-a)*i/n)*Math.PI/180;return [cx+Math.sin(q)*r,cz-Math.cos(q)*r]})
    bed([[-36,31],[-30,28],[-25.4,26.4],...curve(-29,32,3.8,70,170,6),[-34,38.4]],'#a8564f');bed([[-22.4,27],[-19,27.6],...curve(-17.4,32.4,3.8,30,150,6),[-22.4,38.2]],'#a8564f');bed([[-34.4,40.4],[-29,39.8],[-25.2,44.6],[-33,45.6]],'#b3625a');bed([[-22.4,40.4],[-14,39.6],[-8.4,43.4],[-22,44.8]],'#b3625a');bed([[-6.4,32.4],[-1.6,32.4],[-1.6,37.4],[-6.4,37.4]],'#c08a80');bed([[.4,32.6],[3.8,32.8],[3.6,37],[.4,37]],'#c08a80')
    loose('#3f5a30',LEAVES,()=>{for(const [x,z] of [[-36,30.6],[-32.6,29.4],[-28.8,28.2],[-24.9,26],[-20,26],[-34.2,33.8],[-34.4,36.6],[-28.8,37.2],[-26,38.6],[-22,39],[-18.4,39.2],[-16.6,29.8],[-13.4,31.8],[-10.4,34.4],[-7.6,31.6],[-9.8,37],[-6.6,37.8],[-13.8,42.8],[-20,42.6],[-27.6,44.4],[-3.6,32.8],[.3,33],[-4,36.4],[.6,36.4]]){k.cone(x,z,.62,.68,Y-.4,Y+1.1,10);k.cone(x,z,.68,.35,Y+1.1,Y+1.5,10)}})
  })
}

const eye=(D,u,y,v)=>at(D,u,y,v)
export const castle=surveyed({
  id:'courtanvaux',name:['Château de Courtanvaux','Schloss Courtanvaux'],place:['Bessé-sur-Braye, France','Bessé-sur-Braye, Frankreich'],spot:[0.7356,47.8442],zero:97,survey:200,office:'fr',park:150,reach:230,woods:[60,0.25],themes:[['5',['Renaissance','Renaissance']]],
  clear:(x,z)=>Math.hypot(x,z)>190||clearOf([...BARE,COURT,MOAT,LOWER,UPPER,[[6,-26],[48,-20],[60,12],[60,38],[17,44],[7,20]],[[17,44],[30,44],[29,66],[15,66]]])(x,z),
  level:[[UPPER,11],[LOWER,4.55],[COURT,(x,z,y)=>Math.max(1,Math.min(1.9,y))],[MOAT,(x,z,y)=>x>6?Math.min(y,floor(z)):Math.min(y,-5.8)],[[[16.6,21],[19,21],[19,44],[16.6,44]],(x,z)=>ry(z)-.5]],
  look:{loose:true,wall:['#d9cfba',6],trim:'#e2d8c4',windows:{wide:0.95,high:1.3,every:5,story:2.9},parts:[]},
  more,
  about:['The ground, the outlines and most heights come from the laser survey of the French mapping agency. The long front, the south pavilion, the court side, the little castle, the chapel and the gatehouse are drawn by hand after photographs, to about half a metre. Estimated are the north end, the west end behind the upper terrace, the back of the little castle and the pattern of the flower beds. Drawing rooms and chapel are not shown inside.','Gelände, Umrisse und die meisten Höhen stammen aus der Laservermessung des französischen Kartenamts. Die lange Front, der Südpavillon, die Hofseite, das kleine Schloss, die Kapelle und der Torbau sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Geschätzt sind das Nordende, das Westende hinter der oberen Terrasse, die Rückseite des kleinen Schlosses und das Muster der Beete. Salons und Kapelle fehlen im Inneren.'],
  stages:[[2026,['Today','Heute'],['The great and the little castle around the upper court, with chapel, moat and gatehouse.','Das große und das kleine Schloss um den oberen Hof, mit Kapelle, Graben und Torbau.']]],
  table:[-4,10,56,125],mini:{view:[[-8,6,14],125,26,120],foot:-8},home:[eye(A,2,8,6),112,9,68],cover:[eye(A,3,9,9),122,5,54],
  sights:[[['Long front','Lange Front'],eye(A,5,9,1),A.bear(92),4,50],[['South pavilion','Südpavillon'],eye(S,3,8,0),138,3,38],[['Court side','Hofseite'],eye(A,-6,9,8),A.bear(238),16,25],[['Little castle','Kleines Schloss'],eye(K,-3,9,-3),K.bear(108),4,34],[['Gatehouse','Torbau'],eye(G,-.8,3,1),G.bear(186),5,26],[['Chapel and terrace wall','Kapelle und Terrassenmauer'],[0,5,40],205,4,50],[['From above','Von oben'],[-10,2,16],195,38,110]],
  story:[['The Berziau family came to Courtanvaux in the middle of the 15th century and built first the little castle, then the great one.','Die Familie Berziau kam Mitte des 15. Jahrhunderts nach Courtanvaux und baute erst das kleine, dann das große Schloss.'],
    ['It passed by marriage and inheritance to the Souvré, to the Louvois and in 1781 to the Montesquiou. Between 1459 and 1978 it was never sold.','Durch Heirat und Erbe kam es an die Souvré, an die Louvois und 1781 an die Montesquiou. Zwischen 1459 und 1978 wurde es nie verkauft.'],
    ['Since 1978 castle and park belong to the town of Bessé-sur-Braye.','Seit 1978 gehören Schloss und Park der Stadt Bessé-sur-Braye.']],
  sources:[['Ministry of Culture: Château de Courtanvaux','https://pop.culture.gouv.fr/notice/merimee/PA00109687'],['Pays d’art et d’histoire du Perche sarthois: Focus Courtanvaux','https://www.perche-sarthois.fr//content/download/1936/8620/file/FOCUS-COURTANVAUX-WEB.pdf']]
})
