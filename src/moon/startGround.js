import * as T from 'three'
import {airColour,lightOfDay,noises,skyAbove,water} from './earthLook.js'

/* The Earth around a launch pad from the satellite and from aircraft: pictures that lie in each other, from 1600 km across
   down to 1.4 km, each about five times as sharp as the one around it (scripts/launchground.py). A second small picture tells
   built-up land (red), water (green) and trees (blue). The water moves, and by night the built-up land shines. */
const R=6371000,V=T.Vector3,{lerp,smoothstep}=T.MathUtils
const Y=new V(0,1,0)
/** Directions to the east and north at a place on the globe. */
export const compass=middle=>{const north=Y.clone().projectOnPlane(middle).normalize();return {middle,north,east:new V().crossVectors(north,middle).normalize()}}
const spot=(p,x,y)=>{const r=Math.hypot(x,y),c=r/R;return r?p.middle.clone().multiplyScalar(Math.cos(c)).addScaledVector(p.east,x/r*Math.sin(c)).addScaledVector(p.north,y/r*Math.sin(c)):p.middle.clone()}
const across=(p,q)=>{const x=q.dot(p.east),y=q.dot(p.north),l=Math.hypot(x,y),c=Math.atan2(l,q.dot(p.middle))*R;return l?[x/l*c,y/l*c]:[0,0]}
/** Height in metres from a square net of heights, at metres from its middle. */
export function heightAt(net,half,x,y){
  const n=Math.sqrt(net.length),c=Math.min(n-1.001,Math.max(0,(x/half+1)/2*(n-1))),r=Math.min(n-1.001,Math.max(0,(1-y/half)/2*(n-1))),i=Math.floor(c),j=Math.floor(r),u=c-i,v=r-j,at=(a,b)=>net[(j+b)*n+i+a]
  return (at(0,0)*(1-u)+at(1,0)*u)*(1-v)+(at(0,1)*(1-u)+at(1,1)*u)*v
}
const fragment=`#include <common>
  #include <logdepthbuf_pars_fragment>
  varying vec3 vAt;varying vec2 vPlace;
  uniform sampler2D map,kinds;uniform vec3 core,hole,pit;uniform float wide,soft,shown,radius,time,sharp;uniform vec4 flame;
  ${airColour}${lightOfDay}${noises}${water}${skyAbove}
  float flat2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec3 q=vec3(i,0.);
    return mix(mix(hash3(q),hash3(q+vec3(1,0,0)),f.x),mix(hash3(q+vec3(0,1,0)),hash3(q+vec3(1,1,0)),f.x),f.y);}
  void main(){
    #include <logdepthbuf_fragment>
    vec2 q=vPlace*2.-1.,far=abs(q-hole.xy),deep=abs(q-pit.xy);
    if(max(far.x,far.y)<hole.z||max(deep.x,deep.y)<pit.z)discard;
    float alpha=shown*(1.-smoothstep(soft,.985,max(abs(q.x),abs(q.y))));
    if(alpha<.003)discard;
    vec3 n=normalize(core+vAt/radius),colour=texture2D(map,vPlace).rgb,kind=texture2D(kinds,vPlace).rgb;
    vec2 m=(vPlace-.5)*wide;float step=max(1e-3,max(length(dFdx(m)),length(dFdy(m)))),wet=smoothstep(.35,.65,kind.g);
    // Finer than the picture, only where the camera is near. It is made up: tufts among trees and shrubs, sand and grass elsewhere.
    float grain=0.,size=wide/sharp*1.8;
    if(wet<1.&&step<size){
      for(int k=0;k<6;k++){
        if(size<step*1.7||size<.12)break;
        float show=1.-smoothstep(size*.25,size*.6,step);vec2 s=mat2(.8,.6,-.6,.8)*m/size+float(k)*17.3;
        float a=flat2(s);grain+=show*(kind.b>.1?mix(a-.5,(a-flat2(s+vec2(-.35,.45)))*1.5,clamp(kind.b*1.3,0.,1.)):a-.5);size*=.43;
      }
      colour*=1.+grain*mix(.40-.26*dot(colour,vec3(.33)),.66,kind.b)*(1.-wet);
    }
    vec2 uv=vec2(atan(-n.z,n.x)/6.2831853+.5,asin(clamp(n.y,-1.,1.))/3.1415927+.5);
    if(wet>0.){
      vec3 sea=colour;
      // Waves from 6 to 300 m, as far as the eye can tell them apart
      vec2 slope=vec2(0.);float wave=6.;
      for(int k=0;k<5;k++){
        float show=1.-smoothstep(wave*.2,wave*.55,step);
        if(show>0.){vec2 s=mat2(.86,.5,-.5,.86)*m/wave+vec2(time*(.55/sqrt(wave)),float(k)*7.7);float a=flat2(s);slope+=show*vec2(flat2(s+vec2(.2,0.))-a,flat2(s+vec2(0.,.2))-a);}
        wave*=2.7;
      }
      vec3 north=normalize(vec3(0.,1.,0.)-n*n.y),east=cross(north,n);
      sea=shine(sea,n,normalize(n+(east*slope.x+north*slope.y)*.42),wet);
      colour=mix(colour,sea,wet);
    }
    float day=daylight(n);
    colour*=sunny(n);
    if(day<1.){
      // Lamps on built-up land, single ones from near
      float lamps=kind.r;
      if(step<90.){vec2 s=m/55.,c=floor(s);float a=hash3(vec3(c,3.)),d=length(fract(s)-.5-(vec2(a,hash3(vec3(c,5.)))-.5)*.6)*55.;lamps*=mix(1.,.12+1.25*smoothstep(.25,.8,a)*exp(-d*d/max(50.,step*step*.6)),1.-smoothstep(30.,90.,step));}
      colour+=vec3(1.,.70,.36)*min(lamps,1.)*.72*(1.-day);
    }
    if(flame.w>0.){float d=distance(n,flame.xyz)*6371.;colour+=(colour*1.1+.05)*vec3(1.5,1.02,.62)*flame.w*(1.3*exp(-d*3.)+.5*exp(-d*.5))*(1.25-day);}
    colour=clouded(colour,n,uv,step/7413.);
    gl_FragColor=vec4(through(colour,n),alpha);
  }`
/** The net of one picture, bent like the globe, with its middle as the origin. */
function net(p,outer,radius,lift){
  const n=p.heights?Math.sqrt(p.heights.length):65,at=new Float32Array(n*n*3),uv=new Float32Array(n*n*2),index=[],origin=p.middle.clone().multiplyScalar(radius),metre=radius/R
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){
    const k=r*n+c,x=c/(n-1)*2-1,y=1-r/(n-1)*2,q=spot(p,x*p.half,y*p.half),rim=smoothstep(Math.max(Math.abs(x),Math.abs(y)),.68,.96)
    let h=0
    if(p.heights){h=p.heights[k];h=lerp(h,outer?.heights?heightAt(outer.heights,outer.half,...across(outer,q)):0,rim);p.heights[k]=h}
    q.multiplyScalar(radius+(h-lift)*metre).sub(origin)
    at.set([q.x,q.y,q.z],k*3);uv.set([(x+1)/2,(y+1)/2],k*2)
    if(r<n-1&&c<n-1)index.push(k,k+n,k+1,k+1,k+n,k+n+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(at,3))
  g.setAttribute('uv',new T.BufferAttribute(uv,2))
  g.setIndex(index)
  return {g,origin}
}
/** The ground of one launch site. add() takes the pictures from the widest to the sharpest, in any order of arrival. */
export function startGround({radius,world,time}){
  const group=new T.Group(),parts=[],pit=new V()
  let full=false
  group.visible=false
  return {
    group,
    /** All pictures are there, so that nothing of the globe shows within 400 km. */
    get full(){return full},
    add({order,direction,half,map,kinds,heights=null}){
      const p={order,half,heights,...compass(direction),grown:0,shown:{value:0},hole:{value:new V()},pit:{value:new V()}},outer=parts.filter(o=>o.order<order).at(-1)
      const {g,origin}=net(p,outer,radius,(5-order)*4)
      const material=new T.ShaderMaterial({transparent:true,depthWrite:!!heights,side:T.DoubleSide,fragmentShader:fragment,
        uniforms:{...world,map:{value:map},kinds:{value:kinds},core:{value:p.middle},hole:p.hole,pit:p.pit,wide:{value:half*2},sharp:{value:map.image?.width||1024},soft:{value:order?.72:.5},shown:p.shown,radius:{value:radius},time},
        vertexShader:`#include <common>
          #include <logdepthbuf_pars_vertex>
          varying vec3 vAt;varying vec2 vPlace;
          void main(){vAt=position;vPlace=uv;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
          #include <logdepthbuf_vertex>
          }`})
      p.mesh=Object.assign(new T.Mesh(g,material),{renderOrder:1+order*.1})
      p.mesh.position.copy(origin)
      group.add(p.mesh)
      parts.push(p);parts.sort((a,b)=>a.order-b.order)
    },
    /** Opens the ground where the pit for the flames is: metres from the pad to its middle, and half its width. */
    open(at,half){pit.set(at[0],at[1],half)},
    /** Fades pictures in once they are there and out from afar. Returns whether something still changes. */
    show(strength,step){
      let busy=false
      parts.forEach((p,i)=>{
        p.grown=Math.min(1,p.grown+step)
        busy||=p.grown<1
        p.shown.value=p.grown*strength
        const inner=parts[i+1]
        if(inner?.grown===1&&strength===1){const [x,y]=across(p,inner.middle);p.hole.value.set(x/p.half,y/p.half,inner.half/p.half*.66)}else p.hole.value.z=0
        if(p.order>2)p.pit.value.copy(pit).divideScalar(p.half)
      })
      group.visible=strength>0&&parts.length>0
      full=strength===1&&parts[0]?.order===0&&!busy
      return busy
    },
    rise(x,y){const p=parts.findLast(p=>p.heights&&Math.max(Math.abs(x),Math.abs(y))<p.half*.95);return p?heightAt(p.heights,p.half,x,y):0},
    dispose(){for(const p of parts){p.mesh.geometry.dispose();for(const k of ['map','kinds'])p.mesh.material.uniforms[k].value.dispose();p.mesh.material.dispose()}group.removeFromParent()}
  }
}
