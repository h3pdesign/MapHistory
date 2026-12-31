import {ShapeUtils,Vector2} from 'three'
import {area,outline,DARK,GLASS,WOOD} from './kit.js'

// Walls of ruins: their tops are broken and rise and fall, and the sky shows through their windows. Every body is closed.
const flat=r=>r.map(p=>new Vector2(...p))
/** A steady random number from -1 to 1 for a place on the map. */
export const chance=(x,z,s=0)=>{const v=Math.sin(x*12.9898+z*78.233+s*37.719)*43758.5453;return (v-Math.floor(v))*2-1}
/** Heights known at some places, [[x, z, y]]: between them the height follows the nearest ones. */
export const between=(known,power=3)=>{
  if(typeof known==='function')return known
  if(typeof known==='number')return ()=>known
  return (x,z)=>{let sum=0,all=0;for(const [a,b,y] of known){const w=1/(Math.hypot(x-a,z-b)+.05)**power;sum+=w*y;all+=w}return sum/all}
}
/** The nearest place on a line: distance, number of its piece and how far along that. */
export function nearest(line,x,z,closed=false){
  let d=Infinity,at=0,t=0
  for(let i=0;i<line.length-(closed?0:1);i++){
    const [ax,az]=line[i],[bx,bz]=line[(i+1)%line.length],ex=bx-ax,ez=bz-az,k=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez||1))),q=Math.hypot(ax+ex*k-x,az+ez*k-z)
    if(q<d){d=q;at=i;t=k}
  }
  return {d,at,t}
}

/** Sandstone as it stands around the Zittau mountains: rounded blocks on each other with deep level joints. */
export const tors=k=>(x,z,a,b,turn,y0,y1)=>{
  const n=10,t=turn/57.3,c=Math.cos(t),s=Math.sin(t),out=[],h=y1-y0,m=Math.max(5,Math.round(h/2)),joint=4+chance(x,z)*.8
  for(let j=0;j<=m;j++){
    const y=h*j/m,top=Math.min(1,(h-y)/Math.min(3.2,h*.3)),q=Math.sqrt(Math.max(0,1-(1-top)**2))*.88+.12,cut=Math.abs((y/joint)%1-.5)>.26?.92:1
    out.push(Array.from({length:n},(_,i)=>{const e=i/n*6.2832,w=q*cut*(1+.13*chance(x+i,z,2)+.05*chance(x+i,z+Math.floor(y/joint),4)),u=Math.sin(e)*a*w,v=Math.cos(e)*b*w;return [x+u*s+v*c,y0+y,z-u*c+v*s]}))
  }
  k.sweep(out)
}

/** kit: the kit of kit.js; ground(x,z) gives the height of the land. */
export function ruins(k,ground){
  const {tri,quad}=k
  /**
   * A wall over a ring with a broken top. top: a height, a function or places with heights; rag: how much the top is broken, in
   * metres; step: length of its pieces; inner: rings of yards and rooms in it; foot: height of its lower edge, else below the ground.
   * cover: false leaves the top open, for a caller who draws it.
   * windows: [[x, z, sill, wide, high, kind, back]]; without `back` they go right through the wall, else see `pierced` in kit.js.
   */
  function wall(ring,top,{rag=.45,step=1.3,inner=[],foot,sink=2.6,windows=[],seed=0,cover=true}={}){
    const tops=between(top),low=foot===undefined?(x,z)=>ground(x,z)-sink:between(foot),high=(x,z)=>tops(x,z)+rag*(.65*chance(x,z,seed)+.35*chance(z,x,seed+3))
    const rings=[ring,...inner].map((r,i)=>area(r)>0===(i===0)?r:[...r].reverse()),edges=[],crown=rings.map(()=>[])
    rings.forEach((r,j)=>{
      let far=0
      r.forEach((p,i)=>{
        const q=r[(i+1)%r.length],l=Math.hypot(q[0]-p[0],q[1]-p[1])
        if(l<.02)return
        // As seen from outside the wall runs from q on the left to p on the right.
        const e={p,q,l,far,ux:(p[0]-q[0])/l,uz:(p[1]-q[1])/l,nx:(q[1]-p[1])/l,nz:-(q[0]-p[0])/l,cuts:[]};far+=l
        const n=Math.max(1,Math.round(l/step));e.tops=[]
        const on=s=>[q[0]+(p[0]-q[0])*s/n,q[1]+(p[1]-q[1])*s/n]
        for(let s=0;s<=n;s++)e.tops.push([l*s/n,high(...on(s))])
        for(let s=n;s>0;s--)crown[j].push(on(s))
        edges.push(e)
      })
    })
    const point=(e,u,v)=>[e.q[0]+e.ux*u,v,e.q[1]+e.uz*u],over=(e,a,b)=>{let y=Infinity;for(const [u,t] of e.tops)if(u>a-step&&u<b+step)y=Math.min(y,t);return y}
    for(const [x,z,sill,w,h,kind='rect',back,deep=.6] of windows){
      let near=Infinity,e,u=0
      for(const f of edges){if(f.l<w+.3)continue;const t=Math.max(w/2+.12,Math.min(f.l-w/2-.12,(x-f.q[0])*f.ux+(z-f.q[1])*f.uz)),d=Math.hypot(f.q[0]+f.ux*t-x,f.q[1]+f.uz*t-z);if(d<near-1e-6){near=d;e=f;u=t}}
      if(!e||near>2.5)continue
      const tall=Math.min(h,over(e,u-w/2,u+w/2)-.15-sill)
      if(tall<.3)continue
      const mine=outline(kind,w,Math.max(tall,kind==='round'?w/2+.05:kind==='pointed'?w*.87:0)).map(([a,b])=>[a+u,b+sill])
      if(back){e.cuts.push(mine);const lies=mine.map(([a,b])=>{const c=point(e,a,b);return [c[0]-e.nx*deep,b,c[2]-e.nz*deep]});tunnel(mine.map(c=>point(e,...c)),lies);close(lies,back);continue}
      // The face on the other side of the wall.
      const c=point(e,u,0);let f,far=6
      for(const g of edges){if(g===e||g.nx*e.nx+g.nz*e.nz>-.5)continue;const t=((c[0]-g.q[0])*g.nx+(c[2]-g.q[1])*g.nz)/(e.nx*g.nx+e.nz*g.nz),s=(c[0]-e.nx*t-g.q[0])*g.ux+(c[2]-e.nz*t-g.q[1])*g.uz;if(t>.1&&t<far&&s>w/2+.1&&s<g.l-w/2-.1){far=t;f=g}}
      if(!f)continue
      const other=mine.map(([a,b])=>{const c=point(e,a,b),t=((c[0]-f.q[0])*f.nx+(c[2]-f.q[1])*f.nz)/(e.nx*f.nx+e.nz*f.nz);return [(c[0]-e.nx*t-f.q[0])*f.ux+(c[2]-e.nz*t-f.q[1])*f.uz,b]})
      if(Math.max(...other.map(c=>c[1]))>over(f,Math.min(...other.map(c=>c[0])),Math.max(...other.map(c=>c[0])))-.05)continue
      e.cuts.push(mine);f.cuts.push(other);tunnel(mine.map(c=>point(e,...c)),other.map(c=>point(f,...c)))
    }
    for(const e of edges)face(e,point,low)
    if(cover)k.lid(crown[0],high,crown.slice(1))
    // Closed below as well, or a cut through the castle shows its fill where it should not.
    k.lid(rings[0],low,rings.slice(1),true)
  }
  function tunnel(a,b){a.forEach((p,i)=>{const j=(i+1)%a.length;quad(p,a[j],b[j],b[i])})}
  function close(ring,back){
    const paint={dark:['#2a221b',DARK],glass:['#5d6666',GLASS],pane:['#363e45',GLASS],door:['#7a5a3a',WOOD]}[back],n=ring.length,mid=ring.reduce((m,p)=>m.map((v,i)=>v+p[i]/n),[0,0,0]),draw=()=>ring.forEach((p,i)=>tri(p,ring[(i+1)%n],mid,[p,ring[(i+1)%n],mid].map(q=>[q[0]+q[2],q[1]])))
    paint?k.using({ink:paint[0],kind:paint[1]},draw):draw()
  }
  // One face, in upright panels between the windows, each with those that stand above each other.
  function face(e,point,low){
    const y0=low(...e.q),y1=low(...e.p),foot=u=>y0+(y1-y0)*u/e.l,top=u=>{let i=1;while(i<e.tops.length-1&&e.tops[i][0]<u)i++;const [a,b]=[e.tops[i-1],e.tops[i]];return a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0])}
    const panels=[]
    for(const cut of e.cuts.map(r=>[Math.min(...r.map(c=>c[0])),Math.max(...r.map(c=>c[0])),r]).sort((a,b)=>a[0]-b[0])){const last=panels.at(-1);if(last&&cut[0]<last[1]+.04){last[1]=Math.max(last[1],cut[1]);last[2].push(cut[2])}else panels.push([cut[0],cut[1],[cut[2]]])}
    const joints=[0,...panels.slice(1).map((c,i)=>(panels[i][1]+c[0])/2),e.l]
    for(let i=0;i<joints.length-1;i++){
      const a=joints[i],b=joints[i+1],holes=panels[i]?.[2]||[],edge=[[a,foot(a)],[b,foot(b)],[b,top(b)],...e.tops.filter(([u])=>u>a+1e-4&&u<b-1e-4).reverse(),[a,top(a)]],all=[edge,...holes].flat()
      for(const f of ShapeUtils.triangulateShape(flat(edge),holes.map(flat))){
        let [p,q,r]=f.map(i=>all[i])
        if((q[0]-p[0])*(r[1]-p[1])-(r[0]-p[0])*(q[1]-p[1])<0)[q,r]=[r,q]
        tri(point(e,...p),point(e,...q),point(e,...r),[p,q,r].map(c=>[c[0]-e.far-e.l,c[1]]))
      }
    }
  }
  /** A straight wall between two places, `thick` metres wide. */
  function line(a,b,thick,top,more){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=-(b[1]-a[1])/l*thick/2,z=(b[0]-a[0])/l*thick/2;wall([[a[0]+x,a[1]+z],[b[0]+x,b[1]+z],[b[0]-x,b[1]-z],[a[0]-x,a[1]-z]],top,more)}
  /**
   * What is left of a breastwork along a path, on its outer side: pieces of different height. walk: height of the walk; high: of the
   * pieces above it, wide: their length, gap: length of the gaps, low: height of the wall in them, rag: how much all this varies.
   */
  function breast(path,walk,{thick=.7,high=1.7,low=.9,wide=2.4,gap=.8,rag=.35,left}={}){
    const at=between(walk),line=Object.assign([...path],{left}),total=k.lengthOf(line,false)
    const place=s=>{for(let i=0;i<path.length-1;i++){const l=Math.hypot(path[i+1][0]-path[i][0],path[i+1][1]-path[i][1]);if(s<=l||i===path.length-2)return [path[i][0]+(path[i+1][0]-path[i][0])*s/l,path[i][1]+(path[i+1][1]-path[i][1])*s/l];s-=l}}
    for(let s=0,n=0;s<total-.2;n++){
      const long=Math.min(total-s,(n%2?gap:wide)*(1+.5*chance(s,n)))
      for(let a=0;a<long-.05;a+=1.6){const b=Math.min(long,a+1.6),[x,z]=place(s+(a+b)/2),y=at(x,z);k.band(line,s+a,s+b,-thick,0,y-.6,y+(n%2?low:high)+rag*chance(x,z,5),{closed:false})}
      s+=long
    }
  }
  /** A pile of living rock with sides `long` and `wide`, turned by degrees, from y0 to y1. lean: how much narrower it gets, tip: width of its top. */
  function crag(x,z,long,wide,turn,y0,y1,{lean=.45,n=8,rows=4,tip=.2,shift=[0,0]}={}){
    const c=Math.cos(turn*Math.PI/180),s=Math.sin(turn*Math.PI/180),out=[]
    for(let j=0;j<=rows;j++){
      const t=j/rows,r=j===rows?tip:1-lean*t**1.6,ring=[]
      for(let i=0;i<n;i++){const a=i/n*Math.PI*2,w=r*(1+.2*chance(x+i,z+j,1)+.26*chance(x+i,z,2)),u=Math.sin(a)*long*w,v=Math.cos(a)*wide*w;ring.push([x+u*s+v*c+shift[0]*t,y0+(y1-y0)*t*(j&&j<rows?1+.08*chance(x+i,z+j,4):1),z-u*c+v*s+shift[1]*t])}
      out.push(ring)
    }
    k.sweep(out)
  }
  return {wall,line,breast,crag}
}
