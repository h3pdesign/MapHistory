import * as T from 'three'

// Animals from a few points: chains of round bodies melt into one skin, which bends with the bones inside it.
// Metres, y up, the head towards +x. What stands at z>0 is mirrored to the other side.
//   chain   [bone,k,colour,[x,y,z,radius,width=1],…]   bone: one name for all, or a list with one name for each stretch. k: how softly it melts
//   bones   {name:[parent,x,y,z]}
//   extras  [bone,geometry,{colour,rough,both}]        hard things: horns, eyes, claws, feathers
//   coat    {kind:'fur'|'hide'|'scale'|'feather'|'wet',size,paint(x,y,z,colour,normal y)}
const sides=[['L',1],['R',-1]]
/** Mirrors bones, chains and extras with a z. */
function both(plan){
  const paired=new Set(Object.entries(plan.bones).filter(([,b])=>b[3]).map(([n])=>n)),bones={},chains=[],extras=[]
  const own=(n,s)=>paired.has(n)?n+s:n
  for(const [n,[up,x,y,z]] of Object.entries(plan.bones))if(z)for(const [s,m] of sides)bones[n+s]=[own(up,s),x,y,z*m];else bones[n]=[up,x,y,0]
  for(const [bone,k,colour,...points] of plan.chains){
    const list=[bone].flat(),two=list.some(n=>paired.has(n))||points.some(p=>p[2])
    for(const [s,m] of two?sides:sides.slice(0,1))chains.push({bones:list.map(n=>own(n,s)),k,colour,points:points.map(([x,y,z,r,w=1])=>[x,y,z*m,r,w])})
  }
  for(const [bone,geometry,look={}] of plan.extras||[]){
    if(!paired.has(bone)&&!look.both){extras.push([bone,geometry,look]);continue}
    const other=geometry.clone().scale(1,1,-1),i=other.index
    if(i){const a=i.array;for(let k=0;k<a.length;k+=3)[a[k],a[k+1]]=[a[k+1],a[k]]}
    else for(const {array:a,itemSize:n} of Object.values(other.attributes))for(let k=0;k<a.length;k+=n*3)for(let c=0;c<n;c++)[a[k+c],a[k+n+c]]=[a[k+n+c],a[k+c]]
    extras.push([own(bone,'L'),geometry,look],[own(bone,'R'),other,look])
  }
  return {bones,chains,extras}
}
const near=(s,x,y,z)=>{
  const {a,d,l}=s,t=Math.max(0,Math.min(1,((x-a[0])*d[0]+(y-a[1])*d[1]+(z-a[2])*d[2])/l)),w=a[4]+(s.b[4]-a[4])*t
  const u=x-a[0]-d[0]*t,v=y-a[1]-d[1]*t,q=(z-a[2]-d[2]*t)/w
  return (Math.sqrt(u*u+v*v+q*q)-a[3]-(s.b[3]-a[3])*t)*Math.min(1,w)
}
/** A smooth line through the points of a chain, in short stretches that know their bone. */
function smooth({bones,k,colour,points},names){
  const list=[],n=points.length,many=n>2?4:1,tint=new T.Color(colour)
  const mix=(i,t,c)=>{const p=points[Math.max(0,i-1)][c],a=points[i][c],b=points[i+1][c],q=points[Math.min(n-1,i+2)][c],v=.5*(2*a+(b-p)*t+(2*p-5*a+4*b-q)*t*t+(3*a-p-3*b+q)*t*t*t);return c===3?Math.max(Math.min(a,b)*.9,Math.min(Math.max(a,b)*1.06,v)):v}
  for(let i=0;i<n-1;i++)for(let m=0;m<many;m++){
    const at=t=>[0,1,2,3,4].map(c=>mix(i,t,c)),a=at(m/many),b=at((m+1)/many),d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]]
    list.push({a,b,d,l:d[0]**2+d[1]**2+d[2]**2||1e-9,k,bone:names.indexOf(bones[Math.min(i,bones.length-1)]),colour:tint})
  }
  return list
}
/** The skin of the plan as a mesh whose points know their bones. fine: cells along its longest side. */
function skin({bones,chains},names,fine,paint){
  const lines=chains.map(chain=>smooth(chain,names)),parts=lines.flat()
  const low=[1e9,1e9,1e9],high=[-1e9,-1e9,-1e9]
  for(const s of parts)for(const p of [s.a,s.b])for(let c=0;c<3;c++){const r=p[3]*(c===2?Math.max(1,p[4]):1);low[c]=Math.min(low[c],p[c]-r);high[c]=Math.max(high[c],p[c]+r)}
  const step=Math.max(...high.map((h,c)=>h-low[c]))/fine,room=step*3+Math.max(...chains.map(c=>c.k))*.5;for(let c=0;c<3;c++){low[c]-=room;high[c]+=room}
  const [nx,ny,nz]=high.map((h,c)=>Math.ceil((h-low[c])/step)+1),field=new Float32Array(nx*ny*nz).fill(9),one=new Float32Array(nx*ny*nz).fill(9)
  // Within a chain the nearest stretch counts, chains melt into each other.
  for(const line of lines){
    const k=line[0].k,all=[[1e9,1e9,1e9],[0,0,0]]
    for(const s of line){
      const from=[],to=[],far=k+step*2
      for(let c=0;c<3;c++){const ra=s.a[3]*(c===2?Math.max(1,s.a[4]):1)+far,rb=s.b[3]*(c===2?Math.max(1,s.b[4]):1)+far;from[c]=Math.max(0,Math.floor((Math.min(s.a[c]-ra,s.b[c]-rb)-low[c])/step));to[c]=Math.min([nx,ny,nz][c]-1,Math.ceil((Math.max(s.a[c]+ra,s.b[c]+rb)-low[c])/step));all[0][c]=Math.min(all[0][c],from[c]);all[1][c]=Math.max(all[1][c],to[c])}
      for(let i=from[0];i<=to[0];i++)for(let j=from[1];j<=to[1];j++)for(let m=from[2],o=(i*ny+j)*nz+m;m<=to[2];m++,o++){const d=near(s,low[0]+i*step,low[1]+j*step,low[2]+m*step);if(d<one[o])one[o]=d}
    }
    for(let i=all[0][0];i<=all[1][0];i++)for(let j=all[0][1];j<=all[1][1];j++)for(let m=all[0][2],o=(i*ny+j)*nz+m;m<=all[1][2];m++,o++){
      const d=one[o];if(d===9)continue
      const e=field[o],h=Math.max(0,k-Math.abs(d-e));field[o]=Math.min(d,e)-h*h/(4*k);one[o]=9
    }
  }
  // Surface nets: one point in each cell that the skin passes.
  const at=new Int32Array(nx*ny*nz).fill(-1),pos=[],index=[],corner=[0,1,nz,nz+1,ny*nz,ny*nz+1,ny*nz+nz,ny*nz+nz+1],edges=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]]
  for(let i=0;i<nx-1;i++)for(let j=0;j<ny-1;j++)for(let m=0;m<nz-1;m++){
    const o=(i*ny+j)*nz+m;let inside=0;for(let c=0;c<8;c++)if(field[o+corner[c]]<0)inside|=1<<c
    if(!inside||inside===255)continue
    let x=0,y=0,z=0,n=0
    for(const [a,b] of edges){if((inside>>a&1)===(inside>>b&1))continue;const u=field[o+corner[a]],v=field[o+corner[b]],t=u/(u-v),mix=bit=>(a&bit?1:0)*(1-t)+(b&bit?1:0)*t;x+=mix(4);y+=mix(2);z+=mix(1);n++}
    at[o]=pos.length/3;pos.push(low[0]+(i+x/n)*step,low[1]+(j+y/n)*step,low[2]+(m+z/n)*step)
  }
  const quad=(a,b,c,d,turn)=>turn?index.push(a,c,b,b,c,d):index.push(a,b,c,b,d,c)
  for(let i=1;i<nx-1;i++)for(let j=1;j<ny-1;j++)for(let m=1;m<nz-1;m++){
    const o=(i*ny+j)*nz+m,v=field[o]<0
    if(v!==field[o+ny*nz]<0)quad(at[o-nz-1],at[o-nz],at[o-1],at[o],v)
    if(v!==field[o+nz]<0)quad(at[o-ny*nz-1],at[o-1],at[o-ny*nz],at[o],v)
    if(v!==field[o+1]<0)quad(at[o-ny*nz-nz],at[o-ny*nz],at[o-nz],at[o],v)
  }
  const n=pos.length/3,g=new T.BufferGeometry,colours=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4)
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals()
  const normal=g.attributes.normal.array,c=new T.Color,weights=new Float32Array(names.length)
  for(let i=0;i<n;i++){
    const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];weights.fill(0);let sum=0;c.setRGB(0,0,0)
    let least=1e9;const far=parts.map(s=>{const d=Math.max(0,near(s,x,y,z));if(d<least)least=d;return d})
    for(let p=0;p<parts.length;p++){const s=parts[p],w=Math.exp((least-far[p])/(s.k*.35+step*.8));if(w<1e-3)continue;weights[s.bone]+=w;c.r+=s.colour.r*w;c.g+=s.colour.g*w;c.b+=s.colour.b*w;sum+=w}
    c.multiplyScalar(1/(sum||1));paint?.(x,y,z,c,normal[i*3+1]);colours.set([c.r,c.g,c.b],i*3)
    let all=0;const best=[]
    for(let k=0;k<4;k++){let b=0;for(let q=1;q<weights.length;q++)if(weights[q]>weights[b])b=q;best.push([b,weights[b]]);all+=weights[b];weights[b]=0}
    best.forEach(([b,w],k)=>{si[i*4+k]=b;sw[i*4+k]=all?w/all:k?0:1})
  }
  g.setAttribute('color',new T.BufferAttribute(colours,3));g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4))
  return g
}
export const noise=`
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float crack(vec3 p,float w){return smoothstep(0.,w,abs(n3(p)-.5));}`
// Height of the coat above the skin at a point p, for its bumps and shades.
const relief={
  fur:'float coat(vec3 p){vec3 q=p+n3(p*.3)*1.5;return n3(q*vec3(.28,1.,1.))*.4+n3(q*vec3(.6,2.4,2.4))*.35+n3(q*vec3(1.1,5.,5.))*.25;}',
  wool:'float coat(vec3 p){return n3(p*.55)*.65+n3(p*1.7)*.35;}',
  shaggy:'float coat(vec3 p){float w=n3(p*.22);return n3(p*vec3(1.,.13,1.)+w*2.)*.7+n3(p*vec3(3.,.3,3.))*.3;}',
  hide:'float coat(vec3 p){vec3 q=p+vec3(n3(p*.35),n3(p*.35+9.),n3(p*.35+21.))*2.4;return crack(q*vec3(.3,.75,.5),.2)*.24+crack(q*vec3(1.1,.8,.9)+4.,.3)*.2+crack(q*2.3,.4)*.16+n3(p*4.)*.12+n3(p*.18)*.28;}',
  scale:'float coat(vec3 p){vec3 q=p*1.15,i=floor(q);float a=9.,b=9.;for(int k=0;k<27;k++){vec3 c=i+vec3(float(k%3)-1.,float((k/3)%3)-1.,float(k/9)-1.),d=c+.5+.38*(vec3(h3(c),h3(c+7.),h3(c+13.))-.5)*2.-q;float l=dot(d,d);if(l<a){b=a;a=l;}else if(l<b)b=l;}return smoothstep(.0,.28,sqrt(b)-sqrt(a))*.6+n3(p*.2)*.25+n3(p*3.)*.15;}',
  feather:'float coat(vec3 p){vec3 q=p*vec3(.45,.7,.7);float r=fract(q.x+n3(q*.8)*.8);return r*.6+n3(p*vec3(.6,3.,3.))*.4;}',
  wet:'float coat(vec3 p){return n3(p*.2)*.5+n3(p*.05)*.5;}'
}
/** kind and size of the coat: size is the width of a hair tuft or scale in metres. */
export function coatOf({kind='fur',size=.012,rough=kind==='wet'?.32:kind==='hide'||kind==='scale'?.68:.86,deep=1}={}){
  const m=new T.MeshPhysicalMaterial({vertexColors:true,color:new T.Color(.72,.72,.72),roughness:rough,sheen:kind==='fur'||kind==='wool'||kind==='shaggy'?.35:0,sheenRoughness:.5,sheenColor:new T.Color('#cdbfae'),clearcoat:kind==='wet'?.4:0,clearcoatRoughness:.3})
  m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRest;varying mat3 vBent;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;vBent=normalMatrix;')
      .replace('#include <skinnormal_vertex>',`#include <skinnormal_vertex>\n#ifdef USE_SKINNING\nvBent=normalMatrix*mat3(skinMatrix);\n#endif`).replace('#include <begin_vertex>','#include <begin_vertex>\n#ifndef USE_SKINNING\nvBent=normalMatrix;\n#endif').replace('vBent=normalMatrix;\n#ifndef','#ifndef')
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vRest;varying mat3 vBent;float coatHigh,coatFar;vec3 coatAt;${noise}${relief[kind]}`)
      .replace('#include <color_fragment>',`#include <color_fragment>\ncoatAt=vRest/${size.toFixed(5)};coatFar=1.-smoothstep(.45,2.,length(fwidth(coatAt)));coatHigh=mix(.5,coat(coatAt),coatFar);diffuseColor.rgb*=${kind==='wet'?'.92+.16':'.66+.62'}*coatHigh;`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        if(coatFar>.02){vec3 slope=vec3(coat(coatAt+vec3(.2,0,0)),coat(coatAt+vec3(0,.2,0)),coat(coatAt+vec3(0,0,.2)))-coat(coatAt);vec3 lean=vBent*slope*${((kind==='wet'?.4:kind==='feather'?.9:kind==='fur'?1.1:1.7)*deep).toFixed(3)}*coatFar;normal=normalize(normal-lean+normal*dot(normal,lean));}`)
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
/** A flat thing such as a wing, ear, fin or plate: outline [u,v] in the plane of along and up, starting at at. */
export function leaf(outline,at,along,up,thick=.01,smooth=true){
  const shape=new T.Shape;if(smooth){shape.moveTo(...outline[0]);shape.splineThru(outline.slice(1).map(p=>new T.Vector2(...p)))}else outline.forEach((p,i)=>shape[i?'lineTo':'moveTo'](...p))
  const g=new T.ExtrudeGeometry(shape,{depth:thick,bevelEnabled:true,bevelSize:thick*.5,bevelThickness:thick*.4,bevelSegments:2,curveSegments:6}).translate(0,0,-thick/2)
  const a=new T.Vector3(...along).normalize(),n=new T.Vector3().crossVectors(a,new T.Vector3(...up)).normalize(),u=new T.Vector3().crossVectors(n,a)
  return g.applyMatrix4(new T.Matrix4().makeBasis(a,u,n).setPosition(...at))
}
/** Height of the upper edge of chains at x, also in the gaps between them. */
export function topAt(x,...chains){
  const l=chains.flat().sort((a,b)=>a[0]-b[0]),i=Math.max(1,Math.min(l.length-1,l.findIndex(p=>p[0]>x)<0?l.length-1:l.findIndex(p=>p[0]>x))),a=l[i-1],b=l[i],t=Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0]||1)))
  return a[1]+a[3]+(b[1]+b[3]-a[1]-a[3])*t
}
/** Eyes with a bright spot, on a head. */
export const eyes=(bone,x,y,z,r,colour='#1a0f08')=>[[bone,orb(x,y,z,r),{colour,rough:.08,both:!0}]]

/**
 * Builds an animal. plan is {bones,chains,extras,coat,move(pose,time,way)}. Gives back {group,names,box,turn(time,way,go)}, go being the special act from 0 to 1.
 * In move, pose(name,{x,y,z}) bends a bone in radians: z lifts what points forward, y turns it to its left, x rolls. pose.lift(metres) raises the whole.
 */
export function creature(plan,{fine=plan.fine||120}={}){
  const full=both(plan),names=Object.keys(full.bones),geometry=skin(full,names,fine,plan.coat?.paint),material=coatOf(plan.coat),bones=names.map(()=>new T.Bone),group=new T.Group
  names.forEach((n,i)=>{const [up,x,y,z]=full.bones[n],p=full.bones[up];bones[i].name=n;bones[i].position.set(x-(p?.[1]||0),y-(p?.[2]||0),z-(p?.[3]||0));if(p)bones[names.indexOf(up)].add(bones[i])})
  const mesh=new T.SkinnedMesh(geometry,material),root=bones[0],rest=bones.map(b=>b.position.clone())
  mesh.add(root);mesh.updateMatrixWorld(true);mesh.bind(new T.Skeleton(bones));mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;group.add(mesh)
  const looks=new Map
  for(const [bone,g,{colour='#ddd',rough=.5,coat,shiny=0}] of full.extras){
    const key=colour+rough+shiny+JSON.stringify(coat||0);if(!looks.has(key)){const m=coat?coatOf(coat):new T.MeshPhysicalMaterial({roughness:rough,clearcoat:shiny});if(coat)m.vertexColors=false;m.color.set(colour);if(coat)m.color.multiplyScalar(.72);m.side=T.DoubleSide;looks.set(key,m)}
    const [,x,y,z]=full.bones[bone],own=new T.Mesh(g.translate(-x,-y,-z),looks.get(key));own.castShadow=true;bones[names.indexOf(bone)].add(own)
  }
  const pose=(name,{x=0,y=0,z=0})=>{for(const [n,m] of [[name,1],[name+'L',1],[name+'R',-1]]){const i=names.indexOf(n);if(i>=0)bones[i].rotation.set(x*m,y*m,z)}}
  pose.lift=(y,x=0)=>{root.position.set(rest[0].x+x,rest[0].y+y,rest[0].z)}
  pose.slide=(name,x)=>{const i=names.indexOf(name);bones[i].position.x=rest[i].x+x}
  pose.tip=(z,x=0,y=0)=>root.rotation.set(x,y,z)
  plan.move?.(pose,0,0);group.updateMatrixWorld(true)
  return {group,names,box:new T.Box3().setFromObject(group,true),turn(time,way,go=0){plan.move?.(pose,time,way,go);group.updateMatrixWorld(true)}}
}
/** The walk of four legs named fore, foreLow, foreFoot, hind, hindLow, hindFoot. far: how wide the step is, quick: steps a second. */
export function walk(pose,time,on,{far=.36,quick=1,lift=.02,trot=false}={}){
  const p=time*quick*2*Math.PI
  for(const [leg,side,at] of [['hind','L',0],['fore','L',trot?.5:.25],['hind','R',.5],['fore','R',trot?0:.75]]){
    const a=p-at*2*Math.PI,swing=Math.max(0,Math.cos(a)),k=on,front=leg==='fore'
    pose(leg+side,{z:k*far*Math.sin(a)})
    pose(leg+'Low'+side,{z:k*(front?-1.25:-1.05)*far*swing*(front?1:.9)})
    pose(leg+'Foot'+side,{z:k*(front?-.9:1.1)*far*swing})
  }
  pose.lift(k2(p)*lift*on)
}
const k2=p=>Math.abs(Math.sin(p))-.5
