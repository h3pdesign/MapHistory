import {surveyed} from './survey.js'
import {drum,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,IRON,LEAVES,PAVING,PLAIN,RUBBLE,SLATE,TILES,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs from the gate over the court to the east wing
// (east-north-east), v from the north wing to the orangery. The zero lies 87.7 m above the sea, in the court.
const D=turned(-5,-3,64),{P,F,box,ring,bear}=D
const WALL='#d9cfb8',STONE='#e6dec9',SHADE='#cfc4ab',OLD='#bdb39d',PANE='#eef0ee',SLATES='#565b64',LEAD='#777f88',BRICKS='#b07a66',GREEN='#2f7a5a',COBBLE='#b9ae9a'
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-48,-16],[10,-46],[40,2],[32,14],[-8,38],[-24,34]]]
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

function more(k){k.using({ink:WALL,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o),all=[k,m,o,t]
  towers(...all);northWing(...all);eastWing(...all);southWing(...all);gate(...all);court(...all)
})}

function towers(k,m,o,t){
  const {loose}=m,sash={cross:true,hood:'flat'}
  k.using(story(['Bell tower','Glockenturm'],['The largest tower wears a roof like a bell, with a small lantern on top. The ring of brackets below it is only decoration.','Der größte Turm trägt ein Dach wie eine Glocke mit einer kleinen Laterne. Der Kranz aus Konsolen darunter ist nur Schmuck.']),()=>{
    const [x,z]=t.tower(-24.3,-24.8,5.75,-4.5,11.9,[[222,3.3,1.6,2.4,sash],[222,7.4,1.6,2.4,sash],[296,3.3,1.3,2.4,sash],[296,7.4,1.3,2.4,sash],[20,3.3,1.3,2.4,sash],[20,7.4,1.3,2.4,sash],[203,-1.1,1.1,.22,{slit:1}]],{n:40})
    k.using({ink:OLD},()=>k.cone(x,z,6.05,5.8,-4.5,-1.7,40));const R=round(x,z,5.75,40);k.using({ink:STONE},()=>k.corbels(R,10.75,{out:.7,high:.75,wide:.3,every:.86}))
    loose(STONE,PLAIN,()=>{k.cone(x,z,5.8,5.95,10.4,10.62,40);k.cone(x,z,6.45,6.6,11.45,11.75,40)})
    const top=[];for(const b of [180,222,270,318,0])top.push([b,12.55,b===222?1.2:.6,.5,{slit:1}]);t.tower(-24.3,-24.8,6.35,11.7,13.5,top,{n:40})
    o.bell(x,z,[[6.95,13.4],[6.3,13.95],[5.7,15],[5.25,16.3],[5.02,17.6],[4.97,18.8],[4.9,20.1],[4.65,21.3],[4.15,22.3],[3.45,23.2],[2.55,23.95],[1.7,24.45],[1.1,24.7]],{n:40});o.bell(x,z,[[1.15,24.6],[1,25.2],[.98,26.2]],{n:20});loose(LEAD,PLAIN,()=>{for(const y of [25.2,26.05])k.cone(x,z,1.12,1.12,y,y+.14,20)});o.bell(x,z,[[1.35,26.2],[.95,26.9],[.6,27.7],[.12,28.6]],{n:20});t.point(x,z,28.5,2.3)
    t.flue(-26.8,-26.4,1.1,1.1,20.5,27);stub(k,t,-18.4,-24.4,1.5,-2,17.6,[[90,9,.35,.6,{slit:1}],[120,14,.35,.6,{slit:1}]])
  })
  k.using(story(['Three round towers','Drei Rundtürme'],['The other corners have round towers under plain cones of slate. Each has a slim stair turret beside it where it joins the wings.','An den übrigen Ecken stehen Rundtürme unter schlichten Schieferkegeln. Neben ihnen sitzt jeweils ein schmales Treppentürmchen an den Flügeln.']),()=>{
    const cone=(u,v,list)=>{const [x,z]=t.tower(u,v,5.7,-4.5,13.1,list,{n:40});loose(STONE,PLAIN,()=>k.cone(x,z,5.75,5.95,12.8,13.12,40));k.using({ink:OLD},()=>k.cone(x,z,5.86,5.76,-4.5,-1.2,40));o.bell(x,z,[[6.25,13],[5.4,14.05],[4,16.35],[2,19.9],[.12,23.1]],{n:40});t.point(x,z,23,1.8)}
    const w=1.5,s=1.05
    cone(-20.5,26,[[306,4.5,w,2.7,sash],[306,9.2,w,2.7,sash],[226,4.5,s,2.7,sash],[226,9.2,s,2.7,sash],[284,-.7,1.35,1.35,{ring:1}],[226,-.7,1.35,1.35,{ring:1}],[172,-.7,1.35,1.35,{ring:1}]]);t.flue(-20.6,29.6,1.5,.75,15,20.6,{foot:19.4,footInk:OLD});stub(k,t,-13.7,25,1,-2.5,16.2,[[170,7.8,.4,.7,{slit:1}],[170,3,.4,.7,{slit:1}]])
    cone(30.6,22.9,[[206,4.5,w,2.7,sash],[206,9.2,w,2.7,sash],[120,4.5,s,2.7,sash],[120,9.2,s,2.7,sash]]);t.flue(31.6,19.9,1.1,1.1,15,21.9)
    cone(29.5,-24.7,[[155,4.5,s,2.7,sash],[155,9.2,s,2.7,sash],[45,4.5,w,2.7,sash],[45,9.2,w,2.7,sash]]);t.flue(28,-27.6,1.1,1.5,15,22.3,{foot:21,footInk:OLD});stub(k,t,25.1,-20.6,1.05,10,17,[[215,15.6,.4,.6,{slit:1}]])
  })
}
/** A stair turret under a small dome of stone. */
function stub(k,t,u,v,r,y0,y1,list){const [x,z]=t.tower(u,v,r,y0,y1,list,{n:18});k.using({ink:STONE,kind:PLAIN},()=>{k.cone(x,z,r+.14,r+.14,y1,y1+.22,18);for(let i=0;i<4;i++){const a=i/4*1.5708,b=(i+1)/4*1.5708;k.cone(x,z,r*Math.cos(a),r*Math.cos(b)+.02,y1+.2+r*1.15*Math.sin(a),y1+.2+r*1.15*Math.sin(b),18)}})}

function northWing(k,m,o,t){
  const {loose,block}=m,E=8,N=-24.4,S=-14.7
  k.using(story(['North wing','Nordflügel'],['Two calm floors with tall windows look over the court, with stone dormers above every second window.','Zwei ruhige Geschosse mit hohen Fenstern blicken in den Hof, über jedem zweiten Fenster steht eine Steingaube.']),()=>{
    const s=south(S,-4.8,22.2),n=north(N,-4.8,24),op=[]
    for(const u of [-1.7,1.4,4.5,7.6,10.7])op.push(...t.win(s,u,.95,1.25,2.35),...t.win(s,u,4.75,1.25,2.45,{hood:'none'}));op.push(...t.win(s,14,.95,1.1,2.35,{blind:1}),...t.win(s,14,4.75,1.1,2.45,{blind:1,hood:'none'}),...t.win(s,17.4,.25,1.3,3,{door:1}),...t.win(s,17.4,4.75,1.25,2.45,{hood:'none'}),...t.win(s,20.3,.3,1,2.4,{blind:1,round:1,hood:'none'}),...t.win(s,20.3,4.75,1,2.45,{blind:1,hood:'none'}))
    for(const u of [-1.7,4.5,10.7,17.4]){t.dorm(s,u,8,{w:1.35,h:1.55,side:.42,foot:.5,crest:.75});t.dorm(n,u,8,{w:1.35,h:1.55,side:.42,foot:.5,crest:.75})}
    for(const u of [-1.7,4.5,10.7,17.4])op.push(...t.win(n,u,.95,1.25,2.35),...t.win(n,u,4.75,1.25,2.45,{hood:'none'}))
    k.solid(box(-4.8,N,24.5,S),-3,E,{openings:op});for(const f of [s,n])t.belt(f,[[4.35,.2,.1],[E-.32,.32,.24]]);t.belt(s,[[.1,.4,.08]]);t.along(-6,N,27,S,E,14.7,{mid:-19.6});for(const [u,y] of [[2.6,16.2],[14.8,16.2]])t.flue(u,-19.6,.9,1.1,13.4,y)
  })
  k.using(story(['Entrance pavilion of the wing','Pavillon am Nordflügel'],['A narrow pavilion with a steep roof links the main wing with the lower gallery towards the bell tower.','Ein schmaler Pavillon mit steilem Dach verbindet den Hauptflügel mit der niedrigeren Galerie zum Glockenturm.']),()=>{
    const a=-10,b=-4.7,s=south(S+.12,a,b),w=west(a,-19,S+.12),n=north(N,a,b),c=s.long/2,op=[...t.win(s,-7.35,.15,1.4,2.9,{round:1,door:1,hood:'none',shut:'#cfd6da'}),...t.win(s,-7.35,5.2,1.55,2.5,{round:1,hood:'none'}),...t.win(n,-7.35,4.75,1.2,2.4),...t.win(n,-7.35,.95,1.2,2.3)]
    k.solid(box(a,N,b,S+.12),-3,E+.1,{openings:op});loose(STONE,PLAIN,()=>{m.arch(s,c,.1,2.6,2,.26,.12,14);t.slab(s,[[c-1.35,7.95],[c+1.35,7.95],[c,8.75]],.24,-.3);for(const u of [.3,s.long-.3])for(const [y0,y1] of [[.1,3.9],[4.7,7.6]]){block(s,u-.2,u+.2,y0,y1,.16);block(s,u-.28,u+.28,y1-.3,y1,.24)}});for(const f of [s,w,n])t.belt(f,[[4,.18,.18],[4.45,.2,.24],[E-.3,.34,.28]])
    t.across(a,N,b+.9,S+.1,E+.1,14.6,{e0:3.4,e1:3,mid:-7});const [x,z]=P(-7,-17.6);t.point(x,z,14.6,1);t.flue(-4,-19.2,1.1,1.5,9,17.2,{foot:15.9,footInk:OLD})
  })
  k.using(story(['Gallery','Galerie'],['Open arches carry the low wing between the pavilion and the bell tower.','Offene Bögen tragen den niedrigen Flügel zwischen Pavillon und Glockenturm.']),()=>{
    const S2=-18.9,a=-20.6,b=-9.9,Y=7.5,s=south(S2,a,b),n=north(-24,a,b),op=[...t.win(s,-18.6,5.05,.95,1.8,{hood:'none'}),...t.win(s,-15.1,5.05,1.3,1.8,{hood:'none'}),...t.win(s,-11.7,5.05,.85,1.7,{hood:'none'}),...t.win(s,-11.8,1.2,.9,1.7,{round:1,hood:'none'}),...t.win(n,-15,4.9,1.1,1.8),...t.win(n,-12,1,1.1,1.8)]
    for(const [u,w,h] of [[-18.6,1.9,2.9],[-15,2.9,3.5]]){op.push([s.at(s.c(u)),.05,'round',w,h,2.8,'dark']);loose(STONE,PLAIN,()=>m.arch(s,s.c(u),.05,.05+h-w/2,w/2,.24,.1,12))}
    k.solid(box(a,-24,b,S2),-3,Y,{openings:op});loose(STONE,PLAIN,()=>{for(const u of [-16.8,-13.1,-10.4])block(s,s.c(u)-.16,s.c(u)+.16,.05,7.2,.12)});for(const f of [s,n])t.belt(f,[[4.05,.2,.18],[4.55,.16,.12],[Y-.3,.32,.24]]);t.along(-20,-24,-8.6,S2,Y,11.6,{mid:-21.2});t.dorm(s,-15.1,Y,{w:1.4,h:1.6,side:.5,foot:.35,crest:.8,vase:1});t.flue(-16,-21.3,.8,.9,11,12.6)
  })
}

function eastWing(k,m,o,t){
  const {loose,block}=m,E=8,W0=21.9,W1=22.5,A=30.2,B=31.1,N=-22,S=20,E0=[A,N],E1=[B,S]
  k.using(story(['East wing','Ostflügel'],['The wing opposite the gate has a clock in one of its dormers and a small gabled door below it.','Der Flügel gegenüber dem Tor hat eine Uhr in einer seiner Gauben und darunter eine kleine Tür mit Giebel.']),()=>{
    const w=Object.assign(F(W0,N,W1,S),{c:v=>v-N}),e=Object.assign(F(B,S,A,N),{c:v=>S-v}),s=south(S,W1,B),op=[]
    for(const v of [-13,-9.4,-4.7,-.85,3,8,12.4,17])op.push(...t.win(w,v,4.75,1.4,2.45,{hood:'none'}));for(const v of [-9.4,-4.7,3,8])op.push(...t.win(w,v,.85,1.4,2.3));op.push(...t.win(w,-.85,.15,1.6,3,{round:1,door:1,hood:'ped'}),...t.win(w,-13,.15,1.15,2.8,{round:1,door:1,hood:'none'}),...t.win(w,12.4,.15,1.15,2.8,{round:1,door:1,hood:'none'}))
    for(const v of [-13,-8,-3,2,7,12])op.push(...t.win(e,v,4.75,1.2,2.2),...t.win(e,v,.9,1.2,2.1));op.push(...t.win(s,2.4,4.75,1.1,2.2))
    k.solid([[W0,N],E0,E1,[W1,S]].map(q=>P(...q)),-4,E,{openings:op});for(const f of [w,e,s])t.belt(f,[[4.2,.22,.12],[E-.32,.32,.24]]);t.belt(w,[[.05,.4,.07]])
    for(const v of [-9.4,-.85,8,17])t.dorm(w,v,8,{w:1.4,h:v===-.85?1.3:1.5,side:.5,foot:.5,crest:v===-.85?.7:.55,top:v===-.85?'arc':'ped',head:v===-.85?.75:.35})
    {const u=w.c(-.85),[x,,z]=o.spot(w,u,.12,10.75);loose('#f2efe6',PLAIN,()=>t.slab(w,Array.from({length:14},(_,i)=>[u+Math.cos(i/14*6.2832)*.36,10.68+Math.sin(i/14*6.2832)*.36]),.16,.02));loose('#4a4a48',PLAIN,()=>{k.beam(o.spot(w,u,.18,10.68),o.spot(w,u,.18,10.95),.04);k.beam(o.spot(w,u,.18,10.68),o.spot(w,u+.18,.18,10.6),.04)})}
    o.hip([P(...E0),P(...E1),P(W1,S),P(W0,N)],P(26.1,-21.5),P(26.8,17),E,14.9,{over:.28,gables:[1,0]});t.flue(24.5,-11.5,.9,1,12,15.9);t.flue(25.8,9,1,1.3,13,16.2,{foot:15.2,footInk:OLD})
  })
}

function southWing(k,m,o,t){
  const {loose,block}=m
  k.using(story(['South pavilion','Südpavillon'],['A low house and a pavilion with a steep roof stand beside the tower at the gate. The outer wall still shows the arch of an old opening.','Ein niedriges Haus und ein Pavillon mit steilem Dach stehen neben dem Turm am Tor. Die Außenwand zeigt noch den Bogen einer alten Öffnung.']),()=>{
    const E=8,n=north(17.1,-20,-8.2),q=north(14.7,-8.4,0),s=south(23.6,-20,0),e=east(0,14.7,23.6),w=west(-8.4,14.7,17.1),op=[]
    for(const u of [-15,-11])op.push(...t.win(n,u,.95,1.2,2.2),...t.win(n,u,4.75,1.2,2.2,{hood:'none'}));op.push(...t.win(q,-4.2,.15,1.4,2.9,{round:1,door:1,hood:'none',shut:'#cfd6da'}),...t.win(q,-4.2,5.1,1.5,2.4,{round:1,hood:'none'}))
    for(const u of [-9.2,-4.5])op.push(...t.win(s,u,6,.85,1.25,{cross:1,hood:'none'}));op.push([s.at(s.c(-4.5)),3.4,'rect',.5,.6,.4,'dark'])
    k.solid(box(-20,17.1,-8,23.6),-4.5,E,{openings:[...op.filter((_,i)=>i<4)]});k.solid(box(-8.4,14.7,0,23.6),-4.5,E+.1,{openings:op.slice(4)});loose(STONE,PLAIN,()=>{for(let i=0;i<8;i++){const p=j=>o.spot(s,s.c(-11)+Math.cos(j/8*Math.PI)*1.3,.03,1.2+Math.sin(j/8*Math.PI)*.7);k.beam(p(i),p(i+1),.12,.2)}})
    for(const f of [n,q,s,e])t.belt(f,[[E-.3,.34,.26]]);for(const f of [n,q])t.belt(f,[[4.1,.2,.16]]);t.dorm(n,-13.2,E,{w:1.3,h:1.6,side:.45,foot:.35,vase:1});for(const u of [-9.2,-4.5])t.dorm(s,u,E,{w:1.1,h:1.45,side:.4,foot:.4})
    t.along(-20,17.1,-5,23.6,E,13.1,{mid:20.9});t.across(-8.4,14.6,0,23.6,E+.1,14.7,{e0:3.5,e1:3.2,mid:-4});t.flue(-2.2,18.2,1.4,1.4,9.5,18.2,{foot:16.6,footInk:OLD});t.flue(-12.2,20.9,.8,.8,12,14.2)
  })
  k.using(story(['Orangery','Orangerie'],['A later gallery with wide glazed arches and niches closes the court to the south. Its roof is a terrace behind balustrades.','Eine spätere Galerie mit weiten verglasten Bögen und Nischen schließt den Hof nach Süden. Ihr Dach ist eine Terrasse hinter Balustraden.']),()=>{
    const Y=4.3,n=north(13.8,0,22.6),s=south(23,0,23),op=[]
    for(const u of [2.6,7,11.4,15.8,20.2])op.push(...t.win(n,u,.15,2.1,3.2,{round:1,door:1,hood:'none',rim:.22,cols:4,rows:4}));for(const u of [4.8,9.2,13.6,18]){op.push([n.at(n.c(u)),1.1,'round',.95,2.2,.4,'wall']);loose(STONE,PLAIN,()=>block(n,n.c(u)-.6,n.c(u)+.6,.9,1.08,.12))}
    for(const u of [6.5,11,15.5,20])op.push(...t.win(s,u,.4,1.6,2.5,{round:1,hood:'none'}))
    k.solid(box(-.1,13.8,23.5,23),-4,Y,{openings:op,top:['#9b978c',CLOTH]});for(const f of [n,s]){t.belt(f,[[Y-.4,.16,.12],[Y-.08,.2,.26]]);m.balustrade(f,0,f.long-.4,Y+.1,{h:.85,every:4.4,step:.42,out:-.2,ink:STONE})}
    k.using({ink:OLD,kind:RUBBLE},()=>{k.solid(box(3.6,22.9,5.4,25),-3,2.2);k.solid(box(20.6,22.9,23,24.6),-3,1.6)})
  })
}

function gate(k,m,o,t){
  const {loose,block}=m
  k.using(story(['Gate','Tor'],['Two towers guarded the way in; only their lower parts still stand. Between them a stone bridge leads over the dry moat to the green door.','Zwei Türme schützten den Eingang; nur ihre unteren Teile stehen noch. Zwischen ihnen führt eine Steinbrücke über den trockenen Graben zum grünen Tor.']),()=>{
    k.using({ink:OLD,kind:RUBBLE},()=>{k.solid(box(-21.8,-19.6,-20.9,-10),-4,2.6);k.solid(box(-21.4,11.5,-20.2,21),-4,3.9);loose(OLD,PLAIN,()=>k.solid(box(-21.9,-19.6,-20.8,-10),2.55,2.8))})
    for(const [u,v,y] of [[-22.6,-6.7,4.8],[-21.8,7.9,4.9]]){const [x,z]=P(u,v),list=[[256,1.2,1,.35,{slit:1}],[214,-.6,1,.35,{slit:1}],[305,.4,1,.35,{slit:1}],[240,3.7,.9,.45,{slit:1}],[288,3.7,.9,.45,{slit:1}]];t.tower(u,v,4.9,-4.5,y,list,{n:40,ink:'#cfc5ae',kind:RUBBLE});k.using({ink:OLD,kind:PLAIN},()=>{k.cone(x,z,5.08,5.08,3.2,3.45,40);k.cone(x,z,5,5.15,y-.12,y+.12,40)});loose('#8f948c',CLOTH,()=>k.lid(round(x,z,4.9,36),y+.16))
      loose(OLD,RUBBLE,()=>{for(const b of [238,262,281,310]){const f=side(x,z,4.86,bear(b),1);for(let i=0;i<3;i++)block(f,.1+i*.22,.55+i*.2,-1.6+i*1.25,-1.1+i*1.25,.12)}})}
    const w=west(-22,-2.6,3.6);k.using({ink:'#dccba4'},()=>k.solid(box(-22,-2.6,-21,3.6),-3,3.75,{openings:[[w.at(w.c(-.35)),.25,'round',2.3,2.75,.45,'door'],[w.at(w.c(2)),.25,'round',.85,1.8,.4,'door']]}))
    loose(GREEN,WOOD,()=>{const c=w.c(-.35),d=w.c(2);t.slab(w,[[c-1.12,.27],[c+1.12,.27],...t.arcs(c,1.85,2.24,1.12,12)],-.3,-.4);t.slab(w,[[d-.4,.27],[d+.4,.27],...t.arcs(d,1.62,.8,.4,8)],-.28,-.36)});loose('#205a42',WOOD,()=>block(w,w.c(-.35)-.03,w.c(-.35)+.03,.3,2.9,-.26,-.34))
    loose(STONE,PLAIN,()=>{for(const u of [.35,3.7,w.long-.35])block(w,u-.2,u+.2,.2,3,.1);m.arch(w,w.c(-.35),.25,1.85,1.16,.2,.06,12)});t.belt(w,[[3,.2,.14],[3.55,.24,.26]]);m.balustrade(w,0,w.long,3.8,{h:.5,every:3.1,step:.45,out:-.4,ink:OLD})
  })
  k.using(story(['Bridge','Brücke'],['The access bridge over the moat is protected together with the castle.','Die Zugangsbrücke über den Graben steht zusammen mit dem Schloss unter Denkmalschutz.']),()=>{
    const V0=-1.3,V1=3.7,f=south(V1,-40.5,-22),L=f.long,pts=[[-L/2,-4.4]];for(const [u,w] of [[-31.5,4],[-26,2.6]]){const c=f.c(u)-L/2;pts.push([c-w/2,-4.4],[c-w/2,-2],...t.arcs(c,-2,w,w*.42,8).reverse().slice(1),[c+w/2,-4.4])}pts.push([L/2,-4.4],[L/2,.25],[-L/2,.62])
    k.using({ink:OLD,kind:RUBBLE},()=>{k.plate(f.frame(L/2,-(V1-V0)/2),pts,[],V1-V0);for(const v of [V0,V1-.4]){const g=south(v+.4,-40.5,-27);t.slab(g,[[0,.4],[g.long,.2],[g.long,.95],[0,1.2]],0,-.4)}});loose(COBBLE,PAVING,()=>{const q=spotAt;o.up(q(-40.6,.66,V0+.4),q(-22,.29,V0+.4),q(-22,.29,V1-.4),q(-40.6,.66,V1-.4))})
  })
}

function court(k,m,o,t){
  const {loose}=m
  k.using(story(['Court with basin','Hof mit Becken'],['A long basin framed by box hedges lies in the middle of the cobbled court.','In der Mitte des gepflasterten Hofs liegt ein langes Becken, eingefasst von Buchshecken.']),()=>{
    loose(COBBLE,PAVING,()=>k.lid(box(-21,-19,22.4,14.8),.12));const oval=(a,b,c=3)=>ring([[3-a+c,-b],[3+a-c,-b],[3+a,-b+c],[3+a,b-c],[3+a-c,b],[3-a+c,b],[3-a,b-c],[3-a,-b+c]].map(([u,v])=>[u,v-.7]))
    loose('#6f8a4a',CLOTH,()=>k.lid(oval(12,6.6,4),.16));k.using({ink:'#4c6a36',kind:LEAVES,loose:true},()=>{k.solid(oval(11.6,6.2,4),.1,.55,{holes:[oval(10.8,5.4,3.7)],under:false})})
    k.using({ink:STONE,kind:PLAIN},()=>k.solid(oval(9.3,3.4,2.2),-.1,.5,{holes:[oval(8.8,2.9,2)]}));k.water(oval(8.85,2.95,2),.34)
    loose('#46662f',LEAVES,()=>{for(const [u,v,r] of [[13.2,1.4,1.1],[12.9,-3.2,.8],[-6.4,-3.4,.7]]){const [x,z]=P(u,v);k.cone(x,z,r*.8,r,.1,r*.8,10);k.cone(x,z,r,.2,r*.8,r*1.7,10)}});loose('#58743c',LEAVES,()=>{k.solid(box(-20.4,-18,-18.8,-6),.1,.9);k.solid(box(-19.8,6.5,-17.6,14),.1,.8);k.solid(box(-13,-18.6,-10.6,-16.6),.1,.9)})
  })
}

export const castle=surveyed({
  id:'guepean',name:['Château du Gué-Péan','Schloss Gué-Péan'],place:['Monthou-sur-Cher, France','Monthou-sur-Cher, Frankreich'],spot:[1.3187,47.3499],zero:87.7,survey:200,office:'fr',park:150,reach:230,woods:[60,0.25],themes:[['5',['Renaissance','Renaissance']]],
  clear:(x,z)=>Math.hypot(x,z)>190||clearOf(BARE)(x,z),
  look:{loose:true,wall:['#ddd4bf',6],trim:'#e6dec9',roof:['#8d6a5a',TILES],windows:{wide:0.95,high:1.3,every:4,story:2.9},parts:[]},
  more,
  about:['The ground, the trees and the heights and outlines of the towers and wings come from the laser survey of the French mapping agency. The fronts to the court and to the gate, the roofs, dormers and chimneys are drawn by hand after photographs, to about half a metre. Estimated are the outer sides of the north and east wings, the court side of the south pavilion and the back of the orangery, for which no photograph was at hand. The outbuildings are simplified, and the inside is not shown.','Gelände, Bäume sowie Höhen und Umrisse der Türme und Flügel stammen aus der Laservermessung des französischen Kartenamts. Die Fronten zum Hof und zum Tor, Dächer, Gauben und Kamine sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Geschätzt sind die Außenseiten des Nord- und Ostflügels, die Hofseite des Südpavillons und die Rückseite der Orangerie, für die kein Foto vorlag. Die Wirtschaftsgebäude sind vereinfacht, das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The castle around its court, with four towers and the stumps of the two gate towers.','Das Schloss um seinen Hof, mit vier Türmen und den Stümpfen der beiden Tortürme.']]],
  mini:{view:[spotAt(0,4,0),bear(238),26,150],foot:-5},home:[spotAt(-3,4,0),bear(238),17,105],cover:[spotAt(-4,6,-3),bear(248),9,82],
  sights:[[['Court','Hof'],spotAt(8,4.5,-2),bear(263),7,30],[['Gate','Tor'],spotAt(-22,3,0),bear(262),6,46],[['Bell tower','Glockenturm'],spotAt(-24,11,-25),bear(232),4,48],[['Orangery','Orangerie'],spotAt(9,3,14),bear(330),8,30],[['South side','Südseite'],spotAt(0,5,20),bear(205),12,62],[['From above','Von oben'],spotAt(0,0,0),bear(215),42,130]],
  story:[['The castle was built from 1543 to 1573 on a square plan with a round tower at each corner, like a fortress of older times. Wings of the 17th and 18th centuries and an orangery completed it.','Das Schloss entstand von 1543 bis 1573 auf viereckigem Grundriss mit einem Rundturm an jeder Ecke, wie eine Festung älterer Zeit. Bauten des 17. und 18. Jahrhunderts und eine Orangerie ergänzten es.'],
    ['The name goes back to a ford where a Roman road crossed the stream and a toll was paid. The Alaman family bought the manor in the 15th century and owned the castle until Charlotte Alaman sold it in 1676.','Der Name geht auf eine Furt zurück, an der eine römische Straße den Bach querte und Zoll fällig war. Die Familie Alaman kaufte das Gut im 15. Jahrhundert und besaß das Schloss, bis Charlotte Alaman es 1676 verkaufte.'],
    ['Fronts, roofs and the bridge have been protected as a historic monument since 1980. The castle is private property.','Fronten, Dächer und Brücke stehen seit 1980 unter Denkmalschutz. Das Schloss ist in Privatbesitz.']],
  sources:[['French ministry of culture: Château du Gué-Péan (POP, PA00098499)','https://pop.culture.gouv.fr/notice/merimee/PA00098499'],['French Châteaux: Château du Gué-Péan','https://frenchchateau.net/chateaux-of-centre/chateau-du-gue-pean.html']]
})
