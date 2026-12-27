// Statues for the castles in 3D. A figure is made of a few round bodies that melt into each other, given as distances to their surface
// in metres (below zero inside). carve() lays a skin of triangles around them once, statue() sets it into the castle as often as wanted.
const clamp=(v,a,b)=>v<a?a:v>b?b:v
/** A limb from a to b, as thick as ra at a and rb at b. */
export function limb([ax,ay,az],[bx,by,bz],ra,rb=ra){
  const x=bx-ax,y=by-ay,z=bz-az,l=x*x+y*y+z*z||1
  return (px,py,pz)=>{const u=px-ax,v=py-ay,w=pz-az,t=clamp((u*x+v*y+w*z)/l,0,1);return Math.hypot(u-x*t,v-y*t,w-z*t)-ra-(rb-ra)*t}
}
export const egg=([cx,cy,cz],[rx,ry,rz])=>{const m=Math.min(rx,ry,rz);return (x,y,z)=>{const a=(x-cx)/rx,b=(y-cy)/ry,c=(z-cz)/rz,k=Math.hypot(a,b,c),g=Math.hypot(a/rx,b/ry,c/rz);return g<1e-6?-m:k*(k-1)/g}}
/** A block with round edges, half as large as [hx, hy, hz], turned about the axis that looks at the viewer. */
export function slab([cx,cy,cz],[hx,hy,hz],round=.1,turn=0){
  const c=Math.cos(turn),s=Math.sin(turn)
  return (x,y,z)=>{const u=x-cx,v=y-cy,a=Math.abs(u*c+v*s)-hx+round,b=Math.abs(v*c-u*s)-hy+round,d=Math.abs(z-cz)-hz+round;return Math.hypot(Math.max(a,0),Math.max(b,0),Math.max(d,0))+Math.min(Math.max(a,b,d),0)-round}
}
/** Bodies that flow into each other over k metres. */
export const melt=(k,...all)=>(x,y,z)=>{let d=1e9;for(const f of all){const e=f(x,y,z),h=Math.max(k-Math.abs(d-e),0)/k;d=Math.min(d,e)-h*h*k/4}return d}
export const join=(...all)=>(x,y,z)=>{let d=1e9;for(const f of all)d=Math.min(d,f(x,y,z));return d}
export const without=(f,...cuts)=>(x,y,z)=>{let d=f(x,y,z);for(const g of cuts)d=Math.max(d,-g(x,y,z));return d}
/** Grooves, wide metres apart and deep: folds of cloth, hair. way(x, y, z) counts the metres across them. */
export const folds=(f,way,wide,deep)=>(x,y,z)=>{const d=f(x,y,z);return d>wide?d:d+deep*Math.sin(way(x,y,z)/wide*6.2832)}

/** The skin of a body inside the box from low to high, with faces about step metres wide: {at, normal, faces}. */
export function carve(body,low,high,step){
  const [nx,ny,nz]=low.map((v,i)=>Math.ceil((high[i]-v)/step)+1),grid=new Float32Array(nx*ny*nz),cell=new Int32Array(nx*ny*nz).fill(-1),at=[],normal=[],faces=[]
  for(let k=0,i=0;k<nz;k++)for(let j=0;j<ny;j++)for(let h=0;h<nx;h++)grid[i++]=body(low[0]+h*step,low[1]+j*step,low[2]+k*step)
  const X=1,Y=nx,Z=nx*ny,corners=[0,X,Y,X+Y,Z,X+Z,Y+Z,X+Y+Z],edges=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]]
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let h=0;h<nx-1;h++){
    const i=h+j*Y+k*Z;let n=0,p=[0,0,0]
    for(const [a,b] of edges){
      const s=grid[i+corners[a]],t=grid[i+corners[b]];if(s<0===t<0)continue
      const f=s/(s-t);for(let e=0;e<3;e++){const u=a>>e&1,v=b>>e&1;p[e]+=u+(v-u)*f}
      n++
    }
    if(!n)continue
    p=[h,j,k].map((v,e)=>low[e]+(v+p[e]/n)*step);cell[i]=at.length;at.push(p)
    const e=step*.4,[x,y,z]=p,g=[body(x+e,y,z)-body(x-e,y,z),body(x,y+e,z)-body(x,y-e,z),body(x,y,z+e)-body(x,y,z-e)],l=Math.hypot(...g)||1;normal.push(g.map(v=>v/l))
  }
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let h=1;h<nx-1;h++){
    const i=h+j*Y+k*Z,inside=grid[i]<0
    for(const [d,a,b] of [[X,Y,Z],[Y,Z,X],[Z,X,Y]])if(grid[i+d]<0!==inside){const q=[cell[i-a-b],cell[i-b],cell[i],cell[i-a]];if(!inside)q.reverse();if(q.every(v=>v>=0))faces.push(q)}
  }
  return {at,normal,faces}
}
/** Sets a carved figure into the castle: place(p) gives the point for one of its own, turn(n) the direction. mirror: left and right changed. */
export function statue(k,{at,normal,faces},place,turn,mirror=false){
  const flip=([x,y,z])=>[-x,y,z],p=at.map(q=>place(mirror?flip(q):q)),n=normal.map(q=>turn(mirror?flip(q):q)),uv=q=>[q[0]+q[2],q[1]]
  for(const f of faces){const [a,b,c,d]=mirror?[...f].reverse():f;for(const t of [[a,b,c],[a,c,d]])k.tri(...t.map(i=>p[i]),t.map(i=>uv(at[i])),t.map(i=>n[i]))}
}
