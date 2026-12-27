import {pave,PAVED,SIDE,surveyed} from './survey.js'
import {drum,mason,side} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,cutWall,frame,IRON,LEAVES,PLAIN,RUBBLE,SLATE,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs to the east, v to the
// south. The zero lies 60 m above the sea: the ground is at 4 before the west side, at 2 in the east and at -1 in the north.
const D=turned(0,0,88)
const WALL='#bdb39b',STONE='#d6ccb2',PANE='#e6e4da',SLATES='#5d6165',LEAD='#8f989e',BRICKS='#b58874',ROUGH='#b5ab92'
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-17,-15],[19,-15],[19,12],[-17,13]]]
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
  pave(data,ring([[-32,2],[-15,4],[-7,11],[4,11],[5,1],[18,-1],[32,-6],[34,4],[20,4],[9,8],[5,15],[-14,17],[-14,30],[-20,20],[-32,12]]))
  lawn(data,ring([[-12,18],[4,17],[9,9],[28,7],[28,24],[20,34],[2,60],[-2,40],[-10,30]]))
  k.using({ink:WALL,kind:RUBBLE},()=>{const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o,ground),all=[k,m,o,t]
    long(...all);east_(...all);pavilion(...all);garden(...all)})
}
const G={rim:.14,rows:5,cols:4,deep:.22},E=14.6

/** Single stones that show in the plaster, scattered over a face between the windows. */
const stones=(k,m,o,f,y0,y1,n,open=[])=>m.loose('#d2c6a8',PLAIN,()=>{for(let i=0;i<n;i++){const u=.4+k.roll()*(f.long-.9),y=y0+k.roll()*(y1-y0),w=.3+k.roll()*.4;if(open.some(([a,b,c,d])=>u+w>a-c/2-.4&&u<a+c/2+.4&&y+.3>b-.3&&y<b+d+.3))continue;k.quad(...[[u,y],[u+w,y],[u+w,y+.26],[u,y+.26]].map(([s,v])=>o.spot(f,s,.012,v)))}})

function long(k,m,o,t){
  const {loose,block}=m,B=[-7.3,-11,3,10.2]
  k.using(story(['Main house','Haupthaus'],['The long house with its steep roof has parts from the Middle Ages and the Renaissance. A tall chimney of brick stands on the south gable.','Das lange Haus mit dem steilen Dach hat Teile aus Mittelalter und Renaissance. Auf dem Südgiebel steht ein hoher Kamin aus Ziegeln.']),()=>{
    const e=east(B[2],B[1],B[3]),w=west(B[0],B[1],B[3]),s=south(B[3],B[0],B[2]),n=north(B[1],B[0],B[2]),oe=[...t.win(e,6.2,12,1.25,1.8,{...G,rows:4}),...t.win(e,6.2,7.6,1.35,2.6,G),...t.win(e,6.2,2.7,1.35,2.8,{...G,rows:6}),...t.win(e,2.9,7.6,1.15,2.4,G),...t.win(e,2.9,2.7,.75,2.6,{rim:.16,cross:1,cols:2}),...t.win(e,2.9,11.9,.75,.75,{shape:'round',rim:.14,sill:false,cols:2,rows:2})]
    const ow=[];for(const y of [4.5,8.6])ow.push(...t.win(w,7.1,y,1.3,2.3,G));for(const y of [4.6,9])ow.push(...t.win(w,-8.6,y,1.2,1.9,G))
    k.solid(box(B[0],B[1]+.45,B[2],B[3]-.45),-3,E,{openings:[...oe,...ow]});stones(k,m,o,e,2.5,14,60,[[4,2.7,1.4,2.8],[4,7.6,1.4,2.6],[4,12,1.3,1.8],[7.3,2.7,1,10]]);stones(k,m,o,w,4.5,14,30,[[18.1,4.5,1.3,7],[2.4,4.6,1.2,7]])
    t.gable(s,-1,E,22.9,[...t.win(s,-2.9,15.9,.62,1.75,{rim:.18,cross:.55,cols:2,rows:4})],{mid:s.c(-2.3),up:.15});stones(k,m,o,s,4.5,14,70);t.gable(n,-3,E,22.9,[...t.win(n,-2.3,9.6,1.1,1.7,G),...t.win(n,-2.3,16,.7,1.2,{rim:.14,cols:2})],{mid:n.c(-2.3),up:.15,cope:'ball'})
    for(const f of [s,e,w,n])t.corners(f,f===e?1.8:3.4,E-.4,{left:f!==e||false,right:f!==w});loose(STONE,PLAIN,()=>{for(const [y,h] of [[12.1,2],[8,2.2]]){const c=s.c(-3.6);block(s,c-.62,c+.62,y+h,y+h+.14,.06);block(s,c-.62,c-.5,y,y+h,.03);block(s,c+.5,c+.62,y,y+h,.03);block(s,c-.62,c+.62,y-.14,y,.06)}});loose('#b3a88c',PLAIN,()=>{for(const [y,h] of [[12.1,2],[8,2.2]])block(s,s.c(-4.1),s.c(-3.1),y,y+h,.012)})
    for(const f of [e,w])t.belt(f,[[E-.22,.2,.16]]);t.across(...B,E,22.9,{mid:-2.3,over:.25,ends:.02})
    // The chimney goes down into the gable with bricks and white stones in turn.
    k.using({ink:BRICKS,kind:BRICK},()=>{k.solid(box(-1.85,9.15,-.15,10.32),14.9,25.8);k.solid(box(-1.93,9.07,-.07,10.4),25.5,25.95)});loose(BRICKS,PLAIN,()=>{for(let i=0;i<9;i++)block(s,s.c(-1.85-(i%2)*.3),s.c(-.3+(i%3)*.12),9.6+i*.58,9.9+i*.58,.02)});loose(STONE,PLAIN,()=>{for(let i=0;i<9;i++)block(s,s.c(-1.8+(i%2)*.1),s.c(-.35),9.9+i*.58,10.18+i*.58,.02)});loose('#3a3c3e',IRON,()=>{const [x,z]=P(-1.6,9.7);k.cone(x,z,.04,.02,25.9,28,5)})
    t.flue(-3.2,-4.5,1.6,.9,20.5,24.4)
  })
  k.using(story(['Stair tower','Treppenturm'],['The spiral stair in this corner has only small windows. The roof of the main house runs down over it.','Die Wendeltreppe in dieser Ecke hat nur kleine Fenster. Das Dach des Haupthauses zieht sich darüber hinweg.']),()=>{
    const R=[[2.8,1.1],[4.5,.5],[5.3,-1.1],[5.3,-3],[2.8,-3]],a=F(2.8,1.1,4.5,.5),b=F(5.3,-1.1,5.3,-3),c=F(4.5,.5,5.3,-1.1),T=[14.55,13.2,12.6,12.6,14.55],S={rim:.12,cols:2,rows:2,deep:.25,sill:false},op=[...t.win(a,.75,2.1,.85,2.1,{rim:.16,sill:false,leaf:'#93a8b8'}),...t.win(a,.6,5.6,.35,.45,S),...t.win(a,.9,7.5,.7,1.2,{...S,rows:3}),...t.win(a,.9,10.8,.45,.6,S)]
    k.solid(ring(R).reverse(),-1,12.6,{openings:op});t.corners(a,2,12.4,{left:false,w:.5});t.corners(c,2,12.4,{w:.5,left:false});const r=ring(R);k.using({ink:WALL,kind:PLAIN},()=>{for(const i of [0,1,2]){const p=r[i],q=r[i+1];k.quad([p[0],12.5,p[1]],[q[0],12.5,q[1]],[q[0],T[i+1],q[1]],[p[0],T[i],p[1]])}});k.using({ink:SLATES,kind:SLATE},()=>{const u=ring([[2.7,1.35],[4.65,.75],[5.55,-1.05],[5.55,-3.2],[2.7,-3.2]]),y=[14.9,13.1,12.45,12.45,14.9];o.up(...u.map(([x,z],i)=>[x,y[i],z]))});t.win(a,1,13,.01,.01,{rim:0,sill:false})
  })
}

function east_(k,m,o,t){
  const {loose,block}=m
  k.using(story(['East wing','Ostflügel'],['The museum about Honoré de Balzac fills the house today. He came to stay with his friend Jean Margonne about ten times between 1825 and 1848.','Heute füllt das Museum über Honoré de Balzac das Haus. Er war zwischen 1825 und 1848 etwa zehnmal zu Gast bei seinem Freund Jean Margonne.']),()=>{
    const B=[2.9,-12.9,11.4,-2.6],s=south(B[3],4.6,B[2]),n=north(B[1],1,B[2]),e=east(B[2],B[1],B[3]),op=[...t.win(s,7.1,11.8,1.3,2,{...G,rows:4}),...t.win(s,7.1,7.9,1.35,2.4,G),...t.win(s,7.1,3.1,1.35,2.6,G),...t.win(n,8.6,11.7,1.3,2,{...G,rows:4}),...t.win(n,8.6,7.6,1.35,2.3,G),...t.win(n,8.9,4.8,.6,.8,{rim:.12,cols:2,rows:2}),...t.win(n,3.8,11.7,1.2,1.9,G),...t.win(n,3.8,7.6,1.2,2.2,G)]
    k.solid(box(1,B[1],B[2]-.45,B[3]),-4,E,{openings:op});t.gable(e,-3,E,23.3,[...t.win(e,-9.5,15.6,.6,1,{rim:.14,cols:2})],{mid:e.c(-7.2),up:.12});for(const f of [s,n]){t.belt(f,[[E-.22,.2,.16]]);t.corners(f,f===s?1.9:-1,E-.4,{left:false,right:f===s});stones(k,m,o,f,f===s?2.2:0,14,45,f===s?[[2.5,3.1,1.4,11]]:[[2.8,4.8,1.4,9],[7.6,7,1.4,7]])}
    t.gabled([P(11.4,-2.6),P(-2.4,-2.6),P(1.2,-12.9),P(11.4,-12.9)],P(11.4,-7.2),P(-2.4,-7.2),E,23.3,{over:.25,ends:.02});k.using({ink:BRICKS,kind:BRICK},()=>{k.solid(box(10.35,-6.4,11.5,-4.85),16,26.2);k.solid(box(10.27,-6.48,11.58,-4.77),25.9,26.35)});loose('#3a3c3e',IRON,()=>{const [x,z]=P(10.9,-5.6);k.cone(x,z,.04,.02,26.2,28,5)});t.flue(4.6,-3.5,1.1,.9,14.5,21.4,{ink:'#a9998a'});loose('#5b5f62',PLAIN,()=>{const f=south(-2.2,6.6,7.3);block(f,0,.45,14.9,15.5,.25,-1)})
    const L=[11.4,-12.9,17.3,-2.7],a=south(L[3],L[0],L[2]),b=east(L[2],L[1],L[3]),c=north(L[1],L[0],L[2]),q=[...t.win(a,14.2,7.4,1.25,2.2,G),...t.win(a,14.2,2.9,.95,1.3,{...G,rows:4}),...t.win(a,12.5,3.6,.4,.5,{rim:.12,cols:2,rows:2}),...t.win(b,-6,7.5,1,1.6,G),...t.win(b,-9.8,3.4,.6,.9,{rim:.12,cols:2,rows:2}),...t.win(c,15,7.4,1.2,2.1,G),...t.win(c,12.7,7.7,.6,.6,{shape:'round',rim:.12,sill:false,cols:2,rows:2}),...t.win(c,12.7,4.4,.5,.6,{rim:.12,cols:2,rows:2}),...t.win(c,14,.6,.9,.7,{shape:'round',rim:.14,sill:false,cols:4,rows:2})]
    k.solid(box(...L),-4,10.7,{openings:q});for(const f of [a,b,c]){t.belt(f,[[10.5,.2,.14]]);t.corners(f,f===c?-1:1.4,10.4,{left:f!==a,right:f!==c});stones(k,m,o,f,f===c?0:2,10,28,[[2.8,2.9,1.4,7]])}t.along(...L,10.7,16.9,{e1:5.4,mid:-7.4,over:.25});t.flue(16.9,-10.4,.7,.9,8,14.6,{ink:'#a9998a'});loose('#5b5f62',PLAIN,()=>{const f=south(-3.9,13.9,14.5);block(f,0,.5,11.9,12.45,.35,-1)})
  })
}

function pavilion(k,m,o,t){
  const {loose}=m
  k.using(story(['Pavilion','Pavillon'],['The west pavilion has four storeys of large windows under a steep roof.','Der Westpavillon hat vier Geschosse mit großen Fenstern unter einem steilen Dach.']),()=>{
    const B=[-15,-4.4,-6.9,4],s=south(B[3],B[0],-7.3),w=west(B[0],B[1],B[3]),n=north(B[1],-10.6,-7.3),op=[],H=18
    for(const [y,h] of [[4.35,2.5],[8.4,2.4],[12.2,2.2],[15.6,1.9]]){op.push(...t.win(s,-9.2,y,1.3,h,G));op.push(...t.win(w,.5,y,1.4,h,G))}
    k.solid(box(...B),-1,H,{openings:op});for(const f of [s,w]){t.belt(f,[[H-.36,.18,.12],[H-.18,.2,.26]]);t.corners(f,3.9,H-.4,{right:f===w})}stones(k,m,o,s,4.5,17,30,[[5.8,4,1.6,14]])
    t.across(...B,H,24.6,{e0:3,e1:3.4,mid:-10.4,over:.3});t.point(-10.4,24.5,-1.3,1.2);t.point(-10.4,24.5,.5,1.2)
    const C=[-15,-8,-10.7,-4.2],a=north(C[1],C[0],C[2]),b=west(C[0],C[1],C[3]),c=east(C[2],C[1],C[3]);k.solid(box(...C),-1,14,{openings:[...t.win(a,-12.5,8.6,.9,1.6,G),...t.win(a,-12.5,5,.6,1,{rim:.12,cols:2,rows:2}),...t.win(b,-6.3,4.1,1.05,2.3,{rim:.12,sill:false,leaf:'#8fa3b0'})]});loose(STONE,PLAIN,()=>{const c=b.c(-6.3);for(const q of [-.95,.95])for(let i=0;i<7;i++)m.block(b,c+q-.27,c+q+.27,4.05+i*.38,4.36+i*.38,i%2?.12:.2);m.block(b,c-1.35,c+1.35,6.75,7.15,.2);m.block(b,c-1.45,c+1.45,7.15,7.3,.32);t.slab(b,t.arcs(c,7.3,2.8,.85,10),.26,-.02)});for(const f of [a,b,c])t.belt(f,[[13.8,.2,.14]]);t.corners(a,4,13.6);k.using({ink:SLATES,kind:SLATE},()=>{const r=box(C[0]-.2,C[1]-.25,C[2]+.2,C[3]),y=[13.9,13.9,17.9,17.9],g=r.map(([x,z],i)=>[x,y[i],z]);o.up(...g);const [p,q,u,v]=g,d=([x,,z])=>[x,13.9,z];for(const [i,j] of [[q,u],[v,p]])k.polygon([i,j,d(i[1]>j[1]?i:j)])});k.solid(box(...C),14,14.02)
    t.flue(-7.9,-5.3,1.3,1,13,25.4,{foot:20.5,footInk:'#c9bea4',pots:3})
    k.solid(box(-14,-12,-10.4,-8),-1,6.6);k.using({ink:SLATES,kind:SLATE},()=>{const r=box(-14.2,-12.2,-10.2,-8),g=r.map(([x,z],i)=>[x,[6.4,6.4,8.4,8.4][i],z]);o.up(...g)})
  })
}

function garden(k,m,o,t){
  const {loose}=m,tuft=(u,v,s)=>{const [x,z]=P(u,v),y=t.at(x,z);loose(['#b3a27c','#a4966e','#bfae88'][Math.floor(k.roll()*3)],LEAVES,()=>{k.cone(x,z,s*.45,s*.75,y-.05,y+s*.45,6);k.cone(x,z,s*.75,s*.3,y+s*.45,y+s*.75,6)})}
  k.using(story(['Garden','Garten'],['Lines of feather grass cross the lawn before the house.','Reihen von Federgras ziehen sich über den Rasen vor dem Haus.']),()=>{
    for(const [a,b,c] of [[[-10,27],[2,26],[9,12]],[[-7,38],[4,27],[11,11]],[[-3,40],[7,25],[20,15]],[[0,43],[8,34],[20,35]],[[1,52],[4,43],[18,47]]])for(let i=0;i<=22;i++){const s=i/22,q=[0,1].map(j=>(1-s)**2*a[j]+2*s*(1-s)*b[j]+s*s*c[j]);if(k.roll()<.85)tuft(q[0]+k.roll()*.4,q[1]+k.roll()*.5,.6+k.roll()*.35)}
    for(let i=0;i<14;i++)tuft(4.6+i*.95,-.6-(i>3?1:0)+k.roll()*.3,.55);
    // Vines climb over the corner of the main house.
    for(const [u,v,r,h] of [[-4.6,10.9,1.3,2],[-3,11,1.6,3.2],[-1.4,10.8,1.8,4.6],[-.6,11.6,1.5,2.8],[.8,10.9,1.9,4.3],[1.6,11.7,1.5,2.7],[2.4,10.7,1.9,4.7],[3.7,9.5,1.7,4],[4,8.2,1.2,2.6],[3.7,7,.8,1.5]])t.bush(u,v,r,h,{ink:k.roll()<.5?'#4f6d30':'#577534'});t.bush(-17.4,9.6,1.8,2.2);t.bush(-20,11,1.4,1.7)
    loose('#6a5544',WOOD,()=>{for(const [u,v] of [[-12.6,6],[-11.2,6.4]]){const [x,z]=P(u,v),y=t.at(x,z);k.cone(x,z,.5,.5,y+.7,y+.75,10);k.cone(x,z,.06,.06,y,y+.7,5);for(const q of [-.8,.8])k.box(frame(x+q,z,0),.4,.4,y,y+.45)}})
    t.wall([[-34,-13],[-33.5,1]],{h:1.8,w:.5});t.wall([[-33,13],[-33,32],[-34,60]],{h:1.8,w:.5});for(const v of [1,12.6]){const [x,z]=P(-33.4,v),y=t.at(x,z);loose(STONE,ASHLAR,()=>k.box(frame(x,z,0),.9,.9,y-1,y+2.6))}
  })
}

export const castle=surveyed({
  id:'sache',name:['Château de Saché','Schloss Saché'],place:['Saché, France','Saché, Frankreich'],spot:[0.5447,47.2458],zero:60,survey:200,office:'fr',park:80,reach:200,woods:[60,0.2],themes:[['5',['Renaissance','Renaissance']]],
  clear:clearOf([...BARE,ring([[-46,-4],[-15,-9],[-8,14],[-14,34],[-42,30]]),ring([[-32,1],[-17,-9],[19,-14],[32,-6],[32,26],[22,32],[20,60],[0,62],[-14,28]])]),
  look:{loose:true,wall:['#cfc4a6',6],roof:['#6b5a50',6],trim:'#d6ccb2',windows:{wide:0.9,high:1.2,every:4,story:3},parts:[]},
  more,
  about:['The ground, the trees and the outlines come from the laser survey and the maps of the French mapping agency. The south, east and west sides with their windows, gables and chimneys are drawn by hand after photographs. Estimated are the north side of the pavilion and the small building beside it. The rooms, with the little chamber where Balzac wrote, are not shown.','Gelände, Bäume und Umrisse stammen aus der Laservermessung und den Karten des französischen Kartenamts. Süd-, Ost- und Westseite mit Fenstern, Giebeln und Kaminen sind von Hand nach Fotografien gezeichnet. Geschätzt sind die Nordseite des Pavillons und der kleine Anbau daneben. Die Räume mit der kleinen Kammer, in der Balzac schrieb, fehlen.'],
  stages:[[2026,['Today','Heute'],['The house as a museum about the writer Balzac.','Das Haus als Museum über den Schriftsteller Balzac.']]],
  mini:{view:[at3(1,9,-1),bear(145),18,96],foot:-3},home:[at3(1,9,-1),bear(142),7,58],cover:[at3(1,10,-1),bear(142),5,48],
  sights:[[['South gable','Südgiebel'],at3(-3,11,8),bear(172),3,40],[['Corner with the stair tower','Ecke mit dem Treppenturm'],at3(5,8,0),bear(128),5,34],[['Pavilion','Pavillon'],at3(-10,11,0),bear(238),5,30],[['North side','Nordseite'],at3(3,9,-8),bear(25),6,48],[['Garden','Garten'],at3(4,3,18),bear(160),24,62],[['From above','Von oben'],at3(1,4,0),bear(150),46,100]],
  story:[['The house has parts from the Renaissance and traces of an older building from the Middle Ages.','Das Haus hat Teile aus der Renaissance und Spuren eines älteren Baus aus dem Mittelalter.'],
    ['Its owner Jean Margonne was a friend of Honoré de Balzac. The writer stayed here about ten times between 1825 and 1848. In September 1834 he began his novel Father Goriot in Saché.','Der Besitzer Jean Margonne war ein Freund Honoré de Balzacs. Der Schriftsteller wohnte zwischen 1825 und 1848 etwa zehnmal hier. Im September 1834 begann er in Saché seinen Roman Vater Goriot.'],
    ['Paul Métadier bought the house in 1926. It opened as a museum in 1951 and has belonged to the department since 1958.','Paul Métadier kaufte das Haus 1926. 1951 öffnete es als Museum, seit 1958 gehört es dem Département.']],
  sources:[['Musée Balzac: History of the museum','https://www.musee-balzac.fr/en/decouvrir-le-musee/lhistoire-du-musee/'],['Musée Balzac: Dossier de presse 2026','https://www.musee-balzac.fr/wp-content/uploads/2026/05/MUSEE_BALZAC_DP_2026.pdf']]
})
