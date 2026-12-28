import {at,CLOTH,frame,IRON,PLAIN,RUBBLE,TILES,within,WOOD,grow} from './kit.js'

// Fortresses with ramparts of earth behind walls of stone: ground on a grid of 1 m from scripts/castle_relief.py, walls along its
// edges, and what stands on it. The land of view.js, whose squares are too wide for a ditch, passes below.
const LETTERS='#%&()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqrstuvwxyz{|}',ZERO=43
/**
 * The fine ground of rocks/ID.js above the level `zero`, inside the ring of the outer wall. shape(x, z, y): the
 * height at a point of the grid where a sharp edge needs another one than the measured. */
export function relief({west,north,cols,rows},ring,{zero=0,shape}={}){
  const lines=rows.split('\n'),all=new Float32Array(cols*lines.length);let first=0
  lines.forEach((line,j)=>{let last=first;for(let i=0;i<cols;i++){last+=LETTERS.indexOf(line[i])-ZERO;if(!i)first=last;const y=last/10-zero;all[j*cols+i]=shape?shape(west+i,north+j,y):y}})
  const high=(x,z)=>{
    const u=Math.max(0,Math.min(cols-1.001,x-west)),v=Math.max(0,Math.min(lines.length-1.001,z-north)),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,q=j*cols+i
    return (all[q]*(1-a)+all[q+1]*a)*(1-b)+(all[q+cols]*(1-a)+all[q+cols+1]*a)*b
  }
  const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]),box=[Math.min(...xs)-4,Math.max(...xs)+4,Math.min(...zs)-4,Math.max(...zs)+4]
  const inside=(x,z)=>x>box[0]&&x<box[1]&&z>box[2]&&z<box[3]&&within(ring,x,z)
  /** How far a place lies from the wall, and the nearest place `out` metres before it. */
  const near=(x,z,out=0)=>{
    let far=1e9,to
    ring.forEach((a,i)=>{const b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz))),p=[a[0]+dx*t,a[1]+dz*t],d=Math.hypot(x-p[0],z-p[1]);if(d<far){far=d;const l=Math.hypot(dx,dz);to=[p[0]-dz/l*out,p[1]+dx/l*out]}})
    return [far,to]
  }
  /** The land under and around the fortress: pressed down inside, and outside taken from beyond the foot of the wall. */
  const land=(x,z,natural,out=4.2)=>{
    if(x<box[0]||x>box[1]||z<box[2]||z>box[3])return natural
    const [far,to]=near(x,z,out),deep=within(ring,x,z)
    if(!deep&&far>out)return natural
    // In a re-entrant corner the place before one wall lies behind the next one: then the free ground around counts.
    let y=high(...to)
    if(within(ring,...to)||near(...to)[0]<out-.4){
      const free=[];for(let i=0;i<12;i++){const a=i*Math.PI/6,q=[x+Math.cos(a)*(out+.6),z+Math.sin(a)*(out+.6)];if(!within(ring,...q)&&near(...q)[0]>out-.6)free.push(high(...q))}
      if(free.length)y=free.reduce((a,b)=>a+b)/free.length
    }
    return Math.min(y,deep?1e9:natural)-(deep?far>out?2.5:.6:0)
  }
  return {high,land,inside,near,ring}
}
/**
 * Lays the fine ground. ink(x, z, y, slope): the colour of a place, false for a gap; edge: how far it stays behind the
 * wall; rim(x, z): the top of the wall, from where a bank rises to the measured ground. */
export function turf(k,fort,ink,{edge=.6,rim}={}){
  const {high:raw,near}=fort,ring=grow(fort.ring,-edge),high=(x,z)=>{const y=raw(x,z);if(!rim)return y;const d=near(x,z)[0]-edge-.7;return d>3?y:Math.min(y,rim(x,z)-.15+(d>0?d*(.35+d*.33):d*.6))},xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]),known=new Map
  const spot=(x,z)=>{const key=x*4096+z;let s=known.get(key);if(!s){const y=high(x,z),a=(high(x+1,z)-high(x-1,z))/2,b=(high(x,z+1)-high(x,z-1))/2,l=Math.hypot(a,1,b);known.set(key,s={p:[x,y,z],n:[-a/l,1/l,-b/l],ink:ink(x,z,y,Math.hypot(a,b))})}return s}
  k.using({ink:'#66803f',kind:CLOTH},()=>{
    for(let x=Math.floor(Math.min(...xs));x<Math.max(...xs);x++)for(let z=Math.floor(Math.min(...zs));z<Math.max(...zs);z++){
      if(!within(ring,x+.5,z+.5))continue
      const q=[spot(x,z+1),spot(x+1,z+1),spot(x+1,z),spot(x,z)];if(q.some(s=>!s.ink))continue
      const go=list=>{const c=list.map(i=>q[i]);k.tri(...c.map(s=>s.p),c.map(s=>[s.p[0],s.p[2],s.ink]),c.map(s=>s.n))}
      if(Math.abs(q[0].p[1]-q[2].p[1])<Math.abs(q[1].p[1]-q[3].p[1])){go([0,1,2]);go([0,2,3])}else{go([0,1,3]);go([1,2,3])}
    }
  })
}
/**
 * A wall that holds earth, along a path with the open side to its right hand as rings of kit.js have it. top and foot: heights,
 * numbers or functions of (x, z, on), where on(d) is the place d metres before the wall; lean: how far the foot stands out for each metre of height; cope: [ink, height, how far out];
 * gaps: [from, to] in metres along the path that stay open.
 */
export function scarp(k,path,{closed=true,top,foot,thick=1.5,lean=.09,cope,gaps=[],every=3,ink='#a39c8c',kind=RUBBLE,cap}={}){
  const n=path.length,m=closed?n:n-1,value=(f,p,on)=>typeof f==='function'?f(...p,on):f
  const side=i=>{const a=path[i%n],b=path[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [-(b[1]-a[1])/l,(b[0]-a[0])/l]}
  const corner=i=>{const a=closed||i>0?side((i+m-1)%m):side(0),b=closed||i<m?side(i%m):side(m-1),e=Math.max(.35,1+a[0]*b[0]+a[1]*b[1]);return [(a[0]+b[0])/e,(a[1]+b[1])/e]}
  let run=0
  for(let i=0;i<m;i++){
    const a=path[i],b=path[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=corner(i),v=corner(i+1),cuts=[0,l]
    for(let j=1,c=Math.max(1,Math.round(l/every));j<c;j++)cuts.push(l*j/c)
    for(const g of gaps)for(const s of g)if(s>run&&s<run+l)cuts.push(s-run)
    cuts.sort((p,q)=>p-q)
    const row=cuts.map(s=>{const t=s/l,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],o=[u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t],on=d=>[p[0]+o[0]*d,p[1]+o[1]*d],y1=value(top,p,on),y0=Math.min(y1-.3,value(foot,p,on));return {s:run+s,on,y0,y1}})
    for(let j=0;j<row.length-1;j++){
      const p=row[j],q=row[j+1],mid=(p.s+q.s)/2;if(q.s-p.s<.01||gaps.some(g=>mid>g[0]&&mid<g[1]))continue
      const at3=(e,d,y)=>{const [x,z]=e.on(d);return [x,y,z]},foot0=(p.y1-p.y0)*lean,foot1=(q.y1-q.y0)*lean,w=[p.s,q.s]
      k.using({ink,kind},()=>{
        k.quad(at3(p,foot0,p.y0),at3(q,foot1,q.y0),at3(q,0,q.y1),at3(p,0,p.y1),[[w[0],p.y0],[w[1],q.y0],[w[1],q.y1],[w[0],p.y1]])
        k.quad(at3(p,0,p.y1),at3(q,0,q.y1),at3(q,-thick,q.y1),at3(p,-thick,p.y1),[[w[0],0],[w[1],0],[w[1],thick],[w[0],thick]])
        k.quad(at3(q,-thick,q.y1-1.4),at3(p,-thick,p.y1-1.4),at3(p,-thick,p.y1),at3(q,-thick,q.y1))
        for(const [e,open] of [[p,j===0&&!closed&&i===0||gaps.some(g=>Math.abs(g[1]-p.s)<.01)],[q,j===row.length-2&&!closed&&i===m-1||gaps.some(g=>Math.abs(g[0]-q.s)<.01)]])if(open){const f=(e.y1-e.y0)*lean,r=[at3(e,f,e.y0),at3(e,0,e.y1),at3(e,-thick,e.y1),at3(e,-thick,e.y0)];k.quad(...(e===p?r:r.reverse()))}
      })
      if(cope)k.using({ink:cope[0],kind:cap??PLAIN},()=>{
        const [,h,o]=cope
        k.quad(at3(p,o,p.y1),at3(q,o,q.y1),at3(q,o,q.y1+h),at3(p,o,p.y1+h));k.quad(at3(p,o,p.y1+h),at3(q,o,q.y1+h),at3(q,-thick,q.y1+h),at3(p,-thick,p.y1+h))
        k.quad(at3(q,-thick,q.y1-.3),at3(p,-thick,p.y1-.3),at3(p,-thick,p.y1+h),at3(q,-thick,q.y1+h));k.quad(at3(p,-.05,p.y1),at3(q,-.05,q.y1),at3(q,o,q.y1),at3(p,o,p.y1))
      })
    }
    run+=l
  }
}
/** A gun on a wooden garrison carriage with four small wheels, its muzzle towards the bearing `turn`. */
export function cannon(k,x,z,y,turn,{ink='#8c3226',long=2.7,up=.05,iron='#24272a'}={}){
  const f=frame(x,z,turn),p=(a,b,h)=>{const [u,v]=at(f,a,b);return [u,y+h,v]},n=9
  const rod=(rows,colour)=>k.using({ink:colour,kind:IRON,loose:true},()=>k.sweep(rows.map(([a,r])=>Array.from({length:n},(_,i)=>{const t=i/n*6.2832;return p(a,Math.cos(t)*r,.86+a*up+Math.sin(t)*r)}))))
  rod([[-long*.42,.05],[-long*.39,.09],[-long*.36,.09],[-long*.35,.22],[-long*.31,.23],[-long*.1,.2],[-long*.08,.215],[-long*.05,.185],[long*.52,.125],[long*.55,.16],[long*.6,.15],[long*.6,.07],[long*.5,.06]],iron)
  k.using({ink,kind:WOOD,loose:true},()=>{
    for(const s of [-1,1]){
      const c=s*.3,t=.07,side=[[-1.05,.22],[.7,.22],[.7,.86],[.2,.86],[.2,.7],[-.35,.7],[-.35,.52],[-.75,.52],[-.75,.38],[-1.05,.38]]
      const face_=(o,flip)=>{for(const [i0,i1,h0,h1] of [[-1.05,-.75,.22,.38],[-.75,-.35,.22,.52],[-.35,.2,.22,.7],[.2,.7,.22,.86]]){const q=[p(i0,o,h0),p(i1,o,h0),p(i1,o,h1),p(i0,o,h1)];k.quad(...(flip?q.reverse():q))}}
      face_(c+t,false);face_(c-t,true)
      side.forEach((a,i)=>{const b=side[(i+1)%side.length];k.quad(p(a[0],c+t,a[1]),p(a[0],c-t,a[1]),p(b[0],c-t,b[1]),p(b[0],c+t,b[1]))})
    }
    for(const a of [-.7,.42])k.beam(p(a,-.5,.2),p(a,.5,.2),.13)
    k.beam(p(-.45,-.3,.42),p(-.45,.3,.42),.5,.08)
  })
  k.using({ink:iron,kind:IRON,loose:true},()=>{for(const a of [-.7,.42])for(const s of [-1,1])k.sweep([.38,.5].map(o=>Array.from({length:8},(_,i)=>{const t=i/8*6.2832;return p(a+Math.cos(t)*.2,s*o,.2+Math.sin(t)*.2)})))})
}
/** Norway's flag on a white pole. wind: the bearing to which it flies. */
export function flag(k,x,z,y,{high=16,wide=3.3,wind=70}={}){
  k.using({ink:'#e8e7e1',kind:PLAIN},()=>{k.cone(x,z,.11,.05,y-.4,y+high,8);k.cone(x,z,.03,.13,y+high,y+high+.12,8);k.cone(x,z,.13,.02,y+high+.12,y+high+.26,8)})
  const f=frame(x,z,wind),h=wide*8/11,top=y+high-.3,p=(u,v)=>{const [a,b]=at(f,.06+u*wide,Math.sin(u*7)*.16*u);return [a,top-h+v*h-u*u*.5,b]},us=[0,6/22,7/22,9/22,10/22,16/22,1],vs=[0,6/16,7/16,9/16,10/16,1]
  for(let i=0;i<6;i++)for(let j=0;j<5;j++){
    const blue=i===2||j===2,white=!blue&&(i===1||i===3||j===1||j===3),q=[p(us[i],vs[j]),p(us[i+1],vs[j]),p(us[i+1],vs[j+1]),p(us[i],vs[j+1])]
    k.using({ink:blue?'#1f2f63':white?'#f1efe9':'#b3202c',kind:PLAIN,loose:true},()=>{k.quad(...q);k.quad(...q.reverse())})
  }
}
/** A hipped roof over any ring: its sides rise over the depth `deep` to a ridge or a small flat top. */
export function hipped(k,ring,y,rise,deep,{over=.35,ink='#a4583f',kind=TILES,trim,ridge}={}){
  const low=grow(ring,over),inner=grow(ring,-deep),drop=over*rise/deep,n=ring.length,slope=Math.hypot(rise+drop,deep+over)
  k.using({ink,kind},()=>{
    low.forEach((a,i)=>{
      const b=low[(i+1)%n],c=inner[(i+1)%n],d=inner[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=q=>((q[0]-a[0])*(b[0]-a[0])+(q[1]-a[1])*(b[1]-a[1]))/l
      k.quad([a[0],y-drop,a[1]],[b[0],y-drop,b[1]],[c[0],y+rise,c[1]],[d[0],y+rise,d[1]],[[0,0],[l,0],[u(c),slope],[u(d),slope]])
      k.quad([b[0],y-drop-.02,b[1]],[a[0],y-drop-.02,a[1]],[ring[i][0],y-drop-.02,ring[i][1]],[ring[(i+1)%n][0],y-drop-.02,ring[(i+1)%n][1]])
    })
    k.lid(inner,y+rise)
  })
  if(trim)k.using({ink:trim,kind:PLAIN},()=>low.forEach((a,i)=>{const b=low[(i+1)%n];k.beam([a[0],y-drop-.06,a[1]],[b[0],y-drop-.06,b[1]],.1,.2)}))
  if(ridge)k.using({ink:ridge,kind:PLAIN,loose:true},()=>{low.forEach((a,i)=>k.beam([a[0],y-drop+.04,a[1]],[inner[i][0],y+rise+.04,inner[i][1]],.34,.1));inner.forEach((a,i)=>{const b=inner[(i+1)%n];if(Math.hypot(b[0]-a[0],b[1]-a[1])>1)k.beam([a[0],y+rise+.03,a[1]],[b[0],y+rise+.03,b[1]],.34,.1)})})
}
/** Posts with rails or wires along a path. */
export function fence(k,path,ground,{closed=false,every=2.6,high=1.1,rails=[.55,1.05],ink='#4b4d4c',thin=.05,post=.07}={}){
  k.using({ink,kind:IRON,loose:true},()=>{
    for(let i=0;i<(closed?path.length:path.length-1);i++){
      const a=path[i],b=path[(i+1)%path.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/every)),on=j=>{const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n;return [x,ground(x,z),z]}
      for(let j=0;j<=n;j++){const p=on(j);if(j<n||!closed&&i===path.length-2)k.beam([p[0],p[1]-.2,p[2]],[p[0],p[1]+high,p[2]],post);if(j<n){const q=on(j+1);for(const h of rails)k.beam([p[0],p[1]+h,p[2]],[q[0],q[1]+h,q[2]],thin)}}
    }
  })
}
/** How far a place is from the nearest of some lines [width, points]: below 0 on one of them. */
export const beside=ways=>(x,z)=>{
  let far=1e9
  for(const [w,line] of ways)for(let i=0;i<line.length-1;i++){const [a,b]=[line[i],line[i+1]],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));far=Math.min(far,Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)-w/2)}
  return far
}
/** Mixes two colours '#rrggbb'. */
export const blend=(a,b,t)=>'#'+[1,3,5].map(i=>{const p=parseInt(a.slice(i,i+2),16),q=parseInt(b.slice(i,i+2),16);return Math.round(p+(q-p)*Math.max(0,Math.min(1,t))).toString(16).padStart(2,'0')}).join('')
/** The way along a ring from its first corner to the place nearest to (x, z). */
export function along(ring,x,z){
  let far=1e9,best=0,run=0
  ring.forEach((a,i)=>{const b=ring[(i+1)%ring.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),t=Math.max(0,Math.min(1,((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/(l*l))),d=Math.hypot(x-a[0]-(b[0]-a[0])*t,z-a[1]-(b[1]-a[1])*t);if(d<far){far=d;best=run+l*t}run+=l})
  return best
}
/** A stone with broken edges that rises about its own radius r above y. */
export function boulder(k,x,z,y,r){
  const {roll}=k,n=7,t0=roll()*6.28,row=[[1,-.6],[1.05,.1],[.86,.55],[.42,.85]].map(([w,h])=>Array.from({length:n},(_,i)=>{const t=t0+i/n*6.2832,d=r*w*(.78+roll()*.44);return [x+Math.cos(t)*d,y+r*(h+(roll()-.5)*.22),z-Math.sin(t)*d]}))
  for(let j=0;j<3;j++)for(let i=0;i<n;i++){const m=(i+1)%n;k.quad(row[j][i],row[j][m],row[j+1][m],row[j+1][i])}
  k.polygon(row[3])
}
