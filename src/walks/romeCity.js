// Opens the city model of Rome for the walk in rome.js: what of it stands around the Forum goes to the worker, and the city is drawn from where the visitor stands.
import * as T from 'three'
import {cityFile,openCity} from '../cityView.js'
import {BOX,DEEP} from './romeTour.js'

const YEAR=320,HOUR=10.4,STEP=2,NEAR=75
export async function surround({view,fast}){
  const host=Object.assign(document.createElement('div'),{className:'walkCity'});view.prepend(host)
  const plan={...await cityFile('rome'),walked:true,hour:HOUR};plan.sights=[[['Forum','Forum'],12.4866,41.8918,420,140]]
  const city=await new Promise((done,fail)=>{const api=openCity({host,id:'rome',city:plan,year:YEAR,from:null,setYear(){},turned(){},ready:()=>done(api)});setTimeout(()=>fail(new Error('WebGL')),60000)}).catch(e=>{host.remove();throw e})
  const [x0,x1,z0,z1]=BOX,{scene,renderer,ground,woods,aim}=city.parts(),{sun,crowd,homes,standing,solid}=city.walk((x0+x1)/2,(z0+z1)/2,fast?260:420)
  // The people of the city view are made to be seen from afar.
  crowd.visible=false
  const list=[],put=(...p)=>{for(const v of p)list.push(...v)}
  for(const {array:a} of solid)for(let i=0;i<a.length;i+=9){if(Math.max(a[i],a[i+3],a[i+6])<x0||Math.min(a[i],a[i+3],a[i+6])>x1||Math.max(a[i+2],a[i+5],a[i+8])<z0||Math.min(a[i+2],a[i+5],a[i+8])>z1)continue;for(let k=0;k<9;k++)list.push(a[i+k])}
  for(const h of homes){if(h.x<x0-30||h.x>x1+30||h.z<z0-30||h.z>z1+30)continue
    const c=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([p,q])=>[h.x+p*h.l/2*h.ux-q*h.w/2*h.uz,h.z+p*h.l/2*h.uz+q*h.w/2*h.ux]),y=ground(h.x,h.z)
    c.forEach((a,i)=>{const b=c[(i+1)%4],P=(p,v)=>[p[0],v,p[1]];put(P(a,y-6),P(b,y-6),P(b,y+h.h),P(a,y-6),P(b,y+h.h),P(a,y+h.h))})}
  const nx=Math.ceil((x1-x0)/STEP)+1,nz=Math.ceil((z1-z0)/STEP)+1,heights=new Float32Array(nx*nz);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)heights[i+j*nx]=ground(x0+i*STEP,z0+j*STEP)
  const named=n=>standing.find(i=>i.name[0]===n),road=named('Via Sacra').ways.toSorted((a,b)=>b.length-a.length)[0]
  const around={solid:new Float32Array(list),land:{x0,z0,step:STEP,nx,heights},forum:named('Forum Romanum').parts[0].ring,road}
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
