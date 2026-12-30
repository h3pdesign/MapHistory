import {soften} from './surface.js'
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
// How far the lower belly of the measured man stands out and goes back, down to the pubic bone.
const belly=line([[1.03,0],[.96,.008],[.91,.018],[.87,.0185],[.83,.011],[.8,0]])
const slim={bones:[.93,.95],muscles:[.78,.86],skin:[.86,.96]},rest=[.9,.94]
/** How deep the navel lies at a place, all in millimetres. */
export const navel=(x,y)=>7*exp(-((x/6)**2)-((y-984)/(y>984?6:8))**2)-1.2*exp(-((x/13)**2)-((y-984)/13)**2)
/** Where a point of the measured man lies in the woman. */
export function woman(x,y,z,layer){
  const [thin,lean]=slim[layer]||rest,skin=layer==='skin',a0=abs(x),far=a0>.12&&y<1.4?step(border(y)-.014,border(y)+.014,a0):0,low=layer==='female'?0:(1-far)*step(.84,.7,y)*step(0,.05,a0)
  let a=a0,Y=y,Z=z
  // Limbs become thinner around their own middle.
  if(far>0){const k=far*step(1.4,1.26,y)*(.6+.4*step(.815,.865,y))*(1-thin);a+=(arm(y)-a)*k;Z+=(arm(y,2)-Z)*k}
  if(low>0){const k=low*(1-lean)*(.5+.5*step(.07,.11,y));a+=(leg(y)-a)*k;Z+=(leg(y,2)-Z)*k}
  const edge=border(y),w=wide(y);a=far?a*w*(1-far)+far*(a+edge*(w-1)):a*w
  const depth=deep(y)*(1-far)+far;Z=.075+(Z-.075)*depth
  if(y>1.41){
    // A rounder, more upright forehead without strong brows, a smaller chin.
    const front=step(.11,.17,z)
    if(layer!=='brain')Z+=front*(.0022*exp(-(((y-1.592)/.016)**2))-(skin?.0025:.0045)*exp(-(((y-1.568)/.012)**2)))
    if(skin)Z-=.006*exp(-(((y-1.528)/.014)**2)-(x/.012)**2)*front
    if(y<1.51){
      // Fade the jaw into the neck instead of cutting the chin at one height.
      const jaw=step(1.41,1.453,y)
      a*=1-.07*step(1.51,1.47,y)*step(.07,.12,z)*jaw
      Y+=.006*step(1.5,1.455,y)*step(.1,.15,z)*jaw
    }
  }
  if(y>1.4&&a0<.08&&layer!=='brain'){
    // A smaller nose that points up a little, larger eyes under a higher brow, a narrower jaw and a shorter chin.
    const nose=step(.03,.012,a0)*step(1.475,1.488,y)*step(1.54,1.518,y)*step(.186,.196,z);Z-=nose*(z-.186)*.32;Y+=nose*.0025;a*=1-.12*nose
    const u=(a0-.032)/.022,v=(y-1.53)/.015,eye=exp(-u*u-v*v)*step(.14,.165,z);a+=(a0-.032)*.16*eye;Y+=(y-1.53)*.2*eye
    a*=1-.05*step(1.475,1.435,y)*step(.1,.16,z)
    if(skin){
      const brow=step(1.538,1.544,y)*step(1.562,1.554,y)*step(.008,.018,a0)*step(.155,.17,z);Y+=((1.551-y)*.35+.0022)*brow
      Z+=.0032*exp(-(((y-1.468)/.0095)**2)-(x/.02)**2)*step(.18,.19,z)+.0026*exp(-(((y-1.496)/.018)**2)-((a0-.043)/.02)**2)*step(.14,.17,z)
    }
  }
  // A slender neck, and shoulders that slope from it.
  if(y>1.3&&y<1.48){const k=step(1.32,1.38,y)*step(1.47,1.43,y);a*=1-.12*k*step(.1,.06,a0);Z+=(.085-z)*.1*k*step(.1,.06,a0);Y-=.007*exp(-(((a0-.085)/.03)**2)-((y-1.385)/.03)**2)*step(.12,.08,z)}
  if(y>1.37&&y<1.45&&a0<.035)Z-=.006*exp(-(((y-1.415)/.018)**2))*(1-a0/.035)*step(.09,.12,z)
  // The pubic arch opens. Outlines of skin and the soft organs stay.
  if((layer==='bones'||layer==='muscles')&&y<.83&&y>.7&&a0<.13)a+=a0*.34*(1-a0/.13)*step(.822,.775,y)*step(.7,.74,y)*step(.16,.05,z-.02)
  // The pelvis is lower, so all above it comes down a little.
  Y-=.011*step(.81,.965,y)
  if(skin){
    // Follow the gland layer centred at 71 mm, with a gradual upper slope and a shorter lower fold.
    if(y>1.12&&y<1.32&&a0<.15&&z>.1){
      const u=(a0-.073)/.073,v=(y-1.196)/(y>1.196?.119:.064)
      const q=Math.max(0,1-u*u-v*v),front=step(.1,.164,z)*(1-far)
      const volume=q**1.25*(1-.38*Math.max(0,v))
      Z+=front*(.057*volume-.003*exp(-(((y-1.14)/.009)**2)-u*u*2))
      Y-=front*.004*volume
      a-=front*.009*exp(-(((a0-.088)/.035)**2)-((y-1.198)/.039)**2)*step(.02,.05,a0)
    }
    // Hips and seat are rounder, the belly is flatter.
    Z-=.01*exp(-(((y-.82)/.07)**2)-((a0-.065)/.05)**2)*step(.03,-.01,z)
    Z-=.022*exp(-(((y-1.02)/.13)**2)-(x/.1)**2)*step(.15,.2,z)
    if(y>.8&&y<1.03&&!far)Z-=belly(y)*step(.115,.02,a0)*step(.08,.14,z)
    if(!far)a+=.008*exp(-(((y-.79)/.09)**2))*step(.1,.16,a0)
  }
  return [sign(x)*a*.945,Y*.945,.01+(Z-.01)*.95]
}
/** Takes the folds of the measured man out of belly, waist and groin, and softens thighs, arms and back: points move to the middle of their neighbours. */
function smooth(to,corners,at,muscle){
  const much=new Float32Array(at.length/3),sum=new Float32Array(at.length),many=new Uint16Array(much.length)
  for(let i=0;i<much.length;i++){const x=abs(at[i*3]),y=at[i*3+1],z=at[i*3+2];if(y>.74&&y<1.17&&x<border(y)-.01)much[i]=step(.74,.79,y)*step(1.17,1.1,y)*step(-.01,.05,z)}
  for(let i=0;i<much.length;i++){const x=abs(at[i*3]),y=at[i*3+1],arm=x>border(y)-.01;much[i]=Math.max(much[i],y>1.36?0:arm?.3*step(.97,1.05,y)*step(1.36,1.28,y):y>1.1?0:.4*step(.5,.6,y)*step(.8,.74,y)*step(0,.03,x)+.22*step(.16,.24,y)*step(.6,.5,y))}
  // Muscles keep their edges and become flatter.
  if(muscle)for(let i=0;i<much.length;i++){const y=at[i*3+1];much[i]=y>1.42||y<.12||y<.95&&abs(at[i*3])>border(y)-.01?0:.35}
  for(const i of corners)many[i]+=2
  for(let t=0;t<(muscle?8:24);t++){
    sum.fill(0)
    for(let k=0;k<corners.length;k+=3){
      const a=corners[k],b=corners[k+1],c=corners[k+2];if(!much[a]&&!much[b]&&!much[c])continue
      for(let o=0;o<3;o++){const p=to[a*3+o],q=to[b*3+o],r=to[c*3+o];sum[a*3+o]+=q+r;sum[b*3+o]+=p+r;sum[c*3+o]+=p+q}
    }
    for(let i=0;i<much.length;i++)if(much[i])for(let o=0;o<3;o++)to[i*3+o]+=(sum[i*3+o]/many[i]-to[i*3+o])*much[i]*.6
  }
}
/** The points and light of a mesh in the shape of the woman, as the difference to the man. */
export function change(g,layer){
  const at=g.attributes.position.array,n=g.attributes.normal.array,to=new Float32Array(at.length)
  for(let i=0;i<at.length;i+=3)to.set(woman(at[i],at[i+1],at[i+2],layer),i)
  if((layer==='skin'||layer==='muscles')&&g.index)smooth(to,g.index.array,at,layer==='muscles')
  if(layer==='skin')for(let i=0;i<at.length;i+=3){
    if(at[i+2]>.1&&abs(at[i])<.04&&abs(at[i+1]-.984)<.04)to[i+2]-=navel(at[i]*1e3,at[i+1]*1e3)/1e3
    // The paired labia majora taper into the mons and perineum. Apply after smoothing
    // to preserve the central cleft, without moving the vaginal wall or inner thighs.
    const x=abs(to[i]),y=to[i+1],z=to[i+2]
    if(x<.052&&y>.65&&y<.8&&z>.095){
      const t=(y-.704)/.048,front=step(.095,.135,z)*step(.052,.031,x)
      const ridge=.012*exp(-(((x-.011)/.008)**2))-.004*exp(-((x/.004)**2))
      const folds=front*ridge*step(1,0,abs(t))
      to[i+2]+=folds+front*.007*exp(-((x/.032)**2)-((y-.752)/.035)**2)
      to[i+1]-=folds*step(.722,.672,y)*.55
    }
  }
  const other=g.clone();other.attributes.position.array.set(to);other.computeVertexNormals()
  if(layer==='skin'&&g.userData.surface)soften(other)
  const m=other.attributes.normal.array;for(let i=0;i<to.length;i++){to[i]-=at[i];m[i]-=n[i]}
  return [to,m]
}
