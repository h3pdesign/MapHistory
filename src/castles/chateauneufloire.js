import {pave,surveyed} from './survey.js'
import {clearOf,round,turned} from './valois.js'
import {face} from './facade.js'
import {logis} from './logis.js'
import {ASHLAR,BRICK,CLOTH,frame,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. The zero lies 119 m above the sea, on the gravel before
// the stables; the gardens on both sides of the wing lie up to 5 m lower. Each building has a plan of its own: D the long wing with the
// rotunda (u to the south-south-east, v to the west), Q the pavilion before the rotunda, S the stables, O the orangery, C the clock pavilion.
const D=turned(0,0,166),{P,box,bear}=D,MID=[10.75,4.3],Q=turned(...P(...MID),121),S=turned(35,-82,123),O=turned(-37,-109,74),C=turned(131,-19,123)
const WALL='#ebe5d7',STONE='#efe8d6',SHADE='#c4bba6',PANE='#e9e8e2',WHITE='#eeece5',SLATES='#565b63',LEAD='#8d949b',BRICKS='#b58a74',DARK='#2f2e2d',BLUE='#8ea3b5',YELLOW='#dccb9d',ROUGH='#a89d88',HEDGE='#48633a',LAWN='#7d9a50',WATER=-11.4,DEEP=-3.7
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-18,-33],[-4,-36],[8,-4],[18,6],[4,24],[-12,18],[-20,-10]],[[27,-102.7],[68.1,-76],[44.7,-40],[3.6,-66.6]],[[-78.9,-106.4],[-5.8,-127.3],[-1.7,-112.9],[-74.8,-91.9]],[[128.4,-31.4],[143.4,-21.6],[133.1,-5.7],[118,-15.5]]]
const POND=[[-80,22],[-62,20],[-62,36],[-40,41],[20.4,55.4],[5,78],[-28,66.5],[-40,62],[-54,60],[-80,50]],CANAL=[[20.4,55.4],[27,68],[41,84],[52,101],[64,120],[34,120],[23,97],[12,81],[5,78]]
const LOW=S.ring([[31,8.6],[48,8],[66,10],[84.5,10],[84.5,28],[66,27.4],[50,26.6],[31,21.6]]),LOW2=S.ring([[93,9.6],[119,9.6],[119,17],[106,24.5],[93,26]])
const oval=(x,z,a,b,turn)=>round(0,0,1,20).map(([s,t])=>{const w=turn/57.3;return [x+s*a*Math.cos(w)-t*b*Math.sin(w),z+s*a*Math.sin(w)+t*b*Math.cos(w)]})
// Lawns within the gravel: the court of the stables, the garden of the orangery, and the two long lawns before the clock pavilion.
const LAWNS=[...[[1,13,5.6,4],[14,12.5,6,4],[26,12.5,4,3.6],[1,23,5,3.6]].map(([u,v,a,b])=>oval(...S.P(u,v),a,b,33)),
  [[-49,-104],[-36,-108],[-30,-93],[-38,-86],[-45,-84]],oval(-20,-91,8,6,10),[[-32,-72],[-27,-72],[-25,-50],[-29,-49]],[[-23,-71],[-14,-73],[-10,-54],[-15,-49],[-21,-50]],[[-14,-103],[-10,-104],[0,-53],[-5,-51]]]
const GRAVEL=[[[-50,-106],[0,-119],[4,-104],[12,-76],[10,-62],[24,-54],[9,-44],[-6,-41],[-37,-42]],S.box(-6.8,5.3,30,29),[[10,-3],[40,-5],[62,-22],[74,-21],[64,-9],[40,1],[24,5],[21,16],[34,28],[31,32],[12,20],[6,10]],[[68,-66],[92,-50],[138,-117],[146,-111],[98,-46],[118,-28],[113,-23],[60,-62]],[[92,-50],[103,-46],[131,-29],[122,-13],[117,-17],[122,-24],[88,-46]]]
const story=(name,text)=>({item:{name,text}}),spotAt=(u,y,v,p=P)=>{const [x,z]=p(u,v);return [x,y,z]}
const inks={wall:WALL,stone:STONE,shade:SHADE,pane:PANE,slate:SLATES,lead:LEAD,brick:BRICKS,dark:DARK}
const tall={hood:'none',rim:.16,rows:6,cols:4},small={hood:'none',rim:.16,rows:3,cols:2}
const chimney=(t,u,v,l,w,y0,y1)=>{t.flue(u,v,l,w,y0,y1);t.loose(STONE,PLAIN,()=>t.k.solid(t.D.box(u-l/2-.14,v-w/2-.14,u+l/2+.14,v+w/2+.14),y1-.3,y1-.08))}
const tools=(k,d)=>Object.assign(logis(k,d,inks),{k,D:d})

function more(k,ground,p,data){
  for(const r of GRAVEL)pave(data,r,(x,z)=>LAWNS.some(l=>within(l,x,z)))
  k.using({ink:WALL,kind:PLASTER},()=>{
    const t=tools(k,D),q=tools(k,Q)
    wing(k,t);rotunda(k,t);pavilion(k,q);stables(k,tools(k,S),ground);orangery(k,tools(k,O));clock(k,tools(k,C));gardens(k,t,ground,p);bridge(k,t)
    k.water(POND,WATER);k.water(CANAL,WATER)
  })
}

function wing(k,t){
  const A=-26.5,B=5,V=-5.1,W=9,E=8.5,{loose,block}=t
  k.using(story(['Long wing','Langer Flügel'],['The wing between the rotunda and the court is the town hall today. Broad strips of stone part its windows. Towards the park the ground lies five metres lower, and the cellar stands free.','Der Flügel zwischen Rotunde und Hof ist heute Rathaus. Breite Streifen aus Stein trennen seine Fenster. Zum Park hin liegt der Boden fünf Meter tiefer, dort steht das Kellergeschoss frei.']),()=>{
    const e=t.north(V,A,B),w=t.south(W,A,B),n=t.west(A,V,W),bays=Array.from({length:9},(_,i)=>1-i*3.36),op=[]
    for(const [i,c] of bays.entries()){op.push(...t.win(e,c,6.1,1.35,1.45,{...small,rows:3,cols:4}));op.push(...t.win(e,c,i===4?.75:1.15,1.45,i===4?3.65:3.25,{...tall,door:i===4}))
      if(c<1)op.push(...t.win(w,c,6.1,1.35,1.45,{...small,cols:4}),...t.win(w,c,1.15,1.45,3.25,tall),...t.win(w,c,-3.3,1.1,1.3,{...small,rows:2}))}
    for(const c of [-1.4,2.4,6.2])op.push(...t.win(n,c,6.1,1.2,1.4,small))
    k.solid(box(A,V,B,W),-6.5,E,{openings:op})
    for(const f of [e,w]){t.belt(f,[[4.75,.2,.08],[.55,.18,.1],[E-.5,.18,.08],[E-.22,.24,.24]]);loose(STONE,PLAIN,()=>{for(let i=0;i<=9;i++){const u=f.c(2.7-i*3.36);if(u>.4&&u<f.long-.2)block(f,Math.max(0,u-.5),Math.min(f.long,u+.5),0,E-.4,.2)}block(f,0,f.long,-.3,.55,.12)})}
    t.belt(n,[[4.75,.2,.08],[E-.22,.24,.24]])
    t.along(A,V,B,W,E,13.1,{e0:6.5,mid:1.9,over:.4})
    k.solid(box(-29,-3.5,A+.1,5.8),-6.5,8.6,{openings:[...t.win(t.west(-29,-3.5,5.8),1.1,.6,1.3,2.6,{...tall,door:true}),...t.win(t.west(-29,-3.5,5.8),1.1,5.4,1.3,1.6,small)]});loose(LEAD,PLAIN,()=>k.solid(box(-29.2,-3.7,A+.1,6),8.55,8.85))
    chimney(t,-6.2,-1.3,1.9,1.1,9.8,14.4);chimney(t,-18,-1.2,2.1,1.1,9.8,14)
    const roof=(f,c,y)=>t.dorm(f,c,y,{w:.75,h:.9,side:.16,foot:.12,deep:1.4,head:.12,top:'gable',crest:.35,ink:WHITE,kind:WOOD})
    roof(t.north(-3.3,A,B),-13.6,9.7);for(const c of [-18,-14,-10,-6,-2])roof(t.south(6.6,A,B),c,9.9)
  })
  loose(HEDGE,LEAVES,()=>{for(const [a,b] of [[-23,-14.6],[-11.2,.2]])for(let u=a;u<b;u+=1.4)k.solid(box(u,-7.1,Math.min(b,u+1.4),-5.6),-.2,1.15+Math.sin(u*3)*.12)})
}

/** The eight faces of the rotunda, by the side of the plan they look to. */
const facet=(phi,r=5.75)=>{const a=phi/57.29578,n=[Math.sin(a),-Math.cos(a)],d=[-Math.cos(a),-Math.sin(a)],h=r*Math.tan(Math.PI/8),c=[MID[0]+n[0]*r,MID[1]+n[1]*r];return D.F(c[0]-d[0]*h,c[1]-d[1]*h,c[0]+d[0]*h,c[1]+d[1]*h)}
function rotunda(k,t){
  const {loose,block}=t,[x,z]=P(...MID),R=5.75/Math.cos(Math.PI/8),oct=(r)=>round(x,z,r,8,bear(22.5)),E=14.3,op=[]
  k.using(story(['Rotunda','Rotunde'],['An eight-sided hall under a dome of slate: the entrance of the palace that Louis Phélypeaux de La Vrillière, a minister of Louis XIV, built in the 17th century. It is the one pavilion of his great house that still stands.','Eine achteckige Halle unter einer Schieferkuppel: der Eingang des Palasts, den Louis Phélypeaux de La Vrillière, Minister Ludwigs XIV., im 17. Jahrhundert bauen ließ. Nur dieser Pavillon des großen Hauses steht noch.']),()=>{
    for(const phi of [0,45,90,135,180,225,270,315]){const f=facet(phi),m=f.long/2,open=[45,90,135,180,225].includes(phi),shut=phi===45
      if(open){op.push(...t.win(f,m,.75,1.75,6.1,{round:true,rows:9,cols:4,hood:'none',rim:.28,sill:false,leaf:shut?WHITE:undefined}));if(shut)loose('#c9c7c0',PLAIN,()=>{for(let y=.95;y<6;y+=.24)block(f,m-.78,m+.78,y,y+.07,-.09,-.14);block(f,m-.03,m+.03,.8,6.7,-.08,-.14)})
        loose(STONE,PLAIN,()=>{t.m.arch(f,m,5.98,5.98,1.32,.2,.14,12);block(f,m-.24,m+.24,7,7.75,.24);block(f,m-.34,m+.34,7.6,7.8,.3);for(const s of [-1,1])block(f,m+s*1.28-.24,m+s*1.28+.24,5.75,5.98,.16)
          for(const [a,b] of [[-1.7,-1.05],[1.05,1.7]])t.slab(f,[[m+a,8.4],[m+b,8.4],[m+b,10.6],[m+a,10.6]],.05,-.02)})
        if(phi>45)op.push(...t.win(f,m,-3.4,1.2,1.1,{...small,rows:2}))}
      if(open||phi===270||phi===0)op.push(...t.win(f,m,12.05,1.45,1.5,{...small,cols:4}))
      for(const [u,s] of [[0,1],[f.long,-1]])loose(STONE,PLAIN,()=>{block(f,Math.min(u,u+s*.55),Math.max(u,u+s*.55),-.2,10.9,.1);block(f,Math.min(u,u+s*.4),Math.max(u,u+s*.4),11.7,E-.3,.08)})
      t.belt(f,[[-.35,.5,.2],[.45,.16,.14],[10.9,.18,.12],[11.1,.24,.24],[11.34,.24,.42],[11.75,.14,.12],[E-.3,.16,.18],[E-.14,.2,.36]])
      if(phi===90||phi===180){loose(STONE,PLAIN,()=>{t.slab(f,[[m-1.25,E],[m+1.25,E],[m,E+1.05]],.72,-1);for(const s of [-1,1])k.beam(t.spot(f,m+s*1.42,.3,E+.04),t.spot(f,m,.3,E+1.18),1.1,.16)})}
    }
    k.solid(oct(R),-6.5,E,{openings:op})
  })
  const list=[[6.3,14.35],[5.95,15.2],[5.35,16.2],[4.5,17.15],[3.4,18],[2.2,18.75],[1.35,19.2]].map(([r,y])=>[r/Math.cos(Math.PI/8),y])
  k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<list.length-1;i++){const [a,b]=[list[i],list[i+1]],A=oct(a[0]),B=oct(b[0]);for(let j=0;j<8;j++){const n=(j+1)%8;t.o.up([A[j][0],a[1],A[j][1]],[A[n][0],a[1],A[n][1]],[B[n][0],b[1],B[n][1]],[B[j][0],b[1],B[j][1]])}}k.polygon(oct(list[0][0]).map(([a,b])=>[a,list[0][1],b]));k.polygon(oct(list[0][0]).reverse().map(([a,b])=>[a,list[0][1],b]))})
  loose('#4c5159',PLAIN,()=>{for(let i=0;i<list.length-1;i++){const A=oct(list[i][0]),B=oct(list[i+1][0]);for(let j=0;j<8;j++)k.beam([A[j][0],list[i][1]+.03,A[j][1]],[B[j][0],list[i+1][1]+.03,B[j][1]],.2,.12)}})
  loose(LEAD,PLAIN,()=>{k.solid(oct(1.75),19.05,19.3);k.solid(oct(1.4),19.3,19.65);k.solid(oct(1.65),19.65,19.8);k.cone(x,z,1.5,.25,19.8,20.35,16);k.cone(x,z,.12,.03,20.3,20.9,6)})
  chimney(t,10.4,-.4,1.3,.85,15,20.9);chimney(t,14.1,7.4,1.3,.85,15,20.4)
}

function pavilion(k,q){
  const {loose,block}=q,A=9.9,B0=-12.4,B1=-2,M=-7.2,E=8.7,bx=Q.box,shut={shut:WHITE}
  k.using(story(['Entrance pavilion','Eingangspavillon'],['The Duke of Penthièvre bought the estate in 1783 and added entrance pavilions. A balcony of wrought iron hangs over the door towards the garden; the town hall is entered at the side.','Der Herzog von Penthièvre kaufte den Besitz 1783 und fügte Eingangspavillons hinzu. Über der Tür zum Garten hängt ein schmiedeeiserner Balkon; ins Rathaus geht es an der Seite.']),()=>{
    const f=q.east(A,B0,B1),g=q.north(B0,0,A),h=q.south(B1,0,A),b=q.east(A+.45,M-1.65,M+1.65),op=[],on=[]
    const slats=(f,c,y,w,h)=>loose(WHITE,WOOD,()=>{const u=f.c(c);block(f,u-w/2,u+w/2,y,y+h,-.06,-.14);loose('#c9c7c0',PLAIN,()=>{for(let i=y+.15;i<y+h-.1;i+=.22)block(f,u-w/2+.06,u+w/2-.06,i,i+.07,-.03,-.08);block(f,u-.03,u+.03,y,y+h,-.02,-.08)})})
    for(const s of [-3.45,3.45]){op.push(...q.win(f,M+s,1.6,1.4,3.2,{...tall,...shut}),...q.win(f,M+s,6.1,1.15,1.85,small));slats(f,M+s,6.1,1.15,1.85)}
    on.push(...q.win(b,M,.75,1.4,3.7,{...tall,door:true,rim:.24}),...q.win(b,M,5.65,1.4,3.2,{...tall,door:true,round:true,rim:.24}));slats(b,M,.75,1.4,3.7)
    loose(WHITE,WOOD,()=>{const u=b.c(M);for(const s of [-1,1])block(b,u+s*1.28-.3,u+s*1.28+.3,5.7,8.1,.1,.03)})
    // The side with the way in.
    for(const c of [8,2.6])op.push(...q.win(g,c,6.1,1.05,1.85,{...small,...(c<5?shut:{})}));op.push(...q.win(g,5.4,1.1,1.25,3.3,{...tall,door:'wood',rim:.28,leaf:WHITE}),...q.win(g,5.4,6.1,1.05,1.85,{...small,...shut}));op.push(...q.win(h,7.9,6.1,1,1.85,small));slats(h,7.9,6.1,1,1.85)
    loose(STONE,PLAIN,()=>{const u=g.c(5.4);for(const s of [-1,1])block(g,u+s*1.05-.16,u+s*1.05+.16,4,4.85,.34);block(g,u-1.5,u+1.5,4.85,5.12,.5)});loose('#39424a',PLAIN,()=>{const u=g.c(5.4);block(g,u-.5,u+.5,3.6,4.25,-.06,-.12);for(const s of [-.32,.32])block(g,u+s-.17,u+s+.17,2.05,3.3,-.06,-.12)})
    k.solid(bx(0,B0,A,B1),-.6,E,{openings:op});k.solid(bx(A-.3,M-1.65,A+.45,M+1.65),-.6,9.05,{openings:on})
    for(const [a,u,w] of [[f,0,f.long],[h,0,h.long],[g,0,g.c(5.4)-.9],[g,g.c(5.4)+.9,g.long]])q.belt(a,[[.05,1.25,.1],[1.3,.14,.16]],u,w);for(const a of [f,g,h])q.belt(a,[[5.35,.22,.14],[E-.42,.16,.1],[E-.24,.28,.32]]);q.belt(b,[[4.8,.2,.12]])
    for(const [a,l] of [[f,[0,f.long]],[g,[0,g.long]],[h,[0]],[b,[0,b.long]]])loose(STONE,PLAIN,()=>{for(const u of l){const s=u?-1:1;block(a,Math.min(u,u+s*.6),Math.max(u,u+s*.6),.9,E-.4,.05)}})
    // Pediment with its round arch over the balcony window.
    loose(STONE,PLAIN,()=>{const m=b.long/2;q.slab(b,[[-.2,9],[b.long+.2,9],[m,10.45]],.06,-.5);for(const s of [-1,1])k.beam(q.spot(b,m+s*2,.08,8.95),q.spot(b,m,.08,10.6),.55,.2);q.m.arch(b,m,8.15,8.15,.95,.2,.14,12);for(const s of [-1,1])block(b,m+s*1.36-.3,m+s*1.36+.3,8.7,8.92,.26)})
    q.gabled([Q.P(A+.4,M+1.75),Q.P(6,M+1.75),Q.P(6,M-1.75),Q.P(A+.4,M-1.75)],Q.P(A+.4,M),Q.P(6,M),9,10.55,{over:.15})
    q.along(-1.5,B0,A,B1,E,11.9,{e1:4.6,e0:.1,over:.35})
    // Balcony on two brackets.
    loose(STONE,PLAIN,()=>{const u=b.long/2;block(b,u-1.55,u+1.55,5.35,5.58,1);for(const s of [-1,1]){block(b,u+s*1.05-.17,u+s*1.05+.17,5,5.35,.8);block(b,u+s*1.05-.17,u+s*1.05+.17,4.5,5,.4)}})
    loose(DARK,IRON,()=>{const u=b.long/2,c=[[u-1.5,.05],[u-1.5,.95],[u+1.5,.95],[u+1.5,.05]];for(let i=0;i<3;i++){const [a,d]=[c[i],c[i+1]],n=i===1?14:4;for(const y of [5.65,5.85,6.48])k.beam(q.spot(b,...a,y),q.spot(b,...d,y),.06);for(let j=0;j<=n;j++){const e=j/n,r=[a[0]+(d[0]-a[0])*e,a[1]+(d[1]-a[1])*e];k.beam(q.spot(b,...r,5.6),q.spot(b,...r,6.5),.035);if(j<n&&i===1)k.beam(q.spot(b,...r,5.85),q.spot(b,r[0]+.21,r[1],6.48),.03)}}})
    // Benches, steps, a palm in its white box, the flag.
    k.using({ink:'#b5aa98',kind:ASHLAR},()=>{for(const s of [-3.45,3.45]){k.solid(bx(A+.25,M+s-1,A+.75,M+s+1),1.15,1.3);for(const e of [-.75,.6])k.solid(bx(A+.3,M+s+e,A+.7,M+s+e+.18),.4,1.16)}
      const [x,z]=Q.P(5.4,B0-.2);for(let i=0;i<3;i++)k.solid(round(x,z,3.4-i*.4,28),-.4,.82+i*.13)})
    const c=q.spot(g,g.c(2.2),.35,6);loose('#d8d8d6',IRON,()=>k.beam(c,q.spot(g,g.c(2.2)-.3,2,8.4),.06));for(const [i,ink] of ['#33519a','#ece9e2','#b23a40'].entries())loose(ink,CLOTH,()=>{const p=(a,y)=>q.spot(g,g.c(2.2)-.3+a*.05,2-a*.25,8.3-y-a*.35),a=i*.45,z=[p(a,0),p(a+.45,0),p(a+.45,1.3),p(a,1.3)];k.polygon(z);k.polygon([...z].reverse())})
    planter(k,q,...Q.P(2.3,B0-2.1),.95,'palm',1.1)
  })
}
function planter(k,t,x,z,y,kind,s=1,turn=30){
  const {loose}=t;loose(WHITE,WOOD,()=>{const f=frame(x,z,turn);k.box(f,1.05*s,1.05*s,y+.1,y+1.05*s);for(const a of [-1,1])for(const b of [-1,1]){const w=turn/57.3,u=a*.5*s,v=b*.5*s;k.box(frame(x+u*Math.cos(w)-v*Math.sin(w),z+u*Math.sin(w)+v*Math.cos(w),turn),.13,.13,y,y+1.22*s)}})
  const Y=y+1.05*s;if(kind==='palm'){loose('#7a6850',WOOD,()=>k.cone(x,z,.16,.13,Y,Y+1,7));loose('#6d8a4c',LEAVES,()=>{for(let i=0;i<14;i++){const a=i*2.4,l=1.1+(i%3)*.25,h=Y+1.3+(i%4)*.25;k.beam([x,Y+1,z],[x+Math.sin(a)*l*.6,h,z+Math.cos(a)*l*.6],.16,.05);k.beam([x+Math.sin(a)*l*.6,h,z+Math.cos(a)*l*.6],[x+Math.sin(a)*l*1.2,h-.45,z+Math.cos(a)*l*1.2],.13,.04)}})}
  else{loose('#6d5a48',WOOD,()=>k.cone(x,z,.08,.06,Y,Y+1,6));loose('#567a3c',LEAVES,()=>{k.cone(x,z,.35,.85,Y+.75,Y+1.25,9);k.cone(x,z,.85,.65,Y+1.25,Y+1.8,9);k.cone(x,z,.65,.1,Y+1.8,Y+2.15,9)})}
}

/** A roof broken in two: steep below, flat above. ridge: [u, v] of its two ends. */
function mansard(k,t,[u0,v0,u1,v1],y,yb,top,ins,[a,b]){
  const T=t.D,o=.3,A=T.box(u0-o,v0-o,u1+o,v1+o),B=T.box(u0+ins,v0+ins,u1-ins,v1-ins)
  k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<4;i++){const j=(i+1)%4;t.o.up([A[i][0],y,A[i][1]],[A[j][0],y,A[j][1]],[B[j][0],yb,B[j][1]],[B[i][0],yb,B[i][1]])}k.polygon([...A].reverse().map(([x,z])=>[x,y,z]));k.polygon(A.map(([x,z])=>[x,y,z]))})
  t.loose(LEAD,PLAIN,()=>{for(let i=0;i<4;i++){const j=(i+1)%4;k.beam([B[i][0],yb,B[i][1]],[B[j][0],yb,B[j][1]],.26,.16)}})
  t.hip([T.P(u1-ins,v1-ins),T.P(u0+ins,v1-ins),T.P(u0+ins,v0+ins),T.P(u1-ins,v0+ins)],T.P(...b),T.P(...a),yb,top,{over:.1})
}
const segment=list=>list.map(([p,y,kind,...r])=>[p,y,kind==='rect'?'segment':kind,...r])
const brickDorm=(t,f,c,y)=>t.dorm(f,c,y,{w:1.3,h:1.55,side:.3,foot:.12,deep:1.3,head:.12,top:'arc',crest:.42,ink:BRICKS,kind:BRICK})

function stables(k,t,ground){
  const U=-15,X=29.5,N=-11,V=5.3,E=6,{loose,block}=t,T=S,blue=logis(k,S,{...inks,pane:BLUE})
  k.using(story(['Stables','Marstall'],['Horses stood here behind tall windows; brick dormers light the loft. The museum of shipping on the Loire has its home in the building today.','Hier standen Pferde hinter hohen Fenstern; Gauben aus Ziegeln erhellen den Dachboden. Heute zeigt darin ein Museum die Geschichte der Schifffahrt auf der Loire.']),()=>{
    const f=t.south(V,U,X),b=t.north(N,U,X),e=t.east(X,N,V),w=t.west(U,N,V),op=[],step=35.5/11,frameOf=(f,u,y,w,h)=>{for(const q of [-1,1])t.teeth(f,u+q*w/2,q,y-.15,y+h+.3,{w:.5,h:.42,ink:YELLOW});loose(YELLOW,PLAIN,()=>{t.slab(f,[[u-w/2-.1,y+h],[u+w/2+.1,y+h],[u+w/2+.25,y+h+.42],[u-w/2-.25,y+h+.42]],.035,-.01);block(f,u-w/2-.2,u+w/2+.2,y-.2,y,.1)})}
    for(let i=0;i<11;i++){const c=-4.8+i*step,u=f.c(c)
      if(i===5){op.push([f.at(u),0,'round',2.3,4.5,.4,'door']);loose(BLUE,WOOD,()=>{for(const s of [-1,1]){block(f,u+s*.57-.54,u+s*.57+.54,.05,3.3,-.16,-.26);for(let j=0;j<4;j++)loose('#7f94a6',PLAIN,()=>block(f,u+s*(.2+j*.25)-.015,u+s*(.2+j*.25)+.015,.1,3.25,-.14,-.2))}block(f,u-1.15,u+1.15,3.3,3.45,-.1,-.26);t.slab(f,[[u-1.13,3.45],[u+1.13,3.45],...t.arcs(u,3.45,2.26,1.03,12)],-.2,-.3);t.m.arch(f,u,3.92,3.92,.5,.1,-.12,16,0,360);for(const s of [0,1])k.beam(t.spot(f,u-(s?0:.5),-.18,3.92-(s?.5:0)),t.spot(f,u+(s?0:.5),-.18,3.92+(s?.5:0)),.07)});loose(DARK,PLAIN,()=>t.slab(f,Array.from({length:14},(_,j)=>[u+Math.cos(j/14*6.283)*.5,3.92+Math.sin(j/14*6.283)*.5]),-.17,-.22))
        for(const q of [-1,1])t.teeth(f,u+q*1.15,q,0,3.4,{w:.55,h:.42,ink:YELLOW});loose(YELLOW,PLAIN,()=>t.m.arch(f,u,3.4,3.4,1.15,.42,.05,12))}
      else if(i===10){op.push(...segment(blue.win(f,c,2.9,1.5,2.05,{...small,cols:4,rows:4,sill:false})),[f.at(u),.05,'rect',1.5,2.75,.3,'door']);loose(BLUE,WOOD,()=>{for(const s of [-1,1])block(f,u+s*.375-.35,u+s*.375+.35,.1,2.75,-.12,-.22)});frameOf(f,u,.25,1.5,4.7)}
      else{op.push(...segment(blue.win(f,c,1.45,1.45,3.4,{...tall,rows:6,rim:.1,sill:false})));frameOf(f,u,1.45,1.45,3.4)}
      brickDorm(blue,t.south(V+.26,U,X),c,6.15)}
    for(let i=0;i<14;i++){const c=U+1.7+i*3.16;if(i%2)op.push(...segment(blue.win(b,c,1.6,1.3,2.8,{...tall,rim:.12})));brickDorm(blue,t.north(N-.26,U,X),c,6.15)}
    for(const f of [e,w])for(const c of [-7,-2.8,1.4])op.push(...segment(blue.win(f,c,1.5,1.35,3.1,{...tall,rim:.12})))
    k.solid(T.box(U,N,X,V),-1,E,{openings:op});for(const a of [f,b,e,w]){t.belt(a,[[E-.4,.14,.1],[E-.25,.28,.3]],0,a.long,YELLOW);loose('#cfc4aa',PLAIN,()=>{for(const [u,w] of a===f?[[0,f.c(-4.8+5*step)-1.4],[f.c(-4.8+5*step)+1.4,f.c(-4.8+10*step)-.8],[f.c(-4.8+10*step)+.8,f.long]]:[[0,a.long]])block(a,u,w,-.3,.6,.07)});for(const [u,s] of [[0,1],[a.long,-1]])t.teeth(a,u,s,.6,E-.4,{w:.75,h:.42,ink:YELLOW})}
    mansard(k,t,[U,N,X,V],E,9.25,12.45,.75,[[-8,-2.8],[22,-2.8]])
    for(const [u,v] of [[-7.5,1.2],[-1,1.2],[12.4,1.2],[25,.3],[-6.7,-7.8],[8.8,-7.8]])t.flue(u,v,u<-7?1.7:1,.8,9.5,14)
    // The wing along the court.
    const W0=-16,W1=-6.8,Y1=27.5,g=t.east(W1,5,Y1),h=t.west(W0,5,Y1),s=t.south(Y1,W0,W1),o2=[]
    for(let i=0;i<6;i++){const c=8+i*3.4;for(const a of [g,h]){o2.push(...segment(blue.win(a,c,a===g&&i===3?.2:1.4,1.4,a===g&&i===3?4.6:3.4,{...tall,rows:6,rim:.1,sill:false})));frameOf(a,a.c(c),a===g&&i===3?.2:1.4,1.4,a===g&&i===3?4.6:3.4)}}
    for(const c of [-13.6,-9.2])o2.push(...segment(blue.win(s,c,1.4,1.4,3.4,{...tall,rows:6,rim:.1})))
    k.solid(T.box(W0,V-.2,W1,Y1),-1,6.3,{openings:o2});for(const a of [g,h,s]){t.belt(a,[[5.9,.14,.1],[6.05,.28,.28]],0,a.long,YELLOW);loose('#cfc4aa',PLAIN,()=>block(a,0,a.long,-.3,.6,.07))}t.across(W0,3,W1,Y1,6.3,10.3,{e1:4,over:.35})
  })
  for(const [u,v] of [[3,8.5],[9,8.5],[15.5,8.5],[26,8.8],[9.5,16.5],[-3.5,8.5]]){const [x,z]=T.P(u,v);planter(k,t,x,z,ground(x,z),'tree',u===9.5?1.35:.9,33)}
}

function orangery(k,t){
  const {loose,block}=t,E=9.7,L=-39,R=33.5,N=-7.5,vf=u=>1.3+(u-L)/(R-L)*1.3,y=1.5
  k.using(story(['Orangery','Orangerie'],['The Duke of Penthièvre had the orangery built. Behind its row of tall windows the orange trees passed the winter in their white boxes.','Der Herzog von Penthièvre ließ die Orangerie bauen. Hinter der Reihe hoher Fenster überwinterten die Orangenbäume in ihren weißen Kübeln.']),()=>{
    const f=O.F(L,1.3,R,2.6),b=t.north(N,L,R),e=t.east(R,N,2.6),op=[],m=u=>u-L,step=3.85,bays=[]
    const rustic=(u,h=2.1)=>loose(STONE,PLAIN,()=>{for(let i=0;i<14;i++){const Y=y+.35+i*.56;for(const s of [-1,1])block(f,Math.min(u+s*1.05,u+s*h),Math.max(u+s*1.05,u+s*h),Y,Y+.46,.16);if(Y>y+5.1)block(f,u-1.1,u+1.1,Y,Y+.46,.16)}})
    for(let i=0;i<11;i++){const u=m(4.15+(i-5)*step),arch=i===0||i===10,door=i===5
      if(arch||door){op.push(...t.win(f,u,door?y+.1:y+1.1,1.75,door?4.7:3.9,{round:true,hood:'none',rim:.2,rows:7,cols:4,door,sill:!door}));rustic(u);loose(STONE,PLAIN,()=>block(f,u-.22,u+.22,y+4.8,y+5.4,.16))}
      else bays.push(u)}
    bays.push(m(30));for(let i=0;i<5;i++)bays.push(m(-18.8-i*step));
    for(const u of bays){op.push(...t.win(f,u,y+1.15,1.35,3.6,tall));loose(SHADE,PLAIN,()=>block(f,u-.72,u+.72,y+5.45,y+6.75,.03));loose(STONE,PLAIN,()=>{for(const [a,b,c,d] of [[-.82,.82,5.35,5.47],[-.82,.82,6.73,6.85],[-.82,-.7,5.35,6.85],[.7,.82,5.35,6.85]])block(f,u+a,u+b,y+c,y+d,.07)})}
    for(let i=0;i<9;i++)op.push(...t.win(b,-34+i*8,5,1.2,1.6,small));op.push(...t.win(e,-2.4,3,1.2,2,small))
    k.solid([O.P(L,N),O.P(R,N),O.P(R,2.6),O.P(L,1.3)],-.5,E,{openings:op});for(const a of [f,b,e])t.belt(a,[[y+.35,.16,.1],[E-1.4,.16,.1],[E-.5,.2,.14],[E-.3,.32,.36]])
    t.hip([O.P(R,2.6),O.P(L,1.3),O.P(L,N),O.P(R,N)],O.P(R,-2.5),O.P(L,-2.8),E,12.5,{over:.3,gables:[1,1]});for(const [q,a] of [[e,e.c(-2.5)],[t.west(L,N,1.3),4.7]])t.end(q,E,12.4,.4,a)
  })
}

const moved=(f,o)=>f.part(0,f.long,o)
function clock(k,t){
  const {loose,block}=t,H=5.8,[a,b,c,d]=[-6.7,-6.7,7,8.2],WARM='#d3c2a2',M=.75
  k.using({ink:WARM,kind:PLASTER,...story(['Clock pavilion','Uhrenpavillon'],['The Pavillon de l’Horloge closes the forecourt. Its gate opens in rough stone under a pediment.','Der Pavillon de l’Horloge schließt den Vorhof ab. Sein Tor öffnet sich in grobem Stein unter einem Giebel.'])},()=>{
    const f=t.west(a,b,d),g=t.east(c,b,d),n=t.north(b,a,c),s=t.south(d,a,c),op=[]
    for(const q of [f,g]){op.push([q.at(q.c(M)),0,'round',2.9,5,1.6,'dark']);for(const v of [-4.6,6.1])op.push(...t.win(q,v,1.1,1.25,3.1,{...tall,rim:.2}))
      const u=q.c(M);loose('#c6b491',PLAIN,()=>{for(let i=0;i<9;i++)for(const s of [-1,1])block(q,Math.min(u+s*1.5,u+s*2.75),Math.max(u+s*1.5,u+s*2.75),.1+i*.62,.63+i*.62,.12);t.m.arch(q,u,3.55,3.55,1.47,.45,.14,14)});loose('#dccdb0',PLAIN,()=>{block(q,u-3,u+3,H-.1,H+.15,.4);t.slab(q,[[u-2.9,H+.15],[u+2.9,H+.15],[u,H+1.7]],.2,-1.2);for(const s of [-1,1])k.beam(t.spot(q,u+s*3.05,.05,H+.2),t.spot(q,u,.05,H+1.85),.8,.2)})
      for(const v of [-4.6,6.1])t.dorm(moved(q,.26),q.c(v),H+.15,{w:1,h:1.35,side:.22,foot:.1,deep:1.3,head:.12,top:'arc',crest:.3,ink:'#d8caae'})}
    for(const q of [n,s])for(const u of [-4.6,-1.5,1.6,4.8]){op.push(...t.win(q,u,1.1,1.2,3.1,{...tall,rim:.2}));t.dorm(moved(q,.26),q.c(u),H+.15,{w:1,h:1.35,side:.22,foot:.1,deep:1.3,head:.12,top:'arc',crest:.3,ink:'#d8caae'})}
    k.solid(C.box(a,b,c,d),-3,H,{openings:op});for(const q of [f,g,n,s]){for(const [u,w] of q===f||q===g?[[0,q.c(M)-2.8],[q.c(M)+2.8,q.long]]:[[0,q.long]])t.belt(q,[[.7,.16,.1]],u,w,'#dccdb0');t.belt(q,[[H-.5,.16,.1],[H-.28,.28,.3]],0,q.long,'#dccdb0');for(const [u,e] of [[0,1],[q.long,-1]])t.teeth(q,u,e,.1,H-.5,{w:.8,h:.5,out:.05,ink:'#dccdb0'})}
    mansard(k,t,[a,b,c,d],H,9.1,12.4,.8,[[-2,.8],[2.6,.8]]);for(const v of [-2.8,4.6])t.flue(-3.4,v,1,.95,9.4,14.4)
  })
}

const wall=(k,pts,y0,y1,e=.6)=>{for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]],Y=q=>Array.isArray(y1)?y1[q]:y1,l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Array.isArray(y1)?Math.ceil(l/4):1,at=s=>[a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s];for(let j=0;j<n;j++){const p=at(j/n),q=at((j+1)/n),y=Y(i)+(Y(i+1)-Y(i))*((j+.5)/n||0),d=[(b[0]-a[0])/l*e/2,(b[1]-a[1])/l*e/2];k.solid([[p[0]-d[0]+d[1],p[1]-d[1]-d[0]],[q[0]+d[0]+d[1],q[1]+d[1]-d[0]],[q[0]+d[0]-d[1],q[1]+d[1]+d[0]],[p[0]-d[0]-d[1],p[1]-d[1]+d[0]]],y0,y)}}}
function gardens(k,t,ground,p){
  const {loose}=t,close=r=>[...r,r[0]],flat=(ring,ink,h=.07,kind=CLOTH)=>loose(ink,kind,()=>k.lid(ring,Math.max(...ring.map(([x,z])=>ground(x,z)))+h))
  k.using(story(['Gardens in the old moat','Gärten im alten Burggraben'],['The dry moats of the castle became gardens. Lawns lie between their walls, nearly four metres below the forecourt.','Aus den trockenen Gräben des Schlosses wurden Gärten. Zwischen ihren Mauern liegt Rasen, fast vier Meter unter dem Vorhof.']),()=>{
    k.using({ink:ROUGH,kind:RUBBLE},()=>{wall(k,close(LOW),DEEP-.6,.55,.6);wall(k,close(LOW2),DEEP-.6,.5,.6)});loose('#c9bfab',PLAIN,()=>{wall(k,close(LOW),.5,.68,.8);wall(k,close(LOW2),.45,.63,.8)})
    const bed=(u,v,r)=>{const [x,z]=S.P(u,v);loose('#cdbb9c',CLOTH,()=>k.lid(oval(x,z,r,r,0),DEEP+.05));loose('#6b8a48',LEAVES,()=>k.cone(x,z,r*.62,r*.55,DEEP,DEEP+.35,18));loose('#b4576a',LEAVES,()=>{for(let i=0;i<12;i++)k.cone(x+Math.sin(i*.52)*r*.42,z+Math.cos(i*.52)*r*.42,.3,.12,DEEP+.3,DEEP+.75,6)})}
    loose('#cdbb9c',CLOTH,()=>{for(const [a,b,c,d] of [[32,17,83.5,18.4],[56.8,11,58.2,26],[94,16,112,17.3]])k.lid(S.box(a,b,c,d),DEEP+.04)});bed(57.5,17.7,4.2);bed(103,16.6,3.2)
    // Clipped hedge at the foot of the walls.
    loose(HEDGE,LEAVES,()=>{for(const [a,b,c,d] of [[33,9.8,48,10.8],[50,11,83,12],[51,24.6,83,25.6]])k.solid(S.box(a,b,c,d),DEEP-.1,DEEP+1.1)})
  })
  // Trees clipped to a tall wall west of the orangery garden.
  loose('#456037',LEAVES,()=>{for(let i=0;i<19;i++){const e=i/18,x=-54.5+e*15.5,z=-99+e*55,f=frame(x,z,74),y=ground(x,z);k.box(f,3.6,3.2,y+1.8,y+9.4+(i*7%4)*.2)}});loose('#6a5a48',WOOD,()=>{for(let i=0;i<19;i++){const e=i/18,x=-54.5+e*15.5,z=-99+e*55,y=ground(x,z);k.cone(x,z,.2,.17,y-.2,y+2,6)}})
  // The garden before the orangery: beds, boxes along the hedge, palms.
  for(let i=0;i<9;i++){const e=i/8,x=-46+e*12,z=-95+e*42;planter(k,t,x,z,ground(x,z),'tree',.9,16)}
  for(const [x,z] of [[-30,-99],[-15,-103.5],[-20,-91],[-38,-90]]){const y=ground(x,z);loose('#8f7d62',CLOTH,()=>k.lid(oval(x,z,2.6,1.7,-16),y+.12));loose('#5f7d45',LEAVES,()=>{for(let i=0;i<9;i++)k.cone(x+Math.sin(i*2.4)*1.7,z+Math.cos(i*2.4)*1.1,.45,.1,y,y+.7+(i%3)*.3,6)});loose('#b8505c',LEAVES,()=>{for(let i=0;i<8;i++)k.cone(x+Math.sin(i*.785)*2.1,z+Math.cos(i*.785)*1.35,.25,.08,y+.1,y+.4,5)})}
  for(const [x,z] of [[-7,-108],[4,-98],[-23,-104],[-33,-101.5]])planter(k,t,x,z,ground(x,z),'palm',1.2,16)
  for(const [x,z] of [[-26,-86],[-12,-86],[-28,-60],[-18,-61]]){const y=ground(x,z);loose('#9c9484',PLAIN,()=>{k.cone(x,z,.4,.32,y-.1,y+.5,8);k.cone(x,z,.18,.55,y+.5,y+1.1,12);k.cone(x,z,.62,.6,y+1.1,y+1.2,12)})}
  // The two long lawns with their hedges and round beds, by the aerial picture.
  const e=(u,v)=>S.P(u,v);loose(HEDGE,LEAVES,()=>{for(const [u,v0,v1] of [[59.5,-70,-8],[100.5,-66,-8]])for(let v=v0;v<v1;v+=6){const [x,z]=e(u,v+3),y=ground(x,z);k.box(frame(x,z,33),6.1,1.1,y-.2,y+1.3)}})
  for(const [u,v] of [[69.5,-36],[91,-30]]){const [x,z]=e(u,v),y=ground(x,z);loose('#cdbb9c',CLOTH,()=>k.lid(oval(x,z,5,3.6,123),y+.07));loose('#6b8a48',LEAVES,()=>k.cone(x,z,2.4,2.1,y-.1,y+.35,20));loose('#b8505c',LEAVES,()=>{for(let i=0;i<10;i++)k.cone(x+Math.sin(i*.628)*1.6,z+Math.cos(i*.628)*1.6,.3,.1,y+.3,y+.7,5)});loose('#9c9484',PLAIN,()=>{k.box(frame(x,z,33),1,1,y+.3,y+1.6);k.cone(x,z,.25,.6,y+1.6,y+2.5,10);k.cone(x,z,.4,.1,y+2.5,y+3.6,8)})}
  // Terrace walls: beside the rotunda and above the long pond.
  k.using({ink:ROUGH,kind:RUBBLE},()=>{wall(k,[[-2,17.6],[7,20.5],[13,23.5],[22,27.5]],-6,1.25,.6);wall(k,[[-62,20],[-62,36],[-40,40.8],[20.4,55.2]],-13.5,-4.85,1.6)});loose('#c9bfab',PLAIN,()=>{wall(k,[[-2,17.6],[7,20.5],[13,23.5],[22,27.5]],1.2,1.4,.8);wall(k,[[-62,20],[-62,36],[-40,40.8],[20.4,55.2]],-4.9,-4.7,1.8)})
  k.using({ink:'#8d8a6c',kind:RUBBLE},()=>{wall(k,[[5,78],[-28,66.5],[-40,62],[-54,60]],-13.5,-10.4,.7);wall(k,[[21.5,57],[27.6,67.4],[41.6,83.4],[52.6,100.4],[64,119]],-13.5,-8.6,.7);wall(k,[[5.5,79],[12,81.6],[22.6,97.6],[33.5,119]],-13.5,-10.6,.7)})
}

const SHRUBS=[[-56,37,1.2],[-50,38.6,1.6],[-43,39.2,1.1],[-34,41.3,1.5],[-26,43.2,1.2],[-17,45.4,1.7],[-9,47.4,1.1],[1,50,1.5],[9,51.9,1.2],[16,52.6,1.8],[24.5,58.5,1.8],[30.5,66.5,2.2],[36,74,1.7],[1,17.4,1.2],[10,20.6,1.1],[17,24,1.4]]
function bridge(k,t){
  for(const [x,z,r] of SHRUBS){const y=z>30?z>56?-8.9:-5:.4;t.loose('#56753f',LEAVES,()=>{k.cone(x,z,r*.7,r,y-.6,y+r*.5,9);k.cone(x,z,r,r*.6,y+r*.5,y+r*1.05,9);k.cone(x,z,r*.6,.1,y+r*1.05,y+r*1.35,9)})}
  const {loose}=t,A=[21.2,55.6],B=[4.4,79.4],l=Math.hypot(B[0]-A[0],B[1]-A[1]),d=[(B[0]-A[0])/l,(B[1]-A[1])/l],T=(s,o)=>[A[0]+d[0]*s-d[1]*o,A[1]+d[1]*s+d[0]*o],turn=Math.atan2(d[1],d[0])*57.29578,HALF=2.5
  const holes=[[3.4,2.1],[9.4,2.4],[15.8,2.6],[23,3.4]],deck=s=>s<20?-7.75:-7.75-(s-20)*.27
  k.using(story(['Bridge over the long pond','Brücke über den langen Teich'],['Four round arches of pale stone cross the old water garden. From the bridge, steps climb to the terrace below the rotunda.','Vier runde Bögen aus hellem Stein überspannen den alten Wassergarten. Von der Brücke führen Stufen zur Terrasse unter der Rotunde.']),()=>{
    k.using({ink:'#cdbd97',kind:ASHLAR},()=>{for(const o of [-HALF,HALF]){const [x,z]=T(l/2,o);k.plate(frame(x,z,turn+90),[[-l/2,-14],...holes.flatMap(([c,r])=>[[c-l/2-r,-14],...Array.from({length:15},(_,i)=>{const w=Math.PI-i/14*Math.PI;return [c-l/2+Math.cos(w)*r,WATER-.1+Math.sin(w)*r]}),[c-l/2+r,-14]]),[l/2,-14],[l/2,deck(l)+.95],[20-l/2,deck(20)+.95],[-l/2,deck(0)+.95]],[],.5)}
      let s=0;for(const [c,r] of [...holes,[l+1,1]]){k.solid([T(s,-HALF),T(c-r,-HALF),T(c-r,HALF),T(s,HALF)],-14,WATER+.4);s=c+r}})
    k.using({ink:'#b9ad94',kind:PAVING},()=>{for(let i=0;i<18;i++){const a=i*l/18,b=(i+1)*l/18;k.solid([T(a,-HALF),T(b,-HALF),T(b,HALF),T(a,HALF)],deck(a)-.35,deck((a+b)/2))}})
    // The hollow of each arch.
    k.using({ink:'#a89a7c',kind:ASHLAR},()=>{for(const [c,r] of holes)for(let i=0;i<14;i++){const p=j=>{const w=Math.PI-j/14*Math.PI,[x,z]=[c+Math.cos(w)*r,WATER-.1+Math.sin(w)*r];return o=>{const [a,b]=T(x,o);return [a,z,b]}},a=p(i),b=p(i+1),q=[a(-HALF),b(-HALF),b(HALF),a(HALF)];k.polygon(q);k.polygon([...q].reverse())}})
    loose('#c9bfab',PLAIN,()=>{for(const o of [-HALF,HALF])for(const [a,b] of [[-.3,20],[20,l+.3]]){const p=T(a,o),q=T(b,o);k.beam([p[0],deck(a)+1,p[1]],[q[0],deck(b)+1,q[1]],.75,.2)}
      for(const o of [-1,1])for(const [c,r] of holes)for(let i=0;i<14;i++){const p=j=>{const w=j/14*Math.PI,[x,z]=T(c+Math.cos(w)*(r+.14),o*(HALF+.27));return [x,WATER-.1+Math.sin(w)*(r+.14),z]};k.beam(p(i),p(i+1),.12,.28)}})
    // Steps up to the terrace.
    k.using({ink:'#b9ad94',kind:ASHLAR},()=>{for(let i=0;i<16;i++)k.solid([T(-i*.42-.42,-HALF-.6),T(-i*.42,-HALF-.6),T(-i*.42,HALF+.6),T(-i*.42-.42,HALF+.6)],-9,-7.7+i*.17)})
  })
}

const eye=spotAt
export const castle=surveyed({
  id:'chateauneufloire',name:['Château de Châteauneuf-sur-Loire','Schloss Châteauneuf-sur-Loire'],place:['Châteauneuf-sur-Loire, France','Châteauneuf-sur-Loire, Frankreich'],spot:[2.2167,47.864],zero:119,survey:200,office:'fr',park:170,reach:240,woods:[70,.25],themes:[['5',['Baroque','Barock']]],
  clear:(x,z)=>Math.hypot(x,z)>195||clearOf([...BARE,POND,CANAL,LOW,LOW2,...GRAVEL,[[-58,-102],[-49,-104],[-34,-43],[-42,-40]],[[20,54],[24,50],[8,82],[2,78]]])(x,z),
  level:[[POND,-13],[CANAL,-13],[LOW,DEEP],[LOW2,DEEP]],
  look:{loose:true,wall:['#d9d0bd',6],trim:'#e4dcc9',windows:{wide:.95,high:1.4,every:8,story:3.2},parts:[]},
  more,
  about:['The ground, the outlines and the heights of rotunda, wing, stables, orangery and clock pavilion come from the laser survey of the French mapping agency. The fronts towards garden and court, the rotunda from the south and the bridge are drawn by hand after photographs, to about half a metre. Estimated are the west front of the long wing and the backs of stables, orangery and clock pavilion, of which no photograph was at hand. The planting is simplified.','Gelände, Umrisse und Höhen von Rotunde, Flügel, Marstall, Orangerie und Uhrenpavillon stammen aus der Laservermessung des französischen Kartenamts. Die Fronten zu Garten und Hof, die Rotunde von Süden und die Brücke sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Geschätzt sind die Westfront des langen Flügels und die Rückseiten von Marstall, Orangerie und Uhrenpavillon, von denen keine Fotografie vorlag. Die Bepflanzung ist vereinfacht.'],
  stages:[[2026,['Today','Heute'],['What is left of the palace: the rotunda with its wing, the stables, the orangery and the gardens in the moat.','Was vom Palast geblieben ist: die Rotunde mit ihrem Flügel, der Marstall, die Orangerie und die Gärten im Burggraben.']]],
  table:[eye(-1,0,-3)[0],eye(-1,0,-3)[2],42,128],mini:{view:[eye(2,6,0),110,22,120],foot:-6},home:[eye(4,6.5,0),128,9,60],cover:[eye(5,6.5,0),124,8,52],
  sights:[[['Rotunda and pavilion','Rotunde und Pavillon'],eye(11,9,1),150,4,42],[['Garden front','Gartenfront'],eye(-7,6,-5),92,7,46],[['Bridge and pond','Brücke und Teich'],[8,-4,60],140,5,46],[['Stables','Marstall'],spotAt(11,5,5,S.P),205,8,42],[['Orangery','Orangerie'],spotAt(6,5,2,O.P),166,9,56],[['Clock pavilion','Uhrenpavillon'],spotAt(-7,5,0,C.P),312,7,36],[['From above','Von oben'],[20,0,-40],160,48,210]],
  story:[['A royal castle stood here from the 11th century; thirteen kings of France stayed in it before the 14th century was over.','Seit dem 11. Jahrhundert stand hier eine königliche Burg; dreizehn Könige von Frankreich wohnten bis ins 14. Jahrhundert darin.'],
    ['In the 17th century the Phélypeaux de La Vrillière family had it built anew. The garden with its double terrace is very probably a work of André Le Nôtre.','Im 17. Jahrhundert ließ die Familie Phélypeaux de La Vrillière das Schloss neu bauen. Der Garten mit seiner doppelten Terrasse ist sehr wahrscheinlich ein Werk von André Le Nôtre.'],
    ['The Duke of Penthièvre bought it in 1783. Sold in the Revolution, the palace was largely pulled down; an English park was planted in 1821. Since 1925 the rest has been the town hall.','1783 kaufte es der Herzog von Penthièvre. In der Revolution verkauft, wurde der Palast großenteils abgerissen; 1821 entstand ein englischer Park. Seit 1925 dient der Rest als Rathaus.']],
  sources:[['Ministry of Culture: Château de Châteauneuf-sur-Loire','https://pop.culture.gouv.fr/notice/merimee/PA00098736'],['Routard: Château de Châteauneuf-sur-Loire','https://www.routard.com/fr/guide/france/chateaux-de-la-loire/loiret/chateauneuf-sur-loire/chateau-de-chateauneuf-sur-loire'],['DREAL Centre-Val de Loire: crossing of the Loire at Châteauneuf, report','https://www.centre-val-de-loire.developpement-durable.gouv.fr/IMG/pdf/sc_traverseeloirechateauneufsurloire_rapportpresentationvep_compressed.pdf']]
})
