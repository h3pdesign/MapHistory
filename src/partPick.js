import * as T from 'three'

// Finds the part of a model that lies under a finger and lights it up. The models are drawn once more into a small picture around the point, each part in a colour of its
// own. This costs nothing until the first tap. The marks come from src/partMarks.js, a model without marks counts as one part.
const BODY=new Set(['hull','deck','house','stern','armour','carriage','figure','fuselage','airframe','envelope','bodywork','frame','casing','craft','first','wing']),SMALL=new Set(['rail','rope','wires','rigging','windows','glass','ladder','badge','tools','flag','sail','mast','struts','ammo','fender'])
const CRAFT=new Set(['command','service','capsule','descent','ascent','cabin','rover','first','second','third','boosters','top'])
const place=`
#include <common>
attribute float aPart;uniform float uKeep;
#ifdef MOUNTS
attribute vec4 aMount;
#endif
vec3 placed(){
  vec3 p=position;
  #ifdef MOUNTS
  if(aMount.z<8.){float c=cos(aMount.z),s=sin(aMount.z);p.xz-=aMount.xy;p.xz=vec2(c*p.x-s*p.z,s*p.x+c*p.z)+aMount.xy;}
  #endif
  return p;
}`
const find={vertex:place+`
flat varying vec3 vCode;
void main(){float n=aPart;vCode=vec3(mod(n,256.),mod(floor(n/256.),256.),uKeep)/255.;gl_Position=projectionMatrix*modelViewMatrix*vec4(placed(),1.);}`,fragment:'flat varying vec3 vCode;void main(){gl_FragColor=vec4(vCode,1.);}'}
const glow={vertex:place+`
uniform sampler2D uLit;uniform vec2 uSize;varying float vLit;
void main(){
  vLit=texture2D(uLit,(vec2(mod(aPart,uSize.x),floor(aPart/uSize.x))+.5)/uSize).r;
  gl_Position=vLit>0.?projectionMatrix*modelViewMatrix*vec4(placed(),1.):vec4(2.,2.,2.,1.);
}`,fragment:'uniform vec3 uColour;uniform float uSoft;varying float vLit;void main(){gl_FragColor=vec4(uColour,vLit*uSoft);}'}

const nameOf=(o,body)=>body==='craft'||body==='first'?[o.name,o.parent?.name].find(n=>CRAFT.has(n)):undefined
/** The marks of the parts in a scene, without building anything. */
export function marksIn(source,body){
  const all=new Set()
  source.traverseVisible(o=>{if(o.isMesh)for(const [,mark] of o.geometry.userData.marks||[[0,null]])all.add(mark||nameOf(o,body)||body)})
  return [...all].map(m=>m.kind?m:{kind:m})
}
/** The parts of a scene: {scene, marks, light(strength), dispose()}. scene shows them as numbers, or after light() as a glow over the model. */
function partsOf(source,slot,body){
  const scene=new T.Scene(),marks=[],numbers=new Map(),made=[],lit={value:null},keep={value:slot+1},size=new T.Vector2(256,1)
  const number=mark=>{if(!numbers.has(mark)){numbers.set(mark,marks.length);marks.push(mark)}return numbers.get(mark)}
  const whole={kind:body,n:0},named=new Map(),own=thing=>{made.push(thing);return thing},shapes=new Map(),paints=new Map()
  const paint=(shader,mounts,more)=>own(new T.ShaderMaterial({vertexShader:shader.vertex,fragmentShader:shader.fragment,defines:mounts?{MOUNTS:1}:{},side:T.DoubleSide,toneMapped:false,...more}))
  const uniforms={uKeep:keep,uLit:lit,uSize:{value:size},uColour:{value:new T.Color('#ff7a1a')}}
  const paintsFor=mounts=>{
    if(!paints.has(mounts))paints.set(mounts,{find:paint(find,mounts,{uniforms}),
      near:paint(glow,mounts,{uniforms:{...uniforms,uSoft:{value:1}},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8}),
      // Where something stands in front, the part still shines through a little.
      hidden:paint(glow,mounts,{uniforms:{...uniforms,uSoft:{value:.16}},transparent:true,depthWrite:false,depthFunc:T.GreaterDepth})})
    return paints.get(mounts)
  }
  source.updateMatrixWorld(true)
  source.traverseVisible(o=>{
    if(!o.isMesh||o.material?.colorWrite===false||o.material?.opacity===0)return
    const {geometry}=o,{position,aMount}=geometry.attributes
    if(!position)return
    // Parts of the spacecraft are meshes of their own with a name.
    const name=nameOf(o,body),key=geometry.uuid+(name||'')
    if(!shapes.has(key)){
      const g=own(new T.BufferGeometry()),part=new Uint16Array(position.count),runs=geometry.userData.marks?.length?geometry.userData.marks:[[0,null]]
      if(name&&!named.has(name))named.set(name,{kind:name,n:0})
      runs.forEach(([from,mark],i)=>part.fill(number(mark||named.get(name)||whole),from,runs[i+1]?.[0]))
      if(runs[0][0]>0)part.fill(number(whole),0,runs[0][0])
      g.setAttribute('position',position);g.setAttribute('aPart',new T.BufferAttribute(part,1))
      if(aMount)g.setAttribute('aMount',aMount)
      g.setIndex(geometry.index);g.boundingSphere=geometry.boundingSphere;shapes.set(key,g)
    }
    const mesh=new T.Mesh(shapes.get(key));mesh.userData=paintsFor(!!aMount);mesh.matrixAutoUpdate=false;mesh.matrix.copy(o.matrixWorld);mesh.frustumCulled=false;scene.add(mesh)
  })
  const rows=Math.ceil(marks.length/size.x),light=new Uint8Array(size.x*rows);size.y=rows
  lit.value=own(new T.DataTexture(light,size.x,rows,T.RedFormat));lit.value.needsUpdate=true
  return {
    scene,marks,on:false,
    /** strength(mark) from 0 to 1. */
    light(strength){this.on=false;marks.forEach((m,i)=>{light[i]=strength(m)*255;if(light[i])this.on=true});lit.value.needsUpdate=true},
    use(which){for(const m of scene.children)m.material=m.userData[which]},
    dispose(){made.forEach(m=>m.dispose())}
  }
}
export function partPicker(renderer){
  const REACH=16,wide=REACH*2+1,target=new T.WebGLRenderTarget(wide,wide),pixels=new Uint8Array(wide*wide*4),black=new T.MeshBasicMaterial({color:0,toneMapped:false}),clear=new T.Color()
  return {
    partsOf,
    /** The part at the point x, y of a picture w by h: {slot,mark}, or null. each(render) sets the camera to a model and calls render(slot, camera), ground hides what lies below. */
    pick({x,y,w,h,reach,sets,ground,camera,each}){
      target.viewport.set(REACH-Math.round(x),REACH-Math.round(h-y),w,h);target.scissorTest=false
      const alpha=renderer.getClearAlpha();renderer.getClearColor(clear)
      renderer.setRenderTarget(target);renderer.setClearColor(0,0);renderer.clear()
      const mesh=new T.Mesh(ground.geometry,black),scene=new T.Scene();mesh.matrixAutoUpdate=false;mesh.matrix.copy(ground.matrixWorld);mesh.frustumCulled=false;scene.add(mesh);renderer.render(scene,camera)
      each((slot,own)=>{sets[slot].use('find');renderer.render(sets[slot].scene,own)})
      renderer.readRenderTargetPixels(target,0,0,wide,wide,pixels)
      renderer.setRenderTarget(null);renderer.setClearColor(clear,alpha)
      // A gun near the finger wins against the deck under it, small things only when they are nearly touched.
      let best=null,least=1e9
      for(let i=0;i<wide*wide;i++){
        const [a,b,s]=pixels.subarray(i*4,i*4+3),far=Math.hypot(i%wide-REACH,Math.floor(i/wide)-REACH)
        if(!s||far>reach)continue
        const mark=sets[s-1].marks[a+b*256],cost=far+(BODY.has(mark.kind)?reach*.75:SMALL.has(mark.kind)?reach*.4:0)
        if(cost<least){least=cost;best={slot:s-1,mark}}
      }
      return best
    },
    dispose(){target.dispose();black.dispose()}
  }
}
