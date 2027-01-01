// Opens the city model of Rome for the walk in rome.js: what of it stands around the Forum goes to the worker, and the city is drawn from where the visitor stands.
import * as T from 'three'
import {cityFile,openCity} from '../cityView.js'
import {close,colours,hex} from '../cityModel.js'
import {stones} from '../romanForum.js'
import {BOX,DEEP} from './romeTour.js'

const YEAR=320,HOUR=15,STEP=2,NEAR=75
const metal=[[stones.gilt,'gold'],[stones.bronze,'copper'],['gold','gold'],['bronze','copper']]
/** What the city model hands over, because one comes close to it here. */
function collect(){
  const near={statue:[],capital:[],relief:[],door:[],curia:[]},[x0,x1,z0,z1]=BOX
  close.take=(kind,o)=>{
    const [x,,z]=o.a||[o.x,0,o.z];if(x<x0||x>x1||z<z0||z>z1)return false
    if(o.ink){o.made=metal.find(m=>m[0]===o.ink)?.[1];o.ink=typeof o.ink==='string'?hex(colours[o.ink]||colours.marble):o.ink}
    near[kind].push(o);return true
  }
  return near
}
/** Stone, hedges and paving as they look from near by, added to what src/cityView.js draws. */
function closer(material,change){
  const was=material.onBeforeCompile,key=material.customProgramCacheKey
  material.onBeforeCompile=(s,r)=>{was(s,r);for(const [a,b] of change){if(!s.fragmentShader.includes(a))console.warn('romeCity',a);s.fragmentShader=s.fragmentShader.replace(a,b)}}
  material.customProgramCacheKey=()=>'walked-'+key.call(material);material.needsUpdate=true
}
const stone=[['.6*streak*','.3*streak*'],['diffuseColor.rgb=paint*k;',`
        float step_=length(fwidth(site)),near_=1.-smoothstep(.006,.05,step_);
        if(kind==0&&paint.g>paint.r*1.05&&paint.g>paint.b*1.25){
          // Clipped box: small leaves, light on top and dark between.
          vec2 g=vec2(dot(site.xz,vec2(.8,.6)),site.y+dot(site.xz,vec2(-.6,.8)));
          float leaf=grain(g*26.),tuft=grain(g*5.);paint*=mix(vec3(1.),mix(vec3(.35,.4,.3),vec3(1.5,1.45,1.1),leaf*.75+tuft*.25),.9*(1.-smoothstep(.01,.12,step_)));
        }else if(near_>0.&&(kind==0||kind==8||kind==9||kind==10||kind==13)){
          // Marble has grey veins and a fine grain.
          vec2 g=vec2(dot(site.xz,vec2(.83,.56)),site.y*1.1+dot(site.xz,vec2(-.4,.5)));
          float bend=grain(g*.9)*3.+grain(g*3.1)*1.1,vein=1.-smoothstep(0.,.11,abs(sin(g.x*1.3+g.y*.8+bend*2.2)));
          paint*=1.-near_*(.2*vein*grain(g*1.7+9.)+.1*(grain(g*34.)-.5)+.12*(grain(g*6.)-.5));
        }
        diffuseColor.rgb=paint*k;`]]
// The valley of the Forum was paved all over: slabs of travertine and tufa, worn, with earth in the joints.
const paving=[['diffuseColor.rgb=soil(diffuseColor.rgb,vGround);',`diffuseColor.rgb=soil(diffuseColor.rgb,vGround);
  {
    vec2 a=vec2(-250.,-85.),b=vec2(90.,110.),d=b-a,o=vGround-a;float off=length(o-d*clamp(dot(o,d)/dot(d,d),0.,1.)),in_=1.-smoothstep(62.,78.,off+6.*grain(vGround*.2));
    in_*=step(diffuseColor.g,diffuseColor.r*1.01)*step(diffuseColor.b,diffuseColor.r);
    vec2 p=vec2(dot(vGround,vec2(.91,.414)),dot(vGround,vec2(-.414,.91)));p.y/=.92;float row=floor(p.y);p.x=p.x/1.45+DOT(vec2(row,3.))*7.;
    float more=DOT(vec2(floor(p.x),row));vec2 f=fract(p),w=fwidth(vGround);f.x=more>.55?f.x:fract(f.x*1.6);
    float gap=1.-smoothstep(.012,.03,min(min(f.x,1.-f.x),min(f.y,1.-f.y))),far_=clamp(1.5-3.*max(w.x,w.y),0.,1.),tone=DOT(vec2(floor(p.x*1.6),row+7.));
    vec3 slab=mix(vec3(.5,.45,.36),vec3(.6,.55,.46),tone)*(.86+.28*grain(vGround*.35))*(1.+.16*(grain(vGround*9.)-.5)+.1*(grain(vGround*37.)-.5));
    slab=mix(slab,slab*vec3(.62,.56,.46),smoothstep(.55,.85,grain(vGround*.9+4.))*.5);
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(slab*.95,mix(slab,vec3(.2,.16,.1),gap*.8),far_),in_);
  }`]]
export async function surround({view,fast}){
  const host=Object.assign(document.createElement('div'),{className:'walkCity'});view.prepend(host)
  const plan={...await cityFile('rome'),walked:true,hour:HOUR};plan.sights=[[['Forum','Forum'],12.4866,41.8918,420,140]]
  const near=collect()
  let late // Its time limit would hold the city in memory for a minute after one has left.
  const city=await new Promise((done,fail)=>{const api=openCity({host,id:'rome',city:plan,year:YEAR,from:null,setYear(){},turned(){},ready:()=>done(api)});late=setTimeout(()=>fail(new Error('WebGL')),60000)}).catch(e=>{host.remove();throw e}).finally(()=>{clearTimeout(late);close.take=null})
  const [x0,x1,z0,z1]=BOX,{scene,renderer,ground,woods,aim,solid:[earth,...walls]}=city.parts(),{sun,crowd,homes,standing,solid}=city.walk((x0+x1)/2,(z0+z1)/2,fast?260:420)
  // The people of the city view are made to be seen from afar.
  crowd.visible=false
  closer(earth,paving);for(const m of walls.slice(0,3))if(!m.isMeshBasicMaterial)closer(m,stone)
  // Strong sun from the southwest, and less light from the sky than a view from far above needs.
  sun.intensity*=1.12;scene.traverse(o=>{if(o.isHemisphereLight)o.intensity*=.8})
  const list=[],put=(...p)=>{for(const v of p)list.push(...v)}
  for(const {array:a} of solid)for(let i=0;i<a.length;i+=9){if(Math.max(a[i],a[i+3],a[i+6])<x0||Math.min(a[i],a[i+3],a[i+6])>x1||Math.max(a[i+2],a[i+5],a[i+8])<z0||Math.min(a[i+2],a[i+5],a[i+8])>z1)continue;for(let k=0;k<9;k++)list.push(a[i+k])}
  const houses=list.length
  for(const h of homes){if(h.x<x0-30||h.x>x1+30||h.z<z0-30||h.z>z1+30)continue
    const c=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([p,q])=>[h.x+p*h.l/2*h.ux-q*h.w/2*h.uz,h.z+p*h.l/2*h.uz+q*h.w/2*h.ux]),y=ground(h.x,h.z)
    c.forEach((a,i)=>{const b=c[(i+1)%4],P=(p,v)=>[p[0],v,p[1]];put(P(a,y-6),P(b,y-6),P(b,y+h.h),P(a,y-6),P(b,y+h.h),P(a,y+h.h))})}
  const nx=Math.ceil((x1-x0)/STEP)+1,nz=Math.ceil((z1-z0)/STEP)+1,heights=new Float32Array(nx*nz);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)heights[i+j*nx]=ground(x0+i*STEP,z0+j*STEP)
  const named=n=>standing.find(i=>i.name[0]===n),road=named('Via Sacra').ways.toSorted((a,b)=>b.length-a.length)[0]
  const around={near,houses,solid:new Float32Array(list),land:{x0,z0,step:STEP,nx,heights},forum:named('Forum Romanum').parts[0].ring,road}
  sun.shadow.mapSize.setScalar(fast?1024:2048);sun.shadow.map?.dispose();sun.shadow.map=null
  Object.assign(sun.shadow.camera,{left:-NEAR,right:NEAR,top:NEAR,bottom:-NEAR,near:100,far:900});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0006;sun.shadow.normalBias=.06
  let last=null
  return {around,renderer,scene,
    /** True where the visitor is in the city and not in one of the halls. */
    outside:p=>p.y>DEEP+45,
    draw(camera){
      const p=camera.position
      // Shadows are drawn only around the visitor, and again when he has walked on.
      if(!last||last.distanceToSquared(p)>18**2){last=p.clone();sun.target.position.copy(p);sun.position.copy(aim).multiplyScalar(500).add(p);sun.target.updateMatrixWorld();renderer.shadowMap.needsUpdate=true}
      camera.updateMatrixWorld();woods.update(camera,renderer.domElement.height);renderer.render(scene,camera)
    },
    fresh(){last=null},
    dispose(){city.remove();host.remove()}}
}
