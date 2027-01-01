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

/** Cloth: rounded ridges of uneven height with narrow valleys, about wide apart. way as in folds; slow(x, y, z) changes their height. */
export const drape=(f,way,wide,deep,slow=(x,y)=>y)=>(x,y,z)=>{const d=f(x,y,z);if(d>wide||d<-wide*1.5)return d;const t=way(x,y,z)/wide,r=Math.abs(t-Math.floor(t)-.5)*2;return d+deep*((r*r*(3-2*r))**1.5*1.7-.6)*(.68+.32*Math.sin(t*2.3+slow(x,y,z)*1.1))}

/** The skin of a body inside the box from low to high, with faces about step metres wide: {at, normal, faces}. ease, such as .97: where the
 *  skin is nearly flat, its points join in blocks of 2, 4 and 8 steps, as long as their directions agree that well. It may be a function of the place. */
export function carve(body,low,high,step,ease=0){
  const [nx,ny,nz]=low.map((v,i)=>Math.ceil((high[i]-v)/step)+1),grid=new Float32Array(nx*ny*nz),cell=new Int32Array(nx*ny*nz).fill(-1),at=[],normal=[],faces=[]
  // Four steps on a side: blocks far from the skin are only asked in their middle.
  const B=ease?4:1,away=ease?step*6.5:-1
  for(let k=0;k<nz;k+=B)for(let j=0;j<ny;j+=B)for(let h=0;h<nx;h+=B){
    const d=ease?body(low[0]+(h+1.5)*step,low[1]+(j+1.5)*step,low[2]+(k+1.5)*step):0,whole=ease&&Math.abs(d)>away
    for(let c=k;c<Math.min(nz,k+B);c++)for(let b=j;b<Math.min(ny,j+B);b++)for(let a=h;a<Math.min(nx,h+B);a++)grid[a+b*nx+c*nx*ny]=whole?d:body(low[0]+a*step,low[1]+b*step,low[2]+c*step)
  }
  const own=[],slope=([x,y,z])=>{if(ease){const e=step*.8,a=body(x+e,y-e,z-e),b=body(x-e,y-e,z+e),c=body(x-e,y+e,z-e),d=body(x+e,y+e,z+e),g=[a-b-c+d,c+d-a-b,b+d-a-c],l=Math.hypot(...g)||1;return g.map(v=>v/l)}const e=step*.4,g=[body(x+e,y,z)-body(x-e,y,z),body(x,y+e,z)-body(x,y-e,z),body(x,y,z+e)-body(x,y,z-e)],l=Math.hypot(...g)||1;return g.map(v=>v/l)}
  const X=1,Y=nx,Z=nx*ny,corners=[0,X,Y,X+Y,Z,X+Z,Y+Z,X+Y+Z],edges=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]]
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let h=0;h<nx-1;h++){
    const i=h+j*Y+k*Z;let n=0,p=[0,0,0]
    for(const [a,b] of edges){
      const s=grid[i+corners[a]],t=grid[i+corners[b]];if(s<0===t<0)continue
      const f=s/(s-t);for(let e=0;e<3;e++){const u=a>>e&1,v=b>>e&1;p[e]+=u+(v-u)*f}
      n++
    }
    if(!n)continue
    p=[h,j,k].map((v,e)=>low[e]+(v+p[e]/n)*step);cell[i]=at.length;at.push(p);own.push([h,j,k]);normal.push(slope(p))
  }
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let h=1;h<nx-1;h++){
    const i=h+j*Y+k*Z,inside=grid[i]<0
    for(const [d,a,b] of [[X,Y,Z],[Y,Z,X],[Z,X,Y]])if(grid[i+d]<0!==inside){const q=[cell[i-a-b],cell[i-b],cell[i],cell[i-a]];if(!inside)q.reverse();if(q.every(v=>v>=0))faces.push(q)}
  }
  return ease?eased({at,normal,faces},own,body,slope,step,ease):{at,normal,faces}
}
function eased({at,normal,faces},own,body,slope,step,ease){
  // to: the point that stands for each one. A block joins only if all blocks within it did.
  const to=at.map((_,i)=>i);let live=at.map((_,i)=>[own[i],[i]]),p=at,n=normal
  for(let size=2;size<=8;size*=2){
    const blocks=new Map()
    for(const one of live){const [a,b,c]=one[0].map(v=>Math.floor(v/size)),key=a+b*4096+c*16777216;if(blocks.has(key))blocks.get(key).push(one);else blocks.set(key,[one])}
    const next=[]
    for(const all of blocks.values()){
      if(all.length<2||size>2&&all.some(o=>!o[2])){for(const o of all)if(all.length<2)next.push([o[0],o[1],true]);continue}
      const ids=all.map(o=>o[1][0]),m=[0,1,2].map(e=>ids.reduce((s,i)=>s+n[i][e],0)),l=Math.hypot(...m)||1
      const mean=[0,1,2].map(e=>ids.reduce((s,i)=>s+p[i][e],0)/ids.length),least=typeof ease==='function'?ease(...mean):ease;let q=mean
      if(ids.some(i=>(n[i][0]*m[0]+n[i][1]*m[1]+n[i][2]*m[2])/l<least))continue
      for(let t=0;t<2;t++){const d=body(...q),g=slope(q);q=q.map((v,e)=>v-g[e]*d)}
      if(Math.hypot(...q.map((v,e)=>v-mean[e]))>size*step*.4)continue
      const kept=ids[0];p[kept]=q;n[kept]=slope(q);const whole=all.flatMap(o=>o[1]);whole.splice(whole.indexOf(kept),1);whole.unshift(kept);for(const i of whole)to[i]=kept
      next.push([all[0][0],whole,true])
    }
    live=next
  }
  const fresh=new Map(),A=[],N=[],id=i=>{const r=to[i];if(!fresh.has(r)){fresh.set(r,A.length);A.push(p[r]);N.push(n[r])}return fresh.get(r)}
  const left=[];for(const f of faces){const q=f.map(id).filter((v,i,all)=>v!==all[(i+3)%4]);if(new Set(q).size>2)left.push(q)}
  return {at:A,normal:N,faces:left}
}
/** Sets a carved figure into the castle: place(p) gives the point for one of its own, turn(n) the direction. mirror: left and right changed. plates: size of a giant, whose surface is counted in metres. */
export function statue(k,{at,normal,faces},place,turn,mirror=false,plates=0){
  const flip=([x,y,z])=>[-x,y,z],p=at.map(q=>place(mirror?flip(q):q)),n=normal.map(q=>turn(mirror?flip(q):q)),uv=q=>[q[0]+q[2],q[1]],flat=(q,n)=>[q[Math.abs(n[0])>Math.abs(n[2])?2:0]*plates,q[1]*plates]
  for(const f of faces){const [a,b,c,d]=mirror?[...f].reverse():f;for(const t of d===undefined?[[a,b,c]]:[[a,b,c],[a,c,d]])k.tri(...t.map(i=>p[i]),t.map(i=>plates?flat(at[i],normal[t[0]]):uv(at[i])),t.map(i=>n[i]))}
}
