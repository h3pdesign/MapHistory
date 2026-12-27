import * as T from 'three'

// The trail of foam that a ship leaves on the way she really came, drawn into the picture of foam that the sea reads.
const parts=14,rad=Math.PI/180

/** scene: that of wakes() in seaView.js. uMarksAt: which piece of sea it shows. */
export function wakeTrails(scene,uMarksAt,most){
  const g=new T.BufferGeometry(),pos=new Float32Array(most*(parts+1)*6),how=new Float32Array(most*(parts+1)*6),index=[]
  for(let i=0;i<most;i++)for(let j=0;j<parts;j++){const a=(i*(parts+1)+j)*2;index.push(a,a+1,a+2,a+1,a+3,a+2)}
  const at=new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage),form=new T.BufferAttribute(how,3).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position',at);g.setAttribute('aForm',form);g.setIndex(index)
  const mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:{uMarksAt},transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,
    // aForm: side from -1 to 1, age from 0 to 1, strength
    vertexShader:'attribute vec3 aForm;uniform vec4 uMarksAt;varying vec3 vForm;void main(){vForm=aForm;gl_Position=vec4((position.xy-uMarksAt.xy)*uMarksAt.z*2.,0.,1.);}',
    fragmentShader:`varying vec3 vForm;
void main(){
  float s=abs(vForm.x),old=vForm.y;
  // White water in the middle that dies away, and two lines of foam that run apart.
  float core=smoothstep(mix(.62,.3,old),.05,s)*pow(1.-old,1.5);
  float arms=smoothstep(.2,.02,abs(s-.8))*pow(1.-old,2.)*.5;
  gl_FragColor=vec4(max(core,arms)*vForm.z*smoothstep(0.,.05,old+.03),core*.18,0.,1.);
}`}))
  mesh.frustumCulled=false
  scene.add(mesh)
  let n=0
  return {
    begin(){n=0},
    /** way: where she was, [x, z] from now back into the past. The trail starts at her stern and ends after long metres. */
    add(s,way,{length,beam},strength,long){
      if(n>=most||strength<.03)return
      const back=[-Math.sin(s.h*rad),Math.cos(s.h*rad)],points=[[s.x+back[0]*length*.3,s.z+back[1]*length*.3]]
      let gone=0,k=0,from=points[0],next=way[0]
      // Even steps along the way that she came, straight on where nothing is known.
      for(let j=1;j<=parts;j++){
        let left=long/parts
        while(true){
          while(next&&(next[0]-from[0])*back[0]+(next[1]-from[1])*back[1]<=0&&gone<length)next=way[++k]
          const dx=next?next[0]-from[0]:back[0],dz=next?next[1]-from[1]:back[1],d=next?Math.hypot(dx,dz):Infinity
          if(!next||d>=left){const l=next?d:1;from=[from[0]+dx/l*left,from[1]+dz/l*left];break}
          left-=d;from=next;next=way[++k]
        }
        gone+=long/parts
        points.push(from)
      }
      for(let j=0;j<=parts;j++){
        const a=points[Math.max(0,j-1)],b=points[Math.min(parts,j+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,old=j/parts,wide=beam*(.62+old*long/length*.55),[x,z]=points[j]
        for(const side of [0,1]){
          const o=((n*(parts+1)+j)*2+side)*3,w=(side*2-1)*wide
          pos[o]=x-(b[1]-a[1])/l*w;pos[o+1]=z+(b[0]-a[0])/l*w
          how[o]=side*2-1;how[o+1]=old;how[o+2]=strength
        }
      }
      n++
    },
    end(){
      g.setDrawRange(0,n*parts*6);mesh.visible=n>0
      for(const a of [at,form]){a.clearUpdateRanges();a.addUpdateRange(0,n*(parts+1)*6);a.needsUpdate=true}
    },
    dispose(){g.dispose();mesh.material.dispose()}
  }
}
