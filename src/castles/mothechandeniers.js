import {surveyed} from './survey.js'
import {clearOf,round,turned} from './valois.js'
import {side} from './facade.js'
import {ruins} from './ruin.js'
import {ASHLAR,DARK,LEAVES,PLAIN,SLATE} from './kit.js'
import {manor,story,strip} from './loire.js'

// Drawn by hand after photographs, on an outline measured by laser and from the air. u runs from the bridge in the west to the
// gallery over the lake in the east, v towards the south; the water lies at about 0, 40 m above the sea.
const Q=turned(28,12,109),{P,ring}=Q
const BARE=[[[2,2],[8,-6],[17,-9],[30,-10],[48,-3],[53,6],[48,20],[43,36],[30,40],[19,35],[8,28],[3,12]],[[-14,-6],[4,-4],[5,8],[-14,6]]]
const WALL='#e6dfcb',TRIM='#ece4cd',OLD='#cfc5ab'
// The outer wall, from the gatehouse around the north, east and south back to the gatehouse.
const OUT=[[-14.7,-6.3],[-14.7,-15],[12.2,-16.4],[12.2,-13.6],[13.6,-9.4],[13.6,12.4],[9.6,15.6],[6.5,15.6],[6.5,20],[.8,20],[.8,14.8],[-5.6,14.8],[-10.6,14.4],[-14.2,11.6],[-14.2,4.3],[-10.2,4.3],[-10.2,-6.3]]
/** A ring drawn in by d metres on all sides (out by a negative d). */
const inset=(list,d)=>list.map((p,i)=>{const n=list.length,a=list[(i+n-1)%n],b=list[(i+1)%n],q=(s,e)=>{const l=Math.hypot(e[0]-s[0],e[1]-s[1]);return [-(e[1]-s[1])/l,(e[0]-s[0])/l]},A=q(a,p),B=q(p,b),k=d/Math.max(.35,1+A[0]*B[0]+A[1]*B[1]);return [p[0]+(A[0]+B[0])*k,p[1]+(A[1]+B[1])*k]})

function more(k,ground,p){
  const t=manor(k,Q,{wall:[WALL,ASHLAR],trim:TRIM,slate:'#4e555f',lead:'#6d737c',brick:'#c9bda4',bars:'#8d7a62'}),raw=ruins(k,ground),wall=(...q)=>k.using({ink:WALL,kind:ASHLAR},()=>raw.wall(...q)),W=[]
  /** A window without glass, seen through, with a frame, a cross of stone and, if rich, a carved hood. */
  const open=(f,u,y,a,h,{cross=false,rich=false,list=W,kind='rect'}={})=>{list.push([...f.at(u),y,a,h,kind]);t.loose(TRIM,PLAIN,()=>{
    if(kind==='rect'){t.block(f,u-a/2-.2,u+a/2+.2,y+h,y+h+.24,.08);for(const q of [-1,1])t.block(f,u+q*(a/2+.1)-.1,u+q*(a/2+.1)+.1,y,y+h,.08)}else{t.m.arch(f,u,y+h-a/2,y+h-a/2,a/2,.2,.08,8)}t.block(f,u-a/2-.28,u+a/2+.28,y-.2,y,.16)
    if(cross){t.block(f,u-.09,u+.09,y,y+h,-.12,-.34);t.block(f,u-a/2,u+a/2,y+h*.6,y+h*.6+.15,-.12,-.34)}
    if(rich){for(const q of [-1,1]){t.block(f,u+q*(a/2+.42)-.13,u+q*(a/2+.42)+.13,y-.4,y+h+.5,.2);const [x,,z]=t.spot(f,u+q*(a/2+.42),.12,0);k.cone(x,z,.16,.03,y+h+.5,y+h+1.3,5);k.beam(t.spot(f,u+q*(a/2+.3),.16,y+h+.3),t.spot(f,u,.16,y+h+.95),.2,.16)}const [x,,z]=t.spot(f,u,.14,0);k.cone(x,z,.18,.06,y+h+.8,y+h+1.5,5)}})}
  const f=OUT.map((a,i)=>Q.F(...OUT[(i+1)%OUT.length],...a)),tools={k,t,wall,open,f,W,p,ground}
  k.using({ink:WALL,kind:PLAIN},()=>{west(tools);north(tools);lake(tools);south(tools);shell(tools);tower(tools);gate(tools)})
}
/** Merlons along a face. */
const merlons=(t,f,y,{h=.8,w=.8,gap=.6,out=0,thick=.4,ink=WALL}={})=>t.loose(ink,ASHLAR,()=>{const n=Math.max(2,Math.round((f.long+gap)/(w+gap))),s=(f.long+gap)/n;for(let i=0;i<n;i++)t.block(f,i*s,i*s+s-gap,y,y+h,out,out-thick)})
/** Brackets and a parapet along a face. */
const parapet=(t,f,y,{out=.6,high=1,step=.62}={})=>{t.loose(TRIM,PLAIN,()=>{const n=Math.round(f.long/step);for(let i=0;i<=n;i++){const u=i*f.long/n;t.block(f,u-.14,u+.14,y-.5,y,out-.05);t.block(f,u-.14,u+.14,y-.95,y-.5,out*.5)}});t.loose(WALL,ASHLAR,()=>t.block(f,-out,f.long+out,y,y+high,out,out-.45));t.belt(f,[[y+high-.1,.14,out+.08]])}

function west({k,t,open,f,wall}){
  const {loose,block,spot}=t
  /** Front with a carved crown over its dormer, beside the gatehouse. */
  const front=(g,c,whole)=>{for(const q of [-.55,.55])open(g,c+q,1.9,.8,.7);open(g,c,5.6,1.6,2.9,{cross:true});open(g,c,9.7,1.6,2.5,{cross:true});for(const y of [4.6,5.1,9,12.6])t.belt(g,[[y,.2,.14]])
    // A steep dormer wall, its shoulders sloping to the crown.
    const L=[],q=(u,o,y)=>spot(g,c+u,o,y);open(g,c,13.4,1.4,2.2,{cross:true,list:L});const at=(u,o)=>g.at(c+u,o);wall([at(-2.6,.02),at(2.6,.02),at(2.6,-.6),at(-2.6,-.6)],[[...at(-2.6,0),14.4],[...at(-1.4,0),16.8],[...at(0,0),17],[...at(1.4,0),16.8],[...at(2.6,0),14.4]],{foot:12.9,rag:.05,step:.6,windows:L})
    if(whole)loose(TRIM,PLAIN,()=>{block(g,c-1.8,c+1.8,16.5,16.8,.25,-.7);for(const s of [-1,1]){block(g,c+s*1.45-.22,c+s*1.45+.22,16.8,18.6,.12,-.4);const [x,,z]=q(s*1.45,-.14,0);k.cone(x,z,.2,.26,19,19.4,8);k.cone(x,z,.26,.05,19.4,20,8)}block(g,c-1.75,c+1.75,18.6,18.95,.2,-.45);block(g,c-.5,c+.5,16.8,18.6,.02,-.3);for(const s of [-1,1])k.beam(q(s*.95,-.12,16.9),q(s*.45,-.12,18.5),.2,.3);k.polygon([q(-.7,.1,18.95),q(.7,.1,18.95),q(0,.1,19.7)]);k.polygon([q(0,-.35,19.7),q(.7,-.35,18.95),q(-.7,-.35,18.95)])})}
  k.using(story(['Western fronts','Westfronten'],['Two matching fronts stood on both sides of the gatehouse. The carved crown of the southern one, with a coat of arms between two posts, still stands against the sky.','Zu beiden Seiten des Torhauses standen zwei gleiche Fronten. Die geschnitzte Krone der südlichen, ein Wappen zwischen zwei Pfosten, steht noch immer frei am Himmel.']),()=>{
    front(f[13],f[13].long/2,true);front(f[0],f[0].long/2,false)
  })
  k.using(story(['South-western tower','Südwestturm'],['The tower at the corner has eight sides, buttresses and a crown of merlons. A round chimney rises behind it.','Der Turm an der Ecke hat acht Seiten, Strebepfeiler und einen Zinnenkranz. Dahinter ragt ein runder Kamin auf.']),()=>{
    const c=[-10.4,14.6],r=4.1,o=Array.from({length:8},(_,i)=>{const a=(i+.5)/8*6.2832;return [c[0]+r*Math.sin(a),c[1]+r*Math.cos(a)]}),R=o,W2=[],g=o.map((a,i)=>Q.F(...a,...o[(i+1)%8]))
    g.forEach((e,i)=>{const s=[c[0],c[1]],m=e.at(e.long/2),q=P(...s),out=[m[0]-q[0],m[1]-q[1]],v=[-out[0]*Math.sin(.3316)+out[1]*Math.cos(.3316),out[0]*Math.cos(.3316)+out[1]*Math.sin(.3316)];if(v[0]>-1&&v[1]<2.4){open(e,e.long/2,2.4,.7,1.1,{list:W2});open(e,e.long/2,5.8,.8,2.1,{list:W2,kind:'round'});open(e,e.long/2,10,.8,2,{list:W2,kind:'round'})}parapet(t,e,13.8,{high:1.1});merlons(t,e,14.9,{out:.6,w:.7,gap:.5});loose(OLD,ASHLAR,()=>{const [x,z]=e.at(0);k.cone(x,z,.85,.62,-1,4.6,4);k.cone(x,z,.6,.45,4.6,8.4,4)});t.belt(e,[[4.7,.2,.1],[9,.18,.08]])})
    wall(ring(R),14,{inner:[ring(inset([...R].reverse(),1).map(a=>a))],foot:-1.5,rag:.02,windows:W2});const [x,z]=P(-10.8,10);k.using({ink:WALL,kind:ASHLAR},()=>k.cone(x,z,1,1,11,18.6,14));loose(TRIM,PLAIN,()=>k.cone(x,z,1.15,1.2,18.3,18.7,14))
  })
}

function north({k,t,open,f,wall}){
  const {loose,block}=t
  k.using(story(['Northern front','Nordfront'],['The northern front follows the water with two rows of cross windows. A small turret hangs from its middle.','Die Nordfront folgt mit zwei Reihen von Kreuzfenstern dem Wasser. An ihrer Mitte hängt ein kleiner Erker.']),()=>{
    const g=f[1],L=g.long;for(const u of [3,7.4,14.6,19.4,23.6]){open(g,u,5.4,1.6,2.7,{cross:true});open(g,u,9.8,1.6,2.3,{cross:true});open(g,u,2,.7,.8)}for(const y of [4.4,8.9,9.3,13.2])t.belt(g,[[y,.2,.14]]);for(const u of [.4,L-.4,17,5.2])loose(OLD,ASHLAR,()=>{const [x,z]=g.at(u,.2);k.cone(x,z,.9,.62,-1,4.4,4);k.cone(x,z,.55,.5,4.4,12.8,4)})
    const [x,z]=g.at(10.8,.4);k.using({ink:WALL,kind:ASHLAR},()=>k.cone(x,z,1.35,1.35,6.4,14.4,14));loose(TRIM,PLAIN,()=>{for(let i=0;i<4;i++)k.cone(x,z,.3+i*.28,.55+i*.28,4.6+i*.45,5.05+i*.45,14);for(const y of [9.2,13.6])k.cone(x,z,1.42,1.46,y,y+.2,14);k.cone(x,z,1.5,1.5,14.2,14.5,14)});const h=side(x,z,1.35,Q.bear(0),.9);loose('#3b3a37',DARK,()=>block(h,.2,.7,10,11.6,.06))
    const [a,b]=P(-14.3,-14.7);k.using({ink:WALL,kind:ASHLAR},()=>k.cone(a,b,1.5,1.5,-1,14.8,16));loose(TRIM,PLAIN,()=>k.cone(a,b,1.6,1.7,14.4,14.8,16));for(const [u,v] of [[4,-12.8],[-5,-12]]){t.flue(u,v,1.6,1,10,17.6,{ink:WALL,kind:ASHLAR})}
  })
  // Rectangular tower with a canted corner over the lake.
  k.using(story(['Eastern corner tower','Östlicher Eckturm'],['Richly framed windows stand one above the other on the canted corner of this tower.','Auf der abgeschrägten Ecke dieses Turms stehen reich gerahmte Fenster übereinander.']),()=>{
    const R=[[11.6,-15.4],[15.4,-15.4],[18.2,-12.4],[18.2,-10],[17.2,-9],[11.6,-9]].reverse(),W2=[],g=R.map((a,i)=>Q.F(...a,...R[(i+1)%6])),c=g.find(e=>{const m=e.at(e.long/2),q=P(16.8,-13.9);return Math.hypot(m[0]-q[0],m[1]-q[1])<.4});open(c,c.long/2,5.6,1.5,2.5,{list:W2});open(c,c.long/2,9.9,1.6,2.6,{list:W2,cross:true,rich:true});open(c,c.long/2,14.4,1.6,2.5,{list:W2,cross:true,rich:true});loose('#3b3a37',DARK,()=>block(c,c.long/2-.15,c.long/2+.15,2,3.2,.56))
    wall(ring(R),19,{inner:[ring(inset([...R].reverse(),1))],foot:-1.5,rag:.02,windows:W2});k.using({ink:OLD,kind:ASHLAR},()=>{const a=inset([...R].reverse(),-.5).reverse();k.solid(ring(a),-1.5,3.9)});for(const e of g){parapet(t,e,18.4,{high:.7,out:.35});merlons(t,e,19.1,{out:.35,w:.75,gap:.55,h:.9});t.belt(e,[[3.9,.24,.3]])}
    loose(TRIM,PLAIN,()=>{for(const u of [.3,c.long-.3]){const [x,,z]=t.spot(c,u,.2,0);k.cone(x,z,.34,.3,16.6,19.4,6);k.cone(x,z,.42,.06,19.4,21.4,6)}})
  })
}

function lake({k,t,open,f}){
  const {loose,block}=t
  k.using(story(['Gallery over the lake','Galerie über dem See'],['The show front rises from the water on an open gallery of round arches. Tall windows of the salons opened onto its balcony.','Die Schauseite steigt über einer offenen Galerie aus Rundbogen aus dem Wasser. Hohe Fenster der Salons öffneten sich auf ihren Balkon.']),()=>{
    const g=f[4],e=Q.F(16.6,11.4,16.6,-9.2),n=6,s=(e.long-2)/n;for(const v of [7.3,3.2,.7,-1.8,-6.4]){open(g,12.4-v,10.1,1.5,2.7,{cross:true});open(g,12.4-v,5.1,1.7,3.5,{cross:true})}for(const v of [5,-.5,-6])open(g,12.4-v,.9,1.3,2.4)
    for(const [y,h,o] of [[8.9,.24,.18],[9.5,.2,.26],[13.3,.2,.16],[13.9,.3,.42]])t.belt(g,[[y,h,o]]);loose(TRIM,PLAIN,()=>{for(const v of [9.6,5.2,-3.9,-8.4]){const u=12.4-v;for(const y of [5,10])for(const q of [-.34,.34])block(g,u+q-.12,u+q+.12,y,y+3.2,.2);block(g,u-.5,u+.5,12.4,12.9,.24);block(g,u-.5,u+.5,8.1,8.5,.24);const [x,,z]=t.spot(g,u,.2,0);k.cone(x,z,.22,.16,11,12.2,6);k.cone(x,z,.2,.3,10.6,11,6)}for(let i=0;i<32;i++)block(g,.4+i*.66,.62+i*.66,13.6,13.9,.34)})
    // Six flat arches on round columns, the balcony with its balustrade.
    k.using({ink:OLD,kind:ASHLAR},()=>k.solid(Q.box(13.4,-9.4,17,11.6),-1.5,.55));k.using({ink:WALL,kind:ASHLAR},()=>k.solid(Q.box(13.4,-9.4,16.9,11.6),4,4.4));loose(TRIM,PLAIN,()=>{for(let i=0;i<=n;i++){const u=1+i*s,[x,,z]=t.spot(e,u,-.05,0);k.cone(x,z,.4,.36,.55,1,8);k.cone(x,z,.28,.25,1,2.5,8);k.cone(x,z,.27,.42,2.5,2.85,8)}for(let i=0;i<n;i++)for(let j=0;j<8;j++){const a=z=>[1+(i+z/8)*s,2.85+.85*Math.sin(z/8*Math.PI)**.6],[u,y]=a(j),[w,h]=a(j+1);block(e,u,w,Math.min(y,h),4,.12,-.35)}});t.belt(e,[[4.05,.3,.34]]);t.balustrade(e,.2,e.long-.2,4.4,{h:.95,step:.34,every:s,out:.1})
  })
}

function south({k,t,open,f,wall}){
  const {loose,block,spot}=t
  k.using(story(['Southern gable','Südgiebel'],['A gable with carved slopes stands above the lake. Beside it a balcony hangs on a row of brackets.','Über dem See steht ein Giebel mit gemeißelten Schrägen. Daneben hängt ein Balkon auf einer Reihe von Kragsteinen.']),()=>{
    const s=f[8],m=s.long/2,G=[];for(const [y,h] of [[2.6,1.5],[6.3,2.5],[10.6,2.6]])open(s,m,y,1.5,h,{cross:true,rich:y>10});for(const y of [5.2,9.6,14.6])t.belt(s,[[y,.22,.16]]);loose(OLD,ASHLAR,()=>{for(const u of [.35,s.long-.35]){const [x,z]=s.at(u,.1);k.cone(x,z,1,.7,-1,5,4);k.cone(x,z,.66,.5,5,9.8,4)}})
    open(s,m,15.6,1.2,2,{cross:true,list:G});const at=(u,o)=>s.at(u,o);wall([at(0,.02),at(s.long,.02),at(s.long,-.7),at(0,-.7)],(x,z)=>{const c=at(m,0);return 20.8-Math.hypot(x-c[0],z-c[1])/m*5.6},{foot:14.5,rag:0,step:.36,windows:G})
    loose(TRIM,PLAIN,()=>{for(const q of [-1,1]){k.beam(spot(s,m+q*(m+.2),0,15.2),spot(s,m,0,21),.5,.3);for(let i=0;i<7;i++){const e=(i+.4)/7,[x,y,z]=spot(s,m+q*(m+.25)*(1-e),0,15.4+5.8*e);k.cone(x,z,.16,.05,y,y+.5,5)}const [x,,z]=spot(s,m+q*(m-.1),.1,0);k.cone(x,z,.34,.3,13.6,16,6);k.cone(x,z,.34,.04,16,17.6,6)}});t.m.finial(...(q=>[q[0],20.8,q[1]])(s.at(m)),1.5)
    // Recessed wall: slits beside a rich window, the balcony and a dormer.
    const r=f[10],c=r.long/2-.2;open(r,c,6.2,1.4,2.4);open(r,c,10.2,1.5,2.7,{cross:true,rich:true});for(const u of [c-2.1,c+2.1])for(const y of [3,6.6,10.6])open(r,u,y,.45,1.2);for(const y of [5,9.4,14.2])t.belt(r,[[y,.2,.14]]);loose(TRIM,PLAIN,()=>{for(let i=0;i<7;i++){const u=c-1.5+i*.5;block(r,u-.12,u+.12,4.6,5.1,.9);block(r,u-.12,u+.12,4.1,4.6,.5)}block(r,c-1.8,c+1.8,5.1,5.35,1.1)});t.balustrade(r,c-1.75,c+1.75,5.35,{h:.9,step:.34,out:.95});const D=[];open(r,c,15.3,1.3,2,{list:D,cross:true});wall([r.at(c-1.4,.02),r.at(c+1.4,.02),r.at(c+1.4,-.6),r.at(c-1.4,-.6)],17.9,{foot:14.4,rag:0,step:3,windows:D});t.belt(r.part(c-1.5,c+1.5),[[17.8,.26,.2]])
  })
}

function shell({k,t,f,W,wall,p,ground}){
  // All outer walls in one body, broken along the top, with the windows of all fronts.
  wall(ring(OUT),[[...P(-14.7,-6.3),12.8],[...P(-14.7,-15),13.6],[...P(-2,-15.8),13.6],[...P(12.2,-16.4),13.8],[...P(13.6,-9),14.1],[...P(13.6,1),14.1],[...P(13.6,12),14.1],[...P(6.5,20),14.9],[...P(.8,20),14.9],[...P(1,15),14.8],[...P(-5,14.8),14.6],[...P(-14.2,8),13],[...P(-10.2,4.3),9],[...P(-10.2,-6.3),9]],{inner:[ring(inset(OUT,.95))],foot:-1.5,rag:.12,step:1.4,windows:W,seed:5})
  k.using({ink:WALL,kind:ASHLAR},()=>{const [x,z]=P(1.2,6.5);k.cone(x,z,2.6,2.6,.5,15.4,8)});for(const [a,b,c] of [[[-13.4,-9],[12,-9.6],11],[[-9,9],[-1.4,7.4],9],[[4,7],[12.6,6.4],8.5],[[-1,-9.4],[-1,-15],12],[[6,-9.6],[6,-15.6],11]])wall(ring(strip([a,b],.7)),c,{foot:-1,rag:1.6,step:1.6,seed:c})
  for(const [u,v,h] of [[8,0,15.5],[4,-4.6,13],[-5,-4,14],[-5,4,12],[8,-12.4,14.5],[-8.4,-12,13]]){const [x,z]=P(u,v);p.tree(x,z,{kind:'crown',h,ink:h>14?'#5a7340':'#4d6635'})}
  // Ivy and bushes on the walls, and the tree that climbs between the gable and the round tower.
  const bush=(x,y,z,r)=>{for(let i=0;i<6;i++){const a=i*2.4,q=i?r*.62:0,s=r*(.5+.12*(i%3)),h=y+((i*37)%10/10-.3)*r;t.loose(i%2?'#58713c':'#6a7f45',LEAVES,()=>{k.cone(x+Math.sin(a)*q,z+Math.cos(a)*q,s*.6,s,h-s*.6,h,6);k.cone(x+Math.sin(a)*q,z+Math.cos(a)*q,s,s*.25,h,h+s*.8,6)})}}
  for(const [i,u,y,r] of [[4,3,5.6,1.2],[4,19,5.8,1.4],[4,11.4,1.4,1.2],[7,3.4,3,1.2],[1,9,3.4,1.5],[1,24,2.6,1.7]]){const [x,,z]=t.spot(f[i],u,i===4?2.2:.3,0);bush(x,y,z,r)}{const [x,z]=P(8.1,18.3);for(const [y,r] of [[2,1.3],[4.6,1.6],[7.2,1.8],[9.8,1.7],[12,1.3],[13.8,.9]])bush(x,y,z,r)}
}

function tower({k,t}){
  const {loose,block}=t,w={style:'cross',edge:.2,sill:true}
  k.using(story(['Great round tower','Großer Rundturm'],['The great tower stands with a sloping foot in the water. Four windows with carved frames climb it, and battlements on brackets crown it. A slender stair turret with a stone dome leans against it.','Der große Turm steht mit schrägem Fuß im Wasser. Vier Fenster mit gemeißelten Rahmen steigen an ihm auf, Zinnen auf Kragsteinen krönen ihn. Ein schlankes Treppentürmchen mit steinerner Kuppel lehnt sich an.']),()=>{
    const [x,z]=t.tower(12.6,15.2,4.1,-1.5,23,{n:32,belts:[4],win:[[5.4,2.7],[10.2,2.9],[14.7,2.4],[18.9,2.2]].map(([y,h])=>[Q.bear(158),y,1.6,h,w]),eaves:false});k.using({ink:OLD,kind:ASHLAR},()=>k.cone(x,z,5.1,4.15,-1.5,4,32));t.m.crown(x,z,4.1,22,{out:.75,drop:1.4,n:26,breast:.9,high:1,merlon:.8,gap:.55,ink:WALL,thick:.4})
    const g=side(x,z,4.1,Q.bear(158),2.1);loose(TRIM,PLAIN,()=>{for(const q of [-1,1]){const u=1.05+q*1.3;block(g,u-.16,u+.16,9,14,.3);block(g,u-.26,u+.26,10.6,11,.42);const [a,,b]=t.spot(g,u,.2,0);k.cone(a,b,.24,.04,14,15.3,6)}block(g,-.1,2.2,13.2,14.4,.12);for(let i=0;i<4;i++)t.m.arch(g,.3+i*.5,13.7,13.7,.2,.08,.1,8,0,360);for(const y of [17.1,21.1]){for(const q of [-1,1])k.beam(t.spot(g,1.05+q*1.15,.22,y),t.spot(g,1.05,.22,y+.5),.26,.2);for(const q of [-1,1])block(g,1.05+q*1.1-.2,1.05+q*1.1+.2,y-.3,y+.05,.32)}});for(const y of [1.6,2.9])loose('#3b3a37',DARK,()=>block(side(x,z,4.8,Q.bear(120),1),.4,.6,y,y+.8,.1))
    // Pilasters of late Gothic tracery at the side of the gallery.
    const h=side(x,z,4.1,Q.bear(122),1);loose(TRIM,PLAIN,()=>{block(h,.3,.7,6,12,.24);block(h,.15,.85,8.6,9.2,.32);const [a,,b]=t.spot(h,.5,.12,0);k.cone(a,b,.26,.03,12,14,6)})
    const [a,b]=P(8.6,11.4);k.using({ink:WALL,kind:ASHLAR},()=>k.cone(a,b,1.5,1.5,0,24.6,12));loose(TRIM,PLAIN,()=>{for(let i=0;i<12;i++){const e=i/12*6.2832;k.cone(a+Math.sin(e)*1.52,b-Math.cos(e)*1.52,.13,.13,12,24.4,4)}k.cone(a,b,1.6,1.8,24.3,24.8,12);for(const [r,s,y,h] of [[1.7,1.5,24.8,25.6],[1.5,1.05,25.6,26.4],[1.05,.35,26.4,26.95],[.12,.3,26.95,27.5],[.3,.05,27.5,27.8]])k.cone(a,b,r,s,y,h,12)})
    // Bundles of round chimneys.
    for(const [u,v,y,n] of [[-4.6,12.6,19.4,2],[6.2,14,20,1]])for(let i=0;i<n;i++)for(let j=0;j<n;j++){const [c,d]=P(u+i*.95,v+j*.95);k.using({ink:WALL,kind:ASHLAR},()=>k.cone(c,d,n>1?.44:.75,n>1?.44:.75,12,y,8));loose(TRIM,PLAIN,()=>{k.cone(c,d,n>1?.55:.9,n>1?.55:.9,y-.4,y,8);k.cone(c,d,n>1?.55:.9,n>1?.55:.9,15,15.25,8)})}
  })
}

function gate({k,t}){
  const {loose,block}=t
  k.using(story(['Gatehouse','Torhaus'],['The square gatehouse carries a parapet with a clock and a steep slate roof with a lantern. It stands at the end of the bridge.','Das viereckige Torhaus trägt eine Brüstung mit Uhr und ein steiles Schieferdach mit Laterne. Es steht am Ende der Brücke.']),()=>{
    const a=-21.8,b=-6.2,c=-10,d=4.2,f=t.house(a,b,c,d,-1.5,16,{eaves:false,win:{w:[[1.3,[-1],2.7,4.8,{style:'pointed',edge:.35,sill:false,back:'dark'}],[8.2,[-1],1.7,3.4,{style:'cross',edge:.3}]],s:[[8.4,[-16],1.4,2.6,{style:'cross',edge:.22}],[3.4,[-16],.7,1.2,{style:'plain',edge:.15}]],n:[[8.4,[-16],1.4,2.6,{style:'cross',edge:.22}]]}}),w=f.w,m=w.long/2
    for(const n of ['w','s','n','e']){parapet(t,f[n],15,{high:1.1,out:.7,step:.8});merlons(t,f[n],16.1,{out:.7,w:1,gap:.75,h:.85})}loose(OLD,ASHLAR,()=>{for(const [u,v] of [[a,b],[a,d]]){const [x,z]=P(u,v);k.cone(x,z,1.2,.5,-1.5,7,4)}});k.using({ink:WALL,kind:ASHLAR},()=>k.solid([w.at(m-1.5,.75),w.at(m+1.5,.75),w.at(m+1.5,-.2),w.at(m-1.5,-.2)],13.6,18.6))
    loose(TRIM,PLAIN,()=>{t.m.arch(w,m,16.6,16.6,1,.2,.9,16,0,360);block(w,m-1.6,m+1.6,13.3,13.7,.95);k.polygon([t.spot(w,m-1.6,.78,18.6),t.spot(w,m+1.6,.78,18.6),t.spot(w,m,.78,19.8)]);for(const s of [-1,1])k.beam(t.spot(w,m+s*1.7,.6,18.6),t.spot(w,m,.6,19.9),.4,.24);block(w,m-1.5,m+1.5,7.6,8,.6);k.beam(t.spot(w,m,.84,16.6),t.spot(w,m,.84,17.4),.08,.06);k.beam(t.spot(w,m,.84,16.6),t.spot(w,m+.5,.84,16.8),.08,.06)});loose('#f2efe6',PLAIN,()=>k.polygon(Array.from({length:16},(_,i)=>t.spot(w,m+Math.cos(i/8*Math.PI)*.95,.78,16.6+Math.sin(i/8*Math.PI)*.95))));t.balustrade(w,m-1.4,m+1.4,8,{h:.8,step:.34,out:.45})
    t.roof(-20.4,-4.8,-11.4,2.8,16.2,23,{along:'u',ends:[3.2,3.2],over:0});const [x,z]=P(-15.9,-1);k.using({ink:'#4e555f',kind:SLATE},()=>{k.cone(x,z,1.5,1.35,22.4,23.6,8);k.cone(x,z,1.45,1.3,26,26.8,8);k.cone(x,z,1.3,.7,26.8,27.6,8);k.cone(x,z,.7,.12,27.6,28.2,8)});loose('#5b5650',PLAIN,()=>{for(let i=0;i<8;i++){const e=(i+.5)/8*6.2832;k.cone(x+Math.sin(e)*1.15,z-Math.cos(e)*1.15,.14,.12,23.6,26,5)}k.cone(x,z,1.4,1.5,25.8,26.05,8)});t.m.finial(x,28,z,2.2)
    // Stone bridge to the park.
    const B=(u,v)=>P(u,v);k.using({ink:OLD,kind:ASHLAR},()=>{k.solid([B(-36.5,-3),B(-21.6,-3),B(-21.6,1),B(-36.5,1)],.2,1.2);for(const u of [-26,-31])k.solid([B(u-.5,-2.9),B(u+.5,-2.9),B(u+.5,.9),B(u-.5,.9)],-1.6,.3);for(const v of [-3,.7])k.solid([B(-36.5,v),B(-22.6,v),B(-22.6,v+.3),B(-36.5,v+.3)],1.2,2)})
  })
}

export const castle=surveyed({
  id:'mothechandeniers',name:['Château de la Mothe-Chandeniers','Schloss La Mothe-Chandeniers'],place:['Les Trois-Moutiers, France','Les Trois-Moutiers, Frankreich'],spot:[.0322,47.0925],zero:40,survey:200,office:'fr',park:150,reach:230,woods:[60,.2],themes:[['5',['Gothic Revival','Neugotik']]],
  clear:clearOf(BARE),level:[[ring(inset(OUT,2)),1]],
  look:{loose:true,wall:['#e6dcc6',6],trim:'#d3c8b0',windows:{wide:.9,high:1.3,every:4,story:2.9},parts:[]},
  more,
  about:['The lake, park and trees come from the laser survey of the French mapping agency. The outline of the ruin follows its aerial picture, the heights come from laser and photographs. The fronts to the lake, the towers and the gatehouse are drawn by hand after photographs. The northern front, the north-western corner and the inner walls are partly estimated.','See, Park und Bäume stammen aus der Laservermessung des französischen Kartenamts. Der Umriss der Ruine folgt dem Luftbild, die Höhen stammen aus Laser und Fotografien. Die Fronten zum See, die Türme und das Torhaus sind von Hand nach Fotografien gezeichnet. Nordfront, Nordwestecke und innere Mauern sind teils geschätzt.'],
  stages:[[2026,['Today','Heute'],['The burned-out castle on its island, with trees growing in its rooms.','Das ausgebrannte Schloss auf seiner Insel, in dessen Räumen Bäume wachsen.']]],
  mini:{view:[[28,7,12],Q.bear(140),20,100],foot:-2},home:[[29,9,13],Q.bear(142),9,72],cover:[[30,11,13],Q.bear(138),5,60],
  sights:[[['Gallery over the lake','Galerie über dem See'],[P(14,0)[0],8,P(14,0)[1]],Q.bear(90),3,46],[['Great round tower','Großer Rundturm'],[P(12,15)[0],12,P(12,15)[1]],Q.bear(158),1,42],[['Southern gable and balcony','Südgiebel und Balkon'],[P(-1,15)[0],9,P(-1,15)[1]],Q.bear(184),4,29],[['Gatehouse and bridge','Torhaus und Brücke'],[P(-18,-1)[0],9,P(-18,-1)[1]],Q.bear(262),9,42],[['Trees in the ruin','Bäume in der Ruine'],[28,6,12],Q.bear(60),50,70]],
  story:[['The Bauçay family held a fortress here in the 13th century. In 1404 Marie de Bauçay married the lord of Champdenier, and the castle took the name of his house.','Im 13. Jahrhundert hielt die Familie Bauçay hier eine Festung. 1404 heiratete Marie de Bauçay den Herrn von Champdenier, und die Burg nahm den Namen seines Hauses an.'],
    ['Around 1870 Baron Edgard Lejeune and his wife Marie Ardouin had the ruined castle rebuilt in romantic Gothic style.','Um 1870 ließen Baron Edgard Lejeune und seine Frau Marie Ardouin das verfallene Schloss in romantischer Gotik neu aufbauen.'],
    ['On 13 March 1932 a fire destroyed it, soon after central heating had been put in. Trees grew in its rooms for 85 years. In 2017 thousands of people from about 115 countries joined to buy the ruin together and save it.','Am 13. März 1932 zerstörte es ein Brand, kurz nachdem eine Zentralheizung eingebaut worden war. 85 Jahre lang wuchsen Bäume in seinen Räumen. 2017 taten sich Tausende Menschen aus rund 115 Ländern zusammen, um die Ruine gemeinsam zu kaufen und zu retten.']],
  sources:[['La Mothe-Chandeniers: Notre histoire','https://mothe-chandeniers.com/notre-histoire']]
})
