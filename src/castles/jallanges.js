import {pave,surveyed} from './survey.js'
import {drum,mason,side} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,GLASS,IRON,LEAVES,PLAIN,RUBBLE,SLATE,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the house to the east-south-east,
// v from the court in the north through the house to the park. The zero lies 112 m above the sea.
const D=turned(-5,68,105.2),{P,ring,box,bear}=D,N=turned(...P(25,-45.4),117.2),E=turned(...P(70.9,-37),205.9)
const WALL='#cfa794',STONE='#ece4d0',SHADE='#cfc5ae',PANE='#7d3338',SLATES='#59606c',LEAD='#7b828c',BRICKS='#b57866',GREY='#cdc4b0',RED='#8f2f35',PLASTER_='#e3dac5'
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-29.0,53.2],[-33.9,71.5],[59.7,97.0],[82.2,52.3],[63.9,43.2],[26.7,23.8],[14.5,65.0]],[[-22.2,5.3],[-25.0,15.9],[-11.5,19.6],[-8.7,9.0]]]
const story=(name,text)=>({item:{name,text}}),spotAt=(u,y,v)=>{const [x,z]=P(u,v);return [x,y,z]}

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

function more(k,ground,p,data){
  pave(data,ring([[-20.5,-50],[20.5,-45.5],[20.5,-.5],[-19,-.5],[-19,-5],[-20.5,-9]]));pave(data,ring([[-3,-66],[4,-66],[2,-48],[-2,-48]]))
  for(const r of [[-28.5,-45,-25.5,8],[-60,-21,-25.5,-18.5],[-60,-46,-28,-43.5]])pave(data,box(...r))
  k.using({ink:WALL,kind:BRICK},()=>{
    const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o,D),all=[k,m,o,t]
    house(...all);ends(...all);tower(...all);west(...all);range(...all);farm(k,m,o,t);chapel(...all);court(...all)
  })
}
const W={hood:'none',rim:.1}
/** A window with long and short stones beside it and a plain field of stone below. */
const lit=(t,f,c,y,w,h,opt={})=>t.framed(f,c,y,w,h,{tooth:.62,cols:w>1?4:2,rows:Math.max(2,Math.round(h/.45)),...opt})
/** The corner of a wall in long and short stones, on both faces. */
const quoin=(t,f,y0,y1,w=.6,ends=[0,1])=>{for(const e of ends)t.teeth(f,e?f.long:0,e?-1:1,y0,y1,{w,h:.34})}

/** A Gothic dormer: a steep gable with crockets, a flower of stone on top and points at both sides. */
function gothic(k,m,o,t,f,c,y,w,h,side,crest,foot){
  t.dorm(f,c,y,{w,h,side,foot,head:.4,top:'gable',crest,deep:3});const u=f.c(c),W=w+side*2,T=y+foot+h+.4,R=T+.18+crest
  m.loose(STONE,PLAIN,()=>{for(const s of [-1,1]){o.pinnacle(...o.spot(f,u+s*(W/2-.12),.02,T-.5),1.9,.13);m.block(f,u+s*(W/2-.14)-.12,u+s*(W/2-.14)+.12,y+foot,T-.4,.1);for(let i=1;i<6;i++){const q=i/6,[x,z]=f.at(u+s*(W/2+.12)*(1-q),0);k.cone(x,z,.05,.13,T+.35+crest*q,T+.5+crest*q,5);k.cone(x,z,.13,.03,T+.5+crest*q,T+.66+crest*q,5)}}
    const [x,z]=f.at(u,-.05);k.cone(x,z,.1,.07,R-.1,R+.9,6);k.beam(o.spot(f,u-.3,-.05,R+.55),o.spot(f,u+.3,-.05,R+.55),.13);k.cone(x,z,.16,.05,R+.8,R+1.05,6);k.cone(x,z,.05,.2,R+.05,R+.2,6);k.cone(x,z,.2,.05,R+.2,R+.35,6);m.block(f,u-w/2-.2,u+w/2+.2,T-.32,T-.14,.12)})
}

function house(k,m,o,t){
  const {loose,block}=m,V=-.45,S=8,A=-15.75,B=21.25,L=-7.3,R=13.1,Y=8.4,H=9.45
  k.using(story(['House','Wohnhaus'],['The middle part of brick and white stone dates from the late 15th century. Its dormers have steep gables with leaves of stone. In the 16th century a building was added at each end.','Der mittlere Teil aus Backstein und weißem Stein stammt aus dem späten 15. Jahrhundert. Seine Gauben haben steile Giebel mit Blättern aus Stein. Im 16. Jahrhundert kam an beiden Enden ein Bau hinzu.']),()=>{
    const n=t.north(V,A,B),s=t.south(S,A,B),low=[],high=[],back=[],holes=[],hole=(f,c,y0,y1,w)=>holes.push([f.c(c)-w/2-.65,y0,f.c(c)+w/2+.65,y1])
    // Tall glass doors of the ground floor with their arch of small panes, and the windows above them.
    for(const [u,w,y,h,into] of [[9.25,1.65,.6,3.85,high],[.6,1.6,.6,3.85,high],[-3.55,1.65,.6,3.85,high],[-9.87,1.6,.7,3.4,low]]){into.push(...lit(t,n,u,y,w,h,{rows:7,sill:false}));hole(n,u,0,4.9,w);const c=n.c(u);loose(PANE,WOOD,()=>{block(n,c-w/2,c+w/2,y+h*.7,y+h*.74,-.12,-.2);block(n,c-.06,c+.06,y,y+h*.7,-.12,-.2);block(n,c-w/2,c+w/2,y,y+.5,-.12,-.2)});loose(STONE,PLAIN,()=>{t.slab(n,[[c-w/2-.1,y+h+.3],[c+w/2+.1,y+h+.3],[c+w/2+.1,y+h+.42],[c-w/2-.1,y+h+.42]],.14,-.02);for(const q of [-1,1]){const [x,,z]=o.spot(n,c+q*(w/2+.35),.1,0);k.cone(x,z,.08,.16,y+h-.15,y+h+.1,7)}})}
    low.push(...lit(t,n,15.5,.02,1.45,4,{door:'wood',leaf:PANE,sill:false}),...lit(t,n,19.85,.4,.7,1.9),...lit(t,n,-14.15,.95,.7,1.8),...lit(t,n,15.4,5.8,1.4,2.1),...lit(t,n,-9.87,5.8,1.4,2.1),...lit(t,n,19.8,6,.5,.95,{tooth:.45}),...lit(t,n,-14.05,6.45,.5,.95,{tooth:.45}));loose('#54282c',PLAIN,()=>{const c=n.c(15.5);block(n,c-.02,c+.02,.02,4,-.1,-.2);block(n,c-.72,c+.72,2.7,2.8,-.1,-.2)})
    for(const [u,w] of [[15.5,1.45],[19.85,.7],[-14.15,.7]])hole(n,u,0,4.9,w);for(const [u,w,h] of [[15.4,1.4,3.5],[-9.87,1.4,3.5],[19.8,.5,1.7],[-14.05,.5,1.7]])hole(n,u,5,5+h,w)
    high.push(...lit(t,n,9.25,6.3,1.6,2.35),...lit(t,n,1.38,6.35,.8,2.3),...lit(t,n,-3.5,6.35,1.6,2.35));for(const [u,w] of [[9.25,1.6],[1.38,.8],[-3.5,1.6]])hole(n,u,5,9.5,w)
    // Fields of plain stone under the upper windows.
    loose(STONE,PLAIN,()=>{for(const [u,w,y] of [[9.25,1.9,6.2],[-3.5,1.9,6.2],[15.4,1.7,5.7],[-9.87,1.7,5.7]])block(n,n.c(u)-w/2,n.c(u)+w/2,5.1,y,.04)})
    hole(n,4.1,0,10,3.4);t.diaper(n,.6,n.long-.6,1,4.85,holes);t.diaper(n,.6,n.long-.6,5.1,Y-.1,holes)
    for(const [u,w] of [[-12.5,1.2],[-10,1.4],[15,1.4],[18.6,1.2]])back.push(...lit(t,s,u,.8,w,2.6),...lit(t,s,u,5.6,w,2.1));const mid=[];for(const [u,w] of [[-4.6,1.4],[-1,1.4],[3.1,1.4],[6.4,1.4],[9.6,1.4]])mid.push(...lit(t,s,u,.7,w,3),...lit(t,s,u,6,w,2.3))
    const at=(f,list)=>list
    k.solid(box(A,V,L,S),-1.2,Y,{openings:[...low.filter(q=>D.F(A,0,B,0)&&along(q[0])<L),...back.filter(q=>along(q[0])<L)]});k.solid(box(R,V,B,S),-1.2,Y,{openings:[...low.filter(q=>along(q[0])>R),...back.filter(q=>along(q[0])>R)]});k.solid(box(L,V-.02,R,S+.02),-1.2,H,{openings:[...high,...mid]})
    for(const [f,a,b,y] of [[n,n.c(B),n.c(R),Y],[n,n.c(R),n.c(L),H],[n,n.c(L),n.c(A),Y],[s,s.c(A),s.c(L),Y],[s,s.c(L),s.c(R),H],[s,s.c(R),s.c(B),Y]]){t.belt(f,[[4.88,.22,.13],[y-.3,.32,.28]],a+.02,b-.02);const g=f.part(a,b);quoin(t,g,.6,y-.35,.62)}
    t.belt(n,[[8.55,.2,.12]],n.c(R),n.c(L));k.using({ink:GREY,kind:ASHLAR},()=>k.solid(box(A-.09,V-.12,B+.09,S+.1),-1.2,.55))
    k.using({ink:GREY,kind:ASHLAR,loose:true},()=>{for(let i=0;i<3;i++)k.solid(box(14.2-i*.35,V-.6-i*.35,16.8+i*.35,V),-1,.02-i*.13)})
    t.along(L,V,R,S,H,15.35,{mid:3.8,ends:-.3,over:.3});t.along(A,V,L,S,Y,14.35,{mid:3.8,ends:-.2,over:.3});t.along(R,V,B,S,Y,14.45,{mid:3.8,ends:-.1,over:.3})
    // Gables of stone with leaves on their edges, seen above the lower roofs.
    k.using({ink:PLASTER_,kind:ASHLAR},()=>{for(const [u,f,top,y] of [[L,t.west(L,V,S),15.75,H],[R,t.east(R,V,S),15.75,H],[A,t.west(A,V,S),14.8,Y],[B,t.east(B,V,S),14.8,Y]]){const c=f.c(3.8);m.gable(f,y-.2,top,{thick:.55,cope:STONE,copeWide:.34,mid:c});loose(STONE,PLAIN,()=>{for(const [a,b] of [[0,c],[f.long,c]])for(let i=1;i<9;i++){const q=i/9,[x,yy,z]=o.spot(f,a+(b-a)*q,-.22,y+(top-y)*q);k.cone(x,z,.07,.18,yy+.1,yy+.3,5);k.cone(x,z,.18,.04,yy+.3,yy+.5,5)}o.pinnacle(...o.spot(f,c,-.22,top),1.2,.16)})}})
    for(const f of [t.west(A,V,S),t.east(B,V,S)]){quoin(t,f,.6,8,.6);t.belt(f,[[4.88,.22,.12]])}
    gothic(k,m,o,t,n,9.1,H,1.3,2.1,.68,2.35,.85);gothic(k,m,o,t,n,1.15,H,.75,1.9,.42,1.75,.95);gothic(k,m,o,t,n,-3.45,H,1.3,2.1,.68,2.35,.85)
    for(const u of [15.25,-9.73])t.dorm(n,u,Y,{w:1.2,h:1.85,side:.68,foot:1.5,head:.35,top:'ped',crest:.65,cross:true,deep:2.8})
    for(const u of [-2.9,3.1,9.5])gothic(k,m,o,t,s,u,H,1.2,2,.6,2.1,.8);for(const u of [-9.6,16.8])t.dorm(s,u,Y,{w:1.2,h:1.8,side:.6,foot:1.3,head:.35,top:'ped',crest:.65,cross:true,deep:2.8})
    t.flue(12.2,3.4,1.5,1.25,12,17.3);t.flue(-6.4,4.6,.8,1,13.5,16);t.flue(-15.2,3.1,.8,1.1,12.5,15.6,{ink:STONE,kind:ASHLAR})
    loose('#6d6f72',IRON,()=>{for(const u of [R-.15,L-.15,A+.05])k.beam(o.spot(n,n.c(u),.1,.1),o.spot(n,n.c(u),.1,Y-.1),.1)})
  })
}
/** Where a place of the map lies along the house. */
const along=([x,z])=>{const [a,b]=P(0,0),[c,d]=P(1,0);return (x-a)*(c-a)+(z-b)*(d-b)}

function ends(k,m,o,t){
  const {loose,block}=m
  k.using(story(['Corner pavilions','Eckpavillons'],['Small square pavilions rise over both ends of the front, with a window in stone and a curved roof under two points.','Über beiden Enden der Front steigen kleine viereckige Pavillons auf, mit einem steinernen Fenster und einem geschweiften Dach unter zwei Spitzen.']),()=>{
    for(const [a,b] of [[17.5,21.27],[-15.77,-12.2]]){const V=-.47,S=3.3,Y=8.2,T=11.35,n=t.north(V,a,b),c=(a+b)/2,op=lit(t,n,c,9.5,.5,.9,{tooth:.45})
      k.solid(box(a,V,b,S),Y,T,{openings:op});for(const f of [n,t.south(S,a,b),t.east(b,V,S),t.west(a,V,S)]){t.belt(f,[[T-.28,.3,.26]]);quoin(t,f,8.5,T-.3,.55)}
      k.using({ink:SLATES,kind:PLAIN},()=>k.lid(box(a-.35,V-.35,b+.35,S+.35),T-.01,[],true));t.flare(a-.35,V-.35,b+.35,S+.35,[[0,T],[.45,T+.6],[.95,T+1.9],[1.35,T+3.2],[1.72,T+4.1]])
      t.dorm(n,c,T-.1,{w:.62,h:1.1,side:.32,foot:.75,head:.22,top:'ped',crest:.35,out:-.35,deep:1.6})
      for(const v of [.95,1.9]){const [x,z]=P(c,v);t.point(x,z,T+4,1.1)}loose(LEAD,PLAIN,()=>k.beam(spotAt(c,T+4.12,.85),spotAt(c,T+4.12,2),.2,.12))}
  })
}

function tower(k,m,o,t){
  const {loose,block}=m,a=2.05,b=6.05,V=-3.9,d=.95
  k.using(story(['Stair tower','Treppenturm'],['The tower of the main stair has several sides below and ends in a square room on brackets. A round turret hangs beside it.','Der Turm der Haupttreppe ist unten vieleckig und endet in einem viereckigen Raum auf Kragsteinen. Daneben hängt ein rundes Türmchen.']),()=>{
    const r=ring([[a,.2],[a,V+d],[a+d,V],[b-d,V],[b,V+d],[b,.2]]),n=t.north(V,a+d,b-d),w=t.west(a,V+d,.2),ne=D.F(b,V+d,b-d,V),nw=D.F(a+d,V,a,V+d),e=t.east(b,V+d,.2),c=(a+b)/2,op=[]
    for(const [y,h] of [[2.6,1.15],[5.2,1.45],[8.15,1]])op.push(...t.win(n,c,y,.5,h,{...W,rim:.16,cols:2,rows:3}));for(const [y,h] of [[5.7,1.35],[8.9,1.1]])op.push(...t.win(w,-1.3,y,.62,h,{...W,rim:.16,cols:2,rows:3}))
    op.push([w.at(w.c(-1.45)),.25,'round',1.1,2.2,.35,'door']);loose(PANE,WOOD,()=>{const u=w.c(-1.45);t.slab(w,[[u-.54,.25],[u+.54,.25],...t.arcs(u,1.9,1.08,.54,8)],-.2,-.3)});loose(STONE,PLAIN,()=>{const u=w.c(-1.45);m.arch(w,u,.25,1.9,.56,.2,.12,10);k.beam(o.spot(w,u-.75,.08,2.5),o.spot(w,u,.08,3.7),.14);k.beam(o.spot(w,u+.75,.08,2.5),o.spot(w,u,.08,3.7),.14);o.pinnacle(...o.spot(w,u,.08,3.6),1.1,.12);for(const q of [-.85,.85])o.pinnacle(...o.spot(w,u+q,.08,2),1.9,.12);block(w,u-.3,u+.3,4.1,4.9,.1);m.figure(...o.spot(w,u,.16,4.1),.8,{ink:STONE,turn:bear(270)})})
    k.solid(r,-1.2,11,{openings:op});for(const f of [n,w,ne,nw,e]){t.belt(f,[[4.88,.22,.12]]);for(const g of [0,1])t.teeth(f,g?f.long:0,g?-1:1,.55,10.6,{w:f===n?.5:.42,h:.34});if(f!==n)t.diaper(f,.45,f.long-.45,.8,10.5,f===w?[[w.c(-1.3)-.8,0,w.c(-1.3)+.8,5],[w.c(-1.3)-.6,5.4,w.c(-1.3)+.6,7.3],[w.c(-1.3)-.6,8.6,w.c(-1.3)+.6,10.3]]:[])}
    k.using({ink:GREY,kind:ASHLAR},()=>k.solid(ring([[a-.1,.2],[a-.1,V+d-.04],[a+d-.04,V-.1],[b-d+.04,V-.1],[b+.1,V+d-.04],[b+.1,.2]]),-1.2,.55))
    // The square room above, on corner brackets.
    const A=a-.12,B=b+.12,U=V-.12,T=15.15,N=t.north(U,A,B),Wt=t.west(A,U,.6),Et=t.east(B,U,.6),q=[...lit(t,N,c,13.05,1.25,1.2,{cols:2,tooth:.5}),...lit(t,Wt,-1.7,13.05,.85,1.2,{cols:2,tooth:.5})]
    loose(STONE,PLAIN,()=>{for(let i=0;i<4;i++){const g=.24*(3-i);for(const [x,y,s,w0] of [[A,U,1,1],[B,U,-1,1]])k.solid(box(...s>0?[x+g*.5,y+g*.5,x+1.25-g,y+1.25-g]:[x-1.25+g,y+g*.5,x-g*.5,y+1.25-g]),10+i*.27,10.3+i*.27)}})
    k.using({ink:STONE,kind:ASHLAR},()=>k.solid(box(A-.08,U-.08,B+.08,.6),11,11.65));k.solid(box(A,U,B,.6),11.65,T,{openings:q});for(const f of [N,Wt,Et,t.south(.6,A,B)]){quoin(t,f,11.65,T-.3,.6);t.belt(f,[[T-.3,.32,.26]])}
    k.using({ink:SLATES,kind:PLAIN},()=>k.lid(box(A-.35,U-.35,B+.35,.95),T-.01,[],true));{const X=[A-.35,B+.35],Z=[U-.35,.95],q=(e,y,g=e)=>[[X[0]+e,Z[0]+g],[X[1]-e,Z[0]+g],[X[1]-e,Z[1]-g],[X[0]+e,Z[1]-g]].map(([u,v])=>spotAt(u,y,v)),L=[q(0,T),q(.55,T+.75),q(1.15,T+2.1),q(2.38,T+4.75,2.0)];k.using({ink:SLATES,kind:SLATE},()=>{for(let j=0;j<3;j++)for(let i=0;i<4;i++)o.up(L[j][i],L[j][(i+1)%4],L[j+1][(i+1)%4],L[j+1][i])});for(const v of [-2.35,-.85]){const [x,z]=P(c,v);t.point(x,z,T+4.6,1.4)}loose('#d8d8d6',IRON,()=>{const [x,z]=P(c,-1.6);k.cone(x,z,.04,.02,T+4.6,T+9.5,5)})}
    t.dorm(N,c,T+.55,{w:.5,h:.5,side:.12,foot:.05,head:.05,out:-.55,deep:.8,crest:.55,top:'gable',ink:RED,kind:WOOD})
    const [x,z]=t.tower(6.75,-.35,.92,7.9,15.5,[],{n:20});loose(STONE,PLAIN,()=>{for(const [r0,r1,y0,y1] of [[.1,.28,5.8,6.2],[.32,.46,6.2,6.7],[.5,.64,6.7,7.2],[.68,.8,7.2,7.6],[.84,1,7.6,8],[.95,1.02,11,11.25],[.95,1.12,15.2,15.5]])k.cone(x,z,r0,r1,y0,y1,20);for(let i=0;i<12;i++){const f=side(x,z,.93,bear(-90+i%2*50+(i%3)*42),.5);block(f,0,.5,8.2+i*.58,8.5+i*.58,.03)}});o.bell(x,z,[[1.2,15.45],[.8,16.2],[.1,18.2]],{n:18});t.point(x,z,18.1,1)
  })
}

function west(k,m,o,t){
  const {loose}=m,Y=6.45
  k.using(story(['West wing','Westflügel'],['A lower building with hipped roofs stands forward beside the terrace of the garden.','Ein niedrigerer Bau mit Walmdächern tritt neben der Gartenterrasse vor.']),()=>{
    const a=-25.1,c=-19.3,b=-15.7,S=8,n1=t.north(-.35,c,b),n2=t.north(-5.1,a,c),e2=t.east(c,-5.1,-.35),w=t.west(a,-5.1,S),s=t.south(S,a,b),op1=[],op2=[],sm=(f,c,y,w0,h,x={})=>t.framed(f,c,y,w0,h,{tooth:.5,cols:2,rows:3,...x})
    op1.push(...sm(n1,-18.2,.05,1.05,2.1,{door:'wood',leaf:PANE}),...sm(n1,-16.5,.6,.5,1.4),...sm(n1,-18.6,4,1,1.4));op2.push(...sm(n2,-21.2,4.2,.8,1.9),...sm(n2,-21.2,.6,.8,2),...sm(n2,-23.9,1.8,.6,.7))
    for(const v of [-3.4,0,3.4,6.4])op2.push(...sm(w,v,3.9,.8,1.7),...sm(w,v,.6,.8,1.6));for(const u of [-23.4,-20.6,-17.6])op2.push(...sm(s,u,4,.9,1.6),...sm(s,u,.7,.9,1.8))
    k.solid(ring([[a,-5.1],[a,S],[b,S],[b,-.35],[c,-.35],[c,-5.1]]),-1.6,Y,{openings:[...op1,...op2]});for(const f of [n1,n2,e2,w,s]){t.belt(f,[[Y-.25,.27,.2],[2.9,.18,.1]]);if(f!==n1)quoin(t,f,.4,Y-.3,.55)}k.using({ink:GREY,kind:ASHLAR},()=>k.solid(box(a-.07,-.4,b,S+.07),-1.6,.4))
    t.along(a,-.35,b,S,Y,11,{mid:3.8,e0:3.6,over:.25});t.across(a,-5.1,c,3.8,Y,10.6,{e0:3.3,over:.25});t.dorm(w,-1.5,7.4,{w:.6,h:.8,side:.15,foot:.1,head:.1,out:-1.1,deep:1.3,crest:.5,top:'gable',ink:RED,kind:WOOD});t.flue(-23.8,2.4,.75,1.3,8.5,12.4)
    loose(SLATES,PLAIN,()=>{const f=t.east(c,-5.1,-.35);k.quad(...[[2.2,3.9,.05],[4.5,3.9,.05],[4.5,3.1,1.3],[2.2,3.1,1.3]].map(([u,y,d])=>o.spot(f,u,d,y)));k.quad(...[[2.2,3.1,1.3],[4.5,3.1,1.3],[4.5,3.85,.05],[2.2,3.85,.05]].map(([u,y,d])=>o.spot(f,u,d,y)));k.beam(o.spot(f,2.4,1.2,0),o.spot(f,2.4,1.2,3.1),.12)})
  })
}

const PLASTER=PLASTER_
function range(k,m,o,t){
  const {loose,block}=m,a=20.65,b=29.4,X=25.1
  k.using(story(['Wing with the gateway','Flügel mit der Durchfahrt'],['This long wing of the 16th century closes the court of honour in the east. A wide arch in a small pavilion leads to the farm court behind it.','Dieser lange Flügel des 16. Jahrhunderts schließt den Ehrenhof im Osten ab. Ein weiter Bogen in einem kleinen Pavillon führt in den Wirtschaftshof dahinter.']),()=>{
    const part=(v0,v1,E0,R,win,dorms,cope)=>{const w=t.west(a,v0,v1),e=t.east(b,v0,v1),op=[],holes=[];for(const [v,kind] of win){const c=w.c(v);if(kind==='door'){op.push(...lit(t,w,v,.1,1.15,2.5,{door:'wood',leaf:PANE,sill:false,tooth:.45}));holes.push([c-1,0,c+1,3])}else if(kind==='small'){op.push(...lit(t,w,v,.1,.75,2.1,{door:'wood',leaf:PANE,round:true,tooth:.35}));holes.push([c-.8,0,c+.8,2.8])}else{op.push(...lit(t,w,v,1,1.45,2.3,{cross:true,tooth:.45}));holes.push([c-1.15,.8,c+1.15,3.6])}}
      for(let v=v0+3;v<v1-2;v+=4.5)op.push([e.at(e.c(v)),.8,'round',1.1,1.9,.3,'pane']);k.solid(box(a,v0,b,v1),-1.2,E0,{openings:op});t.diaper(w,.5,w.long-.5,.8,E0-.45,holes);for(const f of [w,e])t.belt(f,[[E0-.3,.32,.22]]);quoin(t,w,.4,E0-.35,.5)
      t.across(a,v0,b,v1,E0,R,{mid:X,over:.3,ridge:'#a9745f'});for(const v of dorms)t.dorm(w,v,E0+.55,{w:.75,h:.95,side:.14,foot:.05,head:.1,out:-.75,deep:1.4,crest:.6,top:'gable',ink:RED,kind:WOOD});k.using({ink:PLASTER,kind:ASHLAR},()=>{for(const f of cope)m.gable(f,E0-.15,R+.25,{thick:.45,cope:STONE,copeWide:.3,mid:f.c(X)})})}
    part(-45.6,-12.1,5.35,10,[[-42.6],[-39.2],[-35.4,'door'],[-32]].concat([[-20.6],[-18.3,'small'],[-14.6]]),[-42.4,-38.8,-35,-31.4,-19.4,-15],[t.north(-45.6,a,b),t.south(-12.1,a,b)]);part(-12.1,-.5,4.75,7.95,[[-10],[-7],[-4],[-1.6,'small']],[-8.8,-4.8],[])
    // Pavilion over the gateway.
    const A=19.55,V=-27.6,S=-22.5,T=6.75,w=t.west(A,V,S),c=w.long/2,q=[[w.at(c),.05,'round',3.2,3.5,3,'dark'],...lit(t,w,-25.05,4.95,.75,1,{tooth:.45})];k.solid(box(A,V,a+2.5,S),-1.2,T,{openings:q});loose(STONE,PLAIN,()=>{m.arch(w,c,.05,1.95,1.65,.38,.1,14);for(const s of [-1,1]){block(w,c+s*2.2-.2,c+s*2.2+.2,0,4.2,.12);block(w,c+s*2.2-.28,c+s*2.2+.28,3.95,4.2,.2)}});loose(RED,WOOD,()=>block(w,c-1.5,c+1.5,.1,1.9,-1.2,-1.35));t.belt(w,[[4.3,.2,.16],[T-.3,.32,.26]]);for(const f of [w,t.north(V,A,a+2.5),t.south(S,A,a+2.5)])quoin(t,f,.4,T-.35,.55);for(const f of [t.north(V,A,a+2.5),t.south(S,A,a+2.5)])t.belt(f,[[T-.3,.32,.26]])
    t.along(A,V,X,S,T,9.7,{e0:2.6,e1:0,over:.3});t.point(...P(22.1,-25.05),9.7,1.1)
    t.flue(25.1,-12.9,1.3,.9,8,12.3);t.flue(24.6,-1,1.3,1.1,6,10.4)
  })
  k.using(story(['Round tower','Rundturm'],['A small tower in a chequer of brick and stone stands at the corner beside the drive. It is one of three turrets of the 16th century that survive.','Ein kleiner Turm im Schachmuster aus Backstein und Stein steht an der Ecke neben der Auffahrt. Er ist eines von drei erhaltenen Türmchen des 16. Jahrhunderts.']),()=>{
    const r=2,[x,z]=t.tower(21.5,-46.6,r,-1.5,6.2,[[-60,1.4,.4,.9,{...W,cols:1,rows:2}],[-30,4.3,.4,.8,{...W,cols:1,rows:2}]],{n:32,kind:BRICK,ink:STONE});loose('#b98a78',PLAIN,()=>{const n=20;for(let j=0;j<14;j++)for(let i=0;i<n;i+=2){const a0=(i+j%2)/n*6.2832,p=(a,y)=>[x+Math.sin(a)*(r+.02),y,z-Math.cos(a)*(r+.02)],h=.38,y=.45+j*h,w=6.2832/n;for(let s=0;s<2;s++)k.quad(p(a0+w*(s+1)/2,y),p(a0+w*s/2,y),p(a0+w*s/2,y+h),p(a0+w*(s+1)/2,y+h))}});loose(STONE,PLAIN,()=>k.cone(x,z,r+.03,r+.22,5.85,6.2,32));o.bell(x,z,[[r+.42,6.1],[r*.78,7.2],[.08,11.4]],{n:28});t.point(x,z,11.3,.8)
  })
}

function farm(k,m,o,t0){
  const {loose,block}=m,g=(D,...a)=>tools(k,m,o,D)
  k.using(story(['Farm court','Wirtschaftshof'],['Barns and stables enclose a second court. Its eastern wing was built in 1765 and altered about 1850.','Scheunen und Ställe umschließen einen zweiten Hof. Sein Ostflügel wurde 1765 gebaut und um 1850 verändert.']),()=>{
    {const t=g(N),n=t.north(0,0,43),s=t.south(9.6,2,43),op=[];for(const u of [9,15,28,36])op.push([n.at(n.c(u)),1,'rect',.9,1.3,.3,'pane']);for(const u of [6.5,23,38.5])op.push([n.at(n.c(u)),.1,'rect',2,2.7,.3,'door']);for(const u of [16,24,32])op.push([s.at(s.c(u)),.1,'rect',1.8,2.6,.3,'door'])
      t.block4(2,0,43,9.6,-1.4,4.1,8.4,{open:op,wall:PLASTER,mid:4.9});loose('#54703a',LEAVES,()=>{for(const u of [11,18,20,25,31]){const c=n.c(u);block(n,c-1.3,c+1.3,1.2,3.6,.3)}})}
    {const t=g(E),s=t.south(8.8,2,39),n=t.north(0,2,39),op=[];for(let u=4;u<38;u+=3.4)if(Math.abs(u-17.5)>3.4)op.push(...t.win(s,u,Math.round(u/3.4)%3?1:.1,1.2,Math.round(u/3.4)%3?1.8:2.7,{round:true,hood:'none',rim:.18,cols:2}));for(const u of [6,28,34])op.push([n.at(n.c(u)),1.4,'rect',.8,1.1,.3,'pane'])
      t.block4(2,0,39,8.8,-1.2,4.05,8.2,{open:op,wall:WALL,stone:BRICK,ridge:'#a9745f'});for(const u of [24,30,35])t.dorm(s,u,4.5,{w:.8,h:1,side:.16,foot:.1,head:.1,out:-.7,deep:1.4,crest:.6,top:'gable',ink:RED,kind:WOOD})
      const f=t.south(9.7,15,20);k.solid(t.box(15,-.6,20,9.7),-1.2,5.6,{openings:[[f.at(2.5),.05,'round',3.1,3.4,3,'dark']]});t.across(15,-.6,20,9.7,5.6,9.3,{e0:2.4,e1:2.4});loose(STONE,PLAIN,()=>m.arch(f,2.5,.05,1.9,1.6,.35,.1,12));quoin(t,f,.2,5.3,.5);t.flue(12.8,4.4,.9,.8,7.4,11);t.flue(30,4.4,.9,.8,7.4,10)
      for(const [u,v] of [[1,-1],[1,9.6]]){const [x,z]=t.tower(u,v,1.35,-1.2,4.6,[],{n:20,ink:PLASTER});o.bell(x,z,[[1.7,4.5],[1,5.6],[.06,8.6]],{n:20})}}
    // Open shed at the southern side.
    {const t=t0,a=33,b=59,n=t.north(-2.8,a,b);k.using({ink:PLASTER,kind:RUBBLE},()=>{k.solid(box(a,5.9,b,6.6),-1,5);k.solid(box(a,-2.8,a+.5,6.6),-1,4.4);k.solid(box(b-.5,-2.8,b,6.6),-1,4.4)});t.along(a,-2.8,b,6.6,4.6,8.8,{mid:2.1,e0:3.6});loose('#6d5340',WOOD,()=>{for(let u=a+.4;u<b;u+=3.1){k.solid(box(u-.13,-2.7,u+.13,-2.44),-.5,4.6);k.beam(spotAt(u,3.3,-2.57),spotAt(u+1,4.5,-2.57),.14)}k.beam(spotAt(a,4.45,-2.57),spotAt(b,4.45,-2.57),.25)})
      k.using({ink:SLATES,kind:SLATE},()=>{k.solid(box(29.5,-6.8,41.5,-2.9),-1,3.7)})}
  })
}

function chapel(k,m,o,t){
  const {loose,block}=m,a=-31.2,b=-20.6,V=-52.2,S=-46.5,Y=4,R=6.9
  k.using(story(['Chapel','Kapelle'],['The white chapel of the 17th century stands at the north-western corner of the court. It is protected together with the iron gate.','Die weiße Kapelle des 17. Jahrhunderts steht an der nordwestlichen Ecke des Hofs. Sie ist zusammen mit dem Eisentor geschützt.']),()=>{
    const n=t.north(V,a+1.9,b),s=t.south(S,a+1.9,b),e=t.east(b,V,S),op=[...t.win(n,-28.4,.6,1,2.3,{round:true,hood:'none',rim:.18}),...t.win(n,-22.2,.6,1,2.3,{round:true,hood:'none',rim:.18}),...t.win(s,-28,.6,1,2.3,{round:true,hood:'none',rim:.18}),...t.win(s,-23.4,.6,1,2.3,{round:true,hood:'none',rim:.18})],door=[e.at(e.long/2),-.1,'round',1.5,3,.35,'door']
    k.using({ink:'#ece7da',kind:ASHLAR},()=>{k.solid(ring([[a,-50.6],[a,-48.1],[a+1.9,S],[b,S],[b,V],[a+1.9,V]]),-3,Y,{openings:[...op,door]});for(const f of [n,s,e])t.belt(f,[[Y-.35,.37,.26]])
      const w=2.85,c=e.long/2;t.slab(e,[[c-w-.2,Y],[c+w+.2,Y],[c+w,Y+.7],...t.arcs(c,Y+.7,w*2,2.7,16),[c-w,Y+.7]],.15,-.45)
      const r=[[-27,V+.1],[-27,-53.4],[-26.2,-54.6],[-24.6,-54.6],[-23.8,-53.4],[-23.8,V+.1]].reverse(),f=t.north(-54.6,-26.2,-24.6);k.solid(ring(r),-3,3.3,{openings:t.win(f,-25.4,.3,.65,1.6,{round:true,hood:'none',rim:.14})})})
    loose(STONE,PLAIN,()=>{const c=e.long/2;m.arch(e,c,Y+.7,Y+.7,2.65,.3,.28,16);for(const q of [-1,1]){block(e,c+q*2.55-.25,c+q*2.55+.25,-.3,Y-.35,.16);block(e,c+q*1.15-.15,c+q*1.15+.15,-.3,2.6,.1)}for(const [x,f] of [[0,n],[n.long,n],[0,s],[s.long,s]])for(let y=-1.5;y<3.4;y+=.55)block(f,x?x-.7:0,x?x:.7,y,y+.48,.06);const [x,z]=e.at(c,-.2);k.cone(x,z,.08,.05,Y+3.4,Y+4.6,6);k.beam(o.spot(e,c-.25,-.2,Y+4.2),o.spot(e,c+.25,-.2,Y+4.2),.08)})
    t.along(a+.2,V,b-.4,S,Y,R,{e0:2.8,over:.3});const [x,z]=P(-25.4,-53);o.bell(x,z,[[2.05,3.2],[1.4,3.9],[.7,5],[.05,5.8]],{n:12});loose('#a3553f',PLAIN,()=>{const [x,z]=P(-25.4,-53);k.cone(x,z,.02,.02,5.7,6.2,4)})
  })
}

function court(k,m,o,t){
  const {loose,block}=m,w={ink:'#d9cfb9',w:.55}
  k.using(story(['Court and iron gate','Hof und Eisentor'],['A wall with a railing closes the court to the north. The iron gate, crowned with scrolls, opens on the drive.','Eine Mauer mit Gitter schließt den Hof nach Norden ab. Das Eisentor mit seiner Bekrönung aus Ranken öffnet sich zur Auffahrt.']),()=>{
    const Z=u=>-50.3+(u+20)*.1075;for(const [a,b] of [[-20.3,-2.7],[1.9,19.7]]){t.fence(a,Z(a),b,Z(b),-3,.55,w);const f=D.F(b,Z(b),a,Z(a));loose('#3b3a38',IRON,()=>{k.beam(o.spot(f,0,0,1.75),o.spot(f,f.long,0,1.75),.05);k.beam(o.spot(f,0,0,.85),o.spot(f,f.long,0,.85),.05);for(let u=.15;u<f.long;u+=.33)k.beam(o.spot(f,u,0,.65),o.spot(f,u,0,1.95),.03)});t.hedge(a+1,Z(a)+1.4,b-1,Z(b)+1,.6)}
    t.fence(-21.4,-46.4,-21.4,-22.2,-3,.85,w);t.fence(-21.4,-19.6,-21.4,-5.2,-3,.85,w);for(const v of [-22.2,-19.6])k.using({ink:STONE,kind:ASHLAR},()=>k.solid(box(-21.8,v-.4,-21,v+.4),-1.5,2.4))
    const f=D.F(2,Z(2),-2.8,Z(-2.8)),L=f.long,c=L/2;loose('#33322f',IRON,()=>{const p=(u,y,d=0)=>o.spot(f,u,d,y),bar=(a,b,r=.05)=>k.beam(a,b,r);for(const [a,b] of [[0,.75],[L-.75,L]]){for(const u of [a,b])for(const d of [-.35,.35])bar(p(u,-.6,d),p(u,3.4,d),.07);for(const y of [.2,1.2,2.2,3.2,3.4])for(const d of [-.35,.35])bar(p(a,y,d),p(b,y,d));for(let i=0;i<4;i++){bar(p(a,.2+i*.8,.35),p(b,1+i*.8,.35),.03);bar(p(b,.2+i*.8,.35),p(a,1+i*.8,.35),.03)}}
        bar(p(0,3.4),p(L,3.4),.1);bar(p(0,3.55),p(L,3.55),.05);const arc=(u,y,r,a0,a1,n=10,s=.05)=>{let q;for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)/57.3,z=p(u+Math.cos(a)*r,y+Math.sin(a)*r);if(q)bar(q,z,s);q=z}};arc(c,3.55,1.75,0,180,16,.07);arc(c,3.55,1.35,0,180,14);for(const s of [-1,1]){arc(c+s*.5,4.1,.4,0,360,10);arc(c+s*1.55,3.9,.32,0,360,8);arc(c+s*2,3.75,.2,0,360,7);arc(c+s*.85,4.75,.25,0,360,7);arc(c+s*.25,5,.22,0,360,7)}arc(c,4.5,.35,0,360,10);bar(p(c,5.2),p(c,6),.06);bar(p(c-.2,5.7),p(c+.2,5.7),.05)
        for(const [e,s] of [[.75,1],[L-.75,-1]])for(let i=0;i<7;i++){const d=-.2-i*.26,u=e+s*i*.08;bar(p(u,-.2,d),p(u,2.6,d),.035);if(i)for(const y of [.1,1.1,2.5])bar(p(u,y,d),p(e+s*(i-1)*.08,y,d+.26),.05)}})
    // Cut yews along the drive, hedges before the terrace and the beds of the garden.
    loose('#4c6a38',LEAVES,()=>{for(const [u,v] of [[-4.3,-51.5],[3.2,-51],[-6,-56],[4.8,-55.5],[-14,-57],[10.5,-53],[17,-51.5],[-19,-58]]){const [x,z]=P(u,v),y=ground(x,z);k.cone(x,z,.85,.05,y,y+2.1,4)}})
    t.hedge(-18.9,-3.8,-15.9,-2.8,1);t.hedge(-24.6,-9.8,-22.5,-6,1.1,.3);t.hedge(-22.4,-44,-21.9,-24,1.6,-.6)
    for(const [a,b,c0,d] of [[-41.5,-43,-29.5,-22.5],[-41.5,-17.5,-29.5,3]]){for(const r of [[a,b,c0,b+.6],[a,d-.6,c0,d],[a,b,a+.6,d],[c0-.6,b,c0,d]])t.hedge(...r,.7,-1.1);loose('#a35a6d',LEAVES,()=>{for(let i=0;i<8;i++){const [x,z]=P((a+c0)/2+Math.cos(i*.785)*1.6,(b+d)/2+Math.sin(i*.785)*1.6);k.cone(x,z,.6,.2,-1.1,-.2,7)}})}
    for(const u of [-43.6,-47])t.hedge(u,-43,u+.8,-6,1.4,-1.3);loose('#4a6038',WOOD,()=>{});loose(STONE,PLAIN,()=>{for(const [u,v] of [[13.6,-1.7],[17.4,-1.7]]){const [x,z]=P(u,v);k.cone(x,z,.3,.42,.1,.6,8)}});loose('#4f6d3a',LEAVES,()=>{for(const [u,v] of [[13.6,-1.7],[17.4,-1.7],[7.6,-1.4],[-1.5,-1.4],[-7.4,-1.4]]){const [x,z]=P(u,v);k.cone(x,z,.35,.42,.55,1,8);k.cone(x,z,.42,.1,1,1.5,8)}})
  })
  function ground(x,z){return -1}
}

export const castle=surveyed({
  id:'jallanges',name:['Château de Jallanges','Schloss Jallanges'],place:['Vernou-sur-Brenne, France','Vernou-sur-Brenne, Frankreich'],spot:[0.8298,47.4452],zero:112,survey:200,office:'fr',park:150,reach:230,woods:[60,0.2],themes:[['4',['Late Middle Ages','Spätmittelalter']],['5',['Renaissance','Renaissance']]],
  clear:(x,z)=>Math.hypot(x,z)>198||clearOf([ring([[-42,-47],[-20,-54],[20,-50],[74,-39],[70,9],[-34,9],[-42,4]]),ring([[-22,-62],[12,-62],[12,-46],[-22,-46]]),ring([[-34,-54],[-19,-54],[-19,-44],[-34,-44]])])(x,z),
  look:{loose:true,wall:['#e2d9c6',6],trim:'#ece6d6',roof:[SLATES,SLATE],windows:{wide:0.95,high:1.3,every:4,story:2.9},parts:[]},
  more,
  about:['The ground, the trees and the outlines and heights of all buildings come from the laser survey of the French mapping agency. The front to the court, the wing with the gateway, the chapel and the iron gate are drawn after photographs, the front window by window. The laser missed the roof of the stair tower; its height is taken from a photograph. No free photograph shows the side to the park: only its dormers are known, from the aerial picture, and its other windows are estimated, as are those of the farm court. The drawing of the iron gate is simplified. The inside is not shown.','Gelände, Bäume sowie Umrisse und Höhen aller Bauten stammen aus der Laservermessung des französischen Kartenamts. Hoffront, Flügel mit der Durchfahrt, Kapelle und Eisentor sind nach Fotografien gezeichnet, die Front Fenster für Fenster. Das Dach des Treppenturms hat der Laser verfehlt; seine Höhe ist aus einer Fotografie genommen. Die Seite zum Park zeigt keine freie Fotografie: Bekannt sind nur ihre Gauben aus dem Luftbild, die übrigen Fenster sind geschätzt, ebenso die des Wirtschaftshofs. Das Eisentor ist vereinfacht. Das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The house with its two courts, the chapel and the garden.','Das Wohnhaus mit seinen zwei Höfen, Kapelle und Garten.']]],
  mini:{view:[spotAt(8,2,-18),bear(-28),32,130],foot:-3},home:[spotAt(3,5,-6),bear(-24),19,62],cover:[spotAt(2,8,0),bear(-12),8,48],table:[...P(1,-15),29,bear(-14)],
  sights:[[['Front to the court','Hoffront'],spotAt(2.5,8,0),bear(0),4,42],[['Stair tower','Treppenturm'],spotAt(3.5,9,-2),bear(-42),6,27],[['Gothic dormers','Gotische Gauben'],spotAt(-1,11.5,0),bear(-8),5,17],[['Gateway to the farm court','Durchfahrt zum Wirtschaftshof'],spotAt(21,4,-26),bear(-80),10,34],[['Round tower and iron gate','Rundturm und Eisentor'],spotAt(8,3,-47),bear(-14),10,38],[['Chapel','Kapelle'],spotAt(-25,2.5,-49),bear(38),14,26],[['Park side','Parkseite'],spotAt(2,6,8),bear(192),12,46],[['From above','Von oben'],spotAt(18,0,-20),bear(-20),52,135]],
  story:[['Jallanges was a fief of the castle of Amboise. The middle of the house was built at the end of the 15th century in brick and white stone.','Jallanges war ein Lehen der Burg Amboise. Die Mitte des Hauses wurde Ende des 15. Jahrhunderts aus Backstein und weißem Stein gebaut.'],
    ['In the 16th century the house grew to both sides, and a wing with a gateway was added. In 1631 Jallanges became the seat of a castellany. The chapel is from the 17th century.','Im 16. Jahrhundert wuchs das Haus nach beiden Seiten, und ein Flügel mit einer Durchfahrt kam hinzu. 1631 wurde Jallanges Sitz einer Kastellanei. Die Kapelle stammt aus dem 17. Jahrhundert.'],
    ['The iron gate, the chapel and the rest of the southern park gate have been protected since 1946. The gardens and rooms can be visited.','Eisentor, Kapelle und die Reste des südlichen Parktors stehen seit 1946 unter Schutz. Gärten und Räume können besichtigt werden.']],
  sources:[['French ministry of culture: Château de Jallanges (POP, PA00098281)','https://pop.culture.gouv.fr/notice/merimee/PA00098281'],['La France à vélo: Château of Jallanges','https://en.francevelotourisme.com/leasure/sites-and-historical-monuments/chateau-of-jallanges']]
})
