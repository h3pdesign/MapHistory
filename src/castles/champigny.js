import {pave,PAVED,SIDE,surveyed} from './survey.js'
import {drum,mason,side} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,cutWall,frame,IRON,LEAVES,PLAIN,RUBBLE,SLATE,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. The house in the outbuildings has its own axes (u to the
// south-east, v to the south-west), the chapel another pair. The zero lies 44 m above the sea, on the ground of the court.
const D=turned(-48,-110,126),C=turned(-64.5,16.5,118)
const WALL='#e2dccb',STONE='#e4dfd0',PANE='#ebe8dd',SLATES='#54585d',LEAD='#8f989e',BRICKS='#c4b9a2',ROUGH='#bfb7a2',WATER=-1.6,BED=-3
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-80.7,-167.1],[1.8,-107.2],[-36.9,-53.8],[-119.5,-113.7]],[[-78.7,-5.8],[-43.4,13.0],[-56.1,36.8],[-91.4,18.1]],[[-15,-28],[-26,-27],[-46,-38],[-50,-34],[-31,-20],[-54,9],[-48,13],[-24,-14],[-15,-16]]]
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

const MOAT=ring([[-68,-34],[-57,-34],[-57,-20],[-53.6,-14],[-53.6,36.5],[-68,36.5]]),GATE=13.7,N=turned(0,0,90)
function more(k,ground,p,data){
  if(data.around)data.around.areas=data.around.areas.filter(a=>a[0]!==1||!a[1][0].some(([x,z])=>within(MOAT,x,z)))
  pave(data,ring([[-36,-8],[18,-8],[18,37],[-36,37]]),(x,z)=>LAWNS.some(r=>within(r,x,z)));for(const r of LAWNS)lawn(data,r);pave(data,ring([[-53,36.6],[36,36.6],[36,43],[-70,43],[-70,36.6]]));pave(data,ring([[-76,-4],[-68.5,-4],[-68.5,43],[-76,43]]))
  pave(data,C.ring([[-27,-13],[-22,-13],[-22,11],[-27,11]]));pave(data,C.ring([[-22,-12.5],[4,-16],[6,-14],[-4,-9.4],[-22,-9.4]]))
  k.water(MOAT,WATER)
  k.using({ink:WALL,kind:ASHLAR},()=>{const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o,ground),all=[k,m,o,t]
    chapel(...all);wings(...all);north_(...all);moat(...all);old(...all);court(...all)})
}
const LAWNS=[[[-34,-3],[-14,-3],[-14,4],[-20,10.5],[-28.5,10.5],[-28.5,5.5],[-34,5.5]],[[-5,-3],[14,-3],[14,10.5],[0,10.5],[-5,5]],[[-34,23],[-28.5,23],[-28.5,18.5],[-19,18.5],[-14,24],[-14,36],[-34,36]],[[0,18.5],[14,18.5],[14,36],[-5,36],[-5,24]]].map(ring)
const X={cross:.62,cols:4,rim:.14,deep:.3,hood:'flat'}

/** A plain round pillar. */
const post=(k,m,f,u,out,r,y0,y1)=>m.loose(STONE,PLAIN,()=>{const [x,z]=f.at(u,out);k.cone(x,z,r*1.25,r,y0,y0+.25,12);k.cone(x,z,r,r*.86,y0+.25,y1-.35,12);k.cone(x,z,r*.86,r*1.3,y1-.35,y1-.14,12);m.block(f,u-r*1.4,u+r*1.4,y1-.14,y1,out+r*1.4,out-r*1.4)})
/** A cornice on stout brackets. */
const cornice=(m,t,f,y,step=1.25)=>{t.belt(f,[[y-.75,.14,.08],[y-.2,.22,.5]]);m.loose(STONE,PLAIN,()=>{const n=Math.round(f.long/step);for(let i=0;i<=n;i++){const u=.2+i*(f.long-.4)/n;m.block(f,u-.16,u+.16,y-.52,y-.2,.42)}})}
/** A tall dormer with two round-headed windows between flat pillars. top: 'ped' or 'arc'. */
function twin(k,m,o,t,f,c,y,top='ped'){
  const u=t.place(f,c),W=2.9,g=f.part(u-W/2,u+W/2,.06),T=y+3.2,q=g.at,e={shape:'round',rim:.12,sill:false,cols:2,rows:4,deep:.24}
  k.solid([q(0),q(W),q(W,-3),q(0,-3)],y-.4,T,{openings:[...t.win(g,W/2-.52,y+.75,.72,2.05,e),...t.win(g,W/2+.52,y+.75,.72,2.05,e)]})
  m.loose(STONE,PLAIN,()=>{m.block(g,-.1,W+.1,y+.4,y+.62,.14);for(const a of [.2,W-.2])m.block(g,a-.17,a+.17,y+.62,T-.1,.1);m.block(g,W/2-.1,W/2+.1,y+.62,T-.4,.08);m.block(g,-.12,W+.12,T-.1,T+.16,.24,-.2,.1)
    if(top==='arc')t.slab(g,t.arcs(W/2,T+.16,W,1,10),.14,-.25);else{t.slab(g,[[0,T+.16],[W,T+.16],[W/2,T+1]],.06,-.25);for(const a of [-.12,W+.12])k.beam(o.spot(g,a,-.02,T+.22),o.spot(g,W/2,-.02,T+1.12),.45,.15)}})
  o.hip([q(0,-.2),q(0,-5),q(W,-5),q(W,-.2)],q(W/2,-.2),q(W/2,-5),T+.1,T+.95,{over:.06,gables:[1,1],ridge:SLATES})
}

function wings(k,m,o,t){
  const {loose,block}=m,E=8.2
  k.using(story(['West wing','Westflügel'],['This wing was part of the outbuildings of the castle of the Bourbons. When Cardinal Richelieu had the castle pulled down in 1635, the outbuildings stayed and became the present château.','Dieser Flügel gehörte zu den Nebengebäuden des Schlosses der Bourbonen. Als Kardinal Richelieu das Schloss 1635 abreißen ließ, blieben die Nebengebäude stehen und wurden zum heutigen Château.']),()=>{
    const B=[-53.8,-6.2,-37.4,36.4],w=west(B[0],B[1],B[3]),e=east(B[2],B[1],B[3]),s=south(B[3],B[0],B[2]),op=[]
    for(let i=-5;i<=5;i++)if(i){const v=GATE+i*3.75,blind=i===4;op.push(...t.win(w,v,.55,1.6,4.3,{...X,rows:7,blind,key:true}));if(blind)loose(STONE,PLAIN,()=>{const u=w.c(v);block(w,u-.07,u+.07,.55,4.85,-.02,-.1);block(w,u-.8,u+.8,3.1,3.26,-.02,-.1)});loose(STONE,PLAIN,()=>{const u=w.c(v);block(w,u-1.15,u+1.15,.2,.4,.3);for(const q of [-.9,.9])block(w,u+q-.12,u+q+.12,-.05,.22,.2)});if(i>-5)op.push(...t.win(e,v,1.1,1.5,3.7,{...X,rows:6}))}
    op.push(...t.win(w,GATE,0,1.75,3.5,{shape:'round',rim:.24,sill:false,leaf:'#5b4a3c',key:true}),...t.win(e,GATE,.2,1.9,3.6,{shape:'round',rim:.24,sill:false,leaf:'#5b4a3c',key:true}));for(const u of [-50,-41.4])op.push(...t.win(s,u,1.1,1.5,3.7,{...X,rows:6}))
    k.solid(box(...B),BED-1,E,{openings:op});for(const f of [w,e,s])cornice(m,t,f,E);t.across(...B,E,15.9,{e0:0,e1:6.6,over:.6,mid:-45})
    for(const f of [w,e])for(let i=-2;i<=2;i++)twin(k,m,o,t,f,GATE+i*7.5,E,i?'ped':'arc')
    // Doorway with columns and a smaller frame above it.
    for(const f of [w,e]){const c=f.c(GATE);for(const q of [-1.65,1.65]){loose(STONE,PLAIN,()=>{block(f,c+q-.42,c+q+.42,-.2,1,.75);block(f,c+q-.42,c+q+.42,4.35,4.75,.75);block(f,c+q-.55,c+q+.55,4.75,4.95,.92)});post(k,m,f,c+q,.42,.24,1,4.35);loose(STONE,PLAIN,()=>{block(f,c+q*.75-.14,c+q*.75+.14,4.95,6.6,.2);k.cone(...(([x,,z])=>[x,z])(o.spot(f,c+q,.4,0)),.26,.08,4.95,5.6,8)})}
      loose(STONE,PLAIN,()=>{block(f,c-1.3,c+1.3,4,4.3,.2);block(f,c-1.45,c+1.45,4.8,5,.3);block(f,c-.75,c+.75,5.15,5.27,.12);block(f,c-.75,c+.75,6.2,6.32,.12);block(f,c-.75,c-.62,5.15,6.3,.12);block(f,c+.62,c+.75,5.15,6.3,.12);block(f,c-1.5,c+1.5,6.6,6.78,.3);t.slab(f,t.arcs(c,6.78,2.5,.75,10),.22,-.02)})}
    t.flue(-44.9,34.6,1.9,1.1,9,17,{ink:'#d3ccb8',kind:ASHLAR});t.flue(-38.6,26,1,1.4,9,17.2,{ink:'#d3ccb8',kind:ASHLAR});t.point(-45,15.8,29.6,1.5)
  })
  k.using(story(['East wing','Ostflügel'],['The east wing mirrors the west wing across the court. A keystone in the stables bears the date 1545.','Der Ostflügel spiegelt den Westflügel auf der anderen Seite des Hofs. Ein Schlussstein in den Stallungen trägt die Jahreszahl 1545.']),()=>{
    const B=[18.5,-8,34.4,37.2],w=west(B[0],B[1],B[3]),e=east(B[2],B[1],B[3]),s=south(B[3],B[0],B[2]),n=north(B[1],B[0],B[2]),op=[],at=[-4.2,-.4,3.3,7,10.8,18.2,22,25.7,29.4,33.2];for(const v of at)op.push(...t.win(w,v,1.1,1.5,3.7,{...X,rows:6}));for(const v of [-2,5.5,13,20.5,28])op.push(...t.win(e,v,3.2,1.2,1.9,{...X,rows:3}));op.push(...t.win(w,14.5,.2,2.4,4,{shape:'round',rim:.26,sill:false,leaf:'#5b4a3c',key:true}));for(const u of [22,31])op.push(...t.win(s,u,1.1,1.5,3.7,{...X,rows:6}))
    k.solid(box(...B),-2,E,{openings:op});for(const f of [w,e,s,n])cornice(m,t,f,E);t.across(...B,E,15.7,{e0:6,e1:6,over:.6,mid:27});for(let i=-2;i<=2;i++)twin(k,m,o,t,w,14.5+i*7.5,E,i?'ped':'arc');t.flue(27,35.4,1.9,1.1,9,17,{ink:'#d3ccb8',kind:ASHLAR});t.point(27,15.6,31,1.5)
    k.solid(box(31.3,-13,33.8,-7.6),-2,4.4)
  })
}

/** A corner tower with a dome of slate and an open lantern. */
function dome(k,m,o,t,u,v,list){
  const {loose}=m,r=5.7,E=11.4,[x,z]=t.tower(u,v,r,BED-1,E,list,{n:44,ink:WALL,kind:ASHLAR});t.hoop(u,v,r,E-.3,.3,.4);t.hoop(u,v,r,E-.95,.14,.1);loose(STONE,PLAIN,()=>{for(let i=0;i<44;i++){const f=side(x,z,r-.05,i*360/44,.36);m.block(f,.04,.32,E-.62,E-.3,.36)}})
  o.bell(x,z,Array.from({length:9},(_,i)=>{const a=i/8*1.32;return [Math.cos(a)*(r+.35),E+Math.sin(a)*5.55]}),{n:44});k.using({ink:SLATES,kind:SLATE},()=>k.cone(x,z,1.5,1.35,16.3,17.6,16))
  loose('#e6e2d6',PLAIN,()=>{k.cone(x,z,1.5,1.5,17.6,17.85,16);for(let i=0;i<8;i++){const a=i/8*6.2832+.39;k.cone(x+Math.cos(a)*1.15,z+Math.sin(a)*1.15,.13,.13,17.85,20.2,6);const f=side(x,z,1.1,i*45,.92);m.arch(f,f.long/2,19.75,19.75,.33,.14,.07,6)}k.cone(x,z,1.3,1.5,20.2,20.5,16)});o.bell(x,z,[[1.55,20.5],[1.4,21.3],[.95,22.1],[.1,22.5]],{n:20});t.point(u,22.4,v,2.6)
}

function north_(k,m,o,t){
  const {loose}=m,E=8.6,T={shape:'rect',cross:.55,rim:.14,cols:4,rows:4,deep:.24,hood:'flat'}
  k.using(story(['Corner towers','Ecktürme'],['Two round towers with domes and open lanterns stand at the corners of the central wing.','Zwei Rundtürme mit Kuppeln und offenen Laternen stehen an den Ecken des mittleren Flügels.']),()=>{
    dome(k,m,o,t,-52.9,-19.4,[[270,7.6,1.7,2.4,T],[270,2.9,1.7,2.4,T],[215,7.6,1.7,2.4,T],[215,2.9,1.7,2.4,T],[0,7.6,1.5,2.2,T],[0,2.9,1.5,2.2,T]]);dome(k,m,o,t,33.5,-17.3,[[90,7.6,1.7,2.4,T],[90,2.9,1.7,2.4,T],[160,7.6,1.5,2.4,T],[0,7.6,1.5,2.2,T],[40,2.9,1.5,2.2,T]]);t.flue(-54.8,-24.2,1.2,.9,11.5,18.4,{ink:'#d3ccb8',kind:ASHLAR});t.flue(36.4,-21.6,1.2,.9,11.5,18.4,{ink:'#d3ccb8',kind:ASHLAR})
  })
  k.using(story(['Central wing','Mittelflügel'],['The central wing has two storeys and a raised pavilion in its middle.','Der mittlere Flügel hat zwei Geschosse und in der Mitte einen erhöhten Pavillon.']),()=>{
    const A=[-54,-20,-37.4,-6],w=west(A[0],-13.8,A[3]),aw=[];for(const v of [-11.4,-8.4])for(const [y,h] of [[1.1,2.3],[5.1,1.9]])aw.push(...t.win(w,v,y,1.1,h,{...X,rows:4}));k.solid(box(...A),BED-1,E,{openings:aw});cornice(m,t,w,E);t.along(...A,E,17.6,{e0:7.4,e1:5.6,over:.5,mid:-13.6});t.point(-46.6,17.5,-13.6,1.6);t.point(-43,17.5,-13.6,1.6)
    for(const [a,b,e0,e1,us,un,ds,dn] of [[-38,-15.8,0,0,[-34.6,-30.8,-27.1,-23.3,-19.6],[-34,-29,-24,-19.5],[-27.1,-23.3],[]],[-2,19.6,0,5.4,[1.1,4.8,8.6,12.4,16.2],[2,7,12,17],[2.9,6.8,11.6],[]]]){
      const B=[a,-19,b,-9.2],s=south(B[3],a,b),n=north(B[1],a,b),op=[];for(const u of us)op.push(...t.win(s,u,1,1.35,2.5,{...X,rows:4}),...t.win(s,u,4.9,1.35,2.2,{...X,rows:4}));for(const u of un)op.push(...t.win(n,u,1,1.2,2.3,{...X,rows:4}),...t.win(n,u,4.9,1.2,2.1,{...X,rows:4}));k.solid(box(...B),-2,E,{openings:op});for(const f of [s,n]){cornice(m,t,f,E);t.belt(f,[[4.1,.2,.1]])}t.along(...B,E,14.5,{e0,e1,over:.5,mid:-15});for(const u of ds)t.dorm(s,u,E,{w:1,h:1.6,side:.34,foot:.2,deep:2.2,top:'ped',crest:.6,cross:true})}
    k.solid(box(19,-18.6,29,-13.8),-2,6.6);t.along(19,-18.6,30,-13.8,6.6,9.2,{over:.3})
    const B=[-16.4,-21.2,-1.5,-9],s=south(B[3],B[0],B[2]),n=north(B[1],B[0],B[2]),e=east(B[2],B[1],B[3]),q=west(B[0],B[1],B[3]),H=11.6,op=[];for(const u of [-13.4,-9,-4.6]){for(const [y,h] of [[4.9,2.3],[8.3,1.9]])op.push(...t.win(s,u,y,1.4,h,{...X,rows:4}),...t.win(n,u,y,1.3,h,{...X,rows:4}));if(u!==-9)op.push(...t.win(s,u,1,1.4,2.6,{...X,rows:4}));op.push(...t.win(n,u,1,1.3,2.4,{...X,rows:4}))}op.push(...t.win(s,-9,.1,1.9,3.5,{shape:'round',rim:.26,sill:false,leaf:'#5b4a3c',key:true}))
    k.solid(box(...B),-2,H,{openings:op});for(const f of [s,n,e,q]){cornice(m,t,f,H);t.belt(f,[[4.1,.2,.1],[7.7,.2,.1]])}t.along(...B,H,19,{e0:5.4,e1:4.2,over:.5});for(const f of [s,n])for(const u of [-12.2,-8,-4])t.dorm(f,u,H,{w:1.05,h:1.7,side:.34,foot:.2,deep:2.4,top:u===-8?'arc':'ped',crest:.6,cross:true});t.point(-11,18.9,-15.1,1.6);t.point(-5.7,18.9,-15.1,1.6)
    t.flue(-25.4,-15,1.1,1.5,13,17.4,{ink:'#d3ccb8',kind:ASHLAR});t.flue(15.4,-15,1.1,1.5,12.6,17,{ink:'#d3ccb8',kind:ASHLAR})
  })
}

function moat(k,m,o,t){
  const R={ink:ROUGH,kind:ASHLAR,loose:true},{loose}=m
  k.using(story(['Moat and bridge','Wassergraben und Brücke'],['A bridge with two arches crosses the moat to the richly framed door of the west wing.','Eine Brücke mit zwei Bögen führt über den Graben zur reich gerahmten Tür des Westflügels.']),()=>{
    k.using(R,()=>{k.solid(box(-68.7,-34,-67.8,37.2),BED-1,.1);k.solid(box(-68.7,36.3,-53.4,37.2),BED-1,.1)});const w=east(-67.85,-4,36.4),s=north(37.1,-68.5,-53.8);for(const [a,b] of [[.1,w.c(18.4)],[w.c(9),w.long-.1]])m.balustrade(w,a,b,.1,{h:.95,out:-.2,step:.42,every:4});m.balustrade(s,.1,s.long-.1,.1,{h:.95,out:-.3,step:.42,every:4})
    const a=south(16.2,-68.2,-54.6),b=north(11.2,-68.2,-54.6),hole=f=>[f===a?3.9:9.7,f===a?9.7:3.9].map(u=>[f.at(u),WATER-.4,'round',3.9,2.05,1.2,'dark']);k.using(R,()=>k.solid(box(-68.2,11.2,-53.6,16.2),BED-1,.15,{openings:[...hole(a),...hole(b)]}));loose('#c9bfa8',PLAIN,()=>k.lid(box(-68.3,11.2,-53.8,16.2),.18));for(const f of [a,b]){m.balustrade(f,0,f.long,.18,{h:.95,out:-.15,step:.34,every:3.4});loose(STONE,PLAIN,()=>{for(const u of [6.8,.9,12.7])m.block(f,u-.5,u+.5,WATER-1,.15,.35);t.belt(f,[[0,.18,.14]])})}
    for(const [p,q] of [[[-67.9,16.2],[-68.4,18.4]],[[-68.4,9],[-67.9,11.2]]]){const f=F(...p,...q);m.balustrade(f,0,f.long,.1,{h:.95,step:.42,every:9})}
  })
}

function court(k,m,o,t){
  const {loose}=m
  k.using(story(['Court','Hof'],['The court between the three wings was the lower court of the lost castle.','Der Hof zwischen den drei Flügeln war der Vorhof des verlorenen Schlosses.']),()=>{
    const [x,z]=P(-10,14.6),y=t.at(x,z);loose(STONE,PLAIN,()=>{k.cone(x,z,3.1,3.1,y-.4,y+.5,28);k.cone(x,z,3.25,3.25,y+.5,y+.62,28);k.cone(x,z,.35,.2,y,y+1.5,10);k.cone(x,z,.25,1,y+1.5,y+1.8,14)});k.water(drum(x,z,2.8,[],24),y+.68)
    for(const r of LAWNS)for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);loose('#466133',LEAVES,()=>k.box(frame((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(b[0]-a[0],a[1]-b[1])*57.2958),l+.4,.5,t.at(...a)-.4,t.at(...a)+.55))}
  })
}

/** A pointed window with tracery: bars that end in small arches under two rings. */
function gothic(k,m,o,f,u,y,w,h,n=4){
  const s=y+h-w*.86,p=(a,b,d=-.3)=>o.spot(f,u+a,d,b),half=b=>b<=s?w/2:Math.max(0,w*Math.sqrt(Math.max(0,1-((b-s)*1.007/w)**2))-w/2)
  m.loose(STONE,PLAIN,()=>{for(let i=1;i<n;i++){const a=-w/2+w*i/n;k.beam(p(a,y),p(a,s+w*.12),.12,.14)}
    for(let i=0;i<n;i++)m.arch(f,u-w/2+w*(i+.5)/n,s+w*.1,s+w*.1,w/n/2-.05,.1,-.22,6)
    if(n>2)for(const q of [-1,1])m.arch(f,u+q*w*.22,s+w*.36,s+w*.36,w*.14,.09,-.22,8,0,360);m.arch(f,u,s+w*(n>2?.6:.45),s+w*(n>2?.6:.45),w*.11,.09,-.22,8,0,360)
    for(let i=1;i<Math.round((s-y)/1.1);i++)k.beam(p(-w/2,y+i*1.1,-.36),p(w/2,y+i*1.1,-.36),.05,.05)
    // A moulded frame that follows the point.
    const at=[y,s];for(let i=1;i<=6;i++)at.push(s+w*.86*Math.sin(i/6*1.5708));for(const q of [-1,1])for(let i=1;i<at.length;i++)k.beam(p(q*(half(at[i-1])+.14),at[i-1]+(i>2?.08:0),.04),p(q*(half(at[i])+.14*(i<at.length-1)),at[i]+.1,.04),.22,.2);m.block(f,u-w/2-.3,u+w/2+.3,y-.25,y,.22)})
  return [[f.at(u),y,'pointed',w,h,.55,'pane']]
}

function chapel(k,m,o,t){
  const {loose,block}=m,S=C.F,H=16.7,A=[[-15.5,-6.7],[10.6,-6.7],[15.3,-2.2],[15.3,2.6],[10.6,7],[-15.5,7]],nF=S(10.6,-6.7,-15.5,-6.7),sF=S(-15.5,7,10.6,7),un=u=>10.6-u,us=u=>u+15.5,bays=[-10.8,-4.55,1.7,7.9],feet=[-14,-7.7,-1.4,4.8,11],apse=[S(15.3,-2.2,10.6,-6.7),S(15.3,2.6,15.3,-2.2),S(10.6,7,15.3,2.6)],wF=S(-15.5,-6.7,-15.5,7)
  k.using(story(['Sainte-Chapelle','Sainte-Chapelle'],['Louis I of Bourbon began the chapel and his son Louis II, first duke of Montpensier, finished it about 1540. When the castle was pulled down in 1635 it was spared. Its windows still have their glass of the 16th century.','Ludwig I. von Bourbon begann die Kapelle, sein Sohn Ludwig II., der erste Herzog von Montpensier, vollendete sie um 1540. Beim Abriss des Schlosses 1635 blieb sie verschont. Ihre Fenster haben noch die Scheiben des 16. Jahrhunderts.']),()=>{
    const op=[];for(const [i,u] of bays.entries())for(const [f,c] of [[nF,un(u)],[sF,us(u)]])op.push(...gothic(k,m,o,f,c,i>2?10.2:6.7,3.3,i>2?4.8:8.3));for(const f of apse)op.push(...gothic(k,m,o,f,f.long/2,5,f.long>6?3:2.7,9.8))
    k.solid(C.ring(A),-1.5,H,{openings:op});const faces=[nF,sF,...apse,wF]
    for(const f of faces){t.belt(f,[[.9,.3,.18],[H-1.35,.18,.12],[H-.3,.3,.55]]);loose(STONE,PLAIN,()=>{const n=Math.round(f.long/.8);for(let i=0;i<n;i++){const u=(i+.5)*f.long/n;block(f,u-.14,u+.14,H-1.1,H-.3,.4);}})
      // The breastwork of open stone letters and rings.
      loose(STONE,PLAIN,()=>{const n=Math.round(f.long/.95),d=f.long/n;block(f,-.2,f.long+.2,H,H+.14,.5,.22);block(f,-.2,f.long+.2,H+1.15,H+1.35,.54,.18);for(let i=0;i<n;i++){const u=(i+.5)*d;block(f,i*d-.06,i*d+.06,H+.14,H+1.15,.45,.27);if(i%2)m.arch(f,u,H+.64,H+.64,.26,.13,.44,6,0,360);else{block(f,u-.3,u-.16,H+.14,H+1.15,.44,.28);block(f,u-.16,u+.28,H+.58,H+.72,.44,.28);block(f,u+.12,u+.28,H+.72,H+1.15,.44,.28)}}})}
    // The roof with a stone gable in the west and three slopes over the choir.
    const r=(u,v,y)=>{const [x,z]=C.P(u,v);return [x,y,z]},Y=27.8,a=r(-15.1,.15,Y),b=r(9.2,.15,Y),g=[[-15.1,-6.2],[10.4,-6.2],[14.8,-2],[14.8,2.4],[10.4,6.5],[-15.1,6.5]].map(q=>r(...q,H+.1));k.using({ink:SLATES,kind:SLATE},()=>{o.up(g[0],g[1],b,a);o.up(g[5],g[4],b,a);for(let i=1;i<4;i++)o.up(g[i],g[i+1],b)});t.gable(S(-15.4,-6.6,-15.4,6.9),H-.2,H,Y,[],{cope:true,up:.5});loose(LEAD,PLAIN,()=>{k.beam(a,b,.24,.2);for(let i=1;i<5;i++)k.beam(g[i],b,.16,.12)});k.using({loose:true},()=>k.lid(C.ring(A),H-.05))
    for(const [u,q] of [[5.2,-1],[5.2,1],[-11,1]]){const f=q<0?S(u+.5,q*4.4,u-.5,q*4.4):S(u-.5,q*4.4,u+.5,q*4.4);t.dorm(f,.5,H+2.7,{w:.4,h:.8,side:.12,foot:.05,deep:1.4,top:'goth',crest:.5,ink:SLATES,kind:SLATE,shape:'round',head:.05})}
    // Buttresses in steps, each with a pinnacle and a waterspout.
    const step=(x,z,bearing,deep=1)=>{const f=side(x,z,0,bearing,1.35),q=f.at;for(const [d,y0,y1] of [[2.7,-1.5,6.2],[2.1,6.2,11],[1.6,11,15.7],[1.15,15.7,18.9]]){k.solid([q(0,d*deep),q(1.35,d*deep),q(1.35,-.6),q(0,-.6)],y0,y1);loose(STONE,PLAIN,()=>block(f,-.12,1.47,y1-.05,y1+.17,d*deep+.13,-.3,.1))}
      loose(STONE,PLAIN,()=>{const [x_,,z_]=o.spot(f,.675,.6,0);k.cone(x_,z_,.42,.36,19.05,20,8);k.cone(x_,z_,.48,.2,20,20.25,8);block(f,.15,1.2,8,9.6,2.1*deep+.12);block(f,.3,1.05,12.4,14,1.6*deep+.1);k.beam(o.spot(f,.675,1,16.1),o.spot(f,.675,3.1,16.45),.3,.34)})}
    for(const u of feet.slice(0,4)){step(...C.P(u,-6.7),C.bear(0));step(...C.P(u,7),C.bear(180))}for(const [u,v,q] of [[10.9,-6.5,22],[15.3,-2.2,68],[15.3,2.6,113],[10.9,6.8,158]])step(...C.P(u,v),C.bear(q),.9)
    // Two flying arches on each side beside the choir.
    for(const [u,v] of [[4.8,-1],[12,-1],[4.8,1],[12,1]]){const p=(d,y)=>r(u,v<0?-6.7-d:7+d,y),[x,,z]=p(4.8,0);k.solid(C.box(u-.55,v<0?-12.1:11.2,u+.55,v<0?-10.9:12.4),-1.5,6.8);loose(STONE,PLAIN,()=>{k.solid(C.box(u-.68,v<0?-12.2:11.1,u+.68,v<0?-10.8:12.5),6.8,7);k.cone(x,z,.4,.34,7,8,8);k.cone(x,z,.46,.15,8,8.3,8);let c=null;for(let i=0;i<=6;i++){const s=i/6,e=p(4.4-s*2.6,6.4+s*3.6-Math.sin(s*3.1416)*-.35);if(c)k.beam(c,e,.5,.75);c=e}})}
  })
  k.using(story(['Bell turret','Dachreiter'],['A slender spire of slate rises from the ridge.','Eine schlanke Spitze aus Schiefer ragt aus dem First.']),()=>{const [x,z]=C.P(-5.5,.15),turn=28;k.using({ink:SLATES,kind:SLATE},()=>k.solid(drum(x,z,1.75,[],8),21.5,28.9));loose('#6f7478',WOOD,()=>{for(let i=0;i<5;i++)k.cone(x,z,1.82,1.62,28.95+i*.36,29.2+i*.36,8);k.cone(x,z,1.5,1.5,28.9,30.8,8)});loose(LEAD,PLAIN,()=>{k.cone(x,z,1.95,1.95,28.7,28.95,8);k.cone(x,z,2,2.05,30.75,31,8)});o.bell(x,z,[[2.1,31],[1.6,32],[.06,38.2]],{n:8});loose('#4a5056',IRON,()=>{k.cone(x,z,.05,.03,38,40.4,5);k.beam([x-.35,39.4,z],[x+.35,39.4,z],.06)})})
  k.using(story(['Porch','Vorhalle'],['The porch of 1549 stands before the west end like a triumphal arch.','Die Vorhalle von 1549 steht wie ein Triumphbogen vor dem Westende.']),()=>{
    const B=[-21.7,-8.8,-16.9,9.9],T=10.8,w=S(B[0],B[1],B[0],B[3]),n=S(B[2],B[1],B[0],B[1]),s=S(B[0],B[3],B[2],B[3]),e=S(B[2],B[3],B[2],B[1]),c=w.long/2+.4,arch={shape:'round',rim:.3,sill:false,deep:1.1,key:true}
    const op=[...t.win(w,c,.5,3.3,6.4,{...arch,leaf:'#5f4c3c'}),...t.win(n,2.4,7.2,.7,1.5,{shape:'round',rim:.12,cols:2,rows:2}),...t.win(s,2.4,7.2,.7,1.5,{shape:'round',rim:.12,cols:2,rows:2})];for(const q of [-5.2,5.2])op.push(...t.win(w,c+q,2.6,1.3,3,{shape:'round',rim:.16,blind:true}),...t.win(w,c+q,7,1.3,1.2,{rim:.14,blind:true}));k.solid(C.box(...B),-1.5,T,{openings:op});k.solid(C.box(-17,-6.4,-15.2,6.7),-1.5,T-.1)
    t.belt(w,[[1.6,.2,.12]],0,c-2.1);t.belt(w,[[1.6,.2,.12]],c+2.1);for(const f of [n,s])t.belt(f,[[1.6,.2,.12]]);for(const f of [w,n,s,e])t.belt(f,[[T-1.7,.16,.1],[T-1.2,.12,.06],[T-.45,.2,.3],[T-.25,.25,.5]]);loose(STONE,PLAIN,()=>{for(const f of [n,s])for(const u of [.35,f.long-.35]){block(f,u-.3,u+.3,1.8,T-1.7,.1);block(f,u-.38,u+.38,T-2.2,T-1.75,.18)}});for(const q of [-7.6,-6.9,-3.4,-2.5,2.5,3.4,6.9,7.6]){loose(STONE,PLAIN,()=>block(w,c+q-.4,c+q+.4,-.2,1.7,.75));post(k,m,w,c+q,.4,.28,1.7,T-1.75)}loose(STONE,PLAIN,()=>{block(w,.1,w.long-.1,T-1.75,T-1.3,.72);for(let u=.4;u<w.long;u+=.5)block(w,u,u+.24,T-.75,T-.45,.24)})
  })
  k.using(story(['Side chapels and arcade','Seitenkapellen und Bogengang'],['Low chapels stand beside the choir. On the north side small arches run between the buttresses.','Niedrige Kapellen stehen neben dem Chor. Auf der Nordseite laufen kleine Bögen zwischen den Strebepfeilern.']),()=>{
    for(const [B,q] of [[[5.4,-10.6,13.4,-6],-1],[[5.4,6.4,13.4,11],1]]){const f=q<0?S(B[2],B[1],B[0],B[1]):S(B[0],B[3],B[2],B[3]),e=S(B[2],B[3],B[2],B[1]),op=[...gothic(k,m,o,f,2.2,2,1.6,3.3,2),...gothic(k,m,o,f,5.4,2,1.6,3.3,2)];k.solid(C.box(...B),-1.5,6,{openings:op});for(const g of [f,e])t.belt(g,[[1,.22,.12],[5.65,.3,.28]]);const r=(u,v,y)=>{const [x,z]=C.P(u,v);return [x,y,z]},a=q<0?B[1]-.3:B[3]+.3,b=q<0?-6.6:6.9;k.using({ink:SLATES,kind:SLATE},()=>{o.up(r(5.1,a,5.9),r(13.8,a,5.9),r(10.8,b,10),r(5.1,b,10));o.up(r(13.8,a,5.9),r(13.8,b,5.9),r(10.8,b,10))});k.using({ink:WALL,kind:ASHLAR},()=>{const x=[r(5.4,a,5.9),r(5.4,b,10),r(5.4,b,5.9)];k.polygon(x);k.polygon([...x].reverse())})}
    const f=S(4.2,-9.3,-16.9,-9.3),c=u=>4.2-u,op=[];op.push([f.at(c(-15.6)),.2,'round',1.9,3,1.6,'dark']);loose(STONE,PLAIN,()=>m.arch(f,c(-15.6),2.25,2.25,.95,.2,.06,8));for(const [a,b] of [[-12.4,-9.4],[-6.1,-3.1],[.2,3.2]])for(const u of [a,b])op.push(...t.win(f,c(u),u===-3.1?.15:.7,1.9,u===-3.1?2.9:2.3,{shape:'round',rim:.2,sill:false,blind:u!==-3.1,leaf:u===-3.1?'#4d4034':undefined,deep:.5}));k.solid(C.box(-16.9,-9.3,4.2,-6.4),-1.5,3.8,{openings:op});t.belt(f,[[3.55,.26,.2]]);k.using({ink:SLATES,kind:SLATE},()=>{const q=[[-17,-9.6,3.8],[4.3,-9.6,3.8],[4.3,-6.6,5.6],[-17,-6.6,5.6]].map(([u,v,y])=>{const [x,z]=C.P(u,v);return [x,y,z]});o.up(...q)})
  })
}

function old(k,m,o,t){
  const {loose}=m,run=(a,b,w,y,h,{ink=ROUGH,kind=RUBBLE,cap}={})=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),g=frame((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(b[0]-a[0],a[1]-b[1])*57.2958);k.using({ink,kind,loose:true},()=>k.box(g,l,w,y,h));loose(cap||STONE,PLAIN,()=>k.box(g,l+.1,w+.3,h,h+.18))}
  k.using(story(['Rests of the old castle','Reste des alten Schlosses'],['A round tower and walls near the street remain from the enclosure of the castle that Richelieu had pulled down.','Ein Rundturm und Mauern an der Straße sind von der Umfassung des Schlosses übrig, das Richelieu abreißen ließ.']),()=>{
    const x=-20.2,z=-21.8,r=4.6;k.using({loose:true,ink:'#cfc7b2',kind:ASHLAR},()=>{k.solid(drum(x,z,r,[],32),-3,4.7);for(const [a,b,y0,y1] of [[4.8,4.8,4.4,4.75],[4.75,4.3,4.75,6.3],[4.3,3.1,6.3,7.9],[3.1,1.4,7.9,8.9],[1.4,.1,8.9,9.3]])k.cone(x,z,a,b,y0,y1,32)});loose(STONE,PLAIN,()=>{for(let i=0;i<32;i++){const f=side(x,z,r,i*11.25,.4);m.block(f,.05,.35,4.1,4.4,.16)}})
    run([-24.5,-18],[-47.5,8.6],4.8,-2.5,4.7,{cap:'#a59d8a'});run([-25,-23.6],[-43.4,-34],4.4,-2.5,4.5,{cap:'#a59d8a'})
    const l=[[-47.4,9],[-41,9.6],[-39,12],[-38.4,33.4],[-59.6,40.8],[-63,38.4]];for(let i=1;i<l.length;i++)run(l[i-1],l[i],1.5,-3,3.9,{ink:'#d2ccba',kind:ASHLAR})
  })
}

export const castle=surveyed({
  id:'champigny',name:['Château de Champigny-sur-Veude','Schloss Champigny-sur-Veude'],place:['Champigny-sur-Veude, France','Champigny-sur-Veude, Frankreich'],spot:[0.3188,47.0668],zero:44,survey:200,office:'fr',park:60,reach:230,woods:[50,0.2],themes:[['5',['Renaissance','Renaissance']]],
  clear:clearOf([...BARE,ring([[-78,-6],[-36,-8],[36,-8],[36,46],[-78,46]]),MOAT,C.ring([[-30,-18],[20,-18],[20,24],[-30,24]])]),
  look:{loose:true,wall:['#d6cfba',6],trim:'#ded8c6',windows:{wide:0.9,high:1.4,every:7,story:3.4},parts:[]},
  level:[[MOAT,(x,z,y)=>Math.min(y,BED)]],
  more,
  about:['The ground, the trees and the outlines come from the laser survey and the maps of the French mapping agency. The chapel from north and east and the moat side of the west wing with its tower are drawn by hand after photographs. The breastwork of stone letters on the chapel is simplified. Estimated are the west face of the porch, the court fronts and the central wing, for which we had no photographs. The glass paintings and the rooms are not shown.','Gelände, Bäume und Umrisse stammen aus der Laservermessung und den Karten des französischen Kartenamts. Die Kapelle von Norden und Osten und die Grabenseite des Westflügels mit seinem Turm sind von Hand nach Fotografien gezeichnet. Die Brüstung aus steinernen Buchstaben an der Kapelle ist vereinfacht. Geschätzt sind die Westseite der Vorhalle, die Hoffronten und der mittlere Flügel, von denen uns Fotografien fehlten. Glasmalereien und Räume fehlen.'],
  stages:[[2026,['Today','Heute'],['The chapel and the former outbuildings. The castle itself is gone since 1635.','Die Kapelle und die früheren Nebengebäude. Das Schloss selbst ist seit 1635 verschwunden.']]],
  mini:{view:[[-56,6,-52],150,30,235],foot:-3},home:[[-58,8,-22],150,17,128],cover:[[-62,11,10],140,8,78],
  sights:[[['Chapel from the north','Kapelle von Norden'],[-66,13,14],C.bear(0),2,58],[['Choir of the chapel','Chor der Kapelle'],[-60,13,18],C.bear(130),4,56],[['Porch','Vorhalle'],C.P(-18,0).toSpliced(1,0,6),C.bear(300),6,25],[['Moat and west wing','Graben und Westflügel'],at3(-53,6,8),bear(238),6,46],[['Court','Hof'],at3(-10,6,2),bear(180),16,72],[['From above','Von oben'],[-52,0,-55],150,48,210]],
  story:[['The Bourbons held Champigny from 1472. In the 16th century Louis I of Bourbon and his son Louis II, duke of Montpensier, built a great castle here with a chapel of its own.','Champigny gehörte ab 1472 den Bourbonen. Im 16. Jahrhundert bauten Ludwig I. von Bourbon und sein Sohn Ludwig II., Herzog von Montpensier, hier ein großes Schloss mit eigener Kapelle.'],
    ['In 1635 Gaston of Orléans had to hand the place over to Cardinal Richelieu, who had the castle pulled down. The chapel stood under the protection of the pope and survived.','1635 musste Gaston von Orléans den Ort an Kardinal Richelieu abtreten, der das Schloss abreißen ließ. Die Kapelle stand unter dem Schutz des Papstes und blieb erhalten.'],
    ['In 1656 Champigny went back to Anne-Marie-Louise of Orléans, known as the Grande Mademoiselle. The old outbuildings became the château. It is private.','1656 ging Champigny an Anne-Marie-Louise von Orléans zurück, die Grande Mademoiselle. Die alten Nebengebäude wurden zum Château. Es ist in Privatbesitz.']],
  sources:[['Ministry of Culture, base Mérimée: Château de Champigny-sur-Veude','https://www.pop.culture.gouv.fr/notice/merimee/PA00097626'],['Lettres volées: A la recherche de la demeure des Bourbon (Champigny)','https://lettresvolees.fr/montpensier/documents/A_la_recherche_de_la_demeure_des_Bourbon.pdf']]
})
