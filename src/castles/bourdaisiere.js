import {pave,PAVED,SIDE,surveyed} from './survey.js'
import {drum,mason,side} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,cutWall,frame,IRON,LEAVES,PLAIN,RUBBLE,SLATE,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the garden front to the east, v to the
// south. The zero lies 68 m above the sea: the terrace is at 1.2, the court at 2.5, the garden below the wall at -3.7.
const D=turned(39,14,83)
const WALL='#cfc5a9',STONE='#cbc2a6',PANE='#7a6c58',SLATES='#54585e',LEAD='#8f989e',BRICKS='#b79a8c',ROUGH='#bcb199'
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-90,-30],[-40,-34],[-38,-22.5],[20,-22],[58,-14],[58,26],[20,28],[-20,8],[-28,28],[-90,28]]]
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

const E=10,C=turned(-36,2,93)
function more(k,ground,p,data){
  // The trenches round the terrace are dry in the aerial pictures, although the map has water there.
  if(data.around)data.around.areas=data.around.areas.filter(a=>a[0]!==1||!a[1][0].some(([x,z])=>x>0&&x<120&&z>-70&&z<60))
  const c=(...l)=>l.map(q=>C.P(...q));lawn(data,c([25,3],[50,-1],[56,3],[54,7],[24,22],[21,16]));pave(data,c([8,-10],[54,-10],[60,20],[50,14],[52,0],[24,2],[20,16],[8,22]),(x,z)=>within(c([25,3],[50,-1],[56,3],[54,7],[24,22],[21,16]),x,z))
  lawn(data,ring([[-13,6.5],[56,-34],[56,20],[-27,20]]));lawn(data,ring([[-24,27],[24,27],[30,62],[-30,62]]))
  k.using({ink:WALL,kind:PLAIN},()=>{const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o,ground),all=[k,m,o,t]
    front(...all);back(...all);stables(...all);garden(...all)})
}
/** Flat pillars [[place along the face, y0, y1, width]] with foot and head. */
const pillars=(m,f,list,out=.1)=>m.loose(STONE,PLAIN,()=>{for(const [u,y0,y1,w=.3] of list){m.block(f,u-w/2,u+w/2,y0,y1,out);m.block(f,u-w/2-.07,u+w/2+.07,y1-.24,y1,out+.07);m.block(f,u-w/2-.05,u+w/2+.05,y0,y0+.2,out+.05)}})
/** A scroll of stone that leans on a wall: from (a, y0) wide at the foot to (b, y1) narrow at the top. */
const scroll=(t,m,f,a,b,y0,y1,out=.1)=>m.loose(STONE,PLAIN,()=>t.slab(f,[[b,y0],[a,y0],...[.15,.35,.55,.75,.9,1].map(s=>[a+(b-a)*(1-Math.sqrt(1-s*s*.98))**.8,y0+(y1-y0)*s]),[b,y1]],out,-.15))
const O=4.95,L=[[1.15,O],[O+.75,E-.95],[E+.05,E+2.75]]

function front(k,m,o,t){
  const {loose,block}=m,U=[-10.2,-6.5,6.2,9.9],s=south(5.4,-14.5,14),w=west(-14.5,-3.4,5.4),e=east(14,-3.4,5.4),n=north(-3.4,4,14),Q={cross:true,rim:.14,cols:4}
  k.using(story(['Garden front','Gartenfront'],['The Angelier family gave the house this front in the style of the Renaissance in the 19th century. Flat pillars frame every window, and the middle opens in arches like a gallery.','Die Familie Angelier gab dem Haus diese Front im Stil der Renaissance im 19. Jahrhundert. Flache Pfeiler rahmen jedes Fenster, und die Mitte öffnet sich in Bögen wie eine Galerie.']),()=>{
    const op=[];for(const u of U)op.push(...t.win(s,u,1.75,1.35,2.8,{...Q,cross:.7}),...t.win(s,u,O+.95,1.35,2.45,{...Q,sill:false}))
    k.solid(box(-14.05,-3.4,13.55,5.4),-1,E+.1,{openings:[...op,...[5.8,8.4,11.4].flatMap(u=>[...t.win(n,u,2.35,1.2,2.2,Q),...t.win(n,u,O+.95,1.2,2.4,Q)])]})
    for(const f of [s]){t.belt(f,[[1,.35,.12],[2,.14,.12],[O-.32,.3,.16],[O+.35,.18,.12],[E-.95,.22,.12],[E-.45,.22,.22],[E-.23,.22,.32]]);const P0=[-14.2,-12.2,-4.4,-3.1,2.5,3.8,12,13.7];for(const u of U)P0.push(u-1.05,u+1.05);pillars(m,f,P0.flatMap(u=>L.slice(0,2).map(([a,b])=>[s.c(u),a+(a>2?-.2:0),b-.3])))}
    loose(STONE,PLAIN,()=>{for(const [a,b] of [[-14.5,-2.9],[2.3,14]])block(s,s.c(a),s.c(b),E,E+.85,.02,-.28)});pillars(m,s,[-14.2,-12.2,-4.4,-3.1,2.5,3.8,12,13.7].map(u=>[s.c(u),E,E+.85]),.08)
    t.along(-14.3,-3.4,13.8,5.4,E,16.5,{mid:1,over:.25})
    for(const [f,q] of [[w,1],[e,0]]){const go=[];for(const v of q?[1]:[-.6,2.9])go.push(...t.win(f,v,1.75,1.4,2.8,{...Q,cross:.7}),...t.win(f,v,O+.95,1.4,2.55,Q));go.push(...t.win(f,1,E+.6,1.05,2.2,{shape:'round',rim:.18,cross:1,cols:2}));pillars(m,f,[f.c(-.1),f.c(2.1)].map(u=>[u,E+.2,E+3.1,.24]),.12);loose(STONE,PLAIN,()=>{const c=f.c(1);block(f,c-1.35,c+1.35,E+3.1,E+3.35,.2);t.slab(f,[[c-.5,E+3.35],[c+.5,E+3.35],[c+.42,E+3.9],...t.arcs(c,E+3.9,.84,.45,6),[c-.42,E+3.9]],.14,-.02);for(const d of [-1,1]){const [x,,z]=o.spot(f,c+d*1.1,.06,0);o.pinnacle(x,E+3.35,z,.8,.1)}});t.gable(f,-1,E,16.5,go,{cope:'goth',flower:1.9});t.belt(f,[[1,.35,.1],[O-.32,.3,.14],[O+.35,.18,.1],[E-.7,.22,.14],[E-.23,.22,.24]]);pillars(m,f,[-3.1,...q?[-.2,2.2]:[-1.9,1.15,4.1],5.1].flatMap(v=>L.slice(0,2).map(([a,b])=>[f.c(v),a,b-.3])))}
    // Stone dormers with a scrolled gable.
    for(const u of U){t.dorm(s,u,E+.05,{w:1.3,h:1.95,side:.42,foot:.12,head:.4,deep:3,top:'arc',crest:.6,cross:true,ball:true});const c=s.c(u);loose(STONE,PLAIN,()=>{for(const q of [-1,1]){const [x,,z]=o.spot(s,c+q*.95,-.02,0);o.pinnacle(x,E+2.7,z,1.05,.12)}});scroll(t,m,s,c-1.55,c-1,E+2.6,E+3.1);scroll(t,m,s,c+1.55,c+1,E+2.6,E+3.1)}
    for(const u of [-4,3.1])t.flue(u,2.3,.95,.8,14,19.2,{ink:'#b0816f',foot:14.9});loose('#b0816f',BRICK,()=>{for(const u of [-4,3.1])for(const a of [-.36,0,.36])k.solid(box(u+a-.12,1.95,u+a+.12,2.65),19.2,19.65)})
  })
  k.using(story(['Middle bay','Mittelrisalit'],['Above the wide door two galleries with double arches lie one over the other. The carved gable carries scrolls.','Über der breiten Tür liegen zwei Galerien mit Doppelbögen übereinander. Der geschnitzte Giebel trägt Voluten.']),()=>{
    const f=south(6.4,-2.85,2.25),c=f.long/2,H=E+3.15,open=[...t.win(f,-.3,1.2,3.3,3.15,{shape:'segment',rim:.2,sill:false,deep:.8,cols:6,rows:4,leaf:'#4c4038',key:true})];for(const q of [-1,1])for(const [y,h] of [[O+.75,3.05],[E+.35,2.65]])open.push(...t.win(f,-.3+q*1.02,y,1.42,h,{shape:'round',rim:.14,sill:false,deep:.85,cols:2,rows:4}))
    k.using({ink:STONE,kind:PLAIN},()=>k.solid(box(-2.85,2,2.25,6.4),-1,H,{openings:open}))
    t.belt(f,[[O-.35,.3,.24],[O+.35,.3,.16],[E-.5,.25,.2],[E-.25,.28,.32],[H-.35,.2,.18],[H-.1,.24,.34]]);const col=[];for(const u of [.22,.52,f.long-.52,f.long-.22])col.push([u,1.2,O-.4,.24],[u,O+.65,E-.5,.24],[u,E+.05,H-.35,.24]);col.push([c,O+.65,E-.5,.3],[c,E+.05,H-.35,.3]);pillars(m,f,col,.16)
    for(const y of [O+.65,E+.05])for(const q of [-1,1])m.balustrade(f,c+q*1.02-.7,c+q*1.02+.7,y,{h:.8,out:-.18,step:.28,every:9})
    for(const [u,a] of [[-.95,-.02],[f.long+.95,f.long+.02]]){const g=f.part(-1.5,f.long+1.5,-.9);scroll(t,m,g,u+1.5,a+1.5,E+.85,E+2.9)}
    // Scrolled gable in three steps with a niche and a shell on top.
    loose(STONE,PLAIN,()=>{const y=H+.14;t.slab(f,[[.15,y],[f.long-.15,y],[f.long-.2,y+.55],[f.long-.7,y+.95],[c+1.15,y+1],[c+.95,y+1.7],[c+.6,y+2],[c+.6,y+2.7],...t.arcs(c,y+2.7,1.2,.6,8),[c-.6,y+2.7],[c-.6,y+2],[c-.95,y+1.7],[c-1.15,y+1],[.7,y+.95],[.2,y+.55]],.08,-.35)
      for(const q of [-1,1]){m.arch(f,c+q*1.25,y+.42,y+.42,.5,.13,.18,10);m.arch(f,c+q*.9,y+1.35,y+1.35,.28,.1,.18,10,0,360)}m.arch(f,c,y+1.35,y+1.35,.45,.12,.2,12,0,360);block(f,c-.75,c+.75,y+2.58,y+2.72,.2);m.arch(f,c,y+2.72,y+2.72,.36,.1,.16,8);for(const u of [.2,1,f.long-1,f.long-.2]){const [x,,z]=o.spot(f,u,-.15,0);o.pinnacle(x,y+(u<.5||u>f.long-.5?.1:.95),z,1.1,.14)}})
    t.across(-2.7,.9,2.1,6.2,H,16.3,{over:.05,mid:-.3})
    k.using({ink:STONE,kind:ASHLAR},()=>{for(let i=0;i<4;i++){const r=4.1-i*.4;k.solid(Array.from({length:13},(_,j)=>{const a=j/12*Math.PI;return P(-.3+Math.cos(a)*r,6.2+Math.sin(a)*r*.75)}),0,1.22+i*.02-(3-i)*.17+.0)}})
  })
}

function back(k,m,o,t){
  const {loose,block}=m,Q={cross:true,rim:.16,cols:4}
  k.using(story(['House of 1794','Haus von 1794'],['Armand Dubernad built a plain square house in 1794, after the old castle had been pulled down. The Angelier family later covered it with new fronts and roofs.','Armand Dubernad baute 1794 ein schlichtes quadratisches Haus, nachdem das alte Schloss abgerissen war. Die Familie Angelier gab ihm später neue Fronten und Dächer.']),()=>{
    const w=west(-12.8,-15.5,-3),e=east(4,-23,-3.2),n=north(-23,-8.8,4),nw=west(-8.8,-23,-15.5),op=[]
    for(const [y,h] of [[2.9,2.4],[6.6,2.3]]){for(const v of y<4?[-13.4,-5.2]:[-13.5,-11.6,-9.8,-7.6,-5.2])op.push(...t.win(w,v,y,1.25,h,Q));for(const v of [-21.3,-18.8,-11.6,-8.9,-6])op.push(...t.win(e,v,y,1.25,h,Q));for(const u of [-6.6,.4,2.6])op.push(...t.win(n,u,y,1.2,h,Q));op.push(...t.win(nw,-20.8,y,1.1,h,Q))}
    op.push(...t.win(w,-11.7,2.9,.7,1.8,{rim:.14,cols:2}));op.push(...t.win(e,-15,2.6,1.5,3,{shape:'round',sill:false,leaf:'#6a5a48'}),...t.win(e,-15,6.6,1.3,2.3,Q))
    k.solid(box(-12.8,-15.5,4,-3),-1,E,{openings:op});k.solid(box(-8.8,-23,4,-10),-1,E,{openings:op});for(const f of [w,e,n,nw]){t.belt(f,[[1.6,.4,.1],[5.9,.22,.12],[E-.5,.2,.14],[E-.24,.24,.3]]);t.corners(f,2,E-.6)}
    // Porch with a balcony, and the double dormer above it.
    {const f=west(-13.9,-11.2,-6.3),a=south(-6.3,-13.9,-12.6),b=north(-11.2,-13.9,-12.6);k.using({ink:STONE,kind:ASHLAR},()=>k.solid(box(-13.9,-11.2,-12.6,-6.3),1,5.9,{openings:t.win(f,-8.75,2.3,2.7,2.95,{shape:'segment',rim:.25,sill:false,deep:1.1,leaf:'#5a4a3c',key:true})}));for(const g of [f,a,b])t.belt(g,[[5.2,.18,.12],[5.65,.28,.26]]);pillars(m,f,[[.35,2,5.2],[.95,2,5.2],[3.95,2,5.2],[4.55,2,5.2]],.16);m.balustrade(f,.1,f.long-.1,5.95,{h:.85,out:-.12,step:.3})
      const d=w.part(w.c(-10.75),w.c(-6.45),.06),L=d.long,H=E+3.1,dq=[];for(const u of [1.12,L-1.12])dq.push(...t.win(d,u,E+.35,1.25,2.15,{cross:true,rim:.14,cols:4}));k.solid([d.at(0),d.at(L),d.at(L,-3),d.at(0,-3)],E-.4,H,{openings:dq});pillars(m,d,[.2,L/2,L-.2].map(u=>[u,E,H-.25]),.12);t.belt(d,[[H-.2,.3,.22]])
      loose(STONE,PLAIN,()=>{for(const u of [1.12,L-1.12]){t.slab(d,[[u-.9,H+.1],[u+.9,H+.1],[u+.8,H+.6],...t.arcs(u,H+.6,1.5,.75,8),[u-.8,H+.6]],.08,-.3);m.arch(d,u,H+.55,H+.55,.5,.14,.2,8)}for(const u of [.1,L/2,L-.1]){const [x,,z]=o.spot(d,u,-.1,0);o.pinnacle(x,H+.1,z,1.7,.15)}});t.along(-12.7,-10.75,-7,-6.45,H,H+1.5,{over:.1,e0:.1})}
    loose(STONE,PLAIN,()=>block(w,0,w.long,E,E+.8,.02,-.3));
    m.balustrade(east(5,-16.2,-13.8),0,2.4,6.05,{h:.85,out:-.1,step:.3});loose(STONE,PLAIN,()=>k.solid(box(4,-16.2,5.1,-13.8),5.8,6.05))
    t.tiers([[-9.05,-23.25,4.25,-9,E],[-7.2,-21.4,2.6,-9,13],[-4.3,-19.7,-.5,-9,16]]);loose(LEAD,PLAIN,()=>k.lid(box(-4.2,-19.6,-.6,-9),16.05))
    t.along(-13,-15.6,-7,-9,E,14.6,{e0:3.1,e1:0});t.along(-13,-12.2,4.2,-2.6,E,21,{e0:5.2,e1:4.6,mid:-7.3});t.point(-7.7,21,-7.3,2.8);t.point(-.5,21,-7.3,2.8);loose(LEAD,PLAIN,()=>{const f=south(-7.15,-7.7,-.5);block(f,0,f.long,20.9,21.35,.1,-.3)})
    for(const [f,v] of [[e,-18.8],[e,-11.6],[e,-8.9],[n,-6.6],[n,1.6]])t.dorm(f,v,E,{w:1.1,h:1.6,side:.35,foot:.25,deep:2.4,top:'arc',crest:.6,cross:true,ball:true})
    t.flue(-10.4,-3.9,1.1,.9,11.5,17,{ink:'#b0816f'});t.flue(-8.8,-10.4,.95,.9,12,17.2,{ink:'#b0816f'});t.flue(-8.6,-14,.95,.9,12,17.2,{ink:'#b0816f'});t.flue(.9,-17,1.8,.9,12.5,18,{ink:'#b0816f'});t.flue(.6,-12.3,1.8,.9,12.5,18,{ink:'#b0816f'});t.flue(2.9,-6.9,.9,1.6,11.5,18,{ink:'#b0816f'})
  })
  k.using(story(['Corner towers','Ecktürme'],['The third Baron Angelier added the round tower in the north-west in 1890.','Der dritte Baron Angelier fügte 1890 den Rundturm im Nordwesten an.']),()=>{
    const [u,v,r]=[-13,-17.3,2.45],W={cross:true,rim:.18,cols:4},[x,z]=t.tower(u,v,r,-1,10.8,[[240,2.7,1.3,1.5,{...W,cross:1}],[240,6.8,1.3,2.4,W],[330,2.7,1,1.6,{...W,cols:2}],[330,6.8,1,2.3,{...W,cols:2}],[45,6.8,.9,2.2,{...W,cols:2}]]);for(const y of [2,5.4,6.1,9.9])t.hoop(u,v,r,y,.2)
    t.brackets(u,v,r,10.6,11.5,.45,28);k.using({ink:WALL,kind:PLAIN},()=>k.solid(drum(x,z,r+.45,[],36),11.5,13.7));t.hoop(u,v,r+.45,11.5,.2,.1);t.hoop(u,v,r+.45,13.4,.35,.22);o.bell(x,z,[[r+.8,13.65],[r+.2,14.5],[r*.62,17.3],[.18,21]],{n:36});loose(LEAD,PLAIN,()=>{k.cone(x,z,.3,.22,20.7,21.6,8);k.cone(x,z,.36,.12,21.6,21.9,8)});t.point(u,21.8,v,3.2)
    for(const b of [240])t.dorm(side(x,z,r+.62,bear(b),1.9),.95,11.5,{w:.95,h:1.75,side:.32,foot:.15,deep:2,top:'arc',crest:.6,cross:true,ball:true})
    const [a,b,q]=[-2.4,-23.3,1.75],[X,Z]=t.tower(a,b,q,-1,11.6,[[0,3,.8,2,W],[0,6.8,.8,2,W]]);t.hoop(a,b,q,5.9,.22);t.hoop(a,b,q,11.2,.4,.25);o.bell(X,Z,[[q+.3,11.6],[q*.95,12.3],[.1,16.2]],{n:28});t.point(a,16.1,b,1.6)
  })
}

function stables(k,m,o,t){
  const {loose,block}=m,B=8.4,T=14.9,K=[[-5.2,-22],[50.6,-22],[53.5,-10.5],[7.4,-10.5],[6.4,23],[-5.2,23]],c=K.map(q=>C.P(...q)),face=(a,b)=>C.F(...K[a],...K[b])
  k.using(story(['Stables','Stallungen'],['Two long buildings meet at an angle. Marquis Nicolas Gouffier de Crèvecœur had them built in the first half of the 17th century. An arched passage leads through to the kitchen garden.','Zwei lange Gebäude stoßen im Winkel aneinander. Marquis Nicolas Gouffier de Crèvecœur ließ sie in der ersten Hälfte des 17. Jahrhunderts bauen. Ein gewölbter Durchgang führt zum Küchengarten.']),()=>{
    const s=face(3,2),e=face(4,3),n=face(1,0),w=face(0,5),end=face(5,4),east_=face(2,1),op=[],W={rim:.2,cross:.62,cols:4,tooth:.5}
    // Every bay has a wide arch with a fan of glass above its door, and a dormer over it.
    const at=[4,10.6,17.2,23.8,30.4,37,43.2],on=[4,10.2,16.4,22.8,29.3].map(u=>e.long-u-.6),A={shape:'round',rim:.3,sill:false,deep:.7,cols:4,rows:4},ways=[[s,at],[e,on]]
    for(const [f,l] of ways)for(const u of l){op.push(...t.win(f,u,2.35,2.5,4.3,A));loose('#8a8176',PLAIN,()=>{for(const q of [-.55,0,.55])k.beam(o.spot(f,u,-.62,5.4),o.spot(f,u+Math.sin(q*1.7)*1.2,-.62,5.4+Math.cos(q*1.7)*1.17),.06,.06);block(f,u-1.25,u+1.25,5.33,5.47,-.55,-.7);if(l.indexOf(u)%2)block(f,u-1.23,u+1.23,2.4,5.35,-.5,-.66)})}
    for(const [f,l] of ways){pillars(m,f,l.flatMap(u=>[[u-1.75,2.2,5.6,.45],[u+1.75,2.2,5.6,.45]]),.12);t.belt(f,[[2.2,.5,.08]])}
    op.push(...t.win(n,37,2.2,3.1,3.9,{shape:'segment',rim:.35,sill:false,deep:1,leaf:'#5a4438',key:true}))
    for(const u of [5,14,24,44,51])op.push(...t.win(n,u,4.4,1,1.2,{rim:.16,cols:2}));for(const u of [6,16,28,38])op.push(...t.win(w,u,4,1,1.2,{rim:.16,cols:2}));for(const u of [3.4,8.2])op.push(...t.win(end,u,3.2,1.2,2,W),...t.win(end,u,-.2,1.1,1.6,{rim:.16,cols:2}));op.push(...t.win(east_,6,3.8,1.2,2,W))
    k.solid([...c].reverse(),-4,B,{openings:op});for(const f of [s,e,n,w,end,east_]){t.belt(f,[[B-.45,.18,.12],[B-.25,.28,.26]]);t.corners(f,f===w||f===end?0:2.2,B-.5,{left:f!==e,right:f!==s})}
    const q=(u,v)=>C.P(u,v);o.hip([q(53.5,-10.5),q(-5.2,-10.5),q(-5.2,-22),q(50.6,-22)],q(47.5,-16.2),q(.8,-16.2),B,T,{over:.35,ridge:LEAD});o.hip([q(7,-22),q(6.6,23),q(-5.2,23),q(-5.2,-22)],q(.8,-16.2),q(.8,18.4),B,T,{over:.35,ridge:LEAD})
    const dor={w:1,h:1.45,side:.36,foot:.15,deep:2.2,top:'arc',crest:.5,cols:4,rows:3,head:.35,ball:true};for(const [f,l] of ways)for(const u of l){t.dorm(f,u,B,dor);for(const q of [-1,1])scroll(t,m,f,u+q*1.3,u+q*.9,B+.1,B+.9,.02)}
  })
}

function garden(k,m,o,t){
  const {loose,block}=m,G=-3.75,Y=1.2,brick='#b79082',strip=(f,list,y0,y1,w=.75)=>loose(STONE,PLAIN,()=>{for(const u of list){let y=y0,i=0;for(;y<y1-.1;y+=.42,i++)block(f,u-w/2-(i%2?.12:0),u+w/2+(i%2?.12:0),y,Math.min(y+.38,y1),.12)}})
  const urn=(u,v,y)=>{const [x,z]=P(u,v);loose('#8d5a48',PLAIN,()=>{k.cone(x,z,.2,.2,y,y+.15,10);k.cone(x,z,.18,.36,y+.15,y+.6,10);k.cone(x,z,.42,.42,y+.6,y+.72,10)})}
  k.using(story(['Terrace wall','Terrassenmauer'],['Gustave Angelier had the terrace held by a wall of brick and stone in the style of the time of King Henry IV. Two flights of steps lead down to the garden of clipped yews.','Gustave Angelier ließ die Terrasse mit einer Mauer aus Ziegel und Stein im Stil der Zeit König Heinrichs IV. stützen. Zwei Treppenläufe führen hinab in den Garten mit geschnittenen Eiben.']),()=>{
    const run=(a,b,v,sign)=>{const f=south(v,a,b),n=Math.max(1,Math.round((b-a)/4.6));k.using({ink:brick,kind:BRICK},()=>k.solid(box(a,v-.8,b,v),G-1.6,Y));t.belt(f,[[Y-.35,.35,.18]]);strip(f,Array.from({length:n+1},(_,i)=>Math.min(f.long-.4,Math.max(.4,f.long*i/n))),G,Y-.35);m.balustrade(f,0,f.long,Y,{h:.95,out:-.25,step:.42,every:4.6})}
    run(-13,-2.3,22);run(1.7,12.4,22)
    // Bastions at both ends, with urns.
    for(const [a,b] of [[-20,-13],[12.4,19.4]]){k.using({ink:brick,kind:BRICK},()=>k.solid(box(a,20.4,b,24.6),G-1.6,Y));const s=south(24.6,a,b),e=east(b,20.4,24.6),w=west(a,20.4,24.6);for(const f of [s,e,w]){t.belt(f,[[Y-.35,.35,.18]]);strip(f,[.4,f.long-.4],G,Y-.35);m.balustrade(f,.3,f.long-.3,Y,{h:.95,out:-.25,step:.42})}for(const u of [a+.4,b-.4]){loose(STONE,PLAIN,()=>k.solid(box(u-.4,23.8,u+.4,24.6),Y,Y+1.5));urn(u,24.2,Y+1.5)}}
    // Landing in the middle with many sides and the two flights.
    const land=[[-2.3,20.5],[1.7,20.5],[1.7,22],[2.6,22.8],[2.6,24.4],[1.2,25.8],[-1.8,25.8],[-3.2,24.4],[-3.2,22.8],[-2.3,22]];k.using({ink:STONE,kind:ASHLAR},()=>k.solid(ring(land).reverse(),G-1.6,Y-.05));for(const [i,j] of [[4,5],[5,6],[6,7]]){const f=F(...land[j],...land[i]);m.balustrade(f,.1,f.long-.1,Y,{h:.95,out:-.2,step:.36,every:9});t.belt(f,[[Y-.35,.35,.16],[G+.6,.3,.14]])}
    {const f=south(25.8,-1.8,1.2);loose('#c9c0a4',PLAIN,()=>{block(f,.6,2.4,-.6,.3,.14);m.arch(f,1.5,-.2,-.2,.5,.12,.22,10)})}
    for(const d of [-1,1]){const a=d<0?-3.2:2.6,b=d<0?-13.8:13.2,n=27,st=(b-a)/n;for(let i=0;i<n;i++){const u0=a+i*st,u1=u0+st,y=Y-.05-(i+1)*(Y-G)/n;k.using({ink:'#d2c9ae',kind:PLAIN},()=>k.solid(box(Math.min(u0,u1),22,Math.max(u0,u1),24),G-1.4,y))}
      const f=south(24.3,Math.min(a,b),Math.max(a,b)),at=u=>f.c(u),yy=u=>Y-(u-a)/(b-a)*(Y-G);k.using({ink:brick,kind:BRICK},()=>k.polygon((d>0?[[a,G-1],[b,G-1],[b,G],[a,Y-.1]]:[[b,G-1],[a,G-1],[a,Y-.1],[b,G]]).map(([u,y])=>o.spot(f,at(u),.02,y))));loose(STONE,PLAIN,()=>{for(const [h,w,q] of [[.02,.3,.42],[.9,.18,.34]])k.beam(o.spot(f,at(a),-.15,yy(a)+h),o.spot(f,at(b),-.15,yy(b)+h),w,q);for(let i=1;i<26;i++){const u=a+(b-a)*i/26,[x,,z]=o.spot(f,at(u),-.15,0),y=yy(u);k.cone(x,z,.07,.12,y+.1,y+.4,6);k.cone(x,z,.12,.06,y+.4,y+.85,6)}for(const u of [b,(a+b)/2]){const p=P(u,24.15);k.box(frame(...p,-7),.55,.55,G-.5,yy(u)+1.15)}})}
    t.wall([[-28,4],[-28,21],[-20,21]],{h:.7,w:.5});t.wall([[19.4,21],[30,21.6],[40,23.4],[47,26]],{h:.7,w:.5});t.wall([[-27.6,4.8],[-15.4,4.8]],{h:.8,w:.5});for(let i=0;i<5;i++)t.bush(-26+i*2.4,5.7,.55,.9);t.wall([[-14,-39],[48,-32]],{h:1,w:.5})
  })
  k.using(story(['Clipped garden','Formschnittgarten'],['Round yews stand between low hedges below the terrace.','Runde Eiben stehen zwischen niedrigen Hecken unter der Terrasse.']),()=>{
    for(const [u,v,r] of [[-12.6,32.4,1.3],[-18.6,34.5,1.1],[-8.4,36.3,1],[-13,38,1.1],[-20,40.5,1],[-3.5,39.4,1.1],[-10.6,41.6,1],[-7,43.5,1.1],[-16.6,46.4,1.4],[-5.2,47.6,1.3],[0,35.5,1.5],[3.8,39.4,1.1],[8.6,36.8,1],[13,32.4,1.3],[18.8,34.5,1.1],[12.8,38.4,1.1],[20.4,40.5,1],[11,42,1],[7,43.6,1.3],[5.3,47.6,1.1],[16.8,46.6,1.3],[0,49.2,1.6],[12.2,49.2,1.3],[-4.7,56,1.5],[.3,55.6,1],[5.2,56,1.6],[-17.6,55.4,1.3],[-14.8,57.6,1.4],[17.8,55.4,1.4],[15.2,57.8,1.2],[-31,32.6,1.4],[-28.4,30.4,1.1],[-30,39.4,1.3],[-27.4,41.2,1.3],[28,30.4,1.1],[30.2,33,1.1],[27.4,41.5,1.2],[30,39.6,1],[3.3,-33,1.4],[9.2,-32,1.4],[14.8,-31,1.4],[20.6,-29.8,1.3],[26,-28.6,1.2],[32.5,-27.2,1.2],[39.6,-25.8,1.3],[14.3,-18,1.6],[9.3,-18.7,.9],[14.2,-8,1.5],[17,9,1.5],[30.2,4.4,1.5],[30.2,11.6,1.3],[44.4,11.7,1.5],[35.8,-1.4,1.4],[45.4,-1.6,1.4],[35.6,-16.4,1.4],[46.2,-16.4,1.4],[43,-5,1.3],[30,-22,1.4]])t.bush(u,v,r*1.05,r*1.7,{ink:r>1.35?'#3d5a2f':'#476636'})
    const arc=(u,v,r,a,b,h=.55)=>{const l=[];for(let q=a;q<=b;q+=20)l.push([u+Math.cos(q/57.3)*r,v+Math.sin(q/57.3)*r]);t.hedge(l,h,.6)};for(const d of [-1,1]){arc(d*12.8,40,7.6,0,360);arc(d*12.8,38.4,3.2,0,360);t.hedge([[d*2.2,33],[d*2.2,38],[d*4.8,44],[d*3,50],[d*1,53]],.55,.6);t.hedge([[d*7,53],[d*4.5,58],[0,60]],.55,.6)}arc(0,49.2,2.8,0,360)
    loose('#8f86a8',LEAVES,()=>{for(const d of [-1,1])for(let i=0;i<12;i++){const a=i/12*6.28,[x,z]=P(d*12.8+Math.cos(a)*5.3,39.4+Math.sin(a)*5.3),y=ground(x,z);k.cone(x,z,.5,.35,y,y+.5,6)}})
  })
  function ground(x,z){return t.at(x,z)}
}

export const castle=surveyed({
  id:'bourdaisiere',name:['Château de la Bourdaisière','Schloss La Bourdaisière'],place:['Montlouis-sur-Loire, France','Montlouis-sur-Loire, Frankreich'],spot:[0.8382,47.3699],zero:68,survey:200,office:'fr',park:85,reach:230,woods:[60,0.25],themes:[['5',['19th century','19. Jahrhundert']]],
  clear:clearOf([...BARE,ring([[-30,-36],[50,-36],[50,24],[34,60],[-34,60],[-34,20]])]),
  look:{loose:true,wall:['#d8ccaa',6],trim:'#ddd3b6',windows:{wide:0.95,high:1.3,every:4.5,story:3},parts:[]},
  more,
  about:['The ground, the trees and the outlines come from the laser survey and the maps of the French mapping agency. The garden front, the court side with the round tower and the terrace wall are drawn by hand after photographs, window by window. Estimated are the fronts to the north and the east, the backs of the stables and the exact lines of the hedges. The rooms and the tomato garden are not shown.','Gelände, Bäume und Umrisse stammen aus der Laservermessung und den Karten des französischen Kartenamts. Gartenfront, Hofseite mit Rundturm und Terrassenmauer sind von Hand nach Fotografien gezeichnet, Fenster für Fenster. Geschätzt sind die Fronten nach Norden und Osten, die Rückseiten der Stallungen und der genaue Verlauf der Hecken. Die Räume und der Tomatengarten fehlen.'],
  stages:[[2026,['Today','Heute'],['The house of 1794 with its fronts of the 19th century and the stables of the 17th century.','Das Haus von 1794 mit Fronten des 19. Jahrhunderts und den Stallungen des 17. Jahrhunderts.']]],
  mini:{view:[at3(-2,8,-5),bear(150),22,118],foot:-4},home:[at3(-1,6,6),bear(163),8,68],cover:[at3(-1,8,3),bear(165),4,56],
  sights:[[['Garden front','Gartenfront'],at3(-.3,7,5),bear(180),2,46],[['Arches in the middle','Bögen der Mitte'],at3(-.3,9,6),bear(170),4,20],[['Court side','Hofseite'],at3(-12,8,-8),bear(262),8,40],[['Stables','Stallungen'],at3(-48,6,-20),bear(150),14,52],[['Clipped garden','Formschnittgarten'],at3(0,-3,40),bear(185),26,60],[['From above','Von oben'],at3(-14,0,4),bear(170),44,150]],
  story:[['A fortress of Marshal Jean le Meingre stood here in the 14th century. About 1520 Philibert Babou rebuilt it as a Renaissance house for himself and his wife Marie Gaudin.','Im 14. Jahrhundert stand hier eine Festung des Marschalls Jean le Meingre. Um 1520 baute Philibert Babou sie für sich und seine Frau Marie Gaudin zu einem Renaissancehaus um.'],
    ['In 1768 the duke of Choiseul had most of it pulled down. Only the stables of the 17th century stayed. In 1794 Armand Dubernad built a new square house on the old site.','1768 ließ der Herzog von Choiseul das meiste abreißen. Nur die Stallungen des 17. Jahrhunderts blieben. 1794 baute Armand Dubernad an der alten Stelle ein neues quadratisches Haus.'],
    ['The Angelier family bought the estate in 1802. It gave the house its Renaissance front, a chapel, the terrace wall and in 1890 the north-west tower. The princes de Broglie bought it in 1991.','Die Familie Angelier kaufte den Besitz 1802. Sie gab dem Haus die Renaissancefront, eine Kapelle, die Terrassenmauer und 1890 den Nordwestturm. 1991 kauften es die Fürsten de Broglie.']],
  sources:[['Château de la Bourdaisière: History','https://www.labourdaisiere.com/en/portfolio/history/']]
})
