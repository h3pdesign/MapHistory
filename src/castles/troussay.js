import {pave,PAVED,SIDE,surveyed} from './survey.js'
import {drum,mason,side} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,IRON,LEAVES,PLAIN,RUBBLE,SLATE,TILES,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the house to the east-north-east,
// v from the garden through the house to the entrance of the court in the south. The zero lies 94.4 m above the sea.
const D=turned(0,0,61.5),{P,F,box,ring,bear}=D
const WALL='#d6c4a6',STONE='#e7dec9',SHADE='#cbbb9e',PANE='#7d3b3a',SLATES='#59606a',LEAD='#757d86',BRICKS='#b0806f',TILE='#8a6658',RED='#7c3032',GREY='#b7ae9d'
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-34,10],[16,-20],[28,-14],[56,38],[14,64],[-8,38],[-16,22],[-26,24]],[[-11.5,-60],[-4.5,-60],[-4.5,-52.5],[-11.5,-52.5]]]
const story=(name,text)=>({item:{name,text}}),spotAt=(u,y,v)=>{const [x,z]=P(u,v);return [x,y,z]}
/** Faces of the plan by the side they look to; c gives the place along the face for u or v. */
const north=(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south=(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east=(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west=(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})

function tools(k,m,o){
  const {loose,block}=m,{spot,hip}=o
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
  return {teeth,framed,gabled,slab,arcs,bars,belt,win,dorm,flue,along,across,end,tower,point}
}

/** Takes gravel away again, where the aerial picture showed dry grass. */
const lawn=(data,r)=>{const g=data.around?.paved,e=SIDE/PAVED*.7,xs=r.map(q=>q[0]),zs=r.map(q=>q[1]);if(g)for(let z=Math.min(...zs);z<Math.max(...zs);z+=e)for(let x=Math.min(...xs);x<Math.max(...xs);x+=e)if(within(r,x,z))g[Math.floor((z/SIDE+.5)*PAVED)*PAVED+Math.floor((x/SIDE+.5)*PAVED)]=0}

function more(k,ground,p,data){
  lawn(data,ring([[-34,-70],[30,-70],[30,-12.6],[-34,-12.6]]));  pave(data,ring([[-26,-13],[24,-13],[24,-4],[-26,-4]]));pave(data,ring([[-10,6],[15,6],[15,53],[-10,53]]));pave(data,ring([[-2,52],[4,52],[4,80],[-2,80]]))
  k.using({ink:WALL,kind:PLAIN},()=>{
    const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o),all=[k,m,o,t]
    house(...all);stairs(...all);wings(...all);towers(...all);ranges(...all);court(...all)
    const [x,z]=P(9.4,13);p.tree(x,z,{h:8.5,kind:'round',ink:'#4f6c38'})
  })
}
const T={ink:TILE,kind:TILES,ridge:TILE}
/** A dormer of red wood that stands on the roof. */
const hatch=(t,f,c,y,back,o={})=>t.dorm(f,c,y,{w:.75,h:1.1,side:.17,foot:.3,head:.12,out:-back,deep:1.7,crest:.85,ink:RED,kind:WOOD,...o})

function house(k,m,o,t){
  const {loose,block}=m,W=-5.8,E=7.6,N=-3.3,S=6,Y=8.3
  k.using(story(['Manor house','Herrenhaus'],['The small manor of the 15th century was altered in the Renaissance. The historian Louis de la Saussaye had it restored between 1850 and 1873, after the model of the castle of Blois.','Der kleine Herrensitz des 15. Jahrhunderts wurde in der Renaissance verändert. Der Historiker Louis de la Saussaye ließ ihn von 1850 bis 1873 nach dem Vorbild des Schlosses Blois restaurieren.']),()=>{
    const s=south(S,W,E),n=north(N,W,E),e=east(E,N,S),w=west(W,N,S),op=[],c=s.c(.7)
    for(const u of [-3,4.75]){op.push(...t.framed(s,u,.95,1.6,2.1,{cross:1,cols:2,rows:4}),...t.framed(s,u,4.8,1.6,2.4,{cross:1,cols:2,rows:4}));t.dorm(s,u,8.3,{w:1.55,h:1.65,side:.42,foot:.65,head:.4,top:'none',cross:true,deep:2.6})
      const g=s.c(u);loose(STONE,PLAIN,()=>{block(s,g-1.15,g+1.15,7.6,8.7,.06);const y=11.5;t.slab(s,[[g-.75,y],[g+.75,y],[g+.62,y+.25],[g+.5,y+.95],[g-.5,y+.95],[g-.62,y+.25]],.02,-.3);block(s,g-.62,g+.62,y+.95,y+1.12,.12,-.35);const [x,z]=s.at(g,-.12);k.cone(x,z,.34,.4,y+1.12,y+1.4,8);k.cone(x,z,.4,.06,y+1.4,y+1.75,8)})}
    op.push([s.at(c),.32,'round',1.35,2.55,.45,'dark'],...t.framed(s,.7,5.3,.75,1.4,{cols:2,rows:3}))
    loose(RED,WOOD,()=>t.slab(s,[[c-.66,.34],[c+.66,.34],...t.arcs(c,2.2,1.32,.66,10)],-.3,-.4));loose(STONE,PLAIN,()=>{m.arch(s,c,.3,2.2,.68,.2,.09,10);for(const q of [-1.2,1.2]){block(s,c+q-.2,c+q+.2,.3,3,.2);block(s,c+q-.28,c+q+.28,2.85,3.1,.3);const [x,z]=s.at(c+q,.18);k.cone(x,z,.2,.26,3.5,4.6,8);k.cone(x,z,.26,.02,4.6,5.1,8)}block(s,c-1.55,c+1.55,3.1,3.5,.28);block(s,c-.45,c+.45,3.5,4.7,.16);t.slab(s,[[c-.6,4.7],[c+.6,4.7],[c,5.2]],.22,-.02);t.slab(s,t.arcs(c,7.05,1.5,.7,10),.16,-.02);block(s,c-.85,c+.85,6.85,7.05,.2)});loose(SHADE,PLAIN,()=>block(s,c-.26,c+.26,3.65,4.5,.2));m.figure(...o.spot(s,c,.26,3.68),.75,{ink:STONE,turn:bear(180)})
    k.using({ink:GREY,kind:ASHLAR,loose:true},()=>{for(let i=0;i<3;i++)k.solid(box(-1.2-i*.35,S-.1,2.6+i*.35,S+.9+i*.35),-.2,.3-i*.1)})
    for(const u of [4.75,-2.85]){op.push(...t.framed(n,u,.75,.9,2.35,{cross:0,cols:2,rows:4}),...t.framed(n,u,4.75,.9,2.35,{cols:2,rows:4}));t.dorm(n,u,8.2,{w:.85,h:2,side:.52,foot:.55,head:.25,top:'gable',crest:2.3,deep:2.6});const g=n.c(u);loose(STONE,PLAIN,()=>{for(const [y,h] of [[1.5,.12],[5.55,.12],[9.55,.12]])block(n,g-.45,g+.45,y+.75,y+.75+h,-.02,-.24);const [x,,z]=o.spot(n,g,-.05,13.2);k.beam([x,13,z],[x,14.1,z],.12);const a=o.spot(n,g-.32,-.05,13.8),b=o.spot(n,g+.32,-.05,13.8);k.beam(a,b,.12)})}
    op.push([e.at(4.6),9.2,'rect',.6,.9,.3,'pane'],[w.at(4.6),9.8,'rect',.6,.9,.3,'pane'])
    k.solid(box(W,N,E,S),-1,Y,{openings:op});k.using({ink:GREY,kind:ASHLAR},()=>k.solid(box(W-.08,N-.08,E+.08,S+.08),-1,.42))
    for(const f of [s,n]){for(const u of [0,f.long])t.teeth(f,u,u?-1:1,.45,8,{w:.75,h:.42});t.belt(f,[[7.95,.35,.3]])}for(const f of [e,w])for(const u of [0,f.long])t.teeth(f,u,u?-1:1,.45,8,{w:.6,h:.42})
    t.along(W,N,E,S,Y,13.2,{ends:-.2,over:.35});for(const f of [e,w])m.gable(f,Y-.1,13.4,{thick:.45,cope:STONE,copeWide:.3})
    for(const [u,v,y] of [[-4.9,2.9,15.4],[6.7,2.9,15.4],[-4.9,-.5,14.9],[6.7,-.5,14.9]])stack(k,m,t,u,v,y)
    hatch(t,s,.7,8.9,1.1,{w:.95,h:1.4})
  })
}
/** A chimney of stone and brick with a rich head. */
const stack=(k,m,t,u,v,y1)=>{const r=(a,b)=>box(u-a,v-b,u+a,v+b);k.using({ink:STONE,kind:ASHLAR},()=>k.solid(r(.5,.75),9,12));k.using({ink:BRICKS,kind:BRICK},()=>k.solid(r(.42,.66),12,y1-1.1));m.loose(STONE,PLAIN,()=>{k.solid(r(.52,.76),11.9,12.1);k.solid(r(.52,.76),y1-1.2,y1-1);k.solid(r(.44,.68),y1-1,y1-.45);k.solid(r(.55,.8),y1-.45,y1-.2);k.solid(r(.42,.66),y1-.2,y1)});m.loose(BRICKS,BRICK,()=>{k.solid(r(.455,.4),y1-.95,y1-.5);k.solid(r(.2,.695),y1-.95,y1-.5)})}

function stairs(k,m,o,t){
  const {loose,block}=m,a=-1,b=2.85,V=-5,c=.7,d=.85
  k.using(story(['Stair pavilion','Treppenpavillon'],['Towards the garden the stair stands in a tall pavilion of white stone with strips of brick. A relief sits high above the window, and a round turret of brick hangs beside it.','Zum Garten steht die Treppe in einem hohen Pavillon aus weißem Stein mit Streifen aus Backstein. Hoch über dem Fenster sitzt ein Relief, und daneben hängt ein rundes Türmchen aus Backstein.']),()=>{
    const n=north(V,a,b),m0=n.long/2,low=ring([[a,-3],[a,V+d],[a+d,V],[b-d,V],[b,V+d],[b,-3]]),op=t.win(n,(a+b)/2,3.6,.7,2.1,{cols:2,rows:4,hood:'none'})
    k.using({ink:STONE,kind:ASHLAR},()=>{k.solid(low,-1,8.6,{openings:op});k.solid(box(a-.12,V-.12,b+.12,-2),8.6,11.1,{})});k.using({ink:GREY,kind:ASHLAR},()=>k.solid(ring([[a-.06,-3],[a-.06,V+d],[a+d,V-.06],[b-d,V-.06],[b+.06,V+d],[b+.06,-3]]),-1,.5))
    const B=(f,u0,u1,y0,y1)=>loose(BRICKS,BRICK,()=>{for(let y=y0,i=0;y<y1-.05;y+=.42,i++){const e=i%2?.1:0;block(f,u0+e,u1-e,y,Math.min(y1,y+.42),.025,-.05)}})
    B(n,m0-.45,m0+.45,.6,3.1);B(n,m0-.45,m0+.45,6.2,8.4);for(const f of [F(b,V+d,b-d,V),F(a+d,V,a,V+d)]){B(f,.28,f.long-.28,.6,7);loose(STONE,PLAIN,()=>{for(let i=0;i<4;i++)block(f,.28-i*.07,f.long-.28+i*.07,7.2+i*.3,7.52+i*.3,.1+i*.16)})}
    for(const f of [north(V-.12,a-.12,b+.12),east(b+.12,V-.12,-3.2),west(a-.12,V-.12,-3.2)]){t.belt(f,[[8.5,.22,.16],[10.85,.3,.26]]);for(const u of [.42,f.long-.42])for(const y of [9.05,9.6,10.15])loose(BRICKS,BRICK,()=>block(f,u-.2,u+.2,y,y+.32,.02,-.05))}
    {const f=north(V-.12,a-.12,b+.12),q=f.long/2;loose(STONE,PLAIN,()=>{block(f,q-.95,q+.95,9.1,9.25,.1);block(f,q-.95,q+.95,10.05,10.2,.12);for(const s of [-.88,.88])block(f,q+s-.07,q+s+.07,9.25,10.05,.1)});loose('#d2c8b2',PLAIN,()=>{block(f,q-.8,q+.8,9.25,10.05,.01);const [x,,z]=o.spot(f,q,.02,9.5);k.cone(x,z,.28,.1,9.4,9.75,8);k.beam(o.spot(f,q-.5,.04,9.42),o.spot(f,q+.5,.04,9.55),.16,.22);for(let i=0;i<7;i++)k.beam(o.spot(f,q-.3+i*.1,.06,9.6),o.spot(f,q-.42+i*.14,.08,9.92),.04)})}
    t.dorm(north(V-.12,a-.12,b+.12),(a+b)/2,10.95,{w:.72,h:1.45,side:.4,foot:.1,head:.2,top:'gable',crest:1.9,deep:1.4,out:.03})
    // Truncated steep roof with an iron crest.
    const q=(e,v0,v1,y)=>[[a-.12+e,v1],[b+.12-e,v1],[b+.12-e,v0],[a-.12+e,v0]].map(([u,v])=>spotAt(u,y,v)),A=q(-.25,V-.37,-1.6,11.05),C=q(1.55,V+1.6,V+2.4,15.4);k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<4;i++)o.up(A[i],A[(i+1)%4],C[(i+1)%4],C[i]);k.polygon([...A].reverse());o.up(...C)})
    loose('#444a50',IRON,()=>{const w=.5,y=15.4,u0=c-w+.22,v0=V+2;k.beam(spotAt(u0-.1,y+.1,v0),spotAt(u0+1.1,y+.1,v0),.08);k.beam(spotAt(u0-.1,y+.75,v0),spotAt(u0+1.1,y+.75,v0),.05);for(let i=0;i<=6;i++)k.beam(spotAt(u0-.1+i*.2,y,v0),spotAt(u0-.1+i*.2,y+(i%3?.75:1.15),v0),.05);k.beam(spotAt(u0+.5,y,v0),spotAt(u0+.5,y+2,v0),.05);k.beam(spotAt(u0+.5,y+1.85,v0),spotAt(u0+.95,y+1.85,v0),.03,.2)})
    const [x,z]=t.tower(-1.75,-3.75,.92,4.1,12.1,[[8,10.5,.4,.65,{cols:1,rows:1,hood:'none',rim:.14}],[8,6.4,.4,1,{cols:1,rows:2,hood:'none',rim:.14}]],{n:20,ink:BRICKS,kind:BRICK});k.using({ink:STONE,kind:PLAIN},()=>{for(const [r0,r1,y0,y1] of [[.12,.3,2,2.5],[.34,.5,2.5,2.9],[.54,.7,2.9,3.4],[.74,.92,3.4,3.8],[.98,.98,3.8,4.15],[.94,.94,6,6.25],[.94,.94,7.5,7.75],[.96,1.06,11.8,12.1]])k.cone(x,z,r0,r1,y0,y1,20)})
    o.bell(x,z,[[1.2,12.05],[.85,12.8],[.5,14],[.12,15.6]],{n:20});t.point(x,z,15.5,2)
  })
}

function wings(k,m,o,t){
  const {loose,block}=m
  k.using(story(['West wing','Westflügel'],['A lower wing under slate joins the house to the tower with the clock.','Ein niedrigerer Flügel unter Schiefer verbindet das Haus mit dem Turm mit der Uhr.']),()=>{
    const a=-14.6,b=-5.8,s=south(5.4,a,b),n=north(-3.9,a,b),op=[...t.framed(s,-10.9,.95,.85,1.9,{cols:2,rows:4,tooth:.45}),...t.framed(s,-7.1,.95,.85,1.9,{cols:2,rows:4,tooth:.45}),[s.at(s.c(-9)),.15,'rect',1.4,2.7,.3,'pane']]
    t.bars(s,s.c(-9),.15,1.4,2.7,.3,4,4);op.push(...t.framed(n,-6.7,1,.75,1.8,{cols:2,rows:4}),...t.framed(n,-11.9,1,.75,1.8,{cols:2,rows:4}),[n.at(n.c(-9.2)),.35,'rect',1.65,2.5,.3,'pane']);t.bars(n,n.c(-9.2),.35,1.65,2.5,.3,4,4);loose(STONE,PLAIN,()=>{const c=n.c(-9.2);for(const q of [-1,1])block(n,c+q*1.05-.22,c+q*1.05+.22,.3,3,.05);block(n,c-1.3,c+1.3,2.85,3.15,.1);k.solid(box(-10.4,-4.8,-8,-3.9),-.2,.3);k.solid(box(-10.7,-5.2,-7.7,-3.9),-.2,.14);block(s,0,s.long,2.85,3.1,.04)})
    k.solid(box(a,-3.9,b,5.4),-1,5,{openings:op});for(const f of [s,n])t.belt(f,[[4.75,.22,.2]]);t.teeth(n,n.long,-1,.3,4.7,{w:.6});t.end(west(a,-3.9,5.4),4.9,8.9,.4,4.7);t.along(a,-3.9,b,5.4,5,9.1,{mid:.8});for(const u of [-6.7,-11.8])hatch(t,n,u,5.5,.9)
    t.dorm(s,-8.9,5,{w:1.4,h:1.75,side:.42,foot:.25,head:.4,top:'arc',crest:.85,cross:true,deep:2.6});const g=s.c(-8.9),[x,,z]=o.spot(s,g,-.1,8.5);loose(STONE,PLAIN,()=>{for(let i=0;i<7;i++){const A=(i+.5)/7*Math.PI;k.beam(o.spot(s,g,.12,7.62),o.spot(s,g+Math.cos(A)*.95,.14,7.62+Math.sin(A)*.72),.1,.07)}k.cone(x,z,.16,.2,8.4,8.7,7);k.cone(x,z,.2,.03,8.7,9.1,7)});t.flue(-12.2,3.2,1,.7,6.5,9.9)
  })
  k.using(story(['Outbuildings beside the house','Nebengebäude am Haus'],['Low wings under brown tiles continue the garden front on both sides.','Niedrige Flügel unter braunen Ziegeln setzen die Gartenfront auf beiden Seiten fort.']),()=>{
    {const a=-27.2,b=-14.6,s=south(5.6,a,b),n=north(-4.7,a,b),op=[...t.framed(n,-17.7,1.6,.55,.75,{cols:2,rows:2,tooth:.4}),...t.framed(n,-21,1.6,.55,.75,{cols:2,rows:2,tooth:.4}),...t.framed(n,-25,1.6,.55,.75,{cols:2,rows:2,tooth:.4}),[s.at(s.c(-22)),.1,'rect',1.2,2.1,.3,'door']];k.solid(box(a,-4.7,b,5.6),-1,3.1,{openings:op});t.end(west(a,-4.7,5.6),3,6.8);t.end(east(b,-4.7,5.6),3,6.8);t.along(a,-4.7,b,5.6,3.1,6.9,T)}
    const a=7.6,b=23.8,s=south(5.9,a,b),n=north(-3.3,a,b),op=[...t.framed(n,8.5,1,.75,1.7,{cols:2,rows:4,tooth:.45}),...t.framed(n,11.6,1,.75,1.7,{cols:2,rows:4,tooth:.4}),...t.framed(n,10.55,1,.75,1.7,{cols:2,rows:4,tooth:.4}),...t.framed(n,13.8,1,.75,1.7,{cols:2,rows:4,tooth:.45}),...t.framed(n,16.7,1.3,.5,.7,{cols:1,rows:1,tooth:.4}),...t.framed(s,8.9,.95,.85,1.9,{cols:2,rows:4,tooth:.45}),...t.framed(s,12.1,.95,.85,1.9,{cols:2,rows:4,tooth:.4}),...t.win(s,10.6,.1,.95,2.7,{door:'wood',leaf:RED,hood:'none'}),[s.at(s.c(21.4)),.05,'rect',3.4,2.6,3,'dark']]
    k.solid(box(a,-3.3,b,5.9),-1,3.25,{openings:op});for(const f of [s,n])t.belt(f,[[3,.2,.12]]);t.end(east(b,-3.3,5.9),3.15,6.6);t.along(a,-3.3,b,5.9,3.25,6.8,{mid:1.35,...T});t.flue(13.6,-.2,.8,.7,5.4,8,{ink:'#a86f5c'});for(const u of [8.5,13.6])hatch(t,n,u,3.7,.9);hatch(t,s,8.8,3.9,1)
  })
}

function towers(k,m,o,t){
  const {loose,block}=m
  const one=(u,v,r,y,list,neck,tall,bands)=>{const [x,z]=t.tower(u,v,r,-1,y,list,{n:28,ink:BRICKS,kind:BRICK}),R=r+.62;loose(STONE,PLAIN,()=>{for(const [a,b] of bands)k.cone(x,z,r+.05,r+.09,a,b,28);k.cone(x,z,r+.04,r+.3,y-.35,y,28)})
    o.bell(x,z,[[R,y-.1],[R*.86,y+.45],[R*.66,y+1.7],[R*.46,y+3.3],[neck,y+tall]],{n:28});const a=y+tall;loose(LEAD,PLAIN,()=>k.cone(x,z,neck+.14,neck+.14,a-.05,a+.12,16));loose(RED,WOOD,()=>{k.cone(x,z,neck+.02,neck+.02,a+.1,a+.45,16);for(let i=0;i<8;i++){const g=i/8*6.2832,c=x+Math.sin(g)*neck*.92,d=z-Math.cos(g)*neck*.92;k.beam([c,a+.4,d],[c,a+1.7,d],.12)}});loose('#4d4a44',PLAIN,()=>{k.cone(x,z,.12,.34,a+.6,a+.75,8);k.cone(x,z,.34,.2,a+.75,a+1.15,8)})
    o.bell(x,z,[[neck+.26,a+1.65],[neck+.1,a+2.1],[neck*.75,a+2.5],[neck*.3,a+2.75],[.05,a+2.85]],{n:16});t.point(x,z,a+2.8,1.3);return [x,z]}
  k.using(story(['Tower with the clock','Turm mit der Uhr'],['The tower of red brick carries a clock in a stone dormer and a small bell under its lantern.','Der Turm aus rotem Backstein trägt eine Uhr in einer steinernen Gaube und eine kleine Glocke in der Laterne.']),()=>{
    const u=-14.2,v=4.1,r=2.1,[x,z]=one(u,v,r,8.8,[[172,.9,1.15,2.1,{round:1,hood:'none',rim:.3,cols:2,rows:4}]],.72,4,[[4.2,4.45]]),f=side(x,z,r+.05,bear(172),1.7),c=.85
    loose(STONE,PLAIN,()=>{block(f,.05,1.65,6.7,8.5,.12);block(f,-.05,1.75,6.45,6.7,.25);block(f,-.1,1.8,8.5,8.7,.3);t.slab(f,[[.2,8.7],[1.5,8.7],[1.3,9.6],[.4,9.6]],.12,-.7);t.slab(f,t.arcs(c,9.6,.9,.45,8),.12,-.7);for(const q of [.12,1.58])block(f,q-.12,q+.12,5.9,8.5,.18)})
    loose('#f3f0e6',PLAIN,()=>t.slab(f,Array.from({length:16},(_,i)=>[c+Math.cos(i/16*6.2832)*.52,7.7+Math.sin(i/16*6.2832)*.52]),.18,.05));loose('#33322f',PLAIN,()=>{k.beam(o.spot(f,c,.2,7.7),o.spot(f,c+.12,.2,8.1),.05);k.beam(o.spot(f,c,.2,7.7),o.spot(f,c+.28,.2,7.62),.05);for(let i=0;i<12;i++){const a=i/12*6.2832;k.beam(o.spot(f,c+Math.cos(a)*.4,.2,7.7+Math.sin(a)*.4),o.spot(f,c+Math.cos(a)*.48,.2,7.7+Math.sin(a)*.48),.04)}})
  })
  k.using(story(['East tower','Ostturm'],['Its door has a small gable of the Renaissance. Above it a tall window of stone rises into the roof.','Seine Tür hat einen kleinen Giebel der Renaissance. Darüber ragt ein hohes Fenster aus Stein bis ins Dach.']),()=>{
    const u=17.2,v=4.4,r=2.45,[x,z]=one(u,v,r,9.7,[[186,.15,1.15,2.35,{round:1,door:1,hood:'none',rim:.25,cols:2}],[186,5.6,.9,2.2,{hood:'none',rim:.3,cols:2,rows:4}]],.85,4.8,[[4.2,4.45]]),f=side(x,z,r+.02,bear(186),1.9),c=.95
    loose(RED,WOOD,()=>t.slab(side(x,z,r,bear(186),1.9),[[c-.55,.2],[c+.55,.2],...t.arcs(c,1.95,1.1,.55,8)],-.12,-.2));loose(STONE,PLAIN,()=>{for(const q of [-.86,.86])block(f,c+q-.13,c+q+.13,.1,2.75,.14);block(f,c-1.05,c+1.05,2.7,2.9,.24);t.slab(f,[[c-.95,2.9],[c+.95,2.9],[c,3.9]],.14,-.1);const [a,b]=f.at(c,0);k.cone(a,b,.12,.03,3.85,4.2,6)
      block(f,c-.85,c+.85,5.2,5.4,.26);block(f,c-.85,c+.85,8.15,9.6,.1);for(const q of [-.72,.72])block(f,c+q-.13,c+q+.13,5.4,9.6,.16);block(f,c-1,c+1,9.6,9.8,.3);t.slab(f,[[c-.8,9.8],[c+.8,9.8],[c+.5,10.7],[c-.5,10.7]],.14,-.9);t.slab(f,t.arcs(c,10.7,1,.5,8),.14,-.9)});loose('#4a4c4e',PLAIN,()=>block(f,c-.18,c+.18,8.6,9,.13))
  })
}

function ranges(k,m,o,t){
  const {loose,block}=m,N=10.7,S=55.2,E=2.75
  k.using(story(['East range','Osttrakt'],['The long range beside the court has red doors and windows and dormers of wood.','Der lange Trakt am Hof hat rote Türen und Fenster und Gauben aus Holz.']),()=>{
    const a=15.5,b=24.6,w=west(a,N,S),e=east(b,N,S),n=north(N,a,b),s=south(S,a,b),op=[],q=[];for(const [v,d] of [[13.6,0],[16.4,1],[19,0],[23.5,1],[26.6,0],[30.2,0],[37.4,0],[42,0]])op.push(...d?t.win(w,v,.1,1.1,2.1,{door:'wood',leaf:RED,hood:'none',ink:RED,rim:.12}):t.win(w,v,.95,.9,1.15,{hood:'none',ink:v>35?BRICKS:RED,rim:.14,cols:2}));op.push(...t.win(w,34,.1,1.5,2.3,{door:'wood',leaf:RED,hood:'none',ink:RED}),[w.at(w.c(48.4)),.05,'rect',3,2.5,1.2,'dark'])
    for(const v of [13,16,21,25,29,38,44,50])q.push(...t.win(e,v,1,.9,1.1,{hood:'none',cols:2}));q.push(...t.win(e,33.4,.1,1.8,2.3,{door:'wood',leaf:RED,hood:'none',ink:RED}))
    k.using({ink:'#e0d4bd'},()=>{k.solid(box(a,N,b,S),-1.2,E,{openings:[...op,...q]});t.end(n,E-.1,6.4);t.end(s,E-.1,6.4)});t.across(a,N,b,S,E,6.5,{mid:20.1,...T});for(const v of [18.3,27.4])hatch(t,w,v,3.1,.8,{w:1,h:1.05});for(const v of [18.3,39.6,47.6])hatch(t,e,v,3.1,.8,{w:1,h:1.05});for(const [f,v] of [[w,34],[e,33.4]])t.dorm(f,v,2.55,{w:1.3,h:1.3,side:.35,foot:.35,head:.15,out:-.1,deep:2.4,crest:1.1,ink:RED,kind:WOOD})
    t.flue(21,24,.9,.8,5.6,7.7);t.flue(20.4,31.6,.9,.8,5.8,7.7);loose('#55743c',LEAVES,()=>{for(const [v,y,d] of [[31.6,2.3,1.5],[32.6,2.6,1.3],[35.4,2.5,1.4],[36.6,2.2,1.6],[32.1,1.2,.7],[35.9,1.2,.7]]){const u=w.c(v);block(w,u-d/2,u+d/2,y-.5,y+.45,.3)}})
  })
  k.using(story(['West range','Westtrakt'],['The range opposite is plainer and has only few windows to the court.','Der Trakt gegenüber ist schlichter und hat nur wenige Fenster zum Hof.']),()=>{
    const a=-21,b=-11.3,e=east(b,N,S),w=west(a,N,S),n=north(N,a,b),s=south(S,a,b),op=[];for(const v of [14,20,26.5,38,44,50])op.push(...t.win(e,v,1.1,.85,1,{hood:'none',cols:2,ink:STONE}));op.push([e.at(e.c(32.8)),.1,'rect',1.4,2.2,.3,'door']);for(const v of [22,40])op.push([w.at(w.c(v)),.1,'rect',2.6,2.5,.4,'door']);op.push([w.at(w.c(31)),1,'rect',.8,1,.25,'pane'])
    k.using({ink:'#e0d4bd'},()=>{k.solid(box(a,N,b,S),-1.2,E,{openings:op});t.end(n,E-.1,6.3);t.end(s,E-.1,6.3)});t.across(a,N,b,S,E,6.5,{mid:-16.3,...T});hatch(t,e,33.2,3.1,.8,{w:.9,h:1});for(const v of [16.5,33])hatch(t,w,v,3.1,.8,{w:1.2,h:1.1})
  })
}

function court(k,m,o,t){
  const {loose}=m
  k.using(story(['Court','Hof'],['Three buildings form a U around the court. A low wall closes it to the south, where the avenue begins.','Drei Bauten umgeben den Hof in Form eines U. Eine niedrige Mauer schließt ihn im Süden ab, wo die Allee beginnt.']),()=>{
    k.using({ink:'#c9bda4',kind:RUBBLE},()=>{for(const [a,b] of [[-11.3,-2.4],[4.2,15.5]])k.solid(box(a,53.2,b,53.7),-1,1)});loose(STONE,PLAIN,()=>{for(const [a,b] of [[-11.3,-2.4],[4.2,15.5]])k.solid(box(a,53.1,b,53.8),.98,1.12);for(const u of [-2.4,4.2]){k.solid(box(u-.35,53.1,u+.35,53.8),-1,1.5);const [x,z]=P(u,53.45);k.cone(x,z,.3,.34,1.5,1.85,8);k.cone(x,z,.34,.05,1.85,2.2,8)}});loose('#4b6a35',LEAVES,()=>{k.solid(box(-10.8,52,-3,52.8),0,.9);k.solid(box(5,52,14.8,52.8),0,.9);k.solid(box(14.2,11.5,15,15.4),0,.7);k.solid(box(14.2,20,15,23),0,.7);k.solid(box(14.2,24.6,15,33),0,.7);k.solid(box(14.2,35,15,46.5),0,.7);k.solid(box(-10.6,11,-9.6,32),0,.6);k.solid(box(-10.6,34,-9.6,44),0,.6)})
    const oval=ring([[-1.6,22.8],[4.2,22.8],[5.8,25],[5.8,40],[4,42.2],[-1.4,42.2],[-3.3,40],[-3.3,25]]);loose('#83965a',CLOTH,()=>k.lid(oval,.1));loose('#8b86a0',LEAVES,()=>{for(let i=0;i<6;i++){const [x,z]=P(1.2+(i%2)*.7,27.5+i*2);k.cone(x,z,.8,.95,.05,.45,9);k.cone(x,z,.95,.3,.45,.95,9)}});loose('#83965a',CLOTH,()=>k.lid(ring([[-14,8.4],[-7.5,8.4],[-6.4,10],[-6.4,17],[-8,19.4],[-11,19.4]]),.09));loose('#58763f',LEAVES,()=>{for(const [u,v,r] of [[-9.4,13.6,1.7],[-9.2,17.6,1.2],[-12,8.9,.8],[-10.6,8.6,.7],[-4.4,7.5,.7],[-3.2,7.6,.7],[-2.1,7.5,.6]]){const [x,z]=P(u,v);k.cone(x,z,r*.7,r,.05,r*.7,10);k.cone(x,z,r,r*.3,r*.7,r*1.5,10)}})
    loose('#3f5a45',WOOD,()=>{for(const [u,v] of [[3.4,8],[5.6,8.2],[9.4,8],[-5.8,8.4],[-7.6,9]])k.solid(box(u-.42,v-.42,u+.42,v+.42),0,.8)});loose('#527039',LEAVES,()=>{for(const [u,v] of [[3.4,8],[5.6,8.2],[9.4,8],[-5.8,8.4],[-7.6,9]]){const [x,z]=P(u,v);k.cone(x,z,.4,.5,.8,1.3,8);k.cone(x,z,.5,.15,1.3,1.8,8)}})
    loose('#64803f',CLOTH,()=>k.lid(box(-24,-14,24,-13.4),.12));loose('#527039',LEAVES,()=>{for(const u of [-17,-9,-1.5,6,13.5]){const [x,z]=P(u,-13.2);k.cone(x,z,.05,.05,0,1.2,5);k.cone(x,z,.35,.4,1.1,1.5,7);k.cone(x,z,.4,.1,1.5,1.9,7)}k.solid(box(8.4,-4.6,21,-3.9),0,1);k.solid(box(-26,-6,-16.2,-5.2),0,.9)})
  })
}

export const castle=surveyed({
  id:'troussay',name:['Château de Troussay','Schloss Troussay'],place:['Cheverny, France','Cheverny, Frankreich'],spot:[1.4245,47.4914],zero:94.4,survey:200,office:'fr',park:150,reach:230,woods:[60,0.25],themes:[['5',['Renaissance','Renaissance']],['9',['19th century','19. Jahrhundert']]],
  clear:(x,z)=>Math.hypot(x,z)>190||clearOf(BARE)(x,z)||clearOf([ring([[-27,-52],[22,-52],[24,-4],[-27,-4]]),ring([[-6,50],[9,50],[9,130],[-6,130]])])(x,z),
  look:{loose:true,wall:['#ddd0b8',6],trim:'#e6dec9',roof:[TILE,TILES],windows:{wide:0.95,high:1.3,every:4,story:2.9},parts:[]},
  more,
  about:['The ground, the trees and the outlines and heights of the house, the wings and the two long ranges come from the laser survey of the French mapping agency. The laser missed the slate roofs of the two round towers and of the stair pavilion; their heights are taken from photographs. The fronts to the court and to the garden are drawn by hand after photographs, to about half a metre. Estimated are the outer sides of the two long ranges, the gable ends and most windows of the west range. The inside is not shown.','Gelände, Bäume sowie Umrisse und Höhen von Haus, Flügeln und den beiden langen Trakten stammen aus der Laservermessung des französischen Kartenamts. Die Schieferdächer der beiden Rundtürme und des Treppenpavillons hat der Laser verfehlt; ihre Höhen sind aus Fotografien genommen. Die Fronten zum Hof und zum Garten sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Geschätzt sind die Außenseiten der beiden langen Trakte, die Giebelseiten und die meisten Fenster des Westtrakts. Das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The manor with its two towers, wings and court.','Der Herrensitz mit seinen zwei Türmen, Flügeln und dem Hof.']]],
  mini:{view:[spotAt(1,3,14),bear(176),26,118],foot:-3},home:[spotAt(1,4.5,8),bear(184),20,48],cover:[spotAt(1,6,4),bear(176),6,42],
  sights:[[['House from the court','Haus vom Hof'],spotAt(1,5.5,6),bear(180),4,30],[['Garden front','Gartenfront'],spotAt(1,5.5,-3),bear(352),6,40],[['Stair pavilion','Treppenpavillon'],spotAt(.5,8.5,-4),bear(335),3,22],[['Tower with the clock','Turm mit der Uhr'],spotAt(-12.5,6.5,4),bear(150),8,21],[['East tower','Ostturm'],spotAt(17,7,4),bear(190),4,24],[['From above','Von oben'],spotAt(1,0,20),bear(200),58,95]],
  story:[['Troussay probably began in the 15th century as a small manor of the Sologne. In 1545 it belonged to Robert Bugy, an alderman of Blois, whose descendants enlarged and adorned it.','Troussay entstand wohl im 15. Jahrhundert als kleiner Herrensitz der Sologne. 1545 gehörte es Robert Bugy, einem Schöffen von Blois, dessen Nachkommen es vergrößerten und schmückten.'],
    ['Louis de la Saussaye, a historian of the Loire castles, inherited it in 1828. With the architect Jules de La Morandière he restored it and built in windows, doors and carvings from ruined houses of the region.','Louis de la Saussaye, ein Historiker der Loireschlösser, erbte es 1828. Mit dem Architekten Jules de La Morandière stellte er es wieder her und baute Fenster, Türen und Bildhauerarbeiten aus verfallenen Häusern der Gegend ein.'],
    ['Since 1900 it has belonged to one family, who still live there. House, outbuildings and park have been protected since 2000.','Seit 1900 gehört es einer Familie, die noch heute dort lebt. Haus, Nebengebäude und Park stehen seit 2000 unter Denkmalschutz.']],
  sources:[['French ministry of culture: Château de Troussay (POP, PA41000021)','https://pop.culture.gouv.fr/notice/merimee/PA41000021'],['Château de Troussay: history','https://chateaudetroussay.com/?p=1331']]
})
