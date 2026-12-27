import {surveyed} from './survey.js'
import {drum,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,IRON,LEAVES,PLAIN,RUBBLE,SLATE,TILES,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the dwelling to the east-north-east,
// v from the barn over the court to the gate in the south. The zero lies 92 m above the sea, in the court; the water is 1.9 m lower.
const D=turned(0,-20,61),{P,F,box,ring,bear}=D
const WALL='#cabfaa',STONE='#ded3bb',SHADE='#bfb39a',ROUGH='#beb39e',PANE='#8d4a45',SLATES='#5c626b',LEAD='#7b828a',BRICKS='#96705f',TILE='#83655a',OAK='#8a7a66',GREY='#a59c8b',WATER=-1.9,BED=-3
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-39.8,-29.9],[12.7,-59],[38.4,-12.7],[-14.1,16.4]],[[46,4],[59,4],[59,17],[46,17]],[[-155,-97],[-140,-97],[-140,-91],[-155,-91]],[[15,195],[26,195],[26,211],[15,211]]]
const ISLE=ring([[-29.2,-10],[-31.5,-14],[-31.5,-25.5],[7,-27.4],[20,-27.4],[21,-22],[28.6,-15.8],[28.6,11.6],[23.4,12],[23.9,20],[20.5,24.3],[17,22],[4.4,22],[4.4,24],[-0.4,24],[-9,23],[-28,24.2],[-29.8,23]]),RAMP=ring([[-13.2,30.5],[-7.4,30.5],[-7,45],[-13.6,45]])
const MOAT=ring([[-47,-9],[-36,-34],[-30,-37.5],[22,-37.5],[32,-31],[32.3,10],[36,13],[33,20],[24,27],[8,34],[-7,36.5],[-13,40.5],[-22,41.5],[-32,36.5],[-41,28],[-41.5,0],[-40,-2],[-41,-6]])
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
/** A wall between two places [u, v] that stands a little askew. */
const askew=(p,q)=>{const i=Math.abs(p[0]-q[0])>Math.abs(p[1]-q[1])?0:1,f=F(...p,...q);return Object.assign(f,{c:x=>(x-p[i])/(q[i]-p[i])*f.long})}

function more(k,ground){k.using({ink:WALL,kind:RUBBLE},()=>{
  const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o),all=[k,m,o,t]
  dwelling(...all);donjon(...all);tower(...all);gate(...all);barns(...all);court(...all)
  k.water(MOAT,WATER)
})}
const cross=(n=2)=>({cross:n>1,cols:n,rows:n>1?4:3,hood:'none',rim:.3})

function dwelling(k,m,o,t){
  const {loose,block}=m,E=7.9
  k.using(story(['Dwelling','Wohnbau'],['The main house of the 15th century, altered in the 16th. On the court side a window of the Renaissance has a large shell above it.','Das Haupthaus aus dem 15. Jahrhundert, im 16. verändert. Auf der Hofseite trägt ein Fenster der Renaissance eine große Muschel.']),()=>{
    const A=[-10,22],B=[19.2,20.5],C=[19.2,10.9],G=[-10,12.9],s=askew(A,B),n=askew(C,G),e=askew(B,C),w=askew(G,A),op=[],q=[]
    op.push(...t.win(s,-2.3,5.3,1.7,2.1,cross()),...t.win(s,-2.3,1.4,1.7,2.2,cross()),...t.win(s,5.6,5.2,1.6,2.0,cross()),...t.win(s,5.4,1.3,.85,2.1,cross(1)),...t.win(s,14.6,5,1.4,2,cross()),...t.win(s,14.4,1,.85,2,cross(1)))
    q.push(...t.win(n,-6.4,1.2,1.7,2.3,{...cross(),rim:.36}),...t.win(n,-6.4,5,1.7,2.4,{...cross(),rim:.36}),...t.win(n,-3.3,1,1.4,2,cross()),...t.win(n,4.7,1.1,1,1.9,cross(1)),...t.win(n,16,5,1.1,1.6,cross(1)));q.push([e.at(5),6,'rect',.4,.6,.4,'dark'])
    k.using({ink:'#d0c4ac',kind:PLAIN},()=>k.solid([A,B,C,G].map(a=>P(...a)),-.1,E,{openings:[...op,...q]}));k.solid([A,B,C,G].map(([u,v],i)=>P(u+(i===1||i===2?.06:-.06),v+(i<2?.06:-.06))),-3.6,.5)
    for(const f of [s,n])t.belt(f,[[E-.28,.3,.24]]);t.belt(w,[[E-.28,.2,.06]],0,.2)
    {const c=n.c(-6.4);loose(STONE,PLAIN,()=>{for(let i=0;i<9;i++){const a=i/8*Math.PI,p=[c,3.85];k.beam(o.spot(n,p[0],.08,p[1]),o.spot(n,p[0]+Math.cos(a)*.78,.1,p[1]+Math.sin(a)*.62),.13,.08)}m.arch(n,c,3.85,3.85,.8,.2,.16,10);block(n,c-1.3,c+1.3,3.62,3.84,.2);block(n,c-1.35,c+1.35,.85,1.1,.26);block(n,c-1.3,c+1.3,4.72,4.92,.24);for(const x of [-1.22,1.22])block(n,c+x-.13,c+x+.13,1.1,7.4,.1)})}
    // Roof between two gables with stone copings.
    const R0=P(-10,17.2),R1=P(19.2,15.9),T=13.8;t.gabled([P(...B),P(...A),P(...G),P(...C)],R1,R0,E,T,{over:.25,ends:-.1});k.using({ink:WALL,kind:RUBBLE},()=>{for(const [f,mid] of [[w,4.4],[e,4.7]])m.gable(f,E-.1,T+.35,{thick:.5,mid,cope:STONE,copeWide:.3})})
    loose(STONE,PLAIN,()=>{for(const [f,mid,l] of [[w,4.4,9.1],[e,4.7,9.6]]){for(const [u,s2] of [[0,1],[l,-1]])for(let i=0;i<7;i++){const y=(i+.6)/7,x=u+(mid-u)*y,[a,,b]=o.spot(f,x-s2*.22,-.15,0);k.cone(a,b,.13,.04,E+.15+(T-E)*y,E+.55+(T-E)*y,5)}const [a,,b]=o.spot(f,mid,-.2,0);k.cone(a,b,.2,.1,T+.4,T+.8,6);k.cone(a,b,.22,.02,T+.8,T+1.3,6)}})
    t.flue(1.3,16.9,2,1.2,13,16.4);t.flue(8.6,16.4,1.2,.9,13,15.2);t.flue(14.2,14.4,.9,1.3,11,15)
    t.dorm(s,-2.4,8.6,{w:.55,h:.75,side:.16,foot:.15,head:.15,out:-.75,deep:1.4,crest:.5,ink:OAK,kind:WOOD})
  })
  k.using(story(['Oratory bay','Vorbau mit Kapellenfenster'],['A square bay of light stone stands before the front. Its upper window has an arch of three lobes.','Ein viereckiger Vorbau aus hellem Stein tritt aus der Front. Sein oberes Fenster schließt mit einem Dreipass.']),()=>{
    const a=.05,b=4,V=23.7,s=south(V,a,b),w=west(a,21.4,V),e=east(b,21.4,V),c=s.c(2.65),op=[...t.win(s,1.95,1.1,.55,.6,{cross:0,cols:1,rows:2,hood:'none',rim:.35})];op.push([s.at(c),5.7,'round',.85,2.1,.35,'pane'])
    k.using({ink:'#e0d5bd',kind:ASHLAR},()=>{k.solid(box(a,20.4,b,V),3.8,9.5,{openings:op.slice(1)});k.solid(box(a-.02,20.4,b+.02,V+.02),-3.6,3.8,{openings:op.slice(0,1)})})
    loose(STONE,PLAIN,()=>{m.arch(s,c,5.7,7.35,.43,.18,.1,8);for(const q of [-1,1])block(s,c+q*.33-.1,c+q*.33+.1,6.95,7.12,-.02,-.2)});for(const f of [s,w,e])t.belt(f,[[3.75,.22,.14],[9.2,.3,.22]]);for(const u of [0,s.long])m.quoins(s,u,-1.8,3.6,{w:.7,h:.45})
    t.across(a,15.5,b,V,9.5,13.9,{e0:1.5,e1:2.4,mid:1.95});const [x,z]=P(1.95,V-2.4);t.point(x,z,13.9,.9)
  })
  k.using(story(['Stair bay','Treppenvorbau'],['A bay with corner pilasters stands on the court side.','Ein Vorbau mit Eckpilastern steht auf der Hofseite.']),()=>{
    const a=-1.9,b=2.4,V=10.1,n=north(V,a,b),w=west(a,V,13),op=[...t.win(n,.2,5.2,.7,1.5,{...cross(1),cols:2}),...t.win(w,11.3,1.7,.5,1.1,{cols:1,hood:'none',rim:.2})]
    k.using({ink:'#cfc4ad',kind:ASHLAR},()=>k.solid(box(a,V,b,13),-1,7.5,{openings:op}));for(const f of [n,w,east(b,V,13)])t.belt(f,[[3.9,.2,.13],[7.2,.3,.2]]);loose(STONE,PLAIN,()=>{for(const u of [.22,n.long-.22])for(const [y0,y1] of [[.2,3.8],[4.2,7.1]])block(n,u-.2,u+.2,y0,y1,.12)});t.across(a,V,b,16.6,7.5,10.2,{e0:1.7,mid:.25})
  })
}

function donjon(k,m,o,t){
  const {loose,block}=m,a=7,b=13.5,V=7.4,S=13.2,E=12.3
  k.using(story(['Stair tower','Treppenturm'],['The square tower holds the stair to the upper floors. A door under an ogee arch opens to the court, and a round turret grows out of the corner.','Der viereckige Turm birgt die Treppe zu den oberen Geschossen. Eine Tür unter einem Kielbogen öffnet sich zum Hof, und aus der Ecke wächst ein rundes Türmchen.']),()=>{
    const n=north(V,a,b),w=west(a,V,S),e=east(b,V,S),op=[[w.at(w.c(10)),.1,'rect',1,2.3,.5,'door'],...t.win(w,10.3,5.1,.8,1.1,cross(1)),...t.win(w,9,8.7,.7,1.1,cross(1)),...t.win(n,10.5,9.4,.8,1.5,{...cross(1)}),...t.win(n,10.3,4.5,.8,1.3,cross(1)),...t.win(e,9.6,8.8,.7,1.2,cross(1))]
    k.solid(ring([[a+.9,V],[b,V],[b,S],[a,S],[a,V+.9]]),-1,7.9,{openings:op.filter(q=>q[1]<7)});k.using({ink:'#d3c8b2',kind:RUBBLE},()=>k.solid(box(a,V,b,S),7.9,E,{openings:op.filter(q=>q[1]>7)}))
    loose(STONE,PLAIN,()=>{for(let i=0;i<4;i++)k.solid(ring([[a+.95-i*.24,V+.02],[a+1.1,V+.02],[a+1.1,V+1.1],[a+.02,V+1.1],[a+.02,V+.95-i*.24]]),6.9+i*.26,7.17+i*.26)
      const c=w.c(10);for(const q of [-1,1]){block(w,c+q*.62-.12,c+q*.62+.12,.1,2.4,.1);k.beam(o.spot(w,c+q*.7,.1,2.4),o.spot(w,c+q*.32,.1,2.95),.16,.16);k.beam(o.spot(w,c+q*.32,.1,2.95),o.spot(w,c,.1,3.7),.16,.16)}block(w,c-.6,c+.6,2.4,2.6,.06)})
    for(const f of [n,e])for(const u of [0,f.long])m.quoins(f,u,.2,E-.4,{w:.6,h:.4});for(const f of [n,w,e])t.belt(f,[[E-.24,.24,.16]]);t.across(a,V,b,S+.6,E,17.6,{e0:2.6,e1:2.2,mid:10.5});for(const v of [V+2.6,S-1.6]){const [x,z]=P(10.5,v);t.point(x,z,17.6,1.2)}
    const [x,z]=t.tower(a-.1,11.9,.95,6.1,15,[[285,13,.35,.6,{slit:1}]],{n:18,ink:'#b7ab95',kind:RUBBLE});k.using({ink:STONE,kind:ASHLAR},()=>{k.cone(x,z,.2,1,4.9,6.12,16);for(const [r0,r1,y0,y1] of [[1.08,1.08,15,15.2],[1.05,.72,15.2,15.75],[.8,.42,15.75,16.4],[.5,.05,16.4,17.1]])k.cone(x,z,r0,r1,y0,y1,14)})
  })
}

function tower(k,m,o,t){
  const {loose}=m
  k.using(story(['Round tower','Rundturm'],['A round tower guards the corner towards the road. Small brackets carry its eaves.','Ein Rundturm sichert die Ecke zur Straße hin. Kleine Konsolen tragen die Traufe.']),()=>{
    const [x,z]=t.tower(20.3,20.8,3.35,-3.6,9.6,[[154,6.6,.55,1,{cols:1,rows:2,hood:'none',rim:.16}],[100,1,.2,.8,{slit:1}],[205,5.8,.7,1.3,{...cross(1),rim:.2}],[95,6.8,.35,.45,{slit:1}]],{n:36,ink:WALL,kind:RUBBLE})
    k.using({ink:STONE},()=>k.corbels(round(x,z,3.35,36),9.05,{out:.35,high:.5,wide:.22,every:.55}));o.bell(x,z,[[3.85,9.55],[3.2,10.8],[2.3,12.7],[1.2,15],[.35,17.2],[.1,17.6]],{n:36});t.point(x,z,17.6,1.6);t.flue(18.7,22.3,.9,.9,10,13.9)
    k.solid(ring([[19,16.2],[21,16.2],[21,20.5],[17.6,20.5],[17.6,17.4],[19,17.4]]),-3.6,7.2);o.hip([P(21.1,16.1),P(21.1,20.4),P(18.6,20.4),P(18.6,16.1)],P(20,16.3),P(20,20),7.2,9.6,{over:.05,gables:[0,1]})
  })
}

function gate(k,m,o,t){
  const {loose,block}=m,T={ink:TILE,kind:TILES,ridge:TILE},E=7.3,A=[-23,23.2],B=[-13.2,22.8]
  k.using(story(['Gate','Tor'],['The gate was strengthened in the 15th century with openings to drop stones and a small round turret on brackets.','Das Tor wurde im 15. Jahrhundert mit Wurfschächten und einem runden Türmchen auf Konsolen verstärkt.']),()=>{
    const s=south(23.2,-13.2,-8.8),c=s.long/2;k.using({ink:'#dacfb8',kind:ASHLAR},()=>k.solid(box(-13.2,14.6,-8.8,23.2),-3.4,E,{openings:[[s.at(s.c(-10.8)),.05,'segment',2.4,3.6,1.1,'dark']]}))
    loose(STONE,PLAIN,()=>{for(const u of [-12.7,-9.2])block(s,s.c(u)-.4,s.c(u)+.4,-.4,6.4,.3);for(let i=0;i<4;i++){const u=-12.1+i*.86;for(let j=0;j<3;j++)block(s,s.c(u)-.16,s.c(u)+.16,4.7+j*.3,5.02+j*.3,.18+j*.17)}block(s,s.c(-13.2),s.c(-8.8),6.35,E,.55,-.1,.5);block(s,s.c(-13.2),s.c(-8.8),7.1,7.3,.64);for(const u of [-12.1,-11.24,-10.38,-9.52])block(s,s.c(u)-.13,s.c(u)+.13,5.55,6.4,.52)});loose('#3a322b',PLAIN,()=>{for(const u of [-11.67,-10.81,-9.95])block(s,s.c(u)-.27,s.c(u)+.27,4.9,6.35,.04)})
    loose(STONE,PLAIN,()=>{for(let i=0;i<8;i++){const p=j=>o.spot(s,s.c(-10.8)+Math.cos(Math.PI*(.2+j/8*.6))*1.6,.05,2.2+Math.sin(Math.PI*(.2+j/8*.6))*1.65);k.beam(p(i),p(i+1),.25,.3)}});loose('#5b5148',IRON,()=>{for(let i=0;i<9;i++)block(s,s.c(-10.8)-1.05+i*.26-.03,s.c(-10.8)-1.05+i*.26+.03,.1,2,-.55,-.62);block(s,s.c(-10.8)-1.15,s.c(-10.8)+1.15,1.95,2.05,-.55,-.62)});loose('#6b4b43',WOOD,()=>block(s,s.c(-10.8)-1.15,s.c(-10.8)+1.15,2.05,3.1,-.6,-.7))
    const [x,z]=t.tower(-8.9,22.3,1.05,7.1,10.7,[[205,9.2,.4,.45,{slit:1}]],{n:18,ink:STONE});k.using({ink:STONE},()=>{k.cone(x,z,.3,1.08,5.7,7.12,14);k.cone(x,z,1.05,1.2,10.5,10.75,18)});o.bell(x,z,[[1.32,10.68],[.95,11.5],[.45,13],[.06,14]],{n:18});t.point(x,z,13.9,.9)
  })
  k.using(story(['West range','Westtrakt'],['The range west of the gate has a roof of brown tiles. To the court it opened with a wooden gallery.','Der Trakt westlich des Tors hat ein Dach aus braunen Ziegeln. Zum Hof öffnete er sich mit einer hölzernen Galerie.']),()=>{
    const s=askew(A,B),n=north(14.6,-21,-13.2),op=[...t.win(s,-15.6,4.7,.85,1.6,{...cross(1)}),[s.at(s.c(-16.9)),.9,'rect',.28,.8,.4,'dark'],...t.win(s,-21,2.6,.5,.65,{cols:1,rows:1,hood:'none',rim:.15}),...t.win(s,-22,5.2,.5,.65,{cols:1,rows:1,hood:'none',rim:.15}),...t.win(n,-15.4,3.9,.9,1.7,cross(1)),[n.at(n.c(-18.6)),3.5,'rect',.9,2,.3,'door'],[n.at(n.c(-16)),.1,'rect',1.6,2.4,.4,'dark']]
    k.solid([A,B,[-13.2,14.6],[-21,14.6],[-23,16]].map(q=>P(...q)),-3.6,E,{openings:op})
    t.gabled([P(-8.8,23.4),P(-24.5,23.6),P(-24.5,12.8),P(-10,12.8)],P(-10,18.9),P(-23.4,18.9),7.35,10.4,{over:.25,...T});t.flue(-13.4,18.6,1.3,.9,9.5,11.6)
    loose(OAK,WOOD,()=>{k.solid(box(-21.3,13,-10.1,14.7),3.1,3.35);const f=north(13.05,-21.3,-10.1);for(let i=0;i<=6;i++)block(f,.05+i*1.84,.23+i*1.84,0,6.9,.02,-.16);block(f,0,f.long,6.6,6.85,.04,-.16);block(f,0,f.long,4.2,4.32,.02,-.1);for(let i=0;i<34;i++)block(f,.2+i*.32,.26+i*.32,3.35,4.2,.0,-.06)})
  })
  k.using(story(['West house','Westliches Haus'],['A gabled house stands at the corner of the moat. Grey boards close its gable to the court.','Ein Giebelhaus steht an der Ecke des Grabens. Graue Bretter schließen den Giebel zum Hof.']),()=>{
    const Wq=[-29.1,15.6],Z=[-28.4,23.8],w=askew(Wq,Z),s=askew(Z,[-18.5,23.1]),n=north(15.6,-29.1,-18.5),op=[[w.at(3),1.6,'rect',.5,.7,.3,'dark'],[n.at(n.c(-26.5)),.6,'rect',.9,1.7,.3,'dark'],[n.at(n.c(-23.4)),.3,'rect',1,2,.3,'door']]
    k.solid([Wq,Z,[-18.5,23.1],[-18.5,15.6]].map(q=>P(...q)),-3.6,4.2,{openings:op});m.gable(s,4.1,10.5,{thick:.5,mid:5,cope:null});k.using({ink:'#98a0a8',kind:WOOD},()=>m.gable(n,4.1,10.5,{thick:.3,mid:4.6,cope:null}));m.quoins(s,0,-1.6,4,{w:.7,h:.4})
    t.gabled([P(-18.5,15.4),P(-18.5,22.4),P(...Z),P(...Wq)],P(-23.4,15.4),P(-23.4,23.5),4.2,10.5,{over:.3,...T})
    k.using({ink:ROUGH,kind:RUBBLE},()=>{k.solid(ring([[-28.4,8.6],[-18,8.2],[-18,9.2],[-28.4,9.6]]),-3.4,2.9);k.solid(ring([[-28.8,9],[-27.9,9],[-28.1,15.7],[-29,15.7]]),-3.4,3.4);k.solid(box(-21.5,13.2,-20.5,15.7),-1,4.4)});loose('#9ea6ab',CLOTH,()=>o.up(...[[-28.8,3.2,13],[-21.4,3.2,13],[-21.4,4.6,15.7],[-28.8,4.6,15.7]].map(([u,y,v])=>spotAt(u,y,v))))
  })
  k.using(story(['Bridge','Brücke'],['A bridge on stone piers has taken the place of the drawbridge.','Eine Brücke auf steinernen Pfeilern ersetzt die Zugbrücke.']),()=>{
    k.using({ink:ROUGH,kind:RUBBLE},()=>{for(const [a,b] of [[25.6,26.4],[29.4,31.4]])k.solid(box(-12.4,a,-9.2,b),-3.4,-.15)});loose(OAK,WOOD,()=>{for(let i=0;i<34;i++)k.solid(box(-12.4,23+i*.245,-9.2,23.21+i*.245),-.14,.06);for(const u of [-12.2,-9.6])k.solid(box(u,23,u+.25,31),-.4,-.14)})
    for(const u of [-12.75,-8.9])for(const v of [24.4,26.8,29.2])loose('#8b8378',PLAIN,()=>k.solid(box(u-.32,v-.5,u+.32,v+.5),0,.95));loose('#7f9a5a',LEAVES,()=>{for(const u of [-12.75,-8.9])for(const v of [24.4,26.8,29.2])k.solid(box(u-.25,v-.4,u+.25,v+.4),.95,1.15)});loose('#4f4a44',IRON,()=>{for(const u of [-12.75,-8.9])for(const v of [24.9,27.3])for(let i=0;i<4;i++)k.beam(spotAt(u,.75-Math.sin(i/4*Math.PI)*.3,v+i*.35),spotAt(u,.75-Math.sin((i+1)/4*Math.PI)*.3,v+(i+1)*.35),.05)})
    loose(STONE,PLAIN,()=>{for(const u of [-13.4,-7.8])for(const v of [33,36.4,40]){const [x,z]=P(u,v);k.cone(x,z,.26,.2,-.4,.75,8)}})
  })
}

function barns(k,m,o,t){
  const {loose,block}=m,T={ink:TILE,kind:TILES,ridge:TILE}
  k.using(story(['Barn','Scheune'],['A long barn under one great roof of tiles closes the court to the north.','Eine lange Scheune unter einem einzigen großen Ziegeldach schließt den Hof nach Norden.']),()=>{
    const A=[-27.8,-14.3],B=[7,-16.4],C=[7,-26.3],G=[-27.6,-24.4],s=askew(A,B),n=askew(C,G),w=askew(G,A),e=askew(B,C),op=[];for(const u of [-22,-5,3])op.push([s.at(s.c(u)),.1,'rect',1.2,2.1,.3,'door']);op.push([s.at(s.c(-13)),.1,'rect',2.6,2.4,.4,'door']);for(const u of [-25,-21.5])op.push([n.at(n.c(u)),1.3,'rect',.8,.8,.35,'dark']);for(const u of [-8,0])op.push([n.at(n.c(u)),1.2,'rect',.5,.8,.35,'dark'])
    k.solid([A,B,C,G].map(q=>P(...q)),-3.4,2.8,{openings:op});for(const [f,mid] of [[w,5.2],[e,4.6]])m.gable(f,2.7,7.9,{thick:.5,mid,cope:null});t.gabled([P(...B),P(...A),P(...G),P(...C)],P(7,-21.1),P(-27.7,-19.2),2.8,8,{over:.35,...T});m.quoins(w,0,-1.5,2.6,{w:.7,h:.45});loose(STONE,PLAIN,()=>block(w,4,4.25,.8,1.5,.02))
    for(const u of [-17.6,-9.2,-1.8])t.dorm(s,u,2.7,{w:1.1,h:1.5,side:.18,foot:.3,head:.2,out:-1,deep:1.6,crest:.7,ink:OAK,kind:WOOD,roof:TILE,round:true})
    const E=2.9,s2=south(-13.3,7,19.9),ow=[[s2.at(3),.1,'rect',2.2,2.4,.4,'door'],[s2.at(8.5),.1,'rect',2.2,2.4,.4,'door']];k.solid(box(7,-22.4,19.9,-13.3),-3.4,E,{openings:ow});for(const f of [east(19.9,-22.4,-13.3),west(7,-22.4,-13.3)])m.gable(f,E-.1,6.7,{thick:.4,cope:null});t.along(7,-22.4,19.9,-13.3,E,6.8,{mid:-17.9,...T});k.using({ink:ROUGH,kind:RUBBLE},()=>{k.solid(box(7,-26.4,20.2,-25.6),-3.4,1.9);k.solid(box(19.3,-26,20.1,-22),-3.4,2)})
  })
  k.using(story(['East range','Osttrakt'],['The oldest range goes back to the 13th century and held a great hall. Outside, the outlines of seven blocked openings show in the plaster.','Der älteste Trakt geht auf das 13. Jahrhundert zurück und barg einen großen Saal. Außen zeichnen sich sieben vermauerte Öffnungen im Putz ab.']),()=>{
    const a=18.6,b=27.9,N=-15,S=11.2,E=4.1,w=west(a,N,S),e=east(b,N,S),op=[];for(const v of [-12,-8.6,-2.6,.6,4.2])op.push(...t.win(w,v,1.2,.95,1.1,{...cross(1),cols:2,rim:.35,sill:false}));op.push([w.at(w.c(-5.6)),.1,'rect',1.2,2.2,.3,'door'],[w.at(w.c(7.6)),.1,'rect',1.2,2.2,.3,'door'])
    k.using({ink:'#cfc2a6',kind:PLAIN},()=>k.solid(box(a,N,b,S),.2,E,{openings:op}));k.using({ink:ROUGH},()=>k.solid(box(a,N,b,S),-3.4,.25,{out:.5}));for(let i=0;i<7;i++)loose('#e4dccb',RUBBLE,()=>{const c=2.4+i*3.4;t.slab(e,Array.from({length:12},(_,j)=>[c+Math.cos(j/12*6.2832)*(.85+(i*5%3)*.12),2.2+Math.sin(j/12*6.2832)*.85]),.03,-.05)})
    for(const f of [south(S,a,b),north(N,a,b)]){k.using({ink:'#cfc2a6',kind:PLAIN},()=>m.gable(f,E-.1,8.1,{thick:.4,cope:null}));for(const u of [0,f.long])m.quoins(f,u,.3,E,{w:.75,h:.42})}for(const u of [0,e.long])m.quoins(e,u,.3,E,{w:.75,h:.42});t.across(a,N,b,S,E,8.2,{mid:23.4,...T});t.flue(23.4,-13.6,.8,.8,7.6,9.4)
    // The small timbered link to the dwelling.
    const g=east(22.7,11.1,16),y0=.1,y1=2.5;k.using({ink:'#ddd2ba',kind:PLAIN},()=>k.solid(box(19.2,11,22.7,16.1),y0,y1));loose('#7a6651',WOOD,()=>{for(const y of [y0,1.2,y1-.16])block(g,0,g.long,y,y+.16,.05);for(let i=0;i<6;i++)block(g,i*.96,i*.96+.14,y0,y1,.05);for(let i=0;i<5;i++)k.beam(o.spot(g,.14+i*.96+(i%2?.8:0),.04,y0+.15),o.spot(g,.14+i*.96+(i%2?0:.8),.04,1.2),.12,.08)});loose('#3a3a3c',PLAIN,()=>block(g,3.1,3.75,1.45,2.2,.07));loose(PANE,PLAIN,()=>block(g,3.4,3.45,1.45,2.2,.09));k.using({ink:SLATES,kind:SLATE},()=>o.up(spotAt(23.1,2.35,10.9),spotAt(23.1,2.35,16.3),spotAt(19.1,5,16.3),spotAt(19.1,5,10.9)))
  })
  k.using(story(['Dovecote','Taubenhaus'],['A round dovecote stands in the field outside the moat.','Ein rundes Taubenhaus steht im Feld außerhalb des Grabens.']),()=>{
    const [x,z]=t.tower(30.9,52.6,4.15,-1.5,5.9,[[230,.2,1,2,{door:'wood',hood:'none'}]],{n:32,ink:WALL,kind:RUBBLE});loose(STONE,PLAIN,()=>{k.cone(x,z,4.18,4.4,3.1,3.35,32);k.cone(x,z,4.18,4.45,5.6,5.9,32)});k.using({ink:'#a9745f',kind:TILES},()=>{k.cone(x,z,4.7,.9,5.8,10,32);k.cone(x,z,1.05,.1,10,11.1,16)})
  })
}

function court(k,m,o,t){
  const {loose,block}=m
  k.using(story(['Wall to the moat','Mauer am Graben'],['In the west only a wall closes the court. Boats could pass through its low arch, and a wooden footbridge leads to a door.','Im Westen schließt nur eine Mauer den Hof. Durch ihren niedrigen Bogen konnten Boote fahren, und ein hölzerner Steg führt zu einer Tür.']),()=>{
    const w=askew([-28.2,-14.6],[-28.3,9]),L=w.long,c=w.c(-6.5)-L/2,d=w.c(3.4)-L/2,arch=t.arcs(c,-1.15,1.7,.85,8).reverse(),pts=[[-L/2,-3.4],[c-.85,-3.4],...arch,[c+.85,-3.4],[L/2,-3.4],[L/2,2.1],[-L/2+4.5,1.9],[-L/2+2,2.6],[-L/2,4]]
    k.plate(w.frame(L/2,-.5),pts,[[[d-.5,-.35],[d+.5,-.35],[d+.5,1.5],[d-.5,1.5]]],1);loose(STONE,PLAIN,()=>{m.arch(w,w.c(-6.5),-3,-1.15,.86,.3,.07,8);for(const q of [-1,1])block(w,w.c(3.4)+q*.62-.12,w.c(3.4)+q*.62+.12,-.35,1.5,.05)});loose('#6b5647',WOOD,()=>block(w,w.c(3.4)-.5,w.c(3.4)+.5,-.35,1.5,-.4,-.5));loose(GREY,PLAIN,()=>{for(const u of [-11,-3.5,-.5,7])block(w,w.c(u)-.3,w.c(u)+.3,.75,1.05,.22)})
    loose(OAK,WOOD,()=>{for(let i=0;i<40;i++)k.solid(box(-37.6+i*.236,2.9,-37.4+i*.236,4.1),-.5,-.38);for(const u of [-29.4,-32,-34.6,-37])for(const v of [2.8,4.2]){const [x,z]=P(u,v);k.beam([x,-3.2,z],[x,.6,z],.18);k.beam(spotAt(u,-1.2,v),spotAt(u+1.1,-.5,v),.12)}for(const v of [2.8,4.2])k.beam(spotAt(-37.4,.45,v),spotAt(-28.3,.45,v),.09)});k.using({ink:ROUGH},()=>k.solid(box(-41.5,1.8,-37.4,5.2),-3.4,-.35))
  })
  k.using(story(['Court','Hof'],['The court is almost square. Today part of it is a garden and an open-air theatre.','Der Hof ist fast quadratisch. Heute liegen darin ein Garten und ein Freilufttheater.']),()=>{
    loose('#c2b69c',CLOTH,()=>{k.lid(box(-17.5,-12,-9.6,12.8),.08);k.lid(box(7.2,-12,18.5,10.8),.08);k.lid(box(-9.6,5,7.2,12.8),.08)});loose('#4b6a34',LEAVES,()=>{k.solid(box(-8.6,-3.4,-3.2,-2.4),0,.7);k.solid(box(2.6,-3.4,7,-2.4),0,.7);k.solid(box(6,-8,7,-3),0,.7);for(const [u,v,r] of [[-8.6,-9.6,.9],[6.4,-10.6,.8],[-8.2,4,.7],[-3,12.2,.7],[-5,12.2,.6],[6.2,8.6,.7],[5.4,9.6,.5]]){const [x,z]=P(u,v);k.cone(x,z,r*.8,r,0,r*.7,9);k.cone(x,z,r,.25,r*.7,r*1.5,9)}})
    loose(STONE,PLAIN,()=>{for(let i=0;i<6;i++)k.solid(box(-11.4,-11+i*1.6,-9.8,-10.4+i*1.6),0,.42);for(let i=0;i<4;i++)k.solid(box(7.6,-11+i*1.8,9.2,-10.4+i*1.8),0,.42)})
  })
}

export const castle=surveyed({
  id:'chemery',name:['Château de Chémery','Schloss Chémery'],place:['Chémery, France','Chémery, Frankreich'],spot:[1.48,47.345],zero:92,survey:200,office:'fr',park:150,reach:230,woods:[60,0.25],themes:[['1',['Middle Ages','Mittelalter']]],
  clear:(x,z)=>Math.hypot(x,z)>190||clearOf([...BARE,MOAT])(x,z),
  level:[[ISLE,(x,z,y)=>y],[RAMP,-0.05],[MOAT,(x,z,y)=>Math.min(y,BED)]],
  look:{loose:true,wall:['#d3c8b4',6],trim:'#e2d8c4',windows:{wide:0.95,high:1.3,every:4,story:2.9},parts:[]},
  more,
  about:['The ground, the moat and the outlines and heights of all buildings come from the laser survey of the French mapping agency. The fronts to the moat, the court side of the dwelling, the towers and the roofs are drawn by hand after photographs, to about half a metre. Estimated are the court sides of the barn, the east range and the gallery, and the north side. The water level is taken from photographs. The inside is not shown.','Gelände, Graben sowie Umrisse und Höhen aller Bauten stammen aus der Laservermessung des französischen Kartenamts. Die Fronten zum Graben, die Hofseite des Wohnbaus, Türme und Dächer sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Geschätzt sind die Hofseiten von Scheune, Osttrakt und Galerie sowie die Nordseite. Der Wasserstand ist aus Fotografien genommen. Das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The castle in its moat, with dwelling, gate, barn and dovecote.','Das Schloss in seinem Graben, mit Wohnbau, Tor, Scheune und Taubenhaus.']]],
  mini:{view:[spotAt(0,3,2),bear(190),28,140],foot:-5},home:[spotAt(2,3,8),bear(196),15,88],cover:[spotAt(2,5,14),bear(200),9,64],
  sights:[[['Gate and bridge','Tor und Brücke'],spotAt(-8,4,22),bear(192),6,32],[['Court','Hof'],spotAt(1,5,12),bear(322),8,32],[['Round tower and east range','Rundturm und Osttrakt'],spotAt(22,4,12),bear(118),6,52],[['Wall in the west','Mauer im Westen'],spotAt(-28,2,1),bear(272),13,26],[['Barn at the water','Scheune am Wasser'],spotAt(-22,3,-14),bear(312),14,44],[['From above','Von oben'],spotAt(0,0,0),bear(205),45,130]],
  story:[['A lord of Chémery is first named in 1236. The castle stands around an almost square court, with parts from the 13th century, a gate strengthened in the 15th and a dwelling altered in the 16th.','Ein Herr von Chémery wird 1236 zum ersten Mal genannt. Die Burg umgibt einen fast quadratischen Hof, mit Teilen aus dem 13. Jahrhundert, einem im 15. Jahrhundert verstärkten Tor und einem im 16. veränderten Wohnbau.'],
    ['In 1729 it became a farm. Restoration began in 1981 under the architect Axel Fontaine.','1729 wurde es ein Bauernhof. 1981 begann unter dem Architekten Axel Fontaine die Restaurierung.'],
    ['The castle has been a protected monument since 1926.','Seit 1926 steht das Schloss unter Denkmalschutz.']],
  sources:[['French ministry of culture: Château de Chémery (POP, PA00098412)','https://pop.culture.gouv.fr/notice/merimee/PA00098412'],['Musée du Patrimoine: Château de Chémery','https://museedupatrimoine.fr/chateau-de-chemery-loir-et-cher/2929.html?lang=en']]
})
