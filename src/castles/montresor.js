import {pave,surveyed} from './survey.js'
import {drum,face,mason,side} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {ruins} from './ruin.js'
import {arc,ASHLAR,BRICK,CLOTH,frame,GLASS,LEAVES,PAVING,PLAIN,RUBBLE,SLATE,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. The court lies at 0, 106 m above the sea, the street
// in the north at -10. H the house: u along it to the east, v to the river in the south. K the outbuildings in the same way.
const H=turned(0,0,86),K=turned(49.5,-37.4,101.3),{P,F,box,bear}=H
const PLASTER='#d6cab0',STONE='#e6dcc2',GREY='#cfc4aa',SLATES='#5c626b',LEAD='#8d949b',PANE='#6f6a60',ROUGH='#c3b79d',OLD='#cabd9f',BRICKS='#bfa08f',RED='#8a3f4e'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-18,-14],[25,-14],[25,9],[-18,9]],[[16,-50],[50,-50],[84,-42],[88,9],[66,9],[66,-24],[28,-29],[16,-36]],[[-84,-14],[-66,-14],[-66,10],[-84,10]]]
// The court: its trees are set by hand, so that they do not hide the fronts.
const COURT=[[-20,-36],[2,-46],[70,-34],[77,-30],[77,2],[30,14],[-20,14]]
const story=(name,text)=>({item:{name,text}})
const sides=G=>({north:(v,a,b)=>Object.assign(G.F(b,v,a,v),{c:u=>b-u}),south:(v,a,b)=>Object.assign(G.F(a,v,b,v),{c:u=>u-a}),east:(u,a,b)=>Object.assign(G.F(u,b,u,a),{c:v=>b-v}),west:(u,a,b)=>Object.assign(G.F(u,a,u,b),{c:v=>v-a})})
const {north,south,east,west}=sides(H)

function more(k,ground,p,data){
  pave(data,H.ring([[-14,-17],[20,-17],[20,-10],[-14,-10]]));pave(data,[[-8,-37],[8,-39],[22,-36],[34,-31],[62,-26],[60,-20],[40,-26],[24,-33],[8,-36],[-8,-34]]);pave(data,[[60,-3],[78,1],[78,4],[60,1]])
  k.using({ink:PLASTER,kind:RUBBLE},()=>{
  const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES,metal:'#4f565d'}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o),r=ruins(k,ground),all=[k,m,o,t]
  house(...all);towers(...all);yard(...all);outer(...all,r);inner(...all,r);gate(...all,r);keep(...all,r)
  if(p.tree)for(const [x,z,h,kind,ink] of [[50,-9,20,'round','#3f5a38'],[36,-25,12,'round','#4d6635'],[-17,-20,17,'crown','#4d6635'],[-19,-28,15,'round','#5c7340'],[74,-18,5,'round','#5c7340'],[84,-24,8,'round','#435b2f']])p.tree(x,z,{h,kind,ink})
})}

function tools(k,m,o){
  const {loose,block}=m,{spot,hip}=o
  const slab=(f,pts,o1,o0)=>{const a=pts.map(([u,y])=>spot(f,u,o1,y)),b=pts.map(([u,y])=>spot(f,u,o0,y));k.polygon(a);k.polygon([...b].reverse());for(let i=0;i<a.length;i++){const j=(i+1)%a.length;k.quad(a[j],a[i],b[i],b[j])}}
  /** Bars of stone and lead before the panes of a window. */
  const bars=(f,u,y,w,h,deep,n,cross)=>loose(STONE,PLAIN,()=>{const q=(a,b,c,d,ink)=>k.quad(...[[a,c],[b,c],[b,d],[a,d]].map(([s,v])=>spot(f,s,.05-deep,v)));if(n>1)block(f,u-.07,u+.07,y,y+h,-.05,.04-deep);if(cross)block(f,u-w/2,u+w/2,y+h*.62-.07,y+h*.62+.07,-.05,.04-deep);loose(PANE,PLAIN,()=>{for(let i=1;i<6;i++)if(i!==3||n<2)q(u-w/2+w*i/6-.012,u-w/2+w*i/6+.012,y,y+h);for(let i=1;i<7;i++)q(u-w/2,u+w/2,y+h*i/7-.012,y+h*i/7+.012)})})
  /** Toothed white stones, dir -1 to the left, 1 to the right. */
  const teeth=(f,u,dir,y0,y1,{w=.62,h=.38,out=.035,ink=STONE}={})=>loose(ink,PLAIN,()=>{for(let y=y0,i=0;y<y1-.1;y+=h,i++){const l=i%2?w*.42:w;const a=dir>0?u:u-l,b=dir>0?u+l:u,Y=Math.min(y1,y+h);k.quad(...[[a,y],[b,y],[b,Y],[a,Y]].map(([s,v])=>spot(f,s,out,v)))}})
  /** A window with a cross of stone, toothed frame and a moulding that ends on small figures. */
  function win(f,u,y,w=1.6,h=2.4,{n=w>1.1?2:1,cross=h>1.3,hood=true,tooth=.55,deep=.3}={}){
    bars(f,u,y,w,h,deep,n,cross);for(const s of [-1,1])teeth(f,u+s*w/2,s,y,y+h+.32,{w:tooth})
    loose(STONE,PLAIN,()=>{block(f,u-w/2,u+w/2,y+h,y+h+.32,.035);block(f,u-w/2-.12,u+w/2+.12,y-.16,y,.13)
      if(hood){const e=w/2+.26,Y=y+h+.34;block(f,u-e,u+e,Y,Y+.13,.16);for(const s of [-1,1]){block(f,u+s*e-.07,u+s*e+.07,Y-.3,Y+.1,.14);block(f,u+s*e-.13,u+s*e+.13,Y-.62,Y-.3,.2)}}})
    return [[f.at(u),y,'rect',w,h,deep,'pane']]
  }
  const belt=(f,list,a=0,b=f.long,ink=STONE)=>o.lines(f,list,{from:a,to:b,ink})
  /** A chimney of brick with a head of stone on small arches. */
  const flue=(u,v,l,w,y0,y1,{ink=BRICKS,kind=BRICK}={})=>{const r=e=>box(u-l/2-e,v-w/2-e,u+l/2+e,v+w/2+e);k.using({ink,kind},()=>k.solid(r(0),y0,y1-.9));loose(STONE,PLAIN,()=>{k.solid(r(.04),y1-.9,y1-.35);k.solid(r(.14),y1-1,y1-.88);k.solid(r(.24),y1-.35,y1-.12);k.solid(r(.12),y1-.12,y1)});for(const f of [north(v-w/2,u-l/2,u+l/2),south(v+w/2,u-l/2,u+l/2),east(u+l/2,v-w/2,v+w/2),west(u-l/2,v-w/2,v+w/2)]){const n=Math.max(2,Math.round(f.long/.38));loose('#a39a86',PLAIN,()=>{for(let i=0;i<n;i++)block(f,(i+.5)*f.long/n-.09,(i+.5)*f.long/n+.09,y1-.82,y1-.5,.06)})}}
  /** A dormer of white stone under a pointed gable with leaves along its slopes and a cross on top. */
  function dormer(f,u,y,{w=1.95,h=2.35,crest=2.7,deep=3.2,out=.02,wide=1.25,tall=1.6}={}){
    const g=f.part(u-w/2,u+w/2,out),q=g.at,c=w/2,T=y+h
    k.using({ink:STONE,kind:ASHLAR},()=>{k.solid([q(0),q(w),q(w,-deep),q(0,-deep)],y-.5,T,{openings:[[q(c),y+.42,'rect',wide,tall,.26,'pane']]});m.gable(g,T,T+crest,{thick:.32,cope:null,mid:c})})
    bars(g,c,y+.42,wide,tall,.26,2,true)
    loose(STONE,PLAIN,()=>{block(g,-.08,w+.08,y+.12,y+.3,.12);block(g,-.1,w+.1,T-.06,T+.12,.14)
      for(const s of [-1,1]){const at=j=>[c+s*(c+.05)*(1-j),T+.05+(crest+.05)*j];k.beam(spot(g,at(0)[0],-.08,at(0)[1]),spot(g,at(1)[0],-.08,at(1)[1]),.4,.14);for(let j=1;j<6;j++){const [a,b]=at(j/6.4);const [x,,z]=spot(g,a+s*.1,-.08,0);k.cone(x,z,.06,.15,b+.02,b+.2,4,{under:false,over:false});k.cone(x,z,.15,.03,b+.2,b+.36,4)}
        const [x,,z]=spot(g,c+s*(c-.02),-.05,0);k.cone(x,z,.15,.12,T,T+.45,6);k.cone(x,z,.18,.02,T+.45,T+.9,6)}
      const L=T+crest;for(let i=0;i<3;i++)for(const s of [-1,1])k.beam(spot(g,c+s*(.52-i*.16),.03,T+.25+i*.5),spot(g,c,.03,T+.75+i*.55),.07,.08)
      const [x,,z]=spot(g,c,-.1,0);k.cone(x,z,.12,.09,L,L+.5,6);k.cone(x,z,.09,.2,L+.35,L+.5,6);block(g,c-.3,c+.3,L+.52,L+.7,0,-.2);block(g,c-.1,c+.1,L+.4,L+.95,0,-.2)})
    hip([q(0,-.2),q(0,-deep-1.6),q(w,-deep-1.6),q(w,-.2)],q(c,-.2),q(c,-deep-1.6),T+.06,T+crest*.72,{over:.05,gables:[1,1]})
  }
  /** A round wall with openings, given as [bearing, width, [[y, height, more]]]. */
  function round(x,z,r,y0,y1,list,{ink=PLASTER,kind=PLAIN,n=36,tooth=.45}={}){
    const open=list.flatMap(([b,w,all])=>{const f=side(x,z,r,b,w+1.3);return all.flatMap(([y,h,more])=>win(f,f.long/2,y,w,h,{tooth,...more}))})
    k.using({ink,kind},()=>k.solid(drum(x,z,r,list.map(([b,w])=>[b,w+1.3]),n),y0,y1,{openings:open}))
  }
  const cone=(x,z,r,y0,y1,{n=36,tip=1.7,flare=.32}={})=>{k.using({ink:SLATES,kind:SLATE},()=>{k.cone(x,z,r+flare,r*.93,y0-.12,y0+.45,n);k.cone(x,z,r*.93,.1,y0+.45,y1,n,{under:false})});loose(LEAD,PLAIN,()=>k.cone(x,z,.24,.07,y1-.8,y1+.15,8));m.finial(x,y1+.1,z,tip)}
  const hoop=(x,z,list,ink=STONE)=>loose(ink,PLAIN,()=>{for(const [r0,r1,y0,y1] of list)k.cone(x,z,r0,r1,y0,y1,36)})
  return {slab,bars,teeth,win,belt,flue,dormer,round,cone,hoop}
}

function house(k,m,o,t){
  const {loose,block}=m,a=-13.8,b=20.8,N=-9.4,S=3.1,E=10.6,R=20.3,s=south(S,a,b),n=north(N,a,b),w=west(a,N,S),e=east(b,N,S),DN=[16.4,10.6,5.1,-4.4,-9.9],DS=[-9.6,-3.9,3.4,10.7,16.3]
  k.using(story(['Renaissance house','Renaissancebau'],['Imbert de Bastarnay owned the castle from 1493 and had this house built inside the old walls at the start of the 16th century. Only its main wing above the Indrois survives.','Imbert de Bastarnay besaß die Burg ab 1493 und ließ zu Beginn des 16. Jahrhunderts innerhalb der alten Mauern dieses Haus bauen. Erhalten ist nur der Hauptflügel über dem Indrois.']),()=>{
    const open=[];for(const u of DN){const c=n.c(u),q=u===-9.9||u===5.1?1.35:1.7;open.push(...t.win(n,c,5.9,q,2.6));if(u!==5.1)open.push(...t.win(n,c,1.5,q,2.6,{hood:false}));t.dormer(n,c,E,{w:2.7,h:3.3,crest:3.4,deep:4,wide:1.7,tall:2.2})}
    const d=n.c(5.1);open.push([n.at(d),.95,'rect',1.35,3,.4,'door']);for(const q of [-1,1])t.teeth(n,d+q*.68,q,.9,4.2,{w:.5});loose(STONE,PLAIN,()=>{block(n,d-1.15,d+1.15,3.95,4.4,.06);block(n,d-1.2,d+1.2,4.4,4.55,.16);block(n,d-.68,d+.68,3,3.14,-.05,-.4);for(let i=0;i<5;i++)block(n,d-1.2-i*.3,d+1.2+i*.3,-.3,.92-i*.19,.9+i*.32)})
    DS.forEach((u,i)=>{const c=s.c(u),q=i&&i<4?1.7:1.2;open.push(...t.win(s,c,5.9,q,2.5,{hood:false}),...t.win(s,c,1.3,q,2.4,{hood:false}));t.dormer(s,c,E,{w:q+.95,h:3.2,crest:3.2,deep:4,wide:q,tall:2.1})})
    open.push([e.at(e.c(-5.6)),8.7,'rect',.8,1.7,.3,'pane']);for(const f of [s,n]){t.belt(f,[[E-.7,.14,.08],[E-.16,.16,.26]]);loose(STONE,PLAIN,()=>{block(f,0,f.long,E-.58,E-.16,.05);for(let u=.3;u<f.long;u+=.62)block(f,u,u+.3,E-.5,E-.16,.14)})}
    k.solid(box(a,N,b,S),-1.5,E,{openings:open})
    for(const [f,c] of [[e,e.c(-3.15)],[w,w.c(-3.15)]]){m.gable(f,E,R+.35,{thick:.7,mid:c,cope:STONE,copeWide:.22});for(const u of [0,f.long])t.teeth(f,u,u?-1:1,0,E,{w:.7})}
    o.hip([P(b-.5,S),P(a+.5,S),P(a+.5,N),P(b-.5,N)],P(b-.5,-3.15),P(a+.5,-3.15),E,R,{over:.3,gables:[1,1]})
    t.flue(b-.75,-3.5,1.4,2.3,18,23.4,{ink:OLD,kind:RUBBLE});t.flue(a+.8,-3.5,1.4,2.2,18,22.6,{ink:OLD,kind:RUBBLE});t.flue(9.7,-3.1,.9,1.2,19,22)
    // Turrets at the corners towards the court, on a pier in the east.
    for(const [u,big] of [[b-.2,1],[a+.2,0]]){const [x,z]=P(u,N+.2),q=big?1.45:1.15,g=bear(big?25:335);if(big)k.solid(box(u-.9,N-.75,u+.95,N+1),-1,9.2);k.using({ink:STONE,kind:ASHLAR},()=>{for(let i=0;i<4;i++)k.cone(x,z,q-.5+i*.13,q-.4+i*.14,8.5+i*.45,8.95+i*.45,20);k.solid(drum(x,z,q,[[g,.9]],24),10.3,14.4,{openings:[[side(x,z,q,g,.9).at(.45),12.9,'rect',.5,.9,.25,'dark']]})});t.hoop(x,z,[[q+.02,q+.16,10.2,10.42],[q+.02,q+.18,14.2,14.42]]);t.cone(x,z,q+.04,14.4,big?17.8:17,{n:24,tip:.9,flare:.2})}
  })
  k.using(story(['Stair tower','Treppenturm'],['The eight-sided tower of brick and white stone holds the stair of the house. A slim turret beside it leads on to its top room.','Der achteckige Turm aus Ziegeln und weißem Stein enthält die Treppe des Hauses. Ein schmales Türmchen daneben führt weiter in sein oberstes Zimmer.']),()=>{
    const [x,z]=P(.2,-9.9),q=2.75,g=bear(0),ring=arc(x,z,q,g+22.5,g+382.5,8).reverse(),at=(d,y,w=.55,h=1.1)=>[side(x,z,q*.924,g+d,1).at(.5),y,'rect',w,h,.25,'dark'],f=side(x,z,q*.924,g,2.1),f1=side(x,z,q*.924,g+45,2.1)
    k.using({ink:STONE,kind:ASHLAR},()=>k.solid(ring,-1,6.6,{openings:[[f.at(1.05),.1,'rect',1.1,2,.35,'door'],at(45,4.2,.35,.8),at(-45,4.2,.35,.8)]}));k.using({ink:BRICKS,kind:BRICK},()=>k.solid(ring,6.58,14.3,{openings:[at(0,8.4),at(0,11.2),at(45,9.8),at(-45,9.8)]}))
    for(let i=0;i<8;i++){const h=side(x,z,q*.924,g+i*45,2.1);t.teeth(h,0,1,6.6,14.2,{w:.42});t.teeth(h,h.long,-1,6.6,14.2,{w:.42});loose(STONE,PLAIN,()=>{block(h,-.06,h.long+.06,14,14.4,.14);block(h,-.12,h.long+.12,14.4,14.7,.3);for(let j=0;j<4;j++)block(h,.15+j*.5,.42+j*.5,13.6,14,.12)})}
    loose(STONE,PLAIN,()=>{for(const y of [8.4,11.2]){block(f,.35,1.75,y+1.1,y+1.5,.04);block(f,.35,.76,y-.1,y+1.1,.04);block(f,1.34,1.75,y-.1,y+1.1,.04)}block(f,.3,1.8,2.7,3.5,.08);block(f,.2,1.9,3.5,3.65,.16);for(const c of [.2,1.9])block(f,c-.1,c+.1,4.3,6.9,.12);for(let i=0;i<8;i++){const p=j=>o.spot(f,1.05+Math.cos(j/8*Math.PI)*.85,.1,6+Math.sin(j/8*Math.PI)*.75);k.beam(p(i),p(i+1),.16,.12)}});loose('#efe8d6',PLAIN,()=>t.slab(f,[[.4,4.4],[1.7,4.4],[1.7,6],[1.4,6.5],[.7,6.5],[.4,6]],.05,-.02))
    k.using({ink:SLATES,kind:SLATE},()=>{const c=(R,y)=>arc(x,z,R,g+22.5,g+382.5,8).map(([X,Z])=>[X,y,Z]),A=c(3.15,14.65),B=c(2.55,15.3);for(let i=0;i<8;i++){const j=(i+1)%8;o.up(A[i],A[j],B[j],B[i]);o.up(B[i],B[j],[x,21.6,z])}});m.finial(x,21.5,z,2)
    {const [X,Z]=P(3.05,-9.9);k.using({ink:STONE,kind:ASHLAR},()=>{for(let i=0;i<5;i++)k.cone(X,Z,.45+i*.13,.55+i*.14,7.2+i*.42,7.62+i*.42,18);const h=side(X,Z,1.1,g+20,.8);k.solid(drum(X,Z,1.1,[[g+20,.8]],20),9.3,15.9,{openings:[[h.at(.4),10.9,'rect',.4,.8,.2,'dark'],[h.at(.4),13.4,'rect',.4,.8,.2,'dark']]})});t.hoop(X,Z,[[1.12,1.26,9.2,9.42],[1.12,1.28,15.7,15.92]]);t.cone(X,Z,1.15,15.9,18.8,{n:20,tip:.9,flare:.18})}
  })
}

function towers(k,m,o,t){
  const {loose}=m
  k.using(story(['Round towers','Rundtürme'],['Two round towers stand at the corners above the river. White stone corbels carry their top floor.','Zwei Rundtürme stehen an den Ecken über dem Fluss. Weiße Steinkonsolen tragen ihr oberstes Geschoss.']),()=>{
    for(const [u,v,r,q] of [[-13.6,3.1,3.05,-1],[20.8,2.8,2.95,1]]){
      const [x,z]=P(u,v),A=bear(180-q*28),B=bear(180+q*28),h={hood:false,tooth:.3};t.round(x,z,r,-3.5,12.8,[[A,.95,[[1.4,1.8,h],[5.6,2.1,h],[9.9,1.1,{...h,cross:false}]]],[B,.7,[[3.8,1.1,{...h,cross:false}]]]],{ink:OLD,kind:RUBBLE,n:36});t.hoop(x,z,[[r+.25,r+.02,-3.5,-.2]],OLD)
      k.using({ink:STONE,kind:ASHLAR},()=>{const R=r+.55,bs=[A,B,bear(180+q*80)];k.cone(x,z,r+.1,R,12.6,13.1,36);k.solid(drum(x,z,R,bs.map(b=>[b,.9]),36),13.1,16.3,{openings:bs.map(b=>[side(x,z,R,b,.9).at(.45),14.4,'rect',.6,1,.3,'dark'])});for(let i=0;i<24;i++){const f=side(x,z,r-.02,i*15,.4);m.block(f,.04,.36,11.9,13,.55,-.1,.1);k.cone(...f.at(.2,.52),.1,.02,13,13.6,5)}})
      t.hoop(x,z,[[r+.57,r+.7,13.02,13.18],[r+.57,r+.78,16.1,16.32]]);t.cone(x,z,r+.6,16.3,22.4,{n:36,tip:2.2,flare:.35})
      // A slim stair turret between tower and gable, with a niche.
      const [X,Z]=P(q>0?21.4:-14.4,-1);k.using({ink:STONE,kind:ASHLAR},()=>{for(let i=0;i<4;i++)k.cone(X,Z,.35+i*.16,.5+i*.16,3.8+i*.5,4.3+i*.5,16);k.cone(X,Z,.82,.82,5.8,8.4,16);k.cone(X,Z,1,1,8.4,16.3,18)});t.cone(X,Z,1.02,16.3,19.4,{n:18,tip:.8,flare:.18});if(q>0){const f=side(X,Z,.83,bear(80),1);loose('#4a443b',PLAIN,()=>t.slab(f,[[.08,5.9],[.92,5.9],[.92,7.3],[.75,7.65],[.5,7.8],[.25,7.65],[.08,7.3]],.06,-.1));const [a,b]=f.at(.5,.2);m.figure(a,5.95,b,1.5,{ink:'#a69c86',turn:bear(80)})}
    }
  })
}

const Y=sides(K)
/** The outbuildings on the north side of the court. */
function yard(k,m,o,t){
  const {loose,block}=m,P=K.P,b=K.box
  k.using(story(['Outbuildings','Wirtschaftsgebäude'],['A long range of old walls under slate stands on the north side of the court, with a square stair tower and stone dormers.','An der Nordseite des Hofs steht ein langer Bau aus altem Mauerwerk unter Schiefer, mit quadratischem Treppenturm und steinernen Gauben.']),()=>{
    const h={hood:false,tooth:.4},A=[-19.2,-1.2,-7.4,5.2,11.4],B=[-1.2,20.6,-5.6,5.6,9.4]
    {const s=Y.south(A[3],A[0],A[1]),n=Y.north(A[2],A[0],A[1]),w=Y.west(A[0],A[2],A[3]),e=Y.east(A[1],A[2],A[3]),op=[],bk=[];for(const u of [-17,-13.6,-10.4]){const c=s.c(u);for(const y of [1.7,5,8.2])op.push(...t.win(s,c,y,1.1,y>8?1.7:2,h));t.dormer(s,c,A[4],{w:1.9,h:2.2,crest:2.3,wide:1.1,tall:1.5,deep:3})}
      for(const u of [-16.6,-8.4]){const c=n.c(u);for(const y of [1.6,5,8.3])bk.push(...t.win(n,c,y,1.4,2.1,h));t.dormer(n,c,A[4],{w:2.1,h:2.4,crest:2.4,wide:1.3,tall:1.7,deep:3})}
      k.solid(b(A[0],A[2],A[1],A[3]),-3,A[4],{openings:[...op,...bk]});for(const f of [w,e])m.gable(f,A[4],18.6,{thick:.6,cope:STONE,copeWide:.2,mid:f.c(-1)});o.hip([P(A[1]-.3,A[3]),P(A[0]+.3,A[3]),P(A[0]+.3,A[2]),P(A[1]-.3,A[2])],P(A[1]-.3,-1),P(A[0]+.3,-1),A[4],18.3,{over:.3,gables:[1,1]})}
    {const s=Y.south(B[3],B[0],B[1]),n=Y.north(B[2],B[0],B[1]),e=Y.east(B[1],B[2],B[3]),op=[];for(const u of [2.6,8.2,17])op.push(...t.win(s,s.c(u),4.9,1.7,2,{...h,cross:u<9}));op.push([s.at(s.c(2.4)),1,'round',2.2,2.4,.4,'door'],[s.at(s.c(8.6)),1,'rect',2.3,2.7,.4,'door'],[s.at(s.c(16.8)),1,'round',2,2.8,.4,'door'])
      for(const u of [5.4,12.6])t.dormer(s,s.c(u),B[4]-.9,{w:2.1,h:3,crest:2.5,wide:1.1,tall:1.9,deep:3.6});for(const u of [2,7,12,16.6])op.push(...t.win(n,n.c(u),4.4,1.5,2.1,h),[n.at(n.c(u)),7.9,'rect',.7,.8,.3,'dark'])
      loose(STONE,ASHLAR,()=>{const c=s.c(16.8);for(const q of [-1,1])block(s,c+q*1.5-.45,c+q*1.5+.45,.5,4.4,1.1);block(s,c-2,c+2,3.8,4.9,1.1)});loose(RED,WOOD,()=>block(s,s.c(16.8)-1,s.c(16.8)+1,1,3.7,1,.9))
      k.solid(b(B[0],B[2],B[1],B[3]),-2.5,B[4],{openings:op});m.gable(e,B[4],18.8,{thick:.6,cope:STONE,copeWide:.2,mid:e.c(-.2)});o.hip([P(B[1]-.3,B[3]),P(B[0],B[3]),P(B[0],B[2]),P(B[1]-.3,B[2])],P(B[1]-.3,-.2),P(B[0],-.7),B[4],18.4,{over:.3,gables:[1,1]})
      t.flueK=(u,v,l,w,y0,y1,ink=BRICKS,kind=BRICK)=>{k.using({ink,kind},()=>k.solid(b(u-l/2,v-w/2,u+l/2,v+w/2),y0,y1));loose(STONE,PLAIN,()=>k.solid(b(u-l/2-.12,v-w/2-.12,u+l/2+.12,v+w/2+.12),y1-.35,y1-.1))};t.flueK(7,1.6,1.1,1.8,14,20);t.flueK(20.1,-.2,1,1.6,17,20.6,OLD,RUBBLE);t.flueK(-19.2+.7,-1,1,1.6,17,20.4,OLD,RUBBLE);t.flueK(-9.6,-2.4,1,1.5,15,20)}
    {const s=Y.south(10,-8.2,-3.4),op=[];for(const f of [s,Y.east(-3.4,4.8,10)])for(const y of [3,6.4,9.8])op.push(...t.win(f,f.long/2,y,.55,1,{...h,cross:false,n:1}));k.solid(b(-8.2,4.8,-3.4,10),-1,12.8,{openings:op});for(const f of [s,Y.east(-3.4,4.8,10),Y.west(-8.2,4.8,10)])for(const u of [0,f.long])t.teeth(f,u,u?-1:1,0,12.6,{w:.55});o.hip([P(-3.4,4.8),P(-3.4,10),P(-8.2,10),P(-8.2,4.8)],P(-5.8,7.2),P(-5.8,7.2),12.8,18.4,{over:.35})}
    // The lean-to against the inner wall in the west.
    k.solid([[16.8,-45.6],[29.8,-45.6],[29.8,-39],[16.8,-39]],-1.5,5);k.using({ink:SLATES,kind:SLATE},()=>{o.up([16.6,9.6,-46],[30.4,9.6,-46],[30.4,4.8,-38.7],[16.6,4.8,-38.7])});k.using({ink:PLASTER,kind:RUBBLE},()=>k.polygon([[16.8,5,-39],[16.8,5,-45.6],[16.8,9.4,-45.6]]))
  })
}

/** Points on a map line with heights for a broken wall. */
const run=(r,pts,thick,opt={})=>pts.slice(1).forEach((q,i)=>{const p=pts[i],l=Math.hypot(q[0]-p[0],q[1]-p[1]),e=thick*.4,x=(q[0]-p[0])/l*e,z=(q[1]-p[1])/l*e;r.line([p[0]-x,p[1]-z],[q[0]+x,q[1]+z],thick,[p,q],{rag:.35,step:1.6,...opt})})
const ivy=(k,m,f,list)=>m.loose('#5d7643',LEAVES,()=>{for(const [u,y,W,h] of list){const w=W*1.3,p=[],q=(a,b)=>{const [x,z]=f.at(a,.14);p.push([x,b,z])},j=i=>Math.abs(Math.sin(i*4.7+u*1.3));for(let i=0;i<=6;i++)q(u-w/2+w*i/6+j(i+9)*.4-.2,y-h*(.55+.45*j(i)));for(let i=6;i>=0;i--)q(u-w/2+w*i/6+j(i+3)*.3,y-j(i+20)*(i%6?.6:h*.12));k.polygon(p)}})

function outer(k,m,o,t,r){
  const {loose,block}=m
  k.using(story(['Outer wall','Äußere Mauer'],['Foulques Nerra, count of Anjou, had a fortress built on this spur in 1005. Two rings of walls with round towers surround it; the outer one holds back the terrace above the street.','Foulques Nerra, Graf von Anjou, ließ 1005 auf diesem Sporn eine Festung errichten. Zwei Mauerringe mit Rundtürmen umgeben sie; der äußere stützt die Terrasse über der Straße.']),()=>k.using({ink:ROUGH},()=>{
    const foot=-12.5,o1={foot,rag:.2};run(r,[[-67,-28,-.3],[-50,-32.5,-.3],[-34,-37.4,-.4],[-18,-43,-.4],[-1,-50,-.6]],1.3,o1);run(r,[[16.4,-52.6,-.6],[30,-52.8,-.4],[44,-52,-.3],[58.5,-50.2,.4]],1.3,{foot:-11,rag:.25});run(r,[[63.8,-49.4,1.6],[74,-48.6,1.8],[81,-46,2],[86,-41.6,2],[89,-35,1.8],[90.6,-27,1.4],[91.4,-18,1],[90,-11,.8],[86.5,-5,.6]],1.2,{foot:-9,rag:.3})
    const bast=(x,z,q,y,f)=>{k.solid(arc(x,z,q,0,360,36).reverse(),f,y-.6,{out:.5,top:['#8d9462',CLOTH]});r.wall(arc(x,z,q,0,360,30),y,{inner:[arc(x,z,q-.6,0,360,24)],foot:y-1.2,rag:.18,step:1.2})};bast(8.2,-53,8.4,-.9,-13);bast(-73.6,-23.2,7,-.1,-13.5)
    // Along the river side the wall stands low above the village roofs.
    run(r,[[-64,17,.7],[-52,12.4,.7],[-38,9.4,.8],[-20,9.2,.8],[-6,8.6,.7],[10,7.9,.7],[26,8.4,.8],[36,6.4,1],[50,4.6,2.4]],.7,{foot:-7,rag:.12});run(r,[[55,1.6,4.6],[64,2.8,4.4],[72,4.6,5.6]],1.3,{foot:-8,rag:.4});bast(-69.4,19.6,6.6,.7,-13)
    r.wall(arc(53.4,3.4,3,0,360,24),4.8,{foot:-9,rag:.3,step:1});loose('#c9bda0',PLAIN,()=>{for(let i=0;i<9;i++){const x=-69.4+Math.sin(i/9*6.28)*.8,z=19.6+Math.cos(i/9*6.28)*.8;k.box(frame(x,z,-i*40),.6,.3,-.1,.6)}})
    const f=face([-1,-50.6],[-50,-33]);ivy(k,m,f,[[6,-1.2,8,5.5],[17,-1.4,9,7],[30,-1,10,6],[42,-1,8,5]]);const g=face([44,-52.7],[17,-53.3]);ivy(k,m,g,[[5,-.8,9,6],[15,-.8,9,7.4],[23,-1,7,5]]);const h=face([81,-46.7],[64.4,-50.1]);ivy(k,m,h,[[4,1.3,8,7],[12,1.3,8,8.4]])
  }))
  k.using(story(['Postern','Ausfallpforte'],['A small gate tower with slits and a row of corbels opens to the street in the north.','Ein kleiner Torturm mit Schlitzen und einer Reihe von Konsolen öffnet sich zur Straße im Norden.']),()=>{
    const f=face([63.9,-53.8],[58.9,-54.2]),q=f.at,L=f.long;k.using({ink:'#d2c5a6',kind:RUBBLE},()=>k.solid([q(0),q(L),q(L,-5),q(0,-5)],-10.5,1.6,{openings:[[q(L/2),-8.7,'round',2.2,2.9,.5,'door'],[q(L/2-.9),-2.6,'rect',.22,1.3,.4,'dark'],[q(L/2+.9),-2.6,'rect',.22,1.3,.4,'dark']]}))
    for(const u of [0,L])t.teeth(f,u,u?-1:1,-9,1,{w:.8,h:.5});m.arch(f,L/2,-8.7,-6.9,1.12,.5,.05,10);loose(STONE,PLAIN,()=>{for(let i=0;i<9;i++)block(f,.1+i*.58,.42+i*.58,.7,1.6,.45,-.1,.12)});k.using({ink:STONE,kind:ASHLAR},()=>{const w=e=>[q(-e,e),q(L+e,e),q(L+e,-5),q(-e,-5)];k.solid(w(.45),1.6,2.1);for(const u of [-.4,1.6,3.6])k.solid([q(u,.4),q(u+1.5,.4),q(u+1.5,0),q(u,0)],2.1,2.8)})
  })
}

function inner(k,m,o,t,r){
  k.using(story(['Inner wall','Innere Mauer'],['The higher inner ring guards the court on the sides away from the river. In the 14th century the Bueil family strengthened the castle.','Der höhere innere Ring schützt den Hof auf den Seiten abseits des Flusses. Im 14. Jahrhundert verstärkte die Familie Bueil die Burg.']),()=>k.using({ink:OLD},()=>{
    run(r,[[-67,-25,8.4],[-52,-26,7.8],[-38,-28.6,7.6],[-26,-31.6,7.4],[-14,-36,7.2],[-1,-42.6,8.2],[6,-46,8.6],[17,-47.2,9]],1.7,{foot:-3.5,rag:.45});r.line([17,-47],[30.4,-46.8],1.2,9.7,{foot:-3,rag:.15})
    run(r,[[78,-35,13.4],[77.9,-28,13.6],[77.8,-23,9.4],[77.8,-15,8.8],[77.8,-8,11.4],[77.8,-1.4,15]],2.1,{foot:-3,rag:.7,step:1.2});run(r,[[69.6,-37,7.8],[78,-36,8]],1.6,{foot:-2.5,rag:.4})
    k.using({ink:SLATES,kind:SLATE},()=>k.solid([[70,-37],[77.2,-36],[77.2,-32],[70,-33]],6.6,7.1));k.solid([[70.2,-36.8],[77,-35.8],[77,-32.2],[70.2,-33.2]],-1,6.6)
    ivy(k,m,face([79.1,-6],[79.1,-34]),[[5,9,7,6],[13,8,8,5.6],[21,8.4,6,4]]);ivy(k,m,face([-1,-43.6],[-52,-27]),[[6,6.8,9,6.5],[18,6.4,11,6],[32,6.8,11,7],[45,7,8,6]])
  }))
}

/** The ruined gatehouse in the east. */
function gate(k,m,o,t,r){
  const {loose}=m,w=(x,z,y,q,h,kind='rect',back)=>[x,z,y,q,h,kind,...(back?[back]:[])]
  k.using(story(['Gatehouse','Torbau'],['The Chauvigny family built the entrance towers in the 12th century. Round towers flank the gate; its floors are gone, and the sky shows through the windows above the arch.','Die Familie Chauvigny baute im 12. Jahrhundert die Eingangstürme. Runde Türme flankieren das Tor; die Decken fehlen, und durch die Fenster über dem Bogen scheint der Himmel.']),()=>k.using({ink:OLD},()=>{
    // Wall with the gate and two windows above it.
    r.wall([[77,-1.2],[78.8,-1.2],[78.8,4.6],[77,4.6]],[[78,-1,15],[78,1.6,14.6],[78,4.6,14]],{foot:-2,rag:.35,step:.9,windows:[w(78.8,1,.1,2.4,4.6,'pointed'),w(78.8,1.1,6.5,1.4,2.4),w(78.8,1.1,10.4,1.4,2.5),w(78.8,3.5,.1,.9,2.3,'pointed','door')]})
    const f=face([78.8,4.6],[78.8,-1.2]);loose(STONE,PLAIN,()=>{for(const y of [6.5,10.4]){m.block(f,3.43,3.57,y,y+2.4,-.7,-.95);m.block(f,2.8,4.2,y+1.5,y+1.65,-.7,-.95);for(const s of [-1,1])t.teeth(f,3.5+s*.72,s,y-.2,y+2.8,{w:.5})}for(const s of [-1,1])for(let i=0;i<5;i++){const p=j=>[3.6+s*1.32*(1-(j/5)**1.6),2.6+Math.sin(j/5*Math.PI/2)*2.25];k.beam(o.spot(f,p(i)[0],.03,p(i)[1]),o.spot(f,p(i+1)[0],.03,p(i+1)[1]),.12,.34)}});m.loose('#d8d2c2',PLAIN,()=>{for(let i=-3;i<4;i++)m.block(f,3.6+i*.34-.03,3.6+i*.34+.03,3,3.1+1.6*Math.cos(i*.36),-.3,-.36);m.block(f,2.4,4.8,2.9,3,-.28,-.38)})
    // The outer tower: round towards the road, cut straight along the passage.
    const T=[[79,4.4],...arc(82.6,7.4,3.9,30,200,14)],ring=T;r.wall(ring,[[80,5,12.6],[84.6,4.4,13],[86.4,8,14.4],[83,11.4,14.2]],{inner:[[[80.2,6],[83.8,5.8],[84.8,8],[83,9.8],[81,9.4]]],foot:-9.5,rag:.5,step:.9,windows:[w(86.4,6.6,2.6,.26,1.6,'rect','dark'),w(86.4,6.6,8.4,.26,1.6,'rect','dark'),w(83.4,11.2,8.4,1.2,1.8,'rect','dark'),w(82.4,11.2,3,.26,1.4,'rect','dark')]});k.cone(82.6,7.4,4.9,3.92,-10,-2.4,30)
    // The tower on the corner to the river and the wall between both.
    r.wall(arc(74.8,6,3.6,0,360,26),[[72,5,13.4],[78,6,14],[75,9.4,13.2]],{inner:[arc(74.8,6,2.4,0,360,18)],foot:-9.5,rag:.5,step:.9,windows:[w(74.4,9.6,4.6,.26,1.4,'rect','dark'),w(72,8.2,8.6,.26,1.4,'rect','dark')]});k.cone(74.8,6,4.5,3.62,-10,-2,28)
    r.line([77.6,8.2],[80.6,9.4],1.2,[[77.6,8,12.4],[80.6,9.4,13.2]],{foot:-8,rag:.4,windows:[w(79,9.4,6.8,1.1,1.8),w(79,9.4,10,1,1.5)]})
    // The wing north of the passage with a high stub at its end.
    r.wall([[78.6,-5.4],[85.4,-5],[86.4,-1.4],[78.8,-1]],[[79,-3,12],[82.4,-3,9.6],[84,-3,9.8],[85.8,-3,12.6]],{inner:[[[79.8,-4.3],[84.2,-4],[84.8,-2.2],[79.8,-2]]],foot:-3,rag:.4,step:.8,windows:[w(82.4,-1.2,1.4,.95,1.8,'rect','pane'),w(82.4,-1.2,5,.95,1.8,'rect','pane')]})
    const g=face([78.8,-1],[86.4,-1.4]);for(const y of [1.4,5])for(const s of [-1,1])t.teeth(g,3.65+s*.48,s,y-.2,y+2.1,{w:.45});t.teeth(g,g.long,-1,0,11.6,{w:.7});const c=face([79,4.4],[84.55,4.02]);void c
  }))
}

/** What is left of the oldest tower at the western end. */
function keep(k,m,o,t,r){
  k.using(story(['Remains in the west','Reste im Westen'],['Tall stumps of masonry stand above the western end of the spur, where the oldest tower of the fortress is sought.','Hohe Mauerstümpfe stehen über dem Westende des Sporns, wo der älteste Turm der Festung vermutet wird.']),()=>k.using({ink:OLD},()=>{
    r.wall([[-80,-5.4],[-71.4,-9.6],[-70.4,-3],[-74.6,3.6],[-78.4,7],[-80.6,4]],[[-79,-4,11.4],[-72,-8.6,10.6],[-71,-4,7.6],[-75,2,8],[-79,5,10.6]],{inner:[[[-78.2,-4.2],[-72.6,-6.8],[-72,-3.4],[-75.6,1.8],[-78.4,2.6]]],foot:-1,rag:.5,step:1});k.solid([[-78.3,-4.3],[-72.4,-7],[-71.8,-3.3],[-75.5,2],[-78.5,2.8]].reverse(),0,7.8,{top:['#a8a698',PAVING]});run(r,[[-71.6,-9.6,9.6],[-69.4,-16,8.4],[-67,-24.6,8.4]],1.8,{foot:-3,rag:.5});r.line([-79.6,6],[-73,13.4],1.4,[[-79,7,4.6],[-73,13,5.6]],{foot:-1,rag:.4});for(const [x,z,y] of [[-77.6,-13,7]])r.wall([[x-1,z-3.4],[x+.9,z-3],[x+.7,z+2],[x-.8,z+1.8]],y,{foot:-3,rag:.7,step:.8})
  }))
}

export const castle=surveyed({
  id:'montresor',name:['Château de Montrésor','Schloss Montrésor'],place:['Montrésor, France','Montrésor, Frankreich'],spot:[1.2012,47.1557],zero:106,survey:200,office:'fr',park:150,reach:200,woods:[60,.25],themes:[['3',['High Middle Ages','Hochmittelalter']],['5',['Renaissance','Renaissance']]],
  clear:(x,z)=>Math.hypot(x,z)>150||clearOf([...BARE,COURT])(x,z),
  look:{loose:true,wall:['#d9ccb0',6],trim:'#e2d9c4',windows:{wide:.95,high:1.4,every:4,story:2.9},parts:[]},
  more,
  about:['The ground, trees and houses around come from the laser survey of the French mapping agency, and so do the outlines and heights of house, outbuildings, walls and gatehouse. Fronts, towers and dormers are drawn by hand after photographs, to about half a metre; where trees hide the house from the air, it is placed after its other half. The tops of the ruined walls follow the laser, their broken edges are made up. Estimated are the western end of the house towards the court, the inner sides of the gate towers and the ruins at the western end of the spur, which stand among trees. Some trees in the court are left out, and the inside is not shown.','Gelände, Bäume und Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts, ebenso Umrisse und Höhen von Haus, Wirtschaftsgebäuden, Mauern und Torbau. Fronten, Türme und Gauben sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau; wo Bäume das Haus aus der Luft verdecken, richtet es sich nach seiner anderen Hälfte. Die Höhen der zerfallenen Mauern folgen dem Laser, ihre Bruchkanten sind erfunden. Geschätzt sind das Westende des Hauses zum Hof hin, die Innenseiten der Tortürme und die Ruinen am Westende des Sporns, die zwischen Bäumen stehen. Einige Bäume im Hof sind weggelassen, das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The Renaissance house within two rings of ruined walls above the village.','Das Renaissancehaus in zwei Ringen zerfallener Mauern über dem Dorf.']]],
  mini:{view:[[0,2,-10],150,30,190],foot:-12},home:[[20,3,-6],148,14,150],cover:[[26,5,-8],150,13,122],
  sights:[[['Court front','Hoffront'],[4,8,-4],8,9,50],[['Above the Indrois','Über dem Indrois'],[8,5,0],176,3,90],[['Gatehouse','Torbau'],[79,5.6,2.4],96,4,24],[['Outbuildings','Wirtschaftsgebäude'],[50,7,-37],212,10,44],[['Double walls','Doppelte Mauern'],[-14,0,-34],325,12,80],[['From the south-east','Von Südosten'],[42,5,-4],150,9,120],[['From above','Von oben'],[0,0,-15],30,38,200]],
  story:[['In 1005 Foulques Nerra, count of Anjou, ordered a fortress on the spur above the Indrois and gave it to his captain Roger. The Chauvigny family added the entrance towers in the 12th century, and the Bueil family strengthened the walls in the 14th.','1005 ließ Foulques Nerra, Graf von Anjou, auf dem Sporn über dem Indrois eine Festung errichten und gab sie seinem Hauptmann Roger. Im 12. Jahrhundert fügte die Familie Chauvigny die Eingangstürme hinzu, im 14. verstärkte die Familie Bueil die Mauern.'],
    ['Imbert de Bastarnay owned Montrésor from 1493. His Renaissance house of the early 16th century stands inside the old walls; only its main wing is left. The church in the village was built between 1519 and 1541.','Ab 1493 gehörte Montrésor Imbert de Bastarnay. Sein Renaissancehaus aus dem frühen 16. Jahrhundert steht innerhalb der alten Mauern; erhalten ist nur der Hauptflügel. Die Kirche im Dorf entstand zwischen 1519 und 1541.'],
    ['Count Xavier Branicki, a Pole and a friend of Napoleon III, bought the castle in 1849 and died here in 1879. It still belongs to his family.','Graf Xavier Branicki, ein Pole und Freund Napoleons III., kaufte die Burg 1849 und starb hier 1879. Sie gehört noch heute seiner Familie.']],
  sources:[['Château de Montrésor: visitor leaflet','https://cdt37.media.tourinsoft.eu/upload/Depliant-Montresor-2018.pdf'],['French ministry of culture: Montrésor, house of illustrious people','https://www.culture.gouv.fr/regions/drac-centre-val-de-loire/actualites-regionales-centre-val-de-loire/le-chateau-de-montresor-labellise-maisons-des-illustres']]
})
