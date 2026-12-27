import {drum,mason,side} from './facade.js'
import {valois} from './valois.js'
import {ASHLAR,BRICK,IRON,PLAIN,SLATE,WOOD} from './kit.js'

// Tools for the smaller castles of the Loire, on a plan that stands turned (`turned` in valois.js): faces by the side they look to,
// windows, dormers, chimneys, roofs along and across the plan, round towers and points. u runs along the plan, v across it.
// `loire(k, D, inks)` also gives the tools of `mason` (as m) and `valois` (as o). argy.js shows how to use it.
export function loire(k,D,{wall='#d9ceb4',stone='#e2d8c0',shade='#c8bca0',pane='#8a6a58',slate='#5a6067',lead='#7a8289',brick='#a87c6a',dark='#33312f'}={}){
  const {P,F,box,ring,bear}=D,WALL=wall,STONE=stone,SHADE=shade,PANE=pane,SLATES=slate,LEAD=lead,BRICKS=brick,DARK=dark
  const m=mason(k,{stone,trim:stone,roof:slate}),o=valois(k,m,{stone,trim:stone,slate,lead})
  const {loose,block}=m,{spot,hip}=o,place=(u,y,v)=>{const [x,z]=P(u,v);return [x,y,z]}
  /** Faces of the plan by the side they look to; c gives the place along the face for u or v. */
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
  /** Stones in a chequer on a wall of brick. gaps: [from, to, foot, top] of the windows. */
  const chequer=(f,u0,u1,y0,y1,{w=.62,h=.44,ink=STONE,out=.014,gaps=[]}={})=>loose(ink,PLAIN,()=>{const n=Math.round((u1-u0)/w),W=(u1-u0)/n;for(let j=0;y0+j*h<y1-.1;j++)for(let i=j%2;i<n;i+=2){const a=u0+i*W,b=a+W,y=y0+j*h,Y=Math.min(y1,y+h);if(gaps.some(([p,q,r,s])=>b>p&&a<q&&Y>r&&y<s))continue;k.quad(...[[a,y],[b,y],[b,Y],[a,Y]].map(([u,v])=>spot(f,u,out,v)))}})
  return {m,o,loose,block,spot,place,hip,north,south,east,west,teeth,framed,gabled,slab,arcs,bars,belt,win,dorm,flue,along,across,end,tower,point,chequer}
}
