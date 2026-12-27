import {pave,surveyed} from './survey.js'
import {clearOf,turned} from './valois.js'
import {loire} from './loire.js'
import {arc,ASHLAR,BRICK,CLOTH,IRON,LEAVES,PLAIN,PLASTER,RUBBLE,SLATE,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs from the avenue through the court to the garden
// in the east, v to the south. The zero lies 48 m above the sea, in the court of honour; the south yard is 1.8 m lower.
const D=turned(0,0,83.5),{P,F,box,ring,bear}=D,at=(u,y,v)=>{const [x,z]=P(u,v);return [x,y,z]}
const WALL='#ccbea2',STONE='#e4dfd1',SHADE='#c2b698',PANE='#eceae2',SLATES='#666b72',LEAD='#868d92',RED='#b98a7a',SCHIST='#a0948a',ROUGH='#b3aa97',HEDGE='#48633a',YEW='#4d6137',GRAVEL='#d9bd92',GREEN='#6f8049',DARK='#4a4640'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-46,-78],[24,-66],[36,-10],[36,8],[16,20],[16,46],[-26,50],[-46,20]],[[-46,-102],[14,-110],[14,-84],[-46,-80]]]
const story=(name,text)=>({item:{name,text}}),inks={wall:WALL,stone:STONE,shade:SHADE,pane:PANE,slate:SLATES,lead:LEAD,brick:RED}
const BASINS=[[-90,-46],[-81,18]],WAY=(pts,w)=>pts.slice(1).map((b,i)=>{const a=pts[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2];return [[a[0]+n[0],a[1]+n[1]],[b[0]+n[0],b[1]+n[1]],[b[0]-n[0],b[1]-n[1]],[a[0]-n[0],a[1]-n[1]]]})
const WAYS=[...WAY([[-53.5,-78],[-47.5,-20],[-41.5,40],[-38,72]],7.4),...WAY([[-150,-5],[-100,-11.8],[-46,-19.2]],8),...WAY([[-130,-62],[-52,-74]],4),...WAY([[-112,-19.6],[-53,-28]],2.2),...WAY([[-112,-.6],[-50,-9.6]],2.2),...WAY([[-100,42],[-42,35]],3),...WAY([[-52,-77],[4,-84]],4.4),...WAY([[30,-52],[33.5,-12]],9),...WAY([[36,-50],[92,-58]],2.4),...WAY([[93,-58],[99,-24]],3),...WAY([[42,-15],[99,-25]],2.6)]

function more(k,ground,p,data){
  for(const q of WAYS)pave(data,q);pave(data,ring([[-42,-29],[-28,-29],[-28,-23],[-42,-23]]));pave(data,ring([[-22,-78],[4,-78],[4,-48],[-22,-48]]));pave(data,ring([[-21,-5],[1,-5],[1,18],[-21,18]]));pave(data,ring([[32,-12],[40,-12],[40,28],[32,24]]))
  k.using({ink:WALL,kind:PLASTER},()=>{
    const t=loire(k,D,inks);court(k,t);main(k,t);wings(k,t);corners(k,t);stables(k,t);salon(k,t);yards(k,t);terrace(k,t);commons(k,t);parterre(k,t,ground)
  })
}
const low=(o={})=>({hood:'none',rim:.2,rows:4,...o}),seg=(o={})=>low({rim:.26,...o})
/** A low wall along points of the plan. */
function line(k,pts,y0,y1,w,{ink=ROUGH,kind=RUBBLE,cope=STONE}={}){
  for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),r=e=>{const n=[-(b[1]-a[1])/l*e,(b[0]-a[0])/l*e],d=[(b[0]-a[0])/l*e*.9,(b[1]-a[1])/l*e*.9];return ring([[a[0]-d[0]-n[0],a[1]-d[1]-n[1]],[b[0]+d[0]-n[0],b[1]+d[1]-n[1]],[b[0]+d[0]+n[0],b[1]+d[1]+n[1]],[a[0]-d[0]+n[0],a[1]-d[1]+n[1]]])};k.using({ink,kind},()=>k.solid(r(w/2),y0,y1));if(cope)k.using({ink:cope,kind:PLAIN,loose:true},()=>k.solid(r(w/2+.07),y1,y1+.12))}
}
/** Chimneys of brick with corners and crown of stone, and pots of clay. */
function stack(k,t,u,v,l,w,y0,y1){
  t.flue(u,v,l,w,y0,y1-.4);t.loose(STONE,PLAIN,()=>{for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])k.solid(box(u+a*(l/2-.12)-.15,v+b*(w/2-.12)-.15,u+a*(l/2-.12)+.15,v+b*(w/2-.12)+.15),y0,y1-.6);k.solid(box(u-l/2-.14,v-w/2-.14,u+l/2+.14,v+w/2+.14),y1-.65,y1-.38)})
  t.loose('#b9805f',PLAIN,()=>{for(const q of [-.27,.27]){const [x,z]=P(u+(l>w?l*q:0),v+(l>w?0:w*q));k.cone(x,z,.17,.13,y1-.35,y1+.4,8)}})
}
/** Cornice with small blocks under it. */
const cornice=(t,f,E,a=0,b=f.long)=>{t.belt(f,[[E-.62,.14,.1],[E-.26,.26,.32]],a,b);t.loose(STONE,PLAIN,()=>{const n=Math.round((b-a)/.75);for(let i=0;i<n;i++){const c=a+(i+.5)*(b-a)/n;t.block(f,c-.13,c+.13,E-.48,E-.26,.24)}})}
/** Corner strips of banded stone. */
const strip=(t,f,u,w,y0,y1)=>t.loose(STONE,PLAIN,()=>{for(let y=y0;y<y1-.1;y+=.52)t.block(f,u-w/2,u+w/2,y,Math.min(y1,y+.46),.12);t.block(f,u-w/2,u+w/2,y0,y1,.05)})
/** Lower slope of a mansard roof all round, from the eaves to a smaller box. */
function skirt(k,t,[u0,v0,u1,v1],y,Y,inset=.75,over=.3){
  const q=(e,h)=>[[u0-e,v0-e],[u1+e,v0-e],[u1+e,v1+e],[u0-e,v1+e]].map(([u,v])=>at(u,h,v)),a=q(over,y-.1),b=q(-inset,Y)
  k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<4;i++){const j=(i+1)%4;t.o.up(a[i],a[j],b[j],b[i])}k.polygon(a);k.polygon([...a].reverse())})
  t.loose(LEAD,PLAIN,()=>{for(let i=0;i<4;i++){const j=(i+1)%4;k.beam([b[i][0],Y,b[i][2]],[b[j][0],Y,b[j][2]],.16,.14)}});return [u0+inset,v0+inset,u1-inset,v1-inset]
}
const arched={side:.24,foot:.1,head:.08,top:'arc',crest:.42,deep:1.6}

function court(k,t){
  const {loose}=t
  k.using(story(['Court of honour','Ehrenhof'],['The court opens to the west towards the avenue. Low walls with small arches, dry ditches, two lions and an iron gate close it off.','Der Hof öffnet sich nach Westen zur Allee. Niedrige Mauern mit kleinen Bögen, trockene Gräben, zwei Löwen und ein Eisentor schließen ihn ab.']),()=>{
    k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(ring([[-25.8,-39.2],[15,-39.2],[15,-13.4],[-25.8,-13.4],[-25.8,-22.5],[-28,-24],[-31.4,-24],[-31.4,-28],[-28,-28],[-25.8,-29.6]]),-3,.03,{top:[GRAVEL,CLOTH]}))
    // Inner walls: a balustrade of little arches.
    for(const [a,b] of [[-38,-29.8],[-22.3,-14]]){const f=t.west(-25.9,a,b),n=Math.round((b-a)/.95),W=(b-a)/n,op=Array.from({length:n},(_,i)=>[f.at((i+.5)*W),.12,'round',.46,.6,.3,'dark']);k.using({ink:STONE,kind:PLAIN},()=>k.solid(box(-25.9,a,-25.55,b),-.2,.85,{openings:op}));loose(STONE,PLAIN,()=>k.solid(box(-26,a,-25.45,b),.85,1)) }
    line(k,[[-25.7,-29.8],[-26.6,-28.6],[-28,-28.1]],-.5,.85,.34,{ink:STONE,kind:PLAIN});line(k,[[-25.7,-22.3],[-26.6,-23.6],[-28,-24]],-.5,.85,.34,{ink:STONE,kind:PLAIN})
    line(k,[[-31.2,-28.4],[-33,-29.8],[-33,-44]],-2.4,.55,.55);line(k,[[-31.2,-23.8],[-33,-22.2],[-32.6,-7.4]],-2.4,.55,.55)
    // Gate of iron with a gilded crest between lattice piers.
    const beam=(a,b,w)=>k.beam(at(...a),at(...b),w)
    loose('#6b5545',IRON,()=>{for(const v of [-27.7,-24.4]){for(const [a,b] of [[-.2,-.2],[.2,-.2],[.2,.2],[-.2,.2]])beam([-28+a,0,v+b],[-28+a,3.5,v+b],.06);for(let i=0;i<5;i++){const y=.2+i*.65;for(const q of [-.2,.2])beam([-28+q,y,v-.2],[-28+q,y+.65,v+.2],.04)}}beam([-28,3.5,-27.9],[-28,3.5,-24.2],.1);beam([-28,3.25,-27.9],[-28,3.25,-24.2],.06)
      for(const s of [-1,1]){const v=s<0?-27.5:-24.6;for(let i=0;i<8;i++)beam([-28+i*.2,.1,v],[-28+i*.2,2.4,v],.035);beam([-28,2.4,v],[-26.5,2.4,v],.05);beam([-28,.25,v],[-26.5,.25,v],.05)}})
    loose('#c9a04a',IRON,()=>{for(let i=0;i<13;i++){const v=-27.8+i*.3;beam([-28,3.5,v],[-28,3.75+(i%3===0?.25:0),v],.06)}})
    // Lions on blocks of stone.
    for(const v of [-29,-23.1]){const [x,z]=P(-31.6,v);loose(STONE,PLAIN,()=>{k.solid(box(-32.2,v-.5,-31,v+.5),-.5,.95);k.solid(box(-32,v-.28,-31.2,v+.28),.95,1.35);k.cone(x,z,.34,.24,1.3,1.85,8);const [a,b]=P(-31.85,v);k.cone(a,b,.2,.27,1.75,2,8);k.cone(a,b,.27,.08,2,2.28,8);for(const s of [-.18,.18])k.solid(box(-32.15,v+s-.07,-32,v+s+.07),.95,1.8)})}
    // Clipped bushes in pots.
    for(const u of [-21.6,-16.8,-10.6,-5.2,.2])for(const v of [-37,-15.2]){const [x,z]=P(u,v);loose('#b9805f',PLAIN,()=>k.cone(x,z,.34,.48,0,.75,8));loose(HEDGE,LEAVES,()=>{k.cone(x,z,.45,.75,.7,1.15,9);k.cone(x,z,.75,.6,1.15,1.6,9);k.cone(x,z,.6,.08,1.6,1.95,9)})}
  })
}

function main(k,t){
  const {loose,block}=t,a=14.6,b=23.3,N=-37.6,S=-16.6,E=7,C=-27.1,w=t.west(a,N,S),e=t.east(b,N,S),c=w.c(C),axes=[-8.6,-2.8,2.8,8.6]
  k.using(story(['Main building','Hauptbau'],['The house was begun in 1632. Its court front mixes rough brown schist with white limestone; a goddess stands in a niche between the dormers above the door.','Das Haus wurde 1632 begonnen. Seine Hoffront mischt rauen braunen Schiefer mit weißem Kalkstein; zwischen den Gauben über der Tür steht eine Göttin in einer Nische.']),()=>{
    const op=[],oe=[]
    for(const q of axes){op.push(...t.framed(w,C+q,.15,1.35,2.5,low({rows:5,rim:.1})),...t.framed(w,C+q,3.95,1.35,2.45,low({rows:5,rim:.1})));}
    for(const q of [-8.6,-4.3,0,4.3,8.6])oe.push(...t.framed(e,C+q,.35,1.35,2.6,low({rows:5,rim:.1})),...t.framed(e,C+q,3.95,1.35,2.3,low({rows:5,rim:.1})))
    op.push([w.at(c),.1,'rect',1.5,2.7,.4,'pane'],...t.win(w,C,3.95,1.4,2.5,low({rows:5,round:true,rim:.3})));t.bars(w,c,.1,1.5,2.7,.4,4,4)
    k.using({ink:SCHIST,kind:RUBBLE},()=>k.solid(box(a,N,b,S),-1,E,{openings:[...op,...oe]}))
    // White stone fills the middle and the strips at the outer axes.
    loose(STONE,ASHLAR,()=>{for(const q of [-1,1]){block(w,c+q*1.45-.5,c+q*1.45+.5,.1,E-.6,.03);block(w,c+q*8.6-1.15,c+q*8.6-.77,.1,E-.6,.03);block(w,c+q*8.6+.77,c+q*8.6+1.15,.1,E-.6,.03);block(w,c+q*10.1-.35,c+q*10.1+.35,.1,E-.6,.05)}for(const q of [0,...axes])block(w,c+q-1.05,c+q+1.05,2.85,3.75,.04)})
    cornice(t,w,E);cornice(t,e,E);t.belt(w,[[-.2,.3,.1]]);t.belt(e,[[3.2,.2,.08]])
    // Porch with columns and a balcony.
    loose(STONE,PLAIN,()=>{for(const q of [-1.3,1.3]){const [x,z]=w.at(c+q,.62);k.cone(x,z,.27,.27,.03,.35,12);k.cone(x,z,.2,.17,.35,2.85,12);k.cone(x,z,.17,.28,2.85,3.05,12);block(w,c+q-.28,c+q+.28,.03,3.05,.12)}block(w,c-1.75,c+1.75,3.05,3.55,.95);block(w,c-1.95,c+1.95,3.55,3.8,1.15)})
    loose('#5d6c74',IRON,()=>{const s=(u,o,y)=>t.spot(w,u,o,y);for(const y of [3.9,4.8])k.beam(s(c-3.7,.55,y),s(c+3.7,.55,y),.06);for(let i=0;i<=26;i++){const u=c-3.7+i*7.4/26;k.beam(s(u,.55,3.85),s(u,.55,4.8),.035)}for(const u of [c-3.7,c+3.7])k.beam(s(u,0,4.8),s(u,.55,4.8),.05)});loose(STONE,PLAIN,()=>{for(const q of [-1,1])block(w,c+q*2.8-.95,c+q*2.8+.95,3.65,3.8,.62)})
    t.across(a,N,b,S,E,12.7,{mid:19,over:.4,e0:0,e1:0});for(const v of [S,N])t.point(...P(19,v),12.7,1.3)
    const d={w:1.15,h:1.75,side:.42,foot:.35,head:.3,top:'ped',crest:.5,out:.1};for(const q of axes)t.dorm(w,C+q,E,d);for(const q of [-8.8,-2.9,1.6,9])t.dorm(e,C+q,E,d)
    // The niche with the statue.
    const g=w.part(c-1,c+1,.12);k.using({ink:STONE,kind:ASHLAR},()=>k.solid([g.at(0),g.at(2),g.at(2,-1.6),g.at(0,-1.6)],E-.5,9.5,{openings:[[g.at(1),E+.55,'round',1.05,1.85,.6,'dark']]}));loose(STONE,PLAIN,()=>{t.slab(g,t.arcs(1,9.5,2.3,.85),.12,-1.4);block(g,-.2,2.2,9.4,9.6,.2,-.3);const p=g.at(1,-.28);t.m.figure(p[0],E+.6,p[1],1.55,{turn:bear(270)});const [x,z]=g.at(1,-.1);k.cone(x,z,.1,.2,10.35,10.7,7);k.cone(x,z,.2,.03,10.7,11,7)});loose(DARK,PLAIN,()=>block(w,c-.45,c+.45,E-.35,E+.05,.36))
    stack(k,t,19.3,-32.5,1.1,.8,11.5,14.4)
  })
  // Pavilions at both ends, each under two roofs, and the turrets in the corners of the court.
  k.using(story(['Pavilions and turrets','Pavillons und Türmchen'],['A grandson of Gabriel Constantin remodelled the house and set little towers with battlements and a small dome into the corners of the court.','Ein Enkel von Gabriel Constantin gestaltete das Haus um und setzte kleine Türme mit Zinnen und flacher Kuppel in die Ecken des Hofes.']),()=>{
    for(const [v0,v1,tv,s] of [[-47,-37.4,-39.2,-1],[-16.8,-7,-14.7,1]]){
      const E=8,f=s<0?t.south(v1,9.5,14.6):t.north(v0,9.5,14.6),o=s<0?t.north(v0,9.5,b):t.south(v1,9.5,b),e=t.east(b+.3,v0,v1),op=[...t.win(f,13.7,.2,.7,2.2,low({cols:2})),...t.win(f,13.7,4,.7,2,low({cols:2}))]
      if(s<0)for(const u of [12,17,21])op.push(...t.framed(o,u,1.2,1.2,2.2,low({rim:.1})),...t.framed(o,u,4.7,1.2,2,low({rim:.1})));for(const v of s<0?[-44.5,-40.2]:[-14.2])op.push(...t.framed(e,v,.6,1.3,2.5,low({rim:.1,rows:5})),...t.framed(e,v,4.4,1.3,2.2,low({rim:.1})))
      const B=b+.3,q0=s<0?v0:v0+3.2,q1=s<0?v1-3.2:v1;k.solid(ring(s<0?[[9.5,v0],[B,v0],[B,v1],[13.3,v1],[13.3,q1],[9.5,q1]]:[[9.5,q0],[13.3,q0],[13.3,v0],[B,v0],[B,v1],[9.5,v1]]),-2,E,{openings:op});cornice(t,e,E);if(s<0)cornice(t,o,E);t.belt(f,[[E-.3,.3,.25]])
      t.across(9.5,q0,15.5,q1,E,12.5,{e0:2.6,e1:2.6});t.across(13.3,v0,B,v1,E,12.9,{e0:3.2,e1:3.2,mid:19.2});for(const v of [v0+3.2,v1-3.2])t.point(...P(19.2,v),12.9,1.2);for(const v of [q0+2.6,q1-2.6])t.point(...P(12.5,v),12.5,1)
      const [x,z]=t.tower(11.3,tv,2.05,-1,7.9,[[s<0?215:325,.1,1,2.3,{...low({round:true,rim:.24}),door:false}],[s<0?215:325,3.7,.95,1.9,low({rows:4})],[s<0?215:325,6.4,.7,.7,{ring:true}]],{ink:STONE,kind:ASHLAR,n:28})
      loose(STONE,PLAIN,()=>{k.cone(x,z,2.08,2.18,3.05,3.25,28);for(let i=0;i<16;i++){const h=i/16*6.2832,p=r=>[x+Math.cos(h)*r,z+Math.sin(h)*r],[m,n]=p(2.15);k.beam([m,7.45,n],[p(2.4)[0],7.95,p(2.4)[1]],.24,.3)}k.cone(x,z,2.42,2.42,7.9,8.35,28);for(let i=0;i<8;i++){const h=i*45;k.solid([...arc(x,z,2.42,h,h+26,4),...arc(x,z,2.12,h,h+26,4).reverse()],8.3,8.95)}})
      t.o.bell(x,z,[[1.95,8.3],[1.75,8.95],[1.2,9.5],[.05,9.8]],{n:20});t.point(x,z,9.75,.8)
    }
    stack(k,t,18.5,-39.9,1.1,.9,11,14.6);stack(k,t,9.9,-43.9,.9,1.2,9,13.4);stack(k,t,15.9,-10.9,.9,1.3,9,14);stack(k,t,22,-14,1,1,9,13.8);stack(k,t,22.2,-45,.9,.9,9,12.6)
  })
}

function wings(k,t){
  const {m}=t,E=6.7
  k.using(story(['Court wings','Hofflügel'],['Two long wings of plaster and pale stone lead from the house to the corner pavilions. Round windows stand between the tall ones.','Zwei lange Flügel aus Putz und hellem Stein führen vom Haus zu den Eckpavillons. Zwischen den hohen Fenstern sitzen ovale.']),()=>{
    for(const [v0,v1,mid,top,s] of [[-46.6,-38.6,-42.6,10.2,-1],[-13.8,-5.4,-9.6,10.4,1]]){
      const a=-17.6,b=9.6,f=s<0?t.south(v1,a,b):t.north(v0,a,b),g=s<0?t.north(v0,a,b):t.south(v1,a,b),op=[],og=[],y0=s<0?.9:-1.4
      for(let i=0;i<9;i++){const u=-15.9+i*2.85;if(i%2===0){op.push(...t.framed(f,u,3.7,1.15,1.85,low({rim:.1})),i===4?[f.at(f.c(u)),.05,'segment',1.2,2.5,.35,'door']:t.framed(f,u,.45,1.15,2,low({rim:.1}))[0])}else{m.oval(f,f.c(u),4.75,.42,.6);if(i%4===3)op.push(...t.framed(f,u,.45,1.05,2,low({rim:.1})))}}
      for(let i=0;i<8;i++){const u=-15.8+i*3.2;og.push(...t.framed(g,u,y0+.2,1.15,2.1,low({rim:.1})),...t.framed(g,u,3.9,1.15,1.8,low({rim:.1})))}
      k.solid(box(a,v0,b,v1),-3,E,{openings:[...op.filter(Boolean),...og]});cornice(t,f,E);t.belt(g,[[E-.3,.3,.25]]);t.belt(f,[[3.1,.18,.05]]);t.along(a-.1,v0,b+1,v1,E,top,{mid,over:.35})
      for(const u of s<0?[-14.2,-10.3,-6.6,-1.5,5]:[-15.4,-10.7,-5,.3,7.4])t.dorm(g,u,E,{w:1.05,h:1.25,side:.3,foot:.35,head:.15,top:'arc',crest:.45,out:-.25})
      for(const u of s<0?[-7.6,1.5]:[-16.5,-7.5,3.5])stack(k,t,u,mid+(s<0?-.6:.3),1.2,.8,8.8,12.2)
    }
  })
}

/** The corner pavilions: their fronts to the avenue curve inward. s is -1 for the north one, 1 for the south one. */
function corners(k,t){
  const {loose,block,m}=t
  k.using(story(['Corner pavilions','Eckpavillons'],['The two pavilions at the entrance curve inward, so that the forecourt opens like a funnel. They were built in the 18th century together with the stables.','Die beiden Pavillons am Eingang schwingen nach innen, sodass sich der Vorplatz wie ein Trichter öffnet. Sie entstanden im 18. Jahrhundert zusammen mit den Ställen.']),()=>{
    for(const s of [-1,1]){
      const E=8.4,X=-32.1,R=7.5,V=s<0?-37.9:-13.9,I=s<0?-38.6:-13.8,O=s<0?-46.6:-5.4,B=-17.4,cv=(r,h)=>[X+Math.sin(h)*r,V+s*Math.cos(h)*r]
      // Points of the curve from the stables to the court, with a flat piece in the middle for the windows.
      const H=[0,14,28,62,76,90].map(d=>d*Math.PI/180),run=(r,e)=>[[X-(e?.1:0),O+s*e],...H.map((h,i)=>i===1?cv(r,0).map((q,j)=>(q+cv(r,H[2])[j])/2):cv(r,h)).map(([u,v],i)=>i===5?[u,I-s*e]:i===0?[u-(e?.1:0),v]:[u,v]),[B+e,I-s*e],[B+e,O+s*e]],R0=run(R,0),A=run(R-.42,.42)
      const f=s<0?F(...R0[3],...R0[4]):F(...R0[4],...R0[3]),c=f.long/2,g=s<0?t.south(I,R0[6][0],B):t.north(I,R0[6][0],B),L=g.long,op=[...t.win(f,c,1,1.3,1.9,low({rim:.3})),...t.win(f,c,4.15,1.3,2,low({rim:.3}))],q=s<0?[1.95,5]:[L-1.95,L-5]
      op.push([g.at(q[0]),.08,'segment',1.25,2.7,.35,'door'],...t.win(g,q[1],.5,1.25,2.2,low({rim:.3})));for(const u of q){op.push(...t.win(g,u,4,1.25,2.05,low({rim:.3})));m.oval(g,u,7.05,.5,.4)}
      k.solid(ring(s<0?R0:[...R0].reverse()),-3,E,{openings:op})
      loose(STONE,PLAIN,()=>{for(const y of [1,4.15])block(f,c-.95,c+.95,y+2.2,y+2.6,.12);block(f,c-1.15,c+1.15,6.85,7.05,.35);for(const u of [c-1,c+1])block(f,u-.13,u+.13,6.45,6.85,.25);block(f,c-.85,c+.85,3.95,4.12,.3)});m.balustrade(f,c-.75,c+.75,4.12,{h:.62,step:.24,out:.16,ink:STONE,pier:.12})
      // Belts and cornice follow the curve piece by piece.
      const face=i=>s<0?F(...R0[i],...R0[i+1]):F(...R0[i+1],...R0[i]);for(let i=1;i<6;i++){const h=face(i);t.belt(h,[[3.4,.2,.07]]);cornice(t,h,E)}t.belt(g,[[3.4,.2,.07]]);cornice(t,g,E)
      strip(t,g,s<0?.5:L-.5,.95,-2.2,E-.65);strip(t,g,s<0?L-.45:.45,.85,-.2,E-.65);{const h=face(5);strip(t,h,h.long/2,h.long*.95,-2.2,E-.65);const l=face(1);strip(t,l,l.long/2,l.long*.9,-1.4,E-.65)}
      // The roof rises from the curved eaves to one point, with a short ridge to the wing.
      const top=[-23.7,12.4,s<0?-43.3:-8.6],T=at(...top),r=A.map(([u,v])=>at(u,E-.02,v)),n=r.length
      k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<n;i++){const a=r[i],b=r[(i+1)%n];if(s<0)t.o.up(a,b,T,T);else t.o.up(b,a,T,T)}});loose(LEAD,PLAIN,()=>{for(const i of [1,6,7,8,0])k.beam([r[i][0],r[i][1]+.04,r[i][2]],[T[0],T[1]+.02,T[2]],.16,.12);for(let i=1;i<n-1;i++)k.beam(r[i],r[i+1],.14,.16)})
      k.solid(ring((s<0?A:[...A].reverse())),E-.12,E-.02);t.point(T[0],T[2],12.3,2.1);stack(k,t,-20.6,s<0?-45.4:-6.4,1.6,.9,8.5,s<0?13:13.2);stack(k,t,-24.6,s<0?-46.2:-5.6,.9,.7,8.3,12.2)
    }
  })
}

function stables(k,t){
  const {loose,block,m}=t
  k.using(story(['Stable wings','Stallflügel'],['Gabriel-Félix Constantin added the stables in the 18th century. An archway under a gable leads through each wing into a yard.','Gabriel-Félix Constantin ließ im 18. Jahrhundert die Ställe anbauen. Durch jeden Flügel führt ein Torbogen unter einem Giebel in einen Hof.']),()=>{
    for(const [a,b,v0,v1,c,E,Y,top,g0] of [[-33.2,-23.7,-78,-46.4,-61.2,4.5,7,10.5,-.4],[-30.6,-21.3,-5.6,24.6,9.8,3.9,6.5,9.6,-.8]]){
      const s=v0<-40?-1:1,w=t.west(a,v0,v1),e=t.east(b,v0,v1),u=w.c(c),op=[[w.at(u),g0,'round',2.6,3.7,1.4,'dark']],oe=[[e.at(e.c(c)),s<0?.6:-1.8,'round',2.6,3.6,1,'dark']],near=[4.4,7.9,11.4],far=[4.6,8.2,11.8]
      // North wing: tall windows cut through the eaves beside the pavilion, small ones beyond the arch.
      for(const q of near){const v=c-s*q;if(s<0)op.push(...t.win(w,v,.3,1.1,.9,low({rows:2})));else op.push(...t.win(w,v,.5,1.15,1.95,seg()))}for(const q of far)op.push(...t.win(w,c+s*q,s<0?.7:.5,1.15,1.95,seg()))
      for(let i=0;i<8;i++){const v=v0+2.6+i*(v1-v0-5.2)/7;if(Math.abs(v-c)>2.2)oe.push(...t.win(e,v,s<0?1.4:-.8,1.1,1.8,seg()))}
      k.solid(box(a,v0,b,v1),-4,E,{openings:[...op,...oe]});for(const f of [w,e])t.belt(f,[[E-.3,.3,.22]],0,f.long);const [u0,V0,u1,V1]=skirt(k,t,[a,v0,b,v1],E,Y);t.across(u0,V0,u1,V1,Y,top,{e0:4,e1:s<0?0:4,over:.12});if(s<0)t.end(t.south(V1,u0,u1),Y,top-.1)
      if(s<0)for(const q of near)t.dorm(w,c+q,2.55,{...arched,w:1.1,h:2.5,foot:.2,out:.52,deep:2});else for(const q of near)t.dorm(w,c-q,E+.35,{...arched,w:.95,h:.95,out:.24})
      for(const q of far)t.dorm(w,c+s*q,E+.35,{...arched,w:.95,h:.95,out:.24});for(let i=0;i<6;i++){const v=v0+4+i*(v1-v0-8)/5;t.dorm(e,v,E+.3,{...arched,w:.95,h:1.15,out:.24})}
      // The arch of stone with its gable.
      const p=w.part(u-2.5,u+2.5,.3);k.using({ink:STONE,kind:ASHLAR},()=>k.solid([p.at(0),p.at(5),p.at(5,-1.3),p.at(0,-1.3)],-2,E+.25,{openings:[[p.at(2.5),g0,'round',2.6,3.7,1.2,'dark']]}));loose(STONE,PLAIN,()=>{m.arch(p,2.5,g0+2.4,g0+2.4,1.3,.35,.1,12);block(p,-.2,5.2,E+.1,E+.35,.25,-1.3);t.slab(p,[[-.2,E+.35],[5.2,E+.35],[2.5,E+2.15]],.12,-1.2);for(const q of [-.25,5.25])k.beam(t.spot(p,q,.05,E+.42),t.spot(p,2.5,.05,E+2.25),.45,.18);for(const q of [.35,4.65])block(p,q-.35,q+.35,-1,E+.1,.1)})
      m.oval(w.part(u-2.5,u+2.5,.43),2.5,E+1,.36,.36);t.hip([p.at(-.1,0),p.at(-.1,-3.4),p.at(5.1,-3.4),p.at(5.1,0)],p.at(2.5,0),p.at(2.5,-3.4),E+.38,E+2.15,{over:.05,gables:[1,1]})
      if(s<0){stack(k,t,-26,-52,1,.8,9,12.6)}else{stack(k,t,-28.9,1.2,1.4,.9,6.5,11.4);stack(k,t,-29.6,20,1.1,1,5.4,11.6)}
    }
  })
  // Hedges before the stables.
  loose(HEDGE,LEAVES,()=>{for(const [a,b,c,d,h] of [[-39,-78,-35.4,-62.8,1.8],[-38.6,-59.6,-34.8,-44,1.7],[-37.4,-6.6,-33,9,1],[-36.4,11.6,-32.4,35,.8]])k.solid(box(a,b,c,d),-3,h)})
}

function salon(k,t){
  const {loose,block,m}=t,E=6.3,S=2.1
  k.using(story(['Marble salon and rotunda','Marmorsalon und Rotunde'],['The great marble salon was made in 1779 by Italian artists; the musicians played in the dome above it. The round dining room by the architect Camut followed around 1900.','Den großen Marmorsalon schufen 1779 italienische Künstler; die Musiker spielten in der Kuppel darüber. Der runde Speisesaal des Architekten Camut kam um 1900 dazu.']),()=>{
    const s=t.south(S,6.6,31.6),e=t.east(31.6,-8.4,S),n=t.north(-8.4,23.6,31.6),w=t.west(6.6,-7,S),tall=low({round:true,rows:6,rim:.26,sill:false}),op=[...[8.4,11].flatMap(u=>t.win(s,u,.35,1.35,3.6,tall)),...[22.6,25.6,28.6].flatMap(u=>t.win(s,u,.35,1.5,3.6,tall)),...[-5.8,-.6].flatMap(v=>t.win(e,v,.35,1.5,3.6,tall)),...t.win(n,27.6,.35,1.5,3.6,tall),...t.win(w,-2.5,.8,1.3,2.6,low())]
    k.using({ink:STONE,kind:ASHLAR},()=>{k.solid(box(6.6,-7.1,23.6,S),-3,E,{openings:op});k.solid(box(23.6,-8.4,31.6,S),-3,E,{openings:op})});for(const f of [s,e,n,w])cornice(t,f,E);loose(STONE,PLAIN,()=>{for(const u of [6.9,9.7,12.4,21.2,24.1,27.1,30.1,31.3]){block(s,s.c(u)-.28,s.c(u)+.28,.05,E-.65,.16);block(s,s.c(u)-.36,s.c(u)+.36,E-.95,E-.65,.24)}for(const v of [-8.1,-3.2,1.8])block(e,e.c(v)-.28,e.c(v)+.28,.05,E-.65,.16)})
    // Roofs: a low one in the west, zinc in the middle, a steep hip in the east.
    t.across(6.6,-7.2,12.8,S,E,9,{e0:0,e1:2.9});loose('#a3aaad',PLAIN,()=>k.solid(box(12,-7.4,21.4,S-.2),E-.1,7.6));t.hip([P(31.6,-8.4),P(31.6,S),P(20.6,S),P(20.6,-8.4)],P(26.2,-4.6),P(26.2,-1.8),E,10.7,{over:.35})
    // The rotunda with its dome.
    const X=17,Z=1.1,R=3.75,l=[];for(const h of [128,180,232])l.push([h,.35,1.55,3.7,tall]);const [x,z]=t.tower(X,Z,R,-2,E+.6,l,{ink:STONE,n:40});loose(STONE,PLAIN,()=>{k.cone(x,z,R+.05,R+.35,E+.1,E+.45,40);k.cone(x,z,R+.35,R+.35,E+.45,E+.65,40);for(const h of [102,154,206,258]){const f=(bear(h))*Math.PI/180,c=[x+Math.sin(f)*(R+.5),z-Math.cos(f)*(R+.5)];k.cone(c[0],c[1],.3,.3,.1,.4,12);k.cone(c[0],c[1],.23,.19,.4,E-.3,12);k.cone(c[0],c[1],.19,.34,E-.3,E+.05,12)}k.cone(x,z,R+.85,R+.85,E+.02,E+.2,40)})
    t.o.bell(x,z,[[R+.3,E+.6],[R*.98,E+1.4],[R*.84,E+2.4],[R*.55,E+3.2],[.1,E+3.7]],{n:32});t.point(x,z,E+3.65,.9)
    // Curved steps to the terrace.
    k.using({ink:STONE,kind:PLAIN},()=>{for(let i=0;i<3;i++){k.solid(arc(x,z,R+2.4-i*.45,0,360,40),-1,.12+i*.09);k.solid(box(6.8,S-.2,31.4,S+1.7-i*.4),-1,.12+i*.09)}})
  })
}

function yards(k,t){
  const {loose,block}=t
  k.using(story(['Service yards','Wirtschaftshöfe'],['Low ranges for work and stores close the south yard. They are seen in the aerial picture and from afar; their windows are estimated.','Niedrige Bauten für Arbeit und Vorräte schließen den Südhof. Sie sind im Luftbild und von weitem zu sehen; ihre Fenster sind geschätzt.']),()=>{
    const A=t.north(17.6,-10,8.6),B=t.north(18.7,-21.3,-10),C=t.south(45.4,-29.6,8.6),N=t.north(35.2,-29.6,8.6),W=t.west(-29.6,35.2,45.4),V=t.east(7,24,36),wood=(f,u,y,w,h)=>[f.at(f.c(u)),y,'segment',w,h,.3,'door']
    k.solid(box(-10,17.6,8.6,24.4),-4,3.8,{openings:[wood(A,-7.6,-1.7,1.3,2.4),wood(A,3.4,-1.7,1.3,2.4),...[-4.6,-1.6,1,5.6].flatMap(u=>t.win(A,u,-.7,1,1.6,seg()))]});t.along(-10,17.6,8.6,24.4,3.8,6.8,{e1:3.4});t.belt(A,[[3.5,.25,.18]])
    k.solid(box(-21.4,18.7,-9.9,24.2),-4,2.2,{openings:[-19,-15.6,-12.2].map(u=>wood(B,u,-1.7,2.2,2.6))});t.along(-21.6,18.7,-9.8,24.2,2.2,4.4)
    k.solid(box(1,24.3,7,35.4),-4,3.1,{openings:[27,30.5,33.5].flatMap(v=>t.win(V,v,-.4,1,1.5,seg()))});t.across(1,23,7,37,3.1,5.4)
    k.solid(box(-29.6,35.2,8.6,45.4),-6,3.7,{openings:[...[-26,-18,-10,-2,5].flatMap(u=>[wood(C,u,-2.9,1.8,2.8)]),...[-22,-14,-6,2].flatMap(u=>t.win(C,u,-1,1,1.5,seg())),...[-24,-16,-8].map(u=>wood(N,u,-2.6,1.8,2.7)),...t.win(W,40.3,-.6,1.1,1.7,seg())]});for(const f of [C,N,W])t.belt(f,[[3.4,.25,.18]]);t.along(-29.6,35.2,8.6,45.4,3.7,7.2,{e0:4.6});t.end(t.east(8.6,35.2,45.4),3.7,7.1)
    stack(k,t,3.2,23.4,.9,.8,5,8.4);line(k,[[-29.9,24.8],[-29.9,35]],-4,-.2,.5)
    // North yard: the round lawn, a narrow shed on its east side and the house at the corner to the garden.
    const [x,z]=P(-9.5,-61.2);k.using({ink:GREEN,kind:LEAVES},()=>k.cone(x,z,4.9,4.8,-.5,1.02,32))
    const H=t.west(3.2,-78,-55.5);k.solid(box(3.2,-78,9.6,-55.5),-1,4.4,{openings:[-75,-70.5,-66,-61.5,-58].map(v=>wood(H,v,.9,1.7,2.5))});t.across(3.2,-78,9.6,-55.5,4.4,6.6)
    const e=t.east(30.4,-57,-46.6),n=t.north(-57,22.7,30.4),op=[];for(const v of [-54.6,-50.6])op.push(...t.framed(e,v,.9,1.2,2.3,low({rim:.1})),...t.framed(e,v,4.3,1.2,1.8,low({rim:.1})));op.push(...t.framed(n,26.5,4.3,1.2,1.8,low({rim:.1})),...t.framed(n,26.5,1.2,1.2,2.2,low({rim:.1})));k.solid(box(22.7,-57,30.4,-46.6),-1,6.9,{openings:op});cornice(t,e,6.9);t.belt(n,[[6.6,.3,.25]]);t.across(22.7,-57,30.4,-46.6,6.9,8.6,{e0:3,e1:3});stack(k,t,25.3,-52,.8,.8,7.6,10)
  })
}

function terrace(k,t){
  const {loose,block,m}=t
  k.using(story(['Terrace garden','Terrassengarten'],['Before the round dining room lies a garden with a small basin, stone vases and a pergola on columns, high above the meadow in the south.','Vor dem runden Speisesaal liegt ein Garten mit kleinem Becken, Steinvasen und einer Pergola auf Säulen, hoch über der Wiese im Süden.']),()=>{
    k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(7,2,33,24.6),-4,.06,{top:['#a7a49d',CLOTH]}))
    m.balustrade(t.south(24.5,8.8,33),0,24.2,.06,{h:.85,ink:STONE});const [x,z]=P(16.8,12.7),oval=(a,b)=>Array.from({length:20},(_,i)=>{const h=i/20*6.2832;return P(16.8+Math.cos(h)*a,12.7+Math.sin(h)*b)}).reverse()
    k.using({ink:STONE,kind:PLAIN},()=>k.solid(oval(4.3,1.9),-.5,.32));k.water(oval(4,1.6),.36);loose('#8d8a7c',PLAIN,()=>{k.cone(x,z,.6,.35,.2,.9,8);k.cone(x,z,.25,.3,.9,1.3,8);k.cone(x,z,.18,.12,1.3,1.8,8)})
    loose(GREEN,LEAVES,()=>{k.solid(box(26.4,7,28.2,19),0,.13);k.solid(box(12.5,20.4,25.4,22),0,.13)})
    for(const [u,v] of [[24.6,7.6],[24.6,12.2],[24.6,16.8],[13.9,18.8],[18.5,18.8],[23,18.8]]){const [a,b]=P(u,v);loose(STONE,PLAIN,()=>{k.cone(a,b,.34,.2,.06,.35,10);k.cone(a,b,.16,.5,.35,.95,10);k.cone(a,b,.5,.55,.95,1.1,10)});loose('#a85a58',LEAVES,()=>k.cone(a,b,.5,.15,1.1,1.45,8))}
    // Pergola, grown over with leaves.
    loose(STONE,PLAIN,()=>{for(let i=0;i<6;i++)for(const u of [5.6,8.4]){const [a,b]=P(u,3.6+i*2.7);k.cone(a,b,.24,.24,-1,.3,10);k.cone(a,b,.19,.16,.3,2.95,10);k.cone(a,b,.16,.27,2.95,3.15,10)}});loose('#7d6a55',WOOD,()=>{for(const u of [5.6,8.4])k.solid(box(u-.1,3,u+.1,17.6),3.15,3.35)});loose(HEDGE,LEAVES,()=>{k.solid(box(5,3,9,17.5),3.3,4.1);for(let i=0;i<9;i++){const [a,b]=P(i%2?8.7:7.2,3.9+i*1.6);k.cone(a,b,.95,.25,3.9,4.5+(i%3)*.12,8)}});loose(HEDGE,LEAVES,()=>k.solid(box(1.4,1.6,4.4,15.8),-3,1))
    // The garden house at its end, with a statue in a niche.
    const e=t.east(8.9,17.2,24.8);k.using({ink:STONE,kind:ASHLAR},()=>k.solid(box(7.6,17.2,8.9,24.8),-3,3.95,{openings:[[e.at(e.long/2),.8,'round',1.3,2.4,.6,'dark']]}));cornice(t,e,3.95);loose(STONE,PLAIN,()=>{for(const q of [.3,2.5,5.1,7.3])block(e,q-.28,q+.28,.06,3.3,.14);const p=e.at(e.long/2,-.2);m.figure(p[0],.85,p[1],1.8,{turn:bear(90)});for(const q of [2.5,5.1]){const [a,b]=e.at(q,-.3);m.vase?.(a,3.95,b,.8)}})
    // Steps along the garden front.
    k.using({ink:STONE,kind:PLAIN},()=>{k.solid(box(23.2,-38,27.6,-16),-1,.16);for(const v of [-33.4,-27.2,-21.4])k.solid(box(23.2,v-1.6,26,v+1.6),-1,.32)})
  })
}

function commons(k,t){
  const {loose,block,m}=t,E=5.8,Y=8.2,a=-32.8,b=20,N=-98.8,S=-90,g=1.3,f=t.south(S,a,b),n=t.north(N,a,b),w=t.west(a,N,S),op=[],on=[]
  k.using(story(['North outbuildings','Nördliche Nebengebäude'],['A long range with a broken roof stands across the drive. A pavilion with a gable looks to its yard behind.','Jenseits der Zufahrt steht ein langer Bau mit geknicktem Dach. Ein Pavillon mit Giebel blickt auf seinen hinteren Hof.']),()=>{
    for(let i=0;i<12;i++){const u=-30.2+i*4.3,door=i%4===2,F0=door?[f.at(f.c(u)),g-.1,'segment',1.7,2.7,.35,'door']:null;op.push(...(F0?[F0]:t.win(f,u,g+.6,1.15,2,seg())));if(Math.abs(u+7)>6.4)on.push(...(door?[[n.at(n.c(u)),g-.1,'segment',1.7,2.7,.35,'door']]:t.win(n,u,g+.6,1.15,2,seg())));if(i%2===0){t.dorm(f,u,E+.3,{...arched,w:1,h:1.2,out:.24});if(Math.abs(u+7)>7)t.dorm(n,u,E+.3,{...arched,w:1,h:1.2,out:.24})}}
    k.solid(box(a,N,b,S),-1,E,{openings:[...op,...on,...t.win(w,-94.4,g+.6,1.15,2,seg())]});for(const h of [f,n,w])t.belt(h,[[E-.3,.3,.22]]);const q=skirt(k,t,[a,N,b,S],E,Y);t.along(...q,Y,12.2,{e0:3.8,e1:3.8,over:.12})
    const p=[-11.8,-107.6,-2.4,-97],h=t.north(p[1],p[0],p[2]),c=h.long/2;k.solid(box(...p),-1,E,{openings:[[h.at(c),g-.1,'segment',2.4,3.2,.4,'door'],...[-3.1,3.1].flatMap(d=>t.win(h,c+d>0?p[2]-(c+d):0,g+.4,1,2.2,seg()))]});t.belt(h,[[E-.3,.3,.22]]);const r=skirt(k,t,p,E,Y);t.across(r[0],r[1],r[2],r[3]+3,Y,12,{e0:3.2,e1:0,over:.12})
    loose(STONE,PLAIN,()=>{t.slab(h,[[1,E],[h.long-1,E],[c,E+2.6]],.25,-1.2);for(const u of [.9,h.long-.9])k.beam(t.spot(h,u,.1,E+.08),t.spot(h,c,.1,E+2.7),.4,.2);block(h,.8,h.long-.8,E-.05,E+.15,.35)});m.oval(h.part(0,h.long,.26),c,E+1.05,.5,.5)
    for(const [u,v] of [[-29,-92.4],[.4,-96.2],[11,-96.4]])stack(k,t,u,v,.8,.8,9,13)
  })
  loose(HEDGE,LEAVES,()=>{k.solid(box(-39,-88.4,-11,-84.6),-1,2.6);k.solid(box(-2.4,-88.6,18,-85),-1,2.8)})
}

function parterre(k,t,ground){
  const {loose,m}=t
  k.using(story(['French garden','Französischer Garten'],['The garden designer Édouard André laid out lawns with fountains, balustrades and yews clipped to pyramids on both sides of the avenue.','Der Gartengestalter Édouard André legte beiderseits der Allee Rasenflächen mit Springbrunnen, Balustraden und zu Pyramiden geschnittenen Eiben an.']),()=>{
    for(const [cx,cz] of BASINS){const G=ground(cx,cz-7.5),h=-.13,co=Math.cos(h),si=Math.sin(h),shape=e=>{const a=[],L=9.2+e,W=5+e;for(const s of [1,-1]){a.push([s*L,-s*W]);for(let i=0;i<=6;i++){const q=(-60+i*20)*Math.PI/180;a.push([s*(L-1.2+Math.cos(q)*3.1+e*.3),s*Math.sin(q)*3.1])}a.push([s*L,s*W])}return a.map(([x,z])=>[cx+x*co-z*si,cz+x*si+z*co])}
      k.using({ink:STONE,kind:PLAIN},()=>k.solid(shape(.45),G-1,G+.28));k.water(shape(0),G+.32);loose('#8d8a7c',PLAIN,()=>k.cone(cx,cz,.3,.12,G,G+.75,8))
      loose('#eef4f6',PLAIN,()=>{const jet=(x,z,H)=>{let o=[cx,G+.6,cz];for(let i=1;i<=7;i++){const s=i/7,q=[cx+x*s,G+.6+H*4*s*(1-s),cz+z*s];k.beam(o,q,.07);o=q}};k.beam([cx,G+.6,cz],[cx,G+4.4,cz],.07);jet(4.5,-.6,2.6);jet(-4.5,.6,2.6)})
    }
    // Yews: tall pyramids at the corners, balls between them.
    loose(YEW,LEAVES,()=>{for(const [x,z,r,h] of [[-61.5,-69.5,1.7,3.6],[-55.5,-31.8,1.8,3.8],[-52.8,-5.6,1.8,3.8],[-47.6,31.4,1.8,3.8],[-111,-59,1.8,4.6],[-108,-23.5,1.8,4.6],[-107,3,1.8,4.6],[-103,38.5,1.8,4.6],[38.3,-46.6,1.7,3.6],[42.3,-19,1.7,3.6],[90.3,-54.6,1.7,3.6],[94.3,-26.4,1.7,3.6]]){const G=ground(x,z),a=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([p,q])=>[x+p*r+q*r*.12,z+q*r-p*r*.12]);k.solid(a,G-.6,G+.35);const T=[x,G+h,z];for(let i=0;i<4;i++){const j=(i+1)%4;t.o.up([a[i][0],G+.35,a[i][1]],[a[j][0],G+.35,a[j][1]],T,T)}}
      for(const [x,z] of [[-77.5,-67],[-93.5,-65],[-59.7,-56],[-57.6,-44],[-72,-29.8],[-87.5,-27.6],[-104,-24.8],[-51,7],[-49,19],[-63,34],[-79,36],[-95,37.5],[-66,-3.4],[-83,-1.2],[-100,1],[51.5,-48.8],[64,-50.6],[77,-52.6],[55.6,-20.4],[69,-22.4],[82,-24.6]]){const G=ground(x,z);k.cone(x,z,.55,.8,G,G+.45,9);k.cone(x,z,.8,.6,G+.45,G+.95,9);k.cone(x,z,.6,.05,G+.95,G+1.2,9)}})
    // Balustrade along the north walk, piers at the drive and the pedestal in the east lawn.
    const rail=(a,b)=>{const n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/6),q=i=>[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n];for(let i=0;i<n;i++){const p=q(i),r=q(i+1),G=ground((p[0]+r[0])/2,(p[1]+r[1])/2),l=Math.hypot(r[0]-p[0],r[1]-p[1]),d=[(r[0]-p[0])/l,(r[1]-p[1])/l],s=(u,o)=>[p[0]+d[0]*u-d[1]*o,p[1]+d[1]*u+d[0]*o],b4=(u0,u1,e,y0,y1)=>k.solid([s(u0,-e),s(u1,-e),s(u1,e),s(u0,e)],y0,y1);loose(STONE,PLAIN,()=>{b4(0,l,.2,G-.6,G+.15);b4(0,l,.2,G+.75,G+.92);b4(-.2,.2,.24,G-.6,G+1);for(let u=.7;u<l-.3;u+=.62)b4(u-.1,u+.1,.1,G+.15,G+.75)})}}
    rail([-108,-73],[-63,-79.4]);rail([-96,46],[-46,40.2])
    for(const [x,z] of [[-61.4,-81.6],[-52.4,-83]]){const G=ground(x,z);loose(STONE,PLAIN,()=>{k.solid([[x-1,z-1],[x+1,z-1],[x+1,z+1],[x-1,z+1]],G-.6,G+1.6);m.figure(x,G+1.6,z,1.7,{turn:180})})}
    {const [x,z]=[66.6,-36.6],G=ground(x,z);loose(STONE,PLAIN,()=>{k.solid([[x-.5,z-.5],[x+.5,z-.5],[x+.5,z+.5],[x-.5,z+.5]],G-.4,G+1.2);k.cone(x,z,.2,.55,G+1.2,G+1.9,10);k.cone(x,z,.55,.6,G+1.9,G+2.05,10)})}
  })
}

export const castle=surveyed({
  id:'lorie',name:['Château de la Lorie','Schloss La Lorie'],place:['Segré-en-Anjou Bleu, France','Segré-en-Anjou Bleu, Frankreich'],spot:[-0.8485,47.6783],zero:48,survey:200,office:'fr',park:150,reach:230,woods:[130,0.1],themes:[['6',['Baroque','Barock']]],
  clear:(x,z)=>clearOf([...BARE,ring([[-46,-112],[20,-112],[34,-60],[42,-10],[36,28],[10,50],[-46,50]]),[[-114,-72],[-46,-82],[-34,48],[-104,46]],[[36,-50],[96,-60],[100,-24],[42,-14]]])(x,z),
  level:[[ring([[-25.8,-39],[17,-39],[17,-13.4],[-25.8,-13.4]]),-.5],...BASINS.map(([x,z])=>[[[x-9,z-4],[x+8.5,z-6],[x+9,z+4],[x-8.5,z+6]],(X,Z,y)=>y-.5]),[box(7,1.6,32.8,24.5),-.5],[box(23.2,-46,28,-9),-.3]],
  look:{loose:true,wall:['#d6c8a8',6],trim:'#e4dfd1',windows:{wide:0.95,high:1.3,every:4,story:2.9},parts:[]},
  more,
  about:['The ground, the outlines and the heights come from the laser survey of the French mapping agency. The entrance side with its courts, the pavilions, the stables and the terrace garden are drawn by hand after photographs, to about half a metre. The rotunda is seen in them only at the edge, and the garden front in the east not at all: outlines, roofs and dormers there are true, windows and doors are estimated. The same holds for the yards behind the stables and the low ranges in the south. The marble salon and the other rooms are not shown.','Gelände, Umrisse und Höhen stammen aus der Laservermessung des französischen Kartenamts. Die Eingangsseite mit ihren Höfen, die Pavillons, die Ställe und der Terrassengarten sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Die Rotunde ist darauf nur am Rand zu sehen und die Gartenfront im Osten gar nicht: Umrisse, Dächer und Gauben stimmen dort, Fenster und Türen sind geschätzt. Dasselbe gilt für die Höfe hinter den Ställen und die niedrigen Bauten im Süden. Der Marmorsalon und die übrigen Räume sind nicht dargestellt.'],
  stages:[[2026,['Today','Heute'],['The castle with its courts between the avenue and the garden.','Das Schloss mit seinen Höfen zwischen Allee und Garten.']]],
  table:[-13,-29,84,238],mini:{view:[at(-4,3,-24),bear(305),30,190],foot:-5},home:[at(-10,4,-27),bear(262),9,92],cover:[at(-8,5,-26),bear(266),7,74],
  sights:[[['Court of honour','Ehrenhof'],at(8,5,-27),bear(270),6,42],[['Corner pavilion','Eckpavillon'],at(-26,5,-42),bear(222),5,34],[['North stables','Nördliche Ställe'],at(-31,4,-60),bear(255),6,46],[['Rotunda and terrace','Rotunde und Terrasse'],at(17,3,6),bear(160),14,46],[['Garden front','Gartenfront'],at(24,5,-27),bear(82),9,56],[['Fountains','Springbrunnen'],[-74,1,-20],bear(300),20,78],[['From above','Von oben'],at(-6,0,-26),bear(235),44,185]],
  story:[['The first stones were laid in 1632 for René Le Pelletier, under Louis XIII. Gabriel Constantin acquired the estate in 1664.','Die ersten Steine wurden 1632 für René Le Pelletier gelegt, unter Ludwig XIII. Gabriel Constantin erwarb den Besitz 1664.'],
    ['In the 18th century his family had the garden front remodelled and added turrets, two western wings and the stables.','Im 18. Jahrhundert ließ seine Familie die Gartenfront umgestalten und Türmchen, zwei Westflügel und die Ställe anbauen.'],
    ['Italian artists created the marble salon in 1779. Musicians played for the dancers from the small dome above it.','1779 schufen italienische Künstler den Marmorsalon. Aus der kleinen Kuppel darüber spielten Musiker für die Tanzenden.'],
    ['Around 1900 the Marquis de Saint-Genys added a great gallery and the round dining room by the architect Camut. Édouard André designed the French garden.','Um 1900 fügte der Marquis de Saint-Genys eine große Galerie und den runden Speisesaal des Architekten Camut an. Édouard André entwarf den französischen Garten.']],
  sources:[['Ministry of Culture, POP: Château de la Lorie','https://pop.culture.gouv.fr/notice/merimee/PA00109025'],['Les châteaux de la Loire: Château de la Lorie','https://leschateauxdelaloire.org/en/chateaux/chateau-de-la-lorie-2/'],['Pays de la Loire tourism: Château de la Lorie','https://www.enpaysdelaloire.com/visites/chateaux/chateau-de-la-lorie']]
})
