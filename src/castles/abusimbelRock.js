import {PLAIN,ROCK} from './kit.js'

// The rock of Abu Simbel and tools to cut temples into it. A frame has its zero on the threshold of a temple: u to the right for one who looks at the
// front, o out of the rock towards the river, y up.
export const smooth=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
export const mix=(a,b,t)=>a+(b-a)*t
const hash=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)}
export const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,f=a*a*(3-2*a),g=b*b*(3-2*b);return mix(mix(hash(i,j),hash(i+1,j),f),mix(hash(i,j+1),hash(i+1,j+1),f),g)}
export function place(x,z,bearing){
  const a=bearing*Math.PI/180,fx=Math.sin(a),fz=-Math.cos(a)
  return {turn:bearing,at:(u,o)=>[x+fz*u+fx*o,z-fx*u+fz*o],p:(u,y,o)=>[x+fz*u+fx*o,y,z-fx*u+fz*o],of:(p,q)=>[(p-x)*fz-(q-z)*fx,(p-x)*fx+(q-z)*fz],side:[fz,-fx],out:[fx,fz],zero:[x,z]}
}
/** A cliff: its foot at `foot` metres before the threshold, leaning back by `lean` for each metre up to `top`, then a gentle back. */
export const cliff=({foot,lean,top})=>({y:o=>Math.max(0,Math.min((foot-o)/lean,top+(foot-lean*top-o)*.09)),o:y=>foot-lean*y})

/**
 * The rock around a front as one closed body. edge(y): half the width of the recess at the cliff; wall: {half(y), o(y), top} the front in it;
 * holes: [u0, u1, y0, y1, back(y), ink] niches and doors in the front. wide: how far the rock reaches to both sides, deep: how far back.
 */
export function carveFront(k,F,{foot,lean,top,edge,wall,holes=[],wide=40,deep=58,inks,step=1,seed=0}){
  const faces=[],BEDS=['#b98c62','#c39a70','#ad8058','#bd9168','#a67a54','#c79f76'],bedOf=([x,y,z])=>{const [u]=F.of(x,z);return BEDS[((Math.floor(y*.4+noise(u*.05+seed,3)*2.4+.15)%6)+6)%6]},key=p=>p.map(v=>Math.round(v*200)).join(),C=cliff({foot,lean,top}),meet=wall.top
  const quad=(a,b,c,d,ink)=>{for(const t of [[a,b,c],[a,c,d]])if(new Set(t.map(key)).size===3)faces.push([t,ink])}
  /** A point of the rock: h counts the metres up the cliff and then back over its top. near: 0 at the edge of the recess. */
  const point=(u,h,near)=>{
    const cliffy=h<top,y=cliffy?h:top+(h-top)*.09,o=cliffy?C.o(h):C.o(top)-(h-top)
    const bed=y*.4+noise(u*.05+seed,3)*2.4,row=Math.floor(bed),ledge=bed-row,own=i=>noise(u*.15+seed+i*7.3,i*1.7)*1.5,block=mix(own(row-1),own(row),smooth(0,.6,ledge)),big=noise(u*.07+seed,y*.09),split=Math.abs(noise(u*.23+seed,y*.05)-.5),crack=Math.max(0,.09-split)*11
    const out=(block-.7-ledge*.45+(big-.5)*3+(noise(u*.75,y*.95)-.5)*.75+(noise(u*1.7,y*1.9+5)-.5)*.35-crack)*Math.min(1,near/2.5)*(y<1?.5:1),sink=smooth(wide-7,wide,Math.abs(u))*3.4+smooth(top+deep-16,top+deep,h)*4,nose=smooth(top-5,top+3,h)
    return F.p(u,y+out*nose*.7-sink-(cliffy&&h<0?0:0),o+out*(1-nose*.8)-sink*(1-nose)-smooth(top-3.5,top,h)*(cliffy?1:Math.max(0,1-(h-top)/4))*1.2)
  }
  const low=[],high=[]
  for(let i=0,n=Math.round((meet+3)/step);i<=n;i++)low.push(-3+(meet+3)*i/n)
  for(let h=meet,d=step;h<top+deep;h+=d){high.push(h);if(h>top+3)d*=1.22}
  const rows=[...low,...high.slice(1),top+deep],sides=[0];for(let u=0,d=step*.8;u<wide-edge(meet);d*=1.045)sides.push(Math.min(wide-edge(meet),u+=d))
  // Left and right of the recess, then above it.
  const e=y=>edge(Math.min(y,meet)),column=(s,d)=>rows.map(h=>{const b=e(h);return point(s*(b+d*(wide-b)/sides.at(-1)),h,d+Math.max(0,h-meet))})
  for(const s of [-1,1]){const all=sides.map(d=>column(s,d));for(let i=0;i<all.length-1;i++)for(let j=0;j<rows.length-1;j++){const [a,b]=s>0?[all[i],all[i+1]]:[all[i+1],all[i]];quad(a[j],b[j],b[j+1],a[j+1])}}
  const b0=e(meet),n=Math.round(b0*2/step),j0=low.length-1,over=Array.from({length:n+1},(_,i)=>{const u=-b0+2*b0*i/n,s=Math.abs(u);return rows.slice(j0).map(h=>point(u,h,Math.min(Math.max(b0-s,0)+Math.max(0,h-meet),h-meet+(b0-s<.01?0:0))))})
  for(let i=0;i<n;i++)for(let j=0;j<rows.length-j0-1;j++)quad(over[i][j],over[i+1][j],over[i+1][j+1],over[i][j+1])
  // The sides of the recess and the front in it.
  const front=(u,y)=>F.p(u,y,wall.o(y)),smoothInk=inks.cut
  for(const s of [-1,1])for(let j=0;j<j0;j++){const y=low[j],z=low[j+1],a=point(s*e(y),y,0),b=point(s*e(z),z,0),c=front(s*wall.half(y),y),d=front(s*wall.half(z),z);s>0?quad(c,a,b,d,smoothInk):quad(a,c,d,b,smoothInk)}
  const lines=(list,from,to)=>[...new Set([from,...list,to].map(v=>+v.toFixed(3)))].filter(v=>v>=from-1e-6&&v<=to+1e-6).sort((a,b)=>a-b),ys=lines([...low,...holes.flatMap(h=>[h[2],h[3]])],-3,meet),us=lines(holes.flatMap(h=>[h[0],h[1]]),-1e3,1e3)
  for(let j=0;j<ys.length-1;j++)for(let i=0;i<us.length-1;i++){
    const y=ys[j],z=ys[j+1],mid=(y+z)/2,u=(i,y)=>i===0?-wall.half(y):i===us.length-1?wall.half(y):us[i],c=i&&i<us.length-2?(us[i]+us[i+1])/2:1e9
    if(!holes.some(h=>c>h[0]&&c<h[1]&&mid>h[2]&&mid<h[3]))quad(front(u(i,y),y),front(u(i+1,y),y),front(u(i+1,z),z),front(u(i,z),z),smoothInk)
  }
  for(const [u0,u1,y0,y1,back,ink=smoothInk] of holes){
    const v=ys.filter(y=>y>=y0-1e-6&&y<=y1+1e-6),b=(u,y)=>F.p(u,y,back(y)),n=us.filter(u=>u>=u0-1e-6&&u<=u1+1e-6)
    for(let j=0;j<v.length-1;j++){const [y,z]=[v[j],v[j+1]];for(let i=0;i<n.length-1;i++)quad(b(n[i],y),b(n[i+1],y),b(n[i+1],z),b(n[i],z),ink);quad(front(u0,y),b(u0,y),b(u0,z),front(u0,z),ink);quad(b(u1,y),front(u1,y),front(u1,z),b(u1,z),ink)}
    for(let i=0;i<n.length-1;i++){quad(b(n[i],y1),b(n[i+1],y1),front(n[i+1],y1),front(n[i],y1),ink);quad(front(n[i],y0),front(n[i+1],y0),b(n[i+1],y0),b(n[i],y0),ink)}
  }
  // Open rims are closed by a cone to a point deep in the hill, so that a cut through the rock can be filled.
  const rim=new Map()
  for(const [t] of faces)for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3],there=key(b)+'>'+key(a);if(rim.has(there))rim.get(there).pop()&&!rim.get(there).length&&rim.delete(there);else{const own=key(a)+'>'+key(b);rim.set(own,[...rim.get(own)||[],[a,b]])}}
  const deepest=F.p(0,4,-deep+4)
  // Where two parts of one plane meet with different corners nothing is open.
  const shut=([x,y,z])=>{const [u,o]=F.of(x,z);return Math.abs(o-wall.o(y))<.02&&Math.abs(u)<edge(y)+.1}
  // Soft shading for the rough rock, flat for what was cut.
  const normals=new Map(),normal=([a,b,c])=>{const u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i]);return [u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]]}
  for(const [t,ink] of faces)if(!ink){const m=normal(t);for(const p of t){const q=key(p),o=normals.get(q)||[0,0,0];normals.set(q,o.map((v,i)=>v+m[i]))}}
  const unit=v=>{const l=Math.hypot(...v)||1;return v.map(q=>q/l)}
  k.using({ink:inks.rock,kind:ROCK},()=>{
    for(const [t,ink] of faces)if(!ink){const flat=unit(normal(t)),m=t.map(p=>unit(unit(normals.get(key(p))).map((v,i)=>v*.45+flat[i]*.55)));k.tri(...t,t.map(q=>[q[0]+q[2],q[1],bedOf(q)]),m)}
    for(const [a,b] of [...rim.values()].flat())if(!shut(a)||!shut(b)||a[1]+b[1]<-5.98)k.tri(b,a,deepest,[[0,0],[0,0],[0,0]])
  })
  k.using({ink:inks.cut,kind:PLAIN},()=>{for(const [t,ink] of faces)if(ink)k.tri(...t,t.map(p=>[F.of(p[0],p[2])[0]+F.of(p[0],p[2])[1]*.8,p[1],ink]))})
}

/**
 * Rooms cut into rock as one closed body: boxes [u0, u1, w0, w1, y0, y1], w into the rock, less pillars of the same form. turned: the faces look
 * outwards, for the shell around rooms.
 */
export function rooms(k,F,boxes,pillars=[],{turned=false}={}){
  const all=[...boxes,...pillars],lines=e=>[...new Set(all.flatMap(b=>[b[e],b[e+1]]))].sort((a,b)=>a-b),[U,W,Y]=[0,2,4].map(lines),inside=(b,...m)=>m.every((v,i)=>v>b[i*2]&&v<b[i*2+1])
  const n=[U,W,Y].map(l=>l.length-1),id=(i,j,h)=>i<0||j<0||h<0||i>=n[0]||j>=n[1]||h>=n[2]?false:full[i+n[0]*(j+n[1]*h)],full=[]
  for(let h=0;h<n[2];h++)for(let j=0;j<n[1];j++)for(let i=0;i<n[0];i++){const m=[(U[i]+U[i+1])/2,(W[j]+W[j+1])/2,(Y[h]+Y[h+1])/2];full.push(boxes.some(b=>inside(b,...m))&&!pillars.some(b=>inside(b,...m)))}
  const L=[U,W,Y],p=c=>F.p(c[0],c[2],-c[1])
  // Faces across axis e; those side by side along axis f become one.
  for(const [e,f,g] of [[0,1,2],[1,0,2],[2,0,1]])for(const s of [-1,1])for(let a=0;a<n[e];a++)for(let c=0;c<n[g];c++)for(let b=0;b<n[f];b++){
    const cell=b=>{const q=[];q[e]=a;q[f]=b;q[g]=c;const r=[...q];r[e]+=s;return id(...q)&&!id(...r)}
    if(!cell(b))continue
    let t=b+1;while(t<n[f]&&cell(t))t++
    const v=(x,y)=>{const q=[];q[e]=L[e][s>0?a+1:a];q[f]=x;q[g]=y;return p(q)},A=v(L[f][b],L[g][c]),B=v(L[f][t],L[g][c]),C=v(L[f][t],L[g][c+1]),D=v(L[f][b],L[g][c+1])
    // Which way round: the face looks into the room, or outwards.
    const m=[0,1,2].map(i=>{const u=B.map((w,j)=>w-A[j]),w=D.map((q,j)=>q-A[j]);return u[(i+1)%3]*w[(i+2)%3]-u[(i+2)%3]*w[(i+1)%3]}),away=e===2?[0,s,0]:e===0?[F.side[0]*s,0,F.side[1]*s]:[-F.out[0]*s,0,-F.out[1]*s],looks=m[0]*away[0]+m[1]*away[1]+m[2]*away[2]>0
    looks===turned?k.quad(A,B,C,D):k.quad(A,D,C,B)
    b=t-1
  }
}
