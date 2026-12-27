import {pave,PAVED,SIDE,surveyed} from './survey.js'
import {drum,mason,side} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,cutWall,frame,IRON,LEAVES,PLAIN,RUBBLE,SLATE,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs east-north-east along the terraces, v along
// the west front to the south. The zero lies 57 m above the sea, on the drive before the west front.
const D=turned(0,0,62)
const WALL='#d8d3c2',STONE='#e0dccd',PANE='#ecebe4',SLATES='#54585e',LEAD='#8f989e',BRICKS='#c9b9a5',ROUGH='#c9c1ad'
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-34.7,-29.1],[-24.2,-34.0],[-14.2,-31.0],[-1.0,-38.0],[14.4,-15.6],[28.5,-23.1],[41.6,1.6],[-5.2,24.3]]]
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
  const yard=ring([[-34,8],[-19,-2],[-17,-30],[-24,-30],[-24,-4],[-34,6]]);pave(data,yard);pave(data,ring([[-36,9],[-20,3],[-16.5,18],[-3,19],[-2,30],[-10,36],[-16,30],[-32,22]]));pave(data,ring([[-4,19],[2,21],[60,28],[60,31],[2,25],[-4,30]]));pave(data,ring([[0,34],[62,41],[62,44],[-2,37]]))
  lawn(data,ring([[3,26],[56,32],[56,40],[3,33.5]]));lawn(data,ring([[-34,-20],[-25,-20],[-25,2],[-34,4]]))
  k.using({ink:WALL,kind:PLAIN},()=>{const m=mason(k,{stone:STONE,trim:STONE,roof:SLATES}),o=valois(k,m,{stone:STONE,trim:STONE,slate:SLATES,lead:LEAD}),t=tools(k,m,o,ground),all=[k,m,o,t]
    pavilions(...all);middle(...all);wing(...all);chapel(...all);garden(...all)})
}
const W={rim:.02,sill:false,deep:.24,cols:4}

/** Deep joints between the stones, left out where windows are: open is [[u, y, w, h]] along the face. */
function joints(k,m,o,f,a,b,y0,y1,open,step=.46){m.loose('#a9a392',PLAIN,()=>{for(let y=y0;y<y1;y+=step){let from=a;const cut=open.filter(q=>y>q[1]-.05&&y<q[1]+q[3]+.05).map(q=>[q[0]-q[2]/2-.12,q[0]+q[2]/2+.12]).sort((p,q)=>p[0]-q[0]);for(const [c,d] of [...cut,[b,b]]){if(c>from+.05)k.quad(...[[from,y],[Math.min(c,b),y],[Math.min(c,b),y+.045],[from,y+.045]].map(([s,v])=>o.spot(f,s,.012,v)));from=d}}})}
/** Crossed iron bars before a window. */
const grille=(k,m,o,f,u,y,w,h=.95,out=.16)=>m.loose('#4a4c4c',IRON,()=>{const p=(s,v)=>o.spot(f,u+s*w/2,out,y+v*h);for(const [a,b,c,d] of [[-1,0,1,0],[-1,1,1,1],[-1,0,0,1],[0,0,1,1],[-1,1,0,0],[0,1,1,0],[-1,0,-1,1],[1,0,1,1]])k.beam(p(a,b),p(c,d),.035,.035)})
/** A plain round pillar with a square head and foot. */
const post=(k,m,f,u,out,r,y0,y1)=>m.loose(STONE,PLAIN,()=>{const [x,z]=f.at(u,out);k.cone(x,z,r,r*.86,y0+.18,y1-.26,10);m.block(f,u-r*1.3,u+r*1.3,y0,y0+.18,out+r*1.3,out-r*1.3);k.cone(x,z,r*.86,r*1.25,y1-.3,y1-.14,10);m.block(f,u-r*1.4,u+r*1.4,y1-.14,y1,out+r*1.4,out-r*1.4)})
/** Splayed stones over a window. */
const fan=(k,m,o,f,u,y,w)=>m.loose('#a9a392',PLAIN,()=>{for(let i=-3;i<=3;i++)k.beam(o.spot(f,u+i*w*.17,.01,y+.04),o.spot(f,u+i*w*.21,.01,y+.62),.035,.02)})

function pavilions(k,m,o,t){
  const {block,loose}=m,one=(u0,v0,u1,v1,faces)=>{
    const f={w:west(u0,v0,v1),s:south(v1,u0,u1),e:east(u1,v0,v1),n:north(v0,u0,u1)},open=[],H=13.4
    for(const [side_,at] of Object.entries(faces)){const g=f[side_],list=[];for(const c of at){const u=g.c(c);list.push([u,1.9,1.4,4.4],[u,9,1.35,2.75]);open.push(...t.win(g,c,1.9,1.4,4.4,{...W,rows:7}),...t.win(g,c,9,1.35,2.75,{...W,rows:5,shut:'#e6e3d9'}));fan(k,m,o,g,u,6.35,1.4);fan(k,m,o,g,u,11.8,1.35);grille(k,m,o,g,u,9,1.6);loose(STONE,PLAIN,()=>{block(g,u-.95,u+.95,8.78,8.96,.34);for(const q of [-.7,.7])block(g,u+q-.12,u+q+.12,8.3,8.8,.24);block(g,u-1,u+1,1.55,1.75,.14)})}joints(k,m,o,g,1.7,g.long-1.7,1.9,7.3,list);joints(k,m,o,g,1.7,g.long-1.7,8.3,12.5,list)
      loose('#e4e0d2',PLAIN,()=>{for(const [a,b] of [[0,1.6],[g.long-1.6,g.long]])block(g,a,b,-1,13,.1)})}
    k.solid(box(u0,v0,u1,v1),-2,H,{openings:open});for(const g of Object.values(f)){t.belt(g,[[1.3,.18,.14],[7.45,.2,.16],[7.65,.12,.24],[12.75,.2,.1],[13.05,.2,.3],[13.22,.2,.5]]);loose(STONE,PLAIN,()=>{for(let u=.15;u<g.long;u+=.36)block(g,u,u+.17,12.92,13.06,.22)})}
    t.tiers([[u0-.45,v0-.45,u1+.45,v1+.45,H],[u0+.15,v0+.15,u1-.15,v1-.15,H+.35],[u0+1.25,v0+1.25,u1-1.25,v1-1.25,16.5]],{lid:false});const a=[u0+1.25,v0+1.25,u1-1.25,v1-1.25],mu=(a[0]+a[2])/2,mv=(a[1]+a[3])/2;t.tiers([[...a,16.5],[mu-.3,mv-.9,mu+.3,mv+.9,17.5]]);t.point(mu,17.4,mv,2)
    for(const [side_,at] of Object.entries(faces))for(const c of at){const g=f[side_];t.dorm(g,c,H+.35,{w:1,h:1.95,side:.24,foot:.05,deep:1.6,out:-.35,head:.25,top:'ped',crest:.45,rows:4,cols:2});grille(k,m,o,g,g.c(c),H+.45,1.1,.8,-.18)}
  }
  k.using(story(['South pavilion','Südpavillon'],['Square pavilions with steep slate roofs end the house on both sides. Grooves run along the white walls.','Quadratische Pavillons mit steilen Schieferdächern schließen das Haus auf beiden Seiten ab. Fugen ziehen sich über die weißen Mauern.']),()=>{one(-14.2,4.1,-2.4,15.9,{w:[6.9,10,13.1],s:[-11.4,-8.3,-5.2],e:[6.6,12.8]});t.flue(-3.5,10,1,2.2,14,19,{ink:'#d5cfbe',kind:ASHLAR})})
  k.using(story(['North pavilion','Nordpavillon'],['It matches the pavilion on the south side.','Er gleicht dem Pavillon auf der Südseite.']),()=>{one(-14.9,-41.9,-4.9,-30.4,{w:[-39.2,-36.1,-33],s:[],n:[],e:[-39,-33.4]});for(const u of [-12,-7.8])t.flue(u,-41.2,1.1,1.5,13.3,21,{ink:'#d5cfbe',kind:ASHLAR})})
}

function middle(k,m,o,t){
  const {block,loose}=m,V=-12.8,E=10.4
  k.using(story(['Main house','Haupthaus'],['The duchess of Dino had the old house rebuilt in the late 1820s. The statesman Talleyrand often stayed with her here.','Die Herzogin von Dino ließ das alte Haus Ende der 1820er Jahre umbauen. Der Staatsmann Talleyrand war hier oft bei ihr zu Gast.']),()=>{
    const w=west(-12.6,-30.4,4.1),e=east(-4.6,-30.4,4.1),op=[],list=[];for(const q of [-1,1])for(const [d,s] of [[6.2,1],[9.9,1],[14.35,.8],[15.95,.8]]){const v=V+q*d,u=w.c(v);op.push(...t.win(w,v,1.7,1.3*s,3.6,{...W,rows:6}),...t.win(w,v,7.15,1.25*s,2.35,{...W,rows:4,shut:d>12?undefined:'#e6e3d9'}));list.push([u,1.7,1.3*s,3.6],[u,7.15,1.25*s,2.35]);if(d<12){fan(k,m,o,w,u,5.35,1.3);fan(k,m,o,w,u,9.55,1.25)}loose(STONE,PLAIN,()=>block(w,u-.85,u+.85,6.95,7.12,.16))}
    for(const v of [-22,-18,-13,-3,1])op.push(...t.win(e,v,7.1,1.1,2.1,W),...t.win(e,v,3,1.1,2,W))
    k.solid(box(-12.6,-30.4,-4.6,4.1),-2,E,{openings:op});for(const [a,b] of [[.6,w.c(V-12.6)],[w.c(V-11.6),w.c(V-4.4)],[w.c(V+4.4),w.c(V+11.6)],[w.c(V+12.6),w.long-.6]]){joints(k,m,o,w,a,b,1.6,5.9,list);joints(k,m,o,w,a,b,6.6,9.8,list)}
    for(const f of [w,e])t.belt(f,[[1.2,.16,.12],[6.05,.18,.14],[6.23,.1,.2],[E-.4,.18,.12],[E-.22,.22,.34]]);loose('#e4e0d2',PLAIN,()=>{for(const v of [V-12.1,V+12.1])block(w,w.c(v)-.45,w.c(v)+.45,-1,E-.4,.08)})
    t.tiers([[-13,-31,-4.2,4.7,E],[-11.7,-31,-5.4,4.7,13]],{});t.along(-11.7,-31,-5.4,4.7,13,13.05);t.across(-11.7,-30.6,-5.4,4.4,13,14,{over:.1})
    for(const q of [-1,1])for(const d of [6.2,9.9,15.4])t.dorm(w,V+q*d,E,{w:.95,h:1.75,side:.26,foot:.45,deep:1.7,out:.02,head:.22,top:'ped',crest:.45,rows:4,cols:2})
    for(const [u,v] of [[-9.3,-6.2],[-9.3,-20],[-6.2,-2],[-6.2,2.6],[-8,-26.6]])t.flue(u,v,1.5,.9,12.6,16,{ink:'#d5cfbe',kind:ASHLAR,pots:3})
    k.solid(box(-4.7,-25,-1,-18),0,12.4);loose(LEAD,PLAIN,()=>k.lid(box(-4.8,-25,-.9,-17.9),12.45))
  })
  k.using(story(['Portico','Portikus'],['Two porticoes with four columns each stand one above the other. In the gable two eagles hold the coat of arms of Talleyrand.','Zwei Portiken mit je vier Säulen stehen übereinander. Im Giebel halten zwei Adler das Wappen Talleyrands.']),()=>{
    const f=west(-13.4,V-4.55,V+4.55),g=west(-15.6,V-4.55,V+4.55),c=f.long/2,X=[-3.95,-1.35,1.35,3.95],B=1.55
    k.using({ink:'#d3ccb6',kind:PLAIN},()=>k.solid(box(-13.4,V-4.55,-12.4,V+4.55),0,12.9,{openings:[...t.win(f,V,B,2.6,3.6,{...W,rows:4,cols:6,leaf:'#55585a'}),...t.win(f,V,6.75,1.7,3.1,{rim:.22,sill:false,rows:5,cols:4,deep:.3})]}))
    k.using({ink:STONE,kind:ASHLAR},()=>{k.solid(box(-15.8,V-4.6,-13,V+4.6),-.5,B);for(let i=0;i<8;i++)k.solid(box(-16.1-i*.34,V-4.6-i*.12,-15.7,V+4.6+i*.12),-.5,B-.18*(i+1));k.solid(box(-15.75,V-4.6,-12.8,V+4.6),5.5,6.25)});t.belt(g,[[5.5,.3,.2],[6.05,.2,.36]]);for(const s of [south(V+4.6,-15.7,-13),north(V-4.6,-15.7,-13)])t.belt(s,[[5.5,.3,.05],[6.05,.2,.2]])
    for(const x of X){post(k,m,g,c+x,-.28,.3,B,5.5);loose(STONE,PLAIN,()=>block(f,c+x-.42,c+x+.42,6.25,7.15,.95,.1));post(k,m,f,c+x,.5,.27,7.15,10.35);loose(STONE,PLAIN,()=>{block(f,c+x-.42,c+x+.42,10.35,10.75,.95,-.1);block(f,c+x-.52,c+x+.52,10.75,10.95,1.08,-.1)})}
    for(let i=0;i<3;i++)grille(k,m,o,g,c+(X[i]+X[i+1])/2,6.25,Math.abs(X[i+1]-X[i])-.6,.85,-.15);t.belt(f,[[10.35,.3,.14],[10.75,.2,.3]]);for(const x of X.slice(1,3)){const [a,,b]=o.spot(f,c+x,.45,0);m.figure(a,10.95,b,1.8,{ink:'#cfc7b0',turn:242})}
    loose('#cfc7b0',PLAIN,()=>{m.arch(f,c,11.95,11.95,.55,.14,.12,14,0,360);k.polygon(Array.from({length:16},(_,i)=>o.spot(f,c+Math.cos(i*Math.PI/8)*.5,.06,11.95+Math.sin(i*Math.PI/8)*.5)));for(const q of [-1,1]){block(f,c+q*2.6-.8,c+q*2.6+.8,11.3,12.6,.06);m.arch(f,c+q*2.6,11.95,11.95,.3,.12,.14,8,0,360);m.arch(f,c+q*.95,11.7,11.7,.2,.1,.12,8,0,360)}})
    t.belt(f,[[12.7,.2,.2],[12.9,.18,.4]]);loose(STONE,PLAIN,()=>{t.slab(f,[[-.2,13.08],[f.long+.2,13.08],[c,15.3]],.05,-.4);for(const q of [-.45,f.long+.45])k.beam(o.spot(f,q,.1,13.12),o.spot(f,c,.1,15.5),.75,.22)
      t.slab(f,[[c-.32,13.5],[c+.32,13.5],[c+.38,14.1],[c,14.45],[c-.38,14.1]],.2,0);for(const q of [-1,1]){t.slab(f,[[c+q*.5,13.35],[c+q*1.5,13.4],[c+q*1.15,13.85],[c+q*.6,14.2]],.16,0);t.slab(f,[[c+q*1.6,13.3],[c+q*2.7,13.3],[c+q*1.7,13.65]],.12,0)}})
    k.using({ink:SLATES,kind:SLATE},()=>{const z=[[-13.7,V-4.9],[-13.7,V+4.9],[-13.7,V],[-8.6,V]].map(q=>P(...q));for(const [a,b] of [[0,2],[1,2]]){const e=P(-8.6,a?V+4.9:V-4.9);o.up(...(a?[[z[1][0],13.1,z[1][1]],[e[0],13.1,e[1]],[z[3][0],15.45,z[3][1]],[z[2][0],15.45,z[2][1]]]:[[e[0],13.1,e[1]],[z[0][0],13.1,z[0][1]],[z[2][0],15.45,z[2][1]],[z[3][0],15.45,z[3][1]]]))}})
  })
}

const Y=5
function wing(k,m,o,t){
  const {block,loose}=m,L=[1.6,16.1,61,23],f=F(...L),n=22,step=f.long/n,at=i=>.35+i*step*.985
  k.using(story(['Terrace with pergola','Terrasse mit Pergola'],['A low wing carries a terrace in the Italian manner. Round pillars hold iron arches with wisteria.','Ein niedriger Flügel trägt eine Terrasse nach italienischer Art. Runde Pfeiler halten Eisenbögen mit Glyzinien.']),()=>{
    const op=[],list=[];for(let i=1;i<20;i++)if(i%2||i<8){const u=at(i)+step/2,h=i<12?2.5:1.6;op.push(...t.win(f,u,i<12?1.1:1.9,1,h,{...W,rows:4,cols:2}));list.push([u,i<12?1.1:1.9,1,h])}
    k.solid(ring([[1.6,16.1],[61,23],[60.4,27.5-9],[35.3,13.5],[1.6,9.5]]).reverse(),-1.5,Y-.02,{openings:op});joints(k,m,o,f,.3,f.long,.9,4.2,list);t.belt(f,[[.7,.16,.1],[4.4,.18,.12],[Y-.24,.24,.3]]);loose('#cbbfa6',PLAIN,()=>k.lid(ring([[1.6,15.9],[61,22.8],[60.4,18.6],[35.3,13.6],[1.6,9.6]]),Y+.02))
    // The round bastion beside the pavilion.
    const [bx,bz]=P(.2,15.2),r=2.7;t.tower(.2,15.2,r,-1.5,Y,[[180,1,1.1,2.7,{...W,rows:5}],[130,1,1.1,2.7,{...W,rows:5}],[225,1,1,2.7,{...W,rows:5}]]);t.hoop(.2,15.2,r,Y-.24,.24,.25);t.hoop(.2,15.2,r,.7,.16,.08);loose('#cbbfa6',PLAIN,()=>k.lid(drum(bx,bz,r,[],30),Y+.03));for(let i=0;i<6;i++){const s=side(bx,bz,r*.97,bear(105+i*27),r*.47);m.balustrade(s,0,s.long,Y,{h:.9,out:-.05,step:.26,every:9})}
    for(let i=0;i<n;i++){const u0=at(i)+.35,u1=at(i+1)-.35;if(u1<f.long)m.balustrade(f,u0,u1,Y,{h:.9,out:-.1,step:.3,every:9})}
    for(let i=0;i<=n;i++){loose(STONE,PLAIN,()=>block(f,at(i)-.36,at(i)+.36,Y,Y+.95,.05,-.6));post(k,m,f,at(i),-.28,.24,Y+.95,8.4);post(k,m,f,at(i),-4.6,.24,Y,8.4)
      loose('#5a4a44',IRON,()=>{const a=[0,.25,.5,.75,1].map(s=>o.spot(f,at(i),-.28-4.32*s,8.45+Math.sin(s*Math.PI)*.9));for(let j=0;j<4;j++)k.beam(a[j],a[j+1],.07,.07)})}
    loose('#5a4a44',IRON,()=>{for(const [q,y] of [[-.28,8.48],[-4.6,8.48],[-2.44,9.35]])k.beam(o.spot(f,.3,q,y),o.spot(f,at(n),q,y),.07,.07)})
    // Wisteria on the inner row, thinner towards the front.
    for(let i=0;i<n*3;i++){const u=.6+i*step/3+k.roll()*.4,s=k.roll(),q=-4.4+s*2.6,[x,,z]=o.spot(f,u,q,0),r1=1+k.roll()*.7,y=8.2+Math.sin((q+4.6)/4.32*Math.PI)*.8;loose(['#54743a','#63843f','#4b6a35'][i%3],LEAVES,()=>{k.cone(x,z,r1*.6,r1,y-.35,y+.1,7);k.cone(x,z,r1,r1*.45,y+.1,y+.42,7)});if(i%7===0)loose('#54743a',LEAVES,()=>{const [a,,b]=o.spot(f,u,-4.7,0);k.cone(a,b,.5,.75,Y,Y+2.2,7);k.cone(a,b,.75,.5,Y+2.2,8.4,7)})}
  })
  k.using(story(['Terrace steps','Terrassentreppe'],['Steps lead down from the south pavilion to the flower garden.','Stufen führen vom Südpavillon hinab in den Blumengarten.']),()=>{
    k.using({ink:STONE,kind:ASHLAR},()=>{k.solid(box(-13.6,15.8,-4.4,18.4),-1,1.6);for(let i=0;i<9;i++)k.solid(box(-4.4,16,-4.4+(i+1)*.36,18.2),-1,1.6-(i+1)*.17+.17)});const s=south(18.4,-13.6,-4.4),w=west(-13.6,15.9,18.4);for(const g of [s,w]){t.belt(g,[[1.4,.2,.1]]);m.balustrade(g,.05,g.long-.05,1.6,{h:.9,out:-.12,step:.3})}
    loose(STONE,PLAIN,()=>{for(const v of [16.05,18.2]){const a=P(-4.4,v),b=P(-1.1,v);k.beam([a[0],2.4,a[1]],[b[0],.8,b[1]],.26,.16);for(let i=1;i<9;i++){const q=P(-4.4+i*.37,v),y=1.6-i*.17;k.cone(...q,.08,.08,y-.1,y+.68,6)}}})
  })
}

function chapel(k,m,o,t){
  const {block,loose}=m
  k.using(story(['Chapel','Kapelle'],['The chapel of 1840 stands on the terrace behind a small portico with columns. It took the place of the room where Talleyrand used to sleep.','Die Kapelle von 1840 steht auf der Terrasse hinter einem kleinen Säulenportikus. Sie nahm den Platz des Zimmers ein, in dem Talleyrand schlief.']),()=>{
    const B=[4.6,-9.5,13.4,-.6],s=south(B[3],B[0],B[2]),w=west(B[0],B[1],B[3]),e=east(B[2],B[1],B[3]),c=s.long/2,g=south(1.5,B[0]+.4,B[2]-.4),gc=g.long/2;k.solid(box(...B),0,11.4,{openings:[...t.win(s,9,5.2,1.8,3.4,{shape:'round',rim:.2,sill:false,leaf:'#6b5846'}),...t.win(w,-5,7,1,2.4,{shape:'round',rim:.14,cols:2}),...t.win(e,-5,7,1,2.4,{shape:'round',rim:.14,cols:2})]})
    t.across(B[0],B[1],B[2],.9,11.4,14.8,{over:.35});for(const f of [w,e,s])t.belt(f,[[11,.36,.25]]);k.using({ink:STONE,kind:ASHLAR},()=>{k.solid(box(B[0]+.3,-.7,B[2]-.3,1.7),0,5.2);k.solid(box(B[0]+.2,-.7,B[2]-.2,1.6),10.3,11.4)});t.belt(g,[[10.3,.2,.12],[10.95,.4,.3]]);for(const x of [-3.4,-1.25,1.25,3.4])post(k,m,g,gc+x,-.35,.3,5.2,10.3)
    loose(STONE,PLAIN,()=>{t.slab(g,[[-.6,11.36],[g.long+.6,11.36],[gc,14.6]],0,-.6);for(const q of [-.8,g.long+.8])k.beam(o.spot(g,q,.05,11.4),o.spot(g,gc,.05,14.85),.7,.22);block(g,gc-1.2,gc+1.2,11.9,12.8,.1)
      for(const x of [-2.3,0,2.3])block(s,c+x-.75,c+x+.75,9,10,.08)})
  })
  k.using(story(['Yard buildings','Wirtschaftsgebäude'],['Lower buildings stand between the house and the wooded slope.','Niedrigere Gebäude stehen zwischen dem Haus und dem bewaldeten Hang.']),()=>{
    const A=[-4.7,-30.9,14.8,-24.4],a=south(A[3],A[0],A[2]),n=north(A[1],A[0],A[2]),q=[];for(const u of [2,6,10])q.push(...t.win(a,u,6,1,1.7,W),...t.win(a,u,9.2,1,1.6,W),...t.win(n,u,9,1,1.7,W));k.solid(box(...A),0,12.2,{openings:q});for(const f of [a,n])t.belt(f,[[11.95,.24,.2]]);t.along(...A,12.2,16.2,{over:.25});t.flue(3,-28.6,.9,.6,14,17.4,{ink:'#d5cfbe',kind:ASHLAR})
    const C=[-4.7,-14.6,4.6,-7.4],D_=[4.6,-14.8,19,-7.5];k.solid(box(...C),0,8.9);k.using({ink:SLATES,kind:SLATE},()=>{const y=[8.9,8.9,11.2,11.2],r=box(C[0],C[1]-.2,C[2],C[3]).map(([x,z],i)=>[x,y[i],z]);o.up(...r)});k.solid(box(C[0],C[3]-.3,C[2],C[3]),8.8,11.2);k.solid(box(...D_),0,10,{openings:t.win(east(D_[2],D_[1],D_[3]),-11,6,1,1.6,W)});t.along(...D_,10,13,{e0:3,over:.25});t.flue(11.4,-13.4,1,.7,11,14.4,{ink:'#d5cfbe',kind:ASHLAR})
  })
}

function garden(k,m,o,t){
  const {loose}=m
  k.using(story(['Garden','Garten'],['Clipped yews stand in lawns below the long terrace.','Geschnittene Eiben stehen in Rasenflächen unter der langen Terrasse.']),()=>{
    for(const [u,v,r,h] of [[3.6,22.8,1.7,3.4],[16,24.6,1.8,4],[28,26.4,1.8,3.8],[40,28,1.7,3.4],[2,30.6,1.7,3],[13.5,31.8,1.7,3],[27,33,2.6,5.4],[40,35,1.6,3],[52,36.4,1.6,3]])t.bush(u,v,r,h,{ink:'#4a652f'});for(const [u,v] of [[-29,-1],[-25.8,8.4],[-32,8.2],[-26,26]])t.bush(u,v,.95,1.5,{ink:'#527034'})
    t.hedge([[-17.6,14.4],[-17.6,3]],1.3,1.5);t.hedge([[-15.3,3.4],[-15.3,-6.6]],1.4,1.3);t.hedge([[-15.3,-19.6],[-15.3,-29.6]],1.4,1.3);t.hedge([[1.6,27],[24,29.6]],.6,.6);t.hedge([[27,30],[55,33.2]],.6,.6)
    // Garden tables under white umbrellas on the south side.
    for(const [u,v] of [[-9,23.4],[-11.4,27],[-6.6,27.2],[-9,30.6]]){const [x,z]=P(u,v),y=t.at(x,z);loose('#6e6258',WOOD,()=>{k.cone(x,z,.05,.05,y,y+2.6,6);k.cone(x,z,.6,.6,y+.7,y+.76,10)});loose('#e6e2d8',CLOTH,()=>k.cone(x,z,1.9,.06,y+2.1,y+2.8,8))}
    // The pool at the end of the terraces.
    const Z=[[70.5,-.4],[72.3,3.2],[87.4,-5.6],[85.3,-9.6]],y=t.at(78,-3)+.1;loose('#d8d3c6',PLAIN,()=>k.solid([[66,-2.6],[70.4,8],[95,-3.4],[89.4,-14.4]].reverse(),y-1,y));loose('#4aa3bd',PLAIN,()=>k.lid([...Z].reverse(),y+.03))
    for(const [u,v] of [[-22,13],[-17.5,20.4],[-30,3]]){const [x,z]=P(u,v),h=t.at(x,z);loose('#2f3f3a',IRON,()=>{k.cone(x,z,.16,.07,h,h+.6,7);k.cone(x,z,.05,.04,h+.6,h+2.9,6);k.cone(x,z,.1,.22,h+2.9,h+3.35,6);k.cone(x,z,.25,.03,h+3.35,h+3.65,6)})}
  })
}

export const castle=surveyed({
  id:'rochecotte',name:['Château de Rochecotte','Schloss Rochecotte'],place:['Coteaux-sur-Loire, France','Coteaux-sur-Loire, Frankreich'],spot:[0.3069,47.2871],zero:57,survey:200,office:'fr',park:60,reach:220,woods:[60,0.2],themes:[['5',['19th century','19. Jahrhundert']]],
  clear:clearOf([...BARE,ring([[-34,6],[-17,-4],[-17,-44],[-3,-44],[18,-20],[40,-6],[63,4],[66,44],[-6,50],[-40,44],[-42,16]]),[[62,-8],[70,12],[100,-3],[90,-20]]]),
  look:{loose:true,wall:['#dcd6c4',6],trim:'#e0dccd',windows:{wide:0.9,high:1.3,every:4,story:3},parts:[]},
  level:[[ring([[-2,14],[70,22],[70,31],[-2,31]]),(x,z,h)=>Math.min(h,.5)]],
  more,
  about:['The ground, the trees and the outlines come from the laser survey and the maps of the French mapping agency. The west front, the south pavilion and the terrace with its pergola are drawn by hand after photographs. The north pavilion is drawn like the south one. Estimated are the chapel, the yard buildings on the slope and the back of the house. The rooms are not shown.','Gelände, Bäume und Umrisse stammen aus der Laservermessung und den Karten des französischen Kartenamts. Westfront, Südpavillon und die Terrasse mit der Pergola sind von Hand nach Fotografien gezeichnet. Der Nordpavillon ist nach dem Südpavillon gezeichnet. Geschätzt sind die Kapelle, die Wirtschaftsgebäude am Hang und die Rückseite des Hauses. Die Räume fehlen.'],
  stages:[[2026,['Today','Heute'],['The house as the duchess of Dino left it, now a hotel.','Das Haus, wie es die Herzogin von Dino hinterließ, heute ein Hotel.']]],
  mini:{view:[at3(2,6,0),bear(222),20,122],foot:-3},home:[at3(-6,8,6),bear(222),5,62],cover:[at3(-6,8,4),bear(222),4,52],
  sights:[[['West front','Westfront'],at3(-13,8,-11),bear(228),5,34],[['Portico','Portikus'],at3(-13,8,-12.8),bear(240),2,17],[['South pavilion','Südpavillon'],at3(-8,8,12),bear(212),3,34],[['Terrace with pergola','Terrasse mit Pergola'],at3(18,6,17),bear(196),8,38],[['Chapel','Kapelle'],at3(9,9,-2),bear(196),14,34],[['From above','Von oben'],at3(8,2,2),bear(205),44,135]],
  story:[['A fortress of the 15th century stood on this slope above the Loire. Nothing of it is left. The house that followed was probably built in the 18th century.','Auf diesem Hang über der Loire stand eine Festung des 15. Jahrhunderts. Von ihr ist nichts geblieben. Das Haus danach entstand wohl im 18. Jahrhundert.'],
    ['In the late 1820s the duchess of Dino changed it into a white palace with porticoes and terraces. Talleyrand visited her here often, and Balzac and Adolphe Thiers came as guests too.','Ende der 1820er Jahre machte die Herzogin von Dino daraus ein weißes Palais mit Portiken und Terrassen. Talleyrand besuchte sie hier oft, auch Balzac und Adolphe Thiers kamen als Gäste.'],
    ['The chapel dates from 1840. The house and its long outbuildings were listed as a monument in 1948.','Die Kapelle stammt von 1840. Das Haus und die langen Nebengebäude stehen seit 1948 unter Denkmalschutz.']],
  sources:[['Ministry of Culture, base Mérimée: Château de Rochecotte','https://www.pop.culture.gouv.fr/notice/merimee//PA00098097'],['Mission Val de Loire (UNESCO World Heritage): Château de Rochecotte','https://loirevalley-worldheritage.org/Know/A-la-carte/Tours-Saumur2/Chateau-de-Rochecotte']]
})
