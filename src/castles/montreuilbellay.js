import {surveyed} from './survey.js'
import {drum,face,mason,side} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {arc,ASHLAR,BRICK,CLOTH,frame,GLASS,IRON,PLAIN,RUBBLE,SLATE,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. 0 is the court of the castle, 56.1 m above the sea; x runs east, z south.
// Each building has axes of its own: u along its length, v towards the town.
const NEW=turned(-47.7,5.5,49),KITCHEN=turned(-25.7,28.5,54),GATE=turned(12.3,6.5,59),CHURCH=turned(48.3,-13.1,104.1)
const STONE='#e9e0ca',TRIM='#f0e9d6',SLATES='#686c71',LEAD='#7b838a',BRICKS='#c39a84',SAND='#d9cbaa',OLD='#c9bc9d',WALL='#bfb193'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-72,20],[-70,0],[-54,-16],[-40,-16],[-8,-34],[14,-58],[14,-66],[30,-76],[62,-95],[76,-95],[92,-62],[92,20],[84,24],[60,24],[34,30],[34,54],[5,54],[5,30],[-26,50],[-60,42]],[[-6,-66],[-12,-76],[29,-106],[38,-95],[-1,-65]]]
// No trees within these rings.
const FREE=[[[-72,22],[-70,2],[-52,-16],[-38,-14],[-26,-4],[-6,14],[-4,26],[-26,49],[-58,42]],[[-1,12],[-1,0],[8,-6],[22,-12],[24,-30],[66,-26],[78,-8],[74,8],[58,20],[38,18],[24,20],[24,30],[32,40],[28,54],[8,54],[6,34],[0,18]],[[50,14],[70,10],[72,24],[60,27],[60,52],[52,52]],[[73,20],[73,6],[77,-4],[77,-14],[90,-24],[83,-26],[83,-50],[88,-62],[82,-72],[76,-95],[62,-95],[28,-70],[16,-66],[16,-54],[30,-58],[46,-72],[66,-82],[77,-66],[77,20]],[[-6,-66],[-12,-76],[29,-106],[38,-95],[-1,-65]]]
/** The gravel court between new castle and gatehouse. */
const COURT=[[-39,-9.5],[-22,-20.5],[-15,-22],[-8,-28],[-4,-30],[-9,-17],[-1,-7],[-2,1],[1,6],[3,10.5],[-12,20.5],[-14,20],[-36,27],[-46,25],[-55,24],[-48,10],[-42,-2]]
const story=(name,text)=>({item:{name,text}})

function more(k,ground){k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#4b525a'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD}),on=D=>tools(k,m,o,D)
  castle_(k,m,o,on(NEW));lodgings(k,m,o,on(KITCHEN));gate(k,m,o,on(GATE));church(k,m,o,on(CHURCH));walls(k,m,o,on(turned(0,0,90)),ground)
})}

/** A round wall with a gap: thick, from the bearing `from` to `to`. */
const curved=(x,z,r,thick,from=0,to=359.5,n=40)=>[...arc(x,z,r,from,to,n),...arc(x,z,r-thick,from,to,n).reverse()]

function tools(k,m,o,D){
  const {loose,block}=m,{up}=o,{P,F,bear}=D,p=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]}
  /** A window with a frame and, if wanted, the ledge that turns down on both sides. */
  const win=(f,u,y,w,h,{n=w>1?2:1,bar=h>1.7?[.62]:[],hood=false,...own}={})=>o.cross(f,u,y,w,h,{n,cross:bar,panes:0,rim:.14,post:.12,deep:.3,hood:hood?'flat':undefined,...own})
  const hole=(f,u,y,w=.5,h=.7)=>[f.at(u),y,'rect',w,h,.3,'dark']
  const doorway=(f,u,y,w,h)=>{loose(TRIM,PLAIN,()=>m.arch(f,u,y,y+h-w/2,w/2+.03,.16,.07,8));return [f.at(u),y,'segment',w,h,.3,'door']}
  /** Slits for the beams of a drawbridge, or of the wall-walk. */
  const slit=(f,u,y0,y1,w=.22)=>loose('#4a4740',PLAIN,()=>block(f,u-w/2,u+w/2,y0,y1,.025))
  /** A chimney of brick with a hat of small holes. */
  const stack=(u,v,l,w,y0,y1)=>{const [x,z]=P(u,v),g=frame(x,z,D.turn);k.using({ink:BRICKS,kind:BRICK},()=>k.box(g,l,w,y0,y1));loose('#bf7a5a',PLAIN,()=>{k.box(g,l+.16,w+.16,y1-.95,y1-.82);k.box(g,l+.14,w+.14,y1-.14,y1+.04)});loose('#4a3029',PLAIN,()=>{for(const s of [-1,1])for(const [f,L] of [[face(P(u-s*l/2,v+s*w/2),P(u+s*l/2,v+s*w/2)),l],[face(P(u+s*l/2,v+s*w/2),P(u+s*l/2,v-s*w/2)),w]])for(let i=0,n=Math.max(1,Math.round(L/.6));i<n;i++)block(f,(i+.5)*L/n-.07,(i+.5)*L/n+.07,y1-.6,y1-.35,.015)})}
  /** A roof with a flatter foot: each side a list of [u, v, y] lines from the eaves to the ridge. */
  const slope=(...rows)=>k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<rows.length-1;i++){const [a,b]=rows[i],[c,d]=rows[i+1],q=[p(...a),p(...b)];c===d||Math.hypot(c[0]-d[0],c[1]-d[1])<.01?up(...q,p(...c)):up(...q,p(...d),p(...c))}})
  const crest=(a,b)=>loose(LEAD,PLAIN,()=>k.beam(p(...a),p(...b),.26,.18))
  const eave=(f,y,a=0,b=f.long)=>loose(TRIM,PLAIN,()=>block(f,a,b,y-.24,y,.16))
  /** A dormer of stone that grows out of the wall, with its steep gable set with leaves. */
  const dorm=(f,u,y,top,tip,{w=1.75,wide=.8,win:[a,h],deep=3,rich=false})=>{
    const d=f.part(u-w/2,u+w/2,.1),q=d.at,c=w/2;k.solid([q(0),q(w),q(w,-deep),q(0,-deep)],y,top,{openings:win(d,c,a,wide,h,{rim:.12,deep:.09,hood:false})})
    o.lines(d,[[y+.05,.14,.1],[top-.08,.16,.13]]);m.gable(d,top,tip,{thick:.34,copeWide:.18})
    o.hip([q(0,-.2),q(0,-deep-1),q(w,-deep-1),q(w,-.2)],q(c,-.2),q(c,-deep-1),top+.05,tip-.25,{over:.04,gables:[1,1],ridge:SLATES})
    loose(TRIM,PLAIN,()=>{const [x,,z]=o.spot(d,c,-.15,0);for(let i=1;i<5;i++)for(const s of [-1,1]){const r=i/5,g=o.spot(d,c+s*c*(1-r)*1.04,-.15,top+(tip-top)*r+.12);k.cone(g[0],g[2],.09,.05,g[1],g[1]+.2,5)}k.cone(x,z,.08,.06,tip,tip+.75,6);k.beam([x-.26,tip+.62,z],[x+.26,tip+.62,z],.1);k.beam([x,tip+.62,z-.26],[x,tip+.62,z+.26],.1);if(rich)for(const s of [.12,w-.12])o.pinnacle(...o.spot(d,s,.06,top-.6),1.9,.12)})
  }
  /** Small triangular vents of slate on a roof. */
  const vent=(u,v,y,b)=>{const [x,z]=P(u,v),f=side(x,z,0,bear(b),.6);k.using({ink:SLATES,kind:PLAIN},()=>{up(o.spot(f,0,0,y),o.spot(f,.3,0,y+.45),o.spot(f,.3,-1.1,y+.45));up(o.spot(f,.6,0,y),o.spot(f,.3,0,y+.45),o.spot(f,.3,-1.1,y+.45))});loose('#33363a',PLAIN,()=>k.polygon([o.spot(f,.06,-.03,y),o.spot(f,.54,-.03,y),o.spot(f,.3,-.03,y+.38)]))}
  /** Brackets of three stones under a crown that stands out from a face. */
  const brackets=(f,y0,y1,out,{every=.78,a=0,b=f.long}={})=>loose(TRIM,PLAIN,()=>{const n=Math.max(1,Math.round((b-a)/every)),e=(b-a)/n;for(let i=0;i<n;i++)for(let j=0;j<3;j++)block(f,a+(i+.5)*e-.16,a+(i+.5)*e+.16,y0+(y1-y0)*j/3,y0+(y1-y0)*(j+1)/3,out*(j+1)/3,-.1,out*(j+.55)/3)})
  const point=(u,v,r,y0,y1,{n=24,lip=.25}={})=>{const [x,z]=P(u,v),h=y1-y0;o.bell(x,z,[[r+lip,y0],[r*.84,y0+h*.16],[.05,y1]],{ink:SLATES,n});loose(LEAD,PLAIN,()=>k.cone(x,z,.14,.05,y1-.4,y1+.3,7))}
  const vane=(u,v,y,h=1.6)=>{const [x,z]=P(u,v);loose('#33383c',IRON,()=>{k.cone(x,z,.05,.03,y,y+h,5);k.beam([x-.32,y+h*.62,z],[x+.32,y+h*.62,z],.045);k.beam([x,y+h*.62,z-.32],[x,y+h*.62,z+.32],.045);k.cone(x,z,.02,.14,y+h*.25,y+h*.33,6);k.cone(x,z,.14,.02,y+h*.33,y+h*.41,6)})}
  /** Faces by the side they look to; c gives the place along the face for u or v. */
  const north=(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south=(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east=(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west=(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})
  /** A stair in a tower with eight sides. windows: [bearing, [[y, w, h]…]]. */
  const stair=(u,v,r,y0,top,list,{n=8,turn=0}={})=>{const [x,z]=P(u,v),s=2*r*Math.tan(Math.PI/n)*.985,open=[];for(const [b,rows,own={}] of list){const f=side(x,z,r,bear(b),s);for(const [y,w,h] of rows)open.push(...own.door?[[f.at(s/2),y,'segment',w,h,.3,'door']]:win(f,s/2,y,w,h,{rim:.12,...own}))}k.solid(drum(x,z,r,Array.from({length:n},(_,i)=>[(bear(turn)+i*360/n)%360,s]),16),y0,top,{openings:open});return [x,z]}
  /** A window with a pointed arch, three lights and rings of stone. */
  const big=(f,u,y,w,h)=>{const sp=y+h-w*.86;loose(TRIM,PLAIN,()=>{for(const s of [-1,1]){block(f,u+s*(w/2+.1)-.1,u+s*(w/2+.1)+.1,y,sp,.08);for(let i=0;i<5;i++){const p=j=>{const a=j/5*Math.PI/3;return o.spot(f,u+s*(Math.cos(a)*w-w/2)*1.05,.06,sp+Math.sin(a)*w*1.02)};k.beam(p(i),p(i+1),.2,.16)}block(f,u+s*w/6-.05,u+s*w/6+.05,y,sp+.15,-.12,-.34)}for(let i=-1;i<2;i++)m.arch(f,u+i*w/3,sp,sp,w/6-.05,.09,-.12,6);for(const [a,b] of [[-.24,.42],[.24,.42],[0,.72]])m.arch(f,u+a*w,sp+b*w-.03,sp+b*w-.03,w*.12,.08,-.12,8,0,360);block(f,u-w/2-.25,u+w/2+.25,y-.25,y,.16)});return [f.at(u),y,'pointed',w,h,.4,'pane']}
  return {north,south,east,west,stair,big,p,win,hole,doorway,slit,stack,slope,crest,eave,dorm,vent,brackets,point,vane}
}

/** The new castle over the river: three round towers, a stair tower and gables to the court. */
function castle_(k,m,o,t){
  const {loose,block}=m,{P,F,bear}=NEW,ring=NEW.ring,box=NEW.box,{north,south,east,west,win,hole,slit,slope,crest,dorm,stack,stair,big,point,vane,p}=t,E=14.4
  k.using(story(['New castle','Neues Schloss'],['Built in the 15th century on the edge of the terrace. Its three towers go down eleven metres deeper on the side of the river than the walls to the court.','Im 15. Jahrhundert an der Kante der Terrasse gebaut. Seine drei Türme reichen auf der Flussseite elf Meter tiefer hinab als die Mauern zum Hof.']),()=>{
    const N=north(-6.8,-9,6),S=south(5.1,-9,9.6),R=east(13,-6.8,5.1),out=[]
    for(const u of [-6.7,2])for(const [y,h] of [[-.8,3],[4.9,3],[10.3,2.9]])out.push(...win(N,N.c(u),y,1.7,h,{hood:true}))
    for(const u of [-6.7,2])out.push(hole(N,N.c(u-2.6),-5.5,.35,1.2))
    for(const [y,h] of [[4.8,3.3],[10,3]])out.push(...win(S,S.c(6.6),y,2,h,{hood:true}));out.push(...win(S,S.c(-6),3.6,1,3.6,{hood:true}),...win(S,S.c(-6.3),9.4,1.4,2.7,{hood:true}),hole(S,S.c(2),1.2,.5,.9))
    // Front to the entrance: door, great window with a balcony, windows in the gable.
    out.push(...win(R,R.c(-.6),7.2,2.1,3.6,{bar:[.62]}),...win(R,R.c(-.5),13.2,1.7,2.1,{bar:[]}),[R.at(R.c(-.6)),1,'segment',1.9,2.9,.4,'door'])
    k.solid(box(-13.3,-6.8,13,5.1),-12,E,{openings:out});for(const f of [N,S])t.eave(f,E+.05)
    m.gable(east(13,-7,5.3),E,22.3,{thick:.5,mid:5.3+.8,copeWide:.3});loose('#3b3a37',PLAIN,()=>block(R,R.c(-.7)-.15,R.c(-.7)+.15,17.6,18.7,.03))
    loose(TRIM,PLAIN,()=>{const c=R.c(-.6);block(R,c-1.7,c+1.7,6.6,6.9,.7);for(let i=0;i<9;i++)block(R,c-1.5+i*.375-.05,c-1.5+i*.375+.05,6.9,7.7,.62,.52);block(R,c-1.7,c+1.7,7.65,7.85,.7,.48);for(const [y,w,h] of [[4,1.35,1.9],[10.9,1.6,1.9]]){for(const s of [-1,1]){block(R,c+s*w-.12,c+s*w+.12,y-1.5,y+.3,.2);for(let j=0;j<5;j++){const q=i=>{const a=i/5;return o.spot(R,c+s*w*(1-a)**.8,.12,y+h*a**1.7)};k.beam(q(j),q(j+1),.26,.2)}o.pinnacle(...o.spot(R,c+s*(w+.1),.14,y+.2),1.6,.12)}block(R,c-.12,c+.12,y+h-.1,y+h+.7,.2);block(R,c-.3,c+.3,y+h+.25,y+h+.45,.24)}})
    m.buttress(R,R.c(-3.3),1.1,0,13,{out:.9,low:1.1,cap:1.6});m.buttress(R,R.c(2.7),.9,0,11,{out:.8,low:1,cap:1.6});o.pinnacle(...o.spot(R,R.c(2.7),.5,12.3),3,.35);o.pinnacle(...o.spot(R,R.c(-3.3),.5,14.4),2.6,.35)
    // Roof, with a wing towards the south that shows gables to the court.
    slope([[-14,-7.2,E],[13,-7.2,E]],[[-14,-.8,22.2],[13,-.8,22.2]]);slope([[-14,5.5,E],[13,5.5,E]],[[-14,-.8,22.2],[13,-.8,22.2]]);crest([-14,-.8,22.2],[13,-.8,22.2])
    const G=south(11.2,-14.9,-9),Q=east(-9,5,11.2),L=west(-14.9,3,11.2),wing=[];wing.push(big(Q,Q.c(7.9),2.2,1.3,3),big(Q,Q.c(7.9),6.9,1.3,3.4),...win(Q,Q.c(7.9),12,1.3,1.7),[G.at(3),1.2,'round',1.5,2.6,.35,'pane'],...win(G,3,8,1.4,2.4),hole(L,5,9,.6,1.2))
    k.solid(box(-14.9,4.5,-9,11.2),-7,E,{openings:wing});m.gable(G,E,21.8,{thick:.45,copeWide:.28});m.gable(south(5,-13.3,-9),E,17,{thick:.3,cope:null});slope([[-15.2,-.8,E],[-15.2,11,E]],[[-12,-.8,21.8],[-12,11,21.8]]);slope([[-8.7,3,E],[-8.7,11,E]],[[-12,3,21.8],[-12,11,21.8]]);crest([-12,-.8,21.8],[-12,11,21.8])
    const g=east(-8.95,5.6,10.2);m.gable(g,E-.1,20.4,{thick:.4,copeWide:.26});slope([[-8.95,5.5,E],[-12,5.5,E]],[[-8.95,7.9,20.3],[-12,7.9,20.3]]);slope([[-8.95,10.3,E],[-12,10.3,E]],[[-8.95,7.9,20.3],[-12,7.9,20.3]]);loose('#3b3a37',PLAIN,()=>block(g,2,2.6,16.8,17.9,.03));m.buttress(G,5.4,1,0,12,{out:.8,low:1,cap:1.6});o.pinnacle(...o.spot(G,5.4,.45,13.4),3,.3)
    for(const u of [-7.4,2])dorm(N,N.c(u),E-.2,17.8,21,{w:2.6,wide:1.5,win:[E+.6,2.4],deep:3.4});dorm(S,S.c(6.6),E-.2,18.2,21.6,{w:2.8,wide:1.7,win:[E+.7,2.6],deep:3.4,rich:true});dorm(S,S.c(-6.4),E-.2,17.6,20.4,{w:2,wide:1.1,win:[E+.6,2.2]})
    for(const q of [[-2.8,-.8,1.6,1,21,25],[-12.4,-.8,1.5,1.1,21,24.6],[-11.7,11,1.4,.9,17,24.5],[-4.4,1.2,.8,1.3,17,24.4]])stack(...q)
  })
  // Stairs.
  k.using(story(['Stair tower','Treppenturm'],['The great stair has a window on every storey, one above the other, with carved panels between them. Four gables stand around its pointed roof.','Die große Treppe hat auf jedem Geschoss ein Fenster, eines über dem anderen, mit gemeißelten Feldern dazwischen. Vier Giebel stehen um ihr spitzes Dach.']),()=>{
    const [u,v,r]=[13,7,3.85],[x,z]=stair(u,v,r,-1,17,[[90,[[1.2,1.5,1.7],[3.7,1.5,1.7],[6.2,1.5,1.7],[9.3,1.5,1.9],[14,1.5,1.9]]],[180,[[3,.6,.9],[6,.6,1.1],[9.3,.6,1.1],[12.5,.6,1.1]]],[225,[[3.3,.6,.9],[8,.6,1.1]]],[135,[[.1,1.5,2.2]],{door:1}]]),w=2*r*Math.tan(Math.PI/8)*.98
    const f=side(x,z,r,bear(90),w),c=w/2;loose(TRIM,PLAIN,()=>{for(const y of [3.05,5.55,8.3,11.6,13.2]){block(f,c-.95,c+.95,y,y+.5,.12);for(let i=0;i<4;i++)m.arch(f,c-.69+i*.46,y+.12,y+.2,.14,.06,.18,5)}for(const s of [-1,1])block(f,c+s*1.1-.09,c+s*1.1+.09,.6,17,.14)});for(let i=0;i<8;i++)o.lines(side(x,z,r,bear(i*45),w),[[12.75,.2,.14],[16.8,.22,.2]])
    for(const b of [0,90,180,270]){const h=side(x,z,r,bear(b),w);dorm(h,w/2,16.6,20.4,24.6,{w:2.7,wide:1.4,win:[17.4,2],deep:2.6})}o.bell(x,z,[[r+.55,16.95],[2.6,20.4],[1.5,24],[.1,28.4]],{ink:SLATES,n:16});loose(LEAD,PLAIN,()=>k.cone(x,z,.25,.06,27.5,29.2,8));vane(u,v,29,2)
    stack(u-3.3,v+1.6,1.3,1.1,15,25.8)
    const [a,b]=stair(-1.6,6.6,2.55,-1,17.2,[[180,[[.1,1.1,2.1]],{door:1}],[135,[[4,.6,1],[7,.6,1],[10,.6,1],[15.2,.5,.8]]],[225,[[5.5,.55,.9],[11,.55,.9]]]]);loose(TRIM,PLAIN,()=>k.cone(a,b,2.7,2.95,16.95,17.2,16));point(-1.6,6.6,2.65,17.2,24.4,{n:8,lip:.5});vane(-1.6,6.6,24.6,1.8);stack(.4,7.2,1.1,1.3,17,24.8)
  })
  // Three round towers: an upper storey on a ring of stones, open to the sky, each with a small stair.
  for(const [u,v,foot,wins,extra,turret] of [[11.2,-8.5,-13,[320,25],[[7.2,-10,1.5,1.1,24.5],[7.6,-6.5,1.6,1,24],[14.2,-8.2,1.4,1.1,23.4]],[6.8,-7.4]],[-13.9,-8,-11,[330,265],[[-10,-9,1.1,1.3,22.6]],[-14.4,-4.2]],[-18.2,3.6,-10,[285,235],[[-14.6,1.2,1.1,1.3,23],[-15.3,7.6,1,1.2,22.8]],[-15.6,3.4]]]){
    const [x,z]=P(u,v),r=5.05,open=[],up=[],fl=[];for(const b of wins){fl.push([bear(b),2.4]);const f=side(x,z,r,bear(b),2.4);for(const [y,h] of [[-.4,3],[5.4,3.1],[11.2,3]])open.push(...win(f,1.2,y,1.5,h,{hood:true}));open.push(slit(f,1.2,-6,-4.8,.12)||[f.at(1.2),-8,'rect',.3,.8,.2,'dark']);const g=side(x,z,r+.25,bear(b),2.4);up.push([g.at(1.2),18.6,'rect',.9,1.2,.5,'dark'])}
    k.solid(drum(x,z,r,fl,44),foot,16.1,{openings:open});k.cone(x,z,r+.7,r+.03,foot,foot+6,44);loose(TRIM,PLAIN,()=>{k.cone(x,z,r+.04,r+.4,15.7,16.15,44);k.cone(x,z,r+.35,r+.3,16.15,16.4,44)})
    k.solid(drum(x,z,r+.25,[],44),16.1,17.9,{top:['#9c9078',RUBBLE]});k.solid(curved(x,z,r+.25,.65),17.8,20.7);loose(TRIM,PLAIN,()=>k.solid(curved(x,z,r+.34,.82),20.7,20.9));for(const b of wins){const g=side(x,z,r+.26,bear(b),1);loose('#4a4740',PLAIN,()=>block(g,.1,.9,18.3,19.5,.02))}
    for(let i=0;i<4;i++){const g=side(x,z,r+.3,30+i*90,.3);loose(TRIM,PLAIN,()=>block(g,0,.3,16.6,16.85,.9))}
    for(const [a,b,l,w,y] of extra)stack(a,b,l,w,17.5,y);const [a,b]=P(...turret);k.solid(drum(a,b,1.25,[],16),16,23.2);loose(TRIM,PLAIN,()=>k.cone(a,b,1.28,1.42,23,23.2,16));point(...turret,1.3,23.2,26.4,{n:16});vane(...turret,26.5,1.7)
  }
  // Steps to the door.
  k.using({ink:STONE,kind:ASHLAR},()=>{k.solid(box(13,-4.4,16.2,1),-2,.95,{top:['#d8ceb6',CLOTH]});k.stairs([...P(19,-1.8),0],[...P(16.2,-1.8),.95],3,{solidTo:-1,tread:.4});const f=face(P(16.1,-3.4),P(13,-3.4));m.balustrade(south(-4.2,13,16.1),0,3.1,.95,{h:.9})})
}

/** Kitchen and lodgings of the canons along the south wall. */
function lodgings(k,m,o,t){
  const {loose,block}=m,{P,F,bear}=KITCHEN,ring=KITCHEN.ring,box=KITCHEN.box,{north,south,east,west,win,hole,slope,crest,dorm,stack,point,vane}=t
  k.using(story(['Kitchen','Küche'],['The kitchen of the 15th century stands by itself. Its fire burned in the middle of the room, and the smoke left through the stone lantern on the roof.','Die Küche des 15. Jahrhunderts steht für sich. Ihr Feuer brannte in der Mitte des Raums, der Rauch zog durch die steinerne Laterne auf dem Dach ab.']),()=>{
    const N=north(-9.1,.8,13.4),W=west(.8,-9.1,-2.6),E=east(13.4,-9.1,2.5),y=6.6;k.solid(box(.8,-9.1,13.4,3),-3,y,{openings:[...win(N,N.c(4),2.2,1.1,1.8),...win(N,N.c(9.8),2.2,1.1,1.8),t.doorway(N,N.c(7),.1,1.2,2.4),...win(W,W.c(-6.5),2,1,1.9),...win(E,E.c(-5.5),2.3,1,1.8),...win(E,E.c(-1.5),2.3,1,1.8)]})
    const T=[7,-3,14.6],q=.35;slope([[.8-q,-9.1-q,y],[13.4+q,-9.1-q,y]],[T,T]);for(const u of [.8-q,13.4+q])slope([[u,-9.1-q,y],[u,3,y]],[T,[7,3,13.6]]);crest(T,[7,3,13.6]);m.gable(south(3,.8,13.4),y,13.5,{thick:.3,cope:null,mid:6.2});t.eave(N,y);const [x,z]=P(7,-3);k.solid(drum(x,z,.6,[],8),13.5,14.8);loose('#3b3a37',PLAIN,()=>{for(let i=0;i<8;i++)block(side(x,z,.55,i*45+22.5,.32),.06,.26,14.9,15.8,.02)});loose(TRIM,PLAIN,()=>{k.cone(x,z,.53,.53,14.8,15.9,8);k.cone(x,z,.75,.75,15.9,16.05,8);k.cone(x,z,.65,.06,16.05,17.2,8);k.cone(x,z,.75,.75,14.7,14.85,8)});stack(1.5,-3,1,1.9,6,15.6);stack(12.9,-3.4,1,1.9,5,15.2)
  })
  k.using(story(['Lodgings of the canons','Wohnungen der Stiftsherren'],['A row of small dwellings for the priests of the collegiate church, each with its own round stair. They leaned against the wall of the fortress. A steam bath from that time is preserved.','Eine Reihe kleiner Wohnungen für die Geistlichen der Stiftskirche, jede mit eigener runder Treppe. Sie lehnen sich an die Festungsmauer. Ein Dampfbad aus dieser Zeit ist erhalten.']),()=>{
    const y=8.4,N=north(-2.8,-12,.8),E=east(-11.2,-14,-2.8),one=[],two=[];for(const u of [-1.4,-6.6]){one.push(...win(N,N.c(u),1.1,1,1.9),...win(N,N.c(u),5.6,1,2.3));dorm(N,N.c(u),y-.3,9.9,12.2,{w:2,wide:.9,win:[y+.25,.95],deep:2})}for(const v of [-6,-11.5]){two.push(...win(E,E.c(v),1.1,1,1.9),...win(E,E.c(v),5.6,1,2.3));dorm(E,E.c(v),y-.3,9.9,12.2,{w:1.9,wide:.9,win:[y+.25,.95],deep:2})}
    k.solid(box(-12,-2.8,.8,3.6),-4,y,{openings:one});k.solid(ring([[-19.5,-14],[-11.2,-14],[-11.2,3],[-16,3],[-19.5,-5]]),-4,y,{openings:two});t.eave(N,y);t.eave(E,y)
    slope([[-11,-3.2,y],[1,-3.2,y]],[[-14.5,3.2,13.2],[1,3.2,13.2]]);k.solid(box(-14.5,3.05,.8,3.5),y,13.15);slope([[-10.8,-14.2,y],[-10.8,-3,y]],[[-16.4,-14.2,13.8],[-16.4,3,13.8]]);slope([[-20,-14.2,10.6],[-20,-5,10.6]],[[-16.4,-14.2,13.8],[-16.4,3,13.8]]);m.gable(north(-14,-20.6,-10.9),y,13.9,{thick:.4,mid:5.6,copeWide:.26});crest([-16.4,-14,13.8],[-16.4,3,13.8])
    for(const [u,v,r] of [[-4,-3,1.75],[-9.9,-4,1.9],[-11.2,-9,1.75]]){const [x,z]=P(u,v),f=[330,20].map(b=>side(x,z,r,bear(u<-10?b+90:b),1)),q=f.flatMap((g,i)=>i?[[g.at(.5),.1,'rect',.85,2,.25,'door'],...win(g,.5,7.6,.35,1,{rim:.06})]:[...win(g,.5,3.4,.5,.8,{rim:.08}),...win(g,.5,6.2,.35,1,{rim:.06})]);k.solid(drum(x,z,r,[330,20].map(b=>[bear(u<-10?b+90:b),1]),18),-3,10.6,{openings:q});loose(TRIM,PLAIN,()=>k.cone(x,z,r+.03,r+.18,10.35,10.6,18));point(u,v,r+.05,10.6,16.6,{n:18});vane(u,v,16.8,1)}
    for(const q of [[-9.6,1,1,1.3,10,16],[-3.8,1,1,1.3,10,16.2],[.6,1.2,1,1.3,10,15.4],[-14,-3,1.3,1,11,16.6],[-14.6,-12,1.3,.9,10,15.8]])stack(...q)
  })
}

/** The gatehouse with its two towers and the old lodge behind it. */
function gate(k,m,o,t){
  const {loose,block}=m,{P,F,bear}=GATE,ring=GATE.ring,box=GATE.box,{north,south,east,west,win,hole,slit,slope,crest,dorm,stack,stair,point,vane,p}=t,E=13.2
  k.using(story(['Gatehouse','Torhaus'],['Two slim round towers guard the bridge. In the 15th century they received tall gables with windows, more for show and comfort than for war. The slits above the arch held the beams of the drawbridge.','Zwei schlanke Rundtürme bewachen die Brücke. Im 15. Jahrhundert erhielten sie hohe Fenstergiebel, mehr für Ansehen und Wohnlichkeit als für den Krieg. In den Schlitzen über dem Bogen lagen die Balken der Zugbrücke.']),()=>{
    const f=south(9.2,-7.6,-2.6),c=2.5,b=south(4,-9.4,-1)
    // The arch leads through to the court.
    const L=f.long,plate=(g,at,w,h,top,deep)=>{const L=g.long,q=[];for(let i=0;i<=8;i++){const a=Math.PI/3*Math.min(1,i/4),s=i<=4?-1:1,j=i<=4?i/4:(8-i)/4,e=j*Math.PI/3;q.push([at-L/2+s*(Math.cos(e)*w-w/2),h-w*.866+Math.sin(e)*w])}k.plate(g.frame(L/2,-deep/2),[[-L/2,-6],[at-L/2-w/2,-6],...q,[at-L/2+w/2,-6],[L/2,-6],[L/2,top],[-L/2,top]],[],deep)}
    plate(f,c,2.6,4.7,5.4,1);const B=north(-5.7,-9.4,-1);plate(B,B.c(-5),2.8,4.4,5.4,1);for(const [u0,u1] of [[-9.4,-6.5],[-3.6,-1]])k.solid(box(u0,-5.2,u1,9),-6,5.4);k.solid(box(-7.6,-5.6,-2.6,9.1),-6,.02);k.using({ink:'#7d7568',kind:PLAIN},()=>k.solid(box(-6.6,-4.8,-3.5,8.3),5.1,5.4))
    const front=[6.3,10.1,13.6].flatMap((y,i)=>win(f,c,y,1.9,i<2?2.4:2.5,{hood:i===2}));k.solid(box(-7.6,3.5,-2.6,9.2),5.4,16.8,{openings:front});m.gable(f,16.8,20.3,{thick:.45,copeWide:.26});slope([[-7.9,9,15.4],[-7.9,-2,15.4]],[[-5.1,9,20.1],[-5.1,-2,20.1]]);slope([[-2.3,9,15.4],[-2.3,-2,15.4]],[[-5.1,9,20.1],[-5.1,-2,20.1]]);crest([-5.1,9,20.1],[-5.1,-2,20.1]);for(const u of [1.05,3.95])slit(f,u,4.6,8.6,.25);loose(TRIM,PLAIN,()=>{for(const y of [9.2,12.9])block(f,.1,L-.1,y,y+.18,.1);block(f,1.7,3.3,5.4,6.1,.12)})
    // Old lodge: court side with three dormers, gable to the west.
    const N=north(-5.7,-9.4,14),out=[];for(const u of [-3.2,1.4,8.2])for(const [y,h] of [[1.4,2.5],[6.6,2.6]])if(!(u===-3.2&&y<2))out.push(...win(N,N.c(u),y,1.5,h,{hood:true}))
    for(const u of [-3.2,1.4,8.2])dorm(N,N.c(u),E-.5,16,19.4,{w:2.4,wide:1.4,win:[13.55,2.1],deep:3.2});k.solid(box(-9.4,-5.7,14,.5),5.4,E,{openings:out.filter(q=>q[1]>5.4)});k.solid(box(-.9,-5.7,14,3.6),-5,5.5,{openings:out.filter(q=>q[1]<5)});k.solid(box(-9.4,-5.4,-6.4,4),-5,5.5)
    const S=south(3.9,-.6,10),so=[...win(S,S.c(8.4),2.4,1.6,2.4,{hood:true}),...win(S,S.c(8.4),7.2,1.6,2.4,{hood:true}),...win(S,S.c(.9),6.6,.9,2.3),...win(S,S.c(.9),2.2,.8,1.8),hole(S,S.c(2.6),10.8,.5,.8)];k.solid(box(-.6,.3,10,3.9),-6,E,{openings:so});dorm(S,S.c(8.4),E-.5,16.4,19.8,{w:2.6,wide:1.6,win:[13.55,2.4],deep:3.4});dorm(S,S.c(.9),E-.5,15.8,18.8,{w:2,wide:1,win:[13.55,1.8]});t.eave(N,E);t.eave(S,E)
    const y=E-.1;slope([[-9.6,-6.1,y],[14,-6.1,y]],[[-9.6,-2,20.2],[14,-2,20.2]]);slope([[-9.6,4.2,y],[14,4.2,y]],[[-9.6,-2,20.2],[14,-2,20.2]]);crest([-9.6,-2,20.2],[13,-2,20.2]);m.gable(west(-9.4,-5.9,4),y,20.4,{thick:.45,mid:3.9,copeWide:.26});k.solid(box(-9.4,-2,-6.4,4),5.4,E)
    // A square tower without windows for the closets.
    const q=south(6.6,3.4,6.6);k.solid(box(3.4,3.5,6.6,6.6),-6,12.2,{openings:[hole(q,1.6,8.4,.3,.9)]});slope([[3.2,6.9,12.1],[6.8,6.9,12.1]],[[5,4.2,17],[5,4.2,17]]);for(const u of [3.2,6.8])slope([[u,6.9,12.1],[u,1.5,12.1]],[[5,4.2,17],[5,1.5,17]]);loose(TRIM,PLAIN,()=>block(q,0,3.2,11.9,12.15,.12))
    // Two towers with four gables each.
    for(const [u,v] of [[-9.6,7.9],[-.7,9.7]]){const [x,z]=P(u,v),r=2.85,open=[],bs=[135,225];for(const b of [225,172]){const g=side(x,z,r,bear(b),1.2);open.push([g.at(.6),b===225?6.4:9.6,'rect',.42,.8,.3,'dark'])}for(const b of bs){const g=side(x,z,r,bear(b),1.5);open.push(...win(g,.75,13.7,.85,1.3))}
      k.solid(drum(x,z,r,[...[225,172].map(b=>[bear(b),1.2]).slice(1),...bs.map(b=>[bear(b),1.5])],36),-8,15.4,{openings:open});k.cone(x,z,r+.7,r+.02,-8,1.5,36);loose(TRIM,PLAIN,()=>k.cone(x,z,r+.03,r+.2,15.1,15.4,36))
      o.bell(x,z,[[r+.5,15.35],[r*.72,16.6],[1.5,18.6],[.8,20.6],[.1,23]],{ink:SLATES,n:24});for(const b of [45,135,225,315])dorm(side(x,z,r-.2,bear(b),2),1,15.4,18.5,21,{w:1.8,wide:.9,win:[16.3,1.7],deep:1.7});loose(LEAD,PLAIN,()=>{k.cone(x,z,.2,.08,22.4,23.6,8);k.cone(x,z,.1,.38,23.6,23.75,10);k.cone(x,z,.38,.1,23.75,23.95,10)});vane(u,v,23.9,1.3)}
    // Stairs to the court, their upper storey of brick.
    for(const [u,v,r,h] of [[-7,-6.9,2.5,13],[13.8,-6.2,2.2,12.2]]){const [x,z]=stair(u,v,r,-2,h,[[0,[[2,.6,1],[5,.6,1],[8,.6,1],[10.8,.6,.9]]],[315,[[3.4,.55,.9],[9.4,.55,.9]]],[45,[[.1,1,2.1]],{door:1}]]);k.using({ink:'#cdb39c',kind:BRICK},()=>k.solid(drum(x,z,r+.18,Array.from({length:8},(_,i)=>[(bear(0)+i*45)%360,2*(r+.18)*Math.tan(Math.PI/8)*.985]),16),h,h+2.6));loose(TRIM,PLAIN,()=>k.cone(x,z,r*1.03,r*1.12,h-.2,h,16));const g=side(x,z,r+.18,bear(0),1);loose('#3b3a37',PLAIN,()=>block(g,.25,.75,h+1,h+1.7,.02));point(u,v,r+.45,h+2.6,h+8.6,{n:8,lip:.5});loose(LEAD,PLAIN,()=>{k.cone(x,z,.1,.34,h+9,h+9.15,10);k.cone(x,z,.34,.1,h+9.15,h+9.35,10)});vane(u,v,h+8.8,2)}
    // Wing towards the church road with a gable at its end.
    const g0=[12.4,-3],d=[.38,.925],n=[.925,-.38],at=(a,s,h)=>[g0[0]+d[0]*a+n[0]*s,g0[1]+d[1]*a+n[1]*s,...h===undefined?[]:[h]],r4=[at(0,4.3),at(15.6,4.3),at(15.6,-4.4),at(0,-4.4)],end=F(...at(15.6,-4.4),...at(15.6,4.3)),sw=F(...at(5,-4.4),...at(15.6,-4.4)),ne=F(...at(15.6,4.3),...at(0,4.3)),wo=[...win(end,4.4,7.2,1.7,2.6,{hood:true}),...win(end,5,2.4,1.3,2),...win(sw,3,6.8,1.5,2.5,{hood:true}),...win(sw,8.4,6.8,1,2.3),...win(sw,3,2.2,1.1,2),...win(ne,4,6.8,1.4,2.4),...win(ne,9.5,6.8,1.4,2.4),...win(ne,4,2,1.1,1.9),t.doorway(ne,8,.6,1.1,2.4)]
    k.solid(ring(r4),-5,12,{openings:wo});slope([at(-1,4.7,11.9),at(15.4,4.7,11.9)],[at(-1,0,19.4),at(15.4,0,19.4)]);slope([at(-1,-4.8,11.9),at(15.4,-4.8,11.9)],[at(-1,0,19.4),at(15.4,0,19.4)]);crest(at(0,0,19.4),at(15.4,0,19.4));m.gable(end,12,19.7,{thick:.45,mid:4.4,copeWide:.28});loose('#3b3a37',PLAIN,()=>block(end,4,4.7,14.5,15.6,.03));dorm(sw,3,11.7,14.8,17.6,{w:2.2,wide:1.2,win:[12.4,1.9]})
    const an=[at(15.6,3.6),at(21,3.6),at(21,-4.4),at(15.6,-4.4)];k.solid(ring(an),-4,7,{openings:[...win(F(...at(21,-4.4),...at(21,3.6)),4,3,1.2,1.8)]});slope([at(15.6,4,6.9),at(21.3,4,6.9)],[at(15.6,-.4,11),at(21.3,-.4,11)]);slope([at(15.6,-4.8,6.9),at(21.3,-4.8,6.9)],[at(15.6,-.4,11),at(21.3,-.4,11)]);m.gable(F(...at(21,-4.4),...at(21,3.6)),7,11.1,{thick:.4,mid:4,copeWide:.24})
    for(const q of [[-6.8,-2,1,1.6,19,23.6],[-1.2,-2.4,1.5,1,19,23.4],[3.9,-1.6,1.5,1,19,23.4],[12.6,-2,1.4,1.1,19,23.6],[...at(15,-2),1.4,1,14,20.6],[...at(20.7,-2),1.3,1,8,14]])stack(...q)
  })
}

/** The collegiate church, once the chapel of the castle. */
function church(k,m,o,t){
  const {loose,block}=m,{P,F,bear}=CHURCH,ring=CHURCH.ring,box=CHURCH.box,{north,south,east,west,win,hole,slit,slope,crest,big,vane,p}=t,E=17.3
  k.using(story(['Collegiate church of Notre-Dame','Stiftskirche Notre-Dame'],['The church of the castle and burial place of the Harcourt family, built in the 15th century. In 1810 it was given to the parish. The bridge to it, which goes round the court of the castle, dates from 1863.','Die Kirche des Schlosses und Grablege der Familie Harcourt, im 15. Jahrhundert gebaut. 1810 kam sie an die Pfarrei. Die Brücke zu ihr, die am Schlosshof vorbeiführt, stammt von 1863.']),()=>{
    const N=north(-8,-20.9,18.4),S=south(7.6,-20.9,18.4),W=west(-20.9,-8,7.6),bays=[-16.5,-9.3,-2.4,4.7,10,15.2],open=[]
    for(const f of [N,S])for(const u of bays)open.push(big(f,f.c(u),9.2,2.3,6.3))
    const c=W.c(-.2);open.push([W.at(c),.2,'pointed',2.2,4.4,.5,'door'])
    k.solid(ring([[-20.9,-8],[19,-8],[22.9,-5.8],[24.7,-2.6],[24.7,2.4],[22.2,5.6],[19,7.6],[-20.9,7.6]]),-3,E,{openings:[...open,...[[[19,7.6],[22.2,5.6]],[[22.2,5.6],[24.7,2.4]],[[24.7,2.4],[24.7,-2.6]],[[24.7,-2.6],[22.9,-5.8]],[[22.9,-5.8],[19,-8]]].map(([a,b])=>{const f=F(...a,...b);return big(f,f.long/2,3.6,1.9,7.4)})]})
    for(const [a,b] of [[[22.2,5.6],[1,1]],[[24.7,2.4],[1,.4]],[[24.7,-2.6],[1,-.4]],[[22.9,-5.8],[1,-1]]]){const l=Math.hypot(...b),e=[b[0]/l,b[1]/l],[x,z]=P(a[0]+e[0]*.6,a[1]+e[1]*.6),g=frame(x,z,CHURCH.turn+Math.atan2(e[1],e[0])*57.3);k.box(g,1.8,1,-3,12.5);loose(TRIM,PLAIN,()=>{k.box(g,1.9,1.1,8,8.25);k.box(g,1.3,.9,12.5,14)});o.pinnacle(x,14,z,2,.3)}
    for(const f of [N,S])o.lines(f,[[E-.35,.3,.25],[8.6,.2,.12]])
    // West front: door under a pointed gable, blind rose, gable.
    loose(TRIM,PLAIN,()=>{for(const s of [-1,1]){for(let i=0;i<5;i++){const q=j=>{const a=j/5;return o.spot(W,c+s*1.6*(1-a)**.8,.14,2.8+4.6*a**1.6)};k.beam(q(i),q(i+1),.3,.24)}block(W,c+s*1.6-.2,c+s*1.6+.2,0,3,.25);o.pinnacle(...o.spot(W,c+s*1.7,.2,3),2.6,.18)}block(W,c-.12,c+.12,7.2,8.4,.2);m.arch(W,c,12,12,2.1,.35,.2,20,0,360)});loose('#b9b09c',PLAIN,()=>k.polygon(Array.from({length:20},(_,i)=>o.spot(W,c+Math.cos(i*.31416)*2.1,.03,12+Math.sin(i*.31416)*2.1))));loose(TRIM,PLAIN,()=>{for(let i=0;i<8;i++){const a=i/8*Math.PI*2;k.beam(o.spot(W,c,.08,12),o.spot(W,c+Math.cos(a)*2.1,.08,12+Math.sin(a)*2.1),.14,.1)}m.arch(W,c,12,12,.6,.14,.12,10,0,360)})
    m.gable(west(-20.9,-8.2,7.8),E,28.6,{thick:.9,mid:8.1,copeWide:.4});slit(W,c,20.5,22.5,.3)
    // Roof with a round end, and the slim spire.
    const y=E,R=[-20.6,-.1,28.3],Q=[17.6,-.1,28.3];slope([[-20.6,-8.5,y],[19.1,-8.5,y]],[[-20.6,-5.3,20.6],[18.7,-5.3,20.6]],[R,Q]);slope([[-20.6,8.1,y],[19.1,8.1,y]],[[-20.6,5.1,20.6],[18.7,5.1,20.6]],[R,Q]);const A=[[19.1,-8.5],[23.3,-6.1],[25.2,-2.7],[25.2,2.5],[22.6,6],[19.1,8.1]];for(let i=0;i<5;i++)slope([[...A[i],y],[...A[i+1],y]],[Q,Q]);loose('#a9765a',PLAIN,()=>k.beam(p(...R),p(...Q),.3,.22))
    const [x,z]=P(-3.4,-.1),g=frame(x,z,CHURCH.turn);k.using({ink:SLATES,kind:SLATE},()=>k.box(g,3.4,3.4,25,28.6));loose('#5b6167',PLAIN,()=>{for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])k.box(frame(...P(-3.4+a*1.45,-.1+b*1.45),CHURCH.turn),.4,.4,28.5,32.2);for(const f of [north(-1.75,-5.1,-1.7),south(1.55,-5.1,-1.7),east(-1.7,-1.8,1.6),west(-5.1,-1.8,1.6)])for(const q of [.95,2.45]){m.arch(f,q,28.7,30.6,.55,.14,.05,6);block(f,q-.7,q+.7,29.4,29.55,.12)}k.box(g,3.7,3.7,32,32.3);k.box(g,2.4,2.4,28.5,32)});o.bell(x,z,[[2.5,32.25],[1.3,34.6],[.08,45]],{ink:SLATES,n:8});loose(LEAD,PLAIN,()=>k.cone(x,z,.2,.06,44,45.6,8));vane(-3.4,-.1,45.4,2)
    // Corner towers of the front: one ends in a broken pinnacle, one under a small roof.
    k.solid(box(-23.2,-9.8,-19.8,-5.8),-3,18);for(const [a,b] of [[-23.2,-9.8],[-23.2,-5.8]]){const [q,w]=P(a+.4,b+(b<-7?.4:-.4));k.box(frame(q,w,CHURCH.turn),.9,.9,18,21);o.pinnacle(q,21,w,2.4,.32)}{const [q,w]=P(-21.4,-7.8);k.box(frame(q,w,CHURCH.turn),2.6,2.6,18,22.6);k.cone(q,w,1.75,.55,22.6,29.4,4);loose(TRIM,PLAIN,()=>k.cone(q,w,1.95,1.95,22.4,22.7,4))}
    {const u=-21.8,v=6.4,[q,w]=P(u,v);k.solid(box(u-1.6,v-2,u+2,v+2),-3,19.4,{openings:[hole(west(u-1.6,v-2,v+2),2,14,.35,1.4),hole(west(u-1.6,v-2,v+2),2,7,.35,1.2)]});loose(TRIM,PLAIN,()=>k.solid(box(u-1.8,v-2.2,u+2.2,v+2.2),19.3,19.6));const T=[u+.2,v,22];for(const [a,b] of [[[u-1.9,v-2.3],[u+2.3,v-2.3]],[[u+2.3,v-2.3],[u+2.3,v+2.3]],[[u+2.3,v+2.3],[u-1.9,v+2.3]],[[u-1.9,v+2.3],[u-1.9,v-2.3]]])slope([[...a,19.55],[...b,19.55]],[T,T])}
    // Buttresses: two pairs reach far out like walls, with an arch below; low chapels between them.
    for(const s of [-1,1]){const w=s<0?-8:7.6;for(const [u,far] of [[-5.8,5.2],[1.4,4.8]]){const f=(s<0?F(u+1,w-far,u+1,w):F(u+1,w+far,u+1,w)),L=far,z0=-L/2;k.plate((s<0?east(u+1,w-far,w):east(u+1,w,w+far)).frame(L/2,-1),s<0?[[-L/2,-3],[L/2,-3],[L/2,11.6],[-L/2,16.3]]:[[-L/2,-3],[L/2,-3],[L/2,16.3],[-L/2,11.6]],[],2);slope([[u-.15,w+s*(far+.2),11.7],[u-.15,w,16.5]],[[u+2.15-1.1-.05,w+s*(far+.2),12],[u+1,w,16.8]]);slope([[u+2.15-1,w+s*(far+.2),11.7],[u+2.15-1,w,16.5]],[[u+1,w+s*(far+.2),12],[u+1,w,16.8]])}
      for(const [u,h] of [[-13,14.6],[7.4,13.4],[12.6,13.4]]){const f=s<0?N:S;m.buttress(f,f.c(u),1.1,-1,h-1.2,{out:1.1,low:1.4,cap:1.6})}
      for(const [u0,u1,v] of s<0?[[-3.8,.4,4],[3.4,17.6,4.2]]:[[-12,-6.8,4.6],[-4.8,.4,3.7],[3.4,18,4.6]]){const f=s<0?north(w-v,u0,u1):south(w+v,u0,u1),n=Math.max(1,Math.round((u1-u0)/4.6)),op=[];for(let i=0;i<n;i++)op.push(...win(f,(i+.5)*f.long/n,1.7,1,1.9));k.solid(s<0?box(u0,w-v,u1,w+.2):box(u0,w-.2,u1,w+v),-3,4.6,{openings:op});slope([[u0-.2,w+s*(v+.3),4.5],[u1+.2,w+s*(v+.3),4.5]],[[u0-.2,w,7.6],[u1+.2,w,7.6]]);for(const u of [u0-.1,u1+.1])k.polygon([p(u,w,4.5),p(u,w+s*v,4.5),p(u,w,7.5)]),k.polygon([p(u,w,7.5),p(u,w+s*v,4.5),p(u,w,4.5)])}
      const b=[18.5,w+s*1.1];k.solid(box(b[0]-1.2,b[1]-1.3,b[0]+1.2,b[1]+1.3),-3,17.8);const [q,e]=P(...b);loose(TRIM,PLAIN,()=>k.box(frame(q,e,CHURCH.turn),2.7,2.9,9,9.25));loose(TRIM,PLAIN,()=>k.box(frame(q,e,CHURCH.turn),2.7,2.9,17.7,17.95));o.bell(q,e,[[1.6,17.9],[.95,19.4],[.05,23.6]],{ink:SLATES,n:8})}
  })
}

/** Ramparts with their round towers, the outer gate, the bridges and the garden by the river. */
function walls(k,m,o,t,ground){
  const {loose,block}=m,old={ink:WALL,kind:RUBBLE},deep=(x,z)=>ground(x,z)
  /** A wall along points [x, z, top], `w` thick, with a low outer parapet on the left side of its way. */
  const run=(list,w,{parapet=1.1,foot=3,low}={})=>k.using(old,()=>{for(let i=0;i<list.length-1;i++){const [a,b]=[list[i],list[i+1]],f=face([a[0],a[1]],[b[0],b[1]]),L=f.long,y0=low??Math.min(...[0,.5,1].flatMap(s=>[-w/2-1,w/2+1].map(q=>deep(...f.at(L*s,q)))))-foot,n=Math.max(1,Math.ceil(Math.abs(a[2]-b[2])/.7));for(let j=0;j<n;j++){const u0=j*L/n-(j?0:.3),u1=(j+1)*L/n+(j<n-1?0:.3),y=a[2]+(b[2]-a[2])*(j+.5)/n;k.solid([f.at(u0,w/2),f.at(u1,w/2),f.at(u1,-w/2),f.at(u0,-w/2)],y0,y,{top:['#a89c82',CLOTH]});if(parapet)k.solid([f.at(u0,w/2),f.at(u1,w/2),f.at(u1,w/2-.55),f.at(u0,w/2-.55)],y-.05,y+parapet)}}})
  /** A round tower of the wall: floor, height of its breastwork, and the bearing of the open back. */
  const tower=(x,z,r,y,rise,back,{foot=4}={})=>k.using({ink:OLD,kind:RUBBLE},()=>{const y0=Math.min(...[0,60,120,180,240,300].map(b=>{const [a,c]=arc(x,z,r+1,b,b+1,1)[0];return deep(a,c)}))-foot;k.solid(drum(x,z,r,[],36),y0,y,{top:['#a89c82',CLOTH]});k.cone(x,z,r+.55,r+.02,y0,Math.min(y-3,y0+foot+4),36);loose(OLD,PLAIN,()=>k.cone(x,z,r+.02,r+.14,y-.45,y-.2,36));k.solid(curved(x,z,r,.6,back+55,back+305,30),y-.05,y+rise)
    loose('#4a4740',PLAIN,()=>{for(const b of [130,180,230]){const s=side(x,z,r+.04,back+b,.4);block(s,.14,.26,y-4.5,y-3.2,.05)}})})
  k.using(story(['Ramparts','Ringmauern'],['The ring of the medieval fortress is about 600 metres long and has 15 towers.','Der Ring der mittelalterlichen Festung ist etwa 600 Meter lang und hat 15 Türme.']),()=>{
    // South wall from the new castle to the gate.
    run([[-46.4,37.4,12],[-52.2,30.5,11],[-53.4,25.4,10.8],[-57,22,10.8]].reverse(),2.2);run([[-34.9,38.7,12.4],[-46.4,37.4,12]].reverse(),2);run([[-29.3,37.1,12.6],[-16.3,27.3,12.8],[-11.1,21.6,12.6],[3.4,11.3,12.6]],2.6)
    tower(-49.4,35,4.2,10.4,1,35);tower(-31.7,41.7,4.7,11.2,1.3,20);tower(-11.8,26.8,4.4,11.4,1.2,330)
    // Round the church.
    run([[34.8,12.2,9.4],[43.2,16.2,10.4]],2);run([[43,16.8,10.4],[52.4,17.4,9.6]],1.8);run([[57.4,16.6,8.6],[63.6,15.6,7.8],[68.6,12.8,7.6],[74.4,8.4,8]],1.9);run([[77.6,9.6,7.6],[79.8,0,6.4],[80.3,-15,6.2]],2);run([[80.4,-22,5],[79.8,-40,4.2],[79.9,-55,3.8]],2);run([[79.4,-61,3.4],[78.4,-69,2.6],[70.4,-83.4,2.2]],1.9)
    tower(46.7,21,4.6,9.8,1.1,0);tower(76.6,13.6,4.4,8.2,1,315);tower(84,-18.4,4.2,4.4,2,270);tower(82,-58.3,4.1,3,1.6,270);tower(68.3,-88,3.9,2,1.2,150)
    // North wall over the river, half ruined, with pieces of its breastwork.
    run([[23,-60,.3],[30,-65,.4],[37.6,-71.6,.6],[50.6,-79.6,.8],[64.6,-86.6,1.6]].reverse(),2.6,{parapet:0});k.using(old,()=>{let i=0;for(const [a,b] of [[[30.6,-66.6],[37.4,-72.8]],[[39,-73.7],[50,-80.6]],[[52,-81.4],[63.8,-87.2]]]){const f=face(b,a),n=Math.round(f.long/2.6);for(let j=0;j<n;j++,i++)if(i%4!==2){const u=(j+.5)*f.long/n;k.solid([f.at(u-.95,.3),f.at(u+.95,.3),f.at(u+.95,-.4),f.at(u-.95,-.4)],0,[2.8,3.6,0,2.2][i%4])}}})
    tower(20.6,-59,3.9,.1,0.5,130);run([[17.6,-56.4,.3],[6,-46.6,.2],[-6.4,-35.4,.2],[-15.6,-30.4,.2]].reverse(),1.4,{parapet:0});run([[-20,-24,.15],[-29.6,-17.4,.15],[-38.8,-11.6,.2]].reverse(),1.4,{parapet:.55});tower(-19.6,-24.2,3,.1,.5,130)
    // Gate of the church road.
    const f=face([52.3,18.1],[57.5,17.3]),c=f.long/2;k.using({ink:OLD,kind:ASHLAR},()=>{const q=[[-2,-4]];for(let i=0;i<=8;i++){const a=Math.PI*(1-i/8);q.push([Math.cos(a)*2,3.6+Math.sin(a)*1.1])}q.push([2,-4]);k.plate(f.frame(c,-1),[[-c-.3,-4],...q,[c+.3,-4],[c+.3,6.6],[-c-.3,6.6]],[],2.4);loose(TRIM,PLAIN,()=>{for(let i=0;i<8;i++){const p=j=>{const a=Math.PI*(1-j/8);return o.spot(f,c+Math.cos(a)*2.15,.25,3.6+Math.sin(a)*1.25)};k.beam(p(i),p(i+1),.3,.3)}})})
  })
  // Outer gate: a round forework, open to the bridge.
  k.using(story(['Outer gate','Vorwerk'],['A round forework stood before the bridge. Who wanted to enter had to turn through it under the eyes of the guards.','Vor der Brücke stand ein rundes Vorwerk. Wer hinein wollte, musste es unter den Augen der Wachen in einer Kehre durchqueren.']),()=>{
    const [x,z]=[19.4,40.4];k.using(old,()=>{k.solid(curved(x,z,11.2,3.4,126,300,34),-6,3.6,{top:['#a89c82',CLOTH]});k.solid(curved(x,z,11.2,.7,126,300,34),3.5,5.6);k.solid(curved(x,z,11.4,3,60,100,10),-6,4.4);k.solid(curved(x,z,11.4,.7,60,100,10),4.3,6.2)})
  })
  /** A bridge with arches between two points, its road at y0 and y1. */
  const bridge=(a,b,w,y0,y1,holes,foot,way=SAND,rail=.9)=>{const f=face(a,b),L=f.long,e=L/holes,edge=[[-L/2,foot]];for(let i=0;i<holes;i++){const c=-L/2+(i+.5)*e,r=e*.34,s=Math.min(y0,y1)-1-r;edge.push([c-r,foot]);for(let j=0;j<=8;j++){const q=Math.PI*(1-j/8);edge.push([c+Math.cos(q)*r,s+Math.sin(q)*r])}edge.push([c+r,foot])}edge.push([L/2,foot],[L/2,y1],[-L/2,y0]);k.using(old,()=>k.plate(f.frame(L/2),edge,[],w));const p=(s,u,y)=>{const [x,z]=f.at(u,s*(w/2-.22));return [x,y,z]};k.using({...old,loose:true},()=>{for(const s of [-1,1])k.beam(p(s,0,y0+rail/2),p(s,L,y1+rail/2),.45,rail)});loose('#c9bd9f',PLAIN,()=>{for(const s of [-1,1])k.beam(p(s,0,y0+rail+.05),p(s,L,y1+rail+.05),.55,.12)});loose(way,CLOTH,()=>o.up(...[[0,-1,y0],[L,-1,y1],[L,1,y1],[0,1,y0]].map(([u,s,y])=>{const [x,z]=f.at(u,s*(w/2-.42));return [x,y+.04,z]})))}
  k.using(story(['Bridges','Brücken'],['One bridge leads over the dry moat to the gatehouse. The longer one further east was built in 1863 for people going to church.','Eine Brücke führt über den trockenen Graben zum Torhaus. Die längere weiter östlich wurde 1863 für die Kirchgänger gebaut.']),()=>{bridge([12.8,16.4],[17.2,33],5,.1,1.6,2,-7);bridge([54.8,17.8],[56.4,47.6],5.6,.7,1.1,5,-7,'#8f8b84')})
  // Garden by the river: three basins with a rim of stone.
  for(const [x,z,r] of [[-56.4,-59.2,4.9],[-37,-72.4,2.9],[-75.9,-46.5,2.8]]){const y=ground(x,z);loose(TRIM,PLAIN,()=>k.solid(curved(x,z,r+.35,.35),y-.6,y+.35));k.water(drum(x,z,r+.02,[],28),y+.2)}for(const [x,z] of [[-73,-59.5],[-62.6,-45],[-51.4,-74],[-40.6,-59.4],[-24.6,-72.6]]){const y=ground(x,z);k.using({ink:'#48603a',kind:CLOTH,loose:true},()=>k.cone(x,z,1.9,.15,y-.2,y+2.8,12))}
  // Stables of the 15th century below the wall.
  k.using(story(['Stables','Pferdestall'],['The long stables of the 15th century lie at the foot of the rock. The wine of the castle is made there today.','Der lange Pferdestall des 15. Jahrhunderts liegt am Fuß des Felsens. Heute wird dort der Wein des Schlosses gemacht.']),()=>{const c=[[-5.6,-72.6],[29.4,-102.6],[35.4,-94.4],[.4,-65.6]],y=Math.min(...c.map(q=>ground(...q))),f=face(c[2],c[3]),g=face(c[0],c[1]),op=[];for(let i=0;i<8;i++){op.push([f.at((i+.5)*f.long/8),y+1.6,'rect',.9,1.1,.3,'dark'],[g.at((i+.5)*g.long/8),y+(i%3===1?.2:1.7),i%3===1?'round':'rect',i%3===1?2.2:.9,i%3===1?3:1.1,.3,i%3===1?'door':'dark'])}k.using({ink:'#cfc1a0',kind:RUBBLE},()=>k.solid(c,y-3,y+5,{openings:op}));const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],r=mid(c[3],c[0]),s=mid(c[1],c[2]);o.hip(c,r,s,y+5,y+11,{over:.3,gables:[1,1]});m.gable(face(c[3],c[0]),y+5,y+11,{thick:.4,copeWide:.24});m.gable(face(c[1],c[2]),y+5,y+11,{thick:.4,copeWide:.24})})
  loose(SAND,CLOTH,()=>k.lid(COURT,.04))
  // Well in the court.
  {const [x,z]=[-27.8,11.2];loose(TRIM,PLAIN,()=>{k.solid(drum(x,z,1.9,[],8),-.3,.2);k.solid(curved(x,z,1.1,.3,0,358,16),.1,1)});loose('#3b3f42',IRON,()=>{for(const s of [-1,1]){k.beam([x+s*.95,.9,z],[x+s*.7,2.4,z],.07);k.beam([x+s*.7,2.4,z],[x,3,z],.07)}})}
}

export const castle=surveyed({
  id:'montreuilbellay',name:['Château de Montreuil-Bellay','Schloss Montreuil-Bellay'],place:['Montreuil-Bellay, France','Montreuil-Bellay, Frankreich'],spot:[-.15453,47.13311],zero:56.1,survey:190,office:'fr',park:130,reach:200,themes:[['3',['Middle Ages','Mittelalter']],['4',['Gothic','Gotik']]],
  clear:clearOf([...FREE,...[[46.7,21],[76.6,13.6],[84,-18.4],[82,-58.3],[68.3,-88],[20.6,-59],[-19.6,-24.2],[-49.4,35],[-31.7,41.7],[-11.8,26.8]].map(([x,z])=>arc(x,z,7,0,350,12))]),
  level:[[COURT,0]],
  look:{loose:true,wall:['#ddd0b4',6],trim:'#e8dec6',windows:{wide:.95,high:1.5,every:9,story:5.4,sill:false},parts:[]},
  more,
  about:['The ground, trees and houses around come from the laser survey of the French mapping agency, and so do the outlines of the buildings and the heights of walls, towers and roofs. The great stair and most points of the roofs are missing in that survey; their heights are read off photographs, as are fronts, gables, chimneys and bridges, all to about half a metre and in places a metre. Estimated are the smaller windows of the lodgings, the backs of the round towers behind trees, the inner sides of the ramparts and the low buildings between gatehouse and church. Carvings are simplified, the inside is not shown.','Gelände, Bäume und Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts, ebenso die Umrisse der Gebäude und die Höhen von Mauern, Türmen und Dächern. Die große Treppe und die meisten Dachspitzen fehlen in dieser Vermessung; ihre Höhen sind aus Fotografien abgelesen, ebenso Fronten, Giebel, Kamine und Brücken, alles auf etwa einen halben, stellenweise einen Meter genau. Geschätzt sind die kleineren Fenster der Wohnungen, die Rückseiten der Rundtürme hinter Bäumen, die Innenseiten der Ringmauern und die niedrigen Bauten zwischen Torhaus und Kirche. Schmuck ist vereinfacht, das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['Castle, church and gatehouse within the ramparts, above the river Thouet.','Schloss, Kirche und Torhaus innerhalb der Ringmauern, über dem Fluss Thouet.']]],
  mini:{view:[[5,2,-10],150,34,215],foot:-14},home:[[2,6,2],152,24,165],cover:[[4,8,2],150,22,145],
  sights:[[['New castle','Neues Schloss'],[-38,11,4],70,10,44],[['Gatehouse','Torhaus'],[9,10,10],161,5,42],[['Collegiate church','Stiftskirche'],[52,12,-10],146,16,84],[['Lodgings and kitchen','Wohnungen und Küche'],[-32,6,28],20,24,46],[['Towers over the river','Türme über dem Fluss'],[-48,6,0],318,8,72],[['From above','Von oben'],[8,0,-14],160,52,220]],
  story:[['Foulques Nerra, count of Anjou, founded a castle here in 1025, on the edge of the valley of the Thouet. It was razed in the next century and rebuilt in the 13th under Philip Augustus.','Foulques Nerra, Graf von Anjou, gründete hier 1025 eine Burg an der Kante des Thouet-Tals. Im folgenden Jahrhundert wurde sie geschleift und im 13. Jahrhundert unter Philipp II. August neu errichtet.'],
    ['In the 15th century Guillaume d’Harcourt and his family turned the fortress into a place to live: the gatehouse, the new castle with its kitchen, the church, the lodgings of the canons and the stables all date from that time.','Im 15. Jahrhundert machten Guillaume d’Harcourt und seine Familie aus der Festung einen Wohnsitz: Torhaus, neues Schloss mit Küche, Kirche, Wohnungen der Stiftsherren und Pferdestall stammen alle aus dieser Zeit.'],
    ['After the Revolution a wine merchant from Saumur bought the castle. His son-in-law Alexandre de Grandmaison had it restored. In the First World War it was a hospital in which almost 1,200 soldiers were cared for. It still belongs to the same family.','Nach der Revolution kaufte ein Weinhändler aus Saumur das Schloss. Sein Schwiegersohn Alexandre de Grandmaison ließ es erneuern. Im Ersten Weltkrieg war es ein Lazarett, in dem fast 1200 Soldaten gepflegt wurden. Es gehört bis heute derselben Familie.']],
  sources:[['Town of Montreuil-Bellay: tour of the town (PDF)','https://www.montreuil-bellay.fr/images/montreuil_version_numerisee_PCC_compressed.pdf'],['En Pays de la Loire: Château de Montreuil-Bellay','https://www.enpaysdelaloire.com/visites/chateaux/chateau-de-montreuil-bellay']]
})
