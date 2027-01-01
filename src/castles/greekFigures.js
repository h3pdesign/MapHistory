import {carve,drape,egg,folds,join,limb,melt,slab,without} from './carve.js'
import {curls,mane,youth} from './helios.js'

// Greek sculpture for the wonders of the world: bodies with joints that can be set, clothed men and women, fighters, lions and horses.
// A person is eight heads high and stands on y 0, looking along z; the figures here are in such heads, set down with stand(…,{size}).
const both=f=>[-1,1].flatMap(f),skin=(f,low,high,step,faceAt)=>{let made;return ()=>made||=carve(f,low,high,step*.72,faceAt?(x,y)=>y>faceAt?.985:.94:.94)},fine=(f,low,high,step,ease=.97)=>{let made;return ()=>made||=carve(f,low,high,step,ease)}
const mid=(a,b,t=.5)=>a.map((v,i)=>v+(b[i]-v)*t)

/** The joints of somebody who rests on the right leg. Every pose starts from these. */
const REST={head:[0,7.45,.06],neck:[0,6.72,0],waist:[0,5,.02],hips:[0,4.25,0],shoulder:[[-.92,6.38,0],[.92,6.38,0]],elbow:[[-1.2,5.05,.05],[1.2,5.05,.05]],hand:[[-1.12,3.95,.4],[1.12,3.95,.4]],hip:[[-.36,4.1,0],[.36,4.1,0]],knee:[[-.4,2.25,.06],[.46,2.3,.32]],foot:[[-.4,.22,-.04],[.6,.22,.1]],toe:[[-.44,.13,.62],[.84,.13,.68]]}
/** Trunk, arms and legs as separate bodies. thick: how strong the limbs are. */
export function joints(pose={},thick=1){
  const p={...REST,...pose},w=thick,chest=mid(p.neck,p.waist,.42)
  const trunk=melt(.34,egg(chest,[.84*w,.88,.5*w]),egg(mid(p.waist,p.hips,.1),[.62*w,.7,.42*w]),egg(p.hips,[.7*w,.56,.48*w]),limb(...p.shoulder,.33*w),limb(chest,p.neck,.42*w,.25*w),
    ...both(s=>[egg([chest[0]+s*.34*w,chest[1]+.26,chest[2]+.33*w],[.4*w,.27,.17*w])]))
  const arm=i=>melt(.14,egg(p.shoulder[i],[.35*w,.38*w,.33*w]),limb(p.shoulder[i],p.elbow[i],.27*w,.2*w),egg(mid(p.shoulder[i],p.elbow[i],.5),[.25*w,.42,.26*w]),limb(p.elbow[i],p.hand[i],.21*w,.12*w),egg(p.hand[i],[.16*w,.2*w,.16*w]))
  const leg=i=>{const calf=mid(p.knee[i],p.foot[i],.32);return melt(.16,limb(p.hip[i],p.knee[i],.44*w,.27*w),egg([p.knee[i][0],p.knee[i][1],p.knee[i][2]+.06],[.24*w,.27,.25*w]),limb(p.knee[i],p.foot[i],.23*w,.13*w),egg([calf[0],calf[1],calf[2]-.1],[.24*w,.52,.24*w]),limb(p.foot[i],p.toe[i],.16*w,.12*w))}
  return {p,chest,trunk,arms:[arm(0),arm(1)],legs:[leg(0),leg(1)],neck:limb(p.neck,[p.head[0],p.head[1]-.1,p.head[2]-.05],.25*w,.24*w)}
}
/** A head with a face, looking along z, around the place p. */
export const face=(p,size=1)=>youth(p,size*1.04)
export const hair=([x,y,z],size=1,long=0)=>folds(melt(.1*size,without(egg([x,y+.07*size,z-.05*size],[.45*size,.52*size,.47*size]),slab([x,y-.12*size,z+.42*size],[.29*size,.36*size,.3*size],.1*size)),...long?[limb([x,y-.1*size,z-.3*size],[x,y-long*size,z-.34*size],.36*size,.28*size)]:[]),(a,b)=>b+Math.sin((a-x)*5)*.05,.15*size,.022*size)
const beard=curls
/** A long garment from the waist to the feet, its folds running down. */
const wide_=step=>Math.max(.3,step*3.1)
const robe=(p,low=.35,wide=1,step=.12)=>folds(melt(.4,limb([-.26,4.6,0],[-.42,low+.55,-.02],.56*wide,.62*wide),limb([.26,4.6,0],[.5,low+.55,.12],.56*wide,.62*wide)),(x,y,z)=>Math.atan2(x,z+.25)*.9+Math.sin(y*1.1)*.05,wide_(step),.055)
const cut=(f,y)=>(a,b,c)=>Math.max(f(a,b,c),y-b)
const foot=slab([0,-.1,.15],[.98,.14,.8],.04),ground=slab([-.15,-.1,.05],[1.2,.14,1.75],.04)

const far=(f,g,k)=>(x,y,z)=>Math.max(f(x,y,z),g(x,y,z)*k)
/** A man in a cloak that leaves the right side of his chest free, like the statue called Maussollos. */
export const man=(step=.125,bare=false)=>skin((()=>{
  const a=joints({hand:[[-1.1,3.75,.35],[.62,4.55,.78]],elbow:[[-1.22,5.05,.02],[1.3,5.02,.02]],knee:[[-.4,2.25,.1],[.46,2.3,.42]]},1.05),w=wide_(step)
  const body=melt(.2,a.trunk,limb([-.3,4.4,0],[-.42,1.2,.02],.56,.42),limb([.3,4.4,.02],[.46,2.3,.24],.56,.42),limb([.46,2.3,.24],[.58,.9,.04],.42,.42),limb([0,4,0],[.05,1,0],.5,.42)),under=melt(.2,limb([-.36,3,0],[-.42,.2,0],.42,.46),limb([.36,3,0],[.56,.2,.08],.42,.46),limb([0,3,0],[.06,.2,0],.42,.4))
  const edge=(x,y)=>(y-5.45-x*.95)*.72,mantle=drape(far(far((x,y,z)=>body(x,y,z)-.1,edge,1),(x,y)=>1.15-x*.3-y,1),(x,y,z)=>Math.hypot(x-1.05,(y-6)*.85)+z*.15,w*.95,.07)
  const roll=drape(melt(.12,...[[[.86,6.55,.12],[.35,5.85,.5]],[[.35,5.85,.5],[-.35,5.1,.5]],[[-.35,5.1,.5],[-.78,4.7,.12]],[[-.78,4.7,.12],[-.55,4.85,-.36]],[[-.55,4.85,-.36],[.35,5.85,-.5]],[[.35,5.85,-.5],[.86,6.55,-.12]],[[.86,6.55,.12],[.86,6.55,-.12]]].map(([p,q])=>limb(p,q,.15))),(x,y,z)=>y-x*.6+z*.3,w*.6,.03)
  return join(a.trunk,a.neck,...a.arms,...a.legs,...bare?[]:[face(a.p.head),hair(a.p.head,1,.75),beard(a.p.head)],(x,y,z)=>Math.max(drape(under,(a_,_,c)=>Math.atan2(a_,c+.2)*.62,w*.8,.06)(x,y,z),.16-y),mantle,roll,
    drape(melt(.12,limb([1.15,5.9,-.05],[1.3,4.9,.02],.3,.26),limb([1.3,4.9,.02],[.72,4.56,.6],.25,.2),limb([1.16,4.9,.1],[1.12,2.1,.1],.24,.3)),(x,y,z)=>z*.9+x*.7+y*.1,w*.75,.045),foot)})(),[-1.75,-.3,-1],[1.75,8.2,1.25],step,6.95)
/** Heads of their own for a man and a woman without one (bare), so that the faces can be finer than the bodies. */
export const manHead=(step=.1)=>skin(join(face(REST.head),hair(REST.head,1,.75),beard(REST.head)),[-.7,6.45,-.75],[.7,8.15,.75],step,-9)
export const womanHead=(step=.1)=>skin((()=>{const p=REST.head;return join(face(p),hair(p,1),without(melt(.2,egg([0,7.56,-.08],[.5,.56,.5]),limb([0,7.2,-.25],[0,6.6,-.3],.42,.4)),slab([0,7.34,.55],[.37,.62,.55],.2)))})(),[-.7,6.7,-.8],[.7,8.2,.75],step,-9)
/** A woman in a long dress with a mantle over her hair, one hand raised, like the statue called Artemisia. */
export const woman=(step=.125,bare=false)=>skin((()=>{
  const a=joints({hand:[[-.98,5.85,.72],[1.02,4,.55]],elbow:[[-1.12,4.95,.1],[1.1,4.98,.02]],shoulder:[[-.8,6.36,0],[.8,6.36,0]],knee:[[-.34,2.3,.1],[.4,2.35,.4]]},.88),w=wide_(step)
  const body=melt(.22,a.trunk,limb([-.26,4.5,0],[-.4,.3,0],.56,.56),limb([.26,4.5,0],[.38,2.35,.2],.55,.42),limb([.38,2.35,.2],[.52,.3,.1],.42,.5),limb([0,4.3,0],[.05,.3,.02],.5,.5))
  const dress=drape(far((x,y,z)=>body(x,y,z)-.03,(x,y)=>.16-y,1),(x,y,z)=>{const free=Math.exp(-(((x-.4)/.34)**2)-((y-2.5)/1.1)**2)*(z>0?1:0);return Math.atan2(x,z+.1)*.66+free*.1},w*.85,.075),top=drape(far(far((x,y,z)=>body(x,y,z)-.13,(x,y)=>4.05+Math.sin(x*6)*.05-Math.abs(x)*.16-y,1),(x,y)=>y-6.5,1),(x,y,z)=>Math.atan2(x,z+.1)*.55+Math.abs(x)*y*.03,w*.9,.06)
  const veil=without(drape(melt(.2,egg([0,7.56,-.08],[.5,.56,.5]),limb([0,7.2,-.25],[0,1.9,-.55],.42,.36),limb([-.62,6.3,-.25],[-.62,1.9,-.38],.26,.28),limb([.62,6.3,-.25],[.66,1.9,-.38],.26,.28)),(x,y)=>x+y*.05,w*.8,.05,(x,y)=>x*3),slab([0,7.34,.55],[.37,.62,.55],.2))
  return join(a.neck,...a.arms,...a.legs,...bare?[]:[face(a.p.head),hair([0,a.p.head[1],a.p.head[2]],1)],dress,top,bare?(x,y,z)=>Math.max(veil(x,y,z),y-6.95):veil,egg([1.06,4,.75],[.3,.07,.3]),foot)})(),[-1.6,-.3,-1.1],[1.6,8.3,1.3],step,6.95)
/** A fighter in a short tunic who lunges behind his shield. */
const lunge={hips:[0,3.85,0],waist:[0,4.6,.1],neck:[.05,6.3,.3],head:[.05,7,.45],hip:[[-.36,3.75,-.05],[.36,3.75,.1]],knee:[[-.75,2.15,-.75],[.55,2.45,1.05]],foot:[[-1,.25,-1.55],[.6,.25,.95]],toe:[[-1.15,.13,-.95],[.65,.13,1.6]],shoulder:[[-.9,5.95,.05],[.9,5.95,.4]]}
const tunic=(y,step)=>folds(melt(.3,limb([0,4.5,.05],[-.25,y,-.15],.62,.82),limb([0,4.5,.05],[.3,y,.35],.62,.82)),(x,_,z)=>Math.atan2(x,z)*.9,wide_(step),.06)
const plate=(x,y,z,r)=>(a,b,c)=>{const d=Math.hypot(a-x,b-y);return Math.max(d-r,Math.abs(c-z+d*d*.14)-.09)}
export const fighter=(step=.15,thick=1)=>skin((()=>{const a=joints({...lunge,elbow:[[-1.45,6.5,-.35],[1.2,5.2,1]],hand:[[-1.2,7.3,.1],[.55,5.1,1.35]]},1.05*thick);return join(a.trunk,a.neck,...a.arms,...a.legs,face(a.p.head,Math.max(1,thick*.8)),melt(.1,egg([.05,7.12,.38],[.48,.5,.52].map(v=>v*Math.max(1,thick*.72))),limb([.05,7.55,.6],[.05,7.25,-.25],.1,.1)),cut(tunic(3.2,step),3.05),plate(.5,5.1,1.65,1.1),limb([-1.2,7.35,-1.6],[-1.15,7.2,2.3],Math.max(.06,step*.5)),ground)})(),[-2,-.3,-2.1],[2,8.1,2.6],step,thick>1.2?undefined:6.4)
/** An Amazon swinging her axe over her head. */
export const amazon=(step=.15,thick=1)=>skin((()=>{const a=joints({...lunge,knee:[[-.7,2.15,-.6],[.6,2.4,.95]],elbow:[[-1,7,-.35],[1.05,6.9,0]],hand:[[-.35,7.85,-.45],[.25,7.9,-.3]]},.92*thick);return join(a.trunk,a.neck,...a.arms,...a.legs,face(a.p.head,Math.max(1,thick*.8)),hair(a.p.head,1,.5),cut(tunic(2.9,step),2.75),folds(limb([-.5,6.2,-.25],[-1.1,3.4,-1.2],.25,.4),(x,y)=>x+y*.4,.26,.05),limb([.6,7.75,-.2],[-1.1,8,-.95],.07),slab([-1.1,7.9,-.95],[.12,.42,.1],.05),ground)})(),[-2,-.3,-2],[1.9,8.7,2],step,thick>1.2?undefined:6.4)
/** Somebody who has fallen on one knee and lifts an arm. */
export const fallen=(step=.15,thick=1)=>skin((()=>{const a=joints({hips:[0,2,0],waist:[-.1,2.75,-.05],neck:[-.25,4.4,-.25],head:[-.2,5.1,-.1],hip:[[-.36,1.9,0],[.36,1.9,0]],knee:[[-.55,.4,.9],[.7,2.1,1.55]],foot:[[-.5,.3,-.9],[.7,.3,1.4]],toe:[[-.5,.2,-1.5],[.75,.15,2]],shoulder:[[-1.1,4.1,-.3],[.65,4.1,-.1]],elbow:[[-1.6,2.9,-.6],[1.4,4.9,.5]],hand:[[-1.5,1.6,-.9],[.9,5.9,.8]]},thick);return join(a.trunk,a.neck,...a.arms,...a.legs,face(a.p.head,Math.max(1,thick*.8)),hair(a.p.head),cut(folds(melt(.3,limb([0,2.6,0],[-.3,1.2,.5],.6,.6),limb([0,2.6,0],[.4,1.6,.8],.6,.6)),(x,y)=>x+y*.3,wide_(step),.05),.3),plate(1,1.1,-.9,1),slab([0,-.1,.2],[1.2,.14,1.9],.05))})(),[-2.1,-.3,-2.1],[2.2,6.5,2.5],step)

/** A lion that stands and turns its head. 1.55 m high, 2.4 m long, in metres. */
export const lion=(step=.075)=>skin(join(
  melt(.16,egg([0,.98,-.1],[.27,.29,.75]),egg([0,1.02,.45],[.31,.38,.36]),egg([0,1,-.72],[.28,.32,.34]),limb([0,1.15,.55],[.06,1.32,.85],.28,.24)),
  ...both(s=>[melt(.08,limb([s*.19,.95,.55],[s*.2,.5,.62+s*.12],.15,.1),limb([s*.2,.5,.62+s*.12],[s*.2,.1,.62+s*.14],.1,.08),egg([s*.2,.06,.7+s*.14],[.11,.08,.16])),melt(.08,limb([s*.19,.92,-.75],[s*.22,.55,-.6-s*.12],.19,.11),limb([s*.22,.55,-.6-s*.12],[s*.2,.12,-.86-s*.12],.1,.07),egg([s*.2,.06,-.76-s*.12],[.1,.08,.16]))]),
  folds(melt(.1,egg([.08,1.3,.82],[.36,.42,.3]),egg([.02,1.08,.62],[.33,.44,.3])),(x,y,z)=>Math.atan2(x-.06,y-1.25)*.34+z*.5,.13,.028),
  melt(.06,egg([.1,1.36,1.02],[.19,.21,.18]),egg([.12,1.27,1.17],[.11,.1,.12]),limb([.1,1.42,1.14],[.12,1.33,1.26],.04,.05),...both(s=>egg([.1+s*.15,1.52,.98],[.06,.07,.04]))),
  limb([0,1.08,-1],[.06,.55,-1.15],.05,.04),limb([.06,.55,-1.15],[.2,.3,-.98],.04,.075),slab([0,-.03,-.05],[.36,.05,1.15],.02)),[-.6,-.12,-1.35],[.6,1.85,1.5],step)
/** The head of a lion as a water spout, 40 cm high. */
export const spout=skin(join(folds(egg([0,.2,0],[.21,.23,.14]),(x,y)=>Math.atan2(x,y-.2)*.2,.09,.018),without(melt(.03,egg([0,.19,.12],[.12,.14,.13]),egg([0,.13,.22],[.08,.07,.1])),egg([0,.1,.3],[.05,.025,.1]))),[-.3,-.1,-.2],[.3,.5,.4],.075)
/** A horse of a chariot that treads in place, in metres; 2.35 m to the ears. raise: which foreleg is lifted. */
export const horse=(raise=1,step=.085)=>skin(join(
  melt(.2,egg([0,1.35,-.05],[.3,.33,.72]),egg([0,1.38,.52],[.3,.38,.36]),egg([0,1.4,-.62],[.32,.36,.4]),limb([0,1.55,.62],[0,2.12,1.02],.27,.16)),
  melt(.07,limb([0,2.18,1],[0,1.9,1.42],.17,.1),egg([0,2.05,1.13],[.13,.16,.2]),egg([0,1.86,1.46],[.09,.09,.11])),...both(s=>limb([s*.08,2.25,.95],[s*.1,2.42,.97],.05,.02)),
  folds(slab([0,1.95,.72],[.06,.42,.16],.04),(x,y)=>y,.1,.02),
  ...both(s=>[s===raise?melt(.05,limb([s*.19,1.2,.55],[s*.2,1.02,1.02],.14,.09),limb([s*.2,1.02,1.02],[s*.2,.62,.84],.075,.055),egg([s*.2,.55,.84],[.075,.08,.09])):melt(.05,limb([s*.19,1.2,.55],[s*.2,.68,.6],.14,.085),limb([s*.2,.68,.6],[s*.2,.12,.58],.07,.055),egg([s*.2,.07,.63],[.085,.08,.1])),
    melt(.06,limb([s*.2,1.25,-.68],[s*.21,.78,-.6],.2,.11),limb([s*.21,.78,-.6],[s*.21,.62,-.8],.1,.08),limb([s*.21,.62,-.8],[s*.21,.12,-.72+s*.1],.075,.055),egg([s*.21,.07,-.66+s*.1],[.085,.08,.1]))]),
  folds(limb([0,1.55,-.98],[0,.75,-1.22],.1,.13),(x,y)=>x,.07,.015)),[-.62,-.1,-1.5],[.62,2.6,1.75],step)

/** Only what is seen from before, or from the direction [x, z], for figures in relief on a wall. */
export const front=(figure,[a,b]=[0,1])=>{let made;return ()=>{if(made)return made;const f=figure();return made={...f,faces:f.faces.filter(q=>Math.max(...q.map(i=>f.normal[i][0]*a+f.normal[i][2]*b))>-.15)}}}

/** Face and hands of the Artemis of Ephesus. */
export const artemisFace=skin(join(face([0,7.2,.06],1.02),...both(s=>[limb([s*1.05,4.75,.8],[s*1.05,4.75,1.1],.12),egg([s*1.05,4.75,1.18],[.15,.13,.24])])),[-1.3,4.4,-.5],[1.3,7.9,1.6],.075,6.5)
/** The Artemis of Ephesus: a stiff pillar with a high crown, rows of pendants and bands of animals. */
export const artemis=skin(join(
  egg([0,7.3,-.16],[.44,.48,.34]),limb([0,7.6,-.05],[0,8.5,-.05],.46,.54),slab([0,8.62,-.05],[.6,.1,.55],.05),(x,y,z)=>Math.max(Math.hypot(x,y-7.3)-.95,Math.abs(z+.16)-.1),
  melt(.2,egg([0,5.9,0],[.78,.75,.5]),limb([0,6.3,0],[0,6.9,0],.3)),...both(s=>[limb([s*.85,6.2,0],[s*.95,5.1,.1],.22,.18),limb([s*.95,5.1,.1],[s*1.05,4.75,.85],.19,.16),limb([s*1.05,4.6,1.1],[s*1.12,.1,1.1],.085)]),
  ...[0,1,2,3].flatMap(r=>Array.from({length:6-r%2},(_,i)=>{const a=(i-(5-r%2)/2)*.34;return egg([Math.sin(a)*.72,6-r*.34,Math.cos(a)*.5+.04],[.14,.2,.16])})),
  limb([0,4.55,0],[0,.5,0],.6,.5),...[0,1,2,3,4,5].map(r=>{const y=4.1-r*.62;return (x,v,z)=>Math.max(Math.abs(v-y)-.06,Math.hypot(x,z)-.68)}),...[0,1,2,3,4].flatMap(r=>[-.28,0,.28].map(a=>egg([a*(1.1),3.8-r*.62,.56-Math.abs(a)*.3],[.1,.17,.14]))),
  folds(limb([0,.5,0],[0,.1,0],.5,.7),(x,_,z)=>Math.atan2(x,z)*.7,.2,.05),slab([0,-.12,.2],[1.25,.16,1.2],.04)),[-1.45,-.35,-.9],[1.45,8.9,1.6],.145,6.5)

const around=([x,y,z],r)=>[[x-r,y-r*1.15,z-r],[x+r,y+r*1.15,z+r]]
// Zeus of Olympia, seated, in heads: about 1.8 metres each there. Skin of ivory, cloak, hair and beard of gold.
const SEAT={head:[0,5.85,.1],neck:[0,5.1,-.08],waist:[0,3.3,-.25],hips:[0,2.6,-.3],shoulder:[[-1,4.78,-.1],[1,4.85,-.05]],elbow:[[-1.5,3.55,.25],[1.68,4.35,.3]],hand:[[-1.42,3.5,1.5],[1.86,5.35,.82]],hip:[[-.42,2.5,-.1],[.42,2.5,-.1]],knee:[[-.66,2.45,1.75],[.66,2.5,1.8]],foot:[[-.66,.3,1.5],[.62,.3,1.95]],toe:[[-.7,.16,2.1],[.68,.16,2.55]]}
const zeusHead=([x,y,z])=>join(mane([x,y,z],1.1),curls([x,y,z],1.14),folds((a,b,c)=>Math.max(Math.hypot((a-x)/1.12,(c-z+.05)/1.16)-.45,Math.abs(b-y-.27-(c-z)*.12)-.06),(a,_,c)=>Math.atan2(a-x,c-z)*.5,.13,.05))
// The chest of a strong man: breast, collar bones, ribs and belly on the trunk.
const chest_=a=>melt(.1,a.trunk,...both(s=>[egg([s*.4,4.42,.24],[.44,.3,.18]),limb([s*.08,4.92,.14],[s*.95,4.98,-.02],.06),egg([s*.17,3.86,.22],[.16,.15,.11]),egg([s*.17,3.55,.24],[.17,.15,.11]),limb([s*.72,4.1,.05],[s*.56,3.95,.2],.08,.05),limb([s*.7,3.88,.04],[s*.54,3.74,.2],.08,.05),egg([s*.44,4.4,-.5],[.3,.34,.12]),limb([s*.12,4.7,-.52],[s*.15,3.2,-.58],.12)]),egg([0,3.2,.2],[.4,.3,.16]))
export const zeusSkin=fine((()=>{const a=joints(SEAT,1.08);return join(chest_(a),a.neck,...a.arms,...a.legs.map(f=>(x,y,z)=>Math.max(f(x,y,z),y-1.3)),...[0,1].flatMap(s=>[0,1,2,3].map(i=>s?limb([1.74,5.22+i*.085,.72],[1.98,5.2+i*.085,.94],.055):limb([-1.56+i*.1,3.52,1.5],[-1.56+i*.11,3.57,1.9],.05,.04))),limb([-1.6,3.6,1.45],[-1.72,3.72,1.65],.05),...both(s=>[0,1,2,3,4].map(i=>limb([(s<0?-.82:.56)+i*.07,.17,s<0?2.1:2.55],[(s<0?-.82:.56)+i*.07,.13,(s<0?2.3:2.75)-Math.abs(i-1.5)*.03],.055))))})(),[-2.1,-.1,-1],[2.3,5.6,2.95],.066,.965)
export const zeusFace=fine(youth(SEAT.head,1.08,1),...around(SEAT.head,.64),.02,.985)
export const zeusEyes=fine((()=>{const [x,y,z]=SEAT.head,f=youth(SEAT.head,1.08,1);return (a,b,c)=>Math.max(Math.hypot(Math.abs(a-x)-.152,b-y-.018)-.042,Math.abs(f(a,b,c))-.016,z-c)})(),[SEAT.head[0]-.25,SEAT.head[1]-.1,SEAT.head[2]+.2],[SEAT.head[0]+.25,SEAT.head[1]+.14,SEAT.head[2]+.52],.014,.9)
export const zeusHair=fine((()=>{const [x,y,z]=SEAT.head;return join(mane([x,y,z],1.1),curls([x,y,z],1.14),folds((a,b,c)=>Math.max(Math.hypot((a-x)/1.14,(c-z+.03)/1.2)-.47,Math.abs(b-y-.3-(c-z)*.1)-.05),(a,_,c)=>Math.atan2(a-x,c-z)*.5,.11,.045))})(),[SEAT.head[0]-.9,SEAT.head[1]-1.15,SEAT.head[2]-.95],[SEAT.head[0]+.9,SEAT.head[1]+.8,SEAT.head[2]+.95],.033)
const ease_=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
export const zeusGold=fine((()=>{const lap=melt(.3,limb([-.45,2.6,-.2],[-.68,2.55,1.72],.62,.44),limb([.45,2.6,-.2],[.68,2.6,1.76],.62,.44),limb([-.66,2.4,1.72],[-.7,.75,1.5],.42,.46),limb([.68,2.45,1.76],[.68,.5,1.82],.42,.48),limb([0,2.35,1.3],[0,.8,1.35],.42,.42))
  return join(drape(lap,(x,y,z)=>{const t=ease_(1,2.2,y),deep=ease_(.9,1.5,z);return (x*.95+z*.12)*(1-t*deep)+Math.hypot(x*1.1,(y-3.5)*.9)*t*deep+(1-deep)*z*.7},.3,.085),
    drape(melt(.2,limb([-.78,3.02,.1],[0,2.98,.38],.24,.28),limb([0,2.98,.38],[.72,3.15,.3],.28,.27),limb([-.78,3.02,.1],[-.5,3.0,-.6],.24,.24),limb([-.5,3,-.6],[.7,3.05,-.6],.24,.25),limb([.72,3.15,.3],[.7,3.05,-.6],.27,.25)),(x,y,z)=>y*1.1+x*.5+z*.3,.22,.05),
    drape(melt(.2,limb([.98,5.08,-.22],[.86,3.1,-.5],.28,.32),limb([.98,5.08,.05],[1.08,3.3,.1],.24,.32),limb([.9,5.12,.1],[.72,3.2,.32],.18,.26)),(x,y,z)=>x+z*.85+Math.sin(y*1.5)*.06,.2,.055),
    ...[-1,1].map(s=>slab([s*.67,.1,s<0?1.85:2.3],[.22,.06,.56],.03)),...both(s=>[limb([s*.67-.2,.2,s<0?1.95:2.4],[s*.67+.2,.2,s<0?1.95:2.4],.045)]))})(),[-1.5,-.1,-1.25],[1.75,5.5,3],.068,.96)
/** Victory who has just landed, her dress blown back, in heads. */
export const nike=(step=.14)=>skin((()=>{
  const a=joints({hand:[[-1.1,5.3,1.1],[1.1,5.5,1]],elbow:[[-1.25,5.3,.2],[1.25,5.4,.15]],knee:[[-.4,2.25,.1],[.5,2.4,.7]],foot:[[-.4,.22,-.2],[.5,.3,.3]]},.9),w=wide_(step)
  const body=melt(.22,a.trunk,limb([-.28,4.5,0],[-.42,.3,-.25],.54,.5),limb([.28,4.5,0],[.5,2.4,.45],.52,.36),limb([.5,2.4,.45],[.5,.4,-.1],.36,.45),limb([0,4.2,-.1],[0,.2,-.75],.5,.62)),wind=(x,y,z)=>x*.8+(z+.2)*.35*Math.sign(x||1)+(4-y)*.12*(z<0?1:-.4)
  const wing=s=>{const P=[];for(const [n,l,r,y0] of [[9,2.5,.2,0],[7,1.5,.2,.1],[5,.85,.2,.2]])for(let i=0;i<n;i++){const t=i/(n-1),p=[s*(.35+t*1.15),6.2+t*1.15+y0*.5,(-.42-t*.25)*2.4-y0*.5],b=-1.25+t*1.75;P.push(limb(p,[p[0]+s*Math.cos(b)*l*(.55+.45*t),p[1]+Math.sin(b)*l*(.75+.25*t),p[2]-.3],r*.8,r*.62))}P.push(limb([s*.3,6.1,-1],[s*1.55,7.45,-1.65],.24,.17));const f=melt(.05,...P);return (x,y,z)=>f(x,y,z*2.4)*.55}
  return join(a.neck,...a.arms,...a.legs,face(a.p.head),hair(a.p.head),egg([0,7.5,-.5],[.2,.2,.2]),drape(far((x,y,z)=>body(x,y,z)-.03,(x,y)=>.14-y,1),wind,w*.85,.075),drape(far(far((x,y,z)=>body(x,y,z)-.13,(x,y)=>4.1+Math.sin(x*6)*.06-y,1),(x,y)=>y-6.5,1),(x,y,z)=>Math.atan2(x,z+.1)*.5+y*.1,w*.9,.05),wing(-1),wing(1))})(),[-3.9,-.2,-1.5],[3.9,9,1.6],step,6.95)
/** A centaur who rears up with a bearded head and reaches for a woman, in heads; his horse body stretches back from him. */
export const centaur=(step=.2)=>skin((()=>{
  const a=joints({hips:[0,3.7,1.1],waist:[0,4.5,1.2],neck:[0,6.05,1.5],head:[.05,6.8,1.7],shoulder:[[-.95,5.75,1.45],[.95,5.75,1.5]],elbow:[[-1.25,5,2.3],[1.35,5.3,2.3]],hand:[[-.7,5.1,3.2],[.8,5.9,3.1]]},1.12)
  const horse=melt(.3,egg([0,3.2,.7],[.8,1.05,.85]),egg([0,3.1,-.9],[.78,.9,1.7]),egg([0,3.2,-2.2],[.85,1,.95]),egg([0,3.9,1.1],[.62,.7,.5]))
  return join(a.trunk,a.neck,...a.arms,horse,face(a.p.head),hair(a.p.head,1,.6),beard(a.p.head,1.1),...both(s=>[melt(.12,limb([s*.5,2.9,.8],[s*.55,2.2,1.9+s*.25],.36,.22),limb([s*.55,2.2,1.9+s*.25],[s*.55,1,1.5+s*.35],.19,.14),egg([s*.55,.85,1.5+s*.35],[.2,.2,.24])),melt(.14,limb([s*.5,2.9,-2.3],[s*.55,1.75,-2],.5,.28),limb([s*.55,1.75,-2],[s*.55,1.45,-2.6],.26,.2),limb([s*.55,1.45,-2.6],[s*.55,.2,-2.35],.18,.14),egg([s*.55,.15,-2.25],[.22,.2,.26]))]),
    folds(limb([0,3.6,-3.05],[0,1.6,-3.6],.2,.3),(x,y)=>x+y*.1,.24,.04),slab([0,-.1,-.5],[.9,.12,2.6],.04))})(),[-1.7,-.3,-4],[1.7,7.9,3.6],step,6.3)
/** Apollo at the wedding of the Lapiths: he looks along his outstretched arm, his cloak around hips and shoulder. */
export const apollo=(step=.16)=>skin((()=>{
  const a=joints({elbow:[[-2.1,6.3,.2],[1.25,5.05,.05]],hand:[[-3.2,6.35,.45],[1,4,.45]]},1.05),w=wide_(step),body=melt(.2,limb([-.3,4.4,0],[-.42,1.1,.02],.6,.44),limb([.3,4.4,.02],[.5,1.1,.24],.6,.44),limb([0,4,0],[.05,1,0],.5,.42))
  return join(a.trunk,a.neck,...a.arms,...a.legs,face(a.p.head),hair(a.p.head,1.03,.35),drape(far(far(body,(x,y)=>y-4.5-x*.3,1),(x,y)=>1-x*.3-y,1),(x,y,z)=>Math.atan2(x,z+.2)*.6+y*.16,w*.85,.08),
    drape(melt(.14,limb([.95,6.5,0],[1.3,5.1,-.1],.3,.25),limb([1.3,5.1,-.1],[1.2,2,-.1],.26,.34)),(x,y,z)=>x+z*.8,w*.8,.05),foot)})(),[-3.5,-.3,-1],[1.8,8.2,1.2],step,6.95)
/** A river god who lies in the corner of a gable, leaning on his left arm; he looks along z and his feet point to +x. */
export const river=(step=.18)=>skin((()=>{
  const a=joints({hips:[0,.75,0],waist:[-.75,.95,.05],neck:[-2,2.1,.1],head:[-2.3,2.8,.25],hip:[[.2,.7,-.1],[.2,.75,.3]],knee:[[1.9,1.35,-.1],[1.9,.5,.4]],foot:[[3.3,.3,-.1],[3.6,.28,.4]],toe:[[3.75,.5,-.05],[4.1,.45,.5]],shoulder:[[-2.3,1.5,.2],[-1.4,2.25,.15]],elbow:[[-2.5,.35,.3],[-.5,1.75,.6]],hand:[[-1.6,.2,.9],[.5,1.45,.5]]},1.05),w=wide_(step)
  return join(a.trunk,a.neck,...a.arms,...a.legs,face(a.p.head),hair(a.p.head,1,.5),drape(melt(.25,limb([-.2,.75,.1],[1.9,1.2,.1],.62,.42),limb([1.9,1.2,.1],[3.2,.35,.15],.4,.3),limb([0,.5,.2],[2.6,.3,.3],.5,.35)),(x,y,z)=>x*.8+y*.5,w*.85,.06),slab([.5,-.1,.1],[3.5,.12,.8],.04))})(),[-3.1,-.3,-1],[4.4,3.9,1.4],step,2.3)
