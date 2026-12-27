import * as T from 'three'

// Models that are given by a distance: near(x,y,z) tells how far a point lies outside the thing, less than nothing inside it.
// So bodies can melt into one another, be hollowed out, and be cut open like the models of an anatomy set.
const {hypot,max,min,abs}=Math
export const join=(a,b,k)=>{const h=max(0,k-abs(a-b));return min(a,b)-h*h/(4*k)}
export const ball=(x,y,z,[a,b,c],[r,s=r,t=r])=>{const u=(x-a)/r,v=(y-b)/s,w=(z-c)/t,n=Math.sqrt(u*u+v*v+w*w),p=u/r,q=v/s,o=w/t,m=Math.sqrt(p*p+q*q+o*o);return m<1e-9?-min(r,s,t):n*(n-1)/m}
/** A bent rod through points [x,y,z,radius], smooth. flat squeezes it in z. */
export function rod(points,{flat=1,steps=5}={}){
  const list=[],n=points.length,at=(i,t,c)=>{const p=points[max(0,i-1)][c],a=points[i][c],b=points[i+1][c],q=points[min(n-1,i+2)][c],v=.5*(2*a+(b-p)*t+(2*p-5*a+4*b-q)*t*t+(3*a-p-3*b+q)*t*t*t);return c===3?max(min(a,b)*.9,min(max(a,b)*1.06,v)):v}
  const many=n>2?steps:1
  for(let i=0;i<n-1;i++)for(let m=0;m<many;m++){const a=[0,1,2,3].map(c=>at(i,m/many,c)),b=[0,1,2,3].map(c=>at(i,(m+1)/many,c)),d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];list.push([...a,...d,b[3]-a[3],1/(d[0]**2+d[1]**2+d[2]**2||1e-9)])}
  // Far from its hull a rod counts as that hull, which is quick to ask.
  const flats=Float64Array.from(list.flat()),low=[1e9,1e9,1e9],high=[-1e9,-1e9,-1e9],wide=max(...points.map(p=>p[3]))*1.1
  for(const [a,b,c,,u,v,w] of list)for(const p of [[a,b,c],[a+u,b+v,c+w]])for(let i=0;i<3;i++){low[i]=min(low[i],p[i]-wide);high[i]=max(high[i],p[i]+wide)}
  const [ax,ay,az]=low,[bx,by,bz]=high,safe=wide*1.5
  return (x,y,z)=>{
    const ox=max(ax-x,x-bx,0),oy=max(ay-y,y-by,0),oz=max(az-z,z-bz,0),o=ox*ox+oy*oy+oz*oz
    if(o>safe*safe)return Math.sqrt(o)
    let best=1e9
    for(let i=0;i<flats.length;i+=9){
      const X=x-flats[i],Y=y-flats[i+1],Z=z-flats[i+2],u=flats[i+4],v=flats[i+5],w=flats[i+6],k=(X*u+Y*v+Z*w)*flats[i+8],t=k<0?0:k>1?1:k,a=X-u*t,b=Y-v*t,c=(Z-w*t)/flat,d=Math.sqrt(a*a+b*b+c*c)-flats[i+3]-flats[i+7]*t
      if(d<best)best=d
    }
    return best*min(1,flat)
  }
}
/**
 * The surface of near inside the box [low,high] as a mesh with colours. step is the size of a cell, paint(x,y,z,colour) tints a point.
 * slack: how much faster than the distance near may grow.
 */
export function carve(near,{box:[low,high],step,paint,slack=1.3}){
  const [nx,ny,nz]=high.map((h,c)=>Math.ceil((h-low[c])/step)+1),field=new Float32Array(nx*ny*nz),B=8,pos=[],index=[],at=new Int32Array(nx*ny*nz).fill(-1)
  // Blocks that the surface cannot reach are filled in one go, the others are halved.
  const block=(i,j,m,B)=>{
    if(i>=nx||j>=ny||m>=nz)return
    if(B===1)return void(field[(i*ny+j)*nz+m]=near(low[0]+i*step,low[1]+j*step,low[2]+m*step))
    const half=(B-1)/2,d=near(low[0]+(i+half)*step,low[1]+(j+half)*step,low[2]+(m+half)*step),h=B/2
    if(abs(d)>slack*step*(half+1)*1.733)for(let a=i;a<min(nx,i+B);a++)for(let b=j;b<min(ny,j+B);b++)field.fill(d,(a*ny+b)*nz+m,(a*ny+b)*nz+min(nz,m+B))
    else for(let q=0;q<8;q++)block(i+(q&1)*h,j+(q>>1&1)*h,m+(q>>2)*h,h)
  }
  for(let i=0;i<nx;i+=B)for(let j=0;j<ny;j+=B)for(let m=0;m<nz;m+=B)block(i,j,m,B)
  const slope=(x,y,z,e)=>{const p=near(x+e,y-e,z-e),q=near(x-e,y-e,z+e),s=near(x-e,y+e,z-e),t=near(x+e,y+e,z+e),a=p-q-s+t,b=-p-q+s+t,g=-p+q-s+t,l=Math.sqrt(a*a+b*b+g*g)||1;return [a/l,b/l,g/l,(p+q+s+t)*e/l]}
  const corner=[0,1,nz,nz+1,ny*nz,ny*nz+1,ny*nz+nz,ny*nz+nz+1],edges=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]],sharp=[],e=step*.02
  /** Finds where the surface truly crosses the edge of a cell. */
  const exact=hit=>{
    const [,,,a,b,o]=hit,axis=b-a===4?0:b-a===2?1:2;let u=field[o+corner[a]],v=field[o+corner[b]],p=hit[axis]-step*u/(u-v),q=p+step
    for(let i=0;i<9;i++){hit[axis]=(p+q)/2;const d=near(hit[0],hit[1],hit[2]);if(d<0===u<0)p=hit[axis];else q=hit[axis]}
  }
  for(let i=0;i<nx-1;i++)for(let j=0;j<ny-1;j++)for(let m=0;m<nz-1;m++){
    const o=(i*ny+j)*nz+m;let inside=0;for(let c=0;c<8;c++)if(field[o+corner[c]]<0)inside|=1<<c
    if(!inside||inside===255)continue
    const hits=[];let x=0,y=0,z=0
    for(const [a,b] of edges){if((inside>>a&1)===(inside>>b&1))continue;const u=field[o+corner[a]],v=field[o+corner[b]],t=u/(u-v),mix=bit=>(a&bit?1:0)*(1-t)+(b&bit?1:0)*t,p=[low[0]+(i+mix(4))*step,low[1]+(j+mix(2))*step,low[2]+(m+mix(1))*step];hits.push([...p,a,b,o]);x+=p[0];y+=p[1];z+=p[2]}
    const n=hits.length;x/=n;y/=n;z/=n
    // Where two faces meet, the point goes to their common edge.
    let edge=false
    const v=corner.map(c=>field[o+c]),pairs=[v[0]+v[7],v[1]+v[6],v[2]+v[5],v[3]+v[4]]
    if(max(...pairs)-min(...pairs)>step*.12){
      let A=.02,B=0,C=0,D=.02,E=0,F=.02,p=0,q=0,r=0;const first=[]
      for(const hit of hits){exact(hit);const [a,b,g]=hit,[u,v,w]=slope(a,b,g,e),k=u*(a-x)+v*(b-y)+w*(g-z);if(!first.length)first.push(u,v,w);else if(u*first[0]+v*first[1]+w*first[2]<.8)edge=true;A+=u*u;B+=u*v;C+=u*w;D+=v*v;E+=v*w;F+=w*w;p+=u*k;q+=v*k;r+=w*k}
      const a=D*F-E*E,b=C*E-B*F,c=B*E-C*D,l=1/(A*a+B*b+C*c),near1=v=>max(-step*.8,min(step*.8,v*l))
      x+=near1(a*p+b*q+c*r);y+=near1(b*p+(A*F-C*C)*q+(B*C-A*E)*r);z+=near1(c*p+(B*C-A*E)*q+(A*D-B*B)*r)
    }else{const [u,v,w,d]=slope(x,y,z,step*.3);x-=u*d;y-=v*d;z-=w*d}
    at[o]=pos.length/3;pos.push(x,y,z);sharp.push(edge)
  }
  const quad=(a,b,c,d,turn)=>turn?index.push(a,c,b,b,c,d):index.push(a,b,c,b,d,c)
  for(let i=1;i<nx-1;i++)for(let j=1;j<ny-1;j++)for(let m=1;m<nz-1;m++){
    const o=(i*ny+j)*nz+m,v=field[o]<0
    if(v!==field[o+ny*nz]<0)quad(at[o-nz-1],at[o-nz],at[o-1],at[o],v)
    if(v!==field[o+nz]<0)quad(at[o-ny*nz-1],at[o-1],at[o-ny*nz],at[o],v)
    if(v!==field[o+1]<0)quad(at[o-ny*nz-nz],at[o-ny*nz],at[o-nz],at[o],v)
  }
  // At an edge each face has its own light and colour, taken a little way into the face.
  const from=pos.slice()
  for(let k=0;k<index.length;k+=3){
    const own=[index[k],index[k+1],index[k+2]];if(!own.some(v=>sharp[v]))continue
    const middle=[0,1,2].map(c=>(from[own[0]*3+c]+from[own[1]*3+c]+from[own[2]*3+c])/3)
    own.forEach((v,q)=>{if(!sharp[v])return;index[k+q]=pos.length/3;for(let c=0;c<3;c++){const p=pos[v*3+c];pos.push(p);from.push(p+.5*(middle[c]-p))}})
  }
  const normal=new Float32Array(pos.length),tint=new Float32Array(pos.length),c=new T.Color
  for(let k=0;k<pos.length;k+=3){const x=from[k],y=from[k+1],z=from[k+2];normal.set(slope(x,y,z,step*(sharp[k/3]===false?.35:.05)).slice(0,3),k);c.set('#fff');paint?.(x,y,z,c);tint.set([c.r,c.g,c.b],k)}
  const out=new T.BufferGeometry;out.setAttribute('position',new T.Float32BufferAttribute(pos,3));out.setAttribute('normal',new T.BufferAttribute(normal,3));out.setAttribute('color',new T.BufferAttribute(tint,3));out.setIndex(index)
  return out
}
