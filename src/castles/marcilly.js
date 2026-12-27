import {pave,PAVED,SIDE,surveyed} from './survey.js'
import {drum,mason,side} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,cutWall,frame,IRON,LEAVES,PLAIN,RUBBLE,SLATE,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs across the house to the garden in the east, v
// along it to the south. The zero lies 80 m above the sea: the dry moat is at 0, the garden at 2, the court before the house at 7.
const D=turned(0,0,77)
const WALL='#bdab8c',STONE='#d9d1ba',PANE='#e6e2d4',SLATES='#5a5e62',LEAD='#8f989e',BRICKS='#b08876',ROUGH='#aca087'
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-20.6,-27.1],[10.8,-33.3],[25.0,28.1],[-6.2,35.3]],[[-76.8,-17.2],[-30.4,-24.8],[-26.3,-7.3],[-55.5,-0.5],[-46.8,41.6],[-61.5,45.0]]]
/** Grass inside a ring, where the aerial picture shows it dry or in the shade. */
const lawn=(data,r)=>{const g=data.around?.paved,xs=r.map(q=>q[0]),zs=r.map(q=>q[1]),i=v=>Math.floor((v/SIDE+.5)*PAVED),w=j=>((j+.5)/PAVED-.5)*SIDE;if(g)for(let y=i(Math.min(...zs));y<=i(Math.max(...zs));y++)for(let c=i(Math.min(...xs));c<=i(Math.max(...xs));c++)if(within(r,w(c),w(y)))g[y*PAVED+c]=0}

const story=(name,text)=>({item:{name,text}}),{P,F,box,ring,bear}=D,at3=(u,y,v)=>{const [x,z]=P(u,v);return [x,y,z]}
/** Faces of the plan by the side they look to; c gives the place along the face for u or v. */
const north=(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south=(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east=(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west=(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})

function tools(k,m,o,ground){
  const {loose,block}=m,{spot,hip}=o,place=(f,c)=>f.c?f.c(c):c
  /** A flat shape [[u, y]] before a face, from o0 to o1. */
  const slab=(f,pts,o1,o0)=>{if(pts.reduce((s,[a,b],i)=>{const [c,d]=pts[(i+1)%pts.length];return s+a*d-c*b},0)<0)pts=[...pts].reverse();const a=pts.map(([u,y])=>spot(f,u,o1,y)),b=pts.map(([u,y])=>spot(f,u,o0,y));k.polygon(a);k.polygon([...b].reverse());for(let i=0;i<a.length;i++){const j=(i+1)%a.length;k.quad(a[j],a[i],b[i],b[j])}}
  const arcs=(u,y,w,r,n=10)=>Array.from({length:n+1},(_,i)=>{const a=i/n*Math.PI;return [u+Math.cos(a)*w/2,y+Math.sin(a)*r]})
  const bars=(f,u,y,w,h,deep,rows,cols)=>loose(PANE,PLAIN,()=>{const q=(a,b,c,d)=>k.quad(...[[a,c],[b,c],[b,d],[a,d]].map(([s,v])=>spot(f,s,.05-deep,v)));for(let i=0;i<=cols;i++){const x=u-w/2+w*i/cols,e=i===cols/2?.05:.025;q(Math.max(u-w/2,x-e),Math.min(u+w/2,x+e),y,y+h)}for(let i=1;i<rows;i++)q(u-w/2,u+w/2,y+h*i/rows-.022,y+h*i/rows+.022)})
  const belt=(f,list,a=0,b=f.long,ink=STONE)=>o.lines(f,list,{from:a,to:b,ink})
  /** Stones long and short in turn: dir -1 to the left, 1 to the right. */
  const teeth=(f,u,dir,y0,y1,{w=.55,h=.36,out=.03,ink=STONE}={})=>loose(ink,PLAIN,()=>{for(let y=y0,i=0;y<y1-.1;y+=h,i++){const l=i%2?w*.5:w,a=dir>0?u:u-l,b=dir>0?u+l:u,Y=Math.min(y1,y+h);k.quad(...[[a,y],[b,y],[b,Y],[a,Y]].map(([s,v])=>spot(f,s,out,v)))}})
  const corners=(f,y0,y1,own={})=>{if(own.left!==false)teeth(f,0,1,y0,y1,{w:.7,h:.42,...own});if(own.right!==false)teeth(f,f.long,-1,y0,y1,{w:.7,h:.42,...own})}
  /**
   * A window. c: a place on the plan (or metres along a face without c). cross: bars of stone; hood: 'drip' with ends that turn down,
   * 'flat', 'ped', 'arc' or none; tooth: width of toothed stones beside it; shape: 'rect', 'segment' or 'round'; shut: shutters
   * beside it; leaf: ink of a closed door; blind: only a shallow panel.
   */
  function win(f,c,y,w,h,{cross=false,hood='none',rim=.16,sill=true,shape='rect',tooth=0,rows=Math.max(2,Math.round(h/.5)),cols=w>1.05?4:2,deep=.26,ink=STONE,shut,leaf,blind=false,out=.05,key=false}={}){
    const u=place(f,c),s=shape==='round'?h-w/2:shape==='segment'?h-w*.2:h
    if(tooth)for(const q of [-1,1])teeth(f,u+q*(w/2+rim*.5),q,y-.15,y+h+.2,{w:tooth,ink})
    loose(ink,PLAIN,()=>{if(rim){for(const q of [-1,1])block(f,u+q*(w/2+rim/2)-rim/2,u+q*(w/2+rim/2)+rim/2,y,y+s,out)
      if(shape==='round')m.arch(f,u,y+s,y+s,w/2,rim,out+.01,8);else if(shape==='segment'){const L=arcs(u,y+s,w,w*.2,6),M=arcs(u,y+s+rim*.6,w+rim*2,w*.2+rim*.5,6);for(let i=0;i<6;i++)k.quad(spot(f,...[L[i][0],out,L[i][1]]),spot(f,M[i][0],out,M[i][1]),spot(f,M[i+1][0],out,M[i+1][1]),spot(f,L[i+1][0],out,L[i+1][1]))}else block(f,u-w/2-rim,u+w/2+rim,y+h,y+h+rim,out)}
      if(key)block(f,u-.13,u+.13,y+h-.02,y+h+rim+.14,out+.08)
      if(sill)block(f,u-w/2-rim-.06,u+w/2+rim+.06,y-.16,y,.13)
      const t=y+h+rim+.1,a=u-w/2-rim-.12,b=u+w/2+rim+.12
      if(hood==='flat')block(f,a,b,t,t+.16,.2,-.1,.1)
      if(hood==='drip'){block(f,a-.1,b+.1,t,t+.13,.17,-.1,.08);for(const q of [a-.02,b+.02]){block(f,q-.07,q+.07,t-.42,t,.14);block(f,q-.13,q+.13,t-.58,t-.4,.18)}}
      if(hood==='ped'){block(f,a,b,t,t+.14,.22);slab(f,[[a,t+.14],[b,t+.14],[u,t+.14+w*.36]],.2,-.02)}
      if(hood==='arc'){block(f,a,b,t,t+.12,.2);slab(f,arcs(u,t+.12,b-a,w*.3,8),.18,-.02)}
      if(cross&&!blind){const at_=cross===true?.62:cross;block(f,u-.075,u+.075,y,y+s,-.03,-deep);if(at_<1)block(f,u-w/2,u+w/2,y+h*at_-.07,y+h*at_+.07,-.03,-deep)}})
    if(shut)loose(shut,WOOD,()=>{for(const q of [-1,1])block(f,u+q*(w/2+rim+w/4+.03)-w/4,u+q*(w/2+rim+w/4+.03)+w/4,y+.03,y+s,.09,.02)})
    const full=shape==='rect'?[[u-w/2,y],[u+w/2,y],[u+w/2,y+h],[u-w/2,y+h]]:[[u-w/2,y],[u+w/2,y],...arcs(u,y+s,w,h-s,8)]
    if(leaf){loose(leaf,WOOD,()=>slab(f,full,.08-deep,-deep));loose(leaf,PLAIN,()=>{block(f,u-.03,u+.03,y,y+s,.12-deep,-deep);for(const q of [-1,1])for(const [e,g] of [[.12,.45],[.52,.92]])block(f,u+q*w/4-w*.15,u+q*w/4+w*.15,y+s*e,y+s*g,.11-deep,-deep)})}
    else if(!blind)bars(f,u,y,w,s,deep,rows,cols)
    return [[f.at(u),y,shape,w,h,blind?.1:deep,blind?'stone':'pane']]
  }
  /** A dormer of stone on the wall. top: 'goth' steep with a flower, 'ped', 'arc' or 'flat'. */
  function dorm(f,c,y,{w=1.2,h=1.6,side=.4,foot=.4,deep=2.4,out=.03,top='ped',crest=.8,ink=STONE,kind=ASHLAR,cross=false,head=.35,hood='none',shape='rect',rows,cols,leaf,ears=0,ball=false}={}){
    const u=place(f,c),W=w+side*2,g=f.part(u-W/2,u+W/2,out),q=g.at,T=y+foot+h+head,R=T+.14+crest,M=W/2
    k.using({ink,kind},()=>k.solid([q(0),q(W),q(W,-deep),q(0,-deep)],y-.5,T,{openings:win(g,M,y+foot,w,h,{rim:.1,cross,hood,shape,rows,cols,leaf,ink})}))
    loose(ink,PLAIN,()=>{
      if(top!=='goth')block(g,-.12,W+.12,T,T+.16,.2,-.3,.1);for(const s of [.12,W-.12])block(g,s-.12,s+.12,y,T,.07)
      if(top==='goth'||top==='ped'){slab(g,[[-.05,T+.02],[W+.05,T+.02],[M,R]],.05,-.3);for(const s of [-.1,W+.1])k.beam(spot(g,s,-.04,T+.12),spot(g,M,-.04,R+.1),.42,.15)}
      if(top==='arc')slab(g,arcs(M,T+.16,W*.98,crest,10),.08,-.28)
      if(top==='goth'){for(const s of [.28,.55,.8])for(const e of [-1,1]){const [x,,z]=spot(g,M+e*(M+.05)*(1-s),.02,0),Y=T+crest*s+.12;k.cone(x,z,.06,.15,Y,Y+.26,5)}const [x,,z]=spot(g,M,-.12,0);k.cone(x,z,.12,.08,R,R+.9,6);k.beam(spot(g,M-.27,-.12,R+.62),spot(g,M+.27,-.12,R+.62),.13,.15);k.cone(x,z,.16,.05,R+.75,R+1,6);m.arch(g,M,T+crest*.34,T+crest*.34,W*.12,.06,.09,8,0,360);for(const s of [.02,W-.02])o.pinnacle(...spot(g,s,.02,T-.4),1.5,.13)}
      if(ears)for(const s of [-1,1]){k.beam(spot(g,M+s*(M+ears),-.03,y+.05),spot(g,M+s*(M+ears*.35),-.03,y+foot+h*.45),.3,.24);k.beam(spot(g,M+s*(M+ears*.35),-.03,y+foot+h*.45),spot(g,M+s*M,-.03,T-.2),.24,.2)}
      if(ball){const [x,,z]=spot(g,M,-.1,0);k.cone(x,z,.1,.17,R+.05,R+.25,8);k.cone(x,z,.17,.02,R+.25,R+.6,8)}})
    hip([q(0,-.1),q(0,-deep-1.6),q(W,-deep-1.6),q(W,-.1)],q(M,-.1),q(M,-deep-1.6),T+.1,Math.max(T+.3,R-.12),{over:.08,gables:[1,1],ridge:SLATES})
  }
  const flue=(u,v,l,w,y0,y1,{ink=BRICKS,kind=BRICK,foot,footInk=STONE,pots=0,hat=STONE}={})=>{const r=e=>box(u-l/2-e,v-w/2-e,u+l/2+e,v+w/2+e);k.using({ink,kind},()=>{k.solid(r(0),foot||y0,y1);k.solid(r(.07),y1-.62,y1-.48)});k.using({ink:hat,kind:PLAIN},()=>k.solid(r(.12),y1-.2,y1+.03));if(foot)k.using({ink:footInk,kind:ASHLAR},()=>k.solid(r(.05),y0,foot));loose('#2f2c2a',PLAIN,()=>k.lid(r(-.14),y1+.05));loose('#c07a55',PLAIN,()=>{for(let i=0;i<pots;i++){const s=(i+.5)/pots-.5,[x,z]=l>w?P(u+s*l,v):P(u,v+s*w);k.cone(x,z,.16,.12,y1,y1+.6,8)}})}
  /** Roofs with the ridge along u or along v; e0 and e1 are the lengths of the hips at the two ends, 0 for a gable. */
  const along=(u0,v0,u1,v1,y,top,{e0=0,e1=0,mid=(v0+v1)/2,...opt}={})=>(e0||e1?hip:gabled)([P(u1,v1),P(u0,v1),P(u0,v0),P(u1,v0)],P(u1-e1,mid),P(u0+e0,mid),y,top,{over:.25,gables:[e1?0:1,e0?0:1],...opt})
  const across=(u0,v0,u1,v1,y,top,{e0=0,e1=0,mid=(u0+u1)/2,...opt}={})=>(e0||e1?hip:gabled)([P(u1,v0),P(u1,v1),P(u0,v1),P(u0,v0)],P(mid,v0+e0),P(mid,v1-e1),y,top,{over:.25,gables:[e0?0:1,e1?0:1],...opt})
  /** A roof between two gables, corners as for hip(): r lies between corners 3 and 0, s between 1 and 2. */
  function gabled(c,r,s,y,top,{over=.3,ends=.12,ink=SLATES,kind=SLATE,ridge=LEAD}={}){
    const l=Math.hypot(s[0]-r[0],s[1]-r[1]),e=[(s[0]-r[0])/l*ends,(s[1]-r[1])/l*ends],R=[r[0]-e[0],top,r[1]-e[1]],S=[s[0]+e[0],top,s[1]+e[1]]
    const low=(q,w,g)=>{const n=[-(s[1]-r[1])/l,(s[0]-r[0])/l],d=(q[0]-w[0])*n[0]+(q[1]-w[1])*n[1],h=(top-y)*over/Math.abs(d)*.25;return [q[0]+n[0]*Math.sign(d)*over+g*e[0],y-h,q[1]+n[1]*Math.sign(d)*over+g*e[1]]},down=p=>[p[0],p[1]-.14,p[2]]
    k.using({ink,kind},()=>{for(const [a,b] of [[low(c[0],r,-1),low(c[1],s,1)],[low(c[3],r,-1),low(c[2],s,1)]]){o.up(a,b,S,R);const q=[a,b,S,R].map(down);k.polygon(q);k.polygon([...q].reverse());for(const [p,z] of [[a,b],[a,R],[b,S]]){k.quad(p,z,down(z),down(p));k.quad(z,p,down(p),down(z))}}});loose(ridge,PLAIN,()=>k.beam([R[0],top+.04,R[2]],[S[0],top+.04,S[2]],.26,.2))
  }
  /** A roof in rings between rectangles [u0, v0, u1, v1, y], for broken and flared roofs. */
  const tiers=(list,{ink=SLATES,kind=SLATE,lid=true}={})=>k.using({ink,kind},()=>{const R=list.map(([a,b,c,d,y])=>box(a,b,c,d).map(([x,z])=>[x,y,z]));for(let i=1;i<R.length;i++)for(let j=0;j<4;j++){const e=(j+1)%4;o.up(R[i-1][j],R[i-1][e],R[i][e],R[i][j])}k.lid(box(...list[0].slice(0,4)),list[0][4],[],true);if(lid)k.lid(box(...list.at(-1).slice(0,4)),list.at(-1)[4])})
  /** The gable wall under a roof without hip, with windows of win(). cope: 'goth' with leaves and a flower, true plain. */
  function gable(f,y0,y1,top,open=[],{thick=.45,cope=true,mid=f.long/2,up=.35,flower=1.5,edge=.24}={}){
    const L=f.long,along_=([x,z])=>(x-f.at(0)[0])*f.d[0]+(z-f.at(0)[1])*f.d[1],to=(u,y)=>spot(f,u,0,y);top+=up;const e=y1+up
    cutWall(k,[[0,y0],[L,y0],[L,e],[mid,top],[0,e]],open.map(([p,...r])=>[along_(p),...r]),to,[-f.n[0],-f.n[1]]);const b=(u,y)=>spot(f,u,-thick,y)
    k.polygon([b(0,y0),b(0,e),b(mid,top),b(L,e),b(L,y0)]);k.quad(b(0,y0),to(0,y0),to(0,e),b(0,e));k.quad(to(L,y0),b(L,y0),b(L,e),to(L,e))
    if(cope)loose(STONE,PLAIN,()=>{for(const s of [0,L])k.beam(spot(f,s,-thick/2,e+.05),spot(f,mid,-thick/2,top+.1),thick+.2,edge);if(cope==='goth'){for(const s of [.12,.28,.44,.6,.76,.9])for(const q of [0,L]){const [x,,z]=spot(f,q+(mid-q)*s,-thick/2,0),Y=e+(top-e)*s+.1;k.cone(x,z,.09,.2,Y,Y+.34,5)}const [x,,z]=spot(f,mid,-thick/2,0);k.cone(x,z,.16,.1,top,top+flower,6);k.beam(spot(f,mid-.36,-thick/2,top+flower*.66),spot(f,mid+.36,-thick/2,top+flower*.66),.17,.2);k.cone(x,z,.2,.06,top+flower*.8,top+flower*1.1,6)}else if(cope==='ball'){const [x,,z]=spot(f,mid,-thick/2,0);k.cone(x,z,.2,.2,top,top+.5,8);k.cone(x,z,.12,.25,top+.5,top+.8,8);k.cone(x,z,.25,.05,top+.8,top+1.1,8)}})
  }
  /** A round tower. list: [[bearing in the plan, y, w, h, options of win]]. */
  function tower(u,v,r,y0,y1,list=[],{n=36,ink,kind=PLAIN}={}){
    const [x,z]=P(u,v),wide={},open=[];for(const [b,,w] of list)wide[b]=Math.max(wide[b]||0,w+.5)
    for(const [b,y,w,h,opt={}] of list){const f=side(x,z,Math.sqrt(r*r-wide[b]**2/4),bear(b),wide[b]),c=wide[b]/2;if(opt.slit)open.push([f.at(c),y,'rect',w,h,.5,'dark']);else open.push(...win(f,c,y,w,h,opt))}
    k.using(ink?{ink,kind}:{},()=>k.solid(drum(x,z,r,Object.entries(wide).map(([b,w])=>[bear(+b),w]),n),y0,y1,{openings:open}));return [x,z]
  }
  /** A ring of stone around a round tower. */
  const hoop=(u,v,r,y,h=.25,out=.14)=>loose(STONE,PLAIN,()=>k.cone(...P(u,v),r+out*.4,r+out,y,y+h,36))
  /** Small arches on brackets that carry a wall further out, around a round tower. */
  const brackets=(u,v,r,y0,y1,out,n)=>{const [x,z]=P(u,v);loose(STONE,PLAIN,()=>{for(let i=0;i<n;i++){const f=side(x,z,r-.03,i*360/n,.34);block(f,.05,.29,y0,y1,out,-.1,.1);const g=side(x,z,r+out-.06,(i+.5)*360/n,2*Math.PI*(r+out)/n);m.arch(g,g.long/2,y1-.12,y1-.12,g.long*.3,g.long*.2,.03,5)}});loose('#57503f',PLAIN,()=>k.cone(x,z,r+.04,r+.05,y0+.3,y1,32))}
  const point=(u,y,v,h=1.6)=>{const [x,z]=P(u,v);loose('#4a5056',IRON,()=>{k.cone(x,z,.13,.05,y-.3,y+h*.4,7);k.cone(x,z,.05,.18,y+h*.3,y+h*.42,7);k.cone(x,z,.18,.04,y+h*.42,y+h*.56,7);k.cone(x,z,.04,.02,y+h*.5,y+h,5);k.beam([x-.22,y+h*.8,z],[x+.22,y+h*.8,z],.04)})}
  /** A wall that follows the ground along places [u, v]. */
  const wall=(list,{h=1,w=.5,ink=ROUGH,kind=RUBBLE,cope=STONE,deep=1.4,step=5,top}={})=>{for(let i=1;i<list.length;i++){const a=P(...list[i-1]),b=P(...list[i]),l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/step)),turn=Math.atan2(b[0]-a[0],a[1]-b[1])*57.2958;for(let j=0;j<n;j++){const q=s=>[a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s],y=Math.max(...[j/n,(j+.5)/n,(j+1)/n].map(s=>ground(...q(s)))),g=frame(...q((j+.5)/n),turn),Y=top??y+h;k.using({ink,kind,loose:true},()=>k.box(g,l/n+.02,w,Math.min(y,Y)-deep,Y));if(cope)loose(cope,PLAIN,()=>k.box(g,l/n+.02,w+.16,Y,Y+.12))}}}
  /** A clipped bush: r wide, h high; ball or cone. */
  const bush=(u,v,r,h,{ink='#466133',cone=false}={})=>{const [x,z]=P(u,v),y=ground(x,z);loose(ink,LEAVES,()=>{k.cone(x,z,r*.75,r,y-.1,y+h*.3,9);if(cone)k.cone(x,z,r,.05,y+h*.3,y+h,9);else{k.cone(x,z,r,r*.72,y+h*.3,y+h*.7,9);k.cone(x,z,r*.72,.08,y+h*.7,y+h,9)}})}
  const hedge=(list,h=.8,w=.8,ink='#4c6936')=>{for(let i=1;i<list.length;i++){const a=P(...list[i-1]),b=P(...list[i]),l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/8)),turn=Math.atan2(b[0]-a[0],a[1]-b[1])*57.2958;loose(ink,LEAVES,()=>{for(let j=0;j<n;j++){const s=(j+.5)/n,x=a[0]+(b[0]-a[0])*s,z=a[1]+(b[1]-a[1])*s,y=ground(x,z);k.box(frame(x,z,turn),l/n+.05,w,y-.5,y+h)}})}}
  return {at:ground,place,slab,arcs,bars,belt,teeth,corners,win,dorm,flue,along,across,gabled,tiers,gable,tower,hoop,brackets,point,wall,bush,hedge}
}

function more(k,ground,p,data){
  pave(data,ring([[-54,-14],[-19.5,-15],[-19.5,14],[-44,14],[-54,24]]));pave(data,ring([[-24,-46],[-19.5,-46],[-19.5,-15],[-25,-15]]));lawn(data,ring([[18,-40],[90,-40],[90,60],[18,40]]));lawn(data,ring([[-17,-34],[17,-32],[17,36],[-17,36]]));lawn(data,ring([[-44,12],[-21,14],[-21,44],[-44,40]]))
  k.using({ink:WALL,kind:PLAIN},()=>{const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o,ground),all=[k,m,o,t]
    pavilions(...all);body(...all);centre(...all);moat(...all);yard(...all)})
}
const X={cross:.55,cols:4,rim:.16,tooth:.5,deep:.26},CAVE={shape:'segment',rim:.16,tooth:.4,sill:false,cols:4,rows:2}

/** A cornice on small brackets. */
const cornice=(m,t,f,y)=>{t.belt(f,[[y-.62,.12,.08],[y-.2,.22,.42]]);m.loose(STONE,PLAIN,()=>{const n=Math.round(f.long/.62);for(let i=0;i<=n;i++){const u=.12+i*(f.long-.24)/n;m.block(f,u-.12,u+.12,y-.5,y-.2,.34)}})}
/** Crumbled plaster that shows white stones. */
const spots=(k,m,o,f,y0,y1,n,open)=>m.loose('#d8ccb0',PLAIN,()=>{for(let i=0;i<n;i++){const u=.8+k.roll()*(f.long-1.8),y=y0+k.roll()*(y1-y0),w=.16+k.roll()*.3;if(open.some(c=>Math.abs(c-u-w/2)<1.45))continue;k.quad(...[[u,y],[u+w,y],[u+w,y+.16],[u,y+.16]].map(([s,v])=>o.spot(f,s,.012,v)))}})
/** The walls of a wing: at lists the windows [[face, places]], garden: with the floors of the garden side. */
function walls(k,m,o,t,B,H,at,{belts=[7,10.3,11.1,14.6],base=2,rough=0}={}){
  const f={w:west(B[0],B[1],B[3]),s:south(B[3],B[0],B[2]),e:east(B[2],B[1],B[3]),n:north(B[1],B[0],B[2])},op=[]
  for(const [side_,list,rows] of at){const g=f[side_];for(const c of list)for(const [y,h,w=1.35,opt=X] of rows)op.push(...t.win(g,c,y,w,h,opt))}
  k.solid(box(...B),base-3,H,{openings:op});if(rough)k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(B[0]-.1,B[1]-.1,B[2]+.1,B[3]+.1),base-3,rough))
  return f
}
const EAST=[[7.1,2.5],[11.5,2.5]],WEST=[[7.35,1.3,1.1,CAVE],[10.6,2.9]]

function pavilions(k,m,o,t){
  const {loose,block}=m,one=(B,at,ends,blind=[])=>{
    const H=17.2,f=walls(k,m,o,t,B,H,at.map(([a,b,g])=>[a,b,g?EAST:WEST]),{base:0,rough:5.9});for(const [n,g] of Object.entries(f)){t.belt(g,[[5.85,.22,.18],[6.6,.16,.07],[10.1,.16,.07],[11,.16,.07],[14.9,.16,.07]]);t.corners(g,6.1,H-.7,{w:.95,h:.44});cornice(m,t,g,H);spots(k,m,o,g,6.8,16.2,g===f.e?46:26,(at.find(a=>a[0]===n)?.[1]||[]).map(c=>g.c(c)))}
    t.across(...B,H,24.4,{e0:ends[0],e1:ends[1],over:.42});const u=(B[0]+B[2])/2;t.point(u,24.3,B[1]+ends[0],1.1);t.point(u,24.3,B[3]-ends[1],1.1)
    for(const [n,list] of at)for(const c of list)t.dorm(f[n],c,15.3,{w:1.4,h:2.45,side:.42,foot:.25,deep:2.6,out:.4,top:'ped',crest:.7,cross:.55,cols:4,rows:5,head:.45})
    for(const [n,c,y] of blind)t.win(f[n],c,y,.01,.01,{rim:0,sill:false});return f}
  k.using(story(['Corner pavilions','Eckpavillons'],['Four square pavilions stand at the corners of the house. Their sharp corners recall the bastions of a fortress. White stones frame fields of ochre plaster.','Vier quadratische Pavillons stehen an den Ecken des Hauses. Ihre spitzen Ecken erinnern an die Bastionen einer Festung. Weiße Steine rahmen Felder aus ockerfarbenem Putz.']),()=>{
    one([-12.8,20.2,-3.4,31],[['w',[23.6,27.8],0]],[4.3,4.3]);one([6,21.9,15.8,31.4],[['e',[26.6],1],['n',[],1]],[4,4]);one([6.6,-27.5,16.5,-18.7],[['e',[-23.1],1]],[3.8,3.8]);one([-12.2,-29.3,-2.7,-19.4],[['w',[-22.4,-26.4],0]],[4,4])
    const stack=(u,v,y0,y1,l=1.3,w=1)=>{t.flue(u,v,l,w,y0,y1,{ink:'#b9a889',kind:PLAIN});loose(STONE,PLAIN,()=>{for(const g of [south(v+w/2,u-l/2,u+l/2),north(v-w/2,u-l/2,u+l/2),east(u+l/2,v-w/2,v+w/2),west(u-l/2,v-w/2,v+w/2)]){for(let y=y0+.2,i=0;y<y1-.9;y+=.42,i++)for(const q of [0,1]){const s=i%2?.24:.38;block(g,q?g.long-s:0,q?g.long:s,y,y+.38,.03)}t.belt(g,[[y1-.75,.14,.1],[y1-.2,.24,.2]])}})}
    stack(-6.4,30.3,14,28,1.7);stack(-4.2,-22,17,27,1,1.4);stack(7.3,28,17,26.4,1,1.4);stack(8,-19.6,17,26.6,1.2,1);stack(-1,-20.4,15,27.6,1.4,1);stack(3.4,24,16,26,1.2,1);stack(5.6,12.6,19.4,24.6,1,1.3);stack(5.6,19,19.4,23.8,1,1.2);t.flue(5.6,-11.6,1,1.3,19.4,25,{ink:'#b98d7a',hat:STONE});loose(STONE,PLAIN,()=>{for(const g of [east(6.1,-12.25,-10.95),south(-10.95,5.1,6.1)])for(let y=19.6,i=0;y<24.2;y+=.42,i++)for(const q of [0,1]){const s=i%2?.22:.4;block(g,q?g.long-s:0,q?g.long:s,y,y+.38,.03)}})
  })
}

function body(k,m,o,t){
  const {loose}=m,H=14.4
  k.using(story(['Main house','Haupthaus'],['The long house stands across the hill, with a court on a terrace in the west and the garden in the east. It was built for the Fouquet family.','Das lange Haus steht quer zum Hang, mit einem Hof auf einer Terrasse im Westen und dem Garten im Osten. Es wurde für die Familie Fouquet gebaut.']),()=>{
    for(const [B,ev,wv,ends] of [[[1.3,5,12,26.6],[10.7,14.3,19.2],[7.9,11.6],[0,4]],[[1.3,-25,12.3,-3],[-7.2,-10.9,-14.6],[-5.9,-9.4],[4,0]]]){
      const f=walls(k,m,o,t,B,H,[['e',ev,EAST],['w',wv,WEST]],{base:0,rough:5.9});for(const [n,g] of [['e',f.e],['w',f.w],[ends[0]?'n':'s',ends[0]?f.n:f.s]]){t.belt(g,[[5.85,.22,.18],[6.6,.16,.07],[10.1,.16,.07],[11,.16,.07]]);cornice(m,t,g,H);spots(k,m,o,g,6.8,13.6,n==='e'?90:40,(n==='e'?ev:n==='w'?wv:[]).map(c=>g.c(c)))}
      t.across(...B,H,21.4,{e0:ends[0],e1:ends[1],over:.4,mid:5.8});for(const [g,l] of [[f.e,ev],[f.w,wv]])for(const c of l)t.dorm(g,c,H-.25,{w:1.45,h:2.5,side:.45,foot:.75,deep:3,out:.12,top:'ped',crest:.75,cross:.55,cols:4,rows:5,head:.45})}
    for(const v of [22.6])t.win(north(-25,1.3,12.3),6,9,.01,.01,{rim:0,sill:false})
  })
  k.using(story(['Wings to the court','Flügel zum Hof'],['Two short wings frame the court on the terrace.','Zwei kurze Flügel rahmen den Hof auf der Terrasse.']),()=>{
    for(const [B,at] of [[[-6.6,13.6,1.4,24.4],[['n',[-2.6]],['w',[15.6,18.2]]]],[[-6.4,-22.4,1.4,-11.3],[['s',[-2.5]],['w',[-13.6,-16.4]]]]]){const Hw=17.2,f=walls(k,m,o,t,B,Hw,at.map(([a,b])=>[a,b,WEST]),{base:4});for(const n of ['w',at[0][0]]){const g=f[n];t.belt(g,[[7.1,.2,.1],[9.2,.16,.07],[10.1,.16,.07],[14.6,.16,.07]]);t.corners(g,7,Hw-.7,{w:.9,h:.44});cornice(m,t,g,Hw)}
      t.across(...B,Hw,24.8,{e0:3.8,e1:3.8,over:.42});const u=(B[0]+B[2])/2;t.point(u,24.7,B[1]+3.8,1.1);t.point(u,24.7,B[3]-3.8,1.1);for(const [n,l] of at)for(const c of l)t.dorm(f[n],c,15.4,{w:1.35,h:2.35,side:.42,foot:.25,deep:2.6,out:.4,top:'ped',crest:.7,cross:.55,cols:4,rows:5,head:.4})}
  })
}

function centre(k,m,o,t){
  const {loose,block}=m,B=[-.2,-4.2,16,6.2],H=20.4,C=1
  k.using(story(['Middle pavilion','Mittelpavillon'],['The middle rises above the wings, with a chapel on its upper floor. A small open bell tower stands on the steep roof.','Die Mitte überragt die Flügel, im Obergeschoss liegt eine Kapelle. Auf dem steilen Dach steht ein kleiner offener Glockenturm.']),()=>{
    const e=east(B[2],B[1],B[3]),w=west(B[0],B[1],B[3]),s=south(B[3],B[0],B[2]),n=north(B[1],B[0],B[2]),op=[],S={rim:.2,cols:2,rows:4,hood:'none',key:true},A={shape:'round',rim:.14,cols:4,rows:4,sill:false}
    for(const d of [-2.9,2.9]){op.push(...t.win(e,C+d,7.6,.85,2.8,S),...t.win(e,C+d,12.6,.9,2.9,S))}op.push(...t.win(e,C,12.6,1.55,2.9,{...S,cross:.6,cols:4}),...t.win(e,C,6,1.35,3.4,{rim:.24,sill:false,leaf:'#5d4638',cols:2}));for(const d of [-2.9,0,2.9])for(const q of [-.44,.44])op.push(...t.win(e,C+d+q,17.1,.66,1.95,A))
    for(const d of [-2.9,0,2.9])op.push(...t.win(w,C+d,13.3,.95,4.2,{...S,cross:.68,rows:7}));op.push(...t.win(w,C,7.05,1.3,2.5,{rim:.35,sill:false,leaf:'#3c3632'}));for(const d of [-2.9,2.9])op.push(...t.win(w,C+d,8.5,.8,2.2,{...A,rim:.2,rows:4}))
    for(const [f,u] of [[s,13.9],[n,13.9]])op.push(...t.win(f,u,17.2,.8,1.8,{...A,blind:true}))
    k.using({ink:'#d2cab4',kind:ASHLAR},()=>k.solid(box(...B),-1,H,{openings:op}));for(const f of [e,w,s,n]){t.belt(f,[[5.85,.24,.2],[7.1,.16,.1],[11.4,.2,.12],[12.4,.14,.1],[16.4,.2,.12]]);cornice(m,t,f,H);t.belt(f,[[H-1.15,.14,.1]])}
    // Grey stones between white ones on the garden front.
    loose('#b7ab90',PLAIN,()=>{for(let y=12.7,i=0;y<19;y+=.46,i++)for(const a of [.25,3.45,6.3,9.4])if(i%2){const b=a+.75;k.quad(...[[a,y],[b,y],[b,y+.4],[a,y+.4]].map(([q,v])=>o.spot(e,q,.012,v)))}})
    {const c=e.c(C);loose(STONE,PLAIN,()=>{for(const q of [-1.15,1.15])block(e,c+q-.2,c+q+.2,6,10,.16);block(e,c-1.5,c+1.5,10,10.4,.3);t.slab(e,t.arcs(c,10.4,3,.75,10),.24,-.02);m.arch(e,c,10.4,10.4,1.32,.18,.34,10)})}
    {const c=w.c(C);loose(STONE,PLAIN,()=>{for(const q of [-1.2,1.2])block(w,c+q-.22,c+q+.22,7,10,.16);block(w,c-1.6,c+1.6,10,10.35,.3);for(const q of [-1,1])t.slab(w,[[c+q*1.7,10.35],[c+q*.5,10.35],[c+q*.5,11.1]],.28,-.02);block(w,c-.45,c+.45,10.35,11.9,.12);m.arch(w,c,11.9,11.9,.28,.14,.2,8);for(const d of [-2.9,0,2.9])m.arch(w,w.c(C+d),17.75,17.75,.55,.14,.12,8)});const [x,,z]=o.spot(w,w.c(3.9),.35,0);m.figure(x,7.6,z,1.9,{ink:'#cfc7b2',turn:257})}
    t.along(...B,H,28.4,{e0:4.6,e1:4.6,over:.45,mid:C});t.point(4.4,28.3,C,1);t.point(11.4,28.3,C,1.1)
    for(const f of [e,w])for(const d of [-2.4,0,2.4]){if(d)t.dorm(f,C+d,H,{w:.7,h:.7,side:.42,foot:.4,deep:1.6,out:-.25,top:'arc',crest:.45,shape:'round',rows:2,cols:2,head:.1});else t.dorm(f,C,H,{w:.85,h:1.8,side:.32,foot:.35,deep:1.8,out:-.25,top:f===e?'arc':'ped',crest:.5,shape:f===e?'round':'rect',cols:2,rows:4,head:.2})}
    // The bell tower on eight posts.
    const [x,z]=P(8.6,C);k.using({ink:SLATES,kind:SLATE},()=>k.cone(x,z,1.15,1.05,26.2,29.4,8));loose('#e0ddd0',PLAIN,()=>{k.cone(x,z,1.25,1.25,29.4,29.6,8);for(let i=0;i<8;i++){const a=i/8*6.2832+.39;k.cone(x+Math.cos(a)*.95,z+Math.sin(a)*.95,.1,.1,29.6,31.2,6);const f=side(x,z,.92,i*45,.76);m.arch(f,f.long/2,30.75,30.75,.26,.12,.06,6)}k.cone(x,z,1.12,1.25,31.15,31.4,8)});k.cone(x,z,.18,.32,30.2,30.7,8);o.bell(x,z,[[1.3,31.4],[1.15,32],[.75,32.6],[.18,32.95]],{n:16});t.point(8.6,32.9,C,1.6)
  })
  k.using(story(['Garden steps','Gartentreppe'],['Two flights of steps climb to the door on the garden side.','Zwei Treppenläufe steigen zur Tür an der Gartenseite hinauf.']),()=>{
    k.using({ink:STONE,kind:ASHLAR},()=>k.solid(box(15.9,-.7,19,2.7),0,6));const f=east(19,-.7,2.7);m.balustrade(f,.05,f.long-.05,6,{h:.9,out:-.12,step:.3});t.win(f,1,3,1,1.9,{shape:'round',rim:.14,blind:true})
    for(const d of [-1,1]){const n=22,v0=C+d*1.7;for(let i=0;i<n;i++){const a=v0+d*i*.27,b=a+d*.28,y=6-(i+1)*.18;k.using({ink:'#cbc3ab',kind:PLAIN},()=>k.solid(box(16.2,Math.min(a,b),18.7,Math.max(a,b)),0,y))}const g=east(19,Math.min(v0,v0+d*6),Math.max(v0,v0+d*6)),c=v=>g.c(v);k.using({ink:'#c9b78f',kind:PLAIN},()=>{const q=[[v0,1],[v0+d*6,1],[v0+d*6,2.4],[v0,6.35]].map(([v,y])=>[c(v),y]);t.slab(g,q,0,-.3)});loose(STONE,PLAIN,()=>k.beam(o.spot(g,c(v0),-.15,6.4),o.spot(g,c(v0+d*6),-.15,2.45),.42,.16))}
  })
}

function moat(k,m,o,t){
  const {loose}=m,R={ink:ROUGH,kind:RUBBLE,loose:true}
  k.using(story(['Dry moat and bridge','Trockengraben und Brücke'],['A dry moat guards the house on three sides. A stone bridge leads from the yard to the court.','Ein Trockengraben schützt das Haus auf drei Seiten. Eine Steinbrücke führt vom Wirtschaftshof in den Hof.']),()=>{
    k.using(R,()=>{k.solid(box(-10.2,-19.6,-6,20.4),-2,7);k.solid(box(-19.6,-36.6,-18.4,-.6),-2,7.9);k.solid(box(-19.6,2.6,-18.4,38.4),-2,7.9);k.solid(box(-19.6,37.4,12,38.5),-2,6.6);k.solid(box(-19.6,-37,4,-36),-2,6.8)});loose(STONE,PLAIN,()=>{for(const b of [[-19.7,-36.7,-18.3,-.6],[-19.7,2.6,-18.3,38.5]])k.solid(box(...b),7.88,8);k.solid(box(-10.4,-19.6,-8.6,-.8),6.9,7.35);k.solid(box(-10.4,2.8,-8.6,20.4),6.9,7.35)});loose('#c8b692',PLAIN,()=>k.lid(box(-8.6,-11.4,-.2,13.6),7.04))
    t.wall([[-19.2,-40],[-19.2,-.7]],{h:.95,w:.55});t.wall([[-19.2,2.7],[-19.2,38]],{h:.95,w:.55})
    // Bridge with two arches.
    const s=south(2.6,-18.6,-10),n=north(-.6,-18.6,-10),hole=f=>[2.2,6.4].map(u=>[f.at(u),0,'round',3.1,5.4,1.2,'dark']);k.using(R,()=>k.solid(box(-18.6,-.6,-10,2.6),-2,7.2,{openings:[...hole(s),...hole(n)]}));for(const f of [s,n]){loose(STONE,PLAIN,()=>{for(const u of [2.2,6.4])m.arch(f,u,3.85,3.85,1.55,.35,.06,10)});k.using(R,()=>k.solid([f.at(0,.02),f.at(f.long,.02),f.at(f.long,-.35),f.at(0,-.35)],7.1,7.9))}
    loose(STONE,ASHLAR,()=>{for(const v of [-.9,2.9])k.solid(box(-19.9,v-.45,-19,v+.45),6,9.4)})
  })
}

function yard(k,m,o,t){
  const {loose}=m
  k.using(story(['Yard buildings','Wirtschaftsgebäude'],['Long outbuildings of the 15th and 16th centuries stand around the yard in front of the moat, with round towers at the corners.','Lange Nebengebäude des 15. und 16. Jahrhunderts stehen um den Hof vor dem Graben, mit Rundtürmen an den Ecken.']),()=>{
    const N=[-61.5,-28.6,-26.4,-15.9],s=south(N[3],N[0],N[2]),n=north(N[1],N[0],N[2]),e=east(N[2],N[1],N[3]),q=[];for(const u of [-57,-50,-43,-36,-30])q.push(...t.win(s,u,9.4,1.2,2,{cross:1,rim:.16,tooth:.45}));for(const u of [-53.5,-39.6])q.push(...t.win(s,u,8.4,2.2,3,{shape:'segment',rim:.25,tooth:.5,sill:false,leaf:'#6a5545'}));for(const u of [-55,-44,-33])q.push(...t.win(n,u,11,.9,1.2,{rim:.14}));q.push(...t.win(e,-22,10,1.2,2,{cross:1,rim:.16}))
    k.solid(box(...N),6,15,{openings:q});for(const f of [s,n,e]){t.belt(f,[[14.75,.26,.24]]);t.corners(f,8.5,14.6)}t.along(...N,15,23.2,{e0:4,e1:5,over:.35});for(const u of [-47.2,-38])t.dorm(s,u,14.8,{w:1.1,h:1.6,side:.3,foot:.3,deep:2.4,top:'ped',crest:.6,cross:1})
    const W=[-68,-11.4,-56.6,28],g=east(W[2],W[1],W[3]),h=west(W[0],W[1],W[3]),a=north(W[1],W[0],W[2]),r=[];for(const v of [-8,-1,6,13,20,25])r.push(...t.win(g,v,11.2,1.2,1.9,{cross:1,rim:.16,tooth:.45}));for(const v of [-4.5,9.5,16.6])r.push(...t.win(g,v,9.6,2.2,3.2,{shape:'segment',rim:.25,tooth:.5,sill:false,leaf:'#6a5545'}));for(const v of [-5,5,15])r.push(...t.win(h,v,12.5,.9,1.2,{rim:.14}))
    k.solid(box(...W),7,16.4,{openings:r});for(const f of [g,h,a]){t.belt(f,[[16.15,.26,.24]]);t.corners(f,9.6,16)}t.across(...W,16.4,25.2,{e0:4,e1:0,over:.35})
    for(const [u,v,rad,y,top] of [[-64.7,-28.2,3.7,16,23.4],[-69.8,31,3,13.5,18.6]]){const [x,z]=t.tower(u,v,rad,6,y,[[0,11,.6,1,{rim:.14,cols:2,rows:2}],[270,11,.6,1,{rim:.14,cols:2,rows:2}]]);t.hoop(u,v,rad,y-.25,.25,.2);o.bell(x,z,[[rad+.4,y],[rad*.95,y+.8],[.12,top]],{n:30});t.point(u,top-.1,v,.9)}
  })
}

export const castle=surveyed({
  id:'marcilly',name:['Château de Marcilly-sur-Maulne','Schloss Marcilly-sur-Maulne'],place:['Marcilly-sur-Maulne, France','Marcilly-sur-Maulne, Frankreich'],spot:[0.2339,47.5497],zero:80,survey:200,office:'fr',park:70,reach:210,woods:[60,0.2],themes:[['5',['Late Renaissance','Spätrenaissance']]],
  clear:clearOf([...BARE,ring([[14,-34],[60,-36],[60,24],[30,24],[14,34]]),ring([[-56,-34],[14,-42],[17,38],[-22,42],[-22,18],[-56,24]])]),
  look:{loose:true,wall:['#c8b592',6],trim:'#d9d1ba',windows:{wide:0.95,high:1.4,every:4.5,story:3.4},parts:[]},
  sun:[128,42],more,
  about:['The ground, the trees and the outlines come from the laser survey and the maps of the French mapping agency. The garden front and the court front with their windows, dormers and chimneys are drawn by hand after photographs. The laser lost the steep tops of the slate roofs, so their heights are read off photographs. Estimated are the north and south ends of the pavilions and the outbuildings around the yard. The rooms and the chapel inside are not shown.','Gelände, Bäume und Umrisse stammen aus der Laservermessung und den Karten des französischen Kartenamts. Gartenfront und Hofseite mit Fenstern, Gauben und Kaminen sind von Hand nach Fotografien gezeichnet. Die steilen Spitzen der Schieferdächer hat der Laser nicht erfasst, ihre Höhen sind aus Fotografien abgelesen. Geschätzt sind die Nord- und Südenden der Pavillons und die Nebengebäude um den Wirtschaftshof. Die Räume und die Kapelle im Inneren fehlen.'],
  stages:[[2026,['Today','Heute'],['The house with its dry moat and the yard in front of it.','Das Haus mit seinem Trockengraben und dem Wirtschaftshof davor.']]],
  mini:{view:[at3(2,10,1),bear(60),20,128],foot:-2},home:[at3(10,11,2),bear(72),5,62],cover:[at3(10,12,2),bear(68),4,54],
  sights:[[['Garden front','Gartenfront'],at3(12,11,1),bear(90),2,54],[['Middle pavilion','Mittelpavillon'],at3(14,14,1),bear(78),2,30],[['Court with the bridge','Hof mit der Brücke'],at3(-4,12,1),bear(262),12,40,null,[245,44]],[['Pavilions from the yard','Pavillons vom Wirtschaftshof'],at3(-8,13,14),bear(222),3,38,null,[225,42]],[['Outbuildings','Nebengebäude'],at3(-50,12,-10),bear(125),14,50],[['From above','Von oben'],at3(-14,4,0),bear(65),44,150]],
  story:[['The house stands where an older castle stood. It was built for the Fouquet family, some say in the second half of the 16th century, others say at the start of the 17th century under King Henry IV.','Das Haus steht am Platz einer älteren Burg. Es wurde für die Familie Fouquet gebaut, nach einer Quelle in der zweiten Hälfte des 16. Jahrhunderts, nach einer anderen zu Beginn des 17. Jahrhunderts unter König Heinrich IV.'],
    ['Its style recalls the drawings of the architect Androuet du Cerceau. The outbuildings around the yard are partly older than the house.','Sein Stil erinnert an die Zeichnungen des Architekten Androuet du Cerceau. Die Nebengebäude am Hof sind zum Teil älter als das Haus.'],
    ['A terrace on the east side was pulled down in the 19th century. The house has been a listed monument since 1944.','Eine Terrasse auf der Ostseite wurde im 19. Jahrhundert abgerissen. Seit 1944 steht das Haus unter Denkmalschutz.']],
  sources:[['Ministry of Culture, base Mérimée: Château de Marcilly','https://www.pop.culture.gouv.fr/notice/merimee/PA00097863'],['Touraine Loire Valley tourism: Château de Marcilly-sur-Maulne','https://www.tourainevaldeloire.com/en/offers/chateau-de-marcilly-sur-maulne-marcilly-sur-maulne-en-5151760/']]
})
