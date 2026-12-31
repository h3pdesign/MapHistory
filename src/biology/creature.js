import * as T from 'three'
import {pelt} from './pelt.js'

// Animals from a few points: chains of round bodies melt into one skin, which bends with the bones inside it.
// Metres, y up, the head towards +x. What stands at z>0 is mirrored to the other side.
//   chain   [bone,k,colour,[x,y,z,radius,width=1],…]   bone: one name for all, or a list with one name for each stretch. k: how softly it melts
//           A point may go on with 'x' or 'y', egg and cap: such a chain is not round balls but slices across that axis, so the outline is just what
//           the points say. radius is then half the slice in the side view, radius*width half of it across, egg>0 narrows its top or its front, cap tells how far the free ends bulge (1 like a ball).
//   bones   {name:[parent,x,y,z]}
//   parts   stretches between two points of a chain, more for smooth wet skins
//   cuts    chains that take away instead
//   extras  [bone,geometry,{colour,rough,both}]        hard things: horns, eyes, claws, feathers
//   coat    {kind:'fur'|'hide'|'scale'|'feather'|'wet',size,paint(x,y,z,colour,normal y)}
const sides=[['L',1],['R',-1]]
/** Mirrors bones, chains and extras with a z. */
export function both(plan){
  const paired=new Set(Object.entries(plan.bones).filter(([,b])=>b[3]).map(([n])=>n)),bones={},chains=[],extras=[],all=[...plan.chains.map(c=>[c]),...(plan.cuts||[]).map(c=>[c,true])]
  const own=(n,s)=>paired.has(n)?n+s:n
  for(const [n,[up,x,y,z]] of Object.entries(plan.bones))if(z)for(const [s,m] of sides)bones[n+s]=[own(up,s),x,y,z*m];else bones[n]=[up,x,y,0]
  for(const [[bone,k,colour,...points],cut] of all){
    const list=[bone].flat(),two=list.some(n=>paired.has(n))||points.some(p=>p[2])
    for(const [s,m] of two?sides:sides.slice(0,1))chains.push({bones:list.map(n=>own(n,s)),k,colour,cut,parts:plan.parts,points:points.map(([x,y,z,r,w=1,...form])=>[x,y,z*m,r,w,...form])})
  }
  for(const [bone,geometry,look={}] of plan.extras||[]){
    if(!paired.has(bone)&&!look.both){extras.push([bone,geometry,look]);continue}
    const other=geometry.clone().scale(1,1,-1),i=other.index
    if(i){const a=i.array;for(let k=0;k<a.length;k+=3)[a[k],a[k+1]]=[a[k+1],a[k]]}
    else for(const {array:a,itemSize:n} of Object.values(other.attributes))for(let k=0;k<a.length;k+=n*3)for(let c=0;c<n;c++)[a[k+c],a[k+n+c]]=[a[k+n+c],a[k+c]]
    extras.push([own(bone,'L'),geometry,look],[own(bone,'R'),other,look.lid?{...look,lid:look.lid.map((v,i)=>i%3===2?-v:v)}:look])
  }
  return {bones,chains,extras}
}
/** Distance to a stretch of slices. The free ends of the chain are rounded like balls. */
const slice=({a,b,way,first,last,eggs,cap},x,y,z)=>{
  const up=way===1,s=up?x:y,u=up?y:x,i=way-1,o=2-way,long=b[i]-a[i]||1e-9,full=(s-a[i])/long,t=full<0?0:full>1?1:full,over=Math.abs(full-t)*Math.abs(long)
  const r=a[3]+(b[3]-a[3])*t,w=a[4]+(b[4]-a[4])*t,X=(u-a[o]-(b[o]-a[o])*t)/r,h=r*w*(1-(eggs[0]+(eggs[1]-eggs[0])*t)*(X<-1?-1:X>1?1:X)),Z=(z-a[2]-(b[2]-a[2])*t)/h,round=over&&(full<0?first:last),S=round?over/r/cap:0
  const f=X*X+Z*Z+S*S||1e-9,lean=over?0:(X*((b[o]-a[o])+X*(b[3]-a[3]))/r+Z*Z*(b[3]*b[4]-a[3]*a[4])/h)/long,q=Math.sqrt(f),d=(q-1)*q/Math.sqrt((X*X)/(r*r)+(S*S)/(r*r*cap*cap)+Z*Z/(h*h)+lean*lean)
  return over&&!round?d>0?Math.hypot(d,over):Math.max(d,over):d
}
// Distance to the hull of the balls along a stretch: m leans the foot of the perpendicular towards the greater end, which keeps the skin free of rings.
const near=(s,x,y,z)=>{
  if(s.way)return slice(s,x,y,z)
  const {a,d,l,m}=s,dx=x-a[0],dy=y-a[1],dz=z-a[2],o=(dx*d[0]+dy*d[1]+dz*d[2])/l,w=a[4]+(s.b[4]-a[4])*(o<0?0:o>1?1:o),qz=dz/w
  const lean=m?o+Math.sqrt(Math.max(0,(dx*dx+dy*dy+qz*qz)/l-o*o))*m:o,t=lean<0?0:lean>1?1:lean
  const u=dx-d[0]*t,v=dy-d[1]*t,q=(dz-d[2]*t)/w
  return (Math.sqrt(u*u+v*v+q*q)-a[3]-(s.b[3]-a[3])*t)*(w<1?w:1)
}
/** A smooth line through the points of a chain, in short stretches that know their bone. */
export function smooth({bones,k,colour,points,cut,parts=4},names){
  if(points.length<2)points=[points[0],points[0]]
  const list=[],n=points.length,many=n>2?parts:1,form=points[0][5],egg=(i,t)=>(points[i][6]||0)*(1-t)+(points[i+1][6]||0)*t,tint=new T.Color(colour)
  const mix=(i,t,c)=>{const p=points[Math.max(0,i-1)][c],a=points[i][c],b=points[i+1][c],q=points[Math.min(n-1,i+2)][c],v=.5*(2*a+(b-p)*t+(2*p-5*a+4*b-q)*t*t+(3*a-p-3*b+q)*t*t*t);return c===3?Math.max(Math.min(a,b)*.9,Math.min(Math.max(a,b)*1.06,v)):v}
  for(let i=0;i<n-1;i++)for(let m=0;m<many;m++){
    const at=t=>[0,1,2,3,4].map(c=>mix(i,t,c)),a=at(m/many),b=at((m+1)/many),d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]]
    const l=d[0]**2+d[1]**2+d[2]**2||1e-9,grow=Math.max(-.9,Math.min(.9,(b[3]-a[3])/Math.sqrt(l)));list.push({a,b,d,l,m:l>1e-8?grow/Math.sqrt(1-grow*grow):0,k,bone:names.indexOf(bones[Math.min(i,bones.length-1)]),colour:tint,cut,...form&&{way:form==='x'?1:2,first:!i&&!m,last:i===n-2&&m===many-1,cap:points[0][7]||1,eggs:[egg(i,m/many),egg(i,(m+1)/many)]}})
  }
  return list
}
/** The skin of the plan as a mesh whose points know their bones. mouth: points [x,y] from its corner to its front, above goes with the head, below with the jaw. fine: cells along its longest side. Chains in cuts take away what they touch: nostrils, mouth, folds. */
function skin({chains},names,fine,paint,soft=1,mouth,shades=true){
  const lines=chains.map(chain=>smooth(chain,names)),parts=lines.flat()
  const low=[1e9,1e9,1e9],high=[-1e9,-1e9,-1e9]
  for(const s of parts)if(!s.cut)for(const p of [s.a,s.b])for(let c=0;c<3;c++){const r=p[3]*(c===2?Math.max(1,p[4]):1);low[c]=Math.min(low[c],p[c]-r);high[c]=Math.max(high[c],p[c]+r)}
  const size=Math.max(...high.map((h,c)=>h-low[c])),step=size/fine,room=Math.max(...chains.map(c=>c.k))*.5
  // The head is made with a finer net than the body. The two overlap by one cell of the coarse one.
  const face=[[1e9,1e9,1e9],[-1e9,-1e9,-1e9]]
  for(const s of parts)if(!s.cut&&(names[s.bone]==='head'||names[s.bone]==='jaw'))for(const p of [s.a,s.b])for(let c=0;c<3;c++){const r=p[3]*(c===2?Math.max(1,p[4]):1)+s.k*.3;face[0][c]=Math.min(face[0][c],p[c]-r);face[1][c]=Math.max(face[1][c],p[c]+r)}
  const wide=Math.max(...face[1].map((h,c)=>h-face[0][c])),dense=Math.max(step/3,wide/(fine*.62)),split=wide>0&&dense<step*.8
  const within=edge=>(x,y,z)=>x>face[0][0]+edge&&x<face[1][0]-edge&&y>face[0][1]+edge&&y<face[1][1]-edge&&z>face[0][2]+edge&&z<face[1][2]-edge
  const nets=split?[net(lines,parts,names,low.map(v=>v-room),high.map(v=>v+room),step,paint,soft,mouth,((f)=>(x,y,z)=>!f(x,y,z))(within(step))),net(lines,parts,names,face[0].map(v=>v-dense*2),face[1].map(v=>v+dense*2),dense,paint,soft,mouth,within(0))]:[net(lines,parts,names,low.map(v=>v-room),high.map(v=>v+room),step,paint,soft,mouth)]
  const g=new T.BufferGeometry,total=nets.reduce((a,n)=>a+n.position.length/3,0),index=[]
  for(const [name,n,Kind] of [['position',3,Float32Array],['normal',3,Float32Array],['color',3,Float32Array],['skinIndex',4,Uint16Array],['skinWeight',4,Float32Array]]){const all=new Kind(total*n);let o=0;for(const m of nets){all.set(m[name],o);o+=m[name].length}g.setAttribute(name,new T.BufferAttribute(all,n))}
  let o=0;for(const m of nets){for(const i of m.index)index.push(i+o);o+=m.position.length/3}
  g.setIndex(index)
  if(shades)g.setAttribute('shade',new T.BufferAttribute(shaded(g,nets[0].room,step,size),1))
  return g
}
/** How much sky each point of the skin sees, 0 to 1: less in folds, between the legs and under the belly. room tells how far a place is from the skin. */
function shaded(g,room,step,size){
  const p=g.attributes.position.array,n=g.attributes.normal.array,index=g.index.array,count=p.length/3,reach=[step*1.6,step*4,size*.05,size*.1];let list=new Float32Array(count)
  for(let i=0,k=0;i<count;i++,k+=3){let dark=0;for(const h of reach)dark+=Math.max(0,1-Math.max(0,room(p[k]+n[k]*h,p[k+1]+n[k+1]*h,p[k+2]+n[k+2]*h))/h);list[i]=Math.max(0,1-dark/reach.length*1.25)*(.86+.14*n[k+1])}
  for(let times=6;times;times--){
    const sum=new Float32Array(count),many=new Float32Array(count)
    for(let i=0;i<index.length;i+=3){const a=index[i],b=index[i+1],c=index[i+2],v=list[a]+list[b]+list[c];sum[a]+=v;sum[b]+=v;sum[c]+=v;many[a]+=3;many[b]+=3;many[c]+=3}
    list=sum.map((v,i)=>many[i]?v/many[i]:list[i])
  }
  return list
}
/** Evens out the light on the skin: each point takes the mean direction of its neighbours. */
function even(normal,index,times){
  for(;times;times--){
    const sum=new Float32Array(normal.length)
    for(let i=0;i<index.length;i+=3){const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3;for(let k=0;k<3;k++){const v=normal[a+k]+normal[b+k]+normal[c+k];sum[a+k]+=v;sum[b+k]+=v;sum[c+k]+=v}}
    for(let i=0;i<sum.length;i+=3){const l=1/(Math.hypot(sum[i],sum[i+1],sum[i+2])||1);normal[i]=sum[i]*l;normal[i+1]=sum[i+1]*l;normal[i+2]=sum[i+2]*l}
  }
  return normal
}
/** The colour around a point: on wet skin without hair the edge of a patch would show the steps of the net. */
function blend(paint,x,y,z,c,up,d){
  const base=c.clone(),q=new T.Color;c.setRGB(0,0,0)
  for(const [i,j,k] of [[0,0,0],[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]]){paint(x+i*d,y+j*d,z+k*d,q.copy(base),up);c.add(q)}
  c.multiplyScalar(.2)
}
function net(lines,parts,names,low,high,step,paint,soft,mouth,keep){
  low=low.map(v=>v-step*3);high=high.map(v=>v+step*3)
  const B=8,[nx,ny,nz]=high.map((h,c)=>(Math.ceil(((h-low[c])/step+1)/B))*B),by=ny/B,bz=nz/B,field=new Float32Array(nx*ny*nz),around=new Array(nx/B*by*bz)
  // Within a chain the nearest stretch counts, chains melt into each other. Only blocks that the skin passes are looked at point by point.
  const R=(B-1)/2*step*Math.sqrt(3),far=new Float32Array(parts.length)
  const melt=(list,x,y,z)=>{
    let e=9
    for(const line of list){
      let d=9;for(const s of line){const v=near(s,x,y,z);if(v<d)d=v}
      const k=line[0].k;if(line[0].cut){const h=Math.max(0,k-Math.abs(e+d));e=Math.max(e,-d)+h*h/(4*k)}else{const h=Math.max(0,k-Math.abs(d-e));e=Math.min(d,e)-h*h/(4*k)}
    }
    return e
  }
  for(let i=0,q=0;i<nx;i+=B)for(let j=0;j<ny;j+=B)for(let m=0;m<nz;m+=B,q++){
    const x=low[0]+(i+3.5)*step,y=low[1]+(j+3.5)*step,z=low[2]+(m+3.5)*step,list=[];let n=0,least=1e9
    for(const line of lines){
      let d=1e9;const from=n;for(const s of line){const v=near(s,x,y,z);far[n++]=v;if(v<d)d=v}
      if(!line[0].cut)least=Math.min(least,d)
      if(d<line[0].k+R*2.2)list.push(line.filter((s,o)=>far[from+o]<=d+R*2.2))
    }
    const e=melt(list,x,y,z),out=Math.abs(e)>R*1.25+step*2
    if(!out)around[q]=parts.filter((s,o)=>(s.cut?far[o]<R*1.2+step*2:far[o]<least+R*2.2+(s.k*.35+step*.8)*6))
    for(let u=i;u<i+B;u++)for(let v=j;v<j+B;v++)for(let w=m,o=(u*ny+v)*nz+m;w<m+B;w++,o++)field[o]=out?e:melt(list,low[0]+u*step,low[1]+v*step,low[2]+w*step)
  }
  // Surface nets: one point in each cell that the skin passes.
  const at=new Int32Array(nx*ny*nz).fill(-1),pos=[],index=[],where=[],corner=[0,1,nz,nz+1,ny*nz,ny*nz+1,ny*nz+nz,ny*nz+nz+1],edges=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]]
  for(let i=0;i<nx-1;i++)for(let j=0;j<ny-1;j++)for(let m=0;m<nz-1;m++){
    const o=(i*ny+j)*nz+m;let inside=0;for(let c=0;c<8;c++)if(field[o+corner[c]]<0)inside|=1<<c
    if(!inside||inside===255)continue
    let x=0,y=0,z=0,n=0
    for(const [a,b] of edges){if((inside>>a&1)===(inside>>b&1))continue;const u=field[o+corner[a]],v=field[o+corner[b]],t=u/(u-v),mix=bit=>(a&bit?1:0)*(1-t)+(b&bit?1:0)*t;x+=mix(4);y+=mix(2);z+=mix(1);n++}
    where.push(around[((i>>3)*by+(j>>3))*bz+(m>>3)]);at[o]=pos.length/3;pos.push(low[0]+(i+x/n)*step,low[1]+(j+y/n)*step,low[2]+(m+z/n)*step)
  }
  const quad=(a,b,c,d,turn)=>turn?index.push(a,c,b,b,c,d):index.push(a,b,c,b,d,c)
  for(let i=1;i<nx-1;i++)for(let j=1;j<ny-1;j++)for(let m=1;m<nz-1;m++){
    const o=(i*ny+j)*nz+m,v=field[o]<0
    if(v!==field[o+ny*nz]<0)quad(at[o-nz-1],at[o-nz],at[o-1],at[o],v)
    if(v!==field[o+nz]<0)quad(at[o-ny*nz-1],at[o-1],at[o-ny*nz],at[o],v)
    if(v!==field[o+1]<0)quad(at[o-ny*nz-nz],at[o-ny*nz],at[o-nz],at[o],v)
  }
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals()
  let normal=even(g.attributes.normal.array,index,soft),position=g.attributes.position.array,faces=index,own=where
  if(keep){
    const to=new Int32Array(where.length).fill(-1),p=[],q=[];faces=[];own=[]
    for(let i=0;i<index.length;i+=3){
      const t=[index[i],index[i+1],index[i+2]],mid=c=>(pos[t[0]*3+c]+pos[t[1]*3+c]+pos[t[2]*3+c])/3
      if(keep(mid(0),mid(1),mid(2)))for(const v of t){if(to[v]<0){to[v]=own.length;own.push(where[v]);for(let c=0;c<3;c++){p.push(pos[v*3+c]);q.push(normal[v*3+c])}}faces.push(to[v])}
    }
    position=new Float32Array(p);normal=new Float32Array(q)
  }
  const n=own.length,colours=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4),c=new T.Color,weights=new Float32Array(names.length),skull=names.indexOf('head'),chin=names.indexOf('jaw'),lip=new Uint8Array(n)
  for(let i=0;i<n;i++){
    const x=position[i*3],y=position[i*3+1],z=position[i*3+2],list=own[i]||parts;weights.fill(0);let sum=0;c.setRGB(0,0,0)
    let least=1e9;for(let p=0;p<list.length;p++){const d=near(list[p],x,y,z);far[p]=list[p].cut?Math.abs(d):Math.max(0,d);if(far[p]<least&&!list[p].cut)least=far[p]}
    for(let p=0;p<list.length;p++){const s=list[p],w=(s.cut?1.6:1)*Math.exp((least-far[p])/(s.k*.35+step*(s.cut?.5:.8)));if(w<1e-3)continue;weights[s.bone]+=w;c.r+=s.colour.r*w;c.g+=s.colour.g*w;c.b+=s.colour.b*w;sum+=w}
    c.multiplyScalar(1/(sum||1));paint&&(soft>1?blend(paint,x,y,z,c,normal[i*3+1],step*.6):paint(x,y,z,c,normal[i*3+1]));colours.set([c.r,c.g,c.b],i*3)
    if(mouth){
      let m=0;while(m<mouth.length-2&&x>mouth[m+1][0])m++
      const [ax,ay]=mouth[m],[bx,by]=mouth[m+1],u=Math.max(0,Math.min(1,(x-mouth[0][0])/(mouth.at(-1)[0]-mouth[0][0])*5)),h=weights[skull],j=weights[chin],down=y<ay+(by-ay)*Math.min(1,(x-ax)/(bx-ax))?1:0
      weights[skull]=h*(1-u)+(h+j)*u*(1-down);weights[chin]=j*(1-u)+(h+j)*u*down;if(u===1)lip[i]=1+down
    }
    let all=0;const best=[]
    for(let k=0;k<4;k++){let b=0;for(let q=1;q<weights.length;q++)if(weights[q]>weights[b])b=q;best.push([b,weights[b]]);all+=weights[b];weights[b]=0}
    best.forEach(([b,w],k)=>{si[i*4+k]=b;sw[i*4+k]=all?w/all:k?0:1})
  }
  // No skin from lip to lip.
  if(mouth)faces=faces.filter((_,i)=>{const o=i-i%3,a=lip[faces[o]]|lip[faces[o+1]]|lip[faces[o+2]];return a!==3})
    const room=(x,y,z)=>{
    const u=(x-low[0])/step,v=(y-low[1])/step,w=(z-low[2])/step,i=Math.floor(u),j=Math.floor(v),m=Math.floor(w);if(i<0||j<0||m<0||i>nx-2||j>ny-2||m>nz-2)return 9
    const a=u-i,b=v-j,c=w-m,o=(i*ny+j)*nz+m,at=o=>(field[o]*(1-c)+field[o+1]*c)*(1-b)+(field[o+nz]*(1-c)+field[o+nz+1]*c)*b
    return at(o)*(1-a)+at(o+ny*nz)*a
  }
  return {room,position,normal,color:colours,skinIndex:si,skinWeight:sw,index:faces}
}
// Finer detail of the same kind comes in when one looks closely.
export const noise=`
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float crack(vec3 p,float w){return smoothstep(0.,w,abs(n3(p)-.5));}`
// Height of the coat above the skin at a point p, for its bumps and shades.
export const relief={
  fur:'float coat(vec3 p){vec3 q=p+n3(p*.3)*1.5;return n3(q*vec3(.28,1.,1.))*.4+n3(q*vec3(.6,2.4,2.4))*.35+n3(q*vec3(1.1,5.,5.))*.25;}',
  wool:'float coat(vec3 p){return n3(p*.55)*.65+n3(p*1.7)*.35;}',
  shaggy:'float coat(vec3 p){float w=n3(p*.22);return n3(p*vec3(1.,.13,1.)+w*2.)*.7+n3(p*vec3(3.,.3,3.))*.3;}',
  hide:'float coat(vec3 p){vec3 q=p+vec3(n3(p*.35),n3(p*.35+9.),n3(p*.35+21.))*2.4;return crack(q*vec3(.3,.75,.5),.2)*.24+crack(q*vec3(1.1,.8,.9)+4.,.3)*.2+crack(q*2.3,.4)*.16+n3(p*4.)*.12+n3(p*.18)*.28;}',
  scale:'float coat(vec3 p){vec3 q=p*1.15,i=floor(q);float a=9.,b=9.;for(int k=0;k<27;k++){vec3 c=i+vec3(float(k%3)-1.,float((k/3)%3)-1.,float(k/9)-1.),d=c+.5+.38*(vec3(h3(c),h3(c+7.),h3(c+13.))-.5)*2.-q;float l=dot(d,d);if(l<a){b=a;a=l;}else if(l<b)b=l;}return smoothstep(.0,.28,sqrt(b)-sqrt(a))*.6+n3(p*.2)*.25+n3(p*3.)*.15;}',
  feather:'float coat(vec3 p){vec3 q=p*vec3(.42,1.,1.)+vec3(0.,.35,.2)*n3(p*.25);vec3 i=floor(q);float a=9.,b=9.,lie=0.;for(int k=0;k<27;k++){vec3 c=i+vec3(float(k%3)-1.,float((k/3)%3)-1.,float(k/9)-1.),d=c+.5+.3*(vec3(h3(c),h3(c+7.),h3(c+13.))-.5)*2.-q;float l=dot(d,d);if(l<a){b=a;a=l;lie=d.x;}else if(l<b)b=l;}return smoothstep(0.,.3,sqrt(b)-sqrt(a))*.14+clamp(.5+lie*.7,0.,1.)*.46+n3(p*vec3(1.,6.,6.))*.26+.07;}',
  wet:'float coat(vec3 p){return n3(p*.2)*.5+n3(p*.05)*.5;}'
}
/** kind and size of the coat: size is the width of a hair tuft or scale in metres. */
export function coatOf({kind='fur',size=.012,rough=kind==='wet'?.32:kind==='hide'||kind==='scale'?.68:.86,deep=1}={}){
  const m=new T.MeshPhysicalMaterial({vertexColors:true,color:new T.Color(.72,.72,.72),roughness:rough,sheen:kind==='fur'||kind==='wool'||kind==='shaggy'?.35:0,sheenRoughness:.5,sheenColor:new T.Color('#cdbfae'),clearcoat:kind==='wet'?.4:0,clearcoatRoughness:.3})
  m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRest;varying mat3 vBent;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;vBent=normalMatrix;')
      .replace('#include <skinnormal_vertex>',`#include <skinnormal_vertex>\n#ifdef USE_SKINNING\nvBent=normalMatrix*mat3(skinMatrix);\n#endif`).replace('#include <begin_vertex>','#include <begin_vertex>\n#ifndef USE_SKINNING\nvBent=normalMatrix;\n#endif').replace('vBent=normalMatrix;\n#ifndef','#ifndef')
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vRest;varying mat3 vBent;float coatHigh,coatFar,fineFar;vec3 coatAt;${noise}${relief[kind]}`)
      .replace('#include <color_fragment>',`#include <color_fragment>\ncoatAt=vRest/${size.toFixed(5)};coatFar=1.-smoothstep(.45,2.,length(fwidth(coatAt)));coatHigh=mix(.5,coat(coatAt),coatFar);fineFar=1.-smoothstep(.45,1.8,length(fwidth(coatAt*4.7)));if(fineFar>.02)coatHigh+=(coat(coatAt*4.7)-.5)*.42*fineFar;diffuseColor.rgb*=${kind==='wet'?'.92+.16':'.66+.62'}*coatHigh;`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        if(coatFar>.02){vec3 slope=vec3(coat(coatAt+vec3(.2,0,0)),coat(coatAt+vec3(0,.2,0)),coat(coatAt+vec3(0,0,.2)))-coat(coatAt);if(fineFar>.02){vec3 f=coatAt*4.7;slope+=(vec3(coat(f+vec3(.2,0,0)),coat(f+vec3(0,.2,0)),coat(f+vec3(0,0,.2)))-coat(f))*.6*fineFar;}vec3 lean=vBent*slope*${((kind==='wet'?.4:kind==='feather'?.9:kind==='fur'?1.1:1.7)*deep).toFixed(3)}*coatFar;normal=normalize(normal-lean+normal*dot(normal,lean));}`)
  }
  m.customProgramCacheKey=()=>['coat',kind,size,deep].join()
  return m
}
/** A horn, tusk or claw along points [x,y,z,radius]. */
export function horn(points,round=10,steps=26){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),frames=curve.computeFrenetFrames(steps),pos=[],index=[]
  for(let i=0;i<=steps;i++){
    const t=i/steps,p=curve.getPoint(t),f=t*(points.length-1),k=Math.min(points.length-2,Math.floor(f)),r=points[k][3]+(points[k+1][3]-points[k][3])*(f-k)
    // Frames go by length of arc, points by their count. For horns this is close enough.
    for(let j=0;j<round;j++){const a=j/round*2*Math.PI;p.clone().addScaledVector(frames.normals[i],Math.cos(a)*r).addScaledVector(frames.binormals[i],Math.sin(a)*r).toArray(pos,pos.length)}
    if(i<steps)for(let j=0;j<round;j++){const a=i*round+j,b=i*round+(j+1)%round;index.push(a,b,a+round,b,b+round,a+round)}
  }
  const end=(i,turn)=>{const o=pos.length/3;curve.getPoint(i/steps).toArray(pos,pos.length);for(let j=0;j<round;j++){const a=i*round+j,b=i*round+(j+1)%round;turn?index.push(o,b,a):index.push(o,a,b)}}
  end(0,true);end(steps,false)
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals();return g
}
export const orb=(x,y,z,r,sx=1,sy=1,sz=1)=>new T.SphereGeometry(r,18,12).scale(sx,sy,sz).translate(x,y,z)
/** A flat thing such as a wing, ear, fin or plate: outline [u,v] in the plane of along and up, starting at at. It grows thinner away from its root. */
export function leaf(outline,at,along,up,thick=.01,smooth=true){
  const shape=new T.Shape;if(smooth){shape.moveTo(...outline[0]);shape.splineThru(outline.slice(1).map(p=>new T.Vector2(...p)))}else outline.forEach((p,i)=>shape[i?'lineTo':'moveTo'](...p))
  const g=new T.ExtrudeGeometry(shape,{depth:thick,bevelEnabled:true,bevelSize:thick*.5,bevelThickness:thick*.4,bevelSegments:2,curveSegments:6}).translate(0,0,-thick/2),p=g.attributes.position,most=Math.max(...outline.map(o=>Math.abs(o[1])))
  for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)*(1-.72*Math.min(1,Math.abs(p.getY(i))/most)))
  const a=new T.Vector3(...along).normalize(),n=new T.Vector3().crossVectors(a,new T.Vector3(...up)).normalize(),u=new T.Vector3().crossVectors(n,a)
  return g.applyMatrix4(new T.Matrix4().makeBasis(a,u,n).setPosition(...at))
}
/** Height of the upper edge of chains at x, also in the gaps between them. */
export function topAt(x,...chains){
  const l=chains.flat().sort((a,b)=>a[0]-b[0]),i=Math.max(1,Math.min(l.length-1,l.findIndex(p=>p[0]>x)<0?l.length-1:l.findIndex(p=>p[0]>x))),a=l[i-1],b=l[i],t=Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0]||1)))
  return a[1]+a[3]+(b[1]+b[3]-a[1]-a[3])*t
}
/** Eyes with a lid around them. pupil: 'round', 'slit', 'bar' (lies flat, as in horses and sheep) or none for eyes that look all dark. face: where the left one looks. */
export function eyes(bone,x,y,z,r,colour='#1a0f08',{pupil,face=[.4,.12,1],lid='#17110d',lash}={}){
  const way=new T.Vector3(...face).normalize(),turn=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),way),put=(g,far)=>g.applyQuaternion(turn).translate(x+way.x*far,y+way.y*far,z+way.z*far)
  const list=[[bone,orb(x,y,z,r),{colour,rough:.06,both:true}],[bone,put(new T.TorusGeometry(r*.98,r*.27,8,22).scale(1.12,.86,1),r*.34),{colour:lid,rough:.55,both:true}]]
  if(lash)for(let i=0;i<9;i++){const a=(i/8-.5)*2,c=[a*r*1.05,r*(1.02-.35*a*a)],l=r*.75*lash;list.push([bone,put(horn([[...c,0,r*.05],[c[0]+a*l*.3,c[1]+l*.12,l*.6,r*.035],[c[0]+a*l*.45,c[1]+l*.45,l,r*.008]],5,5),r*.45),{colour:lid,rough:.6,both:true}])}
  // The eyelid is half a ball that rests inside the head and turns over the eye for a blink.
  list.push([bone,put(new T.SphereGeometry(r*1.12,16,8,0,2*Math.PI,0,Math.PI/2).rotateX(Math.PI/2),0),{both:true,rough:.8,lid:[x,y,z,way.x,way.y,way.z]}])
  if(pupil)list.push([bone,put(new T.SphereGeometry(r*.5,14,10).scale(pupil==='slit'?.45:pupil==='bar'?1.5:1,pupil==='bar'?.6:1,.5),r*.8),{colour:'#070505',rough:.05,both:true}])
  return list
}
/** An outer ear as a cup, open to where open points: length, width, and round (2.6) or pointed (1.2). */
export function cup(at,long,wide,up,open,round=1.7,curl=1.2){
  const u=new T.Vector3(...up).normalize(),o=new T.Vector3(...open);o.addScaledVector(u,-o.dot(u)).normalize();const side=new T.Vector3().crossVectors(u,o),rows=14,cols=12,make=inner=>{
    const pos=[],index=[]
    for(let i=0;i<=rows;i++){
      const t=i/rows*.985,w=wide/2*(t<.4?.62+.38*Math.sin(t/.4*Math.PI/2):Math.pow(1-Math.pow((t-.4)/.6,round),1/Math.max(1.05,round*.8))),a=curl*(1.25-.45*t),l=long*t
      for(let j=0;j<=cols;j++){const v=(j/cols*2-1)*a,k=w/Math.sin(Math.min(1.5,a)),out=-(Math.cos(v)-Math.cos(a))*k+(inner?wide*.045*(1-(j/cols*2-1)**4):0)
        pos.push(...at.map((p,c)=>p+u.getComponent(c)*l+side.getComponent(c)*Math.sin(v)*k+o.getComponent(c)*out))}
    }
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const p=i*(cols+1)+j,q=p+cols+1;index.push(p,q,p+1,p+1,q,q+1)}
    const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals();return g
  }
  return [make(false),make(true)]
}

/** Colour of the skin at the point of it next to x, y, z. */
function skinAt(g,x,y,z){
  const p=g.attributes.position.array,c=g.attributes.color.array;let best=1e9,at=0
  for(let i=0;i<p.length;i+=3){const d=(p[i]-x)**2+(p[i+1]-y)**2+(p[i+2]-z)**2;if(d<best){best=d;at=i}}
  return '#'+new T.Color(c[at],c[at+1],c[at+2]).getHexString()
}

/**
 * Builds an animal. plan is {bones,chains,extras,coat,move(pose,time,way)}. Gives back {group,names,box,turn(time,way,go)}, go being the special act from 0 to 1.
 * past: seconds since the last call, for smooth changes. shut: how far the eyes are closed, 0 to 1.
 * hairs: how many hairs or feathers stand on the skin, see pelt.js.
 * In move, pose(name,{x,y,z}) bends a bone in radians: z lifts what points forward, y turns it to its left, x rolls. pose.lift(metres) raises the whole.
 */
export function creature(plan,{fine=plan.fine||120,hairs=0}={}){
  const full=both(plan),names=Object.keys(full.bones),geometry=skin(full,names,fine,plan.coat?.paint,plan.sea?7:1,plan.mouth),material=coatOf(plan.coat),bones=names.map(()=>new T.Bone),group=new T.Group
  names.forEach((n,i)=>{const [up,x,y,z]=full.bones[n],p=full.bones[up];bones[i].name=n;bones[i].position.set(x-(p?.[1]||0),y-(p?.[2]||0),z-(p?.[3]||0));if(p)bones[names.indexOf(up)].add(bones[i])})
  const mesh=new T.SkinnedMesh(geometry,material),root=bones[0],rest=bones.map(b=>b.position.clone())
  mesh.add(root);mesh.updateMatrixWorld(true);mesh.bind(new T.Skeleton(bones));mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;group.add(mesh)
  const looks=new Map,lids=[]
  for(let [bone,g,{colour='#ddd',rough=.5,coat,shiny=0,lid}] of full.extras){
    if(lid)colour=skinAt(geometry,lid[0],lid[1]+(plan.coat?.open?.[0]?.[3]||0)*.9,lid[2])
    const key=colour+rough+shiny+JSON.stringify(coat||0);if(!looks.has(key)){const m=coat?coatOf(coat):new T.MeshPhysicalMaterial({roughness:rough,clearcoat:shiny});if(coat)m.vertexColors=false;m.color.set(colour);if(coat)m.color.multiplyScalar(.72);m.side=T.DoubleSide;looks.set(key,m)}
    const [,x,y,z]=full.bones[bone],[a,b,c]=lid||[x,y,z],own=new T.Mesh(g.translate(-a,-b,-c),looks.get(key));own.position.set(a-x,b-y,c-z);own.castShadow=!lid;
    if(lid)lids.push([own,new T.Vector3(-lid[5],0,lid[3]).normalize()])
    bones[names.indexOf(bone)].add(own)
  }
  const pose=(name,{x=0,y=0,z=0})=>{for(const [n,m] of [[name,1],[name+'L',1],[name+'R',-1]]){const i=names.indexOf(n);if(i>=0)bones[i].rotation.set(x*m,y*m,z)}}
  pose.lift=(y,x=0)=>{root.position.set(rest[0].x+x,rest[0].y+y,rest[0].z)}
  pose.slide=(name,x)=>{const i=names.indexOf(name);bones[i].position.x=rest[i].x+x}
  pose.tip=(z,x=0,y=0)=>root.rotation.set(x,y,z)
  const blink=k=>{for(const [lid,axis] of lids){lid.visible=k>.02;lid.quaternion.setFromAxisAngle(axis,(1-k)*Math.PI*.98)}}
  // What a bone does follows what the movement asks for a little later, so that nothing jerks when one movement gives way to another.
  const now=bones.map(()=>new T.Vector3),want=new T.Vector3,chest=bones[Math.max(0,names.indexOf('chest'))],high=new T.Vector3
  const settle=past=>{const k=past?1-Math.exp(-past*16):1;bones.forEach((b,i)=>{want.set(b.rotation.x,b.rotation.y,b.rotation.z);now[i].lerp(want,k);b.rotation.set(now[i].x,now[i].y,now[i].z)});want.copy(root.position);root.position.copy(high.lerp(want,k))}
  plan.move?.(pose,0,0);settle(0);blink(0);group.updateMatrixWorld(true)
  const box=new T.Box3().setFromObject(group,true);mesh.boundingSphere=box.getBoundingSphere(new T.Sphere)
  const hair=hairs&&pelt(mesh,names,plan.coat||{},hairs);if(hair)group.add(hair)
  // Colours are darkened only now, as the pelt finds naked skin by its colour.
  {const c=geometry.attributes.color.array,d=geometry.attributes.shade.array;for(let i=0;i<d.length;i++)for(let k=0;k<3;k++)c[i*3+k]*=.42+.58*d[i]}
  return {group,names,box,turn(time,way,go=0,past=0,shut=0){plan.move?.(pose,time,way,go);settle(past);blink(shut);if(!plan.sea&&!plan.air)chest.scale.z=1+.014*Math.sin(time*1.7);group.updateMatrixWorld(true)}}
}
/**
 * The walk of four legs named fore, foreLow, foreFoot, hind, hindLow, hindFoot. far: how wide the step is, quick: steps a second.
 * on: 0 stands, 1 walks, 2 runs. Light animals gallop, the hind legs and then the fore legs together; heavy ones only walk faster.
 */
export function walk(pose,time,on,{far=.36,quick=1,lift=.02,trot=false,gallop=quick>.65}={}){
  const p=time*quick*2*Math.PI,run=gallop?Math.max(0,on-1):0,mix=(a,b)=>a+(b-a)*run
  on=Math.min(on,1)+Math.max(0,on-1)*(gallop?.45:.15)
  // At rest no leg stands exactly beside the other.
  const rest=1-Math.min(1,on)
  for(const [leg,side,at,s] of [['hind','L',0,.12],['fore','L',mix(trot?.5:.25,.42),-.08],['hind','R',mix(.5,.12),-.13],['fore','R',mix(trot?0:.75,trot?-.46:.54),.1]]){
    const a=p-at*2*Math.PI,swing=Math.max(0,Math.cos(a)),k=on,front=leg==='fore'
    pose(leg+side,{z:k*far*Math.sin(a)+rest*s})
    pose(leg+'Low'+side,{z:k*(front?-1.25:-1.05)*far*swing*(front?1:.9)})
    pose(leg+'Foot'+side,{z:k*(front?-.9:1.1)*far*swing-rest*s})
  }
  pose.lift(k2(p)*lift*on*(1-run)+run*lift*2.2*Math.sin(p-.6));pose.tip(run*.055*Math.sin(p+.5));pose('chest',{z:run*-.09*Math.sin(p+.9)})
}
const k2=p=>Math.abs(Math.sin(p))-.5
