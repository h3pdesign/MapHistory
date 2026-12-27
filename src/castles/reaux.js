import {pave,surveyed} from './survey.js'
import {drum,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,IRON,LEAVES,PLAIN,RUBBLE,SLATE,TILES,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the house to the south,
// v from the court in the east through the gatehouse to the bridge in the west. The zero lies 31 m above the sea, in the court.
const D=turned(0,8.5,189.5),{P,F,box,ring,bear}=D
const WALL='#d8cdb5',STONE='#e2d8c2',SHADE='#c6baa0',PANE='#7a4f44',SLATES='#5d646b',LEAD='#8a9299',BRICKS='#9c6a5c',ROUGH='#aca08c',TILE='#83655a',WATER=-2.05,BED=-3.2
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[17,-26.2],[8.2,26.1],[-9.5,23.1],[1.2,-28.8]],[[38.5,-22],[45,-22],[45,-16.5],[38.5,-16.5]]]
const MOAT=[[1,-67],[-2,-64],[-5,-58],[-9,-38],[-11,-21],[-12.6,-5],[-13,2],[-12,5],[-13,9],[-16,11],[-17,13],[-17,24],[-18,29],[-17,40],[-16,49],[-12,59],[-2,71],[12,85],[25,93],[37,96],[58,94],[79,93],[88,87],[99,75],[107,55],[108,22],[105,6],[100,-2],[94,-16],[86,-23],[75,-32],[60,-49],[43,-57],[29,-61],[27,-56],[31,-48],[31,-34],[51,-23],[70,-10],[84,6],[94,29],[94,48],[84,65],[69,74],[50,79],[31,79],[14,70],[4,60],[-6,40],[-4.4,24],[-2,18],[0,2],[1,-11],[3.4,-30],[14,-30],[23,-33],[26,-40],[23,-53],[14,-65]]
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
/** Bricks between white stones: a chequer, or stripes that step aside with every course. */
const quads=(k,m,put,list,ink=BRICKS)=>m.loose(ink,PLAIN,()=>{for(const [a,b,y,Y] of list)k.quad(put(a,y),put(b,y),put(b,Y),put(a,Y))})
const flat=f=>(u,y)=>{const [x,z]=f.at(u,.014);return [x,y,z]}
const chequer=(k,m,f,u0,u1,y0,y1,gaps=[])=>{const n=Math.max(1,Math.round((u1-u0)/.42)),W=(u1-u0)/n,h=.32,q=[];for(let j=0;y0+j*h<y1-.1;j++)for(let i=j%2;i<n;i+=2){const a=u0+i*W,y=y0+j*h,Y=Math.min(y1,y+h);if(!gaps.some(([p,r,s,t])=>a+W>p&&a<r&&Y>s&&y<t))q.push([a,a+W,y,Y])}quads(k,m,flat(f),q)}
const zigzag=(k,m,f,u0,u1,y0,y1,turn,gaps=[])=>{const h=.27,per=.92,b=.46,q=[];let s=0;for(let j=0;y0+j*h<y1-.1;j++){const y=y0+j*h,Y=Math.min(y1,y+h);s+=turn(y);for(let a=u0-per+((s%per)+per)%per;a<u1;a+=per){let l=[[Math.max(u0,a),Math.min(u1,a+b)]];for(const [p,r,g,t] of gaps)if(Y>g+.02&&y<t-.02)l=l.flatMap(([c,d])=>d<=p||c>=r?[[c,d]]:[[c,p],[r,d]]);for(const [c,d] of l)if(d-c>.08)q.push([c,d,y,Y])}}quads(k,m,flat(f),q)}

function more(k,ground,p,data){
  pave(data,ring([[-30,-9],[15,-9.4],[15.6,-21],[-12,-20.4],[-30,-15]]));pave(data,ring([[-2,3],[3.4,3],[4,22],[16,26],[26,22],[27,24],[16,29.6],[4,29],[3,60],[-1.6,60],[-3,28.6],[-36,28],[-36,25],[-3,24]]))
  k.using({ink:WALL,kind:PLAIN},()=>{
    const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o),all=[k,m,o,t]
    gatehouse(...all);drums(...all);keep(...all);dwelling(...all);south_(...all);north_(...all);yard(...all)
    k.water(MOAT,WATER)
  })
}
const lit=(o={})=>({cross:1,rows:4,cols:2,hood:'none',rim:.12,...o})
/** A rich dormer of the Renaissance: pilasters, a curved gable and small vases. */
function rich(k,m,t,o,f,c,y,{w,h,cross=false,crest=1.5,out=.04,deep=2.6}={}){
  t.dorm(f,c,y,{w,h,side:.36,foot:.2,head:.35,out,deep,top:'none',cross,ink:STONE});const u=f.c?f.c(c):c,W=w+.72,Y=y+.2+h+.35+.18
  m.loose(STONE,PLAIN,()=>{m.block(f,u-W/2-.1,u+W/2+.1,Y,Y+.14,out+.18,out-.3);t.slab(f,[[u-W/2,Y+.14],[u+W/2,Y+.14],[u+W*.36,Y+.14+crest*.28],[u+W*.3,Y+.14+crest*.6],...t.arcs(u,Y+.14+crest*.6,W*.56,crest*.32,8).slice(1,-1),[u-W*.3,Y+.14+crest*.6],[u-W*.36,Y+.14+crest*.28]],out+.08,out-.25)
    for(const q of [-1,0,1]){const [x,z]=f.at(u+q*(W/2-.02),out-.08),b=q?Y+.14:Y+.14+crest*.9;k.cone(x,z,.09,.15,b,b+.25,6);k.cone(x,z,.15,.02,b+.25,b+.62,6)}});m.loose(SHADE,PLAIN,()=>t.slab(f,Array.from({length:12},(_,i)=>[u+Math.cos(i/12*6.2832)*W*.17,Y+.14+crest*.5+Math.sin(i/12*6.2832)*W*.17]),out+.11,out+.05))
}

function gatehouse(k,m,o,t){
  const {loose,block}=m,A=-5.8,B=6.9,E=-9.2,V=3.2,Y=10.4,c=.6,d=.9
  k.using(story(['Gatehouse','Torhaus'],['The passage from the bridge to the court runs through the house. Above it stand richly framed windows and dormers of the Renaissance.','Die Durchfahrt von der Brücke zum Hof führt durch das Haus. Darüber sitzen reich gerahmte Fenster und Gauben der Renaissance.']),()=>{
    const e=north(E,A,B),w=south(V,A,B),hi=[],back=[]
    hi.push(...t.win(e,2.4,5.9,1.55,3,lit({cols:4,rows:5,rim:.28})),...t.win(e,-3.65,5.95,.75,2.2,lit({cross:0,rim:.3,rows:5})));back.push(...t.win(w,c,6.1,1.5,2.5,lit({cols:4,rows:4,rim:.25})))
    // Two piers and the vault of the passage between them.
    for(const [a,b] of [[A,-1.2],[3,B]]){const f=north(E,a,b),l=a<0?[...t.win(f,-4.3,1.8,.75,1.2,lit({cross:0})),...t.win(f,-2.75,.05,.85,1.9,{door:'wood',hood:'none',rim:.12})]:t.win(f,5.6,1.6,.78,1.75,lit({cross:0}));k.solid(box(a,E-.02,b,V-.01),-3,4.02,{openings:l})}
    k.solid(box(A,E,B,V),3.95,Y,{openings:[...hi,...back]});for(const [f,q,l] of [[e,d,4.2],[w,c,3.4]]){const u=f.c(q),n=10,arc=Array.from({length:n+1},(_,i)=>{const s=-1+2*i/n;return [u+s*l/2,2.75+1.1*Math.sqrt(1-s*s*.96)]});for(let i=0;i<n;i++)k.using({ink:WALL,kind:PLAIN},()=>t.slab(f,[arc[i],arc[i+1],[arc[i+1][0],4],[arc[i][0],4]],.0,-.9));loose(STONE,PLAIN,()=>{for(let i=0;i<n;i++)k.beam(o.spot(f,arc[i][0],.02,arc[i][1]+.12),o.spot(f,arc[i+1][0],.02,arc[i+1][1]+.12),.3,.14);for(const s of [-1,1])block(f,u+s*(l/2+.14)-.16,u+s*(l/2+.14)+.16,0,2.9,.08)})}
    k.solid(box(-1.3,2,-1.05,V-.02),0,4);k.solid(box(2.28,2,3.05,V-.02),0,4)
    const u=e.c(2.4),g=e.c(-3.65);t.belt(e,[[4.55,.2,.12],[9.5,.18,.12],[Y-.28,.28,.26]]);zigzag(k,m,e,.05,e.long-.05,5.9,9.45,y=>y<6.9?.12:y<8?-.05:.06,[[u-1.15,u+1.15,5,9.5],[g-.95,g+.95,5,9.5]]);zigzag(k,m,e,.05,e.long-.05,9.72,10.1,()=>.1,[[u-1.15,u+1.15,9,11],[g-.95,g+.95,9,11]])
    loose(STONE,PLAIN,()=>{for(const [x,l] of [[u,1.12],[g,.72]]){for(const q of [-1,1])block(e,x+q*l-.13,x+q*l+.13,5.6,Y-.3,.12);block(e,x-l-.2,x+l+.2,5.35,5.6,.2);block(e,x-l-.2,x+l+.2,9.1,9.4,.2)}});rich(k,m,t,o,e,2.4,Y,{w:1.55,h:1.9,cross:true,crest:2});rich(k,m,t,o,e,-3.65,Y,{w:.72,h:1.05,crest:1.1,deep:1.8})
    // The bay above the gate, with its balcony.
    const W=2.75,b=south(V+.28,c-W/2,c+W/2),x=W/2,q=t.win(b,c,10.2,1.5,1.65,lit({cols:4,rows:4,rim:.18}));k.using({ink:STONE},()=>{k.solid(box(c-W/2,1,c+W/2,V+.28),9.4,12.9,{openings:q});for(const s of [-1,1])k.solid(box(c+s*1.17-.2,V-.2,c+s*1.17+.2,V+.28),4.9,9.5);k.solid(box(c-W/2,V-.2,c+W/2,V+.28),4.9,5.8);k.solid(box(c-W/2,V-.2,c+W/2,V+.28),8.9,9.5)})
    loose(STONE,PLAIN,()=>{for(const [y,h,z] of [[4.8,.22,.12],[5.75,.18,.2],[8.85,.2,.18],[9.75,.18,.14]])block(b,-.05,W+.05,y,y+h,z);for(let i=0;i<6;i++)for(let j=0;j<3;j++)block(b,.12+i*.47,.34+i*.47,12+j*.3,12.32+j*.3,.12+j*.17);block(b,-.15,W+.15,12.9,13.1,.62);block(b,-.15,W+.15,13.78,13.95,.62,.4);for(let i=0;i<13;i++)block(b,.02+i*.22,.12+i*.22,13.1,13.8,.56,.46);for(const s of [0,W])block(b,s-.16,s+.16,13.1,14,.64,.36)});loose(SHADE,PLAIN,()=>{for(const [y,h] of [[5.1,.5],[9.2,.4]])block(b,.7,W-.7,y,y+h,.05)})
    chequer(k,m,w,w.c(-1.35),w.c(c-W/2-.02),5.8,9.8);chequer(k,m,w,w.c(c+W/2+.02),w.c(2.7),5.8,9.8);rich(k,m,t,o,b,c,13.35,{w:.75,h:.95,crest:1.5,out:-.35,deep:3})
    t.along(A-.05,E,B,V+.1,Y,21.6,{e0:4.8,e1:4.2,mid:-3.8,over:.2});for(const s of [-1,2.7]){const [x,z]=P(s,-3.8);t.point(x,z,21.6,2.1)}t.flue(-1.5,.2,.9,1.6,13,23.2,{ink:'#8f786c'})
  })
}

function drums(k,m,o,t){
  const {loose}=m,r=2.65,R=3.02,Y=13
  k.using(story(['Two gate towers','Zwei Tortürme'],['Red bricks and white stones form a chequer around the two towers of the gate. Figures of men with spears stand on their roofs.','Rote Ziegel und weiße Steine bilden ein Schachmuster um die beiden Türme des Tors. Auf ihren Dächern stehen Männerfiguren mit Speeren.']),()=>{
    for(const [u,v,s] of [[-3.95,2.5,1],[5.2,2.9,-1]]){
      const [x,z]=t.tower(u,v,r,-3,Y,[[180,6.35,.8,2,lit({rows:4,cross:0,rim:.12})],[180,10.45,.8,1.85,lit({rows:4,cross:0,rim:.12})]],{n:36,kind:PLAIN}),n=40,at=(i,y)=>{const a=(bear(i*360/n))*Math.PI/180,q=(r+.022)/Math.cos(Math.PI/36);return [x+Math.sin(a)*q,y,z-Math.cos(a)*q]},list=[]
      for(const [y0,y1,zone] of [[1.15,4.95,0],[5.95,9.55,1],[9.95,12.2,1]])for(let j=0;y0+j*.32<y1-.1;j++)for(let i=j%2;i<n;i+=2){const b=((i+.5)*360/n-180);if(zone?Math.abs(b)<21:(-s*b>30&&-s*b<78))continue;list.push([i+1,i,y0+j*.32,Math.min(y1,y0+(j+1)*.32)])}quads(k,m,at,list)
      loose(STONE,PLAIN,()=>{for(const [y,h,e] of [[.8,.18,.08],[5,.22,.12],[9.6,.2,.12]]){k.cone(x,z,r+.02,r+e,y,y+h*.5,36);k.cone(x,z,r+e,r+.03,y+h*.5,y+h,36)}const f=side(x,z,r-.02,bear(180),1.9);for(const [y0,y1] of [[5.9,9.2],[10,12.6]]){for(const q of [.17,1.73])m.block(f,q-.13,q+.13,y0,y1,.1);m.block(f,0,1.9,y0-.12,y0+.1,.2);m.block(f,0,1.9,y1-.1,y1+.12,.2)}
        // The niche towards the gate.
        const g=side(x,z,r-.12,bear(180-s*54),1.7);t.slab(g,[[.15,1],[1.55,1],...t.arcs(.85,3.9,1.4,.7,8)],.2,-.1)});loose(SHADE,PLAIN,()=>t.slab(side(x,z,r-.12,bear(180-s*54),1.7),[[.35,1.2],[1.35,1.2],...t.arcs(.85,3.8,1,.5,8)],.215,0))
      k.using({ink:STONE},()=>{k.corbels(round(x,z,r,40),Y-.75,{out:R-r,high:.75,wide:.3,every:.58});k.cone(x,z,R-.03,R,Y-.04,Y+.1,40);k.cone(x,z,R,R+.02,Y+.1,Y+.7,40);k.cone(x,z,R+.02,R+.2,Y+.7,Y+.86,40)})
      o.bell(x,z,[[R+.3,Y+.84],[2.7,Y+1.7],[1.95,Y+3.4],[1.1,Y+5.6],[.4,Y+7.4],[.1,Y+8.1]],{n:36});loose(LEAD,PLAIN,()=>{k.cone(x,z,.28,.1,Y+7.8,Y+8.4,9);k.cone(x,z,.1,.2,Y+8.3,Y+8.5,8);k.cone(x,z,.2,.1,Y+8.5,Y+8.7,8);m.figure(x,Y+8.7,z,.95,{ink:LEAD,turn:bear(180)});k.beam([x+.22,Y+8.7,z],[x+.22,Y+10.3,z],.035)})
      rich(k,m,t,o,side(x,z,r+.2,bear(180),1.9),.95,Y+.95,{w:.7,h:1.05,crest:1.1,deep:1.4})
    }
  })
}

function keep(k,m,o,t){
  const {loose,block}=m,a=7,b=12.1,E=-9.25,V=-3.6,Y=20.4
  k.using(story(['Square tower','Viereckiger Turm'],['The tall tower holds the main door to the court. Bricks run over it in slanting bands that change their direction.','Der hohe Turm birgt die Haupttür zum Hof. Ziegel laufen in schrägen Bändern darüber, die ihre Richtung wechseln.']),()=>{
    const e=north(E,a,b),s=east(b,E,V),w=south(V,a,b),n=west(a,E,V),q=lit({cross:0,rim:.14}),d=e.c(8.65),op=[...t.win(e,9.95,16.7,.62,1.2,q),...t.win(e,10.1,10.2,.5,.8,q),...t.win(e,10.35,6.5,.52,.95,q),...t.win(e,8.3,6.1,.85,1.2,q),...t.win(e,10.3,3.85,.5,.5,q),...t.win(e,8.65,.1,1.2,2.05,{door:'wood',hood:'none',rim:.1})],os=[...t.win(s,-6.4,16.2,.7,1.3,q)],ow=[...t.win(w,8.8,16.5,.6,1.1,q)]
    k.solid(box(a,E,b,V),-3,Y-1.1,{openings:[...op,...os,...ow]});const L=box(a+.1,E+.1,b-.1,V-.1);k.using({ink:STONE},()=>k.solid(L,Y-1.1,Y));for(const f of [e,s,w,n])loose('#4a4643',PLAIN,()=>{const l=f.long;for(const x of [.22,.68])block(f,l*x-.45,l*x+.45,Y-.95,Y-.25,-.06,-.2)})
    for(const f of [e,s,w,n]){t.belt(f,[[4.6,.2,.12],[9.55,.18,.12],[13.8,.2,.12],[Y-1.2,.18,.14]]);const c=(u,r,y0,y1)=>[u-r,u+r,y0,y1],gaps=f===e?[c(e.c(9.95),.5,16.4,18.1),c(e.c(10.1),.45,9.9,11.2),c(e.c(10.35),.45,6.3,7.7),c(e.c(8.3),.62,5.9,7.5)]:f===s?[c(s.c(-6.4),.5,16,17.7)]:f===w?[c(w.c(8.8),.5,16.3,17.8)]:[];const y0=f===w||f===n?9.8:5.9;if(y0<9)zigzag(k,m,f,.05,f.long-.05,5.9,9.5,y=>y<6.9?.12:y<8?-.05:.06,gaps);zigzag(k,m,f,.25,f.long-.25,9.8,13.75,()=>.19,gaps);zigzag(k,m,f,.25,f.long-.25,14.05,Y-1.25,y=>y<16.6?-.19:.19,gaps)}
    loose(STONE,PLAIN,()=>{for(const q of [-1,1]){block(e,d+q*.95-.15,d+q*.95+.15,.1,2.6,.18);const [x,z]=e.at(d+q*.95,.1);k.cone(x,z,.12,.17,3.45,3.8,7);k.cone(x,z,.17,.03,3.8,4.35,7)}block(e,d-1.2,d+1.2,2.6,3.2,.16);block(e,d-1.3,d+1.3,3.2,3.42,.28);t.slab(e,t.arcs(d,3.42,1.5,.72,9),.16,-.02);const [x,z]=e.at(d,.08);k.cone(x,z,.1,.16,4.1,4.4,7);k.cone(x,z,.16,.02,4.4,4.8,7)});loose(SHADE,PLAIN,()=>t.slab(e,t.arcs(d,3.5,1.1,.48,9),.18,.1))
    // The spreading roof.
    const M=[(a+b)/2,(E+V)/2],lay=[[3.3,3.55,Y-.35],[2.6,2.85,Y+.45],[1.5,1.6,Y+2.7],[.34,.2,Y+5.6]].map(([p,q,y])=>[[-p,q],[p,q],[p,-q],[-p,-q]].map(([u,v])=>spotAt(M[0]+u,y,M[1]+v)));k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<3;i++)for(let j=0;j<4;j++)o.up(lay[i][j],lay[i][(j+1)%4],lay[i+1][(j+1)%4],lay[i+1][j]);k.polygon([...lay[0]].reverse());k.polygon(lay[0].map(([x,y,z])=>[x,y-.01,z]).reverse())});for(const q of [-.32,.32]){const [x,z]=P(M[0]+q,M[1]);t.point(x,z,Y+5.6,1.4)}{const [x,z]=P(...M);loose('#4a5056',IRON,()=>k.cone(x,z,.05,.015,Y+5.5,Y+10,5))}t.flue(7.9,-7.4,1.35,.9,Y-.6,Y+4,{ink:'#8f786c'})
  })
  k.using(story(['Stair turret','Treppentürmchen'],['A small round turret with a ribbed dome of lead leans against the square tower.','Ein kleines rundes Türmchen mit gerippter Bleikuppel lehnt sich an den viereckigen Turm.']),()=>{
    const [x,z]=t.tower(7.2,-3.1,1.25,8,19.4,[[190,17.6,.4,.8,{slit:1}]],{n:20,ink:STONE,kind:PLAIN});loose(STONE,PLAIN,()=>k.cone(x,z,1.27,1.45,19.1,19.45,20));loose(LEAD,PLAIN,()=>{for(const [a,b,c,d] of [[1.4,1.3,19.4,19.9],[1.3,1,19.9,20.4],[1,.5,20.4,20.75],[.5,.1,20.75,20.95]])k.cone(x,z,a,b,c,d,14)});t.point(x,z,20.9,1)
  })
}

function dwelling(k,m,o,t){
  const {loose,block}=m,A=-19.4,B=-5.8,E=-9.35,V=1.7,Y=12.9
  k.using(story(['Dwelling','Wohnflügel'],['The house beside the gate is plain and built of white stone, with flat pilasters on the court side.','Das Haus neben dem Tor ist schlicht und aus weißem Stein, mit flachen Pilastern zur Hofseite.']),()=>{
    const e=north(E,A,B),w=south(V,A,B),n=west(A,E,V),op=[],pale={hood:'none',rim:.1,cols:4};for(const u of [-8.45,-12.7,-16.95]){op.push(...t.win(e,u,.05,1.25,1.95,{...pale,rows:4,door:1}),...t.win(e,u,3.15,1.25,1.1,{...pale,rows:3}),...t.win(e,u,5.85,1.25,2.7,{...pale,rows:6,rim:.2}),...t.win(e,u,9.95,1.2,2,{...pale,rows:4,rim:.2}));op.push(...t.win(w,u-.3,1.4,1.2,1.7,{...pale,rows:3}),...t.win(w,u-.3,5.8,1.25,2.5,{...pale,rows:5}),...t.win(w,u-.3,9.95,1.2,1.9,{...pale,rows:4}))}
    op.push(...t.win(n,-6.8,9.9,1,1.6,pale));k.using({ink:'#ddd3bd'},()=>k.solid(box(A,E,B,V),-3,Y,{openings:op}));for(const f of [e,w])t.belt(f,[[4.75,.3,.16],[9.05,.12,.06],[12.1,.12,.06],[Y-.34,.36,.32]]);loose(STONE,PLAIN,()=>{for(const u of [-6.4,-10.6,-14.8,-18.9]){const c=e.c(u);block(e,c-.42,c+.42,0,4.6,.12);block(e,c-.36,c+.36,5.1,12.1,.07)}for(const u of [-8.45,-12.7,-16.95]){const c=e.c(u);block(e,c-.95,c+.95,2.35,2.75,.08);block(e,c-.95,c+.95,9.55,9.78,.14)}})
    t.along(A,E,B,V,Y,18.3,{e0:2.8,e1:3,mid:-4,over:.35});for(const u of [-16.6,-8.8]){const [x,z]=P(u,-4);t.point(x,z,18.3,1.3)}loose('#6b5a52',PLAIN,()=>k.beam(spotAt(-16.6,18.42,-4),spotAt(-8.8,18.42,-4),.12,.3));t.flue(-5.2,.7,1.2,.85,11,18.6,{ink:STONE,kind:ASHLAR});t.flue(-18.7,-.9,.95,1.5,12,19.2,{ink:STONE,kind:ASHLAR});t.flue(-14.6,-3.6,.8,1.1,16.5,19.8);t.dorm(w,-12.9,Y-.1,{w:.9,h:1.2,side:.25,foot:.2,head:.2,top:'ped',crest:.5,deep:1.8})
  })
}

function south_(k,m,o,t){
  const {loose}=m,a=6.4,b=15,E=-4.9,V=3.3,Y=8.2
  k.using(story(['South wing','Südflügel'],['A low wing reaches from the tower to the moat. Its chequered front has arched windows and a row of panes under the roof.','Ein niedriger Flügel reicht vom Turm bis an den Graben. Seine Front im Schachmuster hat Bogenfenster und unter dem Dach eine Reihe von Scheiben.']),()=>{
    const w=south(V,a,b),e=north(E,12.1,b),s=east(b,E,V),op=[...t.win(w,9.3,.7,1.6,1.9,{hood:'none',rim:.16,cols:4,rows:3}),...t.win(w,12.6,.7,1.6,1.9,{hood:'none',rim:.16,cols:4,rows:3}),...t.win(w,10.2,4.1,1.4,1.9,lit({cols:4})),...t.win(w,13.2,4.1,1.4,1.9,lit({cols:4})),...t.win(s,-1,4.3,1.2,1.7,lit({cols:4}))],q=[...t.win(e,13.4,.05,.85,2,{door:'wood',hood:'none',rim:.12}),...t.win(e,13.4,5.2,.8,1.3,lit({cross:0}))]
    k.solid(box(a,-4.2,b,V),-3,Y-1.1,{openings:op});k.using({ink:STONE},()=>k.solid(box(a,-4.2,b-.05,V-.05),Y-1.1,Y));k.solid(box(12.1,E,b,-4),-3,9.2,{openings:q});loose('#4a5054',PLAIN,()=>{for(const [f,l] of [[w,b-a-.6],[s,7]])for(let i=0;i<Math.floor(l/1.15);i++)m.block(f,.7+i*1.15,1.7+i*1.15,Y-.95,Y-.2,-.01,-.2)});for(const f of [w,s,e])t.belt(f,[[3.55,.18,.1],[6.95,.16,.12]]);const g=u=>w.c(u);chequer(k,m,w,g(8),w.long-.1,2.85,3.5);chequer(k,m,w,g(8),w.long-.1,3.8,6.6,[[g(10.2)-1,g(10.2)+1,3.7,6.7],[g(13.2)-1,g(13.2)+1,3.7,6.7]]);chequer(k,m,w,g(8),w.long-.1,.4,2.7,[[g(9.3)-1.05,g(9.3)+1.05,.3,2.8],[g(12.6)-1.05,g(12.6)+1.05,.3,2.8]]);chequer(k,m,s,.1,s.long-.1,3.8,6.6,[[s.c(-1)-.9,s.c(-1)+.9,3.7,6.7]])
    // One slope up to the tower.
    const p=[[a,Y,V+.35],[b+.3,Y,V+.35],[b+.3,12.4,-3.3],[a,12.4,-3.3]].map(q=>spotAt(...q)),r=[[12,9.1,E-.25],[b+.3,9.1,E-.25],[b+.3,12.4,-3.3],[12,12.4,-3.3]].map(q=>spotAt(...q));k.using({ink:SLATES,kind:SLATE},()=>{for(const q of [p,r]){o.up(...q);const l=q.map(([x,y,z])=>[x,y-.15,z]);k.polygon(l);k.polygon([...l].reverse());for(let i=0;i<4;i++){const j=(i+1)%4;k.quad(q[i],q[j],l[j],l[i]);k.quad(q[j],q[i],l[i],l[j])}}});t.slab(s,[[0,Y-.1],[s.long,Y-.1],[s.long,9],[s.long-1.6,12.25]],0,-.3)
  })
}

function north_(k,m,o,t){
  const {loose}=m,A=-36,B=-19.4,E=-8.9,V=2.7
  k.using(story(['North wing','Nordflügel'],['A long low wing continues the house to the north.','Ein langer niedriger Flügel setzt das Haus nach Norden fort.']),()=>{
    const e=north(E,A,B),w=south(V,A,B),n=west(A,E,V),op=[];for(const u of [-22,-25.4,-29,-32.6])op.push(...(u===-25.4?t.win(e,u,.05,1.2,2.2,{door:'wood',hood:'none',rim:.14}):t.win(e,u,1,1.1,1.6,lit({cross:0}))),...t.win(w,u,.1,1,1.4,lit({cross:0})));op.push(...t.win(n,-4.4,1.2,1.1,1.6,lit({cross:0})),...t.win(n,-4.4,5.4,.9,1.3,lit({cross:0})))
    k.solid(box(A,E,B,V),-3,2.9,{openings:op});k.solid(box(A,E,B,-2),2.9,5.2);const T=11.7,R=-4.4;for(const f of [n]){t.slab(f,[[f.c(E),2.8],[f.c(V),2.8],[f.c(R),T-.1],[f.c(E),5.2]],0,-.4)}const S=[[[A-.2,4.9,E-.3],[B,4.9,E-.3],[B,T,R],[A-.2,T,R]],[[B,2.5,V+.35],[A-.2,2.5,V+.35],[A-.2,T,R],[B,T,R]]];k.using({ink:SLATES,kind:SLATE},()=>{for(const q of S.map(q=>q.map(a=>spotAt(...a)))){o.up(...q);const l=q.map(([x,y,z])=>[x,y-.15,z]);k.polygon(l);k.polygon([...l].reverse());for(let i=0;i<4;i++){const j=(i+1)%4;k.quad(q[i],q[j],l[j],l[i]);k.quad(q[j],q[i],l[i],l[j])}}});loose(LEAD,PLAIN,()=>k.beam(spotAt(A-.2,T+.04,R),spotAt(B,T+.04,R),.26,.2));t.flue(-30.6,-3.6,.9,.8,10.6,13);t.belt(e,[[5,.2,.2]])
    for(const u of [-24,-31])t.dorm(e,u,5,{w:.8,h:1.1,side:.22,foot:.2,head:.2,top:'ped',crest:.45,deep:1.6})
  })
}

function yard(k,m,o,t){
  const {loose}=m
  k.using(story(['Bridge and moat','Brücke und Graben'],['The castle stands on an island in a wide moat. A fixed stone bridge leads to the gate.','Das Schloss steht auf einer Insel in einem breiten Wassergraben. Eine feste Steinbrücke führt zum Tor.']),()=>{
    k.using({ink:ROUGH,kind:RUBBLE},()=>{k.solid(ring([[-1.8,3],[3,3],[4.9,14.6],[-3.7,14.6]]),-3.3,-.04);for(const s of [-1,1]){const u=q=>.6+s*q;for(const [p,q,h] of [[[2.1,4.8],[2.6,8],1.1],[[2.6,8],[3.1,11],.9],[[3.1,11],[4.2,14.4],.55]]){const r=[[u(p[0]),p[1]],[u(p[0]+.5),p[1]],[u(q[0]+.5),q[1]],[u(q[0]),q[1]]];k.solid(ring(s>0?r:r.reverse()),-3.3,h)}}});loose('#b6aa93',CLOTH,()=>k.lid(ring([[-1.3,-9.6],[2.7,-9.6],[2.9,3],[4.8,14.6],[-3.6,14.6],[-1.7,3]]),.02));loose(STONE,PLAIN,()=>{for(const [u,v] of [[-1.1,5.4],[2.3,5.4]]){const [x,z]=P(u,v);k.cone(x,z,.28,.24,0,.7,8);k.cone(x,z,.24,.05,.7,.9,8)}})
  })
  k.using(story(['Court','Hof'],['Clipped yews and a small pattern of box hedges stand in the court.','Beschnittene Eiben und ein kleines Muster aus Buchsbaumhecken stehen im Hof.']),()=>{
    loose('#476236',LEAVES,()=>{for(const [u,v] of [[4.6,-14.5],[-2.9,-14.5]]){const [x,z]=P(u,v);k.cone(x,z,1.1,1.2,0,.3,10);k.cone(x,z,1.2,.05,.3,3.4,10)}for(const [e,r] of [[3.4,.4],[2.3,.35],[1.3,.35]]){const q=(a,b,c,d)=>k.solid(box(6.6+a,-23.5+b,6.6+c,-23.5+d),0,.5);q(-e,-e,e,-e+r);q(-e,e-r,e,e);q(-e,-e,-e+r,e);q(e-r,-e,e,e)}{const [x,z]=P(6.6,-23.5);k.cone(x,z,.5,.05,0,1.4,8)}})
    loose('#6f8a52',LEAVES,()=>{for(const [u,s] of [[13,.6],[11.4,.8],[10.4,.8],[7.2,.7],[6.2,.8],[3.6,.5],[-1.7,.5],[-5.6,.6],[-7,.7],[-10.4,.7],[-14.8,.8],[-18.8,.7]]){const [x,z]=P(u,-10.1);k.cone(x,z,s*.7,s,0,s*.6,8);k.cone(x,z,s,s*.3,s*.6,s*1.6,8)}})
  })
}

export const castle=surveyed({
  id:'reaux',name:['Château des Réaux','Schloss Les Réaux'],place:['Chouzé-sur-Loire, France','Chouzé-sur-Loire, Frankreich'],spot:[0.1483,47.2479],zero:31,survey:200,office:'fr',park:150,reach:230,woods:[60,0.25],themes:[['5',['Renaissance','Renaissance']]],
  clear:(x,z)=>Math.hypot(x,z)>190||clearOf([...BARE,MOAT,ring([[-20,5],[20,5],[20,28],[10,30],[3.4,72],[-2,72],[-9,30],[-20,28]]),ring([[-32,-9],[17,-9],[15,-30],[-14,-32],[-30,-24]])])(x,z),
  level:[[ring([[-37,-9.4],[16,-9.4],[16,-1],[-37,-1]]),-.2],[MOAT,(x,z,y)=>Math.min(y,BED)]],
  look:{loose:true,wall:['#d9cfba',6],trim:'#e2d8c4',windows:{wide:0.95,high:1.3,every:4,story:2.9},parts:[]},
  more,
  about:['The ground, the moat and the outlines and heights of the buildings come from the laser survey of the French mapping agency. The gate front with its two towers and the court side of gatehouse, square tower and dwelling are drawn by hand after photographs, to about half a metre. The bricks are set in the right kind of pattern, not stone by stone. Estimated are the moat side of the dwelling, the south wing and the north wing, which trees hide in the photographs. The water level is taken from the banks. The inside is not shown.','Gelände, Graben sowie Umrisse und Höhen der Bauten stammen aus der Laservermessung des französischen Kartenamts. Die Torfront mit ihren zwei Türmen und die Hofseite von Torhaus, viereckigem Turm und Wohnflügel sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Die Ziegel folgen dem richtigen Muster, aber nicht Stein für Stein. Geschätzt sind die Grabenseite des Wohnflügels, der Südflügel und der Nordflügel, die auf den Fotografien von Bäumen verdeckt sind. Der Wasserstand ist von den Ufern genommen. Das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The gatehouse with its towers and the wings on the island in the moat.','Das Torhaus mit seinen Türmen und die Flügel auf der Insel im Graben.']]],
  mini:{view:[spotAt(0,8,-3),bear(168),20,84],foot:-5},home:[spotAt(0,8,2),bear(168),10,48],cover:[spotAt(1,9.5,3),bear(176),5,36],
  sights:[[['Gate front','Torfront'],spotAt(.6,8,3),bear(180),4,28],[['Court side','Hofseite'],spotAt(3,9,-9),bear(4),6,34],[['Square tower','Viereckiger Turm'],spotAt(9.5,13,-7),bear(32),8,28],[['Moat and south wing','Graben und Südflügel'],spotAt(9,6,2),bear(140),10,36],[['Dwelling','Wohnflügel'],spotAt(-11,7,-9),bear(12),7,25],[['From above','Von oben'],spotAt(-6,0,0),bear(200),46,120]],
  story:[['The castle goes back to a medieval fortress on an island in a wide moat. Jean Briçonnet, the first mayor of Tours, bought it and built here in the 15th century.','Das Schloss geht auf eine mittelalterliche Festung auf einer Insel in einem breiten Wassergraben zurück. Jean Briçonnet, der erste Bürgermeister von Tours, kaufte sie und baute hier im 15. Jahrhundert.'],
    ['In 1650 the writer Gédéon Tallemant bought it for 115,000 livres. From 1653 he called himself Tallemant des Réaux after it.','1650 kaufte es der Schriftsteller Gédéon Tallemant für 115.000 Livres. Ab 1653 nannte er sich danach Tallemant des Réaux.'],
    ['The castle is private and has been a protected monument since 1930.','Das Schloss ist in Privatbesitz und steht seit 1930 unter Denkmalschutz.']],
  sources:[['French ministry of culture: Château des Réaux (POP, PA00097691)','https://pop.culture.gouv.fr/notice/merimee/PA00097691'],['French Châteaux: Château des Réaux','https://frenchchateau.net/chateaux-of-centre/chateau-des-reaux.html']]
})
