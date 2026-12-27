import {pave,surveyed} from './survey.js'
import {side} from './facade.js'
import {clearOf,turned} from './valois.js'
import {loire} from './loire.js'
import {arc,ASHLAR,BRICK,CLOTH,IRON,LEAVES,PLAIN,PLASTER,RUBBLE,SLATE,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the gallery to the east, v from the court
// through the gallery to the park in the south. The zero lies 238 m above the sea, in the court; the lake is 6.3 m lower.
const D=turned(0,0,68.5),{P,F,box,ring,bear}=D,at=(u,y,v)=>{const [x,z]=P(u,v);return [x,y,z]}
const WALL='#cdc1a8',STONE='#e2dac6',SHADE='#bdb097',PANE='#a9a79c',SLATES='#676c70',LEAD='#80888c',RED='#c49b8a',ROSE='#cfa78f',ROUGH='#cfc7b4',OCHRE='#d3c19b',DARK='#8f7f72',GRAVEL='#cdb99c',HEDGE='#48633a',LAKE=-6.3,CANAL=-4.1
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-34,-38],[-34,14],[-24,42],[36,32],[44,6],[26,-44]]]
const story=(name,text)=>({item:{name,text}}),inks={wall:WALL,stone:STONE,shade:SHADE,pane:PANE,slate:SLATES,lead:LEAD,brick:RED}
const POND=[[-101,-48],[-245,31],[-245,180],[-216,237],[-211,245],[17,245],[-31,207],[-37,192],[-39,160],[-43,149],[-68,118],[-70,106],[-68,87],[-70,60],[-75,29],[-76,16],[-77,-8],[-71,-30],[-71,-38],[-78,-46],[-91,-50]]
const FLOW=[[-60,-61],[-55,-47],[-53,-39],[-53,-25],[-53,-8],[-51,4],[-47,17],[-42.5,29],[-38,40],[-35,48],[-33,58],[-31,73],[-27,85],[-21,97],[-13,109],[-3,120],[8,128],[17,134],[33,151],[48,168]]
const RIVER=(()=>{const o=q=>FLOW.map(([x,z],i)=>{const a=FLOW[Math.max(0,i-1)],b=FLOW[Math.min(FLOW.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [x-(b[1]-a[1])/l*q,z+(b[0]-a[0])/l*q]});return [...o(3.1),...o(-3.1).reverse()]})()

// Dry meadows look like gravel from above, so the ways are laid by hand.
const WAYS=[[3.6,[-62,-80],[-51,-62],[-44,-45],[-39,-30],[-35,-10],[-32,5],[-29,20],[-25,33],[-22,45],[-18,54],[-9,60],[2,60.5],[20,56],[40,48],[60,38],[84,25]],[2.8,[-18,54],[-11,70],[-1,88],[8,106]],[1.6,[-50,5],[-45,6],[-33,11]],[4.6,[-32,-88],[-14,-39]],[4,[-14,-39],[0,-37],[18,-42],[28,-41],[34,-20],[39,0],[34,15],[27,21]],[3,[30,-45],[44,-48],[58,-46],[85,-25]],[5,[-31,16],[-24,14]]]
function more(k,ground,p,data){
  data.around?.paved?.fill(0)
  for(const [w,...q] of WAYS)for(let i=0;i<q.length-1;i++){const [a,b]=[q[i],q[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2],d=[(b[0]-a[0])/l*.6,(b[1]-a[1])/l*.6];pave(data,[[a[0]-d[0]+n[0],a[1]-d[1]+n[1]],[b[0]+d[0]+n[0],b[1]+d[1]+n[1]],[b[0]+d[0]-n[0],b[1]+d[1]-n[1]],[a[0]-d[0]-n[0],a[1]-d[1]-n[1]]])}
  pave(data,ring([[-16,-26],[6,-27],[6,-21],[16.2,-20],[16.2,9.6],[-17,10],[-20,5]]));pave(data,ring([[-3,-60],[3,-60],[3,-26],[-3,-26]]));pave(data,ring([[-6.2,26.8],[12,24.6],[12,44],[9,51],[3,53],[-3,51],[-6.2,44]]))
  k.using({ink:WALL,kind:PLASTER},()=>{
    const t=loire(k,D,inks);gallery(k,t);pavilion(k,t);lakeside(k,t);sanson(k,t);wing(k,t);chapel(k,t);gate(k,t);garden(k,t)
    k.water(POND,LAKE);k.water(RIVER,CANAL)
    for(const [u,v,h] of [[-14,-14,21],[-20,-19,23],[-24,-12,20]]){const [x,z]=P(u,v);p.tree(x,z,{h,kind:'round',ink:'#4b5f36'})}
  })
}
const low=(o={})=>({hood:'none',rim:.2,...o}),lit=(o={})=>low({cross:1,cols:4,rows:4,...o})
/** A window with two posts and one bar of stone. */
const wide3=(t,f,c,y,w,h)=>{const u=f.c?f.c(c):c;t.loose(STONE,PLAIN,()=>{for(const q of [-w/6,w/6])t.block(f,u+q-.08,u+q+.08,y,y+h,-.03,-.26);t.block(f,u-w/2,u+w/2,y+h*.6-.08,y+h*.6+.08,-.03,-.26);t.m.arch(f,u,y+h+.35,y+h+.05,w*.55,.18,.05,8,35,145)});return t.win(f,c,y,w,h,low({cols:6,rows:4,rim:.25}))}
/** A chimney of brick with bands and a cap of stone. */
function stack(k,t,u,v,l,w,y0,y1,{foot=y0}={}){
  if(foot>y0)k.using({ink:STONE,kind:ASHLAR},()=>k.solid(box(u-l/2-.08,v-w/2-.08,u+l/2+.08,v+w/2+.08),y0,foot))
  t.flue(u,v,l,w,foot,y1-.7);t.loose(STONE,PLAIN,()=>{const m=foot+(y1-foot)*.42,r=e=>box(u-l/2-e,v-w/2-e,u+l/2+e,v+w/2+e);k.solid(r(.05),m,m+.5);k.solid(r(.16),y1-1.1,y1-.75);k.solid(r(.02),y1-.75,y1-.1);k.solid(r(.12),y1-.12,y1)});t.loose('#5b5048',PLAIN,()=>{for(const q of [-.28,.28]){const [x,z]=P(u+l*q,v);k.cone(x,z,.16,.13,y1,y1+.45,8)}})
}
/** A slim dormer of slate and wood on the slope of a roof. */
const slim=(t,f,c,y,o={})=>t.dorm(f,c,y,{w:.85,h:1.25,side:.2,foot:.55,head:.12,top:'gable',crest:1.15,ink:'#7b7771',kind:WOOD,deep:1.8,...o})
const quoin=(t,f,ends,y0,y1,ink=STONE)=>{for(const u of ends)t.m.quoins(f,u,y0,y1,{w:.65,h:.42,ink})}
/** Two points on the ends of a short ridge. */
const tips=(t,u0,v0,u1,v1,y,h=2.6)=>{for(const [u,v] of [[u0,v0],[u1,v1]])t.point(...P(u,v),y,h)}

function gallery(k,t){
  const {loose,block}=t,a=-17.6,b=16.2,N=10.6,S=19.2,E=8.7,n=t.north(N,a,b),s=t.south(S,-6,11.4),cs=Array.from({length:9},(_,i)=>13.8-3.66*i)
  k.using(story(['Gallery','Galerie'],['Robert Stuart, the nephew of Béraud Stuart, added this wing about 1520 to 1525. Nine arches open to the court, and an upper storey of brick and stone lies above them.','Robert Stuart, der Neffe von Béraud Stuart, ließ diesen Flügel um 1520 bis 1525 anbauen. Neun Bögen öffnen sich zum Hof, darüber liegt ein Obergeschoss aus Backstein und Stein.']),()=>{
    const op=[],up=[]
    for(const [i,u] of cs.entries()){const c=n.c(u),door=i===0||i===4;op.push([n.at(c),.05,'round',2.95,4.9,.75,door?'dark':'pane']);loose(STONE,PLAIN,()=>{t.m.arch(n,c,3.3,3.45,1.48,.3,.14,14);if(!door)block(n,c-1.47,c+1.47,.05,.95,-.35,-.75)});loose('#cfc5ac',WOOD,()=>{block(n,c-1.47,c+1.47,3.35,3.5,-.5,-.72);block(n,c-.07,c+.07,door?3.4:.9,4.85,-.5,-.72)})
      if(i%2)up.push(...t.framed(n,u,6.55,1.45,1.65,lit({rows:3})))}
    for(let i=0;i<=9;i++){const u=i===0?b-.35:i===9?a+.35:cs[i]+1.83,c=n.c(u);loose(STONE,PLAIN,()=>{block(n,c-.42,c+.42,0,.9,.34);block(n,c-.3,c+.3,.9,3.2,.2);block(n,c-.42,c+.42,3.2,3.5,.3);if(i%9){t.m.arch(n,c,4.62,4.62,.3,.12,.1,12,0,360);block(n,c-.14,c+.14,4.5,4.76,.14)}});for(const q of [-1,1])t.teeth(n,c,q,5.2,8.3,{w:.42,h:.36})}
    k.using({ink:STONE,kind:ASHLAR},()=>k.solid(box(a,N,b,N+1),-1.2,5.1,{openings:op}));k.using({ink:ROSE,kind:BRICK},()=>k.solid(box(a,N,b,N+1),5.1,E,{openings:up}));t.belt(n,[[6.3,.14,.08],[E-.25,.25,.2]])
    // Towards the park: small windows over a lower gallery of the 19th century.
    const os=[];for(const [i,u] of [-4,-.6,2.8,6.2,9.6].entries())os.push(...t.win(s,u,6.9,i%2?.75:1.35,1.5,low(i%2?{cols:2,rows:3}:{cross:1,rows:3})));k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(a,N+1,b,S),-2.4,9.4,{openings:os}));t.belt(s,[[9.1,.3,.22]])
    t.along(a,N-.1,b,S+.1,8.75,16.6,{mid:14.9,over:.35});for(const i of [1,3,5,7])slim(t,t.north(N+.65,a,b),cs[i],9.85);for(const u of [-1.6,5.6])slim(t,t.south(S-.7,a,b),u,9.95)
    for(const u of [-3.5,3.5,9]){t.flue(u,14.9,1,.6,16,17.3,{ink:'#7a736a',kind:PLASTER})}
    const V=23.7,f=t.south(V,-5.4,11.3),oa=[],W=16.7/5;for(let i=0;i<5;i++){const c=(i+.5)*W;oa.push([f.at(c),1.7,'segment',2.35,2.75,.4,'pane']);t.bars(f,c,1.7,2.35,2.3,.4,3,4);loose(STONE,PLAIN,()=>{t.m.arch(f,c,4,3.95,1.25,.2,.1,10,28,152);block(f,c-1.3,c+1.3,1.5,1.7,.12)})}
    k.using({ink:STONE,kind:ASHLAR},()=>k.solid(box(-5.4,S-.1,11.3,V),-1.6,5.2,{openings:oa}));t.belt(f,[[5,.3,.25],[1.1,.18,.08]])
    k.using({ink:SLATES,kind:SLATE},()=>{const q=[at(-5.4,5.25,V+.25),at(11.3,5.25,V+.25),at(11.3,6.35,S),at(-5.4,6.35,S)];t.o.up(...q)})
    loose(STONE,PLAIN,()=>{for(let i=1;i<5;i++){const c=i*W;block(f,c-.32,c+.32,-1.4,4,.75);block(f,c-.22,c+.22,4,6,.5);const p=f.at(c,.25);k.cone(p[0],p[1],.24,.02,6,7.2,4)}})
  })
}

function pavilion(k,t){
  const {loose,block}=t
  // East of the gallery, at the corner of the court.
  k.using(story(['East pavilion','Ostpavillon'],['Two tall pavilions with steep roofs hold the gallery between them.','Zwei hohe Pavillons mit steilen Dächern nehmen die Galerie zwischen sich.']),()=>{
    const a=16.2,b=22.8,N=9.7,S=18,E=12.6,n=t.north(N,a,b),w=t.west(a,N,S),op=[];for(const [y,h] of [[1.6,2.2],[6.2,1.9],[10.4,1.6]])op.push(...t.framed(n,18.6,y,.95,h,low({cols:2})));op.push([n.at(n.c(21)),11.2,'rect',.4,.6,.3,'dark'])
    k.solid(box(a,N,b,S),-1,E,{openings:op});for(const f of [n,w])t.belt(f,[[E-.25,.25,.2]]);quoin(t,n,[0],.2,E-.3);quoin(t,n,[n.long],.2,E-.3,DARK)
    t.across(a,N,b,S,E,22.4,{e0:2.7,e1:2.7,over:.35});tips(t,19.5,12.4,19.5,15.3,22.4);slim(t,t.north(N+.5,a,b),18.6,14.2);stack(k,t,16.1,13.6,1.3,1.1,12,21)
    const [x,z]=P(24.1,10.9);k.solid(arc(x,z,1.75,bear(22.5),bear(22.5)+360,8),-1,12.2,{openings:t.win(t.north(9.28,23.5,24.7),24.1,8.2,.5,1,low({cols:1,rows:2,rim:.1}))});t.o.bell(x,z,[[2.05,12.1],[1.4,14],[0,20.8]],{n:8});t.point(x,z,20.7,1.6)
  })
  k.using(story(['West pavilion','Westpavillon'],['The pavilion at the lake end of the gallery leans on strong sloping buttresses. Its stair stands beside it in a tower with a rounded roof.','Der Pavillon am Seeende der Galerie stützt sich auf starke schräge Strebepfeiler. Seine Treppe steht daneben in einem Turm mit rundlichem Dach.']),()=>{
    const a=-29.6,b=-21.6,N=9.9,S=18.8,E=13.1,w=t.west(a,N,S),n=t.north(N,a,b),s=t.south(S,a,b),c=14.4,op=[...t.framed(w,c,2,1.5,3.4,lit({rows:6})),...t.framed(w,c,7.4,1.5,1.9,lit()),...t.framed(w,c,11,1.5,1.75,lit({cross:0,rows:3})),...t.win(w,c,-.8,.7,.85,low({cols:2,rows:2}))];for(const y of [7.3,10.9])op.push(...t.framed(n,-28.2,y,.7,1.7,low({cols:2})))
    k.solid(box(a,N,b,S),-3,E,{openings:op});k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(a-.06,N+2.2,a+1,S-2.2),-3.2,.9,{openings:t.win(t.west(a-.06,N+2.2,S-2.2),c,-.8,.7,.85,low({cols:2,rows:2}))}))
    for(const f of [w,n,s])t.belt(f,[[E-.25,.25,.2]]);quoin(t,w,[0,w.long],5,E-.4,DARK)
    // Buttresses at both corners.
    k.using({ink:SHADE,kind:PLASTER},()=>{t.slab(w,[[-.35,-3],[2.1,-3],[1.75,5.7],[-.05,5.9]],1.05,-.1);t.slab(w,[[w.long-1.7,-3],[w.long+2.5,-3],[w.long+.05,6.1],[w.long-1.6,6.1]],1.05,-1.4)});loose(DARK,PLAIN,()=>{for(let i=0;i<14;i++){const q=i/14;block(w,w.long+2.5-q*2.45-.55,w.long+2.5-q*2.45-.02,-2.6+q*8.7,-2.6+q*8.7+.36,1.1,.9)}})
    t.along(a,N,b,S,E,22.6,{e0:3.1,e1:3.1,over:.4});tips(t,-26.5,14.35,-24.7,14.35,22.6,3);slim(t,t.west(a+.65,N,S),c,14.95,{w:.85,h:1.4});stack(k,t,-25.4,18,1.8,1.3,12.6,23.2)
    const [x,z]=P(-20.1,9.3),r=2.75,f=side(x,z,r*.924,bear(0),1.6),g=side(x,z,r*.924,bear(315),1.6),oc=[...[[1.9,1.5],[5.3,1.3],[8.6,1.4]].flatMap(([y,h])=>t.win(f,.8,y,.85,h,low({cols:2,rows:3,rim:.14}))),[f.at(.8),-.1,'rect',.9,1.7,.3,'door'],...t.win(g,.8,13,.8,1.6,low({cols:1,rows:2,rim:.16}))]
    k.solid(arc(x,z,r,bear(22.5),bear(22.5)+360,8),-3,15.3,{openings:oc});loose(STONE,PLAIN,()=>k.cone(x,z,r+.05,r+.2,15.05,15.3,8));t.o.bell(x,z,[[r+.25,15.25],[r*.95,16.4],[r*.72,17.9],[r*.4,19],[.12,19.8]],{n:8});t.point(x,z,19.7,2)
    const h=t.west(-27.4,7.2,10.3);k.using({ink:STONE,kind:ASHLAR},()=>{k.solid(box(-27.4,7.2,-22.4,10.3),-3,3.4,{openings:[...t.win(h,8.6,1.4,.4,1.1,low({cols:1,rows:2,rim:.08}))]});k.solid(box(-27.6,7,-22.4,10.3),3.4,3.8)})
  })
}

function lakeside(k,t){
  const {loose,block}=t
  k.using(story(['South-west wing','Südwestflügel'],['The architect Ernest Sanson enlarged the park side from 1894 for Louis de Vogüé, with steep roofs, dormers and a terrace over an arch.','Der Architekt Ernest Sanson erweiterte die Parkseite ab 1894 für Louis de Vogüé, mit steilen Dächern, Gauben und einer Terrasse über einem Bogen.']),()=>{
    const a=-24.4,N=18.6,S=29.6,E=12.1,w=t.west(a,N,27.6),s=t.south(S,-22,-17.4),c=Object.assign(F(-17.4,S,-15,27.3),{}),op=[...wide3(t,w,22.8,1.8,2.3,2.5),...t.win(w,20.2,7.4,.8,1.9,low({cols:2})),...t.win(w,24.9,7.4,1.45,1.9,lit()),...wide3(t,s,-19.6,1.9,2.2,2.5),...t.win(s,-19.6,7.4,1.45,1.9,lit()),...t.win(s,-19.6,-.9,2,.8,low({cols:6,rows:2})),...t.win(c,c.long/2,1.9,.85,2.4,low({cols:2})),...t.win(c,c.long/2,7.4,.85,1.8,low({cols:2}))]
    k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(ring([[a,N],[-15,N],[-15,27.3],[-17.4,S],[a,S]]),-3,E,{openings:op}));for(const f of [w,s,c])t.belt(f,[[1.1,.16,.06],[10.15,.2,.1],[E-.25,.25,.22]]);for(const f of [s,c])quoin(t,f,[0,f.long],-1.5,E-.3)
    // Roof: the ridge runs towards the park.
    t.across(a,N,-15,S,E,21.7,{e0:3.2,e1:4.2,over:.35});tips(t,-19.7,21.8,-19.7,25.4,21.7,3);const g={h:1.65,side:.4,foot:.05,head:.15,top:'gable',crest:2.3,out:.2,deep:2.5,ink:STONE};t.dorm(w,22.8,11.05,{...g,w:1.35,cross:true});t.dorm(s,-19.6,11.05,{...g,w:1.35,cross:true});t.dorm(c,c.long/2,11.05,{...g,w:.8,side:.35,crest:1.9})
    // Terrace over an arch towards the lake.
    const A=[18.9,27.6],m=t.west(-27,...A),r=2.15,q=m.c(23.4),pts=[];for(let i=0;i<=12;i++){const e=Math.PI*(1-i/12);pts.push([q+Math.cos(e)*r,-1.25+Math.sin(e)*1.25])}
    k.using({ink:STONE,kind:ASHLAR},()=>{k.plate(m.frame(0,-.35),[[0,-3],[q-r,-3],...pts,[q+r,-3],[m.long,-3],[m.long,.75],[0,.75]],[],.7);k.solid(box(-27.05,A[0],a,A[1]),.7,1.05);k.solid(box(-26.9,A[0]+.1,-24,21),-3,.7);k.solid(box(-26.9,25.8,-24,A[1]),-3,.7)});loose(STONE,PLAIN,()=>{t.m.arch(m,q,-1.25,-1.25,r,.3,.06,12);block(m,0,m.long,1.05,1.75,0,-.35);block(m,-.05,m.long,1.75,1.9,.08,-.42)})
    stack(k,t,-22.1,29.9,1.7,1.2,-3,21,{foot:12.8});stack(k,t,-14.6,20.4,1.1,1.1,12,19.6);t.flue(-11.8,18.3,1.9,.9,14,18.3,{ink:SLATES,kind:PLASTER})
  })
  k.using(story(['Round tower','Rundturm'],['A round tower of rough stone with a pointed roof marks the corner between lake and park.','Ein runder Turm aus rauem Stein mit spitzem Dach betont die Ecke zwischen See und Park.']),()=>{
    const l=[],o=low({cols:2,rim:.18});for(const [y,h] of [[-.9,.8],[1.9,2.4],[7.4,1.9],[11.2,1.6]])l.push([213,y,.8,h,{...o,rows:h<1?2:4}]);l.push([300,7.4,.75,1.9,o]);const [x,z]=t.tower(-25.6,30,2.9,-3.2,13.5,l,{ink:ROUGH,kind:RUBBLE})
    k.using({ink:SHADE,kind:RUBBLE},()=>k.cone(x,z,3.25,2.96,-3.2,.9,36));k.using({ink:STONE,kind:PLAIN},()=>{k.cone(x,z,2.92,3.1,10,10.35,36);k.cone(x,z,2.95,3.15,13.2,13.5,36)});t.o.bell(x,z,[[3.35,13.45],[2.55,14.8],[1.3,17.4],[.1,20.4]],{n:36});t.point(x,z,20.3,2.8)
  })
}

function sanson(k,t){
  const {loose,block}=t
  k.using(story(['Park wing','Parkflügel'],['Broad windows with stone crosses look over the lawns. This part belongs to the enlargement of the late 19th century.','Breite Fenster mit steinernen Kreuzen blicken über die Wiesen. Dieser Teil gehört zur Erweiterung des späten 19. Jahrhunderts.']),()=>{
    const a=-15,b=-5.4,S=27.3,E=10.2,s=t.south(S,a,b),e=t.east(b,18.6,S),op=[];for(const u of [-11.7,-9.8])op.push(...t.win(s,u,1.9,1.5,2.4,lit({rows:5,rim:.12})));op.push(...t.win(s,-13.3,7.3,.8,1.8,low({cols:2})),...t.win(s,-8.6,7.3,1.45,1.8,lit()));for(const u of [-12,-9.3])op.push(...t.win(s,u,-.6,.7,.7,low({cols:2,rows:2})))
    k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(a,18.6,b,S),-2.6,E,{openings:[...op,...t.win(e,25.4,7.2,.8,1.7,low({cols:2}))]}));loose(STONE,PLAIN,()=>t.m.arch(s,s.c(-10.75),4.9,4.5,2,.22,.05,10,35,145));for(const f of [s,e]){t.belt(f,[[1.1,.16,.06],[E-.25,.25,.2]]);quoin(t,f,[f===s?f.long:0],-1,E-.3)}
    t.along(-18,18.4,b,S,E,17.2,{e1:3.8,over:.3});t.point(...P(-9.2,22.85),17.2,2.4);t.dorm(s,-8.6,E-.7,{w:.95,h:1.7,side:.42,foot:.1,head:.15,top:'gable',crest:2.2,out:.2,ink:STONE});slim(t,t.south(S-.8,a,b),-13.3,11.3);stack(k,t,-6.6,23.4,1.1,1,12,17.6)
  })
  k.using(story(['South-east pavilion','Südostpavillon'],['The pavilion at the other end of the park front has the same rough walls and a hipped roof.','Der Pavillon am anderen Ende der Parkfront hat dieselben rauen Mauern und ein Walmdach.']),()=>{
    const a=11.3,b=24.3,N=18,S=30.6,E=10.3,s=t.south(S,a,b),w=t.west(a,N,S),e=t.east(b,N,S),op=[...wide3(t,s,17.5,1.6,2.3,2.7),...t.win(s,14.4,7,1.45,1.9,lit()),...t.win(s,21.2,7,1.45,1.9,lit())];for(const v of [25.2,29])for(const y of [1.8,7])op.push(...t.win(w,v,y,.7,y>2?1.7:2.1,low({cols:2})));for(const v of [21,26.5])op.push(...t.win(e,v,1.6,1.4,2.3,lit()),...t.win(e,v,7,1.4,1.9,lit()))
    k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(a,N,b,S),-1.5,E,{openings:op}));for(const f of [s,w,e]){t.belt(f,[[.7,.16,.06],[E-.25,.25,.2]]);quoin(t,f,[0,f.long],.2,E-.3)}
    // A roof that ends in a flat ridge.
    const q=[[a-.3,N-.3],[b+.3,N-.3],[b+.3,S+.3],[a-.3,S+.3]].map(([u,v])=>at(u,E-.2,v)),T=17.6,h=[[15.3,18.6],[20,18.6],[20,26.4],[15.3,26.4]].map(([u,v])=>at(u,T,v));k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<4;i++){const j=(i+1)%4;t.o.up(q[i],q[j],h[j],h[i])}k.polygon(q);k.polygon([...q].reverse())});loose(LEAD,PLAIN,()=>{k.solid(box(15.2,18.5,20.1,26.5),T-.15,T+.12);for(const i of [2,3])k.beam([q[i][0],q[i][1]+.05,q[i][2]],[h[i][0],h[i][1]+.03,h[i][2]],.16,.12)});tips(t,15.5,26.3,19.8,26.3,T)
    for(const u of [14.8,20.8])slim(t,t.south(S-.7,a,b),u,11.4);stack(k,t,11.9,27,1.1,1.5,7.5,17.8,{foot:10.4});stack(k,t,23.4,27.4,1.1,1.5,11,17.6)
  })
}

function wing(k,t){
  const {loose}=t,a=22.5,b=33.6,N=-23.2,S=15,E=8.7,w=t.west(a,N,9.8),e=t.east(b,N,S)
  k.using(story(['East wing','Ostflügel'],['The main house was begun for Béraud Stuart, probably between 1495 and 1500. A stair tower with a pointed roof stands before it in the court.','Das Haupthaus wurde für Béraud Stuart begonnen, wohl zwischen 1495 und 1500. Davor steht im Hof ein Treppenturm mit spitzem Dach.']),()=>{
    const op=[],oe=[];for(const v of [-18.6,-12.4,-8.6,-6,1.2,6.6]){const s=[-8.6,1.2].includes(v);op.push(...t.win(w,v,5.6,s?.8:1.45,1.7,s?low({cols:2}):lit({rows:3})),...t.win(w,v,1.7,s?.8:1.35,1.3,low({cols:s?2:4,rows:2})))}op.push([w.at(w.c(4)),1.25,'rect',1.1,2,.3,'door'])
    for(let i=0;i<8;i++){const v=-20.2+i*4.6;oe.push(...t.win(e,v,5.6,1.3,1.7,lit({rows:3})),...t.win(e,v,2.7,1.3,1.6,lit({rows:3})))}
    k.using({ink:OCHRE},()=>k.solid(box(a,N,b,S),-1,E,{openings:[...op,...oe]}));for(const f of [w,e])t.belt(f,[[E-.25,.25,.2]])
    t.across(a,N,b,S,E,19,{e0:0,e1:0,over:.35});for(const f of [t.north(N,a,b),t.south(S,a,b)])t.end(f,E,18.8);for(const v of [-18.6,-12.4,1.2+3,6.8])slim(t,t.west(a+.65,N,9.8),v,9.8,{h:1.25});for(const v of [-19.5,-9.5,-3.5,3,8.4])slim(t,t.east(b-.75,N,S),v,10,{h:1.25})
    for(const v of [-16.4,-6.8,5])stack(k,t,27,v,1.2,1.4,16,20.8);stack(k,t,28.9,14.4,1.4,1,14,20.6)
    const [x,z]=P(21.4,-2.3),r=2.35,f=side(x,z,r*.924,bear(270),1.6),oc=[2.1,4.6,7,9.3].flatMap(y=>t.win(f,.8,y,.75,1.1,low({cols:2,rows:2,rim:.14})));k.using({ink:STONE,kind:ASHLAR},()=>k.solid(arc(x,z,r,bear(22.5),bear(22.5)+360,8),-1,11.6,{openings:oc}));t.o.bell(x,z,[[r+.3,11.5],[r*.72,12.9],[.1,18]],{n:8});t.point(x,z,17.9,2);loose(STONE,PLAIN,()=>k.cone(x,z,r+.02,r+.14,8.3,8.5,8))
    // Lower roof at the corner to the park.
    const c=t.south(20,26.6,33.4),d=t.east(33.4,S,20);k.solid(box(26.6,S-.1,33.4,20),-1,8.8,{openings:[...t.win(c,30,1.8,1.4,2,lit()),...t.win(c,30,5.8,1.3,1.6,lit({rows:3})),...t.win(d,17.6,5.8,1,1.6,low())]});t.hip([P(33.4,14.6),P(33.4,20),P(26.6,20),P(26.6,14.6)],P(30,14.6),P(30,16.2),8.8,15.2,{over:.3,gables:[1,0]});k.solid(box(22.8,18,26.7,23.6),-1,5.4);t.along(22.8,18,26.9,23.6,5.4,8.6,{mid:18.4,over:.2})
  })
}

function chapel(k,t){
  const {loose}=t,a=6.7,b=23,N=-31.3,S=-21.9,E=8.4,w=t.west(a,N,S),s=t.south(S,a,b),n=t.north(N,a,b),pointed=(f,c,y,w,h)=>{const u=f.c(c);loose(STONE,PLAIN,()=>{t.block(f,u-.06,u+.06,y,y+h-.5,-.05,-.4);for(const q of [-1,1])t.block(f,u+q*(w/2+.12)-.12,u+q*(w/2+.12)+.12,y,y+h-w*.7,.08);t.block(f,u-w/2-.3,u+w/2+.3,y-.18,y,.14)});return [[f.at(u),y,'arch',w,h,.45,'pane']]}
  k.using(story(['Chapel wing','Kapellenflügel'],['A very slender spire rises above this wing at the entrance. The painted chapel of the castle was restored around 1930.','Über diesem Flügel am Eingang ragt eine sehr schlanke Spitze auf. Die ausgemalte Kapelle des Schlosses wurde um 1930 restauriert.']),()=>{
    const op=[];for(const u of [10,14,18])op.push(...pointed(s,u,2.6,1.5,4.3),...pointed(n,u,2.6,1.5,4.3));op.push(...pointed(w,-26.6,4.2,2,4),[w.at(w.c(-26.6)),.1,'segment',1.5,2.7,.4,'door'])
    k.solid(box(a,N,b,S),-1,E,{openings:op});for(const f of [s,n,w])t.belt(f,[[E-.25,.25,.2]]);k.using({ink:STONE,kind:ASHLAR},()=>{for(const u of [8,12,16,20])for(const v of [N-.7,S-.1])k.solid(box(u-.35,v,u+.35,v+.8),-1,5.6)})
    t.along(a,N,b+4,S,E,16.4,{mid:-26.7,over:.3});t.end(w,E,16.2,.4,w.long/2);const [x,z]=P(11.6,-26.8);k.using({ink:SLATES,kind:SLATE},()=>{k.cone(x,z,1.35,1.1,14.4,18.3,8);k.cone(x,z,1.35,1,18.2,19.6,8);k.cone(x,z,1,.09,19.6,31,8)});t.point(x,z,30.9,1.2)
    // The low corner behind it.
    const e=t.east(33,-30.8,N+8),g=t.north(-30.8,b,33);k.solid(box(b,-30.8,33,-23),-1,6.6,{openings:[...t.win(g,26,1.6,1.2,1.8,lit()),...t.win(g,30,1.6,1.2,1.8,lit())]});t.along(b-1,-30.8,33,-22.9,6.6,11,{e1:3.4,over:.3})
  })
}

function gate(k,t){
  const {loose,block}=t,a=-2.9,b=3.3,N=-33.9,S=-28.4,E=9.2,n=t.north(N,a,b),s=t.south(S,a,b)
  k.using(story(['Gatehouse','Torhaus'],['The way into the court leads through a small gatehouse. Its outline and height are measured; its fronts are drawn plainly, for lack of photographs.','Der Weg in den Hof führt durch ein kleines Torhaus. Umriss und Höhe sind gemessen, die Fronten mangels Fotografien schlicht gezeichnet.']),()=>{
    const g=f=>[[f.at(f.c(.2)),.05,'round',2.7,3.8,.9,'dark'],...t.win(f,.2,5.6,1.3,1.8,lit({rows:3}))];k.solid(box(a,N,b,S),-1,E,{openings:[...g(n),...g(s)]});for(const f of [n,s]){loose(STONE,PLAIN,()=>t.m.arch(f,f.c(.2),.05,2.5,1.35,.35,.08,12));t.belt(f,[[4.7,.18,.08],[E-.25,.25,.2]]);quoin(t,f,[0,f.long],.2,E-.3)}
    t.along(a,N,b,S,E,15.6,{e0:1.9,e1:1.9,over:.3});tips(t,-1,-31.15,1.4,-31.15,15.6,1.6);k.using({ink:STONE,kind:ASHLAR},()=>{for(const u of [a-.1,b+.1])k.solid(box(u-.45,N-1,u+.45,N+.2),-1,5.4,{out:.15})})
    const [x,z]=t.tower(-3.4,-28.2,1.55,-1,10.4,[[200,2,.45,1,{slit:1}],[200,6.4,.45,1,{slit:1}]],{n:24,kind:PLASTER});t.o.bell(x,z,[[1.8,10.35],[1.35,11.6],[.6,13],[.08,14]],{n:24});t.point(x,z,13.9,1);stack(k,t,-3,-31.2,.9,.9,7,14.2)
    k.using({ink:ROUGH,kind:RUBBLE},()=>{k.solid(ring([[-11.6,-31.2],[-2.9,-31.4],[-2.9,-30.6],[-11.6,-30.4]]),-1,3.4);k.solid(box(3.3,-30.7,6.8,-30),-1,4.4)});loose(STONE,PLAIN,()=>k.solid(ring([[-11.6,-31.3],[-2.9,-31.5],[-2.9,-30.5],[-11.6,-30.3]]),3.4,3.6))
  })
}

function garden(k,t){
  const {loose}=t
  k.using(story(['Court and garden','Hof und Garten'],['A wall carries the court above the meadow by the lake. Low box hedges draw a round pattern before the park front.','Eine Mauer trägt den Hof über der Wiese am See. Niedrige Buchshecken zeichnen vor der Parkfront ein rundes Muster.']),()=>{
    k.using({ink:ROUGH,kind:RUBBLE},()=>{k.solid(ring([[-21.2,-20],[-20.6,-20],[-19.8,5.8],[-20.4,5.8]]),-3,1);k.solid(box(-20.6,5.2,-18.6,5.8),-3,1);k.solid(box(16.2,-21,16.6,9.2),-.5,.75)});loose(STONE,PLAIN,()=>{k.solid(ring([[-21.3,-20],[-20.5,-20],[-19.7,5.9],[-20.5,5.9]]),1,1.14);k.solid(box(16.1,-21,16.7,9.2),.75,.88)})
    const hedge=(r0,r1,a0,a1,h=.6)=>{const [x,z]=P(2.8,38.4),i=arc(x,z,r0,bear(a0),bear(a0)+a1-a0,8),o=arc(x,z,r1,bear(a0),bear(a0)+a1-a0,8);k.solid([...o,...i.reverse()],-1.4,h-.3)}
    loose(HEDGE,LEAVES,()=>{for(const a of [0,90,180,270]){hedge(2.9,4.6,a-32,a+32);hedge(1.2,1.7,a+8,a+82,.4);hedge(5.6,6.8,a+22,a+68)}for(const [u0,v0,u1,v1] of [[-5.2,24.6,10.6,26]])k.solid(box(u0,v0,u1,v1),-1.6,.25);})
    // Clipped cubes on the bank of the river, and round bushes.
    loose(HEDGE,LEAVES,()=>{for(const [x,z] of [[-47.6,2],[-44.6,14],[-40,26]])k.solid([[x-1.2,z-1.2],[x+1.2,z-1.2],[x+1.2,z+1.2],[x-1.2,z+1.2]],-4.6,-.9);for(const [u,v,r] of [[-6.8,28.6,1.3],[13,33.6,1.2],[24.6,32,1.1]]){const [x,z]=P(u,v);k.cone(x,z,r*.9,r,-1.2,-.2,10);k.cone(x,z,r,r*.55,-.2,.5,10,{under:false});k.cone(x,z,r*.55,.05,.5,.8,10,{under:false})}})
  })
}

export const castle=surveyed({
  id:'laverrerie',name:['Château de la Verrerie','Schloss La Verrerie'],place:['Oizon, France','Oizon, Frankreich'],spot:[2.522,47.423],zero:238,survey:200,office:'fr',park:150,reach:230,woods:[160,0.25],themes:[['5',['Renaissance','Renaissance']]],
  clear:(x,z)=>clearOf([...BARE,POND,RIVER,ring([[-34,-32],[5,-46],[38,-36],[38,24],[14,56],[-34,42]])])(x,z),
  level:[[RIVER,(x,z,y)=>Math.min(y,-5.4)],[POND,(x,z,y)=>Math.min(y,-7.4)]],
  look:{loose:true,wall:['#d3c8b2',6],trim:'#e2d8c4',windows:{wide:0.95,high:1.3,every:4,story:2.9},parts:[]},
  more,
  about:['The ground, the outlines and most heights come from the laser survey of the French mapping agency. The gallery in the court, the lake side and the park front are drawn by hand after photographs, to about half a metre; the steep roofs, which returned little laser light, were measured in the same photographs. The east wing is seen in one of them from afar. For the outer sides of the east wing, the chapel wing and the gatehouse there were no photographs: outlines, roofs and the spire are true, windows and doors there are estimated. The painted chapel and the rooms are not shown.','Gelände, Umrisse und die meisten Höhen stammen aus der Laservermessung des französischen Kartenamts. Die Galerie im Hof, die Seeseite und die Parkfront sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau; die steilen Dächer, die wenig Laserlicht zurückwarfen, wurden in denselben Fotografien gemessen. Der Ostflügel ist auf einer davon aus der Ferne zu sehen. Für die Außenseiten von Ostflügel, Kapellenflügel und Torhaus fehlten Fotografien: Umrisse, Dächer und Turmspitze stimmen, Fenster und Türen sind dort geschätzt. Die ausgemalte Kapelle und die Räume fehlen.'],
  stages:[[2026,['Today','Heute'],['The castle around its court, between the lake and the woods.','Das Schloss um seinen Hof, zwischen See und Wald.']]],
  mini:{view:[at(2,4,4),bear(235),26,125],foot:-6},home:[at(-10,7,16),bear(232),8,82],cover:[at(-12,8,18),bear(238),6,72],
  sights:[[['Arches in the court','Bögen im Hof'],at(-.5,6.5,10),bear(6),4,31],[['Lake side','Seeseite'],at(-24,7,18),bear(278),5,46],[['Park front','Parkfront'],at(-3,6,24),bear(192),7,60],[['West pavilion','Westpavillon'],at(-26,8,13),bear(318),5,36],[['East wing and stair tower','Ostflügel und Treppenturm'],at(22,6,-4),bear(255),14,40],[['From above','Von oben'],at(2,0,2),bear(210),42,130]],
  story:[['In 1422 King Charles VII granted the lordship of Aubigny, with the lands of La Verrerie, to the Scot John Stuart of Darnley, as thanks for his troops in the Hundred Years’ War. The name recalls a small glassworks by the lake.','1422 verlieh König Karl VII. die Herrschaft Aubigny mit den Ländereien von La Verrerie dem Schotten John Stuart of Darnley, als Dank für dessen Truppen im Hundertjährigen Krieg. Der Name erinnert an eine kleine Glashütte am See.'],
    ['Béraud Stuart had the main house and the chapel built, probably between 1495 and 1500. His nephew Robert added the gallery with nine arches about 1520 to 1525.','Béraud Stuart ließ Haupthaus und Kapelle bauen, wohl zwischen 1495 und 1500. Sein Neffe Robert fügte um 1520 bis 1525 die Galerie mit neun Bögen hinzu.'],
    ['After the last Stuart of Aubigny died, Louis XIV gave the lordship to Louise de Kéroualle in 1673. Her grandson, the Duke of Richmond, inherited it in 1734.','Nach dem Tod des letzten Stuart von Aubigny gab Ludwig XIV. die Herrschaft 1673 an Louise de Kéroualle. Ihr Enkel, der Herzog von Richmond, erbte sie 1734.'],
    ['In 1842 the Marquis de Vogüé bought the estate. The architect Ernest Sanson enlarged the park side from 1894, and the family still owns the castle.','1842 kaufte der Marquis de Vogüé den Besitz. Der Architekt Ernest Sanson erweiterte ab 1894 die Parkseite, und das Schloss gehört der Familie bis heute.']],
  sources:[['Château de la Verrerie: history','https://www.chateaudelaverrerie.com'],['Ministry of Culture, POP: Château de la Verrerie','https://pop.culture.gouv.fr/notice/merimee/PA00096862']]
})
