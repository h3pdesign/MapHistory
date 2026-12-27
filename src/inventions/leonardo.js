import * as T from 'three'
import {across,drum,iron,oak,pale,place,upright} from './tools.js'
// Parts that return in Leonardo's machines: wheels with pegs, lantern pinions, linen, ropes and the men who work them.
export const linen=['#e4d8ba','shade'],rope=['#b79d6c','shade'],earth=['#6f5636','shade'],stone=['#a39a89','shade'],leather=['#7a4f2c','leather'],water=['#4f8f9c','lens'],grass=['#6d7a44','shade'],cane=['#c7a95a','wood']
const TAU=Math.PI*2
/** Matrices one after the other: what the first carries is moved by the next. */
export const chain=(first,...more)=>more.reduce((all,m)=>all.multiply(m),first.clone())
export const lerp=(a,b,f)=>a+(b-a)*f
export const near=(now,goal,past,slow)=>now+(goal-now)*Math.min(1,past/slow)
/** A thin cloth between rows of points, each row with the same number of points. */
export function cloth(k,rows,look=linen){
  const n=rows[0].length,index=[],g=new T.BufferGeometry()
  for(let r=0;r<rows.length-1;r++)for(let i=0;i<n-1;i++){const a=r*n+i;index.push(a,a+1,a+n,a+1,a+n+1,a+n)}
  g.setAttribute('position',new T.Float32BufferAttribute(rows.flat(2),3));g.setIndex(index);g.computeVertexNormals();k.add(g,look)
}
/** A wheel in the plane of x and y with teeth on its rim. */
export function cog(k,r,teeth,thick,look=oak,{tooth=pale,hub=.16,spokes=0,long=.05,wide=.42}={}){
  if(spokes){k.ring([0,0,0],r-.045,.04,look,[],Math.max(40,teeth));for(let i=0;i<spokes;i++){const a=i/spokes*TAU;k.at([0,0,0],[0,0,a],()=>k.box([r/2,0,0],[r-.05,.05,thick*.7],look))}}
  else across(k,drum(-thick/2,thick/2,r),look,[0,0,0],Math.max(40,teeth))
  across(k,drum(-thick*.8,thick*.8,r*hub),look,[0,0,0],20)
  const w=TAU*r/teeth*wide
  for(let i=0;i<teeth;i++)k.at([0,0,0],[0,0,i/teeth*TAU],()=>k.box([r+long/2-.004,0,0],[long+.008,w,thick*.8],tooth))
}
/** A wheel in the plane of x and y whose pegs stand on its side, towards z (side 1) or away from it. */
export function pegs(k,r,count,thick,look=oak,{side=1,long=.07,peg=.013,ring=0,tooth=pale}={}){
  if(ring)across(k,[[-thick/2,r-ring],[-thick/2,r+.03],[thick/2,r+.03],[thick/2,r-ring],[-thick/2,r-ring]],look,[0,0,0],56);else across(k,drum(-thick/2,thick/2,r+.03),look,[0,0,0],56)
  for(let i=0;i<count;i++){const a=i/count*TAU,x=Math.cos(a)*r,y=Math.sin(a)*r;k.bar([x,y,side*thick*.4],[x,y,side*(thick/2+long)],peg,tooth,peg*.8,7)}
}
/** A lantern pinion that stands along y: two discs with staves between them. */
export function lantern(k,r,staves,high,look=oak){
  for(const s of [-1,1])upright(k,drum(s*high/2-.014,s*high/2+.014,r+.02),look,[0,0,0],26)
  for(let i=0;i<staves;i++){const a=i/staves*TAU;k.bar([Math.cos(a)*r,-high/2,Math.sin(a)*r],[Math.cos(a)*r,high/2,Math.sin(a)*r],.011,pale,.011,8)}
}
/** A cart wheel in the plane of x and y with an iron tyre. */
export function cartwheel(k,r,thick,spokes=8,look=oak){
  k.ring([0,0,0],r-.035,.03,look,[],48);across(k,[[-thick/2,r-.02],[-thick/2,r],[thick/2,r],[thick/2,r-.02],[-thick/2,r-.02]],iron,[0,0,0],48)
  across(k,[[-thick,0],[-thick,.045],[-thick*.4,.07],[thick*.4,.07],[thick,.045],[thick,0]],look,[0,0,0],20)
  for(let i=0;i<spokes;i++){const a=i/spokes*TAU;k.bar([Math.cos(a)*.05,Math.sin(a)*.05,0],[Math.cos(a)*(r-.04),Math.sin(a)*(r-.04),0],.018,look,.014,8)}
}
/** A man from the late 15th century. Hands and feet, right and left, hip and neck are places; bend tells to which side elbows and knees go. size is his height in metres of the model. */
export function man(k,{hip,neck,hands=[],feet=[],size=1,coat=['#7b3b34','shade'],hose=['#3b4a63','shade'],elbow=[0,-.05,0],knee=[.08,.04,0],cap=['#2f2a26','shade'],face=[1,0,0]}){
  const u=size,H=new T.Vector3(...hip),N=new T.Vector3(...neck),up=N.clone().sub(H).normalize(),side=new T.Vector3().crossVectors(new T.Vector3(...face),up).normalize(),skin=['#cf9f7c','skin'],at=(p,v,f)=>p.clone().addScaledVector(v,f).toArray(),mid=(a,b,o,f=.5)=>a.map((v,i)=>v+(b[i]-v)*f+o[i]*u)
  k.tube([at(H,up,-.03*u),at(H,up,.05*u),at(H,up,.2*u),N.toArray()],[[.075*u,.06*u],[.082*u,.062*u],[.098*u,.068*u],[.05*u,.045*u]],coat,{n:12,across:side.toArray()})
  k.bar(N.toArray(),at(N,up,.05*u),.025*u,skin)
  const head=N.clone().addScaledVector(up,.095*u);k.ball(head.toArray(),[.05*u,.062*u,.047*u],skin,{n:14});k.ball(at(head,up,.024*u),[.057*u,.043*u,.055*u],cap,{n:14})
  k.ball(head.clone().addScaledVector(new T.Vector3(...face),.05*u).toArray(),.012*u,skin,{n:8})
  hands.forEach((h,i)=>{const s=i?-1:1,a=N.clone().addScaledVector(up,-.03*u).addScaledVector(side,s*.09*u).toArray(),e=mid(a,h,elbow);k.tube([a,e,h],[.034*u,.028*u,.02*u],coat,{n:9});k.ball(h,.023*u,skin,{n:9})})
  feet.forEach((f,i)=>{const s=i?-1:1,a=H.clone().addScaledVector(side,s*.045*u).toArray(),e=mid(a,f,knee);k.tube([a,e,f],[.05*u,.036*u,.024*u],hose,{n:9});k.at(f,[0,0,0],()=>k.ball([face[0]*.03*u,0,face[2]*.03*u],[.05*u,.02*u,.026*u],['#3a2a1c','leather'],{n:9}))})
}
/** A round plate of ground under a model. */
export const ground=(k,r,look=grass,high=.05,at=[0,0,0])=>upright(k,[[0,0],[0,r],[high*.6,r],[high,r-.03],[high,0]],look,at,64)
/** A straight part drawn along y, one metre long, between two places in space. */
export function between(a,b,thick=1){
  const A=new T.Vector3(...a),d=new T.Vector3(...b).sub(A),l=d.length()||1e-5
  return new T.Matrix4().compose(A,new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.divideScalar(l)),new T.Vector3(thick,l,thick))
}
/** A rope that follows two moving places. from and to give them for each moment. */
export const cord=(k,from,to,r=.007,look=rope)=>k.moves(t=>between(from(t),to(t)),()=>k.bar([0,0,0],[0,1,0],r,look,r,6))
/** Smoke of a shot that swells and is gone, age in seconds. */
export const puff=(age,at,way,long=1.6)=>age<=0||age>long?place(0,0,0,[],1e-5):place(...at.map((v,i)=>v+way[i]*(1-Math.exp(-age*3))),[],(.25+age*1.1)*(1-age/long)**.5)
/** A leg or arm that moves: from hip to foot over a knee, all given for each moment. */
export function limb(k,from,knee,to,r,look,shoe){
  cord(k,from,knee,r,look);cord(k,knee,to,r*.8,look);k.moves(t=>place(...knee(t)),()=>k.ball([0,0,0],r*1.02,look,{n:10}))
  if(shoe)k.moves(t=>place(...to(t)),()=>k.ball([r*.6,-r*.2,0],[r*1.5,r*.6,r*.8],['#3a2a1c','leather'],{n:9}))
}
