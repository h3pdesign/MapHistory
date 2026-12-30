import * as T from 'three'

// The light over a city in 3D by the hour: sun or moon, sky, haze, lit windows, lamps, and what the river mirrors. All cities
// share it; a city chooses the hour it opens with (`hour`), the share of its windows that are lit in the evening (`windows`) and
// how bright its street lamps are in a year (`lamps`, none if it says nothing). Every number
// here is a uniform, so the hour can change without a new build.

// By the height of the sun in degrees: colour and strength of sun or moon, of the light from the sky and from the ground,
// the sky above and at its edge, and the warm glow towards the sun. Colours are as they are seen.
const keys=[
  [-16,'#9db6e6',.62,'#3a4d80','#2a3040',.95,'#060b1c','#1b2743','#1b2743',0],
  [-9,'#9db6e6',.45,'#4a5b94','#333648',1.0,'#111d42','#39466c','#6a5570',.35],
  [-4,'#ff8a50',0,'#7482b6','#544a55',1.1,'#2c4577','#8d8296','#e08a5c',.8],
  [0,'#ff8a4c',1.3,'#9ba6cf','#7a6458',1.4,'#456498','#b9a9a6','#f3a468',1],
  [5,'#ffa763',4.2,'#b7bfda','#a07b5a',1.5,'#5a80b2','#d8c6b2','#f9c283',.95],
  [14,'#ffd3a3',3.95,'#c1d6f1','#a18a70',1.52,'#598fca','#dedbd1','#ffe0b5',.57],
  [30,'#ffebd0',3.55,'#c4ddfa','#ad9980',1.62,'#508bcc',null,'#fff0d0',.25],
  [48,'#fff5e5',3.2,'#c8e2ff','#b29f87',1.68,'#4685c9',null,'#fff4dc',.12]
]
const mix=(a,b,t)=>a+(b-a)*t,ink=v=>new T.Color(v),clamp=v=>Math.max(0,Math.min(1,v))
/** Where the sun stands in the middle of May, after the local hour: its height in degrees and the way to it, x east and z south. */
export function sunAt(hour,latitude){
  const p=latitude*Math.PI/180,d=18.8*Math.PI/180,a=(hour-12)*Math.PI/12
  const y=Math.sin(p)*Math.sin(d)+Math.cos(p)*Math.cos(d)*Math.cos(a),x=-Math.cos(d)*Math.sin(a),z=Math.cos(d)*Math.cos(a)*Math.sin(p)-Math.sin(d)*Math.cos(p)
  return {height:Math.asin(y)*180/Math.PI,way:[x,y,z]}
}
/** Everything that the light of an hour consists of. air is the haze of the city by day. */
export function lightAt(hour,latitude,air){
  const {height,way}=sunAt(hour,latitude),i=Math.max(1,keys.findIndex(k=>k[0]>=height)),j=i<1||keys.at(-1)[0]<height?keys.length-1:i,a=keys[j-1],b=keys[j],t=clamp((height-a[0])/(b[0]-a[0]))
  const blend=n=>ink(a[n]||air).lerp(ink(b[n]||air),t),number=n=>mix(a[n],b[n],t)
  // The moon takes over when the sun is well below the edge.
  const moon=height<-4,to=moon?[.42,.62,.66]:[way[0],Math.max(way[1],.045),way[2]],l=Math.hypot(...to)
  const h=(hour+24)%24
  return {height,way:to.map(v=>v/l),moon,sun:blend(1),power:number(2),sky:blend(3),ground:blend(4),fill:number(5),zenith:blend(6),edge:blend(7),glow:blend(8),warm:number(9),
    lit:clamp((5-height)/9),stars:clamp((-6-height)/8),
    // How many of the windows that are lit in the evening still are.
    awake:h>12?clamp((25.2-h)/3.2)*.88+.12:h<4?Math.max(.05,.33-h*.09):clamp((h-3.5)/2)*.7}
}

// A fixed depth offset detached even a small roof from its shadow at street level.
// Express both offsets in shadow texels, then convert depth to the camera's range.
export function cityShadow(reach,resolution,depth){
  const texel=2*reach/resolution
  return {normalBias:texel*1.35,bias:-texel*.38/depth}
}

/** The uniforms that sky, ground and walls share. */
export function lights(){
  const v=value=>({value})
  return {toSun:v(new T.Vector3(-.6,.66,.45)),sunInk:v(ink('#fff')),zenith:v(ink('#fff')),edge:v(ink('#fff')),glow:v(ink('#fff')),warm:v(0),dayAir:v(0),stars:v(0),lit:v(0),awake:v(0),moon:v(0),
    below:v(null),belowAt:v(new T.Matrix4()),belowOn:v(0)}
}
/** Sets lamps, sky and uniforms to an hour. Returns the light. */
export function shine(uniforms,{hour,latitude,air,windows=.4,sun,bounce,hemisphere,fog,reach}){
  const l=lightAt(hour,latitude,air),seen=c=>c.clone().convertLinearToSRGB()
  sun.color.copy(l.sun);sun.intensity=l.power;hemisphere.color.copy(l.sky);hemisphere.groundColor.copy(l.ground);hemisphere.intensity=l.fill
  // Bright ground and sky across from the sun light what lies in the shade from one side, so that columns and mouldings show there.
  if(bounce){const [x,,z]=l.way,c=Math.cos(2.2),d=Math.sin(2.2);bounce.color.copy(l.sky);bounce.intensity=l.fill*mix(.62,.44,clamp((l.height-5)/25));bounce.position.set(x*c-z*d,.3*Math.hypot(x,z)+.05,x*d+z*c)}
  fog.color.copy(l.edge);[fog.near,fog.far]=reach.map(v=>v*mix(.72,1,clamp((l.height+2)/32)))
  uniforms.toSun.value.set(...l.way);uniforms.sunInk.value.copy(seen(l.sun)).multiplyScalar(Math.min(1,l.power/2.4))
  // The sky is not lit, so it takes the colours as they are seen.
  uniforms.zenith.value.copy(seen(l.zenith));uniforms.edge.value.copy(seen(l.edge));uniforms.glow.value.copy(seen(l.glow))
  uniforms.dayAir.value=.14*clamp((l.height-8)/22)
  uniforms.warm.value=l.warm;uniforms.stars.value=l.stars;uniforms.lit.value=l.lit;uniforms.moon.value=l.moon?1:0;uniforms.awake.value=windows*l.awake
  return l
}

const sharedInk='uniform vec3 toSun;uniform vec3 sunInk;uniform vec3 zenith;uniform vec3 edge;uniform vec3 glow;uniform float warm;uniform float dayAir;'
// Water mirrors the sky the more, the flatter the look on it, the sun on its waves, and near the view the city on its banks.
// at is the place in the world; without a picture from below, belowOn is 0.
export const water=`
#include <shadowmask_pars_fragment>
${sharedInk}uniform sampler2D below;uniform mat4 belowAt;uniform float belowOn;
  vec3 mirror(vec3 ink,vec2 p,vec3 at,vec3 eye,float wet){
    float footprint=max(fwidth(p.x),fwidth(p.y));
    if(wet<=0.)return ink;
    float calm=1.-smoothstep(.65,3.,footprint);
    vec2 w=p+vec2(sin(p.y*.043+p.x*.017)*9.,sin(p.x*.037-p.y*.021)*11.);
    vec2 tilt=vec2(sin(w.x*.7+sin(w.y*.31)*1.7)+sin(w.y*1.1+w.x*.4),sin(w.y*.8+sin(w.x*.27)*1.9)+sin(w.x*1.3-w.y*.5))*(.55+.45*sin(p.x*.011+sin(p.y*.017)*2.)*sin(p.y*.013))*.026*calm;
    // Keep broad swells at distance while filtering out fine ripples.
    tilt+=vec2(sin(w.x*.095+w.y*.05),sin(w.y*.081-w.x*.047))*.014*(1.-smoothstep(4.,24.,footprint));
    vec3 side=normalize((viewMatrix*vec4(tilt.x,1.,tilt.y,0.)).xyz),sun=(viewMatrix*vec4(toSun,0.)).xyz;
    float flat_=pow(1.-clamp(dot(side,eye),0.,1.),4.),glint=pow(max(dot(side,normalize(sun+eye)),0.),160.);
    // Reflect the sky at the actual viewing angle. Sunlight stops in the
    // shadow of a quay or bridge, but the sky remains visible there.
    float elevation=clamp(dot(side,eye),0.,1.);
    vec3 up_=mix(pow(edge,vec3(2.2)),pow(zenith,vec3(2.2)),smoothstep(0.,.9,elevation));
    if(glint>.001)glint*=getShadowMask();
    // Light and dark bands follow the sun-facing slopes of the waves.
    float slope=clamp(dot(tilt,toSun.xz),-.09,.09);
    vec3 surface=ink*(1.+slope*1.35)*(.4+.6*clamp(length(sunInk),0.,1.));
    float share=.06+.8*flat_;
    if(belowOn>0.){
      vec4 q=belowAt*vec4(at,1.);vec2 uv=q.xy/q.w+tilt*vec2(.1,.22);
      vec3 seen=vec3(0.);
      for(int i=0;i<5;i++)seen+=texture2D(below,clamp(uv+vec2(tilt.y*.03,(float(i)-2.)*.0045),.002,.998)).rgb*.2;
      vec2 margin=min(uv,1.-uv);
      float coverage=belowOn*smoothstep(0.,.04,min(margin.x,margin.y));
      up_=mix(up_,seen,coverage);share=mix(share,.16+.76*pow(1.-elevation,2.2),coverage);
    }
    return mix(ink,mix(surface,up_,share)+pow(sunInk,vec3(2.2))*glint*(.5+.7*warm)*(.32+.68*calm),wet);
  }
`
// Haze takes the warm colour of the sky where one looks towards a low sun.
export const haze=`
  #ifdef USE_FOG
    {
      // Light aerial perspective separates successive rooflines before the distant fog.
      float far_=smoothstep(fogNear,fogFar,vFogDepth);
      far_+=(1.-far_)*dayAir*smoothstep(80.,3500.,vFogDepth);
      float to_=max(dot(normalize(-vViewPosition),(viewMatrix*vec4(toSun,0.)).xyz),0.);
      gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(fogColor,glow,warm*pow(to_,5.)*.85),far_);
    }
  #endif
`
/** The sky from the haze over the country to the colour above, with thin clouds, and stars at night. Drawn where nothing else stands. */
export function skyOf(uniforms,soil){
  const m=new T.ShaderMaterial({uniforms,depthWrite:false,side:T.BackSide,
    vertexShader:'varying vec3 at;void main(){at=position;gl_Position=(projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.)).xyww;}',
    fragmentShader:`varying vec3 at;uniform float stars;uniform float moon;${sharedInk}${soil}
      void main(){
        vec3 way=normalize(at);
        float up=max(way.y,0.),near_=max(dot(way,toSun),0.);
        vec2 p=way.xz/(up+.09)*1.5;
        float cloud=smoothstep(.5,.85,grain(p)*.5+grain(p*2.3+4.)*.3+grain(p*5.1+9.)*.2)*smoothstep(.02,.2,up);
        vec3 ink=mix(edge,zenith,pow(smoothstep(0.,.75,up),.7));
        // The glow lies along the edge of the sky below the sun, and around it.
        float side=max(dot(normalize(vec3(way.x,.001,way.z)),normalize(vec3(toSun.x,.001,toSun.z))),0.);
        ink=mix(ink,glow,(1.-moon)*warm*(pow(side,3.)*exp(-up*4.5)*.9+.1*exp(-up*7.)));
        vec3 cloudInk=mix(mix(edge,vec3(.95,.95,.93),clamp(1.-warm,0.,1.)*(1.-stars)),glow*1.04,warm*pow(near_,2.)*(1.-moon));
        ink=mix(ink,cloudInk,cloud*mix(.6,.35,stars));
        if(stars>0.){vec3 q=way*170.,c=floor(q);vec3 r=fract(sin(vec3(dot(c,vec3(127.1,311.7,74.7)),dot(c,vec3(269.5,183.3,246.1)),dot(c,vec3(113.5,271.9,124.6))))*43758.5453);
          ink+=stars*step(.988,r.x)*(1.-smoothstep(.0,.32,length(fract(q)-.5-(r-.5)*.4)))*(.35+.65*r.y)*(1.-cloud)*smoothstep(.02,.2,up);}
        float disc=smoothstep(.99985,.9999,dot(way,toSun));
        ink+=mix(sunInk*(pow(near_,24.)*.25+pow(near_,400.)*.5+disc),vec3(.75,.8,.9)*(pow(near_,500.)*.25+smoothstep(.99988,.99992,dot(way,toSun))),moon);
        gl_FragColor=vec4(ink,1.);
      }`
  })
  const mesh=new T.Mesh(new T.SphereGeometry(100,48,24),m)
  mesh.frustumCulled=false;mesh.renderOrder=1
  return mesh
}

/** Street lamps: a flame each, and the light around it on the ground. spots: [x, y, z] of the ground. */
export function lampsOf(uniforms){
  const strength={value:0},all={lit:uniforms.lit,strength,size:{value:1}}
  const flame=new T.Points(new T.BufferGeometry(),new T.ShaderMaterial({uniforms:all,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:'uniform float size;void main(){vec4 p=modelViewMatrix*vec4(position+vec3(0.,4.2,0.),1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(size*3.4/-p.z,1.6,46.);}',
    fragmentShader:'uniform float lit;uniform float strength;void main(){float d=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-d);gl_FragColor=vec4(vec3(1.,.74,.4)*(a*a*.55+smoothstep(.75,1.,a))*lit*strength,1.);}'}))
  const plate=new T.InstancedBufferGeometry(),flat_=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2);plate.index=flat_.index;plate.setAttribute('position',flat_.attributes.position)
  const pool=new T.Mesh(plate,new T.ShaderMaterial({uniforms:all,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,
    vertexShader:'attribute vec3 spot;varying vec2 at;void main(){at=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(spot+position*17.+vec3(0.,.5,0.),1.);}',
    fragmentShader:'varying vec2 at;uniform float lit;uniform float strength;void main(){float a=max(0.,1.-length(at));gl_FragColor=vec4(vec3(1.,.66,.32)*a*a*.6*lit*strength,1.);}'}))
  flame.frustumCulled=pool.frustumCulled=false;flame.renderOrder=pool.renderOrder=2
  const group=new T.Group();group.add(pool,flame);group.visible=false
  return {group,set(spots,power,size){
    strength.value=power;all.size.value=size
    const list=new Float32Array(spots.flat())
    flame.geometry.dispose();flame.geometry=new T.BufferGeometry();flame.geometry.setAttribute('position',new T.BufferAttribute(list,3))
    plate.setAttribute('spot',new T.InstancedBufferAttribute(list,3));plate.instanceCount=spots.length
    group.visible=spots.length>0&&power>0
  }}
}

/** Draws the city from below the water, for its mirror picture. level is the height of the river. */
export function pondOf(uniforms,level){
  let target
  const eye=new T.PerspectiveCamera(),plane=new T.Plane(),q=new T.Vector4(),clip=new T.Vector4(),bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1)
  return {draw(renderer,world,camera,aim){
    const size=renderer.getDrawingBufferSize(new T.Vector2()).multiplyScalar(.5).floor()
    if(!target)target=new T.WebGLRenderTarget(size.x,size.y,{type:T.HalfFloatType,samples:2})
    else if(target.width!==size.x||target.height!==size.y)target.setSize(size.x,size.y)
    eye.copy(camera,false);eye.position.y=2*level-camera.position.y;eye.up.set(0,1,0);eye.lookAt(aim.x,2*level-aim.y,aim.z);eye.updateMatrixWorld()
    // Nothing below the water may stand before the mirror picture.
    plane.setFromNormalAndCoplanarPoint(new T.Vector3(0,1,0),new T.Vector3(0,level+.4,0)).applyMatrix4(eye.matrixWorldInverse)
    clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
    const e=eye.projectionMatrix.elements
    q.set((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14])
    clip.multiplyScalar(2/clip.dot(q));e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1;e[14]=clip.w
    uniforms.belowAt.value.copy(bias).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse)
    uniforms.belowOn.value=0;uniforms.below.value=null
    renderer.setRenderTarget(target);renderer.clear();renderer.render(world,eye);renderer.setRenderTarget(null)
    uniforms.below.value=target.texture;uniforms.belowOn.value=1
  },rest(){uniforms.belowOn.value=0},dispose(){target?.dispose()}}
}
