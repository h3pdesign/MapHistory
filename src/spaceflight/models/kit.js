import * as T from 'three'
import {DARK,GREY,STEEL,TAU,WHITE,ball,bell,box,drum,field,fine,foilDrum,hoop,move,ring,rod,seam,solar,tube} from '../../moon/shapes.js'

// Parts that the spacecraft and stations of the museum share, in metres. A module is built upwards from 0 and then laid to where it belongs with lay().
const P=Math.PI
/** Which way a module that was built upwards points. */
export const to={x:[0,0,-P/2],left:[0,0,P/2],z:[P/2,0,0],back:[-P/2,0,0],up:[0,0,0],down:[P,0,0]}
export const lay=(parts,at,way='up',size=1)=>move(parts,at,Array.isArray(way)?way:to[way],size)
/** Makes the same part for each of the given sides. */
export const each=(signs,make)=>signs.flatMap(make)
/** A panel of solar cells w by h metres: the thin sheet of src/moon/shapes.js, enlarged as a whole. */
export const wing=(w,h,at,turn,nx,ny,colour)=>{const k=Math.max(w,h)/2;return move(solar(w/k,h/k,[0,0,0],undefined,nx,ny,colour),at,turn,k)}
/** A can with sloping ends, from 0 to l. */
export const can=(l,r,colour=WHITE,{neck=.5,slope=r*.32,tail=neck,bands=3,rails=4}={})=>[
  tube(0,slope,r*neck,r,colour),tube(slope,l-slope,r,r,colour),tube(l-slope,l,r,r*tail,colour),
  Array.from({length:bands},(_,i)=>seam(slope+(l-2*slope)*(i+1)/(bands+1),r,GREY,r*.03)),seam(slope,r,DARK,r*.04),seam(l-slope,r,DARK,r*.04),
  // Handrails
  fine(()=>ring(rails,a=>{const x=Math.cos(a)*r*1.05,z=Math.sin(a)*r*1.05;return [rod([x,slope*1.3,z],[x,l-slope*1.3,z],r*.014,'#d9b64a'),...Array.from({length:5},(_,i)=>rod([x/1.05,slope*1.3+(l-slope*2.6)*i/4,z/1.05],[x,slope*1.3+(l-slope*2.6)*i/4,z],r*.014,GREY))]},.5))]
/** A ball with a docking collar on each of the named ways. */
export const node=(r,ways,colour=WHITE)=>[ball(r,[0,0,0],colour,30),ways.map(w=>lay([tube(r*.8,r*1.1,r*.62,r*.62,GREY),tube(r*1.1,r*1.16,r*.5,r*.5,DARK)],[0,0,0],w))]
/** A round window in its frame on a tube. */
export const pane=(r,a,y,size=.13)=>[move([drum(.05,size*1.3,STEEL,[0,0,0],[0,0,P/2]),drum(.06,size,'#16202c',[.005,0,0],[0,0,P/2])],[Math.cos(a)*r,y,Math.sin(a)*r],[0,-a,0])]
/** Boxes and small things that stand on a hull, scattered the same way each time. */
export const clutter=(a,b,r,n,seed=5,colours=[WHITE,GREY,'#c9c3b2',STEEL])=>fine(()=>{
  const roll=()=>(seed=seed*16807%2147483647)/2147483647
  return Array.from({length:n},(_,i)=>{const w=roll()*TAU,y=a+(b-a)*roll(),s=r*(.08+roll()*.12);return move([box([s*.7,s*(1+roll()*2),s*(1+roll())],[0,0,0],colours[i%colours.length])],[Math.cos(w)*(r+s*.2),y,Math.sin(w)*(r+s*.2)],[0,-w,0])})
})
/** A Soyuz, its docking collar at 0 and the rest above it, so that lay() lets it stand out from a port. Wings span 10.6 m. */
export function soyuz({wings=true,green='#8b9384',white='#c9ccc4'}={}){
  const dark='#5f6660'
  return [
    tube(0,.16,.3,.62,GREY),fine(()=>[rod([0,-.22,0],[0,.1,0],.05,STEEL),hoop(.5,.04,[0,.04,0],STEEL)]),
    tube(.16,.62,.62,1.06,green),tube(.62,1.95,1.1,1.1,green),tube(1.95,2.4,1.06,.7,green),[.62,1.28,1.95].map(y=>seam(y,1.1,DARK,.05)),pane(1.1,.9,1.3,.16),pane(1.1,.9+P,1.3,.16),
    tube(2.4,2.62,.62,.72,DARK),tube(2.62,3.2,.72,1.0,dark),tube(3.2,4.4,1.0,1.1,dark),pane(1.0,.4,3.35,.14),pane(1.0,.4+P,3.35,.14),fine(()=>ring(8,a=>rod([Math.cos(a)*.74,2.66,Math.sin(a)*.74],[Math.cos(a)*1.11,4.4,Math.sin(a)*1.11],.02,GREY))),
    tube(4.4,4.75,1.1,1.1,STEEL),tube(4.75,6.5,1.1,1.1,white),tube(6.5,7.15,1.1,1.36,white),tube(7.15,7.2,1.36,.9,GREY),[4.75,5.6,6.5].map(y=>seam(y,1.1,GREY,.05)),
    fine(()=>[ring(4,a=>box([.16,.5,.3],[Math.cos(a)*1.12,5.2,Math.sin(a)*1.12],GREY,[0,-a,0]),P/4),ring(14,a=>rod([Math.cos(a)*1.11,4.8,Math.sin(a)*1.11],[Math.cos(a)*1.11,6.5,Math.sin(a)*1.11],.018,GREY)),
      // Two arms with the antennas for docking
      rod([0,2.2,1],[0,1.7,2],.035,STEEL),box([.3,.3,.05],[0,1.65,2.05],WHITE),rod([0,2.2,-1],[0,1.7,-2],.035,STEEL),drum(.05,.22,WHITE,[0,1.65,-2.05],[P/2,0,0])]),
    lay(bell(.34,0,.55),[0,7.2,0],'down'),fine(()=>ring(4,a=>lay(bell(.09,0,.2),[Math.cos(a)*.75,7.2,Math.sin(a)*.75],'down'),P/4)),
    wings?each([-1,1],s=>[rod([s*1.1,5.9,0],[s*1.5,5.9,0],.06,STEEL),...[0,1,2,3].map(i=>wing(.92,1.5,[s*(1.96+i*.96),5.9,0],[0,(i%2?-.1:.1),0],6,9))]):[]]
}
/** A capsule of an Apollo flight with its service module, its nose at 0. */
export const apollo=()=>{
  const silver='#cfd4d8'
  return [tube(0,.25,.4,.4,GREY),tube(.25,.5,.42,.62,GREY),tube(.5,3.45,.62,1.95,silver),tube(3.45,3.7,1.95,1.9,'#7a5a44'),seam(1.1,.88,GREY,.04),seam(2.6,1.56,GREY,.04),ring(4,a=>fine(()=>[move([box([.05,.34,.34],[0,0,0],DARK)],[Math.cos(a)*1.28,2.1,Math.sin(a)*1.28],[0,-a,.43])]),.5),
    tube(3.8,8.1,1.95,1.95,WHITE),seam(3.9,1.95,GREY,.08),seam(7.9,1.95,GREY,.08),fine(()=>ring(6,a=>rod([Math.cos(a)*1.96,3.9,Math.sin(a)*1.96],[Math.cos(a)*1.96,8,Math.sin(a)*1.96],.02,GREY))),
    field(5.6,7.4,1.96,P/2,1.1,'#aeb4b8'),field(5.6,7.4,1.96,-P/2,1.1,'#aeb4b8'),ring(4,a=>[box([.3,.8,.5],[Math.cos(a)*2.05,4.9,Math.sin(a)*2.05],WHITE,[0,-a,0]),fine(()=>[-.55,.55].map(k=>lay(bell(.13,0,.26),[Math.cos(a)*2.15,4.9+k*.6,Math.sin(a)*2.15],k<0?'up':'down')))],P/4),
    tube(8.1,8.25,1.95,1.2,GREY),lay(bell(1.15,0,2.7),[0,8.1,0],'down')]
}
/** A man or woman in a suit, 1.8 m tall, lying or standing as `turn` says. */
export const floating=(suit,at,turn)=>move(suit(),at,turn,1.9)
export const foilCan=(a,b,r,colour,sides=16)=>foilDrum(a,b,r,r,sides,colour)
/**
 * The model as src/planeStage.js sets it. meshes are in metres. Without `footed` a rod holds it at the point `hold` (x and z). earth or felt colour the ground.
 * look: angle, height and zoom of the first view. Everything comes out about twelve units large, so that the rod and the light fit.
 */
export function staged(meshes,{footed=false,earth,felt,look=[35,14,1],hold,tilt=[0,0,0],shade=.56,borrowed=false}={}){
  const group=new T.Group(),inner=new T.Group();inner.add(...meshes);inner.rotation.set(...tilt);group.add(inner)
  group.updateMatrixWorld(true)
  const box=new T.Box3().setFromObject(group,true),size=box.getSize(new T.Vector3()),mid=box.getCenter(new T.Vector3()),k=12/Math.max(size.x,size.y,size.z)
  inner.position.set(-(hold?.[0]??mid.x),footed?-box.min.y:-mid.y,-(hold?.[1]??mid.z))
  group.scale.setScalar(k);group.updateMatrixWorld(true);box.setFromObject(group,true)
  let belly=box.min.y
  if(!footed){const hit=new T.Raycaster(new T.Vector3(.003,box.min.y-5,.002),new T.Vector3(0,1,0)).intersectObject(group,true)[0];if(hit)belly=hit.point.y-.1}
  group.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true})
  // The strong light of the stand would bleach the white hulls, so every colour is made darker once.
  const shared=new Set()
  group.traverse(m=>{if(m.isMesh){shared.add(m.geometry);if(!borrowed){const c=m.geometry.attributes.color;for(let i=0;i<c.array.length;i++)c.array[i]*=shade}}})
  return {group,box,foot:box.clone(),footed,earth,felt,belly,lift:belly-box.min.y,length:size.x*k,span:Math.max(size.x,size.z)*k,tail:size.z*k/2,props:[],parts:[],scale:k,look,dispose(){for(const g of shared)g.dispose()}}
}
