import {surveyed} from './survey.js'
import {drum,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,at,BRICK,frame,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TILES,WATER,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs from the back of the castle to the gate and the
// farm court in the south-south-east, v from the dwelling to the west. 0 is the farm court, 64 m above the sea.
const D=turned(0,0,160),{P,F,box,ring,bear}=D
const STONE='#ddd6c5',TRIM='#eee8d9',SLATES='#5a626a',LEAD='#7d8487',BRICKS='#d6cebc',TILE='#8b6a5b',RED='#a87d69',WALL='#d3cab6',HEDGE='#476331'
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[6,-29],[22,12],[-4,24],[-20,26],[-22,18],[-11,10],[-21,-19]],[[57,10],[66,36],[59,38],[76,74],[57,81],[26,89],[23,80],[53,69],[46,49],[40,51],[29,20]],[[17,78],[21,91],[-11,103],[-22,74],[-29,56],[-28,44],[-17,40],[-1,84]]]
const story=(name,text)=>({item:{name,text}})
/** Faces by the side they look to; c gives the place along the face for u or v. */
const north=(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south=(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east=(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west=(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})

function more(k,ground){k.using({ink:STONE,kind:PLASTER},()=>{const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#4b525a'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD}),t={...tools(k,m,o),...extras(k,m,o)},all=[k,m,o,t]
  gateTower(...all);dwelling(...all);towers(...all);stables(...all);barns(...all);moat(...all);k.using({loose:true},()=>yard(...all,ground))
})}

function tools(k,m,o){
  const {loose,block}=m,p=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]}
  /** A window with its frame, c its middle in the plan. */
  const win=(f,c,y,w,h,{n=w>1.05?2:1,bars=h>1.7?[.6]:[],kind='rect',panes=0,rim=.14,hood,sill=true,link=false}={})=>{const u=f.c?f.c(c):c;if(link)loose(TRIM,PLAIN,()=>{const e=.42,q=Math.max(1,Math.round(h/e)),d=h/q;for(let i=0;i<q;i++)for(const s of [-1,1]){const a=u+s*(w/2+.02),b=u+s*(w/2+(i%2?.6:.32));block(f,Math.min(a,b),Math.max(a,b),y+i*d+.01,y+(i+1)*d-.01,.035)}});return o.cross(f,u,y,w,h,{n:kind==='rect'?n:1,cross:kind==='rect'?bars:[],kind,rim:kind==='rect'?rim:0,panes,post:.12,deep:.3,sill,hood,ink:TRIM})}
  const hole=(f,c,y,w=.4,h=.7,back='dark')=>[f.at(f.c?f.c(c):c),y,'rect',w,h,.35,back]
  const door=(f,c,y,w,h,kind='segment')=>{const u=f.c?f.c(c):c;loose(TRIM,PLAIN,()=>m.arch(f,u,y,y+h-w/2,w/2+.03,.18,.07,8));return [f.at(u),y,kind,w,h,.35,'door']}
  /** A chimney of brick with a rim. */
  const stack=(u,v,l,w,y0,y1,{ink=BRICKS,kind=BRICK,ribs=0}={})=>{const [x,z]=P(u,v),g=frame(x,z,D.turn);k.using({ink,kind},()=>k.box(g,l,w,y0,y1-.25));loose(ink,PLAIN,()=>{k.box(g,l+.2,w+.2,y1-.9,y1-.75);k.box(g,l+.26,w+.26,y1-.25,y1);if(ribs)for(const [L,W] of [[l,w]])for(let i=0;i<ribs;i++)for(const s of [-1,1]){const [a,b]=at(g,(i+.5)*L/ribs-L/2,s*W/2);k.box(frame(a,b,D.turn),.14,.14,y0+.5,y1-.9)}});loose('#33302c',PLAIN,()=>k.box(g,l-.3,w-.3,y1-.05,y1+.03))}
  /** Roof sides: lines [u, v, y] pairs from the eaves to the ridge. */
  let skin={ink:SLATES,kind:SLATE},cap=LEAD
  /** Roofs drawn meanwhile are of tiles. */
  const tiled=draw=>{const a=skin,b=cap;skin={ink:TILE,kind:TILES};cap=TILE;draw();skin=a;cap=b}
  const slope=(...rows)=>k.using(skin,()=>{for(let i=0;i<rows.length-1;i++){const [a,b]=rows[i],[c,d]=rows[i+1],q=[p(...a),p(...b)];Math.hypot(c[0]-d[0],c[1]-d[1])<.01?o.up(...q,p(...c)):o.up(...q,p(...d),p(...c))}})
  const crest=(a,b)=>loose(cap,PLAIN,()=>k.beam(p(...a),p(...b),.26,.18))
  /** A roof over a box of the plan, its ridge along u or v; ends: [first, last] metres of hip, 0 for a gable. */
  const over=([u0,v0,u1,v1],y,top,{along='u',ends=[0,0],mid,out=.3,low=y}={})=>{
    const U=along==='u',a=U?u0:v0,b=U?u1:v1,c=U?v0:u0,d=U?v1:u1,h=mid??(c+d)/2,q=(s,t,e)=>U?[s,t,e]:[t,s,e],A=ends[0]?a-out:a,B=ends[1]?b+out:b,C=c-out,E=d+out,r=[q(a+ends[0],h,top),q(b-ends[1],h,top)],e1=y-out*.8,e2=low-out*.8
    slope([q(A,C,e1),q(B,C,e1)],r);slope([q(A,E,e2),q(B,E,e2)],r);if(ends[0])slope([q(A,C,e1),q(A,E,e2)],[r[0],r[0]]);if(ends[1])slope([q(B,C,e1),q(B,E,e2)],[r[1],r[1]]);crest(...r)
  }
  /** A pointed iron on a roof. */
  const vane=(u,v,y,h=1.6)=>{const [x,z]=P(u,v);loose('#33383c',PLAIN,()=>{k.cone(x,z,.06,.03,y,y+h,5);k.cone(x,z,.02,.15,y+h*.25,y+h*.35,6);k.cone(x,z,.15,.02,y+h*.35,y+h*.45,6);k.beam([x-.25,y+h*.7,z],[x+.25,y+h*.7,z],.05)})}
  /** A round tower: list [bearing in the plan, foot, w, h, lights or 0]. */
  const tower=(u,v,r,{y0,eaves,top,list=[],n=28,ink=STONE,kind=RUBBLE,lip=.35,flare=.16,foot=0}={})=>{
    const [x,z]=P(u,v),flat=new Map();for(const [b,,w] of list)flat.set(b,Math.max(flat.get(b)||0,w+.5))
    k.using({ink,kind},()=>k.solid(drum(x,z,r,[...flat].map(([b,w])=>[bear(b),w]),n),y0,eaves,{out:foot,openings:list.flatMap(([b,y,w,h,l])=>{const f=side(x,z,r,bear(b),flat.get(b));return l?win(f,f.long/2,y,w,h,{n:l,rim:.1}):[hole(f,f.long/2,y,w,h)]})}))
    if(top){loose(TRIM,PLAIN,()=>k.cone(x,z,r+.05,r+.2,eaves-.25,eaves,n));const h=top-eaves;o.bell(x,z,[[r+lip,eaves-.12],[r*.84,eaves+h*flare],[.06,top]],{n});loose(LEAD,PLAIN,()=>k.cone(x,z,.16,.05,top-.6,top+.35,7));vane(u,v,top+.2,1.3)}
    return [x,z]
  }
  /** A tall window with a pointed arch and stone tracery. */
  const lancet=(f,c,y,w,h,{posts=1}={})=>{const u=f.c?f.c(c):c,s=y+h-w*.87;loose(TRIM,PLAIN,()=>{for(const e of [-1,1]){block(f,u+e*(w/2+.09)-.09,u+e*(w/2+.09)+.09,y,s,.07);for(let i=0;i<5;i++){const q=j=>{const a=j/5*Math.PI/3;return o.spot(f,u+e*(Math.cos(a)*w-w/2)*1.06,.05,s+Math.sin(a)*w*1.03)};k.beam(q(i),q(i+1),.18,.14)}}for(let i=1;i<=posts;i++){const a=u-w/2+w*i/(posts+1);block(f,a-.05,a+.05,y,s+.2,-.12,-.3)}m.arch(f,u,s+w*.35,s+w*.35,w*.16,.07,-.12,7,0,360);for(let i=0;i<=posts;i++)m.arch(f,u-w/2+w*(i+.5)/(posts+1),s,s,w/(posts+1)/2-.05,.07,-.12,6);block(f,u-w/2-.25,u+w/2+.25,y-.22,y,.14)});return [f.at(u),y,'pointed',w,h,.35,'pane']}
  /** A wall with an open arch, c the middle of the arch in the plan. */
  const gate=(f,c,w,h,y0,y1,deep)=>{const u=(f.c?f.c(c):c)-f.long/2,l=f.long/2,q=[[-l,y0],[u-w/2,y0],[u-w/2,y0+h-w/2]];for(let i=1;i<10;i++){const a=Math.PI*(1-i/10);q.push([u+Math.cos(a)*w/2,y0+h-w/2+Math.sin(a)*w/2])}q.push([u+w/2,y0+h-w/2],[u+w/2,y0],[l,y0],[l,y1],[-l,y1]);k.plate(f.frame(l,-deep/2),q,[],deep);loose(TRIM,PLAIN,()=>m.arch(f,u+l,y0,y0+h-w/2,w/2+.02,.28,.09,10))}
  return {p,win,hole,door,stack,slope,crest,over,vane,tower,lancet,tiled,gate}
}
function extras(k,m,o){
  const {loose,block}=m,s=(f,a,c,y)=>o.spot(f,a,c,y),four=(f,a,b,d)=>[f.at(a),f.at(b),f.at(b,-d),f.at(a,-d)]
  /** Stone dormer with a pointed gable, leaves and small spires. */
  const lucarne=(f,c,y,w,h,{d=2.2,kind=1}={})=>{c=f.c?f.c(c):c;const e=w/2+.3,Y=y+h+.35,H=w*1.25
    k.using({ink:TRIM,kind:PLAIN,loose:true},()=>{k.solid(four(f,c-e,c+e,d),y-.5,Y);k.plate(f.frame(c,-.2),[[-e-.1,Y],[e+.1,Y],[0,Y+H]],[],.4)})
    loose('#363e45',PLAIN,()=>block(f,c-w/2,c+w/2,y,y+h,.03));loose(TRIM,PLAIN,()=>{block(f,c-e-.12,c+e+.12,y-.25,y,.14);block(f,c-e-.12,c+e+.12,Y-.12,Y+.08,.16);for(const a of [-1,1])block(f,c+a*(w/2+.15)-.13,c+a*(w/2+.15)+.13,y,Y,.1);if(kind>1)block(f,c-.05,c+.05,y,y+h,.07);if(h>1.2)block(f,c-w/2,c+w/2,y+h*.58,y+h*.58+.09,.07)
      m.arch(f,c,Y+H*.3,Y+H*.3,.2,.1,.05,8,0,360);for(const a of [-1,1]){k.beam(s(f,c+a*(e+.12),.03,Y),s(f,c,.03,Y+H+.1),.16,.12);for(let i=1;i<4;i++){const q=s(f,c+a*(e+.12)*(1-i/4),.03,Y+H*i/4);k.cone(q[0],q[2],.08,.17,q[1],q[1]+.25,5)}}})
    for(const a of [-1,1])o.pinnacle(...s(f,c+a*(e+.05),.02,Y-.1),1.5,.13);o.pinnacle(...s(f,c,.02,Y+H-.1),1.1,.15)
    k.using({ink:SLATES,kind:SLATE},()=>{for(const a of [-1,1])o.up(s(f,c+a*(e+.12),-.3,Y),s(f,c,-.3,Y+H-.1),s(f,c,-d-.9,Y+H-.1),s(f,c+a*(e+.12),-d,Y))})}
  /** Dormer clad in slate, its steep hood standing out over an arched opening. */
  const hood=(f,c,y,w,h,{d=2.4}={})=>{c=f.c?f.c(c):c;const e=w/2+.18,Y=y+h,H=w*1.05
    loose(SLATES,PLAIN,()=>{k.solid(four(f,c-e,c+e,d),y-.5,Y);const T=s(f,c,.45,Y+H),B=s(f,c,-d-.8,Y+H);for(const a of [-1,1])o.up(s(f,c+a*(e+.3),.3,Y-.35),T,B,s(f,c+a*(e+.3),-d,Y-.35));k.plate(f.frame(c,-.1),[[-e,Y],[e,Y],[0,Y+H-.1]],[],.2)})
    loose('#2f353a',PLAIN,()=>block(f,c-w/2,c+w/2,y+.1,Y-.1,.04));loose('#8d8069',WOOD,()=>{block(f,c-.05,c+.05,y+.1,Y-.1,.08);block(f,c-w/2,c+w/2,y+h*.55,y+h*.55+.08,.08);block(f,c-w/2-.12,c+w/2+.12,y-.05,y+.1,.12);for(const a of [-1,1])block(f,c+a*(w/2+.06)-.06,c+a*(w/2+.06)+.06,y,Y,.08);m.arch(f,c,Y-.1,Y-.1,w/2,.12,.1,8)});loose(LEAD,PLAIN,()=>{const [x,Z,z]=s(f,c,.4,Y+H);k.cone(x,z,.05,.02,Z-.1,Z+.6,5)})}
  /** Brackets with a wall standing out over them, between two places of a front. */
  const walk=(f,a,b,y,top,{out=.55,list=[]}={})=>{const n=Math.max(1,Math.round((b-a)/.75)),d=(b-a)/n;loose(TRIM,PLAIN,()=>{for(let i=0;i<=n;i++)for(let j=0;j<3;j++)block(f,a+i*d-.13,a+i*d+.13,y+j*.33,y+(j+1)*.33,out*(j+1)/3-.04,-.05,out*j/3)});const g=f.part(a-.13,b+.13,out);k.solid(four(g,0,g.long,out+.02),y+1,top,{openings:list.flatMap(q=>q(g))});loose(TRIM,PLAIN,()=>block(g,0,g.long,y+.95,y+1.12,.05))}
  /** Timbers under the edge of a gable roof, with a curved brace. */
  const truss=(f,c,h,y,top)=>loose('#6b5846',WOOD,()=>{const T=s(f,c,.5,top-.15);for(const a of [-1,1]){k.beam(s(f,c+a*h,.5,y),T,.2,.24);for(let i=0;i<5;i++){const q=j=>{const e=j/5;return s(f,c+a*h*(.93-.55*e),.42,y+.1+(top-y)*(.72*e**.7))};void q}k.beam(s(f,c+a*h*.55,.45,y+(top-y)*.42),s(f,c,.45,y+(top-y)*.62),.16,.2)}k.beam(s(f,c,.45,y+(top-y)*.6),T,.18)})
  return {lucarne,hood,walk,truss,four}
}


/** The tall gate tower with the slots of its drawbridge. */
function gateTower(k,m,o,t){
  const {loose,block}=m,W=9.3,E=18.4,N=2.4,S=11.9,V=7.8
  k.using(story(['Gate tower','Torturm'],['The way into the castle leads over the moat and through the tall gate tower. The long slots held the beams of the drawbridge, and above the brackets defenders could stand under the roof.','Der Weg ins Schloss führt über den Graben und durch den hohen Torturm. In den langen Schlitzen lagen die Balken der Zugbrücke, und über den Konsolen konnten Verteidiger unter dem Dach stehen.']),()=>{
    const e=east(E,N,S),n=north(N,W,E),s=south(S,W,E),w=west(W,N,S),slot=v=>[e.at(e.c(v)),4,'rect',.26,3.6,.45,'dark'],small=(f,c,y,wd=.6,h=.8)=>t.win(f,c,y,wd,h,{bars:[]})
    // Passage below, solid tower above.
    k.solid(box(W,N,E,6.3),-3,3.9,{out:.25});k.solid(box(W,9.3,E,S),-3,3.9,{out:.25,openings:[[e.at(e.c(10.3)),.9,'rect',.75,1.9,.4,'door'],t.hole(s,14,1.4,.3,.6)]});for(const f of [e,w]){const a=f.c(V);t.gate(f.part(Math.min(f.c(6.3),f.c(9.3)),Math.max(f.c(6.3),f.c(9.3))),1.5,2.3,2.9,.6,4,1);void a}k.solid(box(W+.5,6.2,E-.5,9.4),-3,.75);k.using({ink:'#8d8069',kind:WOOD},()=>k.solid(box(W+1,6.2,E-1,9.4),3.6,3.9));loose('#54483b',WOOD,()=>k.solid(box(W+.4,6.5,W+.55,7.8),.75,3.2))
    k.solid(box(W,N,E,S),3.85,17,{openings:[...[10.3,9.1,6.5].map(slot),...t.win(e,V,6.4,.85,2.4,{link:true,bars:[.5],panes:3}),...t.win(e,V,11.1,.8,2,{link:true,bars:[.5],panes:3}),...small(e,4.6,11.7,.55,.85),...small(w,5,5.6,.7,1.2),...t.win(w,5.4,8.8,.85,1.7,{link:true,bars:[.5]}),...t.win(w,5.4,12,.8,1.4,{bars:[]}),...small(n,12,13,.5,.7),...small(s,15.6,11.2,.55,1.1)]})
    loose('#5b4a3a',WOOD,()=>{for(const v of [10.3,9.1,6.5]){const c=e.c(v),a=o.spot(e,c,-.3,3.5),b=o.spot(e,c,1.5,3.35);k.beam(a,b,.24)}});loose('#33383c',PLAIN,()=>{for(const v of [10.3,9.1,6.5])k.beam(o.spot(e,e.c(v),1.4,3.3),o.spot(e,e.c(v),1.4,.9),.04)});for(const [f,a] of [[e,0],[e,e.long],[n,0],[s,0]])m.quoins(f,a,.5,13,{w:.6})
    // Walk on brackets round the tower, open under the eaves.
    for(const f of [e,n,s,w]){const l=f.long,c=Math.round(l/1),d=l/c,q=f.part(-.65,l+.65,.65);loose(TRIM,PLAIN,()=>{for(let i=0;i<=c;i++)for(let j=0;j<3;j++)block(f,i*d-.17,i*d+.17,13.3+j*.42,13.72+j*.42,.22*(j+1),-.1,.2*j);for(let i=0;i<c;i++)m.arch(q,.65+(i+.5)*d,14.4,14.4,d/2-.16,.16,.03,6)});k.solid([q.at(0),q.at(q.long),q.at(q.long,-.45),q.at(0,-.45)],14.7,15.9);o.lines(q,[[14.6,.18,.08],[15.8,.12,.06]]);const g=5,h=q.long/g;for(let i=0;i<=g;i++){const a=Math.max(0,i*h-.65),b=Math.min(q.long,i*h+.65);k.solid([q.at(a),q.at(b),q.at(b,-.45),q.at(a,-.45)],15.85,17)}k.solid([q.at(0),q.at(q.long),q.at(q.long,-.45),q.at(0,-.45)],16.8,17.1)}
    loose('#3b352f',PLAIN,()=>k.solid(box(W-.2,N-.2,E+.2,S+.2),15.8,17))
    const q=(l,y)=>l.map(p=>[...p,y]),A=q([[W-1,N-1],[E+1,N-1],[E+1,S+1],[W-1,S+1]],17),B=q([[W+.7,N+.7],[E-.7,N+.7],[E-.7,S-.7],[W+.7,S-.7]],19),R=[[13.9,6.3,25.6],[13.9,8.2,25.6]];t.slope([A[0],A[1]],[B[0],B[1]],[R[0],R[0]]);t.slope([A[3],A[2]],[B[3],B[2]],[R[1],R[1]]);t.slope([A[0],A[3]],[B[0],B[3]],R);t.slope([A[1],A[2]],[B[1],B[2]],R);t.crest(...R);for(const r of R)t.vane(...r,1.4);k.using({ink:'#55493c',kind:WOOD},()=>k.lid(ring([[W-1,N-1],[E+1,N-1],[E+1,S+1],[W-1,S+1]]),16.98,[],true))
    t.stack(12.3,4.4,1.5,.9,19,26.4,{kind:ASHLAR})
    // Stair turret of eight sides that rises over the roof.
    const [x,z]=P(10.4,12.3),r8=2,T8=(D.turn-90+22.5+720)%360,g=b=>side(x,z,r8*Math.cos(Math.PI/8),bear(b),1.5),h=([a,b],y)=>[a,y,b],b8=(r,y0,y1,q={})=>k.solid(round(x,z,r,8,T8),y0,y1,q);b8(r8,-3,23,{openings:[...[2,5.4,9,12.4,15.6,19.8].flatMap(y=>t.win(g(225),.75,y,.42,.85,{rim:.1,bars:[]})),...[3.8,10.6,18].flatMap(y=>t.win(g(180),.75,y,.42,.8,{rim:.1,bars:[]}))]});loose(TRIM,PLAIN,()=>{b8(r8+.12,14.6,14.85);b8(r8+.2,22.7,23)});k.using({ink:SLATES,kind:SLATE},()=>{const A=round(x,z,r8+.45,8,T8),B=round(x,z,r8*.76,8,T8);A.forEach((p,i)=>{const j=(i+1)%8;o.up(h(p,22.9),h(A[j],22.9),h(B[j],24),h(B[i],24));o.up(h(B[i],24),h(B[j],24),[x,27.6,z])})});t.vane(10.4,12.3,27.5,1.8)
  })
}

/** The dwelling with its gables, dormers and stair turret. */
function dwelling(k,m,o,t){
  const {loose,block}=m,W=-19.6,E=13,N=-11,S=-1.6,C=-6.3
  const ridge=(a,b)=>loose('#c79a84',PLAIN,()=>k.beam(t.p(...a),t.p(...b),.3,.22)),rake=(f,h,y,top)=>loose(TRIM,PLAIN,()=>{for(const a of [-1,1])k.beam(o.spot(f,h+a*(h+.1),-.2,y),o.spot(f,h,-.2,top+.15),.6,.24)})
  k.using(story(['Dwelling','Wohnbau'],['The dwelling of white limestone between the towers. Carved dormers and a stair turret look onto the inner court.','Der Wohnbau aus weißem Kalkstein zwischen den Türmen. Verzierte Gauben und ein Treppentürmchen blicken auf den inneren Hof.']),()=>{
    const s=south(S,W,E),n=north(N,W,E),e=east(E,N,S),w=west(W,N,S),big=(f,c,y,h=2.1)=>t.win(f,c,y,1.45,h,{link:true,panes:4}),one=(f,c,y,wd=.7,h=1,q={})=>t.win(f,c,y,wd,h,{link:true,bars:[],...q})
    k.solid(box(W,N,E,S),-3,10.8,{out:.2,openings:[...[-7.6,-1.6].flatMap(u=>[...big(s,u,1.8),...big(s,u,6.2)]),...one(s,8,6,.8,1.6,{bars:[.5]}),...one(s,8,2,.8,1.3),...[-12.5,-6.3,-.7,6.5].flatMap(u=>[...big(n,u,2),...big(n,u,6.4)]),...big(e,-7.6,7.4,2.7),...big(e,-7.4,2.1,2.4),...one(w,-8,4.6,.85,1.6,{bars:[.5]}),...one(w,-3.6,2,.6,.8),...one(w,-4.4,7.2,.8,1.4,{bars:[.5]})]});for(const f of [s,n])o.lines(f,[[5.3,.16,.1],[10.5,.3,.28]]);for(const [f,a] of [[e,e.long]])m.quoins(f,a,.5,10.5,{w:.6})
    for(const f of [e,w]){const h=f.long/2;k.plate(f.frame(h,-.3),[[-h,10.7],[h,10.7],[0,19.6]],[],.6);rake(f,h,10.7,19.7);loose('#363e45',PLAIN,()=>{const c=f===e?f.c(-4.4):h;block(f,c-.3,c+.3,f===e?12.4:13.4,f===e?13.3:14.3,.03);block(f,h-.1,h+.1,16.6,17.2,.03)});loose(TRIM,PLAIN,()=>{const c=f===e?f.c(-4.4):h,y=f===e?12.4:13.4;for(const a of [-1,1])block(f,c+a*.38-.08,c+a*.38+.08,y-.1,y+1,.07)})}
    t.over([W+.4,N,E-.4,S],10.8,19.3,{mid:C});ridge([W,C,19.4],[E,C,19.4]);t.stack(12.2,C,1,1.7,18,21.4,{kind:ASHLAR});t.stack(-9.6,C,1.7,1,18,22,{kind:ASHLAR});t.stack(3.8,C,1.5,1,18,21.2,{kind:ASHLAR})
    for(const u of [-7.6,-1.6])t.lucarne(s,u,11.2,1.35,2.3,{d:2.6,kind:2});for(const u of [-12.5,-6.3,-.7,6.5])t.lucarne(n,u,11.2,1.3,2.1,{d:2.6,kind:2})
    // Stair turret of eight sides with the carved door.
    const [x,z]=P(4.4,-.6),r=2,T8=(D.turn-90+22.5+720)%360,g=b=>side(x,z,r*Math.cos(Math.PI/8),bear(b),1.5),h=([a,b],y)=>[a,y,b],b8=(q,y0,y1,p={})=>k.solid(round(x,z,q,8,T8),y0,y1,p);b8(r,-1,14.2,{openings:[[g(180).at(.75),1,'segment',.95,2.2,.35,'door'],...[4.6,7.6,11.4].flatMap(y=>t.win(g(180),.75,y,.6,1,{rim:.12,bars:[]})),...[3.4,6.2,9.4,12.2].flatMap(y=>t.win(g(225),.75,y,.5,.85,{rim:.12,bars:[]}))]});loose(TRIM,PLAIN,()=>{for(const [y,q] of [[5.3,.12],[10.5,.12],[13.9,.22]])b8(r+q,y,y+.3);const f=g(180),p=(a,y)=>o.spot(f,.75+a,.08,y);for(const a of [-1,1]){k.beam(p(a*.75,2.8),p(a*.3,3.6),.14);k.beam(p(a*.3,3.6),p(0,4.4),.14)}});o.pinnacle(...o.spot(g(180),.75,.08,4.2),.7,.12)
    k.using({ink:SLATES,kind:SLATE},()=>{const A=round(x,z,r+.45,8,T8),B=round(x,z,r*.74,8,T8);A.forEach((p,i)=>{const j=(i+1)%8;o.up(h(p,14.05),h(A[j],14.05),h(B[j],15.3),h(B[i],15.3));o.up(h(B[i],15.3),h(B[j],15.3),[x,20.4,z])})});t.vane(4.4,-.6,20.3,1.4)
    // Lower link to the gate tower.
    const l=east(12.4,S-.2,2.6),i=west(8,S,3);k.solid(box(8,S-.3,12.4,2.6),-3,10.2,{out:.2,openings:[...one(l,.2,7,.75,1.9,{bars:[.5]}),...one(l,.2,2,.8,1.1),...one(i,1.6,6.4,.7,1.4,{bars:[.5]})]});t.over([8,S-.5,12.4,2.5],10.2,15.2,{along:'v',out:.3});ridge([10.2,-3.4,15.3],[10.2,2.4,15.3]);{const f=east(12.4,-1,2),c=f.c(.4);k.using({ink:TRIM,kind:PLAIN,loose:true},()=>{k.solid(t.four(f.part(c-.42,c+.42,-.5),0,.84,1.2),10.6,12.3);k.plate(f.frame(c,-.6),[[-.5,12.2],[.5,12.2],[0,13.1]],[],.2)});loose('#363e45',PLAIN,()=>block(f,c-.22,c+.22,11.2,12.2,-.47))}
  })
  k.using(story(['North-west pavilion','Nordwestpavillon'],['A square pavilion with a steep roof guards the back of the castle. A carved dormer sits over stone brackets on its outer wall.','Ein viereckiger Pavillon mit steilem Dach sichert die Rückseite des Schlosses. An seiner Außenwand sitzt eine verzierte Gaube über Steinkonsolen.']),()=>{
    const A=[-22.4,3.4,-17.4,10.6],n=west(A[0],A[1],A[3]),s=south(A[3],A[0],A[2]),G=[-19.4,-2,-12.6,8],gs=south(G[3],G[0],G[2]),ge=east(G[2],S,G[3]),one=(f,c,y,wd=.55,h=.8)=>t.win(f,c,y,wd,h,{bars:[]})
    k.solid(box(...A),-3,13.4,{out:.25,openings:[...one(s,-20,11.6),...t.win(n,4.6,3.4,.6,1.2,{bars:[]}),t.hole(s,-21,5.6,.25,.7)]});o.lines(s,[[13.1,.28,.24]]);o.lines(n,[[13.1,.28,.24]]);for(const [f,a] of [[s,0],[s,s.long],[n,0],[n,n.long]])m.quoins(f,a,.5,13,{w:.6})
    const c=[-19.9,7],Q=(e,y)=>[[A[0]-e,A[1]-e,y],[A[2]+e,A[1]-e,y],[A[2]+e,A[3]+e,y],[A[0]-e,A[3]+e,y]],a=Q(.4,13.3),b=Q(-.7,15),T=[[c[0],c[1]-.7,20.8],[c[0],c[1]+.7,20.8]];t.slope([a[0],a[1]],[b[0],b[1]],[T[0],T[0]]);t.slope([a[3],a[2]],[b[3],b[2]],[T[1],T[1]]);t.slope([a[0],a[3]],[b[0],b[3]],T);t.slope([a[1],a[2]],[b[1],b[2]],T);t.vane(c[0],c[1],20.7,1.8)
    {const q=n.part(0,n.long,.5);t.lucarne(q,q.long/2,11.8,.85,2,{d:1.8})};loose(TRIM,PLAIN,()=>{const q=n.c(7);for(let i=0;i<4;i++)for(let j=0;j<3;j++)block(n,q-.75+i*.42,q-.5+i*.42,9.4+j*.35,9.75+j*.35,.16*(j+1));block(n,q-.85,q+.9,10.45,11.6,.42)})
    // Gabled wing beside it.
    k.solid(box(...G),-3,10.6,{out:.2,openings:[...one(gs,-14.4,8.4),t.hole(gs,-15.6,4.4,.25,.7),...t.win(ge,2.6,2,1.2,1.9,{link:true,panes:3}),...t.win(ge,2.6,6.2,1.2,1.9,{link:true,panes:3})]});const h=gs.long/2;k.plate(gs.frame(h,-.3),[[-h,10.5],[h,10.5],[0,17.8]],[],.6);rake(gs,h,10.5,17.9);loose(TRIM,PLAIN,()=>{for(let i=1;i<7;i++)for(const a of [-1,1]){const p=o.spot(gs,h+a*(h+.1)*(1-i/7),-.15,10.6+7.3*i/7);k.cone(p[0],p[2],.14,.32,p[1],p[1]+.45,6)}});t.over([G[0],-5.6,G[2],7.6],10.6,17.5,{along:'v'});ridge([-16,-5,17.6],[-16,7.4,17.6]);t.stack(-16,7.2,1.7,.95,16.4,21.6,{kind:ASHLAR});t.stack(-18.6,-1.2,1,1,10,18.6,{kind:ASHLAR})
  })
}

/** Three round towers and the wall between two of them. */
function towers(k,m,o,t){
  const {loose}=m
  k.using(story(['Round towers','Rundtürme'],['Round towers with pointed roofs of slate stand at the corners. Under the eaves are small openings for defence.','An den Ecken stehen Rundtürme mit spitzen Schieferdächern. Unter der Traufe liegen kleine Öffnungen zur Verteidigung.']),()=>{
    const holes=(y,l)=>l.map(b=>[b,y,.4,.45]);t.tower(14,-12,3.5,{y0:-3,eaves:13.6,top:20.8,list:[[95,8.2,.75,1.9,1],[60,2.4,.6,1],[35,8,.7,1.5,1],...holes(12.7,[125,5,330])],n:40,kind:PLASTER,foot:.35,lip:.45});t.tower(-19.8,-10.6,3.3,{y0:-3,eaves:12,top:19.4,list:[[285,4.6,.75,1.5,1],[250,1.4,.6,.9],[330,7,.7,1.4,1],...holes(11.1,[305,265,20])],n:40,kind:PLASTER,foot:.35,lip:.45});t.tower(14.6,22.6,3,{y0:-3,eaves:9.6,top:16.8,list:[[92,5.2,.7,1.1,1],[92,1.3,.75,1],[215,5,.7,1.4,1],...holes(8.8,[60,130,180])],n:36,kind:PLASTER,foot:.9,lip:.45})
    const f=east(14.2,11,20.6);k.solid(t.four(f,0,f.long,.8),-3,5.2,{out:.15,openings:t.win(f,17.6,2.2,1.5,1.7,{link:true})});loose('#bdb4a0',PLAIN,()=>m.block(f,0,f.long,5.2,5.4,.08,-.88))
  })
}

/** The great stables and the open hall beside them. */
function stables(k,m,o,t){
  const {loose,block}=m
  k.using(story(['Stables','Stallungen'],['The great stables were rebuilt by François de Beauvau from 1510 and finished by Gabriel de Beauvau about 1550. The writer Rabelais mentions the castle.','François de Beauvau baute die großen Stallungen ab 1510 neu, Gabriel de Beauvau vollendete sie um 1550. Der Schriftsteller Rabelais erwähnt das Schloss.']),()=>{
    const A=[52.4,-40.6,89.8,-29.3],s=south(A[3],A[0],A[2]),n=north(A[1],A[0],A[2]),e=east(A[2],A[1],A[3]),w=west(A[0],A[1],A[3]),arch=(f,c,wd,h)=>[f.at(f.c(c)),.2,'round',wd,h,.5,'door'];k.solid(box(...A),-1,7.3,{openings:[arch(s,63.4,2.6,3.6),arch(s,76,2.6,3.6),...[67,69.2,71.4].map(u=>arch(s,u,1,2.2)),arch(s,82.6,1,2.2),arch(e,-32,2.2,3.3)]});loose(TRIM,PLAIN,()=>{for(const [u,wd,h] of [[63.4,2.6,3.6],[76,2.6,3.6],[67,1,2.2],[69.2,1,2.2],[71.4,1,2.2],[82.6,1,2.2]])m.arch(s,s.c(u),.2,.2+h-wd/2,wd/2+.03,.24,.08,10)})
    for(const f of [e,w]){const h=f.long/2;k.plate(f.frame(h,-.3),[[-h,7.2],[h,7.2],[0,13.2]],[],.6)}t.tiled(()=>t.over([A[0]+.4,A[1],A[2]-.4,A[3]],7.3,13.2,{mid:-35,out:.45}));for(const u of [62,70,77])k.solid(box(u-.7,-42.4,u+.7,-40.4),-1,5.4,{out:.3});void n
    t.tower(90.4,-41,3,{y0:-1,eaves:9.8,top:16.4,list:[[95,2.6,.6,.8,1],[95,5.6,.7,.8,1],[95,8,.8,.8,1]],n:32,kind:PLASTER,foot:.3,lip:.5})
    // Open hall round a small yard, its roofs falling inwards.
    const Q=(l)=>t.slope(...l);k.solid(box(30,-40.6,52.6,-40),-1,8.4);k.solid(box(30,-40,30.6,-22.4),-1,8.4);k.solid(box(52,-30,52.6,-22.4),-1,8.8);const f=south(-22.4,30,61);const h=[[30,33.8,6.6],[33.8,37.8,4.6],[42.6,47,4.2],[47,52.6,5.6],[52.6,57,4.6],[57,61,3]];for(const [a,b,y] of h)k.solid(box(a,-23,b,-22.4),-1,y);loose(TRIM,PLAIN,()=>block(f,7.8,12.6,3.4,3.7,.05,-.6))
    const a=TILE;void a;k.using({ink:RED,kind:TILES},()=>{const y1=8.4,y0=4.2,p=t.p,L=(...q)=>o.up(...q.map(r=>p(...r)));L([30.6,-40,y1],[52,-40,y1],[45,-32,y0],[38.4,-32,y0]);L([30.6,-40,y1],[30.6,-22.8,y1],[38.4,-22.8,y0],[38.4,-32,y0]);L([52,-40,y1],[52,-22.8,y1],[45,-22.8,y0],[45,-32,y0]);L([52.6,-28.6,6],[52.6,-22.8,6],[60.6,-22.8,2.8])});loose('#6b5846',WOOD,()=>{for(const [u,v] of [[38.6,-32],[38.6,-27.6],[38.6,-23.4],[44.8,-32],[44.8,-27.6],[44.8,-23.4],[41.7,-32]]){const [x,z]=P(u,v);k.box(frame(x,z,D.turn),.26,.26,-.2,4.1)}k.beam(t.p(38.6,-32,4),t.p(38.6,-23,4),.24);k.beam(t.p(44.8,-32,4),t.p(44.8,-23,4),.24);k.beam(t.p(38.6,-32,4),t.p(44.8,-32,4),.24)})
    k.using({ink:'#a9adb0',kind:PLAIN},()=>o.up(t.p(31,-50,3.4),t.p(55.4,-50,3.4),t.p(55.4,-43.4,4.6),t.p(31,-43.4,4.6)))
  })
}

/** The barns that close the farm court, and the outer gate. */
function barns(k,m,o,t){
  const {loose,block}=m
  k.using(story(['Barns and outer gate','Scheunen und äußeres Tor'],['Long buildings close the farm court towards the south and west. The great barn has bands of stone between smooth plaster.','Lange Gebäude schließen den Wirtschaftshof nach Süden und Westen ab. Die große Scheune hat Bänder aus Stein zwischen glattem Putz.']),()=>{
    const win=(f,c,y)=>[f.at(f.c(c)),y,'round',.8,1.4,.4,'dark'],A=[80.7,12,91.3,44.2],e=east(A[2],A[1],A[3]),n=north(A[1],A[0],A[2]),w=west(A[0],A[1],34.2),B=[63.5,34.2,86,44.2],b=north(B[1],B[0],A[0]),bs=south(B[3],B[0],A[2])
    k.using({ink:'#d9c9b6'},()=>{k.solid(box(...A),-1,8.8,{openings:[...[16,22.4,29,35.6,41].map(v=>win(e,v,6.2)),win(n,86,6.2),...[17,24,31].map(v=>win(w,v,6.2)),[w.at(w.c(20)),.2,'round',2.2,3.2,.4,'door']]});k.solid(box(...B),-1,8.6,{openings:[...[66,71,76.4].map(u=>win(b,u,6)),[b.at(b.c(69)),.2,'round',2,3,.4,'door'],...[67,74].map(u=>win(bs,u,6))]})});for(const f of [e,n,w,b,bs]){o.lines(f,[[1.8,.35,.05],[3.8,.35,.05],[5.6,.35,.05],[8.4,.32,.26]]);m.quoins(f,0,0,8.4,{w:.8});m.quoins(f,f.long,0,8.4,{w:.8})}
    t.tiled(()=>{t.over(A,8.8,13.4,{along:'v',mid:86.2,ends:[4.4,5],out:.4});t.over([B[0],B[1],86,B[3]],8.6,13.2,{mid:39.2,ends:[0,0],out:.4})});k.plate(west(B[0],B[1],B[3]).frame(5,-.3),[[-5,8.5],[5,8.5],[0,13]],[],.6);{const [x,z]=P(82.2,34.8);loose(TRIM,PLAIN,()=>k.solid(round(x,z,1.35,4,D.turn+45),8,12.4));o.bell(x,z,[[1.75,12.3],[1,13.4],[.05,15.6]],{n:8})}
    // Long low range under slate, west of the court.
    const C=[33,31.6,63.5,40],c=north(C[1],C[0],C[2]);k.solid(box(...C),-1,4.4,{openings:[...[38,48,58].map(u=>[c.at(c.c(u)),.1,'segment',1.8,2.6,.4,'door']),...[34.8,43,53].flatMap(u=>t.win(c,u,1.2,1,1.3,{bars:[]}))]});t.over(C,4.4,8.2,{mid:36.2,out:.35});for(const f of [west(C[0],C[1],C[3]),east(C[2],C[1],C[3])])k.plate(f.frame(f.long/2,-.25),[[-f.long/2,4.3],[f.long/2,4.3],[0,8]],[],.5);k.solid(box(42.4,39,48.4,45.4),-1,4.2);k.plate(south(45.4,42.4,48.4).frame(3,-.25),[[-3,4.1],[3,4.1],[0,7.4]],[],.5);t.over([42.4,37,48.4,45],4.2,7.4,{along:'v'});t.stack(45.4,45,1,.7,7,9.6,{kind:ASHLAR})
    // South range: lean-to of tiles against the wall, end house of slate, gate.
    k.solid(box(89.2,-29,89.9,-2.8),-1,6.4);k.solid(box(84.2,-28.6,84.8,-3),-1,4.6);t.tiled(()=>t.slope([[83.9,-29,4.5],[83.9,-3,4.5]],[[89.3,-29,6.3],[89.3,-3,6.3]]));const G=[84.6,-3.2,90.4,5.6],gn=west(G[0],G[1],G[3]);k.solid(box(...G),-1,5.4,{openings:[...[-1.4,3.6].flatMap(v=>[...t.win(gn,v,.9,.9,1.4,{bars:[]}),...t.win(gn,v,3.4,.9,1.3,{bars:[]})]),[gn.at(gn.c(1.2)),.1,'segment',1.1,2.2,.35,'door']]});for(const f of [north(G[1],G[0],G[2]),south(G[3],G[0],G[2])])k.plate(f.frame(2.9,-.2),[[-2.9,5.3],[2.9,5.3],[0,8]],[],.4);t.over([G[0],G[1]-.1,G[2],G[3]+.1],5.4,8.2,{along:'v'})
    const q=east(85.7,5.5,12.1);t.gate(q.part(0,1.9),.95,1,2.4,-.5,4.8,.7);t.gate(q.part(1.9,q.long),2.4,3,3.8,-.5,5.2,.7);loose('#7a5a44',WOOD,()=>block(q,2.8,5.8,.1,2.7,-.3,-.42));loose('#bdb4a0',PLAIN,()=>block(q,0,q.long,5.15,5.4,.1,-.8))
  })
}

/** Moat walls and the bridge. */
function moat(k,m,o,t){
  const {loose,block}=m,L=[[21,-15],[25.6,-10.6],[28.5,-7.6],[28.2,6.4]],M=[[28,9.8],[27.2,29.6],[24.6,31],[24.6,38.4],[-32.4,38.8],[-31.4,-10]]
  k.using({ink:WALL,kind:PLASTER},()=>{for(const l of [L,M])for(let i=0;i<l.length-1;i++){const f=F(...l[i],...l[i+1]);k.solid(t.four(f,0,f.long,.6),-3.2,.75);loose('#c6bda8',PLAIN,()=>block(f,-.2,f.long+.1,.75,.92,.08,-.68))}
    k.solid(box(21.6,6.6,28.4,9.6),-3.2,.95);for(const v of [6.6,9.3])k.solid(box(21.6,v,28.2,v+.3),.9,1.6);loose('#6b5846',WOOD,()=>{k.solid(box(18.3,6.7,21.8,9.3),.72,.95);for(let i=0;i<8;i++)k.solid(box(18.4+i*.42,6.7,18.75+i*.42,9.3),.95,1)});
    for(const f of [south(23.5,-9,11.8),south(26,-22.2,-8.9),west(-22.2,10.4,26),east(-8.9,23.2,26)])k.solid(t.four(f,0,f.long,.5),-3.2,1.2)
  })
}

function yard(k,m,o,t,ground){
  const {loose}=m,g=(u,v)=>{const [x,z]=P(u,v);return ground(x,z)},y=(x,z)=>ground(x,z)+.21
  /** A floor in small squares that follows the ground. */
  const floor=(u0,v0,u1,v1,h)=>{const n=Math.ceil((u1-u0)/3.2),q=Math.ceil((v1-v0)/3.2),U=i=>u0+(u1-u0)*i/n,V=i=>v0+(v1-v0)*i/q;for(let i=0;i<n;i++)for(let j=0;j<q;j++)k.lid(ring([[U(i),V(j)],[U(i+1),V(j)],[U(i+1),V(j+1)],[U(i),V(j+1)]]),h)}
  loose('#d8cbb2',PLAIN,()=>{floor(29,-20,83.8,-14,y);floor(61,-29,83.8,-20,y);floor(29,-14,83.8,7,y);floor(29,7,80.6,31.4,y);floor(63.5,31.4,80.6,34,y);floor(-12.4,-1.6,8,3,y);floor(-12.4,3,9.2,12,y)});loose('#c3b9a6',PAVING,()=>floor(29,7,85,11.6,(x,z)=>ground(x,z)+.32))
  // The two great vegetable beds with their round corners and woven edges.
  loose('#94806a',LEAVES,()=>{floor(53,-11,66,5.8,(x,z)=>ground(x,z)+.3);floor(66,-5,69.8,5.8,(x,z)=>ground(x,z)+.3);floor(52.4,13,64,23.4,(x,z)=>ground(x,z)+.3);floor(64,13,68.4,18.4,(x,z)=>ground(x,z)+.3)});const inks=['#5f7d45','#8d6354','#76894f','#a08a55','#567049','#7c6176','#6c8548'],bed=(u0,u1,v0,v1,flat)=>{const inside=(u,v)=>{const a=(u-u0)/(u1-u0),b=flat>0?(v1-v)/(v1-v0):(v-v0)/(v1-v0);return a<.45||b<.35||((a-.45)/.55)**2+((b-.35)/.65)**2<1};loose('#8c6f55',PLAIN,()=>{const l=[];for(let i=0;i<=8;i++){const q=i/8*Math.PI/2,a=.45+.55*Math.cos(q),b=.35+.65*Math.sin(q);l.push([u0+(u1-u0)*a,flat>0?v1-(v1-v0)*b:v0+(v1-v0)*b])}const c=flat>0?[[u0,v0],[u0,v1],[u1,v1]]:[[u0,v1],[u0,v0],[u1,v0]],all=[...l,...c];for(let i=0;i<all.length;i++){const a=all[i],b=all[(i+1)%all.length];k.beam(t.p(a[0],a[1],g(...a)+.35),t.p(b[0],b[1],g(...b)+.35),.16,.6)}})
    loose(inks[0],LEAVES,()=>{});for(let u=u0+.9,i=0;u<u1;u+=1.55,i++)for(let v=v0+.8;v<v1;v+=1.25)if(inside(u,v)&&inside(u+.5,v)&&(i%4!==3)){const h=.55+k.roll()*.5,[x,z]=P(u,v);loose(inks[(i*3+Math.floor(k.roll()*2.4))%7],LEAVES,()=>k.cone(x,z,.6,.18,ground(x,z)+.05,ground(x,z)+h*.85,6))}}
  bed(52.4,71.6,-11.8,6.2,1);bed(51.8,70.2,12.6,24.6,-1)
  // Fountain, clipped plants along the walls and the double hedge west of the moat.
  {const [x,z]=P(47.6,.4),h=ground(x,z);loose(TRIM,PLAIN,()=>{k.cone(x,z,1.9,1.9,h-.1,h+.55,12);k.cone(x,z,.3,.25,h+.5,h+1.5,8);k.cone(x,z,.3,.9,h+1.5,h+1.75,12)});loose('#5f7a80',WATER,()=>k.cone(x,z,1.6,1.6,h+.5,h+.58,12))}
  loose(HEDGE,LEAVES,()=>{const bar=(a,b,w,h)=>{const n=6;for(let i=0;i<n;i++){const q=j=>[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n],c=q(i),d=q(i+1);k.beam(t.p(...c,g(...c)+h/2),t.p(...d,g(...d)+h/2),w,h)}};bar([29.2,-6],[29.2,6],1,.9);bar([29,11],[28.4,28],1,.9);bar([-24,42],[23,41.6],1.6,1.8);bar([-24,46.8],[23,46.2],1.6,1.8);for(const u of [36.6,42.4,48,53.4,60.4]){const [x,z]=P(u,-19),h=ground(x,z);k.cone(x,z,.1,.1,h,h+1.6,5);k.cone(x,z,.5,1,h+1.4,h+2.1,8);k.cone(x,z,1,.3,h+2.1,h+3,8)}for(let i=0;i<9;i++){const [x,z]=P(35.5+i*3,29.6),h=ground(x,z);k.cone(x,z,1,.5,h,h+1.1+k.roll(),7)}})
  void BRICK;void RUBBLE;void at
}

export const castle=surveyed({
  id:'rivau',name:['Château du Rivau','Schloss Le Rivau'],place:['Lémeré, France','Lémeré, Frankreich'],spot:[.32325,47.10382],zero:64,survey:150,office:'fr',woods:[170,.25],park:80,reach:150,themes:[['4',['Late Middle Ages','Spätmittelalter']],['5',['Renaissance','Renaissance']]],
  clear:clearOf([...BARE,[[31,20],[56,71],[1,91],[-18,38]]]),
  look:{loose:true,wall:['#e0d9c8',6],trim:'#eee8d9',windows:{wide:.9,high:1.4,every:12,story:3},parts:[]},
  more,
  about:['The ground, the trees and the moat come from the laser survey of the French mapping agency, and so do the outlines of the castle and the farm buildings and the heights of the gate tower and the barns. The laser caught the dark slate roofs of the dwelling and the round towers only in part, so their heights are measured in photographs. The fronts are drawn by hand after photographs, to about half a metre. Estimated are the east side of the dwelling behind the trees and the outer sides of the barns. The rooms are not shown, and of the gardens only the beds in the farm court and the hedges by the moat.','Gelände, Bäume und Graben stammen aus der Laservermessung des französischen Kartenamts, ebenso die Umrisse von Schloss und Wirtschaftsgebäuden und die Höhen des Torturms und der Scheunen. Die dunklen Schieferdächer des Wohnbaus und der Rundtürme hat der Laser nur teilweise erfasst, ihre Höhen sind deshalb in Fotografien gemessen. Die Fronten sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Geschätzt sind die Ostseite des Wohnbaus hinter den Bäumen und die Außenseiten der Scheunen. Die Räume fehlen, und von den Gärten sind nur die Beete im Wirtschaftshof und die Hecken am Graben gezeigt.'],
  stages:[[2026,['Today','Heute'],['The restored castle with its gardens.','Das restaurierte Schloss mit seinen Gärten.']]],
  mini:{view:[[-2,7,4],200,24,115],foot:-3},home:[[0,8,8],186,10,82],cover:[[0,8,8],186,9,76],
  sights:[[['Gate tower','Torturm'],[0,8,19],172,6,38],[['Court side','Hofseite'],[-3,8,-1],262,7,38],[['Stables','Stallungen'],[52,4,56],265,16,38],[['Beds in the farm court','Beete im Wirtschaftshof'],[19,1,59],215,28,42],[['North-west pavilion','Nordwestpavillon'],[-11,8,-16],320,7,34],[['Barns and outer gate','Scheunen und äußeres Tor'],[21,4,86],170,12,42],[['From above','Von oben'],[10,0,26],200,48,150]],
  story:[['Pierre de Beauvau received the older castle by marriage. In 1442 King Charles VII allowed him to fortify it with moat, drawbridge and towers.','Pierre de Beauvau kam durch Heirat zu der älteren Burg. 1442 erlaubte ihm König Karl VII., sie mit Graben, Zugbrücke und Türmen zu befestigen.'],
    ['Le Rivau was known for its horses: Joan of Arc is said to have fetched mounts here in 1429. The great stables were rebuilt from 1510.','Le Rivau war für seine Pferde bekannt: Jeanne d’Arc soll hier 1429 Reittiere geholt haben. Die großen Stallungen wurden ab 1510 neu gebaut.'],
    ['Patricia and Éric Laigneau have restored the castle since 1992 and planted gardens with hundreds of kinds of roses. It is open to visitors.','Patricia und Éric Laigneau restaurieren das Schloss seit 1992 und legten Gärten mit Hunderten von Rosensorten an. Es ist für Besucher geöffnet.']],
  sources:[['Château du Rivau: History','https://chateaudurivau.com/en/castle-and-gardens/castle/loire-valley-history.php'],['Touraine Loire Valley: Château du Rivau','https://www.tourainevaldeloire.com/en/activities/all-visits/a-day-at-the-castle/chateau-du-rivau/']]
})
