import * as T from 'three'
import {common,shade,finish} from './seaLight.js'

// Coasts, shoals, forts and towns beside a sea battle. Outlines are those of the printed plan.
// The town is filled with invented houses; only its outline, and the spires and forts, stand where the plan has them.
const none=()=>{const t=new T.DataTexture(new Uint8Array(4),1,1);t.needsUpdate=true;return t}

/** Pale water over the shoals, painted into one picture that the sea reads. */
export function shoalsOf(shoals,metres,height){
  const at=new T.Vector4(0,0,1/(1200*metres),1/(height*metres))
  if(!shoals)return {uShoal:{value:none()},uShoalAt:{value:at}}
  const canvas=document.createElement('canvas'),k=.64
  canvas.width=768;canvas.height=Math.round(height*k)
  const c=canvas.getContext('2d')
  c.fillStyle='#000';c.fillRect(0,0,canvas.width,canvas.height)
  c.filter='blur(5px)';c.fillStyle='#fff'
  for(const points of shoals){c.beginPath();for(const [x,y] of points)c.lineTo(x*k,y*k);c.fill()}
  const texture=new T.CanvasTexture(canvas)
  texture.flipY=false
  return {uShoal:{value:texture},uShoalAt:{value:at}}
}

export function seaLand(scene,light,{land=[],towns=[],ground},ships,units,{metres,height}){
  const pos=[],nor=[],col=[],index=[]
  const world=([x,y])=>[(x-600)*metres,(y-height/2)*metres]
  const vertex=(p,n,c)=>(pos.push(...p),nor.push(...n),col.push(...c),pos.length/3-1)
  function quad(a,b,c,d,n,colour){const k=[a,b,c,d].map(p=>vertex(p,n,colour));index.push(k[0],k[1],k[2],k[0],k[2],k[3])}
  /** A flat top with a slope or a wall around it. */
  function mound(points,{low=-1.5,high=2.4,slope=14,top,side}){
    const outer=points.map(world),mid=outer.reduce(([a,b],[x,z])=>[a+x/outer.length,b+z/outer.length],[0,0])
    const area=outer.reduce((s,[x,z],i)=>{const [u,v]=outer[(i+1)%outer.length];return s+x*v-u*z},0),turn=area>0?1:-1
    const inner=outer.map(([x,z],i)=>{
      const [a,b]=outer[(i+outer.length-1)%outer.length],[c,d]=outer[(i+1)%outer.length],l=Math.hypot(c-a,d-b)||1
      return [x-(d-b)/l*slope*turn,z+(c-a)/l*slope*turn]
    })
    const flat=inner.map(([x,z])=>new T.Vector2(x,z)),first=pos.length/3
    for(const [x,z] of inner)vertex([x,high,z],[0,1,0],top)
    for(const f of T.ShapeUtils.triangulateShape(flat,[]))index.push(...f.map(i=>first+i))
    outer.forEach(([x,z],i)=>{
      const j=(i+1)%outer.length,[u,v]=outer[j],l=Math.hypot(u-x,v-z)||1,steep=(high-low)/(slope+.01),n=[(v-z)/l*turn*steep,1,-(u-x)/l*turn*steep],m=Math.hypot(...n)
      quad([x,low,z],[u,low,v],[inner[j][0],high,inner[j][1]],[inner[i][0],high,inner[i][1]],n.map(q=>q/m),side||top)
    })
    return mid
  }
  function house(x,z,a,w,d,h,roof,wall,tile,base=0){
    const c=Math.cos(a),s=Math.sin(a),p=(i,j,k)=>[x+c*i*w/2-s*k*d/2,base+j,z+s*i*w/2+c*k*d/2],g=base?-4:2
    for(const [i,k,u,v] of [[1,1,-1,1],[-1,-1,1,-1],[-1,1,-1,-1],[1,-1,1,1]]){
      const n=i===u?[c*i,0,s*i]:[-s*k,0,c*k]
      quad(p(i,g,k),p(u,g,v),p(u,h,v),p(i,h,k),n,wall)
      if(i===u){const q=[p(i,h,k),p(u,h,v),p(i,h+roof,0)].map(o=>vertex(o,n,wall));index.push(...q)}
    }
    for(const k of [1,-1]){const n=[-s*k*.75,.66,c*k*.75];quad(p(-1,h,k),p(1,h,k),p(1,h+roof,0),p(-1,h+roof,0),n,tile)}
  }
  function spire(x,z,tall,base=0){
    house(x,z,.3,11,11,tall*.5,1,[.4,.24,.17],[.4,.24,.17],base)
    const first=pos.length/3
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2;vertex([x+Math.cos(a)*6.5,base+tall*.5,z+Math.sin(a)*6.5],[Math.cos(a),.25,Math.sin(a)],[.2,.33,.27])}
    const tip=vertex([x,base+tall,z],[0,1,0],[.2,.33,.27])
    for(let i=0;i<8;i++)index.push(first+i,first+(i+1)%8,tip)
  }
  for(const {at,...form} of land)mound(at,{top:[.125,.14,.07],side:[.42,.35,.22],...form})
  // Hills of a drawn chart, one letter a height, see scripts/sea-chart.py.
  let hill=()=>0
  if(ground){
    const {nx,ny,box:[x0,y0,x1,y1],top,data}=ground,first=pos.length/3
    const at=(i,j)=>{const v=data.charCodeAt(Math.max(0,Math.min(ny-1,j))*nx+Math.max(0,Math.min(nx-1,i)))-48,n=v<44?v:v-1;return n?(n/60)**2*top+.8:-9}
    // Ground under a house: the lowest of the four corners around it.
    hill=(x,y)=>{const i=Math.floor((x-x0)/(x1-x0)*(nx-1)),j=Math.floor((y-y0)/(y1-y0)*(ny-1));return Math.max(0,Math.min(at(i,j),at(i+1,j),at(i,j+1),at(i+1,j+1)))}
    const dx=(x1-x0)/(nx-1)*metres,dz=(y1-y0)/(ny-1)*metres
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      const h=at(i,j),n=new T.Vector3((at(i-1,j)-at(i+1,j))/(2*dx),1,(at(i,j-1)-at(i,j+1))/(2*dz)).normalize(),steep=Math.min(1,(1-n.y)*7)
      const [x,z]=world([x0+(x1-x0)*i/(nx-1),y0+(y1-y0)*j/(ny-1)])
      vertex([x,h,z],[n.x,n.y,n.z],[.085+.05*steep,.1+.04*steep,.045+.03*steep])
    }
    for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++)if(Math.max(at(i,j),at(i+1,j),at(i,j+1),at(i+1,j+1))>0){
      const a=first+j*nx+i;index.push(a,a+nx,a+1,a+1,a+nx,a+nx+1)
    }
  }
  let seed=91
  const random=()=>(seed=seed*16807%2147483647)/2147483647
  const inside=(x,y,p)=>{let hit=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit}return hit}
  for(const {at,spires=[],step=24} of towns){
    const xs=at.map(p=>p[0]),ys=at.map(p=>p[1]),gap=step/metres
    for(let y=Math.min(...ys);y<Math.max(...ys);y+=gap)for(let x=Math.min(...xs);x<Math.max(...xs);x+=gap){
      const px=x+(random()-.5)*gap*.3,py=y+(random()-.5)*gap*.3
      if(random()<.2||!inside(px,py,at))continue
      const [u,v]=world([px,py]),shade2=.8+random()*.35,wall=[[.5,.4,.26],[.52,.47,.38],[.43,.25,.16]][Math.floor(random()*3)].map(q=>q*shade2)
      house(u,v,.5+Math.floor(random()*2)*Math.PI/2,step*.62+random()*7,step*.42+random()*3,9+random()*7,4+random()*3,wall,[.33*shade2,.12*shade2,.07*shade2],hill(px,py))
    }
    for(const [x,y,tall] of spires)spire(...world([x,y]),tall,hill(x,y))
  }
  ships.forEach((ship,i)=>{
    if(ship.kind!=='fort')return
    const [,x,y,h]=units[i][3][0],a=h*Math.PI/180,[c,s]=[Math.cos(a),Math.sin(a)],size=ship.size||[60,34]
    const ring=[[-1,-.6],[-.55,-1],[.55,-1],[1,-.6],[1,.6],[.55,1],[-.55,1],[-1,.6]].map(([p,q])=>[x+(p*size[0]*s+q*size[1]*c)/metres,y+(-p*size[0]*c+q*size[1]*s)/metres])
    mound(ring,{low:-2,high:6.5,slope:3,top:[.24,.22,.14],side:[.36,.32,.26]})
  })
  if(!index.length)return {dispose(){}}
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('aColour',new T.Float32BufferAttribute(col,3));g.setIndex(index)
  const mesh=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:light.uniforms,defines:ground?{HILLS:1}:{},
    vertexShader:'attribute vec3 aColour;varying vec3 vWorld,vN,vC;void main(){vWorld=position;vN=normal;vC=aColour;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:`
varying vec3 vWorld,vN,vC;
${common}${shade}
void main(){
  vec4 a=texture2D(uNoise,vWorld.xz*.004),b=texture2D(uNoise,vWorld.xz*.031+vWorld.y*.05);
  vec3 c=vC*(.72+.35*a.z+.25*b.z),n=normalize(vN);
#ifdef HILLS
  // Woods and scrub in patches, bare rock and earth where it is steep.
  vec4 w=texture2D(uNoise,vWorld.xz*.00071+.3),d=texture2D(uNoise,vWorld.xz*.0113+vWorld.y*.013),t=texture2D(uNoise,vWorld.xz*.09+vWorld.y*.06);
  float near=smoothstep(2600.,500.,length(uEye-vWorld));
  // Dry grass and green grass, then trees that stand closer together inside a wood than at its edge.
  c=mix(c,c*vec3(1.45,1.2,.85),smoothstep(.45,.75,w.w*.6+a.w*.4)*.8);
  float scrub=smoothstep(.47,.6,w.z*.45+a.w*.3+d.z*.25+(t.z-.5)*.3*near)*smoothstep(3.,9.,vWorld.y);
  c=mix(c,vec3(.02,.036,.014)*(.55+b.z*.6+(t.z-.35)*1.1*near),scrub*.88);
  c=mix(c,vec3(.2,.175,.13)*(.7+.6*b.x),smoothstep(.93,.8,n.y+(d.z-.5)*.2)*(1.-scrub*.7)*.75);
#endif
  c=mix(c,vec3(.36,.31,.2),smoothstep(1.4,.3,vWorld.y)*.7);
  // Surf runs up and down the beach.
  float reach=.75+.45*sin(uTime*.7+a.z*9.+vWorld.x*.02)+(b.w-.5)*1.1;
  c=mix(c,vec3(.62,.64,.62),smoothstep(reach,reach-.35,vWorld.y)*(.35+.5*b.w)*clamp(uSwell,.35,1.));
  float lit=sunlit(vWorld+n*.4);
  c*=uSunColour*max(dot(n,uSun),0.)*lit+uZenith*.4+uHorizon*.4+flashAt(vWorld)*vec3(.5,.22,.06);
  gl_FragColor=vec4(inHaze(c,vWorld),1.);
  ${finish}
}`}))
  scene.add(mesh)
  return {dispose(){g.dispose();mesh.material.dispose()}}
}
