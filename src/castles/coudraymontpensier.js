import {pave,surveyed} from './survey.js'
import {drum,mason,side} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,GLASS,IRON,LEAVES,PLAIN,RUBBLE,SLATE,WATER,WOOD,within} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. In D u runs from the court through the main wing to
// the east-north-east and v along that wing to the south-south-east; E has the directions of the map, for the gate tower.
// The zero lies 72 m above the sea, the court; the floor of the dry moat lies 5 m below.
const D=turned(0,0,70.2),E=turned(0,0,90),H=turned(26.9,41.2,65.4),{P,ring,box,bear}=D
const WALL='#e2dac6',STONE='#efe9db',SHADE='#cfc5ae',PANE='#80504a',SLATES='#59616d',LEAD='#8a94a0',BRICKS='#a8705c',GREY='#cbc3b1',OLD='#cfc6b1',SAND='#b8ab8f',COURT='#ab958d',BOXED='#6b8242'
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-33.9,-14.4],[-28.1,1.6],[1.1,20.9],[30.3,10.3],[23.9,-19.2],[19.2,-32.4]],[[14.6,39.7],[21.3,54.2],[40.4,45.5],[33.7,30.9]]]
const story=(name,text)=>({item:{name,text}}),spotAt=(u,y,v)=>{const [x,z]=P(u,v);return [x,y,z]}
/** Edge of the moat on the map, x and z, and the ground behind each side. */
const EDGE=[[-42,-19.4],[-22.6,27.4],[31,23.2],[46.4,15.4],[24.6,-35.6],[33.4,-47]],OUT=(d=>EDGE.map((p,i)=>{const n=EDGE.length,a=EDGE[(i+n-1)%n],b=EDGE[(i+1)%n],u=[p[0]-a[0],p[1]-a[1]],w=[b[0]-p[0],b[1]-p[1]],l=Math.hypot(...u),m=Math.hypot(...w),p1=[-u[1]/l,u[0]/l],p2=[-w[1]/m,w[0]/m],s=1+p1[0]*p2[0]+p1[1]*p2[1];return [p[0]+(p1[0]+p2[0])*d/s,p[1]+(p1[1]+p2[1])*d/s]}))(3.4)
const WIDE=EDGE.map(([x,z],i)=>[(x+OUT[i][0])/2,(z+OUT[i][1])/2])

function more(k,ground,p,data){
  pave(data,[[-62,-7],[-42,-19],[-22,28],[32,25],[46,17],[52,30],[40,60],[14,68],[-22,74],[-34,68]]);pave(data,E.ring([[-78,4],[-62,-8],[-58,-6],[-74,12]]));pave(data,[[-150,70],[-58,36],[-24,24],[-20,32],[-56,44],[-148,78]])
  pave(data,E.ring(EDGE));for(const r of [[-41,-107.8,41,-105.6],[-41,-92.2,41,-87.6],[-41,-72.6,41,-70.4],[-41,-66,41,-62.6],[-1.6,-114,1.4,-62],[-41,-35.4,47,-33],[-40,-42.4,46,-41],[-40,-57,46,-55.6],[-.2,-60,2.6,-33]])pave(data,box(...r))
  k.using({ink:WALL,kind:ASHLAR},()=>{
    const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o,D),e=tools(k,m,o,E),g=(x,z)=>ground(x,z)
    main(k,m,o,t);keep(k,m,o,e,t);south(k,m,o,t);north(k,m,o,t);western(k,m,o,t);range(k,m,o,t);court(k,m,o,t,e,g);garden(k,m,o,t,g);house(k,m,o,tools(k,m,o,H))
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
const W0={hood:'none',rim:.1},C0=.3
const crossed=(t,f,c,y,h,w=1.4,x={})=>t.win(f,c,y,w,h,{hood:'none',rim:.13,cross:true,cols:4,...x})
/** A parapet on carved stones along a face; y is its top. */
const corbels=(m,t,f,y,high=2.1,s=.95)=>{const {loose,block}=m,L=f.long;loose(STONE,PLAIN,()=>{const n=Math.round(L/s),e=L/n;for(let i=0;i<=n;i++)for(let j=0;j<3;j++)block(f,Math.max(0,i*e-.17),Math.min(L,i*e+.17),y-high-1.1+j*.34,y-high-.76+j*.34,.16+j*.17);for(let i=0;i<n;i++)t.slab(f,t.arcs((i+.5)*e,y-high-.02,e*.72,.34,5),.68,.55)});loose(WALL,ASHLAR,()=>block(f,-.62,L+.62,y-high,y,.62))}
const crown=(k,m,x,z,r,y,high,n,from=0,to=360)=>{const c=Math.round(2*Math.PI*r/1.05*(to-from)/360);m.loose(STONE,PLAIN,()=>{for(let i=0;i<c;i++){const f=side(x,z,r-.02,bear(from+(to-from)*(i+.5)/c),.36);for(let j=0;j<3;j++)m.block(f,0,.36,y-high-1+j*.32,y-high-.68+j*.32,.15+j*.15)}k.cone(x,z,r-.05,r+.5,y-high-.05,y-high,n)});m.loose(WALL,ASHLAR,()=>k.cone(x,z,r+.5,r+.5,y-high,y,n))}
const holes=(m,f,y,list,w=.7,h=.85)=>m.loose('#33302e',PLAIN,()=>{for(const u of list)m.block(f,u-w/2,u+w/2,y,y+h,.635,.5)})
/** Chimney of stone with a small brick roof. */
function capped(k,m,t,u,v,l,w,y0,y1,dir='u'){const r=(a,b)=>t.box(u-l/2-a,v-w/2-b,u+l/2+a,v+w/2+b);k.using({ink:STONE,kind:ASHLAR},()=>k.solid(r(0,0),y0,y1-1));m.loose(BRICKS,BRICK,()=>{k.solid(r(.1,.1),y1-1,y1-.62);const a=t.P,p=(s,q,y)=>{const [x,z]=a(u+s*(l/2+.12),v+q*(w/2+.12));return [x,y,z]};const q=dir==='u'?[[p(-1,-1,y1-.62),p(-1,1,y1-.62),p(-1,0,y1)],[p(1,1,y1-.62),p(1,-1,y1-.62),p(1,0,y1)]]:[[p(1,-1,y1-.62),p(-1,-1,y1-.62),p(0,-1,y1)],[p(-1,1,y1-.62),p(1,1,y1-.62),p(0,1,y1)]];for(const c of q){k.polygon(c);k.polygon([...c].reverse())}});m.loose('#6f625c',SLATE,()=>{const p=(s,q,y)=>{const [x,z]=t.P(u+s*(l/2+.18),v+q*(w/2+.18));return [x,y,z]};for(const s of [-1,1]){const c=dir==='u'?[p(-1,s,y1-.64),p(1,s,y1-.64),p(1,0,y1+.05),p(-1,0,y1+.05)]:[p(s,-1,y1-.64),p(s,1,y1-.64),p(0,1,y1+.05),p(0,-1,y1+.05)];k.polygon(c);k.polygon([...c].reverse())}})}
/** A gothic dormer: a steep gable with leaves on its edges and a cross on top. */
function gothic(k,m,o,t,f,c,y,w,h,s,crest,foot,opt={}){
  t.dorm(f,c,y,{w,h,side:s,foot,head:.4,top:'gable',crest,deep:3,cross:true,...opt});const u=f.c?f.c(c):c,W=w+s*2,T=y+foot+h+.4,R=T+.18+crest
  m.loose(STONE,PLAIN,()=>{for(const q of [-1,1]){for(let i=1;i<6;i++){const e=i/6,[x,z]=f.at(u+q*(W/2+.12)*(1-e),0);k.cone(x,z,.05,.15,T+.35+crest*e,T+.52+crest*e,5);k.cone(x,z,.15,.03,T+.52+crest*e,T+.7+crest*e,5)}const [x,z]=f.at(u+q*(W/2+.05),.05);k.cone(x,z,.1,.24,T-.15,T+.1,6);k.cone(x,z,.24,.05,T+.1,T+.45,6)}
    const [x,z]=f.at(u,-.05);k.cone(x,z,.11,.08,R-.1,R+1,6);k.beam(o.spot(f,u-.32,-.05,R+.68),o.spot(f,u+.32,-.05,R+.68),.14);k.cone(x,z,.07,.2,R+.05,R+.2,6);k.cone(x,z,.2,.06,R+.2,R+.36,6);t.slab(f,[[u-.22,T+1.15],[u+.22,T+1.15],[u+.22,T+.85],[u,T+.6],[u-.22,T+.85]].reverse(),.14,.02)})
}
/** A roof plane seen from both sides. */
const plane=(k,o,...p)=>k.using({ink:SLATES,kind:SLATE},()=>{o.up(...p);k.polygon(p.map(([x,y,z])=>[x,y-.12,z]));k.polygon(p.map(([x,y,z])=>[x,y-.12,z]).reverse())})
/** A roof of several sides that rises from a wide eave to a point. list: [[radius, height]...]. */
const spire=(k,o,x,z,n,list,turn=0)=>k.using({ink:SLATES,kind:SLATE},()=>{const at=(i,[r,y])=>{const a=(i+.5)*2*Math.PI/n+turn;return [x+Math.cos(a)*r,y,z+Math.sin(a)*r]};for(let j=1;j<list.length;j++)for(let i=0;i<n;i++)o.up(at(i,list[j-1]),at(i+1,list[j-1]),at(i+1,list[j]),at(i,list[j]))})
const wall=(k,m,t,u0,v0,u1,v1,...r)=>t.fence(u0,v0,u1,v1,...r)

function main(k,m,o,t){
  const {loose,block}=m,A=12.2,B=23,N=-12.4,S=12.5,R=20.15,U=17.3,Y=14.2,L=12.2
  k.using(story(['Main wing','Hauptflügel'],['Pierre de Bournan had the castle built between 1401 and 1422. Louis, the bastard of Bourbon, and his wife Jeanne de France enlarged it later; work of the years 1480 to 1490 is recorded.','Pierre de Bournan ließ das Schloss zwischen 1401 und 1422 bauen. Louis, der Bastard von Bourbon, und seine Frau Jeanne de France erweiterten es später; Arbeiten der Jahre 1480 bis 1490 sind belegt.']),()=>{
    const w=t.west(A,N,S),e=t.east(B,N,S),op=[],back=[]
    for(const v of [-5.6,.85])op.push(...crossed(t,w,v,2,2.95));op.push(...crossed(t,w,-10.4,2,2.9,1.35),...crossed(t,w,-5.7,7.15,2.25,1.3),...crossed(t,w,.75,7.3,2.25,1.3),...crossed(t,w,-5.75,11.45,1.95,1.25),...crossed(t,w,.65,11.6,1.95,1.25),...t.win(w,-10.9,7,.8,2.15,{...W0,rim:.13,cols:1,rows:4}),...t.win(w,-11.2,11.5,.5,1.1,W0),...crossed(t,w,6,7.3,2.2,1),...t.win(w,5.4,11.6,.7,1.6,W0),...t.win(w,5.2,.35,1.2,2.6,{...W0,door:'wood',leaf:'#7d4640'}))
    for(const v of [-8,-3.4,3.2,8.4]){back.push(...crossed(t,e,v,1.8,2.4,1.2),...crossed(t,e,v,6.6,2.1,1.1));back.push([e.at(e.c(v)),-2.2,'rect',.5,.9,.4,'dark'])}
    k.solid(box(A,N,B,S),-5.6,L,{openings:[...op.filter(q=>q[1]+q[4]<L-.2),...back]});k.solid(box(A,N,U+2,S),L,Y,{openings:[]});
    for(const [v,y,h,wd] of [[-5.75,11.45,1.95,1.25],[.65,11.6,1.95,1.25],[-11.2,11.5,1.1,.5],[5.4,11.6,1.6,.7]])t.sham(w,v,y,wd,h,{cross:wd>1})
    t.belt(w,[[Y-.25,.25,.2]]);k.using({ink:OLD,kind:RUBBLE},()=>k.solid(box(B-1,N,B+.25,S),-6,-1.6))
    corbels(m,t,e,L+.05,1.15,1.1);holes(m,e,L-.85,[2.5,7,11.5,16,20.5],.5,.6)
    // The roof comes down lower towards the moat.
    const q=(u,y,v)=>spotAt(u,y,v),wl=[A-.4,Y-.3],el=[B+.85,L-.15];plane(k,o,q(wl[0],wl[1],N),q(wl[0],wl[1],S),q(U,R,S),q(U,R,N));plane(k,o,q(el[0],el[1],S),q(el[0],el[1],N),q(U,R,N),q(U,R,S));loose(LEAD,PLAIN,()=>k.beam(q(U,R+.03,N),q(U,R+.03,S),.28,.2))
    k.using({ink:WALL,kind:ASHLAR},()=>{for(const v of [N+.05,S-.05]){const p=[q(A,Y,v),q(A,L-.1,v),q(B,L-.1,v),q(U,R-.1,v)];k.polygon(p);k.polygon([...p].reverse())}})
    gothic(k,m,o,t,w,-5.8,Y,1.25,1.8,.6,3.1,.55);gothic(k,m,o,t,w,.6,Y,1.25,1.8,.6,3.1,.55);for(const v of [-1,6.6])gothic(k,m,o,t,e,v,L+.2,.8,1.5,.45,2,.6,{cross:false,deep:3.4})
    t.flue(U,-3.1,1.25,2.35,18.6,23.1,{ink:STONE,kind:ASHLAR});loose(SHADE,PLAIN,()=>{const f=t.west(U-.625,-4.27,-1.93);for(let i=0;i<4;i++)block(f,.18+i*.56,.5+i*.56,20.3,22.2,.03)})
    loose('#d6d2c6',IRON,()=>{for(const v of [-12.1,-.75])k.beam(o.spot(w,w.c(v),.1,.4),o.spot(w,w.c(v),.1,Y-.2),.1)})
  })
}

function keep(k,m,o,t,td){
  const {loose,block}=m,a=1.4,b=11,N=5,S=15,Y=19.55
  k.using(story(['Gate tower','Torturm'],['The square tower with its crown of carved stones holds the gate. The slots above the arch took the beams of the drawbridge.','Der viereckige Turm mit seinem Kranz aus Kragsteinen enthält das Tor. Die Schlitze über dem Bogen nahmen die Balken der Zugbrücke auf.']),()=>{
    const w=t.west(a,N,S),s=t.south(S,a,b),n=t.north(N,a,b),e=t.east(b,N,S),op=[]
    for(const z of [9.1,10.35])op.push(...t.win(w,z,15,.42,.62,W0),...t.win(w,z,10.75,.42,.62,W0),...t.win(w,z,7,.45,.6,W0));op.push(...t.win(w,12.6,10.45,.75,1.3,W0),...t.win(w,8.5,.6,.85,1.95,{...W0,door:'wood',leaf:'#7d4640'}))
    op.push(...t.win(s,4.6,14.6,1.1,1.4,{...W0,cols:2}),...t.win(s,5.7,10.35,.7,2,{...W0,cross:true}),...t.win(s,6.2,6.6,.65,1.95,{...W0,cross:true}));for(const x of [3.9,5.05,7.4])op.push([s.at(s.c(x)),x===5.05?4.6:4.5,'rect',.32,4.4,.55,'dark']);op.push([s.at(s.c(6.4)),.25,'pointed',2.1,3.5,2,'dark'],...crossed(t,n,5.5,7.4,2,1.1),...crossed(t,n,5.5,11.8,1.9,1.1),[n.at(n.c(6.4)),.3,'pointed',2.2,3.5,1.6,'dark'],...t.win(e,8,16,.8,1.4,W0))
    k.solid(box2(t,a,N,b,S),-5.6,Y-1.6,{openings:op});for(const f of [w,s,n,e])corbels(m,t,f,Y,2.05,1.02);for(const f of [w,s,n,e])holes(m,f,Y-.95,[1.5,f.long/2,f.long-1.5]);loose('#33302e',PLAIN,()=>{for(const f of [w,s])for(const u of [.5,3.2,f.long-3.2,f.long-.5])block(f,u-.05,u+.05,Y-1.2,Y-.3,.635,.5)})
    k.using({ink:SLATES,kind:PLAIN},()=>k.lid(t.box(a-1.05,N-1.05,b+1.05,S+1.05),Y-.05,[],true));t.flare(a-1.05,N-1.05,b+1.05,S+1.05,[[0,Y-.05],[1.25,Y+1],[2.75,Y+2.9],[5.75,Y+9]]);const [x,z]=t.P((a+b)/2,(N+S)/2);loose(LEAD,PLAIN,()=>k.cone(x,z,.42,.12,Y+8.55,Y+9.5,8));t.point(x,z,Y+9.3,1.1)
    loose(STONE,PLAIN,()=>{const c=s.c(6.4);for(const q of [-1.35,1.35])block(s,c+q-.12,c+q+.12,.2,4.4,.05);block(s,c-1.5,c+1.5,4.3,4.45,.1)});for(const [f,u] of [[w,w.long],[s,0]])t.teeth(f,u,u?-1:1,-5,16.3,{w:.6,h:.45,out:.02,ink:'#e9e2d1'})
    // Beams, chains and deck of the drawbridge.
    loose('#5a4a40',WOOD,()=>{for(const x of [3.95,7.4])k.beam(o.spot(s,s.c(x),-.4,4.9),o.spot(s,s.c(x),4.6,5.1),.3);k.beam(o.spot(s,s.c(3.7),4.5,5.1),o.spot(s,s.c(7.65),4.5,5.1),.28);k.beam(o.spot(s,s.c(3.95),1.4,5),o.spot(s,s.c(7.4),4.4,5.1),.18)});loose('#3b3a38',IRON,()=>{for(const x of [3.95,7.4])k.beam(o.spot(s,s.c(x),4.4,5),o.spot(s,s.c(x),4.4,.4),.06)})
  })
}
const box2=(t,...r)=>t.box(...r)

function south(k,m,o,t){
  const {loose,block}=m,A=7,B=17,N=8.4,S=16.5,Y=14.3
  k.using(story(['South wing and south-eastern tower','Südflügel und Südostturm'],['A short wing links the gate tower with a tower of many sides at the corner of the moat.','Ein kurzer Flügel verbindet den Torturm mit einem vieleckigen Turm an der Ecke des Grabens.']),()=>{
    const s=t.south(S,A,B),n=t.north(N,A,B),op=[];for(const u of [9.4,13])op.push(...crossed(t,s,u,10.6,2.1,.9),...crossed(t,s,u,5.6,2.2,.9),...t.win(s,u,1.2,.6,1.5,W0));op.push(...crossed(t,n,10.2,7.3,2.1,1.1),...crossed(t,n,10.2,2,2.4,1.1),...t.win(n,10.2,11.6,.9,1.5,W0));k.solid(box(A,N,B,S),-5.6,Y,{openings:op});t.belt(s,[[Y-.3,.3,.25]]);t.along(A,N,B+2,S,Y,20.2,{mid:12.2,over:.35});capped(k,m,t,6.6,15.3,1.3,1.7,14,26.3,'v');capped(k,m,t,10.8,12.7,1.2,1.5,17,23.6,'v')
    const [x,z]=P(19.3,14.3),r=4.25,f8=Array.from({length:8},(_,i)=>{const a=-(i+.5)*Math.PI/4;return [19.3+Math.cos(a)*r,14.3+Math.sin(a)*r]}),h=[],T=20.2;for(let i=0;i<8;i++){const p=f8[i],q=f8[(i+1)%8];let f=D.F(...p,...q);const [cx,cz]=f.at(f.long/2,1);if(Math.hypot(cx-x,cz-z)>r)f=D.F(...q,...p);const mid=[(p[0]+q[0])/2,(p[1]+q[1])/2];if(mid[0]<17&&mid[1]<17||mid[1]<11.6)continue;const c=f.long/2;h.push(...t.win(f,c,14,.75,1.9,{...W0,cross:true}),...t.win(f,c,9.6,.75,2,{...W0,cross:true}),...t.win(f,c,4.2,.7,1.8,W0));t.belt(f,[[8.6,.18,.14]]);loose(STONE,PLAIN,()=>{for(let j=0;j<4;j++)for(let e=0;e<3;e++)block(f,f.long*(j+.5)/4-.15,f.long*(j+.5)/4+.15,16.6+e*.33,16.95+e*.33,.14+e*.13)});loose('#33302e',PLAIN,()=>block(f,c-.3,c+.3,19,19.8,.56,.4))}
    k.solid(ring(f8),-5.6,18,{openings:h});const big=e=>f8.map(([u,v])=>[19.3+(u-19.3)*e,14.3+(v-14.3)*e]);k.solid(ring(big(1.12)),17.6,T);k.using({ink:SLATES,kind:PLAIN},()=>k.lid(ring(big(1.24)),T-.06,[],true));spire(k,o,x,z,8,[[r*1.24,T-.05],[r*.86,T+1.4],[r*.52,T+3.9],[.08,T+8.3]],-19.8/57.2958);t.point(x,z,T+8.1,2)
    // Buttresses at the corners.
    for(const a of [20,65,110]){const g=side(x,z,r*.98,bear(a),1.1);loose(WALL,ASHLAR,()=>{block(g,0,1.1,-5.6,13.5,.75);t.slab(g,[[0,13.5],[1.1,13.5],[1.1,14.4],[0,14.4]],.4,-.1)})}capped(k,m,t,22.2,11.8,.9,1.4,17,25.6,'v')
  })
}

function north(k,m,o,t){
  const {loose,block}=m,[x,z]=P(21.4,-16.8),r=5.2,T=20
  k.using(story(['Large north-eastern tower','Großer Nordostturm'],['The largest of the towers stands at the corner above the gardens. Tall dormers and chimneys rise from its roof.','Der größte der Türme steht an der Ecke über den Gärten. Hohe Gauben und Kamine ragen aus seinem Dach.']),()=>{
    t.tower(21.4,-16.8,r,-5.6,T-2,[[70,12.9,1.6,2.2,{...W0,cross:true,cols:4}],[70,16,1.5,1.5,{...W0,cross:true,cols:4}],[70,7.2,1.5,2.2,{...W0,cross:true,cols:4}],[20,12.9,1.2,2.1,{...W0,cross:true}],[20,7.2,1.2,2.1,{...W0,cross:true}],[110,3,.6,1,{slit:true}],[40,1.4,.6,1,{slit:true}],[-20,8,.9,1.8,W0]],{n:44});crown(k,m,x,z,r,T,1.6,44);for(let i=0;i<9;i++){const f=side(x,z,r-.13,bear(-40+i*25),.55);loose('#33302e',PLAIN,()=>block(f,0,.55,T-.9,T-.15,.66,.4))}
    k.using({ink:SLATES,kind:PLAIN},()=>k.lid(drum(x,z,r+.95,[],32),T-.06,[],true));o.bell(x,z,[[r+.95,T-.05],[r*.8,T+1.6],[r*.5,T+4],[.06,T+8.7]],{n:40});loose(LEAD,PLAIN,()=>k.cone(x,z,.3,.05,T+8.1,T+9.2,8));t.point(x,z,T+8.7,1.2)
    for(const a of [75,-5]){const f=side(x,z,r-.2,bear(a),2.6);t.dorm(f,1.3,T-.1,{w:1.1,h:1.6,side:.35,foot:.4,head:.3,top:'gable',crest:1.7,cross:true,deep:2.6});loose(STONE,PLAIN,()=>o.pinnacle(...o.spot(f,1.3,-.05,T+4.1),.9,.13))}
    capped(k,m,t,18.7,-20,1.3,1.6,18,26,'v');capped(k,m,t,24.4,-13.8,1.4,1.3,18,25.4,'u')
    loose(WALL,ASHLAR,()=>{for(const a of [0,45,130]){const f=side(x,z,r*.985,bear(a),1.1);block(f,0,1.1,-5.6,12.4,.8);t.slab(f,[[0,12.4],[1.1,12.4],[1.1,13.4],[0,13.4]],.45,-.1)}})
  })
  k.using(story(['Square tower and stair','Viereckturm und Treppe'],['The spiral stair winds upwards beside a square tower. A small round turret hangs in the corner to the main wing.','Neben einem viereckigen Turm windet sich die Wendeltreppe empor. In der Ecke zum Hauptflügel hängt ein kleines rundes Türmchen.']),()=>{
    const A=11.8,B=17.4,N=-19.4,S=-12.4,Y=19.35,w=t.west(A,N,-15.4),s2=[[A,-15.4],[10.8,-14.7],[10.8,-13],[A,-12.1],[14.5,-12.1],[14.5,-15.4]],f=t.west(10.8,-14.7,-13),op=[];for(const [y,h] of [[13,1.2],[10.3,1.25],[7.7,1.05],[5.4,1.05],[17.85,.95]])op.push(...t.win(f,-13.85,y,.62,h,W0));op.push([f.at(f.long/2),.35,'pointed',1.05,2.3,.4,'door'])
    k.solid(box(A,N,B,S),-5.6,Y,{openings:[...t.win(t.north(N,A,B),14.4,8,.9,1.8,{...W0,cross:true}),...t.win(t.north(N,A,B),14.4,13,.9,1.8,{...W0,cross:true}),...t.win(w,-17.6,3.2,.6,1.2,W0)]});k.solid(ring(s2),-.6,Y,{openings:op});loose(STONE,PLAIN,()=>{for(const g of [w,t.north(N,A,B)])block(g,0,g.long,Y-.22,Y,.14);m.arch(f,f.long/2,.35,1.8,.55,.15,.1,8);o.pinnacle(...o.spot(f,f.long/2,.1,3),1,.12)})
    t.along(A,N,B,S,Y,27.1,{e0:2.8,e1:2.8,over:.3});loose(LEAD,PLAIN,()=>{const [x,z]=P(14.6,-15.9);k.cone(x,z,.35,.08,26.6,27.6,8)});t.point(...P(14.6,-15.9),27.4,.9)
    // Dormer above the stair.
    plane(k,o,spotAt(10.5,Y-.05,-14.9),spotAt(10.5,Y-.05,-12),spotAt(13.4,Y+3.6,-12.6),spotAt(13.4,Y+3.6,-14.9));gothic(k,m,o,t,f,-13.85,Y-.05,.62,1.15,.38,2.1,1.2,{cross:false,deep:2.2})
    const [x,z]=t.tower(11.6,-11.75,.82,14.6,21.1,[[250,20,.35,.6,W0],[250,16,.3,.6,W0]],{n:20});loose(STONE,PLAIN,()=>{for(const [a,b,c,d] of [[.08,.3,13.6,13.9],[.3,.58,13.9,14.25],[.6,.84,14.25,14.6],[.82,.9,18.9,19.05],[.82,.95,20.95,21.15]])k.cone(x,z,a,b,c,d,20)});o.bell(x,z,[[1.05,21.1],[.68,22],[.04,24.4]],{n:20});t.point(x,z,24.3,.6)
  })
}

function western(k,m,o,t){
  const {loose,block}=m,C=[-19.1,-17.9],[x,z]=P(...C),r=6.05,T=11.3
  k.using(story(['North-western tower','Nordwestturm'],['Strong buttresses hold this wide tower, which stands with its foot in the moat. A wing from the late 18th century that once joined it is gone.','Kräftige Strebepfeiler stützen diesen breiten Turm, der mit dem Fuß im Graben steht. Ein Flügel aus dem späten 18. Jahrhundert, der sich einst anschloss, ist verschwunden.']),()=>{
    t.tower(...C,r,-5.6,T-1.9,[[-150,6.4,1.35,1.6,{...W0,cross:true,cols:4}],[-150,2.7,1.35,1.7,{...W0,cross:true,cols:4}],[-150,-1.2,.9,1.2,{...W0,cross:true}],[-30,5.6,1.1,1.6,{...W0,cross:true}],[-60,1,.4,.9,{slit:true}],[-100,1,.4,.9,{slit:true}]],{n:48});crown(k,m,x,z,r,T,1.95,48);for(const a of [-160,-136,-104,-72,-40,-10]){const f=side(x,z,r-.13,bear(a),.75);loose('#33302e',PLAIN,()=>block(f,0,.75,T-1.05,T-.1,.66,.4));loose(STONE,PLAIN,()=>block(f,-.12,.87,T-1.2,T-1.05,.74,.4))}
    loose(STONE,PLAIN,()=>{for(let i=0;i<26;i++){const f=side(x,z,r+.5,bear(-190+i*9),.5);t.slab(f,t.arcs(.25,T-1.85,.4,.4,5),.05,-.02)}})
    k.using({ink:SLATES,kind:PLAIN},()=>k.lid(drum(x,z,r+.95,[],36),T-.06,[],true));o.bell(x,z,[[r+.95,T-.05],[r*.72,T+1.6],[r*.38,T+4],[.4,T+8]],{n:44});loose(LEAD,PLAIN,()=>k.cone(x,z,.45,.08,T+7.8,T+8.8,10));t.point(x,z,T+8.6,.9)
    loose(WALL,ASHLAR,()=>{for(const a of [-126,-32,14]){const f=side(x,z,r*.985,bear(a),1.45);block(f,0,1.45,-5.6,7.9,1.5);t.slab(f,[[0,7.9],[1.45,7.9],[1.45,8.6],[0,8.6]],1.15,-.1);t.slab(f,[[0,8.6],[1.45,8.6],[1.45,9.3],[0,9.3]],.7,-.1)}})
    capped(k,m,t,-22.6,-18.6,1.1,1.9,11.8,19.5,'v');const d=side(x,z,4.4,bear(-128),1.7);t.dorm(d,.85,13.1,{w:.7,h:.95,side:.22,foot:.1,head:.12,top:'gable',crest:.7,deep:1.8,ink:'#8d6a5c',kind:WOOD})
  })
  k.using(story(['North-western house','Nordwestbau'],['A house with a gable towards the court joins the round tower. Its stair stands in a small tower with a tall roof.','Ein Haus mit einem Giebel zum Hof schließt an den runden Turm an. Seine Treppe steht in einem kleinen Turm mit hohem Dach.']),()=>{
    const A=-20.4,B=-17,S=-9.6,w=t.west(A,-15,S),s=t.south(S,A,B),op=[];for(const [y,h] of [[6.4,1.6],[2.7,1.65]])op.push(...crossed(t,w,-10.9,y,h,.75),...crossed(t,s,-18.7,y,h,.7));op.push(...t.win(w,-10.6,9.9,.7,1.1,W0),...t.win(w,-10.8,-1,.5,.9,W0));k.solid(box(A,-16,B,S),-5.6,11.1,{openings:op});t.belt(w,[[10.9,.22,.18]]);m.gable(s,11,14.9,{thick:.45,cope:STONE,copeWide:.3,mid:s.long/2});t.across(A,-19,B,S,11.1,14.5,{over:.3,ends:-.25});loose(STONE,PLAIN,()=>{for(const q of [0,s.long]){const [a,b]=s.at(q,0);k.cone(a,b,.1,.3,11,11.4,7);k.cone(a,b,.3,.05,11.4,11.9,7)}})
    // Lower part between the gable and the stair, stair tower, the house behind.
    k.solid(box(-17.2,-14,-11.8,-9.5),-1,8.2,{openings:[...t.win(t.south(-9.5,-17.2,-11.8),-15.2,4.9,.6,1,W0),...crossed(t,t.south(-9.5,-17.2,-11.8),-13.2,1.6,1.8,.8)]});plane(k,o,spotAt(-17.1,8.1,-9.3),spotAt(-11.6,8.1,-9.3),spotAt(-11.6,10.4,-12.6),spotAt(-17.1,10.4,-12.6))
    const c8=Array.from({length:8},(_,i)=>{const a=-(i+.5)*Math.PI/4;return [-14.1+Math.cos(a)*2.05,-12+Math.sin(a)*2.05]}),q=t.south(-12+2.05*Math.cos(Math.PI/8),-14.9,-13.3);k.solid(ring(c8),-.6,14.4,{openings:[...t.win(q,-14.1,11.5,.55,1,W0)]});loose(STONE,PLAIN,()=>k.cone(...P(-14.1,-12),2,2.3,14.1,14.4,8));spire(k,o,...P(-14.1,-12),8,[[2.65,14.3],[1.5,16],[.06,19]],-19.8/57.2958);loose(LEAD,PLAIN,()=>k.cone(...P(-14.1,-12),.3,.06,18.2,19.3,8));t.point(...P(-14.1,-12),19.1,.8)
    const N=-20.4;k.solid(box(-17.5,N,-10.2,-13.5),-5.6,10.6,{openings:[...crossed(t,t.north(N,-17.5,-10.2),-12.4,6,1.7,1),...crossed(t,t.north(N,-17.5,-10.2),-12.4,1.6,1.8,1),...t.win(t.east(-10.2,N,-13.5),-18,8.2,.6,1.2,W0)]});t.along(-19,N,-10.2,-13.5,10.6,15,{over:.3,e1:0});m.gable(t.east(-10.2,N,-13.5),10.5,15.1,{thick:.4,cope:STONE,copeWide:.3,mid:3.45})
    k.solid(box(-18.6,-23.6,-14.8,-19),-5.6,11.4,{openings:crossed(t,t.north(-23.6,-18.6,-14.8),-16.7,6.6,1.8,1)});const g=t.north(-23.6,-18.6,-14.8);m.gable(g,11.3,16.4,{thick:.4,cope:STONE,copeWide:.3,mid:g.long/2});t.across(-18.6,-23.6,-14.8,-17,11.4,16.1,{over:.25,ends:-.2});loose(STONE,PLAIN,()=>{const c=g.long/2;for(const e of [-1,1])for(let i=1;i<7;i++){const [a,y,b]=o.spot(g,c+e*c*(1-i/7),-.1,11.4+5*i/7);k.cone(a,b,.06,.18,y+.1,y+.3,5);k.cone(a,b,.18,.03,y+.3,y+.5,5)}const [a,,b]=o.spot(g,c,-.1,0);k.cone(a,b,.1,.07,16.3,17.4,6);k.beam(o.spot(g,c-.28,-.1,17),o.spot(g,c+.28,-.1,17),.13)})
    capped(k,m,t,-15.2,-18.4,1,1.4,13,17.6,'v');capped(k,m,t,-11.4,-17,1,1.5,13,17,'v')
  })
}

function range(k,m,o,t){
  const {loose,block}=m,A=-10.2,B=7.4,N=-19.7,S=-13.9,Y=4.6
  k.using(story(['Low north wing','Niedriger Nordflügel'],['Two dormers with crockets look into the court from this low wing. It closes the court towards the gardens.','Aus diesem niedrigen Flügel blicken zwei Gauben mit Krabben in den Hof. Er schließt den Hof zu den Gärten hin ab.']),()=>{
    const s=t.south(S,A,B),n=t.north(N,A,B),op=[];for(const u of [-6.7,-.8])op.push(...crossed(t,s,u,1.3,1.9,1));op.push(...t.win(s,-3.7,.35,1,2.3,{...W0,door:'wood',leaf:'#7d4640'}),...t.win(s,3.2,.35,1,2.3,{...W0,door:'wood',leaf:'#7d4640'}));for(const u of [-7.5,-3,1.5])op.push(...t.win(n,u,1.6,.8,1.4,W0));k.solid(box(A,N,B,S),-5.6,Y,{openings:op});for(const f of [s,n])t.belt(f,[[Y-.25,.25,.2]]);t.along(A-.1,N,B,S,Y,8.7,{e1:3,over:.3})
    for(const u of [-6.7,-.8]){gothic(k,m,o,t,s,u,Y-.05,.95,1.35,.42,1.9,.35,{deep:.6});t.across(u-1,N+2.6,u+1,S,7,8.6,{over:.12})}
    // Wall between this wing and the square tower.
    t.fence(B-.1,-19,11.9,-19,-5.6,1.6,{ink:WALL,kind:ASHLAR,w:.8});t.fence(B-.1,-14.3,11.6,-13.9,-1,2.4,{ink:WALL,kind:ASHLAR,w:.5})
  })
}

function court(k,m,o,t,e,g){
  const {loose,block}=m,R=[[-20.3,-12],[-20.3,-9.9],[-21.9,-8.6],[-23,-5],[-23,1],[-22.5,4],[-21,7],[-18.7,9.2],[-3.7,14.6],[1,16],[9,16],[13,12],[13,-19.2],[-12,-19.2]]
  k.using(story(['Court','Hof'],['The court is open to the west, above a rounded wall.','Der Hof ist nach Westen offen, über einer gerundeten Mauer.']),()=>{
    k.using({ink:OLD,kind:RUBBLE},()=>k.solid(ring(R),-5.6,C0-.02));loose(COURT,CLOTH,()=>k.lid(ring(R),C0));loose(STONE,PLAIN,()=>{for(const r of [[-10.2,-13.9,12.2,-13.1],[11.2,-12,12.2,8.4]])k.solid(box(...r),0,C0+.08)});for(let i=2;i<9;i++)t.fence(...R[i-1],...R[i],-.2,C0+.75,{w:.55,ink:WALL,kind:ASHLAR})
    const [x,z]=e.P(6.5,3.2);loose(STONE,ASHLAR,()=>k.cone(x,z,.85,.8,C0,C0+.85,16));loose('#2b2a28',PLAIN,()=>k.cone(x,z,.6,.02,C0+.86,C0+.87,14))
  })
  k.using(story(['Moat and bridge','Graben und Brücke'],['A wide dry moat with walls of stone surrounds the castle. A bridge on arches leads to the gate.','Ein breiter trockener Graben mit steinernen Mauern umgibt das Schloss. Eine Brücke auf Bögen führt zum Tor.']),()=>{
    const n=EDGE.length,H=[-1,-.95,-.85,-1.3,-.6,-.35];for(let i=0;i<n;i++){const j=(i+1)%n,h=H[i],inner=[EDGE[i],EDGE[j]],outer=[OUT[j],OUT[i]],r=[...inner,...outer];k.using({ink:OLD,kind:RUBBLE},()=>k.solid(e.ring(r),-5.8,h));loose(i===5||i===4?'#c9bfa4':SAND,CLOTH,()=>{const c=[...r];k.lid(e.ring(c),h+.02)})
      const cut=i===1?[[0,.485],[.6,1]]:[[0,1]];for(const [a,b] of cut){const at=q=>[EDGE[i][0]+(EDGE[j][0]-EDGE[i][0])*q,EDGE[i][1]+(EDGE[j][1]-EDGE[i][1])*q],p=at(a),q=at(b);e.fence?0:0;fence2(k,m,e,p,q,h,i>3?.35:.6)}}
    // Bridge: two arches, a pier and parapets.
    const f=e.east(9.1,15,26.2),w=e.west(3.9,15,26.2),low=[[0,-5.8],[.5,-5.8],...e.arcs(3,-3.6,4.6,2.4,10).reverse(),[5.4,-5.8],[6.6,-5.8],...e.arcs(8.6,-3.6,3.7,2.2,10).reverse(),[10.6,-5.8],[11.2,-5.8],[11.2,-.2],[0,-.2]];
    k.using({ink:OLD,kind:RUBBLE},()=>{const seg=(u0,u1,y)=>k.solid(e.box(3.9,26.2-u1,9.1,26.2-u0),y,-.2);seg(0,.7,-5.8);seg(5.3,6.7,-5.8);const arch=(c,wd,rise)=>{const n=10;for(let i=0;i<n;i++){const a=c-wd/2+wd*i/n,b=a+wd/n,q=Math.min(1,Math.abs((a+b)/2-c)/(wd/2)),y=-3.6+rise*Math.sqrt(1-q*q);seg(a,b,y)}};arch(3,4.6,2.6);arch(8.4,3.4,2.3);seg(10.1,11.2,-5.8)});loose('#c9a79c',CLOTH,()=>k.lid(e.box(3.9,15,9.1,26.4),-.15));for(const x of [4.1,8.9]){e.fence(x,19.2,x,26,-.3,.75,{w:.5,ink:OLD})}
    loose('#6a5648',WOOD,()=>k.solid(e.box(4.7,15,8.2,19),-.1,.1))
  })
}
const fence2=(k,m,e,p,q,h,up)=>{const f=E.F(...p,...q);m.loose(OLD,RUBBLE,()=>e.slab(f,[[0,h-.3],[f.long,h-.3],[f.long,h+up],[0,h+up]],.25,-.25));m.loose(GREY,PLAIN,()=>e.slab(f,[[0,h+up],[f.long,h+up],[f.long,h+up+.14],[0,h+up+.14]],.33,-.33))}

function garden(k,m,o,t,g){
  const {loose,block}=m,G=(u,v)=>g(...P(u,v)),h=(a,b,c,d,w=.45,hi=.55,ink=BOXED)=>loose(ink,LEAVES,()=>{const L=Math.hypot(c-a,d-b),x=(b-d)/L*w/2,y=(c-a)/L*w/2,z=Math.max(G(a,b),G(c,d));k.solid(ring([[a+x,b+y],[a-x,b-y],[c-x,d-y],[c+x,d+y]]),z-.3,z+hi)})
  const frame=(a,b,c,d,w,hi)=>{h(a,b,c,b,w,hi);h(a,d,c,d,w,hi);h(a,b,a,d,w,hi);h(c,b,c,d,w,hi)}
  k.using(story(['Garden terraces','Gartenterrassen'],['In the 18th century an architect named Anjubault designed three garden terraces north of the castle. The box hedges of the upper one form knots, stars and squares.','Im 18. Jahrhundert entwarf ein Architekt namens Anjubault drei Gartenterrassen nördlich des Schlosses. Die Buchshecken der oberen bilden Knoten, Sterne und Quadrate.']),()=>{
    // A strip of crossed hedges, four large squares of knots, a strip of rounds.
    for(const [a,b] of [[-39,-30.5],[-29.5,-16.5],[-15.5,-1],[3.4,16.5],[17.8,32],[33.5,43.5]]){const n=Math.round((b-a)/3.1),e=(b-a)/n;h(a,-40.6,b,-40.6);h(a,-36,b,-36);h(a,-40.6,a,-36);h(b,-40.6,b,-36);for(let i=0;i<n;i++){h(a+i*e,-40.4,a+(i+1)*e,-36.2,.35);h(a+i*e,-36.2,a+(i+1)*e,-40.4,.35)}}
    const knot=(a,b,c,d,kind)=>{const x=(a+c)/2,y=(b+d)/2,w=(c-a)/2,q=(d-b)/2,s=.38;frame(a,b,c,d,.4,.45);if(kind===0){for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])h(x+i*w*.95,y+j*q*.95,x+i*w*.42,y+j*q*.42,s,.42);frame(x-w*.42,y-q*.42,x+w*.42,y+q*.42,s,.42);h(x-w*.25,y,x+w*.25,y,s,.42)}else if(kind===1){for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){h(x+i*w*.2,y+j*q*.75,x+i*w*.75,y+j*q*.75,s,.42);h(x+i*w*.75,y+j*q*.75,x+i*w*.75,y+j*q*.2,s,.42);h(x+i*w*.2,y+j*q*.75,x+i*w*.2,y+j*q*.4,s,.42)}h(x-w*.4,y,x+w*.4,y,s,.42)}else{const p=[[0,-.8],[.8,0],[0,.8],[-.8,0]];p.forEach(([i,j],n)=>{const [e,f]=p[(n+1)%4];h(x+i*w,y+j*q,x+e*w,y+f*q,s,.42);h(x+i*w*.4,y+j*q*.4,x+e*w*.4,y+f*q*.4,s,.42)})}}
    const plot=(a,c,s)=>{const b=-54.6,d=-43.4,x=(a+c)/2,y=(b+d)/2;frame(a-.6,b-.6,c+.6,d+.6,.6,.7);[[a,b,x-.5,y-.5],[x+.5,b,c,y-.5],[a,y+.5,x-.5,d],[x+.5,y+.5,c,d]].forEach((r,i)=>knot(...r,(i+s)%3))};plot(-30.4,-16.4,0);plot(-13.8,-.6,1);plot(4,17.4,2);plot(20,33.4,0);for(const [a,c] of [[-38.4,-33.4],[36.6,42.6]]){knot(a,-54.8,c,-49.6,1);knot(a,-48.4,c,-43.2,0)}
    // Lower terrace: wall, stair, two rows of knots, strips of crossed hedges.
    const low=G(-20,-67),up=G(-20,-59);k.using({ink:OLD,kind:RUBBLE},()=>{for(const [a,b] of [[-42,-7.4],[7.9,43]])k.solid(box(a,-62.6,b,-61.7),low-.4,up+.12)});loose(STONE,ASHLAR,()=>{k.solid(box(-2.2,-64.4,2.7,-61.7),low-.4,up+.04);for(const e of [-1,1]){const n=11;for(let i=0;i<n;i++){const a=.25+e*(2.45+i*.47),b=.25+e*(2.45+(i+1)*.47);k.solid(box(Math.min(a,b),-64.4,Math.max(a,b),-62.4),low-.4,up-(up-low)*(i+1)/(n+1))}k.solid(box(e<0?-7.4:.2,-62.4,e<0?.3:7.9,-61.7),low-.4,up+.12)}for(const u of [-2.2,2.4])k.solid(box(u,-64.5,u+.3,-61.7),up,up+.8);k.solid(box(-2.2,-64.6,2.7,-64.3),up,up+.8)})
    const cols=[[-39.6,-33],[-30.6,-18.6],[-15.4,-2.2],[2,15.6],[18.4,30.6],[33.4,39.8]];cols.forEach(([a,c],i)=>{for(const [j,b,d] of [[0,-113.6,-108.2],[1,-105,-92.8],[2,-87,-73.2]]){frame(a-.5,b-.4,c+.5,d+.4,.55,.8);const q=(i+j)%3;if(j===0||c-a<8)knot(a,b,c,d,q);else{const x=(a+c)/2,y=(b+d)/2;knot(a,b,c,d,q);frame(x-2.4,y-2.2,x+2.4,y+2.2,.35,.42);for(const e of [-1,1]){h(x+e*2.4,y,x+e*(c-a)/2,y,.35,.42);h(x,y+e*2.2,x,y+e*(d-b)/2,.35,.42)}}}})
    for(const [a,b,y0,y1] of [[-39.6,-10,-70,-66.6],[11.6,39.8,-70,-66.6]]){const n=Math.round((b-a)/3.6),e=(b-a)/n;frame(a,y0,b,y1,.4,.5);for(let i=0;i<n;i++){h(a+i*e,y0,a+(i+1)*e,y1,.3,.4);h(a+i*e,y1,a+(i+1)*e,y0,.3,.4)}}
    for(const [a,b] of [[-38,-16],[-14.5,-1],[3.6,17],[19,43]]){h(a,-60.4,b,-60.4,.5,.7);h(a,-58,b,-58,.5,.7);for(let u=a+1.2;u<b;u+=2.4)t.bush(u,-59.2,.55,1,G(u,-59.2)-.1,'#7d9150')}
  })
  k.using(story(['Front garden','Vorgarten'],['Lawns with bands of white flowers in the shape of an S lie on both sides of the avenue.','Rasenflächen mit weißen Blumenbändern in Form eines S liegen zu beiden Seiten der Allee.']),()=>{
    const S=(pts,ink)=>{const f=[];for(let i=1;i<pts.length;i++)for(let j=0;j<4;j++){const p=pts[Math.max(0,i-2)],a=pts[i-1],b=pts[i],n=pts[Math.min(pts.length-1,i+1)],s=j/4,c=q=>.5*(2*a[q]+(b[q]-p[q])*s+(2*p[q]-5*a[q]+4*b[q]-n[q])*s*s+(3*a[q]-p[q]-3*b[q]+n[q])*s*s*s);f.push([c(0),c(1)])}f.push(pts.at(-1));loose(ink,LEAVES,()=>{for(let i=1;i<f.length;i++){const [a,b]=f[i-1],[c,d]=f[i],L=Math.hypot(c-a,d-b),x=(b-d)/L,y=(c-a)/L,z=g(a,b);k.solid(E.ring([[a+x,b+y],[a-x,b-y],[c-x,d-y],[c+x,d+y]]),z-.2,z+.32)}})}
    S([[-57,15],[-60,11.4],[-64.6,12.4],[-65.2,17],[-60,21],[-55,25],[-55.2,28.8],[-60.4,28.6]],'#e4e0d2');S([[-50,50.2],[-50.4,45],[-46.4,43.2],[-43.8,47],[-44.8,54],[-43.6,60],[-40,61],[-38.8,57]],'#e4e0d2')
    for(const [x,z] of [[-52,0],[-50.4,3.4],[-47,11],[-43.8,19],[-40.3,26.6],[-56.6,2],[-55,5],[-51.6,13.2],[-48.2,21.4],[-45,29],[-68.8,33.6],[-63,31],[-54,33.8],[-50.6,39.6],[-42.6,35.2],[-37.8,32.8],[-33.6,42],[-38.2,44],[-34.2,53],[-30,51],[-25.6,60.4],[-30.2,62.4],[-69,49.4],[-60,53],[-54,50]]){const y=g(x,z);loose(BOXED,LEAVES,()=>{k.cone(x,z,.75,.95,y-.1,y+.55,8);k.cone(x,z,.95,.6,y+.55,y+1.05,8);k.cone(x,z,.6,.05,y+1.05,y+1.25,8)})}
    const [x,z]=[-8.4,56.4],y=g(x,z);loose(STONE,ASHLAR,()=>{k.cone(x,z,2.4,2.4,y-.3,y+.5,8);k.cone(x,z,.35,.25,y+.4,y+1.5,8);k.cone(x,z,.2,.9,y+1.5,y+1.8,12)});loose('#7f978f',WATER,()=>k.cone(x,z,2.1,.02,y+.52,y+.53,8))
  })
}

function house(k,m,o,t){
  const {loose}=m,A=-9.8,B=9.6,N=-4.4,S=4.6,Y=7.1
  k.using(story(['House by the castle','Haus beim Schloss'],['A steep roof and a round stair tower mark this house beside the moat.','Ein steiles Dach und ein runder Treppenturm prägen dieses Haus neben dem Graben.']),()=>{
    const w=t.west(A,N,S),s=t.south(S,A,B),n=t.north(N,A,B),e=t.east(B,N,S);k.solid(t.box(A,N,B,S),-1,Y,{openings:[...t.win(w,-2.4,5.8,.45,.8,W0),...t.win(w,2.4,2.4,.6,1.7,W0),...t.win(s,2.4,3.9,1,1.6,{...W0,cross:true}),...t.win(s,6.6,3.9,1,1.6,{...W0,cross:true}),...t.win(s,4.6,-.2,1.1,2.3,{...W0,door:'wood',leaf:'#7d4640'}),...t.win(n,-4,3.9,.9,1.5,W0),...t.win(n,4,3.9,.9,1.5,W0),...t.win(e,0,4.2,.9,1.5,W0)]})
    for(const f of [w,e])m.gable(f,Y-.1,12.2,{thick:.45,mid:f===w?4.4:4.6});t.along(A,N,B,S,Y,12.45,{mid:0,over:.4});t.tower(-4.2,5.7,2.85,-1,7,[[250,3.6,.6,.9,W0],[215,5.9,.55,.6,W0],[140,-.2,.95,2.2,{...W0,door:'wood',leaf:'#7d4640'}]],{n:32});const [x,z]=t.P(-4.2,5.7);k.using({ink:SLATES,kind:PLAIN},()=>k.lid(drum(x,z,3.2,[],28),6.95,[],true));o.bell(x,z,[[3.2,6.96],[2.3,7.9],[.08,11.2]],{n:32});loose(LEAD,PLAIN,()=>k.cone(x,z,.25,.06,10.9,11.7,8))
    t.across(-5.8,1.4,-2.6,5.7,8.2,10.2,{over:.1});t.flue(-3,2.4,.7,.9,9,12.6,{ink:STONE,kind:ASHLAR});t.flue(1,-2,1.2,.9,9.6,12.9,{ink:BRICKS,kind:BRICK})
    loose('#5a4a40',WOOD,()=>{for(const u of [-9.4,-5])k.beam([...((p)=>[p[0],-.4,p[1]])(t.P(u,-6))],[...((p)=>[p[0],5.8,p[1]])(t.P(u,-6))],.2)});k.using({ink:SLATES,kind:SLATE},()=>{const q=(u,y,v)=>{const [x,z]=t.P(u,v);return [x,y,z]},c=[q(-10,5.7,-6.3),q(-4.6,5.7,-6.3),q(-4.6,7.3,-4.3),q(-10,7.3,-4.3)];k.polygon(c);k.polygon([...c].reverse())});loose(WALL,ASHLAR,()=>k.solid(t.box(-9.8,-6.1,-4.8,-4.4),-1,2.4))
  })
}

export const castle=surveyed({
  id:'coudraymontpensier',name:['Château du Coudray-Montpensier','Schloss Le Coudray-Montpensier'],place:['Seuilly, France','Seuilly, Frankreich'],spot:[0.1688,47.1261],zero:72,survey:200,office:'fr',park:110,reach:230,woods:[45,0.2],themes:[['4',['Late Middle Ages','Spätmittelalter']]],
  clear:(x,z)=>Math.hypot(x,z)>198||clearOf([ring([[-44,-62],[-40,24],[-20,32],[30,34],[42,2],[46,-62],[43,-116],[-42,-116]]),[[-75,8],[-52,-10],[-40,-20],[-20,30],[-20,70],[-50,70]]])(x,z),
  level:[[WIDE,-5]],
  look:{loose:true,wall:['#e6dfcd',6],trim:'#ece6d6',roof:[SLATES,SLATE],windows:{wide:0.95,high:1.3,every:4,story:2.9},parts:[]},
  more,
  about:['The ground, the trees and the outlines and main heights come from the laser survey of the French mapping agency. The side seen from the avenue is measured in a photograph whose place and direction were worked out from the survey, window by window. An aerial photograph shows the roofs, the court, the moat and the southern side; a distant photograph from La Devinière shows the eastern side. Windows that no picture shows, the court side of the southern wing and the backs of the north-western house are estimated. The knots of the box garden follow the aerial picture in a simplified form, the terrace beyond them and the smaller flower beds are left out. The inside is not shown.','Gelände, Bäume sowie Umrisse und wichtigste Höhen stammen aus der Laservermessung des französischen Kartenamts. Die Seite zur Allee ist Fenster für Fenster in einer Fotografie gemessen, deren Standort und Richtung aus der Vermessung berechnet wurden. Eine Luftaufnahme zeigt Dächer, Hof, Graben und Südseite; eine ferne Aufnahme von La Devinière zeigt die Ostseite. Fenster, die kein Bild zeigt, die Hofseite des Südflügels und die Rückseiten des Nordwestbaus sind geschätzt. Die Muster des Buchsgartens folgen dem Luftbild vereinfacht, die Terrasse dahinter und die kleineren Blumenbeete fehlen. Das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The castle after the restoration of about 1930, with its moat and gardens.','Das Schloss nach der Restaurierung um 1930, mit Graben und Gärten.']]],
  mini:{view:[spotAt(2,4,0),bear(232),22,118],foot:-6},home:[spotAt(1,8,-1),bear(252),14,88],cover:[spotAt(2,9,0),bear(256),9,74],table:[...P(-2.5,-6),42,bear(236)],
  sights:[[['From the avenue','Von der Allee'],spotAt(-2,10,-1),bear(252),1,84],[['Gate tower','Torturm'],spotAt(3,11,10),bear(214),9,46],[['Main wing from the court','Hauptflügel vom Hof'],spotAt(13,10,-4),bear(262),8,34],[['Stair and turret','Treppe und Türmchen'],spotAt(12,17,-13),bear(240),6,26],[['North-western tower','Nordwestturm'],spotAt(-19,6,-16),bear(250),10,40],[['Towers from the south-east','Türme von Südosten'],spotAt(17,10,8),bear(155),22,56],[['Garden terraces','Gartenterrassen'],spotAt(0,-3,-68),bear(-28),32,84],[['House by the castle','Haus beim Schloss'],[27,5,42],220,16,38],[['From above','Von oben'],spotAt(0,0,-4),bear(226),46,120]],
  story:[['Pierre de Bournan had the castle built between 1401 and 1422. Louis, the bastard of Bourbon, and Jeanne de France enlarged it.','Pierre de Bournan ließ das Schloss zwischen 1401 und 1422 bauen. Louis, der Bastard von Bourbon, und Jeanne de France erweiterten es.'],
    ['A chapel was founded in 1452. The mason Jean Pourmène worked here between 1480 and 1490. The arms of Jeanne de France are carved on the building.','1452 wurde eine Kapelle gestiftet. Zwischen 1480 und 1490 arbeitete hier der Maurermeister Jean Pourmène. Das Wappen der Jeanne de France ist am Bau eingemeißelt.'],
    ['It was protected in 1926 and restored around 1930 by Henri Lafargue and Albert Laprade. Today it receives guests and events.','1926 wurde es unter Schutz gestellt und um 1930 von Henri Lafargue und Albert Laprade restauriert. Heute empfängt es Gäste und Veranstaltungen.']],
  sources:[['French ministry of culture: Château du Coudray Montpensier (POP, IA00011757)','https://pop.culture.gouv.fr/notice/merimee/IA00011757'],['Spotting History: Château du Coudray Montpensier','https://www.spottinghistory.com/view/14831/chateau-du-coudray-montpensier']]
})
