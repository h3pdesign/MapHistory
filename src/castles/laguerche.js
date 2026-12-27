import {pave,surveyed} from './survey.js'
import {drum,mason,side} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,GLASS,IRON,LEAVES,PLAIN,RUBBLE,SLATE,WATER,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. In D u runs along the wing on the river to the
// south-east and v from the court to the river; in E u runs along the entrance wing and v from the court to the village.
// The zero lies 57 m above the sea, the court.
const D=turned(-10,0,144.8),E=turned(0,10,56),{P,ring,box,bear}=D
const WALL='#dccfb2',STONE='#efe8d8',SHADE='#cfc5ae',PANE='#6d4a40',SLATES='#5f656e',LEAD='#8a94a0',BRICKS='#b57866',GREY='#c4bba6',OLD='#bdb29a'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-22.6,-35.2],[-43.0,-20.8],[-5.5,32.3],[14.9,17.9]],[[-3.0,10.8],[7.0,25.8],[45.2,0.0],[35.1,-14.9]]]
const story=(name,text)=>({item:{name,text}}),spotAt=(u,y,v)=>{const [x,z]=P(u,v);return [x,y,z]},spotE=(u,y,v)=>{const [x,z]=E.P(u,v);return [x,y,z]}

function more(k,ground,p,data){
  pave(data,D.ring([[-20,-9],[-20,-36],[14,-38],[17,-9]]));pave(data,D.ring([[-24,-40],[-14,-40],[-10,-28],[-20,-28]]))
  k.using({ink:WALL,kind:ASHLAR},()=>{
    const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o,D),e=tools(k,m,o,E),g=(u,v)=>ground(...P(u,v))
    river(k,m,o,t);towers(k,m,o,t);low(k,m,o,t);stairs(k,m,o,e);entrance(k,m,o,e);garden(k,m,o,t,g)
  })
}

/** Tools for one frame D of the plan: north looks to -v, south to +v, east to +u, west to -u. c gives the place along a face for u or v. */
function tools(k,m,o,D){
  const {loose,block}=m,{spot,hip}=o,{P,F,box,ring,bear}=D
  const north=(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south=(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east=(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west=(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})
  const slab=(f,pts,o1,o0)=>{if(pts.reduce((s,[a,b],i)=>{const [c,d]=pts[(i+1)%pts.length];return s+a*d-c*b},0)<0)pts=[...pts].reverse();const a=pts.map(([u,y])=>spot(f,u,o1,y)),b=pts.map(([u,y])=>spot(f,u,o0,y));k.polygon(a);k.polygon([...b].reverse());for(let i=0;i<a.length;i++){const j=(i+1)%a.length;k.quad(a[j],a[i],b[i],b[j])}}
  const arcs=(u,y,w,r,n=10)=>Array.from({length:n+1},(_,i)=>{const a=i/n*Math.PI;return [u+Math.cos(a)*w/2,y+Math.sin(a)*r]})
  const bars=(f,u,y,w,h,deep,rows,cols)=>loose(PANE,PLAIN,()=>{const q=(a,b,c,d)=>k.quad(...[[a,c],[b,c],[b,d],[a,d]].map(([s,v])=>spot(f,s,.05-deep,v)));for(let i=0;i<=cols;i++){const x=u-w/2+w*i/cols,e=i===cols/2?.05:.025;q(Math.max(u-w/2,x-e),Math.min(u+w/2,x+e),y,y+h)}for(let i=1;i<rows;i++)q(u-w/2,u+w/2,y+h*i/rows-.022,y+h*i/rows+.022)})
  const belt=(f,list,a=0,b=f.long,ink=STONE)=>o.lines(f,list,{from:a,to:b,ink})
  const drop=(f,u,y,w,rise)=>slab(f,[[u-w/2,y],[u+w/2,y],[u,y+rise]],.2,-.02)
  /**
   * A window. cross: stone bars; hood: 'flat', 'ped' or none; round: an arch above; blind: only its frame on the wall; shut: ink of
   * shutters beside it. c is a place on the plan for faces that have c, else metres along the face.
   */
  function win(f,c,y,w,h,{cross=false,hood='flat',rim=.18,sill=true,blind=false,round=false,door=false,rows=Math.max(2,Math.round(h/.5)),cols=w>1?4:2,deep=.26,ink=STONE,shut,leaf}={}){
    const u=f.c?f.c(c):c,s=round?h-w/2:h
    loose(ink,PLAIN,()=>{for(const q of [-1,1])block(f,u+q*(w/2+rim/2)-rim/2,u+q*(w/2+rim/2)+rim/2,y,y+s,.05)
      if(round)m.arch(f,u,y+s,y+s,w/2,rim,.06,8);else block(f,u-w/2-rim,u+w/2+rim,y+h,y+h+rim,.05)
      if(sill&&!door)block(f,u-w/2-rim-.06,u+w/2+rim+.06,y-.16,y,.13)
      const t=y+h+rim+.1;if(hood==='flat')block(f,u-w/2-rim-.12,u+w/2+rim+.12,t,t+.16,.2,-.1,.1);if(hood==='ped'){block(f,u-w/2-rim-.16,u+w/2+rim+.16,t,t+.14,.22);drop(f,u,t+.14,w+rim*2+.36,w*.36)}
      if(cross&&!blind){block(f,u-.075,u+.075,y,y+s,-.03,-deep);block(f,u-w/2,u+w/2,y+h*.6-.07,y+h*.6+.07,-.03,-deep)}})
    if(shut)loose(shut,WOOD,()=>{for(const q of [-1,1])block(f,u+q*(w/2+rim+w/4+.04)-w/4,u+q*(w/2+rim+w/4+.04)+w/4,y+.05,y+s,.08,.02)})
    if(leaf)loose(leaf,WOOD,()=>slab(f,round?[[u-w/2,y],[u+w/2,y],...arcs(u,y+s,w,w/2,8)]:[[u-w/2,y],[u+w/2,y],[u+w/2,y+h],[u-w/2,y+h]],-.12,-.2))
    if(blind){loose(SHADE,PLAIN,()=>slab(f,round?[[u-w/2,y],[u+w/2,y],...arcs(u,y+s,w,w/2,8)]:[[u-w/2,y],[u+w/2,y],[u+w/2,y+h],[u-w/2,y+h]],.015,-.02));return []}
    if(door!=='wood')bars(f,u,y,w,s,deep,rows,cols)
    return [[f.at(u),y,round?'round':'rect',w,h,deep,door==='wood'?'door':'pane']]
  }
  /** Stones long and short in turn, dir -1 to the left, 1 to the right. */
  const teeth=(f,u,dir,y0,y1,{w=.55,h=.36,out=.03,ink=STONE}={})=>loose(ink,PLAIN,()=>{for(let y=y0,i=0;y<y1-.1;y+=h,i++){const l=i%2?w*.5:w,a=dir>0?u:u-l,b=dir>0?u+l:u,Y=Math.min(y1,y+h);k.quad(...[[a,y],[b,y],[b,Y],[a,Y]].map(([s,v])=>spot(f,s,out,v)))}})
  const framed=(f,c,y,w,h,opt={})=>{const u=f.c?f.c(c):c;for(const q of [-1,1])teeth(f,u+q*w/2,q,y-.2,y+h+.4,{w:opt.tooth||.6});loose(STONE,PLAIN,()=>k.quad(...[[u-w/2,y+h],[u+w/2,y+h],[u+w/2,y+h+.4],[u-w/2,y+h+.4]].map(([s,v])=>spot(f,s,.03,v))));return win(f,c,y,w,h,{hood:'none',rim:.08,...opt})}
  /** A dormer of stone that stands on the wall. top: 'ped', 'arc' or 'gable'; w, h: its window. */
  function dorm(f,c,y,{w=1.2,h=1.5,side=.45,foot=.5,deep=2.4,out=.03,top='ped',crest=.8,ink=STONE,kind=ASHLAR,roof=SLATES,cross=false,round=false,head=.35,vase=false}={}){
    const u=f.c?f.c(c):c,W=w+side*2,g=f.part(u-W/2,u+W/2,out),q=g.at,T=y+foot+h+head,R=T+.18+crest
    k.using({ink,kind},()=>k.solid([q(0),q(W),q(W,-deep),q(0,-deep)],y-.4,T,{openings:win(g,W/2,y+foot,w,h,{hood:'none',rim:.12,cross,round})}))
    loose(ink,PLAIN,()=>{block(g,-.12,W+.12,T,T+.18,.2,-.3,.1);for(const s of [.14,W-.14])block(g,s-.14,s+.14,y,T,.07);if(top==='ped'||top==='gable')slab(g,[[-.1,T+.18],[W+.1,T+.18],[W/2,R]],.08,-.25);if(top==='gable'||top==='ped')for(const s of [-.14,W+.14])k.beam(spot(g,s,-.03,T+.2),spot(g,W/2,-.03,R+.08),.34,.14);if(top==='arc')slab(g,arcs(W/2,T+.18,W*.96,crest,10),.08,-.25)
      if(vase)for(const s of [.1,W-.1]){const [x,z]=q(s,-.05);k.cone(x,z,.09,.16,T+.18,T+.45,6);k.cone(x,z,.16,.02,T+.45,T+.95,6)}})
    hip([q(0,-.1),q(0,-deep-1.6),q(W,-deep-1.6),q(W,-.1)],q(W/2,-.1),q(W/2,-deep-1.6),T+.1,R-.06,{over:.08,gables:[1,1],ink:roof})
  }
  const flue=(u,v,l,w,y0,y1,{ink=BRICKS,kind=BRICK,foot,footInk=WALL}={})=>{const r=e=>box(u-l/2-e,v-w/2-e,u+l/2+e,v+w/2+e);k.using({ink,kind},()=>{k.solid(r(0),foot||y0,y1);k.solid(r(.07),y1-.5,y1-.36);k.solid(r(.1),y1-.18,y1+.02)});if(foot)k.using({ink:footInk,kind:ASHLAR},()=>k.solid(r(.02),y0,foot));loose('#2f2c2a',PLAIN,()=>k.lid(r(-.14),y1+.05))}
  /** Roofs with the ridge along u or along v; e0 and e1 are the lengths of the hips at the two ends, 0 for a gable. */
  const along=(u0,v0,u1,v1,y,top,{e0=0,e1=0,mid=(v0+v1)/2,...opt}={})=>(e0||e1?hip:gabled)([P(u1,v1),P(u0,v1),P(u0,v0),P(u1,v0)],P(u1-e1,mid),P(u0+e0,mid),y,top,{over:.25,gables:[e1?0:1,e0?0:1],...opt})
  const across=(u0,v0,u1,v1,y,top,{e0=0,e1=0,mid=(u0+u1)/2,...opt}={})=>(e0||e1?hip:gabled)([P(u1,v0),P(u1,v1),P(u0,v1),P(u0,v0)],P(mid,v0+e0),P(mid,v1-e1),y,top,{over:.25,gables:[e0?0:1,e1?0:1],...opt})
  /** A roof between two gables, corners as for hip(): r lies between corners 3 and 0, s between 1 and 2. */
  function gabled(c,r,s,y,top,{over=.3,ends=.12,ink=SLATES,kind=SLATE,ridge=LEAD}={}){
    const l=Math.hypot(s[0]-r[0],s[1]-r[1]),e=[(s[0]-r[0])/l*ends,(s[1]-r[1])/l*ends],R=[r[0]-e[0],top,r[1]-e[1]],S=[s[0]+e[0],top,s[1]+e[1]]
    const low=(q,w,g)=>{const n=[-(s[1]-r[1])/l,(s[0]-r[0])/l],d=(q[0]-w[0])*n[0]+(q[1]-w[1])*n[1],h=(top-y)*over/Math.abs(d)*.25;return [q[0]+n[0]*Math.sign(d)*over+g*e[0],y-h,q[1]+n[1]*Math.sign(d)*over+g*e[1]]},down=p=>[p[0],p[1]-.14,p[2]]
    k.using({ink,kind},()=>{for(const [a,b] of [[low(c[0],r,-1),low(c[1],s,1)],[low(c[3],r,-1),low(c[2],s,1)]]){o.up(a,b,S,R);const q=[a,b,S,R].map(down);k.polygon(q);k.polygon([...q].reverse());for(const [p,z] of [[a,b],[a,R],[b,S]]){k.quad(p,z,down(z),down(p));k.quad(z,p,down(p),down(z))}}});loose(ridge,PLAIN,()=>k.beam([R[0],top+.04,R[2]],[S[0],top+.04,S[2]],.26,.2))
  }
  /** The gable walls under roofs that have no hip. */
  const end=(f,y,top,thick=.4,mid=f.long/2)=>m.gable(f,y,top,{thick,cope:null,mid})
  /** A round tower. list: [[bearing in the plan, y, w, h, options]]; ring: true makes a round window. */
  function tower(u,v,r,y0,y1,list=[],{n=36,ink=WALL,kind=ASHLAR}={}){
    const [x,z]=P(u,v),wide={},open=[];for(const [b,,w] of list)wide[b]=Math.max(wide[b]||0,w+.5)
    for(const [b,y,w,h,opt={}] of list){const f=side(x,z,Math.sqrt(r*r-wide[b]**2/4),bear(b),wide[b]),c=wide[b]/2
      if(opt.ring){open.push([f.at(c),y,'ring',w,h,.4,'pane']);loose(STONE,PLAIN,()=>m.arch(f,c,y+h/2,y+h/2,w/2,.2,.07,16,0,360));loose(PANE,PLAIN,()=>{for(let i=0;i<4;i++){const a=i*Math.PI/4;k.beam(spot(f,c+Math.cos(a)*w/2,-.2,y+h/2+Math.sin(a)*w/2),spot(f,c-Math.cos(a)*w/2,-.2,y+h/2-Math.sin(a)*w/2),.07)}})}
      else if(opt.slit)open.push([f.at(c),y,'rect',w,h,.5,'dark']);else open.push(...win(f,c,y,w,h,opt))}
    k.using({ink,kind},()=>k.solid(drum(x,z,r,Object.entries(wide).map(([b,w])=>[bear(+b),w]),n),y0,y1,{openings:open}));return [x,z]
  }
  const point=(x,z,y,h=1.6)=>loose('#4a5056',IRON,()=>{k.cone(x,z,.13,.05,y-.3,y+h*.4,7);k.cone(x,z,.05,.18,y+h*.3,y+h*.42,7);k.cone(x,z,.18,.04,y+h*.42,y+h*.56,7);k.cone(x,z,.04,.02,y+h*.5,y+h,5)})
  /** A dormer of the early Renaissance: flat pilasters, a carved panel between scrolls, a shell and points. big: two lights. */
  function rich(f,c,y,{w=1,h=2,side=.6,foot=.85,crest=2,big=false,deep=2.7,ink=STONE}={}){
    const u=f.c?f.c(c):c,W=w+side*2,T=y+foot+h+.35,q=(a,b)=>spot(f,u+a,-.08,T+.35+b);dorm(f,c,y,{w,h,side,foot,head:.35,top:'none',crest:crest*.55,cross:big,deep,ink})
    loose(ink,PLAIN,()=>{for(const s of [-1,1]){const a=u+s*(W/2-.2);block(f,a-.15,a+.15,y+.62,T-.35,.13);block(f,a-.2,a+.2,T-.35,T-.1,.2);block(f,a-.2,a+.2,y+.55,y+.8,.18);o.pinnacle(...q(s*(W/2-.12),-.05),crest*.5,.13);
        for(let i=0;i<4;i++){const g=j=>q(s*(W*.45-W*.27*Math.sin(j/4*1.57)),crest*(.42-.36*Math.cos(j/4*1.57)));k.beam(g(i),g(i+1),.16,.12)}}
      block(f,u-W/2-.1,u+W/2+.1,y+.5,y+.64,.18);block(f,u-W/2-.12,u+W/2+.12,T+.12,T+.34,.3,-.2,.18)
      const r=W*.17,p=[[-W*.36,.3],[W*.36,.3],[W*.24,.3+crest*.22],[r,.3+crest*.52],[-r,.3+crest*.52],[-W*.24,.3+crest*.22]].map(([a,b])=>[u+a,T+b]);slab(f,p,.04,-.3);block(f,u-r-.1,u+r+.1,T+.28+crest*.52,T+.4+crest*.52,.14,-.35);slab(f,arcs(u,T+.38+crest*.52,r*2,r*1.1,8),.06,-.3);o.pinnacle(...q(0,crest*.52+r*1.1-.05),crest*.4,.11)})
    loose(SHADE,PLAIN,()=>{block(f,u-W*.36,u+W*.36,y+.12,y+.46,.03);k.polygon([[0,-.2],[.17,0],[0,.24],[-.17,0]].map(([a,b])=>spot(f,u+a,.055,T+.3+crest*.27+b)))})
  }
  /** A window before a wall without openings: frame and pane. */
  const sham=(f,c,y,w,h,opt={})=>{const u=f.c?f.c(c):c;win(f,c,y,w,h,{hood:'none',rim:.13,blind:true,...opt});loose('#3a4249',GLASS,()=>k.quad(...[[u-w/2,y],[u+w/2,y],[u+w/2,y+h],[u-w/2,y+h]].map(([a,b])=>spot(f,a,.035,b))));loose(PANE,PLAIN,()=>{block(f,u-.03,u+.03,y,y+h,.05,0);for(let i=1;i<Math.round(h/.45);i++)block(f,u-w/2,u+w/2,y+h*i/Math.round(h/.45)-.02,y+h*i/Math.round(h/.45)+.02,.045,0)})}
  /** Dark lozenges in brickwork between u0 and u1, y0 and y1, but not over the holes [u0, y0, u1, y1]. */
  const diaper=(f,u0,u1,y0,y1,holes=[],{a=.42,b=.5,ink='#6e4638',out=.04}={})=>loose(ink,PLAIN,()=>{const w=.045,n=Math.round((u1-u0)/a),r=Math.round((y1-y0)/b),A=(u1-u0)/n,B=(y1-y0)/r;for(let i=0;i<n;i++)for(let j=0;j<r;j++){const x=u0+i*A,y=y0+j*B,c=x+A/2,d=y+B/2;if(holes.some(h=>c>h[0]-A/2&&c<h[2]+A/2&&d>h[1]-B/2&&d<h[3]+B/2))continue;const q=(i+j)%2?[[x,y-w],[x+A,y+B-w],[x+A,y+B+w],[x,y+w]]:[[x,y+B-w],[x+A,y-w],[x+A,y+w],[x,y+B+w]];k.quad(...q.map(([p,v])=>spot(f,p,out,v)))}})
  /** A plain house: walls, gables or hips and its roof. dir 'u' or 'v' is the direction of the ridge. */
  function block4(u0,v0,u1,v1,y0,y1,top,{dir='u',e0=0,e1=0,open=[],wall=WALL,stone=ASHLAR,mid,plinth,cope,eaves=[.18,.14],...roof}={}){
    k.using({ink:wall,kind:stone},()=>{k.solid(box(u0,v0,u1,v1),y0,y1,{openings:open});const opt=mid===undefined?undefined:mid
      const g=(f,at)=>{if(cope)m.gable(f,y1-.1,top+.2,{thick:.45,cope,copeWide:.3,mid:at});else end(f,y1-.1,top-.12,.4,at)}
      if(dir==='u'){if(!e0){const f=west(u0,v0,v1);g(f,opt===undefined?f.long/2:f.c(opt))}if(!e1){const f=east(u1,v0,v1);g(f,opt===undefined?f.long/2:f.c(opt))}}
      else{if(!e0){const f=north(v0,u0,u1);g(f,opt===undefined?f.long/2:f.c(opt))}if(!e1){const f=south(v1,u0,u1);g(f,opt===undefined?f.long/2:f.c(opt))}}})
    ;(dir==='u'?along:across)(u0,v0,u1,v1,y1,top,{e0,e1,...mid===undefined?{}:{mid},...cope?{ends:-.2}:{},...roof})
    if(plinth)k.using({ink:GREY,kind:ASHLAR},()=>k.solid(box(u0-.07,v0-.07,u1+.07,v1+.07),y0,plinth))
    if(eaves)for(const f of dir==='u'?[north(v0,u0,u1),south(v1,u0,u1)]:[east(u1,v0,v1),west(u0,v0,v1)])belt(f,[[y1-eaves[0],eaves[0],eaves[1]]])
  }
  /** A roof over a rectangle that rises in a curve: [[metres inwards, height]]. */
  const flare=(u0,v0,u1,v1,list,ink=SLATES)=>m.hood(box(u0,v0,u1,v1),list,{ink,kind:SLATE,seams:0})
  /** A wall in the plan with a coping. */
  const fence=(u0,v0,u1,v1,y0,y1,{w=.5,ink=WALL,kind=RUBBLE,cap=STONE}={})=>{const l=Math.hypot(u1-u0,v1-v0),a=-(v1-v0)/l,b=(u1-u0)/l,r=e=>ring([[u0-a*e,v0-b*e],[u1-a*e,v1-b*e],[u1+a*e,v1+b*e],[u0+a*e,v0+b*e]]);k.using({ink,kind},()=>k.solid(r(w/2),y0,y1));if(cap)loose(cap,PLAIN,()=>k.solid(r(w/2+.08),y1-.02,y1+.14))}
  const bush=(u,v,r,h,y=0,ink='#5a7a3e')=>loose(ink,LEAVES,()=>{const [x,z]=P(u,v);k.cone(x,z,r*.75,r,y,y+h*.45,9);k.cone(x,z,r,r*.45,y+h*.45,y+h*.85,9);k.cone(x,z,r*.45,.05,y+h*.85,y+h,9)})
  const hedge=(u0,v0,u1,v1,h,y=0,ink='#4f6c38')=>loose(ink,LEAVES,()=>k.solid(box(u0,v0,u1,v1),y-.2,y+h))
  const lawn=(pts,y,ink='#7f9458')=>loose(ink,CLOTH,()=>k.lid(ring(pts),y))
  return {diaper,sham,rich,north,south,east,west,P,F,box,ring,bear,block4,flare,fence,bush,hedge,lawn,teeth,framed,gabled,slab,arcs,bars,belt,win,dorm,flue,along,across,end,tower,point}
}
const W0={hood:'none',rim:.1}
/** A parapet on carved stones along a face: y is its top. */
const corbels=(m,t,f,y,a=.1,b=f.long-.1,s=1.02)=>{const {loose,block}=m;loose(STONE,PLAIN,()=>{const n=Math.round((b-a)/s),e=(b-a)/n;for(let i=0;i<=n;i++)for(let j=0;j<2;j++)block(f,Math.max(0,a+i*e-.2),Math.min(f.long,a+i*e+.2),y-1.5+j*.43,y-1.05+j*.43,.2+j*.2)});loose(STONE,ASHLAR,()=>block(f,a-.1,b+.1,y-.65,y,.5))}
/** The same round a tower. */
const crown=(k,m,x,z,r,y,n,from=0,to=360)=>{const c=Math.round(2*Math.PI*r/1.08*(to-from)/360);m.loose(STONE,PLAIN,()=>{for(let i=0;i<c;i++){const f=side(x,z,r-.02,bear(from+(to-from)*(i+.5)/c),.42);for(let j=0;j<3;j++)m.block(f,0,.42,y-1.55+j*.3,y-1.24+j*.3,.17+j*.14)}k.cone(x,z,r-.05,r+.5,y-.68,y-.65,n)});m.loose(STONE,ASHLAR,()=>k.cone(x,z,r+.5,r+.5,y-.65,y,n))}

function river(k,m,o,t){
  const {loose,block}=m,A=-16.8,B=16.4,N=-7,S=5.4,Y=12.1,mid=-.8,wr=(c,y,h,w=1.35)=>t.win(s,c,y,w,h,{...W0,rows:4,cols:4}),s=t.south(S,A,B),n=t.north(N,A,B),X=-10.7
  k.using(story(['Wing on the river','Flügel am Fluss'],['The Villequier wing was built in the second half of the 15th century. It stands on two storeys of vaulted casemates for guns and rises about 30 m above the bed of the Creuse.','Der Flügel der Villequier entstand in der zweiten Hälfte des 15. Jahrhunderts. Er steht auf zwei Geschossen gewölbter Kasematten für Geschütze und ragt etwa 30 m über das Bett der Creuse auf.']),()=>{
    const op=[];for(const u of [-14.87,-8.3,-.85,5.75,12.15])op.push(...wr(u,7.45,2.7),...wr(u,2.08,2.7));for(const u of [-14.3,-9.2,-4.2,.73,5.75,9.95])op.push([s.at(s.c(u)),-2.23,'rect',.62,1.22,.5,'dark']);for(const u of [-14.37,-9.29,.73,5.79])op.push([s.at(s.c(u)),-5.1,'rect',.35,.85,.5,'dark'])
    loose(SHADE,PLAIN,()=>{for(const u of [-14.3,-9.2,-4.2,.73,5.75,9.95])t.slab(s,[[s.c(u)-.45,-2.4],[s.c(u)+.45,-2.4],[s.c(u)+.45,-2.24],[s.c(u)-.45,-2.24]],.05,-.02)})
    // Court side: windows with stone crosses, large below and above.
    const cr=(u,y,h,w=1.4)=>op.push(...t.win(n,u,y,w,h,{...W0,cross:true,cols:4}));for(const u of [-8.8,-3.4]){cr(u,7.3,2.5);cr(u,2,2.6)}cr(10.2,7.3,2.4);cr(10.2,2.1,2.4);op.push([n.at(n.c(-6.1)),4,'round',.6,1.3,.3,'dark'])
    k.solid(box(A,N,B,S),-6.4,Y,{openings:op});k.using({ink:OLD,kind:RUBBLE},()=>k.solid(box(A-.1,-2,B+.1,S+.3),-12,-6.2));loose(GREY,PLAIN,()=>t.slab(s,[[0,-6.35],[s.long,-6.35],[s.long,-6],[0,-6]],.36,-.1))
    for(const [f,y] of [[t.west(A,N,S),18.4],[t.east(B,N,S),18.4]]){m.gable(f,Y-.1,y,{thick:.6,cope:STONE,copeWide:.35,mid:f.c(mid)})}t.sham(t.west(A,N,S),2.4,13,1,1.6)
    corbels(m,t,s,Y);corbels(m,t,n,Y,n.c(-.2),n.c(X)-.1);corbels(m,t,n,Y,.1,n.c(6.5));t.belt(n,[[6.3,.2,.12]])
    t.along(A,N,B,S,Y,18.2,{mid,ends:-.35,over:.5,ridge:LEAD})
    for(const [u,v,l] of [[-10.9,1.1,2.1],[3.7,.9,2.1]])t.flue(u,v,1.15,l,14.8,20.4,{ink:STONE,kind:ASHLAR});t.flue(15.9,.4,.95,2,16,20.4,{ink:STONE,kind:ASHLAR})
  })
  k.using(story(['Pavilions in the court','Pavillons im Hof'],['Two slim pavilions with steep roofs stand before the wing. The one in the middle holds the door above a flight of steps.','Zwei schmale Pavillons mit steilen Dächern stehen vor dem Flügel. Der mittlere enthält die Tür über einer Freitreppe.']),()=>{
    const f=t.north(-8.7,A,X),op=[...t.win(f,-13.8,7.4,1.3,2.4,{...W0,cross:true,cols:4}),...t.win(f,-13.8,2,1.3,2.5,{...W0,cross:true,cols:4})];k.solid(box(A,-8.7,X,-5),-1.6,12.3,{openings:op});for(const q of [f,t.east(X,-8.7,-7),t.west(A,-8.7,-7)])t.belt(q,[[11.95,.35,.28],[6.3,.2,.12]]);t.flare(A-.3,-9,X+.3,-2.6,[[0,12.3],[3.15,18]]);t.point(...P((A+X)/2,-5.8),17.9,1)
    const a=.6,b=5.6,V=-8,g=t.north(V,a,b),q=[...t.win(g,3.1,7.5,1.3,2.5,{...W0,cross:true,cols:4,hood:'flat'}),...t.win(g,3.1,1.5,1.3,3,{hood:'none',rim:.2,door:'wood',leaf:'#6f3f35'})];k.solid(box(a,V,b,-5),-1,12.3,{openings:q});for(const w of [g,t.east(b,V,-7),t.west(a,V,-7)])t.belt(w,[[11.95,.35,.28],[6.4,.28,.16],[5.9,.12,.08]]);loose(STONE,PLAIN,()=>{for(const s of [-1,1])block(g,g.c(3.1)+s*2.2-.22,g.c(3.1)+s*2.2+.22,1.4,11.9,.1);t.slab(g,[[g.c(3.1)-1.1,4.9],[g.c(3.1)+1.1,4.9],[g.c(3.1),5.8]],.22,-.02)});t.flare(a-.3,V-.3,b+.3,-2.4,[[0,12.3],[2.75,17.2]]);t.point(...P(3.1,-5.3),17.1,1);t.dorm(g,3.1,12.3,{w:.7,h:1,side:.2,foot:.1,head:.15,top:'gable',crest:.8,deep:1.4})
    // Terrace and steps before the door.
    k.using({ink:GREY,kind:ASHLAR},()=>{k.solid(box(X+.2,-9.8,B-2.4,N),-.6,1.35);for(let i=0;i<7;i++)k.solid(box(1.2-i*.12,-10-i*.36,5+i*.12,-9.7),-.6,1.3-i*.18)})
  })
}

function towers(k,m,o,t){
  k.using(story(['Northern river tower','Nördlicher Flussturm'],['The largest tower of the castle stands with its foot at the river. Loopholes for guns open low in its wall.','Der größte Turm der Burg steht mit dem Fuß am Fluss. Tief in seiner Mauer öffnen sich Schießscharten für Geschütze.']),()=>{
    const r=6.4,[x,z]=t.tower(-27.3,7,r,-6.2,12.3,[[200,7.5,1.35,2.6,{...W0,cross:true}],[200,2.3,1.35,2.6,{...W0,cross:true}],[200,-1.9,.6,1.5,{slit:true}],[270,7.5,1.2,2.4,{...W0,cross:true}],[325,2.3,1.2,2.4,{...W0,cross:true}],[250,-3,.5,1,{slit:true}],[150,-3,.5,1,{slit:true}]],{n:40})
    k.using({ink:OLD,kind:RUBBLE},()=>k.cone(x,z,r+.55,r+.12,-12,-6.2,40));m.loose(GREY,PLAIN,()=>k.cone(x,z,r+.15,r+.02,-6.2,-5.9,40));crown(k,m,x,z,r,12.4,40);o.bell(x,z,[[r+.75,12.35],[r*.72,14.4],[.06,19.4]],{n:36});t.point(x,z,19.2,1.1);t.flue(-23.3,8.6,1,.9,13,16.6,{ink:STONE,kind:ASHLAR})
  })
  k.using(story(['Southern river tower','Südlicher Flussturm'],['This tower guards the corner between the river and the bridge to the village.','Dieser Turm sichert die Ecke zwischen dem Fluss und der Brücke zum Dorf.']),()=>{
    const r=6.05,[x,z]=t.tower(21.3,4.5,r,-6.2,12.2,[[186,7.8,1.55,2.8,{...W0,cols:4,rows:4}],[186,2.4,1.55,3,{...W0,cols:4,rows:5}],[100,7.8,1.4,2.7,{...W0,cols:4,rows:4}],[100,2.4,1.4,2.8,{...W0,cols:4,rows:5}],[140,-3,.5,1,{slit:true}],[215,-3,.5,1,{slit:true}],[238,4.6,.5,.8,{slit:true}]],{n:40})
    k.using({ink:OLD,kind:RUBBLE},()=>k.cone(x,z,r+.6,r+.12,-12,-6.2,40));m.loose(GREY,PLAIN,()=>k.cone(x,z,r+.15,r+.02,-6.2,-5.9,40));crown(k,m,x,z,r,12.3,40);o.bell(x,z,[[r+.75,12.25],[r*.72,14.2],[.06,19.2]],{n:36});t.point(x,z,19,2.4)
  })
}

function low(k,m,o,t){
  const {loose}=m
  k.using(story(['Low building in the north','Niedriger Bau im Norden'],['A lower building under a sloping roof joins the northern tower to the wing. A third wing towards the gardens has gone.','Ein niedrigerer Bau unter einem schrägen Dach verbindet den nördlichen Turm mit dem Flügel. Ein dritter Flügel zu den Gärten hin ist verschwunden.']),()=>{
    const A=-25.8,B=-16.8,N=-6.4,S=5.2,lo=3.6,hi=12,at=v=>lo+(hi-lo)*(v-N)/(S-N),n=t.north(N,A,B),s=t.south(S,A,B),w=t.west(A,N,S)
    k.solid(box(A,N,B,S),-6.4,lo,{openings:[...t.win(s,-20.6,2.14-.7,1.3,2.0,{...W0,cross:true,cols:4}),[s.at(s.c(-18.5)),-2.2,'rect',.6,1.2,.4,'dark'],[n.at(n.c(-18.4)),-.5,'round',1.3,2.5,.35,'door'],...t.win(w,-4,.2,.9,1.4,{...W0})]});k.solid(box(A,S-.7,B,S),lo-.1,hi,{});k.using({ink:OLD,kind:RUBBLE},()=>k.solid(box(A,S-3,B,S+.3),-12,-6.2))
    k.using({ink:WALL,kind:ASHLAR},()=>{const p=[spotAt(A,lo-.1,N),spotAt(A,lo-.1,S),spotAt(A,hi,S),spotAt(A,lo,N)];k.polygon(p);k.polygon([...p].reverse())})
    k.using({ink:SLATES,kind:SLATE},()=>{const q=[[A-.3,at(N-.3)+.1,N-.3],[A-.3,at(S+.2)+.1,S+.2],[B,at(S+.2)+.1,S+.2],[B,at(N-.3)+.1,N-.3]].map(([u,y,v])=>spotAt(u,y,v));k.quad(q[3],q[0],q[1],q[2]);k.quad(...q.map(([x,y,z])=>[x,y-.15,z]).reverse().slice(0,4))});t.belt(s,[[11.7,.35,.2]]);t.sham(s,-20.7,6,.65,1.3);t.sham(n,-22.5,.6,1,1.4)
    t.flue(-22.4,-2.6,.75,.8,6,9.6,{ink:STONE,kind:ASHLAR});t.flue(-20.6,2.7,.8,1.3,8.5,12.9,{ink:STONE,kind:ASHLAR})
  })
}

function stairs(k,m,o,t){
  const {loose}=m
  k.using(story(['Stair tower','Treppenturm'],['A tower with several sides stands in the corner of the court, where the two wings meet.','Ein vieleckiger Turm steht in der Hofecke, wo die beiden Flügel zusammentreffen.']),()=>{
    const [x,z]=E.P(5.2,4.4),r=3.45,pts=Array.from({length:8},(_,i)=>{const a=(i+.5)*Math.PI/4;return [5.2+Math.cos(a)*r,4.4+Math.sin(a)*r]}),n=t.north(4.4-r*Math.cos(Math.PI/8),3.9,6.5),op=[[n.at(1.3),.5,'round',1.05,2.2,.35,'dark'],[n.at(1.3),4.6,'rect',.45,.9,.35,'dark'],[n.at(1.3),8,'rect',.45,.9,.35,'dark'],[n.at(1.3),11.4,'rect',.45,.9,.35,'dark']];k.solid(E.ring(pts),-4,14.4,{openings:op})
    loose(STONE,PLAIN,()=>{m.arch(n,1.3,.5,2.2,.55,.18,.1,8);k.cone(x,z,r-.1,r+.28,14,14.4,8)});k.using({ink:SLATES,kind:SLATE},()=>{const at=(i,q,y)=>{const a=(i+.5)*Math.PI/4;return [...E.P(5.2+Math.cos(a)*q,4.4+Math.sin(a)*q)].reduce((p,c,j)=>j?[p[0],y,c]:[c],[])};for(let i=0;i<8;i++){const a=at(i,r+.45,14.3),b=at(i+1,r+.45,14.3),c=at(i+1,.06,19.2),d=at(i,.06,19.2);o.up(a,b,c,d)}});t.point(x,z,19.1,1.1)
    // Flat roofs of lead between the stair, the southern tower and the wing.
    k.solid(E.ring([[-3.5,-.2],[2.5,-.2],[2.5,8],[-3.5,8]]),-6.5,13.2,{openings:[...t.win(t.south(8,-3.5,2.5),.9,7.6,1.1,2.1,{...W0,cross:true}),...t.win(t.south(8,-3.5,2.5),.9,2.6,1.1,2.1,{...W0,cross:true})]});t.belt(t.south(8,-3.5,2.5),[[12.75,.45,.25]]);k.using({ink:LEAD,kind:CLOTH},()=>k.lid(E.box(-3.6,-.2,2.6,8.1),13.26))
  })
}

function entrance(k,m,o,t){
  const {loose,block}=m,A=8,B=33.6,N=3.2,S=10.7,Y=11.1,n=t.north(N,A,B),s=t.south(S,A,B)
  k.using(story(['Entrance wing','Eingangsflügel'],['The southern wing held the gatehouse towards the bridge and the village. The entrance was moved to the north in the 19th century. From 1906 the architect Henri Lafargue restored this Aumont wing.','Der Südflügel enthielt das Torhaus zur Brücke und zum Dorf. Der Eingang wurde im 19. Jahrhundert nach Norden verlegt. Ab 1906 restaurierte der Architekt Henri Lafargue diesen Aumont-Flügel.']),()=>{
    const op=[],cr=(f,u,y,w,h,x={})=>op.push(...t.win(f,u,y,w,h,{hood:'none',rim:.16,cross:true,cols:4,...x}));for(const u of [13.6,20.6]){cr(n,u,2,1.4,2.8);cr(n,u,8.1,1.5,1.6);op.push([n.at(n.c(u)),6.1,'rect',.4,.75,.3,'dark'])}cr(n,27.7,8.2,1.1,1.6);op.push([n.at(n.c(27.6)),5.2,'rect',.5,1.2,.3,'dark'],...t.win(n,27.8,1.5,1.05,2.4,{round:true,hood:'none',rim:.22,door:'wood',leaf:'#8a3a33'}),[n.at(n.c(9.6)),1.1,'rect',.4,.5,.3,'dark'])
    for(const u of [26,30.4]){cr(s,u,7.8,1.2,2);cr(s,u,2.9,1.2,2.2);op.push([s.at(s.c(u)),-.9,'rect',.45,.9,.4,'dark'])}
    k.solid(E.box(A,N,B,S),-4.2,Y,{openings:op});t.belt(n,[[Y-.32,.32,.28],[1.1,.18,.14]]);t.belt(s,[[Y-.32,.32,.26]]);k.using({ink:OLD,kind:RUBBLE},()=>k.solid(E.box(24,S-1,32,S+.2),-6,-2));loose(STONE,PLAIN,()=>m.arch(n,n.c(13.6),5.1,5.1,1.7,.14,.05,12))
    for(const f of [t.west(A,N,S),t.east(B,N,S)])m.gable(f,Y-.1,15.9,{thick:.5,cope:STONE,copeWide:.3,mid:f.c(7.2)});t.along(A,N,B,S,Y,15.8,{mid:7.2,ends:-.3,over:.35})
    // Gothic dormers with pinnacles.
    for(const u of [13.6,20.6]){t.dorm(n,u,Y,{w:1.05,h:1.5,side:.35,foot:.35,head:.2,top:'gable',crest:1.7,cross:true,deep:2.2});loose(STONE,PLAIN,()=>{const c=n.c(u);for(const q of [-.95,.95])o.pinnacle(...o.spot(n,c+q,.05,Y+1.2),2.5,.15);o.pinnacle(...o.spot(n,c,.02,Y+3.8),1.2,.16);for(const q of [-1,1])for(let i=1;i<5;i++){const [x,y,z]=o.spot(n,c+q*.95*(1-i/5),.02,Y+2.2+1.75*i/5);k.cone(x,z,.05,.14,y,y+.15,5);k.cone(x,z,.14,.03,y+.15,y+.32,5)}})}
    // Pavilion at the end of the wing, with a door above some steps.
    const a=30,b=33.8,V=.9,f=t.north(V,a,b);k.solid(E.box(a,V,b,N+1),-1,11.3,{openings:[[f.at(1.9),6.5,'rect',.5,1.1,.3,'dark']]});for(const q of [f,t.west(a,V,N),t.east(b,V,N)])t.belt(q,[[11,.3,.2]]);t.flare(a-.25,V-.25,b+.25,V+4,[[0,11.3],[2.1,16.6]]);t.point(...E.P(31.9,V+1.9),16.5,.9)
    k.using({ink:GREY,kind:ASHLAR},()=>{k.solid(E.box(10,.9,28.6,N),-.5,1.15);for(let i=0;i<5;i++)k.solid(E.box(28.4+i*.32,1.2,28.9+i*.32,N),-.5,1.1-i*.2)})
    t.flue(19.8,7.9,1,1.5,14,17.9,{ink:BRICKS});t.flue(12,8.2,.8,1,13.5,17.6,{ink:BRICKS});t.flue(32.6,6.6,1,2,14,18,{ink:STONE,kind:ASHLAR})
  })
  k.using(story(['Towers of the gate','Tortürme'],['Two round towers stood on both sides of the old entrance. Their low roofs carry slim points.','Zwei Rundtürme standen zu beiden Seiten des alten Eingangs. Ihre flachen Dächer tragen schlanke Spitzen.']),()=>{
    k.solid(E.box(9.5,10,20,12.3),-4.6,10.9,{});const g=t.south(12.3,9.5,20),c=g.long/2;loose(SHADE,PLAIN,()=>t.slab(g,[[c-1.3,-2.6],[c+1.3,-2.6],...t.arcs(c,1,2.6,1.3,12)],.03,-.02));loose(STONE,PLAIN,()=>{m.arch(g,c,-2.6,1,1.35,.3,.12,12);for(const q of [-1.9,1.9])block(g,c+q-.12,c+q+.12,-1,6.5,.08)});t.sham(g,14.75,7.6,1.2,1.9);corbels(m,t,g,11,3.6,7,.9);t.along(9.5,9,20,12.3,10.9,13.2,{mid:9.2,over:.5})
    for(const [u,l] of [[9.2,[[215,7.6,.7,1.7,W0],[190,3,.4,.8,{slit:true}],[250,.5,.4,.8,{slit:true}]]],[19.9,[[170,7.6,.7,1.7,W0],[120,3,.9,1.6,W0],[190,.5,.4,.8,{slit:true}]]]]){const r=3.4,q=t.tower(u,12.4,r,-5.2,10.7,l.map(([a,...x])=>[a,...x]),{n:34}),[x,z]=q;crownE(k,m,x,z,r,10.8);o.bell(x,z,[[r+.7,10.75],[r*.72,12.1],[1.25,13.5],[.05,19]],{n:30});t.point(x,z,18.8,1);k.using({ink:OLD,kind:RUBBLE},()=>k.cone(x,z,r+.35,r+.08,-7,-2.6,34));t.flue(u+(u<12?1.9:-1.9),13.4,.75,.75,11.5,14.8,{ink:STONE,kind:ASHLAR})}
  })
  k.using(story(['Eastern tower','Ostturm'],['The tower at the eastern corner has lost its cone and ends in a flat roof.','Der Turm an der Ostecke hat seinen Kegel verloren und endet in einem flachen Dach.']),()=>{
    const r=4.75,[x,z]=t.tower(36.6,6.9,r,-5.5,10.7,[[10,8,1.1,1.7,{...W0,cross:true}],[10,4.8,1.1,1.7,{...W0,cross:true}],[10,1.4,1.1,1.7,{...W0,cross:true}],[110,7.6,1.1,2,{...W0,cross:true}],[110,2.8,1.1,2,{...W0,cross:true}],[165,5,1.1,1.8,{...W0,cross:true}],[150,-1,.5,1,{slit:true}]],{n:36});loose(STONE,PLAIN,()=>{k.cone(x,z,r,r+.25,10.35,10.7,36);k.cone(x,z,r+.25,r+.25,10.7,11,36)});loose(LEAD,CLOTH,()=>k.cone(x,z,r+.25,.05,11,11.35,36));k.using({ink:OLD,kind:RUBBLE},()=>k.cone(x,z,r+.4,r+.08,-7,-2.4,36));t.flue(33.6,8.7,.8,1.2,10.5,13.6,{ink:STONE,kind:ASHLAR})
  })
}
const crownE=(k,m,x,z,r,y)=>crown(k,m,x,z,r,y,34)

function garden(k,m,o,t,g){
  const {loose}=m
  k.using(story(['Court and park','Hof und Park'],['The court measures about 40 m on each side. The castle was partly destroyed in 1794 and restored from 1829 by Raoul de Croy, who had a landscape park planted around 1830.','Der Hof misst auf jeder Seite etwa 40 m. Die Burg wurde 1794 teilweise zerstört und ab 1829 von Raoul de Croy wiederhergestellt, der um 1830 einen Landschaftspark anlegen ließ.']),()=>{
    const c=[-2.6,-25.2],[x,z]=P(...c),y=g(...c);loose(STONE,ASHLAR,()=>{k.cone(x,z,2,2,y-.3,y+.7,8);k.cone(x,z,.55,.45,y+.5,y+2.2,6);k.cone(x,z,.45,.6,y+2.2,y+2.45,6)});loose('#7f978f',WATER,()=>k.cone(x,z,1.75,.02,y+.72,y+.73,8))
    const star=(r,h,w)=>{const p=Array.from({length:4},(_,i)=>{const a=i*Math.PI/2;return [c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r]});loose('#4f6c38',LEAVES,()=>p.forEach((a,i)=>{const b=p[(i+1)%4],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/l*w/2,ny=-(b[0]-a[0])/l*w/2;k.solid(ring([[a[0]+nx,a[1]+ny],[b[0]+nx,b[1]+ny],[b[0]-nx,b[1]-ny],[a[0]-nx,a[1]-ny]]),y-.2,y+h)}))};star(6.4,.45,.5);star(4.4,.35,.4)
    for(const [u,v] of [[-8.6,-21.3],[-6,-19.4],[1.2,-19.4],[3.4,-21.5],[-8.6,-29],[3.4,-29]])t.bush(u,v,.75,1.5,g(u,v)-.05);t.hedge(-22.8,-23.5,-19.6,-15.5,.9,g(-21,-19));t.bush(-20.6,-11,2.4,3,g(-20.6,-11)-.1,'#4c6636')
    // A wall of the forecourt between the entrance wing and the road.
    for(let i=0;i<8;i++)t.bush(-14+i*3.6,9.2+(i%3)*.8,1.2+(i%2)*.4,1.8,g(-14+i*3.6,9.2)-.2,'#5b7a3c')
  })
}

export const castle=surveyed({
  id:'laguerche',name:['Château de La Guerche','Burg La Guerche'],place:['La Guerche, France','La Guerche, Frankreich'],spot:[0.7298,46.884],zero:57,survey:200,office:'fr',park:132,reach:230,woods:[60,0.2],themes:[['4',['Late Middle Ages','Spätmittelalter']]],
  clear:(x,z)=>Math.hypot(x,z)>198||clearOf([ring([[-37,-10],[-37,24],[34,24],[34,-12],[14,-32],[-22,-34],[-22,-10]]),E.ring([[-6,-2],[-6,20],[44,20],[44,3],[30,-1]])])(x,z),
  look:{loose:true,wall:['#e2d9c6',6],trim:'#ece6d6',roof:['#8d6a58',SLATE],windows:{wide:0.95,high:1.3,every:4,story:2.9},parts:[]},
  more,
  about:['The ground, the trees and the outlines and heights of all buildings come from the laser survey of the French mapping agency. The front on the river is drawn window by window after a photograph. The court and the side to the village follow pictures of the miniature in the park Mini-Châteaux at Amboise, as no free photograph shows them; their windows and doors, the points of the gate towers and the blocked gate are therefore only approximate. The laser missed the tips of the roofs; their heights are taken from photographs. The inside with its casemates is not shown.','Gelände, Bäume sowie Umrisse und Höhen aller Bauten stammen aus der Laservermessung des französischen Kartenamts. Die Front am Fluss ist nach einer Fotografie Fenster für Fenster gezeichnet. Hof und Dorfseite folgen Bildern der Miniatur im Park Mini-Châteaux in Amboise, da keine freie Fotografie sie zeigt; ihre Fenster und Türen, die Spitzen der Tortürme und das vermauerte Tor sind daher nur angenähert. Die Dachspitzen hat der Laser verfehlt; ihre Höhen sind Fotografien entnommen. Das Innere mit den Kasematten fehlt.'],
  stages:[[2026,['Today','Heute'],['Two wings and their towers above the Creuse.','Zwei Flügel und ihre Türme über der Creuse.']]],
  mini:{view:[spotAt(4,2,2),bear(205),16,95],foot:-10},home:[spotAt(2,2,4),bear(200),13,82],cover:[spotAt(2,4,4),bear(196),8,66],table:[...P(5,-7),37,bear(196)],
  sights:[[['Front on the river','Flussfront'],spotAt(-2,3,5),bear(178),5,66],[['Northern river tower','Nördlicher Flussturm'],spotAt(-26,6,7),bear(215),6,40],[['Court','Hof'],spotAt(6,4.5,-9),bear(-24),14,31],[['Entrance wing from the court','Eingangsflügel vom Hof'],spotE(19,7,3),bear(268),9,34],[['Stair tower','Treppenturm'],spotE(5,9,3),bear(-50),10,34],[['Towers of the gate','Tortürme'],spotE(15,7,12),bear(98),7,42],[['From above','Von oben'],spotAt(5,0,-10),bear(160),50,120]],
  story:[['A castle at this place is known from 1095. Little of it survives.','Eine Burg an dieser Stelle ist seit 1095 bekannt. Von ihr ist wenig erhalten.'],
    ['The present castle was built for the Villequier family between about 1450 and 1500, with four sides round a square court.','Die heutige Burg wurde zwischen etwa 1450 und 1500 für die Familie Villequier gebaut, mit vier Seiten um einen quadratischen Hof.'],
    ['In 1794 it was partly destroyed. Raoul de Croy and his heirs restored it from 1829. Its front walls and roofs have been protected since 1944.','1794 wurde sie teilweise zerstört. Raoul de Croy und seine Erben stellten sie ab 1829 wieder her. Fassaden und Dächer stehen seit 1944 unter Schutz.']],
  sources:[['French ministry of culture: Château de La Guerche (POP, PA00097772)','https://www.pop.culture.gouv.fr/notice/merimee/PA00097772'],['Touraine Loire Valley: Château de la Guerche','https://www.tourainevaldeloire.com/en/offers/chateau-de-la-guerche-la-guerche-en-5153663/']]
})
