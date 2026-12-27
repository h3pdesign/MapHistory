import {surveyed} from './survey.js'
import {drum,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,at,BRICK,frame,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TILES,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the street front to the south-east,
// v from the garden to the street. 0 is 84 m above the sea, the court lies half a metre higher.
const D=turned(0,0,140),{P,F,box,ring,bear}=D
const STONE='#cfc2a6',TRIM='#e3d9c0',SLATES='#5d6165',LEAD='#7d8487',BRICKS='#b98a76',TILE='#94705c',WALL='#c6baa0',HEDGE='#4d6635'
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-25,-17],[1,-33],[26,-3],[-3,22],[-23,-1],[-27,-2],[-32,-10]],[[-1,-67],[6,-58],[-35,-24],[-42,-33]]]
const story=(name,text)=>({item:{name,text}})
/** Faces by the side they look to; c gives the place along the face for u or v. */
const north=(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south=(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east=(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west=(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})

function more(k,ground){k.using({ink:STONE,kind:PLASTER},()=>{const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#4b525a'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD}),t={...tools(k,m,o),...extras(k,m,o)},all=[k,m,o,t]
  keep(...all);gateFront(...all);roundTower(...all);west_(...all);south_(...all);gallery(...all);farm(...all);k.using({loose:true},()=>yard(...all,ground))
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
    loose(SLATES,PLAIN,()=>{k.solid(four(f,c-e,c+e,d),y-.5,Y);const T=s(f,c,.45,Y+H),B=s(f,c,-d-.8,Y+H);for(const a of [-1,1])o.up(s(f,c+a*(e+.22),.3,Y-.35),T,B,s(f,c+a*(e+.22),-d,Y-.35));k.plate(f.frame(c,-.1),[[-e,Y],[e,Y],[0,Y+H-.1]],[],.2)})
    loose('#2f353a',PLAIN,()=>block(f,c-w/2,c+w/2,y+.1,Y-.1,.04));loose('#8d8069',WOOD,()=>{block(f,c-.05,c+.05,y+.1,Y-.1,.08);block(f,c-w/2,c+w/2,y+h*.55,y+h*.55+.08,.08);block(f,c-w/2-.12,c+w/2+.12,y-.05,y+.1,.12);for(const a of [-1,1])block(f,c+a*(w/2+.06)-.06,c+a*(w/2+.06)+.06,y,Y,.08);m.arch(f,c,Y-.1,Y-.1,w/2,.12,.1,8)});loose(LEAD,PLAIN,()=>{const [x,Z,z]=s(f,c,.4,Y+H);k.cone(x,z,.05,.02,Z-.1,Z+.6,5)})}
  /** Brackets with a wall standing out over them, between two places of a front. */
  const walk=(f,a,b,y,top,{out=.55,list=[]}={})=>{const n=Math.max(1,Math.round((b-a)/.75)),d=(b-a)/n;loose(TRIM,PLAIN,()=>{for(let i=0;i<=n;i++)for(let j=0;j<3;j++)block(f,a+i*d-.13,a+i*d+.13,y+j*.33,y+(j+1)*.33,out*(j+1)/3-.04,-.05,out*j/3)});const g=f.part(a-.13,b+.13,out);k.solid(four(g,0,g.long,out+.02),y+1,top,{openings:list.flatMap(q=>q(g))});loose(TRIM,PLAIN,()=>block(g,0,g.long,y+.95,y+1.12,.05))}
  /** Timbers under the edge of a gable roof, with a curved brace. */
  const truss=(f,c,h,y,top)=>loose('#6b5846',WOOD,()=>{const T=s(f,c,.5,top-.15);for(const a of [-1,1]){k.beam(s(f,c+a*h,.5,y),T,.2,.24);for(let i=0;i<5;i++){const q=j=>{const e=j/5;return s(f,c+a*h*(.93-.55*e),.42,y+.1+(top-y)*(.72*e**.7))};void q}k.beam(s(f,c+a*h*.55,.45,y+(top-y)*.42),s(f,c,.45,y+(top-y)*.62),.16,.2)}k.beam(s(f,c,.45,y+(top-y)*.6),T,.18)})
  return {lucarne,hood,walk,truss,four}
}

/** The old keep with its steep roof and its round stair. */
function keep(k,m,o,t){
  const {loose,block}=m,W=-22.1,E=-14.7,N=-20.3,S=-10.4
  k.using(story(['Keep','Bergfried'],['The rectangular keep is older than the rest of the castle. In the 16th century it was given larger windows and carved dormers.','Der rechteckige Bergfried ist älter als das übrige Schloss. Im 16. Jahrhundert bekam er größere Fenster und verzierte Gauben.']),()=>{
    const n=north(N,W,E),w=west(W,N,S),e=east(E,N,S),s=south(S,W,E)
    k.solid(box(W,N,E,S),-1,11.5,{openings:[...t.win(n,-18.2,8.6,1.15,1.7,{link:true,panes:3,bars:[.55]}),...t.win(n,-18.2,5.6,1.15,1.7,{link:true,panes:3,bars:[.55]}),...t.win(n,-18.4,3.1,.8,1.3,{link:true,bars:[]}),...t.win(e,-16,8.9,1.1,1.7,{link:true,panes:3,bars:[.55]}),t.hole(w,-17.2,8.2,.25,.7),...[-18.6,-13.2].map(v=>t.hole(w,v,1.5,.12,.9)),t.hole(w,-12.6,5.4,.2,.6)],out:.1})
    for(const [f,a] of [[n,0],[n,n.long],[w,0],[w,w.long]])m.quoins(f,a,0,11.2,{w:.6});k.using({ink:'#bfb296',kind:PLASTER},()=>k.solid(box(W-.06,N-.06,E+.02,S+.02),-1,1.7,{out:.1}))
    for(const f of [n,w,e,s])o.lines(f,[[11.25,.25,.2]])
    // Roof with four sloping sides and a flat skirt.
    const q=(a,y)=>a.map(p=>[...p,y]),A=[[W-.4,N-.4],[E+.4,N-.4],[E+.4,S+.4],[W-.4,S+.4]],B=[[W+.7,N+.9],[E-.7,N+.9],[E-.7,S-.9],[W+.7,S-.9]],R=[[-18.4,-17.2,18.4],[-18.4,-13,18.4]],a=q(A,11.4),b=q(B,13.1);t.slope([a[0],a[1]],[b[0],b[1]],[R[0],R[0]]);t.slope([a[3],a[2]],[b[3],b[2]],[R[1],R[1]]);t.slope([a[0],a[3]],[b[0],b[3]],R);t.slope([a[1],a[2]],[b[1],b[2]],R);t.crest(...R);for(const r of R)t.vane(...r,1.1)
    t.lucarne(n,-18.2,12,1.05,1.7);t.lucarne(e,-16,12,1.05,1.6);
    // Two tall chimneys on the outer wall.
    k.solid(box(W-.02,-17.6,W+1.3,-15.4),11,15.4);t.stack(-21.4,-16.5,1.2,1.9,15,19.4,{ink:'#d9c3ae'});t.stack(-21.3,-13.4,.9,1,11.6,18.6)
    // Round stair on the side of the court.
    t.tower(-14.9,-10.8,2.05,{y0:-1,eaves:11.4,top:16.2,list:[1.6,4.4,7.1,9.6].map((y,i)=>[i%2?150:128,y,.55,.75,1]),kind:PLASTER,foot:0});loose('#5b4a3a',WOOD,()=>{const [x,z]=P(-14.9,-10.8);for(let i=0;i<24;i++){const b=i*15/57.3;k.beam([x+Math.sin(b)*2,11.15,z-Math.cos(b)*2],[x+Math.sin(b)*2.35,11.25,z-Math.cos(b)*2.35],.12)}});void block
  })
}

/** The gate between two round towers. */
function gateFront(k,m,o,t){
  const {loose,block}=m,w=Object.assign(F(-19.9,-10.4,-21.3,8.6),{c:v=>(v+10.4)*1.0027}),e=Object.assign(F(-20,8.6,-18.6,-10.4),{c:v=>(8.6-v)*1.0027})
  k.using(story(['Gate front','Torseite'],['The entrance lies between two round towers. Above it runs a covered walk on stone brackets with openings through which the gate could be defended.','Der Eingang liegt zwischen zwei Rundtürmen. Darüber verläuft ein gedeckter Wehrgang auf Steinkonsolen, durch dessen Öffnungen das Tor verteidigt werden konnte.']),()=>{
    const wall=(a,b,O=[],I=[])=>k.solid([w.at(w.c(a)),w.at(w.c(b)),e.at(e.c(b)),e.at(e.c(a))],-1,9.6,{openings:[...O,...I]})
    wall(-10.4,-3.35,[t.hole(w,-8.2,4,.2,.8)],[...t.win(e,-8.2,8.1,.5,.8,{bars:[]})])
    wall(-1.2,8.6,[t.hole(w,4.4,3.2,.2,.8)],[[e.at(e.c(4.3)),.3,'segment',2,2.3,.6,'stone'],...[3.2,6].flatMap(y=>t.win(e,3.9,y,.65,1.2,{link:true,bars:[.5]})),...t.win(e,3.9,8.1,.6,.8,{bars:[]})])
    {const g=w.part(w.c(-3.35),w.c(-1.2));t.gate(g,1.07,1.55,3.1,-1,9.6,1.35);loose('#54483b',WOOD,()=>{const p=w.part(w.c(-3),w.c(-1.6),-1);block(p,0,.1,0,3,.05,-1.2)});k.using({ink:'#54483b',kind:WOOD,loose:true},()=>k.solid(t.four(w.part(w.c(-3.1),w.c(-2.5),-.5),0,.7,.1),.3,2.9))
      loose(TRIM,PLAIN,()=>{for(const a of [.62,1.5])block(g,a-.09,a+.09,3.6,6.2,.04)});loose('#2f2b27',PLAIN,()=>{for(const a of [.62,1.5])block(g,a-.05,a+.05,3.7,6.1,.05)})}
    loose(TRIM,PLAIN,()=>m.arch(e,e.c(4.3),.3,1.75,1.05,.22,.08,10))
    const sm=a=>g=>t.win(g,a,7.95,.5,.8,{bars:[]});t.walk(w,w.c(3),w.c(6.1),6.6,9.6,{list:[sm(1.7)]});t.walk(w,w.c(-3),w.c(-1.6),6.6,9.6,{list:[sm(.8)]});t.walk(w,w.c(-10),w.c(-7.4),6.6,9.6,{list:[sm(1.3)]})
    o.lines(e,[[9.35,.25,.22]]);t.slope([[-20.6,-10.6,9.5],[-22,8.6,9.5]],[[-19.3,-10.6,11.3],[-20.7,8.6,11.3]]);t.slope([[-18.2,-10.6,9.5],[-19.6,8.6,9.5]],[[-19.3,-10.6,11.3],[-20.7,8.6,11.3]]);t.crest([-19.3,-10.6,11.3],[-20.7,8.6,11.3])
    // The two towers.
    for(const [u,v,L] of [[-20.3,.7,[[300,7.8,.5,.8,1],[232,5.7,.5,.7,1],[268,1.6,.5,.8,1],[60,1.4,.45,.6,1]]],[-19.5,-5.2,[[270,7.8,.5,.8,1],[310,1.6,.4,.7,1],[115,4.8,.5,.75,1],[70,2.2,.45,.6,1]]]])t.tower(u,v,2.1,{y0:-1,eaves:10,top:14.6,list:L,kind:PLASTER})
    // Porch and lean-to of the court, under roofs that sweep down.
    for(const [a,b,u,wd,h,y] of [[-4.6,-.1,-17.45,2.7,3.1,5.1],[-9.8,-6.4,-17.1,2.3,2.7,4.5]]){const f=east(u,a,b),c=(a+b)/2;k.solid(box(-19.2,a,u-.5,a+.5),-1,y);k.solid(box(-19.2,b-.5,u-.5,b),-1,y);const d=f.long,A=[[-d/2,-1],[-wd/2,-1],[-wd/2,h-.75]];for(let i=1;i<10;i++){const q=Math.PI*(1-i/10);A.push([Math.cos(q)*wd/2,h-.75+Math.sin(q)*.75])}A.push([wd/2,h-.75],[wd/2,-1],[d/2,-1],[d/2,y],[-d/2,y]);k.plate(f.frame(d/2,-.25),A,[],.5);loose(TRIM,PLAIN,()=>{for(let i=0;i<10;i++){const p=j=>{const q=Math.PI*(1-j/10);return o.spot(f,d/2+Math.cos(q)*(wd/2+.1),.03,h-.75+Math.sin(q)*.87)};k.beam(p(i),p(i+1),.22,.12)}block(f,.4,d-.4,y-.95,y-.8,.08)});loose('#363e45',PLAIN,()=>block(f,f.c(c)-.28,f.c(c)+.28,y-1.4+.65,y-.1,.03));loose(TRIM,PLAIN,()=>{for(const s of [-1,1])block(f,f.c(c)+s*.36-.08,f.c(c)+s*.36+.08,y-.8,y-.05,.07);block(f,f.c(c)-.45,f.c(c)+.45,y-.15,y,.09)});t.slope([[u+.35,a+.15,y-.1],[u+.35,b-.15,y-.1]],[[u-.6,a+.35,y+.75],[u-.6,b-.35,y+.75]],[[-19,a+.6,y+2.7],[-19,b-.6,y+2.7]])}
    // Clock and the small bell on the ridge.
    loose(TRIM,PLAIN,()=>{const c=e.c(-2.3);m.arch(e,c,7.4,7.4,.42,.14,.1,14,0,360);block(e,c-.9,c+.9,8.5,8.65,.1)});loose('#4a4034',PLAIN,()=>k.polygon(Array.from({length:12},(_,i)=>o.spot(e,e.c(-2.3)+Math.cos(i*.5236)*.42,.05,7.4+Math.sin(i*.5236)*.42))))
    {const [x,z]=P(-19.9,-2.3);loose(LEAD,PLAIN,()=>{k.cone(x,z,.5,.42,11.1,11.4,10);for(let i=0;i<4;i++){const a=i*1.571+.6;k.box(frame(x+Math.sin(a)*.33,z-Math.cos(a)*.33,0),.07,.07,11.3,12.1)}k.cone(x,z,.55,.05,12.1,12.6,10)});loose('#6d5a3c',PLAIN,()=>k.cone(x,z,.27,.12,11.5,12,8));t.vane(-19.9,-2.3,12.5,1.7)}
  })
}

/** The large round tower at the street corner. */
function roundTower(k,m,o,t){
  const {loose}=m,U=-22.6,V=12.6
  k.using(story(['Round tower','Rundturm'],['The large tower at the street corner. Its top storey stands out on a ring of brackets.','Der große Turm an der Straßenecke. Sein oberstes Geschoss kragt auf einem Kranz von Konsolen vor.']),()=>{
    const [x,z]=t.tower(U,V,4.35,{y0:-1,eaves:9.8,list:[[190,2.8,.75,1.4,1],[190,6,.75,1.4,1],[262,2.8,.2,.8],[300,5,.55,.8,1],[300,2,.55,.8,1]],n:36,kind:PLASTER,foot:.25})
    loose(TRIM,PLAIN,()=>{for(let i=0;i<38;i++){const b=i*360/38;for(let j=0;j<3;j++){const f=side(x,z,4.3,b,.34);m.block(f,0,.34,8.65+j*.38,9.03+j*.38,.2*(j+1),-.1,.2*j)}}})
    t.tower(U,V,4.98,{y0:9.75,eaves:13.1,list:[168,202,262,300,335].flatMap(b=>[[b,11,.7,.95,1]]),n:36,kind:PLASTER});loose(TRIM,PLAIN,()=>{k.cone(x,z,5.03,5.03,9.75,9.92,36);k.cone(x,z,5.03,5.03,10.8,10.92,36);k.cone(x,z,5.03,5.2,12.85,13.1,36)})
    o.bell(x,z,[[5.35,12.98],[4.3,14.3],[3,16.6],[1.7,19.2],[.75,21.2]],{n:36});loose(LEAD,PLAIN,()=>{k.cone(x,z,.8,.75,21.1,21.4,10);for(let i=0;i<6;i++){const a=i*1.0472;k.box(frame(x+Math.sin(a)*.5,z-Math.cos(a)*.5,i*60),.1,.1,21.3,22.2)}k.cone(x,z,.8,.12,22.2,23.4,10)});t.vane(U,V,23.3,1.9)
    t.stack(-25.2,12,1.1,1.5,14.6,21.6);
    // Square part beside the tower with its slate gables.
    k.solid(box(-23.6,5.9,-19.3,10.5),-1,12.6,{openings:[t.hole(west(-23.6,5.9,10.5),7,3.4,.4,.8),t.hole(north(5.9,-23.6,-19.3),-21.6,11,.45,.8)]});t.walk(west(-23.6,5.9,10.5),.15,2.2,9,12.6,{list:[g=>t.win(g,1.2,10.9,.5,.8,{bars:[]})]});t.over([-24.1,5.8,-19.3,10.8],12.6,16.9,{along:'u',ends:[0,0]});for(const f of [west(-23.9,5.8,10.8),east(-19.4,5.8,10.8)])k.using({ink:SLATES,kind:SLATE},()=>k.plate(f.frame(2.5,-.1),[[-2.5,12.5],[2.5,12.5],[0,16.8]],[],.2))
    t.stack(-19.6,10.6,.9,1,13,18.2)
  })
}

/** The west wing along the street and its stair of six sides. */
function west_(k,m,o,t){
  const {loose,block}=m,N=5.9,S=15.3
  k.using(story(['West wing','Westflügel'],['The wing along the street, built in the late 15th century. Its floors are reached by a spiral stair in a turret of six sides.','Der Flügel an der Straße aus dem späten 15. Jahrhundert. Seine Geschosse erreicht man über eine Wendeltreppe in einem sechseckigen Türmchen.']),()=>{
    const n=north(N,-19.4,3),s=south(S,-12.9,13.4),s2=south(12.6,-19,-12.9),W=west(-12.9,12.5,S)
    k.solid(box(-12.9,N,3,S),-1,10,{openings:[...[3.3,6.8].flatMap(y=>[...t.win(n,-3.3,y,1.55,2.05,{link:true,panes:4}),...t.win(n,-7.2,y,.95,1.95,{link:true,panes:4,bars:[.55]}),...t.win(n,1,y,.8,1.9,{link:true,panes:4,bars:[.55]})]),t.door(n,2,.45,.9,2.1),t.hole(n,-8.7,1.2,.15,.8),...t.win(n,-9,8.3,.5,.6,{bars:[]}),
      ...t.win(s,-9.2,6.7,.8,1.4,{link:true,bars:[.5]}),...t.win(s,-1.5,6.8,.75,1.2,{bars:[]}),...t.win(s,6.4,6.8,.8,1.3,{link:true,bars:[.5]}),...t.win(s,1.2,3.2,.7,1.1,{bars:[]}),t.hole(s,-6,3.3,.2,.9),t.hole(s,3.8,2,.2,.9),t.hole(s,10.4,3.3,.25,.9)]});m.quoins(s,0,.4,9.6,{w:.6})
    k.solid(box(-19.4,N,-12.8,12.6),-1,10,{openings:[...[3.2,6.5].flatMap(y=>t.win(n,-15.6,y,1.45,1.9,{link:true,panes:4})),...t.win(n,-15.9,.9,.8,1.2,{bars:[]}),...t.win(s2,-15.6,6,.7,1.2,{bars:[]})]})
    for(const f of [n,s,s2])o.lines(f,[[9.8,.22,.25]]);k.using({ink:'#bfb296',kind:PLASTER},()=>{for(const [f,a] of [[s,0],[n,8]])k.solid(t.four(f.part(a,f.long,.05),0,f.long-a,.3),-1,1.5,{out:.1})})
    // Roofs: the lower hip of the wing and the steep one towards the tower.
    const A=[-13.2,N-.35],B=[-13.2,S+.35],r=[-8,10.7,15.7],R=[8,10.7,15.7];t.slope([[A[0],A[1],9.9],[8,A[1],9.9]],[r,R]);t.slope([[B[0],B[1],9.9],[8,B[1],9.9]],[r,R]);t.slope([[...A,9.9],[...B,9.9]],[r,r]);t.crest(r,R);t.vane(...r,.8)
    t.over([-19.4,N,-12.5,12.6],10,16.5,{ends:[0,1.6]});
    for(const [c,y,w,h] of [[-3.2,10.7,1.1,1.5]])t.hood(n,c,y,w,h);t.hood(n,-15.6,10.7,1.4,1.6);t.hood(s,-3.2,10.7,1.05,1.4)
    t.stack(-1.2,9.9,.95,1.2,14.4,17.7);t.stack(4.9,9.7,.95,1.2,13,17.2)
    // Stair turret.
    const [x,z]=P(-11.2,5.4),r6=2.25,hex=(q,y0,y1,op=[])=>k.solid(round(x,z,q,6,bear(30)),y0,y1,{openings:op}),face=b=>side(x,z,r6*Math.cos(Math.PI/6),bear(b),1.7),f=face(0),g=face(60);hex(r6,-1,12.4,[...[1.6,4,6.6,9.4].flatMap(y=>t.win(f,.85,y,.6,.8,{rim:.14,bars:[]})),[face(300).at(.85),.45,'round',.95,2,.3,'door'],...[5.4,8.2,10.6].flatMap(y=>t.win(g,.85,y,.5,.7,{rim:.12,bars:[]})),...t.win(face(300),.85,7.6,.5,.7,{rim:.12,bars:[]})])
    loose(TRIM,PLAIN,()=>{for(let i=0;i<30;i++)for(const [e,b] of [[0,0],[1.7,0]]){const h=.42,l=i%2?.62:.36;block(face(b),e?1.98-l+.0:-.28,e?1.98:-.28+l,.6+i*h*.93,.6+(i+1)*h*.93-.03,.05)}})
    const H=(q,y)=>round(x,z,q,6,bear(30)).map(([a,b])=>[a,y,b]),L=[[2.85,12.2],[2.1,13.4]];k.using({ink:SLATES,kind:SLATE},()=>{const a=H(...L[0]),b=H(...L[1]);a.forEach((p,i)=>{const j=(i+1)%6;o.up(p,a[j],b[j],b[i]);o.up(b[i],b[j],[x,17.4,z])})});loose('#5b4a3a',WOOD,()=>k.solid(round(x,z,2.75,6,bear(30)),12,12.2));loose(LEAD,PLAIN,()=>k.cone(x,z,.16,.05,16.9,17.7,7));t.vane(-11.2,5.4,17.6,.9);t.hood(face(300),.85,12.7,.7,.9,{d:1.2})
  })
}

/** The south wing between court and meadow. */
function south_(k,m,o,t){
  const {loose,block}=m,W=2.6,E=13.4,N=-12.6,S=15.35
  k.using(story(['South wing','Südflügel'],['The south wing closes the castle towards the meadow. A spinning mill worked in the castle in the 19th century, and the tall red windows look onto the grass.','Der Südflügel schließt das Schloss zur Wiese hin ab. Im 19. Jahrhundert arbeitete im Schloss eine Spinnerei, und die hohen roten Fenster blicken auf das Gras.']),()=>{
    const w=west(W,N,6),e=east(E,N,S),n=north(N,W,E),s=south(S,W,E),red=[]
    const R=(f,v,y,wd,h)=>{const u=f.c(v);loose('#8a4a3e',PLAIN,()=>{for(const a of [-1,0,1])block(f,u+a*(wd/2-.04)-.04,u+a*(wd/2-.04)+.04,y,y+h,-.2,-.28);for(let i=0;i<=3;i++)block(f,u-wd/2,u+wd/2,y+i*(h-.08)/3,y+i*(h-.08)/3+.08,-.2,-.28)});return t.win(f,v,y,wd,h,{link:true,n:1,bars:[],panes:0})};void red
    k.solid(box(W,N,E,S),-1,10,{openings:[...[-9.4,-5.2,-1].flatMap(v=>[...R(w,v,5.6,1.35,2.6),...R(w,v,1.2,v===-5.2?.8:1.35,2.3)]),t.door(w,2.7,.45,.95,2.1),...t.win(w,2.7,7.2,.5,.6,{bars:[]}),...t.win(w,2.7,4.6,.5,.6,{bars:[]}),
      ...R(e,-3.9,5.6,1.35,2.7),...R(e,-3.9,1.5,1.35,2.5),...R(e,-10.9,5.8,1.2,2.4),...R(e,-10.9,1.6,1.2,2),...t.win(e,-7.8,1.6,.75,1.9,{link:true,bars:[.55]}),t.door(e,2.8,.5,1.1,2.1),...t.win(e,2.9,7.9,.75,.85,{bars:[]}),...t.win(e,2.9,5.9,.6,.5,{bars:[]}),[e.at(e.c(2.9)),3.2,'rect',.35,2.3,.3,'dark'],...t.win(e,7,7.6,.8,1.4,{link:true,bars:[.5]}),...t.win(e,11.6,7.6,.8,1.4,{link:true,bars:[.5]}),...t.win(e,12,4.3,1.7,1.7,{link:true,panes:4}),...t.win(e,6.6,1.1,.8,1.5,{link:true,bars:[]}),...t.win(e,13,1.1,.85,1.5,{link:true,bars:[]}),t.hole(s,8,5,.35,1),t.hole(s,8,8.6,.5,.9)]})
    for(const f of [w,e])o.lines(f,[[9.8,.22,.25]]);for(const [f,a] of [[e,0],[e,e.long],[s,0],[s,s.long]])m.quoins(f,a,.6,9.7,{w:.6});k.using({ink:'#bfb296',kind:PLASTER},()=>k.solid(t.four(e.part(0,e.long,.05),0,e.long,.3),-1,1.1,{out:.1}))
    const h=(E-W)/2;for(const f of [n,s])k.plate(f.frame(h,-.25),[[-h,9.9],[h,9.9],[0,15.9]],[],.5);t.slope([[W-.4,N-.6,9.8],[W-.4,S+.6,9.8]],[[8,N-.6,16.1],[8,S+.6,16.1]]);t.slope([[E+.4,N-.6,9.8],[E+.4,S+.6,9.8]],[[8,N-.6,16.1],[8,S+.6,16.1]]);t.crest([8,N-.6,16.1],[8,S+.6,16.1]);for(const f of [n,s])t.truss(f,h,h+.35,9.8,16.1)
    for(const v of [-8.6,-1.2])t.hood(w,v,10.6,1.05,1.4);for(const v of [-9,-1.2,4.9])t.hood(e,v,10.6,1.05,1.4)
    t.stack(12.3,10.4,1.1,1.9,10,16.4);k.solid(box(12.1,9.3,E+.1,11.5),9.6,11.4);t.stack(9.2,-11.7,1.1,1,14,17.9)
  })
}

/** The gallery with its arches and the chapel at its end. */
function gallery(k,m,o,t){
  const {loose,block}=m,N=-20.3,S=-14.9,E=13.2
  k.using(story(['Gallery and chapel','Galerie und Kapelle'],['A gallery with wide, flat arches links the chapel with the stair of the keep. The carved dormers above it belong to the Renaissance.','Eine Galerie mit weiten, flachen Bögen verbindet die Kapelle mit der Treppe des Bergfrieds. Die verzierten Gauben darüber gehören zur Renaissance.']),()=>{
    const n=north(N,-14.7,E),s=south(S,-10.4,2.6),e=east(E,N,-12.6),lan=(f,c)=>[f.at(f.c(c)),2.1,'pointed',.75,2,.35,'pane']
    k.solid(box(-14.7,N,2.7,N+.8),-1,5.2,{openings:[t.hole(n,-7,1.4,.15,.8),t.hole(n,-1,1.4,.15,.8)]});k.solid(box(2.6,N,E,-12.7),-1,5.2,{openings:[lan(n,8),lan(n,11),lan(e,-17.6),lan(e,-15.4)]});loose(TRIM,PLAIN,()=>{for(const [f,c] of [[n,8],[n,11],[e,-17.6],[e,-15.4]])m.arch(f,f.c(c),2.1,3.7,.42,.16,.06,8)})
    k.using({ink:'#a9987a',kind:PLAIN},()=>k.lid(ring([[-14.7,N+.7],[2.7,N+.7],[2.7,S],[-10.4,S],[-14.7,-12.4]]),.75,[],false));k.using({ink:'#6d5943',kind:WOOD},()=>{for(let i=0;i<13;i++)k.solid(box(-10.2+i,N+.7,-10+i,S-.2),4.55,4.85)})
    // Arches: four along the court and one across the corner.
    const arcade=(f,G)=>{const d=f.long/G;for(let i=0;i<G;i++){const c=(i+.5)*d,w=d-.62,y=2.5,q=[[-d/2,y],[-w/2,y]];for(let j=1;j<12;j++){const a=Math.PI*(1-j/12);q.push([Math.cos(a)*w/2,y+Math.sin(a)*1.05])}q.push([w/2,y],[d/2,y],[d/2,5.2],[-d/2,5.2]);k.plate(f.frame(c,-.3),q,[],.6);loose(TRIM,PLAIN,()=>{for(let j=0;j<12;j++){const p=e=>{const a=Math.PI*(1-e/12);return o.spot(f,c+Math.cos(a)*(w/2+.12),.03,y+Math.sin(a)*1.17)};k.beam(p(j),p(j+1),.22,.16)}})}
      loose(TRIM,PLAIN,()=>{for(let i=0;i<=G;i++){const a=Math.min(f.long-.31,Math.max(.31,i*d));block(f,a-.31,a+.31,.3,2.55,.02,-.6);block(f,a-.4,a+.4,2.3,2.55,.12,-.68);block(f,a-.4,a+.4,.3,1.25,.1,-.66)}})}
    arcade(s,4);const g=F(-14,-12.5,-10.4,S);arcade(g,1);k.using({kind:PLASTER},()=>{const par=(f,a,b)=>k.solid(t.four(f.part(a,b,.05),0,b-a,.55),-1,1.05);par(s,.3,3.1);par(s,4.4,s.long);par(g,.2,g.long-1.5)});loose(TRIM,PLAIN,()=>{block(s,.3,3.1,1.05,1.2,.1,-.6);block(s,4.4,s.long,1.05,1.2,.1,-.6);block(g,.2,g.long-1.5,1.05,1.2,.1,-.6)})
    for(const f of [n,s,g])o.lines(f,[[5,.2,.18]])
    // Roof and dormers.
    t.slope([[-14.6,N-.35,5.1],[E-.1,N-.35,5.1]],[[-14.6,-17.3,8.5],[E+.45,-17.3,8.5]]);t.slope([[-10.6,S+.35,5.1],[E+.45,S+.35,5.1]],[[-14,-17.3,8.5],[E+.45,-17.3,8.5]]);t.slope([[2.5,-12.55,5.25],[E+.45,-12.55,5.25]],[[2.5,-17.2,8.4],[E+.45,-17.2,8.4]]);t.slope([[2.5,S,5.1],[2.5,-12.55,5.25]],[[2.5,-17.2,8.4],[2.5,-17.2,8.4]]);t.slope([[-14.4,-12.1,5.1],[-10.3,S+.4,5.1]],[[-14.4,-17.3,8.5],[-14,-17.3,8.5]]);t.crest([-14.4,-17.3,8.5],[E+.45,-17.3,8.5]);k.plate(e.frame(e.c(-17.3),-.25),[[-2.9,5.1],[2.9,5.1],[0,8.3]],[],.5);t.truss(e,e.c(-17.3),2.9,5.1,8.5);k.using({ink:'#363e45',kind:PLAIN,loose:true},()=>block(e,e.c(-17.3)-.45,e.c(-17.3)+.45,5.3,6.7,.03))
    for(const u of [-7,-1.8])t.lucarne(s,u,5.5,.95,1.25);t.lucarne(g,g.long/2,5.4,1,1.3);for(const u of [-11.6,-5.6,1.2])t.lucarne(n,u,5.5,.85,1.15)
    // Little watch turret on the corner.
    const [x,z]=P(E-.15,N+.15);loose(TRIM,PLAIN,()=>{for(let i=0;i<6;i++)k.cone(x,z,.25+i*.18,.25+(i+1)*.18,3.1+i*.36,3.46+i*.36,18)});t.tower(E-.15,N+.15,1.28,{y0:5.2,eaves:7.6,top:10.8,list:[[45,6.2,.5,.65,1],[0,6.2,.4,.6,1]],n:18,kind:PLASTER,lip:.25});loose(TRIM,PLAIN,()=>k.cone(x,z,1.36,1.36,5.15,5.4,18))
  })
}

/** The long farm building with tiled roof, and the wall with the way in. */
function farm(k,m,o,t){
  const {loose,block}=m,W=-50.4,E=-43.4,N=-39,S=9.6
  k.using(story(['Farm building','Wirtschaftsgebäude'],['A long building with a roof of brown tiles closes the forecourt opposite the gate.','Ein langer Bau mit braunem Ziegeldach schließt den Vorhof gegenüber dem Tor ab.']),()=>{
    const e=east(E,N,S),s=south(S,W,E),n=north(N,W,E),D3=[2,-6,-13.4];k.using({ink:'#cdc0a6'},()=>k.solid(box(W,N,E,S),-1,3.9,{openings:[...D3.map(v=>[e.at(e.c(v)),.3,'round',1.15,2.2,.35,'door']),[e.at(e.c(-19)),.2,'segment',2.5,3,.4,'door'],[e.at(e.c(-33.5)),.2,'segment',2,3.2,.4,'door'],...[6.6,-2,-10,-30].flatMap(v=>t.win(e,v,1.3,.7,1.1,{bars:[]})),...[-48.2,-45.8].flatMap(u=>t.win(s,u,2,.75,1.2,{bars:[]}))]}))
    for(const a of [0,s.long])m.quoins(s,a,0,3.6,{w:.6});for(const f of [s,n]){const h=(E-W)/2;k.plate(f.frame(h,-.25),[[-h,3.8],[h,3.8],[0,7.3]],[],.5)}t.tiled(()=>t.over([W,N-.2,E,S+.2],3.9,7.5,{along:'v',out:.35}))
    for(const v of D3){const f=e,c=e.c(v);k.using({ink:'#cdc0a6'},()=>{k.solid(t.four(f.part(c-1.15,c+1.15,.12),0,2.3,2.4),-1<0?3.2:0,5.5,{openings:[[f.at(c,.12),4,'round',1,1.5,.3,'door']]});k.plate(f.frame(c,0),[[-1.15,5.4],[1.15,5.4],[0,6.8]],[],.3)});k.using({ink:TILE,kind:TILES},()=>{const p=(a,b,y)=>o.spot(f,c+a,b,y);for(const a of [-1,1])o.up(p(a*1.35,.3,5.35),p(0,.3,7),p(0,-3.2,7),p(a*1.35,-1.6,5.35))})}
  })
  k.using({ink:WALL,kind:PLASTER},()=>{const f=F(-43.4,9.8,-36,10.6),g=F(-36,10.6,-26.6,12.2),d=t.four(f,0,f.long,.6);k.solid(d,-1,3.9);t.gate(g.part(0,4.6),2.5,2.5,3.3,-.5,4.4,.6);t.gate(g.part(4.6,g.long),1.1,1,2.4,-.5,4.4,.6);loose('#5f4c39',WOOD,()=>{block(g,1.25,3.75,.4,2.2,-.25,-.35);block(g,5.2,6.2,.4,2.1,-.25,-.35)});for(const h of [f,g])loose('#a5987c',PLAIN,()=>block(h,0,h.long,h===f?3.9:4.4,h===f?4.05:4.58,.08,-.68))
    const w=F(13.4,15,37,12.8);k.solid(t.four(w,0,w.long,.5),-1,2.9)});void ASHLAR;void at;void RUBBLE;void PAVING
}

function yard(k,m,o,t,ground){
  const {loose}=m,y=(x,z)=>ground(x,z)+.12,q=l=>l.map(p=>P(...p))
  loose('#cbb793',PLAIN,()=>{k.lid(ring([[-18.4,-9],[-14,-9.6],[-9.6,-14.4],[2.2,-14.4],[2.2,5.4],[-18.6,5.4]]),y);k.lid(ring([[-42.8,-2],[-22.4,-9],[-22.4,-1.5],[-26,8],[-28,11],[-42.8,9]]),y);k.lid(ring([[-42.8,-20],[-23.4,-26],[-22.4,-8.8],[-42.8,-1.8]]),y)})
  // Beds of the garden east of the castle, edged with low hedges.
  loose('#6f8f4a',LEAVES,()=>{for(const [a,b,c,d] of [[-40,-38,-30,-29],[-27.6,-38,-17.6,-29]])k.lid(q([[a,b],[c,b],[c,d],[a,d]]),(x,z)=>ground(x,z)+.2)})
  loose(HEDGE,LEAVES,()=>{for(let i=0;i<9;i++){const u=-14+i*3,v=-22.6,[x,z]=P(u,v);k.cone(x,z,.8+k.roll()*.5,.4,ground(x,z),ground(x,z)+.8+k.roll()*.9,7)}});loose('#a8697a',LEAVES,()=>{for(let i=0;i<8;i++){const [x,z]=P(-12.5+i*3,-23.4);k.cone(x,z,.4,.2,ground(x,z),ground(x,z)+.7,6)}})
}

export const castle=surveyed({
  id:'fougeresbievre',name:['Château de Fougères-sur-Bièvre','Schloss Fougères-sur-Bièvre'],place:['Fougères-sur-Bièvre, France','Fougères-sur-Bièvre, Frankreich'],spot:[1.34376,47.44765],zero:84,survey:150,office:'fr',woods:[130,.2],park:70,reach:130,themes:[['4',['Late Middle Ages','Spätmittelalter']],['5',['Renaissance','Renaissance']]],
  clear:clearOf([...BARE,[[-34,-28],[-23,-16],[-24,-8],[-38,-25]]]),
  look:{loose:true,wall:['#d8ccb2',6],trim:'#e3d9c0',windows:{wide:.9,high:1.4,every:9,story:3},parts:[]},
  more,
  about:['The ground, trees and the houses of the village come from the laser survey of the French mapping agency, and so do the outline of the castle and the heights of the two long wings and the gallery. The fronts, windows and dormers are drawn by hand after photographs, to about half a metre. The laser caught the steep roofs of the round towers and the keep only in part; their points are measured in photographs. Estimated are the windows of the street front and the outer gate wall. The rooms are not shown.','Gelände, Bäume und die Häuser des Dorfs stammen aus der Laservermessung des französischen Kartenamts, ebenso der Umriss des Schlosses und die Höhen der beiden langen Flügel und der Galerie. Die Fronten, Fenster und Gauben sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Die steilen Dächer der Rundtürme und des Bergfrieds hat der Laser nur teilweise erfasst; ihre Spitzen sind in Fotografien gemessen. Geschätzt sind die Fenster der Straßenfront und die äußere Tormauer. Die Räume fehlen.'],
  stages:[[2026,['Today','Heute'],['The castle, restored and open to visitors.','Das Schloss, restauriert und für Besucher geöffnet.']]],
  mini:{view:[[0,6,0],300,24,85],foot:-1},home:[[-2,7,-4],292,14,66],cover:[[-2,7,-4],290,13,62],
  sights:[[['Gate front','Torseite'],[-9,6,-16],345,7,33],[['Court','Hof'],[-9,6,-11],115,9,17],[['Gallery','Galerie'],[8.9,4,-12.7],232,9,17],[['Keep','Bergfried'],[-1,9,-24],10,8,42],[['South wing','Südflügel'],[7.6,5,10.6],158,3,27],[['Round tower','Rundturm'],[-24,9,-9],270,8,40],[['From above','Von oben'],[-2,0,-4],300,55,110]],
  story:[['A castle stood here in the 11th century. In the Hundred Years’ War the English destroyed it except for the keep.','Schon im 11. Jahrhundert stand hier eine Burg. Im Hundertjährigen Krieg zerstörten die Engländer sie bis auf den Bergfried.'],
    ['In 1470 Pierre de Refuge, treasurer of King Louis XI, was allowed to rebuild it as a small fortress. He built the front with the gate and the west wing; his son-in-law finished the south side. Water then surrounded the castle.','1470 durfte Pierre de Refuge, Schatzmeister König Ludwigs XI., sie als kleine Festung wieder aufbauen. Er errichtete die Torseite und den Westflügel, sein Schwiegersohn vollendete die Südseite. Damals umgab Wasser das Schloss.'],
    ['Around 1520 Jean de Villebresme added the gallery and Renaissance ornament. In the 19th century the little river Bièvre drove a spinning mill in the castle. The state bought it in 1932, and it can be visited.','Um 1520 fügte Jean de Villebresme die Galerie und Schmuck der Renaissance hinzu. Im 19. Jahrhundert trieb das Flüsschen Bièvre im Schloss eine Spinnerei an. 1932 kaufte es der Staat, heute kann man es besichtigen.']],
  sources:[['Ministry of Culture, Mérimée: Château de Fougères-sur-Bièvre (French)','https://pop.culture.gouv.fr/notice/merimee/PA00098444'],['Blois Chambord: Fougères-sur-Bièvre castle','https://www.bloischambord.com/en/discover-the-destination/the-loire-valley-castles/fougeres-sur-bievre-castle/']]
})
