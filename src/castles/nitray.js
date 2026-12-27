import {pave,surveyed} from './survey.js'
import {drum,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,GLASS,IRON,LEAVES,PLAIN,RUBBLE,SLATE,TILES,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the house to the south-south-west,
// v from the park through the house to the court in the west-north-west. The zero lies 69.5 m above the sea.
const D=turned(0.5,-2.5,207),{P,ring,box,bear}=D
const WALL='#eee7d6',STONE='#ece6d6',SHADE='#d2c8b2',PANE='#e9e2cf',SLATES='#565d68',LEAD='#7a7f86',BRICKS='#b56a58',TILE='#8b665c',GREY='#cfc7b4',RED='#9a3a32',OAK='#a06a3c'
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-4,-24],[17,-24],[-3,22],[-14,30],[-30,32],[-38,26],[-52,62],[-62,60],[-98,36],[-36,-54],[-4,-46]]]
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
  pave(data,box(-24,5.8,21,30));pave(data,box(-24,30,-16,46));pave(data,box(27,27,73,56));pave(data,box(-48,19,-28,34));pave(data,box(33.8,2,40,28))
  k.using({ink:WALL,kind:PLAIN},()=>{
    const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:TILE,inlay:'#9a988f'}),t=tools(k,m,o,D),all=[k,m,o,t]
    house(...all);stair(...all);terrace(...all);gate(...all);pavilion(...all);ranges(k,m,o);court(...all)
  })
}

const COLS=[[-15,1],[-9.6,0],[-.5,0],[3.9,1],[12.2,1]]
/** A window between two flat pilasters, big: with two lights and a cross of stone. */
function lightOf(k,m,o,f,c,y,big,h){
  const u=f.c?f.c(c):c,w=big?1.9:1
  m.loose(STONE,PLAIN,()=>{for(const s of [-1,1]){const a=u+s*(w/2+.42);m.block(f,a-.17,a+.17,y-.1,y+h+.12,.1);m.block(f,a-.22,a+.22,y-.15,y+.2,.15);m.block(f,a-.24,a+.24,y+h+.12,y+h+.36,.19);for(const e of [.35,.7])m.block(f,a-.1,a+.1,y+h*e-.1,y+h*e+.1,.14)}m.block(f,u-w/2-.72,u+w/2+.72,y-.34,y-.12,.2)})
  return o.cross(f,u,y,w,h,{n:big?2:1,cross:[.62],rim:.14,panes:3,sill:false,post:.18})
}
/** The short panels between two storeys, each with a lozenge. */
const panels=(k,m,o,f,c,big,y0,y1)=>{const u=f.c(c),w=big?1.9:1;m.loose(STONE,PLAIN,()=>{for(const s of [-1,1]){const a=u+s*(w/2+.42);m.block(f,a-.17,a+.17,y0,y1,.09)}});m.loose('#a9a497',PLAIN,()=>{for(const s of [-1,1]){const a=u+s*(w/2+.42);k.polygon([[0,-.28],[.1,0],[0,.28],[-.1,0]].map(([i,j])=>o.spot(f,a+i,.11,(y0+y1)/2+j)))}})}

function house(k,m,o,t){
  const {loose,block}=m,A=-19,B=20.4,N=-4.25,S=5.7,Y=8.35,R=16.85
  k.using(story(['House','Wohnhaus'],['Emery Lopin, master of requests of the king’s mother and mayor of Tours, owned Nitray in 1516 and is taken for the builder of this house. White stone, windows with stone crosses between flat pilasters, and dormers with gables and points show the early Renaissance.','Emery Lopin, Bittschriftenmeister der Königsmutter und Bürgermeister von Tours, besaß Nitray 1516 und gilt als Bauherr dieses Hauses. Weißer Stein, Fenster mit Steinkreuzen zwischen flachen Pilastern und Gauben mit Giebeln und Spitzen zeigen die frühe Renaissance.']),()=>{
    const s=t.south(S,A,B),n=t.north(N,A,B),w=t.west(A,N,S),e=t.east(B,N,S),op=[],side_=(f,c,y,wide,h,opt={})=>t.win(f,c,y,wide,h,{hood:'none',rim:.14,...opt})
    for(const [u,big] of COLS){op.push(...lightOf(k,m,o,s,u,.78,big,2.8),...lightOf(k,m,o,s,u,5.12,big,2.62));panels(k,m,o,s,u,big,4.12,4.98)}
    op.push(...lightOf(k,m,o,s,-5.1,5.12,0,2.62))
    // The oak door with its small lights and the tablet above it.
    {const c=s.c(-5.1),w0=2;op.push([s.at(c),.05,'rect',w0,3.6,.35,'door']);loose(OAK,WOOD,()=>{t.slab(s,[[c-1,.05],[c+1,.05],[c+1,3.65],[c-1,3.65]],-.2,-.3)});loose('#7c4d28',PLAIN,()=>{for(const q of [-.5,.5])for(const y of [.95,1.95]){const d=(a,b,r)=>k.polygon([[0,-r*1.3],[r,0],[0,r*1.3],[-r,0]].map(([i,j])=>o.spot(s,a+i,-.18,b+j)));d(c+q,y,.33)}block(s,c-.03,c+.03,.05,3.65,-.17,-.25);block(s,c-1,c+1,2.68,2.78,-.14,-.25)});loose('#2f3337',PLAIN,()=>{for(let i=0;i<4;i++)block(s,c-.88+i*.46,c-.5+i*.46,2.95,3.5,-.18,-.25)})
      loose(STONE,PLAIN,()=>{for(const q of [-1,1]){const a=c+q*1.32;block(s,a-.2,a+.2,.05,3.6,.16);block(s,a-.27,a+.27,.05,.6,.24);block(s,a-.28,a+.28,3.55,3.9,.26)}block(s,c-1.05,c+1.05,3.65,3.9,.08);block(s,c-1.55,c+1.55,3.9,4.1,.28);block(s,c-1.3,c+1.3,4.15,4.9,.14);block(s,c-1.5,c+1.5,4.88,5.06,.26);for(const q of [-1.35,1.35])o.pinnacle(...o.spot(s,c+q,.12,4.9),.8,.12)});loose(SHADE,PLAIN,()=>block(s,c-.8,c+.8,4.3,4.75,.17))
      k.using({ink:GREY,kind:ASHLAR,loose:true},()=>{for(let i=0;i<3;i++)k.solid(box(-6.9-i*.25,S-.1,-3.3+i*.25,S+.6+i*.35),-.9,.03-i*.16)})}
    // Stair door, small windows of the stair and vents of the cellar.
    op.push([s.at(s.c(17.8)),-.35,'rect',1.15,1.75,.3,'door'],...side_(s,17.8,2.78,.72,.85),...side_(s,17.8,5.35,.75,1));loose(OAK,WOOD,()=>{const c=s.c(17.8);t.slab(s,[[c-.56,-.34],[c+.56,-.34],[c+.56,1.38],[c-.56,1.38]],-.14,-.22)});loose(STONE,PLAIN,()=>{const c=s.c(17.8);block(s,c-1.05,c+1.05,1.55,1.8,.24);for(const q of [-.86,.86])block(s,c+q-.13,c+q+.13,1.2,1.58,.16);block(s,c-.75,c+.75,2.5,2.66,.16)})
    k.using({ink:GREY,kind:ASHLAR,loose:true},()=>{for(let i=0;i<4;i++)k.solid(box(16.9-i*.05,S-.1,18.8+i*.28,S+.5+i*.3),-1.1,-.38-i*.17)})
    for(const u of [-7.6,1,6.2,14.4])op.push([s.at(s.c(u)),-.35,'rect',.7,.5,.3,'dark'])
    // Park front.
    for(const [u,big] of [[17,0],[13.4,0],[5.9,1],[-.3,0],[-8.4,0],[-13,1]]){op.push(...lightOf(k,m,o,n,u,.35,big,2.95),...lightOf(k,m,o,n,u,4.85,big,2.75));panels(k,m,o,n,u,big,3.98,4.7);op.push(...side_(n,u===13.4?14.2:u,-2.15,big?1.3:.75,.95,{sill:false}))}
    op.push(...side_(n,-3.4,4.85,.95,1.65),...side_(n,-3.4,2.35,.65,.75),[n.at(n.c(-3)),-.62,'rect',1.15,2.15,.3,'door']);loose(STONE,PLAIN,()=>{const c=n.c(-3);for(const q of [-.8,.8])block(n,c+q-.16,c+q+.16,-.6,1.6,.12);block(n,c-1.1,c+1.1,1.6,1.85,.24)});loose('#b9b2a2',WOOD,()=>{const c=n.c(-3);t.slab(n,[[c-.57,-.6],[c+.57,-.6],[c+.57,1.52],[c-.57,1.52]],-.12,-.2)})
    // North and south ends.
    op.push(...o.cross(w,w.c(1.3),4.9,1.15,2.3,{n:1,cross:[.6],rim:.18,panes:3}),...side_(w,-3.1,4.9,.42,.7),...side_(w,-3.1,1.2,.42,.7));loose(STONE,PLAIN,()=>{const c=w.c(1.3);for(const q of [-.95,.95])block(w,c+q-.17,c+q+.17,4.7,7.4,.12);block(w,c-1.25,c+1.25,7.4,7.62,.2)})
    op.push(...o.cross(e,e.c(3.2),.6,1.2,2.4,{n:1,cross:[.55],rim:.18,panes:3}),...side_(e,3.2,5.1,.7,1))
    k.using({ink:WALL,kind:ASHLAR},()=>k.solid(box(A,N,B,S),-4,Y,{openings:op}))
    for(const f of [s,n])t.belt(f,[[3.96,.16,.14],[5-(f===n?.25:0),.14,.13],[7.95,.4,.34]]);for(const f of [w,e])t.belt(f,[[7.95,.2,.12]]);loose(LEAD,PLAIN,()=>block(s,0,35.4,Y,Y+.12,.42));loose(LEAD,PLAIN,()=>block(n,0,n.long,Y,Y+.12,.42))
    k.using({ink:GREY,kind:ASHLAR},()=>k.solid(box(A-.08,N,B+.08,S+.08),-4,.38,{openings:[]}));for(const u of [9,-12.3])loose('#ddd3bf',PLAIN,()=>k.beam(o.spot(s,s.c(u),.12,-.4),o.spot(s,s.c(u),.12,8),.12))
    for(const [f,q] of [[w,0],[w,1],[e,0],[e,1]])t.teeth(f,q?f.long:0,q?-1:1,.4,7.9,{w:.7,h:.45})
    // Gables with crockets on their edges.
    for(const [f,holes] of [[w,[[-2.3,8.9,.75,1.15],[3.6,9.1,.8,1.3],[.9,12.6,.65,.9]]],[e,[[1.6,9.2,.85,1.05],[2.7,9.2,.4,.6],[.6,12.8,.6,.8]]]]){const mid=f.c(.72);k.using({ink:WALL,kind:ASHLAR},()=>m.gable(f,Y-.15,R+.35,{thick:.6,cope:STONE,copeWide:.35,mid}));for(const q of holes)t.sham(f,...q);loose(STONE,PLAIN,()=>{for(const [a,b] of [[0,mid],[f.long,mid]])for(let i=1;i<11;i++){const q=i/11,[x,y,z]=o.spot(f,a+(b-a)*q,-.25,Y+.2+(R+.35-Y)*q);k.cone(x,z,.08,.14,y+.1,y+.26,6);k.cone(x,z,.14,.04,y+.26,y+.42,6)}for(const a of [.1,f.long-.1])o.pinnacle(...o.spot(f,a,-.25,Y),1.3,.2);o.pinnacle(...o.spot(f,mid,-.25,R+.4),1.1,.18)})}
    k.using({ink:SLATES,kind:SLATE},()=>t.along(A,N,B,S,Y,R,{mid:.72,ends:-.25,over:.4,ridge:TILE}))
    for(const [u,big] of [...COLS,[-5.1,0]])t.rich(s,u,Y,{w:big?1.75:.92,h:2,side:big?.62:.64,foot:.92,crest:big?2.5:2.3,big})
    for(const [u,big] of [[17,0],[13.4,0],[5.9,1],[-.3,0],[-8.4,0],[-13,1]])shell(n,u,big)
    function panel(f,c,w){loose(SHADE,PLAIN,()=>block(f,c-w/2,c+w/2,Y+.22,Y+.68,.02))}
    /** A dormer of the park front with a shell under a round arch. */
    function shell(f,u,big){const wide=big?2.9:2,win=big?1.75:.9;t.dorm(f,u,Y,{w:win,h:1.95,side:(wide-win)/2,foot:.75,head:.35,top:'none',crest:1.1,cross:!!big,deep:2.6});const c=f.c(u),y=Y+.75+1.95+.35+.18,r=wide*.42;loose(STONE,PLAIN,()=>{for(const q of [-1,1]){block(f,c+q*(wide/2-.2)-.16,c+q*(wide/2-.2)+.16,Y+.5,y-.2,.14);o.pinnacle(...o.spot(f,c+q*(wide/2-.12),-.05,y),.95,.13)}t.slab(f,t.arcs(c,y,r*2,r*.95,10),.02,-.3);m.arch(f,c,y,y,r-.08,.17,.13,10);for(let i=1;i<8;i++){const a=i/8*Math.PI;k.beam(o.spot(f,c,.05,y+.08),o.spot(f,c+Math.cos(a)*r*.9,.05,y+Math.sin(a)*r*.86),.07,.08)}block(f,c-wide/2,c+wide/2,Y+.15,Y+.28,.12)});panel(f,c,win)}
    // Chimneys with lozenges.
    const L=bear(180);for(const [u,v,l,w,y0,y1,style] of [[-18.2,1.6,1.9,1.35,12.5,17.9,'lozenge'],[-2.7,1.9,1.6,1.05,12.5,18,'lozenge'],[8.9,1.95,1.5,1,12.5,18.1,'ring'],[-6.9,-1.2,1.7,1,11.5,18.4,'ring'],[8.5,0,2,1.4,13.5,18.5,'lozenge'],[19.55,-.1,1.9,1,13,18.2,'lozenge']]){const [x,z]=P(u,v);o.stack(x,z,L,y0,y1,{l,w,style,hat:false,ink:'#ddd5c2'})}
  })
}

function stair(k,m,o,t){
  const {loose,block}=m,Y=8.35
  k.using(story(['Stair towers','Treppentürme'],['Two stair towers cut through the roof. The one at the south-western corner rises square above the court under a pointed roof; the other stands in the park front.','Zwei Treppentürme durchbrechen das Dach. Der an der Südwestecke steigt viereckig über dem Hof auf und trägt ein spitzes Dach; der andere steht in der Parkfront.']),()=>{
    const a=16.55,b=20.42,N=1.95,S=5.72,T=13.4,s=t.south(S,a,b),w=t.west(a,N,S),e=t.east(b,N,S),n=t.north(N,a,b),c=s.c(17.95),op=[]
    for(const [y,h,cr] of [[8.72,.9,0],[11.1,1.6,1]]){op.push(...t.win(s,17.95,y,.75,h,{hood:'none',rim:.1,cross:false,cols:2,rows:cr?4:2}));loose(STONE,PLAIN,()=>{for(const q of [-.68,.68]){block(s,c+q-.13,c+q+.13,y-.1,y+h+.1,.1);block(s,c+q-.18,c+q+.18,y+h+.1,y+h+.3,.17)}if(cr)block(s,c-.38,c+.38,y+1,y+1.12,-.03,-.24)})}
    k.using({ink:WALL,kind:ASHLAR},()=>k.solid(box(a,N,b,S),7.6,T,{openings:op}));for(const f of [s,w,e,n])t.belt(f,[[9.85,.15,.16],[10.85,.15,.18],[12.75,.12,.1],[13.05,.35,.3]]);loose('#a9a497',PLAIN,()=>{for(const q of [-.68,.68])k.polygon([[0,-.3],[.11,0],[0,.3],[-.11,0]].map(([i,j])=>o.spot(s,c+q+i,.03,10.42+j)))})
    t.flare(a-.42,N-.42,b+.42,S+.42,[[0,T],[.55,T+.75],[1.2,T+2.1],[1.75,T+3.7],[2.24,T+5.1]]);k.using({ink:SLATES,kind:PLAIN},()=>k.lid(box(a-.42,N-.42,b+.42,S+.42),T-.01,[],true));{const [x,z]=P((a+b)/2,(N+S)/2);loose(LEAD,PLAIN,()=>{k.cone(x,z,.16,.12,T+4.9,T+5.9,8);k.cone(x,z,.05,.03,T+5.8,T+6.6,6)})}
    // The bay of the stair in the park front, with its own dormer near the ridge.
    const A=-5.1,B=-1.75,V=-4.27,f=t.north(V,A,B),q=f.long/2,W=[...t.win(f,-3.4,Y+.45,.9,1.5,{hood:'none',rim:.12,rows:3}),...t.win(f,-3.4,Y+4,1,1.75,{hood:'flat',rim:.14,rows:3})]
    k.using({ink:WALL,kind:ASHLAR},()=>k.solid(box(A,V,B,.6),7.6,Y+6.1,{openings:W}));for(const g of [f,t.east(B,V,.6),t.west(A,V,.6)])t.belt(g,[[Y,.2,.2],[Y+3.1,.3,.22],[Y+5.95,.2,.2]]);loose(STONE,PLAIN,()=>{t.slab(f,t.arcs(q,Y+6.1,1.9,.95,10),.05,-.3);m.arch(f,q,Y+6.1,Y+6.1,.78,.17,.14,10);for(const s of [.3,f.long-.3]){block(f,s-.16,s+.16,Y+3.4,Y+5.95,.1);o.pinnacle(...o.spot(f,s,-.05,Y+6.1),1,.14)}})
    t.across(A,V,B,.7,Y+6.12,Y+8.4,{e0:.6,over:.12});t.point(...P(-3.4,.4),Y+8.4,1)
  })
}

function terrace(k,m,o,t){
  const {loose,block}=m,G=-2.85
  k.using(story(['Terrace and outer stair','Terrasse und Freitreppe'],['The ground falls to the park, so the house stands on a tall base on this side. A stair with two curved arms leads down.','Das Gelände fällt zum Park ab, deshalb steht das Haus hier auf einem hohen Sockel. Eine Treppe mit zwei geschwungenen Armen führt hinab.']),()=>{
    t.fence(-25.2,-4.45,-19,-4.45,-4,.55,{ink:'#d8cfba',kind:ASHLAR});t.fence(-25.2,-4.45,-25,20,-4,.75,{ink:'#d8cfba',kind:ASHLAR});t.fence(-29.6,-1,-29.4,20,-4,.6,{ink:'#cfc6b0'});t.fence(-29.5,20,-26.5,20.2,-4,.6,{ink:'#cfc6b0'})
    k.using({ink:'#ddd4c0',kind:ASHLAR},()=>k.solid(box(-5.2,-6.2,-.8,-4.2),-4,-.66,{openings:[[t.north(-6.2,-5.2,-.8).at(2.2),-2.7,'rect',.9,1.6,.3,'door']]}))
    const n=14;for(const s of [-1,1]){const path=[];for(let i=0;i<=n;i++){const q=i/n,a=q*1.25;path.push([s<0?-5.2-3.9*Math.sin(a):-.8+3.9*Math.sin(a),-5.2-3.1*(1-Math.cos(a))-1.4*q,q])}
      const at=(i,d)=>{const [u,v]=path[i],[a,b]=path[Math.max(0,i-1)],[c,e]=path[Math.min(n,i+1)],l=Math.hypot(c-a,e-b),nx=-(e-b)/l,nz=(c-a)/l;return [u+nx*d,v+nz*d]}
      k.using({ink:STONE,kind:ASHLAR,loose:true},()=>{for(let i=0;i<n;i++)k.solid(ring(s<0?[at(i,-.95),at(i,.95),at(i+1,.95),at(i+1,-.95)]:[at(i,-.95),at(i+1,-.95),at(i+1,.95),at(i,.95)]).slice(),-3.2,-.68-i*.155)})
      loose('#4c4a46',IRON,()=>{for(const d of [-.88,.88])for(let i=0;i<n;i++){const [a,b]=[at(i,d),at(i+1,d)],y=-.68-i*.155;k.beam(spotAt(a[0],y+.95,a[1]),spotAt(b[0],y+.8,b[1]),.05);k.beam(spotAt(a[0],y-.1,a[1]),spotAt(a[0],y+.95,a[1]),.035)}})}
    loose('#4c4a46',IRON,()=>{k.beam(spotAt(-5.2,.3,-6.1),spotAt(-.8,.3,-6.1),.05);for(let i=0;i<=11;i++)k.beam(spotAt(-5.2+i*.4,-.66,-6.1),spotAt(-5.2+i*.4,.3,-6.1),.035)})
    for(const [u,v] of [[-22,-7.4],[-18.1,-7.2],[-13.9,-7.2],[6.9,-6.9],[11.6,-6.8]])t.bush(u,v,.95,1.6,G)
  })
}

function gate(k,m,o,t){
  const {loose,block}=m
  const tower=(u,v,r,list,eave,tip,text,extra)=>k.using(story(...text),()=>{const [x,z]=t.tower(u,v,r,-1.5,eave,list,{n:32});loose(STONE,PLAIN,()=>{k.cone(x,z,r+.05,r+.14,4.05,4.35,32);k.cone(x,z,r+.03,r+.25,eave-.35,eave,32)});o.bell(x,z,[[r+.5,eave-.08],[r*.72,eave+1.55],[.1,tip]],{n:32});t.point(x,z,tip-.05,1.1);extra?.(x,z)})
  tower(-25,23,2.75,[[350,5.4,.6,.9,{hood:'none',cols:1,rows:2}],[290,1.8,.55,1,{hood:'none',cols:1,rows:2}],[60,5.4,.6,.9,{hood:'none',cols:1,rows:2}]],7.3,12.4,[['Tower with the chapel','Turm mit der Kapelle'],['The eastern tower of the gateway was turned into a chapel.','Der östliche Turm der Toranlage wurde zur Kapelle umgebaut.']],()=>{k.using({ink:WALL,kind:ASHLAR},()=>k.solid(box(-25,20.4,-21.9,23.2),-1.2,6.3));t.along(-25,20.3,-21.9,23.2,6.3,8.6,{e1:1.2,over:.2});t.flue(-22.8,24.4,.8,1.1,3.8,10.4,{ink:STONE,kind:ASHLAR})})
  tower(-25.2,33.1,2.9,[[345,5.4,.6,.9,{hood:'none',cols:1,rows:2}],[20,2.2,.55,1,{hood:'none',cols:1,rows:2}],[80,5.4,.6,.9,{hood:'none',cols:1,rows:2}]],7.4,13,[['Western gate tower','Westlicher Torturm'],['A twin of the chapel tower, with a pointed roof of slate.','Ein Gegenstück zum Kapellenturm mit spitzem Schieferdach.']])
  k.using(story(['Gateway','Tor'],['The gate north of the court has a wide arch for carts and a small door beside it for people on foot.','Das Tor im Norden des Hofs hat einen weiten Bogen für Wagen und daneben eine kleine Pforte für Fußgänger.']),()=>{
    const w=t.west(-24.1,25,31),e=t.east(-22.9,25,31),op=[];for(const f of [w,e]){op.push([f.at(f.c(28.6)),.3,'round',2.7,3.4,1.3,'open'],[f.at(f.c(26.4)),.3,'rect',.9,1.9,.35,'door']);loose(STONE,PLAIN,()=>{m.arch(f,f.c(28.6),.3,2.35,1.35,.28,.07,12);block(f,f.c(26.4)-.62,f.c(26.4)+.62,2.2,2.45,.1)});t.belt(f,[[4.05,.25,.16],[4.95,.3,.24]])}
    k.solid(box(-24.1,25,-22.9,31),-1.2,5.1,{openings:op});t.fence(-23.4,35.6,-23,45,-1,2.9,{w:.6});loose('#5d7b40',LEAVES,()=>k.solid(box(-22.7,36,-21.9,43.5),0,2.6))
  })
  k.using(story(['Dovecote','Taubenhaus'],['The great round dovecote stands in the north-western corner of the court. Its interior is well preserved.','Das große runde Taubenhaus steht in der nordwestlichen Ecke des Hofs. Sein Inneres ist gut erhalten.']),()=>{
    const [x,z]=t.tower(-23.3,48.6,4.2,-1,8.7,[[95,.8,.85,1.7,{hood:'none',door:'wood',leaf:OAK}]],{n:40});loose(STONE,PLAIN,()=>k.cone(x,z,4.24,4.5,8.3,8.7,40));o.bell(x,z,[[4.75,8.6],[3.6,9.5],[.75,11.9]],{n:40});loose('#5e6066',WOOD,()=>{for(let i=0;i<8;i++){const a=i/8*6.2832;k.beam([x+Math.sin(a)*.62,11.7,z-Math.cos(a)*.62],[x+Math.sin(a)*.62,12.7,z-Math.cos(a)*.62],.12)}});o.bell(x,z,[[.95,12.65],[.5,13.2],[.08,13.9]],{n:14});t.point(x,z,13.8,.9)
    t.fence(-21.5,52.3,-16.2,54.4,-.5,2.6,{w:.6})
  })
}

function pavilion(k,m,o,t){
  const {loose,block}=m,a=24.2,b=33.4,N=5,S=19.4,E=3.7
  k.using(story(['Pavilion','Pavillon'],['The pavilion at the southern side of the court is probably older than the house. Its steep roof carries gabled dormers.','Der Pavillon an der Südseite des Hofs ist wohl älter als das Wohnhaus. Sein steiles Dach trägt Gauben mit Giebeln.']),()=>{
    const w=t.west(a,N,S),e=t.east(b,N,S),n=t.north(N,a,b),s=t.south(S,a,b),op=[]
    for(const v of [7.6,12,15.5])op.push(...t.framed(w,v,.4,.95,1.9,{cols:2,rows:4,tooth:.4}));op.push([w.at(w.c(10)),-.5,'rect',1,2.3,.3,'door']);for(const v of [8,12.4,16])op.push(...t.framed(e,v,.3,.9,1.6,{cols:2,rows:3,tooth:.4}));for(const u of [26.4,31.4])op.push(...t.framed(s,u,.4,.9,1.7,{cols:2,rows:3,tooth:.4}));op.push([s.at(s.c(28.9)),-.5,'rect',1.05,2.3,.3,'door'])
    k.using({ink:WALL,kind:ASHLAR},()=>k.solid(box(a,N,b,S),-3,E,{openings:op}));for(const f of [w,e,n,s]){t.belt(f,[[E-.25,.25,.16]]);t.teeth(f,0,1,-.4,E-.3,{w:.6});t.teeth(f,f.long,-1,-.4,E-.3,{w:.6})}
    t.across(a,N,b,S,E,10.7,{e0:4,e1:3.7,mid:28.4,over:.3});for(const v of [7.6,15.5])t.dorm(w,v,E-.1,{w:1,h:1.7,side:.6,foot:.5,head:.3,top:'gable',crest:1.9,cross:true,deep:2.6});t.dorm(s,28.9,E-.1,{w:1.1,h:1.6,side:.55,foot:.4,head:.3,top:'gable',crest:1.8,deep:2});for(const v of [8.2,15.6])t.dorm(e,v,5.2,{w:.55,h:.7,side:.15,foot:.2,head:.1,out:-1,deep:1.4,crest:.5,ink:WALL,kind:WOOD})
    // The great chimney at the end towards the park.
    k.using({ink:WALL,kind:ASHLAR},()=>{k.solid(box(27.2,N-.9,30.6,N+.1),-3.4,3.4);k.solid(box(27.7,N-.85,30.1,N+.5),3.4,5.6);k.solid(box(28.1,N-.8,29.7,N+.9),5.6,7)});t.flue(28.9,N+.05,1.5,1.1,7,12.2)
    t.fence(20.6,6.3,24.2,6.3,-2.6,1.2);t.fence(24,19.4,28,26.8,-1.5,.9);t.fence(28,26.8,42.4,28,-1.8,.75)
  })
}

const R=turned(...P(-15.5,45.4),216.5),Q=turned(...P(74.4,29.5),301.3)
/** A window or door between blocks of brick and stone in turn. */
function stripes(k,m,t,f,c,y,w,h,opt={}){for(const q of [-1,1])for(let i=0,b=y-.15;b<y+h;b+=.34,i++){const u=f.c(c)+q*w/2,l=i%2?.28:.42;m.loose(i%2?BRICKS:STONE,PLAIN,()=>m.block(f,q>0?u:u-l,q>0?u+l:u,b,Math.min(b+.34,y+h+.05),.04))}m.loose(STONE,PLAIN,()=>m.block(f,f.c(c)-w/2-.35,f.c(c)+w/2+.35,y+h,y+h+.3,.05));return t.win(f,c,y,w,h,{hood:'none',rim:.06,ink:STONE,...opt})}

function ranges(k,m,o){
  const {loose,block}=m,t=tools(k,m,o,R),q=tools(k,m,o,Q),T={ink:TILE,kind:TILES,ridge:TILE},leaf={door:'wood',leaf:RED}
  k.using(story(['Old stables','Alte Ställe'],['The stables of the 16th century once held seven horses. The wine of the estate is made on their ground floor today.','In den Ställen des 16. Jahrhunderts standen einst sieben Pferde. Heute wird in ihrem Erdgeschoss der Wein des Guts gemacht.']),()=>{
    {const a=0,b=14.2,W=10.75,n=t.north(0,a,b),s=t.south(W,a,b),op=[...t.framed(n,8.6,.9,2.6,2.7,{...leaf,tooth:.5}),...t.framed(n,3.2,1.6,.8,1,{cols:2,rows:2,tooth:.4}),[s.at(s.c(7)),2.8,'rect',.6,.8,.3,'pane']]
      t.block4(a,0,b,W,-1,5,12.4,{open:op,...T,cope:STONE,eaves:[.2,.16]});t.dorm(n,8,5,{w:1.15,h:1.8,side:.5,foot:.5,head:.35,top:'gable',crest:1.7,cross:true,deep:3.2,roof:TILE});t.flue(6.1,8.9,1.4,1,6.5,9.6,{ink:STONE,kind:ASHLAR})}
    {const a=14.2,b=34.9,W=11.1,n=t.north(-.05,a,b),s=t.south(W,a,b),op=[...t.framed(n,28.4,.7,1.8,2.7,{round:true,...leaf,tooth:.5}),...t.framed(n,33,1.5,.7,1.2,{cols:2,rows:3,tooth:.4}),...t.framed(n,24.2,1.5,.6,1.4,{cols:2,rows:3,tooth:.4}),...t.framed(n,20.8,1.2,.6,1.2,{cols:2,rows:3,tooth:.4}),...t.framed(n,18.2,.6,1,2.1,{rows:4,tooth:.4}),...t.framed(n,17,3.9,.7,1.1,{cols:2,rows:3,tooth:.4})]
      for(const u of [18.9,25.3,31.4])op.push(...t.framed(n,u,4.7,.95,1.7,{cols:2,rows:4,tooth:.45,ink:STONE}));for(const u of [19,28])op.push([s.at(s.c(u)),3.6,'rect',.6,.8,.3,'pane'])
      t.block4(a,-.05,b,W,-1,6.95,14.6,{open:op,...T,cope:STONE,eaves:[.22,.18]});for(const f of [n,s]){t.teeth(f,0,1,.6,6.7,{w:.6});t.teeth(f,f.long,-1,.6,6.7,{w:.6})}
      for(const u of [18.9,25.3,31.4]){t.dorm(n,u,6.9,{w:.95,h:1.5,side:.42,foot:.55,head:.3,top:'gable',crest:1.7,deep:3,roof:TILE});const [x,z]=n.at(n.c(u),-.1);loose(STONE,PLAIN,()=>{k.cone(x,z,.09,.22,11.2,11.42,8);k.cone(x,z,.22,.05,11.42,11.7,8)})}
      for(const u of [14.5,34.6])for(const v of [.1,5.5,11]){const [x,z]=R.P(u,v),y=v===5.5?14.8:7.1;loose(STONE,PLAIN,()=>{k.cone(x,z,.1,.2,y,y+.4,7);k.cone(x,z,.2,.26,y+.4,y+.6,8);k.cone(x,z,.26,.05,y+.6,y+.95,8)})}
      t.flue(24.8,9.3,1.5,1.05,8.6,12.6,{ink:STONE,kind:ASHLAR});t.fence(34.9,8.2,38.4,8.2,-.5,2.7);t.fence(34.9,1,38.4,1,-.5,2.4)}
  })
  k.using(story(['Farm court','Wirtschaftshof'],['The long buildings around the farm court have windows framed in brick and white stone. They hold the wine cellars of the estate.','Die langen Bauten um den Wirtschaftshof haben Fenster mit Rahmen aus Backstein und weißem Stein. Hier liegen die Weinkeller des Guts.']),()=>{
    const PL={wall:'#e4dccb'}
    {const a=38.6,b=87.3,W=11.2,n=t.north(.4,a,b),s=t.south(W,a,b),op=[],st=(c,y,w,h,x)=>op.push(...stripes(k,m,t,n,c,y,w,h,x))
      st(43.6,.4,3.1,2.7,leaf);for(const u of [50,56,63.3])st(u,1.7,1.15,.8,{cols:2,rows:2});for(const [u,l] of [[59.8,1],[70.9,1]])st(u,.4,1.2,2.4,leaf);for(const u of [67.4,74.4,81.8,85.4])st(u,1.1,1.05,1.75,{cols:2,rows:3});op.push([n.at(n.c(78)),.35,'rect',3.6,3.1,3.5,'dark']);loose(STONE,PLAIN,()=>{for(const u of [52.9])t.teeth(n,n.c(u),1,.4,3.7,{w:.5,ink:BRICKS})});for(const u of [46,58,70,80])op.push([s.at(s.c(u)),2.2,'rect',.8,.7,.3,'pane'])
      t.block4(a,.4,b,W,-1,4.15,7.95,{open:op,...PL,ridge:RED,eaves:[.16,.14]});for(const u of [59.8,70.9,85.4])t.dorm(n,u,4,{w:.8,h:1.1,side:.32,foot:.35,head:.15,top:'gable',crest:.8,ink:STONE,deep:2});for(const u of [44,48,53,57,64])t.dorm(n,u,5.2,{w:.4,h:.4,side:.1,foot:.05,head:.05,out:-2.3,deep:1,crest:.35,ink:RED,kind:WOOD});for(const u of [48,60])t.flue(u,8.7,1.2,.8,5.4,7.6);t.flue(63,5.9,.8,.7,7.3,9)}
    {const f=q.south(0,0,31.6),b=q.north(-9.5,0,31.6),op=[...stripes(k,m,q,f,29.8,.2,1,2.2,leaf),...stripes(k,m,q,f,27,1.2,1,1,{cols:2}),...stripes(k,m,q,f,24.6,1.2,1,1,{cols:2}),...stripes(k,m,q,f,21.6,.2,1.1,2.4,leaf),[f.at(f.c(17.6)),.1,'rect',2.8,2.8,1.5,'dark'],[f.at(f.c(11)),.1,'rect',6.4,3,3.5,'dark']];for(const u of [6,14,22])op.push([b.at(b.c(u)),1.2,'rect',1,1,.3,'pane'])
      q.block4(0,-9.5,31.6,0,-1.5,4.1,7.3,{open:op,...PL,ridge:RED,eaves:[.16,.14]});loose(RED,WOOD,()=>{block(f,f.c(7.7),f.c(14.3),3.1,3.5,.12);for(let i=0;i<5;i++)block(f,f.c(7.8+i*1.6)-.09,f.c(7.8+i*1.6)+.09,.1,3.1,.05)});q.dorm(f,22.6,3.95,{w:.8,h:1.1,side:.32,foot:.35,head:.15,top:'gable',crest:.8,deep:2});q.flue(24.8,-5.4,1,.8,6.6,8.8)
      k.using({ink:'#e4dccb',kind:ASHLAR},()=>{k.solid(Q.box(.3,.05,5.8,15.6),-1.5,2.45);k.solid(Q.box(-3,21.4,2.6,31.6),-1.5,1.6)});k.using({ink:SLATES,kind:SLATE},()=>k.solid(Q.box(.1,.05,6,15.8),2.45,2.6));k.using({ink:'#c9c4b8',kind:CLOTH},()=>k.solid(Q.box(-3.2,21.2,2.8,31.8),1.6,1.75))}
  })
}

function court(k,m,o,t){
  const {loose,block}=m
  loose('#f2efe8',WOOD,()=>{for(const [u,v] of [[-12,6.9],[4,6.7]]){const y=-.45;k.solid(box(u-1.2,v-.25,u+1.2,v+.25),y+.42,y+.48);k.solid(box(u-1.2,v-.32,u+1.2,v-.25),y+.5,y+.95);for(const q of [-1,1])k.solid(box(u+q-.04,v-.25,u+q+.04,v+.25),y-.2,y+.42)}})
}

export const castle=surveyed({
  id:'nitray',name:['Château de Nitray','Schloss Nitray'],place:['Athée-sur-Cher, France','Athée-sur-Cher, Frankreich'],spot:[0.8945,47.3408],zero:69.5,survey:200,office:'fr',park:150,reach:230,woods:[60,0.2],themes:[['5',['Renaissance','Renaissance']]],
  clear:(x,z)=>Math.hypot(x,z)>190||clearOf(BARE)(x,z)&&clearOf([ring([[-30,-9],[21,-9],[21,30],[-30,30]]),ring([[-31,28],[-20,28],[-20,54],[-31,54]]),ring([[-30,44],[90,44],[90,76],[-30,76]]),ring([[70,24],[90,24],[90,64],[70,64]]),ring([[21,3],[60,3],[60,48],[21,48]])])(x,z),
  level:[[ring([[-34,-14],[24,-14],[24,-4.4],[-34,-4.4]]),-2.85]],
  look:{loose:true,wall:['#e2d9c6',6],trim:'#ece6d6',roof:[SLATES,SLATE],windows:{wide:0.95,high:1.3,every:4,story:2.9},parts:[]},
  more,
  about:['The ground, the trees and the outlines and heights of all buildings come from the laser survey of the French mapping agency. The front to the court is measured window by window in a photograph. No free photographs show the park front, the ends of the house, the gate and the outbuildings well; they are drawn after pictures of the detailed miniature of Nitray in the park Mini-Châteaux at Amboise. Their windows are therefore less certain, and those of the pavilion and of the hidden backs are estimated. The laser missed the roof of the stair tower; its height is taken from the photograph. The inside is not shown.','Gelände, Bäume sowie Umrisse und Höhen aller Bauten stammen aus der Laservermessung des französischen Kartenamts. Die Front zum Hof ist Fenster für Fenster in einer Fotografie gemessen. Parkfront, Schmalseiten, Tor und Nebengebäude sind auf keiner freien Fotografie gut zu sehen; sie sind nach Bildern des genauen Modells von Nitray im Park Mini-Châteaux in Amboise gezeichnet. Ihre Fenster sind daher weniger sicher, die des Pavillons und der verdeckten Rückseiten sind geschätzt. Das Dach des Treppenturms hat der Laser verfehlt; seine Höhe ist aus der Fotografie genommen. Das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The house with its court, gate towers, dovecote and wine cellars.','Das Wohnhaus mit Hof, Tortürmen, Taubenhaus und Weinkellern.']]],
  table:[...P(-1,17),27,bear(168)],mini:{view:[spotAt(-3,3,18),bear(160),30,120],foot:-3},home:[spotAt(1,5,6),bear(160),16,50],cover:[spotAt(0,7,4),bear(165),6,46],
  sights:[[['Front to the court','Hoffront'],spotAt(.5,7.5,6),bear(180),5,37],[['Park front','Parkfront'],spotAt(0,5.5,-4),bear(338),10,44],[['Dormers','Gauben'],spotAt(6,11,5),bear(198),4,17],[['Gate and dovecote','Tor und Taubenhaus'],spotAt(-23,5,33),bear(75),14,40],[['Old stables','Alte Ställe'],spotAt(0,5.5,50),bear(8),12,46],[['Farm court','Wirtschaftshof'],spotAt(54,2,48),bear(55),24,62],[['From above','Von oben'],spotAt(18,0,24),bear(200),55,135]],
  story:[['Nitray was a fief of Véretz. In 1516 it belonged to Emery Lopin, master of requests of the king’s mother Louise of Savoy and mayor of Tours, who is taken for the builder of the house.','Nitray war ein Lehen von Véretz. 1516 gehörte es Emery Lopin, Bittschriftenmeister der Königsmutter Luise von Savoyen und Bürgermeister von Tours. Er gilt als Bauherr des Wohnhauses.'],
    ['Around the court stand older and contemporary buildings: a gate between two round towers, a dovecote, stables and a pavilion. One of the gate towers became a chapel.','Um den Hof stehen ältere und gleichzeitige Bauten: ein Tor zwischen zwei runden Türmen, ein Taubenhaus, Ställe und ein Pavillon. Einer der Tortürme wurde zur Kapelle.'],
    ['In 1947 the house, the gate, the outbuildings and the park were protected. The estate, in one family since 1955, makes wine and receives visitors.','1947 wurden Wohnhaus, Tor, Nebengebäude und Park unter Schutz gestellt. Das Gut, seit 1955 im Besitz einer Familie, erzeugt Wein und empfängt Besucher.']],
  sources:[['French ministry of culture: Château de Nitray (POP, PA00097534)','https://www.pop.culture.gouv.fr/notice/merimee/PA00097534'],['Days on the Claise: Château de Nitray','https://daysontheclaise.blogspot.com/2021/01/chateau-de-nitray.html']]
})
