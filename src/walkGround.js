// Where one can stand and walk on a model made of triangles, on several decks above each other, and how much of the sky each place sees.
// Everything that can be seen is also in the way, so nobody walks through a wall or a gun. Metres: x ahead, y up, z to starboard.
/** Measures of who walks: height, the highest step, half the breadth of the shoulders. */
const figure={tall:1.74,step:.42,body:.27}

/**
 * Cuts the model into upright columns and keeps the filled stretches of each.
 * parts: [{position,index,mount}] with mount as in src/steelShip.js, so that guns stand where they point at rest. lines: ends of ropes and rails, which stop a man too.
 */
export function columns({parts,lines,box:[x0,x1,z0,z1],low,high,cell=.2}){
  const nx=Math.ceil((x1-x0)/cell),nz=Math.ceil((z1-z0)/cell),many=nx*nz
  let size=1<<20,count=0,next=new Int32Array(size),from=new Float32Array(size),to=new Float32Array(size),solid=new Uint8Array(size)
  const first=new Int32Array(many).fill(-1)
  function put(i,a,b,hard){
    if(b<low||a>high)return
    // Many triangles of one wall fill the same stretch.
    for(let k=first[i],n=0;k>=0&&n<3;k=next[k],n++)if(a>=from[k]-.01&&b<=to[k]+.01&&solid[k]>=hard)return
    if(count===size){size*=2;const grow=(A,old)=>{const q=new A(size);q.set(old);return q};next=grow(Int32Array,next);from=grow(Float32Array,from);to=grow(Float32Array,to);solid=grow(Uint8Array,solid)}
    next[count]=first[i];from[count]=a;to[count]=b;solid[count]=hard;first[i]=count++
  }
  // One triangle, cut along the columns: [x,y,z] of up to seven corners
  const buffers=[new Float64Array(30),new Float64Array(30),new Float64Array(30)]
  function clip(p,n,q,axis,at,side){
    let m=0
    for(let i=0;i<n;i++){
      const a=i*3,b=(i+1)%n*3,u=(p[a+axis]-at)*side,v=(p[b+axis]-at)*side
      if(u>=0){q[m*3]=p[a];q[m*3+1]=p[a+1];q[m*3+2]=p[a+2];m++}
      if(u>=0!==v>=0){const k=u/(u-v);for(let j=0;j<3;j++)q[m*3+j]=p[a+j]+(p[b+j]-p[a+j])*k;m++}
    }
    return m
  }
  const row=new Float64Array(30),t=new Float64Array(30),[q1,q2,q3]=buffers
  for(const {position,index,mount} of parts){
    for(let i=0;i<index.length;i+=3){
      let ax=1e9,bx=-1e9,az=1e9,bz=-1e9,ay=1e9,by=-1e9
      for(let k=0;k<3;k++){
        const v=index[i+k];let x=position[v*3],z=position[v*3+2];const y=position[v*3+1]
        if(mount&&mount[v*4+2]<8){const a=mount[v*4+2],c=Math.cos(a),s=Math.sin(a),u=x-mount[v*4],w=z-mount[v*4+1];x=c*u-s*w+mount[v*4];z=s*u+c*w+mount[v*4+1]}
        t[k*3]=x;t[k*3+1]=y;t[k*3+2]=z
        if(x<ax)ax=x;if(x>bx)bx=x;if(z<az)az=z;if(z>bz)bz=z;if(y<ay)ay=y;if(y>by)by=y
      }
      if(by<low||ay>high)continue
      const i0=Math.max(0,Math.floor((ax-x0)/cell)),i1=Math.min(nx-1,Math.floor((bx-x0)/cell)),j0=Math.max(0,Math.floor((az-z0)/cell)),j1=Math.min(nz-1,Math.floor((bz-z0)/cell))
      if(i0>i1||j0>j1)continue
      if(i0===i1&&j0===j1){put(i0*nz+j0,ay,by,1);continue}
      for(let u=i0;u<=i1;u++){
        const n1=clip(t,3,q1,0,x0+u*cell,1),n=clip(q1,n1,row,0,x0+(u+1)*cell,-1);if(n<1)continue
        for(let w=j0;w<=j1;w++){
          const m1=clip(row,n,q2,2,z0+w*cell,1),m=m1&&clip(q2,m1,q3,2,z0+(w+1)*cell,-1);if(!m)continue
          let a=1e9,b=-1e9;for(let k=0;k<m;k++){const y=q3[k*3+1];if(y<a)a=y;if(y>b)b=y}
          put(u*nz+w,a,b,1)
        }
      }
    }
  }
  for(let i=0;i<(lines?.length||0);i+=6){
    const [a,b,c,d,e,f]=lines.subarray(i,i+6),n=Math.max(1,Math.ceil(Math.hypot(d-a,f-c)/(cell*.5)));if(Math.min(b,e)>high)continue
    for(let k=0;k<=n;k++){const u=Math.floor((a+(d-a)*k/n-x0)/cell),w=Math.floor((c+(f-c)*k/n-z0)/cell),y=b+(e-b)*k/n;if(u>=0&&w>=0&&u<nx&&w<nz)put(u*nz+w,y-.02,y+.02,0)}
  }
  return {x0,z0,nx,nz,cell,low,high,first,next,from,to,solid}
}

/** Floors with room for a man above them: start[i] to start[i+1] are those of column i, from below; ok where there is also room for his shoulders. */
export function floors({x0,z0,nx,nz,cell,first,next,from,to},{tall:TALL,step:STEP,body:BODY}=figure){
  const many=nx*nz,start=new Uint32Array(many+1),level=[],head=[],list=[]
  for(let i=0;i<many;i++){
    start[i]=level.length;list.length=0
    for(let k=first[i];k>=0;k=next[k])list.push(k)
    if(!list.length)continue
    list.sort((a,b)=>from[a]-from[b])
    let top=to[list[0]]
    for(let j=1;j<=list.length;j++){
      const k=list[j],base=j<list.length?from[k]:top+50
      if(base-top>=TALL){level.push(top);head.push(Math.min(50,base-top))}
      if(j<list.length&&to[k]>top)top=to[k]
    }
  }
  start[many]=level.length
  const ground={x0,z0,nx,nz,cell,step:STEP,start,level:Float32Array.from(level),head:Float32Array.from(head),ok:new Uint8Array(level.length)},heads=head
  const near=[];for(let u=-2;u<=2;u++)for(let w=-2;w<=2;w++)if((u||w)&&Math.hypot(u,w)*cell<=BODY+.02)near.push([u,w])
  for(let u=0;u<nx;u++)for(let w=0;w<nz;w++){
    const i=u*nz+w
    for(let s=start[i];s<start[i+1];s++){
      const y=ground.level[s];let fine=1
      for(const [a,b] of near){
        const p=u+a,q=w+b;if(p<0||q<0||p>=nx||q>=nz){fine=0;break}
        let met=0;const j=p*nz+q
        for(let r=start[j];r<start[j+1];r++){const g=ground.level[r];if(Math.abs(g-y)<=STEP&&Math.min(g+heads[r],y+heads[s])-Math.max(g,y)>=TALL-.15){met=1;break}}
        if(!met){fine=0;break}
      }
      ground.ok[s]=fine
    }
  }
  return ground
}

/** Questions to the ground that floors() made. links: stairs, ladders and doors between decks, [{path:[[x,y,z],...]}]. */
export function walkable(g,links=[]){
  const {x0,z0,nx,nz,cell,start,level,ok,step:STEP}=g
  const column=(x,z)=>{const u=Math.floor((x-x0)/cell),w=Math.floor((z-z0)/cell);return u<0||w<0||u>=nx||w>=nz?-1:u*nz+w}
  const at=(i,y,step=STEP)=>{let best=-1,far=step;if(i>=0)for(let s=start[i];s<start[i+1];s++){const d=Math.abs(level[s]-y);if(ok[s]&&d<=far){far=d;best=s}}return best}
  /** Height of the floor near a height, or null where nobody can stand. */
  const height=(x,z,y,step)=>{const s=at(column(x,z),y,step);return s<0?null:level[s]}
  /** The nearest place to stand on. */
  function nearest(x,y,z,reach=3,step=1.2){
    let best=null,far=reach
    for(let a=-Math.ceil(reach/cell);a<=reach/cell;a++)for(let b=-Math.ceil(reach/cell);b<=reach/cell;b++){
      const u=x+a*cell,w=z+b*cell,d=Math.hypot(a,b)*cell;if(d>=far)continue
      const h=height(u,w,y,step);if(h!==null){far=d;best=[u,h,w]}
    }
    return best
  }
  /** Free height above the floor where one stands. */
  const room=(x,z,y)=>{const s=at(column(x,z),y);return s<0?0:g.head[s]}
  let columnOf
  const spot=s=>{
    if(!columnOf){columnOf=new Uint32Array(level.length);for(let i=0;i<nx*nz;i++)for(let k=start[i];k<start[i+1];k++)columnOf[k]=i}
    const i=columnOf[s];return [x0+(Math.floor(i/nz)+.5)*cell,level[s],z0+(i%nz+.5)*cell]
  }
  /**
   * Where the eye meets a floor to stand on: from a place along a direction of length 1. Returns [x,y,z,far], or null where a wall, the air or the sea comes first.
   * Lets one tap on the deck to walk there.
   */
  function meet(from,way,reach=90){
    let was=from[1],before=-1
    for(let far=.3;far<reach;far+=.12){
      const x=from[0]+way[0]*far,y=from[1]+way[1]*far,z=from[2]+way[2]*far,i=column(x,z)
      if(i>=0&&start[i]<start[i+1]){
        let open=false
        for(let s=start[i];s<start[i+1];s++){if(ok[s]&&y<=level[s]&&was>=level[s]-.3&&was-y<1)return [x,level[s],z,far];if(y>=level[s]-.02&&y<=level[s]+g.head[s])open=true}
        // One step into a rail or a post is no wall.
        if(!open){if(before>=0&&far-before>.5)return null;if(before<0)before=far}else before=-1
      }
      was=y
    }
    return null
  }
  const gates=links.flatMap(({path},i)=>[[path[0],path.at(-1)],[path.at(-1),path[0]]].map(([p,q])=>{const a=nearest(...p,1.2,.8),b=nearest(...q,1.2,.8);return a&&b?{from:at(column(a[0],a[2]),a[1]),to:at(column(b[0],b[2]),b[1]),link:i,up:q[1]>p[1],long:Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])}:null})).filter(Boolean)
  const gateAt=new Map();for(const q of gates)gateAt.set(q.from,[...gateAt.get(q.from)||[],q])
  /** Can one walk straight from a to b? Returns the height at b, or null. */
  function straight(a,b){
    const n=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/(cell*.45));let y=a[1]
    for(let i=1;i<=n;i++){const h=height(a[0]+(b[0]-a[0])*i/n,a[2]+(b[2]-a[2])*i/n,y);if(h===null)return null;y=h}
    return Math.abs(y-b[1])<.6?y:null
  }
  /** The way from a to b: [{to:[x,y,z],link}], or null. */
  function way(a,b){
    const p=nearest(...a),q=nearest(...b,4);if(!p||!q)return null
    const s0=at(column(p[0],p[2]),p[1]),s1=at(column(q[0],q[2]),q[1]),goal=spot(s1)
    const cost=new Float32Array(level.length).fill(Infinity),back=new Int32Array(level.length).fill(-1),by=new Int16Array(level.length).fill(-1)
    // A heap of [hoped length, floor]
    const heap=[],push=(f,s)=>{let i=heap.push([f,s])-1;while(i){const j=(i-1)>>1;if(heap[j][0]<=heap[i][0])break;[heap[i],heap[j]]=[heap[j],heap[i]];i=j}}
    const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){let j=i*2+1;if(j>=heap.length)break;if(j+1<heap.length&&heap[j+1][0]<heap[j][0])j++;if(heap[i][0]<=heap[j][0])break;[heap[i],heap[j]]=[heap[j],heap[i]];i=j}}return top}
    const hope=s=>{const c=spot(s);return Math.hypot(c[0]-goal[0],c[2]-goal[2],(c[1]-goal[1]))}
    cost[s0]=0;push(hope(s0),s0)
    while(heap.length){
      const [f,s]=pop();if(s===s1)break;if(f>cost[s]+hope(s)+.001)continue
      const i=columnOf[s],u=Math.floor(i/nz),w=i%nz,y=level[s]
      for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
        if(!a&&!b)continue;const e=u+a,h=w+b;if(e<0||h<0||e>=nx||h>=nz)continue
        const j=at(e*nz+h,y);if(j<0)continue
        const c=cost[s]+Math.hypot(a,b)*cell;if(c<cost[j]-1e-4){cost[j]=c;back[j]=s;by[j]=-1;push(c+hope(j),j)}
      }
      for(const g of gateAt.get(s)||[]){const c=cost[s]+g.long*1.5;if(c<cost[g.to]-1e-4){cost[g.to]=c;back[g.to]=s;by[g.to]=g.link;push(c+hope(g.to),g.to)}}
    }
    if(back[s1]<0&&s0!==s1)return null
    const raw=[];for(let s=s1;s>=0;s=back[s])raw.push({to:spot(s),link:by[s]>=0?by[s]:undefined})
    raw.reverse()
    // Corners only where something is in the way
    const out=[raw[0]];let i=0
    while(i<raw.length-1){
      let j=i+1
      if(raw[j].link===undefined){let far=j;for(let k=Math.min(raw.length-1,i+90);k>j;k--){let clean=true;for(let m=i+1;m<=k;m++)if(raw[m].link!==undefined){clean=false;break}if(clean&&straight(raw[i].to,raw[k].to)!==null){far=k;break}}j=far}
      out.push(raw[j]);i=j
    }
    return out
  }
  return {height,room,nearest,way,straight,meet,links,gates:gates.map(q=>({...q,at:spot(q.from),end:spot(q.to)}))}
}

/**
 * How much of the sky each place of the room around the model sees, towards the bow, the stern, starboard and port: four bytes for each cell of unit metres.
 * The light is led through the room slice by slice, once for each of 17 directions.
 */
export function openSky({x0,z0,nx,nz,cell,low,first,next,from,to,solid},unit=.5,top=36){
  const sx=Math.ceil(nx*cell/unit),sz=Math.ceil(nz*cell/unit),sy=Math.ceil((top-low)/unit),many=sx*sy*sz,full=new Float32Array(many),share=Math.min(1,(cell/unit)**2*2.4)
  const id=(x,y,z)=>x+sx*(y+sy*z)
  for(let u=0;u<nx;u++)for(let w=0;w<nz;w++){
    const x=Math.min(sx-1,Math.floor((u+.5)*cell/unit)),z=Math.min(sz-1,Math.floor((w+.5)*cell/unit));let seen=null
    for(let k=first[u*nz+w];k>=0;k=next[k]){
      if(!solid[k])continue
      const a=Math.max(0,Math.floor((from[k]-low)/unit)),b=Math.min(sy-1,Math.floor((to[k]-low)/unit));seen??=new Set()
      for(let y=a;y<=b;y++)if(!seen.has(y)){seen.add(y);full[id(x,y,z)]+=share}
    }
  }
  for(let i=0;i<many;i++)full[i]=1-Math.min(1,full[i])
  const sum=[0,1,2,3].map(()=>new Float32Array(many)),total=[0,0,0,0],sides=[[.8,.6,0],[-.8,.6,0],[0,.6,.8],[0,.6,-.8]],see=new Float32Array(many)
  const ways=[[0,1,0,1.2]];for(const [up,n,f] of [[22,8,.9],[52,8,1]])for(let i=0;i<n;i++){const a=(i+(up>30?.5:0))/n*2*Math.PI,e=up*Math.PI/180;ways.push([Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e),f])}
  const dims=[sx,sy,sz],stride=[1,sx,sx*sy]
  for(const d of ways){
    const m=[0,1,2].reduce((a,b)=>Math.abs(d[b])>Math.abs(d[a])?b:a),[p,q]=[0,1,2].filter(v=>v!==m),dir=Math.sign(d[m]),op=d[p]/Math.abs(d[m]),oq=d[q]/Math.abs(d[m]),M=dims[m],P=dims[p],Q=dims[q],sm=stride[m],sp=stride[p],sq=stride[q]
    const ip=Math.floor(op),fp=op-ip,iq=Math.floor(oq),fq=oq-iq
    for(let n=0;n<M;n++){
      const i=dir>0?M-1-n:n,base=i*sm,ahead=(i+dir)*sm
      for(let b=0;b<Q;b++)for(let a=0;a<P;a++){
        const here=base+a*sp+b*sq;if(!n){see[here]=1;continue}
        let v=0
        for(let k=0;k<4;k++){
          const u=a+ip+(k&1),w=b+iq+(k>>1),f=(k&1?fp:1-fp)*(k>>1?fq:1-fq);if(f<.001)continue
          // Below the lowest slice lies the sea or the hull.
          if(u<0||w<0||u>=P||w>=Q){v+=f;continue}
          const j=ahead+u*sp+w*sq;v+=f*see[j]*full[j]
        }
        see[here]=v
      }
    }
    for(let s=0;s<4;s++){const g=Math.max(0,d[0]*sides[s][0]+d[1]*sides[s][1]+d[2]*sides[s][2])*d[3];if(g<.01)continue;total[s]+=g;const o=sum[s];for(let i=0;i<many;i++)o[i]+=see[i]*g}
  }
  const data=new Uint8Array(many*4)
  for(let i=0;i<many;i++)for(let s=0;s<4;s++)data[i*4+s]=Math.round(sum[s][i]/total[s]*255)
  return {data,size:[sx,sy,sz],from:[x0,low,z0],unit}
}
