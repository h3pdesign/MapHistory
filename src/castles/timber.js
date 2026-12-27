import {face,mason} from './facade.js'
import {CLOTH,cutWall,frame,GLASS,IRON,LEAVES,PLAIN,TILES} from './kit.js'

// What German castles share, added to mason() of facade.js: windows with frames and shutters, half-timbering, shed dormers, galleries.
/** F(a, b): the wall from a to b, left to right as somebody sees it who stands before it. spot: a point u along it, o before it, at y. */
export const F=(a,b)=>face(a,b),spot=(f,u,o,y)=>{const [x,z]=f.at(u,o);return [x,y,z]}
/** A patch of climbing leaves flat on a wall. */
export const leaves=(k,f,u,y,i)=>k.polygon(Array.from({length:7},(_,j)=>{const a=j*.8976+i,r=.55+((i*3+j*5)%7)*.07;return spot(f,u+Math.cos(a)*r,.05+(i%5)*.03,y+Math.sin(a)*r)}))
/** A wall of any outline drawn by hand, ring [[u, y]...], with the openings that pane() and the others give. */
export const front=(k,f,ring,openings=[],o=0)=>{const [x0,z0]=f.at(0);cutWall(k,ring,openings.map(([[x,z],...q])=>[(x-x0)*f.d[0]+(z-z0)*f.d[1],...q]),(u,y)=>spot(f,u,o,y),[-f.n[0],-f.n[1]])}
/** A sloping handrail on balusters from u0 at y0 to u1 at y1. */
export const rail=(k,f,u0,y0,u1,y1,o=-.2,{h=.85,step=.32}={})=>{
  const n=Math.max(2,Math.round(Math.abs(u1-u0)/step)),bare={under:false,over:false};k.beam(spot(f,u0,o,y0+.08),spot(f,u1,o,y1+.08),.26,.14);k.beam(spot(f,u0,o,y0+h),spot(f,u1,o,y1+h),.24,.14)
  for(let i=0;i<n;i++){const t=(i+.5)/n,[x,z]=f.at(u0+(u1-u0)*t,o),y=y0+(y1-y0)*t;k.cone(x,z,.045,.085,y+.12,y+h*.42,5,bare);k.cone(x,z,.085,.04,y+h*.42,y+h-.05,5,bare)}
}
export function carpenter(k,{stone='#b58f78',trim:FRAME='#c7a993',roof:TILE='#8e6657',beam:TIMBER='#6e3436',dark:OLD='#43352c',shutter:[RED,WHITE]=['#a8474a','#f1ebdf'],bar='#3f4448',brick:BRICKS='#c2a08c'}={}){
  const m=mason(k,{stone,trim:FRAME,roof:TILE}),{block,loose,rows}=m
  /** A window with a stone frame and bars, and with red and white shutters where shut. */
  const pane=(f,u,y,w=1,h=1.4,{shut,kind='rect',bars=[2,3],ink=FRAME,back='pane',deep=.32,frame:rim=.14,n=1,gap=.16}={})=>{
    if(shut)for(const s of [-1,1]){const c=u+s*(n*w/2+(n-1)*gap/2+w*.34+.1),q=w*.3;loose(RED,PLAIN,()=>block(f,c-q,c+q,y,y+h,.09,.0));loose(WHITE,PLAIN,()=>block(f,c-q,c+q,y+h*.34,y+h*.66,.11,.05))}
    return m.lights(f,u,y,{n,w,h,gap,kind,deep,back,over:false,sill:!!rim,ink,frame:rim&&kind==='rect'?[ink,rim]:undefined,bars:back==='pane'&&bars?[...bars,bar]:undefined})
  }
  /** Round-headed windows with a frame that follows the arch. */
  const round=(f,u,y,w,h,o)=>{loose(FRAME,PLAIN,()=>m.arch(f,u,y,y+h-w/2,w/2,.16,.06,8));return pane(f,u,y,w,h,{kind:'round',bars:[2,4],...o})}
  const slit=(f,u,y,h=1,w=.3)=>[[f.at(u),y,'rect',w,h,.5,'dark']]
  /** Half-timbering: sill, rail and plate, posts at the places given, and struts between them: 1 rising, -1 falling, 2 a cross. */
  const beams=(f,a,b,y0,y1,posts,{rails=[.5],struts={},ink=TIMBER,w=.2,o=.05}={})=>loose(ink,PLAIN,()=>{
    for(const y of [y0,y1-w])block(f,a,b,y,y+w,o+.02,-.03);for(const t of rails)block(f,a,b,y0+(y1-y0)*t-w*.4,y0+(y1-y0)*t+w*.4,o,-.03)
    posts.forEach((p,i)=>{block(f,Math.max(a,p-w/2),Math.min(b,p+w/2),y0,y1,o,-.03);const q=posts[i+1],s=struts[i];if(s&&q){if(s>0)k.beam(spot(f,p+.1,o*.6,y0+.1),spot(f,q-.1,o*.6,y1-.1),w*.8,.08);if(s!==1)k.beam(spot(f,p+.1,o*.6,y1-.1),spot(f,q-.1,o*.6,y0+.1),w*.8,.08)}})
  })
  /** The timbers of a gable: a triangle from a to b at y0 with its point at top. */
  const gable=(f,a,b,y0,top,{levels=2,ink=TIMBER}={})=>loose(ink,PLAIN,()=>{
    const c=(a+b)/2,r=(b-a)/2,rise=top-y0;for(const s of [-1,1])k.beam(spot(f,c+s*r,.05,y0),spot(f,c,.05,top),.24,.1);block(f,a,b,y0-.1,y0+.12,.08)
    for(let i=1;i<=levels;i++){const t=i/(levels+1),q=r*(1-t);block(f,c-q,c+q,y0+rise*t-.09,y0+rise*t+.09,.07)}
    for(const d of [-.6,-.25,.25,.6]){const h=rise*(1-Math.abs(d));block(f,c+d*r-.09,c+d*r+.09,y0,y0+h-.1,.06)}
  })
  /** Posts and rails on a wall of any outline: top [[u, y]...] is its upper edge from left to right, floors the heights of its storeys. free: [[u0, u1, y0, y1]] without timbers. */
  const truss=(f,y0,top,floors,{step=1.25,ink=TIMBER,w=.2,o=.05,free=[],rails=[.42]}={})=>loose(ink,PLAIN,()=>{
    const at=u=>{for(let i=1;i<top.length;i++){const [a,b]=[top[i-1],top[i]];if(u<=b[0]&&u>=a[0])return b[0]-a[0]<.01?b[1]:a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0])}return y0},a=top[0][0],b=top.at(-1)[0],n=Math.max(1,Math.round((b-a)/step)),clear=(u,y)=>free.some(q=>u>q[0]&&u<q[1]&&y>q[2]&&y<q[3])
    const rail=(y,h,out)=>{let from=null;for(let i=0;i<=n*4;i++){const u=a+(b-a)*i/n/4,ok=at(u)>y+h&&!clear(u,y);if(ok&&from===null)from=u;if(from!==null&&(!ok||i===n*4)){if(u-from>.2)block(f,from,u,y,y+h,out,-.03);from=null}}}
    const all=[...floors,Infinity];floors.forEach((y,i)=>{rail(y,w*1.3,o+.05);const next=Math.min(all[i+1],y+3.4);for(const t of rails)rail(y+(next-y)*t,w*.75,o)})
    for(let i=0;i<=n;i++){const u=Math.min(b-w/2,Math.max(a+w/2,a+(b-a)*i/n)),t=at(u);let from=y0;for(const q of [...free].filter(q=>u>q[0]&&u<q[1]).sort((c,d)=>c[2]-d[2])){if(Math.min(t,q[2])-from>.2)block(f,u-w/2,u+w/2,from,Math.min(t,q[2]),o,-.03);from=Math.max(from,q[3])}if(t-from>.2)block(f,u-w/2,u+w/2,from,t-.05,o,-.03)}
    for(let i=1;i<top.length;i++){const [p,q]=[top[i-1],top[i]];if(Math.hypot(q[0]-p[0],q[1]-p[1])>.4)k.beam(spot(f,p[0],o/2,p[1]-w/2),spot(f,q[0],o/2,q[1]-w/2),w*1.2,o+.06)}
  })
  /** Dormers under a roof that is drawn down over them, in rows up the slope: f runs along the eaves at the height low, the ridge lies high and back metres behind. */
  const sheds=(f,low,high,back,list,{w=1.1,h=.75,ink=TILE,wall=OLD}={})=>{
    const s=(high-low)/back
    for(const [u,y] of list){
      const i=(y-low)/s,d=h/(s-.28),q=w/2,p=(a,o,v)=>spot(f,u+a,-i-o,v);if(y+s*d>high)continue
      loose(wall,PLAIN,()=>k.quad(p(-q,0,y),p(q,0,y),p(q,0,y+h),p(-q,0,y+h)));loose('#363e45',GLASS,()=>k.quad(p(-q*.72,-.02,y+.12),p(q*.72,-.02,y+.12),p(q*.72,-.02,y+h-.1),p(-q*.72,-.02,y+h-.1)))
      loose(ink,TILES,()=>{const a=q+.12,b=q+d*.42,e=y+h-.02;k.quad(p(-a,-.16,e),p(a,-.16,e),p(b,d,y+s*d+.05),p(-b,d,y+s*d+.05));k.polygon([p(-a,-.16,e),p(-b,d,y+s*d+.05),p(-q,0,y)]);k.polygon([p(a,-.16,e),p(q,0,y),p(b,d,y+s*d+.05)])})
    }
  }
  /** A breastwork of boards, red and white. */
  const boards=(f,a,b,y0,y1,o=.1,step=.32)=>{loose(RED,PLAIN,()=>{block(f,a,b,y0,y1,o,o-.1);block(f,a,b,y1,y1+.1,o+.06,o-.14)});loose(WHITE,PLAIN,()=>{for(let u=a+step/2;u<b-.05;u+=step)block(f,u,Math.min(b,u+step*.3),y0+.06,y1-.04,o+.02,o)})}
  /** A door under a stone arch. */
  const door=(f,u,y,w,h,kind='round',back='door',deep=.5)=>{loose(FRAME,PLAIN,()=>m.arch(f,u,y,y+h-w/2,w/2,.3,.08,10));return [[f.at(u),y,kind,w,h,deep,back]]}
  const flowers=(f,a,b,y,o=.25)=>{for(let u=a+.15,i=0;u<b;u+=.3,i++){const [x,z]=f.at(u,o);loose(i%3?'#c23a55':'#4d6e35',LEAVES,()=>k.cone(x,z,.2,.12,y,y+.28,5))}}
  const flag=(x,y,z,h,inks,turn=60)=>{loose('#5d5a54',IRON,()=>k.cone(x,z,.09,.05,y,y+h,6));const f=frame(x,z,turn);inks.forEach((ink,i)=>loose(ink,CLOTH,()=>k.plate(f,[[.05,y+h-.5-i*.75],[2.6,y+h-1.1-i*.75],[2.6,y+h-1.85-i*.75],[.05,y+h-1.25-i*.75]],[],.03)))}
  const cope=(f,a,b,ya,yb,o=.12,ink=FRAME)=>loose(ink,PLAIN,()=>k.beam(spot(f,a,-.15,ya),spot(f,b,-.15,yb),.5+o,.24))
  return {...m,truss,pane,round,slit,beams,gable,sheds,boards,flowers,flag,cope,door}
}

