import * as T from 'three'
import {common,finish} from './seaLight.js'

// The ground of a land battle in 3D: the map lies over a landscape with fields, woods, water and villages, which
// runs on beyond its edge into the haze. One unit is one unit of the plan, 1200 across. East is +x, south +z, y is up.

/** What ground, trees, houses and troops share: height of the land, mist in the valleys, light and drifting shadows of clouds. */
export const landAir=`
${common}
uniform sampler2D uHeight;
uniform vec2 uSize,uGrid;
uniform float uRise,uMist,uLight,uSnow;
vec2 landAt(vec2 p){
  vec2 k=clamp(p/uSize+.5,0.,1.);
  return textureLod(uHeight,(k*(uGrid-1.)+.5)/uGrid,0.).rg*vec2(uRise,1.);
}
float cloudShade(vec2 p){
  float c=textureLod(uNoise,p*.0011-uWind*uTime*.0035,0.).b*.65+textureLod(uNoise,p*.0031-uWind*uTime*.006,0.).a*.35;
  return 1.-.42*smoothstep(.5,.68,c)*smoothstep(.05,.3,uCloud)*(1.-smoothstep(.6,.95,uCloud));
}
vec3 litBy(vec3 c,vec3 n,float sun){
  vec3 sky=mix(uHorizon*.62+uZenith*.12,uZenith*.62+uHorizon*.5,n.y*.5+.5);
  return c*(uSunColour*max(dot(n,uSun),0.)*sun*.5+sky*.8+uLight);
}
// Mist and haze before a place: what is left of its colour, then the colour that is added. Worked out for corners, not for pixels.
// low says how deep the ground lies below the land around it.
float airTo(vec3 w,float low,float above,out vec3 add){
  vec3 d=w-uEye;float far=length(d),m=0.;
  if(uMist>.01){
    float wisps=textureLod(uNoise,w.xz*.004-uWind*uTime*.0016,3.).b*.6+textureLod(uNoise,w.xz*.013-uWind*uTime*.003,3.).a*.4;
    m=clamp(uMist*smoothstep(-.25,.95,low+(wisps-.5)*1.3)*exp(-above*.09)*smoothstep(10.,240.,far),0.,.86);
  }
  float k=1.-exp(-pow(far*(.000035+.00013*uHaze)/(1.+uEye.y/700.),1.25));
  add=mix((uHorizon*.75+uZenith*.2+uSunColour*.09)*m,skyColour(vec3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
  return (1.-m)*(1.-k);
}
`
/** Every small thing throws its own shadow: its shape laid down on the ground, away from the sun. */
export const castShadow=`
vec3 laidDown(vec3 p,float ground){
  float h=max(p.y-ground,0.);
  vec2 q=p.xz-uSun.xz/max(uSun.y,.3)*h;
  return vec3(q.x,landAt(q).x+.05,q.y);
}
`
export const shadowMaterial=(uniforms,vertexShader)=>new T.ShaderMaterial({uniforms,vertexShader,
  fragmentShader:`${landAir}
void main(){gl_FragColor=vec4(.03,.04,.07,.42*clamp(dot(uSunColour,vec3(.33))*.55,.12,1.)*(1.-.75*smoothstep(.45,.95,uCloud)));}`,
  transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,
  // Where shadows cross, the ground darkens only once.
  stencilWrite:true,stencilFunc:T.NotEqualStencilFunc,stencilRef:1,stencilZPass:T.ReplaceStencilOp})

// Grass, stubble or second crop, ploughed earth, floor of the woods, rock: colours by season.
const seasons={
  spring:['#6b8f3c','#8fa04c','#86694a','#3f5229','#8d8468'],summer:['#71903f','#c2a94f','#94784c','#3d5029','#94896b'],
  autumn:['#7d8442','#a88b48','#6f563e','#5f4f2c','#867a64'],winter:['#7f7c4c','#9a8650','#675140','#4c4430','#7f7769'],
  desert:['#c4a877','#d2b98a','#b99a68','#7f8748','#a98d66']
}
const colours=season=>seasons[season].map(c=>new T.Color(c))

export function groundMaterial(light,{season,shore=0}){
  const uniforms={...light.uniforms,chart:{value:null},cover:{value:null},uGround:{value:null},uDetail:{value:1},uWhole:{value:null},uTurn:{value:new T.Matrix3()},uPaper:{value:.8},uSeason:{value:colours(season)},uDry:{value:season==='desert'?1:0},uIce:{value:0},uShore:{value:shore/1200},uField:{value:14},uPhoto:{value:null},uReal:{value:0},
    uContours:{value:0},uInterval:{value:10},uMetres:{value:1},uLow:{value:0},tonePaper:{value:new T.Vector3()},toneInk:{value:new T.Vector3()},toneColour:{value:-1},dim:{value:1},sharpen:{value:0}}
  // Fields, woods, sand and snow. For the map they are painted once into a picture, beyond its edge they are plain enough to be drawn each time.
  const nature=`
uniform sampler2D cover;
uniform vec3 uSeason[5];
uniform float uDry,uShore,uField;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
// what: woods, houses, water of the place at. a is the water.
vec4 nature(vec2 p,vec2 at,vec3 what,float steep,float out1){
  vec4 broad=texture2D(uNoise,p*.0043),fine=texture2D(uNoise,p*.031);
  vec3 grass=mix(uSeason[0],uSeason[1],smoothstep(.35,.7,broad.b)*.5),c=grass;
  float patches=(1.-uDry*.75)*(1.-smoothstep(0.,700.,out1));
  if(patches>0.){
    vec2 q=mat2(.86,.5,-.5,.86)*p/uField*vec2(.62,1.25)+(texture2D(uNoise,p*.0016).ba-.5)*1.2;
    q.x+=floor(q.y)*.37;
    float field=hash(floor(q)),tilth=hash(floor(q)+7.);
    vec2 edge=abs(fract(q)-.5);
    c=mix(grass,mix(grass*(.84+.32*tilth),field<.3?uSeason[1]:uSeason[2],field<.3?.46:field<.42?.38:0.),patches);
    c*=mix(1.,.8,smoothstep(.46,.49,max(edge.x,edge.y))*patches);
  }
  c*=.86+.3*fine.b;
  c=mix(c,uSeason[4]*(.7+.6*broad.a),steep*.8);
  float wood=smoothstep(.25,.6,what.r+(fine.a-.5)*.25);
  // A beach: the ground up to uShore south of the sea
  if(uShore>0.&&out1<30.){
    float sea=0.;
    for(float k=1.;k<6.;k++)sea=max(sea,texture2D(cover,at+vec2(.12*k,.34*k)*uShore*(.85+.3*fine.a)).b);
    float sand=smoothstep(.4,.6,sea)*(1.-steep*.6);
    c=mix(c,vec3(.60,.50,.35)*(.82+.3*fine.a)*mix(1.,.72,smoothstep(.4,.6,texture2D(cover,at+vec2(0.,uShore*.7)).b)),sand);
  }
  c=mix(c,uSeason[3]*(.75+.5*fine.a),wood*.85);
  c=mix(c,uSeason[2]*1.05,smoothstep(.2,.6,what.g)*.6);
  return vec4(mix(c,vec3(.74,.79,.86)*(.9+.2*fine.b),uSnow*(1.-steep*.7)*(1.-wood*.45)*smoothstep(-.1,.25,uSnow-.6*(1.-fine.b)*.5+.15)),what.b);
}
`
  const painted=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,vertexShader:'varying vec2 vPlan;void main(){vPlan=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
varying vec2 vPlan;
uniform mat3 uTurn;
uniform sampler2D uPhoto;
uniform float uReal;
${landAir}${nature}
void main(){
  vec2 p=vec2(vPlan.x-.5,.5-vPlan.y)*uSize,e=vec2(uSize.x/(uGrid.x-1.),0.);
  float up=normalize(vec3(landAt(p-e).x-landAt(p+e).x,2.*e.x,landAt(p-e.yx).x-landAt(p+e.yx).x)).y;
  vec2 at=(uTurn*vec3(vPlan,1.)).xy;
  vec4 c=nature(p,at,texture2D(cover,at).rgb,smoothstep(.72,.5,up),0.);
  // Where an air photo shows the real fields, nothing is invented.
  if(uReal>.5){vec3 real=texture2D(uPhoto,at).rgb;c.rgb=pow(real,vec3(2.2))*(.93+.14*texture2D(uNoise,p*.031).b);}
  gl_FragColor=vec4(sqrt(c.rgb),c.a);
}`})
  // The map in the colours the reader has chosen, over the land. off: no map there. far: how far away the eye is.
  const glaze=`
uniform vec3 tonePaper,toneInk;
uniform float uPaper,uReal,toneColour,dim;
vec3 toned(vec3 ink){
  vec3 map=ink;
  if(toneColour>=0.)map=toneInk+(tonePaper-toneInk)*mix(vec3(dot(ink,vec3(.2126,.7152,.0722))),ink,toneColour);
  return pow(max(map*dim,0.),vec3(2.2));
}
// The engraving lies over the land like a thin glaze: its ink stays, its paper lets the land through.
vec3 glazed(vec3 map,vec3 ink,vec3 land,float off,float far){
  float line=clamp(dot(ink,vec3(.2126,.7152,.0722))/uPaper,0.,1.1);
  return mix(map,land*mix(1.12,.2+.95*line*line,mix(.78,.24,smoothstep(700.,220.,far)))+map*.05,mix(.86,.95,off))*(1.-uReal)+land*uReal*mix(1.06,.72+.35*line,smoothstep(300.,900.,far));
}
float offMap(vec2 at){vec2 rim=min(at,1.-at);return 1.-smoothstep(.008,.022,min(rim.x,rim.y));}
`
  // Map and land in one picture, for slow devices
  const joined=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,vertexShader:painted.vertexShader,fragmentShader:`
varying vec2 vPlan;
uniform mat3 uTurn;
uniform sampler2D chart,uGround;
${glaze}
void main(){
  vec2 at=(uTurn*vec3(vPlan,1.)).xy;
  vec4 land=texture2D(uGround,vPlan);
  float off=offMap(at);
  vec3 ink=mix(texture2D(chart,at).rgb,vec3(uPaper),off),c=toned(ink);
  c=glazed(c,ink,land.rgb*land.rgb,off,500.);
  gl_FragColor=vec4(sqrt(c),land.a);
}`})
  const body=outer=>`
varying vec2 vPlan;varying vec3 vWorld,vLight,vAdd;varying float vKeep,vOut;
${landAir}${outer?nature:'uniform sampler2D uGround;'}
uniform sampler2D chart;
${glaze}
uniform float uIce,uContours,uInterval,uMetres,uLow,sharpen,uDetail;
void main(){
  vec2 p=vWorld.xz;
  float far=length(vWorld-uEye),near=uDetail*smoothstep(420.,60.,far);
  ${outer?`// Beyond the edge there is no map, only land.
  vec3 ink=vec3(uPaper);float off=1.;`:`// The map itself, in the colours the reader has chosen
  vec3 ink=texture2D(chart,vPlan).rgb;
  if(sharpen*uDetail>.5){
    vec2 dx=dFdx(vPlan),dy=dFdy(vPlan);
    vec3 avg=.25*(texture2D(chart,vPlan+dx).rgb+texture2D(chart,vPlan-dx).rgb+texture2D(chart,vPlan+dy).rgb+texture2D(chart,vPlan-dy).rgb);
    ink=pow(clamp(ink+(ink-avg)*1.6,0.,1.),vec3(1.5,1.5,1.3));
  }
  float off=offMap(vPlan);
  ink=mix(ink,vec3(uPaper),off);`}
  vec3 map=toned(ink);
  ${outer?`// Past the edge the sea goes on, its coast bending away to the north-west. Rivers and woods do not.
  vec3 what=vOut<=30.?texture2D(cover,vPlan).rgb*vec3(vec2(1.-smoothstep(0.,14.,vOut)),1.):uShore>0.?vec3(0.,0.,texture2D(cover,clamp(vPlan+vec2(.6*max(0.,vPlan.y-1.),0.),.004,.996)).b):vec3(0.);
  vec4 land=nature(p,vPlan,what,0.,vOut);`:`vec4 land=texture2D(uGround,vec2(p.x,-p.y)/uSize+.5);land.rgb*=land.rgb;`}
  // Furrows and blades of grass come out on going near
  if(near>0.)land.rgb*=1.+near*(.4*(texture2D(uNoise,p*.21).a-.5)+.2*(texture2D(uNoise,p*1.1).a-.5)*smoothstep(160.,30.,far));
  vec3 c=glazed(map,ink,land.rgb,off,far);
  c*=vLight;
  float wet=smoothstep(.38,.62,land.a);
  if(wet>.01){
    vec3 toEye=normalize(uEye-vWorld),level=vLight;
    float t=uTime*(1.-uIce);
    vec2 ripple=(texture2D(uNoise,p*.05+uWind*t*.012).rg+texture2D(uNoise,p*.13-uWind.yx*t*.02).rg-1.)*mix(.22,.03,uIce);
    if(near>0.)ripple+=(texture2D(uNoise,p*.43+uWind*t*.05).rg-.5)*near*mix(.22,.03,uIce);
    vec3 w=normalize(vec3(ripple.x,1.,ripple.y)),r=reflect(-toEye,w);
    float mirror=.04+.96*pow(1.-max(dot(w,toEye),0.),5.);
    vec3 deep=mix(uZenith*.16+vec3(.008,.03,.035)*(uHorizon.g+.3),vec3(.55,.64,.7)*level,uIce*.75);
    deep=mix(deep,map*level,.3*(1.-uReal));
    vec3 water=mix(deep,skyColour(vec3(r.x,abs(r.y),r.z)),clamp(mirror,0.,1.)*.85);
    water+=uSunColour*pow(max(dot(r,uSun),0.),220.)*.8*(1.-smoothstep(.5,.9,uCloud));
    // Surf where the land begins
    water+=uHorizon*.5*(1.-uIce)*smoothstep(.62,.45,land.a)*smoothstep(.45,.75,texture2D(uNoise,p*.09+uWind*uTime*.03).a);
    c=mix(c,water,wet);
  }
  ${outer?'':`if(uContours>.5){
    float z=(landAt(p).x/uRise*uMetres+uLow)/uInterval;
    c*=1.-.5*(1.-smoothstep(0.,max(.001,fwidth(z)*1.2),abs(fract(z+.5)-.5)))*(1.-wet);
  }`}
  gl_FragColor=vec4(c*vKeep+vAdd,1.);
  ${finish}
}`
  const inside=new T.ShaderMaterial({uniforms,fragmentShader:body(false),vertexShader:`
varying vec2 vPlan;varying vec3 vWorld,vLight,vAdd;varying float vKeep,vOut;
${landAir}
void main(){
  vPlan=uv;vOut=0.;
  vec4 w=modelMatrix*vec4(position,1.);
  vWorld=w.xyz;
  float k=length(modelMatrix[1].xyz)/length(modelMatrix[0].xyz);
  vLight=litBy(vec3(1.),normalize(vec3(normal.x*k,normal.y,normal.z*k)),cloudShade(w.xz));
  vKeep=airTo(vWorld,landAt(w.xz).y,0.,vAdd);
  gl_Position=projectionMatrix*viewMatrix*w;
}`})
  const simple=new T.ShaderMaterial({uniforms,vertexShader:inside.vertexShader,fragmentShader:`
varying vec3 vWorld,vLight,vAdd;varying float vKeep;
uniform sampler2D uWhole;
uniform vec2 uSize;
uniform vec3 uZenith,uHorizon;
uniform float uIce;
void main(){
  vec4 c=texture2D(uWhole,vec2(vWorld.x,-vWorld.z)/uSize+.5);
  c.rgb=mix(c.rgb*c.rgb*vLight,mix(uZenith*.35+uHorizon*.16,vec3(.4,.46,.5)*vLight,uIce*.75),smoothstep(.38,.62,c.a)*.8);
  gl_FragColor=vec4(c.rgb*vKeep+vAdd,1.);
  ${finish}
}`})
  // The historical map alone, laid over the relief: its own colours under a light from the north-west
  const sheet=new T.ShaderMaterial({uniforms,vertexShader:`
varying vec2 vPlan;varying float vShade,vHigh;
uniform float uRise;
void main(){
  vPlan=uv;
  vec4 w=modelMatrix*vec4(position,1.);
  float k=length(modelMatrix[1].xyz)/length(modelMatrix[0].xyz);
  vec3 n=normalize(vec3(normal.x*k,normal.y,normal.z*k));
  vShade=clamp(.54+.68*dot(n,normalize(vec3(-.72,.8,-.52)))+.1*n.y,.34,1.22);vHigh=w.y/uRise;
  gl_Position=projectionMatrix*viewMatrix*w;
}`,fragmentShader:`
varying vec2 vPlan;varying float vShade,vHigh;
uniform sampler2D chart;
uniform vec3 tonePaper,toneInk;
uniform float toneColour,dim,sharpen,uContours,uInterval,uMetres,uLow;
void main(){
  vec3 ink=texture2D(chart,vPlan).rgb;
  if(sharpen>.5){
    // One point to each side, so that fine ink stays visible from afar
    vec2 dx=dFdx(vPlan),dy=dFdy(vPlan);
    vec3 avg=.25*(texture2D(chart,vPlan+dx).rgb+texture2D(chart,vPlan-dx).rgb+texture2D(chart,vPlan+dy).rgb+texture2D(chart,vPlan-dy).rgb);
    ink=pow(clamp(ink+(ink-avg)*1.6,0.,1.),vec3(1.8,1.8,1.6));
  }
  if(toneColour>=0.)ink=toneInk+(tonePaper*mix(.86,1.12,vHigh)-toneInk)*mix(vec3(dot(ink,vec3(.2126,.7152,.0722))),ink,toneColour);
  vec3 c=ink*dim*vShade;
  if(uContours>.5){
    float z=(vHigh*uMetres+uLow)/uInterval;
    // Level water has no lines.
    c*=1.-.52*step(.00001,fwidth(z))*(1.-smoothstep(0.,max(.001,fwidth(z)*1.1),abs(fract(z+.5)-.5)));
  }
  gl_FragColor=vec4(c,1.);
}`})
  const outside=new T.ShaderMaterial({uniforms,fragmentShader:body(true),vertexShader:`
attribute float out1;
varying vec2 vPlan;varying vec3 vWorld,vLight,vAdd;varying float vKeep,vOut;
${landAir}
float far(vec2 p){
  float hill=textureLod(uNoise,p*.00041+.37,2.).b*.7+textureLod(uNoise,p*.0013,1.).b*.3;
  return mix(landAt(p).x,uRise*.12+hill*uRise*.62,smoothstep(0.,330.,out1));
}
void main(){
  vPlan=uv;vOut=out1;
  vec2 p=position.xz;
  vWorld=vec3(p.x,far(p),p.y);
  float e=14.;
  vec3 n=normalize(vec3(far(p-vec2(e,0.))-far(p+vec2(e,0.)),2.*e,far(p-vec2(0.,e))-far(p+vec2(0.,e))));
  vLight=litBy(vec3(1.),n,cloudShade(p));
  vKeep=airTo(vWorld,landAt(p).y*(1.-smoothstep(0.,300.,out1)),0.,vAdd);
  float gone=smoothstep(60.,2300.,out1);vec3 d=vWorld-uEye;
  vKeep*=1.-gone;vAdd=mix(vAdd,skyColour(normalize(vec3(d.x,0.,d.z))),gone);
  gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
}`,side:T.DoubleSide})
  const quad=new T.Mesh(new T.PlaneGeometry(2,2)),eye=new T.Camera(),pictures=[]
  quad.frustumCulled=false
  function paint(renderer,width,i,material){
    const {x,y}=uniforms.uSize.value
    pictures[i]??=new T.WebGLRenderTarget(width,Math.round(width*y/x),{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:i?1:4})
    quad.material=material
    renderer.setRenderTarget(pictures[i]);renderer.render(quad,eye);renderer.setRenderTarget(null)
    return pictures[i].texture
  }
  return {uniforms,inside,outside,simple,sheet,
    /** Paints the land of the map. Again when the relief changes, because steep ground is rock. */
    paint(renderer,width){uniforms.uGround.value=paint(renderer,width,0,painted)},
    /** Paints map and land together for the material simple. Again when colours or relief change. */
    join(renderer,width){uniforms.uWhole.value=paint(renderer,width,1,joined)},
    dispose(){for(const x of [inside,outside,simple,sheet,painted,joined,quad.geometry,...pictures])x?.dispose()}
  }
}

/** Land beyond the edge of the map: rings around it, finer near the edge. */
export function surroundings(width,depth,uvAt){
  const around=[],per=56,pos=[],uv=[],out=[],index=[]
  const [x,z]=[width/2,depth/2]
  for(const [a,b] of [[[-x,-z],[x,-z]],[[x,-z],[x,z]],[[x,z],[-x,z]],[[-x,z],[-x,-z]]])
    for(let i=0;i<per;i++)around.push([a[0]+(b[0]-a[0])*i/per,a[1]+(b[1]-a[1])*i/per])
  const rings=[0,8,22,45,80,130,200,300,440,640,920,1300,1900,2800,4200,7000]
  for(const r of rings)around.forEach(([px,pz],i)=>{
    // Rings become rounder with the distance.
    const k=Math.min(1,r/2800),l=Math.hypot(px,pz),box=[px*(1+r/x),pz*(1+r/z)],round=[px/l*(r+(x+z)/2),pz/l*(r+(x+z)/2)]
    pos.push(box[0]*(1-k)+round[0]*k,0,box[1]*(1-k)+round[1]*k)
    uv.push(...uvAt(px,pz));out.push(r+.01)
  })
  const n=around.length
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){
    const a=j*n+i,b=j*n+(i+1)%n,c=a+n,d=b+n
    index.push(a,c,b,b,c,d)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('out1',new T.Float32BufferAttribute(out,1))
  g.setIndex(index)
  return g
}

/** Heights for the shaders: share of the relief, and how deep a place lies below the land around it. */
export function heightTexture({nx,ny},heights){
  let low=Infinity,high=-Infinity
  for(const h of heights){low=Math.min(low,h);high=Math.max(high,h)}
  const span=Math.max(1,high-low),r=Math.max(2,Math.round(nx/16))
  const blur=(src,across)=>{
    const dst=new Float32Array(src.length),[n,m,sn,sm]=across?[nx,ny,1,nx]:[ny,nx,nx,1]
    for(let j=0;j<m;j++){
      let sum=0
      const at=i=>src[j*sm+Math.max(0,Math.min(n-1,i))*sn]
      for(let i=-r;i<=r;i++)sum+=at(i)
      for(let i=0;i<n;i++){dst[j*sm+i*sn]=sum/(2*r+1);sum+=at(i+r+1)-at(i-r)}
    }
    return dst
  }
  const wide=blur(blur(blur(blur(heights,true),false),true),false),data=new Uint16Array(nx*ny*2)
  for(let i=0;i<heights.length;i++){
    data[2*i]=T.DataUtils.toHalfFloat((heights[i]-low)/span)
    data[2*i+1]=T.DataUtils.toHalfFloat(Math.max(-1,Math.min(1,(wide[i]-heights[i])/span*7+(.35-(heights[i]-low)/span)*.6)))
  }
  const texture=new T.DataTexture(data,nx,ny,T.RGFormat,T.HalfFloatType)
  texture.minFilter=texture.magFilter=T.LinearFilter
  texture.needsUpdate=true
  return {texture,low,span}
}

export const skyDome=light=>{
  const mesh=new T.Mesh(new T.SphereGeometry(1,32,20),new T.ShaderMaterial({uniforms:light.uniforms,side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=gl_Position.w*.99999;}',
    fragmentShader:`varying vec3 vDir;
${common}
float cover(vec2 p){return texture2D(uNoise,p*.045+uWind*uTime*.00022).z*.62+texture2D(uNoise,p*.17+uWind*uTime*.0004+.3).z*.25+texture2D(uNoise,p*.17+.3).w*.13;}
void main(){
  vec3 d=normalize(vDir);
  vec3 c=skyColour(vec3(d.x,max(d.y,0.),d.z));
  float s=max(dot(d,uSun),0.);
  c+=uSunColour*(smoothstep(.99985,.99996,s)*9.+pow(s,900.)*1.3)*(1.-smoothstep(.55,.95,uCloud));
  if(d.y>.004){
    vec2 p=d.xz/(d.y+.09);
    float want=mix(.74,.2,uCloud),k=cover(p),body=smoothstep(want,want+mix(.2,.42,uCloud),k);
    float light=clamp(.62+(k-cover(p+normalize(uSun.xz)*.22/(.3+uSun.y)))*2.6,0.,1.),grey=smoothstep(.5,1.,uCloud);
    vec3 cloud=uSunColour*(.1+.3*light)*mix(1.,.35,body*.6)+uHorizon*.42+uZenith*.18;
    cloud=mix(cloud,mix(uZenith*.75,uHorizon*.95,k),grey*.75)+uSunColour*pow(s,12.)*.35*(1.-body)*(1.-grey);
    c=mix(c,cloud,body*smoothstep(0.,.13,d.y)*mix(.86,.96,uCloud));
  }
  c+=uFlash*vec3(.5,.52,.6);
  gl_FragColor=vec4(c,1.);
  ${finish}
}`}))
  mesh.frustumCulled=false
  mesh.renderOrder=3
  return mesh
}

/** Rain as short lines, snow as flakes, in a box that goes with the eye. */
export function weather(scene,light,most=1400){
  const pos=new Float32Array(most*6),end=new Float32Array(most*2)
  for(let i=0;i<most;i++){const p=[Math.random(),Math.random(),Math.random()];pos.set([...p,...p],i*6);end[i*2+1]=1}
  const line=new T.BufferGeometry(),dot=new T.BufferGeometry()
  line.setAttribute('position',new T.BufferAttribute(pos,3));line.setAttribute('aEnd',new T.BufferAttribute(end,1))
  dot.setAttribute('position',new T.BufferAttribute(pos.filter((_,i)=>i%6<3),3))
  const wrap='p=mod(p-uEye+box*.5,box)-box*.5+uEye;'
  const strength={value:0},flakes={value:0},ratio={value:1}
  const rain=new T.LineSegments(line,new T.ShaderMaterial({uniforms:{...light.uniforms,uRain:strength},transparent:true,depthWrite:false,
    vertexShader:`attribute float aEnd;uniform vec3 uEye;uniform float uTime;uniform vec2 uWind;varying float vA;
void main(){vec3 v=vec3(uWind.x*7.,-24.,uWind.y*7.),box=vec3(46.,34.,46.);vec3 p=position*box+v*uTime;${wrap}vA=smoothstep(23.,6.,length(p-uEye));p+=v*aEnd*.04;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:'uniform float uRain;varying float vA;void main(){gl_FragColor=vec4(vec3(.62,.68,.72),.5*uRain*vA);}'}))
  const snow=new T.Points(dot,new T.ShaderMaterial({uniforms:{...light.uniforms,uFlakes:flakes,uRatio:ratio},transparent:true,depthWrite:false,
    vertexShader:`uniform vec3 uEye;uniform float uTime,uRatio;uniform vec2 uWind;varying float vA;
void main(){vec3 v=vec3(uWind.x*5.,-3.4,uWind.y*5.),box=vec3(52.,38.,52.);vec3 p=position*box+v*uTime;p.xz+=vec2(sin(uTime*1.3+position.y*40.),cos(uTime*1.1+position.x*40.))*.5;${wrap}
float d=length(p-uEye);vA=smoothstep(26.,9.,d);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=clamp(46./d,1.5,7.)*uRatio;}`,
    fragmentShader:'uniform float uFlakes;varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.93,.95,.98),smoothstep(1.,.35,r)*.85*uFlakes*vA);}'}))
  for(const m of [rain,snow]){m.frustumCulled=false;m.renderOrder=7;m.visible=false;scene.add(m)}
  return {set(wet,white,px){strength.value=wet;rain.visible=wet>.02;flakes.value=white;snow.visible=white>.02;ratio.value=px},
    dispose(){for(const m of [rain,snow]){m.geometry.dispose();m.material.dispose()}}}
}
