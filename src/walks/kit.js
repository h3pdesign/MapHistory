// Builds rooms that one can walk through: surfaces, mouldings, furniture, in metres, y up. It knows nothing of three.js, so that it can run in a worker.
// Every triangle belongs to a zone (a room, drawn only where it can be seen) and to a surface of src/walks/surfaces.js. light.js then works out how
// much light of the lamps reaches each corner.

const {sin,cos,PI,hypot,max,min,abs,round,ceil,sqrt}=Math
export const rad=PI/180
export const lerp=(a,b,t)=>a+(b-a)*t
/** Value at x in a list [[x,value],...]. */
export const along=(list,x)=>{let i=1;while(i<list.length-1&&list[i][0]<x)i++;const [a,p]=list[i-1],[b,q]=list[i];return lerp(p,q,max(0,min(1,(x-a)/(b-a))))}
/** The same numbers each time. */
export function luck(seed=1){return ()=>{seed=seed+0x6d2b79f5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
export const hex=v=>[1,3,5].map(i=>(parseInt(v.slice(i,i+2),16)/255)**2.2)
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=v=>{const l=hypot(...v)||1;return [v[0]/l,v[1]/l,v[2]/l]}

/** A list of numbers that grows. */
class Row{
  constructor(Kind,n=256){this.a=new Kind(n);this.n=0}
  push(...v){if(this.n+v.length>this.a.length){const b=new this.a.constructor(this.a.length*2+v.length);b.set(this.a);this.a=b}for(const x of v)this.a[this.n++]=x}
  done(){return this.a.slice(0,this.n)}
}
const mesh=(zone,surface)=>({zone,surface,position:new Row(Float32Array),normal:new Row(Float32Array),uv:new Row(Float32Array),tint:new Row(Float32Array),index:new Row(Uint32Array),count:0})

/**
 * k.zone(id,{lamps,ambient,sees}) opens a room, k.use(surface,ink,draw) chooses what things are made of, k.at({x,y,z,turn,tip,roll,size,flip},draw) moves what draw() draws.
 * The corners of large faces lie at most `grid` metres apart, because each corner keeps its own light.
 */
export function kit({grid=.5}={}){
  const meshes=new Map(),zones=new Map(),links=[],signs=[]
  let zone='',surface='paint',ink=[1,1,1],m=[1,0,0,0,1,0,0,0,1,0,0,0],flip=false,to,step=grid,ghost=false
  const pick=()=>{const key=zone+'|'+surface+(ghost?'|ghost':'');to=meshes.get(key);if(!to){to=mesh(zone,surface);to.ghost=ghost;meshes.set(key,to)}}
  const place=([x,y,z])=>[m[0]*x+m[1]*y+m[2]*z+m[9],m[3]*x+m[4]*y+m[5]*z+m[10],m[6]*x+m[7]*y+m[8]*z+m[11]]
  const turn=([x,y,z])=>unit([m[0]*x+m[1]*y+m[2]*z,m[3]*x+m[4]*y+m[5]*z,m[6]*x+m[7]*y+m[8]*z])
  function corner(p,n,u,v,c=ink){const q=place(p),w=turn(n);to.position.push(...q);to.normal.push(...w);to.uv.push(u,v);to.tint.push(...c);return to.count++}
  const tri=(a,b,c)=>flip?to.index.push(a,c,b):to.index.push(a,b,c)
  // Where a picture on a surface lies: in metres along the two axes that the face looks away from least.
  const flat=([x,y,z],[a,b,c])=>abs(b)>.7?[x,z]:abs(a)>abs(c)?[z*(a>0?-1:1),y]:[x*(c>0?1:-1),y]

  const k={
    rad,hex,links,signs,zones,
    get ink(){return ink},
    zone(id,about={}){zone=id;if(!zones.has(id))zones.set(id,{id,lamps:[],ambient:[.1,.1,.1],...about});else Object.assign(zones.get(id),about);pick();return k},
    use(next,colour,draw){
      if(typeof colour==='function'){draw=colour;colour=null}
      const was=[surface,ink];surface=next;ink=colour?typeof colour==='string'?hex(colour):colour:next==='dark'?[.027,.028,.03]:[1,1,1];pick()
      if(draw){draw();[surface,ink]=was;pick()}
      return k
    },
    /** What draw() draws can be seen but not touched: ghost things do not stand in the way. */
    ghost(draw){const was=ghost;ghost=true;pick();draw();ghost=was;pick()},
    fine(metres,draw){const was=step;step=metres;draw();step=was},
    at({x=0,y=0,z=0,turn:a=0,tip=0,roll=0,size=1,flip:f=false},draw){
      const was=[m,flip],[sx,sy,sz]=typeof size==='number'?[size,size,size]:size
      // turn about the upright axis, then tip (about z, nose up), then roll (about x).
      const ca=cos(a*rad),sa=sin(a*rad),ct=cos(tip*rad),st=sin(tip*rad),cr=cos(roll*rad),sr=sin(roll*rad),s=f?-sz:sz
      const r=[ca*ct,-ca*st*cr+sa*sr,ca*st*sr+sa*cr, st,ct*cr,-ct*sr, -sa*ct,sa*st*cr+ca*sr,-sa*st*sr+ca*cr]
      const l=[r[0]*sx,r[1]*sy,r[2]*s,r[3]*sx,r[4]*sy,r[5]*s,r[6]*sx,r[7]*sy,r[8]*s],o=m,q=[]
      for(let i=0;i<3;i++)for(let j=0;j<3;j++)q.push(o[i*3]*l[j]+o[i*3+1]*l[j+3]+o[i*3+2]*l[j+6])
      q.push(...place([x,y,z]));m=q;if(f)flip=!flip
      draw();[m,flip]=was
    },
    /**
     * A flame on a wick or a log: an upright picture, h metres high, that always faces the viewer and flickers (`flame` in surfaces.js). All four corners
     * lie at its foot; where they go stands in uv, in metres.
     */
    flame(x,y,z,h=.1,{wide=h*.42,ink:c=[4.6,2.5,.9]}={}){
      const was=[surface,ink],size=hypot(m[1],m[4],m[7]);surface='flame';ink=c;k.ghost(()=>{for(const [u,v] of [[-.5,0],[.5,0],[.5,1],[-.5,1]])corner([x,y,z],[0,1,0],u*wide*size,v*h*size);const o=to.count-4;to.index.push(o,o+1,o+2,o,o+2,o+3)});[surface,ink]=was;pick()
    },
    /** The flame of a candle where a ball of light would lie, in the same words as ball(). */
    candle(x,y,z,r,n,ry=r){const h=max(ry*2.6,r*3.4);k.flame(x,y-ry,z,h,{wide:max(r*2,h*.4),ink})},
    /** A fire of many flames, r metres wide to each side and about h high. */
    fire(x,y,z,r,h,{n=9,ink:c}={}){for(let i=0;i<n;i++){const a=i*2.4,q=r*sqrt((i+.3)/n),t=h*(1-.5*(q/r)**2)*(.78+.22*cos(i*5.1));k.flame(x+q*cos(a),y,z-q*sin(a),t,{wide:max(r*.85,t*.42),...c&&{ink:c}})}},
    /** A lamp: where, how bright in each colour, how large the shining body. reach ends its light. */
    lamp(x,y,z,power=[1,1,1],{size=.08,reach=9,down=0}={}){const at=place([x,y,z]),l={at,power,size,reach,down};zones.get(zone).lamps.push(l);return k},
    spot:p=>place(p),

    /** Four corners against the clock, seen from the front. */
    quad(a,b,c,d,{uv,n,cut=step}={}){
      const nn=n||unit(cross(sub(b,a),sub(d,a)).some(Boolean)?cross(sub(b,a),sub(d,a)):cross(sub(c,b),sub(d,c)))
      const nu=max(1,ceil(max(hypot(...sub(b,a)),hypot(...sub(c,d)))/cut)),nv=max(1,ceil(max(hypot(...sub(d,a)),hypot(...sub(c,b)))/cut)),first=to.count
      for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
        const u=i/nu,v=j/nv,p=[0,1,2].map(q=>lerp(lerp(a[q],b[q],u),lerp(d[q],c[q],u),v))
        corner(p,nn,...uv?[lerp(uv[0],uv[2],u),lerp(uv[1],uv[3],v)]:flat(p,nn))
      }
      for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const o=first+j*(nu+1)+i;tri(o,o+1,o+nu+2);tri(o,o+nu+2,o+nu+1)}
    },
    tri(a,b,c){const n=unit(cross(sub(b,a),sub(c,a))),i=[a,b,c].map(p=>corner(p,n,...flat(p,n)));tri(...i)},
    /**
     * Triangles that are there already: nine numbers each in at and normal, and for each a surface with its colour, or nothing to leave it out. Long ones
     * are cut, so that each part keeps its own light; corners that meet are one. lie: where the picture lies at each corner, two numbers in metres.
     */
    shape(at,normal,choose,cut=step,lie){
      const known=new Map(),was=[surface,ink],mid=(a,b)=>a.map((v,i)=>(v+b[i])/2)
      for(let i=0;i<at.length;i+=9){
        const c=choose(i/9);if(!c)continue
        surface=c[0];ink=c[1];pick();let map=known.get(surface);if(!map)known.set(surface,map=new Map())
        const P=q=>[at[i+q],at[i+q+1],at[i+q+2],normal[i+q],normal[i+q+1],normal[i+q+2],...lie?[lie[(i+q)/3*2],lie[(i+q)/3*2+1]]:[]]
        const put=q=>{const n=unit(q.slice(3,6)),key=q.slice(0,3).map(v=>round(v*200))+','+n.map(v=>round(v*9))+','+ink.map(v=>round(v*60));let j=map.get(key);if(j===undefined)map.set(key,j=corner(q.slice(0,3),n,...lie?q.slice(6):flat(q,n)));return j}
        const split=(a,b,c,deep)=>{const l=[[a,b,c],[b,c,a],[c,a,b]].map(([p,q])=>hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])),m=max(...l);if(m<=cut||!deep)return tri(put(a),put(b),put(c));const [p,q,r]=[[a,b,c],[b,c,a],[c,a,b]][l.indexOf(m)],h=mid(p,q);split(p,h,r,deep-1);split(h,q,r,deep-1)}
        split(P(0),P(3),P(6),12)
      }
      [surface,ink]=was;pick()
    },
    /** A box. skip names sides to leave out: x X y Y z Z for the lower and upper end of each axis. */
    box(x0,x1,y0,y1,z0,z1,{skip='',cut}={}){
      if(x0>x1)[x0,x1]=[x1,x0];if(y0>y1)[y0,y1]=[y1,y0];if(z0>z1)[z0,z1]=[z1,z0]
      const o={cut},s=c=>!skip.includes(c)
      if(s('Y'))k.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],o)
      if(s('y'))k.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],o)
      if(s('Z'))k.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],o)
      if(s('z'))k.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],o)
      if(s('X'))k.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],o)
      if(s('x'))k.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],o)
    },
    /** A box whose edges are rounded or cut by r, for cushions, cases and table tops. */
    soft(x0,x1,y0,y1,z0,z1,r=.03,n=2){
      if(x0>x1)[x0,x1]=[x1,x0];if(y0>y1)[y0,y1]=[y1,y0];if(z0>z1)[z0,z1]=[z1,z0]
      r=min(r,(x1-x0)/2,(y1-y0)/2,(z1-z0)/2);const c=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],h=[(x1-x0)/2-r,(y1-y0)/2-r,(z1-z0)/2-r]
      // Each side of a cube is pushed out onto the rounded body.
      for(let axis=0;axis<3;axis++)for(const s of [1,-1]){
        const u=(axis+1)%3,v=(axis+2)%3,t=[];for(let i=0;i<=n;i++)t.push([-1,i/n*2-1]);const row=[...t.slice(0,n/2+1|0).map(([,q])=>[-1,(q)*1]),...t.slice(ceil(n/2)).map(([,q])=>[1,q])],first=to.count,w=row.length
        for(const [b,bq] of row)for(const [a,aq] of row){
          const d=[0,0,0];d[axis]=s;d[u]=aq;d[v]=bq;const nn=unit(d),p=[0,0,0];p[axis]=c[axis]+s*h[axis]+nn[axis]*r;p[u]=c[u]+a*h[u]+nn[u]*r;p[v]=c[v]+b*h[v]+nn[v]*r
          corner(p,nn,...flat(p,nn))
        }
        for(let j=0;j<w-1;j++)for(let i=0;i<w-1;i++){const o=first+j*w+i;if(s>0){tri(o,o+1,o+w+1);tri(o,o+w+1,o+w)}else{tri(o,o+w+1,o+1);tri(o,o+w,o+w+1)}}
      }
    },
    /** A curved sheet: f(u,v) gives the place, u and v from 0 to 1. Its front is where u turns left into v. closed joins the ends of u. */
    sheet(nu,nv,f,{uv,both=false,lie=false,tint}={}){
      const e=1e-3,first=to.count,ps=[];let wide=0,high=0
      const mid=.5;for(let i=0;i<nu;i++)wide+=hypot(...sub(f((i+1)/nu,mid),f(i/nu,mid)));for(let j=0;j<nv;j++)high+=hypot(...sub(f(mid,(j+1)/nv),f(mid,j/nv)))
      const put=s=>{for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
        const u=i/nu,v=j/nv,p=f(u,v),a=sub(f(min(1,u+e),v),f(max(0,u-e),v));let b=sub(f(u,min(1,v+e)),f(u,max(0,v-e))),n=cross(a,b)
        if(hypot(...n)<1e-12){const q=abs(v-.5)>.49?v+(v>.5?-.02:.02):v,r=abs(u-.5)>.49?u+(u>.5?-.02:.02):u;n=cross(sub(f(min(1,r+e),q),f(max(0,r-e),q)),sub(f(r,min(1,q+e)),f(r,max(0,q-e))))}
        corner(p,unit(n).map(c=>c*s),...lie?[p[0],p[2]]:uv?uv(u,v):[u*wide,v*high],tint?tint(u,v,p):ink)
      }}
      put(1);for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const o=first+j*(nu+1)+i;tri(o,o+1,o+nu+2);tri(o,o+nu+2,o+nu+1)}
      if(both){const g=to.count;put(-1);for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const o=g+j*(nu+1)+i;tri(o,o+nu+2,o+1);tri(o,o+nu+1,o+nu+2)}}
    },
    /** A turned body on an upright axis: profile [[radius,height],...] from below. part turns less than the whole way round. */
    lathe(x,z,profile,n=16,{from=0,part=360}={}){
      // Long stretches get corners between, each keeps its own light.
      profile=profile.flatMap((p,i)=>{const q=profile[i+1];if(!q)return [p];const c=ceil(hypot(q[0]-p[0],q[1]-p[1])/step-.01);return Array.from({length:max(1,c)},(_,j)=>[lerp(p[0],q[0],j/c||0),lerp(p[1],q[1],j/c||0)])})
      const first=to.count,l=profile.length;let run=0
      const sides=profile.map(([r,y],i)=>{const a=profile[max(0,i-1)],b=profile[min(l-1,i+1)];return unit([b[1]-a[1],-(b[0]-a[0]),0])})
      // A sharp bend needs two corners, one for each side.
      const rows=[];profile.forEach((p,i)=>{
        if(i&&i<l-1){const a=profile[i-1],b=profile[i+1],s=unit([p[1]-a[1],a[0]-p[0],0]),t=unit([b[1]-p[1],p[0]-b[0],0]);if(s[0]*t[0]+s[1]*t[1]<.72){rows.push([p,s],[p,t]);return}}
        rows.push([p,i===0?unit([profile[1][1]-p[1],p[0]-profile[1][0],0]):i===l-1?unit([p[1]-profile[l-2][1],profile[l-2][0]-p[0],0]):sides[i]])
      })
      rows.forEach(([p,s],j)=>{if(j)run+=hypot(p[0]-rows[j-1][0][0],p[1]-rows[j-1][0][1]);for(let i=0;i<=n;i++){const a=(from+part*i/n)*rad;corner([x+p[0]*cos(a),p[1],z-p[0]*sin(a)],[s[0]*cos(a),s[1],-s[0]*sin(a)],a*max(p[0],.02),run)}})
      for(let j=0;j<rows.length-1;j++){if(rows[j][0]===rows[j+1][0])continue;for(let i=0;i<n;i++){const o=first+j*(n+1)+i;tri(o,o+1,o+n+2);tri(o,o+n+2,o+n+1)}}
    },
    cyl(x,z,r,y0,y1,n=14,r1=r){k.lathe(x,z,[[0,y0],[r,y0],[r1,y1],[0,y1]],n)},
    ball(x,y,z,r,n=12,ry=r){k.lathe(x,z,Array.from({length:ceil(n/2)+1},(_,i)=>{const a=i/ceil(n/2)*PI;return [max(0,r*sin(a)),y-ry*cos(a)]}),n)},
    /** A pipe along points. round smooths its bends by that radius. */
    pipe(points,r,n=8,{round:bend=0,caps=true}={}){
      let list=points
      if(bend){list=[points[0]];for(let i=1;i<points.length-1;i++){const p=points[i],a=sub(points[i-1],p),b=sub(points[i+1],p),la=hypot(...a),lb=hypot(...b),d=min(bend,la*.48,lb*.48),q=p.map((v,j)=>v+a[j]/la*d),s=p.map((v,j)=>v+b[j]/lb*d);for(let t=0;t<=4;t++){const u=t/4;list.push(p.map((v,j)=>(1-u)**2*q[j]+2*u*(1-u)*v+u*u*s[j]))}}list.push(points.at(-1))}
      if(typeof r!=='function')list=list.flatMap((p,i)=>{const q=list[i+1];if(!q)return [p];const c=max(1,ceil(hypot(...sub(q,p))/(step*1.3)-.01));return Array.from({length:c},(_,j)=>p.map((v,a)=>lerp(v,q[a],j/c)))})
      const first=to.count;let up=null,run=0;const R=typeof r==='function'?r:()=>r
      const dirs=list.map((p,i)=>unit(sub(list[min(list.length-1,i+1)],list[max(0,i-1)])))
      const rows=[]
      list.forEach((p,i)=>{
        const d=dirs[i];if(!up){up=abs(d[1])>.9?[1,0,0]:[0,1,0]}
        const s=unit(cross(d,up));up=unit(cross(s,d));if(i)run+=hypot(...sub(p,list[i-1]));const q=R(i/(list.length-1))
        rows.push([p,s,up,d]);for(let j=0;j<=n;j++){const a=j/n*2*PI,e=[0,1,2].map(c=>s[c]*cos(a)+up[c]*sin(a));corner(p.map((v,c)=>v+e[c]*q),e,a*q,run)}
      })
      for(let i=0;i<list.length-1;i++)for(let j=0;j<n;j++){const o=first+i*(n+1)+j;tri(o,o+n+2,o+1);tri(o,o+n+1,o+n+2)}
      if(caps)for(const e of [0,rows.length-1]){const [p,s,u,d]=rows[e],w=e?1:-1,q=R(e?1:0),nn=d.map(v=>v*w),c=corner(p,nn,0,0),g=[];for(let j=0;j<n;j++){const a=j/n*2*PI;g.push(corner(p.map((v,i)=>v+(s[i]*cos(a)+u[i]*sin(a))*q),nn,cos(a)*q,sin(a)*q))}for(let j=0;j<n;j++)w>0?tri(c,g[(j+1)%n],g[j]):tri(c,g[j],g[(j+1)%n])}
    },
    /** A profile [[out,up],...] drawn along a path [[x,z],...] at height y: skirtings, cornices, rails. It lies to the left of the path, seen from above. */
    mould(profile,path,y=0,{closed=false}={}){
      const n=path.length,ends=closed?n:n-1
      const normal=(a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[1]-a[1])/l,-(b[0]-a[0])/l]}
      const mitre=i=>{const a=closed||i>0?normal(path[(i+n-1)%n],path[i]):null,b=closed||i<n-1?normal(path[i],path[(i+1)%n]):null;if(!a)return b;if(!b)return a;const s=[a[0]+b[0],a[1]+b[1]],q=s[0]*a[0]+s[1]*a[1];return q<.1?a:[s[0]/q,s[1]/q]}
      for(let i=0;i<ends;i++){const a=path[i],b=path[(i+1)%n],ma=mitre(i),mb=mitre((i+1)%n)
        for(let j=0;j<profile.length-1;j++){const [o0,u0]=profile[j],[o1,u1]=profile[j+1],P=(p,mm,o,u)=>[p[0]+mm[0]*o,y+u,p[1]+mm[1]*o];k.quad(P(b,mb,o0,u0),P(a,ma,o0,u0),P(a,ma,o1,u1),P(b,mb,o1,u1))}}
    },
    /** A flat outline [[a,b],...] against the clock, pushed from c0 to c1. axis says what it looks along: y from above, z from the front, x from the side. */
    plate(ring,c0,c1,axis='y',{caps=true}={}){
      const P=(a,b,c)=>axis==='y'?[a,c,-b]:axis==='z'?[a,b,c]:[c,b,-a],cut=triangles(ring)
      for(const [c,s] of caps?[[c1,1],[c0,-1]]:[]){const n=sub(P(0,0,s),P(0,0,0)),o=ring.map(([a,b])=>{const p=P(a,b,c);return corner(p,n,...flat(p,n))});for(const [a,b,d] of cut)s>0?tri(o[a],o[b],o[d]):tri(o[a],o[d],o[b])}
      ring.forEach(([a,b],i)=>{const [d,e]=ring[(i+1)%ring.length];k.quad(P(a,b,c0),P(d,e,c0),P(d,e,c1),P(a,b,c1))})
    },
    /**
     * A wall from [x,z] to [x,z] between two heights, seen from its left, with openings [from, to, sill, head] along it. deep gives it a thickness, with the
     * reveals of the openings and its back.
     */
    wall([ax,az],[bx,bz],y0,y1,openings=[],{deep=0,back=true}={}){
      const l=hypot(bx-ax,bz-az),ux=(bx-ax)/l,uz=(bz-az)/l,nx=uz,nz=-ux,P=(u,y,d=0)=>[ax+ux*u-nx*d,y,az+uz*u-nz*d]
      const us=[...new Set([0,l,...openings.flatMap(o=>[o[0],o[1]])])].filter(u=>u>=0&&u<=l).sort((a,b)=>a-b)
      for(let i=0;i<us.length-1;i++){
        const a=us[i],b=us[i+1],mid=(a+b)/2,holes=openings.filter(o=>o[0]<mid&&o[1]>mid).sort((p,q)=>p[2]-q[2]);let y=y0
        const put=(p,q)=>{if(q-p<.001)return;k.quad(P(b,p),P(a,p),P(a,q),P(b,q));if(deep&&back)k.quad(P(a,p,deep),P(b,p,deep),P(b,q,deep),P(a,q,deep))}
        for(const o of holes){put(y,o[2]);y=o[3]}put(y,y1)
      }
      if(deep)for(const [a,b,c,d] of openings){k.quad(P(a,c),P(a,d),P(a,d,deep),P(a,c,deep));k.quad(P(b,c,deep),P(b,d,deep),P(b,d),P(b,c));if(d<y1)k.quad(P(a,d),P(b,d),P(b,d,deep),P(a,d,deep));if(c>y0)k.quad(P(a,c,deep),P(b,c,deep),P(b,c),P(a,c))}
    },
    /** Stairs, a ladder or a door that one goes through: places in metres. */
    link(path,more={}){links.push({path:path.map(place),...more})},
    done(){
      return {zones:[...zones.values()],links,signs,meshes:[...meshes.values()].filter(q=>q.count).map(q=>({zone:q.zone,surface:q.surface,ghost:q.ghost,position:q.position.done(),normal:q.normal.done(),uv:q.uv.done(),tint:q.tint.done(),index:q.index.done()}))}
    }
  }
  k.zone('all')
  return k
}

/** Cuts a simple outline into triangles, ear by ear. */
export function triangles(ring){
  const area=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),rest=ring.map((_,i)=>i),out=[];let guard=ring.length**2
  while(rest.length>3&&guard-->0){
    let found=false
    for(let i=0;i<rest.length;i++){
      const a=rest[(i+rest.length-1)%rest.length],b=rest[i],c=rest[(i+1)%rest.length],A=ring[a],B=ring[b],C=ring[c]
      if(area(A,B,C)<=1e-12)continue
      if(rest.some(j=>j!==a&&j!==b&&j!==c&&area(A,B,ring[j])>=0&&area(B,C,ring[j])>=0&&area(C,A,ring[j])>=0))continue
      out.push([a,b,c]);rest.splice(i,1);found=true;break
    }
    if(!found){rest.splice(0,1)}
  }
  if(rest.length===3)out.push(rest);return out
}
