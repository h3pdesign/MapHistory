import * as T from 'three'

// Shaded relief for the research view. Map and 3D terrain share this shader. It
// works out light, tints and contours for each screen pixel, so both stay sharp at every zoom.

const VOID=-32768

// Heights as 16-bit integers, with coarser copies for smaller scales.
export function pyramid({values,nx,ny,unit=1}) {
  const levels=[{data:values,width:nx,height:ny}]
  while(Math.min(levels.at(-1).width,levels.at(-1).height)>8){
    const {data,width,height}=levels.at(-1),w=width>>1,h=height>>1,next=new Int16Array(w*h)
    for(let y=0;y<h;y++){
      const row=Math.floor(y*height/h)*width
      for(let x=0;x<w;x++){
        const k=row+Math.floor(x*width/w)
        let sum=0,n=0
        for(const z of [data[k],data[k+1],data[k+width],data[k+width+1]])if(z!==VOID){sum+=z;n++}
        next[y*w+x]=n?Math.round(sum/n):VOID
      }
    }
    levels.push({data:next,width:w,height:h})
  }
  return {levels,unit}
}
// An imported or overview grid in metres. Open sea counts as water, other water is not known.
export function fromGrid({values,nx,ny,min,max},coastal) {
  const unit=Math.max(.01,Math.max(Math.abs(min),Math.abs(max))/32000),heights=new Int16Array(nx*ny),water=new Uint8Array(nx*ny)
  for(let i=0;i<values.length;i++){
    heights[i]=Number.isFinite(values[i])?Math.round(values[i]/unit):VOID
    if(coastal&&values[i]<=.3)water[i]=255
  }
  return {values:heights,nx,ny,unit,water}
}

const vertex=`
#ifdef FLAT
uniform vec4 extent;
#endif
out vec2 place;
void main(){
  #ifdef FLAT
  place=mix(extent.xy,extent.zw,vec2(uv.x,1.-uv.y));
  gl_Position=vec4(position.xy,0.,1.);
  #else
  place=vec2(uv.x,1.-uv.y);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  #endif
}`

const fragment=`
precision highp int;
precision highp isampler2D;
uniform isampler2D heights;
uniform sampler2D water;
uniform int levels;
uniform float unit,low,high,stress,interval,pen,gain,top;
uniform vec2 metres;
uniform vec3 ramp[5];
uniform bool tinted;
in vec2 place;
out vec4 result;

float texel(ivec2 at,int level,float other){
  int z=texelFetch(heights,clamp(at,ivec2(0),textureSize(heights,level)-1),level).r;
  return z==${VOID}?other:float(z)*unit;
}
// Height and slope from a cubic B-spline, which has no visible cell edges.
vec3 spline(vec2 p,int level){
  vec2 size=vec2(textureSize(heights,level)),q=p*size-.5,f=fract(q),g=1.-f;
  ivec2 base=ivec2(floor(q));
  float centre=texel(base+ivec2(step(.5,f)),level,low);
  vec4 wx=vec4(g.x*g.x*g.x,4.-6.*f.x*f.x+3.*f.x*f.x*f.x,4.-6.*g.x*g.x+3.*g.x*g.x*g.x,f.x*f.x*f.x)/6.;
  vec4 wy=vec4(g.y*g.y*g.y,4.-6.*f.y*f.y+3.*f.y*f.y*f.y,4.-6.*g.y*g.y+3.*g.y*g.y*g.y,f.y*f.y*f.y)/6.;
  vec4 dx=vec4(-g.x*g.x,f.x*(3.*f.x-4.),g.x*(4.-3.*g.x),f.x*f.x)*.5;
  vec4 dy=vec4(-g.y*g.y,f.y*(3.*f.y-4.),g.y*(4.-3.*g.y),f.y*f.y)*.5;
  vec3 sum=vec3(0.);
  for(int j=0;j<4;j++)for(int i=0;i<4;i++){
    float z=texel(base+ivec2(i-1,j-1),level,centre);
    sum+=z*vec3(wx[i]*wy[j],dx[i]*wy[j],wx[i]*dy[j]);
  }
  sum.yz*=size/metres;
  return sum;
}
vec3 surface(vec2 p,float level){
  int a=int(level);
  float f=fract(level);
  vec3 s=spline(p,a);
  return f>.01&&a+1<levels?mix(s,spline(p,a+1),f):s;
}
float coarse(vec2 p,int level){
  vec2 q=p*vec2(textureSize(heights,level))-.5,f=fract(q);
  ivec2 b=ivec2(floor(q));
  return mix(mix(texel(b,level,low),texel(b+ivec2(1,0),level,low),f.x),mix(texel(b+ivec2(0,1),level,low),texel(b+ivec2(1),level,low),f.x),f.y);
}
void main(){
  vec2 size=vec2(textureSize(heights,0));
  if(texelFetch(heights,clamp(ivec2(place*size),ivec2(0),ivec2(size)-1),0).r==${VOID})discard;
  // Cells per screen pixel choose the level, a little on the sharp side.
  vec2 across=dFdx(place)*size,down=dFdy(place)*size;
  float rate=sqrt(max(length(across)*length(down),1e-8));
  float last=float(levels-1),level=clamp(log2(rate)-.35,0.,last);
  vec3 s=surface(place,level);
  float cell=metres.x/size.x*exp2(level);

  float x=clamp((s.x-low)/(high-low),0.,1.)*4.;
  int i=min(3,int(x));
  vec3 colour=tinted?mix(ramp[i],ramp[i+1],x-float(i)):vec3(.93,.93,.915);

  // Main light from the north-west, softer light from west and north.
  float factor=stress*pow(cell/100.,.3);
  vec3 n=normalize(vec3(-s.yz*factor,1.));
  float light=(.62*max(0.,dot(n,vec3(-.5,-.5,.7071)))+.19*max(0.,dot(n,vec3(-.7071,0.,.7071)))+.19*max(0.,dot(n,vec3(0.,-.7071,.7071))))/.7071;
  float shade=light<1.?mix(.5,1.,pow(light,.9)):1.+.42*(light-1.);
  // Ridges stand out against their surroundings and valleys recede.
  int wide=min(levels-1,int(level)+4);
  float rise=(s.x-coarse(place,wide))*factor/(cell*16.);
  shade*=1.+.16*clamp(rise*1.6,-1.,1.);
  #ifndef FLAT
  // Cast shadow with the exaggeration of the model.
  float cover=0.,reach=max(cell*4.,(top-s.x)*gain*1.3);
  for(int k=1;k<=16;k++){
    float t=reach*pow(float(k)/16.,2.)+cell*2.;
    float over=coarse(place+vec2(-.7071,-.7071)*t/metres,min(levels-1,int(level)+1+k/6));
    cover=max(cover,((over-s.x)*gain-t*.8)/(t*.35+cell*2.));
  }
  shade*=1.-.26*clamp(cover,0.,1.);
  #endif
  colour*=shade*mix(vec3(.95,.985,1.045),vec3(1.),smoothstep(.55,1.,shade));

  if(interval>0.){
    // Slightly generalised, because the surface model includes trees and houses.
    float z=surface(place,min(level+1.3,last)).x/interval,width=max(fwidth(z),.002),line=round(z);
    bool index=mod(abs(line),5.)<.5;
    float near=abs(z-line)/width,half_=pen*(index?.75:.45);
    float ink=(1.-smoothstep(half_-.5,half_+.5,near))*(index?.62:.4);
    colour=mix(colour,vec3(.36,.27,.17),ink);
  }

  float wet=texture(water,vec2(place)).r,soft=clamp(max(fwidth(wet)*.7,rate*.25),.02,.5);
  float sea=smoothstep(.5-soft,.5+soft,wet);
  float shore=1.-smoothstep(0.,max(fwidth(wet)*pen*1.1,.02),abs(wet-.5));
  colour=mix(colour,vec3(.765,.835,.88),sea);
  colour=mix(colour,vec3(.36,.49,.57),shore*.6);
  result=vec4(colour,1.);
}`

export function createSurface() {
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
  const canvas=renderer.domElement
  canvas.setAttribute('aria-hidden','true')
  const uniforms={
    heights:{value:null},water:{value:null},levels:{value:1},unit:{value:1},low:{value:0},high:{value:1},stress:{value:6},interval:{value:0},
    pen:{value:1},gain:{value:1},top:{value:0},metres:{value:new T.Vector2()},ramp:{value:Array.from({length:5},()=>new T.Vector3())},tinted:{value:true},
    extent:{value:new T.Vector4()}
  }
  const options={uniforms,vertexShader:vertex,fragmentShader:fragment,glslVersion:T.GLSL3}
  const material=new T.ShaderMaterial(options)
  const flat=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({...options,defines:{FLAT:1},depthTest:false,depthWrite:false}))
  flat.frustumCulled=false
  const scene=new T.Scene(),camera=new T.Camera()
  scene.add(flat)
  function release() {
    uniforms.heights.value?.dispose()
    uniforms.water.value?.dispose()
  }
  return {
    renderer,canvas,material,uniforms,
    field(grid,{width,depth}) {
      release()
      const {levels,unit}=pyramid(grid),{nx,ny}=grid
      const heights=new T.DataTexture(levels[0].data,nx,ny,T.RedIntegerFormat,T.ShortType)
      Object.assign(heights,{internalFormat:'R16I',mipmaps:levels,minFilter:T.NearestMipmapNearestFilter,magFilter:T.NearestFilter,unpackAlignment:2,needsUpdate:true})
      const water=new T.DataTexture(grid.water,nx,ny,T.RedFormat,T.UnsignedByteType)
      Object.assign(water,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,unpackAlignment:1,needsUpdate:true})
      uniforms.heights.value=heights
      uniforms.water.value=water
      uniforms.levels.value=levels.length
      uniforms.unit.value=unit
      uniforms.metres.value.set(width,depth)
    },
    // Place the canvas on whole device pixels, otherwise the browser blurs it.
    fit({x,y,w,h},ratio) {
      const left=Math.round(x*ratio),top=Math.round(y*ratio),wide=Math.max(1,Math.round((x+w)*ratio)-left),high=Math.max(1,Math.round((y+h)*ratio)-top)
      if(canvas.width!==wide||canvas.height!==high)renderer.setSize(wide,high,false)
      Object.assign(canvas.style,{left:left/ratio+'px',top:top/ratio+'px',width:wide/ratio+'px',height:high/ratio+'px'})
      uniforms.pen.value=ratio
      return [left/ratio,top/ratio,(left+wide)/ratio,(top+high)/ratio]
    },
    drawMap(extent) {
      uniforms.extent.value.fromArray(extent)
      renderer.render(scene,camera)
    }
  }
}

// Cut faces of the terrain block, with a fine line at each height interval.
export function sideMaterial() {
  return new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{gain:{value:1},base:{value:0},interval:{value:10},foot:{value:1}},
    vertexShader:'varying vec3 at;void main(){at=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`
    varying vec3 at;
    uniform float gain,base,interval,foot;
    void main(){
      vec3 n=normalize(cross(dFdx(at),dFdy(at)));
      vec3 colour=mix(vec3(.56,.55,.53),vec3(.79,.775,.74),smoothstep(-foot,foot*.6,at.y));
      colour*=1.-.16*abs(n.x);
      float z=at.y/gain+base,k=z/interval,w=max(fwidth(k),1e-5);
      float line=(1.-smoothstep(.3,1.1,abs(k-floor(k+.5))/w))*step(0.,at.y)*(1.-smoothstep(.12,.3,w));
      gl_FragColor=vec4(colour*(1.-.2*line),1.);
    }`
  })
}
