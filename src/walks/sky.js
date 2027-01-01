// Sky and sea around a place in the open. sky: {sun:[x,y,z], zenith, horizon, glow, cloud 0 to 1, stars, moon, haze}, sea: {level, deep, wave, calm}.
import * as T from 'three'
const noise=`float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}`
const air=`uniform vec3 uSun,uZenith,uHorizon,uGlow;uniform float uCloud,uStars,uTime;
${noise}
vec3 heaven(vec3 d,float soft){
  float h=max(0.,d.y),s=max(0.,dot(d,uSun));vec3 c=mix(uHorizon,uZenith,pow(h,.45));
  c+=uGlow*(pow(s,6.)*.35+pow(s,64.)*.5)*(1.-h*.4);
  if(uCloud>0.&&d.y>.01){vec2 p=d.xz/(d.y+.14)*1.3+uTime*.002;float n=fbm(p),m=fbm(p+uSun.xz*.35),k=smoothstep(1.-uCloud,1.25-uCloud*.6,n*1.35)*smoothstep(.01,.16,d.y)*soft;
    vec3 w=mix(uHorizon*1.08,uZenith*.55+uHorizon*.3,clamp((m-.3)*1.5,0.,1.))+uGlow*.28*pow(s,3.);c=mix(c,w,k*.9);}
  return c;}`
export function heavens({sun=[.4,.5,-.7],zenith='#3f6c9c',horizon='#c9d6dc',glow='#ffd9a0',cloud=.55,stars=0,sea,moon=false}={}){
  const uniforms={uSun:{value:new T.Vector3(...sun).normalize()},uZenith:{value:new T.Color(zenith)},uHorizon:{value:new T.Color(horizon)},uGlow:{value:new T.Color(glow)},uCloud:{value:cloud},uStars:{value:stars},uTime:{value:0}}
  const group=new T.Group(),dome=new T.Mesh(new T.SphereGeometry(4000,40,24),new T.ShaderMaterial({uniforms,side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 vWay;void main(){vWay=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`${air}varying vec3 vWay;void main(){vec3 d=normalize(vWay);vec3 c=heaven(d,1.);float s=dot(d,uSun);
      c+=uGlow*${moon?'smoothstep(.99985,.9999,s)*.9':'smoothstep(.9997,.9999,s)*9.'};
      if(uStars>0.&&d.y>0.){vec2 q=vec2(atan(d.z,d.x)*160.,asin(d.y)*160.);vec2 i=floor(q);float h=hash(i);vec2 f=fract(q)-.5-vec2(hash(i+3.)-.5,hash(i+7.)-.5)*.7;c+=vec3(.9,.95,1.)*uStars*step(.965,h)*smoothstep(.12,.0,length(f))*fract(h*977.)*smoothstep(0.,.25,d.y);}
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}))
  dome.renderOrder=-2;dome.frustumCulled=false;group.add(dome)
  let water
  if(sea){
    const g=new T.CircleGeometry(3900,96,0,Math.PI*2).rotateX(-Math.PI/2);{const r=new T.RingGeometry(.1,3900,96,70).rotateX(-Math.PI/2),p=r.attributes.position;for(let i=0;i<p.count;i++){const d=Math.hypot(p.getX(i),p.getZ(i)),k=(d/3900)**2.2;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}g.copy(r)}
    water=new T.Mesh(g,new T.ShaderMaterial({uniforms:{...uniforms,uDeep:{value:new T.Color(sea.deep||'#0c2a36')},uWave:{value:sea.wave??.5}},
      vertexShader:`uniform float uTime,uWave;varying vec3 vAt;void main(){vec3 p=(modelMatrix*vec4(position,1.)).xyz;float d=length(p.xz-cameraPosition.xz),f=exp(-d*.006);
        p.y+=uWave*f*(.34*sin(p.x*.17+p.z*.06-uTime*.9)+.22*sin(p.x*.11-p.z*.21-uTime*1.1)+.1*sin(p.x*.5+p.z*.42-uTime*1.9));vAt=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:`${air}uniform vec3 uDeep;uniform float uWave;varying vec3 vAt;
        float high(vec2 p){float t=uTime;return .55*fbm(p*.22+vec2(-t*.16,t*.05))+.3*fbm(p*.7+vec2(t*.1,-t*.22))+.12*fbm(p*2.3-vec2(t*.5,t*.2));}
        void main(){vec3 v=vAt-cameraPosition;float d=length(v);v/=d;float e=.05+d*.0035,k=uWave*1.5/(1.+d*.012);vec2 p=vAt.xz;float h=high(p);
          vec3 n=normalize(vec3((h-high(p+vec2(e,0.)))/e*k,1.,(h-high(p+vec2(0.,e)))/e*k));vec3 r=reflect(v,n);r.y=abs(r.y);
          float f=.02+.98*pow(1.-max(0.,dot(-v,n)),5.);f=mix(f,min(f,.62),smoothstep(0.,600.,d));
          vec3 c=mix(uDeep*(.55+.8*h)*(.35+uHorizon),heaven(r,.5),f);
          float s=max(0.,dot(r,uSun));c+=uGlow*(pow(s,420.)*5.+pow(s,60.)*.25);
          float foam=smoothstep(.66,.8,h+.08*fbm(p*3.))*uWave*exp(-d*.01);c=mix(c,uHorizon*.95,foam*.5);
          c=mix(c,uHorizon,1.-exp(-d*.00055));gl_FragColor=vec4(c,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`}))
    water.position.y=sea.level;water.frustumCulled=false;group.add(water)
  }
  return {group,uniforms,update(time,p){uniforms.uTime.value=time;dome.position.copy(p);if(water){water.position.x=p.x;water.position.z=p.z}},dispose(){dome.geometry.dispose();dome.material.dispose();water?.geometry.dispose();water?.material.dispose()}}
}
