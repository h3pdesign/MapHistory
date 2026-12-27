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
// low says how deep the ground lies below the land around it.
vec3 inAir(vec3 c,vec3 w,float low,float above){
  float far=length(w-uEye);
  if(uMist<.01)return inHaze(c,w);
  float wisps=texture2D(uNoise,w.xz*.004-uWind*uTime*.0016).b*.6+texture2D(uNoise,w.xz*.013-uWind*uTime*.003).a*.4;
  float m=uMist*smoothstep(-.25,.95,low+(wisps-.5)*1.3)*exp(-above*.09)*smoothstep(10.,240.,far);
  vec3 veil=uHorizon*.75+uZenith*.2+uSunColour*.09;
  return inHaze(mix(c,veil,clamp(m,0.,.86)),w);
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
  const uniforms={...light.uniforms,chart:{value:null},cover:{value:null},uPaper:{value:.8},uLandscape:{value:1},uSeason:{value:colours(season)},uDry:{value:season==='desert'?1:0},uIce:{value:0},uShore:{value:shore/1200},uField:{value:14},
    uContours:{value:0},uInterval:{value:10},uMetres:{value:1},uLow:{value:0},tonePaper:{value:new T.Vector3()},toneInk:{value:new T.Vector3()},toneColour:{value:-1},dim:{value:1},sharpen:{value:0}}
  const body=`
varying vec2 vPlan;varying vec3 vWorld,vNormal2;varying float vLow,vOut;
${landAir}
uniform sampler2D chart,cover;
uniform vec3 uSeason[5],tonePaper,toneInk;
uniform float uPaper,uLandscape,uDry,uIce,uShore,uField,uContours,uInterval,uMetres,uLow,toneColour,dim,sharpen;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 linear(vec3 c){return pow(max(c,0.),vec3(2.2));}
void main(){
  vec2 p=vWorld.xz;
  // The map itself, in the colours the reader has chosen
  vec4 ink=texture2D(chart,vPlan);
  if(sharpen>.5&&vOut<=0.){
    vec2 dx=dFdx(vPlan),dy=dFdy(vPlan);
    vec3 avg=.25*(texture2D(chart,vPlan+dx).rgb+texture2D(chart,vPlan-dx).rgb+texture2D(chart,vPlan+dy).rgb+texture2D(chart,vPlan-dy).rgb);
    ink.rgb=pow(clamp(ink.rgb+(ink.rgb-avg)*1.6,0.,1.),vec3(1.5,1.5,1.3));
  }
  float luma=dot(ink.rgb,vec3(.2126,.7152,.0722)),line=clamp(luma/uPaper,0.,1.1);
  // Beyond the edge there is no map, only land.
  vec2 rim=min(vPlan,1.-vPlan);
  float off=max(smoothstep(0.,4.,vOut),1.-smoothstep(.008,.022,min(rim.x,rim.y)));
  vec3 map=mix(ink.rgb,vec3(uPaper),off);line=mix(line,1.,off);luma=mix(luma,uPaper,off);ink.rgb=map;
  if(toneColour>=0.)map=toneInk+(tonePaper-toneInk)*mix(vec3(luma),ink.rgb,toneColour);
  map=linear(map*dim);
  float far=length(vWorld-uEye);
  vec3 n=normalize(vNormal2);
  float near=smoothstep(420.,60.,far);
  // Fields: patches with edges that wander a little
  vec4 broad=texture2D(uNoise,p*.0043),fine=texture2D(uNoise,p*.031),close=near>0.?mix(vec4(.5),texture2D(uNoise,p*.21),near):vec4(.5);
  vec2 q=mat2(.86,.5,-.5,.86)*p/uField*vec2(.62,1.25)+(texture2D(uNoise,p*.0016).ba-.5)*1.2;
  q.x+=floor(q.y)*.37;
  float field=hash(floor(q)),tilth=hash(floor(q)+7.);
  vec2 edge=abs(fract(q)-.5);
  vec3 grass=mix(uSeason[0],uSeason[1],smoothstep(.35,.7,broad.b)*.5);
  float patches=(1.-uDry*.75)*smoothstep(1900.,500.,far)*(1.-smoothstep(0.,500.,vOut)*.7);
  vec3 natural=mix(grass,mix(grass*(.84+.32*tilth),field<.3?uSeason[1]:uSeason[2],field<.3?.46:field<.42?.38:0.),patches);
  natural*=mix(1.,.8,smoothstep(.46,.49,max(edge.x,edge.y))*patches);
  // Furrows and blades of grass come out on going near
  if(near>0.)natural*=1.+near*(.34*(close.a-.5)+.2*(texture2D(uNoise,p*1.1).a-.5)*smoothstep(160.,30.,far));
  natural*=.86+.3*fine.b;
  float steep=smoothstep(.72,.5,n.y);
  natural=mix(natural,uSeason[4]*(.7+.6*close.b),steep*.8);
  // Past the edge the sea goes on, its coast bending away to the north-west. Rivers and woods do not.
  vec3 what=vOut<=30.?texture2D(cover,vPlan).rgb*vec3(vec2(1.-smoothstep(0.,14.,vOut)),1.):uShore>0.?vec3(0.,0.,texture2D(cover,clamp(vPlan+vec2(.6*max(0.,vPlan.y-1.),0.),.004,.996)).b):vec3(0.);
  float wood=smoothstep(.25,.6,what.r+(fine.a-.5)*.25),wet=smoothstep(.38,.62,what.b);
  // A beach: the ground up to uShore south of the sea
  if(uShore>0.&&vOut<30.){
    float sea=0.;
    for(float k=1.;k<6.;k++)sea=max(sea,texture2D(cover,vPlan+vec2(.12*k,.34*k)*uShore*(.85+.3*fine.a)).b);
    float sand=smoothstep(.4,.6,sea)*(1.-steep*.6);
    natural=mix(natural,vec3(.60,.50,.35)*(.82+.3*close.b)*mix(1.,.72,smoothstep(.4,.6,texture2D(cover,vPlan+vec2(0.,uShore*.7)).b)),sand);
  }
  natural=mix(natural,uSeason[3]*(.75+.5*close.b),wood*.85);
  natural=mix(natural,uSeason[2]*1.05,smoothstep(.2,.6,what.g)*.6);
  natural=mix(natural,vec3(.74,.79,.86)*(.9+.2*fine.b),uSnow*(1.-steep*.7)*(1.-wood*.45)*smoothstep(-.1,.25,uSnow-.6*(1.-fine.b)*(1.-close.a)+.15));
  // Rain leaves the ground dark.
  // The engraving lies over the land like a thin glaze: its ink stays, its paper lets the land through.
  vec3 glazed=natural*mix(1.12,.2+.95*line*line,mix(.78,.24,smoothstep(700.,220.,far)))+map*.05;
  vec3 c=mix(map,mix(map,glazed,mix(.86,.95,off)),uLandscape*smoothstep(-.1,.0,1.));
  float shade=cloudShade(p);
  c=litBy(c,n,shade);
  if(wet>.01){
    vec3 toEye=normalize(uEye-vWorld);
    float t=uTime*(1.-uIce);
    vec2 ripple=(texture2D(uNoise,p*.05+uWind*t*.012).rg+texture2D(uNoise,p*.13-uWind.yx*t*.02).rg+texture2D(uNoise,p*.43+uWind*t*.05).rg*near-1.-.5*near)*mix(.22,.03,uIce);
    vec3 w=normalize(vec3(ripple.x,1.,ripple.y)),r=reflect(-toEye,w);
    float mirror=.04+.96*pow(1.-max(dot(w,toEye),0.),5.);
    vec3 deep=mix(uZenith*.16+vec3(.008,.03,.035)*(uHorizon.g+.3),litBy(vec3(.55,.64,.7),w,shade),uIce*.75);
    deep=mix(deep,litBy(map,vec3(0.,1.,0.),shade),mix(.62,.3,uLandscape));
    vec3 water=mix(deep,skyColour(vec3(r.x,abs(r.y),r.z)),clamp(mirror,0.,1.)*.85);
    water+=uSunColour*pow(max(dot(r,uSun),0.),220.)*.8*shade*(1.-smoothstep(.5,.9,uCloud));
    // Surf where the land begins
    water+=uHorizon*.5*(1.-uIce)*smoothstep(.62,.45,what.b)*smoothstep(.45,.75,texture2D(uNoise,p*.09+uWind*uTime*.03).a);
    c=mix(c,water,wet);
  }
  if(uContours>.5&&vOut<=0.){
    float z=(landAt(p).x/uRise*uMetres+uLow)/uInterval;
    c*=1.-.5*(1.-smoothstep(0.,max(.001,fwidth(z)*1.2),abs(fract(z+.5)-.5)))*(1.-wet);
  }
  c=inAir(c,vWorld,vLow,0.);
  if(vOut>0.){
    vec3 d=vWorld-uEye;
    c=mix(c,skyColour(normalize(vec3(d.x,0.,d.z))),smoothstep(60.,2300.,vOut));
  }
  gl_FragColor=vec4(c,1.);
  ${finish}
}`
  const inside=new T.ShaderMaterial({uniforms,fragmentShader:body,vertexShader:`
varying vec2 vPlan;varying vec3 vWorld,vNormal2;varying float vLow,vOut;
${landAir}
void main(){
  vPlan=uv;vOut=0.;
  vec4 w=modelMatrix*vec4(position,1.);
  vWorld=w.xyz;vLow=landAt(w.xz).y;
  float k=length(modelMatrix[1].xyz)/length(modelMatrix[0].xyz);
  vNormal2=vec3(normal.x*k,normal.y,normal.z*k);
  gl_Position=projectionMatrix*viewMatrix*w;
}`})
  const outside=new T.ShaderMaterial({uniforms,fragmentShader:body,vertexShader:`
attribute float out1;
varying vec2 vPlan;varying vec3 vWorld,vNormal2;varying float vLow,vOut;
${landAir}
float far(vec2 p){
  vec2 e=p/uSize;
  float hill=textureLod(uNoise,p*.00041+.37,2.).b*.7+textureLod(uNoise,p*.0013,1.).b*.3;
  float k=smoothstep(0.,330.,out1);
  return mix(landAt(p).x,uRise*.12+hill*uRise*.62,k);
}
void main(){
  vPlan=uv;vOut=out1;
  vec2 p=position.xz;
  vWorld=vec3(p.x,far(p),p.y);vLow=landAt(p).y*(1.-smoothstep(0.,300.,out1));
  float e=14.;
  vNormal2=vec3(far(p-vec2(e,0.))-far(p+vec2(e,0.)),2.*e,far(p-vec2(0.,e))-far(p+vec2(0.,e)));
  gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
}`,side:T.DoubleSide})
  return {uniforms,inside,outside}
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
