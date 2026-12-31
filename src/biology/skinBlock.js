import * as T from 'three'
import {ball,carve,join} from './carve.js'
import {horn} from './creature.js'
import {tissue} from './tissue.js'

// A block of skin, cut open at the front. x to the right, y up from the surface at 0, z to the front. The unit is about a millimetre.
const {sin,cos,max,min,abs,PI}=Math
const tones=new Map,tone=c=>{if(!tones.has(c))tones.set(c,new T.Color(c));return tones.get(c)},soft=(a,b,v)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
const front=1.4,wide=2.6
const flesh=(o={},{size=.03,vessels=0,kind}={})=>tissue(new T.MeshPhysicalMaterial({roughness:.5,clearcoat:.3,clearcoatRoughness:.4,...o}),{size,vessels,kind})
const mesh=(g,m)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;return o}
// Fine furrows cross the surface. Below, pegs of the leather skin reach up into the outer skin.
const top=(x,z)=>-.07*(1-soft(0,.09,abs(sin(x*2.3+z*1.1+.35*sin(z*2)))))-.06*(1-soft(0,.09,abs(sin(x*1.2-z*2.4+.3*sin(x*2)))))+.02*sin(x*5+z*3)
const base=(x,z)=>-.44+.1*sin(x*9+.8*sin(x*2.1))*cos(z*7+sin(x*3)),deep=(x,z)=>-2.35+.12*sin(x*1.9+z)+.06*sin(x*4.3-z*2)
// Lobes of fat: the nearest and second nearest of a loose grid of points.
const chance=(i,j,k,s)=>{const v=sin(i*127.1+j*311.7+k*74.7+s*53.3)*43758.5453;return v-Math.floor(v)}
function lobe(x,y,z){
  const p=[x*1.75,y*1.9,z*1.75],o=p.map(Math.floor);let a=9,b=9
  for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const c=[o[0]+i,o[1]+j,o[2]+k],d=Math.hypot(...c.map((v,n)=>v+.15+.7*chance(...c,n)-p[n]));if(d<a){b=a;a=d}else if(d<b)b=d}
  return b-a
}
function block(){
  const solid=(x,y,z)=>{const s=y<deep(x,z)-.1?.07*(1-soft(0,.28,lobe(x,y,z))):0;return max(y-top(x,z),-3.9-y,abs(x)-wide+s,abs(z)-front+s)}
  return mesh(carve(solid,{box:[[-2.75,-4,-1.55],[2.75,.15,1.55]],step:.036,slack:2.2,paint(x,y,z,c){
    const up=top(x,z),low=base(x,z),fat=deep(x,z),grain=sin(x*31+4*sin(y*9))*sin(y*37+3*sin(x*7+z*5))
    if(y>up-.13)c.copy(tone(y>up-.02?'#d9a384':'#e9cdb0')).multiplyScalar(1+.05*sin(y*150+sin(x*6)))
    else if(y>low){c.copy(tone('#cf8468')).lerp(tone('#8d4a3b'),soft(low+.13,low,y)*.8);c.multiplyScalar(1+.07*grain)}
    else if(y>fat){const f=abs(sin(y*13+2.6*sin(x*2.6+z)+1.3*sin(x*7-z*5)+.8*sin(y*5+z*8)));c.copy(tone('#e2a596')).lerp(tone('#f3cdbd'),soft(.6,1,f)*.5).lerp(tone('#cf8277'),soft(.3,0,f)*.22)}
    else{const e=lobe(x,y,z);c.copy(tone('#e9b850')).lerp(tone('#f6d98a'),soft(.2,.75,e)).lerp(tone('#f0d9c0'),soft(.12,.03,e))}
  }}),flesh({vertexColors:true},{size:.02}))
}
/** The skin with all that lies in it. The parts stand half out of the cut face. */
function skin(){
  const group=new T.Group,z=front,add=(g,m)=>group.add(mesh(g,m)),pipe=(points,m,round=10,steps=40)=>add(horn(points,round,steps),m)
  group.add(block())
  // Three hairs, the first with its root cut free.
  const hair=flesh({color:'#3a241a',roughness:.38},{kind:'hair',size:.02}),sheath=flesh({color:'#c98a74'}),bulb=flesh({color:'#a34f45'}),lean=(x0,y)=>x0+.26*(y+3)
  const root=y=>[lean(-1.45,y),y,z]
  pipe([[...root(-2.95),.17],[...root(-2.4),.15],[...root(-1.2),.15],[...root(-.42),.13]],sheath,18)
  add(carve((x,y,q)=>join(ball(x,y,q,[-1.45,-3,z],[.25,.3,.25]),ball(x,y,q,[-1.4,-2.72,z],[.17,.25,.17]),.12),{box:[[-1.8,-3.4,z-.4],[-1,-2.4,z+.4]],step:.03}),bulb)
  pipe([[lean(-1.45,-2.5),-2.5,z+.12,.055],[lean(-1.45,-1),-1,z+.13,.06],[lean(-1.45,.1),.1,z+.03,.06],[lean(-1.45,1.1)+.12,1.1,z-.05,.045],[lean(-1.45,1.7)+.4,1.7,z-.1,.012]],hair)
  for(const [x,q] of [[-.2,-.5],[1.55,.25]])pipe([[x-.05,-.25,q,.055],[x+.12,.35,q,.05],[x+.42,1.05,q,.035],[x+.75,1.45,q,.008]],hair)
  // The oil gland hangs on the hair, the small muscle runs from the hair to the outer skin.
  const oil=[[-.62,-1.02,.2],[-.44,-1.2,.17],[-.4,-.95,.15],[-.68,-1.27,.16],[-.52,-1.42,.13]]
  add(carve((x,y,q)=>oil.reduce((d,[a,b,r])=>join(d,ball(x,y,q,[a,b,z],[r]),.05),ball(x,y,q,[-.82,-.98,z],[.14,.08,.08])),{box:[[-1.1,-1.7,z-.3],[0,-.6,z+.3]],step:.028}),flesh({color:'#efcf86'}))
  for(let i=0;i<4;i++)pipe([[-1.16+i*.025,-1.98-i*.05,z+.04,.045],[-.6,-1.75+i*.05,z+.06,.055],[.02+i*.05,-1.1+i*.045,z+.03,.045],[.3+i*.05,-.56,z-.02,.02]],flesh({color:'#b8473d'}),8)
  // The sweat gland: a ball of tube, a duct that winds through the outer skin, and its pore.
  const sweat=flesh({color:'#d98f9c'}),coil=Array.from({length:70},(_,i)=>{const a=i*.82,k=i/69,r=.3*sin(PI*(.12+.76*k))+.03*sin(i*2.3);return [.98+cos(a)*r,-2.95+.62*(k-.5)+.05*sin(i*1.7),z+.02+sin(a)*r*.62,.062]})
  pipe(coil,sweat,9,420)
  pipe([[.98,-2.62,z+.02,.05],[1.06,-2.2,z+.03,.046],[.94,-1.6,z+.03,.045],[1.05,-1,z+.03,.045],[1,-.5,z+.03,.045]],sweat)
  pipe(Array.from({length:26},(_,i)=>[1+.05*cos(i*.9),-.5+.52*i/25,z+.02+.03*sin(i*.9),.034]),sweat,8,120)
  // Vessels: a trunk of each kind below, and loops up into the pegs.
  const red=flesh({color:'#c5302b',roughness:.35}),blue=flesh({color:'#3f63a8',roughness:.35})
  pipe([[-wide,-2.2,z+.02,.09],[-1.9,-2.28,z+.05,.09],[-.6,-2.2,z+.06,.085],[.5,-2.32,z+.05,.08],[1.6,-2.18,z+.05,.075],[wide,-2.24,z+.02,.07]],red,14,70)
  pipe([[-wide,-2.44,z+.02,.11],[-1.8,-2.5,z+.04,.11],[-.5,-2.43,z+.05,.105],[.6,-2.52,z+.04,.1],[1.7,-2.42,z+.04,.095],[wide,-2.46,z+.02,.09]],blue,14,70)
  const loop=(x,y0,y1,k=1)=>{pipe([[x,y0,z+.03,.04*k],[x+.05,(y0+y1)/2,z+.05,.034*k],[x-.02,y1-.1,z+.03,.024*k],[x+.045,y1,z+.02,.018*k]],red,8,24);pipe([[x+.045,y1,z+.02,.018*k],[x+.1,y1-.12,z+.03,.026*k],[x+.17,(y0+y1)/2,z+.04,.04*k],[x+.14,y0-.2,z+.03,.046*k]],blue,8,24)}
  for(const [x,y] of [[-2.35,-.62],[-1.95,-.6],[.55,-.6],[1.45,-.62],[2.3,-.6]])loop(x,-2.22,y)
  pipe([[-1.95,-2.45,z+.05,.05],[-1.8,-2.9,z+.05,.045],[-1.6,-3.2,z+.1,.035],[-1.45,-3.15,z+.24,.02]],red,8);pipe([[-1.2,-2.5,z+.05,.05],[-1.15,-2.9,z+.12,.04],[-1.3,-3.2,z+.2,.02]],blue,8)
  // Nerves and the bodies they end in.
  const nerve=flesh({color:'#ecd27a'}),body=flesh({color:'#f0e2b4'}),layers=flesh({color:'#e9dcc4',vertexColors:true},{size:.05})
  pipe([[wide,-3.55,z+.02,.08],[2.35,-3.5,z+.05,.075],[2.12,-3.28,z+.06,.05]],nerve);pipe([[2.35,-3.5,z+.05,.05],[2,-2.7,z+.09,.045],[1.86,-1.7,z+.06,.04],[1.88,-.78,z+.03,.03]],nerve)
  pipe([[1.86,-1.7,z+.06,.035],[1.3,-1.3,z+.07,.03],[.3,-1.35,z+.07,.028],[.08,-.76,z+.03,.024]],nerve,8,36)
  for(const x of [.08,1.88]){add(new T.SphereGeometry(1,24,18).scale(.085,.15,.085).translate(x,-.66,z),body);for(let i=0;i<4;i++)add(new T.TorusGeometry(.078,.012,6,24).rotateX(PI/2+.25*(i%2?1:-1)).translate(x,-.75+i*.06,z),nerve)}
  add(carve((x,y,q)=>max(ball(x,y,q,[2.02,-3.02,z],[.27,.36,.27]),q-z-.12),{box:[[1.7,-3.45,z-.35],[2.35,-2.6,z+.2]],step:.022,paint(x,y,q,c){const d=ball(x,y,q,[2.02,-3.02,z],[.27,.36,.27]);c.set(q>z+.11&&sin(d*150)>.1?'#b99a6a':'#fff');if(d<-.21)c.set('#e3b93f')}}),layers)
  return {group,marks:{horny:[-2.2,top(-2.2,z)+.02,z],outer:[-.45,-.27,z+.05],leather:[-.05,-1.75,z+.05],fat:[-.4,-3.3,z+.05],root:[-1.45,-3,z+.25],raiser:[-.2,-1.35,z+.1],oil:[-.6,-1.1,z+.2],sweat:[.98,-2.95,z+.25],vessels:[-2.3,-2.3,z+.1],touch:[1.88,-.66,z+.1],press:[2.02,-3.02,z+.15]}}
}
export const makers={skin}
