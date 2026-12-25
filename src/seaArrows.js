import * as T from 'three'
import {common} from './seaLight.js'

// Arrows and javelins in flight. A shot is written once when it is loosed; the shader carries it along its curve.
export function seaArrows(scene,light,most){
  const g=new T.BufferGeometry(),size={aFrom:4,aGo:4}
  const [from,go]=Object.entries(size).map(([name,n])=>{const a=new T.BufferAttribute(new Float32Array(most*2*n),n).setUsage(T.DynamicDrawUsage);g.setAttribute(name,a);return a})
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(most*6),3))
  // The second point of each line is the tail.
  const tail=new Float32Array(most*2)
  for(let i=1;i<tail.length;i+=2)tail[i]=1
  g.setAttribute('aTail',new T.BufferAttribute(tail,1))
  from.array.fill(-1e6)
  const material=new T.ShaderMaterial({uniforms:light.uniforms,
    vertexShader:`attribute vec4 aFrom,aGo;attribute float aTail;varying vec3 vWorld;
${common}
void main(){
  float s=uTime-aFrom.w;
  if(s<.06||s>aGo.w){gl_Position=vec4(2.,2.,2.,1.);return;}
  s-=aTail*.055;
  vWorld=aFrom.xyz+aGo.xyz*s-vec3(0.,4.9*s*s,0.);
  gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
}`,
    fragmentShader:`varying vec3 vWorld;
${common}
void main(){gl_FragColor=vec4(inHaze(vec3(.05,.04,.03)+uHorizon*.08,vWorld),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`})
  const mesh=new T.LineSegments(g,material)
  mesh.frustumCulled=false
  scene.add(mesh)
  let next=0,changed=false
  return {
    /** From a point to a point, in a high or flat curve, by the time of flight. */
    shoot(a,b,birth,flight){
      const v=[(b[0]-a[0])/flight,(b[1]-a[1])/flight+4.9*flight,(b[2]-a[2])/flight]
      for(const k of [0,1]){from.setXYZW(next*2+k,...a,birth);go.setXYZW(next*2+k,...v,flight)}
      next=(next+1)%most;changed=true
    },
    clear(){from.array.fill(-1e6);changed=true},
    flush(){if(changed)from.needsUpdate=go.needsUpdate=true;changed=false},
    dispose(){g.dispose();material.dispose()}
  }
}
