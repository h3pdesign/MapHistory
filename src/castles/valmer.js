import {pave,surveyed} from './survey.js'
import {drum,mason,side} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,GLASS,IRON,LEAVES,PLAIN,RUBBLE,SLATE,TILES,WATER,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the terraces to the north-north-east,
// v climbs the slope to the east-south-east. The zero lies 70 m above the sea.
const D=turned(-20,50,31),{P,ring,box,bear}=D
const WALL='#d8c8a6',STONE='#efe9dc',SHADE='#cfc5ae',PANE='#e8e6de',SLATES='#686e78',LEAD='#7b828c',BRICKS='#b57866',GREY='#cdc4b0',OLD='#c9c0ac',YEW='#46602f',BOXED='#55733a',SAND='#dccdb0',EARTH='#a08a72'
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-34.5,179.0],[-9.6,193.9],[30.5,127.0],[4.8,111.6]],[[-13.5,0.3],[9.7,14.2],[17.9,0.5],[-5.2,-13.4]],[[12.9,59.3],[20.6,63.9],[30.4,47.6],[22.7,43.0]],[[-168.2,22.8],[-163.0,25.9],[-159.9,20.8],[-165.1,17.7]]]
const story=(name,text)=>({item:{name,text}}),spotAt=(u,y,v)=>{const [x,z]=P(u,v);return [x,y,z]}

// The survey smooths the ground at the terrace walls: these strips give back the flat ground at their feet and above them.
const [OX,OZ]=P(0,0),[UX,UZ]=[P(1,0)[0]-OX,P(1,0)[1]-OZ],along=(x,z)=>(x-OX)*UX+(z-OZ)*UZ,line=(...p)=>(x,z)=>{const u=along(x,z);let i=1;while(i<p.length-1&&u>p[i][0])i++;const [a,b]=p[i-1],[c,d]=p[i];return b+(d-b)*Math.max(0,Math.min(1,(u-a)/(c-a)))}
const foot=(r,f)=>[box(...r),(x,z,natural)=>Math.min(natural,f(x,z))],head=(r,f)=>[box(...r),(x,z,natural)=>Math.max(natural,f(x,z))]
const LEVEL=[foot([-39,34,33.5,42],line([-40,4],[-30,4.6],[-20,5.4],[-10,6],[0,6.95],[8,7.3],[11,8.35],[34,8.4])),head([-38.4,42,33.8,45],line([-40,13.2],[0,14],[34,14.5])),foot([-43,-25,47.4,-17.7],line([-43,3.7],[68,5])),head([-39,-17.7,47,-15],line([-41,6.2],[47,8.1])),
  foot([-46,-71,67.5,-62.8],line([-46,-1.5],[68,0])),head([-45,-62.8,66,-59],line([-46,3.3],[66,3.9])),foot([-54.6,-18.6,-39.4,54],()=>-1.1),head([-57.5,-19,-54.6,54.5],()=>2.5)]

function more(k,ground,p,data){
  for(const r of [[-124,17.4,-41,20],[2.5,-62,6.5,-20],[-40,-61.5,64,-57.5],[-38,-26,48,-21],[2.5,-19,6.5,0],[-40,-19,47,-17.6],[30,-17,47,12],[1,0,9,34],[-22,17,0,20],[2.5,-153,6.5,-76],[-38,-139.5,46,-136.5],[-38,-106.8,42,-103.2],[-38,-78.8,46,-76],[-37.5,-139,-34,-77],[42,-150,45.5,-77],[-112,50.5,-55,54.5]])pave(data,box(...r))
  k.using({ink:WALL,kind:ASHLAR},()=>{
    const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o,D),g=site(k,m,o,t,ground);t.bush=(u,v,r,h,y=0,ink='#5a7a3e')=>m.loose(ink,LEAVES,()=>{const [x,z]=P(u,v);k.cone(x,z,r*.8,r,y,y+h*.5,7);k.cone(x,z,r,r*.2,y+h*.5,y+h,7)})
    for(const f of [small,commons,dovecote,gate,walls,upper,fountains,vases,kitchen])f(k,m,o,t,g)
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
/** Walls, balustrades, hedges and garden ornaments that follow the ground. */
function site(k,m,o,t,ground){
  const {loose}=m,G=(u,v)=>ground(...P(u,v))
  /** A wall with its foot at y0 and its top sloping from a to b. */
  const wall=(u0,v0,u1,v1,y0,a,b,{w=.7,ink=OLD,kind=RUBBLE,cap=GREY}={})=>{const f=D.F(u0,v0,u1,v1),L=f.long;loose(ink,kind,()=>t.slab(f,[[0,y0],[L,y0],[L,b],[0,a]],w/2,-w/2));if(cap)loose(cap,PLAIN,()=>t.slab(f,[[-.05,a-.02],[L+.05,b-.02],[L+.05,b+.16],[-.05,a+.16]],w/2+.1,-w/2-.1))}
  /** A balustrade of brick and stone with balls of fired clay on its piers. */
  const rail=(u0,v0,u1,v1,a,b)=>{const f=D.F(u0,v0,u1,v1),L=f.long,y=s=>a+(b-a)*s/L,n=Math.max(1,Math.round(L/4.6)),e=L/n;loose(GREY,PLAIN,()=>{t.slab(f,[[0,a+.86],[L,b+.86],[L,b+1.04],[0,a+1.04]],.24,-.24);t.slab(f,[[0,a],[L,b],[L,b+.14],[0,a+.14]],.22,-.22);for(let i=0;i<=n;i++)t.slab(f,[[i*e-.28,y(i*e)],[i*e+.28,y(i*e)],[i*e+.28,y(i*e)+1.12],[i*e-.28,y(i*e)+1.12]],.29,-.29)})
    for(const [ink,odd] of [['#b9705a',0],['#cfc3ae',1]])loose(ink,PLAIN,()=>{for(let i=0;i<n;i++)for(let j=1;j<9;j++)if(j%2===odd){const s=i*e+j*e/9,[x,z]=f.at(s,0);k.cone(x,z,.1,.15,y(s)+.12,y(s)+.5,4);k.cone(x,z,.15,.09,y(s)+.5,y(s)+.88,4)}})
    loose('#b7654c',PLAIN,()=>{for(let i=0;i<=n;i++){const [x,z]=f.at(i*e,0),h=y(i*e)+1.1;for(const [r,q,c,d] of [[.08,.2,0,.12],[.2,.22,.12,.24],[.22,.06,.24,.42]])k.cone(x,z,r,q,h+c,h+d,8)}})}
  /** A clipped hedge along a line of places, on the ground. */
  const row=(pts,w,h,ink=BOXED)=>loose(ink,LEAVES,()=>{for(let i=1;i<pts.length;i++){let [a,b]=pts[i-1],[c,d]=pts[i];const L=Math.hypot(c-a,d-b),n=Math.max(1,Math.round(L/14)),x=(c-a)/L,z=(d-b)/L,e=i<pts.length-1?w/2:0,s=i>1?w/2:0;for(let j=0;j<n;j++){const q=j?j*L/n:-s,r=j<n-1?(j+1)*L/n:L+e,A=[a+x*q,b+z*q],B=[a+x*r,b+z*r],y=Math.max(G(...A),G(...B)),lo=Math.min(G(...A),G(...B));k.solid(ring([[A[0]+z*w/2,A[1]-x*w/2],[B[0]+z*w/2,B[1]-x*w/2],[B[0]-z*w/2,B[1]+x*w/2],[A[0]-z*w/2,A[1]+x*w/2]]),lo-.3,y+h)}}})
  const ball=(u,v,r,ink=BOXED)=>t.bush(u,v,r,r*1.8,G(u,v)-.05,ink)
  /** A figure or an urn on its pedestal. */
  const base=(u,v,h,w,y=G(u,v))=>{k.using({ink:STONE,kind:PLAIN},()=>{const s=(e,a,b)=>k.solid(box(u-e,v-e,u+e,v+e),a,b);s(w*.65,y-.3,y+.22);s(w*.5,y+.2,y+h-.12);s(w*.62,y+h-.12,y+h)});return y+h}
  const statue=(u,v,{h=1.2,w=.8,tall=1.6,turn=0}={})=>{const y=base(u,v,h,w),[x,z]=P(u,v);m.figure(x,y,z,tall,{ink:'#ddd3bd',turn:bear(turn)})}
  const urn=(u,v,h=1.1,w=.8,s=1,y)=>{const b=base(u,v,h,w,y),[x,z]=P(u,v);loose('#d9d0ba',PLAIN,()=>{for(const [r,q,c,d] of [[.24,.12,0,.18],[.12,.2,.18,.32],[.2,.46,.32,.62],[.46,.4,.62,.9],[.4,.52,.9,1.05]])k.cone(x,z,r*s,q*s,b+c*s,b+d*s,12);k.cone(x,z,.45*s,.12*s,b+1.05*s,b+1.3*s,10)})}
  /** Two flights of steps that meet above a niche. c: middle, v: the wall behind, y0 and y1: foot and terrace. */
  const stair=(c,v,y0,y1,wide,top,deep=2.6)=>{const f=t.north(v-deep,c-wide,c+wide),W=wide,H=y1-y0,n=Math.round(H/.17)
    k.using({ink:STONE,kind:ASHLAR},()=>{for(const s of [-1,1])for(let i=0;i<n;i++){const a=top+(W-top-.3)*(i/n),b=top+(W-top-.3)*((i+1)/n);k.solid(box(...(s>0?[c+a,v-deep+.3,c+b,v]:[c-b,v-deep+.3,c-a,v])),y0-.6,y1-H*(i+1)/n)}k.solid(box(c-top,v-deep+.3,c+top,v),y0-.6,y1)
      loose(STONE,ASHLAR,()=>t.slab(f,[[0,y0-.6],[2*W,y0-.6],[2*W,y0+.45],[W+top,y1+.55],[W-top,y1+.55],[0,y0+.45]],0,-.35))})
    loose(GREY,PLAIN,()=>{for(const s of [-1,1])t.slab(f,[[W+s*W,y0+.42],[W+s*top,y1+.52],[W+s*top,y1+.7],[W+s*W,y0+.6]],.1,-.45);t.slab(f,[[W-top,y1+.52],[W+top,y1+.52],[W+top,y1+.7],[W-top,y1+.7]],.1,-.45);m.arch(f,W,y0,y0+H*.55,1,.16,.07,12);for(const s of [-1,1])m.arch(f,W+s*3.6,y0,y0+.3,.65,.14,.05,8)})
    loose('#c4b99f',PLAIN,()=>t.slab(f,[[W-1,y0],[W+1,y0],...t.arcs(W,y0+H*.55,2,1,12)],.02,-.02));loose('#b8a88c',RUBBLE,()=>{for(const s of [-1,1])t.slab(f,[[W+s*3.6-.65,y0],[W+s*3.6+.65,y0],...t.arcs(W+s*3.6,y0+.3,1.3,.6,8)],.02,-.02)});loose('#2b2a28',PLAIN,()=>{for(const s of [-1,1])t.slab(f,[[W+s*2-.32,y0],[W+s*2+.32,y0],[W+s*2+.32,y0+1.6],[W+s*2-.32,y0+1.6]],.015,-.02)})
    const q=v-deep-.35,b=base(c,q,.75,.5,y0),[x,z]=P(c,q);m.figure(x,b,z,1.35,{ink:STONE,turn:bear(0)})}
  /** A path over the strip behind a terrace wall; h gives its height along u. */
  const walk=(u0,v0,u1,v1,h,dir='u',ink='#a08f6e')=>loose(ink,PLAIN,()=>{const a=dir==='u',L=a?u1-u0:v1-v0,n=Math.ceil(L/6);for(let i=0;i<n;i++){const s=(a?u0:v0)+L*i/n,e=(a?u0:v0)+L*(i+1)/n,q=a?[[s,v1],[e,v1],[e,v0],[s,v0]]:[[u0,e],[u1,e],[u1,s],[u0,s]];k.quad(...q.map(([u,v])=>spotAt(u,h(a?u:v),v)))}})
  return {walk,G,wall,rail,row,ball,base,statue,urn,stair}
}
const W0={hood:'none',rim:.1}
const lit=(t,f,c,y,w,h,opt={})=>t.framed(f,c,y,w,h,{tooth:.55,cols:w>1?4:2,rows:Math.max(2,Math.round(h/.45)),...opt})
const quoin=(t,f,y0,y1,w=.6)=>{for(const e of [0,1])t.teeth(f,e?f.long:0,e?-1:1,y0,y1,{w,h:.34})}

function small(k,m,o,t){
  const {loose,block}=m,A=47.7,B=57,E=59.8,N=-19,M=-11.5,S=5.2,Y=14.85
  k.using(story(['Petit Valmer','Petit Valmer'],['The Petit Valmer was built in 1647. It is the dwelling house that remains since the main house burnt down in October 1948.','Das Petit Valmer wurde 1647 gebaut. Es ist das Wohnhaus, das nach dem Brand des Haupthauses im Oktober 1948 blieb.']),()=>{
    const w=t.west(A,N,S),wp=t.west(A,N,M),wm=t.west(A,M,S),n=t.north(N,A,E),e=t.east(B,M,S),ep=t.east(E,N,M),s=t.south(S,A,B),op=[],pav=[],back=[]
    for(const v of [-7.35,1.25]){op.push(...lit(t,wm,v,10.1,1.45,3.35,{cross:true}));loose(STONE,PLAIN,()=>block(wm,wm.c(v)-1.05,wm.c(v)+1.05,8.9,9.92,.05))}
    op.push(...lit(t,wm,-9.4,12,.6,1.4,{tooth:.4}),...lit(t,wm,-9.4,8.65,.8,2.4,{tooth:.4,sill:false}),...lit(t,wm,-3,8.75,1.25,2.7,{sill:false,rows:4}),...lit(t,wm,-3,12.2,1.3,1.2,{rows:2}))
    loose(STONE,PLAIN,()=>{const c=wm.c(-3);for(const q of [-1,1])block(wm,c+q*1-.28,c+q*1+.28,8.5,11.7,.09);block(wm,c-1.35,c+1.35,11.55,11.75,.14);block(wm,c-1.5,c+1.5,11.75,11.95,.26)})
    // Portal of the pavilion: pilasters, a panel with arms and a small pediment with a cross.
    pav.push(...t.win(wp,-15.2,8.7,1.35,2.65,{round:true,...W0,sill:false,cols:4,rows:5}));loose(STONE,PLAIN,()=>{const c=wp.c(-15.2);for(const q of [-1,1]){block(wp,c+q*1.12-.25,c+q*1.12+.25,8.4,12.1,.12);block(wp,c+q*1.12-.3,c+q*1.12+.3,8.4,8.9,.17)}block(wp,c-1.45,c+1.45,12.05,12.3,.18);block(wp,c-1.55,c+1.55,12.3,12.5,.28);block(wp,c-1.2,c+1.2,12.5,14.85,.08);for(const q of [-1,1])block(wp,c+q*1.05-.16,c+q*1.05+.16,12.5,14.8,.14);block(wp,c-1.3,c+1.3,14.8,15,.28);t.slab(wp,t.arcs(c,15,2.4,.75,10),.2,-.4);const [x,z]=wp.at(c,-.05);k.cone(x,z,.16,.08,15.7,16,6);k.beam(o.spot(wp,c,-.05,16),o.spot(wp,c,-.05,16.9),.1);k.beam(o.spot(wp,c-.25,-.05,16.6),o.spot(wp,c+.25,-.05,16.6),.1);
      t.slab(wp,[[c-.38,13.3],[c,12.9],[c+.38,13.3],[c+.38,14.1],[c-.38,14.1]],.17,.05);block(wp,c-.2,c+.2,14.1,14.4,.18)})
    for(const u of [50.4,56.6])pav.push(...t.framed(n,u,9.3,1.5,4,{round:true,cols:4,rows:8,tooth:.6}))
    for(const v of [-7.35,1.25,-3])back.push(...lit(t,e,v,v===-3?8.75:9.6,1.4,v===-3?2.8:3.3,{cross:v!==-3}))
    k.solid(box(A,N,E,M),3.5,Y,{openings:pav});k.solid(box(A,M,B,S),7,Y,{openings:[...op,...back]})
    for(const f of [w,n,e,ep,s,t.south(M,B,E)]){t.belt(f,[[Y-.35,.35,.28],[Y-.62,.14,.12]]);quoin(t,f,8.5,Y-.65)}t.teeth(w,w.c(M),-1,8.5,Y-.65,{w:.6,h:.34});t.teeth(w,w.c(M),1,8.5,Y-.65,{w:.5,h:.34});t.belt(wm,[[13.75,.16,.06]])
    k.using({ink:STONE,kind:ASHLAR},()=>k.solid(box(A-.1,N-.1,E+.1,M+.1),3.4,8.5));t.belt(n,[[8.4,.2,.18]])
    // Teeth under the eaves.
    loose(STONE,PLAIN,()=>{for(const f of [w,s,e])for(let u=.2;u<f.long;u+=.42)block(f,u-.09,u+.09,Y-.48,Y-.33,.2)})
    t.along(A,N,E,M,Y,20.2,{e0:2.9,e1:2.9,over:.3});t.across(A,M,B,S,Y,21.9,{e0:2.7,e1:2.8,over:.3})
    for(const v of [-7.35,-3,1.15]){t.dorm(wm,v,Y,{w:1.3,h:2.05,side:.62,foot:.3,head:.4,top:'arc',crest:.75,cross:true,deep:3});t.dorm(e,v,Y,{w:1.3,h:2.05,side:.62,foot:.3,head:.4,top:'arc',crest:.75,cross:true,deep:3});loose(STONE,PLAIN,()=>{for(const f of [wm,e]){const c=f.c(v),[x,z]=f.at(c,0);k.cone(x,z,.14,.05,18.5,18.9,7);k.cone(x,z,.05,.16,18.9,19.05,7);k.cone(x,z,.16,.02,19.05,19.3,7);for(const q of [-1,1]){t.slab(f,[[c+q*1.27,14.9],[c+q*1.75,14.9],[c+q*1.5,15.6],[c+q*1.27,16.4]],.1,-.3)}}})}
    for(const u of [51,56])t.dorm(n,u,Y+1,{w:.8,h:1.3,side:.18,foot:.1,head:.12,out:-.85,deep:1.8,crest:.5,ink:LEAD,kind:PLAIN})
    t.flue(52.3,-5,1.1,.9,20,23.2,{ink:STONE,kind:ASHLAR});t.flue(54.5,3.6,.7,1.1,15.5,22.6,{ink:'#cdbfa8',kind:ASHLAR})
    for(const u of [A+2.9,E-2.9])t.point(...P(u,-15.25),20.1,1);loose('#a9745f',PLAIN,()=>k.beam(spotAt(52.35,21.98,M+2.7),spotAt(52.35,21.98,S-2.8),.3,.22))
  })
}

function commons(k,m,o,t){
  const {loose,block}=m,win=(f,c,y,h=1.8,w=1.05)=>lit(t,f,c,y,w,h,{tooth:.4,cols:4}),door=(f,c,y,w=1.1,h=2.4)=>t.framed(f,c,y,w,h,{tooth:.4,door:'wood',leaf:'#8a8478',sill:false})
  k.using(story(['Outbuildings','Wirtschaftsgebäude'],['Three buildings stand in a line beside the front terrace. They date from 1650. A round arch in the middle one leads to the farm court.','Drei Bauten stehen in einer Reihe neben der vorderen Terrasse. Sie stammen von 1650. Ein Rundbogen im mittleren führt in den Wirtschaftshof.']),()=>{
    const house=(a,b,v0,v1,lo,y,top,e0,e1,list,dorms,extra=[])=>{const n=t.north(v0,a,b),op=[...extra];for(const [u,s,h] of list)op.push(...s==='d'?door(n,u,h):win(n,u,h));k.solid(box(a,v0,b,v1),lo,y,{openings:op});for(const f of [n,t.south(v1,a,b),t.west(a,v0,v1),t.east(b,v0,v1)]){t.belt(f,[[y-.3,.3,.2]]);quoin(t,f,lo+3,y-.35,.5)}t.along(a,v0,b,v1,y,top,{e0,e1,over:.28,mid:(v0+v1)/2,ridge:'#a9745f'});for(const [u,big] of dorms)t.dorm(n,u,y,{w:big?1:.85,h:big?1.35:1.1,side:.35,foot:.25,head:.25,top:big?'ped':'arc',crest:.5,deep:2.4,cross:!!big});return n}
    const west=t.west(-114.6,55.2,64.6);house(-114.6,-88.8,55.2,64.6,-5.2,3.4,8.8,3.6,3.2,[[-90.6,'w',-.0],[-93.7,'w',0],[-96.6,'d',-.8],[-99.4,'w',0],[-102.6,'w',0],[-105.4,'d',-.9],[-108.4,'w',-.2]],[[-92,0],[-99.3,1],[-107.5,0]],[...win(west,58.4,-.4,1.9,1.15),...win(west,61.6,-.4,1.9,1.15)])
    const n=t.north(55.2,-84.8,-67.6),c=n.c(-79.3);house(-84.8,-67.6,55.2,64.6,-1.6,4.9,10.1,3.3,3.3,[[-82.9,'w',1.9],[-74.6,'w',1.9],[-71.2,'w',2]],[[-82.5,0],[-79,1],[-75,0]],[[n.at(c),.75,'round',2.4,3.4,2.5,'dark']]);loose(STONE,PLAIN,()=>{m.arch(n,c,.75,2.95,1.25,.35,.1,12);for(const s of [-1,1])block(n,c+s*1.55-.2,c+s*1.55+.2,2.75,2.95,.16)})
    house(-64.6,-41,55,63.4,-1.8,5.7,11,3,0,[[-42,'w',3.1],[-43.3,'w',3.1],[-45.4,'w',3.1],[-49,'w',3.1],[-52.7,'w',3.1],[-56.5,'w',3.2],[-60.4,'w',3.2]],[[-45,0],[-52.4,1],[-60.2,0]])
    // Wings around the small courts behind.
    k.solid(box(-75.2,64,-67.4,78.6),-1.5,4.5);t.across(-75.2,62,-67.4,78.6,4.5,9,{e0:0,e1:3,over:.25});const s=t.west(-75.2,64,78.6),q=t.east(-67.4,64,78.6);for(const v of [67,70.5,74])for(const f of [s,q])t.sham(f,v,1.2,1,1.6);k.solid(box(-62.6,71.8,-47,79.8),0,5.6);t.along(-62.6,71.8,-47,79.8,5.6,9.1,{e0:3,over:.25,mid:77});for(const u of [-60,-56,-52])t.sham(t.north(71.8,-62.6,-47),u,3.1,1,1.6)
    k.solid(box(-49.6,63,-41.2,79.8),0,5.4);k.using({ink:SLATES,kind:SLATE},()=>{const p=(u,y,v)=>spotAt(u,y,v);k.quad(p(-49.9,5.3,79.8),p(-49.9,5.3,62),p(-41.1,11.2,62),p(-41.1,11.2,79.8));k.quad(p(-49.9,5.3,62),p(-49.9,5.3,79.8),p(-41.1,11.2,79.8),p(-41.1,11.2,62))});k.using({ink:WALL,kind:RUBBLE},()=>k.polygon([spotAt(-49.6,5.3,79.8),spotAt(-41.2,5.3,79.8),spotAt(-41.2,11.1,79.8)].reverse()))
    for(const v of [66,69])t.sham(t.west(-49.6,63,71.8),v,2.8,1,1.6)
    t.fence(-88.8,56.5,-84.8,56.5,-2,2.4,{ink:OLD});k.solid(box(-110.5,64.4,-104,73.5),-4.5,-.2);t.across(-110.5,64,-104,73.5,-.2,1.9,{over:.2,ink:'#a4604c',kind:TILES});t.flue(-109.5,61.5,.8,.7,6,10.6,{});t.flue(-91,60,.7,.8,7,10)
  })
}

function dovecote(k,m,o,t){
  const {loose}=m
  k.using(story(['Dovecote','Taubenhaus'],['The large round tower with its red cone of tiles stands at the corner of the farm court.','Der große Rundturm mit seinem roten Kegeldach aus Ziegeln steht an der Ecke des Wirtschaftshofs.']),()=>{
    const [x,z]=t.tower(-110.3,77,4.7,-5,7.9,[[-95,-1.2,.6,.9,W0],[-30,3.3,.5,.8,W0]],{n:44});loose(STONE,PLAIN,()=>{k.cone(x,z,4.7,4.95,3.6,3.85,44);k.cone(x,z,4.95,4.7,3.85,4,44);k.cone(x,z,4.7,5.05,7.5,7.9,44);for(let i=0;i<8;i++){const f=side(x,z,4.72,bear(i*45+20),.6);for(let y=-4;y<7.4;y+=.68)m.block(f,0,.6,y,y+.36,.03)}})
    o.bell(x,z,[[5.1,7.8],[3.6,9.3],[.05,12.6]],{n:36,ink:'#a4604c',kind:TILES})
    for(const a of [-130,-55,20,95]){const f=side(x,z,4.45,bear(a),2);t.dorm(f,1,7.75,{w:.9,h:1.1,side:.3,foot:.2,head:.2,top:'ped',crest:.5,deep:2,roof:SLATES})}loose('#b7654c',PLAIN,()=>k.cone(x,z,.16,.05,12.4,13.2,7))
  })
}

function gate(k,m,o,t){
  const {loose,block}=m,U=-114.2,c0=18.6,f=t.west(U,c0-3.2,c0+3.2),c=3.2,y=-1.9
  k.using(story(['Entrance gate','Eingangstor'],['The arch at the end of the chestnut avenue opens on the front terrace. Its broken pediment frames a coat of arms of fired clay.','Der Bogen am Ende der Kastanienallee öffnet sich zur vorderen Terrasse. Sein gesprengter Giebel rahmt ein Wappen aus gebranntem Ton.']),()=>{
    for(const g of [f,t.east(U+1.1,c0-3.2,c0+3.2)]){loose(STONE,PLAIN,()=>{for(const s of [-1,1]){block(g,c+s*2.35-.45,c+s*2.35+.45,y,y+4.7,.14);block(g,c+s*1.65-.24,c+s*1.65+.24,y+2.2,y+2.45,.12)}for(let i=0;i<11;i++){const a=(i+.5)/11*Math.PI,q=(r,b)=>[c+Math.cos(b)*r,y+2.4+Math.sin(b)*r],w=Math.PI/11*.46;t.slab(g,[q(1.62,a-w),q(2.3,a-w),q(2.3,a+w),q(1.62,a+w)],i===5?.16:.08,-.02)}t.belt(g,[[y+4.7,.22,.16],[y+5.1,.2,.34]]);for(const s of [-1,1])k.beam(o.spot(g,c+s*3.35,.05,y+5.35),o.spot(g,c+s*.95,.05,y+6.45),.4,.24)});loose('#b0604a',PLAIN,()=>{t.slab(g,[[c-.5,y+5.8],[c+.5,y+5.8],[c+.55,y+6.8],[c,y+7],[c-.55,y+6.8]],.14,-.02);for(let i=0;i<6;i++)k.beam(o.spot(g,c-.5,.18,y+5.8+i*.18),o.spot(g,c+.5,.18,y+5.9+i*.18),.1)})}
    k.using({ink:STONE,kind:ASHLAR},()=>{loose(STONE,ASHLAR,()=>{for(const [p,q] of [[c-2.8,c-1.6],[c+1.6,c+2.8]])t.slab(f,[[p,y-1],[q,y-1],[q,y+5.1],[p,y+5.1]],0,-1.1);const r=t.arcs(c,y+2.4,3.2,1.6,14);for(let i=0;i<14;i++){const [p,h]=r[i+1],[q,g]=r[i];t.slab(f,[[p,h],[q,g],[q,y+5.1],[p,y+5.1]],0,-1.1)}});loose(STONE,ASHLAR,()=>t.slab(f,[[0,y+5.3],[6.4,y+5.3],[4.1,y+6.4],[2.3,y+6.4]],-.05,-1.05));k.solid(box(U+.05,c0-.95,U+1.05,c0+.95),y+5.3,y+7)})
    loose(STONE,PLAIN,()=>{t.slab(f,[[c-1.15,y+6.95],[c+1.15,y+6.95],...t.arcs(c,y+7.1,2.3,.55,10)],.15,-1.25)});loose('#b7654c',PLAIN,()=>{const [x,z]=f.at(c,-.55);k.cone(x,z,.1,.24,y+7.6,y+7.85,8);k.cone(x,z,.24,.08,y+7.85,y+8.1,8)})
    // Wing walls that sweep down on both sides.
    loose(OLD,ASHLAR,()=>{for(const s of [-1,1]){const p=[];for(let i=0;i<=8;i++){const q=i/8;p.push([c+s*(2.8+2.5*q),y+.5+2.9*(1-q)**2])}t.slab(f,[[c+s*2.8,y-1],...p,[c+s*5.3,y-1]],-.2,-.9)}})
    loose('#77553f',WOOD,()=>{for(let v=c-1.5;v<c+1.55;v+=.2)k.beam(o.spot(f,v,-.6,y+.05),o.spot(f,v,-.6,y+1.25),.09,.04);for(const h of [.3,1])k.beam(o.spot(f,c-1.6,-.62,y+h),o.spot(f,c+1.6,-.62,y+h),.1)})
  })
}

function walls(k,m,o,t,{walk,G,wall,rail,row,ball,statue,urn}){
  const {loose}=m
  k.using(story(['Front terrace and moat','Vordere Terrasse und Graben'],['Two rows of lawns with statues lie behind the gate. The dry moat between this terrace and the next one was planted as a garden in 1979.','Zwei Reihen von Rasenfeldern mit Statuen liegen hinter dem Tor. Der trockene Graben zwischen dieser Terrasse und der nächsten wurde 1979 als Garten bepflanzt.']),()=>{
    wall(-115.4,-19.3,-115.4,14,-6.5,-1.5,-1.5);wall(-115.4,23,-115.4,55,-6,-1.4,-1);wall(-115.4,-19.3,-53,-19.3,-6,-1.2,3,{w:.9});loose(OLD,RUBBLE,()=>{for(let u=-108;u<-55;u+=10.8)k.solid(box(u-.6,-21,u+.6,-19.5),G(u,-21.5)-1,G(u,-18)-.4)})
    wall(-53,-19.3,-53,16.4,-1.8,3.1,3.5);wall(-53,20.8,-53,54.8,-1.8,3.5,3.8);wall(-53,-19,-48.6,-19,-1.8,2.2,2.2);wall(-45.4,-19,-41,-19,-1.8,2.2,2.2);{const f=t.north(-19.35,-49,-45);loose(OLD,RUBBLE,()=>t.slab(f,[[0,1.6],[.6,1.6],...t.arcs(2,.4,2.8,1.4,10).reverse(),[3.4,1.6],[4,1.6],[4,2.2],[0,2.2]],0,-.7));loose(STONE,PLAIN,()=>m.arch(f,2,-1.4,.4,1.4,.25,.06,10))}
    // Bridge over the moat.
    loose(OLD,RUBBLE,()=>{for(const v of [16.6,20.6])t.slab(t.north(v,-53,-41),[[0,-1.8],[12,-1.8],[12,3.4],[0,3.1]],.3,-.3)});loose(GREY,PLAIN,()=>{for(const v of [16.6,20.6])t.slab(t.north(v,-53,-41),[[0,3.1],[12,3.4],[12,3.6],[0,3.3]],.4,-.4)});k.using({ink:SAND,kind:PLAIN},()=>{k.solid(box(-53.2,16.7,-40.8,20.5),-1.5,2.35)})
    wall(-41,-19.3,-41,-4,-1.8,6.2,6.2,{w:.9});rail(-41,-19,-41,-4.2,6.3,6.3);wall(-41,-4,-41,16.2,-1.8,3.9,3.9,{w:.9});rail(-41,-3.6,-41,16,4,4);wall(-41,21,-41,40.3,-1.8,3.9,4.3,{w:.9});rail(-41,21.2,-41,39.6,4,4.3);for(const v of [16.4,20.8]){k.using({ink:STONE,kind:ASHLAR},()=>{k.solid(box(-41.5,v-.45,-40.5,v+.45),-1.8,6);k.solid(box(-41.65,v-.6,-40.35,v+.6),6,6.2)});const [x,z]=P(-41,v);loose(STONE,PLAIN,()=>{k.cone(x,z,.2,.42,6.2,6.6,8);k.cone(x,z,.42,.1,6.6,7.1,8)})}
    walk(-55.8,-19,-53,16.6,()=>2.72,'v');walk(-55.8,20.5,-53,54.8,()=>2.95,'v');walk(-41,-19,-38.2,-4,()=>6.42,'v');walk(-41,-3.6,-38.4,16.4,()=>4.25,'v','#7f9458');walk(-41,20.8,-38.4,40,()=>4.3,'v','#7f9458')
    // Clipped yews and shrubs beside the moat, box cubes at the crossing of the paths.
    loose(YEW,LEAVES,()=>{for(const v of [-14,-7,0,7,25,32,39,46]){const [x,z]=P(-51.4,v);k.cone(x,z,1.15,.7,-1.4,3.4,12)}});for(let v=-17;v<53;v+=3.1)if(v<14||v>23)t.bush(-54.6,v,1.05,1.9,G(-55,v)-.2,v%2>1?'#6d8a4c':'#7d8f5a')
    for(const [u,v] of [[-85.3,-1.5],[-81.3,-1.5],[-85.3,11.3],[-81.3,11.3],[-90.5,16.7],[-76,16.7],[-90.5,20.9],[-76,20.9],[-85.3,26.3],[-81.3,26.3],[-85.3,38.5],[-81.3,38.5]])t.hedge(u-.5,v-.5,u+.5,v+.5,.95,G(u,v))
    for(const [u,v] of [[-95.5,3],[-63.5,4],[-94.5,34],[-63.5,34]])statue(u,v,{turn:180+(v<17?90:-90)});statue(-77,-10.7,{turn:90});pots(k,m,-60,46,G)
  })
  // Walls round the gardens below.
  k.using(story(['Garden walls','Gartenmauern'],['The lower gardens are closed by walls with small round towers at the corners.','Die unteren Gärten sind von Mauern mit kleinen Rundtürmen an den Ecken umschlossen.']),()=>{
    const line=(pts,h,opt)=>{for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[c,d]=pts[i],n=Math.max(1,Math.round(Math.hypot(c-a,d-b)/22));for(let j=0;j<n;j++){const q=[a+(c-a)*j/n,b+(d-b)*j/n],r=[a+(c-a)*(j+1)/n,b+(d-b)*(j+1)/n],y=G(...q),z=G(...r);wall(...q,...r,Math.min(y,z)-2,y+h,z+h,{w:.55,...opt})}}}
    line([[-122,-122.5],[-51.5,-138]],2.3);line([[-48,-139.5],[-3,-156]],2.3);line([[-122,-122.5],[-116,-20]],2);line([[-51,-126],[-46.5,-65]],1.9);line([[-46.3,-64.4],[-43.5,-20]],.5);line([[53.5,-162],[62.5,-95],[67.5,-66]],2);line([[67.7,-64],[70.5,-22]],1.9);line([[60,-20],[73,-19.5]],1.5)
    for(const [u,v] of [[-50,-138],[51.8,-175.8]]){const y=G(u,v-3),r=2.35,[x,z]=t.tower(u,v,r,y-2,y+5.6,[[20,y+3.6,.5,.8,W0],[180,y+3,.8,1.8,{...W0,door:'wood',leaf:'#857b6c'}]],{n:28});loose(STONE,PLAIN,()=>k.cone(x,z,r,r+.25,y+5.25,y+5.6,28));o.bell(x,z,[[r+.4,y+5.5],[r*.7,y+7],[.05,y+10.2]],{n:26});t.point(x,z,y+10.1,.9)}
  })
}
/** Pots of clay with small trees. */
const pots=(k,m,u,v,G)=>{const [x,z]=P(u,v),y=G(u,v);m.loose('#b7654c',PLAIN,()=>k.cone(x,z,.35,.5,y,y+.8,10))}

function upper(k,m,o,t,{walk,G,wall,rail,row,base}){
  const {loose,block}=m
  k.using(story(['Cave chapel','Höhlenkapelle'],['A door in the wall of the upper terrace leads to a chapel cut into the tufa rock in 1524 for Jehan Binet, master of the household of the king. It has two naves under ribbed vaults.','Eine Tür in der Mauer der oberen Terrasse führt in eine Kapelle, die 1524 für Jehan Binet, Haushofmeister des Königs, in den Tuffstein geschlagen wurde. Sie hat zwei Schiffe unter Rippengewölben.']),()=>{
    const f=t.north(39.8,2,10),c=4,y=6.95;loose(STONE,PLAIN,()=>{t.slab(f,[[c-1.35,y],[c+1.35,y],[c+1.35,y+5],[c-1.35,y+5]],.06,-.4);for(const s of [-1,1]){block(f,c+s*1.25-.13,c+s*1.25+.13,y,y+4.9,.2);o.pinnacle(...o.spot(f,c+s*1.25,.14,y+4.8),1.1,.14);k.beam(o.spot(f,c+s*1.1,.14,y+2.9),o.spot(f,c+s*.35,.14,y+3.9),.14);k.beam(o.spot(f,c+s*.35,.14,y+3.9),o.spot(f,c,.14,y+5.3),.14)}o.pinnacle(...o.spot(f,c,.14,y+5.2),.9,.14);m.arch(f,c,y,y+1.9,.62,.2,.12,10);block(f,c-.4,c+.4,y+3,y+3.12,.2)})
    loose('#c4b99f',PLAIN,()=>t.slab(f,[[c-.42,y+3.1],[c+.42,y+3.1],...t.arcs(c,y+4,.84,.5,8)],.075,.05));loose('#23211f',PLAIN,()=>t.slab(f,[[c-.6,y],[c+.6,y],...t.arcs(c,y+1.9,1.2,.55,10)],.075,.05));m.figure(...o.spot(f,c,.18,y+3.12),1,{ink:'#d3a765',turn:bear(0)})
  })
  k.using(story(['Upper terrace','Obere Terrasse'],['A wall of more than six metres carries the upper terrace. Clipped hornbeams form its alleys and cabinets, and a column from the castle of Chanteloup marks their crossing.','Eine über sechs Meter hohe Mauer trägt die obere Terrasse. Beschnittene Hainbuchen bilden ihre Gänge und Kabinette, und eine Säule aus dem Schloss Chanteloup steht an ihrer Kreuzung.']),()=>{
    wall(-41,40.3,10,40.3,3.5,13.2,14.2,{w:1.1});wall(10,40.3,27.5,40.3,6.5,14.2,14.5,{w:1.1});wall(27.5,40.3,34,40.3,7,14.5,14.6,{w:1.1});wall(-41,40.3,-41,83,-2,13.2,13,{w:1.1});rail(-40.7,40.3,33.6,40.3,13.35,14.75);rail(-41,40.6,-41,82.5,13.35,13.15);{const h=u=>13.45+(u+41)*.0165;walk(-41,40.3,34,43.6,h);walk(-41,43.6,-37.8,82,()=>13.4,'v')}
    loose(OLD,RUBBLE,()=>{for(const u of [-3.6,-27])k.solid(box(u-.6,39,u+.6,40),4,u<-10?12.4:13)})
    const L=(p,w=1.5,h=2.1)=>row(p.map(([x,y])=>[-47+x/18.75,40.2+y/18.75]),w,h,'#5d7a3c')
    for(const p of [[[245,490],[245,110],[615,110],[615,250],[530,330],[540,400],[590,450],[590,600]],[[330,300],[480,290]],[[430,130],[405,290],[415,420]],[[460,465],[500,430]],[[310,485],[425,485]],[[280,540],[560,600]],[[240,600],[600,680]],[[640,690],[990,775]],[[700,230],[705,95],[975,95],[975,200],[890,270],[730,310],[680,260]],[[790,110],[795,230]],[[730,310],[745,440],[860,405]],[[745,440],[665,480],[665,600],[760,640]],[[900,300],[940,330]],[[960,370],[970,700]],[[780,570],[890,570]],[[820,660],[930,690]],[[255,620],[255,1290],[600,1290]],[[660,1290],[975,1290],[975,810]],[[560,740],[540,850],[420,900],[420,1060],[540,1110],[560,1250]],[[650,770],[680,860],[800,900],[800,1060],[690,1110],[660,1250]]])L(p)
    const [u,v]=[-13.9,75.6],[x,z]=P(u,v),y=base(u,v,1,.9);loose(STONE,PLAIN,()=>{k.cone(x,z,.34,.28,y,y+3.1,14);k.cone(x,z,.28,.46,y+3.1,y+3.4,14);k.cone(x,z,.2,.36,y+3.4,y+3.8,10);k.cone(x,z,.36,.06,y+3.8,y+4.4,10)})
  })
}

function fountains(k,m,o,t,{walk,G,wall,rail,row,ball,urn,statue,stair}){
  const {loose,block}=m
  k.using(story(['Yews on the site of the house','Eiben am Platz des Haupthauses'],['The main house burnt down in October 1948. Clipped yews now trace its outline on the old foundation.','Das Haupthaus brannte im Oktober 1948 ab. Beschnittene Eiben zeichnen heute seinen Umriss auf dem alten Sockel nach.']),()=>{
    const H=(u0,v0,u1,v1,h)=>t.hedge(u0,v0,u1,v1,h,8.35,YEW)
    // Corner towers, low stretches for the windows, gaps for the doors.
    for(const [u0,v0,u1,v1,h] of [[9.6,1.4,11.6,3.4,4.2],[25.6,1.4,27.6,3.4,4.2],[9.6,31.4,11.4,33.2,3.6],[26,31.4,27.6,33.2,3.4],[11.6,1.9,15.4,3.1,2.2],[16.6,1.6,18,3.2,3.9],[19.2,1.6,20.6,3.2,3.9],[21.8,1.9,25.6,3.1,2.2],[15.4,2.1,16.6,2.9,.9],[18,2.1,19.2,2.9,.9],[20.6,2.1,21.8,2.9,.9]])H(u0,v0,u1,v1,h)
    for(const [a,b,h] of [[3.4,6.6,1.8],[6.8,8.3,3.7],[8.5,10.8,1.5],[11,12.4,3.5],[12.6,15,1.5],[19.4,21.8,1.5],[22,23.4,3.5],[23.6,26,1.5],[26.2,27.7,3.7],[27.9,31.4,1.8]]){H(9.8,a,11.2,b,h);H(26.1,a,27.4,b,Math.min(h,2.6))}
    loose(GREY,ASHLAR,()=>{for(let i=0;i<5;i++)k.solid(box(9.4-i*.34,14.9-i*.3,10.2,19.5+i*.3),6.8,8.4-i*.19)});for(const v of [14.2,20.2])urn(8.6,v,.7,.55,.6);t.lawn([[11.6,3.6],[26,3.6],[26,32],[11.6,32]],8.52)
  })
  k.using(story(['Orangery','Orangerie'],['A low white building with large windows stands against the wall of the upper terrace.','Ein niedriger weißer Bau mit großen Fenstern steht vor der Mauer der oberen Terrasse.']),()=>{const n=t.north(33.6,10.6,27.2),op=[];for(const u of [13,16,19,22,25])op.push(...t.win(n,u,u===19?8.4:9.3,1.9,u===19?3:2.1,{...W0,cols:4,rows:u===19?6:4,sill:u!==19}));k.using({ink:'#f0ebdf',kind:PLAIN},()=>k.solid(box(10.6,33.6,27.2,40),6,12.5,{openings:op}));const w=t.west(10.6,33.6,40);for(const f of [n,w,t.east(27.2,33.6,40)])t.belt(f,[[12.1,.4,.22],[11.7,.12,.1]]);k.using({ink:'#7d8793',kind:CLOTH},()=>k.lid(box(10.6,33.6,27.2,40),12.6))
  })
  k.using(story(['Terrace of the Florentine fountains','Terrasse der Florentiner Brunnen'],['Two fountains with figures stand in lawns on both sides of the drive. A curved wall with vases closes the court before the house.','Zwei Brunnen mit Figuren stehen in Rasenfeldern zu beiden Seiten der Auffahrt. Eine geschwungene Mauer mit Vasen schließt den Hof vor dem Haus ab.']),()=>{
    const low=s=>{const p=[[1,18.6+s*18],[1,18.6+s*9.6]];for(let i=1;i<=5;i++){const a=i/5*1.35;p.push([1-Math.sin(a)*4.4,18.6+s*(9.6-(1-Math.cos(a))*9.2)])}for(let i=1;i<p.length;i++){const [q,r]=[p[i-1],p[i]];wall(...q,...r,5,G(1.5,18.6)+.55,G(1.5,18.6)+.55,{w:.4})}};low(-1);low(1);for(const v of [16.2,21])urn(-3.6,v,1.2,.9,1,G(-3.6,v))
    for(const v of [10,27.2]){const u=-14.3,[x,z]=P(u,v),y=G(u,v);k.using({ink:STONE,kind:PLAIN},()=>k.solid(drum(x,z,1.85,[],28),y-.4,y+.5,{holes:undefined}));loose(STONE,PLAIN,()=>{k.cone(x,z,1.85,2,y+.35,y+.52,28);k.cone(x,z,.3,.2,y+.5,y+1.5,10);k.cone(x,z,.15,.95,y+1.45,y+1.75,16);k.cone(x,z,.16,.12,y+1.75,y+2.4,8);k.cone(x,z,.1,.5,y+2.35,y+2.55,12)});loose('#7f978f',WATER,()=>{k.cone(x,z,1.65,.02,y+.54,y+.55,24);k.cone(x,z,.85,.02,y+1.76,y+1.77,14)});m.figure(x,y+2.56,z,1.1,{ink:'#6f7f78',turn:bear(90)})
      const s=v<18?-1:1;for(let i=0;i<11;i++){const a=i/10*Math.PI*.93+.1,q=-11.5-Math.sin(a)*13+4,r=18.6+s*(9.5-Math.cos(a)*7.5);if(q<-3)i%2?ball(q,r,.65):t.bush(q,r,.75,.9,G(q,r),'#a8a682')}for(let i=0;i<9;i++)t.bush(-5.5-i*2,18.6+s*2.4,.6,.7,G(-5.5-i*2,18.6),'#a8a682');for(let i=0;i<5;i++)ball(-4.4,18.6+s*(4.5+i*2.8),.6)}
    loose('#4f6c38',LEAVES,()=>{for(const [v,r,h] of [[-1.8,2.3,8],[34,2.6,9]]){const [x,z]=P(-39.5,v);for(let i=0;i<5;i++){const a=i*1.26,X=x+Math.cos(a)*r*.45,Z=z+Math.sin(a)*r*.45;k.cone(X,Z,r*.5,r*.62,-1+(v>0?1.5:4),h*.7,8);k.cone(X,Z,r*.62,.3,h*.7,h,8)}}})
  })
  k.using(story(['Terrace of Leda','Terrasse der Leda'],['This terrace was restored in 1999 to its state of the 17th century. Its balustrade joins stone and brick.','Diese Terrasse wurde 1999 in den Zustand des 17. Jahrhunderts zurückversetzt. Ihre Balustrade verbindet Stein und Backstein.']),()=>{
    wall(-41,-19.4,-1.5,-19.4,2.8,6.2,7.1,{w:1});wall(-1.5,-19.4,47.5,-19.4,3.4,7.1,8.2,{w:1});rail(-40.7,-19.4,2.7,-19.4,6.35,7.3);rail(5.3,-19.4,47.4,-19.4,7.35,8.3);{const h=u=>u<-1.5?6.42+(u+41)*.0235:7.36+(u+1.5)*.0186;walk(-41,-19.3,47.4,-16.2,h)}
    wall(-41,-3.9,-9,-3.9,3.6,6.3,6.9,{w:.6});stair(4,-19.9,4.25,7.35,6.1,1.25);for(const u of [2.7,5.3]){k.using({ink:STONE,kind:ASHLAR},()=>{k.solid(box(u-.38,-19.8,u+.38,-19),7,9.7);k.solid(box(u-.5,-19.9,u+.5,-18.9),9.7,9.9)});const [x,z]=P(u,-19.4);loose(STONE,PLAIN,()=>{k.cone(x,z,.16,.36,9.9,10.3,8);k.cone(x,z,.36,.05,10.3,10.9,8)})}loose('#33322f',IRON,()=>{for(const [u,s] of [[3.1,-1],[4.9,1]])for(let i=0;i<8;i++)k.beam(spotAt(u,7.5,-19.4+i*.15),spotAt(u,9.2,-19.4+i*.15),.03)})
    urn(-17.1,-11.5,1.7,1.1,1.25);statue(17,-11.5,{h:1.1});loose('#b58a90',LEAVES,()=>{for(let i=0;i<9;i++){const a=i*.7,[x,z]=P(17+Math.cos(a)*1.5,-11.5+Math.sin(a)*1.1),y=G(17,-11.5);k.cone(x,z,.6,.25,y,y+.55,6)}})
    const [x,z]=P(31,8),y=G(31,8);loose(STONE,PLAIN,()=>k.cone(x,z,.75,.7,y-.1,y+.7,14));loose('#4a4a48',IRON,()=>{for(let i=0;i<3;i++){const a=i*2.09;k.beam([x+Math.cos(a)*.65,y+.7,z+Math.sin(a)*.65],[x,y+2.6,z],.05)}})
  })
}

function vases(k,m,o,t,{walk,G,wall,row,ball,urn,statue,stair}){
  const {loose}=m
  k.using(story(['Terrace of the vases','Terrasse der Vasen'],['A round bed with a statue lies between two lawns with urns. From here steps lead down to the kitchen garden; a statue of Saint Fiacre, patron of gardeners, stands under them.','Ein rundes Beet mit einer Statue liegt zwischen zwei Rasenfeldern mit Urnen. Von hier führen Stufen in den Gemüsegarten; unter ihnen steht eine Statue des heiligen Fiacrius, des Patrons der Gärtner.']),()=>{
    wall(-46.4,-64.5,4,-64.5,-3,3.8,4,{w:1.1});wall(4,-64.5,68,-64.5,-2.8,4,4.2,{w:1.1});loose(OLD,RUBBLE,()=>{for(let u=-41;u<62;u+=8.4)if(Math.abs(u-4)>9)k.solid(box(u-.45,-66,u+.45,-65),G(u,-67)-1,3.4)})
    walk(-46,-64.3,66,-61,u=>3.72+(u+46)*.0045);stair(4.4,-65,-.95,3.9,8,1.3);for(let u=-37;u<62;u+=9.4)if(Math.abs(u-4)>4)ball(u,-62,.95,'#7b8a3e');row([[49.2,-57],[49.2,-27.5]],1.4,2.6,'#5d7a3c')
    statue(4.5,-41,{h:1.9,w:1.4,tall:2.1,turn:0});loose('#a8906f',LEAVES,()=>{for(let i=0;i<26;i++){const r=2+(i%3)*1.35,a=i*2.4,[x,z]=P(4.5+Math.cos(a)*r,-41+Math.sin(a)*r),y=G(4.5,-41);k.cone(x,z,.85,.35,y,y+.75,6)}});for(const u of [-19,29.8])urn(u,-41.6,1.6,1.2,1.3)
    for(let i=0;i<9;i++)for(const v of [-54.5,-29])for(const s of [-1,1]){const u=4.5+s*(11+i*3.6);if(u<43&&u>-38)i%3?t.bush(u,v,.55,.8,G(u,v),'#8d8f63'):ball(u,v,.6)}for(let v=-51;v<-32;v+=6)for(const u of [-37,43])ball(u,v,.6)
  })
}

function kitchen(k,m,o,t,{G,wall,row,ball}){
  const {loose}=m
  k.using(story(['Kitchen garden','Gemüsegarten'],['The kitchen garden covers one hectare. Its paths divide it into four quarters round a circular basin, and box hedges frame the beds.','Der Gemüsegarten misst einen Hektar. Seine Wege teilen ihn um ein rundes Becken in vier Viertel, und Buchshecken rahmen die Beete.']),()=>{
    const C=[4.3,-105],R=11,[x,z]=P(...C),y=G(...C);loose('#e0d6c2',PLAIN,()=>k.cone(x,z,4.9,4.9,y-.3,y+.14,40));loose('#e0d6c2',PLAIN,()=>k.cone(x,z,4.9,.02,y+.14,y+.145,40));loose('#6f8a72',WATER,()=>k.cone(x,z,3.7,.02,y+.17,y+.175,36));loose('#4a4f4a',IRON,()=>k.cone(x,z,.12,.05,y,y+.9,6))
    const inks=['#6f8f45','#8fa35c','#5f8148','#93a06b','#7d9a50','#9c8f55']
    for(const [a,b,A,B] of [[6.6,42,-135.6,-107.4],[6.6,42,-102.6,-79.6],[2,-34.4,-135.6,-107.4],[2,-34.4,-102.6,-79.6]]){
      const s=b>a?1:-1,q=B<-104?1:-1,near=q>0?B:A,far=q>0?A:B,cut=8.5,path=(a+b)/2,mid=(A+B)/2
      const arc=[];for(let i=0;i<=5;i++){const g=(.13+i/5*.76)*Math.PI/2;arc.push([C[0]+s*Math.cos(g)*R,C[1]-q*Math.sin(g)*R])}
      row([[path-s*1.6,near],arc[0]],.45,.55);row(arc,.45,.55);row([arc[5],[a,far],[path-s*1.6,far]],.45,.55);row([[path+s*1.6,near],[b,near],[b,far],[path+s*1.6,far]],.45,.55)
      let n=0;for(const [u0,u1] of [[Math.min(a,path-s*1.8),Math.max(a,path-s*1.8)],[Math.min(b,path+s*1.8),Math.max(b,path+s*1.8)]])for(const [v0,v1] of [[A+1,mid-1.4],[mid+1.4,B-1]]){const ink=inks[(n++*2+(s>0?1:0)+(q>0?3:0))%6],bare=n%3===1
        for(let v=v0+.7;v<v1-.3;v+=1.35){let l=u0+1,r=u1-1;const d=Math.hypot(Math.abs(v-C[1]));if(d<R+1.4){const w=Math.sqrt((R+1.4)**2-d*d);if(s>0)l=Math.max(l,C[0]+w);else r=Math.min(r,C[0]-w)}const c=Math.max(0,3.6-Math.abs(v-mid));if(u1<path)r-=c;else if(u0>path)l+=c;if(r-l<1)continue;const yy=(G(l,v)+G(r,v))/2;loose(bare?EARTH:ink,bare?PLAIN:LEAVES,()=>k.solid(box(l,v-.3,r,v+.3),yy-.2,yy+(bare?.1:.3+(n*7%4)*.12)))}
        for(let u=u0+1.5;u<u1;u+=4.4)if((s>0?u>C[0]+R+1:u<C[0]-R-1)||Math.abs(far-(v0+v1)/2)<9)t.bush(u,(v0+v1)/2>mid?v1:v0,.5,1.5,G(u,mid),'#6c8a48')}
      const [e,f]=P(path,mid),h=G(path,mid);loose('#cfc3ae',PLAIN,()=>k.cone(e,f,.75,.65,h,h+.45,12));loose('#9a6f86',LEAVES,()=>k.cone(e,f,.6,.2,h+.4,h+.9,8))}
    // Espaliers before the outer beds, the wall with its yews at the foot of the slope, the garden gate.
    row([[-34,-141],[1.5,-141]],.7,1.9,'#5b7440');row([[7,-141],[42.5,-141]],.7,1.9,'#5b7440');row([[46.5,-135],[46.5,-80]],.6,1.2);for(const [a,b] of [[-44,2],[7,67]])wall(a,-73.8,b,-73.8,-4,-1.1,-.7,{w:.5});for(let u=-40;u<66;u+=8)if(Math.abs(u-4.4)>3)loose(YEW,LEAVES,()=>{const [x,z]=P(u,-75),y=G(u,-76);k.cone(x,z,.6,.35,y-.2,y+2.4,8)});for(let u=-43;u<66;u+=2.7)if(Math.abs(u-4.4)>3)t.bush(u,-74.9,.8,1.1,G(u,-76),u%2>0?'#7d8f5a':'#8c86a0')
    loose(STONE,ASHLAR,()=>{for(let i=0;i<9;i++)k.solid(box(2.5,-76.4+i*.36,6.3,-73.2),-4,G(4.4,-77.5)+.2*(i+1))})
    const w=t.south(-155.6,0,9),g=G(4.5,-153);k.using({ink:STONE,kind:ASHLAR},()=>{for(const u of [2,7]){k.solid(box(u-.5,-156.1,u+.5,-155.1),g-1,g+3.4);k.solid(box(u-.65,-156.25,u+.65,-154.95),g+3.4,g+3.65)}});loose(STONE,PLAIN,()=>{for(const u of [2,7]){const [x,z]=P(u,-155.6);k.cone(x,z,.2,.45,g+3.65,g+4.1,8);k.cone(x,z,.45,.08,g+4.1,g+4.8,8)}});loose('#34423a',IRON,()=>{for(let u=2.6;u<6.5;u+=.16)k.beam(o.spot(w,u,0,g+.1),o.spot(w,u,0,g+2.6),.035);for(const h of [.3,1.1,2.4])k.beam(o.spot(w,2.5,0,g+h),o.spot(w,6.5,0,g+h),.06)})
  })
}

export const castle=surveyed({
  id:'valmer',name:['Château de Valmer','Schloss Valmer'],place:['Chançay, France','Chançay, Frankreich'],spot:[0.8873,47.4588],zero:70,survey:200,office:'fr',park:140,reach:230,woods:[60,0.2],themes:[['5',['Renaissance','Renaissance']],['6',['17th century','17. Jahrhundert']]],
  clear:(x,z)=>Math.hypot(x,z)>198||clearOf([ring([[-120,-20],[-120,84],[-40,84],[-40,112],[14,112],[14,42],[29,42],[29,8],[62,8],[62,-20],[70,-22],[66,-66],[56,-158],[-4,-158],[-50,-143],[-53,-125],[-47,-66],[-45,-20]])])(x,z),
  level:LEVEL,
  look:{loose:true,wall:['#e2d9c6',6],trim:'#ece6d6',roof:['#a4604c',TILES],windows:{wide:0.95,high:1.3,every:4,story:2.9},parts:[]},
  more,
  about:['The ground, the trees and the outlines and heights of buildings, walls and hedges come from the laser survey and the aerial picture of the French mapping agency. The front of the Petit Valmer is drawn window by window after a photograph; the outbuildings, the gate, the terraces with their steps, vases and fountains follow photographs too. The eastern side of the Petit Valmer and the small courts behind the outbuildings are partly estimated. The plants in the beds are only suggested, and the figures are simplified. The inside, also that of the cave chapel, is not shown. The main house that burnt down in 1948 is not rebuilt: yews mark its place, as in the garden today.','Gelände, Bäume sowie Umrisse und Höhen von Bauten, Mauern und Hecken stammen aus der Laservermessung und dem Luftbild des französischen Kartenamts. Die Front des Petit Valmer ist nach einer Fotografie Fenster für Fenster gezeichnet; auch Wirtschaftsgebäude, Tor und Terrassen mit ihren Treppen, Vasen und Brunnen folgen Fotografien. Die Ostseite des Petit Valmer und die kleinen Höfe hinter den Wirtschaftsgebäuden sind teils geschätzt. Die Pflanzen in den Beeten sind nur angedeutet, die Figuren vereinfacht. Das Innere fehlt, auch das der Höhlenkapelle. Das 1948 abgebrannte Haupthaus ist nicht ergänzt: Eiben zeigen seinen Platz, wie heute im Garten.'],
  stages:[[2026,['Today','Heute'],['The terraces, the Petit Valmer and the outbuildings.','Die Terrassen, das Petit Valmer und die Wirtschaftsgebäude.']]],
  mini:{view:[spotAt(30,8,2),bear(-62),24,80],foot:3},home:[spotAt(18,7,-8),bear(-62),20,92],cover:[spotAt(20,8,-16),bear(-52),14,70],table:[...P(8,-8),52,bear(-28)],
  sights:[[['Petit Valmer','Petit Valmer'],spotAt(48,14,-7),bear(-90),5,42],[['Terraces from the valley','Terrassen vom Tal'],spotAt(6,5,-40),bear(0),16,105],[['Steps with a niche','Treppe mit Nische'],spotAt(4,6.5,-22),bear(-8),8,28],[['Florentine fountains','Florentiner Brunnen'],spotAt(-10,7,18.6),bear(-88),14,46],[['Yews in place of the house','Eiben statt des Haupthauses'],spotAt(18,10,16),bear(-50),24,52],[['Door of the cave chapel','Tür der Höhlenkapelle'],spotAt(6,9.5,40),bear(-30),4,20],[['Outbuildings and dovecote','Wirtschaftsgebäude und Taubenhaus'],spotAt(-88,3,55),bear(-42),14,66],[['Entrance gate','Eingangstor'],spotAt(-114,1.5,18.6),bear(-84),4,24],[['Kitchen garden','Gemüsegarten'],spotAt(4,-3,-100),bear(-20),30,85],[['From above','Von oben'],spotAt(-10,0,-15),bear(-45),48,230]],
  story:[['In 1524 a chapel was cut into the tufa rock of Valmer for Jehan Binet, master of the household of the king.','1524 wurde in Valmer eine Kapelle in den Tuffstein geschlagen, für Jehan Binet, den Haushofmeister des Königs.'],
    ['The gardens climb the slope in terraces, after the example of Italian villas of the Renaissance. The Petit Valmer was added in 1647, the outbuildings in 1650.','Die Gärten steigen in Terrassen den Hang hinauf, nach dem Vorbild italienischer Villen der Renaissance. Das Petit Valmer kam 1647 hinzu, die Wirtschaftsgebäude 1650.'],
    ['In October 1948 fire destroyed the main house. Clipped yews now show its outline. The garden bears the label Jardin remarquable of the French ministry of culture.','Im Oktober 1948 zerstörte ein Brand das Haupthaus. Beschnittene Eiben zeigen heute seinen Umriss. Der Garten trägt das Siegel Jardin remarquable des französischen Kulturministeriums.']],
  sources:[['Château de Valmer: leaflet of the gardens','https://www.chateaudevalmer.com/en/prepare-your-visit/brochures/english'],['French ministry of culture: Parc et jardins du château de Valmer (POP, JAR0000100)','https://pop.culture.gouv.fr/notice/merimee/JAR0000100']]
})
