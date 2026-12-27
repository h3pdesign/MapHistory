import {surveyed} from './survey.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,frame,IRON,LEAVES,PAVING,PLAIN,PLASTER,rect,RUBBLE,SLATE,TILES,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. 0 lies a metre under the court, the water four metres
// below it. H: the keep, u along its ridge to the north-east, v to the court. W: the wing, u to the south, v to the court.
// R: the range at the south of the court, u to the east, v to the moat.
const H=turned(-12.5,-15.05,54),W=turned(23,6.5,155),R=turned(10,32.2,82.2)
const STONE='#e6dfcf',TRIM='#e9e1cc',OLD='#ddd4c0',WARM='#e6d7b4',GREY='#b9b09c',SLATES='#59606a',MOSS='#8f7f68',RUST='#8e7860',LEAD='#7d8791',BRICKS='#a3786a',OAK='#6d4a37',SAND='#ddd2ba',FOOT=-6
const NW=[-34.7,-10.5,5.9],NE=[0,-35.4,6],SE=[11.6,-18.4,5.95],SW=[-23,5.2,5.9],BETHUNE=[32.4,29.9,6.7],GUN=[-7.9,39.7,7.7]
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-44,-8],[-36,-20],[-26,-20],[-8,-34],[-8,-46],[8,-46],[12,-28],[22,-24],[34,0],[44,-4],[46,2],[34,10],[42,26],[42,40],[26,40],[2,40],[2,50],[-18,50],[-18,30],[-32,12]],[[60,-94],[76,-94],[76,-78],[60,-78]]]
const COURT=[[-21,-2],[-12,-14],[8,-16],[16,-10],[22,0],[27,22],[26,31],[-10,35],[-16.2,24],[-20,8]]
const ISLAND=[[18,-44.6],[38,-59.6],[43,-65.4],[62,-79],[68,-81],[78,-57],[84,-48],[103,-37],[112,-6],[110,4],[119,27],[118,29.4],[50.6,29.4],[50,18],[40.6,-1],[32.6,-24]]
const MOAT=[[-93.5,-36],[80.5,-125],[142,8],[150,78],[130,88],[60,77],[0,67],[-24,66],[-40,72],[-57,70]]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z]
/** Faces of a turned plan by the side they look to; c gives the place along the face for u or v. */
const sides=({F})=>({n:(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),s:(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),e:(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),w:(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})})

function more(k,ground,p){k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#59616b'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD}),kit={k,m,o,...tools(k,m,o)}
  keep(kit);wing(kit);bethune(kit);range(kit);court(kit);park(kit,p)
})}

function tools(k,m,o){
  const {loose,block}=m
  /** A roof given by its cut: [v, y] from one eave over the ridge to the other, between u0 and u1 of a plan D. */
  const cut=(D,u0,u1,list,{ink=SLATES,ends=STONE}={})=>{const {P}=D;k.using({ink,kind:SLATE},()=>{for(let i=0;i<list.length-1;i++){const [a,y]=list[i],[b,z]=list[i+1];o.up(at(P(u0,a),y),at(P(u1,a),y),at(P(u1,b),z),at(P(u0,b),z))}});if(ends)k.using({ink:ends,kind:ASHLAR},()=>{for(const u of [u0+.1,u1-.1]){const q=list.map(([v,y])=>at(P(u,v),y));k.polygon(q);k.polygon([...q].reverse())}});const [v,y]=list.reduce((a,b)=>b[1]>a[1]?b:a);loose(LEAD,PLAIN,()=>k.beam(at(P(u0,v),y+.05),at(P(u1,v),y+.05),.28,.2))}
  const dark=(f,u,y,w,h,kind='rect',back='dark')=>[f.at(u),y,kind,w,h,.45,back]
  /** Three stones, one over the other, that carry a crown along a face. */
  const teeth=(f,y,{out=.55,every=.72,h=1.15,w=.3}={})=>{loose('#857b6a',PLAIN,()=>block(f,0,f.long,y-h*.85,y,.03));loose(TRIM,PLAIN,()=>{const n=Math.max(1,Math.round(f.long/every));for(let i=0;i<n;i++){const u=(i+.5)*f.long/n;for(let j=0;j<3;j++)block(f,u-w/2,u+w/2,y-h*(j+1)/3,y-h*j/3,out*(3-j)/3,-.1,out*(3-j)/3-.08)}})}
  /** A straight piece of the crown: stones, a wall that stands out, square holes with slits between them. */
  const crownWall=(f,y0,y1,{holes=Math.round(f.long/1.7),ink=TRIM,h=.75,w=.62,sill=.95,out=.55,slits=true}={})=>{
    const q=[f.at(0,out),f.at(f.long,out),f.at(f.long,-.3),f.at(0,-.3)],e=f.long/holes,open=[],g=f.part(0,f.long,out);teeth(f,y0,{out})
    for(let i=0;i<holes;i++)open.push(dark(g,(i+.5)*e,y1-sill-.35,w,h));k.using({ink},()=>k.solid(q,y0-.02,y1,{openings:open}));o.lines(g,[[y0+.05,.16,.1]])
    if(slits)loose('#3a352e',PLAIN,()=>{for(let i=1;i<holes;i++){block(g,i*e-.04,i*e+.04,y1-1.25,y1-.35,.015);block(g,i*e-.14,i*e+.14,y1-.85,y1-.78,.015)}})
  }
  /** A round tower. list: windows [bearing, foot, width, height, lights]; without lights a dark hole. */
  const tower=([x,z,r],y1,list,{ink=STONE,batter=.75,n=40,kind=ASHLAR}={})=>{
    const wide=new Map();for(const [b,,w] of list)wide.set(b,Math.max(wide.get(b)||0,w+.5))
    const open=list.flatMap(([b,y,w,h,l,bars])=>{const f=side(x,z,r,b,wide.get(b)),c=f.long/2;return l?o.cross(f,c,y,w,h,{n:l,cross:bars||[.62],rim:.14,panes:h>2.4?4:3,sill:true}):[dark(f,c,y,w,h)]})
    k.using({ink,kind},()=>{k.solid(drum(x,z,r,[...wide],n),FOOT+1.4,y1,{openings:open});if(batter)k.cone(x,z,r+batter,r+.02,FOOT,-.3,n,{under:false,over:false})})
    if(batter)loose('#d8d2c2',PLAIN,()=>k.cone(x,z,r+batter+.05,r+batter,-4.2,-3.75,n))
  }
  /** Its crown: stones, a wall with square holes and slits, a moulding. */
  const crown=([x,z,r],y0,y1,{out=.55,ink=TRIM,holes=18,h=.8}={})=>{
    const g=r+out,c=Math.round(6.2832*r/.72);loose('#857b6a',PLAIN,()=>k.cone(x,z,r+.04,r+.04,y0-1.05,y0,48,{under:false,over:false}));for(let i=0;i<c;i++){const f=side(x,z,r-.02,i/c*360,.3);loose(TRIM,PLAIN,()=>{for(let j=0;j<3;j++)block(f,0,.3,y0-.42*(j+1),y0-.42*j,out*(3-j)/3,-.1,out*(3-j)/3-.08)})}
    const flats=[],open=[];for(let i=0;i<holes;i++){const b=(i+.5)*360/holes;flats.push([b,1]);const f=side(x,z,g,b,1);open.push(dark(f,.5,y1-1.3,.62,h));const s=side(x,z,g,i*360/holes,.4);loose('#3a352e',PLAIN,()=>{block(s,.16,.24,y1-1.35,y1-.4,.02);block(s,.06,.34,y1-.92,y1-.84,.02)})}
    k.using({ink},()=>{k.cone(x,z,r,g,y0-.3,y0,44,{under:false});k.solid(drum(x,z,g,flats,holes*2),y0-.02,y1,{openings:open})});loose(TRIM,PLAIN,()=>{k.cone(x,z,g+.04,g+.14,y0+.02,y0+.2,48);k.cone(x,z,g+.03,g+.13,y0+1.2,y0+1.36,48)})
  }
  /** Knobs and a flower of lead on a point. */
  const flower=(x,y,z,h=2.6)=>loose('#4b5259',IRON,()=>{k.cone(x,z,.26,.12,y-.5,y+h*.2,9);k.cone(x,z,.12,.34,y+h*.12,y+h*.18,9);k.cone(x,z,.34,.1,y+h*.18,y+h*.26,9);k.cone(x,z,.07,.03,y+h*.2,y+h,6);for(const t of [.45,.62,.76]){const s=.62-t*.45;k.beam([x-s,y+h*t,z],[x+s,y+h*t,z],.05);k.beam([x,y+h*t,z-s],[x,y+h*t,z+s],.05);k.cone(x,z,.05,.14,y+h*(t-.03),y+h*t,6);k.cone(x,z,.14,.04,y+h*t,y+h*(t+.04),6)}})
  /** The pointed roof over a crown, with a wide foot. */
  const point=([x,z,r],y,tip,{ink=SLATES}={})=>{const h=tip-y;o.bell(x,z,[[r+.95,y-.12],[r*.8,y+h*.1],[r*.63,y+h*.22],[r*.35,y+h*.55],[.16,tip]],{ink,n:48});loose(LEAD,PLAIN,()=>k.cone(x,z,.42,.15,tip-1,tip+.1,12))}
  /** A dormer of oak with a pointed gable, as on the towers. */
  const gothic=([x,z],d,bearing,y,{w=1.5,h=2.1,crest=1.7,deep=2.4}={})=>{
    const a=bearing/57.2958,c=[x+Math.sin(a)*d,z-Math.cos(a)*d],f=side(...c,0,bearing,w),q=[f.at(0),f.at(w),f.at(w,-deep),f.at(0,-deep)],P=(u,b,s=.06)=>o.spot(f,u,s,b),top=y+h
    loose(SLATES,SLATE,()=>k.solid(q,y-.7,top));o.hip([f.at(0,.3),f.at(0,-deep-1),f.at(w,-deep-1),f.at(w,.3)],f.at(w/2,.3),f.at(w/2,-deep-1),top+.12,top+crest,{over:.14,gables:[1,1],ridge:SLATES})
    loose('#33302c',PLAIN,()=>k.polygon([P(.16,y+.1,.03),P(w-.16,y+.1,.03),P(w-.16,top,.03),P(w/2,top+crest*.62,.03),P(.16,top,.03)]))
    loose(OAK,WOOD,()=>{for(const u of [.09,w/2,w-.09])k.beam(P(u,y),P(u,u===w/2?top+crest*.5:top+.1),.16,.14);for(const b of [y+.05,y+h*.55,top])k.beam(P(0,b),P(w,b),.14,.14);for(const s of [0,1]){k.beam(P(s*w,top-.05,.26),P(w/2,top+crest,.26),.16,.16);k.beam(P(s*w-(s-.5)*.3,top,.1),P(w/2,top+crest*.62,.1),.12,.1)}})
    loose(LEAD,PLAIN,()=>k.cone(...f.at(w/2,.26),.07,.02,top+crest-.1,top+crest+.6,6))
  }
  /** Shafts: of stone with a crowned top, of brick with a stone belt. */
  const shaft=(x,z,turn,y0,y1,{l=1.1,w=.8,brick=false,foot}={})=>{const g=frame(x,z,turn),q=e=>rect(g,l+e,w+e);k.using({ink:brick?BRICKS:OLD,kind:brick?BRICK:ASHLAR},()=>k.solid(q(0),y0,y1));if(foot)k.using({ink:OLD},()=>k.solid(q(.3),y0,foot));loose(brick?'#966a5b':TRIM,PLAIN,()=>{k.solid(q(.18),y1-1.1,y1-.92);k.solid(q(.16),y1-.28,y1-.12);k.solid(q(.28),y1-.12,y1+.08)});loose('#35332f',PLAIN,()=>k.solid(q(-.3),y1,y1+.1))}
  /** A small dormer under its own slate roof. */
  const small=(D,u,v,sign,y,{w=1.55,h=1.6,ink=SLATES}={})=>{const [x,z]=D.P(u,v),f=side(x,z,0,D.bear(sign>0?180:0),w),q=[f.at(0),f.at(w),f.at(w,-2.6),f.at(0,-2.6)];loose(ink,SLATE,()=>k.solid(q,y-.7,y+h));o.hip([f.at(0,.3),f.at(0,-3.2),f.at(w,-3.2),f.at(w,.3)],f.at(w/2,-.35),f.at(w/2,-3.2),y+h+.12,y+h+.85,{over:.16,gables:[0,1],ink,ridge:ink});loose('#dcd8cc',PLAIN,()=>block(f,.12,w-.12,y-.1,y+h,.04));loose('#39424a',PLAIN,()=>{for(const [a,b] of [[.24,w/2-.05],[w/2+.05,w-.24]])for(let i=0;i<3;i++)block(f,a,b,y+.08+i*.5,y+.5+i*.5,.06)})}
  /** A low grille of iron before the foot of a window. */
  const grille=(f,u,w,y,h=.75)=>loose('#2d3033',IRON,()=>{const a=u-w/2,q=(c,b)=>o.spot(f,c,.06,b);for(const b of [y+.05,y+h])k.beam(q(a,b),q(a+w,b),.05);const n=Math.round(w/.17);for(let i=0;i<=n;i++)k.beam(q(a+w*i/n,y+.05),q(a+w*i/n,y+h),.03)})
  return {cut,dark,teeth,crownWall,tower,crown,flower,point,gothic,shaft,small,grille}
}

function keep({k,m,o,cut,dark,crownWall,tower,crown,flower,point,gothic,shaft}){
  const {loose,block}=m,{P,box}=H,{n,s,e,w}=sides(H)
  k.using(story(['The keep','Der Wohnturm'],['Guy de La Trémoille had this fortress built from 1395: a hall of three floors, 39 metres long and 16 wide, with a round tower at each corner. Under the high roof its wooden frame from the late 14th century still stands.','Guy de La Trémoille ließ diese Festung ab 1395 bauen: ein Saalbau mit drei Geschossen, 39 Meter lang und 16 breit, mit einem runden Turm an jeder Ecke. Unter dem hohen Dach steht noch der hölzerne Dachstuhl aus dem späten 14. Jahrhundert.']),()=>{
    const U=17.4,V=7.9,EAVES=18.6,TOP=32.7,N=n(-V,-U,U),S=s(V,-U,U),E=e(U,-V,V),G=w(-U,-V,V),O=[],win=(f,u,y,wide,h,own)=>O.push(...o.cross(f,u,y,wide,h,{n:2,cross:[.62],rim:.12,panes:4,...own}))
    // To the Loire: five windows above, five below, and a slit.
    for(const u of [14.1,11,4.3,-3.7,-13.2])win(N,N.c(u),8.7,1.35,3.5);for(const u of [14.1,4.7,-.2,-6.6,-13.2])win(N,N.c(u),1.4,1.3,3.3);O.push(dark(N,N.c(11.4),2.6,.5,1.6))
    for(const u of [15,9,2.4,-3.4,-10])O.push(dark(N,N.c(u),-1.5,.14,.9))
    // The narrow sides between the towers.
    win(E,E.c(.6),7.3,1.35,3.4);win(E,E.c(.6),1.1,1.3,3.3);win(G,G.c(.2),1.7,1.35,3.4);win(G,G.c(.2),8.4,1.35,3.4)
    // To the court, east of the gate.
    win(S,S.c(13.2),8.6,1.6,3.7);O.push(dark(S,S.c(13.9),4.4,.95,1.1),dark(S,S.c(13.9),1.7,.95,2.2),[S.at(S.c(10.3)),1.05,'round',1.15,2.6,.5,'door'])
    k.solid(box(-U,-V,U,V),FOOT,EAVES-.1,{openings:O});k.using({ink:GREY},()=>{for(const f of [N,E,G]){const q=(u,o_,y)=>o.spot(f,u,o_,y);k.quad(q(0,.75,FOOT),q(f.long,.75,FOOT),q(f.long,.02,-.4),q(0,.02,-.4))}})
    crownWall(N.part(N.c(16),N.c(-16)),16.1,EAVES,{ink:WARM,holes:19,sill:.7,h:.6});crownWall(S.part(S.c(8),S.c(16.6)),16.1,EAVES,{ink:WARM,holes:5,sill:.85});crownWall(S.part(S.c(-10.4),S.c(-7.6)),16.1,EAVES,{ink:WARM,holes:2,sill:.85,slits:false})
    crownWall(E.part(E.c(4.6),E.c(-4.8)),13.6,16.7,{ink:WARM,holes:5});crownWall(G.part(G.c(-4.4),G.c(5.2)),15.6,16.5,{holes:1,h:.1,w:.1,slits:false})
    // The gables stand behind the walks. A small roof covers the one to the east.
    const Ge=e(U-1.2,-V,V),Gw=w(-U+.9,-V,V);for(const [g,c] of [[Ge,Ge.c(-.6)],[Gw,Gw.c(.2)]]){
      m.gable(g,EAVES-.2,TOP+.75,{thick:.9,copeWide:.22,cope:OLD});k.solid([g.at(.6),g.at(g.long-.6),g.at(g.long-.6,-.5),g.at(.6,-.5)],16,EAVES)
      loose(TRIM,PLAIN,()=>{block(g,c-.95,c+.95,18.9,22.2,.06);block(g,c-1.1,c+1.1,18.7,18.92,.16)});loose('#363e45',PLAIN,()=>{for(const [a,b,y0,y1] of [[-.72,-.08,19.1,20.6],[.08,.72,19.1,20.6],[-.72,-.08,20.8,21.95],[.08,.72,20.8,21.95]])block(g,c+a,c+b,y0,y1,.09)})
    }
    k.using({ink:SLATES,kind:SLATE},()=>o.up(at(P(U+.75,-5.2),16.62),at(P(U+.75,5),16.62),at(P(U-1.2,5),18.3),at(P(U-1.2,-5.2),18.3)))
    cut(H,-U+1,U-1.4,[[V+.85,EAVES-.1],[V-1,EAVES+2.6],[0,TOP],[-V+1,EAVES+2.6],[-V-.85,EAVES-.1]],{ink:'#666d76',ends:false})
    {const [x,z]=P(-U+.5,.1);flower(x,TOP+.8,z,1.6)}shaft(...P(U-1.7,-.1),54,TOP-2,TOP+3,{l:.9,w:1.4});shaft(...P(7.2,-1.6),54,28,TOP+3,{l:2,w:1.1,brick:true});loose('#b8704f',PLAIN,()=>{for(let i=0;i<4;i++){const [x,z]=P(6.5+i*.47,-1.6);k.cone(x,z,.17,.14,TOP+3,TOP+3.5,8)}})
    shaft(...P(-9.4,6),54,17,28.4,{l:1.9,w:1.7,brick:true,foot:23.6})
    // Two half-round towers before the gate, broken off at the top.
    const O2=[],Q=[-5,5],r=3.05,v0=9.75,list=[[-1,[[195,13.6,.95,1.9],[195,6.6,.7,1.3],[195,3.4,.65,1.2],[170,16.4,.6,.9]]],[1,[[205,8.4,.9,2.1],[160,4.4,.95,1.9],[195,16.9,.7,1],[175,10.6,.14,1.7],[215,13.4,.14,1.3]]]]
    for(const [i,holes] of list){const c=P(Q[i>0?1:0],v0),b=([a])=>H.bear(a),flats=new Map();for(const h of holes)flats.set(b(h),Math.max(flats.get(b(h))||0,h[2]+.35));k.using({ink:OLD},()=>k.solid(drum(...c,r,[...flats],32),FOOT+4,i<0?18.2:18.9,{openings:holes.map(h=>{const f=side(...c,r,b(h),flats.get(b(h)));return dark(f,f.long/2,h[1],h[2],h[3])})}));k.using({ink:OLD},()=>k.solid(box(Q[i>0?1:0]-r,V-.5,Q[i>0?1:0]+r,v0),FOOT+4,i<0?18.2:18.9))}
    const T=s(11.6,-2.6,2.6);O2.push([T.at(T.c(.1)),1.05,'round',2.5,5,2.6,'dark'],dark(T,T.c(0),10.6,.85,3.2),dark(T,T.c(-1),8.7,.3,.65),dark(T,T.c(.8),8.7,.3,.65),dark(T,T.c(-.3),16.6,.75,1));k.using({ink:OLD},()=>k.solid(box(-2.6,V-.4,2.6,11.6),FOOT+4,18.4,{openings:O2}));loose(TRIM,PLAIN,()=>m.arch(T,T.c(.1),4.8,4.8,1.28,.42,.04,14))
    loose('#8a8f5c',LEAVES,()=>{for(const [u,v,y] of [[-6.6,12,18.2],[-3.4,12.3,18.2],[-1.2,11.4,18.4],[1.6,11.3,18.5],[4,12.5,18.9],[7.4,11.4,18.9]]){const [x,z]=P(u,v);k.cone(x,z,.3,.12,y-.05,y+.16,6)}})
    // The stair in the corner, with a cap of stone, and the small porch at its foot.
    const st=P(-11.4,8.5),q=round(...st,2.5,8,H.bear(22.5)),sf=facesOf(q).reduce((a,b)=>b.n[0]*(P(0,1)[0]-P(0,0)[0])+b.n[1]*(P(0,1)[1]-P(0,0)[1])>a.n[0]*(P(0,1)[0]-P(0,0)[0])+a.n[1]*(P(0,1)[1]-P(0,0)[1])?b:a)
    k.solid(q,FOOT+4,14.9,{openings:o.cross(sf,sf.long/2,8.6,1.3,2.9,{rim:.1,panes:4})});k.using({ink:'#b6ae9b',kind:SLATE},()=>{const c=round(...st,2.75,8,H.bear(22.5));k.lid(c,14.88,[],true);c.forEach((a,i)=>{const b=c[(i+1)%8];o.up(at(a,14.9),at(b,14.9),at(st,16.8))})})
    k.using({ink:'#cfc6b2'},()=>{const p=s(11.6,-14.2,-10.4);k.solid(box(-14.2,8,-10.4,11.6),-2,5.4,{openings:[[p.at(2.3),1.05,'round',1.05,2.5,.4,'door']]})})
    // The ragged stump of the gable beside the western tower.
    k.using({ink:'#cbbf9f',kind:RUBBLE},()=>{k.solid(box(-U+.1,5.7,-U+1.6,V+.3),18,20.6);k.solid(box(-U+.2,6.1,-U+1.4,V-.2),20.6,21.7)})
  })
  k.using(story(['North-west tower','Nordwestturm'],['The towers to the west lost their crowns and their high roofs. A flat cone covers this one.','Die Türme im Westen haben ihre Wehrgänge und hohen Dächer verloren. Diesen deckt ein flacher Kegel.']),()=>{
    tower(NW,22.2,[[294,18.8,1.15,2.7,2,[.5]],[331,13.6,1.25,3.3,2,[.5]],[353,3.6,.7,3.2,1,[.5]],[246,7.6,1.35,3.3,2],[300,.6,.4,.5]]);loose(TRIM,PLAIN,()=>k.cone(NW[0],NW[1],NW[2]+.04,NW[2]+.2,21.9,22.2,40));o.bell(NW[0],NW[1],[[NW[2]+.7,22.1],[.1,25]],{n:40,ink:'#5a6068'});flower(NW[0],24.9,NW[1],.9)
  })
  k.using(story(['South-west tower','Südwestturm'],['Open at the top; its walls end where the crown once began.','Oben offen; die Mauern enden dort, wo einst der Wehrgang begann.']),()=>{
    tower(SW,17.4,[[250,12,1.2,2.9,2,[.55]],[274,6.6,1.35,2.8,2,[.55]],[274,1.8,1.35,2.8,2,[.55]],[138,7.3,1.1,2.8,1,[.6]],[138,1.8,1.2,2.4,1,[.6]],[62,7,.8,2.8,1,[]],[258,-1,.14,.9]],{ink:OLD});const a=round(...SW,40),b=round(SW[0],SW[1],SW[2]-.9,40);k.using({ink:OLD},()=>k.solid(a,17.2,18.2,{holes:[b]}));loose('#a9a18d',CLOTH,()=>k.lid(b,17.42))
  })
  k.using(story(['Towers to the park','Türme zum Park'],['The two eastern towers kept their walks on stepped stones and their pointed roofs, almost 40 metres above the court.','Die beiden östlichen Türme haben ihren Wehrgang auf gestuften Steinen und ihre spitzen Dächer behalten, fast 40 Meter über dem Hof.']),()=>{
    tower(NE,23,[[0,7.4,1.3,3,2],[0,1.9,1.3,3.1,2],[322,17.2,.5,1.4],[322,12.2,.5,1.3],[70,.4,.35,.7]]);crown(NE,23,26.4);point(NE,26.4,39.6);flower(NE[0],39.5,NE[1],3.4)
    tower(SE,23,[[90,18.2,1.15,2.1,2,[.5]],[90,8.3,1.35,3.2,2],[28,14,1.3,2.8,2],[44,8.8,.8,2.3],[44,1.3,1.1,3.1],[130,1.1,.8,2.6],[149,18.1,.5,1.1],[149,13.2,.5,1.1],[149,7.9,.5,1.1],[190,17.4,.9,2],[231,17.4,1.2,2.8,2,[.5]],[285,15,.6,1.8],[285,10.4,.7,2.4]]);crown(SE,23,26.4);point(SE,26.4,39.6);flower(SE[0],39.5,SE[1],3.4)
    gothic(SE,4.9,82,28);gothic(NE,4.9,78,28);gothic(NE,4.9,350,28)
    shaft(...side(SE[0],SE[1],4.6,142,1).at(.5),142,27,34.2,{l:.8,w:1.5});shaft(...side(NE[0],NE[1],4.4,128,1).at(.5),128,27,33,{l:.8,w:1.3});shaft(...side(NE[0],NE[1],4.4,25,1).at(.5),25,27,33.8,{l:.8,w:1.3});shaft(...side(NE[0],NE[1],4.4,255,1).at(.5),255,27,32,{l:.8,w:1.2})
    const t=side(SE[0],SE[1],5.4,322,1).at(.5);k.solid(round(...t,1.15,16),23,30.2);loose(TRIM,PLAIN,()=>k.cone(...t,1.18,1.4,29.95,30.25,16));o.bell(...t,[[1.5,30.2],[1,31.3],[.06,34.2]],{n:16});flower(t[0],34.1,t[1],1.2)
  })
}

function wing({k,m,o,cut,dark,crownWall,shaft,small,grille}){
  const {loose,block}=m,{P,box}=W,{n,s,e,w}=sides(W)
  k.using(story(['Wing of the 18th century','Flügel des 18. Jahrhunderts'],['The side to the court dates from the 18th century: Jean Morin built this wing from 1767 to 1770. A fire damaged it in 1918. The side to the moat was then built anew in a medieval manner.','Die Hofseite stammt aus dem 18. Jahrhundert: Jean Morin baute diesen Flügel von 1767 bis 1770. 1918 beschädigte ihn ein Brand. Die Seite zum Graben entstand danach neu, in mittelalterlicher Art.']),()=>{
    const A=-24,B=-4,V0=-3,V1=6.4,out=n(V0,A,B),inn=s(V1,A,B),O=[],panes={rim:.16,sill:false,n:2,cross:[.7],panes:5}
    O.push(...o.cross(out,out.c(-6.6),1.1,1.35,2.7,{panes:4}),...o.cross(out,out.c(-15.8),1.1,1.45,2.7,{panes:4}),...o.cross(out,out.c(-20.2),1.1,.7,1.6,{n:1,cross:[]}))
    const axes=[-7.1,-10.3,-13.5,-16.7,-19.9];for(const u of axes){const c=inn.c(u);O.push(...o.cross(inn,c,5.75,1.65,2.6,panes),[inn.at(c),u===-7.1?1.05:1.5,'round',1.7,u===-7.1?3.55:3.1,.3,'pane']);loose(TRIM,PLAIN,()=>{m.arch(inn,c,1.05,4.1,1.28,.1,.05,10);block(inn,c-.05,c+.05,1.5,4.5,-.24,-.3);for(let i=0;i<4;i++)block(inn,c-.85,c+.85,2.1+i*.6,2.15+i*.6,-.24,-.3)})}
    k.solid(box(A,V0,B,V1),FOOT,7.4,{openings:O.filter(q=>q[1]<5||Math.hypot(q[0][0]-out.at(5)[0],q[0][1]-out.at(5)[1])<0)});k.solid(box(A,.5,B,V1),7.35,9.3);{const f=inn;loose('#d8d9d6',PLAIN,()=>{for(const u of axes)block(f,f.c(u)-.82,f.c(u)+.82,5.75,8.35,.02)});loose('#4a545c',PLAIN,()=>{for(const u of axes)for(const a of [-1,1])for(let i=0;i<5;i++)for(const b of [0,1]){const x=f.c(u)+(a<0?-.74:.08)+b*.34;block(f,x,x+.28,5.85+i*.5,6.27+i*.5,.045)}})}
    o.lines(inn,[[4.95,.2,.2],[5.15,.12,.1],[8.7,.2,.12],[9.05,.28,.34]]);crownWall(out.part(0,out.c(-21.6)),5.5,7.7,{ink:TRIM,holes:8,sill:.7,h:.55,w:.55})
    cut(W,A,B,[[V1+.45,9.25],[V1-.9,10.9],[2.1,16.2]],{ink:'#66707a',ends:false});cut(W,A,B,[[2.1,16.2],[-1.8,9.6],[V0-.95,7.65]],{ink:RUST,ends:STONE})
    for(const u of axes)attic(u);small(W,-6.4,-2.5,-1,10.3,{ink:RUST});small(W,-15.6,-2.5,-1,10.3,{ink:RUST});shaft(...P(-18.3,-.4),65,12,17.8,{l:.9,w:1.1,brick:true});shaft(...P(-8.6,2.2),65,15,18.2,{l:.8,w:.8,brick:true})
    function attic(u){const [x,z]=P(u,V1-.55),f=side(x,z,0,W.bear(180),1.9),q=[f.at(0),f.at(1.9),f.at(1.9,-2.6),f.at(0,-2.6)],c=.95,y=9.7;k.solid(q,y,y+2.5,{openings:o.cross(f,c,y+.45,1.05,1.8,{rim:.08,sill:false,cross:[],panes:4})});loose(TRIM,PLAIN,()=>{block(f,-.1,2,y+2.4,y+2.58,.14);m.arch(f,c,y+2.4,y+2.1,.98,.2,.16,10,40,140)});k.using({ink:'#66707a',kind:SLATE},()=>{const a=o.spot(f,-.15,.2,y+2.55),b=o.spot(f,c,.2,y+3),d=o.spot(f,2.05,.2,y+2.55),e_=o.spot(f,-.15,-3.4,y+2.55),g=o.spot(f,c,-3.4,y+3),h=o.spot(f,2.05,-3.4,y+2.55);o.up(a,b,g,e_);o.up(b,d,h,g)});k.using({ink:TRIM,kind:PLAIN},()=>k.plate(f.frame(c,-.2),[[-1,y+2.4],[1,y+2.4],...[40,60,80,100,120,140].map(a=>[Math.cos(a/57.2958)*1.05,y+2.1+Math.sin(a/57.2958)*1.05])],[],.4))}
  })
  k.using(story(['Small castle','Kleines Schloss'],['The way into the castle leads through this gate tower. The square gate goes back to the 15th century and once had two drawbridges; a bridge of stone took their place in 1779. The first Duke of Sully had his rooms in this part.','Der Weg ins Schloss führt durch diesen Torturm. Das viereckige Tor geht auf das 15. Jahrhundert zurück und hatte einst zwei Zugbrücken; 1779 trat eine Brücke aus Stein an ihre Stelle.']),()=>{
    const A=-4.4,B=5.4,V0=-5.6,V1=6.9,Y=17.4,f=n(V0,A,B),c=s(V1,A,B),l=w(A,V0,V1),r=e(B,V0,V1),O=[],mid=f.c(.5),j=c.c(.9)
    O.push([f.at(mid),1.05,'round',2.5,4.1,.5,'door'],...o.cross(f,mid,7.4,1.55,4.2,{cross:[.72],panes:5}),...o.cross(f,mid,13.8,1.4,2.2,{cross:[],panes:4}))
    loose(TRIM,PLAIN,()=>{m.arch(f,mid,1.05,3.95,1.3,.34,.12,14);block(f,mid-1.25,mid+1.25,12,12.25,.3);block(f,mid-1.05,mid+1.05,11.7,12,.14);block(f,mid-1.05,mid+1.05,16.1,16.4,.16);block(f,mid-1.9,mid+1.9,6.95,7.2,.95);for(const s of [-1.3,-.45,.45,1.3])block(f,mid+s-.16,mid+s+.16,6.1,6.95,.8,-.1,.15);block(f,mid-.8,mid+.8,5.6,6.1,.1)});balcony(f,mid)
    O.push([c.at(j),1.05,'round',2.6,4,2,'dark'],...o.cross(c,j,7.7,1.55,2.9,{cross:[.72],panes:5}),...o.cross(c,j,12,1.5,2.6,{cross:[.55],panes:4}),...o.cross(c,j-.7,15,.8,1.3,{n:1,cross:[],panes:4}));grille(c,j,1.55,7.7)
    k.using({ink:'#d9d0bd'},()=>k.solid(box(A,V0,B,V1),FOOT,Y,{openings:O}));for(const g of [f,c,l,r]){o.lines(g,[[Y-.75,.2,.16],[Y-.2,.26,.42]]);loose(TRIM,PLAIN,()=>{const q=Math.round(g.long/.62);for(let i=0;i<q;i++)block(g,(i+.3)*g.long/q,(i+.7)*g.long/q,Y-.55,Y-.2,.3)})}for(const g of [f,c])for(const u of [0,g.long])m.quoins(g,u,1,Y-.8);o.lines(c,[[6.5,.2,.1]])
    // The roof: steep, on a wider foot, with a short ridge across the wing.
    {const q=[[A-.6,V0-.6],[B+.6,V0-.6],[B+.6,V1+.6],[A-.6,V1+.6]],i=[[A+1.1,V0+1.2],[B-1.1,V0+1.2],[B-1.1,V1-1.2],[A+1.1,V1-1.2]],a=(p,y)=>at(P(...p),y),X=[.5,-1.4],Z=[.5,2.7],T=25.4,near=[X,X,Z,Z];k.using({ink:SLATES,kind:SLATE},()=>{for(let g=0;g<4;g++){const h=(g+1)%4;o.up(a(q[g],Y),a(q[h],Y),a(i[h],Y+2),a(i[g],Y+2));near[g]===near[h]?o.up(a(i[g],Y+2),a(i[h],Y+2),a(near[g],T)):o.up(a(i[g],Y+2),a(i[h],Y+2),a(near[h],T),a(near[g],T))}k.lid(q.map(p=>P(...p)),Y-.02,[],true)});loose(LEAD,PLAIN,()=>k.beam(a(X,T+.05),a(Z,T+.05),.24,.18))}
    shaft(...P(-3.2,-.3),155,18,27.6,{l:1,w:2,brick:true});shaft(...P(4.3,1.4),155,18,27.4,{l:1,w:2,brick:true});loose('#3a352e',IRON,()=>k.beam(at(P(-3.2,.4),24.4),at(P(4.3,.8),24.4),.05))
    for(const [v,b] of [[V0+.9,0],[V1-.9,180]]){const [x,z]=P(.7,v),d=side(x,z,0,W.bear(b),1.8),q=[d.at(0),d.at(1.8),d.at(1.8,-2),d.at(0,-2)],y=18.5;k.solid(q,y,y+2.3,{openings:o.cross(d,.9,y+.45,.95,1.5,{rim:.08,sill:false,cross:[],panes:3})});loose(TRIM,PLAIN,()=>{block(d,-.1,1.9,y+2.2,y+2.4,.16);m.arch(d,.9,y+2.2,y+1.95,.92,.18,.14,10,40,140)});k.using({ink:TRIM,kind:PLAIN},()=>k.plate(d.frame(.9,-.2),[[-.95,y+2.3],[.95,y+2.3],...[40,60,80,100,120,140].map(a=>[Math.cos(a/57.2958)*1,y+1.95+Math.sin(a/57.2958)*1])],[],.4));k.using({ink:SLATES,kind:SLATE},()=>k.solid([d.at(-.1,.1),d.at(1.9,.1),d.at(1.9,-2.4),d.at(-.1,-2.4)],y+2.4,y+2.6))}
    // The stair at the corner of the court.
    const t=P(6.4,7.2),q=round(...t,2,8,W.bear(22.5)),south=P(0,1).map((a,i)=>a-P(0,0)[i]),sf=facesOf(q).reduce((a,b)=>b.n[0]*south[0]+b.n[1]*south[1]>a.n[0]*south[0]+a.n[1]*south[1]?b:a),g=sf.long/2;k.using({ink:'#d3cab7'},()=>k.solid(q,FOOT+4,19.6,{openings:[[sf.at(g),1.05,'rect',.95,2.3,.5,'dark'],...[5,9,13,17].flatMap(y=>o.cross(sf,g,y,.72,1.15,{n:1,cross:[],rim:.12,panes:4}))]}));loose(TRIM,PLAIN,()=>{k.solid(round(...t,2.2,8,W.bear(22.5)),19.35,19.65)});o.bell(...t,[[2.5,19.6],[1.7,21],[.08,24]],{n:8});flower2(t)
    function flower2([x,z]){loose(LEAD,PLAIN,()=>{k.cone(x,z,.2,.12,23.7,24.4,8);k.cone(x,z,.24,.02,24.4,25.2,8)})}
    function balcony(h,u){loose('#2d3033',IRON,()=>{const p=(a,b,y)=>o.spot(h,u+a,b,y),L=1.85,D=.9;for(const y of [7.25,8.15]){k.beam(p(-L,D,y),p(L,D,y),.06);for(const s of [-L,L])k.beam(p(s,0,y),p(s,D,y),.06)}for(let i=0;i<=20;i++)k.beam(p(-L+i*L/10,D,7.25),p(-L+i*L/10,D,8.15),.035);for(let i=1;i<5;i++)for(const s of [-L,L])k.beam(p(s,D*i/5,7.25),p(s,D*i/5,8.15),.035)})}
  })
  k.using(story(['South wing','Südflügel'],['Rooms between the gate tower and the tower of Béthune.','Räume zwischen dem Torturm und dem Béthune-Turm.']),()=>{
    const A=5,B=21,V0=-3,V1=5.9,out=n(V0,A,B),inn=s(V1,A,B),O=[],long={rim:.16,cross:[.72],panes:5,sill:false}
    for(const u of [18.8,15.3,10.6,7.2])O.push(...o.cross(out,out.c(u),1.1,1.35,2.5,{cross:[.6],panes:5}));for(const u of [17.6,8.6])O.push(...o.cross(out,out.c(u),4.9,1.45,2.4,{cross:[.6],panes:4}));for(const q of O)q.front=1;for(const u of [17.6,8.6])grille(out,out.c(u),1.45,4.9)
    for(const u of [10.6,14,16.8]){const c=inn.c(u);O.push(...o.cross(inn,c,1.6,1.25,2.4,long),...o.cross(inn,c,5,1.25,3.1,long),...o.cross(inn,c,9.2,1.15,1.7,{...long,cross:[]}));grille(inn,c,1.25,5);grille(inn,c,1.15,9.2,.5)}
    k.solid(box(A,V0,B,1.5),FOOT,11.6,{openings:O.filter(q=>q.front)});k.using({ink:'#e8e1d2',kind:PLASTER},()=>k.solid(box(A,1.5,B,V1),FOOT,11.6,{openings:O.filter(q=>!q.front)}));for(const u of [B-.1])m.quoins(inn,inn.c(u)-.2,1,11,{w:.5});crownWall(out.part(out.c(B-1),out.c(A+.4)),9.2,11.9,{ink:WARM,holes:6,sill:1.15,h:1.25,w:.62});o.lines(inn,[[11.4,.26,.3]])
    cut(W,A,B+3,[[V1+.5,11.7],[1.7,19.6]],{ends:false});cut(W,A,B+3,[[1.7,19.6],[-1.9,14],[V0-.95,11.85]],{ink:MOSS,ends:false});{const f=e(B+2.9,V0,V1);m.gable(f,11,19.8,{thick:.6,copeWide:.2,cope:OLD,mid:f.c(1.7)})}
    small(W,13,-2.7,-1,14,{ink:MOSS});for(const u of [10.6,14,16.8])small(W,u,5.1,1,14.1,{w:1.35,h:1.35});shaft(...P(11.4,3.2),65,15,21.6,{l:1.1,w:1.1,brick:true});shaft(...P(19.4,3.6),65,15,21.8,{l:1.1,w:1.8,brick:true})
  })
}

function bethune({k,m,o,tower,crown,point,gothic,shaft,grille}){
  const {loose}=m,[x,z,r]=BETHUNE
  k.using(story(['Tower of Béthune','Béthune-Turm'],['Round tower at the south-east corner. Maximilien de Béthune, first Duke of Sully and minister of Henry IV, bought the castle in 1602.','Runder Turm an der Südostecke. Maximilien de Béthune, erster Herzog von Sully und Minister Heinrichs IV., kaufte das Schloss 1602.']),()=>{
    tower(BETHUNE,14.4,[[88,9.5,1.4,3.3,2,[.7]],[98,4.6,1.4,2.8,2,[.7]],[53,1.1,1.2,2.2,2,[.6]],[190,9.5,1.3,3.3,2,[.7]],[190,4.6,1.3,2.9,2,[.7]],[190,.6,1,2.1,1,[.5]],[140,-1.8,.14,1]].map(l=>l[0]===98?[88,...l.slice(1)]:l),{ink:'#e4dfd4',kind:PLASTER});crown(BETHUNE,14.5,17.4,{ink:WARM,holes:19});for(const y of [9.5,4.6])for(const b of [88,190]){const f=side(x,z,r,b,1.9);grille(f,.95,1.3,y)}
    point(BETHUNE,17.4,30.6);loose('#4b5259',IRON,()=>k.cone(x,z,.09,.03,30.4,38.4,6));gothic([x,z],5.6,85,18.7,{h:2});gothic([x,z],5.6,40,18.7,{h:1.6,w:1.2})
    shaft(...side(x,z,4.6,118,1).at(.5),118,18.5,27.6,{l:1,w:1.9,brick:true});shaft(...side(x,z,5,305,1).at(.5),305,16,23,{l:1,w:1.7,brick:true})
    const t=side(x,z,6.5,20,1).at(.5);k.using({ink:WARM},()=>{k.cone(...t,.3,1.35,12.2,14,16);k.solid(round(...t,1.35,16),14,19.8)});loose(TRIM,PLAIN,()=>k.cone(...t,1.38,1.6,19.5,19.85,16));o.bell(...t,[[1.75,19.8],[1.15,21],[.06,24]],{n:16});loose(LEAD,PLAIN,()=>k.cone(...t,.08,.02,23.8,25,6))
  })
}

function range({k,m,o,cut,dark,tower}){
  const {loose,block}=m,{P,box}=R,{n,s,w}=sides(R)
  k.using(story(['South range','Südtrakt'],['A long, narrow house closes the court to the south. Vines cover its front.','Ein langes, schmales Haus schließt den Hof nach Süden. Weinranken bedecken seine Front.']),()=>{
    const A=-14,B=17,V=3.1,f=n(-V,A,B),g=s(V,A,B),O=[],low=[-11.2,-7.4,-3.6,.4,4.4],high=[-11.2,-7.4,-3.6,.2],own={rim:.1,sill:false,panes:4}
    for(const u of low)O.push(...o.cross(f,f.c(u),1.7,1.05,2.1,{...own,cross:[]}));for(const u of high)O.push(...o.cross(f,f.c(u),5.7,1.15,2,{...own,cross:[.65]}));O.push([f.at(f.c(8.4)),1.05,'rect',1.05,2.5,.3,'door'])
    for(const u of [-10.6,-7.4,-3.4,.8,5])O.push(...o.cross(g,g.c(u),5.6,1,2.4,{...own,cross:[.65]}));k.solid(box(A,-V,B,V),FOOT,8.6,{openings:O})
    cut(R,A+.4,B,[[V+.35,8.5],[0,12.5],[-V-.35,8.5]],{ink:'#626871',ends:false});m.gable(w(A,-V-.2,V+.2),8.5,13.1,{thick:.6,copeWide:.2,cope:OLD});o.lines(g,[[5,.16,.08]])
    // Leaves between the windows.
    const spots=[...low.map(u=>[f.c(u),1.5,4.1,.72]),...high.map(u=>[f.c(u),5.5,8,.78]),[f.c(8.4),0,3.9,.75]];loose('#4f7034',LEAVES,()=>{const q=.62;for(let u=.3;u<f.long-.3;u+=q)for(let y=1.1;y<8.4;y+=q){const c=u+q/2,d=y+q/2,h=Math.abs(Math.sin(u*12.9+y*78.2)*43758.5)%1;if(spots.some(([a,b,t,wide])=>Math.abs(c-a)<wide+q*.35&&d>b-q*.3&&d<t+q*.3)||(y>7.4&&h>.75))continue;block(f,u-.06,u+q+.06,y-.06,y+q+.06,.12+h*.16)}})
  })
  k.using(story(['Low gun tower','Niedriger Geschützturm'],['Broad and low, for guns: a round tower at the south-west corner of the court.','Breit und niedrig, für Geschütze: ein runder Turm an der Südwestecke des Hofes.']),()=>{
    tower(GUN,6.3,[[200,1.9,1.4,1.7,2,[]],[290,2.4,.5,.6],[352,1.05,1.1,2.4],[338,2.2,.7,1]],{ink:'#cfc7b4'});const a=round(GUN[0],GUN[1],GUN[2]+.12,44),b=round(GUN[0],GUN[1],GUN[2]-.75,44);k.using({ink:'#c8bfab'},()=>k.solid(a,6.1,7.1,{holes:[b]}));loose('#b3a488',CLOTH,()=>k.lid(b,6.36))
  })
}

function court({k,m,o}){
  const {loose,block}=m
  k.using(story(['Court','Hof'],['The court lies on its own island in the moat, joined to the park by one bridge.','Der Hof liegt auf einer eigenen Insel im Graben und ist über eine Brücke mit dem Park verbunden.']),()=>{
    k.using({ink:GREY},()=>k.solid(COURT,FOOT,1,{top:[SAND,CLOTH]}))
    // Wall to the water, with a low parapet and a bed of flowers.
    const a=[-19.6,9.4],b=[-14.4,33.4],f=face(a,b);k.using({ink:'#c0b7a3',kind:RUBBLE},()=>k.solid([f.at(0),f.at(f.long),f.at(f.long,-.9),f.at(0,-.9)],FOOT,2.3));loose(TRIM,PLAIN,()=>block(f,0,f.long,2.25,2.45,.1,-1));loose('#6d7d45',CLOTH,()=>k.lid([f.at(.5,-1),f.at(f.long-3,-1),f.at(f.long-3,-3),f.at(.5,-3)].reverse(),1.1));loose('#7f9150',LEAVES,()=>{for(let i=0;i<14;i++){const [x,z]=f.at(1.5+i*1.45,-1.7);k.cone(x,z,.45,.15,1.05,1.7+(i%3)*.2,7)}})
    // Paving along the houses.
    loose('#c3b8a2',PAVING,()=>{const {P}=W;k.lid([P(-22,6.2),P(6,6.2),P(6,9.6),P(-22,9.6)].reverse(),1.05);k.lid([H.P(-16,8),H.P(18,8),H.P(18,15.6),H.P(-16,15.6)].reverse(),1.04)})
    // Blue tubs before the vines, as in the orangeries.
    loose('#3f86c4',WOOD,()=>{for(const u of [-9.4,-5.4,-1.6,2.4]){const [x,z]=R.P(u,-4.4);k.box(frame(x,z,82),1.05,1.05,1.1,2.15)}});loose('#55713c',LEAVES,()=>{for(const u of [-9.4,-5.4,-1.6,2.4]){const [x,z]=R.P(u,-4.4);k.cone(x,z,.25,.75,2.1,3,8);k.cone(x,z,.75,.1,3,4.3,8)}})
  })
  // The bridge to the gate tower.
  k.using(story(['Bridge to the gate','Brücke zum Tor'],['Built of stone in 1779 in place of the drawbridges.','1779 aus Stein gebaut, anstelle der Zugbrücken.']),()=>{
    const {P,F}=W,q=[P(-1.6,-5.4),P(2.6,-5.4),P(3,-20.5),P(-2,-20.5)];k.using({ink:'#c6bda8'},()=>{const l=F(2.6,-5.4,3,-20.5),r=F(-2,-20.5,-1.6,-5.4);k.solid(q,FOOT,.98,{top:[SAND,CLOTH],openings:[[l.at(7.4),-4.6,'round',4.2,4.3,.7,'dark'],[r.at(7.4),-4.6,'round',4.2,4.3,.7,'dark']]})})
    loose('#a2957f',WOOD,()=>{for(const [a,b] of [[P(-1.7,-6),P(-2,-20)],[P(-2,-20),P(-4,-26)],[P(2.7,-6),P(3,-20)],[P(3,-20),P(5,-26)]])fence(k,a,b,1)})
  })
}

/** A low fence of oak with round knobs. */
function fence(k,a,b,y,every=1.7){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/every)),p=(i,h)=>[a[0]+(b[0]-a[0])*i/n,y+h,a[1]+(b[1]-a[1])*i/n];for(const h of [.35,.95])k.beam(p(0,h),p(n,h),.11,.09);for(let i=0;i<=n;i++){k.beam(p(i,-.1),p(i,1.1),.14);const [x,,z]=p(i,0);k.cone(x,z,.05,.13,y+1.1,y+1.2,6);k.cone(x,z,.13,.02,y+1.2,y+1.34,6)}}

function park({k,m,o,tower,flower},p){
  const {loose,block}=m
  k.using(story(['Park on the island','Park auf der Insel'],['Lawns and paths on the forecourt, which water surrounds as well. In 1717 a great tower that stood here was pulled down to open the view to the park.','Rasen und Wege auf dem Vorhof, den ebenfalls Wasser umgibt. 1717 wurde hier ein dicker Turm abgerissen, um den Blick zum Park zu öffnen.']),()=>{
    // Walls of the island towards the castle and the town.
    k.using({ink:'#bdb49e',kind:RUBBLE,loose:true},()=>{const wall=(a,b,y=1.95)=>{const f=face(a,b);k.solid([f.at(-.1),f.at(f.long+.1),f.at(f.long+.1,-.7),f.at(-.1,-.7)],FOOT,y);loose(TRIM,PLAIN,()=>block(f,-.1,f.long+.1,y-.02,y+.16,.08,-.78))}
      // Seen from the water, left to right.
      for(const [a,b] of [[[42.6,-65.4],[38,-60]],[[34.4,-57.6],[17.4,-45]]])wall(a,b);for(const [a,b] of [[[17.4,-45],[32.4,-24.6]],[[32.4,-24.6],[39,-6]],[[42.4,2.4],[49.6,17.6]],[[49.6,17.6],[50,30]],[[50,30],[53,30]],[[58,30],[116,30]]])wall(a,b);wall([112,4],[109,4.6]);wall([119.4,26],[110.4,4.4])})
    k.using({ink:'#c9c0ab'},()=>{k.solid(round(119,30,4,28),FOOT,1.5,{top:[SAND,CLOTH]});k.solid(round(119,30,4.05,28),1.4,2.2,{holes:[round(119,30,3.5,28)]})})
    // Paths of light sand.
    loose(SAND,CLOTH,()=>{const way=(list,w,y=1.07)=>{for(let i=0;i<list.length-1;i++){const f=face(list[i],list[i+1]),e=w/2;k.lid([f.at(-.6,e),f.at(f.long+.6,e),f.at(f.long+.6,-e),f.at(-.6,-e)],y+i*.004)}};way([[40,-1.4],[62,-15]],6);way([[62,-15],[104,-36.4]],5,1.09);way([[38,-61],[52,-40],[62,-15],[72,4],[88,28]],5,1.08);way([[36,-56],[22,-44],[36,-24],[43.6,-3],[53,18],[53,27.4],[116,27.4]],3.4,1.1);way([[92,-28],[104,2],[115,26]],3,1.12);k.lid(round(62,-15,7,20).reverse(),1.13)})
    loose('#56703d',LEAVES,()=>{const row=(a,b,n)=>{for(let i=0;i<n;i++){const t=i/(n-1),x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;k.cone(x,z,.45,.6,.95,1.4,7);k.cone(x,z,.6,.15,1.4,1.95,7)}};row([69,-15.4],[98,-30],14);row([68,-21.6],[97,-36],14);row([43,-47],[57,-22],13);row([49.4,-49.4],[63.6,-23],13);row([47,1],[59,-7.4],7);row([68,-8],[88,21],12)})
    p.tree(60,-73,{kind:'round',h:15,ink:'#4b6a34'})
    // Lime trees along the road, old trees on the bank of the town.
    const row=(a,b,n,h)=>{for(let i=0;i<n;i++){const t=(i+.5)/n;p.tree(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,{kind:'round',h:h+(i*7%3)*.5,ink:['#55743c','#4d6c37','#5b7a40'][i%3]})}};row([-84,-42.6],[20,-96.6],19,8);row([34,-103],[80,-127],5,8)
    for(const [x,z,h] of [[4,72.6,14],[14,74.6,18],[24,76,19],[35,78,17],[46,79.6,15],[66,82,17],[77,83.4,20],[88,85,18],[99,87,19],[111,89,16],[122,92,17]])p.tree(x,z,{kind:'round',h,ink:['#46652f','#4f6f36','#3f5e2c'][h%3]})
  })
  k.using(story(['Small round tower','Kleiner Rundturm'],['A tower of the outer defences at the northern tip of the island.','Ein Turm der äußeren Befestigung an der Nordspitze der Insel.']),()=>{
    const T=[67.6,-84.6,4.1];tower(T,6.6,[[120,3.6,.95,1.6,2,[]],[126,-.4,.95,1.7,2,[]]].map(l=>[122,...l.slice(1)]),{ink:'#ded2ae',batter:.5,n:32});k.using({ink:'#b5ab96'},()=>k.cone(T[0],T[1],T[2]+.12,T[2]+.06,-1,.2,32));loose(TRIM,PLAIN,()=>k.cone(T[0],T[1],4.15,4.4,6.3,6.65,32));o.bell(T[0],T[1],[[4.75,6.6],[3.6,8.2],[.1,13.4]],{n:32,ink:'#7a7c7c'});flower(T[0],13.3,T[1],2)
  })
  const arches=(a,b,w,y,n,span)=>{const f=face(a,b),g=face(b,a),q=[f.at(0,w/2),f.at(f.long,w/2),f.at(f.long,-w/2),f.at(0,-w/2)],F=f.part(0,f.long,w/2),G=g.part(0,g.long,w/2),open=[];for(const h of [F,G])for(let i=0;i<n;i++)open.push([h.at((i+.5)*h.long/n),-4.6,'round',span,Math.min(y+4,span/2+2.2),1.4,'dark']);k.solid(q,FOOT,y,{openings:open,top:[SAND,CLOTH]});for(const h of [F,G]){k.solid([h.at(0),h.at(h.long),h.at(h.long,-.5),h.at(0,-.5)],y-.05,y+.85);loose(TRIM,PLAIN,()=>{block(h,0,h.long,y+.82,y+1,.08,-.58);for(let i=0;i<n;i++)m.arch(h,(i+.5)*h.long/n,-4.6,-4.6+Math.min(y+4,span/2+2.2)-span/2,span/2+.03,.36,.06,14)})}}
  k.using(story(['Bridges to the park','Brücken zum Park'],['Stone bridges lead from the bank of the Loire and from the great park to the island.','Steinbrücken führen vom Ufer der Loire und vom großen Park auf die Insel.']),()=>k.using({ink:'#c4bba6'},()=>{arches([26.4,-92.4],[40.2,-62.4],5,1.05,3,6.4);arches([102,-35.6],[122.6,-43.4],4.4,1,2,6)}))
  k.using(story(['Footbridge','Fußgängerbrücke'],['A bridge of wood from the town to the island, with the frame of a drawbridge at its end.','Eine Holzbrücke von der Stadt zur Insel, an ihrem Ende das Gestell einer Zugbrücke.']),()=>loose(OAK,WOOD,()=>{
    const a=[55.4,30],b=[57.4,79],l=Math.hypot(2,49),d=[2/l,49/l],q=(u,s,y)=>[a[0]+d[0]*u-d[1]*s,y,a[1]+d[1]*u+d[0]*s],w=1.25
    for(const s of [-w,0,w])k.beam(q(-.5,s,.72),q(l,s,.72),.24,.3);for(let i=0;i<90;i++)k.beam(q(i*l/90,-w-.1,.93),q(i*l/90,w+.1,.93),l/90*.88,.1)
    for(let i=0;i<=30;i++)for(const s of [-w,w]){k.beam(q(i*l/30,s,.8),q(i*l/30,s,2.1),.13);if(i<30)k.beam(q(i*l/30,s,1.5),q((i+1)*l/30,s,1.5),.1)}for(const s of [-w,w])k.beam(q(0,s,2),q(l,s,2),.12,.12)
    for(let i=1;i<8;i++){const u=i*l/8;for(const s of [-w*.8,w*.8]){k.beam(q(u,s,FOOT),q(u,s,.6),.3);for(const e of [-1,1])k.beam(q(u,s,-1.3),q(u+e*1.6,s,.5),.18);k.beam(q(u,s,.7),q(u,s*2,1),.12)}k.beam(q(u,-w,-2.6),q(u,w,-2.6),.2);k.beam(q(u,-w-.5,.5),q(u,w+.5,.5),.26)}
    // The frame with its two swinging beams.
    for(const s of [-1.6,1.6]){k.beam(q(1.4,s,FOOT),q(1.4,s,5),.34);k.beam(q(-3.6,s*.85,5.4),q(6.2,s*.85,5.1),.3);k.beam(q(1.4,s,3.6),q(2.6,s,5),.16)}k.beam(q(1.4,-2,4.9),q(1.4,2,4.9),.34);k.beam(q(-3.4,-1.5,5.4),q(-3.4,1.5,5.4),.26);k.beam(q(-1.4,-1.5,1),q(-1.4,-1.5,3),.2);loose('#4b4a48',IRON,()=>{for(const s of [-1.3,1.3])k.beam(q(6,s,5.1),q(6,s,1),.05)})
  }))
  // Walls that hold the bank to the road and to the town.
  k.using({ink:'#bbb29d',kind:RUBBLE,loose:true},()=>{for(const [a,b,y,z] of [[[24,-93.2],[-92,-33.4],2.4,2.4],[[80,-122],[28.8,-94.6],2.5,2.4],[[-92,-33.4],[-58,71],2.2,.9]]){const f=face(b,a),n=Math.ceil(f.long/16);for(let i=0;i<n;i++){const u=i*f.long/n,v=(i+1)*f.long/n,h=z+(y-z)*(i+.5)/n;k.solid([f.at(u-.02),f.at(v+.02),f.at(v+.02,-.6),f.at(u-.02,-.6)],FOOT,h);loose(TRIM,PLAIN,()=>block(f,u,v,h-.02,h+.14,.08,-.68))}}})
}

export const castle=surveyed({
  id:'sully',name:['Château de Sully-sur-Loire','Schloss Sully-sur-Loire'],place:['France','Frankreich'],spot:[2.37529,47.76768],zero:117,survey:170,office:'fr',park:130,reach:200,themes:[['4',['Late Middle Ages','Spätmittelalter']]],
  clear:clearOf([...BARE,ISLAND,MOAT,[[-100,-36],[84,-126],[98,-148],[-100,-64]],[[0,66],[140,84],[136,100],[0,80]]]),
  // The laser gives the water uneven; photographs show it five metres below the court.
  land:(x,z,y)=>within(ISLAND,x,z)?(z<10&&x>66&&y<.8?Math.max(-4,y):1):within(MOAT,x,z)?(z>60||x>58?Math.max(-4,Math.min(y,(y+2.8)*3-4)):-4):y,
  look:{loose:true,wall:['#ddd3bf',6],trim:'#e6ddca',windows:{wide:.9,high:1.5,every:3.2,story:3},parts:[]},
  more,
  about:['The ground, trees and houses around, the outlines of the castle and most heights come from the laser survey of the French mapping agency. The tips of the pointed roofs are missing in the survey; their height is read off photographs. Keep, towers, wing, gate tower, bridges and park are drawn by hand after photographs, to about half a metre. The level of the water is simplified to one height. Partly estimated are the back of the southern range, the walls of the island and the small tower in the north. The roof frame and the rooms are not shown.','Gelände, Bäume und Häuser ringsum, die Umrisse des Schlosses und die meisten Höhen stammen aus der Laservermessung des französischen Kartenamts. Die Spitzen der Kegeldächer fehlen in der Vermessung; ihre Höhe ist aus Fotografien abgelesen. Wohnturm, Türme, Flügel, Torturm, Brücken und Park sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Das Wasser hat vereinfacht überall dieselbe Höhe. Teils geschätzt sind die Rückseite des Südtrakts, die Mauern der Insel und der kleine Turm im Norden. Dachstuhl und Räume sind nicht gezeigt.'],
  stages:[[2026,['Today','Heute'],['The keep and its court in the moat, the park beside them.','Der Wohnturm mit seinem Hof im Wassergraben, daneben der Park.']]],
  mini:{view:[[0,12,0],62,18,120],foot:-5},home:[[8,9,-6],62,15,140],
  sights:[[['Front to the park','Front zum Park'],[12,14,-6],72,4,92],[['Keep from the west','Wohnturm von Westen'],[-8,12,0],262,4,100],[['Keep from the court','Wohnturm vom Hof'],[-9,9,-10],150,5,44],[['Court side of the gate tower','Hofseite des Torturms'],[18,9,8],258,5,34],[['Footbridge and Béthune tower','Fußgängerbrücke und Béthune-Turm'],[34,7,16],150,3,80],[['From above','Von oben'],[24,0,-10],110,42,210]],
  story:[['A castle guarded the crossing of the Loire here as early as the 11th or 12th century. Guy de La Trémoille, lord of Sully, had a new keep built from 1395 by Raymond du Temple, architect of the king. Under its roof the wooden frame of that time still stands, shaped like a pointed vault.','Schon im 11. oder 12. Jahrhundert bewachte hier eine Burg den Übergang über die Loire. Guy de La Trémoille, Herr von Sully, ließ ab 1395 von Raymond du Temple, dem Architekten des Königs, einen neuen Wohnturm bauen. Unter dem Dach steht noch der hölzerne Dachstuhl jener Zeit, geformt wie ein spitzes Gewölbe.'],
    ['Maximilien de Béthune, minister of Henry IV, bought the castle in 1602 and later became the first Duke of Sully. He strengthened it and had canals dug against the floods of the Loire. Voltaire stayed here several times between 1716 and 1719. The family sold the castle to the department of Loiret in 1962.','Maximilien de Béthune, Minister Heinrichs IV., kaufte das Schloss 1602 und wurde später der erste Herzog von Sully. Er verstärkte es und ließ Kanäle gegen die Hochwasser der Loire graben. Zwischen 1716 und 1719 war Voltaire mehrmals hier zu Gast. 1962 verkaufte die Familie das Schloss an das Département Loiret.']],
  sources:[['Château de Sully-sur-Loire: the first Duke of Sully (French)','https://artsandculture.google.com/story/1AVRrrXZgiVfKw?hl=fr'],['Château de Sully-sur-Loire: the 18th century','https://artsandculture.google.com/exhibit/RgISjQBLpZ3QKw'],['My Loire Valley: Château de Sully-sur-Loire (French)','https://www.my-loire-valley.com/chateau-sully-sur-loire/'],['Burgenwelt: Château de Sully (German)','https://www.burgenwelt.org/frankreich/sully/burgenwelt-sully-frankreich.pdf']]
})
