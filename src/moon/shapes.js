import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Solids of which the rockets, spacecraft, landers and rovers are put together. Every solid carries its colour in its corners, so that a stage is one mesh.
// build(true, …) gives full detail, build(false, …) round parts with few sides and none of what stands in fine().
export const TAU=2*Math.PI
export const WHITE='#e6e8e5',BLACK='#1f2226',GREY='#9aa1a8',STEEL='#bcc3c9',GOLD='#c9942f',ORANGE='#b5622b',GREEN='#6c7a67',BLUE='#1f3768',FOIL='#a87a2e',RED='#b0342a',DARK='#41464d',BRICK='#84452f',SOOT='#2c2a28',CREAM='#cfc9b6',COPPER='#8d5a3a'
let detail=true
/** Runs a form in full detail or light. */
export function build(full,form){const before=detail;detail=full;try{return form()}finally{detail=before}}
/** Parts that only the full model has. */
export const fine=parts=>detail?parts():[]
const around=n=>detail?n:Math.max(6,Math.round(n*.36))

export function tint(g,colour){
  const c=new T.Color(colour),n=g.attributes.position.count,colours=new Float32Array(n*3)
  for(let i=0;i<n;i++)colours.set([c.r,c.g,c.b],i*3)
  g.setAttribute('color',new T.BufferAttribute(colours,3));g.deleteAttribute('uv')
  if(!g.index)g.setIndex(Array.from({length:n},(_,i)=>i))
  return g
}
export const put=(g,[x=0,y=0,z=0]=[],[a=0,b=0,c=0]=[])=>g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(a,b,c)).setPosition(x,y,z))
/** Moves a list of solids together: turned about y first, then to its place. */
export const move=(parts,at=[0,0,0],turn=[0,0,0],size=1)=>[parts].flat(Infinity).map(g=>g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...at),new T.Quaternion().setFromEuler(new T.Euler(...turn)),new T.Vector3(size,size,size))))
/** A tube or cone from height a to height b. */
export const tube=(a,b,r,top,colour,at=[0,0],sides=40)=>put(tint(new T.CylinderGeometry(top,r,b-a,around(sides)),colour),[at[0],(a+b)/2,at[1]])
/** A tube along any direction, lying about the middle `at`. */
export const drum=(l,r,colour,at,turn=[0,0,0],top=r,sides=24)=>put(tint(new T.CylinderGeometry(top,r,l,around(sides)),colour),at,turn)
export const box=(size,at,colour,turn)=>put(tint(new T.BoxGeometry(...size),colour),at,turn)
export const ball=(r,at,colour,sides=24)=>put(tint(new T.SphereGeometry(r,around(sides),Math.ceil(around(sides)*.7)),colour),at)
/** A round form from rows of [height, radius]. */
export const turned=(rows,colour,at=[0,0,0],turn,sides=40)=>put(tint(new T.LatheGeometry(rows.map(([y,r])=>new T.Vector2(Math.max(r,.0001),y)),around(sides)),colour),at,turn)
export const hoop=(r,thick,at,colour,turn=[Math.PI/2,0,0],sides=48)=>put(tint(new T.TorusGeometry(r,thick,detail?6:4,around(sides)),colour),at,turn)
export function rod(a,b,r,colour,end=r,sides=7){
  const from=new T.Vector3(...a),to=new T.Vector3(...b),line=to.clone().sub(from),g=tint(new T.CylinderGeometry(end,r,line.length(),detail?sides:4),colour)
  return g.applyMatrix4(new T.Matrix4().compose(from.add(to).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),line.normalize()),new T.Vector3(1,1,1)))
}
/** A bent pipe through points. */
export const hose=(points,r,colour,n=8)=>tint(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),points.length*(detail?n:2),r,detail?7:4),colour)
export const ring=(n,make,start=0)=>Array.from({length:n},(_,i)=>make(start+i*TAU/n,i)).flat(Infinity)
/** A thin line around a tube, where two sheets meet. */
export const seam=(y,r,colour=DARK,h=.05)=>fine(()=>[tube(y-h/2,y+h/2,r*1.0035,r*1.0035,colour)])
/** Stiffened sheet with n ribs along it. */
export function ribbed(a,b,r,top,colour,n=60,deep=.02){
  if(!detail)return tube(a,b,r,top,colour)
  const at=[],index=[]
  for(let i=0;i<n;i++)for(const [q,k] of [[0,1],[.38,1],[.5,1+deep],[.88,1+deep]]){const w=(i+q)/n*TAU;for(const [y,s] of [[a,r],[b,top]])at.push(Math.cos(w)*s*k,y,Math.sin(w)*s*k)}
  const m=n*4;for(let i=0;i<m;i++){const p=i*2,q=(i+1)%m*2;index.push(p,p+1,q+1,p,q+1,q,q,m*2,p,p+1,m*2+1,q+1)}
  at.push(0,a,0,0,b,0)
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setIndex(index)
  const flat=g.toNonIndexed();flat.computeVertexNormals();return tint(flat,colour)
}
/** A painted field on a tube, from height a to b, `wide` radians broad about the angle w (0 is +x, a quarter turn +z). */
export function field(a,b,r,w,wide,colour,top=r,at=[0,0]){
  const n=detail?Math.max(2,Math.ceil(wide*8)):Math.max(2,Math.ceil(wide*3)),pos=[],index=[]
  for(let i=0;i<=n;i++){const q=w+wide*(i/n-.5);for(const [y,s] of [[a,r],[b,top]])pos.push(at[0]+Math.cos(q)*s*1.004,y,at[1]+Math.sin(q)*s*1.004);if(i<n){const p=i*2;index.push(p,p+1,p+3,p,p+3,p+2)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals();return tint(g,colour)
}
// Letters of straight strokes on a field 4 wide and 6 high
const strokes={A:[[0,0,0,4.4],[0,4.4,1.4,6],[1.4,6,2.6,6],[2.6,6,4,4.4],[4,4.4,4,0],[0,2.4,4,2.4]],C:[[4,6,1,6],[1,6,0,5],[0,5,0,1],[0,1,1,0],[1,0,4,0]],D:[[0,0,0,6],[0,6,2.8,6],[2.8,6,4,4.8],[4,4.8,4,1.2],[4,1.2,2.8,0],[2.8,0,0,0]],E:[[4,6,0,6],[0,6,0,0],[0,0,4,0],[0,3,3,3]],H:[[0,0,0,6],[4,0,4,6],[0,3,4,3]],I:[[2,0,2,6]],J:[[4,6,4,1],[4,1,3,0],[3,0,1,0],[1,0,0,1]],N:[[0,0,0,6],[0,6,4,0],[4,0,4,6]],O:[[1,0,0,1],[0,1,0,5],[0,5,1,6],[1,6,3,6],[3,6,4,5],[4,5,4,1],[4,1,3,0],[3,0,1,0]],P:[[0,0,0,6],[0,6,4,6],[4,6,4,3],[4,3,0,3]],R:[[0,0,0,6],[0,6,4,6],[4,6,4,3],[4,3,0,3],[1.6,3,4,0]],S:[[4,6,0,6],[0,6,0,3],[0,3,4,3],[4,3,4,0],[4,0,0,0]],T:[[0,6,4,6],[2,6,2,0]],U:[[0,6,0,0],[0,0,4,0],[4,0,4,6]],X:[[0,0,4,6],[0,6,4,0]]}
/** Letters on a tube, one below the other from the height y down, or with `along` lying along it. h: height of a letter. */
export const letters=(word,y,r,w,h,colour,{along=false,at=[0,0]}={})=>fine(()=>{
  const pos=[],index=[],u=h/6,t=u*.55
  ;[...word].forEach((c,i)=>{
    for(const [a,b,d,e] of strokes[c]||[]){
      const l=Math.hypot(d-a,e-b)||1,dx=(d-a)/l,dy=(e-b)/l,first=pos.length/3,n=Math.ceil(l*(dx&&dy?2.4:1))
      // In short pieces, so that they follow the curve
      for(let k=0;k<=n;k++)for(const s of [1,-1]){
        const x=a-dx*.5+(d-a+dx)*k/n,z=b-dy*.5+(e-b+dy)*k/n,px=(x-2)*u-dy*s*t,py=(z-6)*u+dx*s*t,[across,up]=along?[py+3*u,-(px+i*h*1.02)]:[px,py-i*h*1.35],q=w-across/r
        pos.push(at[0]+Math.cos(q)*r*1.006,y+up,at[1]+Math.sin(q)*r*1.006)
      }
      for(let k=0;k<n;k++){const p=first+k*2;index.push(p,p+1,p+3,p,p+3,p+2)}
    }
  })
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals();return [tint(g,colour)]
})
/** Flags on a tube, their upper left corner at the angle w and the height y. */
export const flag=(kind,y,r,w,h,at=[0,0])=>fine(()=>{
  const wide=h*(kind==='usa'?1.9:1.5)/r,strip=(a,b,p,q,c,k=1)=>field(y-h*b,y-h*a,r*(1.001+k*.0012),w-wide*(p+q)/2,wide*(q-p),c,undefined,at)
  if(kind==='usa')return [...Array.from({length:13},(_,i)=>strip(i/13,(i+1)/13,0,1,i%2?WHITE:RED)),strip(0,7/13,0,.4,BLUE,2)]
  if(kind==='japan')return [strip(0,1,0,1,'#f4f4f0'),strip(.28,.72,.36,.64,RED,2)]
  if(kind==='india')return [strip(0,1/3,0,1,'#d9782a'),strip(1/3,2/3,0,1,'#f1f1ea'),strip(2/3,1,0,1,'#2f7a3f')]
  if(kind==='russia')return [strip(0,1/3,0,1,'#f1f1ea'),strip(1/3,2/3,0,1,'#2b4c9b'),strip(2/3,1,0,1,RED)]
  return [strip(0,1,0,1,RED),strip(.15,.4,.1,.3,'#e8c33a',2)]
})
/** The bell of an engine hanging from the height y, r its mouth. */
export const bell=(r,y,h,at=[0,0],colour=DARK)=>[turned([[y,r*.55],[y-h*.12,r*.5],[y-h*.2,r*.3],[y-h*.34,r*.42],[y-h*.55,r*.68],[y-h*.8,r*.9],[y-h,r],[y-h,r*.95],[y-h*.55,r*.62],[y-h*.24,r*.24]],colour,[at[0],0,at[1]],undefined,24),...fine(()=>[.6,.93].map(k=>hoop(r*(.3+.7*k**.75),r*.025,[at[0],y-h*(.22+.76*k),at[1]],STEEL,undefined,20)))]
/** n bells: one in the middle if n is odd, the others in a ring. */
export const bells=(n,out,y,r,{h=r*1.6,colour=DARK,start=Math.PI/4,middle=n%2,pipes=true}={})=>[middle?bell(r,y,h,[0,0],colour):[],ring(n-middle,a=>{const x=Math.cos(a)*out,z=Math.sin(a)*out;return [bell(r,y,h,[x,z],colour),pipes?fine(()=>[ball(r*.34,[x*.72,y-h*.08,z*.72],STEEL,10),hose([[x*.3,y,z*.3],[x*.55,y-h*.2,z*.55],[x*.8,y-h*.24,z*.8]],r*.09,COPPER)]):[]]},start)]
/** A pipe or cable tunnel along a tube at the angle w. */
export const duct=(a,b,r,w,thick,colour,at=[0,0])=>{const x=at[0]+Math.cos(w)*r,z=at[1]+Math.sin(w)*r;return [tube(a,b,thick,thick,colour,[x,z],10),...fine(()=>[tube(b,b+thick*2.4,thick,.01,colour,[x,z],10),tube(a-thick*2,a,.01,thick,colour,[x,z],10)])]}
/** Crossed rods between two rings, as between the stages of Soviet rockets and in rescue towers. */
export const lattice=(a,b,r,top,n,thick,colour,start=0)=>ring(n,(w,i)=>{const p=(q,s,y)=>[Math.cos(q)*s,y,Math.sin(q)*s],v=w+TAU/n;return [rod(p(w,r,a),p(v,top,b),thick,colour,thick,5),rod(p(v,r,a),p(w,top,b),thick,colour,thick,5)]},start)
/** Crinkled foil over a box or drum: every small face looks its own way. */
export function foil(g,colour,rough=.35){
  if(!detail)return tint(g,colour)
  const f=g.toNonIndexed();let seed=17;const roll=()=>(seed=seed*16807%2147483647)/2147483647
  tint(f,colour);const n=f.attributes.normal,c=f.attributes.color
  for(let i=0;i<n.count;i+=3){const t=[0,1,2].map(()=>(roll()-.5)*rough),k=.72+roll()*.5;for(let j=i;j<i+3;j++){const v=new T.Vector3(n.getX(j)+t[0],n.getY(j)+t[1],n.getZ(j)+t[2]).normalize();n.setXYZ(j,v.x,v.y,v.z);c.setXYZ(j,c.getX(j)*k,c.getY(j)*k,c.getZ(j)*k)}}
  return f
}
const cut=n=>detail?n:1
export const foilBox=(size,at,colour=GOLD,turn,rough,step=.034)=>put(foil(new T.BoxGeometry(...size,...size.map(s=>cut(Math.min(13,Math.ceil(s/step))))),colour,rough),at,turn)
export const foilDrum=(a,b,r,top,sides,colour=GOLD,at=[0,0],turn=0,rough)=>put(foil(new T.CylinderGeometry(top,r,b-a,sides*cut(sides<12?5:2),cut(6)),colour,rough),[at[0],(a+b)/2,at[1]],[0,turn,0])
/** A panel of solar cells in its frame, lying in x and y before it is turned. */
export const solar=(w,h,at,turn,nx=Math.round(w/.045),ny=Math.round(h/.045),colour=BLUE)=>[box([w,h,.008],at,detail?'#b9bec2':colour,turn),...fine(()=>{
  const pos=[],col=[],index=[],m=new T.Matrix4().makeRotationFromEuler(new T.Euler(...turn||[0,0,0])).setPosition(...at),v=new T.Vector3(),base=new T.Color(colour);let seed=7
  for(const s of [1,-1])for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
    const k=.8+((seed=seed*16807%2147483647)%100)/250,first=pos.length/3,e=.07
    for(const [a,b] of [[e,e],[1-e,e],[1-e,1-e],[e,1-e]]){v.set(((i+a)/nx-.5)*w*.985,((j+b)/ny-.5)*h*.985,s*.0052).applyMatrix4(m);pos.push(v.x,v.y,v.z);col.push(base.r*k,base.g*k,base.b*k)}
    index.push(...s>0?[first,first+1,first+2,first,first+2,first+3]:[first,first+2,first+1,first,first+3,first+2])
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals();g.setAttribute('color',new T.Float32BufferAttribute(col,3));return [g]
})]
/** A dish of an antenna, open towards +y before it is turned, with the horn on its three legs. */
export const dish=(r,at,turn=[0,0,0],colour=WHITE)=>move([turned([[.42*r,r],[.3*r,r*.84],[.16*r,r*.6],[.05*r,r*.32],[0,.001],[-.03*r,.001],[.02*r,r*.34],[.27*r,r*.86],[.42*r,r]],colour,undefined,undefined,32),drum(r*.2,r*.12,GREY,[0,-.1*r,0],undefined,undefined,12),...fine(()=>[...ring(3,a=>rod([Math.cos(a)*r*.8,r*.28,Math.sin(a)*r*.8],[0,r*.78,0],r*.018,STEEL)),turned([[r*.66,r*.1],[r*.84,r*.05]],STEEL,undefined,undefined,12)])],at,turn)
const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.16,side:T.DoubleSide})
export function solid(name,...parts){
  const list=parts.flat(Infinity),mesh=new T.Mesh(mergeGeometries(list),metal)
  for(const g of list)g.dispose()
  mesh.name=name
  return mesh
}
