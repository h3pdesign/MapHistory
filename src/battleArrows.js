import * as T from 'three'

// Arrows in the air above a battle of the time before gunpowder. The graphics card works out their way from where and when they were let go.
const vertex=`
attribute vec3 iFrom,iTo;attribute vec3 iTime;
uniform float uNow;varying vec3 vC;
void main(){
  // iTime: when it leaves the string, how long it flies, how long it is
  float k=clamp((uNow-iTime.x)/iTime.y,0.,1.),far=distance(iFrom.xz,iTo.xz),top=far*.26;
  vec3 at=mix(iFrom,iTo,k)+vec3(0.,4.*top*k*(1.-k),0.),way=normalize(iTo-iFrom+vec3(0.,4.*top*(1.-2.*k),0.));
  vec3 side=normalize(cross(way,vec3(0.,1.,.001))),up=cross(side,way);
  // It stands in the ground for a while.
  float seen=step(iTime.x,uNow)*(1.-smoothstep(5.,7.,uNow-iTime.x-iTime.y));
  vec3 p=at+(way*position.x+side*position.z+up*position.y)*iTime.z*seen;
  vC=mix(vec3(.2,.14,.09),vec3(.86,.83,.76),step(position.x,-.36));
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
export function flyingArrows(scene,phone){
  const most=phone?220:700,g=new T.InstancedBufferGeometry(),shaft=new T.BufferGeometry()
  // Two crossed blades, wider at the feathers behind
  const p=[],blade=(x0,x1,w)=>{for(const [y,z] of [[w,0],[0,w]])for(const [x,s] of [[x0,-1],[x1,-1],[x1,1],[x0,-1],[x1,1],[x0,1]])p.push(x,y*s,z*s)}
  blade(-.36,.5,.02);blade(-.5,-.361,.055)
  shaft.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('position',shaft.attributes.position)
  const rows=['iFrom','iTo','iTime'].map(name=>{const a=new T.InstancedBufferAttribute(new Float32Array(most*3),3);a.setUsage(T.DynamicDrawUsage);g.setAttribute(name,a);return a}),[from,to,time]=rows
  for(let i=0;i<most;i++)time.setXYZ(i,-1e6,1,0)
  g.instanceCount=0
  const look=new T.ShaderMaterial({uniforms:{uNow:{value:0}},side:T.DoubleSide,vertexShader:vertex,fragmentShader:'varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.);}'}),mesh=new T.Mesh(g,look)
  mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh)
  let next=0,used=0,until=-1e6
  const clear=()=>{for(let i=0;i<most;i++)time.setX(i,-1e6);until=-1e6;used=0;next=0}
  return {
    /** a and b: x, height, z. long: length of an arrow. */
    shoot(a,b,at,long){
      const i=next,flight=.8+Math.hypot(b[0]-a[0],b[2]-a[2])/190
      from.setXYZ(i,...a);to.setXYZ(i,...b);time.setXYZ(i,at,flight,long)
      next=(next+1)%most;used=Math.max(used,i+1);until=Math.max(until,at+flight+7)
      for(const r of rows)r.needsUpdate=true
    },
    clear,
    show(now){mesh.visible=now<until;look.uniforms.uNow.value=now;g.instanceCount=used},
    dispose(){g.dispose();shaft.dispose();look.dispose()}
  }
}
