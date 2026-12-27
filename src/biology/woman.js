// The measured body is a man's. From it a woman of average shape is made by moving every point a little: narrower shoulders and chest, a wider and
// lower pelvis with a wide angle below the pubic bone, slimmer limbs, a smaller head with a smooth brow. One rule for all layers keeps them together.
const {abs,exp,sign}=Math
/** A soft step from 0 at a to 1 at b. */
const step=(a,b,v)=>{const t=v<=(a<b?a:b)?a<b?0:1:v>=(a<b?b:a)?a<b?1:0:(v-a)/(b-a);return t*t*(3-2*t)}
/** A smooth line through points [height, ...values], from top to bottom. */
const line=points=>{
  const list=points.slice().reverse()
  return (y,c=1)=>{let i=0;while(i<list.length-2&&y>list[i+1][0])i++;const a=list[i],b=list[i+1];return a[c]+(b[c]-a[c])*step(a[0],b[0],y)}
}
// How much narrower or wider and how much flatter the trunk and the legs become at a height, and where the arms begin.
const wide=line([[1.64,.95],[1.5,.95],[1.43,.88],[1.36,.9],[1.25,.9],[1.16,.89],[1.06,.88],[.97,1.02],[.9,1.08],[.8,1.09],[.7,1.03],[.55,.96],[.44,.92],[.3,.94],[.08,.93],[0,.93]])
const deep=line([[1.64,.95],[1.5,.95],[1.43,.88],[1.36,.92],[1.2,.88],[1.06,.87],[.95,.94],[.85,1],[.7,.98],[.44,.95],[0,.94]])
const border=line([[1.4,.17],[1.3,.152],[1.2,.153],[1.1,.166],[1,.185],[.9,.196],[.8,.208],[.6,.212]])
// The middle of arm and leg: height, sideways, forward.
const arm=line([[1.4,.16,.075],[1.33,.165,.073],[1.28,.178,.072],[1.2,.195,.066],[1.12,.207,.058],[1.05,.215,.06],[.98,.229,.07],[.9,.241,.09],[.84,.253,.11],[.74,.272,.145],[.66,.265,.172]])
const leg=line([[.84,.1,.09],[.75,.105,.083],[.65,.1,.095],[.55,.088,.09],[.45,.074,.072],[.4,.077,.067],[.3,.08,.08],[.2,.08,.076],[.1,.077,.063],[0,.09,.08]])
const slim={bones:[.93,.95],muscles:[.84,.9],skin:[.86,.96]},rest=[.9,.94]
/** Where a point of the measured man lies in the woman. */
export function woman(x,y,z,layer){
  const [thin,lean]=slim[layer]||rest,skin=layer==='skin',a0=abs(x),far=a0>.12&&y<1.4?step(border(y)-.014,border(y)+.014,a0):0,low=layer==='female'?0:(1-far)*step(.84,.7,y)*step(0,.05,a0)
  let a=a0,Y=y,Z=z
  // Limbs become thinner around their own middle.
  if(far>0){const k=far*step(1.4,1.26,y)*(y<.84?.6:1)*(1-thin);a+=(arm(y)-a)*k;Z+=(arm(y,2)-Z)*k}
  if(low>0){const k=low*(1-lean)*(y<.09?.5:1);a+=(leg(y)-a)*k;Z+=(leg(y,2)-Z)*k}
  const edge=border(y),w=wide(y);a=far?a*w*(1-far)+far*(a+edge*(w-1)):a*w
  const depth=deep(y)*(1-far)+far;Z=.075+(Z-.075)*depth
  if(y>1.44){
    // A rounder, more upright forehead without strong brows, a smaller chin.
    const front=step(.11,.17,z)
    if(layer!=='brain')Z+=front*(.0022*exp(-(((y-1.592)/.016)**2))-(skin?.0025:.0045)*exp(-(((y-1.568)/.012)**2)))
    if(skin)Z-=.006*exp(-(((y-1.528)/.014)**2)-(x/.012)**2)*front
    if(y<1.51){a*=1-.07*step(1.51,1.47,y)*step(.07,.12,z);Y+=.006*step(1.5,1.455,y)*step(.1,.15,z)}
  }
  if(y>1.37&&y<1.45&&a0<.035)Z-=.006*exp(-(((y-1.415)/.018)**2))*(1-a0/.035)*step(.09,.12,z)
  // The pubic arch opens. Outlines of skin and the soft organs stay.
  if((layer==='bones'||layer==='muscles')&&y<.83&&y>.7&&a0<.13)a+=a0*.34*(1-a0/.13)*step(.822,.775,y)*step(.7,.74,y)*step(.16,.05,z-.02)
  // The pelvis is lower, so all above it comes down a little.
  Y-=.011*step(.81,.965,y)
  if(skin){
    for(const s of [-1,1]){
      const u=(x-s*.07)/.064,v=(y-1.2)/(y>1.2?.1:.056),q=1-u*u-v*v;if(q>0)Z+=.042*(y>1.2?q*(1-.35*v):q**1.45)*step(.12,.17,z)*(1-far)
    }
    // Hips and seat are rounder, the belly is flatter.
    Z-=.01*exp(-(((y-.82)/.07)**2)-((a0-.065)/.05)**2)*step(.03,-.01,z)
    Z-=.022*exp(-(((y-1.02)/.13)**2)-(x/.1)**2)*step(.15,.2,z)
    if(!far)a+=.008*exp(-(((y-.79)/.09)**2))*step(.1,.16,a0)
  }
  return [sign(x)*a*.945,Y*.945,.01+(Z-.01)*.95]
}
/** The points and light of a mesh in the shape of the woman, as the difference to the man. */
export function change(g,layer){
  const at=g.attributes.position.array,n=g.attributes.normal.array,to=new Float32Array(at.length)
  for(let i=0;i<at.length;i+=3)to.set(woman(at[i],at[i+1],at[i+2],layer),i)
  const other=g.clone();other.attributes.position.array.set(to);other.computeVertexNormals()
  const m=other.attributes.normal.array;for(let i=0;i<to.length;i++){to[i]-=at[i];m[i]-=n[i]}
  return [to,m]
}
