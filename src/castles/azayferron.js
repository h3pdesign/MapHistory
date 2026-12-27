import {pave,surveyed} from './survey.js'
import {clearOf,round,turned} from './valois.js'
import {logis} from './logis.js'
import {arc,ASHLAR,BRICK,IRON,LEAVES,PLAIN,PLASTER,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the row of buildings from the round tower
// to the grey pavilion, v from the town through the castle to the garden. The zero lies 107 m above the sea, on the gravel.
const D=turned(0,0,112),{P,F,box,ring,bear}=D,at=(u,y,v)=>{const [x,z]=P(u,v);return [x,y,z]}
// The low wing in the west and the open gallery follow another line.
const WD=turned(0,0,106),wt=(u,y,v)=>{const [x,z]=WD.P(u,v);return [x,y,z]}
const WALL='#d8c9ad',STONE='#e2d9c4',GREY='#c5c0b2',SHADE='#c6bba3',PANE='#eceade',SLATES='#686b6c',LEAD='#868c90',BRICKS='#b3968a',DARK='#33312f',HEDGE='#55703a',YEW='#3f5a34'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-46,-26],[-14,-20],[24,-14],[32,2],[28,14],[-2,6],[-26,4],[-46,-10]],[[-60,-28],[-24,-28],[-22,-6],[-44,-12],[-56,44],[-74,40]]]
const story=(name,text)=>({item:{name,text}}),inks={wall:WALL,stone:STONE,shade:SHADE,pane:PANE,slate:SLATES,lead:LEAD,brick:BRICKS}
const lit={hood:'none',rim:.22,cols:4,rows:5}

function more(k,ground,p,data){
  pave(data,ring([[-45,-3],[30,3],[28,12],[22,21],[-20,21],[-32,22],[-34,70],[-41,70]]));pave(data,ring([[-46,-18],[-28,-16],[-14,-19],[22,-22],[30,-16],[33,6],[28,8],[28,0],[20,-18],[-20,-18],[-46,-12]]))
  k.using({ink:WALL,kind:PLASTER},()=>{const t=logis(k,D,inks),w=logis(k,WD,inks);tower(k,t);middle(k,t);pavilion(k,t);east(k,t);gallery(k,w);wing(k,w);garden(k,t,ground)})
}
/** A small stone dormer with a round window. */
function eye(k,t,f,c,y){
  const u=f.c(c),g=f.part(u-.95,u+.95,.04),q=g.at;k.using({ink:STONE,kind:ASHLAR},()=>k.solid([q(0),q(1.9),q(1.9,-1.9),q(0,-1.9)],y-.3,y+1.45,{openings:[[q(.95),y+.32,'ring',1,1,.3,'pane']]}))
  t.loose(STONE,PLAIN,()=>{t.slab(g,t.arcs(.95,y+1.45,1.9,.62,8),.06,-.5);t.m.arch(g,.95,y+.95,y+.95,.85,.24,.14,10,-10,190);t.m.arch(g,.95,y+.82,y+.82,.5,.13,.08,12,0,360);for(const s of [-1,1])t.block(g,.95+s*1.02-.2,.95+s*1.02+.2,y-.05,y+.55,.1,-.3);t.block(g,-.25,2.15,y-.12,y+.08,.16)})
  t.loose(PANE,PLAIN,()=>{for(const [a,b] of [[1,0],[0,1]])k.beam(t.spot(g,.95+a*.5,-.2,y+.82+b*.5),t.spot(g,.95-a*.5,-.2,y+.82-b*.5),.06)})
  t.hip([q(.1,-.2),q(.1,-2.9),q(1.8,-2.9),q(1.8,-.2)],q(.95,-.2),q(.95,-2.9),y+1.5,y+2.05,{over:.05,gables:[1,1]})
}

function tower(k,t){
  const {loose}=t,u=-21.6,v=-4.4,r=5.35,R=5.9,[x,z]=P(u,v)
  k.using(story(['Frotier tower','Frotier-Turm'],['The round tower of the end of the 15th century is the oldest part of the row, with a walk on brackets under its slate roof.','Der Rundturm vom Ende des 15. Jahrhunderts ist der älteste Teil der Reihe, mit einem Wehrgang auf Konsolen unter dem Schieferdach.']),()=>{
    const o={...lit,rows:4},list=[[163,9.6,1.15,2,o],[163,6.5,1.15,2,o],[163,3,1.15,2,o],[205,3.2,1.1,2,o],[205,.05,1,1.6,{...lit,door:'wood'}],[250,8,1.1,1.8,o],[215,10.8,.6,.6,{slit:1}],[345,8,1.1,1.8,o],[345,4,1.1,1.8,o]]
    t.tower(u,v,r,-1,13.4,list,{n:52,kind:PLASTER});t.tower(u,v,R,13.2,15.3,Array.from({length:14},(_,i)=>[i*360/14,14.1,.55,.6,{slit:1}]),{n:56,ink:STONE})
    k.using({ink:STONE},()=>{k.corbels(round(x,z,r,52),12.2,{out:R-r,high:1.05,wide:.3,every:.68});k.using({kind:PLAIN},()=>{for(const [y,e] of [[2.9,.08],[5.9,.06],[9,.06],[11.9,.14]])k.cone(x,z,r+e,r+.01,y,y+.24,52);k.cone(x,z,R+.02,R+.12,13.15,13.35,52);k.cone(x,z,R+.02,R+.22,15,15.3,52);k.cone(x,z,r+.35,r+.04,-1,1.3,52)})})
    // The roof swings outwards at its foot and ends in a knob of lead.
    t.o.bell(x,z,[[R+.45,15.25],[5.2,16.1],[4.35,17.6],[3.55,20.2],[2.55,23.6],[1.55,27],[.85,29.8]],{n:52,ink:'#5b5f64'});k.using({ink:'#4d5257',kind:PLAIN},()=>{k.cone(x,z,.85,1.05,29.8,30.1,14);k.cone(x,z,1.05,.55,30.1,30.5,14);k.cone(x,z,.5,.12,30.5,32.4,10)});t.point(x,z,32.4,1.8)
    t.flue(u-3.3,v+.2,1.1,1.9,16,23.6,{foot:18.4,footInk:STONE})
  })
}

function middle(k,t){
  const {loose,block}=t,a=-19.6,b=1.2,N=-15.5,S=-5.6,E=12.9,s=t.south(S,a,b),n=t.north(N,a,b),w=t.west(a,N,S)
  k.using(story(['Middle wing','Mittelflügel'],['A wing with a high slate roof was put between the round tower and the square main house in 1629.','Ein Flügel mit hohem Schieferdach wurde 1629 zwischen den Rundturm und den viereckigen Hauptbau gesetzt.']),()=>{
    const op=[],q=(f,c,y,W,H)=>op.push(...t.framed(f,c,y,W,H,{...lit,rows:4,tooth:.5}))
    for(const c of [-13,-8.3]){q(s,c,.95,1.35,1.75);q(s,c,4.3,1.35,2.25);q(s,c,8.1,1.35,2.25)}for(const c of [-2.9,-.1]){q(s,c,4.3,.8,2.25);q(s,c,8.1,.8,2.25)}op.push([s.at(s.c(-.1)),0,'round',1.1,2,.6,'door'])
    for(const c of [-17,-13,-8.3,-3.6,-.4]){q(n,c,.95,1.2,1.75);q(n,c,4.3,1.3,2.25);q(n,c,8.1,1.3,2.25)}
    k.solid(box(a,N,b,S),-1,E,{openings:op});for(const f of [s,n,w])t.belt(f,[[E-.32,.34,.3],[E-.6,.14,.12]])
    loose(STONE,PLAIN,()=>{const c=s.c(-.1);t.m.arch(s,c,0,1.45,.55,.3,.1,8);block(s,c-.4,c+.4,2.6,3.3,.08)});loose('#3f4347',IRON,()=>{for(const [c,y] of [[-1.5,10.5],[-1.5,6.6],[-1.5,3.1],[-4.3,6.6]]){const u=s.c(c);block(s,u-.04,u+.04,y,y+.5,.04);block(s,u-.15,u+.15,y,y+.06,.04);block(s,u-.15,u+.15,y+.44,y+.5,.04)}})
    t.along(a,N,b+1,S,E,21,{e0:4.8,e1:3.4,over:.4});for(const c of [-13,-8.3,-1.4])eye(k,t,s,c,E);for(const c of [-14,-8,.2])eye(k,t,n,c,E);t.flue(-4.8,-9.8,1.2,1.5,19,23.6);t.flue(-18.8,-10.4,.9,1.6,13,20.5,{foot:17,footInk:STONE});for(const e of [a+4.8,b-2.4]){const [c,d]=P(e,(N+S)/2);t.point(c,d,21,.8)}
  })
}

const U=[6.4,10,13.6]
/** Corner pilasters of the main house: rings of stone on a tall foot. */
const pillar=(t,f,u)=>t.loose(STONE,PLAIN,()=>{const b=(w,y0,y1,o)=>t.block(f,u-w/2,u+w/2,y0,y1,o);b(1.35,0,3.2,.35);b(1.55,3.1,3.35,.48);b(1.2,3.35,3.75,.38);for(let i=0;i<15;i++)b(i%2?.8:1.02,3.75+i*.51,4.26+i*.51,i%2?.2:.32);b(1.1,11.4,11.9,.36);b(1.4,11.9,12.15,.46)})
function pavilion(k,t){
  const {loose,block}=t,a=1,b=18.3,N=-17.8,S=2.2,E=13.1,s=t.south(S,a,b),n=t.north(N,a,b),w=t.west(a,N,S),e=t.east(b,N,S)
  k.using(story(['Renaissance pavilion','Renaissancepavillon'],['The square main house has corner pilasters with rings of stone, panels of small balusters under its upper windows and three stone dormers before a very steep roof.','Der viereckige Hauptbau hat Eckpilaster mit Ringen aus Stein, Felder mit kleinen Balustern unter den oberen Fenstern und drei steinerne Gauben vor einem sehr steilen Dach.']),()=>{
    const op=[],front=(f,l)=>{for(const u of l){
      const o={...lit,rim:.2,tooth:.9};op.push(...t.framed(f,u,.95,1.5,2,{...o,rows:4}),...t.framed(f,u,4.65,1.5,2.6,o),...t.framed(f,u,9.1,1.5,2.5,o));const c=f.c(u)
      loose(STONE,PLAIN,()=>{for(const [y,w] of [[3.2,2.3],[4.35,2.3],[7.65,2.5],[8.75,2.3]])block(f,c-w/2,c+w/2,y,y+.2,.24);block(f,c-1.05,c+1.05,7.85,8.75,.04);for(let i=0;i<6;i++)block(f,c-.85+i*.31,c-.7+i*.31,7.92,8.7,.16);t.slab(f,[[c-.3,3.45],[c,3.95],[c+.3,3.45]].reverse(),.08,0);for(let i=0;i<5;i++)block(f,c-1.1+i*.5,c-.86+i*.5,12.15,12.75,.5,-.1,.12);for(const q of [-1,1])block(f,c+q*1.05-.1,c+q*1.05+.1,9,11.7,.1)})}}
    front(s,U);front(n,[6,10]);front(w,[-1.8]);op.push(...t.win(s,4.1,1.4,.5,1,{...lit,cols:2,rows:2}),...t.framed(e,-14,4.65,1.4,2.4,lit),...t.framed(e,-14,9.1,1.4,2.4,lit))
    k.solid(box(a,N,b,S),-1,E,{openings:op});for(const [f,u] of [[s,.75],[s,s.long-.75],[w,w.long-.75],[n,.75],[n,n.long-.75]])pillar(t,f,u);for(const [f,u,d] of [[s,1.5,1],[s,s.long-1.5,-1]])t.teeth(f,u,d,3.6,11.8,{w:1,h:1.15})
    for(const f of [s,n,w,e])t.belt(f,[[3.55,.16,.08],[12.1,.16,.14],[12.72,.4,.5]]);k.using({ink:STONE,kind:PLAIN},()=>k.solid(box(a-.05,N-.05,b+.05,S+.05),-1,.45))
    // The steep roof ends in a short ridge towards the garden.
    t.across(a,N,b,S,E,30.4,{e0:7,e1:9.2,over:.55,mid:9.8});for(const v of [N+7,S-9.2]){const [c,d]=P(9.8,v);t.point(c,d,30.4,2)}
    for(const [f,l] of [[s,U],[n,[6,10,13.7]]])for(const u of l){
      t.dorm(f,u,E,{w:1.45,h:2.55,side:.6,foot:.75,head:.5,top:'arc',crest:.45,deep:3,out:-.25});const c=f.c(u);loose(STONE,PLAIN,()=>{block(f,c-1.45,c+1.45,E+.02,E+.7,.1,-.4);for(const q of [-1,1]){block(f,c+q*1-.2,c+q*1+.2,E+.7,E+3.7,-.12,-.4);const [x,z]=f.at(c+q*1.25,-.4);k.cone(x,z,.16,.2,E+3.95,E+4.4,6);k.cone(x,z,.2,.03,E+4.4,E+5,6)}
        t.slab(f,[[c-.75,E+4.1],[c+.75,E+4.1],[c+.62,E+4.75],[c+.25,E+5.1],[c+.2,E+5.5],[c,E+6],[c-.2,E+5.5],[c-.25,E+5.1],[c-.62,E+4.75]],-.2,-.55)});loose(SHADE,PLAIN,()=>block(f,c-.3,c+.3,E+4.3,E+4.95,-.12,-.3))}
    t.flue(2.7,-4.4,1.6,2,13.4,23.4,{foot:15,footInk:STONE});t.flue(3.2,-13,1.6,1.3,13.4,20.6,{foot:16,footInk:STONE});t.flue(17.4,-11.6,1.1,2,13.4,21.4)
    // Corner piece towards the town.
    k.solid(box(14.8,-19.4,19,-16),-1,14,{openings:t.win(t.north(-19.4,14.8,19),16.9,8.6,1.2,2,lit)});t.hip([P(19,-16),P(14.8,-16),P(14.8,-19.4),P(19,-19.4)],P(17.6,-17.6),P(16.2,-17.6),14,15.6,{over:.2})
  })
}

function east(k,t){
  const {loose,block}=t,a=18.35,b=27.5,N=-8.7,S=1.3,E=12.9,s=t.south(S,a,b),e=t.east(b,N,S),V=[19.75,22.9,26.05]
  k.using(story(['Grey pavilion','Grauer Pavillon'],['The pavilion of 1714 at the east end is built of grey cut stone, with a coat of arms in its gable.','Der Pavillon von 1714 am Ostende ist aus grauem Haustein gebaut und trägt ein Wappen im Giebel.']),()=>k.using({ink:GREY,kind:ASHLAR},()=>{
    const op=[],o={...lit,ink:GREY,rim:.16};for(const u of V){if(u!==22.9)op.push(...t.win(s,u,1.05,1.35,2.05,o));op.push(...t.win(s,u,4.6,1.35,2.75,{...o,rows:6}),...t.win(s,u,9.5,1.35,2.35,o))}op.push(...t.win(s,22.9,.1,1.3,2.8,{...o,door:true}))
    for(const v of [-6.4,-1.2])for(const [y,h] of [[1.05,2],[4.6,2.6],[9.5,2.3]])op.push(...t.win(e,v,y,1.25,h,o))
    k.solid(box(a,N,b,S),-1,E,{openings:op});for(const f of [s,e])t.belt(f,[[3.7,.24,.14],[7.9,.2,.1],[8.7,.2,.14],[12.1,.16,.1],[12.55,.38,.34]],0,f.long,GREY)
    loose(GREY,PLAIN,()=>{for(const u of V)for(const [y0,y1] of [[3.95,7.9],[8.9,12.1]])for(let y=y0,i=0;y<y1-.2;y+=.44,i++)for(const q of [-1,1]){const c=s.c(u)+q*.86,l=i%2?.5:.72;block(s,Math.min(c,c+q*l),Math.max(c,c+q*l),y,Math.min(y1,y+.38),.07)}
      for(const u of V)block(s,s.c(u)-.65,s.c(u)+.65,8,8.6,.08);t.slab(s,[[.9,E],[8.25,E],[4.57,E+2]],.1,-.3);for(const q of [-1,1])k.beam(t.spot(s,4.57+q*4,.1,E+.05),t.spot(s,4.57,.1,E+2.15),.5,.22);for(const q of [-1,1])block(s,s.c(22.9)+q*.95-.14,s.c(22.9)+q*.95+.14,.1,3.4,.2);t.slab(s,t.arcs(s.c(22.9),3.45,2.3,.5,8),.24,0)})
    loose(SHADE,PLAIN,()=>{t.slab(s,Array.from({length:12},(_,i)=>[4.57+Math.cos(i/12*6.2832)*.42,E+.85+Math.sin(i/12*6.2832)*.5]),.2,0);for(const q of [-1,1])t.slab(s,[[4.57+q*.45,E+.4],[4.57+q*.9,E+.45],[4.57+q*.6,E+1.1]],.17,0)})
    t.along(a,N,b,S,E,19.3,{e0:3.4,e1:3.4,mid:-3.9,over:.4});t.hip([s.at(8.3,.1),s.at(8.3,-3),s.at(.85,-3),s.at(.85,.1)].map(q=>q),s.at(4.57,.1),s.at(4.57,-3),E+.05,E+2.05,{over:0,gables:[1,1]});t.flue(26.4,-2.4,.9,1.3,13.4,19.2);for(const u of [a+3.4,b-3.4]){const [x,z]=P(u,-3.9);t.point(x,z,19.3,.8)}
    // Low back part under a flat roof, and the small stair pavilion between.
    const r=[[18.3,-16.4],[24.6,-16.4],[27.4,-13.4],[27.4,-8.6],[18.3,-8.6]],f=F(27.4,-8.6,27.4,-13.4),g=F(24.6,-16.4,18.3,-16.4);k.using({ink:WALL,kind:PLASTER},()=>k.solid(ring(r),-1,11,{openings:[...t.win(f,2.4,4.6,1.2,2.4,lit),...t.win(f,2.4,1.1,1.2,1.9,lit),...t.win(g,2,4.6,1.2,2.4,lit),...t.win(g,4.4,4.6,1.2,2.4,lit),...t.win(g,2,8,1.2,1.7,lit)]}));for(const q of [f,g,F(27.4,-13.4,24.6,-16.4)])t.belt(q,[[10.7,.34,.24]]);loose(LEAD,PLAIN,()=>k.lid(ring(r),11.06))
    k.using({ink:WALL,kind:PLASTER},()=>k.solid(box(18.2,-14.4,21.7,-9.2),-1,14.6));t.hip([P(21.7,-9.2),P(18.2,-9.2),P(18.2,-14.4),P(21.7,-14.4)],P(20,-11.6),P(19.98,-11.6),14.6,19.4,{over:.25})
  }))
}

function gallery(k,t){
  const {loose,block}=t,a=-47,b=-25.6,N=-12.6,S=-7.4,E=6.7,w=4.65
  k.using(story(['Open gallery','Offene Galerie'],['The low gallery with four arches was added in 1936. It links the round tower with the wing in the west.','Die niedrige Galerie mit vier Bögen kam 1936 hinzu. Sie verbindet den Rundturm mit dem Westflügel.']),()=>{
    const f=t.south(S,a,b),L=f.long,edge=[[0,0]],c=[2.9,2.9+w,2.9+2*w,2.9+3*w];for(const u of c){edge.push([u-1.8,0],[u-1.8,2.6]);for(let j=1;j<12;j++){const g=Math.PI*(1-j/12);edge.push([u+Math.cos(g)*1.8,2.6+Math.sin(g)*1.55])}edge.push([u+1.8,2.6],[u+1.8,0])}edge.push([L,0],[L,E],[0,E])
    k.using({ink:STONE,kind:PLAIN},()=>k.plate(f.frame(0,-.3),edge,[],.6));loose(STONE,PLAIN,()=>{for(const u of c){t.m.arch(f,u,2.6,2.6,1.8,.3,.08,12);for(const q of [-1,1])block(f,u+q*2.02-.3,u+q*2.02+.3,2.45,2.65,.14);t.slab(f,[[u-.2,4.1],[u+.2,4.1],[u+.28,4.75],[u-.28,4.75]],.16,0)}for(const u of [c[0]+w/2,c[1]+w/2,c[2]+w/2])block(f,u-.35,u+.35,0,5.6,.1);block(f,0,L,5.6,5.8,.14);block(f,0,L,E-.35,E,.26)})
    const n=t.north(N,a,b);k.solid(WD.box(a,N,b,N+.6),-1,E,{openings:[[n.at(n.c(a+c[1])),.2,'rect',1.6,2.8,.4,'door']]});t.belt(n,[[E-.3,.3,.2]]);k.using({ink:SHADE},()=>k.solid(WD.box(a,N,b,S-.2),-1,.35));loose('#5b4a3a',WOOD,()=>block(t.south(N+.62,a,b),c[1]-.8,c[1]+.8,.35,3.1,.04))
    t.along(a-2,N,b,S,E,10,{over:.35})
  })
}

function wing(k,t){
  const {loose,block}=t,a=-57.4,b=-46.5,N=-6.7,S=44,E=7,V=[1.2,8.7,16.2,23.7,31.2,39.7],e=t.east(b,N,S),w=t.west(a,N,S)
  k.using(story(['Low wing','Niedriger Flügel'],['This wing and its pavilion were built at the beginning of the 17th century. Round windows in stone frames sit on its long roof.','Dieser Flügel und sein Pavillon entstanden am Anfang des 17. Jahrhunderts. Runde Fenster in Steinrahmen sitzen auf seinem langen Dach.']),()=>{
    const op=[];for(const v of V){if(v===16.2){op.push(...t.win(e,v,.25,1.9,3.5,{...lit,round:true,door:true}));loose(STONE,PLAIN,()=>{const c=e.c(v);for(const q of [-1,1])block(e,c+q*1.4-.2,c+q*1.4+.2,0,4,.12);block(e,c-1.7,c+1.7,4.1,4.35,.24);t.slab(e,t.arcs(c,4.35,3.2,.7,8),.18,0)})}else op.push(...t.framed(e,v,.6,1.35,3.4,{...lit,rows:6,tooth:.6}))}for(const v of [-3,5,12,20,27.5,35])op.push(...t.win(w,v,1.2,1.2,2.2,lit))
    k.solid(WD.box(a,N,b,S),-1,E,{openings:op});for(const f of [e,w,t.north(N,a,b)]){t.belt(f,[[E-.34,.34,.3]]);t.teeth(f,f.long,-1,0,E-.4,{w:.7});t.teeth(f,0,1,0,E-.4,{w:.7})}
    t.across(a,N,b,S+3,E,15.1,{e0:4.4,mid:-52,over:.35,gables:[0,1]});for(const v of V)eye(k,t,e,v,E);eye(k,t,w,5,E);for(const [u,v] of [[-51.2,4.6],[-53.4,25],[-51.4,38.4]])t.flue(u,v,1,1,13,17.6)
    loose(HEDGE,LEAVES,()=>{for(const v of [5,12.4,19.8,27.4,35.4]){const [x,z]=WD.P(b+.35,v);k.cone(x,z,.5,.6,0,1,7);k.cone(x,z,.6,.15,1,2.1,7)}})
  })
  k.using(story(['End pavilion','Endpavillon'],['A steep roof, stone corners and an arched door towards the garden mark the pavilion at the end of the low wing.','Ein steiles Dach, Steinecken und eine Bogentür zum Garten betonen den Pavillon am Ende des niedrigen Flügels.']),()=>{
    const c=-58.4,d=-46.6,n=43.8,s=55.2,Y=12.4,f=t.east(d,n,s),g=t.south(s,c,d),h=t.west(c,n,s),i=t.north(n,c,d),op=[],L=[45.9,49.5,53.1]
    for(const v of L){if(v===49.5)op.push(...t.win(f,v,.2,1.9,4,{...lit,round:true,door:true,rows:6}));else op.push(...t.framed(f,v,1,1.45,4,{...lit,rows:7,tooth:.7}));op.push(...t.framed(f,v,7.3,1.45,3.7,{...lit,rows:6,tooth:.7}))}for(const u of [-55.6,-52.5,-49.4])op.push(...t.framed(g,u,7.3,1.4,3.6,{...lit,rows:6}),...t.framed(g,u,1,1.4,3.8,{...lit,rows:6}));for(const v of [47,52])op.push(...t.win(h,v,7.3,1.3,3.4,lit),...t.win(h,v,1,1.3,3.4,lit))
    k.solid(WD.box(c,n,d,s),-1,Y,{openings:op});for(const q of [f,g,h,i])t.belt(q,[[6.2,.24,.12],[Y-.7,.16,.1],[Y-.38,.38,.36]]);for(const q of [f,g,h]){t.teeth(q,0,1,0,Y-.7,{w:1.1,h:.55});t.teeth(q,q.long,-1,0,Y-.7,{w:1.1,h:.55})}
    loose(STONE,PLAIN,()=>{const u=f.c(49.5);for(const q of [-1,1])block(f,u+q*1.35-.22,u+q*1.35+.22,0,4.6,.16);block(f,u-1.75,u+1.75,4.6,4.9,.3);for(const q of [-1,1])k.beam(t.spot(f,u+q*1.75,.1,4.95),t.spot(f,u+q*.5,.1,5.75),.4,.22);t.slab(f,Array.from({length:10},(_,j)=>[u+Math.cos(j/10*6.2832)*.4,5.6+Math.sin(j/10*6.2832)*.5]),.2,0)})
    t.across(c,n,d,s,Y,21.8,{e0:3.8,e1:3.8,over:.45});for(const v of [n+3.8,s-3.8]){const [x,z]=WD.P((c+d)/2,v);t.point(x,z,21.8,2.6)}
    eye(k,t,f,46.2,Y);eye(k,t,f,52.8,Y);t.dorm(f,49.5,Y,{w:1.15,h:2.3,side:.45,foot:.35,top:'arc',crest:.6,round:true,out:.05});for(const u of [-55.4,-49.6])eye(k,t,g,u,Y);t.flue(-52.5,53.6,1.4,1,13,20,{ink:STONE,kind:ASHLAR});t.flue(-57,46,1,1.2,13,18.6)
  })
}

function garden(k,t,ground){
  const {loose}=t,G=(u,v)=>ground(...P(u,v)),curl=(u,v,r,a,b,w=.55)=>k.solid([...arc(...P(u,v),r,bear(a),bear(a)+b,Math.max(4,Math.round(b/26))),...arc(...P(u,v),r-w,bear(a),bear(a)+b,Math.max(4,Math.round(b/26))).reverse()],G(u,v)-.6,G(u,v)+.6)
  // Hedges and kerbs follow the ground in short pieces.
  const line=(u0,v0,u1,v1,w=.6,h=.65)=>{const l=Math.max(u1-u0,v1-v0),n=Math.ceil(l/5);for(let i=0;i<n;i++){const a=u0+(u1-u0)*i/n,b=u0+(u1-u0)*(i+1)/n,c=v0+(v1-v0)*i/n,d=v0+(v1-v0)*(i+1)/n,y=G((a+b)/2,(c+d)/2);k.solid(u0===u1?box(a-w/2,c,a+w/2,d):box(a,c-w/2,b,c+w/2),y-.6,y+h)}}
  k.using(story(['French garden','Französischer Garten'],['Hedges of box form scrolls and stars before the castle, between rows of clipped yews. The park of 26 hectares was laid out anew by Denis and Eugène Bühler in the 19th century.','Hecken aus Buchs bilden Ranken und Sterne vor dem Schloss, zwischen Reihen geschnittener Eiben. Den 26 Hektar großen Park gestalteten Denis und Eugène Bühler im 19. Jahrhundert neu.']),()=>{
    const a=-18,b=19,c=23.4,d=42.4,mu=.5,mv=33
    // Lawn under the beds, in squares that follow the ground.
    loose('#7d8c58',LEAVES,()=>{for(let u=a;u<b;u+=37/8)for(let v=c;v<d;v+=4.75)k.quad(...[[u,v],[u,v+4.75],[u+37/8,v+4.75],[u+37/8,v]].map(([e,f])=>at(e,G(e,f)+.07,f)))})
    loose(HEDGE,LEAVES,()=>{
      for(const [u0,u1] of [[a,-11.4],[-10.6,11.6],[12.4,b]]){line(u0,c,u1,c);line(u0,d,u1,d);line(u0,c,u0,d);line(u1,c,u1,d)}
      curl(mu,mv,1.7,0,360);for(let i=0;i<8;i++)curl(mu+Math.cos(i*Math.PI/4)*4.1,mv+Math.sin(i*Math.PI/4)*4.1,1.5,i*45+90+130,280)
      for(const s of [-1,1])for(const q of [-1,1]){curl(mu+s*8.3,mv+q*5.6,2.2,s*q>0?0:90,270);curl(mu+s*8.3,mv+q*5.6,1.1,s*q>0?180:270,280);curl(mu+s*3.6,mv+q*7.3,1.5,q>0?270:90,200)}
      for(const [u,s] of [[-14.7,1],[15.7,-1]]){for(const v of [26.2,39.6]){curl(u,v,2.4,0,360);curl(u,v,1.2,40,280)}curl(u,mv,2.8,s>0?200:20,300);curl(u,mv,1.4,20,280);for(const v of [29.6,36.4])curl(u+s,v,1.2,0,240)}
      for(const [u0,u1] of [[-32.6,-22.4]]){for(const v of [23,41.4])line(u0,v,u1,v);for(const u of [u0,-27.5,u1])line(u,23,u,41.4);for(const v of [27.6,32.2,36.8])line(u0,v,u1,v)}
    })
    loose('#8a8862',LEAVES,()=>{for(const u of [-30,-25])for(const v of [25.3,29.9,34.5,39.1])k.solid(box(u-1.8,v-1.7,u+1.8,v+1.7),G(u,v)-.5,G(u,v)+.3)})
    const yew=(u,v,r,h)=>{const g=[[u-r,v-r],[u+r,v-r],[u+r,v+r],[u-r,v+r]].map(q=>P(...q)),[x,z]=P(u,v),y=G(u,v);k.using({ink:YEW,kind:LEAVES},()=>{k.solid(g,y-.6,y+.3);t.hip(g.reverse(),[x,z],[x+.01,z],y+.3,y+h,{over:0,ink:YEW,kind:LEAVES,ridge:YEW})})}
    for(const v of [25,31,37,43])for(const u of [-20.2,21.4])yew(u,v,1.1,3.3);for(const [u,v] of [[-11,46],[12,46],[-27.4,45]]){const [x,z]=P(u,v),y=G(u,v);loose(YEW,LEAVES,()=>{k.cone(x,z,.9,1.5,y-.1,y+.9,12);k.cone(x,z,1.5,.9,y+.9,y+1.9,12);k.cone(x,z,.9,.05,y+1.9,y+4.2,12)})}
    // White kerb with balls of stone, and orange trees in white boxes before the middle wing.
    loose(STONE,PLAIN,()=>{line(-20,21.8,22,21.8,.35,.18);line(-26,11.6,24,11.6,.25,.12);for(const u of [-26,-8.2,10,24]){const [x,z]=P(u,11.6),y=G(u,11.6);k.cone(x,z,.18,.36,y+.1,y+.36,10);k.cone(x,z,.36,.12,y+.36,y+.72,10)}})
    for(const u of [-11,-7.4,-3.8]){loose('#eceae2',WOOD,()=>k.solid(box(u-.55,-2.4,u+.55,-1.3),-.1,1.05));const [x,z]=P(u,-1.85);loose('#6a543f',WOOD,()=>k.cone(x,z,.07,.07,1,1.8,6));loose('#4c6a38',LEAVES,()=>{k.cone(x,z,.5,.85,1.6,2.3,9);k.cone(x,z,.85,.25,2.3,3.1,9)})}
  })
}

export const castle=surveyed({
  id:'azayferron',name:['Château d’Azay-le-Ferron','Schloss Azay-le-Ferron'],place:['Azay-le-Ferron, France','Azay-le-Ferron, Frankreich'],spot:[1.0701,46.8509],zero:107,survey:200,office:'fr',park:150,reach:230,woods:[60,0.25],themes:[['5',['Renaissance','Renaissance']]],
  clear:(x,z)=>Math.hypot(x,z)>190||clearOf([...BARE,ring([[-44,-8],[30,2],[30,20],[24,48],[-40,48]])])(x,z),
  look:{loose:true,wall:['#d9cfba',6],trim:'#e2d8c4',windows:{wide:.95,high:1.3,every:6,story:3.2},parts:[]},
  more,
  about:['The ground, the outlines and the heights of all buildings come from the laser survey of the French mapping agency. The garden fronts, the round tower, the gallery and the low wing with its pavilion are drawn by hand after many photographs, to about half a metre. No photographs of the side towards the town were at hand: its windows are estimated, as is the back of the low wing. The scrolls of the garden are simplified after the aerial picture. The inside is not shown.','Gelände, Umrisse und Höhen aller Bauten stammen aus der Laservermessung des französischen Kartenamts. Die Gartenfronten, der Rundturm, die Galerie und der niedrige Flügel mit seinem Pavillon sind von Hand nach vielen Fotografien gezeichnet, auf etwa einen halben Meter genau. Von der Seite zum Ort lagen keine Fotografien vor: Ihre Fenster sind geschätzt, ebenso die Rückseite des niedrigen Flügels. Die Ranken des Gartens sind nach dem Luftbild vereinfacht. Das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['Buildings of four ages in a row above the French garden.','Bauten aus vier Zeiten in einer Reihe über dem französischen Garten.']]],
  table:[-20,9,56,bear(200)],mini:{view:[at(-8,8,0),bear(200),22,130],foot:-3},home:[at(-9,9.5,0),bear(203),12,82],cover:[at(-5,11,0),bear(196),5,64],
  sights:[[['Row of four buildings','Reihe von vier Bauten'],at(-1,10,0),bear(180),4,50],[['Frotier tower','Frotier-Turm'],at(-19,11,-3),bear(205),4,42],[['Renaissance pavilion','Renaissancepavillon'],at(10,11,2),bear(188),5,32],[['Grey pavilion','Grauer Pavillon'],at(22.5,8,1),bear(172),4,24],[['Low wing','Niedriger Flügel'],wt(-49,7,30),WD.bear(112),6,52],[['From above','Von oben'],at(-10,2,10),bear(190),46,130]],
  story:[['A fortified castle here was damaged in the Hundred Years’ War and repaired in 1422. It was restored and altered at the end of the 16th century.','Eine befestigte Burg an diesem Ort wurde im Hundertjährigen Krieg beschädigt und 1422 repariert. Am Ende des 16. Jahrhunderts wurde sie erneuert und verändert.'],
    ['New buildings joined the row in 1629 and 1714. The Hersent-Luzarche family owned the castle from 1852.','1629 und 1714 kamen neue Bauten zur Reihe hinzu. Ab 1852 gehörte das Schloss der Familie Hersent-Luzarche.'],
    ['In 1951 Marthe Hersent-Luzarche left the castle with its furniture to the city of Tours, so that it could become a museum.','1951 vermachte Marthe Hersent-Luzarche das Schloss mit seinen Möbeln der Stadt Tours, damit es ein Museum werden konnte.']],
  sources:[['Ministry of Culture: Château d’Azay-le-Ferron','https://pop.culture.gouv.fr/notice/merimee/PA00097268'],['Ministry of Culture: museum in the castle','https://pop.culture.gouv.fr/notice/museo/M0246'],['Les Châteaux de la Loire: Azay-le-Ferron','https://leschateauxdelaloire.org/en/chateauxparcs-jardins/chateau-parc-et-jardins-dazay-le-ferron-2/']]
})
