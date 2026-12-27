import {pave,PAVED,SIDE,surveyed} from './survey.js'
import {drum,mason,side} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,cutWall,frame,IRON,LEAVES,PLAIN,RUBBLE,SLATE,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the axis of the house to the east, v to the
// south. The zero lies 77 m above the sea: the lawn before the west front is at 1.4, the court in the east at 2.2, the north end at 0.2.
const D=turned(0,0,95.3)
const WALL='#c6b596',STONE='#e4ddc8',PANE='#7c6e5e',SLATES='#575a5e',LEAD='#8f989e',BRICKS='#ab8370',ROUGH='#b0a58f'
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-19,-29],[14,-29],[28,-2],[28,28],[-4,28],[-6,2],[-19,-6]]]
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
  const wall=(list,{h=1,w=.5,ink=ROUGH,kind=RUBBLE,cope=STONE,deep=1.4,step=5,top}={})=>{for(let i=1;i<list.length;i++){const a=P(...list[i-1]),b=P(...list[i]),l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/step)),turn=Math.atan2(b[0]-a[0],a[1]-b[1])*57.2958;for(let j=0;j<n;j++){const q=s=>[a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s],y=Math.max(...[j/n,(j+.5)/n,(j+1)/n].map(s=>ground(...q(s)))),g=frame(...q((j+.5)/n),turn),Y=top??y+h;k.using({ink,kind},()=>k.box(g,l/n+.02,w,Math.min(y,Y)-deep,Y));if(cope)loose(cope,PLAIN,()=>k.box(g,l/n+.02,w+.16,Y,Y+.12))}}}
  /** A clipped bush: r wide, h high; ball or cone. */
  const bush=(u,v,r,h,{ink='#466133',cone=false}={})=>{const [x,z]=P(u,v),y=ground(x,z);loose(ink,LEAVES,()=>{k.cone(x,z,r*.75,r,y-.1,y+h*.3,9);if(cone)k.cone(x,z,r,.05,y+h*.3,y+h,9);else{k.cone(x,z,r,r*.72,y+h*.3,y+h*.7,9);k.cone(x,z,r*.72,.08,y+h*.7,y+h,9)}})}
  const hedge=(list,h=.8,w=.8,ink='#4c6936')=>{for(let i=1;i<list.length;i++){const a=P(...list[i-1]),b=P(...list[i]),l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/8)),turn=Math.atan2(b[0]-a[0],a[1]-b[1])*57.2958;loose(ink,LEAVES,()=>{for(let j=0;j<n;j++){const s=(j+.5)/n,x=a[0]+(b[0]-a[0])*s,z=a[1]+(b[1]-a[1])*s,y=ground(x,z);k.box(frame(x,z,turn),l/n+.05,w,y-.5,y+h)}})}}
  return {place,slab,arcs,bars,belt,teeth,corners,win,dorm,flue,along,across,gabled,tiers,gable,tower,hoop,brackets,point,wall,bush,hedge}
}

const E=9.6,W1=8
function more(k,ground,p,data){
  lawn(data,[[-120,-10],[-21,-10],[-21,26],[-34,30],[-60,45],[-120,70]]);lawn(data,[[-17,-3],[-13,-5],[-3,-5],[1,3],[2,17],[-1,24],[-14,26],[-17,18]])
  pave(data,[[-4,24],[18,23],[20,33],[-4,32],[-12,28]]);pave(data,ring([[19.5,-6],[40,-6],[40,20],[20,30],[19.5,24]]));pave(data,ring([[-7,-28],[10,-28],[19,-4],[9,-.5],[9,-15],[-5,-16]]))
  k.using({ink:WALL,kind:PLAIN},()=>{const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o,ground),all=[k,m,o,t]
    main(...all);middle(...all);old(...all);k.using({loose:true},()=>terrace(...all))})
}
const Q={hood:'drip',tooth:.62,cross:true},Q2={hood:'flat',cross:true}

function main(k,m,o,t){
  const {loose,block}=m,[u0,v0,u1,v1]=[5.2,2,19.5,20],w=west(u0,v0,v1),s=south(v1,u0,u1),e=east(u1,v0,v1),n=north(v0,u0,u1)
  /** Squares of brick between white stones, as in a chessboard. */
  const chess=(f,a,b,y0,y1,step=.3)=>loose('#b98468',PLAIN,()=>{for(let i=0,u=a;u<b-.05;u+=step,i++)for(let j=0,y=y0;y<y1-.05;y+=step,j++)if((i+j)%2)k.quad(...[[u,y],[u+step,y],[u+step,y+step],[u,y+step]].map(([q,v])=>o.spot(f,q,.03,v)))})
  k.using(story(['New wing','Neuer Flügel'],['Santiago Drake del Castillo, who came from Cuba, had this tall wing built in the 1850s and 1860s. Gables with brick and stone in a chessboard rise into the steep roof.','Santiago Drake del Castillo aus Kuba ließ diesen hohen Flügel in den 1850er und 1860er Jahren bauen. Giebel mit Schachmuster aus Ziegel und Stein ragen in das steile Dach.']),()=>{
    const op=[...t.win(w,5.95,6.3,1.1,2.5,Q),...t.win(w,5.95,2.5,1.1,2.6,Q),...t.win(w,8.5,6.3,1.35,2.6,Q),...t.win(w,8.5,2.2,1.35,2.95,{...Q,cross:.55}),...t.win(w,13.7,6.4,1.7,2.65,Q),...t.win(w,13.7,2.5,1.7,2.75,Q)]
    for(const u of [9.2,12.9,16.8])op.push(...t.win(s,u,6.4,1.4,2.5,Q),...t.win(s,u,2.1,1.5,3.2,{...Q,cross:.7}))
    for(const v of [4.6,6.8,16.6])op.push(...t.win(e,v,6.4,1.35,2.5,Q2),...t.win(e,v,2.9,1.35,2.6,Q2));op.push(...t.win(e,18.6,6.4,.9,2.2,{...Q,cross:false}),...t.win(e,11.2,8.0,1.5,1.2,{...Q,cross:1}))
    k.solid(box(u0,v0,u1,v1),-2,E,{openings:op});for(const f of [w,s,e,n]){t.belt(f,[[E-.32,.3,.18]]);t.corners(f,1,E-.4);loose(STONE,PLAIN,()=>block(f,0,f.long,-1.5,1.75,.06))}
    t.across(u0,v0,u1,v1,E,23.4,{e0:6.6,e1:6.8,mid:11.6,over:.3});t.point(11.6,23.4,8.6,1.6);t.point(11.6,23.4,13.2,3.2)
    // Two gables of the west front with the chimney between them.
    t.dorm(w,8.5,E-.1,{w:1.3,h:1.75,side:.85,foot:.75,deep:4,top:'goth',crest:2.9,cross:true,hood:'drip'});t.dorm(w,13.7,E-.1,{w:1.7,h:2.2,side:.95,foot:1.1,deep:4.6,top:'goth',crest:3.4,cross:true,hood:'drip'})
    k.using({ink:STONE,kind:ASHLAR},()=>{const a=w.c(9.9),b=w.c(12),q=w.at;k.solid([q(a),q(b),q(b,-2.6),q(a,-2.6)],E-.6,11.7);k.solid([q(a+.2,.32),q(b-.2,.32),q(b-.2,-.6),q(a+.2,-.6)],-1,12.6)});chess(w,w.c(9.95),w.c(10.2),E,11.6);chess(w,w.c(11.85),w.c(12),E,11.6);{const f=west(u0-.04,v0,v1);chess(f,w.c(7.05),w.c(7.7),E+.1,10.4);chess(f,w.c(9.25),w.c(9.9),E+.1,12.2);chess(f,w.c(12),w.c(12.65),E+.1,11.6);for(const c of [8.5,13.7])chess(f,w.c(c)-.6,w.c(c)+.6,c<9?12.75:14.1,c<9?13.65:15.3)}
    loose('#3d3f41',IRON,()=>{const f=west(u0-.36,v0,v1),c=w.c(10.95);for(const y of [7.4,11.6]){block(f,c-.05,c+.05,y-.5,y+.4,.05);block(f,c-.3,c+.3,y,y+.1,.05)}})
    t.flue(7.2,10.95,1.3,1.8,12.4,23.6,{foot:14.2});t.flue(11.6,17.6,1.1,1.6,14,22.6,{foot:15});t.flue(16.4,5.4,1.2,1.6,13,22,{foot:14});t.flue(13,3,1.6,.9,10,16.6)
    for(const u of [9.2,16.8])t.dorm(s,u,E-.1,{w:1.25,h:1.7,side:.5,foot:.7,deep:3,top:'goth',crest:2.3,cross:true});for(const v of [5.6,17])t.dorm(e,v,E-.1,{w:1.3,h:1.7,side:.5,foot:.7,deep:3,top:'goth',crest:2.5,cross:true})
    for(const [f,c,y] of [[w,6.8,16.2],[w,15.6,15.6]])t.dorm(f,c,y,{w:.6,h:.7,side:.2,foot:.1,deep:1.6,out:f===w?-3.1:0,crest:.5,ink:'#6b665e',kind:PLAIN})
  })
  k.using(story(['Entrance','Eingang'],['The court with the entrance lies on the east side.','Der Hof mit dem Eingang liegt auf der Ostseite.']),()=>{
    const p=[19.3,8.3,23,14.1],f=east(p[2],p[1],p[3]),a=south(p[3],p[0],p[2]),b=north(p[1],p[0],p[2]),arch={shape:'round',rim:.28,tooth:0,cols:2,sill:false,deep:.6};k.using({ink:STONE,kind:ASHLAR},()=>k.solid(box(...p),0,6.9,{openings:[...t.win(f,11.2,2.35,2,3.4,{...arch,leaf:'#6a5140'}),...t.win(a,21.2,2.6,1.5,2.9,arch),...t.win(b,21.2,2.6,1.5,2.9,arch)]}));for(const g of [f,a,b]){t.belt(g,[[2,.25,.12],[6.3,.2,.12],[6.65,.3,.24]]);m.balustrade(g,.1,g.long-.1,6.95,{h:.9,out:-.15,step:.4})}
    loose('#c9c0aa',PLAIN,()=>{for(let i=0;i<4;i++)k.solid(box(22.9,9.4-i*.35,23.4+i*.4,13+i*.35),1,2.3-i*.16)})
    const c=[8.9,-.5,18.3,2.2],h=north(c[1],c[0],c[2]),q=[];for(const u of [11,13.8,16.6])q.push(...t.win(h,u,5.2,1.1,1.9,{tooth:.5}),...t.win(h,u,2,1.1,2.1,{tooth:.5}));k.solid(box(...c),-1,8,{openings:q});t.belt(h,[[7.7,.28,.16]]);k.using({ink:SLATES,kind:SLATE},()=>{const r=box(c[0]-.2,c[1]-.3,c[2]+.2,c[3]),y=[7.95,7.95,9.7,9.7],g=r.map(([x,z],i)=>[x,y[i],z]);o.up(...g);k.polygon([...g].reverse());k.polygon(g.map(([x,yy,z])=>[x,yy,z]))})
  })
  k.using(story(['Battlement tower','Zinnenturm'],['A round tower with a wreath of brackets and battlements stands at the south-west corner, in the taste of the 19th century.','An der Südwestecke steht ein Rundturm mit einem Kranz aus Konsolen und Zinnen, im Geschmack des 19. Jahrhunderts.']),()=>{
    const [u,v,r]=[5.05,19.75,2.3],up={shape:'round',rim:.26,tooth:.5,cols:2,hood:'none'},lo={hood:'drip',tooth:.5};const [x,z]=t.tower(u,v,r,-1,12.8,[[270,8,.95,2.3,up],[270,3,.9,2.1,lo],[180,8,.95,2.3,up],[180,3,.9,2.1,lo],[225,5.2,.2,.9,{slit:true}]]);t.hoop(u,v,r,7.1,.26);t.hoop(u,v,r,1.3,.3,.1);t.brackets(u,v,r,11.6,12.8,.42,26)
    const big=drum(x,z,r+.42,[],32);k.using({ink:STONE,kind:ASHLAR},()=>{k.solid(big,12.78,13);k.parapet(big,12.95,{thick:.3,breast:.55,high:.55,merlon:.75,gap:.42,loops:false,cope:STONE})});loose('#4a463c',PLAIN,()=>{for(let i=0;i<14;i++){const f=side(x,z,r+.42,i*360/14,.5);block(f,.22,.28,13.1,13.75,.03);block(f,.12,.38,13.4,13.47,.03)}})
  })
}

function middle(k,m,o,t){
  const {loose,block}=m,slit=(f,c,y,w=.7,h=.6)=>t.win(f,c,y,w,h,{rim:.1,sill:false,cols:2,rows:1,deep:.3})
  k.using(story(['Middle wings','Mittlere Flügel'],['Two lower wings join the old house to the new one around a small court.','Zwei niedrigere Flügel verbinden das alte Haus mit dem neuen um einen kleinen Hof.']),()=>{
    const w=west(-1,-6.8,2),s=south(2,-1,2.6),e=east(8.9,-14.8,-.5),n=north(-14.8,-5.3,8.9),b=south(-6.8,-5.3,-1)
    const op=[...t.win(w,-3,2.9,1.35,3.2,Q),...slit(w,-3.6,.45),...slit(w,-2.2,.7),...t.win(w,-5.7,.25,1,1.2,{shape:'segment',rim:.2,sill:false,leaf:'#7a6a55'}),...t.win(s,.7,2.9,1.2,3.1,Q),...slit(s,.2,1.55),...slit(s,1.4,1.55)]
    for(const v of [-12.6,-9.4,-6.2,-3])op.push(...t.win(e,v,4.6,1.2,2.3,Q2),...t.win(e,v,1.7,1.1,1.8,{}));for(const u of [-3,.6,4.2,7])op.push(...t.win(n,u,4.4,1.2,2.4,Q2),...t.win(n,u,1.3,1.1,1.8,{}))
    k.solid(box(-1,-14.8,8.9,2),-2,W1,{openings:op});k.solid(box(-5.4,-14.8,-.9,-6.8),-2,W1,{openings:[...op,...t.win(b,-3.1,2.9,1.4,3.2,Q),...slit(b,-3.8,.6),...slit(b,-2.3,.6)]})
    for(const f of [w,s,e,n,b]){t.belt(f,[[W1-.3,.28,.16]]);t.corners(f,1.6,W1-.35,{left:f!==b&&f!==w,right:f!==b});loose(STONE,PLAIN,()=>block(f,0,f.long,-1.6,1.45,.06))}
    t.across(-1,-14.8,8.9,2,W1,14.9,{e0:3.8,e1:4.4,over:.3});t.along(-6.5,-14.8,4,-6.8,W1,14.4,{over:.3});t.point(3.95,14.8,-2.5,.9)
    t.dorm(w,-3,W1-.1,{w:.95,h:1.75,side:.6,foot:.7,top:'goth',crest:2.4,deep:3,hood:'drip'});t.dorm(b,-3.1,W1-.1,{w:.95,h:1.75,side:.6,foot:.7,top:'goth',crest:2.4,deep:3,hood:'drip'})
    for(const v of [-7.6,-2.6]){const [x,z]=P(8.7,v),f=east(8.9,v-1.4,v+1.4);t.dorm(f,v,W1-.1,{w:1.1,h:1.8,side:.5,foot:.6,top:'goth',crest:2.2,deep:3,cross:true})}t.dorm(n,-1,W1-.1,{w:1.1,h:1.8,side:.5,foot:.6,top:'goth',crest:2.2,deep:3});t.dorm(n,5.6,W1-.1,{w:1.1,h:1.8,side:.5,foot:.6,top:'goth',crest:2.2,deep:3})
    t.flue(1,-5.6,1.5,.95,11,16.2);t.flue(-1.6,-11.6,1.4,.9,13,17);t.flue(6.4,-10.6,.9,1.3,11,15.8)
  })
  k.using(story(['Round tower','Rundturm'],['Its roof with a tall weather vane marks the corner between the wings.','Sein Dach mit hoher Wetterfahne betont die Ecke zwischen den Flügeln.']),()=>{
    const [u,v,r]=[4.7,1.9,2.35],[x,z]=t.tower(u,v,r,-1,11,[[270,6.1,.95,2.6,{shape:'round',rim:.26,tooth:.5,cols:2}],[270,2.2,.65,1.5,{rim:.14}]]);t.hoop(u,v,r,5.1,.24);t.brackets(u,v,r,10,11.05,.36,24);k.using({ink:STONE,kind:ASHLAR},()=>k.solid(drum(x,z,r+.36,[],32),11,12.3));loose('#4a463c',PLAIN,()=>{for(let i=0;i<14;i++){const f=side(x,z,r+.36,i*360/14,.5);block(f,.22,.28,11.25,12,.03);block(f,.12,.38,11.6,11.67,.03)}})
    o.bell(x,z,[[r+.8,12.2],[r+.1,13.3],[r*.55,15.4],[.14,18]],{n:32});t.point(u,18,v,2.2);loose('#4a5056',IRON,()=>{k.cone(x,z,.05,.02,19.6,22.6,6);k.beam([x-.7,21,z],[x+.7,21,z],.05);k.beam([x,21,z-.5],[x,21,z+.5],.05)})
  })
}

function old(k,m,o,t){
  const {loose,block}=m,arches=(f,y,n)=>{loose(STONE,PLAIN,()=>{const e=f.long/n;block(f,0,f.long,y+.72,y+1.05,.3,-.05,.24);for(let i=0;i<n;i++){m.arch(f,(i+.5)*e,y+.2,y+.45,e*.32,e*.18,.2,5);block(f,i*e-.06,i*e+.1,y,y+.72,.24,-.05,.06)}})}
  k.using(story(['Renaissance house','Renaissancehaus'],['François Briçonnet, mayor of Tours and treasurer of King Louis XII, built this part at the start of the 16th century. Its stair tower has a door under carved points.','François Briçonnet, Bürgermeister von Tours und Schatzmeister König Ludwigs XII., baute diesen Teil zu Beginn des 16. Jahrhunderts. Sein Treppenturm hat eine Tür unter gemeißelten Spitzen.']),()=>{
    const B=[-15.8,-23.6,-7.3,-16],w=west(B[0],B[1],B[3]),n=north(B[1],B[0],B[2]),e=east(B[2],B[1],B[3]),s=south(B[3],B[0],B[2]),H=14.8,op=[]
    for(const [y,h] of [[1.1,2.9],[5.7,2.7],[10,1.9]]){op.push(...t.win(w,-17,y,.85,h,{hood:'flat',tooth:.55,cross:y<5?1:false,blind:y>9}),...t.win(w,-21.8,y,1.2,h,Q));for(const u of [-13.6,-9.7])op.push(...t.win(n,u,y,1.3,h,Q));for(const v of [-21.4,-18.2])op.push(...t.win(e,v,y,1.3,h,Q))}
    k.solid(box(...B),-3,H,{openings:op});for(const [f,c] of [[w,17],[n,19],[e,17],[s,19]]){arches(f,H-1.05,c);t.corners(f,.3,H-1.3,{w:.8});if(f!==s)loose(STONE,PLAIN,()=>block(f,0,f.long,-2,1,.08))}
    t.along(...B,H,22.4,{e0:3.2,e1:3.2,over:.4});t.point(-12.6,22.4,-19.8,2.4);t.point(-10.5,22.4,-19.8,2.6)
    // A turret on brackets beside a tall stone dormer in the west front.
    const [x,z]=P(-15.9,-18.4);loose(STONE,PLAIN,()=>{k.cone(x,z,.1,.62,9.6,11,16);k.cone(x,z,.6,.6,11,13.1,16);k.cone(x,z,.74,.74,13.1,13.4,16)});t.dorm(w,-19.4,H-.2,{w:1.15,h:2.2,side:.5,foot:.3,top:'goth',crest:2.8,deep:3.4,cross:true,hood:'drip'})
    t.flue(-12.2,-16.8,1.9,1,14.8,20.8,{foot:16.4});t.flue(-9.6,-23,1.7,.95,14.8,20.6,{foot:16});t.flue(-14.6,-23,1.5,.95,14.8,20.6,{foot:16});loose('#4b3a33',IRON,()=>{const f=south(-16.28,-13,-11.4);for(let i=0;i<3;i++){block(f,.75,.83,17.6+i*.75,18.3+i*.75,.06);block(f,.5,1.08,17.9+i*.75,18+i*.75,.06)}});t.dorm(n,-11.6,H-.1,{w:1.2,h:1.7,side:.45,foot:.4,top:'goth',crest:2.4,deep:3});t.dorm(e,-20,H-.1,{w:1.2,h:1.7,side:.45,foot:.4,top:'goth',crest:2.4,deep:3})
    // Lower wing with its leafy gable to the west and two dormers to the south.
    const G=[-17,-16.1,-9.8,-9.4],gw=west(G[0],G[1],G[3]),gs=south(G[3],G[0],-10.1),T=9.6,go=[...t.win(gw,-12.6,1.1,1.2,3.1,Q),...t.win(gw,-14.1,5.7,.8,2.8,{hood:'drip',tooth:.5}),...t.win(gw,-11.1,5.7,.8,2.8,{hood:'drip',tooth:.5}),...t.win(gw,-12.75,10.3,.85,1.7,{tooth:.4,blind:true})]
    const so=[];for(const [u,q] of [[-14.4,1.35],[-11.2,1.2]])so.push(...t.win(gs,u,1.1,q,3.1,Q),...t.win(gs,u,5.8,.9,2.8,{hood:'drip',tooth:.5}));k.solid(box(G[0]+.45,G[1],G[2],G[3]),-3,T,{openings:so});t.gable(gw,-3,T,14.2,go,{cope:'goth'});t.corners(gw,1.2,T);t.corners(gs,1.2,T,{right:false});t.belt(gs,[[T-.28,.26,.16]]);loose(STONE,PLAIN,()=>{block(gs,0,gs.long,-2,1.05,.07);block(gw,0,gw.long,-2,1.05,.07);block(gs,0,.5,T-.9,T+.5,.2,-.4)})
    t.along(G[0]+.3,G[1],-8.6,G[3],T,14.2,{over:.3});for(const u of [-14.4,-11.2])t.dorm(gs,u,T-.1,{w:.8,h:1.55,side:.52,foot:.75,top:'goth',crest:2.5,deep:2.8,hood:'drip',ears:.35})
    // Stair tower with eight sides.
    const R=[[-10.2,-8],[-8.7,-6.2],[-5.3,-6.2],[-4,-7.6],[-4,-10.6],[-5.3,-12],[-8.7,-12],[-10.2,-10.6]],f=F(-8.7,-6.2,-5.3,-6.2),d=F(-10.2,-8,-8.7,-6.2),c=f.long/2,TT=13.4,ds={tooth:0,hood:'flat',rim:.12,cols:2}
    k.using({ink:STONE,kind:ASHLAR},()=>k.solid(ring(R),-2,TT,{openings:[...t.win(f,c,9.4,1.1,2.1,{hood:'drip',cross:1}),...t.win(f,c,4.9,1.15,2.3,{hood:'drip',cross:1}),...t.win(f,c-.2,.35,1.05,2.2,{shape:'segment',leaf:'#a58a63',sill:false,rim:.22}),...t.win(d,d.long/2,1.1,.6,2.6,ds),...t.win(d,d.long/2,5.2,.6,2,ds),...t.win(d,d.long/2,9.4,.6,2,ds)]}))
    for(let i=0;i<4;i++){const g=F(...R[i],...R[i+1]);arches(g,TT-.95,Math.round(g.long/.42))}
    loose(STONE,PLAIN,()=>{const q=c-.2;for(const a of [-1,0,1]){const b=a?0:.55;block(f,q+a*.72-.1,q+a*.72+.1,2.75+b,3.5+b,.16);k.cone(...(([x,,z])=>[x,z])(o.spot(f,q+a*.72,.06,0)),.16,.02,3.5+b,4.15+b,6)}k.beam(o.spot(f,q-.7,.08,2.85),o.spot(f,q,.08,3.35),.16,.14);k.beam(o.spot(f,q,.08,3.35),o.spot(f,q+.7,.08,2.85),.16,.14);block(f,q-.28,q+.28,3.3,4,.1)})
    m.cupola(...P(-7.1,-9.1),[[4,TT-.05],[3.1,14.6],[2.1,16.6],[.1,20.2]],{n:8,turn:22.5+5.3,ink:SLATES,ribs:SLATES});{const [x,z]=P(-7.1,-9.1);loose(LEAD,PLAIN,()=>{k.cone(x,z,.22,.16,20,20.9,8);k.beam([x-.35,21.4,z],[x+.35,21.4,z],.14);k.cone(x,z,.12,.05,20.9,22.2,8);k.cone(x,z,.3,.1,21,21.2,8)})}
    t.flue(-4.6,-13.2,1,1,13,18.6)
  })
}

function terrace(k,m,o,t){
  const {loose,block}=m
  k.using(story(['Terrace','Terrasse'],['Steps with a balustrade lead from the west front to the lawn.','Stufen mit einer Balustrade führen von der Westfront zum Rasen.']),()=>{
    k.using({ink:STONE,kind:ASHLAR},()=>k.solid(box(2.7,6.4,5.4,11.6),-.4,2.1));const f=west(2.8,6.4,11.6);m.balustrade(f,0,f.long,2.1,{h:.9,out:-.1,step:.4});loose('#cfc6b0',PLAIN,()=>{for(let i=0;i<4;i++){k.solid(box(2.9,6.4-(i+1)*.4,5.2,6.4-i*.4),0,1.95-i*.17);k.solid(box(2.9,11.6+i*.4,5.2,11.6+(i+1)*.4),0,1.95-i*.17)}})
    t.bush(-3.4,1.2,1,1.9);t.bush(-1.4,5,1.3,2.3);t.bush(1.2,17.6,1,1.6);t.bush(3,25.2,.7,1.3);t.hedge([[-17.8,-24],[-18.6,-10],[-15,-7.6],[-11.4,-7.4]],.9,1.1)
    loose('#5d4334',WOOD,()=>{const [x,z]=P(-7,7),y=1;k.box(frame(x,z,5),1.9,.5,y+.35,y+.45);k.box(frame(...P(-6.75,7),5),1.9,.07,y+.5,y+.9)})
  })
}

export const castle=surveyed({
  id:'cande',name:['Château de Candé','Schloss Candé'],place:['Monts, France','Monts, Frankreich'],spot:[0.6642,47.2969],zero:77,survey:200,office:'fr',park:150,reach:230,woods:[60,0.25],themes:[['5',['19th century','19. Jahrhundert']]],
  clear:clearOf([...BARE,ring([[-60,-6],[-5,-6],[-5,60],[-60,60]])]),
  look:{loose:true,wall:['#d3c4a6',6],trim:'#e4ddc8',windows:{wide:0.95,high:1.3,every:4.5,story:3},parts:[]},
  more,
  about:['The ground, the trees and the outlines come from the laser survey and the maps of the French mapping agency. The west and south sides with their towers, gables and windows are drawn by hand after photographs, to about half a metre. The laser lost the steep tops of the roofs, so their heights are read off photographs. Estimated are the fronts to the court in the east and to the north, which the photographs do not show. The rooms, among them the library and the bathrooms of the Bedaux years, are not shown.','Gelände, Bäume und Umrisse stammen aus der Laservermessung und den Karten des französischen Kartenamts. West- und Südseite mit Türmen, Giebeln und Fenstern sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Die steilen Spitzen der Dächer hat der Laser nicht erfasst, ihre Höhen sind aus Fotografien abgelesen. Geschätzt sind die Fronten zum Hof im Osten und nach Norden, die auf den Fotografien fehlen. Die Räume, darunter Bibliothek und Bäder aus der Zeit der Bedaux, fehlen.'],
  stages:[[2026,['Today','Heute'],['The Renaissance house in the north and the wings of the 19th century.','Das Renaissancehaus im Norden und die Flügel des 19. Jahrhunderts.']]],
  mini:{view:[at3(3,9,0),bear(236),20,120],foot:-3},home:[at3(1,9,-1),bear(240),7,66],cover:[at3(1,10,0),bear(243),5,54],
  sights:[[['West front','Westfront'],at3(3,9,8),bear(262),5,46],[['Renaissance house','Renaissancehaus'],at3(-10,9,-12),bear(225),6,38],[['Stair tower door','Tür am Treppenturm'],at3(-7,5,-6),bear(200),6,18],[['Battlement tower','Zinnenturm'],at3(5,8,19),bear(225),6,30],[['Court','Hof'],at3(17,8,8),bear(95),10,52],[['From above','Von oben'],at3(2,0,0),bear(235),46,110]],
  story:[['At the start of the 16th century François Briçonnet, mayor of Tours and treasurer of King Louis XII, built a house in the style of the Renaissance here.','Zu Beginn des 16. Jahrhunderts baute François Briçonnet, Bürgermeister von Tours und Schatzmeister König Ludwigs XII., hier ein Haus im Stil der Renaissance.'],
    ['Santiago Drake del Castillo from Cuba bought the estate in 1853. He made the house about three times as large and laid out the park.','Santiago Drake del Castillo aus Kuba kaufte den Besitz 1853. Er vergrößerte das Haus auf etwa das Dreifache und legte den Park an.'],
    ['The industrialist Charles Bedaux bought Candé in 1927 and fitted it with central heating and telephones. On 3 June 1937 the Duke of Windsor, who had given up the British throne, married Wallis Simpson here. The house has belonged to the department since 1974.','Der Unternehmer Charles Bedaux kaufte Candé 1927 und ließ Zentralheizung und Telefone einbauen. Am 3. Juni 1937 heiratete hier der Herzog von Windsor, der auf den britischen Thron verzichtet hatte, Wallis Simpson. Seit 1974 gehört das Haus dem Département.']],
  sources:[['Azay-Chinon Val de Loire tourism: Sur les pas del Castillo (Candé)','https://azay-chinon-valdeloire.com/wp-content/uploads/2019/10/sur-les-pas-del-castillo.pdf'],['Châteaux de France: Château de Candé','https://chateaux-france.com/chateau-de-cande'],['France Today: Château de Candé','https://francetoday.com/travel/travel-features/chateau-de-cande-wedding-wallis-simpson-edward-viii/']]
})
