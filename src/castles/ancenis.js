import {pave,surveyed} from './survey.js'
import {clearOf,turned} from './valois.js'
import {loire} from './loire.js'
import {arc,ASHLAR,IRON,LEAVES,PLAIN,PLASTER,RUBBLE,SLATE,TILES,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the long house to the river, v from the
// court through the gate to the street. The zero lies 16 m above the sea, on the ground of the court; the street is 1 to 3 m lower.
const D=turned(-25,21,118),{P,ring,bear}=D,at=(u,y,v)=>{const [x,z]=P(u,v);return [x,y,z]}
// The long house and the Renaissance house stand a little askew: each has a plan of its own.
const [HX,HZ]=P(0,-1.1),HD=turned(HX,HZ,120.45),LD=turned(-31.5,-26,114.2)
const WALL='#a3988a',ROUGH='#958a7d',CREAM='#ddd0b4',STONE='#ddd2b9',SHADE='#c5b99f',PANE='#b9b8b0',SLATES='#686a6b',LEAD='#7f868c',GREY='#a89d8c',IVY='#5a7040',DARK='#33312f'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-60,-2],[-26,2],[28,40],[22,56],[-40,54],[-60,20]],[[-50,-8],[-22,-60],[-5,-59],[-9,-42],[-32,0]]]
const LP=(u,y,v)=>{const [x,z]=LD.P(u,v);return [x,y,z]},story=(name,text)=>({item:{name,text}})
const inks={wall:WALL,stone:STONE,shade:SHADE,pane:PANE,slate:SLATES,lead:LEAD,brick:'#b5998a'}

function more(k,ground,p,data){
  pave(data,ring([[-34,-14],[-14,-14],[0,-9],[46,-7],[46,-12],[-2,-15],[-14,-20],[-30,-18]]))
  k.using({ink:WALL,kind:RUBBLE},()=>{
    const T=loire(k,D,inks),H=loire(k,HD,inks),L=loire(k,LD,inks)
    gate(k,T);upper(k,T);square(k,T);long(k,H,T);logis(k,L);walls(k,T)
  })
}

/** A piece of a round wall between two bearings of the plan, r its outer side. */
const bow=(k,u,v,r,a,b,y0,y1,thick=.8,kind=ASHLAR,ink=STONE)=>{const [x,z]=P(u,v),n=Math.max(2,Math.round(Math.abs(b-a)/6)),g=[D.turn-90+a,D.turn-90+b];k.using({ink,kind},()=>k.solid([...arc(x,z,r,...g,n),...arc(x,z,r-thick,...g,n).reverse()],y0,y1))}
function crown(k,u,v,r,gaps,from,to){
  const R=r+.62,path=arc(...P(u,v),r,D.turn-90+to,D.turn-90+from,40).reverse()
  bow(k,u,v,R,from,to,6.7,8.35,1.15)
  k.using({ink:STONE,kind:ASHLAR},()=>k.corbels(path,5.55,{closed:false,out:R-r,high:1.15,wide:.42,every:.98}))
  bow(k,u,v,R+.1,from,to,6.62,6.86,.5,PLAIN);bow(k,u,v,R+.06,from,to,8.2,8.38,.4,PLAIN)
  let a=from;for(const g of [...gaps,to]){const b=g===to?to:g-2.6;bow(k,u,v,R,a,b,8.3,9.6,1.1);bow(k,u,v,R+.12,a-.2,b+.2,9.6,9.75,1.3,PLAIN,SHADE);bow(k,u,v,R-.1,a,b,9.75,9.92,.85,PLAIN,SHADE);bow(k,u,v,R-.35,a,b,9.92,10.06,.4,PLAIN,SHADE);a=g+2.6}
}

function gate(k,t){
  const {loose,block}=t
  k.using(story(['Gate towers','Tortürme'],['The gate between two broad towers was built between 1488 and 1503. Its towers had platforms for guns. The moat in front, about 20 m wide, was filled later, so the lower part of the towers now lies in the ground.','Das Tor zwischen zwei breiten Türmen entstand zwischen 1488 und 1503. Die Türme trugen Plattformen für Kanonen. Der etwa 20 m breite Graben davor wurde später zugeschüttet, deshalb steckt der untere Teil der Türme heute im Boden.']),()=>{
    const [x,z]=P(-19,4.5);k.solid(arc(x,z,9.6,0,360,60),-5,8)
    crown(k,-19,4.5,9.6,[150,180,212,248],121,288)
    // The other tower lost its back in 1866: rough stone and ivy close it.
    const [a,b]=P(0,15.6),g=D.turn-90;k.solid([...arc(a,b,9.1,g+143,g+318,36),...ring([[-3,8.2],[.6,10],[3.6,13],[6,16],[6.2,20]])],-5,8);crown(k,0,15.6,9.1,[170,196,226,262],146,318)
    k.using({ink:ROUGH},()=>{k.solid(ring([[4.6,23.4],[6.4,22.8],[7.3,20.2],[6.2,16.6],[4.6,17.6],[5,20.4]]),-3,9.2);k.solid(ring([[6,17],[8.4,16.4],[8.2,21],[6.6,22.6]]),-3,4.6);k.solid(ring([[.6,9.8],[3,9.4],[9.4,12.2],[10.2,14.4],[8.4,15.4],[8.2,16.6],[7.4,16.4],[8.6,13.4],[3,10.8],[1.4,11.6]]),-1,3.2)})
    loose(IVY,LEAVES,()=>{for(const [u,v,r,y] of [[6.9,22.6,1.3,4.5],[7.6,20,1.4,3],[7.4,17.6,1.2,5],[7.6,24.4,1.5,1.6],[5.8,15.4,1,4.6]]){const [c,d]=P(u,v);k.cone(c,d,r*.7,r,y-2.4,y,9);k.cone(c,d,r,.3,y,y+1.8,9)}})
    // The body behind the gate carries the terrace.
    k.solid(ring([[-21,-8.8],[-14.4,-10.7],[-3.4,-5.3],[-1.6,3.4],[.2,5.6],[-.8,9.6],[-6.6,9.8],[-10.8,7.4],[-24.2,-1.6]]),-3,8.05)
    k.using({ink:ROUGH},()=>{k.solid(ring([[-24.6,-1.6],[-21.2,-8.9],[-20.5,-8.6],[-23.9,-1.3]]),-2,9.6);k.solid(ring([[-21.2,-8.9],[-14.6,-10.8],[-14.4,-10],[-20.7,-8.3]]),-2,9.9)});loose(SHADE,PLAIN,()=>{k.solid(ring([[-21.4,-9],[-14.6,-10.95],[-14.4,-10],[-20.7,-8.2]]),9.85,10)})
    const f=t.m&&D.F(-12.6,8.4,-5.9,12.2),L=f.long,c=L/2,w=k.using({ink:STONE,kind:ASHLAR},()=>k.solid([f.at(0),f.at(L),f.at(L,-2),f.at(0,-2)],-2,8.5,{openings:[[f.at(c),-.35,'segment',2.9,3.3,.9,'dark']]}))
    loose('#5c4a39',WOOD,()=>{t.slab(f,[[c-1.45,-.4],[c+1.45,-.4],[c+1.45,2.5],[c,2.95],[c-1.45,2.5]],-.45,-.55);for(let i=-3;i<4;i++)block(f,c+i*.42-.03,c+i*.42+.03,-.4,2.4,-.4,-.46)})
    loose(STONE,PLAIN,()=>{t.m.arch(f,c,2.3,2.3,1.62,.4,.14,12,18,162);t.slab(f,t.arcs(c,3.2,3.4,.45,8),.08,-.05);block(f,0,L,4.3,4.6,.2);block(f,0,L,6.2,6.6,.4);block(f,0,L,8.3,8.7,.25);for(const q of [-1,1])block(f,c+q*1-.18,c+q*1+.18,4.5,6.2,.22)})
    loose(SHADE,PLAIN,()=>{t.slab(f,[[c-.55,5.9],[c+.55,5.9],[c+.55,5.3],[c,4.8],[c-.55,5.3]],.16,0)});loose(DARK,PLAIN,()=>{for(const q of [-1,1])block(f,c+q*1.3-.09,c+q*1.3+.09,6.7,8.1,.02)})
    // Court side: arch of the passage, a small door beside it, slots for guns above.
    const n=D.F(-3.4,-5.3,-14.4,-10.7),m=n.long,o=[[n.at(m*.56),0,'round',3.1,3.9,.8,'door'],[n.at(m*.42),7.3,'rect',1.9,.45,.6,'dark']]
    k.using({ink:STONE,kind:ASHLAR},()=>k.solid([n.at(m*.36,.12),n.at(m*.76,.12),n.at(m*.76,-1),n.at(m*.36,-1)],-1,6.6,{openings:o.slice(0,1)}))
    loose(STONE,PLAIN,()=>{const g=n.part(0,m,.12);t.m.arch(g,m*.56,0,2.35,1.55,.42,.12,12);for(const [a,b] of [[0,1],[m,-1]])t.teeth(n,a,b,0,12.6,{w:.9,h:.45});block(n,m*.42-1.4,m*.42+1.4,7.75,8.05,.06);block(n,m*.42-1.4,m*.42+1.4,7,7.28,.06)});loose(DARK,PLAIN,()=>block(n,m*.42-.95,m*.42+.95,7.28,7.75,.05))
    loose('#d6d5cc',WOOD,()=>{const g=n.part(0,m,.12);t.slab(g,[[m*.56-1.53,0],[m*.56+1.53,0],[m*.56+1.53,2.2],[m*.56-1.53,2.2]],-.03,-.06)});loose('#59636b',PLAIN,()=>{const g=n.part(0,m,.12);t.slab(g,t.arcs(m*.56,2.3,3.06,1.55,12),-.03,-.06)});loose('#d6d5cc',WOOD,()=>{const g=n.part(0,m,.12);for(const q of [-.75,0,.75])block(g,m*.56+q-.05,m*.56+q+.05,0,3.5,.0,-.04)})
    const s=D.F(-14.4,-10.7,-21.2,-8.9);loose(DARK,PLAIN,()=>{t.slab(s,[[.6,0],[1.8,0],[1.8,1.8],...t.arcs(1.2,1.8,1.2,.6,6)],.04,-.02);block(s,.7,1.5,7.4,7.9,.04)});loose(STONE,PLAIN,()=>{t.m.arch(s,1.2,0,1.8,.6,.35,.08,8);block(s,.4,2.2,7.9,8.2,.1);t.teeth(s,2,1,0,8,{w:.8})})
  })
}

function upper(k,t){
  const {loose,block}=t
  k.using(story(['House on the gate','Haus auf dem Tor'],['A plastered house with a slate roof stands on the platform of the gate towers.','Ein verputztes Haus mit Schieferdach steht auf der Plattform der Tortürme.']),()=>{
    // Four corners: a and b towards the court, c and d towards the street.
    const a=[-16.2,-5.8],b=[-9,-2.1],c=[-14.7,8.7],d=[-22,4.9],q=[a,b,c,d],F=(i,j)=>D.F(...q[j],...q[i]),se=F(1,2),sw=F(2,3),nw=F(3,0),ne=F(0,1),op=[]
    k.using({ink:CREAM,kind:PLASTER},()=>{
      for(const u of [2.6,5.6])op.push(...t.win(sw,u,11.3,1,1.7,{hood:'none',rim:.16}))
      for(const u of [2.5,6.3,10])op.push(...t.win(se,u,11.3,1.05,1.7,{hood:u===6.3?'ped':'none',rim:.16}),...t.win(nw,u,11.5,.95,1.4,{hood:'none',rim:.16}))
      op.push([se.at(4.4),8.1,'rect',.95,2.1,.3,'door']);k.solid(ring(q),7.8,13.9,{openings:op})
      const [x,z]=P(-14.9,7.6);k.solid(arc(x,z,1.75,0,360,8),7.8,14.3);k.using({ink:STONE,kind:PLAIN},()=>k.cone(x,z,1.8,2,14.1,14.4,8));t.o.bell(x,z,[[2.1,14.35],[1.75,15.4],[1,16.3],[.1,17.1]],{n:8});t.point(x,z,17,.9)
    })
    for(const f of [se,sw,nw])t.belt(f,[[13.65,.28,.2]]);for(const f of [sw,nw])t.teeth(f,f===sw?f.long:0,f===sw?-1:1,8,13.6,{w:.7})
    const mid=(p,s,e)=>P(p[0]+(s[0]-p[0])*e,p[1]+(s[1]-p[1])*e),A=[-12.6,-3.95],C=[-18.35,6.8];t.hip([P(...b),P(...c),P(...d),P(...a)],mid(A,C,.1),mid(A,C,.68),13.9,17,{over:.3});const [x,z]=mid(A,C,.68);t.point(x,z,17,1)
    // The part over the passage, under one slope of slate.
    const r=[[-14.4,-10.7],[-3.4,-5.3],[-7.6,-.6],[-16,-5]],f=D.F(-3.4,-5.3,-14.4,-10.7),e=D.F(-7.6,-.6,-3.4,-5.3),w=D.F(...r[0],...r[3]),o=[]
    for(const u of [3.4,9])o.push(...t.win(f,u,10.2,1.5,1.8,{hood:'none',rim:.4,cols:4,rows:4}));o.push(...t.win(e,3.2,10.2,1.1,1.6,{hood:'none',rim:.2}))
    k.solid(ring(r),7.9,12.7,{openings:o});t.belt(f,[[12.45,.28,.22]]);const top=[at(-14.7,12.7,-11),at(-2.9,12.7,-5.2),at(-7.6,14.7,-.4),at(-16.1,14.7,-5)],low=top.map(([x,y,z])=>[x,y-.2,z])
    k.using({ink:'#7d746b',kind:SLATE},()=>{t.o.up(...top);k.polygon(low);k.polygon([...low].reverse());for(let i=0;i<4;i++){const j=(i+1)%4;k.quad(top[i],top[j],low[j],low[i]);k.quad(top[j],top[i],low[i],low[j])}})
    k.using({ink:CREAM,kind:PLASTER},()=>{for(const [i,j] of [[1,2],[3,0],[2,3]]){const p=[r[i],r[j]].map(([u,v],n)=>at(u,[[0,2],[2,0],[2,2]][[1,3,2].indexOf(i)][n]*.92+12.6,v)),l=p.map(([x,,z])=>[x,12.3,z]);k.quad(...l,p[1],p[0]);k.quad(p[0],p[1],l[1],l[0])}})
    t.flue(-11.6,-5.6,1.3,.8,12,17.6)
    // A small link to the long house.
    k.solid(ring([[-7.8,2],[-2.4,-1.8],[-.4,2.8],[-3.2,5.2]]),7.8,10);t.hip([P(-.4,2.8),P(-3.2,5.2),P(-7.8,2),P(-2.4,-1.8)],P(-2.2,1),P(-4.6,2.4),10,12.8,{over:.25})
  })
}

function square(k,t){
  const {loose,block}=t,q=[[-33,-.6],[-29.4,-3.5],[-24.2,1],[-27.4,4.3]],inner=(e)=>{const c=[-28.5,.3];return ring(q.map(([u,v])=>[u+(u-c[0])*e,v+(v-c[1])*e]))}
  k.using(story(['Square tower','Viereckiger Turm'],['A tall plastered tower with a lantern on its slate roof stands beside the way into the court.','Ein hoher verputzter Turm mit einer Laterne auf dem Schieferdach steht neben der Einfahrt zum Hof.']),()=>{
    k.solid(inner(-.02),-3,4.6);k.using({ink:STONE,kind:ASHLAR},()=>{k.solid(inner(.02),4.6,5.4);k.solid(inner(.05),5.4,5.8)})
    const F=i=>D.F(...q[(i+1)%4],...q[i]),op=[];for(const [i,l] of [[3,[7,10,12.9]],[2,[8,11.8]],[0,[7.4,12.6]]]){const f=F(i);for(const y of l)op.push(...t.win(f,f.long/2,y,.62,.95,{hood:'none',rim:.2,cols:2,rows:2}))}
    k.using({ink:CREAM,kind:PLASTER},()=>k.solid(ring(q),5.8,14.6,{openings:op}));for(let i=0;i<4;i++){const f=F(i);t.teeth(f,0,1,5.8,14.4,{w:.5});t.teeth(f,f.long,-1,5.8,14.4,{w:.5});t.belt(f,[[14.4,.25,.16]])}
    const [x,z]=P(-28.5,.3);t.hip([P(...q[2]),P(...q[3]),P(...q[0]),P(...q[1])],P(-28.1,.5),P(-28.9,.1),14.6,19,{over:.4})
    k.using({ink:'#4f565d',kind:PLAIN},()=>{k.cone(x,z,.75,.62,18.4,19.9,8);k.cone(x,z,.85,.85,19.85,20,8);k.cone(x,z,.8,.3,20,20.5,8);k.cone(x,z,.3,.05,20.5,21.8,8)});t.point(x,z,21.7,1.6);t.flue(-31.3,-1.3,.9,.9,14.8,20.2)
  })
}

function long(k,h,t){
  const {loose,block}=h
  k.using(story(['Long house','Langes Haus'],['The boarding school of the Ursulines moved into the castle in 1850. In the 1990s their chapel and a school building of the 1960s were taken down.','1850 zog das Pensionat der Ursulinen in das Schloss. In den 1990er Jahren riss man ihre Kapelle und ein Schulhaus der 1960er Jahre ab.']),()=>{
    const a=-2.6,b=25.2,c=50.4,N=-4.2,S=4.15,n=h.north(N,a,b),s=h.south(S,a,b),US=[1.4,5.2,9,12.9,16.8,20.4,23.7],op=[],o={hood:'none',rim:.2,cols:4}
    for(const u of US){op.push(...h.win(n,u,6.2,1.15,2.3,o),...h.win(s,u,6.3,1.1,1.9,o));const door=u===1.4||u===16.8;op.push(...h.win(n,u,door?1.15:1.7,1.2,door?3:2.45,{...o,door}));if(u!==9)op.push(...h.win(s,u,2.4,1.1,2,o));if(door){const [x,z]=n.at(n.c(u),1.2),[p,q]=n.at(n.c(u),3.4);k.using({ink:SHADE,kind:ASHLAR},()=>{k.solid([n.at(n.c(u)-1.1),n.at(n.c(u)+1.1),n.at(n.c(u)+1.1,1.2),n.at(n.c(u)-1.1,1.2)],-1,1.1);k.stairs([p,q,0],[x,z,1.1],2.2,{solidTo:-1})})}}
    k.using({ink:GREY,kind:PLASTER},()=>k.solid(HD.box(a,N,b,0),-2,9.75,{openings:op.filter(([[x,z]])=>-(x-HX)*Math.sin((HD.turn-90)/57.296)+(z-HZ)*Math.cos((HD.turn-90)/57.296)<0)}));k.solid(HD.box(a,0,b,S),-2,9.75,{openings:op.filter(([[x,z]])=>-(x-HX)*Math.sin((HD.turn-90)/57.296)+(z-HZ)*Math.cos((HD.turn-90)/57.296)>0)})
    for(const f of [n,s])h.belt(f,[[5.45,.2,.08],[9.5,.28,.24]]);h.teeth(n,0,1,0,9.4,{w:.7});loose('#6e6f6c',IRON,()=>{for(const u of [10.9,-1.9])block(n,n.c(u)-.06,n.c(u)+.06,0,9.4,.14)})
    h.along(a,N,b,S,9.75,13.05,{over:.4})
    const e=h.east(b,N,S);h.end(e,9.7,12.9)
    // Towards the river: lower, with dormers of stone.
    const n2=h.north(N,b,c),s2=h.south(S,b,c),e2=h.east(c,N,S),p=[],V=[27.6,31.4,35.2,39,42.8,46.6]
    for(const u of V){p.push(...h.win(n2,u,.9,1.15,2.1,o),...h.win(n2,u,4.1,1.1,1.7,o),...h.win(s2,u,1.9,1.05,1.6,o),...h.win(s2,u,4.4,1.05,1.5,o))}for(const v of [-2,2.2])p.push(...h.win(e2,v,4.2,1,1.6,o))
    k.using({ink:'#b5a892',kind:PLASTER},()=>k.solid(HD.box(b,N,c,S),-4,6.75,{openings:p}));for(const f of [n2,s2,e2])h.belt(f,[[3.55,.18,.08],[6.5,.28,.24]]);loose(STONE,PLAIN,()=>{for(const u of [25.8,29.5,33.3,37.1,40.9,44.7,49.8])block(n2,n2.c(u)-.25,n2.c(u)+.25,0,6.5,.09)})
    h.along(b,N,c,S,6.75,11.6,{e1:3.6,over:.35,gables:[0,1]});for(const u of [30.4,38.8,46.3])h.dorm(n2,u,6.7,{w:1.1,h:1.4,top:'arc',crest:.55,foot:.3});for(const u of [26.6,30.4,38.8,46.3])h.dorm(s2,u,6.7,{w:1.1,h:1.4,top:'arc',crest:.55,foot:.3});h.dorm(e2,0,6.7,{w:1.1,h:1.4,top:'arc',crest:.55,foot:.3,deep:1.6})
    h.flue(28,-.2,1.5,.8,10.5,13.2);h.flue(9,.1,1.5,.8,12,14.6);h.flue(b+.1,.6,.9,1.3,10,14)
  })
}

const DW={w:1.55,h:1.9,cross:1,side:.5,head:.5,top:'ped',crest:1.5,vase:true,foot:.35}
function logis(k,t){
  const {loose,block}=t
  k.using(story(['Renaissance house','Renaissancehaus'],['Built around 1529 for Claude de Rieux and Suzanne de Bourbon. The court front has decoration of the early Renaissance, the structure behind it is still Gothic. The house was restored between 2013 and 2015.','Um 1529 für Claude de Rieux und Suzanne de Bourbon gebaut. Die Hofseite trägt Schmuck der frühen Renaissance, der Bau dahinter ist noch gotisch. Zwischen 2013 und 2015 wurde das Haus instand gesetzt.']),()=>{
    const a=-5.6,b=4.7,N=-12.2,S=15.4,EAVE=8.9,E=t.east(b,N,S),W=t.west(a,N,S),o={cross:1,hood:'none',rim:.18,cols:4,rows:4},op=[]
    // Windows of the court front stand above each other between flat pilasters, under the dormers.
    for(const v of [11.4,7.2,.2,-7.6]){op.push(...t.win(E,v,.9,1.6,2.2,o),...t.win(E,v,4.7,1.6,2.5,o));loose(STONE,ASHLAR,()=>{for(const q of [-1,1])block(E,E.c(v)+q*1.35-.35,E.c(v)+q*1.35+.35,0,EAVE-.3,.06)});loose(STONE,PLAIN,()=>{const c=E.c(v);for(const y of [3.3,3.9,7.4])block(E,c-1.75,c+1.75,y,y+.2,.22);for(const q of [-1,1])for(const [y,z] of [[.3,3.2],[4.2,7.3]])block(E,c+q*1.4-.16,c+q*1.4+.16,y,z,.13);t.slab(E,[[c-.5,8],[c,7.6],[c+.5,8],[c,8.4]],.1,0)})}
    for(const v of [3.8,-3.8])op.push(...t.win(E,v,5,1,1.7,{...o,cross:0}),...t.win(E,v,1.1,1,1.7,{...o,cross:0}));op.push([E.at(E.c(14)),0,'segment',1.35,2.1,.4,'door'])
    for(const v of [-8.4,-3,3,8.2,12.4])op.push(...t.win(W,v,4.8,1.4,2.3,o),...t.win(W,v,1,1.3,1.9,o))
    k.solid(LD.box(a,N,b,S+.3),-2,EAVE,{openings:op});for(const f of [E,W])t.belt(f,[[EAVE-.3,.35,.28]]);t.belt(E,[[4.3,.18,.1]],2.5);t.teeth(W,0,1,0,8.5,{w:.8});t.teeth(E,E.long,-1,0,8.5,{w:.8})
    // The door has a small roof of slate.
    const c=E.c(14);loose(SLATES,SLATE,()=>{const q=(u,y,o)=>t.spot(E,u,o,y);k.quad(q(c-1.3,2.5,1.05),q(c+1.3,2.5,1.05),q(c+.8,3.5,0),q(c-.8,3.5,0));k.polygon([q(c-1.3,2.5,0),q(c-1.3,2.5,1.05),q(c-.8,3.5,0)]);k.polygon([q(c+1.3,2.5,1.05),q(c+1.3,2.5,0),q(c+.8,3.5,0)])});loose(STONE,PLAIN,()=>{for(const q of [-1,1])block(E,c+q*.98-.18,c+q*.98+.18,0,2.5,.55);block(E,c-1.25,c+1.25,2.32,2.5,.98)})
    t.across(a,N,b,S+.2,EAVE,13.6,{over:.35});t.end(t.north(N,a,b),EAVE-.1,13.4)
    for(const v of [11.4,7.2,.2,-7.6]){t.dorm(E,v,EAVE,DW);const c=E.c(v),y=EAVE+.35+1.9+.5+.18;loose(STONE,PLAIN,()=>{for(const [e,r] of [[-.9,.5],[.9,.5],[-.45,1.05],[.45,1.05],[0,1.6]]){const [x,z]=E.at(c+e,-.1);k.cone(x,z,.13,.17,y+r-.3,y+r+.15,6);k.cone(x,z,.17,.03,y+r+.15,y+r+.6,6)}block(E,c-1.25,c+1.25,EAVE+.05,EAVE+.28,.16);block(E,c-1.35,c+1.35,y-.42,y-.2,.12)})}
    for(const v of [-7.6,8,12.2])t.dorm(W,v,EAVE,{...DW,crest:1.1,vase:false})
    for(const v of [-4.9,3.9])t.flue(.7,v,1.8,.95,12.2,16.4)
    // The chapel end in the north, with a stepped coping, and the low hall behind it.
    const n=t.north(-20,-2.9,4.4),g=[];g.push(...t.win(t.east(4.4,-20,N),-16,2,1.2,3.6,{hood:'none',rim:.2,round:true}));k.solid(LD.box(-2.9,-20,4.4,N),-2,8.2,{openings:g});t.across(-2.9,-20,4.4,N,8.2,12.9,{ends:-.3});t.m.gable(n,8.1,13.1,{thick:.6,cope:STONE,copeWide:.4,openings:[[3.65,10.2,'ring',1.5,1.5]]});t.teeth(n,0,1,0,8,{w:.8});t.teeth(n,n.long,-1,0,8,{w:.8})
    k.solid(LD.box(-6,-19,-2.9,N),-2,5.4);t.o.hip([LD.P(-2.9,N),LD.P(-6,N),LD.P(-6,-19),LD.P(-2.9,-19)],LD.P(-3,-15),LD.P(-3.1,-15.2),5.4,7.6,{over:.2})
    k.solid(LD.box(3.4,-35.6,9.4,-21.4),-2,4.4);t.across(3.4,-35.6,9.4,-21.4,4.4,6.6,{ink:'#a5705a',kind:TILES,ridge:'#98624e',over:.3});for(const f of [t.north(-35.6,3.4,9.4),t.south(-21.4,3.4,9.4)])t.end(f,4.3,6.5);loose(DARK,PLAIN,()=>block(t.south(-21.4,3.4,9.4),1.6,4.4,0,2.9,.03))
  })
  k.using(story(['Pavilion','Pavillon'],['The steep roof, the small round turret on its cone of stone and the dormer mark the south end of the Renaissance house.','Das steile Dach, das runde Türmchen auf seinem Steinkegel und die Gaube betonen das Südende des Renaissancehauses.']),()=>{
    const a=-5.8,b=5.1,N=15.3,S=22.5,Y=13.4,o={hood:'none',rim:.2},E=t.east(b,N,S),I=t.south(S,a,b),W=t.west(a,N,S),op=[...t.win(E,19.4,2.9,.95,1.2,o),...t.win(E,19.4,5.8,.95,1.15,o),...t.win(E,19.4,8.6,.95,1.25,o),[E.at(E.c(20.1)),0,'segment',1.2,1.9,.35,'door']],up=[...t.win(W,19,10,1.3,2.1,{...o,cross:1}),...t.win(I,-2.4,10.2,1.1,1.7,o)]
    const low=[...t.win(I,-3.4,1.2,1.2,2.6,{...o,round:true}),...t.win(I,1.6,4.8,1,1.6,o),...t.win(W,19,4.9,1.3,2.1,{...o,cross:1}),...t.win(W,19,1.1,1.2,1.7,o),...t.win(I,-3.4,5.4,1,1.6,o)]
    k.solid(LD.box(a,N,b,S-.4),-2,7.9,{openings:[...op.filter(q=>q[1]<7),...low]});k.solid(LD.box(a,N,b,S),8.4,Y,{openings:[...op.filter(q=>q[1]>7),...up]});k.using({ink:STONE,kind:ASHLAR},()=>k.solid(LD.box(a,N,b,S-.2),7.9,8.42))
    // The middle strip of the court side and the corners are of white stone.
    loose(STONE,ASHLAR,()=>{const c=E.c(19.4);for(const [y,z] of [[2,2.7],[4.35,5.6],[7.2,8.35],[10.05,10.5]])block(E,c-1.25,c+1.25,y,z,.03);for(const q of [-1,1])block(E,c+q*1.0-.32,c+q*1.0+.32,2,10.1,.03)});for(const [f,u,d] of [[E,0,1],[I,I.long,-1],[I,0,1],[W,W.long,-1]])t.teeth(f,u,d,0,Y-.3,{w:1.15,h:.55})
    for(const f of [E,I,W])t.belt(f,[[Y-.3,.32,.24]]);t.along(a,N,b,S,Y,21.3,{e0:2.6,e1:2.6,over:.35});for(const u of [a+2.6,b-2.6]){const [x,z]=LD.P(u,(N+S)/2);t.point(x,z,21.3,2.4)}
    t.dorm(E,19.4,11,{w:1.55,h:1.95,side:.45,foot:0,cross:1,head:.55,top:'ped',crest:1.2,vase:true,deep:2.6})
    // The turret hangs on rings of stone.
    const [x,z]=LD.P(4.7,16.2),r=1.3;k.using({ink:STONE,kind:ASHLAR},()=>k.solid(arc(x,z,r,0,360,24),8.1,Y));k.using({ink:STONE,kind:PLAIN},()=>{let y=5.6;for(const [q,e] of [[.25,.5],[.5,.45],[.78,.45],[1.02,.4],[1.22,.35],[1.42,.38]]){k.cone(x,z,q-.12,q,y,y+e,24);y+=e}k.cone(x,z,r+.05,r+.24,Y-.3,Y+.02,24)});t.o.bell(x,z,[[r+.35,Y-.02],[.9,Y+1.5],[.3,Y+3.2],[0,Y+4]],{n:24})
    loose(DARK,PLAIN,()=>{for(const [y,g] of [[9.9,LD.bear(66)],[12,LD.bear(80)]]){const [c,s]=[Math.sin(g/57.296),-Math.cos(g/57.296)];k.solid([[-.15,.03],[.15,.03],[.15,-.1],[-.15,-.1]].map(([e,o])=>[x+c*(r+o)-s*e,z+s*(r+o)+c*e]),y,y+.55)}})
    t.flue(1.2,15.7,2.1,1.1,12,20.4,{foot:14.4,footInk:STONE});t.flue(-4.9,21.4,1,1.4,12.6,19.2)
    loose(IVY,LEAVES,()=>{for(const [u,y,w,h] of [[.4,0,3.4,6.6],[4,0,2.6,5],[7,0,3.4,6.2],[8.8,3.4,2,3.4]])t.slab(I.part(0,I.long,-.4),[[u,y],[u+w,y],[u+w*.9,y+h*.7],[u+w*.55,y+h],[u+w*.15,y+h*.75]],.14,0)})
  })
}

function walls(k,t){
  const {loose}=t,line=(pts,y0,y1,w=.8,kind=RUBBLE,ink=ROUGH)=>k.using({ink,kind},()=>{for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),e=[(b[0]-a[0])/l*w/2,(b[1]-a[1])/l*w/2];k.solid(ring([[a[0]-e[0]-e[1],a[1]-e[1]+e[0]],[b[0]+e[0]-e[1],b[1]+e[1]+e[0]],[b[0]+e[0]+e[1],b[1]+e[1]-e[0]],[a[0]-e[0]+e[1],a[1]-e[1]-e[0]]]),y0,y1)}})
  k.using(story(['River walls','Mauern zum Fluss'],['Richelieu had the castle dismantled in 1626, and parts of its walls and towers were lost. A block with old brackets for a wall walk still stands towards the Loire.','Richelieu ließ das Schloss 1626 schleifen, Teile der Mauern und Türme gingen verloren. Zur Loire hin steht noch ein Block mit alten Konsolen eines Wehrgangs.']),()=>{
    k.solid(ring([[50.2,-10],[54.2,-9.6],[54.6,6.6],[50.2,6.4]]),-7,4.7);loose(IVY,LEAVES,()=>k.lid(ring([[50.4,-9.8],[54,-9.4],[54.4,6.4],[50.4,6.2]]),4.75))
    const f=D.F(54.6,6.6,54.2,-9.6);loose(STONE,PLAIN,()=>{for(let i=0;i<9;i++){const u=3+i*1.15;t.block(f,u,u+.42,-2.2,-1.7,.3);t.block(f,u,u+.42,-1.7,-1.2,.55)}t.block(f,2.8,13,-1.2,-.4,.6)})
    line([[7.6,25.6],[9.4,29.4],[13.4,38.4]],-4,2.6,.9);line([[13.4,38.4],[21,50.4],[26.4,51]],-4,1.7,.8);line([[26.4,51],[33,47],[43.4,40.6],[46.8,36],[48.4,22],[50.2,6]],-6,1.75,.8)
  })
}

export const castle=surveyed({
  id:'ancenis',name:['Château d’Ancenis','Schloss Ancenis'],place:['Ancenis-Saint-Géréon, France','Ancenis-Saint-Géréon, Frankreich'],spot:[-1.1769,47.3645],zero:16,survey:200,office:'fr',park:150,reach:230,woods:[60,0.25],themes:[['5',['Renaissance','Renaissance']]],
  clear:(x,z)=>Math.hypot(x,z)>190||clearOf(BARE)(x,z),
  look:{loose:true,wall:['#d9cfba',6],trim:'#e2d8c4',windows:{wide:.95,high:1.3,every:7.5,story:3.6},parts:[]},
  more,
  about:['The ground, the outlines and the heights of the gate towers, the houses on them and the long house come from the laser survey of the French mapping agency. The Renaissance house is missing in that survey: its outline comes from the aerial picture and the official map, its heights from a survey by aerial pictures and from photographs, to about a metre. The gate, the towers and the court fronts are drawn by hand after photographs. Estimated are the street side of the Renaissance house, the garden side of the long house and many small windows. Photographs show the Renaissance house before its restoration.','Gelände, Umrisse und Höhen der Tortürme, der Häuser darauf und des langen Hauses stammen aus der Laservermessung des französischen Kartenamts. Das Renaissancehaus fehlt in dieser Vermessung: Sein Umriss kommt aus dem Luftbild und der amtlichen Karte, seine Höhen aus einer Vermessung nach Luftbildern und aus Fotografien, auf etwa einen Meter genau. Tor, Türme und Hofseiten sind von Hand nach Fotografien gezeichnet. Geschätzt sind die Straßenseite des Renaissancehauses, die Gartenseite des langen Hauses und viele kleine Fenster. Die Fotografien zeigen das Renaissancehaus vor der Restaurierung.'],
  stages:[[2026,['Today','Heute'],['The gate towers, the Renaissance house and the long house around the court.','Die Tortürme, das Renaissancehaus und das lange Haus um den Hof.']]],
  table:[-20,14,52,bear(205)],mini:{view:[at(-6,7,2),bear(205),24,120],foot:-5},home:[at(-8,8,0),bear(203),15,92],cover:[at(-12,8,4),bear(208),6,64],
  sights:[[['Gate towers','Tortürme'],at(-9,6,9),bear(210),5,48],[['Gate','Tor'],at(-9.5,4.5,10),bear(210),4,20],[['Square tower','Viereckiger Turm'],at(-26,9,3),bear(255),4,46],[['Renaissance house','Renaissancehaus'],LP(3,8,12),LD.bear(118),4,31],[['Arch in the court','Bogen im Hof'],at(-10,6,-9),bear(18),5,34],[['From above','Von oben'],at(0,0,0),bear(160),46,150]],
  story:[['A first castle was built around 983 for Aremberge, wife of Count Guérech of Nantes. Where it stood is not known.','Um 983 entstand eine erste Burg für Aremberge, die Frau des Grafen Guérech von Nantes. Wo sie stand, ist nicht bekannt.'],
    ['Ancenis guarded the border of Brittany and was besieged many times. The gate with its two towers dates from 1488 to 1503.','Ancenis bewachte die Grenze der Bretagne und wurde viele Male belagert. Das Tor mit seinen zwei Türmen stammt aus den Jahren 1488 bis 1503.'],
    ['The town has owned the castle since 1986. The gate was restored in the 1990s, the Renaissance house from 2013 to 2015.','Seit 1986 gehört das Schloss der Stadt. Das Tor wurde in den 1990er Jahren restauriert, das Renaissancehaus von 2013 bis 2015.']],
  sources:[['Ministry of Culture: Château d’Ancenis','https://pop.culture.gouv.fr/notice/merimee/PA00108562'],['Ancenis-Saint-Géréon: exhibition on the castle','https://ancenis-saint-gereon.fr/app/uploads/2025/08/DP_expo_chateau_ancenis-1.pdf'],['Ancenis-Saint-Géréon: archaeology of the gatehouse','https://ancenis-saint-gereon.fr/app/uploads/2025/11/Conference-Archeologie-du-chatelet-dAncenis.pdf']]
})
