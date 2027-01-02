// Works out the light in the rooms of kit.js: for each corner what the lamps of its room send there, with shadows, and how open the place is. The rooms
// are cut into small cubes for that, and a ray is stopped by any cube that holds a surface.
const {max,min,floor,ceil,sqrt,round,imul}=Math,long3=(x,y,z)=>sqrt(x*x+y*y+z*z)

/** What gives light itself takes none. */
const shines=m=>m.surface==='glow'||m.surface==='ray'||m.surface==='flame'
/** Directions spread evenly over the half sphere around z. */
const spread=n=>Array.from({length:n},(_,i)=>{const z=sqrt(1-(i+.5)/n),r=sqrt(1-z*z),a=i*2.399963;return [r*Math.cos(a),r*Math.sin(a),z]})

/** Evens out the light: a corner that lies inside another thing takes that of its neighbours, and the soft light loses its grain. */
function even({index,lit,soft,lost}){
  const n=lost.length,sum=new Float32Array(n*6),many=new Float32Array(n)
  for(let pass=0;pass<5;pass++){
    sum.fill(0);many.fill(0);let open=0
    // Each side of a triangle, there and back
    for(let t=0;t<index.length;t+=3)for(let e=0;e<6;e++){
      const a=index[t+(e>>1)],b=index[t+((e>>1)+1)%3],p=e&1?b:a,q=e&1?a:b;if(lost[q])continue
      const i=p*6,j=q*3;many[p]++
      sum[i]+=soft[j];sum[i+3]+=lit[j];sum[i+1]+=soft[j+1];sum[i+4]+=lit[j+1];sum[i+2]+=soft[j+2];sum[i+5]+=lit[j+2]
    }
    for(let i=0;i<n;i++){const k=many[i];if(!k){open+=lost[i];continue}if(lost[i]){for(let c=0;c<3;c++){soft[i*3+c]=sum[i*6+c]/k*.8;lit[i*3+c]=sum[i*6+3+c]/k*.8}many[i]=-1}else if(!pass)for(let c=0;c<3;c++)soft[i*3+c]=soft[i*3+c]*.5+sum[i*6+c]/k*.5}
    for(let i=0;i<n;i++)if(many[i]<0)lost[i]=0
    if(pass&&!open)break
  }
}

/** For each corner the first one that lies at the same place and faces the same way. Only that one has to be worked out. */
function twins({position:p,normal:w}){
  const n=p.length/3,first=new Int32Array(n),key=new Int32Array(n*6),size=2<<(32-Math.clz32(n)),table=new Int32Array(size).fill(-1)
  for(let i=0;i<n;i++){
    const k=i*6,a=i*3;let h=0
    for(let c=0;c<3;c++){key[k+c]=floor(p[a+c]*40);key[k+3+c]=round(w[a+c]*4)}
    for(let c=0;c<6;c++)h=imul(h^key[k+c],0x9e3779b1)^h>>>15
    for(let slot=(h^h>>>13)&size-1;;slot=slot+1&size-1){
      const j=table[slot];if(j<0){table[slot]=first[i]=i;break}
      const q=j*6;if(key[q]===key[k]&&key[q+1]===key[k+1]&&key[q+2]===key[k+2]&&key[q+3]===key[k+3]&&key[q+4]===key[k+4]&&key[q+5]===key[k+5]){first[i]=j;break}
    }
  }
  return first
}
/** For each block of 4 x 4 x 4 cubes, how many steps of a ray can be left out from there because nothing stands near. */
function emptiness(grid,n,bn){
  const [nx,ny,nz]=n,[bx,by,bz]=bn,free=new Uint8Array(bx*by*bz).fill(255);let edge=[]
  for(let k=0,e=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++,e++)if(grid[e]){const b=(i>>2)+bx*((j>>2)+by*(k>>2));if(free[b]){free[b]=0;edge.push(b)}}
  for(let far=1;far<7&&edge.length;far++){
    const next=[]
    for(const b of edge){
      const i=b%bx,j=floor(b/bx)%by,k=floor(b/bx/by)
      for(let z=max(0,k-1);z<=min(bz-1,k+1);z++)for(let y=max(0,j-1);y<=min(by-1,j+1);y++)for(let x=max(0,i-1);x<=min(bx-1,i+1);x++){const q=x+bx*(y+by*z);if(free[q]===255){free[q]=far;next.push(q)}}
    }
    edge=next
  }
  // A block whose neighbours are empty has 4 free cubes on all sides, and so on. A step is .9 of a cube.
  for(let b=0;b<free.length;b++)free[b]=max(1,floor((min(7,free[b])-1)*4/.9))
  return free
}

export function light({zones,meshes},{cube=.1,rays=14,far=1.5,only}={}){
  for(const zone of zones){
    if(only&&!only.has(zone.id))continue
    const list=meshes.filter(m=>m.zone===zone.id);if(!list.length||zone.bare)continue
    // What stands in the way: also things of other rooms that reach in.
    const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9]
    for(const {position:p} of list)for(let i=0;i<p.length;i+=3)for(let c=0;c<3;c++){lo[c]=min(lo[c],p[i+c]);hi[c]=max(hi[c],p[i+c])}
    const size=max(zone.cube||cube,Math.cbrt((hi[0]-lo[0]+1)*(hi[1]-lo[1]+1)*(hi[2]-lo[2]+1)/6e6)),n=[0,1,2].map(c=>ceil((hi[c]-lo[c])/size)+3),[nx0,ny0,nz0]=n,grid=new Uint8Array(nx0*ny0*nz0)
    const o=lo.map(v=>v-size),[ox,oy,oz]=o,cell=(x,y,z)=>{const i=floor((x-ox)/size),j=floor((y-oy)/size),k=floor((z-oz)/size);return i<0||j<0||k<0||i>=nx0||j>=ny0||k>=nz0?-1:i+nx0*(j+ny0*k)}
    for(const m of meshes){
      if(['glass','clear'].includes(m.surface)||shines(m))continue
      const {position:p,index}=m;if(m.zone!==zone.id&&!(zone.near||[]).includes(m.zone))continue
      for(let t=0;t<index.length;t+=3){
        const a=index[t]*3,b=index[t+1]*3,c=index[t+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2]
        const s=size*.8,nu=ceil(long3(ux,uy,uz)/s),nv=ceil(long3(vx,vy,vz)/s),q=max(1,nu,nv)
        for(let i=0;i<=q;i++)for(let j=0;j<=q-i;j++){const e=cell(p[a]+ux*i/q+vx*j/q,p[a+1]+uy*i/q+vy*j/q,p[a+2]+uz*i/q+vz*j/q);if(e>=0)grid[e]=1}
      }
    }
    const dirs=spread(rays),lamps=zone.lamps,[ar,ag,ab]=zone.ambient,sky=zone.sky,{sun}=zone
    let end=0
    /** A place inside a wall, where rays would leave the room on the wrong side. */
    const buried=(x,y,z)=>{const e=cell(x,y,z);return e>=0&&grid[e]}
    /** How far a ray gets: 0 if nothing stops it, -1 if it leaves for the sky. end is the cube it met. */
    const wide=4,bn=n.map(v=>ceil(v/wide)),[bx0,by0]=bn,free=emptiness(grid,n,bn)
    const k=size*.9,beyond=sky?-1:0
    const cast=(x,y,z,dx,dy,dz,long)=>{
      const fx=(x-ox)/size,fy=(y-oy)/size,fz=(z-oz)/size,gx=dx*.9,gy=dy*.9,gz=dz*.9
      const px=fx+gx*.5,py=fy+gy*.5,pz=fz+gz*.5;if(!(px>=0&&py>=0&&pz>=0&&px<nx0&&py<ny0&&pz<nz0))return beyond
      // The step at which the ray leaves the cubes; the outermost ones are always empty.
      const out=min(gx>0?(nx0-fx)/gx:gx<0?-fx/gx:1e9,gy>0?(ny0-fy)/gy:gy<0?-fy/gy:1e9,gz>0?(nz0-fz)/gz:gz<0?-fz/gz:1e9)-1e-6,last=min(out,long/k)
      for(let at=.5;at<last;){
        const i=fx+gx*at|0,j=fy+gy*at|0,l=fz+gz*at|0,e=i+nx0*(j+ny0*l);if(grid[e]){end=e;return at*k}
        at+=free[(i>>2)+bx0*((j>>2)+by0*(l>>2))]
      }
      return out<long/k?beyond:0
    }
    // How much light a ray lets through that ends near.
    const near=Float64Array.from({length:ceil(far/k)+1},(_,i)=>.12+.88*min(1,(i+.5)*k/far)**1.2)
    // What falls in straight from lamps and sun. Larger cubes keep the mean of it, for the light that walls throw back.
    const sum=new Float32Array(bn[0]*bn[1]*bn[2]*4),big=(i,j,k)=>(floor(i/wide)+bn[0]*(floor(j/wide)+bn[1]*floor(k/wide)))*4
    const each=work=>{for(const m of list){
      const {normal:w,first,from}=m;if(shines(m))continue
      for(let i=0;i<w.length;i+=3)work(m,m.lit,i,first[i/3]*3,from[i],from[i+1],from[i+2],w[i],w[i+1],w[i+2])
    }}
    for(const m of list){
      const {position:p,normal:w}=m,{length}=p
      m.lit=new Float32Array(length);m.soft=new Float32Array(length);m.lost=new Uint8Array(length/3);if(shines(m))continue
      m.first=twins(m);m.from=new Float64Array(length)
      for(let i=0;i<length;i+=3){
        const old=m.first[i/3]*3;if(old!==i){m.lost[i/3]=m.lost[old/3];continue}
        // The rays start a little above the surface, out of its own cubes and of those of things that touch it.
        let lift=size*1.75,x=p[i]+w[i]*lift,y=p[i+1]+w[i+1]*lift,z=p[i+2]+w[i+2]*lift
        if(buried(x,y,z)){m.lost[i/3]=1;for(const q of [1.2,2.5,3.3]){const a=p[i]+w[i]*size*q,b=p[i+1]+w[i+1]*size*q,c=p[i+2]+w[i+2]*size*q;if(!buried(a,b,c)){x=a;y=b;z=c;m.lost[i/3]=0;break}}}
        m.from[i]=x;m.from[i+1]=y;m.from[i+2]=z
      }
    }
    each((m,out,i,old,x,y,z,nx,ny,nz)=>{
      const p=m.position
      if(old!==i){out[i]=out[old];out[i+1]=out[old+1];out[i+2]=out[old+2];return}
      let r=0,g=0,b=0
      for(const l of lamps){
        const dx=l.at[0]-p[i],dy=l.at[1]-p[i+1],dz=l.at[2]-p[i+2],d=long3(dx,dy,dz);if(d>l.reach)continue
        const face=(nx*dx+ny*dy+nz*dz)/(d||1);if(face<-.15)continue
        const ex=l.at[0]-x,ey=l.at[1]-y,ez=l.at[2]-z,e=long3(ex,ey,ez)||1
        if(cast(x,y,z,ex/e,ey/e,ez/e,e-max(l.size,size)*1.9)>0)continue
        const edge=1-(d/l.reach)**2,dim=l.down?max(0,(dy/d)*.5+.5)**l.down:1,f=max(0,(face+.15)/1.15)*edge*edge*dim/(d*d+l.size*l.size+.05)
        r+=l.power[0]*f;g+=l.power[1]*f;b+=l.power[2]*f
      }
      if(sun){const [sx,sy,sz]=sun.to,face=nx*sx+ny*sy+nz*sz;if(face>0&&!buried(x,y,z)&&cast(x,y,z,sx,sy,sz,60)<=0){r+=sun.power[0]*face;g+=sun.power[1]*face;b+=sun.power[2]*face}}
      out[i]=r;out[i+1]=g;out[i+2]=b
      const c=big(max(0,min(n[0]-1,floor((p[i]-o[0])/size))),max(0,min(n[1]-1,floor((p[i+1]-o[1])/size))),max(0,min(n[2]-1,floor((p[i+2]-o[2])/size)))),t=m.tint
      sum[c]+=min(3,r)*t[i];sum[c+1]+=min(3,g)*t[i+1];sum[c+2]+=min(3,b)*t[i+2];sum[c+3]++
    })
    // What comes back from the surfaces around, and from the sky.
    const back=zone.bounce??.5
    each((m,out,i,old,x,y,z,nx,ny,nz)=>{
      const s=m.soft;if(old!==i){s[i]=s[old];s[i+1]=s[old+1];s[i+2]=s[old+2];return}
      let tx=ny,ty=-nx,tz=0;if(Math.abs(nz)>.9){tx=0;ty=nz;tz=-ny}const tl=long3(tx,ty,tz)||1;tx/=tl;ty/=tl;tz/=tl
      const bx=ny*tz-nz*ty,by=nz*tx-nx*tz,bz=nx*ty-ny*tx,shut=sky&&buried(x,y,z);let r=0,g=0,b=0
      for(const [u,v,c] of dirs){
        const dx=tx*u+bx*v+nx*c,dy=ty*u+by*v+ny*c,dz=tz*u+bz*v+nz*c,hit=cast(x,y,z,dx,dy,dz,sky?60:7)
        if(hit===-1){if(dy>-.05&&!shut){r+=sky[0];g+=sky[1];b+=sky[2]}r+=ar;g+=ag;b+=ab;continue}
        const open=hit&&hit<far?near[hit/k|0]:1;r+=ar*open;g+=ag*open;b+=ab*open
        if(hit){const q=end,i0=q%n[0],j0=floor(q/n[0])%n[1],k0=floor(q/n[0]/n[1]),e=big(i0,j0,k0),w=sum[e+3];if(w){r+=sum[e]/w*back;g+=sum[e+1]/w*back;b+=sum[e+2]/w*back}}
      }
      s[i]=r/rays;s[i+1]=g/rays;s[i+2]=b/rays
    })
    for(const m of list){
      if(!shines(m))even(m)
      for(let i=0;i<m.lit.length;i++)m.lit[i]+=m.soft[i];delete m.soft;delete m.lost;delete m.first;delete m.from
    }
  }
}
