import {surveyed} from './survey.js'
import {drum,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,at,BRICK,CLOTH,frame,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TILES,WATER,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the street front to the east-north-east,
// v from there to the street. 0 is the court, 121 m above the sea.
const D=turned(2,20,79),{P,F,box,ring,bear}=D
/** The east wing and the church stand square to the map. */
const M=turned(0,0,90)
const STONE='#cbbfa6',TRIM='#eae1cd',SLATES='#666a6d',LEAD='#7d8487',BRICKS='#c7a292',TILE='#b08a74',WALL='#cabd a3'.replace(' ',''),HEDGE='#4d6635'
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-6,11],[20,-17],[12,-41],[16,-53],[33,-53],[33,-30],[42,-24],[58,-18],[58,-4],[33,1],[33,21],[-4,31]],[[-29,-44],[-16,-44],[-16,-31],[-29,-31]],[[-23,-15],[-5,-15],[-5,-6],[-23,-6]]]
const story=(name,text)=>({item:{name,text}})
/** Faces by the side they look to; c gives the place along the face for u or v. */
const north=(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south=(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east=(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west=(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})
const msouth=(v,a,b)=>Object.assign(M.F(a,v,b,v),{c:u=>u-a}),mnorth=(v,a,b)=>Object.assign(M.F(b,v,a,v),{c:u=>b-u}),meast=(u,a,b)=>Object.assign(M.F(u,b,u,a),{c:v=>b-v}),mwest=(u,a,b)=>Object.assign(M.F(u,a,u,b),{c:v=>v-a})

function more(k,ground){k.using({ink:STONE,kind:PLASTER},()=>{const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#4b525a'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD}),t=tools(k,m,o),all=[k,m,o,t]
  keep(...all);south_(...all);eastWing(...all);church(...all);farm(...all);walls(...all);k.using({loose:true},()=>yard(...all,ground))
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
/** The gatehouse that stands like a keep over the street. */
function keep(k,m,o,t){
  const {loose,block}=m,W=-6.7,E=6.2,N=-4.8,S=6.7
  k.using(story(['Gatehouse','Torturm'],['A gatehouse that looks like the keep of a fortress, with turrets, a walk on brackets and a row of openings under the roof, although large windows already open to the street.','Ein Torhaus, das wie der Wohnturm einer Festung wirkt, mit Türmchen, Wehrgang auf Konsolen und einer Reihe von Öffnungen unter dem Dach, obwohl sich zur Straße schon große Fenster öffnen.']),()=>{
    const s=south(S,W,E),n=north(N,W,E),w=west(W,N,S),e=east(E,N,S),up=[]
    // Passage from the street to the court between two solid parts.
    k.solid(box(W,N,.85,S),-1,4.35,{openings:[[s.at(s.c(-.35)),.15,'round',1.15,2.35,.35,'door'],[n.at(n.c(-3.2)),.1,'round',1.1,2.1,.35,'door'],...t.win(n,-3.2,2.95,.8,.9,{bars:[]})]});k.solid(box(4.15,N,E,S),-1,4.35);t.gate(south(S,.8,4.2),2.5,3.1,3.6,-.1,4.4,1);t.gate(north(N,.8,4.2),2.5,3.3,3.7,-.1,4.4,1);k.using({ink:'#8d8069',kind:WOOD},()=>k.solid(box(.8,N+.6,4.2,S-.6),4.05,4.4))
    loose('#5f4c39',WOOD,()=>{const f=west(4.05,2.6,5.6);block(f,0,1.6,0,3,.12)});loose(TRIM,PLAIN,()=>{m.arch(s,s.c(-.35),.15,1.95,.6,.24,.1,8);m.arch(s,s.c(1.6),2.3,2.3,2.7,.12,.03,14,30,150)})
    for(const [u,wd] of [[-2.75,1.75],[2.6,1.75]])up.push(...t.win(s,u,4.75,wd,3,{panes:5,link:true}));up.push(...t.win(s,-2.75,9.35,1.75,1.85,{panes:3,bars:[.5]}),...t.win(s,.2,9.35,.95,1.85,{panes:3,bars:[.5]}),...t.win(s,2.5,9.35,.8,1.85,{panes:3,bars:[.5]}))
    loose(TRIM,PLAIN,()=>{const c=s.c(.2);for(const e of [-1,1])block(s,c+e*.62-.12,c+e*.62+.12,5.6,7.8,.08);block(s,c-.85,c+.85,7.75,8,.14);block(s,c-.8,c+.8,5.4,5.62,.12);for(const u of [-2.75,2.6])block(s,s.c(u)-1.2,s.c(u)+1.2,7.95,8.15,.16)})
    loose('#2f3336',PLAIN,()=>{for(const u of [-2.75,2.6]){const c=s.c(u);for(let i=0;i<9;i++)block(s,c-.88+i*.22-.015,c-.88+i*.22+.015,4.7,5.45,.24,.21);block(s,c-.9,c+.9,5.42,5.47,.25,.2)}for(const [f,list] of [[s,[[-1.2,8.4],[1.3,8.4],[-1.5,11.7],[1.1,11.7]]],[n,[[.6,8.5],[-1.6,8.5],[.6,11.6],[-2,11.6]]]])for(const [u,y] of list){const c=f.c(u);block(f,c-.05,c+.05,y-.45,y+.35,.06);block(f,c-.4,c+.4,y-.05,y+.05,.06)}})
    for(const u of [2.9,-3.3])up.push(...t.win(n,u,4.8,1.7,3,{panes:5,link:true}));up.push(...t.win(n,2.8,9.5,1.75,2,{panes:3,bars:[.5]}),...t.win(n,-2.7,9.6,.9,1.3,{panes:3,bars:[]}),...t.win(w,1.4,9.6,.9,1.3,{panes:3,bars:[]}))
    k.solid(box(W,N,E,S),4.3,15.4,{openings:up});for(const f of [s,n,w]){o.lines(f,[[9.05,.2,.14]]);if(f!==n)block(f,0,f.long,-.3,.5,.15)}o.lines(s,[[4.3,.2,.12]]);m.quoins(n,0,.2,11,{w:.8});m.quoins(n,n.long,.2,11,{w:.7})
    // Walk on brackets, with arches on the street side, and the row of openings under the eaves.
    for(const [f,arched] of [[s,1],[n,0],[w,1],[e,0]]){const c=Math.round(f.long/1.02),d=f.long/c,q=f.part(-.8,f.long+.8,.85),l=f===e?2:0;loose(TRIM,PLAIN,()=>{for(let i=0;i<=c;i++)for(let j=0;j<4;j++)block(f,i*d-.2,i*d+.2,11.7+j*.36,12.06+j*.36,.22+j*.21,-.1,.1+j*.21);if(arched)for(let i=0;i<c;i++)m.arch(q,.8+(i+.5)*d,12.75,12.75,d/2-.2,.2,.03,6)})
      k.solid([q.at(0),q.at(q.long),q.at(q.long,-.45),q.at(0,-.45)],13.1,14.25);const g=5,h=q.long/g;for(let i=0;i<=g;i++){const a=Math.max(0,i*h-.42),b=Math.min(q.long,i*h+.42);k.solid([q.at(a),q.at(b),q.at(b,-.45),q.at(a,-.45)],14.2,15.35)}k.solid([q.at(0),q.at(q.long),q.at(q.long,-.45),q.at(0,-.45)],15.2,15.5);o.lines(q,[[13.1,.2,.1],[14.1,.14,.08]]);void l}
    loose('#3b352f',PLAIN,()=>k.solid(box(W-.3,N-.3,E+.3,S+.3),14.2,15.3))
    // Steep roof with a flat skirt.
    const A=[[-8,-6.2],[7.4,-6.2],[7.4,7.8],[-8,7.8]],B=[[-5.3,-3.4],[4.8,-3.4],[4.8,5.2],[-5.3,5.2]],R=[[-.9,1,24.4],[.7,1,24.4]],q=(a,y)=>[...a,y];t.slope([q(A[0],15.35),q(A[1],15.35)],[q(B[0],17),q(B[1],17)],R);t.slope([q(A[3],15.35),q(A[2],15.35)],[q(B[3],17),q(B[2],17)],R);t.slope([q(A[0],15.35),q(A[3],15.35)],[q(B[0],17),q(B[3],17)],[R[0],R[0]]);t.slope([q(A[1],15.35),q(A[2],15.35)],[q(B[1],17),q(B[2],17)],[R[1],R[1]]);t.crest(...R);for(const r of R)t.vane(...r,2.6)
    k.using({ink:'#55493c',kind:WOOD},()=>k.lid(ring(A),15.33,[],true))
    // Turrets of eight sides to the street.
    for(const [u,b] of [[-6.1,1],[6.1,-1]]){const v=6.6,[x,z]=P(u,v),eight=(r,y0,y1,o2={})=>k.using({ink:TRIM,kind:ASHLAR},()=>k.solid(drum(x,z,r,Array.from({length:8},(_,i)=>[(D.turn-90+i*45+720)%360,2*r*Math.tan(Math.PI/8)*.985]),8),y0,y1,o2)),f=side(x,z,1.62,bear(180),1.2);eight(1.95,-1,4.3);eight(1.62,4.2,16.1,{openings:[5.9,10,14.3].flatMap(y=>t.win(f,.6,y,.5,.75,{rim:.12,panes:2,sill:false}))});loose(TRIM,PLAIN,()=>{for(const [y,r,h] of [[4.2,2,.3],[9.05,1.66,.22],[12.9,1.66,.2],[15.8,1.7,.35]])k.solid(round(x,z,(r+.16)*1.06,8,(D.turn-90+22.5+720)%360),y,y+h)});const T=(D.turn-90+22.5+720)%360,R1=round(x,z,2.25,8,T),R2=round(x,z,1.5,8,T);k.using({ink:SLATES,kind:SLATE},()=>R1.forEach((p,i)=>{const j=(i+1)%8,h=([a,c],y)=>[a,y,c];o.up(h(p,16),h(R1[j],16),h(R2[j],16.8),h(R2[i],16.8));o.up(h(R2[i],16.8),h(R2[j],16.8),[x,21.8,z])}));loose(LEAD,PLAIN,()=>{k.cone(x,z,.16,.08,21.2,22.1,7);k.cone(x,z,.05,.2,22.1,22.3,7);k.cone(x,z,.2,.03,22.3,22.6,7)});void b}
    // Rough stones at the corner where a second wing was to follow, and wooden struts under the roof.
    k.solid(box(-7.6,-6,-5.6,-3.9),-1,12.8,{out:.35});loose('#a4967c',PLAIN,()=>{const f=north(-6,-7.6,-5.6),g=west(-7.6,-6,-3.9);for(let i=0;i<22;i++)for(const [h,l] of [[f,2],[g,2.1]])if((i+(h===g?1:0))%2)block(h,l*.1+k.roll()*.3,l*.75+k.roll()*.3,.2+i*.56,.6+i*.56,.36-(i/22)*.24)});loose('#5b4a3a',WOOD,()=>{k.beam(t.p(-7.4,-5.8,12.8),t.p(-7.9,-6.1,15.3),.24);k.beam(t.p(-7.4,-4.4,12.6),t.p(-7.9,-4,15.3),.24);k.beam(t.p(-5.9,-5.8,12.8),t.p(-5.6,-6.1,15.3),.24)})
    // Tall chimney of brick with iron stays.
    t.stack(-4.7,2.6,1.5,1.1,16,25.3);loose('#33383c',PLAIN,()=>{k.beam(t.p(-4,2.6,23.6),t.p(-1,1,22.6),.05);k.beam(t.p(-4,2.6,21),t.p(-2,1.2,20.2),.05)})
    // Stair tower of six sides, with an open lantern.
    {const [x,z]=P(6.1,-6.1),r=2.35,hex=(q,y0,y1,op=[])=>k.solid(round(x,z,q,6,bear(0)),y0,y1,{openings:op}),face6=(q,b)=>side(x,z,q*Math.cos(Math.PI/6),bear(b),1.6),f1=face6(r,330),f2=face6(r,30),f3=face6(r,270);hex(r,-1,16.9,[[f1.at(.8),.1,'round',1,2.1,.35,'door'],...[4,7.2,10.8].flatMap(y=>t.win(f1,.8,y,.75,1.1,{rim:.12,bars:[]})),...[3,8].flatMap(y=>t.win(f2,.8,y,.7,1.1,{rim:.12,bars:[]})),...t.win(f1,.8,14.6,.85,1.6,{rim:.12,bars:[.5]}),...t.win(f3,.8,8.6,.6,1,{rim:.12,bars:[]}).slice(0,0)])
      loose(TRIM,PLAIN,()=>{for(const [y,q] of [[4.6,.12],[9,.12],[16.6,.3]])k.solid(round(x,z,r+q*1.2,6,bear(0)),y,y+.25);for(const b of [270,330,30])for(let i=0;i<4;i++)for(let j=0;j<3;j++){const f=face6(r,b),w=r;block(f,.8-w/2+(i+.5)*w/4-.17,.8-w/2+(i+.5)*w/4+.17,11.9+j*.4,12.3+j*.4,.2+j*.2)}});for(const b of [270,330,30]){const f=face6(r,b).part(.8-r/2-.3,.8+r/2+.3,.6);k.solid([f.at(0),f.at(f.long),f.at(f.long,-.5),f.at(0,-.5)],13.1,14.1);block(f,0,f.long,14,14.2,.08)}
      const S=(q,y)=>round(x,z,q,6,bear(0)).map(([a,b])=>[a,y,b]),L=[[2.85,16.8],[2,18.2],[.95,23.2],[.62,25.2]];k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<3;i++){const a=S(...L[i]),b=S(...L[i+1]);a.forEach((p,j)=>{const n=(j+1)%6;o.up(p,a[n],b[n],b[j])})}});loose(LEAD,PLAIN,()=>{k.cone(x,z,.8,.8,25.1,25.4,8);for(let i=0;i<6;i++){const a=i*1.0472;k.box(frame(x+Math.sin(a)*.62,z-Math.cos(a)*.62,i*60),.13,.13,25.3,27)}k.cone(x,z,.16,.16,25.3,27,6);k.cone(x,z,1.05,.95,27,27.25,12);k.cone(x,z,.9,.7,27.2,27.9,12);k.cone(x,z,.7,.1,27.9,28.6,12)});t.vane(6.1,-6.1,28.5,2.4)}
  })
}

/** The south wing between gatehouse and east wing, with the open gallery to the court. */
function south_(k,m,o,t){
  const {loose,block}=m,N=-7.1,S=4.4
  k.using(story(['South wing and gallery','Südflügel und Galerie'],['To the court the ground floor opens in a gallery with wide flat arches on eight-sided piers. Above it stand two broad gables with leaves along their edges.','Zum Hof öffnet sich das Erdgeschoss in einer Galerie mit weiten, flachen Bögen auf achteckigen Pfeilern. Darüber stehen zwei breite Giebel mit Blattwerk an den Kanten.']),()=>{
    const s=south(S,6,29.4),n=north(N,8.6,22.6),in_=north(-4.2,8.6,22.6),O=[...[7.9,9.7,12.4,15.2,18.6,21.4].flatMap(u=>t.win(s,u,4.7,1.35,2.3,{panes:4,link:true})),...t.win(s,12.1,2.5,1,1,{bars:[]}),...t.win(s,22.3,2.3,.8,1,{bars:[]})],I=[...[10.6,14.5,18.4].flatMap(u=>t.win(in_,u,1.1,1.5,2.2)),t.door(in_,21.2,.1,1.1,2.2)]
    k.solid(box(5.8,-4.2,29.4,S),-1,8.1,{openings:[...O,...I]});k.solid(box(8.6,N,22.8,-4),4.6,8,{openings:[11.4,14.6,17.8,20.6].flatMap(u=>t.win(n,u,5.2,1.15,1.7,{panes:3,bars:[.5],link:true}))});k.using({ink:'#6d5943',kind:WOOD},()=>{k.solid(box(8.6,N+.5,22.8,-4.1),4.4,4.7);for(let i=0;i<14;i++)k.solid(box(8.9+i,N+.5,9.1+i,-4.2),4.15,4.45)})
    // Four wide arches.
    const G=4,d=n.long/G;for(let i=0;i<G;i++){const a=i*d,c=a+d/2,w=d-.75,y=2.5,q=[[-d/2,y],[-w/2,y]];for(let j=1;j<12;j++){const e=Math.PI*(1-j/12);q.push([Math.cos(e)*w/2,y+Math.sin(e)*1.45])}q.push([w/2,y],[d/2,y],[d/2,4.7],[-d/2,4.7]);k.plate(n.frame(c,-.28),q,[],.56);loose(TRIM,PLAIN,()=>{for(let j=0;j<12;j++){const p=e=>{const A=Math.PI*(1-e/12);return o.spot(n,c+Math.cos(A)*(w/2+.12),.03,y+Math.sin(A)*1.57)};k.beam(p(j),p(j+1),.2,.14)}})}
    for(let i=0;i<=G;i++){const [x,z]=n.at(Math.min(n.long-.1,Math.max(.1,i*d)),-.28);loose(TRIM,PLAIN,()=>{k.cone(x,z,.62,.6,-.5,.55,8);k.cone(x,z,.6,.42,.55,.75,8);k.cone(x,z,.4,.4,.7,2.2,8);k.cone(x,z,.44,.6,2.15,2.4,8);k.cone(x,z,.6,.6,2.4,2.6,8)})}
    o.lines(n,[[4.65,.18,.12],[7.75,.25,.2]]);o.lines(s,[[4.2,.18,.1],[7.8,.3,.26]]);block(s,0,s.long,-.4,.7,.12);t.over([5.9,N,29.4,S],8.1,13.4,{mid:0,ends:[0,1.5]})
    // Broad gables to the court.
    for(const u of [12.6,18.6]){const f=north(N+.02,u-2.6,u+2.6);k.plate(f.frame(2.6,-.25),[[-2.6,7.9],[2.6,7.9],[0,11.6]],[],.5);loose('#363e45',PLAIN,()=>block(f,2.2,3,8.5,9.8,.03));loose(TRIM,PLAIN,()=>{for(const e of [2.1,3.1])block(f,e-.1,e+.1,8.4,9.9,.08);block(f,2,3.2,9.85,10.05,.1);block(f,2,3.2,8.25,8.45,.12);k.beam(o.spot(f,-.15,-.2,7.9),o.spot(f,2.6,-.2,11.8),.7,.2);k.beam(o.spot(f,2.6,-.2,11.8),o.spot(f,5.35,-.2,7.9),.7,.2);for(let i=1;i<6;i++)for(const e of [-1,1]){const p=o.spot(f,2.6+e*2.7*(1-i/6),0,7.9+3.9*i/6);k.cone(p[0],p[2],.1,.24,p[1],p[1]+.35,6)}});o.pinnacle(...o.spot(f,2.6,-.2,11.7),1.1,.14);t.slope([[u-2.75,N-.1,7.9],[u-2.75,-3.4,7.9]],[[u,N-.1,11.6],[u,-1.8,11.6]]);t.slope([[u+2.75,N-.1,7.9],[u+2.75,-3.4,7.9]],[[u,N-.1,11.6],[u,-1.8,11.6]])}
    // Dormers under flared hats to the street.
    for(const u of [10.4,12.7,15.3,19])hat(k,m,o,t,D,u,3.75,9.05,180)
    // Gable with leaves and its chimney at the east end.
    const g=south(S+.05,23.6,28.4),h=2.4;k.plate(g.frame(h,-.3),[[-h,7.8],[h,7.8],[h,8.6],[0,12.2],[-h,8.6]],[],.6);loose(TRIM,PLAIN,()=>{const p=(a,y)=>o.spot(g,a,-.25,y);k.beam(p(0,8.6),p(h,12.3),.8,.2);k.beam(p(h,12.3),p(2*h,8.6),.8,.2);for(let i=1;i<5;i++)for(const e of [-1,1]){const q=o.spot(g,h+e*h*(1-i/5),0,8.6+3.7*i/5);k.cone(q[0],q[2],.12,.3,q[1],q[1]+.4,6)}});o.pinnacle(...o.spot(g,h,-.2,12.2),1.2,.16);t.slope([[23.5,S,8.4],[23.5,1,8.4]],[[26,S,12],[26,.6,12]]);t.slope([[28.5,S,8.4],[28.5,1,8.4]],[[26,S,12],[26,.6,12]]);t.stack(24.7,2.9,1.9,1.2,9,15);t.stack(16.8,-1.1,1.2,1,12,15.2)
    // Sloping support beside the gatehouse.
    k.plate(south(5.9,7,10.6).frame(1.8,-.8),[[-1.8,-1],[1.8,-1],[1.8,3],[.6,4.4],[-1.8,4.9]],[],1.6)
  })
}
/** A small dormer of slate with a hat that sweeps up. */
function hat(k,m,o,t,A,u,v,y,b){const [x,z]=A.P(u,v),f=side(x,z,0,A.bear(b),1.2),s=(a,c,h)=>o.spot(f,a,c,h);m.loose(TRIM,PLAIN,()=>k.solid([f.at(0),f.at(1.2),f.at(1.2,-2),f.at(0,-2)],y-.4,y+1.25));m.loose('#363e45',PLAIN,()=>m.block(f,.25,.95,y+.2,y+1.1,.03));m.loose(TRIM,PLAIN,()=>{m.block(f,.57,.63,y+.2,y+1.1,.05);m.block(f,.25,.95,y+.62,y+.68,.05)});m.loose(SLATES,PLAIN,()=>{const T=s(.6,-.35,y+2.6),C=[[-.35,.35],[1.55,.35],[1.55,-2.4],[-.35,-2.4]].map(([a,c])=>s(a,c,y+1.2)),I=[[.15,.02],[1.05,.02],[1.05,-2],[.15,-2]].map(([a,c])=>s(a,c,y+1.65)),R=s(.6,-1.8,y+2.4);o.up(C[0],C[1],I[1],I[0]);o.up(C[1],C[2],I[2],I[1]);o.up(C[3],C[0],I[0],I[3]);o.up(I[0],I[1],T);o.up(I[1],I[2],R,T);o.up(I[3],I[0],T,R)})}

/** The east wing with its stone dormers, and the well before it. */
function eastWing(k,m,o,t){
  const {loose,block}=m,W=21.9,E=30.3,w=mwest(W,-14.6,8.6),e=meast(E,-1,17),n=mnorth(-14.6,W,25.5)
  k.using(story(['East wing','Ostflügel'],['A long wing with cross windows and small dormers, some of them round, beside the village church. The well stands before it under a hood of slate on three columns.','Ein langer Flügel mit Kreuzfenstern und kleinen, teils runden Gauben neben der Dorfkirche. Davor steht der Ziehbrunnen unter einer Haube aus Schiefer auf drei Säulen.']),()=>{
    const O=[...t.win(w,-8.8,5.2,1.3,2,{panes:4,bars:[]}),...[-.3,5.8].flatMap(v=>t.win(w,v,5.1,1.3,2.5,{panes:4,link:true})),...[-2.6,-.1,5.8].flatMap(v=>t.win(w,v,1.7,1.2,2.2,{panes:4,link:true})),t.door(w,-8.8,.8,1.1,2),t.door(w,3,.8,1.1,2.4),...t.win(w,3,4.6,.8,1,{bars:[]}),...[2,7,12].flatMap(v=>[...t.win(e,v,5.1,1.2,2.2,{panes:3}),...t.win(e,v,1.6,1.2,2,{panes:3})])]
    k.solid(M.box(W,-14.6,E,17.6),-.5,8.6,{openings:O});loose(TRIM,PLAIN,()=>{const c=w.c(-4);for(const s of [-1,1])block(w,c+s*.72-.12,c+s*.72+.12,5,7.6,.07);block(w,c-.85,c+.85,7.5,7.75,.09);block(w,c-.85,c+.85,4.85,5.05,.09);m.arch(w,w.c(3),6.9,6.9,.3,.2,.07,10,0,360)});loose('#363e45',PLAIN,()=>k.polygon(Array.from({length:10},(_,i)=>o.spot(w,w.c(3)+Math.cos(i*.628)*.28,.04,6.9+Math.sin(i*.628)*.28))))
    o.lines(w,[[4.5,.18,.12],[8.25,.32,.28]]);o.lines(e,[[8.25,.32,.28]]);block(w,0,w.long,.3,1.2,.1);m.quoins(w,0,1,8,{w:.7})
    const q=(x,z,y)=>[x,y,z],R=[q(26.1,-10.6,13.7),q(26.1,15,13.7)],a=W-.35,b=E+.35;k.using({ink:SLATES,kind:SLATE},()=>{o.up(q(a,-15,8.4),q(a,17.4,8.4),R[1],R[0]);o.up(q(b,-15,8.4),q(b,17.4,8.4),R[1],R[0]);o.up(q(a,-15,8.4),q(b,-15,8.4),R[0]);o.up(q(a,17.4,8.4),q(b,17.4,8.4),R[1])});loose(LEAD,PLAIN,()=>k.beam(...R,.26,.18))
    // Dormers of stone, square and round by turns.
    for(const [v,round_] of [[-4,1],[-.3,0],[3,1],[5.8,0]]){const [x,z]=M.P(W+.15,v),f=side(x,z,0,270,round_?1.3:1.6),l=f.long;k.using({ink:TRIM,kind:PLAIN,loose:true},()=>{k.solid([f.at(0),f.at(l),f.at(l,-2),f.at(0,-2)],8.4,round_?9.6:10.4);if(round_){m.arch(f,l/2,9.3,9.3,.38,.3,.12,12,0,360);block(f,-.15,l+.15,8.4,8.65,.14)}else{block(f,-.15,l+.15,10.2,10.4,.2);m.arch(f,l/2,10.3,10.3,.5,.2,.14,8);block(f,l/2-.5,l/2+.5,10.3,10.7,.02)}});loose('#363e45',PLAIN,()=>round_?k.polygon(Array.from({length:12},(_,i)=>o.spot(f,l/2+Math.cos(i*.5236)*.36,.03,9.3+Math.sin(i*.5236)*.36))):block(f,.35,l-.35,8.75,10,.03));loose(TRIM,PLAIN,()=>{if(!round_){block(f,l/2-.04,l/2+.04,8.75,10,.06);block(f,.35,l-.35,9.5,9.57,.06)}});loose(SLATES,PLAIN,()=>k.solid([f.at(-.12),f.at(l+.12),f.at(l+.12,-2.6),f.at(-.12,-2.6)],round_?9.6:10.4,round_?9.75:10.6))}
    for(const [v,y] of [[.5,16.6],[3.4,16.6]]){const [x,z]=M.P(24.8,v),g=frame(x,z,90);k.using({ink:BRICKS,kind:BRICK},()=>k.box(g,1.8,1,10,y));loose(BRICKS,PLAIN,()=>k.box(g,2,1.2,y-.3,y))}
    // Hood over the door.
    {const f=w,c=w.c(3);loose(SLATES,PLAIN,()=>{const p=(a,o1,y)=>o.spot(f,a,o1,y);o.up(p(c-1.3,1.1,5.6),p(c+1.3,1.1,5.6),p(c,.05,7));o.up(p(c+1.3,1.1,5.6),p(c+1.3,0,5.6),p(c,.05,7));o.up(p(c-1.3,1.1,5.6),p(c-1.3,0,5.6),p(c,.05,7))});loose('#6d5943',WOOD,()=>block(f,c-1.2,c+1.2,5.4,5.6,1))}
    // Well.
    const [x,z]=M.P(17.8,1),y=.75;loose(TRIM,PLAIN,()=>{k.cone(x,z,2.5,2.4,y-.6,y+.2,18);k.cone(x,z,1.25,1.2,y+.2,y+1.25,16);k.cone(x,z,1.35,1.35,y+1.2,y+1.4,16);for(let i=0;i<3;i++){const a=(i*120+30)/57.2958;k.column(x+Math.sin(a)*1.05,z-Math.cos(a)*1.05,.17,y+1.35,y+3.9,{n:10})}});loose('#2c3a3c',WATER,()=>k.cone(x,z,.95,.95,y+1.38,y+1.42,14));o.bell(x,z,[[1.75,y+3.9],[1.6,y+4.5],[1,y+5.3],[.18,y+5.7]],{n:12});loose(LEAD,PLAIN,()=>{k.cone(x,z,.2,.12,y+5.6,y+6.3,8);k.cone(x,z,.1,.22,y+6.3,y+6.5,8);k.cone(x,z,.22,.02,y+6.5,y+6.8,8)});loose('#33383c',PLAIN,()=>k.cone(x,z,.22,.22,y+3.2,y+3.35,10));const [x1,z1]=M.P(14.4,-1.2);loose(TRIM,PLAIN,()=>{k.cone(x1,z1,1.35,1.4,.1,1.1,16)});loose('#50686b',WATER,()=>k.cone(x1,z1,1.1,1.1,1.05,1.12,14))
  })
}

/** The village church against the castle. */
function church(k,m,o,t){
  const {loose,block}=m
  k.using(story(['Village church','Dorfkirche'],['The parish church stands wall to wall with the castle. Its square tower carries a small spire.','Die Pfarrkirche steht Wand an Wand mit dem Schloss. Ihr viereckiger Turm trägt eine kleine Spitze.']),()=>{
    const Q=(x,z,y)=>[x,y,z],n=mnorth(-15.4,30,51.2),s=msouth(-6.4,43,51.2),s2=msouth(-1.2,30.3,37.2),apse=[[51.2,-15.4],[54.4,-13.4],[54.4,-9],[51.2,-6.4]],L=(f,c,y,w,h)=>t.lancet(f,c,y,w,h)
    k.solid([[25.5,-15.4],[51.2,-15.4],...apse.slice(1),[43,-6.4],[25.5,-6.4]].map(q=>M.P(...q)).reverse(),-.5,8.3,{openings:[L(n,33,3,1.2,3.6),L(n,38,3,1.2,3.6),L(s,47,2.6,1.2,3.8),L(M.F(54.4,-9,54.4,-13.4),2.2,2.6,1.4,4),L(M.F(51.2,-6.4,54.4,-9),2,2.6,1.2,3.8)]});k.solid(M.box(30.2,-7,37.4,-1.2),-.5,8.3,{openings:[L(s2,33.7,2.6,1.5,4)]})
    for(const f of [n,s,s2]){o.lines(f,[[7.95,.3,.25]]);block(f,0,f.long,0,1,.12)}
    k.using({ink:SLATES,kind:SLATE},()=>{const a=Q(26,-10.8,12.9),b=Q(50.6,-10.8,12.9);o.up(Q(25,-15.8,8.1),Q(51.4,-15.8,8.1),b,a);o.up(Q(25,-6,8.1),Q(51.4,-6,8.1),b,a);for(const [p,q] of [[[51.4,-15.8],[54.8,-13.6]],[[54.8,-13.6],[54.8,-8.8]],[[54.8,-8.8],[51.4,-6]]])o.up(Q(...p,8.1),Q(...q,8.1),b);o.up(Q(29.9,-.8,8.1),Q(37.4,-.8,8.1),Q(37.4,-7,12.4),Q(29.9,-7,12.4))})
    // Lean-to, side rooms and their roofs of tile.
    k.solid(M.box(34.2,-20.6,42.2,-15),-.5,5.8);k.solid(M.box(46.4,-21.2,51,-15),-.5,5.4);k.solid(M.box(28.4,-26.6,34.4,-15),-.5,4.6);k.using({ink:TILE,kind:TILES},()=>{o.up(Q(33.9,-21,5.7),Q(42.5,-21,5.7),Q(42.5,-15.2,9),Q(33.9,-15.2,9));o.up(Q(46.1,-21.5,5.3),Q(48.7,-21.5,8.4),Q(48.7,-12,8.4),Q(46.1,-15,5.3));o.up(Q(51.3,-21.5,5.3),Q(48.7,-21.5,8.4),Q(48.7,-12,8.4),Q(51.3,-15,5.3));o.up(Q(28.1,-27,4.4),Q(31.4,-27,7.4),Q(31.4,-14,7.4),Q(28.1,-14,4.4));o.up(Q(34.7,-27,4.4),Q(31.4,-27,7.4),Q(31.4,-14,7.4),Q(34.7,-14,4.4))});for(const [a,b,c,z] of [[46.4,51,8.3,-21.2],[28.4,34.4,7.3,-26.6]]){const f=mnorth(z,a,b);k.plate(f.frame(f.long/2,-.25),[[-f.long/2,4.4],[f.long/2,4.4],[0,c]],[],.5)}
    // Tower.
    const T=[37.3,-7.6,42.9,-1.4],fs=[mnorth(T[1],T[0],T[2]),meast(T[2],T[1],T[3]),msouth(T[3],T[0],T[2]),mwest(T[0],T[1],T[3])];k.solid(M.box(...T),-.5,16.4,{openings:[...fs.flatMap(f=>[-.8,.8].map(e=>[f.at(f.long/2+e),12.6,'round',.9,2.4,.4,'dark'])),t.hole(fs[2],40.1,7,.6,1.2),t.door(fs[2],40.1,.1,1.3,2.5)]});for(const f of fs){o.lines(f,[[11.6,.2,.14],[16.05,.35,.28]]);m.quoins(f,0,1,11,{w:.6});m.quoins(f,f.long,1,11,{w:.6})}
    const [x,z]=[40.1,-4.5],S=(q,y)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*q,y,z+b*q]);k.using({ink:SLATES,kind:SLATE},()=>{for(const [a,b] of [[S(3.35,16.3),S(1,20.3)],[S(1,20.3),S(.65,21.3)]])a.forEach((p,i)=>o.up(p,a[(i+1)%4],b[(i+1)%4],b[i]));S(.65,21.3).forEach((p,i,a)=>o.up(p,a[(i+1)%4],[x,26.6,z]))});loose('#33383c',PLAIN,()=>{k.cone(x,z,.07,.03,26.4,28.6,5);k.beam([x-.5,27.8,z],[x+.5,27.8,z],.06)})
  })
}

/** Dovecote and barn with the wine press. */
function farm(k,m,o,t){
  const {loose,block}=m
  k.using({kind:RUBBLE},()=>k.using(story(['Dovecote','Taubenhaus'],['A round dovecote with ledges of stone, under a pointed roof of tiles. It belongs to the farm yard, like the barn with the wine press.','Ein rundes Taubenhaus mit Gesimsen aus Stein unter einem spitzen Ziegeldach. Es gehört zum Wirtschaftshof wie die Scheune mit der Weinpresse.']),()=>{
    const [x,z]=M.P(-22.4,-37.4),f=side(x,z,5,150,1.4);k.solid(drum(x,z,5,[[150,1.4]],36),-1,8.7,{openings:[[f.at(.7),.1,'rect',.95,1.9,.4,'door']]});loose(TRIM,PLAIN,()=>{for(const [y,q] of [[2.5,.3],[5.6,.3],[8.45,.25]])k.cone(x,z,5+q,5.02,y,y+.24,36)});o.bell(x,z,[[5.45,8.6],[4.2,9.7],[.12,13.6]],{ink:TILE,kind:TILES,n:36});loose(TRIM,PLAIN,()=>{k.cone(x,z,.2,.1,13.4,14.2,8);k.cone(x,z,.2,.03,14.2,14.6,8)})
    const g=side(x,z,4.7,120,1.8);k.solid([g.at(0),g.at(1.8),g.at(1.8,-2.4),g.at(0,-2.4)],8.4,10.8,{openings:[g.at(.9),9.2,'rect',.8,1.1,.3,'pane'].length?[[g.at(.9),9.2,'rect',.8,1.1,.3,'pane']]:[]});m.gable(g,10.8,12.1,{thick:.4});k.using({ink:TILE,kind:TILES},()=>{const s=(a,c,y)=>o.spot(g,a,c,y);o.up(s(-.1,-.3,10.8),s(.9,-.3,12),s(.9,-3.4,12),s(-.1,-2.6,10.8));o.up(s(1.9,-.3,10.8),s(.9,-.3,12),s(.9,-3.4,12),s(1.9,-2.6,10.8))});o.pinnacle(...o.spot(g,.9,-.1,12),1,.15)
  }))
  k.using({kind:RUBBLE},()=>{const Q=(x,z,y)=>[x,y,z];k.solid(M.box(-26.4,-13.8,-15.8,-5.6),-1,4.4,{openings:t.win(meast(-15.8,-13.8,-5.6),-8,1,1,1.3)});for(const [z,f] of [[-13.8,mnorth(-13.8,-26.4,-15.8)],[-5.6,msouth(-5.6,-26.4,-15.8)]]){void z;k.plate(f.frame(5.3,-.25),[[-5.3,4.3],[5.3,4.3],[0,8.4]],[],.5)}k.using({ink:TILE,kind:TILES},()=>{o.up(Q(-26.8,-14,4.2),Q(-26.8,-5.4,4.2),Q(-21.1,-5.4,8.6),Q(-21.1,-14,8.6));o.up(Q(-15.4,-14,4.2),Q(-15.4,-5.4,4.2),Q(-21.1,-5.4,8.6),Q(-21.1,-14,8.6))})})
  k.using(story(['Barn with the wine press','Scheune mit der Weinpresse'],['A wide barn of the farm yard. Inside stands the old wine press.','Eine breite Scheune des Wirtschaftshofs. Darin steht die alte Weinpresse.']),()=>{
    const Q=(x,z,y)=>[x,y,z],w=mwest(17.4,-50,-30.6),s=msouth(-30.6,17.4,32);k.solid(M.box(17.4,-50,32,-30.6),-1,4.6,{openings:[[w.at(w.c(-45)),.1,'rect',2.6,3.2,.5,'door'],...t.win(w,-34,1.5,.9,1.1,{bars:[]})]});k.solid(M.box(18.8,-30.8,32,-25.6),-1,4);k.solid(M.box(14,-39.4,17.6,-33.4),-1,3.2);for(const [z,b] of [[-50,mnorth(-50,17.4,32)],[-30.6,s]]){void z;k.plate(b.frame(b.long/2,-.3),[[-b.long/2,4.4],[b.long/2,4.4],[b===s?-.6:.6,11.4]],[],.6)}
    k.using({ink:TILE,kind:TILES},()=>{o.up(Q(16.8,-50.3,4.2),Q(16.8,-30.4,4.2),Q(24.1,-30.4,11.5),Q(24.1,-50.3,11.5));o.up(Q(32.6,-50.3,4.2),Q(32.6,-30.4,4.2),Q(24.1,-30.4,11.5),Q(24.1,-50.3,11.5));o.up(Q(18.5,-25.2,3.8),Q(32.3,-25.2,3.8),Q(29,-30.6,7.6),Q(21.8,-30.6,7.6));o.up(Q(18.5,-25.2,3.8),Q(18.5,-30.6,3.8),Q(21.8,-30.6,7.6));o.up(Q(32.3,-25.2,3.8),Q(32.3,-30.6,3.8),Q(29,-30.6,7.6));o.up(Q(13.6,-39.8,3),Q(13.6,-36.4,6.2),Q(19.4,-36.4,6.2),Q(17.2,-39.8,3));o.up(Q(13.6,-33,3),Q(13.6,-36.4,6.2),Q(19.4,-36.4,6.2),Q(17.2,-33,3))});k.plate(mwest(14,-39.4,-33.4).frame(3,-.2),[[-3,3],[3,3],[0,6]],[],.4)
  })
}

/** Walls between the two yards, and gate piers with balls of stone. */
function walls(k,m,o,t){
  const {loose}=m,wall=(a,b,y,w=.6)=>{const f=M.F(...a,...b);k.solid([f.at(0),f.at(f.long),f.at(f.long,-w),f.at(0,-w)],-1,y);loose('#b7a98d',PLAIN,()=>m.block(f,0,f.long,y,y+.18,.08,-w-.08));return f},pier=(u,v,y)=>{const [x,z]=M.P(u,v),g=frame(x,z,80);loose(TRIM,PLAIN,()=>{k.box(g,.95,.95,-.5,y);k.box(g,1.2,1.2,y,y+.25);k.box(g,1.05,1.05,.9,1.05);k.cone(x,z,.2,.3,y+.25,y+.5,10);for(let i=0;i<6;i++){const p=j=>[Math.sin(j/6*Math.PI)*.42,y+.88-Math.cos(j/6*Math.PI)*.42];k.cone(x,z,Math.max(.01,p(i)[0]),Math.max(.01,p(i+1)[0]),p(i)[1],p(i+1)[1],10,{under:false,over:false})}})}
  k.using({ink:WALL,kind:RUBBLE},()=>{
    wall([-.6,-10.4],[21.8,-13.6],3.5);pier(-.8,-10.4,3.9);pier(-5.2,-9.8,3.9);wall([-15.6,-7],[-15.6,-10.9],2.8,.5)
    k.solid([[-15.4,-10.6],[-5.8,-11.2],[-5.6,-8],[-15.4,-7]].map(q=>M.P(...q)).reverse(),-1,2.3,{openings:[]});k.using({ink:TILE,kind:TILES},()=>{const Q=(x,z,y)=>[x,y,z];o.up(Q(-15.6,-6.7,2.2),Q(-5.4,-7.7,2.2),Q(-5.5,-11.2,3.9),Q(-15.6,-10.8,3.9));o.up(Q(-15.6,-11.2,2.2),Q(-5.4,-11.8,2.2),Q(-5.5,-11.2,3.9),Q(-15.6,-10.8,3.9))})
    // Wall to the garden with its grille.
    wall([-32,-44.4],[-15.4,-46.4],2.3);wall([-9.4,-47.1],[1.4,-48.4],2.3);pier(-15,-46.5,3.4);pier(-9.8,-47.1,3.4)
  });loose('#3a3f40',PLAIN,()=>{const f=M.F(-14.6,-46.5,-10.2,-47.1);for(let i=0;i<22;i++)m.block(f,i*.2,i*.2+.03,.1,3-.012*(i-11)**2/2,.03,0);for(const y of [.3,1.4,2.3])m.block(f,0,f.long,y,y+.06,.04,-.01)})
  // Wall of the west yard along the street, up to the gatehouse.
  k.using({ink:WALL,kind:RUBBLE},()=>{const f=south(6.6,-12.6,-7.6);k.solid([f.at(0),f.at(f.long),f.at(f.long,-.7),f.at(0,-.7)],-1,5.4)});loose('#4a4d4e',PLAIN,()=>{k.solid(box(-12,-4,-7.4,2),-.5,4.3);k.solid(box(-12.2,-4.3,-7.4,2.2),4.2,4.5)})
}

function yard(k,m,o,t,ground){
  const {loose}=m,y=(x,z)=>ground(x,z)+.2
  // Paved way from the gate through both yards, lawns to its sides.
  loose('#c9bda4',PAVING,()=>{k.lid([[4.4,8.4],[8.6,12],[21.6,8.2],[21.6,4.6],[9,6.4],[-1.6,-9],[-4.6,-9],[-3,2],[1.4,13]].map(q=>[...q]),y);k.lid([[-4.6,-9.4],[-1.5,-9.6],[-9.6,-46.6],[-14.6,-46.2]],y);k.lid([[-.4,27.2],[9.6,25],[10.6,31],[.6,33.4]],y)})
  // The two great beds of the garden with rows of hedges.
  for(const [a,b,c,d] of [[[-55,-88],[-27.2,-92],[-18.6,-56],[-46,-52]],[[-17.6,-93],[11.4,-97],[20.2,-60],[-10.4,-55]]]){
    const mix=(p,q,e)=>[p[0]+(q[0]-p[0])*e,p[1]+(q[1]-p[1])*e];loose('#748b4d',LEAVES,()=>k.lid([a,b,c,d],(x,z)=>ground(x,z)+.1));loose(HEDGE,LEAVES,()=>{const bar=(p,q,w=.7,h=.75)=>{const Y=Math.max(ground(...p),ground(...q));k.beam([p[0],Y+h/2,p[1]],[q[0],Y+h/2,q[1]],w,h)};bar(a,b,1);bar(b,c,1);bar(c,d,1);bar(d,a,1);for(let i=1;i<8;i++){bar(mix(a,b,i/8),mix(d,c,i/8),.45,.6);for(let j=1;j<8;j++){const [x,z]=mix(mix(a,b,(i-.5)/8),mix(d,c,(i-.5)/8),j/8);k.cone(x,z,.65,.35,ground(x,z),ground(x,z)+1,7)}}})
  }
  loose('#9a86a8',LEAVES,()=>{for(let i=0;i<14;i++){const e=i/13,x=-24.4+9*e-1,z=-91+36*e;for(const s of [0,3.4])k.cone(x+s,z,.7,.4,ground(x,z),ground(x,z)+.7,6)}});void WOOD;void CLOTH;void BRICK;void ASHLAR
}

export const castle=surveyed({
  id:'talcy',name:['Château de Talcy','Schloss Talcy'],place:['Talcy, France','Talcy, Frankreich'],spot:[1.4445,47.7696],zero:121,survey:150,office:'fr',woods:[120,.2],park:70,reach:130,themes:[['5',['Renaissance','Renaissance']]],
  clear:clearOf([...BARE,[[-15,-12],[0,-13],[22,-16],[22,9],[8,12],[-5,12],[-13,12]],[[-58,-95],[15,-99],[24,-60],[14,-50],[-20,-46],[-50,-48]]]),
  look:{loose:true,wall:['#ddd2ba',6],trim:'#eae1cd',windows:{wide:.9,high:1.4,every:9,story:3},parts:[]},
  more,
  about:['The ground, trees and the houses of the village come from the laser survey of the French mapping agency, and so do the outline of the castle, the church and the farm buildings and the heights of their walls and roofs. The fronts of the gatehouse, the wings round the court, the well, the dovecote and the dormers are drawn by hand after photographs, to about half a metre. The points of the turrets and of the stair tower are measured in photographs. Estimated are the east side of the castle, the windows of the church and the barn. The rooms are not shown.','Gelände, Bäume und die Häuser des Dorfs stammen aus der Laservermessung des französischen Kartenamts, ebenso der Umriss von Schloss, Kirche und Wirtschaftsgebäuden und die Höhen ihrer Mauern und Dächer. Die Fronten des Torturms, die Flügel um den Hof, Brunnen, Taubenhaus und Gauben sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Die Spitzen der Türmchen und des Treppenturms sind in Fotografien gemessen. Geschätzt sind die Ostseite des Schlosses, die Fenster der Kirche und die Scheune. Die Räume fehlen.'],
  stages:[[2026,['Today','Heute'],['The castle beside the village church.','Das Schloss neben der Dorfkirche.']]],
  mini:{view:[[12,6,4],205,24,105],foot:-1},home:[[9,8,12],205,10,62],cover:[[9,8,12],205,10,64],
  sights:[[['Gatehouse','Torturm'],[2,11,20],178,6,40],[['Court','Hof'],[14,7,8],318,12,44],[['Gallery','Galerie'],[17,5,12],350,8,24],[['Well','Brunnen'],[19,4,1],285,8,18],[['Dovecote','Taubenhaus'],[-20,6,-37],20,12,30],[['Garden side','Gartenseite'],[2,4,-20],345,24,95],[['From above','Von oben'],[6,0,-8],200,55,125]],
  story:[['Talcy is a lord’s house in the plain of the Petite Beauce, north of the Loire. Parts of it were built in the 16th century.','Talcy ist ein Herrenhaus in der Ebene der Petite Beauce nördlich der Loire. Teile davon entstanden im 16. Jahrhundert.'],
    ['The Florentine banker Bernard Salviati had it rebuilt from 1520. He kept the look of a fortress with a gatehouse and curtain walls, beside a working farm with dovecote, wine press and well.','Der Florentiner Bankier Bernard Salviati ließ es ab 1520 umbauen. Mit Torturm und Mauern behielt es das Aussehen einer Festung, neben einem Gutshof mit Taubenhaus, Weinpresse und Brunnen.'],
    ['The poet Ronsard met Cassandre Salviati, the banker’s daughter, and wrote verses to her. Later Agrippa d’Aubigné fell in love with her niece Diane at Talcy. The castle belongs to the state and can be visited.','Der Dichter Ronsard begegnete Cassandre Salviati, der Tochter des Bankiers, und schrieb Verse an sie. Später verliebte sich Agrippa d’Aubigné in Talcy in ihre Nichte Diane. Das Schloss gehört dem Staat und kann besichtigt werden.']],
  sources:[['Ministry of Culture: Talcy Castle','https://www.culture.gouv.fr/en/Documentation-space/Repertoire-des-ressources-documentaires/Monuments-nationaux/Talcy-Castle'],['Routard: Talcy (French)','https://www.routard.com/fr/guide/france/chateaux-de-la-loire/loir-et-cher/talcy']]
})
