import {pave,surveyed} from './survey.js'
import {drum,face,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {chance} from './ruin.js'
import {ASHLAR,BRICK,EARTH,frame,IRON,LEAVES,PLAIN,PLASTER,RUBBLE,SLATE,WOOD} from './kit.js'

// Drawn by hand after photographs, on places and heights measured by laser. u runs along the house to the north-east,
// v from the garden to the square in the south-east. 0 is 54 m above the sea; the square lies at 0.6, the garden at -2.
const D=turned(0,0,51),{P,F,box,ring,bear}=D
const STONE='#bdae90',GARDEN='#b3ab9b',LIME='#cdb489',TRIM='#ddd3bb',WHITE='#ddd6c4',SLATES='#555c65',LEAD='#8f9498',BRICKS='#ad8a76',RED='#6d3438',PANE='#cfcabb',HEDGE='#48602f',DARK='#7f7464'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-30,11],[4,-18],[8,-26],[19,-26],[31,-11],[12,-2],[-5,13],[-10,23],[-22,23]]]
const story=(name,text)=>({item:{name,text}})
/** Faces by the side they look to; c gives the place along the face for u or v. */
const north=(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south=(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east=(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west=(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})
const GARDEN_WAYS=ring([[8,-56],[47,-56],[47,-40.6],[8,-40.6]]),WALKS=[[[-24,-15.4],[4,-19],[24,-20],[33,-17],[36,-10],[33,-8],[28,-14.6],[6,-17.4],[-24,-13]],[[12,-19],[14,-19],[24,-41],[21,-41]]]
const W=-27.2,E=26.6,N=-7.5,S=4,R=-1.5,T=20.8

function more(k,ground,props,data){ways(data);k.using({ink:STONE,kind:RUBBLE},()=>{const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#6b7078'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD}),kit={k,m,o,ground,props};Object.assign(kit,tools(kit))
  main(kit);stairs(kit);privy(kit);great(kit);chapel(kit);eastEnd(kit);place(kit)
})}
/** The square is gravel, the garden has paths of sand; both were hidden by cars and shadows in the aerial picture. A buried stream is left out. */
function ways(data){const S=[[-31,-10],[-27,14],[-19,22],[10,8],[27,-8],[36,-14],[34,8],[30,20],[62,68],[36,92],[-40,92],[-62,44],[-48,14],[-38,-2]];pave(data,S);pave(data,GARDEN_WAYS);for(const q of WALKS)pave(data,ring(q));if(data.around){const far=l=>!l.some(([x,z])=>Math.hypot(x,z)<70);data.around.lines=data.around.lines.filter(([,l])=>far(l));data.around.areas=data.around.areas.filter(([n,r])=>n!==1||far(r[0]))}}

function tools({k,m,o}){
  const {loose,block}=m,p=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]}
  const slope=(...q)=>k.using({ink:SLATES,kind:SLATE},()=>o.up(...q.map(c=>p(...c))))
  const crest=(a,b)=>loose('#a08a70',PLAIN,()=>k.beam(p(...a),p(...b),.24,.18))
  /** A thin patch on a wall. */
  const flat=(f,a,b,y0,y1,out=.02)=>k.quad(o.spot(f,a,out,y0),o.spot(f,b,out,y0),o.spot(f,b,out,y1),o.spot(f,a,out,y1))
  /** A window with dressed stones in turn long and short. n lights, cross: heights of its bars of stone, as parts of h. */
  const win=(f,c,y,w,h,{n=2,cross=[.52],ink=PANE,rim=.24,back='pane',hood=true}={})=>{const u=f.c?f.c(c):c
    loose(TRIM,PLAIN,()=>{const r=Math.max(2,Math.round(h/.5)),e=h/r;for(let i=0;i<r;i++)for(const s of [-1,1]){const a=u+s*w/2,b=a+s*(i%2?rim*1.9:rim);flat(f,Math.min(a,b),Math.max(a,b),y+i*e+.01,y+(i+1)*e-.01,.03)}flat(f,u-w/2-rim*1.5,u+w/2+rim*1.5,y+h,y+h+.3,.03);if(hood)block(f,u-w/2-.16,u+w/2+.16,y+h+.04,y+h+.13,.11);block(f,u-w/2-.18,u+w/2+.18,y-.16,y,.12)
      for(let i=1;i<n;i++)block(f,u-w/2+w*i/n-.08,u-w/2+w*i/n+.08,y,y+h,-.04,-.26);for(const t of cross)block(f,u-w/2,u+w/2,y+h*t-.08,y+h*t+.08,-.04,-.26)})
    if(back==='pane')loose(ink,PLAIN,()=>{const l=n*3;for(let i=1;i<l;i++)if(i%3)flat(f,u-w/2+w*i/l-.018,u-w/2+w*i/l+.018,y,y+h,-.3);const q=Math.round(h/.36);for(let i=1;i<q;i++)flat(f,u-w/2,u+w/2,y+h*i/q-.018,y+h*i/q+.018,-.3)})
    return [f.at(u),y,'rect',w,h,.36,back]}
  /** Small square opening. */
  const slit=(f,c,y,w=.55,h=.9,x={})=>win(f,c,y,w,h,{n:1,cross:[],rim:.2,hood:false,...x})
  /** The gable of a dormer: leaves along its edges, a shield and a cross of stone. */
  const crown=(f,u,y,w,rise,{ink=TRIM,thick=.45,shield=true}={})=>{const L=w/2;k.using({ink,kind:ASHLAR},()=>k.plate(f.frame(u,-thick/2),[[-L,y-.1],[L,y-.1],[0,y+rise]],[],thick))
    loose(ink,PLAIN,()=>{for(const s of [-1,1]){k.beam(o.spot(f,u+s*(L+.1),-thick/2+.08,y),o.spot(f,u,-thick/2+.08,y+rise+.18),thick+.2,.15);block(f,u+s*(L+.02)-.24,u+s*(L+.02)+.24,y-.3,y+.02,.16,-thick);for(let i=1;i<5;i++){const t=i/5;const q=o.spot(f,u+s*(L+.12)*(1-t),-.05,y+rise*t+.06);k.cone(q[0],q[2],.17,.04,q[1]+.02,q[1]+.3,4)}}
      const [x,z]=f.at(u,-thick/2+.08),t=y+rise;k.cone(x,z,.16,.1,t,t+.4,6);k.cone(x,z,.1,.2,t+.4,t+.55,6);k.box(f.frame(u,-thick/2+.08),.14,.14,t+.5,t+1.2);k.box(f.frame(u,-thick/2+.08),.55,.14,t+.78,t+.92);if(shield){block(f,u-.26,u+.26,y+rise*.3,y+rise*.3+.45,.09);block(f,u-.15,u+.15,y+rise*.3-.16,y+rise*.3,.09)}})}
  /** A dormer whose front stands on the wall: y foot, h height of its body, rise of its gable, deep: how far its ridge runs back. */
  const dormer=(f,c,y,{w=2.7,h=3,rise=2.9,deep=3.6,lean=.62,ww=1.7,wh=2.1,ink,out=.06,cross}={})=>{const u=f.c?f.c(c):c,a=u-w/2,b=u+w/2,t=y+h;k.using({ink:TRIM,kind:ASHLAR},()=>k.solid([f.at(a,out),f.at(b,out),f.at(b,-deep*lean),f.at(a,-deep*lean)],y-.3,t,{openings:[win(f.part(0,f.long,out),u,y+.55,ww,wh,{ink,cross})]}))
    crown(f.part(0,f.long,out),u,t,w+.1,rise);loose(TRIM,PLAIN,()=>block(f,a-.08,b+.08,y-.02,y+.14,out+.12))
    const g=(s,o_,y_)=>o.spot(f,u+s*(w/2+.18),o_,y_);k.using({ink:SLATES,kind:SLATE},()=>{for(const s of [-1,1])o.up(g(s,-.3,t-.1),o.spot(f,u,-.3,t+rise),o.spot(f,u,-deep,t+rise),g(s,-deep*lean,t-.1))});loose('#a08a70',PLAIN,()=>k.beam(o.spot(f,u,-.35,t+rise+.04),o.spot(f,u,-deep,t+rise+.04),.2,.14))}
  const stack=(u,v,l,w,y0,y1)=>{const g=frame(...P(u,v),D.turn-90);k.using({ink:BRICKS,kind:BRICK},()=>k.box(g,l,w,y0,y1-.15));loose(BRICKS,PLAIN,()=>{k.box(g,l+.14,w+.14,y1-.7,y1-.58);k.box(g,l+.2,w+.2,y1-.15,y1)});loose('#2f2a26',PLAIN,()=>k.box(g,l-.4,w-.4,y1-.05,y1+.02))}
  /** Rough stones of the wall that show through the plaster. */
  const rough=(f,y0,y1,n,seed,{a=0,b=f.long,inks=['#8e8372','#a59a86','#756b5d']}={})=>{for(let j=0;j<inks.length;j++)loose(inks[j],PLAIN,()=>{for(let i=j;i<n;i+=inks.length){const u=a+.3+(b-a-.9)*(.5+.5*chance(i,seed)),y=y0+(y1-y0)*(.5+.5*chance(seed,i)),l=.18+.12*chance(i,seed,3);flat(f,u,u+l+.08,y,y+.12+.05*chance(i,seed,5),.02)}})}
  const eaves=(f,y,a=0,b=f.long)=>loose('#5d4d3e',WOOD,()=>{for(let u=a+.25;u<b;u+=.9)block(f,u,u+.12,y-.3,y-.14,.42,-.1)})
  /** A round turret with a pointed roof, windows [bearing in the plan, foot, w, h]. */
  const turret=(u,v,q,y0,y1,tip,{list=[],n=24,ink=GARDEN,kind=RUBBLE}={})=>{const [x,z]=P(u,v);k.using({ink,kind},()=>k.solid(drum(x,z,q,list.map(([b,,w])=>[bear(b),w+.5]),n),y0,y1,{openings:list.map(([b,y,w,h])=>{const f=side(x,z,q,bear(b),w+.5);return slit(f,f.long/2,y,w,h,{rim:.1})})}));loose('#5d4d3e',WOOD,()=>k.cone(x,z,q+.05,q+.28,y1-.2,y1,n));o.bell(x,z,[[q+.38,y1-.05],[q*.8,y1+(tip-y1)*.28],[.06,tip]],{n});loose(LEAD,PLAIN,()=>{k.cone(x,z,.14,.05,tip-.4,tip+.3,7);k.cone(x,z,.03,.02,tip+.2,tip+1.1,5)});return [x,z]}
  const quoins=(f,u,y0,y1)=>m.quoins(f,u,y0,y1,{w:.55})
  return {flat,p,slope,crest,win,slit,crown,dormer,stack,rough,eaves,turret,quoins}
}

/** The long main building. */
function main({k,m,o,p,slope,crest,win,slit,dormer,stack,rough,eaves,quoins}){
  const {loose,block}=m,yN=12.5,yS=13
  k.using(story(['Main building','Hauptbau'],['The lodging is about 50 metres long and 11 metres wide. King René began it in 1454 and reused older walls and floors to save money.','Der Wohnbau ist etwa 50 Meter lang und 11 Meter breit. König René begann ihn 1454 und nutzte ältere Mauern und Geschosse weiter, um Geld zu sparen.']),()=>{
    const s=south(S,W,E),n=north(N,W,E),w=west(W,N,S)
    k.using({ink:LIME,kind:PLASTER},()=>k.solid([P(W,R),P(E,R),P(E,S),P(W,S)],-3,yS,{openings:[
      win(s,-22.7,6.6,1.65,3.1,{cross:[.32,.66],ink:RED}),slit(s,-24.4,3.4,.8,1.4,{ink:RED}),win(s,-22.6,-.75,1.2,.9,{n:2,cross:[],ink:RED}),
      ...[-8.9,-3,6.3].map(u=>win(s,u,6.8,1.7,3.9,{cross:[.34,.67],ink:RED})),win(s,3.4,7,.95,3.7,{n:1,cross:[.34,.67],ink:RED}),win(s,11.8,6.8,1.05,3.9,{n:1,cross:[.34,.67],ink:RED}),
      win(s,-8.9,1,1.7,3.6,{cross:[.34,.67],ink:RED}),win(s,-3,3.1,1.7,1.6,{cross:[.5],ink:RED}),[s.at(s.c(-3)),.45,'rect',1.5,2.1,.4,'door'],win(s,6.3,1.1,1.75,3.6,{cross:[.34,.67],ink:'#e6e3da'}),[s.at(s.c(11.4)),.45,'rect',1.9,3,.4,'door'],
      win(s,24,6.8,1.5,3.3,{cross:[.34,.67],ink:RED}),win(s,24,2.2,1.4,2.6,{ink:RED})]}))
    k.using({ink:GARDEN},()=>k.solid([P(W,N),P(E,N),P(E,R+.02),P(W,R+.02)],-3.4,yN,{openings:[
      win(n,-24.3,6.5,1.7,3.1,{cross:[.34,.67]}),win(n,-24.7,-1.5,1.5,1.8,{cross:[]}),win(n,-19.6,2.3,1.3,1.5,{cross:[]}),
      ...[-14.3,-2.8].flatMap(u=>[win(n,u,6.3,1.6,3.5,{cross:[.34,.67]}),win(n,u,.6,1.6,3.4,{cross:[.34,.67]})]),win(n,5.2,6,1.35,3.5,{cross:[.34,.67]}),win(n,5.2,.6,1.35,3,{cross:[.5]})]}))
    // Gable in the west: rough torn stones of a lost building, the brick flue in the wall.
    k.using({ink:STONE},()=>{k.plate(w.frame(5.75,-.35),[[-5.75,-3.2],[5.75,-3.2],[5.75,yS],[.25,T-.15],[-2.6,15.7],[-5.75,yN]],[[[2.55,-1.2],[3.85,-1.2],[3.85,1.7],[2.55,1.7]].reverse()].slice(1),.72)});const f=w.part(0,w.long,.02),op=(v,y,a,h,back='pane')=>{const u=f.c?f.c(v):v-N;slit(f,u,y,a,h,{ink:RED,rim:.24});loose(back==='door'?RED:'#363e45',PLAIN,()=>block(f,u-a/2,u+a/2,y,y+h,.012,-.1));loose(RED,PLAIN,()=>{if(back!=='door')for(let i=1;i<6;i++)block(f,u-a/2,u+a/2,y+h*i/6-.02,y+h*i/6+.02,.03,0);block(f,u-.02,u+.02,y,y+h,.03,0)})}
    op(2.1,-1.1,1.25,2.8,'door');op(1.9,3.3,.85,1.35);op(-4.6,3.4,.9,1.6);op(1.9,7,1,1.9);op(-4.7,7.2,.9,2.2);loose(TRIM,PLAIN,()=>{block(f,2.6,2.85,11.6,13,.04);block(f,3.6,3.85,11.6,13,.04);m.arch(f,3.22,13,13,.4,.22,.04,8)})
    loose(BRICKS,BRICK,()=>{const u=6.3;for(let i=0;i<11;i++)block(f,u-.55-.06*(i%2),u+.6+.06*(i%2),7.4+i*1.18,8.58+i*1.18,.05)});loose(STONE,RUBBLE,()=>{for(let y=-2.6,i=0;y<9.6;y+=.3,i++)for(let j=0;j<4;j++)if(chance(i,j)>-.55){const a=.02+j*.36+.1*chance(j,i);block(f,a,a+.3,y,y+.24,.22+.2*chance(i,j,4)+(y<0?.15:0),-.1)}});rough(f,-1,18,90,1,{a:1.6,b:9.6});loose(DARK,PLAIN,()=>{for(const [u,ys] of [[2.4,[2,6,9.6,13.8]],[4.7,[1.2,4.2,8,11.4,15.4]],[7.6,[2.4,6,9.4,13]],[9.4,[5,8.2,11.4]]])for(const y of ys)block(f,u-.12,u+.12,y,y+.25,.012)})
    // Roof, flatter near its foot on the side of the garden.
    slope([W-.2,S+.45,yS-.65],[E+.1,S+.45,yS-.65],[E+.1,R,T],[W-.2,R,T]);slope([W-.2,-4.6,15.5],[E+.1,-4.6,15.5],[E+.1,R,T],[W-.2,R,T]);slope([W-.2,N-.5,yN-.35],[E+.1,N-.5,yN-.35],[E+.1,-4.6,15.5],[W-.2,-4.6,15.5]);crest([W-.2,R,T+.05],[E+.1,R,T+.05]);eaves(s,yS);eaves(n,yN)
    for(const u of [-22.7,-8.9,-3,6.3])dormer(s,u,yS-.2,{ink:RED,w:u===-22.7?2.8:2.6});dormer(s,11.8,yS-.2,{w:1.9,ww:1.05,rise:2.5,ink:RED,h:2.7});for(const u of [-24.3,-14.3,-2.8])dormer(n,u,yN-.2,{deep:4.6,lean:.66,rise:3.1,h:3.1})
    stack(-26.7,-.95,.85,1.2,19,23);stack(.2,-1.3,2.1,1.6,19,25.2);stack(10.6,-.3,2.5,1.7,18,26);stack(-11.4,-5.6,1.1,1.2,14,22.4)
    rough(s,1,12.4,170,2,{inks:['#bba57c','#d8c4a0','#a89570']});rough(n,-1.8,12,340,3);quoins(s,0,-1.4,12.6);quoins(n,n.long,-1.8,12)
    loose('#6f6a5f',PLAIN,()=>k.solid([n.at(.0,.12),n.at(n.long,.12),n.at(n.long,-.1),n.at(0,-.1)],-3.2,-.9));loose('#7d8285',PLAIN,()=>{for(const [f_,u] of [[s,6.1],[s,15.4]]){const [x,z]=f_.at(u,.12);k.cone(x,z,.06,.06,.4,12.6,6)}})
    loose(HEDGE,LEAVES,()=>{for(let i=0;i<34;i++){const [x,z]=n.at(22+i*.95,.35);k.cone(x,z,.55,.3,-2.2,-1.1+.5*chance(i,2),6)}})
  })
}

/** The great stair tower on the square. */
function stairs({k,m,o,p,win,slit,crown,dormer,rough,turret,quoins}){
  const {loose,block}=m,u0=-17.1,v0=5.3,q=3.45,[x,z]=P(u0,v0),oct=r=>Array.from({length:8},(_,i)=>{const a=(bear(270)+22.5-i*45)/57.2958;return [x+Math.sin(a)*r,z-Math.cos(a)*r]})
  k.using(story(['Stair tower','Treppenturm'],['The tower holds an unusually wide winding stair to the great hall. Jehan Gendrot, who led the work from 1463, built it.','Der Turm birgt eine ungewöhnlich breite Wendeltreppe zum großen Saal. Jehan Gendrot, der den Bau ab 1463 leitete, hat ihn errichtet.']),()=>{
    const r=oct(q),fs=r.map((a,i)=>face(a,r[(i+1)%8])),pick=b=>{const t=bear(b)/57.2958;return fs.reduce((s,f)=>{const g=f.at(f.long/2),d=(g[0]-x)*Math.sin(t)-(g[1]-z)*Math.cos(t);return d>s[1]?[f,d]:s},[0,-9])[0]},A=pick(270),B=pick(225),C=pick(180),E_=pick(135),G=pick(90),h=A.long/2,I={ink:RED},Y=15.6
    k.using({ink:'#c3b18d'},()=>k.solid(r,-3,Y,{openings:[...[5.3,8.7,12.2].map(y=>win(A,h,y,1.35,1.9,I)),win(C,h,.9,.95,2,{n:1,...I}),win(C,h,7.2,.95,1.9,{n:1,...I}),win(E_,h,5,1.5,2,I),win(E_,h,11.6,1.5,2.1,I),slit(E_,h,1,.75,1.7,I),win(G,h,8.4,1.1,2,I),[G.at(h),.5,'segment',1.35,2.5,.5,'door']]}))
    for(const f of fs){quoins(f,0,-1,Y-.3);loose('#5d4d3e',WOOD,()=>block(f,0,f.long,Y-.25,Y-.1,.32,-.1))}for(const [f,i] of [[A,4],[B,5],[C,6],[E_,7]])rough(f,0,Y-.6,46,i)
    // The carved doorway under its relieving arch.
    loose(TRIM,PLAIN,()=>{for(const s of [-1,1]){block(G,h+s*.95-.16,h+s*.95+.16,.5,4.6,.2);k.cone(...G.at(h+s*.95,.1),.2,.03,4.6,5.5,6)}k.beam(o.spot(G,h-.85,.12,3.1),o.spot(G,h,.12,4.7),.2,.16);k.beam(o.spot(G,h+.85,.12,3.1),o.spot(G,h,.12,4.7),.2,.16);k.cone(...G.at(h,.14),.18,.05,4.6,5.2,6);block(G,h-1.2,h+1.2,5.5,5.72,.24);m.arch(G,h,5.7,5.7,1,.3,.05,10)})
    // Buttress with its small roof.
    {const f=B,g=P(-20,8.2);void g;k.solid([f.at(h-1,.95),f.at(h+.7,.95),f.at(h+.7,-.2),f.at(h-1,-.2)],-3,3.6);k.using({ink:TRIM,kind:ASHLAR},()=>k.solid([f.at(h-.95,.85),f.at(h+.65,.85),f.at(h+.65,-.2),f.at(h-.95,-.2)],3.6,4.7));k.using({ink:SLATES,kind:SLATE},()=>o.up(o.spot(f,h-1.2,1.15,4.6),o.spot(f,h+.9,1.15,4.6),o.spot(f,h+.9,-.1,6),o.spot(f,h-1.2,-.1,6)))}
    // Eight-sided roof with a flared foot, the two dormers on it.
    const e=[oct(q+.55),oct(q*.62),oct(.05)],y=[Y-.4,Y+3.3,25.6];k.using({ink:SLATES,kind:SLATE},()=>{for(let j=0;j<2;j++)for(let i=0;i<8;i++){const l=(i+1)%8,v=(c,h_)=>[c[0],h_,c[1]];o.up(v(e[j][i],y[j]),v(e[j][l],y[j]),v(e[j+1][l],y[j+1]),v(e[j+1][i],y[j+1]))}});loose(LEAD,PLAIN,()=>{k.cone(x,z,.3,.05,24.6,26.3,8);k.cone(x,z,.04,.03,26.2,28,6);k.box(frame(x,z,20),.7,.05,27.2,27.27)})
    for(const f of [A,E_])dormer(f,h,Y-.15,{w:1.95,ww:.95,wh:1.6,h:2.9,rise:2.6,deep:2.6,lean:.72,ink:RED})
    // Small round turret between tower and house.
    const [a,b]=turret(-13.1,4.5,1.05,11.6,14.9,19.4,{ink:WHITE,kind:ASHLAR,n:18,list:[[150,13,.5,.95]]});loose(WHITE,PLAIN,()=>{for(let i=0;i<5;i++)k.cone(a,b,.3+i*.15,.45+i*.15,9.6+i*.4,10+i*.4,18)})
  })
}

/** The tower on the garden side that hangs on brackets. */
function privy({k,m,o,slit,rough}){
  const {loose,block}=m,u=-9.2,v=-7.7,q=3.3,[x,z]=P(u,v)
  k.using(story(['Garden tower','Gartenturm'],['A tower of white stone with many sides rests on rings of brackets above a pointed pier.','Ein vielseitiger Turm aus weißem Stein ruht auf Kragsteinringen über einem spitzen Pfeiler.']),()=>{
    const n=12,r=Array.from({length:n},(_,i)=>{const a=(bear(0)-15-i*30+30)/57.2958;return [x+Math.sin(a)*q,z-Math.cos(a)*q]}),fs=r.map((a,i)=>face(a,r[(i+1)%n])),at=b=>{const t=bear(b)/57.2958;return fs.reduce((s,f)=>{const g=f.at(f.long/2),d=(g[0]-x)*Math.sin(t)-(g[1]-z)*Math.cos(t);return d>s[1]?[f,d]:s},[0,-9])[0]}
    k.using({ink:WHITE,kind:ASHLAR},()=>k.solid(r,6.8,15.8,{openings:[0,60,300].flatMap(b=>{const f=at(b);return [slit(f,f.long/2,7.8,.7,1.5,{rim:.12}),slit(f,f.long/2,13.8,.65,1,{rim:.12})]})}));for(const f of fs)o.lines(f,[[12.6,.24,.14],[6.8,.25,.18]],{ink:WHITE});loose(WHITE,PLAIN,()=>{for(let i=0;i<5;i++)k.cone(x,z,q*(.55+i*.09)+.05,q*(.64+i*.09)+.05,4.3+i*.5,4.8+i*.5,24)})
    k.using({ink:GARDEN},()=>{k.solid(ring([[-12,-7],[-10.7,-10.1],[-9.2,-10.9],[-7.7,-10.1],[-6.4,-7]]).reverse(),-3.4,5)});rough(F(-7.7,-10.1,-9.2,-10.9),-2,4.4,24,9)
    loose('#5d4d3e',WOOD,()=>k.cone(x,z,q,q+.35,15.6,15.8,24));o.bell(x,z,[[q+.55,15.7],[q*.66,19],[.08,24]],{n:24});loose(LEAD,PLAIN,()=>{k.cone(x,z,.18,.05,23.5,24.5,7);k.cone(x,z,.04,.03,24.4,25.8,5)})
  })
}

/** The tall corner building towards the garden. */
function great({k,m,o,p,slope,crest,win,slit,dormer,stack,rough,eaves,turret,quoins}){
  const {loose,block}=m,A=6.8,B=19.8,C=-15.6,D_=-3.6,Y=16.8
  k.using(story(['Corner pavilion','Eckpavillon'],['The highest part of the house rises over the garden, with four storeys under a very steep roof.','Der höchste Teil des Hauses erhebt sich über dem Garten, mit vier Geschossen unter einem sehr steilen Dach.']),()=>{
    const n=north(C,A,B),w=west(A,C,D_),e=east(B,C,D_),one={n:1,cross:[.52]};k.using({ink:GARDEN},()=>k.solid(box(A,C,B,D_),-3.4,Y,{openings:[...[9.6,16.4].flatMap(u=>[[13.4,1.9],[9.7,1.9],[6,2],[.9,2.4]].map(([y,h])=>win(n,u,y,u<12?1:.95,h,one))),...[13,9.4,5.8,.8].map(y=>win(w,-12.6,y,.9,2.1,one)),win(e,-14.2,13.4,.95,1.9,one),win(e,-14.2,8.6,.95,1.9,one),win(e,-14.2,4.6,.95,1.9,one)]}))
    for(const [u,y] of [[11.4,6.6],[11.4,10],[14.7,6.6],[14.7,10]])loose(TRIM,PLAIN,()=>block(n,n.c(u)-.2,n.c(u)+.2,y,y+.8,.03));loose('#38322a',PLAIN,()=>{for(const [u,y] of [[11.4,6.8],[11.4,10.2],[14.7,6.8],[14.7,10.2]])block(n,n.c(u)-.09,n.c(u)+.09,y,y+.45,.04)});rough(n,-1.6,16.4,190,11);rough(w,-1.6,16,80,12);quoins(n,0,-1.6,16);quoins(n,n.long,-1.6,16.4);eaves(n,Y,1.4);eaves(w,Y);loose('#6f6a5f',PLAIN,()=>k.solid([n.at(0,.14),n.at(n.long,.14),n.at(n.long,-.1),n.at(0,-.1)],-3.3,-.8))
    const c=(d,y)=>[[A-d[0],C-d[1],y],[B+d[0],C-d[1],y],[B+d[0],D_+d[2],y],[A-d[0],D_+d[2],y]],q0=c([.45,.45,.3],Y-.45),q1=c([-1.5,-2.4,-3.2],20),l=[10.5,-10.3,26.4],r=[15.6,-10.3,26.4];for(let i=0;i<4;i++)slope(q0[i],q0[(i+1)%4],q1[(i+1)%4],q1[i]);slope(q1[0],q1[1],r,l);slope(q1[2],q1[3],l,r);slope(q1[1],q1[2],r);slope(q1[3],q1[0],l);loose(LEAD,PLAIN,()=>{k.beam(p(...l),p(...r),.35,.22);for(const t of [l,r])k.cone(...P(t[0],t[1]),.14,.03,26.3,t===l?28.4:27.6,6);for(const [a,b] of [[q1[0],l],[q1[1],r],[q1[2],r],[q1[3],l]])k.beam(p(...a),p(...b),.16,.1)})
    dormer(n,12.9,Y-.1,{w:3,h:3.4,rise:3.6,deep:3.7,lean:.6,ww:1.6,wh:2.3})
    stack(A+.35,-9.7,1.3,2.3,13.6,26.6);stack(B-.3,-9.6,1.4,2.2,14,28.2)
    // The large turret on the corner, on carved rings of stone.
    const [x,z]=turret(19.5,-15.3,1.85,17.6,20.6,26.6,{ink:WHITE,kind:ASHLAR,n:32,list:[[350,18.6,.55,.9],[80,18.6,.55,.9]]});loose(WHITE,PLAIN,()=>{for(let i=0;i<5;i++){k.cone(x,z,.75+i*.22,1+i*.22,15.6+i*.4,15.85+i*.4,28);k.cone(x,z,1+i*.22,.97+i*.22,15.85+i*.4,16+i*.4,28)}for(let i=0;i<14;i++){const a=i*25.7/57.3;k.cone(x+Math.sin(a)*.85,z-Math.cos(a)*.85,.13,.13,15.35,15.62,6)}})
    turret(7.3,-5.7,1.15,10,18,21,{list:[[270,16.4,.45,.8]]});turret(20.9,-6.7,1.65,8,17.8,21.6,{list:[[60,16,.6,.95],[60,13.2,.6,1.2]]})
  })
}

/** The wing with the chapel windows, its gable to the square. */
function chapel({k,m,o,p,slope,crest,win,slit,dormer,stack,rough,quoins}){
  const {loose,block}=m,A=14.2,B=21.9,Z=8.5,M=17.9,Y=13.2,H=21.1
  k.using(story(['King’s lodging with chapel','Wohnung des Königs mit Kapelle'],['A private chapel belonged to the rooms of the king and opened to his bedchamber. Two pointed windows show its place.','Zu den Räumen des Königs gehörte eine eigene Kapelle, die sich zu seinem Schlafzimmer öffnete. Zwei Spitzbogenfenster zeigen ihren Ort.']),()=>{
    const s=south(Z,A,B),w=west(A,S,Z),e=east(B,S,Z),arch=(f,c,y,wd,h)=>{const u=f.c(c);loose(TRIM,PLAIN,()=>{const n=7;for(let i=0;i<n;i++)for(const t of [-1,1]){const a=u+t*wd/2,b=a+t*(i%2?.42:.22);block(f,Math.min(a,b),Math.max(a,b),y+i*(h-.9)/n+.01,y+(i+1)*(h-.9)/n-.01,.04)}for(const t of [-1,1])k.beam(o.spot(f,u+t*(wd/2+.12),.03,y+h-1),o.spot(f,u,.03,y+h+.14),.2,.26);block(f,u-.05,u+.05,y,y+h-.35,-.05,-.25);for(const t of [-1,1])m.arch(f,u+t*wd/4,y+h-1.2,y+h-1.2,wd/4-.06,.07,-.08,6);block(f,u-wd/2-.2,u+wd/2+.2,y-.2,y,.14)});return [f.at(u),y,'pointed',wd,h,.36,'pane']}
    k.solid(box(A,S-.3,B,Z),-3,Y,{openings:[arch(s,17.6,6.9,1.35,3.5),slit(s,20.4,10.6,.6,1.1),slit(s,20.6,7.4,.6,1.1),slit(s,20.8,4.6,.6,1.1),arch(w,6,6.3,1.35,3.9),[w.at(w.c(5.9)),.45,'rect',1.5,3.6,.4,'door']]})
    k.plate(s.frame(s.long/2,-.3),[[-s.long/2,Y-.2],[s.long/2,Y-.2],[s.long/2,Y+.3],[M-(A+B)/2,H],[-s.long/2,Y+.3]],[],.6);loose(TRIM,PLAIN,()=>{const c=s.c(M);k.beam(o.spot(s,-.1,-.3,Y+.35),o.spot(s,c,-.3,H+.1),.8,.2);k.beam(o.spot(s,s.long+.1,-.3,Y+.35),o.spot(s,c,-.3,H+.1),.8,.2);block(s,3.5,4.6,17,17.8,.05);block(s,s.long-.7,s.long+.35,12.4,13.6,.4);for(let i=0;i<4;i++)block(s,s.long-.6,s.long+.3-.08*i,12-.35*i,12.35-.35*i,.32-.08*i)});slit(s,20.1,14.6,.6,1.1);loose('#363e45',PLAIN,()=>block(s,s.c(20.1)-.3,s.c(20.1)+.3,14.6,15.7,.015))
    slope([A-.35,Z+.1,Y-.4],[A-.35,-1,Y-.4],[M,-1,H],[M,Z+.1,H]);slope([B+.35,Z+.1,Y-.4],[B+.35,-1,Y-.4],[M,-1,H],[M,Z+.1,H]);crest([M,Z,H+.05],[M,-1.4,H+.05]);dormer(w,6,Y-.2,{w:1.9,ww:.95,wh:1.6,h:2.8,rise:2.6,deep:2.7,ink:RED})
    // Corner buttress with its small spire, blind windows on the side to the north-east.
    k.using({ink:TRIM,kind:ASHLAR},()=>{const [x,z]=P(A,Z),g=frame(x,z,D.turn-90+45);k.box(g,1.5,1.5,-3,5.8);k.box(g,1.15,1.15,5.8,10.6);k.box(g,.75,.75,10.6,13);loose(TRIM,PLAIN,()=>{k.box(g,1.65,1.65,5.6,5.85);k.box(g,1.3,1.3,10.4,10.65);k.cone(x,z,.5,.05,13,14.6,4);for(const t of [0,90,180,270]){const a=(D.turn-90+45+t)/57.3;k.cone(x+Math.cos(a)*.55,z+Math.sin(a)*.55,.14,.02,10.6,12.2,5)}})})
    loose(TRIM,PLAIN,()=>{for(const y of [2.4,5.2,7.9,10.4]){const u=2.6,q=y>9||y<3?.45:.5,h=1.5;for(let i=0;i<4;i++)for(const t of [-1,1]){const a=u+t*q,b=a+t*(i%2?.4:.22);block(e,Math.min(a,b),Math.max(a,b),y+i*h/4+.01,y+(i+1)*h/4-.01,.04)}block(e,u-q-.3,u+q+.3,y+h,y+h+.28,.05);block(e,u-q-.3,u+q+.3,y-.25,y,.05)}});quoins(s,s.long,0,12);rough(s,.6,13,90,21);rough(e,.6,13,40,22);stack(M+.1,Z-.7,1.2,1,19.6,23.6)
  })
}

/** East gable, the long roof towards the garden and the small annexes. */
function eastEnd({k,m,o,p,slope,crest,win,slit,dormer,stack,rough,quoins}){
  const {loose,block}=m,Q=-12.8
  k.using(story(['East gable','Ostgiebel'],['On this side the roof runs down far towards the garden. Small later rooms lean against the wall.','Auf dieser Seite zieht sich das Dach weit zum Garten hinab. Kleine spätere Räume lehnen an der Mauer.']),()=>{
    const e=east(E,Q,S),L=e.long/2,c=v=>e.c(v)-L,g=north(Q,19.6,E);k.solid(box(19.6,Q,E,N+.1),-3.4,10.4,{openings:[win(east(E,Q,N+.1),-10.4,.7,1.5,2.6,{cross:[.5]}),[east(E,Q,N+.1).at(2.6),-2,'rect',1,2.2,.35,'door'],slit(east(E,Q,N+.1),-11.4,6.1),slit(east(E,Q,N+.1),-8.4,5.6),slit(east(E,Q,N+.1),-11.4,9),slit(east(E,Q,N+.1),-8.4,8.6)]})
    k.plate(e.frame(L,-.35),[[-L,12.6],[c(N),10.2],[L,10.2],[L,10.6],[c(-6.5),14],[c(R),T+.1],[-L,13.2]],[],.7);loose(TRIM,PLAIN,()=>{const q=(v,y)=>o.spot(e,e.c(v),-.3,y+.12);k.beam(q(S+.1,13.1),q(R,T+.1),.85,.2);k.beam(q(R,T+.1),q(-6.5,14),.85,.2);k.beam(q(-6.5,14),q(Q,10.6),.85,.2)})
    slope([19.6,Q-.45,10.1],[E+.05,Q-.45,10.1],[E+.05,-6.4,13.8],[19.6,-6.4,13.8]);k.solid(ring([[19.6,-7.6],[E,-7.6],[E,-7],[19.6,-7]]),10,12.6);const f=e.part(0,e.long,.03);for(const [v,y,w,h] of [[-2.1,14.6,1.5,2.4],[-2.7,10.2,1.3,2.2],[-2.9,6.2,1.3,2]]){win(f,e.c(v),y,w,h,{ink:RED});loose('#363e45',PLAIN,()=>block(f,e.c(v)-w/2,e.c(v)+w/2,y,y+h,.01,-.02));loose(TRIM,PLAIN,()=>{block(f,e.c(v)-.07,e.c(v)+.07,y,y+h,.05);block(f,e.c(v)-w/2,e.c(v)+w/2,y+h*.52-.07,y+h*.52+.07,.05)});loose(RED,PLAIN,()=>{for(let i=1;i<6;i++)if(i!==3)block(f,e.c(v)-w/2,e.c(v)+w/2,y+h*i/6-.02,y+h*i/6+.02,.025)})}
    rough(f,-1.5,13,230,31,{a:0,b:e.long});rough(g,-1.6,10,80,32);quoins(e,e.long,-1.6,10);dormer(south(S,W,E),24,12.8,{w:2,ww:1.1,wh:1.8,h:2.8,rise:2.7,ink:RED});stack(24.9,.5,2,1.5,16,24.6)
    // Annexes: a tall one over an arch, a lower one and a shed.
    const a=east(29,-.4,3.6);k.using({ink:LIME,kind:PLASTER},()=>k.solid(box(E-.1,-.4,29,3.6),-1.6,11.3,{openings:[[a.at(a.c(1)),-.2,'segment',2.1,2.9,1.4,'dark'],slit(south(3.6,E,29),27.9,8,.45,1.3),slit(south(3.6,E,29),27.9,4.6,.45,1.3)]}));slope([29.35,-.7,11.1],[29.35,3.9,11.1],[E,3.9,13.2],[E,-.7,13.2]);loose(TRIM,PLAIN,()=>{const u=a.c(1.4);block(a,u-.65,u-.4,8.5,9.9,.04);block(a,u+.4,u+.65,8.5,9.9,.04);block(a,u-.65,u+.65,9.9,10.15,.04);block(a,u-.65,u+.65,8.25,8.5,.04)});rough(a,1,10.8,40,33)
    const b=east(28.6,-4.8,-.4);k.solid(box(E-.1,-4.8,28.6,-.4),-2,4.4,{openings:[slit(b,-4,2,.55,1),slit(b,-1.4,2,.9,1.3,{ink:'#e6e3da'})]});slope([28.95,-5,4.2],[28.95,-.4,4.2],[E,-.4,5.6],[E,-5,5.6]);const d=east(29.8,-7,-1.4);k.using({ink:'#a99f8c'},()=>k.solid(box(E-.1,-7,29.8,-1.4),-2.4,.9,{openings:[[d.at(d.c(-2.6)),-1.4,'rect',.9,2,.3,'door'],slit(d,-4.2,-.5,.7,1.1)]}));slope([30.1,-7.2,.7],[30.1,-1.2,.7],[E,-1.2,2.7],[E,-7.2,2.7]);k.solid(box(E-.1,-6.3,27.5,-5.4),-2.6,8.6)
  })
}

/** Square, terrace beside the stair and the garden with its beds. */
function place({k,m,o,ground,props}){
  const {loose,block}=m
  k.using({ink:'#bfae8c',kind:RUBBLE},()=>{const f=F(-26.6,4.6,-20.4,9.4);k.solid([f.at(0),f.at(f.long),f.at(f.long,-.4),f.at(0,-.4)],-3,-.15);loose(TRIM,PLAIN,()=>block(f,0,f.long,-.15,0,.06,-.46));k.using({ink:'#6d6048',kind:EARTH},()=>k.solid(ring([[-26.8,4],[-26.4,4.9],[-20.6,9.2],[-20,8],[-20,4]]).reverse(),-3,-.3));loose('#8c5a78',LEAVES,()=>{for(let i=0;i<16;i++){const [x,z]=f.at(.5+i*.44,-.9-.4*chance(i,2));k.cone(x,z,.4,.12,-.4,.35+.2*chance(i,3),6)}})})
  // Clipped trees in boxes in front of the doors.
  for(const [u,v] of [[-5.6,7.6],[1.8,7.6],[9.2,8],[23.4,11.6]]){const [x,z]=P(u,v),y=ground(x,z);loose('#a5512f',PLAIN,()=>k.box(frame(x,z,D.turn),1.3,1.3,y-.1,y+.65));loose('#31492c',LEAVES,()=>k.cone(x,z,.6,.05,y+.6,y+2.5,9))}
  // Flags at the west gable.
  for(const [u,v,ink] of [[-30.2,-3,'#4a63a5'],[-29.6,.4,'#5b8f5a'],[-28.6,4.4,'#a8443f']]){const [x,z]=P(u,v),y=ground(x,z);loose('#d8dadb',IRON,()=>k.cone(x,z,.06,.04,y,y+8,6));loose(ink,PLAIN,()=>{const f=frame(x,z,D.turn);k.plate({...f},[[.05,y+6],[1.5,y+5.7],[1.5,y+6.8],[.05,y+7.7]],[],.03)})}
  // Beds with low hedges between paths of gravel.
  const bed=(u0,v0,u1,v1,s)=>{const n=Math.ceil((u1-u0)/3),box_=(q,h)=>{const [x,z]=P((q[0]+q[2])/2,(q[1]+q[3])/2),y=ground(x,z);k.box(frame(x,z,D.turn-90),q[2]-q[0],q[3]-q[1],y-.5,y+h)};for(let i=0;i<n;i++){const a=u0+(u1-u0)*i/n,b=u0+(u1-u0)*(i+1)/n;loose('#66533f',PLAIN,()=>box_([a,v0+.2,b,v1-.2],.14));loose(HEDGE,LEAVES,()=>{box_([a,v0,b,v0+.4],.5);box_([a,v1-.4,b,v1],.5)})}loose(HEDGE,LEAVES,()=>{box_([u0,v0,u0+.4,v1],.5);box_([u1-.4,v0,u1,v1],.5)});loose(s%2?'#8a7aa8':'#c7798f',LEAVES,()=>{for(let i=0;i<7;i++){const [x,z]=P(u0+.9+(u1-u0-1.8)*i/6,(v0+v1)/2+.3*chance(i,s)),y=ground(x,z);k.cone(x,z,.35,.1,y,y+.65+.2*chance(s,i),5)}})}
  let i=0;for(const [a,b] of [[10,18.4],[20,27.4],[29,36.2],[38,45.4]])for(let v=-54.6;v<-43;v+=4.1)bed(a,v,b,v+2.5,i++)
}

export const castle=surveyed({
  id:'bauge',name:['Château de Baugé','Schloss Baugé'],place:['Baugé-en-Anjou, France','Baugé-en-Anjou, Frankreich'],spot:[-.102,47.5413],zero:54,survey:200,office:'fr',park:110,reach:150,themes:[['4',['Late Middle Ages','Spätmittelalter']]],
  clear:clearOf([...BARE,[[-38,-46],[4,-76],[14,-58],[-8,-40],[-22,-34]],[[14,-30],[34,-44],[52,-26],[32,-8]]]),
  woods:[160,.05],look:{loose:true,wall:['#d8ccb6',6],trim:'#ddd2bd',eaves:0,windows:{wide:1.1,high:1.5,every:14,story:5.5},parts:[]},
  more,
  about:['Ground, trees and the town come from the laser survey of the French mapping agency, and so do the plan and the heights of the roofs. All four sides are drawn window by window after photographs. The laser missed the tips of the slate roofs; their heights follow the photographs. Estimated are the lower windows between chapel wing and east gable, the west side of the garden tower and the layout of the flower beds. The carved figures on the corner turret are only hinted at.','Gelände, Bäume und Stadt stammen aus der Laservermessung des französischen Kartenamts, ebenso Grundriss und Höhen der Dächer. Alle vier Seiten sind Fenster für Fenster nach Fotografien gezeichnet. Die Spitzen der Schieferdächer hat der Laser verfehlt; ihre Höhe folgt den Fotografien. Geschätzt sind die unteren Fenster zwischen Kapellenflügel und Ostgiebel, die Westseite des Gartenturms und die Lage der Blumenbeete. Die Figuren am Ecktürmchen sind nur angedeutet.'],
  stages:[[2026,['Today','Heute'],['The house of King René between square and garden.','Das Haus König Renés zwischen Platz und Garten.']]],
  mini:{view:[[0,9,0],190,16,96],foot:-3},home:[[-3,9,4],186,8,76],table:[0,-4,70,186],
  sights:[[['Stair tower','Treppenturm'],[-8,9,14],160,2,38],[['Chapel wing and east gable','Kapellenflügel und Ostgiebel'],[18,9,-7],100,3,40],[['Garden side','Gartenseite'],[2,9,-10],345,4,58],[['Corner turret and gable','Ecktürmchen und Giebel'],[16,9,-20],40,5,36],[['West gable','Westgiebel'],[-21,8,18],245,4,30],[['From above','Von oben'],[0,0,-6],190,48,110]],
  story:[['The counts of Anjou had a fortress here from 1007. It burned during the Hundred Years’ War. King René, duke of Anjou, had the present house built from 1454 as a residence and a base for hunting. Guillaume Robin led the work until he died in 1463, then Jehan Gendrot. René stayed here for the last time in 1471.','Die Grafen von Anjou besaßen hier seit 1007 eine Festung. Sie brannte im Hundertjährigen Krieg. König René, Herzog von Anjou, ließ das heutige Haus ab 1454 als Wohnsitz und für die Jagd bauen. Guillaume Robin leitete den Bau, bis er 1463 starb, danach Jehan Gendrot. René war 1471 zum letzten Mal hier.'],
    ['Later tenants let the house decay. In 1806 mounted police moved in; two towers were pulled down in 1811. The west wing served as town hall for nearly 150 years, and in 1844 the guardroom became a small theatre. The house has been open to visitors since 2003.','Spätere Pächter ließen das Haus verfallen. 1806 zog berittene Gendarmerie ein; 1811 riss man zwei Türme ab. Der Westflügel diente fast 150 Jahre als Rathaus, und 1844 wurde aus dem Wachsaal ein kleines Theater. Seit 2003 ist das Haus für Besucher geöffnet.']],
  sources:[['Château de Baugé: the castle’s history','https://chateau-bauge.fr/en/?p=6325'],['Château de Baugé: dossier enseignant 2025 (PDF)','https://chateau-bauge.fr/wp-content/uploads/2024/10/dossier-enseignant-chateau-2025.pdf']]
})
