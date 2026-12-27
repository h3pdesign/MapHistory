import {pave,surveyed} from './survey.js'
import {carpenter,F,front,rail,spot} from './timber.js'
import {roofer} from './roofs.js'
import {arc,ASHLAR,DARK,outline,PAVING,PLAIN,PLASTER,RUBBLE,SLATE as slateKind,TILES,WATER,within} from './kit.js'

// Drawn by hand after photographs of every side; outlines, eaves and ridges after the measured roofs and the surface model (1 m).
// Heights are metres over 200, the court lies at 23. Rings run as on a map against the clock.
const DARKSTONE='#a08c7b',STONE='#bda68a',COAT='#c5a885',ROSE='#9f7160',TILE='#a35c44',SLATE='#53565a',LEAD='#6f777d',COPPER='#7fb09d'
const CASTLE=[[-13,-31.5],[-20.5,-26.6],[-26,-14],[-31.5,6],[-22,14.5],[-7.4,21],[2,21.5],[14.5,21.8],[25,19.2],[34,12.6],[37,5],[35.4,-3],[30,-12],[22.6,-20.6],[18.4,-25.6],[14,-24],[-4,-25.6]]
const COURT=[[-9,-24.4],[-17,-13.4],[-3.8,-7],[-.6,-3],[10.4,1.1],[7.3,6.2],[3.8,11.5],[9.3,13],[12.2,11.6],[24.6,6.6],[23.4,.2],[21.4,-5.1],[9.7,-15.2],[11.9,-21],[-4,-22.6]]

function more(k,ground,p,data){
  data.around.trees=data.around.trees.filter(([x,z])=>!within(CASTLE,x,z));pave(data,COURT)
  const m=carpenter(k,{stone:STONE,trim:ROSE,roof:TILE,dark:'#4a3b32',bar:'#d9d2c4',shutter:['#9c3f38','#efe9dc']}),{pane,loose,block,arch,round,door}=m,R=roofer(k,m,{ink:SLATE,edge:'#7c4a3c',metal:'#5a5f63'}),{up,tip,vane}=R
  const u=(o,draw)=>k.using(o,draw),item=(name,text,draw)=>u({item:{name,text}},draw),P=([x,z],y)=>[x,y,z],sides=ring=>ring.map((q,i)=>F(q,ring[(i+1)%ring.length])),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
  const low=f=>Math.min(...[0,.25,.5,.75,1].map(t=>ground(...f.at(f.long*t,.4))))-1.8
  const wall=(f,y1,ops=[],{ink=STONE,kind=RUBBLE,y0=low(f)}={})=>u({ink,kind},()=>front(k,f,[[0,y0],[f.long,y0],[f.long,y1],[0,y1]],ops))
  const roof=(list,ink=TILE)=>u({ink,kind:ink===TILE?TILES:slateKind},()=>list.forEach(q=>q.length>3?(up([q[0],q[1],q[2]]),up([q[0],q[2],q[3]])):up(q)))
  const wallBack=(f,y0,y1,d=.5)=>front(k,F(f.at(f.long,-d),f.at(0,-d)),[[0,y0],[f.long,y0],[f.long,y1],[0,y1]],[])
  /** Corner stones in courses, by turns long and short. */
  const quoins=(f,y0,y1,at=[0,1])=>loose(ROSE,PLAIN,()=>{for(const e of at)for(let y=y0,i=0;y<y1-.3;y+=.62,i++){const w=i%2?.62:.4;e?block(f,f.long-w,f.long+.04,y,y+.56,.05):block(f,-.04,w,y,y+.56,.05)}})
  /** Eaves with a row of small blocks. */
  const eaves=(f,y,{teeth=false,a=0,b=f.long}={})=>loose('#8d5443',PLAIN,()=>{block(f,a,b,y-.28,y,.22);if(teeth)for(let v=a+.2;v<b-.1;v+=.42)block(f,v,v+.2,y-.55,y-.28,.16)})
  const gothic=(f,c,y,w,h,back='pane')=>{const big=outline('pointed',w+.44,h+.3),ring=outline('pointed',w,h),e=ring.length,q=(r,o)=>spot(f,c+r[0],o,y+r[1]);loose(ROSE,PLAIN,()=>{for(let i=1;i<e;i++){const j=(i+1)%e;k.quad(q(big[i],.08),q(big[j],.08),q(ring[j],.08),q(ring[i],.08));k.quad(q(big[j],.08),q(big[i],.08),q(big[i],0),q(big[j],0))}if(back==='pane')block(f,c-.04,c+.04,y,y+h-w*.4,-.2,-.28)});return [[f.at(c),y,'pointed',w,h,.4,back]]}
  /** Small windows under the eaves with painted shutters. */
  const hatch=(f,c,y,w=.72,h=.62)=>{loose('#9c3f38',PLAIN,()=>block(f,c-w/2,c+w/2,y,y+h,.07));loose('#efe9dc',PLAIN,()=>block(f,c-w/2,c+w/2,y+h*.36,y+h*.64,.09,.05))}
  /** A closet on corbels with a lean roof: from y0 to y1. */
  const closet=(f,c,y0,y1,w=1.1,d=.85)=>{u({ink:COAT,kind:PLASTER},()=>k.solid([f.at(c-w/2),f.at(c+w/2),f.at(c+w/2,d),f.at(c-w/2,d)].reverse(),y0,y1));loose(ROSE,PLAIN,()=>{for(const s of [-1,1])for(const [a,b,o] of [[0,.3,d],[.3,.6,d*.7],[.6,.9,d*.4]])block(f,c+s*(w/2-.13)-.13,c+s*(w/2-.13)+.13,y0-b,y0-a,o)});roof([[spot(f,c-w/2-.14,d+.2,y1-.05),spot(f,c+w/2+.14,d+.2,y1-.05),spot(f,c+w/2+.14,0,y1+.8),spot(f,c-w/2-.14,0,y1+.8)]])}
  /** A dormer of tiles like a small tent: [eaves, ridge, way between]. */
  const tent=(f,c,y,[e,t,run],ink=TILE)=>{const o=v=>-(v-e)/(t-e)*run,a=.62,h=1;loose('#5d3a30',DARK,()=>k.polygon([spot(f,c-a,o(y)+.24,y),spot(f,c+a,o(y)+.24,y),spot(f,c,o(y)+.14,y+h)]));loose('#d9d2c4',PLAIN,()=>k.beam(spot(f,c,o(y)+.28,y),spot(f,c,o(y)+.2,y+h*.6),.06,.05));roof([[spot(f,c-a-.35,o(y)+.45,y-.12),spot(f,c,o(y)+.45,y+h+.1),spot(f,c,o(y+h+.15),y+h+.15)],[spot(f,c+a+.35,o(y)+.45,y-.12),spot(f,c,o(y)+.45,y+h+.1),spot(f,c,o(y+h+.15),y+h+.15)]],ink)}
  const stack=(x,z,y0,y1,s=.5,turn=40)=>{u({ink:'#d8d2c2',kind:PLASTER},()=>k.solid(arc(x,z,s,turn,turn+360,4).reverse(),y0,y1));loose('#6b655c',PLAIN,()=>k.solid(arc(x,z,s*1.25,turn,turn+360,4).reverse(),y1,y1+.14))}
  /** A gable wall with coping stones and a small block on its point. */
  const crown=(f,[a,ya],[c,yc],[b,yb],w=.45)=>{loose('#8b7560',PLAIN,()=>{k.beam(spot(f,a,-.2,ya),spot(f,c,-.2,yc),w,.2);k.beam(spot(f,c,-.2,yc),spot(f,b,-.2,yb),w,.2);block(f,c-.38,c+.38,yc-.2,yc+.55,.06,-.46);block(f,c-.5,c+.5,yc+.55,yc+.72,.14,-.54)})}

  item(['Keep','Wohnturm'],['Dietrich von Beerwalde had the keep built from 1384. It is about 45 metres high from its foot to the point of the roof. On the third upper floor lies a small room with painted wooden panels from the early 15th century.','Dietrich von Beerwalde ließ den Wohnturm ab 1384 bauen. Er ist vom Fuß bis zur Dachspitze etwa 45 Meter hoch. Im dritten Obergeschoss liegt eine kleine Stube mit bemalter Holztäfelung aus dem frühen 15. Jahrhundert.'],keep)
  item(['Rear palace','Hinteres Schloss'],['The rooms towards the river, three storeys on the edge of the rock. The tower-like wing on the left reaches down the cliff.','Die Räume zum Fluss, drei Geschosse auf der Kante des Felsens. Der turmartige Bau links reicht tief an der Felswand hinab.'],palace)
  item(['Kitchen house','Küchenhaus'],['Built under Hugold von Schleinitz after 1465 by the electors’ master builder Arnold of Westphalia; the gabled upper storey was changed in the 1860s.','Unter Hugold von Schleinitz nach 1465 vom kurfürstlichen Baumeister Arnold von Westfalen errichtet; das Obergeschoss mit dem Giebel wurde in den 1860er Jahren verändert.'],kitchen)
  item(['Gatehouse','Torhaus'],['The way into the castle leads under the gatehouse with its lantern, clock and sundials.','Der Weg in die Burg führt unter dem Torhaus mit Laterne, Uhr und Sonnenuhren hindurch.'],gatehouse)
  item(['Service wing','Wirtschaftsflügel'],['The curved wing on the old ring wall holds the hall of columns, the great hall and the well house.','Der gebogene Flügel auf der alten Ringmauer enthält Säulenhalle, Festsaal und Brunnenhaus.'],service)
  item(['Wall and round tower','Mauer und Rundturm'],['The curtain wall towards the road with its small round tower.','Die Ringmauer zur Straße mit dem kleinen Rundturm.'],curtain)
  land()

  function keep(){
    const N=[-18.1,-13.3],W=[-24.8,-4],S=[-8.3,9.7],E=[-1,.4],ring=[N,W,S,E],[nw,sw,se,ne]=sides(ring),e=52
    const small=(f,list)=>list.flatMap(([c,y,w=.55,h=.8,o])=>pane(f,c,y,w,h,{bars:null,frame:.12,...o}))
    const ops=[...small(nw,[[6.4,48.1],[5.9,45.1],[8.7,45.1]]),...pane(nw,5.4,39.5,1,1.9,{n:2,bars:[2,3]}),...pane(nw,5,34.05,1.15,2.3,{back:'door',frame:.18}),...small(sw,[[16.5,49.4]]),...small(se,[[5.4,46.6],[8.6,41.6]]),...small(ne,[[6,48],[16.4,48],[6,45],[11.2,45],[16.6,45]]),...pane(ne,5.4,39.3,.9,1.9),...pane(ne,11.4,39.3,.9,1.7),...pane(ne,10.8,34.2,.9,1.8)]
    u({ink:DARKSTONE,kind:RUBBLE},()=>k.solid(ring,21,e,{openings:ops}));for(const f of [nw,sw,se,ne])quoins(f,f===sw?48.5:f===se?38:24,e-.6)
    for(const [f,l] of [[nw,[1.9,5.8,9.4]],[sw,[3,7,11.2,15.4,19]],[se,[3.2,6.4,9.4]],[ne,[2.9,6.8,10.6,18.4]]])for(const c of l)hatch(f,c,51.05)
    // The high roof, spread at its foot, with a tower-like lantern for chimneys.
    const A=[-20.2,-7.4],B=[-6.6,3.9],t=60.6,mid=[-13,-1.8],near=q=>Math.hypot(q[0]-A[0],q[1]-A[1])<Math.hypot(q[0]-B[0],q[1]-B[1])?A:B,lev=[[-.07,51.75],[.16,53.2],[1,t]],at=(q,[s,y])=>P(mix(q,near(q),s),y),faces=[]
    ring.forEach((a,i)=>{const b=ring[(i+1)%4];for(let j=0;j<2;j++)faces.push([at(a,lev[j]),at(b,lev[j]),at(b,lev[j+1]),at(a,lev[j+1])])});roof(faces.map(q=>q.filter((c,i)=>!i||Math.hypot(...c.map((v,j)=>v-q[i-1][j]))>.01)),SLATE)
    loose(SLATE,PLAIN,()=>{k.beam(P(A,t),P(B,t),.26,.18);for(const q of ring)for(let j=0;j<2;j++)k.beam(at(q,lev[j]),at(q,lev[j+1]),.2,.14)});loose('#5b4a40',PLAIN,()=>{for(const f of [nw,sw,se,ne])block(f,-.5,f.long+.5,51.62,51.8,.8)});u({ink:'#5b4a40',kind:PLAIN},()=>k.lid(ring.map(q=>mix(q,near(q),-.07)),51.7,[],true))
    for(const [x,z] of [[-3.75,-1.85],[-4.7,4.95],[-10.85,7.6],[-22.35,-1.5],[-15.15,-11]])turret(x,z,mid)
    const L=[[-13.5,-.4],[-11.8,-2.5],[-15.1,-5.2],[-16.8,-3.1]],c=[-14.3,-2.8];u({ink:'#4b4e53',kind:slateKind},()=>k.solid(L,55,65.1));loose('#5b4a40',PLAIN,()=>k.band(L,0,k.lengthOf(L),-.05,.16,64.95,65.15))
    for(const f of sides(L))hatch(f,f.long*.72,61.4,.42,.5)
    const g=(q,s)=>mix(c,q,s),rows=[[1.14,65.1],[.74,66.1],[.34,67.6],[.1,69.6],[.02,70.2]];roof(rows.slice(1).flatMap(([s,y],i)=>L.map((q,j)=>{const r=L[(j+1)%4],[v,w]=rows[i];return [P(g(q,v),w),P(g(r,v),w),P(g(r,s),y),P(g(q,s),y)]})),SLATE);for(const s of [-1,1])stack(c[0]+s*1.2,c[1]+s*1,65.2,67.6,.55);vane(c[0],70.1,c[1],2.4)
  }
  /** One of the five slated turrets on the eaves of the keep. */
  function turret(x,z,[a,b]){
    const turn=Math.atan2(x-a,-(z-b))*57.2958,r=1.42,ring=arc(x,z,r,turn+30,turn+390,6).reverse(),cap=arc(x,z,r+.24,turn+30,turn+390,6).reverse();u({ink:'#4b4e53',kind:slateKind},()=>k.solid(ring,51,54.8));for(const f of sides(ring))if((f.at(.7)[0]-x)*(x-a)+(f.at(.7)[1]-z)*(z-b)>0)hatch(f,f.long/2,53,.36,.6)
    roof(cap.flatMap((q,i)=>{const s=cap[(i+1)%6],w=c=>mix(c,[x,z],.24);return [[P(q,54.7),P(s,54.7),P(w(s),55.5),P(w(q),55.5)],[P(w(q),55.5),P(w(s),55.5),[x,60.5,z]]]}),SLATE);loose('#33383e',PLAIN,()=>{k.lid(cap,54.7,[],true);for(const q of cap)k.beam(P(mix(q,[x,z],.24),55.5),[x,60.5,z],.09,.08)});tip(x,60.4,z,1.1)
  }

  function palace(){
    const a=[-24.9,-3.5],b=[-30.3,6],c=[-22.1,13.1],d=[-20,10.2],g=[-7.4,19.9],h=[-5.8,16.9],i=[-.6,19.1],j=[3.8,11.5],K=[-4.9,5.5],e=42.7
    const A=F(a,b),B=F(b,c),C=F(c,d),D=F(d,g),G=F(g,h),H=F(h,i),I=F(i,j),J=F(j,K),o={ink:COAT,kind:PLASTER},cross=(f,l,y=40,w=.95,n=1)=>l.flatMap(v=>pane(f,v,y,w,1.75,{n,bars:[2,3]}))
    wall(A,e,[...cross(A,[1.5,3.4,5.3,7.2,9.1]),...cross(A,[2.7,7.9],36.2,.85)],{...o,y0:15.5});wall(B,e,[...cross(B,[3.6,7.3],40,.72,3),...cross(B,[2.6,8.1],36.2,.8),...round(B,3.1,31.2,.75,1.6),...round(B,6.9,31.2,.85,1.7)],{...o,y0:14})
    wall(C,e,round(C,1.9,40.6,.6,.9),{...o,y0:14});wall(D,e,[...cross(D,[2.2,5.2,11.2],40,.9,2),...cross(D,[1.7],36,.7),...cross(D,[5.4,9.4],34.6,.6),...pane(D,13.6,40.2,.6,1),...gothic(D,8.9,32.5,.5,1)],{...o,y0:16});wall(G,e,[...pane(G,1.6,40,.7,1.3),...pane(G,1.6,34.4,.6,.9)],{...o,y0:18})
    wall(H,e,[...cross(H,[2.9],40,.85,3),...pane(H,2.4,35.6,1.2,1.5,{bars:[4,4]}),...gothic(H,2.4,32,.6,1.1),...pane(H,2.8,29.2,.5,.7)],{...o,y0:17});wall(I,e,[...cross(I,[2.2,5.6],40,.85,3),...pane(I,4.6,35.4,.6,1),...pane(I,2.2,33,.55,.8)],{...o,y0:22});wall(J,e,[...pane(J,2.2,40,.8,1.5)],{...o,y0:35})
    for(const f of [A,B,C,D,G,H,I]){eaves(f,e+.05);loose(ROSE,PLAIN,()=>block(f,0,f.long,39.75,39.92,.07))}for(const [f,y] of [[A,17],[B,16],[C,17],[D,24],[G,22],[H,24],[I,33]])quoins(f,y,e-.7,f===D?[1]:[0,1])
    // Tiled ledges round the tower-like wing.
    const ledge=(f,y,a=-.3,b=f.long+.3)=>roof([[spot(f,a,.62,y),spot(f,b,.62,y),spot(f,b,-.02,y+.75),spot(f,a,-.02,y+.75)]]);ledge(B,34.2);ledge(B,26.2);ledge(C,34.2,-.3,2.4)
    for(const f of [C]){u({ink:COAT,kind:PLASTER},()=>block(f,.1,2.3,30,34.2,.4));}
    closet(D,8.1,38.2,41.8,1.5,.7);closet(D,6.9,33.2,35.4);closet(D,11.8,31.4,33.8,1.2,.8)
    // Roofs: a slope against the keep, hipped ends at both sides.
    const T=(q,y)=>P(q,y),O=(f,s)=>spot(f,s,.45,e-.15),r1=T([-20.3,-.3],48.5),r2=T([-24.5,5.9],48.6),r3=T([-8.4,9.8],48.3),r4=T([-1.4,13.9],49)
    roof([[O(A,-.1),O(A,A.long+.2),r2,r1],[O(B,-.2),O(B,B.long+.2),r2],[O(C,0),O(D,.6),r1,r2],[O(D,-.6),O(D,D.long+.2),r3,r1],[O(G,-.2),O(H,-.4),r3],[O(H,-.6),O(H,H.long+.2),r4,r3],[O(I,-.2),O(I,I.long+.2),r4],[O(J,-.2),O(J,J.long),r3,r4]])
    loose(TILE,PLAIN,()=>{for(const [p,q] of [[r1,r2],[r3,r4],[O(B,-.1),r2],[O(B,B.long+.1),r2],[O(I,-.1),r4],[O(I,I.long+.1),r4]])k.beam(p,q,.26,.18)});loose(LEAD,PLAIN,()=>{k.beam(r1,r3,.3,.12);k.beam(T([-21,9.6],43.4),T([-20.4,1],48.3),.3,.1);k.beam(O(H,-.4),r3,.3,.1)})
    tip(r2[0],r2[1],r2[2],1.4);tip(r4[0],r4[1],r4[2],1.3);stack(-13.2,11.4,44,47.6,.55);tent(B,5.4,44.4,[e,48.6,8.6]);tent(I,4.4,44.4,[e,49,6.4])
    // Terrace between gatehouse and keep, with a breastwork of red wood.
    const w=F([-22.9,-14.9],[-25.2,-4.2]),l=w.long;wall(w,34,[...pane(w,2.4,26.4,.9,1.7,{bars:[3,5]})],{...o,ink:STONE,kind:RUBBLE,y0:17});u({ink:STONE,kind:RUBBLE},()=>{block(w,0,1.7,34,35.2,.0,-.5);block(w,l-3.4,l,34,35.2,0,-.5)});loose(TILE,PLAIN,()=>{block(w,0,1.8,35.2,35.4,.1,-.6);block(w,l-3.5,l,35.2,35.4,.1,-.6)});loose('#9c4a40',PLAIN,()=>{block(w,1.7,l-3.4,34.95,35.08,0,-.16);for(let v=1.8;v<l-3.4;v+=.26)block(w,v,v+.1,34.05,34.95,-.03,-.11)});loose('#a59a88',PAVING,()=>k.lid([w.at(0,-.1),w.at(l,-.1),[-24.4,-4.6],[-18.4,-12.9]],34.02))
  }

  function kitchen(){
    const N=[2.2,-5.2],W=[-1.6,-.4],S=[7.3,6],E=[10,1.1],ring=[N,W,S,E],[nw,,se,ne]=sides(ring),e=38.6,L=ne.long,c=L/2
    u({ink:'#bda88c',kind:PLASTER},()=>k.solid(ring,20.6,35.9,{openings:[...gothic(ne,2.9,32.4,.95,1.7),...gothic(ne,6.9,32.4,.95,1.7),...pane(ne,3,28,.9,1.6),...pane(ne,7,28,.9,1.6),...pane(ne,4.6,24.6,.7,.8),...gothic(nw,2.5,32.2,.9,1.7),...pane(nw,2,29.4,.7,.9),...gothic(se,2.9,32.4,.95,1.8),...pane(se,1.5,29.6,.6,1),...pane(se,3.6,29.6,.6,1),...pane(se,2.2,26.2,.8,1.1,{bars:[3,4]}),...door(se,3.9,22.9,1,2,'segment')]}))
    u({ink:'#b38f70',kind:PLASTER},()=>k.solid(ring,35.9,e,{openings:[...pane(ne,1.9,36.5,.6,1.1),...pane(ne,8.2,36.5,.6,1.1),...pane(nw,3.4,36.6,.7,1.2),...pane(se,2.8,36.6,.7,1.2)]}));for(const f of [nw,se,ne]){roof([[spot(f,-.1,.34,35.85),spot(f,f.long+.1,.34,35.85),spot(f,f.long+.1,0,36.2),spot(f,-.1,0,36.2)]],SLATE);eaves(f,e,{teeth:true});quoins(f,24,35.6)}
    const A=[2.6,-1],B=[6.4,1.9],O=(q,s=.07)=>P(mix(q,[4.4,.4],-s),e-.05),t=44.9;roof([[O(N),O(W),P(A,t)],[O(W),O(S),P(B,t),P(A,t)],[O(S),O(E),P(B,t)],[O(E),O(N),P(A,t),P(B,t)]],SLATE);loose(SLATE,PLAIN,()=>{k.beam(P(A,t),P(B,t),.24,.16);for(const [q,r] of [[N,A],[W,A],[S,B],[E,B]])k.beam(O(q),P(r,t),.18,.13)});tip(A[0],t,A[1],1.2);tip(B[0],t,B[1],1.2)
    // The Gothic gable of the 1860s towards the court.
    const g=ne.part(c-1.5,c+1.5,.3);u({ink:'#b38f70',kind:PLASTER},()=>front(k,g,[[0,35.9],[3,35.9],[3,38.9],[1.5,42.2],[0,38.9]],[[g.at(1.02),36.5,'round',.62,1.6,.14,'pane'],[g.at(1.98),36.5,'round',.62,1.6,.14,'pane'],[g.at(1.5),39.5,'round',.6,.6,.14,'dark']]));loose(ROSE,PLAIN,()=>{for(const v of [0,3])block(g,v-.16,v+.16,35.7,39,.14,-.2);k.beam(spot(g,-.2,.02,38.8),spot(g,1.5,.02,42.3),.34,.2);k.beam(spot(g,3.2,.02,38.8),spot(g,1.5,.02,42.3),.34,.2);for(const v of [1.02,1.98])arch(g,v,36.5,37.8,.4,.14,.08,8);arch(g,1.5,39.8,39.8,.4,.14,.08,12,0,360);const [x,z]=g.at(1.5);k.cone(x,z,.09,.07,42.2,43.4,5);block(g,1.2,1.8,42.8,43,.08,-.08)})
    {const s=(v,o,y)=>spot(g,v,o,y);roof([[s(-.2,-.1,38.85),s(-.2,-1,38.85),s(1.5,-3.6,42.2),s(1.5,-.1,42.2)],[s(3.2,-.1,38.85),s(3.2,-1,38.85),s(1.5,-3.6,42.2),s(1.5,-.1,42.2)]],SLATE)}
    tent(se,2.8,40.6,[e,t,3.6],SLATE);u({ink:'#9a4f3b',kind:ASHLAR},()=>k.solid(arc(4.6,3.3,.62,10,370,4).reverse(),39,44.4));loose('#7c4033',PLAIN,()=>k.solid(arc(4.6,3.3,.74,10,370,4).reverse(),44,44.3))
    // Lower house behind, up to the rear palace.
    const q=[[-1,.6],[-4.4,5.4],[3.8,11.5],[7.3,6]],w=F(q[2],q[3]);u({ink:'#bda88c',kind:PLASTER},()=>k.solid(q,20.6,36.1,{openings:[...pane(w,1.6,33.4,.7,1.3),...pane(w,4.4,33.4,.7,1.3),...pane(w,1.7,29.8,.7,1.2),...pane(w,4.7,29.8,.7,1.2),...pane(w,4,26,.6,.8),...door(w,2,22.8,1.1,2,'segment')]}));eaves(w,36.1,{teeth:true});
    roof([[spot(w,-.2,.4,35.95),spot(w,w.long+.1,.4,35.95),P([3.4,3.2],38.5),P([-.2,8.6],38.5)],[P([-.2,8.6],38.5),P([3.4,3.2],38.5),P([-1.2,.4],36.2),P([-4.6,5.4],36.2)]],SLATE);tent(w,3.2,36.7,[36,38.5,3.6],SLATE)
    // Raised terrace before the keep.
    const v=F([1.8,-5.5],[-10.6,-16]);wall(v,29,[],{y0:21});u({ink:STONE,kind:RUBBLE},()=>wallBack(v,28,29));loose('#8b7560',PLAIN,()=>block(v,-.1,v.long+.1,29,29.14,.1,-.62));loose('#a59a88',PAVING,()=>k.lid([v.at(0,-.4),v.at(v.long,-.4),[-16.6,-12.8],[-1.2,-.2],[1.4,-3.6]],28.75));wall(F([-10.6,-16],[-16.6,-12.8]),29,[],{y0:22})
  }

  function gatehouse(){
    const n=[-13.1,-30.7],a=[-19.5,-26.5],b=[-22.9,-14.9],c=[-17.6,-12.2],d=[-9,-24.4],e=42.7,O={ink:COAT,kind:PLASTER},A=F(n,a),B=F(a,b),C=F(b,c),D=F(c,d),N=F(d,n)
    wall(A,e,[...gothic(A,2.7,25.2,2.7,4.1,'dark'),[A.at(5.4),25.5,'segment',.95,2.3,.5,'door'],...pane(A,3,39.3,1,1.6,{n:2}),...pane(A,3.1,35.1,.9,1.7),...pane(A,3,30.9,.9,1.8)],{...O,y0:20})
    loose(ROSE,PLAIN,()=>{block(A,.55,6.6,30.1,30.4,.2);for(const [u0,u1] of [[.55,.95],[4.4,4.8],[6.1,6.6]])block(A,u0,u1,25,30.1,.14)})
    wall(B,e,[...pane(B,1.7,39.2,1,1.6),...pane(B,4,39.2,1,1.6),...pane(B,2.2,35.6,.55,1),...gothic(B,3.2,30.6,.7,1.6),...pane(B,.9,30.8,.7,1),...pane(B,10.4,26.2,.9,1.8,{bars:[3,5]})],{...O,y0:17});closet(B,8,37.4,41,1.5,.8);closet(B,9.3,32,35.4,1.1,.7)
    wall(C,e,[...pane(C,3,39.4,.8,1.4),...pane(C,3,34.6,1,1.9)],{...O,y0:20})
    wall(D,e,[...pane(D,3.2,39.3,.9,1.6),...pane(D,6.4,39.3,.9,1.6),...pane(D,11,39.3,.9,1.6,{n:2}),...pane(D,3.1,34.8,1.2,1.7),...pane(D,6.6,34.8,.9,1.7),...pane(D,10.6,34.8,.8,1.6),...round(D,5.9,31.6,.4,.6),...pane(D,11.6,30.6,.8,1.4,{n:2}),...pane(D,3,30.4,1,1.5),[D.at(12.4),24.6,'round',2.8,3.6,1.2,'dark'],...pane(D,7.6,26.6,.7,1.1)],{...O,y0:20});loose(ROSE,PLAIN,()=>arch(D,12.4,24.6,26.8,1.55,.4,.12,10))
    u(O,()=>front(k,N,[[0,20],[N.long,20],[N.long,e],[N.long-1.6,45.6],[1.6,45.6],[0,e]],[...pane(N,3.4,43.5,.8,1.1,{n:2}),...pane(N,3.8,39.3,1,1.6,{n:2}),...pane(N,3.6,35.4,.9,1.6),...pane(N,3.6,31.2,.9,1.6,{n:2})]))
    for(const f of [A,B,C,D])eaves(f,e);for(const f of [A,B,D,N])quoins(f,24,e-.6)
    loose(ROSE,PLAIN,()=>{for(const f of [A,B])block(f,0,f.long,39,39.14,.05)})
    // Sundials in white frames.
    for(const [f,v] of [[A,6],[D,8.6]]){loose('#efe8d4',PLAIN,()=>block(f,v-.62,v+.62,39.5,40.8,.06));loose('#b5623f',PLAIN,()=>{block(f,v-.68,v+.68,40.8,40.88,.08);block(f,v-.68,v+.68,39.42,39.5,.08);for(let i=0;i<7;i++){const t=(200+i*23)/57.3;k.beam(spot(f,v+Math.cos(t)*.3,.07,40.5+Math.sin(t)*.3),spot(f,v+Math.cos(t)*.52,.07,40.5+Math.sin(t)*.75),.04,.03)}});loose('#3e4247',PLAIN,()=>k.beam(spot(f,v,.06,40.55),spot(f,v+.08,.45,39.85),.05,.04))}
    const y=e-.12,o=(f,s,v=.45)=>spot(f,s,v,y),r1=P([-13.2,-26.9],47.9),r2=P([-19.4,-15.8],47.9),m1=spot(N,1.4,.3,45.7),m2=spot(N,N.long-1.4,.3,45.7)
    roof([[o(A,-.2),o(A,A.long+.1),r1,m2],[o(B,-.1),o(B,B.long+.2),r2,r1],[o(C,-.2),o(C,C.long+.2),r2],[o(D,-.2),o(D,D.long+.2),r1,r2],[o(D,D.long),m1,r1],[m1,m2,r1]]);loose(TILE,PLAIN,()=>{k.beam(r1,r2,.26,.18);for(const [p,q] of [[m1,r1],[m2,r1],[o(C,-.1),r2],[o(C,C.long+.1),r2],[o(A,A.long),r1]])k.beam(p,q,.22,.15)});roof([[spot(N,-.2,.6,y-.1),spot(N,N.long+.2,.6,y-.1),spot(N,N.long,0,y+.6),spot(N,0,0,y+.6)]])
    tip(r1[0],47.9,r1[2],1);tip(r2[0],47.9,r2[2],1);stack(-17.6,-18.4,46,49,.5)
    // Lantern with the clock.
    const x=-14.6,z=-23.7,oc=(r,t=22.5)=>arc(x,z,r,t,t+360,8).reverse();u({ink:'#4b4e53',kind:slateKind},()=>k.solid(oc(1.12),45,48.9));loose('#3d3a36',PLAIN,()=>{k.solid(oc(1.25),48.9,49.1);for(const [a,b] of oc(.98))k.solid(arc(a,b,.12,0,360,4).reverse(),49.1,51);k.solid(oc(1.25),51,51.2);for(const f of sides(oc(1)))arch(f,f.long/2,50.4,50.6,.3,.1,.05,6)})
    for(const f of sides(oc(1.12)))if(Math.abs(f.n[0]*.82+f.n[1]*.57)>.85){loose('#ece6d6',PLAIN,()=>{block(f,.1,f.long-.1,47.6,48.5,.05);});loose('#2c2b29',PLAIN,()=>{k.beam(spot(f,f.long/2,.07,48.05),spot(f,f.long/2,.07,48.4),.05,.03);k.beam(spot(f,f.long/2,.07,48.05),spot(f,f.long/2+.2,.07,47.95),.05,.03)})}
    loose('#4b4e53',PLAIN,()=>{for(const [r,s,p,q] of [[1.35,1.2,51.2,51.4],[1.2,1.05,51.4,52],[1.05,.45,52,52.6],[.45,.2,52.6,53]])k.cone(x,z,r,s,p,q,12)});vane(x,52.9,z,1.5)
    // Covered passage to the curtain wall.
    const q=[[-8.6,-25.8],[-9.4,-23.4],[-4.7,-22.6],[-4.6,-24.8]],t=36.2;u({ink:'#b9a487',kind:PLASTER},()=>k.solid(q,18,t,{openings:[...pane(F(q[1],q[2]),1.6,33.6,.6,1),...pane(F(q[1],q[2]),3.2,30.6,.5,.8)]}));const g=[P([-9.6,-24.5],38.2),P([-4.3,-23.6],38.2)],E=([a,b],s)=>P([a,b+s],t-.05);roof([[E(q[1],.3),E(q[2],.3),g[1],g[0]],[E(q[0],-.3),E(q[3],-.3),g[1],g[0]]]);u({ink:'#b9a487',kind:PLASTER},()=>k.polygon([P(q[2],t),P(q[3],t),g[1]]))
  }

  function curtain(){
    R.rampart([[-4.7,-23.7,33],[.2,-22.8,32.2]],ground,{thick:1.1,ink:STONE,sunk:3});R.rampart([[.2,-22.8,29.9],[2,-22.4,29.9],[12.6,-22.4,29.9]],ground,{thick:1.1,ink:STONE,sunk:3})
    for(const [a,b,y] of [[[-4.7,-23.7],[.2,-22.8],33],[[.2,-22.8],[2,-22.4],29.9],[[2,-22.4],[12.4,-22.4],29.9]]){const f=F(b,a),l=f.long,s=(v,o,h)=>spot(f,v,o,h);roof([[s(-.05,.75,y-.1),s(l+.05,.75,y-.1),s(l+.05,-.1,y+1),s(-.05,-.1,y+1)],[s(-.05,-1.05,y-.1),s(l+.05,-1.05,y-.1),s(l+.05,-.1,y+1),s(-.05,-.1,y+1)]])}
    const x=18.4,z=-22.2,r=2.75,g=ground(x,z-3)-3;u({ink:STONE,kind:RUBBLE},()=>k.cone(x,z,r+.1,r,g,32.4,24));loose('#8d5443',PLAIN,()=>{k.cone(x,z,r,r+.3,32,32.5,24);for(let i=0;i<24;i++){const a=i*.2618;k.beam([x+Math.sin(a)*(r-.1),31.7,z+Math.cos(a)*(r-.1)],[x+Math.sin(a)*(r+.26),32,z+Math.cos(a)*(r+.26)],.22,.24)}})
    for(const [b,y] of [[20,28.4],[-40,25],[60,24.6],[20,21]]){const a=b/57.2958,f=F([x+Math.sin(a)*(r+.04)+Math.cos(a)*.4,z-Math.cos(a)*(r+.04)+Math.sin(a)*.4],[x+Math.sin(a)*(r+.04)-Math.cos(a)*.4,z-Math.cos(a)*(r+.04)-Math.sin(a)*.4]);loose('#2b2723',DARK,()=>block(f,.28,.52,y,y+.9,.06))}
    u({ink:SLATE,kind:slateKind},()=>{k.cone(x,z,r+.5,r-.1,32.4,33.5,24);k.cone(x,z,r-.1,.12,33.5,38.6,24)});loose(COPPER,PLAIN,()=>{k.cone(x,z,.16,.12,38.4,39.2,8);k.cone(x,z,.12,.4,39.2,39.5,8);k.cone(x,z,.4,.1,39.5,39.8,8);k.cone(x,z,.05,.03,39.8,40.8,5);k.beam([x-.35,40.3,z],[x+.35,40.3,z],.08,.08)})
  }

  function service(){
    // The great curved range: outer wall, court wall, roof with two gables.
    const out=[[14.3,20.4],[17.9,20],[20.7,19.2],[24.1,18.1],[27.4,16.7],[30.5,14.5],[32.6,12.4],[34.4,10.2],[35.4,7.9],[35.8,5.6],[35.6,3],[34.8,-.3],[33.4,-4.4],[31.1,-8.1],[28.8,-11.2]],inn=[[21.4,-5.1],[23.2,.2],[24.4,3.8],[25,5.8],[24.6,6.6],[12.2,11.6]],ring=[...out,...inn],fs=sides(ring),e=34.2,n=out.length
    /** The face of the outer wall that lies s metres from its northern end, and the place on it. */
    const on=s=>{for(let i=n-2;i>=0;i--){const f=fs[i];if(s<=f.long)return [f,f.long-s];s-=f.long}},ops=[]
    for(const s of [4.1,9,13.6]){const [f,v]=on(s);ops.push(...pane(f,v,30.6,1.2,2.2,{bars:[3,3]}),...pane(f,v,26.1,.95,1.7,{bars:[2,3]}))}for(const [s,y,w,h] of [[19.5,30.8,1.2,2],[23.6,31,1.1,1.8],[28.6,31,1.1,1.8],[21.5,27,.8,.8],[25.6,27,.9,.8],[31.5,27.2,.9,.8],[27,24,.6,.5],[33,24,.6,.5]]){const [f,v]=on(s);ops.push(...pane(f,Math.min(f.long-w/2-.2,Math.max(w/2+.2,v)),y,w,h,h>1?{bars:[2,3]}:{bars:null}))}{const [f,v]=on(15.4);ops.push(...door(f,v,18,.95,1.9,'segment'))}
    const [w1,w2,,,sw]=fs.slice(n)
    ops.push(...pane(w1,1.3,30,.95,2.4,{bars:[2,4]}),...pane(w1,4.2,30,.95,2.4,{bars:[2,4]}),...gothic(w1,3,22.7,1.15,2.4,'dark'),...pane(w1,1.4,24.2,.7,1.1),...pane(w1,4.6,24.2,.7,1.1),...pane(w2,1.8,24.6,.6,.6,{bars:null}),...pane(sw,4,29.6,1,2.6,{n:3,bars:[2,5]}),...pane(sw,9.6,29.6,1,2.4,{n:2,bars:[2,5]}),...gothic(sw,2.6,22.7,1.4,2.4,'door'),...pane(sw,6.4,24,.8,1.1),...pane(sw,10.6,24,.8,1.1))
    u({ink:STONE,kind:RUBBLE},()=>k.solid(ring,14,e,{openings:ops}));fs.forEach((f,i)=>{if(i!==n-1&&i!==n+5)eaves(f,e+.02,{teeth:i>n-7})})
    const rid=[[13.3,16.2,38.6],[18.5,14.8,38.8],[22.4,12.9,38.8],[26.2,11,38.8],[28.6,8.4,38.8],[29.6,5,38.8],[28.9,1.6,38.8],[27.8,-2,38.8],[25.1,-8.2,38.6]],R3=rid.map(([x,z,y])=>[x,y,z]),lo=(l,c)=>l.map(([x,z])=>{const d=Math.hypot(x-c[0],z-c[1]);return [x+(x-c[0])/d*.4,e-.1,z+(z-c[1])/d*.4]}),mitte=[28,5]
    const oi=lo(out,mitte),near=[0,1,1,2,3,4,4,5,5,5,6,6,7,7,8],list=[];oi.slice(1).forEach((q,i)=>{const a=R3[near[i]],b=R3[near[i+1]];list.push(near[i]===near[i+1]?[oi[i],q,a]:[oi[i],q,b,a])})
    const ii=[[12.2,11.6],[24.6,6.6],[24.4,3.8],[23.2,.2],[21.4,-5.1]].map(([x,z],i)=>[x-(i>1?.35:.12),e-.15,z-(i<2?.35:0)]);list.push([ii[0],ii[1],R3[3],R3[0]],[ii[0],R3[0],R3[1]],[ii[1],R3[3],R3[4]],[ii[1],ii[2],R3[5],R3[4]],[ii[2],ii[3],R3[6],R3[5]],[ii[3],ii[4],R3[8],R3[6]]);roof(list);roof([[R3[0],R3[1],R3[2]],[R3[0],R3[2],R3[3]],[R3[6],R3[7],R3[8]]]);loose(TILE,PLAIN,()=>{for(let i=1;i<9;i++)k.beam(R3[i-1],R3[i],.26,.18)})
    const G1=F([12.2,11.6],[14.3,20.4]),G2=F([28.8,-11.2],[21.4,-5.1]);for(const f of [G1,G2]){const l=f.long;u({ink:'#c3ad8d',kind:PLASTER},()=>front(k,f,[[0,29],[l,29],[l,e+.5],[l*.52,39.4],[0,e+.5]],[]));front(k,F(f.at(l,-.45),f.at(0,-.45)),[[0,33],[l,33],[l,e+.5],[l*.48,39.4],[0,e+.5]],[]);crown(f,[0,e+.5],[l*.52,39.4],[l,e+.5])}
    // Buttresses.
    for(const [s,t] of [[1,30.4],[6.6,30.8],[11.3,30.4],[16.4,31]]){const [f,v]=on(s),c=Math.min(f.long-.6,Math.max(.6,v)),y0=ground(...f.at(c,2))-1.5,q=(a,o,y)=>spot(f,c+a*.55,o,y),d=2.5;u({ink:'#857362',kind:ASHLAR},()=>{for(const a of [-1,1]){const r=[q(a,0,y0),q(a,d,y0),q(a,.9,t),q(a,0,t+1)];k.polygon(a<0?r.reverse():r)}k.quad(q(-1,d,y0),q(1,d,y0),q(1,.9,t),q(-1,.9,t))});loose('#a08a72',PLAIN,()=>k.quad(q(-1.15,1,t-.05),q(1.15,1,t-.05),q(1.15,-.02,t+1.05),q(-1.15,-.02,t+1.05)))}
    // Tents in the tiles, and the stone gable towards the south-east.
    const sl=[e,38.8,6.6];for(const s of [4,9.3,14,21.6,25.6,30])tent(...(([f,v])=>[f,Math.min(f.long-.7,Math.max(.7,v))])(on(s)),35.5,sl);for(const v of [3.4,7.6,11])tent(sw,v,35.8,[e,38.8,8]);tent(w1,2.8,35.4,[e,38.8,6]);stack(27.2,-4.4,37.6,40,.42);stack(25.6,-5.8,37.6,39.7,.42);stack(29.4,8,37.6,40,.5)
    {const [f,v]=on(17.6),g=f.part(Math.max(0,v-1.1),Math.max(0,v-1.1)+2.2,.1);u({ink:STONE,kind:ASHLAR},()=>{front(k,g,[[0,e-.2],[2.2,e-.2],[2.2,36.6],[1.1,38.6],[0,36.6]],[[g.at(.7),35,'rect',.55,1.4,.3,'pane'],[g.at(1.5),35,'rect',.55,1.4,.3,'pane']]);for(const a of [0,2.2]){const r=[spot(g,a,0,e-.2),spot(g,a,0,36.6),spot(g,a,-3.6,36.6)];k.polygon(a?r.reverse():r)}});crown(g,[-.1,36.6],[1.1,38.6],[2.3,36.6],.32);roof([[spot(g,-.1,-.1,36.6),spot(g,-.1,-3.6,36.6),spot(g,1.1,-6.2,38.6),spot(g,1.1,-.1,38.6)],[spot(g,2.3,-.1,36.6),spot(g,2.3,-3.6,36.6),spot(g,1.1,-6.2,38.6),spot(g,1.1,-.1,38.6)]])}
    slateWing();southWall()
  }
  function slateWing(){
    const ring=[[11.9,-21.4],[9.7,-15.2],[16.4,-11.6],[21.4,-5.1],[28.8,-11.2],[25.8,-15.4],[23.8,-17.5],[21.5,-19.2],[19.6,-20.6]],fs=sides(ring),[g,c1,c2,,o1,o2,o3,o4]=fs,e=30,l=g.long
    u({ink:STONE,kind:RUBBLE},()=>k.solid(ring,13.5,e,{openings:[...round(o1,1.8,27,.75,1.8),...round(o2,1.3,27,.75,1.8),...round(o4,1,27,.6,1.5),...pane(o1,1.9,23.6,.6,.8),...pane(o2,1.3,23.6,.6,.8),...pane(o3,1.4,25,.5,.6),...pane(c1,1.4,27.2,.7,1.4),...pane(c1,1.9,23.6,1,1),...gothic(c1,4.5,22.7,1,2.2,'door'),...pane(c1,6.2,24.2,.7,.8),...pane(c2,1.3,26.8,.75,1.6),...gothic(c2,2.4,22.7,1.1,2.3,'door'),...gothic(c2,5.3,22.7,1,2.2,'door'),...pane(c2,5.4,27.6,.6,1)]}))
    u({ink:'#a8937b',kind:RUBBLE},()=>front(k,g,[[0,21],[l,21],[l,e+.3],[l*.5,36],[0,e+.3]],[...pane(g,l*.48,31.2,.55,1.4,{n:2,bars:null}),...pane(g,l*.62,24,1,1.1,{frame:.26}),...gothic(g,1,26.2,1,2.2,'door')]));front(k,F(g.at(l,-.45),g.at(0,-.45)),[[0,29],[l,29],[l,e+.3],[l*.5,36],[0,e+.3]],[]);crown(g,[0,e+.3],[l*.5,36],[l,e+.3]);quoins(g,23,e-.2,[1])
    const O=(f,s)=>spot(f,s,.4,e-.1),r1=[11,35.3,-18.2],r2=[17.4,35.3,-15.6],r3=[25,35.3,-8.2];roof([[O(c1,0),O(c1,c1.long),r2,r1],[O(c2,0),O(c2,c2.long),r3,r2],[O(o1,0),O(o1,o1.long),r3],[O(o1,o1.long),O(o3,0),r2,r3],[O(o3,0),O(o4,o4.long),r2],[O(o4,o4.long),O(fs[8],fs[8].long),r1,r2]],SLATE);loose(SLATE,PLAIN,()=>{k.beam(r1,r2,.24,.16);k.beam(r2,r3,.24,.16)});for(const f of [c1,c2,o1,o2,o3,o4])eaves(f,e,{teeth:true})
    tent(c2,2,31.5,[e,35.3,5],SLATE);tent(c2,5.6,31.5,[e,35.3,5],SLATE);tent(o1,2.4,31.6,[e,35.3,5.4],SLATE);tent(o3,1.4,31.6,[e,35.3,5.4],SLATE);stack(19.4,-15.4,34,36.8,.55)
    // Stone dormer with a cross.
    const d=c1.part(3.6,5.4,.06),w=1.8;u({ink:ROSE,kind:ASHLAR},()=>{front(k,d,[[0,e-.1],[w,e-.1],[w,32],[w/2,33.9],[0,32]],[[d.at(w/2),30.6,'round',.72,1.5,.3,'pane']]);for(const a of [0,w]){const r=[spot(d,a,0,e),spot(d,a,0,32),spot(d,a,-2,32)];k.polygon(a?r.reverse():r)}});roof([[spot(d,-.12,-.05,32),spot(d,-.12,-2,32),spot(d,w/2,-3.6,33.8),spot(d,w/2,-.05,33.8)],[spot(d,w+.12,-.05,32),spot(d,w+.12,-2,32),spot(d,w/2,-3.6,33.8),spot(d,w/2,-.05,33.8)]],SLATE);loose(ROSE,PLAIN,()=>{const [x,z]=d.at(w/2);k.cone(x,z,.09,.07,33.8,34.8,5);block(d,w/2-.28,w/2+.28,34.25,34.42,.07,-.07)})
    // Outer stair to the first floor.
    const up1=13;u({ink:'#94816b',kind:ASHLAR},()=>{const f=F(g.at(1.7,.1),g.at(1.7,6));for(let i=0;i<up1;i++)k.solid([f.at(i*.42,0),f.at(up1*.42,0),f.at(up1*.42,1.5),f.at(i*.42,1.5)].reverse(),21,26.1-i*.24)});rail(k,F(g.at(1.7,.1),g.at(1.7,6)),0,26.1,5.4,23,-.1,{h:.9,step:.5})
  }
  function southWall(){
    const out=[[-.6,19.1],[2,20.1],[5.2,21],[8.3,20.9],[14.3,20.4]],inn=[[12.2,11.7],[9.3,13.1],[5.7,12.9],[3.8,11.5]],ring=[...out,...inn],fs=sides(ring),e=30.7,q=fs[6],r=fs[5]
    u({ink:STONE,kind:RUBBLE},()=>k.solid(ring,14,e,{openings:[...pane(fs[0],1.4,28.4,.45,.5,{bars:null}),...pane(fs[1],1.8,28.2,.5,.6,{bars:null}),...pane(fs[2],1.5,25.4,.45,.5,{bars:null}),...pane(fs[3],2.4,28.2,.5,.6,{bars:null}),...pane(fs[3],3.6,24.4,.5,.6,{bars:null}),...round(q,.8,28,.7,1.7),...round(q,1.8,28,.7,1.7),...round(q,2.8,28,.7,1.7),[q.at(1.9),22.7,'round',2.3,3.9,1,'dark'],...pane(r,1.6,28,.7,1.2)]}));loose(ROSE,PLAIN,()=>arch(q,1.9,22.7,25.4,1.3,.35,.1,8))
    const y=e-.1,R1=[-.2,33.2,15.6],R2=[5.6,33.3,16.9],R3=[8.8,33.3,16.8],R4=[13.4,33.2,16.2],o=(p,d)=>[p[0],y,p[1]+d],O=out.map(p=>o(p,.4)),I=inn.map(p=>o(p,-.35));roof([[O[0],O[1],R1],[O[1],O[2],R2,R1],[O[2],O[3],R3,R2],[O[3],O[4],R4,R3],[I[0],I[1],R3,R4],[I[1],I[2],R2,R3],[I[2],I[3],R1,R2]]);loose(TILE,PLAIN,()=>{k.beam(R1,R2,.24,.16);k.beam(R2,R3,.24,.16);k.beam(R3,R4,.24,.16)});for(const f of [...fs.slice(0,4),...fs.slice(5,8)])eaves(f,e,{teeth:true});tent(fs[1],2,31.4,[e,33.3,4]);tent(fs[3],2.2,31.4,[e,33.3,4]);tent(q,1.9,31.4,[e,33.3,4]);closet(fs[3],5.6,27.4,29.6,.9,.6)
  }

  function land(){
    // The weir in the Zschopau with its wall.
    const f=F([-73.5,53.4],[-8.2,46.4]);u({ink:'#dfe8ea',kind:PLAIN,loose:true},()=>{for(let i=0;i<48;i++){const a=i*f.long/48,b=(i+1)*f.long/48,o=.5+(i*7%5)*.12;k.quad(spot(f,a,o+1.3,-9.4),spot(f,b,o+1.3,-9.4),spot(f,b,.2,-6.9),spot(f,a,.2,-6.9))}});loose('#8a8378',RUBBLE,()=>block(f,0,f.long,-10,-7,.2,-.9));loose('#eef3f3',WATER,()=>{for(let i=0;i<60;i++){const v=(i*37%60)/60*f.long,d=2+(i*13%11)*.7;k.polygon(Array.from({length:6},(_,j)=>{const a=j*1.047;return spot(f,v+Math.cos(a)*(.5+i%3*.3),d+Math.sin(a)*.35,-9.02)}))}})
    // Bridge to the gate with its breast walls.
    const g=F([-13.1,-30.7],[-19.5,-26.5]);for(const [v,w] of [[.2,-1.4],[6.9,9]])R.rampart([[...g.at(v,.2),26.3],[...g.at(w,9),26.3]],ground,{thick:.6,ink:STONE,sunk:2});u({ink:'#8f8576',kind:PAVING,loose:true},()=>k.solid([g.at(6.8,-.4),g.at(.3,-.4),g.at(-1.2,9),g.at(8.8,9)],20,25.5))
  }
}
export const castle=surveyed({
  id:'kriebstein',name:['Kriebstein Castle','Burg Kriebstein'],place:['Germany','Deutschland'],spot:[13.0175,51.04245],zero:200,survey:130,reach:130,office:'sn',
  look:{wall:['#d9cbb0',PLASTER],trim:'#a5614e',windows:{story:3.2,every:3,wide:1,high:1.5},loose:true,openings:(k,ground,data)=>{for(const b of data){const r=b.foot[0];if(r&&(b.top<-5||r.filter(c=>within(CASTLE,...c)).length>r.length*.4))b.skip=true}return []}},
  more,home:[[0,32,-2],205,9,120],mini:{view:[[1,32,-2],215,18,140],foot:14},table:[2,-1,42,215],
  about:['The castle is drawn by hand after photographs of all sides. Outlines, eaves, ridges and turrets follow the surface model of the Saxon survey, the slopes and the river its terrain. The houses below come from the official 3D survey; their windows are set by rule. The rock is smoother than in reality, the cobbles and the pattern of the rubble walls are simplified, and windows in hidden corners of the court are estimated. The inside is not shown.','Die Burg ist von Hand nach Fotografien aller Seiten gezeichnet. Umrisse, Traufen, Firste und Türmchen folgen dem Oberflächenmodell der sächsischen Landesvermessung, Hänge und Fluss ihrem Geländemodell. Die Häuser unterhalb stammen aus der amtlichen 3D-Vermessung; ihre Fenster sind nach Regel gesetzt. Der Fels ist glatter als in Wirklichkeit, Pflaster und Muster des Bruchsteins sind vereinfacht, Fenster in verdeckten Ecken des Hofs geschätzt. Das Innere ist nicht dargestellt.'],
  stages:[[2025,['Today','Heute'],['The castle of the 14th and 15th centuries with the changes of the 17th century and of 1866 to 1868.','Die Burg des 14. und 15. Jahrhunderts mit den Veränderungen des 17. Jahrhunderts und der Jahre 1866 bis 1868.']]],
  sights:[[['Over the Zschopau','Über der Zschopau'],[-14,24,8],198,5,125],[['Gatehouse and bridge','Torhaus und Brücke'],[-14,33,-18],330,8,52],[['Turrets of the keep','Türmchen des Wohnturms'],[-16,56,-2],245,10,44],[['Court','Burghof'],[-1,31,0],58,30,33],[['Kitchen house','Küchenhaus'],[-2,35,2],45,12,25],[['Curved service wing','Gebogener Wirtschaftsflügel'],[10,30,0],112,14,80],[['Castle from above','Burg von oben'],[0,28,-2],170,48,110],[['Rear palace above the rock','Hinteres Schloss über dem Fels'],[-18,30,12],225,2,62]],
  story:[['In 1384 the knight Dietrich von Beerwalde received the rock in a bend of the Zschopau as a fief, and by his death in 1408 a keep stood there within a complete ring of walls. The chapel was painted about 1410. From 1465 the castle belonged to Hugold von Schleinitz. In 1471 he gave the work of enlarging it to Arnold of Westphalia, who was building the Albrechtsburg in Meissen at the same time.','1384 erhielt der Ritter Dietrich von Beerwalde den Felsen in einer Schleife der Zschopau zu Lehen, und bei seinem Tod 1408 stand dort ein Wohnturm in einem geschlossenen Mauerring. Um 1410 wurde die Kapelle ausgemalt. Ab 1465 gehörte die Burg Hugold von Schleinitz. 1471 übertrug er den Ausbau Arnold von Westfalen, der zur selben Zeit die Albrechtsburg in Meißen baute.'],
    ['Under Georg von Carlowitz, around 1550, the lordship was at its largest. After 1665 the von Schönberg family raised the southern buildings and the gatehouse. In 1825 the von Arnim family bought the castle, and between 1866 and 1868 Carl Moritz Haenel restored it in the taste of the Gothic revival, which gave the kitchen house its gable. The Gothic castle as a whole remained.','Unter Georg von Carlowitz war die Herrschaft um 1550 am größten. Nach 1665 stockte die Familie von Schönberg die südlichen Bauten und das Torhaus auf. 1825 kam die Burg an die Familie von Arnim, und von 1866 bis 1868 erneuerte Carl Moritz Haenel sie im Geschmack der Neugotik; damals erhielt das Küchenhaus seinen Giebel. Die gotische Burg blieb im Ganzen erhalten.'],
    ['The owners were expropriated in 1945, and in 1949 the castle became a museum. The painted room in the keep was rediscovered in 1986. Since 1993 the castle has belonged to the Free State of Saxony.','1945 wurden die Besitzer enteignet, 1949 wurde die Burg Museum. Die bemalte Stube im Wohnturm wurde 1986 wiederentdeckt. Seit 1993 gehört die Burg dem Freistaat Sachsen.']],
  sources:[['Burgenwelt: Kriebstein','https://www.burgenwelt.org/deutschland/kriebstein/burgenwelt-kriebstein-objektseite.pdf'],['Leipzig Travel: Kriebstein and its castle','https://www.leipzig.travel/fileadmin/Mediendatenbank/4_B2B/2_Medien/1_Recherchetexte/Kriebstein-und-Burg-Kriebstein-leipzig-travel.pdf'],['Kriebstein Castle: history','https://burg-kriebstein.eu/en/kriebstein-castle/history']]
})
