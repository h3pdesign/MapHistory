import {pave,surveyed} from './survey.js'
import {logis} from './logis.js'
import {clearOf,round,turned} from './valois.js'
import {ASHLAR,CLOTH,IRON,LEAVES,PLAIN,SLATE} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the castle to the east, v from the court
// of the roses in the north through the castle to the lawn above the pond in the south. The zero lies 56 m above the sea.
const D=turned(-4.05,-0.45,82.6),{P,F,box,ring,bear}=D
const WALL='#e0d9c6',STONE='#e8e1cf',SHADE='#c9c1ac',PANE='#6d3c3a',SLATES='#59606a',LEAD='#7d868d',ROUGH='#cfc3a8',IRONS='#464c52'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-37.8,-12.2],[25.6,-20.4],[29.7,11.3],[-33.7,19.5]],[[-102.5,-52.2],[-86.5,-76.5],[-75.5,-68.8],[-90.6,-45.7]]]
const story=(name,text)=>({item:{name,text}}),place=(u,y,v)=>{const [x,z]=P(u,v);return [x,y,z]}

function more(k,ground,p,data){
  pave(data,ring([[-33,-29],[34,-29],[38,-18],[38,28],[-22,30],[-33,24]]))
  k.using({ink:WALL,kind:PLAIN},()=>{const t=logis(k,D,{wall:WALL,stone:STONE,shade:SHADE,pane:PANE,slate:SLATES,lead:LEAD});body(k,t);pavilions(k,t);for(const q of TOWERS)tower(k,t,...q);stairs(k,t);k.using({loose:true},()=>gate(k,ground,t));garden(k,ground,p,t)})
}

const HALF=23.4,V=9.45,EAVE=18.6,COLS=[5.45,8.95,12.4,15.85,19.35].flatMap(u=>[-u,u]),HIGH=[8.95,15.85].flatMap(u=>[-u,u])
/** A pinnacle with a cross flower on top. */
const pin=(k,t,x,y,z,h,r=.2)=>t.loose(STONE,PLAIN,()=>{k.cone(x,z,r,r,y,y+h*.5,4);k.cone(x,z,r*1.3,.05,y+h*.5,y+h*.9,4);k.cone(x,z,r*1.15,r*1.15,y+h*.86,y+h*.93,5);k.cone(x,z,.06,.05,y+h*.93,y+h,4)})
/**
 * A dormer in the taste of the late Gothic: window, steep gable set with leaves, points at both sides. y its foot, sill and h of the
 * window, top of the gable.
 */
function gothic(k,t,f,u,y,{w=1.35,h=1.8,sill=.35,side=.75,top,deep=2.6,cross=true,round=false,out=.05}={}){
  if(f.c)u=f.c(u);const {loose}=t,W=w+side*2,g=f.part(u-W/2,u+W/2,out),c=W/2,q=g.at,b=y+sill+h+.5
  k.solid([q(0),q(W),q(W,-deep),q(0,-deep)],y-.4,b,{openings:t.win(g,c,y+sill,w,h,{hood:'none',rim:.12,cross,round,cols:2,rows:3})})
  loose(STONE,PLAIN,()=>{t.block(g,-.08,W+.08,b-.12,b+.1,.14,-.3);t.slab(g,[[.25,b],[W-.25,b],[c+.28,b+(top-b)*.5],[c,top-.5],[c-.28,b+(top-b)*.5]],.02,-.3)
    for(const s of [-1,1])for(let i=0;i<4;i++){const a=i/4,x=c+s*(a<.6?(c-.25)*(1-a/.6)+.28*a/.6:.28*(1-(a-.6)/.4)),[p,r]=q(x,-.14);k.cone(p,r,.17,.04,b+.15+(top-b-.6)*a,b+.6+(top-b-.6)*a,4)}
    const [x,z]=q(c,-.14);k.cone(x,z,.12,.09,top-.8,top-.1,4);k.beam(t.spot(g,c-.36,-.14,top-.35),t.spot(g,c+.36,-.14,top-.35),.17);k.beam(t.spot(g,c,.2,top-.35),t.spot(g,c,-.48,top-.35),.17);k.cone(x,z,.14,.03,top-.25,top+.15,4)})
  loose(SHADE,PLAIN,()=>{const [e,m]=[b+.35,b+(top-b)*.36];t.slab(g,[[c-c*.38,e],[c+c*.38,e],[c+.16,m],[c,m+.6],[c-.16,m]],.035,0)})
  for(const s of [.17,W-.17]){const [x,z]=q(s,-.02);pin(k,t,x,y,z,(top-y)*.88,.2)}
  t.o.hip([q(.1,-.2),q(.1,-deep-2),q(W-.1,-deep-2),q(W-.1,-.2)],q(c,-.2),q(c,-deep-2),b+.05,b+(top-b)*.45,{over:.02,gables:[1,1],ink:SLATES})
}
/** The mouldings and the frieze under the gutter on a face, but not from a to b. */
const bands=(k,t,f,gaps=[])=>{let u=0;for(const [a,b] of [...gaps,[f.long,f.long]]){if(a-u>.3){t.belt(f,[[2.45,.2,.14],[13.55,.2,.12],[EAVE-.25,.3,.35],[EAVE+.05,.95,.22]],u,a);t.loose(SHADE,PLAIN,()=>t.block(f,u,a,EAVE+.42,EAVE+.6,.25,.1));t.m.frieze(f,u,a,EAVE-.45,{every:1.72,drop:.62,out:.16,top:.2,ink:STONE})}u=b}}
const flat={hood:'flat',rim:.16,cols:2,rows:5}

function body(k,t){
  const {loose,block,m}=t
  k.using(story(['Main building','Hauptbau'],['The architect René Hodé built the castle from 1847 to 1854 for the family of La Rochefoucauld-Bayers, close to plans by Louis Visconti of Paris. The reception rooms lie on the raised ground floor.','Der Architekt René Hodé baute das Schloss von 1847 bis 1854 für die Familie La Rochefoucauld-Bayers, eng nach Plänen von Louis Visconti aus Paris. Die Empfangsräume liegen im Hochparterre.']),()=>{
    const N=t.north(-V,-HALF,HALF),S=t.south(V,-HALF,HALF),E=t.east(HALF,-V,V),W=t.west(-HALF,-V,V),open=[]
    for(const f of [N,S]){
      for(const u of COLS){
        open.push(...t.win(f,u,2.8,1.6,4.3,{...flat,rows:6}),...t.win(f,u,9.35,1.4,3.05,{...flat,sill:true}));for(const s of [-.42,.42])open.push([f.at(f.c(u+s)),.75,'rect',.42,.85,.3,'pane'])
        const high=HIGH.includes(u);if(high){open.push(...t.win(f,u,14.45,1.4,1.4,{hood:'none',rim:.14,cross:true,cols:2,rows:2}));for(const s of [-1.35,1.35]){loose(STONE,PLAIN,()=>{const c=f.c(u+s);block(f,c-.24,c+.24,13.2,EAVE,.3,-.1,.3);block(f,c-.3,c+.3,12.75,13.2,.36,-.1,.05)})}loose(SHADE,PLAIN,()=>{for(let i=0;i<4;i++){const c=f.c(u)-.75+i*.5;block(f,c-.13,c+.13,16.9,17.7,.14)}})}
        else for(const s of [-.36,.36])open.push(...t.win(f,u+s,14.4,.46,1.45,{hood:'none',rim:.1,round:true,cols:2,rows:2,sill:false}))
      }
      const c=f.c(0);bands(k,t,f,[[0,2],[c-4.4,c+4.4],[f.long-2,f.long]])
      for(const u of HIGH)gothic(k,t,f,u,EAVE+.2,{top:29.2})
      if(f===S)for(const u of [-19.2,-12.4,-5.6,5.6,12.4,19.2]){const [x,z]=f.at(f.c(u),.05);pin(k,t,x,EAVE+.9,z,1.9,.3)}
    }
    for(const f of [E,W])for(const v of [-2.6,2.6])open.push(...t.win(f,v,2.8,1.4,4,{...flat,rows:6}),...t.win(f,v,9.35,1.3,2.9,flat),...t.win(f,v,14.4,1.1,1.5,{...flat,rows:3}))
    k.solid(box(-HALF,-V,HALF,V),-1.5,EAVE,{openings:open});k.using({ink:ROUGH},()=>k.solid(box(-HALF-.02,-V-.14,HALF+.02,V+.14),-1.5,.6))
    for(const f of [E,W])t.belt(f,[[2.45,.2,.14],[13.55,.2,.12],[EAVE-.25,.3,.35]],4,f.long-4)
    // The great roof, and a smaller one behind the stepped gable at each end.
    t.along(-21.6,-V+.15,21.6,V-.15,EAVE+.35,28.6,{e0:4.6,e1:4.6,over:.1});t.along(-HALF+.5,-4.7,-16,4.7,EAVE+.3,26.8,{over:.05,ends:0});t.along(16,-4.7,HALF-.5,4.7,EAVE+.3,26.8,{over:.05,ends:0})
    for(const f of [t.east(HALF,-5,5),t.west(-HALF,-5,5)]){f.c=null;m.steps(f,EAVE,28.4,{n:8,ink:STONE,out:.1,thick:.55});for(const v of [4,6])t.win(f,v,20.6,.6,1.7,{hood:'none',rim:.12,blind:true});const [x,z]=f.at(5,-.25);pin(k,t,x,28.2,z,2.4,.25)}
    for(const u of [-17,17]){const [x,z]=P(u,0);t.point(x,z,28.6,2);loose(IRONS,IRON,()=>k.cone(x,z,.05,.02,30,37,5))}
    for(const [u,v,l,w,y] of [[-14.8,-.2,2,1.1,31],[-9.4,1.4,1.6,1.3,31],[9.8,1.2,1.5,1.2,31.2],[13.9,-1.5,1.6,1.2,31]]){k.solid(box(u-l/2,v-w/2,u+l/2,v+w/2),24,y-.8);loose(STONE,PLAIN,()=>{k.solid(box(u-l/2-.16,v-w/2-.16,u+l/2+.16,v+w/2+.16),y-1.1,y-.7);for(const s of [-1,1])k.solid(box(u+s*(l/2-.2)-.22,v-w/2-.1,u+s*(l/2-.2)+.22,v+w/2+.1),y-.7,y)})}
  })
}

/** A small round turret on a stem, with a crown of merlons or a cone of slate. */
function spike(k,t,u,v,r,[y0,y1,y2],top,wins=[]){
  const [x,z]=t.tower(u,v,r,y1,y2,wins.map(([b,y])=>[b,y,.32,1.2,{slit:true}]),{n:18,kind:PLAIN})
  t.loose(STONE,PLAIN,()=>{for(let i=0;i<4;i++){const a=i/4,b=(i+1)/4;k.cone(x,z,.12+(r+.12)*Math.sqrt(a),.12+(r+.12)*Math.sqrt(b),y0+(y1-y0)*a,y0+(y1-y0)*b,16)}k.cone(x,z,r+.16,r+.16,y1,y1+.2,18);k.cone(x,z,r+.02,r+.2,y2-.5,y2-.2,18);k.cone(x,z,r+.2,r+.2,y2-.2,y2,18)})
  if(top){t.o.bell(x,z,[[r+.22,y2],[r*.78,y2+(top-y2)*.2],[.1,top]],{n:18,ink:SLATES});t.point(x,z,top-.1,2.2)}
  else k.parapet(round(x,z,r+.16,16),y2-.05,{thick:.3,breast:.3,high:.4,merlon:.55,gap:.35,loops:false})
  return [x,z]
}

function pavilions(k,t){
  const {loose,block,m}=t
  k.using(story(['Entrance pavilion','Eingangspavillon'],['Two turrets with chimneys frame the entrance. Above the balcony is a coat of arms, above the crown a tall roof between open stone railings.','Zwei Türmchen mit Schornsteinen fassen den Eingang ein. Über dem Balkon sitzt ein Wappen, über dem Kranz ein hohes Dach zwischen durchbrochenen Steingeländern.']),()=>{
    const v=-11.75,H=24.6,f=t.north(v,-4.35,4.35),e=t.east(4.35,v,-5),w=t.west(-4.35,v,-5),op=[...t.win(f,0,2.45,1.75,4.7,{...flat,door:true,rows:6}),...t.win(f,0,9.6,1.4,2.95,{...flat,sill:false}),...t.win(f,0,19,1.15,2.1,{...flat,rows:3})]
    for(const u of [-2.65,2.65])op.push(...t.win(f,u,3,.72,4.1,{...flat,rows:6}),...t.win(f,u,9.45,.75,3,{...flat}),...t.win(f,u,14.6,.7,1.45,{...flat,rows:2}))
    k.solid(box(-4.35,v,4.35,-5),-1.5,H,{openings:op})
    for(const q of [f,e,w])t.belt(q,[[2.45,.2,.14],[13.55,.2,.12],[18.35,.22,.14],[H-.3,.32,.35]]);m.frieze(f,1.3,3.1,H-1.1,{every:1.8,drop:.6,out:.14,top:.2,ink:STONE});m.frieze(f,5.6,7.4,H-1.1,{every:1.8,drop:.6,out:.14,top:.2,ink:STONE})
    loose(STONE,PLAIN,()=>{
      block(f,2.7,6,8.75,9,.95,-.1,.8);for(const u of [3,5.7])block(f,u-.16,u+.16,8,8.75,.7,-.1,.1);const g=f.part(2.75,5.95,.85);m.balustrade(g,0,g.long,9,{h:.8,every:1.6,step:.3,pier:.16,ink:STONE})
      for(const u of [3.15,5.55]){block(f,u-.2,u+.2,18.6,H+.4,.35);block(f,u-.26,u+.26,17.6,18.6,.4,-.1,.05)}
      block(f,3.45,5.25,15.2,17.4,.08);t.slab(f,[[3.7,17.1],[5,17.1],[5,16],[4.35,15.4],[3.7,16]],.2,0)
    })
    loose(SHADE,PLAIN,()=>{t.slab(f,[[4.05,16.8],[4.65,16.8],[4.65,16.2],[4.35,15.8],[4.05,16.2]],.26,0);for(const u of [3.55,5.05])block(f,u,u+.1,15.3,17.3,.14)})
    // Railings that climb to the lucarne in the middle.
    loose(STONE,PLAIN,()=>{for(const s of [-1,1]){const at=(q,y)=>t.spot(f,4.35+s*q,-.2,y);k.beam(at(3.4,26.4),at(1.2,28.6),.3,.24);k.beam(at(3.4,H+.2),at(1.2,H+.2),.3,.2);for(let i=0;i<6;i++){const q=1.35+i*.38;k.beam(at(q,H+.1),at(q,28.5-(q-1.2)),.12);const [x,,z]=at(q,0);k.cone(x,z,.14,.02,28.55-(q-1.2),29.5-(q-1.2),4)}}})
    gothic(k,t,f,0,H+.1,{w:1.15,h:2.3,sill:.3,side:.65,top:34.6,deep:2,out:-.1})
    t.o.hip([P(3.7,-11.2),P(3.7,-4.6),P(-3.7,-4.6),P(-3.7,-11.2)],P(1.95,-8),P(-1.95,-8),H+.1,33.8,{over:.05,ink:SLATES});for(const u of [-1.95,1.95]){const [x,z]=P(u,-8);loose(IRONS,IRON,()=>{k.cone(x,z,.16,.1,33.8,35.2,6);k.cone(x,z,.06,.02,35,39,5)})}
    t.across(-4.1,-6.2,4.1,1,H-.4,28.6,{over:.05,ends:0})
    for(const s of [-1,1]){spike(k,t,s*4.45,v+.35,.92,[19.4,21.4,29.6],0,[[s*35,25.6]]);const [x,z]=P(s*4.45,v+.35);loose(STONE,PLAIN,()=>{k.cone(x,z,.42,.4,29.5,33.8,10);k.cone(x,z,.5,.72,33.6,34,10);k.cone(x,z,.72,.72,34,34.4,10);k.cone(x,z,.62,.62,34.4,35,8)});t.flue(s*3.75,-6.1,1.5,1.5,26,34.4,{ink:STONE,kind:PLAIN})}
  })
  k.using(story(['Garden pavilion','Gartenpavillon'],['Towards the pond a bay with three sides rises to a lucarne between two slender turrets. The tallest roof of the castle stands behind it.','Zum Teich hin steigt ein dreiseitiger Erker bis zu einer Lukarne zwischen zwei schlanken Türmchen auf. Dahinter steht das höchste Dach des Schlosses.']),()=>{
    const H=25.6,pts=[[-4.4,8.6],[-4.4,10.5],[-1.95,12.8],[1.95,12.8],[4.4,10.5],[4.4,8.6]],f=F(...pts[2],...pts[3]),a=F(...pts[1],...pts[2]),b=F(...pts[3],...pts[4]),c=1.95,op=[...t.win(f,c,2.6,1.35,4.6,{...flat,door:true,rows:6}),...t.win(f,c,9.35,1.3,3.05,flat),...t.win(f,c,14.3,1.3,1.6,{hood:'none',rim:.14,cross:true,cols:2,rows:2}),...t.win(f,c,19.1,1.25,1.9,{...flat,rows:3}),...t.win(f,c,23.3,1.3,1.1,{hood:'none',rim:.12,cross:true,cols:2,rows:2})]
    for(const g of [a,b])op.push(...t.win(g,g.long/2,2.6,1,4.6,{...flat,door:true,rows:6}))
    k.solid(ring([[-4.4,4.4],...pts,[4.4,4.4]].filter((q,i)=>i!==1&&i!==6)),-1.5,H,{openings:op})
    for(const g of [a,f,b,t.east(4.4,V,10.5),t.west(-4.4,V,10.5)])t.belt(g,[[2.45,.2,.14],[13.55,.2,.12],[H-.3,.32,.3]])
    loose(STONE,PLAIN,()=>{for(const g of [a,b]){const u=g.long/2;t.slab(g,[[u-.75,7.5],[u+.75,7.5],[u+.12,8.6],[u,10.6],[u-.12,8.6]],.12,-.02);for(let i=0;i<4;i++)block(g,u-.42+i*.08,u+.42-i*.08,8.5+i*.5,8.62+i*.5,.14)}block(f,.1,3.8,17.7,17.95,.8,-.1,.55);const g=f.part(.15,3.75,.68);m.balustrade(g,0,g.long,17.95,{h:.75,every:1.8,step:.3,pier:.16,ink:STONE});for(let i=0;i<6;i++)block(f,.7+i*.45,.98+i*.45,16.7,17.7,.5,-.1,.1);for(const u of [.75,3.15]){block(f,u-.2,u+.2,22.6,H+.2,.34);block(f,u-.26,u+.26,21.8,22.6,.38,-.1,.05)}})
    gothic(k,t,f,c,H+.1,{w:1.2,h:2.5,sill:.3,side:.6,top:34.8,deep:2,out:-.05})
    for(const s of [-1,1]){spike(k,t,s*3.15,11.75,1.02,[14.4,16.6,29.2],35.4,[[180-s*30,20],[180-s*30,24.4]]);t.flue(s*4,5,1.7,1.5,24,34.6,{ink:STONE,kind:PLAIN})}
    const r=(q,d,y)=>[place(-q,y,4.5+d),place(q,y,4.5+d),place(q,y,11.9-d),place(-q,y,11.9-d)],A=r(4.1,0,H+.05),B=r(1.25,2.5,36);k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<4;i++){const j=(i+1)%4;t.o.up(A[i],A[j],B[j],B[i])}k.lid(box(-1.25,7,1.25,9.4),36);k.polygon([...A]);k.polygon([...A].reverse())})
    t.across(-4.1,-1,4.1,6,H-.4,28.6,{over:.05,ends:0})
    loose(STONE,PLAIN,()=>{const Q=box(-1.4,6.85,1.4,9.55);for(let i=0;i<4;i++){const j=(i+1)%4;for(const y of [36.1,37.2])k.beam([Q[i][0],y,Q[i][1]],[Q[j][0],y,Q[j][1]],.16);for(let e=0;e<6;e++){const x=Q[i][0]+(Q[j][0]-Q[i][0])*e/6,z=Q[i][1]+(Q[j][1]-Q[i][1])*e/6;k.beam([x,36,z],[x,37.2,z],e?.09:.2)}}});const [x,z]=P(0,8.2);loose(IRONS,IRON,()=>k.cone(x,z,.07,.02,36,43,5))
  })
}

const SEASONS=[['The four towers','Die vier Türme'],['The four corner towers are said to stand for the seasons, the twelve turrets for the months and the 365 windows for the days of the year.','Die vier Ecktürme sollen für die Jahreszeiten stehen, die zwölf Türmchen für die Monate und die 365 Fenster für die Tage des Jahres.']]
const TOWERS=[[-25.3,-9.5,0,-1],[25.3,-9.5,0,1],[25.3,9.5,180,1],[-25.3,9.5,180,-1]]
function tower(k,t,u,v,b,s){
  const {loose}=t,r=4.35,Y=24.3,chapel=b===0&&s<0,side=b?180-s*62:s*62,front=b?180-s*2:s*2,list=[],q={...flat}
  for(const a of [front,side]){
    if(!(chapel&&a===front))list.push([a,2.8,1.55,4.3,{...q,rows:6}],[a,9.35,1.4,3.05,q])
    list.push([a,14.9,1.3,1.6,{...q,cross:true,rows:2,rim:.12}],[a,19.4,1.3,2.3,{...q,cross:true,rows:3,rim:.12}])
  }
  k.using(story(...SEASONS),()=>{
    const [x,z]=t.tower(u,v,r,-1.5,Y-.9,list,{n:44,kind:PLAIN});k.using({ink:ROUGH},()=>k.cone(x,z,r+.3,r+.16,-1.5,.7,44))
    loose(STONE,PLAIN,()=>{for(const [y,o] of [[2.45,.16],[13.9,.16],[18.4,.16]])k.cone(x,z,r+.02,r+o,y-.12,y+.12,44);k.cone(x,z,r,r+.5,Y-1.1,Y-.1,44);k.cone(x,z,r+.5,r+.5,Y-.1,Y+.05,44)})
    k.using({ink:STONE},()=>{k.corbels(round(x,z,r,44),Y-1.9,{out:.45,high:.95,wide:.32,every:1.5});k.parapet(round(x,z,r+.5,40),Y,{thick:.35,breast:.55,high:.5,merlon:.85,gap:.55,loops:false})})
    k.using({ink:SHADE},()=>k.cone(x,z,r+.3,r+.3,Y-.2,Y+.1,36))
    // The long pointed window of the chapel.
    if(chapel){const f=t.north(v-r-.02,u-.9,u+.9);f.c=null;loose(STONE,PLAIN,()=>{t.slab(f,[[0,5.2],[1.8,5.2],[1.8,10.4],[1.35,11.7],[.9,12.5],[.45,11.7],[0,10.4]],.2,-.35)});loose('#39434c',PLAIN,()=>{for(const [a,c] of [[.22,.62],[.72,1.08],[1.18,1.58]])t.slab(f,[[a,7.2],[c,7.2],[c,10.2],[(a+c)/2,10.7],[a,10.2]],.23,.18);t.slab(f,[[.55,10.8],[1.25,10.8],[.9,11.8]],.23,.18)});loose(SHADE,PLAIN,()=>{for(const [a,c] of [[.22,.62],[.72,1.08],[1.18,1.58]])t.slab(f,[[a,5.5],[c,5.5],[c,6.9],[a,6.9]],.23,.18)})}
    t.o.bell(x,z,[[r-.55,Y],[r-.75,Y+.7],[2.5,28],[1.3,32],[.42,35.6]],{n:36,ink:SLATES})
    loose(LEAD,PLAIN,()=>{k.cone(x,z,.42,.5,35.5,35.8,12);k.cone(x,z,.45,.24,35.8,37,12);k.cone(x,z,.4,.4,37,37.2,12);k.cone(x,z,.24,.1,37.2,38.6,10);k.cone(x,z,.26,.26,38.5,38.7,8)});t.point(x,z,38.5,3);loose(IRONS,IRON,()=>{for(let i=0;i<4;i++){const a=i*Math.PI/2;k.beam([x,40.6,z],[x+Math.cos(a)*.6,41.1,z+Math.sin(a)*.6],.06)}})
    // A lucarne to the front, one to the side, and the turret of the stair on the outer edge.
    for(const a of [front]){const B=bear(a)*Math.PI/180,o=r-.55,c=[x+Math.sin(B)*o,z-Math.cos(B)*o],w=[Math.cos(B)*1.2,Math.sin(B)*1.2],L=[c[0]-w[0],c[1]-w[1]],R=[c[0]+w[0],c[1]+w[1]],uv=([p,q])=>{const [ux,uz]=[P(1,0)[0]-P(0,0)[0],P(1,0)[1]-P(0,0)[1]],d=[p-P(0,0)[0],q-P(0,0)[1]];return [d[0]*ux+d[1]*uz,-d[0]*uz+d[1]*ux]};let f=F(...uv(R),...uv(L));const e=f.at(1.2,1);if(Math.hypot(e[0]-x,e[1]-z)<o)f=F(...uv(L),...uv(R));gothic(k,t,f,1.2,Y+.4,{w:1,h:2.7,sill:.4,side:.5,top:32.8,deep:1.8,cross:false,round:true,out:0})}
    spike(k,t,u+s*3.35,v+(b?.6:-.6),1.12,[14.8,17.2,28.4],34.4,[[side,20],[side,25.6]])
  })
}

function stairs(k,t){
  const {loose,m}=t
  k.using(story(['Steps to the entrance','Eingangstreppe'],['The steps before the entrance spread out on three sides.','Die Stufen vor dem Eingang breiten sich nach drei Seiten aus.']),()=>k.using({ink:ROUGH,kind:ASHLAR},()=>{
    for(let i=0;i<13;i++){const d=i*.36,w=3.7+d,n=-13.6-d;k.solid(ring([[-w,-11.5],[-w,n+1.8+d*.15],[-w+1.9+d*.2,n],[w-1.9-d*.2,n],[w,n+1.8+d*.15],[w,-11.5]].reverse()),-1,2.42-i*.18)}}))
  k.using(story(['Garden terrace','Gartenterrasse'],['A terrace lies before the reception rooms on the south side. Two curved flights lead down to the flower beds.','Vor den Empfangsräumen der Südseite liegt eine Terrasse. Zwei geschwungene Treppen führen zu den Blumenbeeten hinab.']),()=>{
    const Y=2.55,front=t.south(14.8,-6.8,6.8),door=[front.at(front.c(0)),.1,'segment',3.6,1.7,.8,'dark']
    k.solid(box(-6.8,9,6.8,14.8),-1.5,Y,{openings:[door]});t.belt(front,[[Y-.2,.2,.14]]);m.balustrade(front,0,front.long,Y,{h:.85,every:2.7,step:.34,pier:.4,ink:STONE})
    for(const s of [-1,1]){
      // Quarter of a ring, from the terrace down to the gravel.
      const c=[s*6.8,15.9],n=15,a=(i,r)=>{const g=i/n*Math.PI/2;return [c[0]+s*Math.sin(g)*r,c[1]-Math.cos(g)*r]},turn=q=>s>0?q:[...q].reverse()
      k.using({ink:ROUGH},()=>{for(let i=0;i<n;i++)k.solid(ring(turn([a(i,1.5),a(i,6),a(i+1,6),a(i+1,1.5)]).reverse()),-1,Y-(i+.6)*Y/n)})
      loose(STONE,PLAIN,()=>{for(const r of [1.35,6.1])for(let i=0;i<n;i+=3){const [p,q]=[a(i,r),a(i+3,r)],y=Y-i*Y/n,e=Y-(i+3)*Y/n;k.solid(ring(turn([a(i,r-.17),a(i,r+.17),a(i+3,r+.17),a(i+3,r-.17)]).reverse()),-1,e+.25);k.beam(place(p[0],y+.8,p[1]),place(q[0],e+.8,q[1]),.36,.18);for(let j=0;j<4;j++){const g=(j+.5)/4,[x,z]=P(p[0]+(q[0]-p[0])*g,p[1]+(q[1]-p[1])*g),h=y+(e-y)*g;k.cone(x,z,.1,.06,h-.4,h+.75,5)}}
        for(const r of [1.35,6.1]){const [x,z]=P(...a(n,r));k.cone(x,z,.34,.34,-.3,1.05,4);m.vase(x,1.05,z,.8,{ink:STONE})}})
    }
    // The low building between the western towers.
    k.solid(box(-30.4,-5.6,-23,5.6),-1.5,3.1,{openings:[-3,0,3].flatMap(v=>t.win(t.west(-30.4,-5.6,5.6),v,.5,1.3,1.9,{...flat,rows:3}))});const w=t.west(-30.4,-5.6,5.6);t.belt(w,[[2.9,.22,.14]]);m.balustrade(w,0,w.long,3.1,{h:.8,every:2.8,step:.34,pier:.4,ink:STONE})
  })
}

/** The gate to the village: two round towers with a passage between them. */
function gate(k,ground,t){
  const {loose,block,m}=t,A=[-84.4,-64.8],B=[-71.3,-78.8],l=Math.hypot(B[0]-A[0],B[1]-A[1]),d=[(B[0]-A[0])/l,(B[1]-A[1])/l],n=[d[1],-d[0]],at=(s,o)=>[A[0]+d[0]*s+n[0]*o,A[1]+d[1]*s+n[1]*o],Y=1
  k.using(story(['Gatehouse','Torhaus'],['The gate towards the village was added in 1882, in the shape of a castle of the Middle Ages.','Das Tor zum Dorf kam 1882 hinzu, in der Gestalt einer Burg des Mittelalters.']),()=>{
    const out=(Math.atan2(n[0],-n[1])*180/Math.PI+360)%360
    for(const [q,s] of [[A,-1],[B,1]]){
      const list=[];for(const a of [-14,40])list.push([out+a*s,Y+9.4,.24,1.9,{slit:true}],[out+a*s,Y+5.2,.24,1.9,{slit:true}]);for(const y of [5.2,9.2])list.push([out+78*s,Y+y,1.1,2.3,{...flat,cross:true,rows:3}])
      const [x,z]=t.tower(...q,4.55,Y-2,Y+12.6,list,{n:40,kind:ASHLAR});k.using({ink:ROUGH,kind:ASHLAR},()=>k.cone(x,z,4.95,4.7,Y-2,Y+2.7,40));loose(STONE,PLAIN,()=>k.cone(x,z,4.6,4.75,Y+2.6,Y+2.9,40))
      k.using({ink:STONE},()=>{k.corbels(round(x,z,4.55,44),Y+10.9,{out:.75,high:1.7,wide:.4,every:1.2});k.solid(round(x,z,5.3,44),Y+12.6,Y+14);k.parapet(round(x,z,5.3,44),Y+14,{thick:.45,breast:.6,high:.95,merlon:1.4,gap:.95,loops:false})})
    }
    const f=F(...at(l-2.5,.6),...at(2.5,.6)),b=F(...at(2.5,-8),...at(l-2.5,-8)),c=f.long/2,op=[[f.at(c),Y-.1,'segment',4.4,5.6,1.2,'door'],...t.win(f,c,Y+9.2,1.9,2.6,{...flat,cross:true,rows:4,hood:'none'})];for(const [u,y] of [[3.6,4.2],[3.6,9.6],[2.2,6.8]])for(const s of [-1,1])op.push([f.at(c+s*u*.85),Y+y,'rect',.24,1.7,.4,'dark'])
    k.solid([...[at(2.5,-8),at(l-2.5,-8),at(l-2.5,.6),at(2.5,.6)]].map(q=>P(...q)).reverse(),Y-2,Y+13,{openings:[...op,[b.at(b.long/2),Y-.1,'segment',4.4,5.2,1.2,'door'],...[-4.2,0,4.2].flatMap(u=>t.win(b,b.long/2+u,Y+8,1.2,2.2,{...flat,cross:true,rows:3}))]})
    loose(STONE,PLAIN,()=>{for(let i=0;i<9;i++)block(f,2.7+i*1.08,3.05+i*1.08,Y+10.6,Y+12.6,.7,-.1,.1);block(f,1.8,f.long-1.8,Y+12.6,Y+15.4,.75);block(f,1.8,f.long-1.8,Y+15.4,Y+15.7,.95);m.arch(f,c,Y+4.4,Y+4.4,2.3,.35,.12,10,20,160)})
    const h=[at(3.4,-8.2),at(l-3.4,-8.2),at(l-3.4,0),at(3.4,0)].map(q=>P(...q));k.solid([...h].reverse(),Y+12.8,Y+15);t.o.hip([h[2],h[3],h[0],h[1]],P(...at(l-6.5,-4)),P(...at(6.5,-4)),Y+15,Y+19.2,{over:.25,ink:SLATES});for(const s of [l-6.5,6.5]){const [x,z]=P(...at(s,-4));t.point(x,z,Y+19.1,2.4)}
    for(const s of [2.4,l-2.4]){const [x,z]=t.tower(...at(s,-8),1.3,Y-2,Y+13.4,[],{n:18});t.o.bell(x,z,[[1.5,Y+13.4],[.1,Y+18]],{n:18,ink:SLATES});t.point(x,z,Y+17.8,1.2)}
    // Low walls with merlons at both sides.
    for(const [p,q] of [[[-89.2,-62.8],[-93.5,-56]],[[-93.5,-56],[-94.6,-40]],[[-67.4,-82.6],[-60,-90]]]){const g=F(...p,...q),e=F(...q,...p),y=ground(...P(...p))-.2;for(const w of [g,e])k.using({ink:ROUGH,kind:ASHLAR},()=>{block(w,0,w.long,y-1,y+4.4,.35,0);for(let i=0;i*1.7<w.long-.9;i++)block(w,i*1.7,i*1.7+1,y+4.4,y+5.1,.35,0)});loose(STONE,PLAIN,()=>{for(const w of [g,e])block(w,0,w.long,y+4.1,y+4.4,.5,0)})}
  })
}

function garden(k,ground,p,t){
  const {loose}=t,BOX='#4a6632',y0=(u,v)=>ground(...P(u,v)),bush=(u,v,r=.6,h=1.1)=>{const [x,z]=P(u,v),y=ground(x,z);loose(BOX,LEAVES,()=>{k.cone(x,z,r*.85,r,y-.1,y+h*.5,8);k.cone(x,z,r,r*.25,y+h*.5,y+h,8)})}
  const hedge=(a,b,c,d,h=.6)=>loose(BOX,LEAVES,()=>k.solid(box(a,b,c,d),Math.min(y0(a,b),y0(c,d))-.4,Math.max(y0(a,b),y0(c,d))+h))
  k.using(story(['Court with roses','Hof mit Rosen'],['Straight paths cross on a paved round in the lawn before the entrance.','Gerade Wege kreuzen sich auf einem gepflasterten Rund im Rasen vor dem Eingang.']),()=>{
    const [x,z]=P(-.4,-61.3),y=ground(x,z);loose('#ddd6c6',CLOTH,()=>k.lid(round(x,z,4.2,20),y+.12))
    for(const s of [-1,1]){for(const [u,v] of [[13.2,-65],[13.2,-57.4],[13,-31.6],[1.5,-31.4],[10.8,-63.6],[10.8,-59],[1.4,-55.6],[1.4,-67],[3.6,-49.4],[3.6,-73.6],[13,-92],[1.4,-92.4]])bush(-.4+s*u,v);for(let i=0;i<9;i++)bush(-.4+s*1.6,-46.5+i*1.7,.5,.8);hedge(...(s<0?[-10.8,-59.4,-5]:[4.4,-59.4,10.2]),-58.8,.4)}
  })
  k.using(story(['Flower beds','Blumenbeete'],['Lilies and scrolls of clipped box fill the half round bed south of the castle.','Lilien und Ranken aus geschnittenem Buchs füllen das halbrunde Beet südlich des Schlosses.']),()=>{
    const arc=Array.from({length:19},(_,i)=>{const s=-1+i/9;return [s*20.5,32.8+Math.sqrt(Math.max(0,1-s*s))*8.6]});loose('#8a7a62',CLOTH,()=>{const q=[...arc].map(([u,v])=>P(u,v));k.lid([P(-20.5,32.4),...q,P(20.5,32.4)],y0(0,33)+.12)});loose(BOX,LEAVES,()=>{const line=(q,w,h=.55)=>{for(let i=0;i<q.length-1;i++){const [a,b]=[q[i],q[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2],y=y0(0,34);k.solid(ring([[a[0]+n[0],a[1]+n[1]],[b[0]+n[0],b[1]+n[1]],[b[0]-n[0],b[1]-n[1]],[a[0]-n[0],a[1]-n[1]]].reverse()),y-.6,y+h)}}
      line(arc,.7);line([[-20.5,32.4],[20.5,32.4]],.7);line(Array.from({length:13},(_,i)=>[Math.cos(i/12*Math.PI)*5,33.4+Math.sin(i/12*Math.PI)*5.4]),.5)
      for(let i=1;i<6;i++){const a=i/6*Math.PI;line([[Math.cos(a)*1.4,33.4+Math.sin(a)*1.4],[Math.cos(a)*4.4,33.4+Math.sin(a)*4.8]],.45)}
      for(const s of [-1,1]){for(const g of [0,90,180,270]){const e=q=>[s*9.2+Math.cos((g+q)*Math.PI/180)*1,36.4+Math.sin((g+q)*Math.PI/180)*1];line([[s*9.2,36.4],e(0)],.5);line(Array.from({length:7},(_,i)=>{const h=(g+i*38)*Math.PI/180;return [s*9.2+Math.cos(g*Math.PI/180)*1.5+Math.cos(h)*.8,36.4+Math.sin(g*Math.PI/180)*1.5+Math.sin(h)*.8]}),.4)}line([[s*13,34],[s*15.4,34],[s*15.4,36.6],[s*13,36.6],[s*13,34]],.4)}})
    for(let i=0;i<9;i++)for(const s of [-1.3,1.6])bush(s,44.4+i*1.9,.4,.8);const [x,z]=P(.3,64.6),y=ground(x,z);loose('#a39a88',CLOTH,()=>k.lid(round(x,z,3.4,18),y+.12));loose(STONE,PLAIN,()=>{k.cone(x,z,1.3,1.1,y-.1,y+.6,12);k.cone(x,z,.3,.25,y+.6,y+1.5,8);k.cone(x,z,.4,.9,y+1.5,y+1.9,12)})
    for(const [u,v] of [[26,15.6],[-26,17],[-33.6,-10.4],[-33.5,9]]){const [a,b]=P(u,v),h=ground(a,b);loose(STONE,PLAIN,()=>k.cone(a,b,.6,.75,h-.1,h+.8,4));loose('#4f6b35',LEAVES,()=>{for(let i=0;i<8;i++){const g=i*.785;k.beam([a,h+1.5,b],[a+Math.cos(g)*1.3,h+1.6+(i%2)*.5,b+Math.sin(g)*1.3],.2,.06)}k.cone(a,b,.16,.2,h+.7,h+1.6,6)})}
  })
}

export const castle=surveyed({
  id:'challain',name:['Château de Challain-la-Potherie','Schloss Challain-la-Potherie'],place:['Challain-la-Potherie, France','Challain-la-Potherie, Frankreich'],spot:[-1.044,47.635],zero:56,survey:200,office:'fr',park:150,reach:230,woods:[60,.2],sun:[215,40],themes:[['ã',['Castles and palaces','Burgen und Schlösser']]],
  clear:clearOf([...BARE,ring([[-34,-30],[-56,-52],[-22,-104],[40,-104],[40,-30],[36,20],[40,90],[-12,90],[-14,28],[-33,24]])]),
  look:{loose:true,wall:['#d9cfba',6],trim:'#e2d8c4',windows:{wide:.95,high:1.3,every:5,story:2.9},parts:[]},
  more,
  about:['The ground, the outlines and the heights of the roofs come from the laser survey of the French mapping agency. The entrance front in the north, the garden front in the south and the gatehouse are drawn by hand after photographs, to about half a metre. The carved gables are simplified. For the two ends of the castle there was no photograph: their stepped gables follow the aerial picture and the laser, their windows are estimated, and so is the back of the gatehouse. The inside is not shown.','Gelände, Umrisse und Höhen der Dächer stammen aus der Laservermessung des französischen Kartenamts. Die Eingangsfront im Norden, die Gartenfront im Süden und das Torhaus sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Die gemeißelten Giebel sind vereinfacht. Von den beiden Schmalseiten gab es keine Fotografie: Ihre Treppengiebel folgen Luftbild und Laser, ihre Fenster sind geschätzt, ebenso die Rückseite des Torhauses. Das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The castle with its park, the flower beds and the gatehouse.','Das Schloss mit Park, Blumenbeeten und Torhaus.']]],
  mini:{view:[place(0,19,0),bear(160),20,165],foot:-3},home:[place(0,18.5,0),bear(158),9,90],cover:[place(0,20,0),bear(168),4,84],
  sights:[[['Garden front','Gartenfront'],place(0,17,8),bear(180),4,66],[['Garden pavilion','Gartenpavillon'],place(0,25,10),bear(196),4,32],[['Entrance front','Eingangsfront'],place(0,17,-8),bear(12),5,70,0,[60,34]],[['Entrance and dormers','Eingang und Lukarnen'],place(-6,20,-10),bear(-16),6,32,0,[60,34]],[['Corner tower','Eckturm'],place(25,25,9),bear(150),6,34],[['Gatehouse','Torhaus'],place(-77.8,9,-71.8),bear(-46),6,46,0,[250,34]],[['From above','Von oben'],place(0,8,-4),bear(150),40,150]],
  story:[['A castle stood here since the middle of the 11th century. The old house was pulled down after the new one was built.','Seit der Mitte des 11. Jahrhunderts stand hier eine Burg. Das alte Haus wurde nach dem Neubau abgebrochen.'],
    ['More than 700 craftsmen worked here. The revolution of 1848 delayed them, and the count died in 1854, shortly before the castle was finished.','Mehr als 700 Handwerker arbeiteten hier. Die Revolution von 1848 hielt sie auf, und der Graf starb 1854, kurz bevor das Schloss fertig war.'],
    ['His widow went on: outbuildings in 1859 and 1860, a garden bridge in 1862, greenhouses in 1866, a water tower in 1875 and the gatehouse in 1882.','Seine Witwe baute weiter: 1859 und 1860 Nebengebäude, 1862 eine Gartenbrücke, 1866 Gewächshäuser, 1875 einen Wasserturm und 1882 das Torhaus.']],
  sources:[['French ministry of culture: Château de Challain-la-Potherie (POP, IA49001827)','https://pop.culture.gouv.fr/notice/merimee/IA49001827'],['Château Challain: history','https://chateauchallain.com/chateau-history']]
})
