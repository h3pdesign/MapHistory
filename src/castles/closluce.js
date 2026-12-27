import {surveyed} from './survey.js'
import {facesOf,mason} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {arc,ASHLAR,BRICK,cutWall,frame,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TIMBER,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs from the garden in the north-west to the court and the
// lawn in the south-east, v from the street in the north-east to the park in the south-west. The garden lies at 0.3, the court at 2.8.
const Q=turned(0,0,147.5),{P,F,box}=Q,REDS='#d8a48c',STONE='#efe8d8',TRIM='#f3eddf',BASE='#e2d9c5',ROUGH='#cfc4ab',SLATES='#59616c',LEAD='#7f8b99',OAK='#6a5242',PAINT='#7a4a42'
const D=-9,E1=12.2,E2=13.2,FLOOR=3,YARD=2.75
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-12,-37],[1,-37],[12,-12],[52,30],[42,46],[20,22],[4,26],[-6,24],[-17,8],[-1,-3]]]
const story=(name,text)=>({item:{name,text}})

function more(k,ground){k.using({ink:REDS,kind:BRICK},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#5c6570'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD}),t=tools(k,m,o)
  long(k,m,o,t);south(k,m,o,t);east(k,m,o,t);tower(k,m,o,t);chapel(k,m,o,t);pavilion(k,m,o,t);service(k,m,o,t);gallery(k,m,o,t);grounds(k,m,o,t,ground)
})}

function tools(k,m,o){
  const {loose,block}=m,{spot,cross}=o
  const slab=(f,pts,o1,o0)=>{const a=pts.map(([u,y])=>spot(f,u,o1,y)),b=pts.map(([u,y])=>spot(f,u,o0,y));k.polygon(a);k.polygon([...b].reverse());for(let i=0;i<a.length;i++){const j=(i+1)%a.length;k.quad(a[j],a[i],b[i],b[j])}}
  /** Toothed stones beside an opening or up a corner: dir -1 grows to the left, 1 to the right. */
  const teeth=(f,u,dir,y0,y1,{w=.55,h=.36,out=.05}={})=>loose(TRIM,PLAIN,()=>{for(let y=y0,i=0;y<y1-.05;y+=h,i++){const l=i%2?w*.5:w;block(f,dir>0?u:u-l,dir>0?u+l:u,y,Math.min(y1,y+h)-.01,out)}})
  /** A window with a cross of stone between bricks. */
  const win=(f,u,y,w=1.5,h=2.6,own={})=>{for(const s of [-1,1])teeth(f,u+s*(w/2+.16),s,y-.05,y+h+.4,{w:.5});loose(TRIM,PLAIN,()=>{block(f,u-w/2-.42,u+w/2+.42,y+h+.16,y+h+.42,.06);block(f,u-w/2-.62,u+w/2+.62,y-.24,y-.03,.2)});return cross(f,u,y,w,h,{rim:.18,post:.17,panes:h>1.9?4:3,cross:h>1.9?[.6]:[],sill:false,ink:TRIM,deep:.24,...own})}
  const low=(f,u,y,w,h)=>{loose(BASE,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*(w/2+.12)-.12,u+s*(w/2+.12)+.12,y-.1,y+h,.05);block(f,u-w/2-.24,u+w/2+.24,y+h,y+h+.25,.05)});loose(PAINT,PLAIN,()=>{block(f,u-.04,u+.04,y,y+h,-.2,-.28);block(f,u-w/2,u+w/2,y+h/2-.03,y+h/2+.03,-.2,-.28)});return [[f.at(u),y,'rect',w,h,.3,'pane']]}
  /** An end wall up into its gable, cut from one sheet with its windows, with white stones along the slopes and a flower on top. */
  function gable(f,y0,y1,top,open,{thick=.6,flower=1.5}={}){
    const L=f.long,mid=L/2,along=([x,z])=>(x-f.at(0)[0])*f.d[0]+(z-f.at(0)[1])*f.d[1],place=(u,y)=>spot(f,u,0,y),inw=[-f.n[0],-f.n[1]]
    cutWall(k,[[0,y0],[L,y0],[L,y1],[mid,top],[0,y1]],open.map(([p,...r])=>[along(p),...r]),place,inw)
    const b=(u,y)=>spot(f,u,-thick,y);k.quad(b(0,y0),place(0,y0),place(0,y1),b(0,y1));k.quad(place(L,y0),b(L,y0),b(L,y1),place(L,y1))
    loose(TRIM,PLAIN,()=>{const n=11;for(const s of [-1,1]){k.beam(spot(f,mid+s*(mid+.12),-thick/2,y1+.02),spot(f,mid,-thick/2,top+.14),thick+.3,.24);for(let i=0;i<n;i++){const q=(i+.5)/n,u=mid+s*mid*(1-q),y=y1+(top-y1)*q,w=i%2?.42:.75;if(q<.95){const e=u-s*w;block(f,Math.min(u,e),Math.max(u,e),y-.42,y+.02,.05)}}block(f,mid+s*(mid-.22)-.3,mid+s*(mid-.22)+.3,y1-.45,y1+.35,.16,-thick-.1)}
      const [x,,z]=spot(f,mid,-thick/2,0);k.cone(x,z,.2,.13,top,top+flower*.45,8);k.cone(x,z,.13,.3,top+flower*.45,top+flower*.6,6);k.cone(x,z,.3,.1,top+flower*.6,top+flower*.75,6);k.cone(x,z,.16,.04,top+flower*.75,top+flower,6);const a=spot(f,mid-.38,-thick/2,top+flower*.66),c=spot(f,mid+.38,-thick/2,top+flower*.66);k.beam(a,c,.14,.16)})
    teeth(f,0,1,y0,y1-.4,{w:.75});teeth(f,L,-1,y0,y1-.4,{w:.75})
  }
  /** A dormer of painted wood under its own small roof. */
  function wood(f,u,y,{w=1.55,h=1.7,deep=2.6}={}){const g=f.part(u-w/2,u+w/2),q=g.at,c=w/2,T=y+h
    k.using({ink:PAINT,kind:PLAIN},()=>{k.solid([q(0),q(w),q(w,-deep),q(0,-deep)],y-.5,T,{openings:[[g.at(c),y+.12,'round',w*.66,h-.28,.16,'pane']]})})
    loose(PAINT,PLAIN,()=>{block(g,c-.05,c+.05,y+.1,T-.15,-.05,-.16);block(g,c-w*.33,c+w*.33,y+h*.5,y+h*.5+.09,-.05,-.16);slab(g,[[-.12,T],[w+.12,T],[c,T+.85]],.12,-.05);for(const s of [-1,1])k.beam(spot(g,c+s*(w/2+.3),.2,T-.1),spot(g,c,.2,T+1),.5,.12)})
    o.hip([q(-.12,.25),q(-.12,-deep-1),q(w+.12,-deep-1),q(w+.12,.25)],q(c,.25),q(c,-deep-1),T,T+1,{over:.1,gables:[1,1],ridge:SLATES})}
  /** A dormer of stone with a steep gable, points and a flower. */
  function goth(f,u,y,{w=2.3,h=2.7,wide=1.3,high=2.1,crest=3,deep=2.2}={}){const g=f.part(u-w/2,u+w/2),c=w/2,q=g.at,T=y+h
    k.using({ink:STONE,kind:ASHLAR},()=>{k.solid([q(0),q(w),q(w,-deep),q(0,-deep)],y-.4,T,{openings:cross(g,c,y+.25,wide,high,{rim:.12,post:.14,cross:[.6],panes:3,sill:false})});m.gable(g,T-.05,T+crest*.8,{thick:.35,cope:TRIM,copeWide:.18})})
    o.hip([q(0,-.2),q(0,-deep-1.5),q(w,-deep-1.5),q(w,-.2)],q(c,-.2),q(c,-deep-1.5),T,T+crest*.68,{over:.08,gables:[1,1],ridge:SLATES})
    loose(TRIM,PLAIN,()=>{block(g,-.1,w+.1,T-.1,T+.1,.14);for(const s of [.3,.55,.8])for(const e of [-1,1]){const [x,,z]=spot(g,c+e*c*(1-s),.02,0);k.cone(x,z,.07,.17,T+crest*.8*s+.05,T+crest*.8*s+.34,5)}for(const e of [.02,w-.02])block(g,e-.13,e+.13,y,T+.3,.14);const [x,,z]=spot(g,c,-.15,0);k.beam(spot(g,c-.34,-.15,T+crest*.8+.75),spot(g,c+.34,-.15,T+crest*.8+.75),.14,.16);k.cone(x,z,.14,.1,T+crest*.8,T+crest*.8+1.1,6)});for(const e of [.02,w-.02])o.pinnacle(...spot(g,e,.02,T+.2),1.5,.14)}
  function flue(u,v,l,w,y0,y1,{ink='#cf9a82',pots=0}={}){k.using({ink,kind:BRICK},()=>{k.solid(box(u-l/2,v-w/2,u+l/2,v+w/2),y0,y1);k.solid(box(u-l/2-.1,v-w/2-.1,u+l/2+.1,v+w/2+.1),y1-.45,y1-.05)});loose('#d9cfbd',PLAIN,()=>k.solid(box(u-l/2-.14,v-w/2-.14,u+l/2+.14,v+w/2+.14),y1-.05,y1+.12));loose('#c9764f',PLAIN,()=>{for(let i=0;i<pots;i++){const s=(i+.5)/pots-.5,[x,z]=l>w?P(u+s*l,v):P(u,v+s*w);k.cone(x,z,.17,.13,y1+.1,y1+.85,8)}})}
  const eaves=(f,y,a=0,b=f.long)=>{y-=.35;o.lines(f,[[y-.3,.16,.12],[y-.14,.16,.24]],{from:a,to:b});loose('#8f999f',PLAIN,()=>k.beam(spot(f,a,.34,y),spot(f,b,.34,y),.16,.12))}
  const base=(f,y=FLOOR)=>loose(BASE,PLAIN,()=>block(f,0,f.long,y-.12,y+.05,.09))
  return {slab,teeth,win,low,gable,wood,goth,flue,eaves,base}
}

/** The long wing between garden and court. */
function long(k,m,o,t){
  const {loose,block}=m,{spot}=o,A=0,B=9.6,g=F(A,D,A,8.2),gv=v=>v-D,c=F(B,3.4,B,-1.5),cv=v=>3.4-v
  k.using(story(['Garden front','Gartenfront'],['Pink brick with white tufa at windows and corners, above a pale base. Dormers of painted wood stand in the slate roof.','Rosa Ziegel mit weißem Tuffstein an Fenstern und Ecken, über einem hellen Sockel. Im Schieferdach stehen Gauben aus bemaltem Holz.']),()=>{
    const open=[],lo=[];for(const v of [-1.6,2.3,6.9])open.push(...t.win(g,gv(v),8.5,1.45,2.5));for(const v of [-1.6,2.3,4.7,6.9])open.push(...t.win(g,gv(v),3.75,1.35,2.6));for(const v of [1.5,5])lo.push(...t.low(g,gv(v),.9,.9,1.6))
    const front=[];front.push([c.at(cv(2.15)),2.8,'segment',1.75,2.6,.4,'door'],...t.win(c,cv(-.55),3.45,1.35,2.35),...t.win(c,cv(1.9),7.15,1.35,2.5),...t.win(c,cv(-.55),7.15,1.35,2.5))
    const s=F(B,D,A,D),so=[];for(const u of [2.4,6.8])so.push(...t.win(s,B-u,8.3,1.3,2.3),...t.win(s,B-u,4.7,1.2,1.9,{cross:[]}))
    k.using({ink:BASE,kind:PLASTER},()=>k.solid(box(A,D,B,8.3),-2,FLOOR,{openings:lo}));k.solid(box(A,D,B-.6,8.3),FLOOR,11.2,{openings:[...open,...so]});k.solid(box(A,D,B-1.2,8.3),11.19,E1)
    k.solid(box(B-1,-1.5,B,3.5),2,11.2,{openings:front})
    t.eaves(g,E1,6.1);t.base(g);t.eaves(c,11.2);t.eaves(s,E1)
    // The door of the court with its curved gable and points.
    loose(TRIM,PLAIN,()=>{const u=cv(2.15);for(const e of [-1,1]){block(c,u+e*1.08-.17,u+e*1.08+.17,2.8,5.2,.2);const p=(a,b)=>spot(c,u+e*a,.16,b);k.beam(p(1.05,5.15),p(.62,5.62),.22,.18);k.beam(p(.62,5.62),p(.22,5.85),.22,.18);k.beam(p(.22,5.85),p(0,6.4),.22,.18)}m.arch(c,u,5.02,5.02,.87,.16,.14,8);block(c,u-.3,u+.3,6.35,6.9,.1)});for(const e of [-1.08,1.08])o.pinnacle(...spot(c,cv(2.15)+e,.1,5.2),1.6,.17)
    loose(REDS,PLAIN,()=>{})
    // Roof, higher to the garden than to the court.
    k.using({ink:SLATES,kind:SLATE},()=>{const a=[-.45,11.75],r=[4.5,17],q=[B+.45,10.75],p=(u,y,v)=>{const [x,z]=P(u,v);return [x,y,z]},N=D-.2;const M=8.12,i=[.35,11.75+.8*5.25/4.95];o.up(p(a[0],a[1],N),p(a[0],a[1],M),p(r[0],r[1],M));o.up(p(a[0],a[1],N),p(r[0],r[1],M),p(r[0],r[1],N));o.up(p(i[0],i[1],M),p(i[0],i[1],12.3),p(r[0],r[1],12.3));o.up(p(i[0],i[1],M),p(r[0],r[1],12.3),p(r[0],r[1],M));o.up(p(q[0],q[1],N),p(q[0],q[1],12.3),p(r[0],r[1],12.3));o.up(p(q[0],q[1],N),p(r[0],r[1],12.3),p(r[0],r[1],N))
      k.polygon([p(q[0],q[1],-8.99),p(a[0],a[1],-8.99),p(r[0],r[1],-8.99)]);const w=[p(a[0],a[1],N),p(q[0],q[1],N),p(q[0],q[1],8.1),p(a[0],a[1],8.1)];k.polygon(w);k.polygon([...w].reverse())})
    k.solid(box(A+.6,D,B-.6,D+.5),E1-1.2,12.2);loose(LEAD,PLAIN,()=>{const [x,z]=P(4.5,D-.2),[a,b]=P(4.5,12);k.beam([x,17.05,z],[a,17.05,b],.3,.2)})
    for(const v of [-2.3,2.3,6.5])t.wood(g.part(0,g.long,-.75),gv(v),12.75);for(const v of [1.95,-.6])t.wood(c.part(0,c.long,-.75),cv(v),11.75)
    t.flue(3.4,-.1,1,1.9,14,20.6,{pots:4});t.flue(5.6,4.2,.9,.9,15,19.4)
  })
}

/** The wing towards the park, with a gable at each end. */
function south(k,m,o,t){
  const {loose}=m,A=0,B=17.9,N=8.2,S=16.4,s=F(A,S,B,S),w=F(A,N,A,S),e=F(B,S,B,N),n=F(B,N,9.6,N)
  k.using(story(['South-west wing','Südwestflügel'],['Four windows in each row look over the park. Leonardo da Vinci lived in the manor from the autumn of 1516 and died here on 2 May 1519.','Vier Fenster in jeder Reihe blicken über den Park. Leonardo da Vinci lebte ab Herbst 1516 im Herrenhaus und starb hier am 2. Mai 1519.']),()=>{
    const open=[],lo=[],US=[2.5,6.8,11.1,15.4];for(const u of US){open.push(...t.win(s,u,3.7,1.6,2.8),...t.win(s,u,8.5,1.5,2.55))}for(const u of US.slice(0,3))lo.push(...t.low(s,u,1.1,1,1.6));for(const q of [3,6.4])lo.push([w.at(q),1.2,'rect',.8,1.2,.3,'pane']);lo.push([e.at(4.4),1.4,'rect',1,1.3,.4,'dark'])
    k.using({ink:BASE,kind:PLASTER},()=>k.solid(box(A,N,B,S),-2,FLOOR,{openings:lo}));k.solid(box(A+.55,N+.01,B-.55,S-.6),FLOOR,E2);k.solid(box(A+.55,S-.61,B-.55,S),FLOOR,E2,{openings:open})
    t.gable(w,FLOOR,E2,18.2,[...t.win(w,4.1,3.75,1.3,2.6),...t.win(w,4.1,8.5,1.35,2.5),...t.win(w,4.1,13,1,1.7,{cross:[],n:1})]);t.gable(e,FLOOR,E2,18.2,[...t.win(e,4.1,3.6,1.45,2.7),...t.win(e,4.1,8.2,1.4,2.6),...t.win(e,4.1,12.7,1.05,1.8,{cross:[],n:2})])
    t.eaves(s,E2,.4,B-.4);t.eaves(n,E2,.4,n.long);for(const f of [s,w,e])t.base(f)
    o.hip(box(A+.3,N-.1,B-.3,S+.1),P(A+.3,12.3),P(B-.3,12.3),E2,18.1,{over:.35,gables:[1,1]})
    for(const u of [2.4,6.7,11.1,15.4])t.wood(s.part(0,s.long,-.55),u,13.9,{w:1.6,h:1.6});t.goth(n.part(0,n.long,-.05),B-15.1,E2-.1,{w:2.1,h:2.6,wide:1.05})
    t.flue(8.4,13.2,1.1,.8,16,20.9,{ink:'#c08070',pots:1});t.flue(12.9,15,1.6,1.1,13.5,21.4,{ink:'#c7a184',pots:2})
  })
}

/** The wing at the street, on the other side of the court. */
function east(k,m,o,t){
  const {loose,block}=m,{spot}=o,A=9.5,B=17.6,N=D,S=-1.4,s=F(A,S,B,S),e=F(B,S,B,N),n=F(B,N,A,N)
  k.using(story(['North-east wing','Nordostflügel'],['At its corner a small lantern of stone hangs over the court.','An seiner Ecke hängt eine kleine Laterne aus Stein über dem Hof.']),()=>{
    const open=[...t.win(s,4.6,8,1.45,2.6),...t.win(s,4.6,3.5,1.45,2.6)],no=[...t.win(n,2.6,8.2,1.3,2.4),...t.win(n,6,8.2,1.3,2.4),...t.win(n,4.2,4.6,1.2,1.8,{cross:[]})]
    k.using({ink:BASE,kind:PLASTER},()=>k.solid(box(A,N,B,S),-1,FLOOR));k.solid(box(A,-5,B-.55,S),FLOOR,E2,{openings:open});k.solid(box(A,N,B-.55,-4.99),FLOOR,E2,{openings:no})
    t.gable(e,FLOOR,E2,18,[...t.win(e,4.2,3.15,1.6,2.9),...t.win(e,4.2,7.9,1.55,2.7),...t.win(e,3.9,12.6,1.15,1.9,{cross:[],n:2})]);t.eaves(s,E2,2.2,s.long-.3);t.eaves(n,E2,.3,n.long)
    o.hip(box(4.2,N-.1,B-.3,S+.1),P(6.6,-5.2),P(B-.3,-5.2),E2,17.9,{over:.35,gables:[0,1]});t.goth(s.part(0,s.long,-.05),4.7,E2-.1,{w:2.2,h:2.7})
    // The lantern on the corner.
    const [x,z]=P(B+.12,S+.12);loose(TRIM,PLAIN,()=>{k.cone(x,z,.08,.5,6.15,6.9,8);k.cone(x,z,.55,.6,6.9,7.05,8);for(let i=0;i<8;i++){const a=i/8*6.2832;k.cone(x+Math.sin(a)*.44,z-Math.cos(a)*.44,.07,.07,7.05,8.1,5)}k.cone(x,z,.58,.62,8.1,8.35,8);k.cone(x,z,.55,.03,8.35,9.5,8)});loose('#59625f',GLASS,()=>k.cone(x,z,.36,.36,7.05,8.1,8))
  })
}

/** The stair tower with eight sides. */
function tower(k,m,o,t){
  const {loose,block}=m,{spot,cross}=o,[x,z]=P(10.9,5.9),r=2.75,ring=round(x,z,r,8,Q.turn+22.5),fs=facesOf(ring),to=a=>{const [p,q]=P(10.9+Math.cos(a/57.2958)*9,5.9+Math.sin(a/57.2958)*9);return fs.reduce((b,f)=>{const d=g=>{const c=g.at(g.long/2);return Math.hypot(c[0]-p,c[1]-q)};return d(f)<d(b)?f:b})}
  k.using(story(['Stair tower','Treppenturm'],['The tower with eight sides stands where the wings meet. A statue and carved arms look over the court.','Der achteckige Turm steht, wo die Flügel zusammentreffen. Eine Statue und ein gemeißeltes Wappen blicken über den Hof.']),()=>{
    const f=to(-45),g=to(0),h=to(-90),c=f.long/2,E=15.6,open=[];for(const y of [3.6,6.5])open.push(...cross(f,c,y,.85,1.5,{n:1,cross:[],rim:.13,panes:4,sill:true}));for(const y of [9.7,12.9])open.push(...cross(g,g.long/2,y,.8,1.3,{n:1,cross:[],rim:.13,panes:3,sill:false}))
    k.solid(ring,0,E,{openings:open});for(const q of fs){t.teeth(q,0,1,2.7,E-.4,{w:.42});t.teeth(q,q.long,-1,2.7,E-.4,{w:.42});o.lines(q,[[E-.35,.18,.12],[E-.17,.2,.26]])}
    loose(TRIM,PLAIN,()=>{block(f,.32,f.long-.32,8.5,10.9,.05);block(f,.45,f.long-.45,13,E-.4,.05);block(f,.25,f.long-.25,10.9,11.1,.22);block(f,.25,f.long-.25,8.4,8.6,.2);for(const s of [-1,1]){block(f,c+s*.62-.08,c+s*.62+.08,8.6,10.9,.16);k.beam(spot(f,c+s*.6,.12,13.2),spot(f,c+s*.2,.12,13.65),.14,.14);k.beam(spot(f,c+s*.2,.12,13.65),spot(f,c,.12,14.4),.14,.14)}m.arch(f,c,10,10,.45,.1,.12,8);block(f,c-.35,c+.35,9.1,9.9,.13)});loose('#d9c79c',PLAIN,()=>block(f,c-.5,c+.5,8.7,10.6,.07));{const [a,,b]=spot(f,c,.22,0);m.figure(a,11.1,b,1.8,{ink:'#f4f0e6',turn:Q.bear(45)})}
    m.cupola(x,z,[[r+.5,E],[r*.86,E+1.1],[r*.5,E+3.7],[0,21.9]],{n:8,turn:Q.turn+22.5,ink:SLATES,kind:SLATE,ribs:LEAD});k.using({ink:SLATES,kind:SLATE},()=>k.cone(x,z,r+.2,.05,E,21.2,8));m.finial(x,21.8,z,1.8)
  })
}

/** The oratory of Anne of Brittany before the tower. */
function chapel(k,m,o,t){
  const {loose,block}=m,{spot}=o,A=12.4,B=18.1,N=3.9,S=8.21,T=8.9,e=F(B,S,B,N),n=F(B,N,A,N)
  k.using(story(['Oratory of Anne of Brittany','Oratorium der Anne de Bretagne'],['Charles VIII had this chapel built for his queen, Anne of Brittany, who came here to mourn children who had died young. Over its door stands the Virgin of Light, Virgo Lucis.','Karl VIII. ließ diese Kapelle für seine Königin Anne de Bretagne bauen, die hier um früh gestorbene Kinder trauerte. Über der Tür steht die Jungfrau des Lichts, Virgo Lucis.']),()=>{
    const eo=[[e.at(2),4.7,'point',1.45,2.4,.4,'pane']],no=[[n.at(1.7),4.7,'point',.65,1.9,.35,'pane'],[n.at(3.75),3.5,'round',.95,2.2,.4,'door']]
    k.using({ink:STONE,kind:ASHLAR},()=>k.solid(box(A,N,B,S),-1,T,{openings:[...eo,...no]}))
    loose(TRIM,PLAIN,()=>{block(e,1.93,2.07,4.7,6.2,-.1,-.28);for(const s of [-.34,.34])m.arch(e.part(0,e.long,-.18),2+s,5.95,5.95,.3,.07,.05,6);m.arch(e.part(0,e.long,-.18),2,6.5,6.5,.16,.07,.05,8,0,360);block(e,1.1,2.9,4.4,4.6,.16)
      for(const f of [e,n]){block(f,-.05,f.long+.05,2.2,2.45,.16);block(f,0,f.long,3.95,4.1,.08);block(f,-.1,f.long+.1,T-.25,T-.05,.2);block(f,-.15,f.long+.15,T-.05,T+.18,.34,-.3);block(f,-.1,f.long+.1,T+1,T+1.16,.3,-.1);const l=Math.round(f.long/.95);for(let i=0;i<l;i++){const u=(i+.5)*f.long/l,q=f.long/l*.46;m.arch(f,u,T+.36,T+.62,q*.72,.09,.2,6);for(const s of [-1,1]){k.beam(spot(f,u+s*q,.1,T+.2),spot(f,u,.1,T+.62),.12,.1);k.beam(spot(f,u,.1,T+.62),spot(f,u+s*q,.1,T+1),.12,.1)}}}
      // The door under a carved gable.
      for(const s of [-1,1]){k.beam(spot(n,3.75+s*.75,.12,5.8),spot(n,3.75+s*.25,.12,6.15),.18,.16);k.beam(spot(n,3.75+s*.25,.12,6.15),spot(n,3.75,.12,6.75),.18,.16);block(n,3.75+s*.68-.09,3.75+s*.68+.09,3.5,6.1,.12)}
      const [x,z]=P(B+.1,N-.1);const pier=frame(x,z,Q.turn);k.box(pier,.95,.95,0,3.9);k.box(pier,.62,.62,3.9,T-.2);for(const y of [3.9,6.4,T-.1])k.box(pier,.95,.95,y,y+.2);for(let i=0;i<4;i++){const a=(i*90+Q.turn)/57.2958;o.pinnacle(x+Math.sin(a)*.36,6.6,z-Math.cos(a)*.36,1.7,.13)}k.box(pier,.6,.6,T+.1,T+1.3)})
    const [x,z]=P(B+.1,N-.1);o.pinnacle(x,T+1.2,z,2.6,.3);for(let i=0;i<4;i++){const a=(i*90+Q.turn)/57.2958;o.pinnacle(x+Math.sin(a)*.36,T+1.1,z-Math.cos(a)*.36,1.2,.12)}
    k.using({ink:LEAD,kind:PLAIN},()=>{const [p,q]=P(15.4,6.1);m.cupola(p,q,[[2.4,T+.2],[1.2,T+1.3],[0,T+2.1]],{n:8,turn:Q.turn+22.5,ink:SLATES,kind:SLATE})})
    loose('#c9bfa9',PLAIN,()=>{const [p,q]=P(14.35,3.8);for(let i=0;i<4;i++)k.cone(p,q,2.1-i*.38,2.1-i*.38,2,2.95+i*.18,20)})
  })
}

/** The square pavilion between garden and street. */
function pavilion(k,m,o,t){
  const A=-6,B=.02,N=-9.4,S=-2.9,s=F(A,S,B,S),w=F(A,N,A,S),n=F(B,N,A,N)
  k.using(story(['Pavilion','Pavillon'],['It joins the manor to the service wing along the street.','Er verbindet das Herrenhaus mit dem Wirtschaftsflügel an der Straße.']),()=>{
    k.solid(box(A,N,B,S),-1,12.8,{openings:[...t.win(s,3,8.4,1.25,2.4),...t.win(s,3,3.8,1.25,2.4),...t.win(n,3,8.4,1.25,2.4),...t.win(w,5.3,10.2,.9,1.6,{cross:[],n:1})]});for(const f of [s,w,n]){t.teeth(f,0,1,.5,12.4,{w:.7});t.teeth(f,f.long,-1,.5,12.4,{w:.7});t.eaves(f,12.8)}
    const [x,z]=P((A+B)/2,(N+S)/2);m.hood([...box(A-.4,N-.4,B+.4,S+.4)].reverse(),[[0,12.75],[.9,13.9],[2.2,16.6],[3.35,19.4]],{ink:SLATES,kind:SLATE,seams:0});m.finial(x,19.3,z,2.3)
  })
}

/** The low wing along the street, with round doors to the garden. */
function service(k,m,o,t){
  const {loose,block}=m,{spot}=o,A=-32.5,B=-5.9,N=-13.2,S=-3.4,T=6.6,s=F(A,S,B,S),n=F(B,N,A,N),w=F(A,N,A,S),su=u=>u-A
  k.using(story(['Service wing','Wirtschaftsflügel'],['Rubble and brick, with round doors to the rose garden and dark shutters above.','Bruchstein und Ziegel, mit runden Türen zum Rosengarten und dunklen Läden darüber.']),()=>{
    const open=[],up=[-29.6,-25.4,-21.4,-17.2,-13,-9],dark='#3b3032';for(const u of [-30,-26.2,-22.4,-18.4,-14.2]){const c=su(u);open.push([s.at(c),.4,'round',1.35,2.6,.4,'door']);t.teeth(s,c-.7,-1,.5,2.4,{w:.6});t.teeth(s,c+.7,1,.5,2.4,{w:.6});loose(TRIM,PLAIN,()=>{for(let i=0;i<7;i++){const a=(i+.5)/7*Math.PI,p=q=>spot(s,c+Math.cos(a)*q,.03,2.32+Math.sin(a)*q);if(i%2===0)k.beam(p(.72),p(1.4),.12,.34)}})}
    for(const u of up){const c=su(u);open.push([s.at(c),4.1,'rect',1,1.7,.3,'pane']);for(const e of [-1,1]){t.teeth(s,c+e*.62,e,3.95,6,{w:.42,h:.3});loose(dark,PLAIN,()=>block(s,c+e*.78-.24,c+e*.78+.24,4.1,5.8,.1,.02))}}
    const no=[];for(const u of [3,7.5,12,16.5,21])no.push([n.at(u),5.6,'rect',.95,1.3,.3,'pane']);k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(A,N,B,S),-1,T+1,{openings:[...open.map(q=>q),...no]}));o.lines(s,[[3.55,.18,.14],[T-.2,.25,.2]])
    k.using({ink:SLATES,kind:SLATE},()=>{const p=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]},V=-8.6,Y=10.4;for(const [v,y] of [[S+.45,T-.15],[N-.45,T+.75]]){o.up(p(A-.2,v,y),p(B,v,y),p(B,V,Y));o.up(p(A-.2,v,y),p(B,V,Y),p(A-.2,V,Y))}});k.using({ink:ROUGH,kind:RUBBLE},()=>{t.slab(w,[[0,T+1],[w.long,T-.1],[4.6,10.3]],0,-.4)});loose(LEAD,PLAIN,()=>{const [x,z]=P(A-.2,-8.6),[a,b]=P(B,-8.6);k.beam([x,10.45,z],[a,10.45,b],.28,.18)})
    k.solid(box(A,S-1,B,S-.4),T-.5,T);for(const u of [-28,-22.6,-17.2,-11.8])t.wood(s.part(0,s.long,-.6),su(u),T+.75,{w:1.4,h:1.25,deep:2.2});for(const u of [-30.5,-20,-8.6])t.flue(u,-7.4,.8,.8,8.5,12.2)
    // The small porch beside the pavilion.
    k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(-10.6,S-.1,-7,-.9),-1,5,{openings:[[F(-10.6,-.9,-7,-.9).at(1.8),.5,'round',1.5,2.6,.4,'door']]}));o.hip([P(-6.8,S-.2),P(-6.8,-.8),P(-10.8,-.8),P(-10.8,S-.2)],P(-8.8,S-.2),P(-8.8,-2.2),5,7.4,{over:.2})
  })
}

/** The roofed walk along the street and the old watch tower at its end. */
function gallery(k,m,o,t){
  const {loose,block}=m,{spot}=o,A=17.6,B=38.6,N=-10.2,S=-7.6,f=F(A,S,B,S),L=f.long,W=5.3
  k.using(story(['Gallery','Galerie'],['A walk of wood runs over the court from the manor to the watch tower.','Ein Gang aus Holz führt über dem Hof vom Herrenhaus zum Wachturm.']),()=>{
    const open=[[f.at(5.2),2.2,'segment',3,2.6,1.2,'dark'],[f.at(9.4),2.3,'rect',1,2.1,.3,'door'],[f.at(12.6),3,'segment',1.8,1.4,.3,'pane'],[f.at(17),2.2,'segment',1.8,2,.3,'stone'],[f.at(4),5.7,'rect',1.6,1.6,.3,'pane'],[f.at(12),5.7,'rect',1.2,1.7,.3,'pane'],[f.at(18.8),5.55,'rect',1.2,1.9,.3,'door']]
    k.solid(box(A-.1,N,B+.2,S),-1,8.7,{openings:open});loose(TRIM,PLAIN,()=>{for(const [u,y,w] of [[12.6,4.5,2.6],[17,4.3,2.6],[4,7.4,2.2],[12,7.5,1.8],[18.8,7.5,1.8]])block(f,u-w/2,u+w/2,y,y+.25,.05)})
    const p=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]},V=-5.5
    loose(OAK,WOOD,()=>{k.solid(box(A+.1,S,B,V),W-.28,W);k.beam(p(A,V,W-.2),p(B,V,W-.2),.24,.34);k.beam(p(A,V,W+1.05),p(B,V,W+1.05),.16,.14);k.beam(p(A,V,8.15),p(B,V,8.15),.2,.22);const n=8;for(let i=0;i<=n;i++){const u=A+.25+i*(B-A-.5)/n;k.beam(p(u,V,i%2?W-.3:1),p(u,V,8.15),.2,.2);if(!(i%2)){k.beam(p(u,V+.02,W-1.1),p(u+.9,V,W-.3),.14,.14);k.beam(p(u,V+.02,W-1.1),p(u-.9,V,W-.3),.14,.14)}if(i<n){const q=u+(B-A-.5)/n,h=(u+q)/2;k.beam(p(h,V,W),p(h,V,W+1.05),.12,.12);for(const [a,b] of [[u,h],[h,q]]){k.beam(p(a,V,W+.1),p(b,V,W+1),.09,.09);k.beam(p(a,V,W+1),p(b,V,W+.1),.09,.09)}}}})
    loose('#cd9c86',BRICK,()=>{const q=[p(A,V+.0,W+.05),p(B,V,W+.05),p(B,V,W+1),p(A,V,W+1)];const f2=F(A,V-.06,B,V-.06);k.quad(...[[0,W+.05],[L,W+.05],[L,W+1],[0,W+1]].map(([u,y])=>spot(f2,u,0,y)))})
    k.using({ink:'#6d7277',kind:SLATE},()=>{for(const [v,y] of [[V+.7,7.85],[N-.4,8.5]]){o.up(p(A,v,y),p(B+.2,v,y),p(B+.2,-8.9,10.4));o.up(p(A,v,y),p(B+.2,-8.9,10.4),p(A,-8.9,10.4))}});loose(OAK,WOOD,()=>{const q=[p(A,V+.7,7.8),p(B,V+.7,7.8),p(B,S,8.8),p(A,S,8.8)];k.polygon(q);k.polygon([...q].reverse())})
  })
  k.using(story(['Watch tower','Wachturm'],['A plain tower of rubble under a steep roof, at the far end of the gallery.','Ein schlichter Turm aus Bruchstein unter einem steilen Dach, am Ende der Galerie.']),()=>{
    const u0=38.6,u1=43.9,v0=-11.6,v1=-6.4,g=F(u0,v1,u1,v1),ring=box(u0,v0,u1,v1);k.using({ink:'#c9bda2',kind:RUBBLE},()=>k.solid(ring,-2,9.9,{openings:[[g.at(3.3),8,'rect',.8,1.6,.3,'pane'],[g.at(3.7),5.9,'rect',.6,.8,.3,'dark'],[g.at(3.8),.7,'rect',1.1,1.9,.3,'door'],[F(u1,v1,u1,v0).at(2.6),7.6,'rect',.7,1.4,.3,'pane']]}))
    k.using({ink:STONE,kind:ASHLAR},()=>k.solid(box(u0-.08,v0-.08,u1+.08,v1+.08),9.88,11.9));for(const f of facesOf([...ring].reverse())){loose(TRIM,PLAIN,()=>{for(const u of [1.4,2.6,3.8])block(f,u-.18,u+.18,9.6,10.05,.35);block(f,-.1,f.long+.1,11.7,11.95,.22)});loose('#2f3338',PLAIN,()=>{for(const u of [1.5,3.7])block(f,u-.2,u+.2,10.35,10.7,.1,.05);block(f,2.55,2.65,10.5,11.4,.1,.05)})}
    loose(ROUGH,RUBBLE,()=>k.solid(box(u0-.9,v1-.3,u0+.1,v1+.5),-1,4.4));const [x,z]=P((u0+u1)/2,(v0+v1)/2);m.hood([...box(u0-.4,v0-.4,u1+.4,v1+.4)].reverse(),[[0,11.9],[.8,12.9],[2.95,17.1]],{ink:'#6d7277',kind:SLATE,seams:0});m.finial(x,17,z,1.6)
  })
  k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(43.8,-11.4,62,-10.7),-6,4.4))
}

function grounds(k,m,o,t,ground){
  const {loose}=m,green='#4d6a34',G=(u,v)=>ground(...P(u,v)),U=(a,b)=>{const [x,z]=P(a,b);return [x,G(a,b),z]}
  // The paved terrace before the door, three steps above the court.
  k.using({ink:'#c4b9a4',kind:PAVING},()=>{k.solid(box(9.5,-1.5,16.3,4),0,YARD+.15);for(let i=1;i<3;i++)k.solid(box(16.2,-1.5,16.3+i*.38,3.9),0,YARD+.15-i*.17)})
  // Wooden fences around the lawn.
  const fence=pts=>loose('#6f675c',WOOD,()=>{for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/2.3)),p=j=>U(a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n);for(let j=0;j<n;j++){const [x,y,z]=p(j),[c,d,e]=p(j+1);k.beam([x,y-.2,z],[x,y+1.15,z],.15,.15);for(const [h,g] of [[1,1],[.15,.15],[.2,.95]])k.beam([x,y+h,z],[c,d+g,e],.08,.09)}}})
  fence([[30.5,14],[29.4,8.5],[29,3],[29.6,0],[32,-1.4],[40,-1.6],[43.2,.2],[46,3]]);fence([[17.9,17.3],[22,18.6],[28,20.6]]);fence([[-7.8,9.6],[-1.4,18.6]])
  // The small ticket house with six sides.
  {const [x,z]=P(26.5,-3.6),y=ground(x,z);loose('#a08a6c',WOOD,()=>k.cone(x,z,1,1,y-.3,y+2.1,6));loose('#b09a78',TIMBER,()=>k.cone(x,z,1.5,.35,y+2,y+3.7,6));loose(LEAD,PLAIN,()=>k.cone(x,z,.38,.02,y+3.65,y+4.4,6))}
  k.using(story(['Renaissance garden','Renaissancegarten'],['Roses behind low hedges, with clipped yews and slim cypresses, between the manor and the old barns.','Rosen hinter niedrigen Hecken, dazu geschnittene Eiben und schlanke Zypressen, zwischen Herrenhaus und alten Scheunen.']),()=>{
    const beds=[[[-24.6,-32.6],[-19.8,-34.4],[-19.4,-30.6],[-20.6,-29.4]],[[-16.8,-32.6],[-13.4,-29.8],[-14,-27.8],[-18.6,-29.2]],[[-25.8,-26.2],[-19.4,-24.8],[-24.6,-21.8],[-26,-23]],[[-21.4,-20.2],[-16.6,-23.4],[-11,-12.4],[-15.2,-9.6],[-19,-14]],[[-14,-22.6],[-10.2,-20.4],[-9.6,-17],[-10.4,-15]],[[-25.8,-1.6],[-18.6,-1],[-16,.6],[-15.8,2.6],[-21.6,6.8]],[[-28.5,-8.4],[-21.4,-6.4],[-15.4,-2.6],[-13.4,-3.4],[-17.4,-8.6],[-27,-11.6]]],roses=['#b23a44','#c9505a','#a83440','#d98a94']
    for(const b of beds){loose(green,LEAVES,()=>b.forEach((p,i)=>{const q=b[(i+1)%b.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),y=ground((p[0]+q[0])/2,(p[1]+q[1])/2);k.box(frame((p[0]+q[0])/2,(p[1]+q[1])/2,Math.atan2(q[0]-p[0],p[1]-q[1])*57.2958),l,.55,y-.3,y+.5)}))
      const xs=b.map(p=>p[0]),zs=b.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),n=Math.round((x1-x0)*(z1-z0)*1.1);for(let i=0;i<n;i++){const x=x0+k.roll()*(x1-x0),z=z0+k.roll()*(z1-z0),c=roses[Math.floor(k.roll()*4)],y=ground(x,z),r=.25+k.roll()*.3;if(within(b,x,z))loose(i%5<2?c:'#5c7a3c',LEAVES,()=>k.cone(x,z,r,r*.3,y-.1,y+.35+r,5))}}
    const yew=(x,z,r=.8,h=1.9)=>{const y=ground(x,z);loose('#3f5a2b',LEAVES,()=>{k.cone(x,z,r*.8,r,y-.1,y+h*.35,9);k.cone(x,z,r,r*.72,y+h*.35,y+h*.72,9);k.cone(x,z,r*.72,r*.15,y+h*.72,y+h,9)})},slim=(x,z,h)=>{const y=ground(x,z);loose('#39532c',LEAVES,()=>{k.cone(x,z,.3,.55,y,y+h*.3,7);k.cone(x,z,.55,.05,y+h*.3,y+h,7)})}
    for(const [x,z] of [[-22,-32.6],[-14.4,-31.4],[-13.6,-28],[-20,-23.4],[-16.8,-16.8],[-11.4,-11.8],[-10,-15],[-25.6,-1.2],[-17,1.6],[-21.4,6.4],[-13.8,-3.2],[-7.4,-7.4],[-3.8,-7.6]])yew(x,z,.8+k.roll()*.35,1.5+k.roll()*.9);for(const [x,z] of [[-29.8,1],[-28.2,4.6],[-26,8.8],[-24,13.2],[-22,17.4],[-20,21.6]])yew(x,z,.6,2.2)
    for(const [x,z,h] of [[-12.4,-1.4,6.4],[-17.4,-10.6,5.6],[-19.4,-24.6,5.2],[-9,-5.2,6.8]])slim(x,z,h)
  })
}

export const castle=surveyed({
  id:'closluce',name:['Château du Clos Lucé','Schloss Clos Lucé'],place:['Amboise, France','Amboise, Frankreich'],spot:[0.99204,47.41028],zero:68,survey:170,office:'fr',park:90,reach:150,woods:[90,.3],themes:[['5',['Renaissance','Renaissance']],['ó',['Leonardo da Vinci','Leonardo da Vinci']]],
  clear:clearOf([...BARE,[[-13.4,-31],[-17,8],[-22,7],[-16,-6]]]),
  look:{loose:true,wall:['#ddd3bd',6],trim:'#e8dfcb',eaves:.15,windows:{wide:1,high:1.5,every:4,story:3,sill:false},parts:[]},
  more,
  about:['The ground, trees and houses around come from the laser survey of the French mapping agency, and so do the outline of the manor and the heights of its roofs. Fronts, dormers, chimneys, the stair tower, the chapel and the watch tower are drawn by hand after photographs, to about half a metre. The gallery was not yet recognisable in the laser survey, so its height is taken from photographs. Estimated are all fronts towards the street and the depth of the service wing. Carvings and planting are simplified, and the models of Leonardo’s machines in the park and the inside are not shown.','Gelände, Bäume und Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts, ebenso der Umriss des Herrenhauses und die Höhen seiner Dächer. Fronten, Gauben, Kamine, der Treppenturm, die Kapelle und der Wachturm sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Die Galerie ist in der Laservermessung nicht zu erkennen, ihre Höhe stammt daher aus Fotografien. Geschätzt sind alle Fronten zur Straße und die Tiefe des Wirtschaftsflügels. Bildhauerarbeiten und Bepflanzung sind vereinfacht, die Modelle von Leonardos Maschinen im Park und das Innere fehlen.'],
  stages:[[2026,['Today','Heute'],['The manor with its garden, the gallery and the watch tower.','Das Herrenhaus mit Garten, Galerie und Wachturm.']]],
  mini:{view:[[8,7,4],186,22,80],foot:0},table:[8,5,34,177],home:[[8,8,7],168,12,52],cover:[[7,8.5,6],168,11,44],
  sights:[[['Court','Hof'],[8,8.5,6],162,9,34],[['Chapel and stair tower','Kapelle und Treppenturm'],[4,9,11],158,7,22],[['Park front','Parkfront'],[-5,8.5,15],222,6,25],[['Garden front','Gartenfront'],[-4,8,3],318,5,30],[['Gallery and watch tower','Galerie und Wachturm'],[22,6,19],215,9,34],[['From above','Von oben'],[2,2,2],175,46,120]],
  story:[['In 1471 King Louis XI gave the estate of Le Cloux to Étienne le Loup, a former kitchen boy whom he had ennobled. He fortified it and built the dovecote. On 2 July 1490 Charles VIII bought it and turned the fortress into a pleasant country house, with a small chapel for his queen, Anne of Brittany.','1471 gab König Ludwig XI. das Gut Le Cloux an Étienne le Loup, einen ehemaligen Küchenjungen, den er geadelt hatte. Er befestigte es und baute das Taubenhaus. Am 2. Juli 1490 kaufte es Karl VIII. und machte aus der Festung ein freundliches Landhaus, mit einer kleinen Kapelle für seine Königin Anne de Bretagne.'],
    ['In the autumn of 1516 Leonardo da Vinci, then 64, crossed the Alps with his pupils and brought the Mona Lisa with him. Francis I named him First Painter, Engineer and Architect to the King. He lived and worked here for his last three years and died in his room on 2 May 1519.','Im Herbst 1516 überquerte Leonardo da Vinci mit 64 Jahren samt seinen Schülern die Alpen und brachte die Mona Lisa mit. Franz I. ernannte ihn zum Ersten Maler, Ingenieur und Architekten des Königs. Er lebte und arbeitete hier in seinen letzten drei Jahren und starb am 2. Mai 1519 in seinem Zimmer.'],
    ['The name Clos Lucé dates from the end of the 17th century. In the Revolution the d’Amboise family saved the house from destruction. Since 1854 it has belonged to the Saint-Bris family.','Der Name Clos Lucé stammt vom Ende des 17. Jahrhunderts. In der Revolution bewahrte die Familie d’Amboise das Haus vor der Zerstörung. Seit 1854 gehört es der Familie Saint-Bris.']],
  sources:[['Blois Chambord: Château du Clos Lucé','https://www.bloischambord.com/en/discover-the-destination/the-loire-valley-castles/the-chateau-du-clos-luce/'],['Loire Valley Castles: Château du Clos Lucé, Parc Leonardo da Vinci','https://leschateauxdelaloire.org/en/chateauxparcs-jardins/chateau-du-clos-luce-parc-leonardo-da-vinci-2/']]
})
