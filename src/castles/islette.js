import {pave,surveyed} from './survey.js'
import {drum,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,IRON,LEAVES,PLAIN,RUBBLE,SLATE,TILES,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the house to the east, v from the wood
// through the house to the garden in the south. The zero lies 41 m above the sea, on the gravel; the Indre is 1.3 m lower.
const D=turned(0,0,87.3),{P,F,box,ring,bear}=D
const WALL='#d9ceb4',STONE='#e2d8c0',SHADE='#c8bca0',PANE='#8a6a58',SLATES='#5a6067',LEAD='#7a8289',BRICKS='#a87c6a',ROUGH='#b3a792',DARK='#33312f',OAK='#6f6252',WATER=-1.3,BED=-2.6
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-32,-16],[28,-17],[28,16],[-32,16]],[[33,-14],[51,-15],[52,12],[34,13]],[[20,-184],[30.5,-184],[30.5,-170],[20,-170]]]
const MILL=ring([[36.4,-11],[46.8,-11],[46.8,-2.4],[49.8,-2.4],[49.8,4.6],[47.4,6],[43.8,12.6],[39,5],[36.4,4.6]]),BAR=ring([[39,-27],[41,-27.4],[44.6,-21],[45,-17],[46.6,-11],[36.6,-11],[38,-15],[41,-17],[39,-22]])
const RIVER=ring([[5,-67],[7,-64],[21,-46],[29,-34],[30.4,-30],[31,-23],[32.6,-1],[33.6,4],[35,8],[35,19],[32.6,26],[29.6,37],[25.6,49],[21.6,59],[20.6,67],[19.6,77],[19.6,92],[70,95],[70,83],[60,60],[60,30],[97,17],[92,4],[90,-17],[83,-27],[64,-39],[57,-47],[42,-63],[34,-75],[24,-86]])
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

function more(k,ground,p,data){
  pave(data,ring([[-32,-19],[18,-26],[29,-31],[30.4,-10],[26,-3],[32.6,2],[33.4,15],[27,16],[25,14],[-35.6,14],[-38.6,0],[-37,-10]]));pave(data,ring([[23.6,14],[27.6,14],[12.4,80],[9.4,80]]))
  k.using({ink:WALL,kind:PLAIN},()=>{
    const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o),all=[k,m,o,t]
    house(...all);gallery(...all);towers(...all);wing(...all);turret(...all);mill(...all);water(...all);garden(...all)
    k.water(RIVER,WATER)
    for(const [u,v,h] of [[-52,8,22],[-36,24,20]]){const [x,z]=P(u,v);p.tree(x,z,{h,kind:'round',ink:'#48633a'})}
  })
}
const W=-22.3,E=17.5,N=-11,S=.6,EAVE=16.2,BELTS=[3,4,7,9.05]
const lit=(o={})=>({cross:1,rows:4,cols:4,hood:'none',rim:.12,...o}),COLS=[-17.2,-10.7,-3.8,2.8,12.1]
/** Stones in a chequer on a wall of brick. */
const chequer=(k,m,f,u0,u1,y0,y1,{w=.62,h=.44,ink=STONE,out=.014,gaps=[]}={})=>m.loose(ink,PLAIN,()=>{const n=Math.round((u1-u0)/w),W=(u1-u0)/n;for(let j=0;y0+j*h<y1-.1;j++)for(let i=j%2;i<n;i+=2){const a=u0+i*W,b=a+W,y=y0+j*h,Y=Math.min(y1,y+h);if(gaps.some(([p,q,r,s])=>b>p&&a<q&&Y>r&&y<s))continue;k.quad(...[[a,y],[b,y],[b,Y],[a,Y]].map(([u,v])=>{const [x,z]=f.at(u,out);return [x,v,z]}))}})

function house(k,m,o,t){
  const {loose,block}=m
  k.using(story(['Main building','Hauptbau'],['The long house of three storeys was built around 1530 for René de Maillé. Double bands of stone run between the storeys, and stone crosses divide the windows.','Das lange Haus mit drei Geschossen entstand um 1530 für René de Maillé. Doppelte Bänder aus Stein laufen zwischen den Geschossen, und steinerne Kreuze teilen die Fenster.']),()=>{
    const s=south(S,W,E),n=north(N,W,E),w=west(W,N,S),e=east(E,N,S),op=[],d=s.c(5.4)
    for(const u of COLS)op.push(...t.win(s,u,.45,1.65,2,lit()),...t.win(s,u,4.15,1.7,2.75,lit({rows:5})),...t.win(s,u,9.2,1.65,2.45,lit()))
    op.push([s.at(d),.05,'segment',2.1,2.25,.6,'door'])
    loose(STONE,PLAIN,()=>{m.arch(s,d,1.6,1.6,1.08,.3,.08,10);for(const q of [-1,1]){block(s,d+q*1.35-.2,d+q*1.35+.2,.05,3.1,.12);block(s,d+q*1.12-.13,d+q*1.12+.13,3.2,6.1,.22)}block(s,d-1.7,d+1.7,2.95,3.25,.28);block(s,d-1,d+1,3.3,5.4,.08);block(s,d-1.1,d+1.1,5.3,5.5,.2);t.slab(s,[[d-.8,5.5],[d+.8,5.5],[d+.35,5.8],[d,6.25],[d-.35,5.8]],.12,-.02)})
    loose(SHADE,PLAIN,()=>{t.slab(s,Array.from({length:14},(_,i)=>[d+Math.cos(i/14*6.2832)*.72,4.3+Math.sin(i/14*6.2832)*.8]),.14,.02);t.slab(s,[[d,3.8],[d+.36,4.2],[d+.36,4.8],[d-.36,4.8],[d-.36,4.2]],.2,.02)})
    loose('#d0c4a6',PLAIN,()=>{const u=s.c(-.4);block(s,u-.85,u+.85,4.2,6.2,.02);t.slab(s,t.arcs(u,6.2,1.1,.5,8),.02,-.02);block(s,u-.03,u+.03,5.5,6.4,.12)})
    for(const u of [-12.5,-6.5,.5,11.4])op.push(...t.win(n,u,4.15,1.5,2.6,lit({rows:5})),...t.win(n,u,9.2,1.5,2.4,lit()),...t.win(n,u,13.4,1.5,1.7,lit({rows:3})));for(const u of [-12.5,.5])op.push(...t.win(n,u,.6,1.4,1.8,lit()));for(const [u,l] of [[9.4,1.9],[-7.6,1.7]]){op.push([n.at(n.c(u)),.05,'round',l,2.6,.5,'door']);loose(STONE,PLAIN,()=>m.arch(n,n.c(u),.05,2.65-l/2,l/2,.3,.1,10))}
    op.push(...t.win(e,-5.6,.4,1.5,2.2,lit()),...t.win(e,-5.6,4.15,1.5,2.8,lit({rows:5})),...t.win(e,-5.6,9.2,1.5,2.5,lit()),...t.win(w,-6.6,1.5,1.2,1.6,lit({cross:0})),...t.win(w,-6.6,4.15,1.6,2.8,lit({cross:0,rows:6})),...t.win(w,-6.6,9.2,1.6,2.5,lit()))
    k.solid(box(W,N,E,S),-1,13.2,{openings:op.filter(q=>q[1]<13)});k.solid(box(W,N,E,-4),13.2,EAVE,{openings:op.filter(q=>q[1]>13)})
    for(const f of [s,n,e,w]){const g=y=>[[y-.1,.18,.1]];for(const y of BELTS){if(f===s&&y===4)for(const [a,b] of [[0,d-1.4],[d+1.4,f.long]])t.belt(f,g(y),a,b);else if(y===3&&f===s)for(const [a,b] of [[0,d-1.7],[d+1.7,f.long]])t.belt(f,g(y),a,b);else t.belt(f,g(y))}}
    t.belt(n,[[12.7,.18,.1],[EAVE-.3,.3,.26]]);loose(STONE,PLAIN,()=>{for(const f of [n])for(const u of [-12.5,-6.5,.5,11.4])for(const q of [-1,1])block(f,f.c(u)+q*1.05-.09,f.c(u)+q*1.05+.09,12.5,15.8,.16)})
    k.using({ink:ROUGH},()=>k.solid(box(W-.1,N-.1,E+.1,S+.1),-1,.3))
    t.along(-22.95,N,18.05,1.15,EAVE,25,{e0:5.4,e1:4.9,mid:-4.9,over:.3});for(const u of [-17.5,13.1]){const [x,z]=P(u,-4.9);t.point(x,z,25,2.2)}
    // Small roofs that join the towers.
    for(const [a,b,c,d] of [[-23.4,1.2,-18.6,-4.2],[18.2,1.4,14.4,-4]]){const [x0,x1]=[Math.min(a,c),Math.max(a,c)];o.hip([P(x1,b+1),P(x0,b+1),P(x0,d),P(x1,d)],P((a+c)/2,-3.6),P((a+c)/2,1.2),16.4,19.6,{over:0,gables:[1,1]})}
    for(const [u,v,l,q,y0,y1] of [[-8.3,-4.6,1.2,2.3,21,26.8],[7.1,-5.2,2.1,1.7,21,27],[-17,-8.7,1.2,1.9,17,22.6]])t.flue(u,v,l,q,y0,y1)
    loose('#565c62',PLAIN,()=>{for(const [y,z] of [[19.2,-1.25],[22.6,-2.95]])for(let i=0;i<14;i++){const [x,,q]=spotAt(-15.6+i*2.05,0,z);k.cone(x,q,.16,.02,y-.1,y+.5,4)}})
  })
}
/** The crown on brackets: windows, square holes and slits. */
function gallery(k,m,o,t){
  const {loose,block}=m,Y=13.2,X=.55
  k.using(story(['Walk behind the wall','Wehrgang'],['A walk on brackets with openings to drop stones runs around the house and the towers. The gables of its dormers were shortened in the early 19th century.','Ein Wehrgang auf Konsolen mit Wurfschächten umgibt Haus und Türme. Die Giebel seiner Gauben wurden im frühen 19. Jahrhundert gekürzt.']),()=>{
    const s=south(S+X,W-X,E+X),w=west(W-X,-9.4,S+X),e=east(E+X,-9.4,S+X),op=[],hole=(f,c)=>op.push([f.at(f.c(c)),14.75,'rect',.5,.7,.35,'dark']),slot=(f,c)=>loose(DARK,PLAIN,()=>{block(f,f.c(c)-.035,f.c(c)+.035,14.3,15.5,.012);block(f,f.c(c)-.09,f.c(c)+.09,14.15,14.32,.012)})
    for(const u of COLS)op.push(...t.win(s,u,14.45,1.6,1.05,lit({cross:0,rows:2,rim:.1})));for(const u of [-14.8,-13.1,-8.2,-6.5,-1.3,.4,5,6.8,8.5,10.1])hole(s,u);for(const u of [-15.6,-14,-12.3,-9,-7.3,-5.7,-2,-.4,1.2,4.2,5.9,7.6,9.3])slot(s,u)
    op.push(...t.win(w,-6.3,14.45,1.4,1.05,lit({cross:0,rows:2,rim:.1})),...t.win(e,-5.4,14.45,1.4,1.05,lit({cross:0,rows:2,rim:.1})));for(const f of [w,e]){hole(f,-8.2);slot(f,-7.5);slot(f,-8.9)}
    k.solid(box(W-X,-9.4,E+X,S+X),Y,EAVE,{openings:op});k.using({ink:SHADE},()=>k.lid(box(W-X,-9.4,E+X,S+X),Y+.01));t.belt(s,[[EAVE-.28,.28,.12],[Y-.02,.14,.08]]);for(const f of [w,e])t.belt(f,[[EAVE-.28,.28,.12],[Y-.02,.14,.08]])
    k.using({ink:STONE},()=>k.corbels(box(W,-9.4,E,S),Y-1,{out:X,high:1,wide:.28,every:.62}));loose(DARK,PLAIN,()=>{for(const [f,l] of [[south(S,W,E),E-W]])for(let i=0;i<Math.floor(l/.62);i++)block(f,i*.62+.4,i*.62+.56,Y-.3,Y-.02,.3)});loose(SHADE,PLAIN,()=>{for(let i=0;i<Math.floor((s.long-10)/.62);i++)block(s,5+i*.62,5.3+i*.62,Y+.2,Y+.5,.03)})
    loose(STONE,PLAIN,()=>{for(const u of COLS)for(const q of [-1,1])block(s,s.c(u)+q*1.05-.09,s.c(u)+q*1.05+.09,Y+.1,EAVE-.25,.12)})
  })
}

function towers(k,m,o,t){
  const {loose}=m,r=6.1,R=6.62,Y=13.7,top=16.7
  const one=(u,v,windows,small,crown,holes,stack)=>{
    const list=[];for(const b of windows)list.push([b,4.3,1.65,2.8,lit({rows:5})],[b,9.85,1.65,2.55,lit()]);for(const b of windows.slice(0,1))list.push([b,.7,1.65,1.75,lit()]);for(const b of small)list.push([b,5,.5,.65,{slit:1}],[b,10.4,.5,.65,{slit:1}])
    const [x,z]=t.tower(u,v,r,-1,Y-.1,list,{n:48,kind:PLAIN});t.tower(u,v,R,Y,top,[...crown.map(b=>[b,14.95,1.45,1.1,lit({cross:0,rows:2,rim:.1})]),...holes.map(b=>[b,15.2,.5,.7,{slit:1}])],{n:56,kind:PLAIN})
    k.using({ink:STONE},()=>{k.cone(x,z,R-.02,R,Y-.12,Y+.02,48);k.corbels(round(x,z,r,60),Y-1,{out:R-r,high:.95,wide:.28,every:.64});for(const [y,e] of [[3,.1],[4.15,.1],[7.65,.1],[9.65,.1]])for(const q of [0])k.cone(x,z,r+.02,r+e,y-.1,y+.08,48);k.cone(x,z,R,R+.1,Y-.02,Y+.12,56);k.cone(x,z,R+.02,R+.18,top-.28,top,56);k.cone(x,z,r+.16,r+.1,-1,.35,48)})
    loose(DARK,PLAIN,()=>{for(const b of holes){const f=side(x,z,R+.005,bear(b+7),.3);m.block(f,.115,.185,14.6,15.9,.012)}});loose(SHADE,PLAIN,()=>{for(let b=0;b<360;b+=5.6){const f=side(x,z,R-.01,bear(b),.3);m.block(f,0,.3,Y+.2,Y+.5,.04)}})
    // The roof is a cone cut short, with a low cap.
    o.bell(x,z,[[R+.3,top-.05],[6,17.5],[5,19.1],[4,21.6],[3,24.4],[2.35,26]],{n:48});loose(LEAD,PLAIN,()=>k.cone(x,z,2.62,2.62,25.9,26.1,32));o.bell(x,z,[[2.5,26.02],[1.4,26.7],[.6,27.4],[.12,28.4]],{n:32});t.point(x,z,28.3,2.2)
    const [a,b]=stack;t.flue(u+a,v+b,1.9,1.3,19,28.6)
  }
  k.using(story(['West tower','Westturm'],['The big round towers once carried taller roofs. They were cut short in the early 19th century, when the moat was filled.','Die großen Rundtürme trugen einst höhere Dächer. Sie wurden im frühen 19. Jahrhundert gekürzt, als man den Graben zuschüttete.']),()=>one(-24.4,2.2,[156,241],[],[154,244],[134,173,190,208,222,264,280,296,312,328,344],[-2,-2.4]))
  k.using(story(['East tower','Ostturm'],['The tower towards the river has the same storeys and the same walk on brackets.','Der Turm zum Fluss hin hat dieselben Geschosse und denselben Wehrgang.']),()=>one(18.7,2.5,[188,110],[5],[189,108],[230,216,170,150,132,88,70,54,38,22,6],[1,-2.7]))
}

function wing(k,m,o,t){
  const {loose,block}=m,a=-22.75,b=-15.3,V=-14.6,H=13.8
  k.using(story(['Wing in chequer work','Anbau im Schachmuster'],['White stones and red bricks form a chequer on this small wing at the corner to the wood.','Weiße Steine und rote Ziegel bilden an diesem kleinen Anbau zur Waldseite ein Schachmuster.']),()=>{
    const w=west(a,V,-9.2),n=north(V,a,b),e=east(b,V,N),q=lit({cross:0,cols:2,rim:.1}),op=[...t.win(w,-12.2,1.7,.85,1.4,q),...t.win(w,-12.2,4.9,.85,2.1,q),...t.win(w,-12.2,12,.8,1.2,q),...t.win(n,-19,4.9,.9,2,q),...t.win(n,-19,9.4,.9,1.8,q)];t.win(w,-12.2,8.9,.8,1.9,{...q,blind:true})
    k.using({ink:BRICKS,kind:BRICK},()=>k.solid(box(a,V,b,-9.2),-1,H,{openings:op}));const c=w.c(-12.2),d=n.c(-19);chequer(k,m,w,0,w.long,.1,H,{gaps:[1.7,4.9,8.9,12].map((y,i)=>[c-.55,c+.55,y-.2,y+[1.5,2.2,2,1.3][i]])});chequer(k,m,n,0,n.long,.1,H,{gaps:[4.9,9.4].map(y=>[d-.6,d+.6,y-.2,y+2.1])});chequer(k,m,e,0,e.long,.1,H)
    const p=[[a-.3,13.6,V-.35],[b+.3,13.6,V-.35],[b+.3,16.7,-9],[a-.3,16.7,-9]].map(q=>spotAt(...q)),l=p.map(([x,y,z])=>[x,y-.16,z]);k.using({ink:SLATES,kind:SLATE},()=>{o.up(...p);k.polygon(l);k.polygon([...l].reverse());for(let i=0;i<4;i++){const j=(i+1)%4;k.quad(p[i],p[j],l[j],l[i]);k.quad(p[j],p[i],l[i],l[j])}})
    k.using({ink:BRICKS,kind:BRICK},()=>{for(const [u] of [[a+.02],[b-.3]])k.solid(ring([[u,-14.5],[u+.28,-14.5],[u+.28,-9.2],[u,-9.2]]),H-.1,H+.1);for(const f of [w,e]){const L=f.long,s=f===w;t.slab(f,s?[[.1,H-.05],[L,H-.05],[L,16.4]]:[[L-.1,H-.05],[0,H-.05],[0,15.6]],0,-.25)}});t.flue(-19.6,-13,1.7,1.1,13.5,20.6)
  })
}

function turret(k,m,o,t){
  const {loose}=m,a=13.9,b=17.8,V=-12.1
  k.using(story(['Corner turret','Eckturm'],['A square turret with a pointed roof marks the corner towards the river and the wooden bridge.','Ein viereckiger Turm mit spitzem Dach betont die Ecke zum Fluss und zur Holzbrücke.']),()=>{
    const n=north(V,a,b),e=east(b,V,-9.2),w=west(a,V,N),q=lit({cross:0,cols:2,rim:.1}),op=[...t.win(e,-10.4,4.7,.8,1.9,q),...t.win(e,-10.4,9.6,.8,1.5,q)];k.solid(box(a,V,b,-9.2),-1,17,{openings:op});for(const f of [n,e,w])t.belt(f,[...BELTS.map(y=>[y-.1,.18,.1]),[12.7,.18,.1],[16.72,.28,.22]]);for(const u of [0,n.long])m.quoins(n,u,.2,16.5,{w:.6,h:.45})
    const c=(a+b)/2,d=(V-8.6)/2;o.hip([P(b,-8.6),P(a,-8.6),P(a,V),P(b,V)],P(c+.02,d),P(c-.02,d),17,22.4,{over:.2});const [x,z]=P(c,d);t.point(x,z,22.3,1)
  })
}

function mill(k,m,o,t){
  const {loose,block}=m,IVY='#4d6438',IVY2='#5d7643',q={hood:'none',rim:.2,cols:2,rows:4,round:true}
  k.using(story(['Mill on the Indre','Mühle an der Indre'],['The old mill under ivy stands in the river beside the castle.','Die alte Mühle unter Efeu steht neben dem Schloss im Fluss.']),()=>{
    const a=36.8,b=46.4,V=-10.6,n=north(V,a,b),w=west(a,V,4.2),s=south(4.2,a,49.4),e=east(49.4,-2.2,4.2),e2=east(b,V,-2.2),op=[];for(const u of [39.4,43.8])op.push(...t.win(n,u,3,1,1.6,q),...t.win(n,u,-.4,1,1.5,{...q,round:false}));op.push([n.at(n.c(41.6)),-1,'round',1,2.4,.3,'dark']);const os=[];for(const u of [38.6,42.6,46.6])os.push(...t.win(s,u,3,1,1.5,q),...t.win(s,u,.3,1,1.5,{...q,round:false}));for(const v of [-7,1.4])op.push(...t.win(w,v,3,.9,1.4,q))
    k.using({ink:IVY,kind:LEAVES},()=>{k.solid(box(a,V,b,-2.2),-3,4.9,{openings:op.filter(x=>1).slice(0,-1)});k.solid(box(a-.04,-2.2,49.4,4.2),-3,4.7,{openings:os})});loose(IVY2,LEAVES,()=>{for(let i=0;i<16;i++){const f=[n,w,e2,e][i%4],u=(i*.37%1)*(f.long-1.4),y=.2+(i*.61%1)*3;block(f,u,u+1.2,y,y+1.1,.12)}})
    k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(a-.3,V-.3,b+.3,4.5),-3,-.9));t.along(a,-2.2,49.4,4.2,4.7,8.8,{ends:.2,over:.35});for(const f of [east(49.4,-2.2,4.2),west(a,-2.2,4.2)])k.using({ink:IVY,kind:LEAVES},()=>t.end(f,4.6,8.6));o.hip([P(b,1),P(b,V),P(a,V),P(a,1)],P(41.6,.8),P(41.6,-6),4.9,8.7,{over:.35,gables:[1,0]});const [x,z]=P(41.6,-6);t.point(x,z,8.6,1);t.flue(39.2,-.6,1.4,1,7.6,10.2);t.flue(44.6,-.8,1,.8,7.6,10)
    k.using({ink:ROUGH,kind:RUBBLE},()=>{k.solid(ring([[39.4,5],[47.6,5],[43.7,12]]),-3,.05);k.solid(box(52,-1.4,56.6,13.6),-3,-.1)});loose(OAK,WOOD,()=>{k.solid(box(32.6,3.9,53,5.3),-.05,.12);for(const v of [4,5.2]){k.beam(spotAt(32.8,1.05,v),spotAt(52.8,1.05,v),.08);for(let i=0;i<9;i++)k.beam(spotAt(32.9+i*2.45,.1,v),spotAt(32.9+i*2.45,1.05,v),.08)}});for(const u of [50.5])k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(u-.4,3.8,u+.4,5.4),-3,-.05))
  })
}

function water(k,m,o,t){
  const {loose}=m
  k.using(story(['Bridge and river wall','Brücke und Ufermauer'],['Arms of the Indre enclose the castle grounds. A wooden bridge on piers leads across to the house.','Arme der Indre umschließen das Schlossgelände. Eine Holzbrücke auf Pfeilern führt hinüber zum Haus.']),()=>{
    const line=(pts,y0,y1,w)=>{for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2],d=[(b[0]-a[0])/l*w/2,(b[1]-a[1])/l*w/2];k.solid(ring([[a[0]-d[0]+n[0],a[1]-d[1]+n[1]],[b[0]+d[0]+n[0],b[1]+d[1]+n[1]],[b[0]+d[0]-n[0],b[1]+d[1]-n[1]],[a[0]-d[0]-n[0],a[1]-d[1]-n[1]]]),y0,y1)}}
    k.using({ink:ROUGH,kind:RUBBLE},()=>{line([[30.4,-29.6],[31,-22],[32.4,-1],[33.2,3.4]],-3,1.35,1);line([[34.2,6.2],[35,9],[35,18]],-3,.5,.9);line([[27.6,-35],[14,-54]],-3,.5,.8)});loose(STONE,PLAIN,()=>line([[30.4,-29.6],[31,-22],[32.4,-1],[33.2,3.4]],1.33,1.5,1.12))
    const A=[28,-32.6],B=[57,-52.4],l=Math.hypot(B[0]-A[0],B[1]-A[1]),d=[(B[0]-A[0])/l,(B[1]-A[1])/l],n=[-d[1],d[0]],at=(s,e,y)=>spotAt(A[0]+d[0]*s+n[0]*e,y,A[1]+d[1]*s+n[1]*e);loose(OAK,WOOD,()=>{for(let s=0;s<l-.3;s+=.42){const a=at(s,-1.4,.75),b=at(s,1.4,.75),c=at(s+.36,1.4,.75),e=at(s+.36,-1.4,.75);k.solid([a,e,c,b].map(([x,,z])=>[x,z]),.62,.76)}
      for(const e of [-1.35,1.35]){k.beam(at(0,e,.5),at(l,e,.5),.26);k.beam(at(0,e,1.75),at(l,e,1.75),.13);k.beam(at(0,e,1.25),at(l,e,1.25),.08);for(let s=.2;s<l;s+=2.2)k.beam(at(s,e,.6),at(s,e,1.8),.13)}});k.using({ink:ROUGH,kind:RUBBLE},()=>{for(let i=1;i<6;i++){const s=i*l/6;k.solid([at(s-.45,-1.7,0),at(s+.45,-1.7,0),at(s+.45,1.7,0),at(s-.45,1.7,0)].map(([x,,z])=>[x,z]),-3,.4)}})
    loose('#857b69',CLOTH,()=>k.lid(ring([[39.4,-26],[41,-26.4],[44,-20.6],[44.4,-16.6],[41.8,-16.6],[39.6,-21.6]]),-.98));loose('#5f7c3f',LEAVES,()=>{for(const [u,v] of [[38.4,-13.6],[40.4,-14],[43,-13.2],[45,-12.6]]){const [x,z]=P(u,v);k.cone(x,z,.9,1.1,-1.3,-.2,8);k.cone(x,z,1.1,.3,-.2,.5,8)}})
  })
}

function garden(k,m,o,t){
  const {loose}=m,HEDGE='#4f6d37',PATH='#ab9f87'
  k.using(story(['Garden','Garten'],['Beds behind low hedges lie along two paths in front of the house.','Beete hinter niedrigen Hecken liegen an zwei Wegen vor dem Haus.']),()=>{
    loose(PATH,CLOTH,()=>{for(const u of [-13.6,4])k.lid(box(u-.7,14,u+.7,69),.1);k.lid(box(-27,29.2,22,30.4),.11);k.lid(box(-19,50.3,17,51.5),.11);k.lid(box(-7.8,26,-1.8,34),.12)})
    const bed=(a,b,c,d)=>{loose(HEDGE,LEAVES,()=>{k.solid(box(a,c,b,c+.6),0,.75);k.solid(box(a,d-.6,b,d),0,.75);k.solid(box(a,c,a+.6,d),0,.75);k.solid(box(b-.6,c,b,d),0,.75)});for(let i=0;i<9;i++){const [x,z]=P(a+1+(i%3)*(b-a-2)/2,c+1+Math.floor(i/3)*(d-c-2)/2);loose(['#c8a3a0','#d8d2c4','#8f9a62'][i%3],LEAVES,()=>{k.cone(x,z,.5,.6,.05,.45,7);k.cone(x,z,.6,.15,.45,.85,7)})}}
    for(const v of [24.6,45.4])for(const [a,b] of [[-18.6,-14.6],[-12.6,-8.8],[-1,3],[5,8.6]]){bed(a,b,v,v+4.2);bed(a,b,v+6.2,v+10.4)}
    loose(HEDGE,LEAVES,()=>{for(const [a,b] of [[-32,-14.8],[-12.4,2.8],[5.2,23]])k.solid(box(a,14.2,b,15.4),0,.55);k.solid(ring([[21.6,-13.6],[24.2,-13.4],[25.6,8.8],[24.4,9]]),0,1.7);k.solid(ring([[21,27.6],[21.8,27.8],[25.4,15],[24.6,14.8]]),0,.8);k.solid(ring([[15.8,49.6],[16.6,49.8],[21,31.6],[20.2,31.4]]),0,.8);for(const u of [-32.2,-15.4,-11.8,2.2,5.8,23.4]){const [x,z]=P(u,14.8);k.cone(x,z,.85,.7,0,.8,9);k.cone(x,z,.7,.05,.8,2.3,9)}})
    k.using({ink:ROUGH,kind:RUBBLE},()=>{k.solid(ring([[-30,65.6],[-30,65],[9,74.6],[9,75.2]]),-.6,.55)});for(let i=0;i<5;i++){const [x,z]=P(-24+i*8,66.8+i*1.95);loose('#ece8dc',PLAIN,()=>{k.cone(x,z,.5,.5,.5,.85,8);k.cone(x,z,.22,.2,.85,1.2,8);k.cone(x,z,.25,.55,1.2,1.95,10)});loose('#c98a4a',LEAVES,()=>k.cone(x,z,.6,.2,1.9,2.5,8))}
    loose('#ece8dc',PLAIN,()=>{for(const [u,v] of [[14.4,-15.5],[-24,-17]]){const [x,z]=P(u,v);k.cone(x,z,.3,.22,0,.5,8);k.cone(x,z,.25,.5,.5,1.05,9)}})
  })
}

export const castle=surveyed({
  id:'islette',name:['Château de l’Islette','Schloss L’Islette'],place:['Azay-le-Rideau, France','Azay-le-Rideau, Frankreich'],spot:[0.4343,47.2675],zero:41,survey:200,office:'fr',park:150,reach:230,woods:[60,0.25],themes:[['5',['Renaissance','Renaissance']]],
  clear:(x,z)=>Math.hypot(x,z)>190||clearOf([...BARE,RIVER,ring([[-40,-18],[32,-28],[32,20],[22,60],[12,78],[-19,78],[-19,56],[-27,40],[-28,18],[-40,14]])])(x,z),
  level:[[MILL,-1],[BAR,-1.1],[RIVER,(x,z,y)=>Math.min(y,BED)]],
  look:{loose:true,wall:['#d9cfba',6],trim:'#e2d8c4',windows:{wide:0.95,high:1.3,every:4,story:2.9},parts:[]},
  more,
  about:['The ground, the outlines and the heights of the house, the towers and the mill come from the laser survey of the French mapping agency. The garden front, the towers, the west end with its chequer work and the corner at the bridge are drawn by hand after photographs, to about half a metre. Estimated are most windows of the north side and the south side of the mill. The water level is taken from photographs. The inside, with its painted great hall, is not shown.','Gelände, Umrisse und Höhen von Haus, Türmen und Mühle stammen aus der Laservermessung des französischen Kartenamts. Gartenfront, Türme, das Westende mit dem Schachmuster und die Ecke an der Brücke sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Geschätzt sind die meisten Fenster der Nordseite und die Südseite der Mühle. Der Wasserstand ist aus Fotografien genommen. Das Innere mit dem bemalten großen Saal fehlt.'],
  stages:[[2026,['Today','Heute'],['The house between its two towers, with garden, mill and wooden bridge.','Das Haus zwischen seinen beiden Türmen, mit Garten, Mühle und Holzbrücke.']]],
  mini:{view:[spotAt(-3,8,0),bear(165),20,110],foot:-5},home:[spotAt(-2,8.5,2),bear(168),13,74],cover:[spotAt(-3,11,2),bear(172),5,52],
  sights:[[['Garden front','Gartenfront'],spotAt(-3,9,1),bear(180),6,48],[['Door and coat of arms','Tür und Wappen'],spotAt(4,6,1),bear(172),5,20],[['Chequer work and west tower','Schachmuster und Westturm'],spotAt(-22,8,-6),bear(305),4,32],[['Bridge and east tower','Brücke und Ostturm'],spotAt(24,6,-6),bear(42),8,52],[['Mill','Mühle'],spotAt(41,3,-4),bear(22),12,34],[['From above','Von oben'],spotAt(2,0,14),bear(160),42,130]],
  story:[['The house was built around 1530 for René de Maillé, close to Azay-le-Rideau and enclosed by arms of the Indre.','Das Haus entstand um 1530 für René de Maillé, nahe bei Azay-le-Rideau und umschlossen von Armen der Indre.'],
    ['In the early 19th century the moat was filled, the gables of the dormers were shortened and the towers cut down.','Im frühen 19. Jahrhundert wurde der Graben zugeschüttet, die Giebel der Gauben wurden gekürzt und die Türme gestutzt.'],
    ['In the early 1890s Camille Claudel and Auguste Rodin stayed here. He worked on his Balzac, she made The Little Chatelaine.','Anfang der 1890er Jahre wohnten Camille Claudel und Auguste Rodin hier. Er arbeitete an seinem Balzac, sie schuf „Die kleine Schlossherrin“.']],
  sources:[['Les Châteaux de la Loire: Château de l’Islette','https://leschateauxdelaloire.org/en/chateaux/chateau-de-lislette-2/'],['Touraine Val de Loire tourism: Château de l’Islette','https://www.tourainevaldeloire.com/en/offers/chateau-de-lislette-azay-le-rideau-en-5151611/']]
})
