import {pave,surveyed} from './survey.js'
import {drum,mason,side} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,IRON,LEAVES,PLAIN,RUBBLE,SLATE,TILES,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the entrance front to the north-east,
// v from the garden through the palace, over the bridge and the forecourt to the gate in the south-east.
// The zero lies 101 m above the sea, in the court; the upper terrace is 4 m higher, the water 3.9 m lower.
const D=turned(0,0,51),{P,F,box,ring,bear}=D
const WALL='#b9917f',STONE='#e4dac4',SHADE='#d3c7ae',PANE='#ded9cb',SLATES='#5b6168',LEAD='#7c848b',BRICKS='#b0806d',TILE='#83655a',ROUGH='#aa9d8b',DARK='#997c70',RED='#7a3a36',WATER=-3.9,BED=-5
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-54.5,-2.2],[6.9,-51.9],[71.1,27.4],[9.7,77.1]],[[21.2,91],[91.3,34.1],[133.5,86.2],[63.3,143]]]
const ISLE=ring([[-37.6,-32.8],[33.8,-32.8],[35.3,8.6],[30,8.6],[29.6,30.5],[35.4,30.8],[35.6,45],[28.2,45.2],[28,42],[5.6,42.2],[0.6,42.6],[-23,44],[-23.8,48.7],[-32,48.9],[-32.2,34.4],[-30.2,34],[-30.2,13],[-35.4,12]]),TERR=ring([[-25.4,-23.4],[22.8,-23.4],[24.1,6.4],[13.6,6.4],[13.6,10.9],[-25.2,10.9]])
const MOAT=ring([[-59,-55.5],[46,-55.5],[53,-46],[55.5,0],[57.5,61.5],[36,64.6],[6,66.6],[0,67],[-22,67.6],[-46,69],[-51.5,63],[-57,10],[-60,-40]])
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

function more(k,ground,p,data){
  pave(data,ring([[-14,17],[16,17],[27,30],[27,43],[-22,44.5],[-20,32]]));pave(data,ring([[-28,68],[36,65],[36,84],[30.5,87],[25,81.6],[12,81.6],[7.4,86],[8.4,140],[27,140],[32.6,135],[31,87],[37,87],[39.4,146],[-26,148],[-29,90],[-23.4,88],[-21,135],[-17,140.5],[3.4,140],[1,87],[-3,83],[-18,83.6],[-23,88],[-29,88]]))
  k.using({ink:WALL,kind:BRICK},()=>{
    const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o),all=[k,m,o,t]
    pavilion(...all);body(...all);corners(...all);terraces(...all);lodges(...all);bridge(...all);forecourt(...all,ground)
    k.water(MOAT,WATER)
    for(const [u,v,h] of [[-24,24,14],[-18,27,11],[21.5,12,18],[25,17,16]]){const [x,z]=P(u,v);p.tree(x,z,{h,kind:'round',ink:'#48633a'})}
  })
}
/** Dark bricks laid as diamonds, between two places along a face. */
const diamonds=(k,m,f,u0,u1,y0,y1,step=.62)=>m.loose(DARK,PLAIN,()=>{const w=.045,at=(u,y)=>m.spot?m.spot(f,u,.012,y):(([x,z])=>[x,y,z])(f.at(u,.012));for(const s of [-1,1])for(let c=u0-(y1-y0);c<u1+(y1-y0);c+=step){let a=[];for(const y of [y0,y1]){let u=s>0?c+(y-y0):c+(y1-y0)-(y-y0);a.push([u,y])}
  let [[ua,ya],[ub,yb]]=a;const cut=(u,y,U)=>[U,y+(U-u)*s];if(Math.max(ua,ub)<=u0||Math.min(ua,ub)>=u1)continue;if(ua<u0)[ua,ya]=cut(ua,ya,u0);if(ua>u1)[ua,ya]=cut(ua,ya,u1);if(ub<u0)[ub,yb]=cut(ub,yb,u0);if(ub>u1)[ub,yb]=cut(ub,yb,u1);if(yb-ya<.1)continue
  k.quad(at(ua-w,ya),at(ua+w,ya),at(ub+w,yb),at(ub-w,yb))}})
const tall=(rows=6)=>({cols:4,rows,hood:'none',rim:.07,ink:STONE})

function pavilion(k,m,o,t){
  const {loose,block}=m,W=-2.65,E=5.1,V=17.05,M=1.22,Y=14.2
  k.using(story(['Pavilion of the entrance','Eingangspavillon'],['The projecting middle was added in the great changes between 1630 and 1650 and probably rebuilt after the Second World War. Dark bricks form a net of diamonds between blocks of white stone.','Der vorspringende Mittelbau kam bei den großen Umbauten zwischen 1630 und 1650 hinzu und wurde wohl nach dem Zweiten Weltkrieg erneuert. Dunkle Ziegel bilden ein Netz aus Rauten zwischen Blöcken aus weißem Stein.']),()=>{
    const s=south(V,W,E),w=west(W,11.4,V),e=east(E,11.4,V),c=s.c(M),op=[[s.at(c),.05,'round',1.25,3.05,.5,'dark'],...t.framed(s,M,4.15,1.5,3.75,{cross:1,rows:7,cols:4,tooth:.7,hood:'none'}),...t.framed(s,M,9.2,1.5,2.85,{cross:1,rows:6,cols:4,tooth:.7,hood:'none'})]
    k.solid(box(W,10,E,V),-1,Y,{openings:op});loose('#93806a',WOOD,()=>{t.slab(s,[[c-.6,.1],[c-.04,.1],[c-.04,2.3],[c-.6,2.3]],-.3,-.38);t.slab(s,[[c+.04,.1],[c+.6,.1],[c+.6,2.3],[c+.04,2.3]],-.3,-.38)})
    loose(STONE,PLAIN,()=>{m.arch(s,c,.1,2.45,.63,.3,.06,8);for(let i=1;i<6;i++){const a=i/6*Math.PI;k.beam(o.spot(s,c,-.25,2.4),o.spot(s,c+Math.cos(a)*.6,-.25,2.4+Math.sin(a)*.6),.05)}
      for(const [y,h] of [[4,.26],[8.75,.2],[12.75,.24],[13.95,.25]])for(const f of [s,w,e])block(f,0,f.long,y,y+h,.09);block(s,c-.95,c+.95,3.65,4,.3)
      for(const q of [-2.32,2.32]){t.slab(s,Array.from({length:18},(_,i)=>[c+q+Math.sign(Math.cos(i/18*6.2832))*Math.abs(Math.cos(i/18*6.2832))**.65*.42,6.4+Math.sign(Math.sin(i/18*6.2832))*Math.abs(Math.sin(i/18*6.2832))**.65*.86]),.05,-.05);t.slab(s,[[c+q-.36,10],[c+q+.36,10],...t.arcs(c+q,11.6,.72,.36,8)],.05,-.05);block(s,c+q-.12,c+q+.12,5.2,7.65,.03);block(s,c+q-.62,c+q+.62,6.3,6.5,.03);block(s,c+q-.72,c+q+.72,13.15,13.72,.04)}})
    for(const u of [0,s.long]){t.teeth(s,u,u?-1:1,.3,Y-.3,{w:.72,h:.4})}t.teeth(w,w.long,-1,4.2,Y-.3,{w:.6,h:.4});t.teeth(e,0,1,4.2,Y-.3,{w:.6,h:.4})
    for(const q of [-1,1]){const a=c+q*1.55,b=c+q*3.1;for(const [y0,y1] of [[4.3,5.2],[7.65,8.7],[9,9.95],[12,12.7],[1,3.6]])diamonds(k,m,s,Math.min(a,b),Math.max(a,b),y0,y1)}
    // The dome over four sides with its lantern.
    const v0=10.3,cx=M,cz=13.8,R=[[4.25,3.5,Y-.02],[4.08,3.38,14.9],[3.95,3.25,16],[3.7,3.05,17.1],[3.3,2.75,18],[2.6,2.2,18.8],[1.7,1.5,19.35],[.85,.85,19.8]].map(([a,b,y])=>[[cx-a,cz+b],[cx+a,cz+b],[cx+a,cz-b],[cx-a,cz-b]].map(([u,v])=>spotAt(u,y,v)))
    k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<R.length-1;i++)for(let j=0;j<4;j++)o.up(R[i][j],R[i][(j+1)%4],R[i+1][(j+1)%4],R[i+1][j]);k.polygon([...R[0]].reverse())})
    const [x,z]=P(cx,cz);loose('#4c535a',PLAIN,()=>{k.cone(x,z,.92,.82,19.6,20.9,8);k.cone(x,z,1.02,1.02,20.8,20.95,8);k.cone(x,z,1,1.05,22.7,23,8);for(let i=0;i<8;i++){const a=i/8*6.2832,q=[x+Math.sin(a)*.78,z-Math.cos(a)*.78];k.beam([q[0],20.9,q[1]],[q[0],22.8,q[1]],.16)}});loose('#6f6350',PLAIN,()=>k.cone(x,z,.3,.14,21.9,22.35,8))
    k.using({ink:LEAD,kind:PLAIN},()=>{for(const [a,b,y0,y1] of [[1.2,.98,22.98,23.35],[.98,.92,23.35,23.8],[.92,.6,23.8,24.3],[.6,.12,24.3,24.7]])k.cone(x,z,a,b,y0,y1,8)});t.point(x,z,24.6,2.2)
    t.dorm(s,M,Y,{w:1.45,h:1.75,side:.4,foot:.35,head:.3,top:'none',cross:true,deep:2.6,ink:STONE,out:.42});const y=Y+.35+1.75+.3+.18;loose(STONE,PLAIN,()=>{t.slab(s,[[c-.85,y],[c+.85,y],[c+.62,y+.3],[c+.55,y+.7],[c+.38,y+1.02],[c,y+1.2],[c-.38,y+1.02],[c-.55,y+.7],[c-.62,y+.3]],.52,0);const [a,b]=s.at(c,.3);k.cone(a,b,.1,.2,y+1.15,y+1.4,7);k.cone(a,b,.2,.05,y+1.4,y+1.65,7)});loose('#f4f0e4',PLAIN,()=>t.slab(s,Array.from({length:16},(_,i)=>[c+Math.cos(i/16*6.2832)*.42,y+.58+Math.sin(i/16*6.2832)*.42]),.56,.4));loose('#33322f',PLAIN,()=>{for(let i=0;i<12;i++){const a=i/12*6.2832;k.beam(o.spot(s,c+Math.cos(a)*.31,.575,y+.58+Math.sin(a)*.31),o.spot(s,c+Math.cos(a)*.39,.575,y+.58+Math.sin(a)*.39),.04)}k.beam(o.spot(s,c,.58,y+.58),o.spot(s,c+.02,.58,y+.33),.04);k.beam(o.spot(s,c,.58,y+.58),o.spot(s,c+.08,.58,y+.88),.04)})
  })
  k.using(story(['Entrance front','Eingangsfront'],['Behind the middle pavilion and the two corner turrets lies the front from about 1520.','Hinter dem Mittelpavillon und den beiden Ecktürmen liegt die Front aus der Zeit um 1520.']),()=>{
    const op=[];for(const [a,b,u,n] of [[-4.4,W,-3.5,.8],[E,8,6.45,.95]]){const s=south(11.6,a,b),q=[];for(const [y,h] of [[4.8,2.6],[9.1,2.05],[12.15,1.35]])q.push(...t.framed(s,u,y,n,h,{...tall(h>2.5?6:4),tooth:.32}));k.solid(box(a,9,b,11.6),3,14.3,{openings:q});loose(BRICKS,BRICK,()=>{block(s,0,s.long,14,14.35,.28);for(let i=0;i*.36<s.long-.1;i++)block(s,i*.36,i*.36+.18,13.72,14,.2)})}
  })
}

function body(k,m,o,t){
  const {loose,block}=m,W=-10,E=7.6,N=-12.4,S=10.6,Y=14.3
  k.using(story(['Main building','Hauptbau'],['A palace of brick under three slate roofs that stand side by side. It is described as the largest brick building of its department.','Ein Palast aus Backstein unter drei Schieferdächern, die nebeneinander stehen. Er wird als der größte Backsteinbau seines Départements beschrieben.']),()=>{
    const w=west(W,N,S),e=east(E,N,S),n=north(N,W,E),op=[],bay=east(8,-5,3.5),q=[]
    for(const v of [-8.4,-4,1.6,5.5])op.push(...t.framed(w,v,5,1.35,3,{...tall(7),tooth:.34}),...t.framed(w,v,9.75,1.35,2.6,{...tall(6),tooth:.34}));op.push(...t.framed(w,-1.2,4.1,1.3,3.9,{door:1,cols:4,rows:8,hood:'none',rim:.07,tooth:.34}),...t.framed(w,-1.2,9.65,1.3,2.7,{...tall(6),tooth:.34}));loose('#b3b2a8',WOOD,()=>{const c=w.c(-1.2);for(const s of [-.33,.33])block(w,c+s-.31,c+s+.31,9.7,12.3,-.06,-.14)})
    for(const v of [-7.6,5.8])op.push(...t.framed(e,v,4.7,1.4,3.4,{...tall(7),cross:1,cols:2}),...t.framed(e,v,9.7,1.4,2.8,{...tall(6),cross:1,cols:2}));for(const u of [-4.6,-.9,2.8])op.push(...t.framed(n,u,5,1.35,3,{...tall(7),tooth:.34}),...t.framed(n,u,9.75,1.35,2.6,{...tall(6),tooth:.34}))
    k.solid(box(W,N,E,S),3,Y,{openings:op})
    for(const v of [-1.9,.4])q.push(...t.win(bay,v,4.6,1.5,3.7,{cross:1,rows:7,cols:2,hood:'none',rim:.3}),...t.win(bay,v,9.7,1.5,3,{cross:1,rows:6,cols:2,hood:'none',rim:.3}));k.solid(box(4,-5,8,3.5),3,Y,{openings:q});loose(STONE,PLAIN,()=>{const a=bay.c(1.55),b=bay.c(-3.05);for(const u of [a,b])block(bay,u-.14,u+.14,4,13.1,.09);block(bay,a,b,8.5,9.4,.05);block(bay,a-.3,b+.3,13.05,13.25,.16);for(const [v,y] of [[2.55,10.8],[-4,10.8]])block(bay,bay.c(v)-.3,bay.c(v)+.3,y,y+.7,.07)});for(const u of [0,bay.long])t.teeth(bay,u,u?-1:1,4,13.8,{w:.5,h:.4})
    for(const f of [w,e,n,bay])t.belt(f,[[9.3,.18,.08],[Y-.25,.3,.24]],0,f===w?w.c(8.7):f.long);k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(W-.06,N-.06,E+.06,S),3,4.5))
    // Three roofs side by side.
    const O={over:.25};t.along(W,N,E,-5,Y,19.7,{e0:3.9,e1:4.4,mid:-9,...O});t.along(W,-5,8,3.5,Y,22.1,{e0:4.4,e1:4.9,mid:-.7,...O});t.along(W,3.5,E,10.8,Y,19.3,{e0:4.8,e1:3.6,mid:7,...O});for(const [u,v,y] of [[-6.1,-9,19.7],[3.2,-9,19.7],[-5.6,-.7,22.1],[3.1,-.7,22.1],[-5.2,7,19.3],[4,7,19.3]]){const [x,z]=P(u,v);t.point(x,z,y,1.9)}
    for(const [f,l] of [[w,[-8.4,5.5]],[e,[-7.6,5.8]],[n,[-.9]]])for(const v of l)striped(k,m,t,f,v,Y+.05,{w:1.15,h:1.65});for(const [f,l] of [[w,[-4.1,1.5]],[bay,[-3.9,2.4]]])for(const v of l){const c=f.c(v);k.using({ink:STONE,kind:PLAIN},()=>{t.slab(f,[[c-.85,Y],[c+.85,Y],[c+.62,Y+.5],[c+.62,Y+1.1],...t.arcs(c,Y+1.1,1.24,.62,8).slice(1),[c-.62,Y+.5]],.03,-.9)});loose(STONE,PLAIN,()=>m.arch(f,c,Y+1.05,Y+1.05,.36,.2,.12,16,0,360));loose('#26282b',PLAIN,()=>t.slab(f,Array.from({length:12},(_,i)=>[c+Math.cos(i/12*6.2832)*.36,Y+1.05+Math.sin(i/12*6.2832)*.36]),.05,0))}
    for(const [u,v,l,d,y] of [[-1.2,-6.6,1.9,1,20.6],[1.7,-6,1.2,.9,19.6],[-5.2,-7.2,.8,1.2,18.9],[4.2,3.8,1.2,.9,18.6],[4.4,-8.6,.9,1.1,18.6]])chimney(k,m,t,u,v,l,d,14,y);for(const u of [-5,8.05])chimney(k,m,t,u,11.2,1.35,.95,14,20.2);chimney(k,m,t,-4.4,8.9,.8,1.1,15,19)
  })
}
const chimney=(k,m,t,u,v,l,d,y0,y1)=>{t.flue(u,v,l,d,y0,y1);if(d>0){const f=south(v+d/2,u-l/2,u+l/2),g=north(v-d/2,u-l/2,u+l/2);for(const q of [f,g])diamonds(k,m,q,.06,l-.06,Math.max(y0+1.5,16),y1-.7,.45)}}
/** A dormer in stripes of brick and stone. */
const striped=(k,m,t,f,c,y,{w=.85,h=1.35}={})=>{t.dorm(f,c,y,{w,h,side:.36,foot:.3,head:.3,top:'ped',crest:.55,deep:2.2,ink:STONE});const u=f.c?f.c(c):c;m.loose(BRICKS,BRICK,()=>{for(const q of [-1,1])for(let i=0;i<3;i++)m.block(f,u+q*(w/2+.22)-.15,u+q*(w/2+.22)+.15,y+.35+i*.58,y+.64+i*.58,.115)})}

function corners(k,m,o,t){
  const {loose,block}=m
  k.using(story(['Corner turrets','Ecktürme'],['The many-sided turrets at the corners of the front belong to the changes of 1630 to 1650.','Die vieleckigen Türme an den Ecken der Front gehören zu den Umbauten von 1630 bis 1650.']),()=>{
    const E=14.3;for(const [a,b,v0,v1,back] of [[-10,-4.35,8.8,14.4,[[-4.35,9]]],[7.35,12.75,8.1,14.2,[[12.75,9.5],[11.35,8.1],[7.35,8.1]]]]){
      const h=1.35,pts=[[a,v0+(a<0?0:1.4)],[a,v1-h],[a+h,v1],[b-h,v1],[b,v1-h],...(a<0?back.concat([[-4.35,8.8]]).slice(1):[[b,v0+h],[b-h,v0],[a,v0]])],poly=(e=0)=>{const c=[(a+b)/2,(v0+v1)/2];return ring(pts.map(([u,v])=>[u+Math.sign(u-c[0])*e,v+Math.sign(v-c[1])*e]))}
      const c=(a+b)/2,s=south(v1,a+h,b-h),l=F(a,v1-h,a+h,v1),r=F(b-h,v1,b,v1-h),out=a<0?west(a,v0,v1-h):east(b,v0+h,v1-h),op=[]
      if(a<0){op.push(...t.framed(s,c,4.1,1.35,3.4,{...tall(7),tooth:.38}));const f=out;op.push(...t.win(f,10.6,4.1,.95,2.3,{door:'wood',hood:'none',rim:.08}))}else op.push(...t.framed(s,c,4.75,.95,2.65,{...tall(6),tooth:.38}));for(const [y,g] of [[9.05,2.1],[12.05,1.45]])op.push(...t.framed(s,c,y,.95,g,{...tall(g>2?5:4),tooth:.38}));if(a>0)for(const [y,g] of [[4.75,2.65],[9.05,2.1],[12.05,1.45]])op.push(...t.framed(out,(v0+v1)/2,y,.9,g,{...tall(5),tooth:.38}));if(a<0){for(const [y,g] of [[4.9,2.8],[9.3,2]]){t.win(l,l.long/2,y,.65,g,{blind:true,hood:'none',rim:.07});for(const q of [-1,1])t.teeth(l,l.long/2+q*.33,q,y-.1,y+g+.3,{w:.3})}}
      k.solid(poly(),3,E,{openings:op});for(const f of [s,l,r,out])for(const u of [0,f.long])t.teeth(f,u,u?-1:1,4,13.6,{w:.3,h:.62})
      diamonds(k,m,r,.35,r.long-.35,4.3,13.4);diamonds(k,m,l,.35,l.long-.35,a<0?11.8:4.3,13.4);for(const y of [[7.95,8.8],[11.4,11.9]])diamonds(k,m,s,s.long/2-.75,s.long/2+.75,...y)
      loose(BRICKS,BRICK,()=>{k.solid(poly(.12),13.62,13.8);k.solid(poly(.3),14.05,14.35);for(const f of [s,l,r,out])for(let i=0;i*.36<f.long-.1;i++)block(f,i*.36+.05,i*.36+.23,13.8,14.05,.26)})
      // The tall roof over many sides, bent at its foot.
      const cu=c,cv=a<0?11.5:(v0+v1)/2,top=21.1,eight=e=>{const H=(b-a)/2*e,K=(v1-cv)*e,q=h*e;return [[-H,K-q],[-H+q,K],[H-q,K],[H,K-q],[H,-K+q],[H-q,-K],[-H+q,-K],[-H,-K+q]].map(([u,v])=>[cu+u,cv+v])},lay=[[1.14,E+.02],[.86,E+1.2],[.36,E+4.4],[.02,top]];k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<3;i++){const A=eight(lay[i][0]).map(([u,v])=>spotAt(u,lay[i][1],v)),B=eight(lay[i+1][0]).map(([u,v])=>spotAt(u,lay[i+1][1],v));for(let j=0;j<8;j++)o.up(A[j],A[(j+1)%8],B[(j+1)%8],B[j])}});const [x,z]=P(cu,cv);loose(LEAD,PLAIN,()=>k.cone(x,z,.3,.08,top-1,top+.3,8));t.point(x,z,top+.1,2)
      striped(k,m,t,s,c,E+.1);if(a>0)striped(k,m,t,out,(v0+v1)/2,E+.1);else striped(k,m,t,out,11.3,E+.1)
    }
  })
  k.using(story(['Round towers','Rundtürme'],['The two round towers were added around 1520, when the front got its grotesques and medallions.','Die beiden Rundtürme kamen um 1520 hinzu, als die Front ihre Grotesken und Medaillons erhielt.']),()=>{
    for(const [u,v,r,E,top,list,out] of [[-10.7,-14.1,3.4,15.6,24,[[252,4.8,.7,2.5,{...tall(5),rim:.22}],[252,9.95,.7,2.2,{...tall(5),rim:.22}],[330,5,.7,2.4,{...tall(5),rim:.22}],[330,9.95,.7,2.2,{...tall(5),rim:.22}],[218,7.9,.25,.6,{slit:1}]],[200,290,20]],[9.4,-13.3,3.35,14.6,21.4,[[75,4.8,.7,2.4,{...tall(5),rim:.22}],[75,9.9,.7,2.2,{...tall(5),rim:.22}],[20,4.8,.7,2.4,{...tall(5),rim:.22}],[20,9.9,.7,2.2,{...tall(5),rim:.22}]],[60,330]]]){
      const [x,z]=t.tower(u,v,r,3,E,list,{n:40,ink:WALL,kind:BRICK});k.using({ink:ROUGH,kind:RUBBLE},()=>k.cone(x,z,r+.05,r+.04,3,4.9,40));loose(STONE,PLAIN,()=>{k.cone(x,z,r+.02,r+.09,9.3,9.5,40);k.cone(x,z,r+.02,r+.1,E-1.4,E-1.2,40);k.cone(x,z,r+.02,r+.32,E-.3,E+.02,40)})
      o.bell(x,z,[[r+.45,E],[r*.93,E+.8],[r*.62,E+(top-E)*.36],[r*.3,E+(top-E)*.68],[.08,top]],{n:40});t.point(x,z,top-.1,2);for(const b of out){const f=side(x,z,r-.1,bear(b),1.8);striped(k,m,t,f,.9,E+.1,{w:.6,h:1.3})}
    }
  })
}
/** A wall along places [u, v]. */
const rampart=(k,pts,y0,y1,w=.7)=>{for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2],d=[(b[0]-a[0])/l*w/2,(b[1]-a[1])/l*w/2];k.solid(ring([[a[0]-d[0]+n[0],a[1]-d[1]+n[1]],[b[0]+d[0]+n[0],b[1]+d[1]+n[1]],[b[0]+d[0]-n[0],b[1]+d[1]-n[1]],[a[0]-d[0]-n[0],a[1]-d[1]-n[1]]]),y0,y1)}}

function terraces(k,m,o,t){
  const {loose,block}=m
  k.using(story(['Terrace of the entrance','Eingangsterrasse'],['The terrace towards the forecourt was rebuilt in the 19th century in Gothic taste. Four open arches and a door stand below its balustrade.','Die Terrasse zum Vorhof wurde im 19. Jahrhundert in gotischem Geschmack erneuert. Unter der Balustrade öffnen sich vier Bögen und eine Tür.']),()=>{
    for(const [a,b,l] of [[-13,-2.65,[-7.3,-3.75]],[5.1,14.7,[6.2,10.4]]]){const s=south(17,a,b),op=l.map(u=>[s.at(s.c(u)),.05,'pointed',1.3,3.15,2,'wall']);k.using({ink:'#bd9284',kind:PLAIN},()=>k.solid(box(a,a<0?11:7.6,b,17),-1,4,{openings:op}));loose(STONE,PLAIN,()=>{block(s,0,s.long,3.82,4.08,.18);for(const u of l){const c=s.c(u);for(const q of [-1,1]){t.teeth(s,c+q*.65,q,.1,2.2,{w:.42,h:.34,out:.04});for(let i=0;i<4;i++){const p=j=>{const y=j/4;return o.spot(s,c+q*(.8-(.8*y*y)),.03,2.1+1.32*Math.sin(y*1.45))};k.beam(p(i),p(i+1),.34,.1)}}}});for(const u of [0,s.long])t.teeth(s,u,u?-1:1,.1,3.8,{w:.5,h:.4})
      const rail=(f,u0,u1)=>{loose(STONE,PLAIN,()=>{block(f,u0,u1,4.08,4.2,-.05,-.3);block(f,u0,u1,4.82,4.98,-.02,-.33);const n=Math.round((u1-u0)/.3);for(let i=0;i<n;i++){const [x,z]=f.at(u0+(i+.5)*(u1-u0)/n,-.18);k.cone(x,z,.06,.1,4.2,4.42,6);k.cone(x,z,.1,.05,4.42,4.82,6)}for(let u=u0;u<=u1+.01;u+=(u1-u0)/3)block(f,Math.max(u0,u-.2),Math.min(u1,u+.2),4.08,5.02,0,-.36)});loose('#55585a',IRON,()=>{for(let i=0;i<4;i++){const [x,z]=f.at(u0+.2+i*(u1-u0-.4)/3,-.18);k.cone(x,z,.09,.2,5.02,5.3,7)}})};rail(s,0,s.long);const f=a<0?west(a,11,17):east(b,7.6,17);rail(f,.2,f.long-.2)}
    loose('#5b763f',LEAVES,()=>{for(const [a,b] of [[-12.5,-9],[-6.3,-4.7],[7.4,9.2],[11.5,14.5]])k.solid(box(a,17.1,b,18.2),0,1.1)});loose(STONE,PLAIN,()=>{for(let i=0;i<2;i++)k.solid(box(-.6-i*.4,17,3.1+i*.4,18+i*.5),-.6,.22-i*.14)})
    loose('#587a3e',LEAVES,()=>{for(const u of [-9.6,-5.5,-1.6,4,8.2,12.8]){const [x,z]=P(u,19.2);k.cone(x,z,.5,.8,.8,1.5,9);k.cone(x,z,.8,.35,1.5,2.2,9)}});loose('#e6e2d6',WOOD,()=>{for(const u of [-9.6,-5.5,-1.6,4,8.2,12.8])k.solid(box(u-.35,18.85,u+.35,19.55),-.3,.6)})
  })
  k.using(story(['Two terraces','Zwei Terrassen'],['The mound of the old castle, attested since 980, was levelled into two terraces above the moat. Small lookouts stand at their corners.','Die Motte der alten Burg, seit 980 bezeugt, wurde zu zwei Terrassen über dem Graben eingeebnet. An den Ecken stehen kleine Wachthäuschen.']),()=>{
    k.using({ink:ROUGH,kind:RUBBLE},()=>{rampart(k,[[-13,11.2],[-26.2,11.2],[-26.4,-24.4],[23.8,-24.4],[25.2,7.6],[14.7,7.6]],-1.5,3.95,1.2);rampart(k,[[-31.2,33],[-31.2,14],[-36.4,13],[-38.6,-33.8],[34.8,-33.8],[36.4,9.6],[31,9.6],[30.6,29.5]],-5,.05,1.2);rampart(k,[[-22.4,45],[0.6,43.6]],-5,.45,.7);rampart(k,[[5.6,43.2],[27.4,42.8]],-5,.45,.7);k.solid(box(35.6,8.8,37.2,10.4),-5,1)})
    for(const [u,v] of [[-37.6,-32.8],[-35.2,13.2]]){const r=e=>box(u-1-e,v-1-e,u+1+e,v+1+e),s=south(v+1,u-1,u+1);k.solid(r(0),-5,2,{openings:[[s.at(1),.5,'rect',.6,1,.3,'dark']]});loose(STONE,PLAIN,()=>k.solid(r(.12),1.85,2.05));const q=(e,y)=>[[-e,e],[e,e],[e,-e],[-e,-e]].map(([a,b])=>spotAt(u+a,y,v+b)),L=[[1.25,2.04],[1.1,2.6],[.75,3.1],[.3,3.45],[.05,3.8]].map(a=>q(...a));k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++)o.up(L[i][j],L[i][(j+1)%4],L[i+1][(j+1)%4],L[i+1][j])});const [x,z]=P(u,v);t.point(x,z,3.7,.6)}
  })
}

function lodges(k,m,o,t){
  const {loose}=m
  k.using(story(['Two pavilions at the water','Zwei Pavillons am Wasser'],['Two houses of brick rise straight from the moat on both sides of the court.','Zwei Häuser aus Backstein steigen zu beiden Seiten des Hofs direkt aus dem Graben.']),()=>{
    for(const [a,b,v0,v1] of [[-32.9,-23.7,33.5,49.8],[27.2,36.5,30,46.1]]){
      const E=6.7,out=a<0?west(a,v0,v1):east(b,v0,v1),inn=a<0?east(b,v0,v1):west(a,v0,v1),s=south(v1,a,b),n=north(v0,a,b),op=[],M=(a+b)/2,z=q=>v0+(q+.5)/5*(v1-v0),W={cols:2,rows:4,hood:'none',rim:.16}
      for(let i=0;i<5;i++){op.push(...t.win(out,z(i),.6,1.05,1.7,W),...t.win(out,z(i),4.1,1.05,1.55,W));op.push(...(i===2?t.win(inn,z(i),.0,1.2,2.4,{door:'wood',leaf:RED,hood:'none',rim:.16}):t.win(inn,z(i),.6,1.05,1.7,W)),...t.win(inn,z(i),4.1,1.05,1.55,W))}op.push(...t.win(s,M,4.1,1,1.5,W),...t.win(n,M,4.1,1,1.5,W))
      k.solid(box(a,v0,b,v1),-1,E,{openings:op});k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(a-.35,v0-.2,b+.35,v1+.35),-5,-.7));for(const f of [s,n]){t.end(f,E-.1,9.7);t.belt(f,[[3.2,.18,.08]]);loose(STONE,PLAIN,()=>m.arch(f,f.long/2,7.8,7.8,.28,.16,.06,14,0,360));loose('#2b2c2e',PLAIN,()=>t.slab(f,Array.from({length:10},(_,i)=>[f.long/2+Math.cos(i/10*6.2832)*.28,7.8+Math.sin(i/10*6.2832)*.28]),.03,-.02));for(const u of [0,f.long])t.teeth(f,u,u?-1:1,-.6,E-.3,{w:.5,h:.42})}for(const f of [out,inn]){t.belt(f,[[3.2,.18,.08],[E-.22,.22,.18]]);for(const u of [0,f.long])t.teeth(f,u,u?-1:1,-.6,E-.3,{w:.5,h:.42})}
      t.across(a,v0,b,v1,E,9.9,{ends:.1});for(const v of [v0+.6,v1-.6])t.flue(M,v,1.4,.8,8.8,11.6);loose('#aeb8be',PLAIN,()=>{for(const q of [.32,.5,.68]){const v=v0+q*(v1-v0),g=a<0?1:1,y=u=>E+(b-u)/(b-M)*3.2;k.quad(...[[M+1.1,v+.45],[M+2.1,v+.45],[M+2.1,v-.45],[M+1.1,v-.45]].map(([u,w])=>spotAt(u,y(u)+.1,w)))}})
    }
  })
}

function bridge(k,m,o,t){
  const {loose,block}=m
  k.using(story(['Bridge and moat','Brücke und Graben'],['A stone bridge leads over the wide moat, which the Sauldre feeds.','Eine Steinbrücke führt über den breiten Graben, den die Sauldre speist.']),()=>{
    k.using({ink:ROUGH,kind:RUBBLE},()=>{const w=askew([1,43],[1.2,67.4]),L=w.long,xs=[-9,-4.5,0,4.5,9],hole=c=>[...Array.from({length:9},(_,i)=>{const a=Math.PI*(1-i/8);return [c+Math.cos(a)*1.55,-2.9+Math.sin(a)*1.5]}).reverse(),[c-1.55,-4.9],[c+1.55,-4.9]];k.plate(w.frame(L/2,-2.2),[[-L/2,-5],[L/2,-5],[L/2,-.35],[-L/2,-.35]],xs.map(hole),4.4);for(const u of [1.1,5.5])rampart(k,[[u,43],[u+.2,67.4]],-.4,.05,.5)});loose('#c5b89d',CLOTH,()=>k.lid(ring([[1.3,42.8],[5.4,42.8],[5.6,68],[1.5,68]]),-.3))
    k.using({ink:ROUGH,kind:RUBBLE},()=>{rampart(k,[[-22,67.6],[.8,67.4]],-5,-.6,.7);rampart(k,[[5.8,67],[36,64.8]],-5,-.6,.7)})
  })
}

function forecourt(k,m,o,t,ground){
  const {loose,block}=m,G=-1.2,T=4.4
  k.using(story(['Outbuildings','Wirtschaftsgebäude'],['Two long ranges with a pavilion at each end frame the forecourt. They belong to the works of the 17th century.','Zwei lange Trakte mit je einem Pavillon an den Enden rahmen den Vorhof. Sie gehören zu den Bauten des 17. Jahrhunderts.']),()=>{
    for(const [A,B,top,pavs,s] of [[[-39.8,-30.3,94.5],[-37.6,-28.2,142.5],[11.6,11.4],[[-40,-30.2,86.6,95],[-37.4,-26.8,142,150.4]],1],[[37.4,46.6,91.6],[39.4,48.4,141.5],[10.4,8.6],[[36.6,46.6,84.6,92.2],[39.6,49.4,141,148.4]],-1]]){
      const nw=[A[0],A[2]],ne=[A[1],A[2]],sw=[B[0],B[2]],se=[B[1],B[2]],inn=s>0?askew(se,ne):askew(nw,sw),out=s>0?askew(nw,sw):askew(se,ne),op=[],at=q=>A[2]+(B[2]-A[2])*q,rim={hood:'none',rim:.14},Y=3.6
      for(const [q,d] of [[.05,1],[.12,0],[.2,0],[.29,2],[.42,0],[.53,2],[.62,1],[.69,1],[.8,0],[.94,1]])op.push(...(d===2?t.win(inn,at(q),G+.1,2.2,2.7,{...rim,door:'wood',round:true,leaf:RED}):d?t.win(inn,at(q),G+.1,1.15,2.4,{...rim,door:'wood',leaf:RED}):t.win(inn,at(q),G+1.2,.95,1.35,{...rim,cols:2})));for(const q of [.1,.3,.5,.7,.9])op.push(...t.win(out,at(q),G+1.4,.8,1,{...rim,cols:2}))
      k.solid([nw,sw,se,ne].map(q=>P(...q)),-3,Y,{openings:op});for(const f of [inn,out])t.belt(f,[[Y-.25,.25,.22]])
      {const mA=(A[0]+A[1])/2,mB=(B[0]+B[1])/2,R=spotAt(mA,top[0],A[2]),S=spotAt(mB,top[1],B[2]),Z=[ne,se,sw,nw].map(([u,v])=>spotAt(u,Y,v));const ov=([x,y,z],M)=>{const d=Math.hypot(x-M[0],z-M[2]);return [x+(x-M[0])/d*.3,y-.35,z+(z-M[2])/d*.3]};k.using({ink:SLATES,kind:SLATE},()=>{o.up(ov(Z[1],S),ov(Z[0],R),R,S);o.up(ov(Z[3],R),ov(Z[2],S),S,R)});loose(LEAD,PLAIN,()=>k.beam([R[0],R[1]+.04,R[2]],[S[0],S[1]+.04,S[2]],.26,.2))}
      for(const q of [.11,.25,.74,.9])t.dorm(inn,at(q),Y-.05,{w:.85,h:1.3,side:.35,foot:.3,head:.2,top:'ped',crest:.6,ink:'#d0bda4',deep:1.8});for(const q of [.035,.965])t.dorm(inn,at(q),Y-.05,{w:.55,h:.9,side:.25,foot:.35,head:.2,top:'arc',crest:.4,ink:'#d0bda4',deep:1.4,round:true})
      for(const [a,b,c,d] of pavs){const f=[south(d,a,b),north(c,a,b),east(b,c,d),west(a,c,d)],op=[],H=6.2,mu=(a+b)/2,mv=(c+d)/2;f.forEach((g,i)=>{const c0=i<2?mu:mv,hidden=(i===0&&c<100)||(i===1&&c>100);if(!hidden)op.push(...t.win(g,c0,2.9,1.15,1.9,{...rim,cols:4,rows:5,ink:'#c9b39b'}));if(!hidden)op.push(...(i===(s>0?2:3)?t.win(g,c0,G+.1,1.2,2.4,{...rim,door:'wood',leaf:RED}):t.win(g,c0,G+1,.8,1.3,{...rim,cols:2,ink:'#c9b39b'})))})
        k.solid(box(a,c,b,d),-3,H,{openings:op});for(const g of f)t.belt(g,[[H-.25,.28,.25]]);const L=d-c,y=14.2;o.hip([P(b,d),P(a,d),P(a,c),P(b,c)],P(mu+.9,mv),P(mu-.9,mv),H,y,{over:.3});for(const u of [mu-.9,mu+.9]){const [x,z]=P(u,mv);t.point(x,z,y,1.2)}t.flue(mu-1.6*s,c<100?d-1.4:c+1.4,.9,1.3,9,13.6)}
    }
  })
  k.using(story(['Gate and railing','Tor und Gitter'],['A long railing on a low wall closes the forecourt towards the village.','Ein langes Gitter auf einer niedrigen Mauer schließt den Vorhof zum Dorf hin ab.']),()=>{
    k.using({ink:ROUGH,kind:RUBBLE},()=>{rampart(k,[[-26.6,147.4],[3,147]],-2,-.4,.6);rampart(k,[[8.6,146.8],[39.6,146.4]],-2,-.4,.6)});loose(STONE,ASHLAR,()=>{for(const u of [3,8.6,-14,-15.8,28]){k.solid(box(u-.4,146.5,u+.4,147.4),-2,u===3||u===8.6?2.6:1.2)}});loose('#55585a',IRON,()=>{for(const u of [3,8.6]){const [x,z]=P(u,146.95);k.cone(x,z,.25,.45,2.6,3,9);k.cone(x,z,.45,.3,3,3.35,9)}
      const bar=(a,b,va,vb,y0,y1,n)=>{for(let i=0;i<=n;i++){const u=a+(b-a)*i/n,v=va+(vb-va)*i/n;k.beam(spotAt(u,y0,v),spotAt(u,y1,v),.045)}for(const y of [y0+.25,y1-.25])k.beam(spotAt(a,y,va),spotAt(b,y,vb),.05)};bar(-26.4,2.6,147.4,147,-.45,1.2,110);bar(9,39.4,146.8,146.4,-.45,1.2,115);bar(3.4,8.2,147,146.9,-.95,2.1,26)})
    loose('#3f5a33',LEAVES,()=>{for(const u of [.7,10.5]){const [x,z]=P(u,138.5);k.cone(x,z,2.7,2.9,-1.2,.4,14);k.cone(x,z,2.9,2.3,.4,2.2,14);k.cone(x,z,2.3,1.2,2.2,3.7,14);k.cone(x,z,1.2,.2,3.7,4.3,14)}})
  })
}

export const castle=surveyed({
  id:'ferteimbault',name:['Château de La Ferté-Imbault','Schloss La Ferté-Imbault'],place:['La Ferté-Imbault, France','La Ferté-Imbault, Frankreich'],spot:[1.9575,47.3877],zero:101,survey:200,office:'fr',park:160,reach:230,woods:[60,0.25],themes:[['5',['Renaissance','Renaissance']]],
  clear:(x,z)=>Math.hypot(x,z)>190||clearOf([...BARE,MOAT,ring([[-30,66],[37,64],[37,86],[-30,88]])])(x,z),
  level:[[TERR,3.75],[ISLE,(x,z,y)=>Math.min(-.35,Math.max(y,-.8))],[MOAT,(x,z,y)=>Math.min(y,BED)]],
  look:{loose:true,wall:['#d6c8b4',6],trim:'#e2d8c4',roof:[TILE,TILES],windows:{wide:0.95,high:1.3,every:4,story:2.9},parts:[]},
  more,
  about:['The ground, the terraces and the outlines and heights of the buildings come from the laser survey of the French mapping agency. The entrance front, the west side and the ranges at the forecourt are drawn by hand after photographs, to about half a metre. The laser missed the tips of the tower roofs; their heights are taken from photographs. The east side is known only from aerial pictures. Estimated are the garden front, the backs of the ranges and some windows. The water level is taken from the banks. The inside is not shown.','Gelände, Terrassen sowie Umrisse und Höhen der Bauten stammen aus der Laservermessung des französischen Kartenamts. Eingangsfront, Westseite und die Trakte am Vorhof sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Die Spitzen der Turmdächer hat der Laser nicht erfasst; ihre Höhen sind aus Fotografien genommen. Die Ostseite ist nur aus Luftbildern bekannt. Geschätzt sind die Gartenfront, die Rückseiten der Trakte und einige Fenster. Der Wasserstand ist von den Ufern genommen. Das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The palace on its terraces, with moat, bridge, pavilions and outbuildings.','Der Palast auf seinen Terrassen, mit Graben, Brücke, Pavillons und Wirtschaftsgebäuden.']]],
  mini:{view:[spotAt(0,8,4),bear(200),24,120],foot:-6},home:[spotAt(0,8.5,10),bear(190),15,74],cover:[spotAt(1,9,12),bear(196),6,58],
  sights:[[['Entrance front','Eingangsfront'],spotAt(1.2,9,17),bear(180),5,34],[['West side and terraces','Westseite und Terrassen'],spotAt(-10,8,-1),bear(258),10,46],[['Garden side','Gartenseite'],spotAt(0,8,-10),bear(325),12,62],[['Pavilions and bridge','Pavillons und Brücke'],spotAt(2,1,44),bear(222),14,62],[['Forecourt','Vorhof'],spotAt(4,4,100),bear(180),12,80],[['From above','Von oben'],spotAt(2,0,40),bear(212),42,190]],
  story:[['A mound with a castle is attested here since 980. The palace of today still looks like a fortified house, and the mound was levelled into two terraces.','Eine Motte ist hier seit 980 bezeugt. Der heutige Palast wirkt noch immer wie ein festes Haus, und die Motte wurde zu zwei Terrassen eingeebnet.'],
    ['Around 1520 the front was decorated with grotesques and medallions, and two round towers were added. The castle was ruined in 1562.','Um 1520 wurde die Front mit Grotesken und Medaillons geschmückt, und zwei Rundtürme kamen hinzu. 1562 wurde das Schloss verwüstet.'],
    ['Between 1630 and 1650 it was greatly changed: a projecting middle, many-sided turrets, outbuildings and two low wings, which were gone by 1832.','Zwischen 1630 und 1650 wurde es stark verändert: ein vorspringender Mittelbau, vieleckige Türme, Wirtschaftsgebäude und zwei niedrige Flügel, die 1832 verschwunden waren.'],
    ['The castle has been a protected monument since 1989.','Seit 1989 steht das Schloss unter Denkmalschutz.']],
  sources:[['French ministry of culture: Château de La Ferté-Imbault (POP, PA00098437)','https://pop.culture.gouv.fr/notice/merimee/PA00098437'],['Val de Loire tourism: Château de La Ferté-Imbault','https://loirevalley-france.co.uk/cultural-sites/chateau-de-la-ferte-imbault']]
})
