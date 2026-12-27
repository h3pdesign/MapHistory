import {pave,surveyed} from './survey.js'
import {drum,mason,side} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,GLASS,IRON,LEAVES,PLAIN,RUBBLE,SLATE,WATER,WOOD,within} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the front to the east, v from the rock
// through the house and the terrace to the garden in the south. The zero lies 68 m above the sea, the terrace.
const D=turned(0,10,95.5),{P,ring,box,bear}=D
const WALL='#e8e1d0',STONE='#f1ebde',SHADE='#cfc5ae',PANE='#7a4a4c',SLATES='#59616c',LEAD='#8a94a0',BRICKS='#b5705c',GREY='#d6cebb',OLD='#d3c8ae',PLASTER_='#d2c2a6',ROCK='#d6bf92',GREEN='#4c7a5a',SAND='#d2bc98'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-12.5,-6.3],[-14.3,12.6],[30.5,17.0],[32.3,-2.0]],[[4.2,39.5],[3.4,47.5],[11.4,48.3],[12.2,40.3]]]
const story=(name,text)=>({item:{name,text}}),spotAt=(u,y,v)=>{const [x,z]=P(u,v);return [x,y,z]}
const low=f=>(x,z,natural)=>Math.min(natural,f)
const LEVEL=[[box(15.8,-9.6,28.6,1.8),low(6.4)],[ring([[-34,8],[-34,17],[24,17],[24,8]]),low(-5.35)],[ring([[-41,8.4],[-41,8.6],[24,8],[24,2.4],[18,2.4],[18,-13.6],[9,-15.4],[-6,-14.6],[-15,-14.2],[-20,-11.8],[-21.5,-6],[-21.8,0],[-24,.4],[-30,2.2],[-36,5.4]]),low(-.03)]]

function more(k,ground,p,data){
  for(const r of [[-13.4,26,17.4,28],[-13.6,26,-11.6,56.5],[15.4,26,17.4,56.5],[-20,54.6,17.4,56.8],[.6,23,2.8,56],[-13,39.4,17,41.4],[-1.6,37.6,4.6,43.2]])pave(data,box(...r));pave(data,ring([[-34,5],[-32,10],[24,10],[24,2],[14,1],[-12,1],[-12,-6],[-19,-10],[-20,1]]))
  k.using({ink:WALL,kind:ASHLAR},()=>{
    const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o,D),g=(u,v)=>ground(...P(u,v))
    house(k,m,o,t);stair(k,m,o,t);back(k,m,o,t);rock(k,m,o,t,g);terrace(k,m,o,t,g);garden(k,m,o,t,g)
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
const W0={hood:'none',rim:.1},A=-11.1,B=15.2,N=-8.4,S=.95,Y=11.35,R=18.4,MID=-4.75

/** A dormer with pilasters under a gable that curves in at both sides and ends in a vase. */
function curved(k,m,o,t,f,c,y){
  const {loose,block}=m,w=1.68,W=2.42,u=f.c(c),T=y+2.8;t.dorm(f,c,y,{w,h:1.75,side:.37,foot:.16,head:.35,top:'none',crest:1.4,cross:true,deep:3.4})
  loose(STONE,PLAIN,()=>{for(const s of [-1,1]){const a=u+s*(W/2-.17);block(f,a-.14,a+.14,y+.1,y+1.9,.12);block(f,a-.19,a+.19,y+1.86,y+2.06,.2);block(f,a-.17,a+.17,y+2.1,y+2.5,.1);o.pinnacle(...o.spot(f,u+s*(W/2+.02),.02,T-.02),.95,.12)}block(f,u-W/2-.06,u+W/2+.06,y+2.06,y+2.18,.18);block(f,u-W/2-.14,u+W/2+.14,T-.28,T,.28)
    const p=[];for(let i=0;i<=8;i++){const q=i/8;p.push([W*.5*(1-q)**1.25+.16,T+1.3*(q**1.35)])}t.slab(f,[...p.map(([a,b])=>[u+a,b]),...[...p].reverse().map(([a,b])=>[u-a,b])],.06,-.32)
    for(const s of [-1,1])for(let i=0;i<8;i++){k.beam(o.spot(f,u+s*p[i][0],-.04,p[i][1]),o.spot(f,u+s*p[i+1][0],-.04,p[i+1][1]),.34,.12);if(i%2)k.cone(...(([x,,z])=>[x,z])(o.spot(f,u+s*p[i][0],-.04,0)),.1,.03,p[i][1]+.03,p[i][1]+.26,5)}
    block(f,u-.3,u+.3,T+1.28,T+1.42,.14,-.4);const [x,,z]=o.spot(f,u,-.12,0);for(const [a,b,c0,d] of [[.12,.3,1.42,1.62],[.3,.26,1.62,1.85],[.26,.06,1.85,2.1],[.06,.13,2.1,2.25],[.13,.02,2.25,2.6]])k.cone(x,z,a,b,T+c0,T+d,8)})
  loose(SHADE,PLAIN,()=>{const [x,,z]=o.spot(f,u,.07,0);k.polygon(Array.from({length:10},(_,i)=>{const a=i*.628;return o.spot(f,u+Math.cos(a)*.27,.075,T+.5+Math.sin(a)*.27)}))})
}

function house(k,m,o,t){
  const {loose,block}=m,s=t.south(S,A,B),n=t.north(N,A,B),w=t.west(A,N,S),e=t.east(B,N,S),X=[-8.2,-.3,5.65,11.7]
  k.using(story(['House','Wohnhaus'],['Charles VIII had gardens laid out here. In 1505 Louis XII gave the place to his gardener Pacello for a yearly rent: a bouquet of orange blossom. The Cardinal of Lorraine bought it in 1559 and had the front of the house rebuilt.','Karl VIII. ließ hier Gärten anlegen. 1505 gab Ludwig XII. den Ort seinem Gärtner Pacello gegen eine jährliche Pacht: einen Strauß Orangenblüten. Der Kardinal von Lothringen kaufte ihn 1559 und ließ die Front des Hauses neu bauen.']),()=>{
    const op=[],ear=(c,y,h,wd=1.66)=>{const u=s.c(c);op.push(...t.win(s,c,y,wd,h,{...W0,cross:false,cols:4,rows:6,sill:false}));loose(STONE,PLAIN,()=>{block(s,u-.09,u+.09,y,y+h,.02,-.24);for(const q of [1/3,2/3])block(s,u-wd/2,u+wd/2,y+h*q-.07,y+h*q+.07,.02,-.24)
        for(const q of [-1,1]){block(s,u+q*(wd/2+.26)-.13,u+q*(wd/2+.26)+.13,y-.1,y+h+.12,.07);const a=u+q*(wd/2+.27);for(let i=0;i<3;i++)block(s,a-.15-i*.03,a+.15+i*.03,y+h+.04+i*.1,y+h+.14+i*.1,.12+i*.05)}
        block(s,u-wd/2-.55,u+wd/2+.55,y+h+.34,y+h+.44,.22);block(s,u-wd/2-.45,u+wd/2+.45,y+h+.14,y+h+.34,.07)})}
    for(const u of X){ear(u,6.02,3.66);ear(u,.95,3.4)}
    // The narrow window with its shell gable, and the door below under a carved panel.
    op.push(...t.win(s,-4.25,6.05,.96,1.72,{hood:'none',rim:.14,leaf:'#94606a'}),...t.win(s,-4.35,.05,1.45,2.4,{hood:'none',rim:.16,door:'wood',leaf:'#80484e'}))
    loose(STONE,PLAIN,()=>{const u=s.c(-4.25);for(const q of [-1,1]){block(s,u+q*.72-.1,u+q*.72+.1,5.98,7.85,.13);block(s,u+q*.72-.16,u+q*.72+.16,7.8,8,.2);o.pinnacle(...o.spot(s,u+q*.68,.1,8.62),.55,.08)}block(s,u-.95,u+.95,8,8.1,.24);block(s,u-.78,u+.78,8.1,8.45,.1);block(s,u-.98,u+.98,8.45,8.6,.28);t.slab(s,t.arcs(u,8.6,1.25,.62,10),.12,-.02);for(let i=1;i<6;i++){const a=i*Math.PI/6;k.beam(o.spot(s,u,.14,8.63),o.spot(s,u+Math.cos(a)*.6,.14,8.63+Math.sin(a)*.58),.07)}o.pinnacle(...o.spot(s,u,.08,9.15),.7,.09);block(s,u-.8,u+.8,5.72,5.86,.2);block(s,u-.55,u+.55,5.5,5.72,.12)
      for(const c of [-4.35,9]){const v=s.c(c);block(s,v-1.2,v+1.2,3.4,3.58,.26);block(s,v-1.05,v+1.05,2.85,3.4,.08);block(s,v-1.2,v+1.2,2.72,2.85,.2);for(const q of [-1,1])block(s,v+q*1-.12,v+q*1+.12,2.5,2.72,.16)}})
    loose(SHADE,PLAIN,()=>{for(const c of [-4.35,9]){const v=s.c(c);for(let i=-3;i<4;i++){const q=v+i*.27;t.slab(s,[[q-.1,3.12],[q,2.97],[q+.1,3.12],[q,3.27]],.11,.05)}}})
    k.solid(box(A,S-.4,B,S),-1.5,Y,{openings:op});k.using({ink:PLASTER_,kind:PLAIN},()=>k.solid(box(A,N,B,S-.38),-1.5,Y,{openings:[...[-8,-1.5,5].flatMap(u=>[...t.win(n,u,6.2,1.4,2.8,{...W0,cross:true,cols:4}),...t.win(n,u,1.2,1.3,2.4,{...W0,cross:true,cols:4})]),...t.win(w,-1.6,6.3,.75,1.4,W0),...t.win(w,-3,1.4,.75,1.4,W0)]}))
    // Two string courses and the rich cornice: beads, a garland of fruit and a plaited band.
    t.belt(s,[[5.72,.16,.14],[4.72,.16,.14],[.25,.3,.08]]);loose(STONE,PLAIN,()=>{const L=s.long;block(s,0,L,9.95,10.08,.12);block(s,0,L,10.42,10.52,.16);block(s,0,L,10.92,11.02,.26);block(s,-.05,L+.05,11.12,Y+.06,.46,-.2,.34)
      for(let u=.2;u<L-.1;u+=.44){block(s,u-.12,u+.12,11.02,11.13,.34);k.cone(...(([x,,z])=>[x,z])(o.spot(s,u,.1,0)),.1,.15,10.12,10.26,5);k.cone(...(([x,,z])=>[x,z])(o.spot(s,u,.1,0)),.15,.06,10.26,10.4,5)}
      for(let u=.1;u<L-.5;u+=.5){k.beam(o.spot(s,u,.14,10.56),o.spot(s,u+.5,.14,10.88),.09,.07);k.beam(o.spot(s,u,.14,10.88),o.spot(s,u+.5,.14,10.56),.09,.07)}})
    for(const q of [0,1])for(const [y0,y1] of [[.6,4.7],[5.9,9.9]])loose(STONE,PLAIN,()=>block(s,q?s.long-.42:0,q?s.long:.42,y0,y1,.06));loose(STONE,PLAIN,()=>{for(const u of X)for(const q of [-1.55,1.55])block(s,s.c(u)+q-.06,s.c(u)+q+.06,4.9,5.7,.05)})
    loose(SHADE,PLAIN,()=>{for(const u of [-8.2,-.3,5.65]){const c=s.c(u);t.slab(s,[[c-.2,5.5],[c-.2,5.2],[c,5],[c+.2,5.2],[c+.2,5.5]],.08,-.02)}})
    loose('#7d4a4f',IRON,()=>{for(const u of [A+.15,2.55]){const c=s.c(u);k.beam(o.spot(s,c,.12,.1),o.spot(s,c,.12,9.9),.12);k.beam(o.spot(s,c,.12,9.9),o.spot(s,c,.46,11.1),.12)}})
    // Gables with leaves of stone on their edges.
    k.using({ink:PLASTER_,kind:PLAIN},()=>{for(const f of [w,e]){const c=f.c(MID);m.gable(f,Y-.1,R+.35,{thick:.5,cope:STONE,copeWide:.32,mid:c});for(const q of [0,1])t.teeth(f,q?f.long:0,q?-1:1,.2,Y-.2,{w:.75,h:.42});loose(STONE,PLAIN,()=>{for(const a of [0,f.long])for(let i=1;i<12;i++){const q=i/12,[x,y,z]=o.spot(f,a+(c-a)*q,-.1,Y+(R+.3-Y)*q);k.cone(x,z,.08,.2,y+.05,y+.25,5);k.cone(x,z,.2,.04,y+.25,y+.45,5)}o.pinnacle(...o.spot(f,c,-.1,R+.3),1.3,.17)})
      t.sham(f,-3.7,12.5,1.35,1.9,{cross:true});t.teeth(f,f.c(-3.7)-.8,-1,12.3,14.7,{w:.5});t.teeth(f,f.c(-3.7)+.8,1,12.3,14.7,{w:.5})}})
    t.along(A,N,B,S,Y,R,{mid:MID,ends:-.3,over:.4,ridge:LEAD});loose('#c9ced4',PLAIN,()=>{for(let u=A+.5;u<B;u+=.42){const [x,z]=P(u,MID);k.cone(x,z,.05,.08,R+.05,R+.25,4)}})
    for(const u of X)curved(k,m,o,t,s,u,Y+.05)
    t.flue(-6.2,MID-.6,.95,.6,16.4,20);t.flue(1.7,MID+.8,1.15,1,16.4,19.8);t.flue(.75,MID-.2,.8,.7,17.4,19.6);t.flue(B-.75,-.3,.6,1.1,11.8,16.2);loose('#c96f4f',PLAIN,()=>{for(const [u,v,y] of [[-6.45,MID-.6,20],[-5.95,MID-.6,20],[B-.75,-.6,16.2]]){const [x,z]=P(u,v);k.cone(x,z,.13,.1,y,y+.6,8)}})
    loose('#2f3336',IRON,()=>{const f=s,c=.5;k.beam(o.spot(f,c,.05,4.4),o.spot(f,c,1.6,4.6),.06);k.beam(o.spot(f,c,.05,3.6),o.spot(f,c,1.1,4.5),.05);const [x,,z]=o.spot(f,c,1.6,0);k.cone(x,z,.14,.24,3.5,4.1,6);k.cone(x,z,.27,.05,4.1,4.4,6)})
  })
}

const oct=(u,v,r)=>Array.from({length:8},(_,i)=>{const a=-(i+.5)*Math.PI/4;return [u+Math.cos(a)*r,v+Math.sin(a)*r]})
function stair(k,m,o,t){
  const {loose,block}=m,C=[-10.6,-9.9],r=2.95,ring8=oct(...C,r),y1=11.3
  k.using(story(['Stair tower','Treppenturm'],['The spiral stair rises in a tower with eight sides behind the western gable.','Die Wendeltreppe steigt in einem achteckigen Turm hinter dem westlichen Giebel auf.']),()=>{
    const op=[],faces=ring8.map((a,i)=>D.F(...ring8[(i+1)%8],...a)).map((f,i)=>{const [x,z]=f.at(f.long/2),[c,d]=P(...C),[p,q]=f.at(f.long/2,.5);return Math.hypot(p-c,q-d)>Math.hypot(x-c,z-d)?f:D.F(...ring8[i],...ring8[(i+1)%8])});faces.forEach((f,i)=>{const [x,z]=f.at(f.long/2),[a,b]=P(-20,z*0-3),west=Math.hypot(x-P(-20,-6)[0],z-P(-20,-6)[1])<8.4;t.belt(f,[[y1-.3,.3,.22],[7.6,.16,.12],[2.7,.16,.12]]);for(const q of [0,1])t.teeth(f,q?f.long:0,q?-1:1,.2,y1-.4,{w:.45,h:.42});if(west){op.push(...t.win(f,f.long/2,9,.65,.95,W0),...t.win(f,f.long/2,4.7,.95,2.4,{hood:'flat',rim:.3,cols:2,rows:4}));loose(STONE,PLAIN,()=>{block(f,f.long/2-.35,f.long/2+.35,3.4,4.1,.08);block(f,f.long/2-.45,f.long/2+.45,3.25,3.4,.14)});loose(SHADE,PLAIN,()=>t.slab(f,t.arcs(f.long/2,3.6,.4,.35,6),.12,.05))}})
    k.using({ink:PLASTER_,kind:PLAIN},()=>k.solid(ring(ring8),-1.5,y1,{openings:op}))
    k.using({ink:SLATES,kind:SLATE},()=>{const e=oct(...C,r+.4),h=oct(...C,.05);for(let i=0;i<8;i++){const j=(i+1)%8;o.up(spotAt(e[i][0],y1-.05,e[i][1]),spotAt(e[j][0],y1-.05,e[j][1]),spotAt(h[j][0],19.4,h[j][1]),spotAt(h[i][0],19.4,h[i][1]))}});t.point(...P(...C),19.3,1.5)
  })
}

function back(k,m,o,t){
  const {loose,block}=m,a=11,b=17.4,V=-13
  k.using(story(['Wing at the rock','Flügel am Felsen'],['A short wing behind the house reaches back to the wall of rock.','Ein kurzer Flügel hinter dem Haus reicht bis an die Felswand.']),()=>{
    const w=t.west(a,V,N),e=t.east(b,V,S-2),op=[...t.win(w,-10.6,6.3,1.2,2.2,{...W0,cross:true,cols:4}),...t.win(w,-10.6,1.2,1.2,2.3,{...W0,cross:true,cols:4}),...t.win(e,-10.5,8,1,1.8,{...W0,cross:true})];k.using({ink:PLASTER_,kind:PLAIN},()=>{k.solid(box(a,V,b,N+1),-1.5,13,{openings:op});k.solid(box(B-.2,N,b-1,-1),-1.5,6.6)});for(const f of [w,e,t.north(V,a,b)])t.belt(f,[[12.7,.3,.22]]);m.gable(t.north(V,a,b),12.9,18,{thick:.45,cope:STONE,copeWide:.3,mid:b-14.1});t.across(a,V,b,MID,13,17.8,{mid:14.1,over:.3,ends:-.2});loose(STONE,PLAIN,()=>o.pinnacle(...spotAt(14.1,18,V+.2),1,.15))
  })
  k.using(story(['Cave chapel and upper terrace','Höhlenkapelle und obere Terrasse'],['The chapel is a rectangular room, partly cut into the rock and partly covered by a terrace. Its niche is framed by pilasters of the Renaissance and carries scrolls with birds.','Die Kapelle ist ein rechteckiger Raum, teils in den Fels gehauen, teils von einer Terrasse bedeckt. Ihre Nische ist von Pilastern der Renaissance gerahmt und trägt Ranken mit Vögeln.']),()=>{
    const E=29,Z=2.2,f=t.south(Z,B,E),d=f.c(21.2),q=f.c(17.9);k.using({ink:OLD,kind:ASHLAR},()=>k.solid(ring([[B,-9.8],[B,Z],[24.5,Z],[E,3],[E,-9.8]]),-1.5,6.5));loose(STONE,PLAIN,()=>{for(const g of [t.south(Z,B,24.5)])block(g,0,g.long,6.35,6.85,.16,-.4);k.beam(spotAt(24.5,6.6,Z),spotAt(E,6.6,3),.5,.5)})
    loose(STONE,PLAIN,()=>{m.arch(f,d,.05,1.75,.8,.16,.16,12);for(const s of [-1,1]){block(f,d+s*1.25-.17,d+s*1.25+.17,.1,2.55,.16);block(f,d+s*1.25-.22,d+s*1.25+.22,2.55,2.75,.24);block(f,d+s*1.25-.22,d+s*1.25+.22,0,.45,.22)}block(f,d-1.55,d+1.55,2.75,2.9,.26);block(f,d-1.35,d+1.35,2.9,3.6,.12);block(f,d-1.65,d+1.65,3.6,3.82,.36);block(f,q-.75,q+.75,1.9,2.15,.12)})
    loose('#7a4a50',WOOD,()=>{t.slab(f,[[d-.8,.05],[d+.8,.05],...t.arcs(d,1.75,1.6,.8,10)],.03,-.02);t.slab(f,[[q-.55,.05],[q+.55,.05],[q+.55,1.9],[q-.55,1.9]],.03,-.02)});loose('#4a5157',GLASS,()=>{for(const s of [-1,1])for(const [y0,y1] of [[.75,1.6],[1.7,2.2]])t.slab(f,[[d+s*.38-.27,y0],[d+s*.38+.27,y0],[d+s*.38+.27,y1],[d+s*.38-.27,y1]],.05,.02)})
    loose(SHADE,PLAIN,()=>{for(const s of [-1,1]){m.arch(f,d+s*.75,3.22,3.22,.17,.07,.17,8,0,360);t.slab(f,[[d+s*.2,3],[d+s*.5,3.05],[d+s*.45,3.45],[d+s*.2,3.4]],.18,.05)}t.slab(f,[[d-.2,3.45],[d-.2,3.15],[d,3],[d+.2,3.15],[d+.2,3.45]],.2,.05)});t.lawn([[B+.3,-9.6],[B+.3,1.6],[24.2,1.6],[E-.3,2.4],[E-.3,-9.6]],6.53,'#cdbb98')
  })
}

/** The face of the rock along a line of places [u, v, top], uneven on purpose. */
function rock(k,m,o,t,g){
  const {loose}=m,ran=i=>{const s=Math.sin(i*127.1+3.7)*43758.5;return s-Math.floor(s)}
  const face=(pts,lo,seed)=>{const l=[];for(let i=1;i<pts.length;i++){const [a,b,c]=pts[i-1],[d,e,f]=pts[i],n=Math.max(1,Math.round(Math.hypot(d-a,e-b)/1.5));for(let j=0;j<n;j++)l.push([a+(d-a)*j/n,b+(e-b)*j/n,c+(f-c)*j/n])}l.push(pts.at(-1));const M=6,grid=l.map(([u,v,h],i)=>{const [a,b]=l[Math.max(0,i-1)],[c,d]=l[Math.min(l.length-1,i+1)],L=Math.hypot(c-a,d-b),nx=(d-b)/L,ny=-(c-a)/L;return Array.from({length:M+1},(_,j)=>{const q=j/M,w=(j?ran(i*7+j*13+seed)-.35:0)*.9+q*q*1.1;return spotAt(u+nx*w,lo+(h-lo)*q+(j&&j<M?(ran(i+j*31+seed)-.5)*.7:0),v+ny*w)})})
    for(let i=1;i<l.length;i++)for(let j=0;j<M;j++){const a=grid[i-1][j],b=grid[i][j],c=grid[i][j+1],d=grid[i-1][j+1];loose(['#d8c194','#cfb587','#dfcba2','#c9b08a'][Math.floor(ran(i*3+j*5+seed)*4)],PLAIN,()=>{k.polygon([a,b,c]);k.polygon([a,c,d]);k.polygon([c,b,a]);k.polygon([d,c,a])})}}
  k.using(story(['Rock and caves','Fels und Höhlen'],['The house stands in a valley of soft tufa rock, about 300 m long and up to 32 m high. It keeps the wind away, so that plants of the Mediterranean thrive.','Das Haus steht in einem Tal aus weichem Tuffstein, etwa 300 m lang und bis zu 32 m hoch. Es hält den Wind ab, sodass Pflanzen des Mittelmeerraums gedeihen.']),()=>{
    face([[-42.5,9.6,3],[-36,6.6,5],[-30,3.2,8],[-24,1.2,8],[-20.6,-1.5,8.4],[-20.3,-7,8.6],[-19,-11,13],[-14.5,-13.2,18],[-6,-13.6,18],[2,-14.2,17.5],[8.5,-14.6,15.5],[11.2,-13.1,14.5]],-1,5);face([[17.2,-12.8,14],[21,-10.6,12],[26,-9.4,11.5],[30,-7,12],[31,1,11],[29.6,4,8]],5.8,40)
    // Doors of the caves beside the terrace.
    for(const [a,b,c,d,s] of [[-35,5.95,-31.5,4,1],[-27.6,2.4,-24.4,1.35,1],[-20.9,-3,-20.6,-6,1]]){const f=D.F(a,b,c,d),L=f.long,q=f.at(L/2,1),z=f.at(L/2,0),g0=Math.hypot(q[0]-P(-24,8)[0],q[1]-P(-24,8)[1])<Math.hypot(z[0]-P(-24,8)[0],z[1]-P(-24,8)[1])?f:D.F(c,d,a,b);loose(OLD,ASHLAR,()=>t.slab(g0,[[0,-.3],[L,-.3],[L,2.9],[0,2.9]],.55,-.6));loose(STONE,PLAIN,()=>m.arch(g0,L/2,0,1.5,.85,.22,.62,10));loose('#2b2724',PLAIN,()=>t.slab(g0,[[L/2-.85,0],[L/2+.85,0],...t.arcs(L/2,1.5,1.7,.85,10)],.58,.5))}
  })
}

const potted=(k,m,t,u,v,y,s=1)=>{const [x,z]=P(u,v);m.loose('#c07a58',PLAIN,()=>k.cone(x,z,.2*s,.32*s,y,y+.45*s,8));m.loose('#6a5338',WOOD,()=>k.cone(x,z,.03,.03,y+.4*s,y+.9*s,4));t.bush(u,v,.42*s,.85*s,y+.75*s,'#4d7a3a')}
const palm=(k,m,u,v,y,h=2.6)=>{const [x,z]=P(u,v);m.loose('#7a6248',WOOD,()=>k.cone(x,z,.2,.16,y-.2,y+h,7));m.loose('#5d8142',LEAVES,()=>{for(let i=0;i<15;i++){const a=i*2.4,q=.35+(i%5)*.2,r=1.15,cx=x+Math.cos(a)*.35,cz=z+Math.sin(a)*.35,e=[x+Math.cos(a)*r*Math.cos(q*1.2-.5),y+h+.55-q*1.05+.3,z+Math.sin(a)*r*Math.cos(q*1.2-.5)],n=[-Math.sin(a)*.42,Math.cos(a)*.42],p=[[x,y+h,z],[e[0]*.6+cx*.4+n[0],e[1]*.7+(y+h)*.3+.12,e[2]*.6+cz*.4+n[1]],e,[e[0]*.6+cx*.4-n[0],e[1]*.7+(y+h)*.3+.12,e[2]*.6+cz*.4-n[1]]];k.polygon(p);k.polygon([...p].reverse())}})}

function terrace(k,m,o,t,g){
  const {loose,block}=m,W=[[-42,12.6],[-33,11.6],[-27,9.6],[-11.5,9.7],[-6,14.4],[9.5,14.5],[15.4,11.4],[24,11.9]],f=t.south(14.45,-6,9.5),op=[]
  k.using(story(['Terrace and orangery','Terrasse und Orangerie'],['The orangery lies in the wall below the house, behind three wide panes. Pacello grew the first orange trees in France here. The estate shows about 160 orange and lemon trees of 60 kinds today.','Die Orangerie liegt in der Mauer unter dem Haus, hinter drei breiten Glasflächen. Pacello zog hier die ersten Orangenbäume Frankreichs. Heute zeigt das Gut etwa 160 Orangen- und Zitronenbäume in 60 Sorten.']),()=>{
    for(const [a,b] of [[-5.2,-1.25],[-.25,3.7],[4.65,8.65]])op.push([f.at((a+b)/2+6),-4.75,'rect',b-a,3.2,.5,'pane'])
    k.using({ink:OLD,kind:RUBBLE},()=>k.solid(ring([[-42,8.6],...W,[24,6.5],[-34,6.5]]),-8.5,-.02,{openings:op}));loose(SAND,CLOTH,()=>k.lid(ring([[-42,8.6],...W,[24,6.5],[-34,6.5]]),0))
    loose(GREEN,WOOD,()=>{for(const [a,b] of [[-5.2,-1.25],[-.25,3.7],[4.65,8.65]]){const p=a+6,q=b+6;block(f,p-.15,q+.1,-1.55,-1.27,.1);for(let i=0;i<=8;i++)block(f,p+(q-p)*i/8-.03,p+(q-p)*i/8+.03,-4.75,-1.5,-.12,-.2);for(const y of [-4.72,-4.1,-2.2])block(f,p,q,y,y+.07,-.12,-.2)}});loose('#b9a37e',CLOTH,()=>{for(const [a,b] of [[-5.2,-1.25],[-.25,3.7],[4.65,8.65]])block(f,a+6.05,b+5.95,-2.15,-1.55,-.04,-.1)})
    loose(STONE,PLAIN,()=>{for(const c of [5.25,10.17]){block(f,c-.48,c+.48,-5.4,-1.5,.12);block(f,c-.4,c+.4,-1.5,-1.32,.2);block(f,c-.55,c+.55,-1.32,-1.05,.26)}block(f,7,8.5,-1.15,-.55,.05);for(const [a,b] of [[.8,4.75],[10.65,14.65]])block(f,a-.1,b+.1,-4.95,-4.75,.12)
      for(let i=1;i<W.length;i++){const h=D.F(...W[i-1],...W[i]);block(h,-.05,h.long+.05,-.35,.02,.18);if(i<4||i>6)block(h,-.05,h.long+.05,0,.8,.02,-.5,.1);for(let u=3;u<h.long-1;u+=4.6)if(i!==5){for(let j=0;j<5;j++)block(h,u-.32-(j%2)*.12,u+.32+(j%2)*.12,-3.2+j*.34,-2.88+j*.34,.03)}}for(const [q,u] of [[W[4],0],[W[5],1]])t.teeth(f,u*15.5,u?-1:1,-5.4,-.4,{w:.55,h:.34})})
    loose('#2d2a27',PLAIN,()=>{for(let i=1;i<W.length;i++)if(i!==5){const h=D.F(...W[i-1],...W[i]);for(let u=3;u<h.long-1;u+=4.6)block(h,u-.09,u+.09,-3,-1.75,.045,0)}})
    // Balustrade on the bastion.
    for(let i=3;i<7;i++){const h=D.F(...W[i],...(i===6?[20.5,11.7]:W[i+1])),L=h.long,n=Math.max(1,Math.round(L/3.1)),e=L/n;loose(STONE,PLAIN,()=>{block(h,-.1,L+.1,.02,.2,-.02,-.45);block(h,-.1,L+.1,.8,.98,.04,-.5);for(let j=0;j<=n;j++)block(h,Math.max(-.2,j*e-.3),Math.min(L+.2,j*e+.3),.02,.98,.05,-.52);for(let j=0;j<n;j++)for(let q=1;q<8;q++){const [x,z]=h.at(j*e+e*q/8,-.24);k.cone(x,z,.09,.13,.2,.42,6);k.cone(x,z,.13,.07,.42,.8,6)}})}
    // Trees in pots, cypresses and sunshades on the terrace.
    for(let i=0;i<8;i++){potted(k,m,t,-7.2+i*2.35,8.7+(i%2)*.4,.02,1.1);potted(k,m,t,-6.2+i*2.15,11.4,.02,1.1)}for(const [u,v] of [[-9.6,2.3],[-6.6,2.4],[-1.6,2.4],[2.6,2.4],[8.2,2.4],[14.4,2.6]])potted(k,m,t,u,v,.02,1.2)
    loose('#355a35',LEAVES,()=>{for(const [u,v,h] of [[-13.6,-3.2,12.5],[-12.9,-.4,8.2]]){const [x,z]=P(u,v);k.cone(x,z,.5,1.05,0,h*.3,10);k.cone(x,z,1.05,.8,h*.3,h*.65,10);k.cone(x,z,.8,.04,h*.65,h,10)}})
    for(const [u,v] of [[-22.8,7.2],[-20.6,7.2],[-18.2,7.2],[-15.9,7.2],[-22,1.8],[-25.3,2.8],[-32.6,6]]){const [x,z]=P(u,v);loose('#f3efe4',CLOTH,()=>{k.cone(x,z,1.35,.05,2.35,3,8);k.cone(x,z,1.32,.05,2.34,2.95,8)});loose('#8a6a4a',WOOD,()=>{k.cone(x,z,.04,.04,0,2.5,5);k.cone(x,z,.5,.5,.68,.74,8)})}
  })
}

function garden(k,m,o,t,g){
  const {loose,block}=m,y=g(1.6,40.5)
  k.using(story(['Gardens of the king','Gärten des Königs'],['Pacello laid out the first garden as four squares framed by tall trees. Paths and lawns follow this plan again, with a fountain in the middle and orange trees in green boxes.','Pacello legte den ersten Garten als vier von hohen Bäumen gerahmte Vierecke an. Wege und Rasen folgen heute wieder diesem Plan, mit einem Brunnen in der Mitte und Orangenbäumen in grünen Kübeln.']),()=>{
    const F=[1.6,40.5],[x,z]=P(...F);k.using({ink:STONE,kind:PLAIN},()=>{k.solid(box(F[0]-2,F[1]-2,F[0]+2,F[1]+2),y-.4,y+.12);k.solid(box(F[0]-1.6,F[1]-1.6,F[0]+1.6,F[1]+1.6),y,y+.5)});loose('#6f8d86',WATER,()=>k.lid(box(F[0]-1.35,F[1]-1.35,F[0]+1.35,F[1]+1.35),y+.52));loose(GREY,PLAIN,()=>{k.cone(x,z,.45,.25,y+.4,y+1,10);k.cone(x,z,.2,.3,y+1,y+1.7,10);k.cone(x,z,.3,1,y+1.7,y+2,16);k.cone(x,z,.12,.4,y+2,y+2.4,10);k.cone(x,z,.4,.05,y+2.4,y+2.6,10)})
    const crate=(u,v)=>{const h=g(u,v);loose(GREEN,WOOD,()=>{k.solid(box(u-.45,v-.45,u+.45,v+.45),h+.05,h+.95);for(const a of [-.45,.45])for(const b of [-.45,.45]){const [X,Z]=P(u+a,v+b);k.solid(box(u+a-.07,v+b-.07,u+a+.07,v+b+.07),h-.05,h+1.05);k.cone(X,Z,.09,.02,h+1.05,h+1.2,6)}});const [X,Z]=P(u,v);loose('#6a5338',WOOD,()=>k.cone(X,Z,.05,.05,h+.9,h+2,5));t.bush(u,v,.75,1.4,h+1.75,'#4d7a3a')}
    for(const [u,v] of [[-1.4,37.4],[4.6,37.4],[-1.4,43.6],[4.6,43.6],[-11.2,28.4],[15,28.4],[-11.2,54.2],[15,54.2],[-11.2,40.4],[15,40.4]])crate(u,v)
    // Steps between beds of lavender, with two vases.
    k.using({ink:GREY,kind:PLAIN},()=>{const n=14;for(let i=0;i<n;i++){const v=15+i*.58;k.solid(box(1,v,2.6,v+.6),-9.2,-5.2-(i+1)*.165)}});loose(STONE,PLAIN,()=>{for(const u of [.8,2.8])k.beam(spotAt(u,-5.35,15),spotAt(u,-7.7,23.2),.3,.4)});for(let i=0;i<7;i++)for(const u of [.75,2.85])potted(k,m,t,u,15.8+i*1.12,-5.35-i*.33+.05,.8)
    loose('#8f86a6',LEAVES,()=>{for(let i=0;i<8;i++)for(let j=0;j<6;j++)for(const s of [-1,1]){const u=1.8+s*(1.7+i*.7),v=17+j*1,[X,Z]=P(u,v),h=g(u,v);k.cone(X,Z,.42,.2,h-.02,h+.45,5)}})
    for(const u of [-.4,4]){const [X,Z]=P(u,24.2),h=g(u,24.2);k.using({ink:STONE,kind:PLAIN},()=>{k.solid(box(u-.42,23.78,u+.42,24.62),h-.2,h+.2);k.solid(box(u-.33,23.87,u+.33,24.53),h+.2,h+1.1);k.solid(box(u-.42,23.78,u+.42,24.62),h+1.1,h+1.25)});loose(STONE,PLAIN,()=>{for(const [a,b,c,d] of [[.25,.12,1.25,1.4],[.12,.42,1.4,1.8],[.42,.4,1.8,2.1],[.4,.28,2.1,2.3],[.28,.48,2.3,2.5]])k.cone(X,Z,a,b,h+c,h+d,14);for(const s of [-1,1]){const q=(a,b)=>{const [A0,B0]=P(u+s*a,24.2);return [A0,h+b,B0]};k.beam(q(.42,1.8),q(.66,2.1),.07);k.beam(q(.66,2.1),q(.6,2.5),.07);k.beam(q(.6,2.5),q(.42,2.4),.07)}})}
    palm(k,m,-7.4,17.4,g(-7.4,17.4));palm(k,m,12.2,16.6,g(12.2,16.6),2.9);palm(k,m,-16,13.6,g(-16,13.6));palm(k,m,18.4,15.5,g(18.4,15.5),2)
    for(let i=0;i<9;i++)for(const s of [0]){const u=-30+i*2.1,v=11.6;t.bush(u,v,.35,.8,g(u,v),i%2?'#7f9458':'#a35a5a')}for(let i=0;i<4;i++)t.bush(15.5+i*2.2,13.8,.4,.9,g(15.5+i*2.2,13.8),'#7f9458');t.hedge(-14.5,57.6,16,58.3,.7,g(0,58))
    // The low wall with a coping that climbs the slope in the east.
    loose(OLD,RUBBLE,()=>{const h=D.F(24,11.9,29,20);t.slab(h,[[0,-7],[h.long,-7],[h.long,-4.4],[0,-.2]],.2,-.2)});loose(STONE,PLAIN,()=>k.beam(spotAt(24,-.1,11.9),spotAt(29,-4.3,20),.55,.2))
  })
}

export const castle=surveyed({
  id:'gaillardamboise',name:['Château-Gaillard, Amboise','Château-Gaillard, Amboise'],place:['Amboise, France','Amboise, Frankreich'],spot:[0.9993,47.4105],zero:68,survey:200,office:'fr',park:105,reach:230,woods:[45,0.2],themes:[['5',['Renaissance','Renaissance']]],
  clear:(x,z)=>Math.hypot(x,z)>198||clearOf([ring([[-46,8],[-46,20],[-34,27],[-29,32],[-28,68],[30,68],[32,24],[32,14],[29,4],[31,-10],[20,-13],[10,-16],[-16,-15],[-22,-10],[-23,0],[-32,3]])])(x,z),
  level:LEVEL,
  look:{loose:true,wall:['#e2d9c6',6],trim:'#ece6d6',roof:[SLATES,SLATE],windows:{wide:0.95,high:1.3,every:4,story:2.9},parts:[]},
  more,
  about:['The ground, the trees and the outlines and main heights come from the laser survey of the French mapping agency. The front, the dormers, the terrace wall and the orangery are measured in a photograph whose place and direction were worked out from the survey. The laser missed the slope of the roof to the garden; it follows from ridge and cornice. The rock face is drawn freely along its measured line. The back of the house, the short wing at the rock and the doors of the caves are estimated. The door shown at the upper terrace is drawn after a photograph of the chapel door; its exact place there is an assumption. The inside is not shown.','Gelände, Bäume sowie Umrisse und wichtigste Höhen stammen aus der Laservermessung des französischen Kartenamts. Front, Gauben, Terrassenmauer und Orangerie sind in einer Fotografie gemessen, deren Standort und Richtung aus der Vermessung berechnet wurden. Die Dachfläche zum Garten hat der Laser verfehlt; sie ergibt sich aus First und Gesims. Die Felswand ist entlang ihrer gemessenen Linie frei gezeichnet. Rückseite des Hauses, kurzer Flügel am Felsen und Türen der Höhlen sind geschätzt. Die Tür an der oberen Terrasse ist nach einer Fotografie der Kapellentür gezeichnet; ihr genauer Platz dort ist eine Annahme. Das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The house at the rock, the terrace with the orangery and the garden.','Das Haus am Felsen, die Terrasse mit der Orangerie und der Garten.']]],
  mini:{view:[spotAt(2,4,2),bear(196),13,62],foot:-7},home:[spotAt(1.5,4,5),bear(190),11,54],cover:[spotAt(1.5,5,3),bear(188),5,50],table:[...P(2,12),33,bear(196)],
  sights:[[['Front','Front'],spotAt(2,9,1),bear(184),2,34],[['Dormers and cornice','Gauben und Gesims'],spotAt(-.3,12.4,1),bear(200),6,13],[['Orangery','Orangerie'],spotAt(1.8,-3,14.5),bear(172),7,22],[['Stair tower and western gable','Treppenturm und Westgiebel'],spotAt(-11,8.5,-3),bear(232),8,30],[['Rock and caves','Fels und Höhlen'],spotAt(-25,3,2),bear(160),14,26],[['Chapel door','Kapellentür'],spotAt(20.5,2,2.2),bear(196),6,13],[['Gardens of the king','Gärten des Königs'],spotAt(2,-5,28),bear(178),24,40],[['From above','Von oben'],spotAt(0,2,10),bear(200),50,95]],
  story:[['Charles VIII had flower and kitchen gardens laid out here. The Italian gardener Pacello, who came to France around 1500, received the place from Louis XII in 1505.','Karl VIII. ließ hier Blumen- und Gemüsegärten anlegen. Der italienische Gärtner Pacello, der um 1500 nach Frankreich kam, erhielt den Ort 1505 von Ludwig XII.'],
    ['In 1559 the Cardinal of Lorraine bought the estate and had the front of the manor house rebuilt.','1559 kaufte der Kardinal von Lothringen das Gut und ließ die Front des Herrenhauses neu bauen.'],
    ['After years of neglect it was restored from 2010 and opened to visitors in 2014. The whole estate has been protected since 2023.','Nach Jahren des Verfalls wurde es ab 2010 restauriert und 2014 für Besucher geöffnet. Seit 2023 steht das ganze Gut unter Schutz.']],
  sources:[['French ministry of culture: Château Gaillard (POP, PA00097505)','https://pop.culture.gouv.fr/notice/merimee/PA00097505'],['Blois Chambord: Royal estate of Château Gaillard','https://www.bloischambord.com/en/discover-the-destination/the-loire-valley-castles/royal-estate-of-chateau-gaillard/'],['Les Châteaux de la Loire: Domaine Royal de Château Gaillard','https://leschateauxdelaloire.org/en/chateaux/domaine-royal-de-chateau-gaillard-2/']]
})
