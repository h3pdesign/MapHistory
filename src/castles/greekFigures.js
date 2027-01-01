import {carve,egg,folds,join,limb,melt,slab,without} from './carve.js'

// Greek sculpture for the wonders of the world: bodies with joints that can be set, clothed men and women, fighters, lions and horses.
// A person is eight heads high and stands on y 0, looking along z; the figures here are in such heads, set down with stand(…,{size}).
const both=f=>[-1,1].flatMap(f),skin=(...given)=>{let made;return ()=>made||=carve(...given)}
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
export const face=([x,y,z],size=1)=>{const q=(a,b,c)=>[x+a*size,y+b*size,z+c*size],r=(...v)=>v.map(n=>n*size);return join(melt(.07*size,egg(q(0,0,0),r(.36,.5,.42)),limb(q(0,.1,.38),q(0,-.12,.48),.035*size,.07*size),limb(q(-.24,.14,.31),q(-.05,.13,.4),.05*size),limb(q(.24,.14,.31),q(.05,.13,.4),.05*size),limb(q(-.11,-.25,.37),q(.11,-.25,.37),.045*size),egg(q(0,-.4,.28),r(.15,.12,.13))),...both(s=>egg(q(s*.14,.04,.35),r(.085,.045,.05))))}
export const hair=([x,y,z],size=1,long=0)=>folds(melt(.1*size,without(egg([x,y+.07*size,z-.05*size],[.45*size,.52*size,.47*size]),slab([x,y-.12*size,z+.42*size],[.29*size,.36*size,.3*size],.1*size)),...long?[limb([x,y-.1*size,z-.3*size],[x,y-long*size,z-.34*size],.36*size,.28*size)]:[]),(a,b)=>b+Math.sin((a-x)*5)*.05,.15*size,.022*size)
const beard=([x,y,z],size=1)=>folds(melt(.08*size,egg([x,y-.42*size,z+.24*size],[.25*size,.26*size,.2*size]),limb([x-.3*size,y-.05*size,z+.12*size],[x-.12*size,y-.5*size,z+.22*size],.09*size),limb([x+.3*size,y-.05*size,z+.12*size],[x+.12*size,y-.5*size,z+.22*size],.09*size)),(a,b)=>a+b*.3,.12*size,.02*size)
/** A long garment from the waist to the feet, its folds running down. */
const wide_=step=>Math.max(.3,step*3.1)
const robe=(p,low=.35,wide=1,step=.12)=>folds(melt(.4,limb([-.26,4.6,0],[-.42,low+.55,-.02],.56*wide,.62*wide),limb([.26,4.6,0],[.5,low+.55,.12],.56*wide,.62*wide)),(x,y,z)=>Math.atan2(x,z+.25)*.9+Math.sin(y*1.1)*.05,wide_(step),.055)
const cut=(f,y)=>(a,b,c)=>Math.max(f(a,b,c),y-b)
const foot=slab([0,-.1,.15],[.98,.14,.8],.04),ground=slab([-.15,-.1,.05],[1.2,.14,1.75],.04)

/** A man in a cloak that leaves the right side of his chest free, like the statue called Maussollos. */
export const man=(step=.125)=>skin((()=>{const a=joints({hand:[[-.72,4.55,.72],[1.05,4.1,.55]],elbow:[[-1.2,5.1,.05],[1.25,5,0]]},1.05);return join(a.trunk,a.neck,...a.arms,...a.legs,face(a.p.head),hair(a.p.head,1,.75),beard(a.p.head),cut(robe(a.p,.35,1,step),.3),folds(melt(.25,limb([.85,6.5,-.1],[-.6,4.75,.35],.3,.36),limb([-.6,4.75,.35],[.75,4.7,.45],.34,.3),limb([.9,6.4,-.2],[1,3.1,-.15],.3,.24),limb([.9,6.4,-.3],[-.7,4.7,-.35],.34,.3)),(x,y)=>y+x*.5,Math.max(.42,step*3.2),.05),foot)})(),[-1.7,-.3,-1],[1.75,8.2,1.25],step)
/** A woman in a long dress with a mantle over her hair, one hand raised, like the statue called Artemisia. */
export const woman=(step=.125)=>skin((()=>{const a=joints({hand:[[-.95,5.9,.75],[1,4.2,.65]],elbow:[[-1.15,5,.15],[1.15,5,.1]]},.9);return join(a.neck,...a.arms,...a.legs,face(a.p.head),hair(a.p.head),folds(a.trunk,(x,y)=>x+y*.15,wide_(step),.035),cut(robe(a.p,.2,.96,step),.22),folds(melt(.25,limb([-.8,6.35,.15],[.8,5.1,.5],.25,.3),limb([.8,5.1,.5],[-.65,4.6,.45],.3,.3),limb([-.7,6.5,-.25],[-.75,2.6,-.2],.33,.34),limb([.75,6.4,-.2],[.9,2.4,-.15],.33,.3)),(x,y)=>y+x*.6,Math.max(.42,step*3.2),.05),without(melt(.2,egg([0,7.55,-.12],[.55,.58,.5]),limb([0,7.3,-.25],[0,6.3,-.35],.5,.72)),slab([0,7.3,.55],[.4,.75,.5],.12)),foot)})(),[-1.6,-.3,-1.1],[1.6,8.3,1.3],step)
/** A fighter in a short tunic who lunges behind his shield. */
const lunge={hips:[0,3.85,0],waist:[0,4.6,.1],neck:[.05,6.3,.3],head:[.05,7,.45],hip:[[-.36,3.75,-.05],[.36,3.75,.1]],knee:[[-.75,2.15,-.75],[.55,2.45,1.05]],foot:[[-1,.25,-1.55],[.6,.25,.95]],toe:[[-1.15,.13,-.95],[.65,.13,1.6]],shoulder:[[-.9,5.95,.05],[.9,5.95,.4]]}
const tunic=(y,step)=>folds(melt(.3,limb([0,4.5,.05],[-.25,y,-.15],.62,.82),limb([0,4.5,.05],[.3,y,.35],.62,.82)),(x,_,z)=>Math.atan2(x,z)*.9,wide_(step),.06)
const plate=(x,y,z,r)=>(a,b,c)=>{const d=Math.hypot(a-x,b-y);return Math.max(d-r,Math.abs(c-z+d*d*.14)-.09)}
export const fighter=(step=.15,thick=1)=>skin((()=>{const a=joints({...lunge,elbow:[[-1.45,6.5,-.35],[1.2,5.2,1]],hand:[[-1.2,7.3,.1],[.55,5.1,1.35]]},1.05*thick);return join(a.trunk,a.neck,...a.arms,...a.legs,face(a.p.head,Math.max(1,thick*.8)),melt(.1,egg([.05,7.12,.38],[.48,.5,.52].map(v=>v*Math.max(1,thick*.72))),limb([.05,7.55,.6],[.05,7.25,-.25],.1,.1)),cut(tunic(3.2,step),3.05),plate(.5,5.1,1.65,1.1),limb([-1.2,7.35,-1.6],[-1.15,7.2,2.3],Math.max(.06,step*.5)),ground)})(),[-2,-.3,-2.1],[2,8.1,2.6],step)
/** An Amazon swinging her axe over her head. */
export const amazon=(step=.15,thick=1)=>skin((()=>{const a=joints({...lunge,knee:[[-.7,2.15,-.6],[.6,2.4,.95]],elbow:[[-1,7,-.35],[1.05,6.9,0]],hand:[[-.35,7.85,-.45],[.25,7.9,-.3]]},.92*thick);return join(a.trunk,a.neck,...a.arms,...a.legs,face(a.p.head,Math.max(1,thick*.8)),hair(a.p.head,1,.5),cut(tunic(2.9,step),2.75),folds(limb([-.5,6.2,-.25],[-1.1,3.4,-1.2],.25,.4),(x,y)=>x+y*.4,.26,.05),limb([.6,7.75,-.2],[-1.1,8,-.95],.07),slab([-1.1,7.9,-.95],[.12,.42,.1],.05),ground)})(),[-2,-.3,-2],[1.9,8.7,2],step)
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

/** Only what is seen from before, for figures in relief on a wall. */
export const front=figure=>{let made;return ()=>{if(made)return made;const f=figure();return made={...f,faces:f.faces.filter(q=>Math.max(...q.map(i=>f.normal[i][2]))>-.15)}}}

/** The Artemis of Ephesus: a stiff pillar with a high crown, rows of pendants and bands of animals. */
export const artemis=skin(join(
  face([0,7.2,.06]),egg([0,7.3,-.1],[.44,.46,.42]),limb([0,7.6,-.05],[0,8.5,-.05],.46,.54),slab([0,8.62,-.05],[.6,.1,.55],.05),(x,y,z)=>Math.max(Math.hypot(x,y-7.3)-.95,Math.abs(z+.16)-.1),
  melt(.2,egg([0,5.9,0],[.78,.75,.5]),limb([0,6.3,0],[0,6.9,0],.3)),...both(s=>[limb([s*.85,6.2,0],[s*.95,5.1,.1],.22,.18),limb([s*.95,5.1,.1],[s*1.05,4.75,1.05],.18,.13),egg([s*1.05,4.75,1.15],[.16,.16,.2]),limb([s*1.05,4.6,1.1],[s*1.12,.1,1.1],.05)]),
  ...[0,1,2,3].flatMap(r=>Array.from({length:6-r%2},(_,i)=>{const a=(i-(5-r%2)/2)*.34;return egg([Math.sin(a)*.72,6-r*.34,Math.cos(a)*.5+.04],[.14,.2,.16])})),
  limb([0,4.55,0],[0,.5,0],.6,.5),...[0,1,2,3,4,5].map(r=>{const y=4.1-r*.62;return (x,v,z)=>Math.max(Math.abs(v-y)-.06,Math.hypot(x,z)-.68)}),...[0,1,2,3,4].flatMap(r=>[-.28,0,.28].map(a=>egg([a*(1.1),3.8-r*.62,.56-Math.abs(a)*.3],[.1,.17,.14]))),
  folds(limb([0,.5,0],[0,.1,0],.5,.7),(x,_,z)=>Math.atan2(x,z)*.7,.2,.05),slab([0,-.12,.2],[1.25,.16,1.2],.04)),[-1.45,-.35,-.9],[1.45,8.9,1.6],.115)

/** A head for statues of giant size, with eyes, nose, lips and ears; carve it with faces of about a 30th of its height. */
const portrait=([x,y,z],size=1)=>{const e=(a,b,c,...r)=>egg([a,b,c],r),f=join(
  without(melt(.05,e(0,.06,-.03,.37,.47,.43),e(0,-.2,.1,.27,.3,.28),e(0,-.42,.27,.13,.09,.11),limb([-.25,.13,.33],[-.05,.11,.405],.04),limb([.25,.13,.33],[.05,.11,.405],.04),limb([0,.12,.4],[0,-.09,.5],.032,.055),...both(s=>[e(s*.055,-.105,.43,.04,.032,.045),e(s*.2,-.1,.29,.1,.11,.08)])),...both(s=>e(s*.15,.035,.43,.105,.055,.07)),e(0,-.262,.44,.12,.012,.06)),
  ...both(s=>[e(s*.15,.03,.335,.078,.05,.05),e(s*.38,0,-.03,.045,.11,.075)]),melt(.02,limb([-.1,-.235,.365],[0,-.222,.405],.022,.03),limb([.1,-.235,.365],[0,-.222,.405],.022,.03)),limb([-.07,-.292,.375],[.07,-.292,.375],.032))
  return (a,b,c)=>f((a-x)/size,(b-y)/size,(c-z)/size)*size}
const around=([x,y,z],r)=>[[x-r,y-r*1.15,z-r],[x+r,y+r*1.15,z+r]]
// Zeus of Olympia, seated, in heads: about 1.8 metres each there. Skin of ivory, cloak, hair and beard of gold.
const SEAT={head:[0,5.85,.1],neck:[0,5.1,-.08],waist:[0,3.3,-.25],hips:[0,2.6,-.3],shoulder:[[-1,4.78,-.1],[1,4.85,-.05]],elbow:[[-1.5,3.55,.25],[1.68,4.35,.3]],hand:[[-1.42,3.5,1.5],[1.86,5.35,.82]],hip:[[-.42,2.5,-.1],[.42,2.5,-.1]],knee:[[-.66,2.45,1.75],[.66,2.5,1.8]],foot:[[-.66,.3,1.5],[.62,.3,1.95]],toe:[[-.7,.16,2.1],[.68,.16,2.55]]}
const zeusHead=([x,y,z])=>join(hair([x,y,z],1.06,.72),beard([x,y,z],1.1),folds((a,b,c)=>Math.max(Math.hypot((a-x)/1.12,(c-z+.05)/1.16)-.45,Math.abs(b-y-.27-(c-z)*.12)-.06),(a,_,c)=>Math.atan2(a-x,c-z)*.5,.13,.05))
export const zeusSkin=skin((()=>{const a=joints(SEAT,1.08);return join(a.trunk,a.neck,...a.arms,...a.legs.map(f=>(x,y,z)=>Math.max(f(x,y,z),y-1.3)),...[0,1,2].map(i=>limb([-1.42+(i-1)*.1,3.55,1.5],[-1.4+(i-1)*.14,3.6,1.86],.05)))})(),[-2.1,-.1,-1],[2.3,6.6,2.9],.088)
export const zeusFace=skin(portrait(SEAT.head,1.06),...around(SEAT.head,.62),.036)
export const zeusGold=skin((()=>{const a=joints(SEAT,1.08);return join(zeusHead(a.p.head),
  folds(melt(.4,limb([-.45,2.6,-.2],[-.68,2.55,1.72],.66,.5),limb([.45,2.6,-.2],[.68,2.6,1.76],.66,.5),limb([-.66,2.4,1.72],[-.7,.95,1.55],.48,.5),limb([.68,2.45,1.76],[.68,.6,1.85],.48,.52),limb([0,2.4,1.4],[0,1,1.45],.42,.4)),(x,y,z)=>x+Math.sin(y*1.6+z)*.13+z*.35,.3,.05),
  folds(melt(.25,limb([-.75,3.05,.2],[.7,3.15,.35],.3,.36),limb([.95,5.05,-.25],[.8,3.1,-.35],.34,.36),limb([.98,5.05,.1],[1.1,4.1,.12],.24,.3)),(x,y)=>y+x*.9,.34,.022),...[-1,1].map(s=>slab([s*.67,.1,s<0?1.85:2.3],[.2,.06,.52],.03)))})(),[-1.5,-.1,-1.1],[1.7,6.7,3],.088)
/** Victory with spread wings, in heads. */
export const nike=(step=.14)=>skin((()=>{const a=joints({hand:[[-1.1,5.3,1.1],[1.1,5.5,1]],elbow:[[-1.25,5.3,.2],[1.25,5.4,.15]],knee:[[-.4,2.25,.1],[.5,2.4,.6]]},.9);return join(a.neck,...a.arms,face(a.p.head),hair(a.p.head),folds(a.trunk,(x,y)=>x+y*.15,wide_(step),.035),cut(robe(a.p,.1,.95,step),.1),...both(s=>folds((x,y,z)=>{const u=(x*s-.3)/2.5,v=(y-6.5-u*1.1)/(1.1-u*.25);return Math.max(u<0?-u:u-1,v>0?v-.35:-v-1.5-u*1.1,Math.abs(z+.45+u*.5)*1.1-.1)},(x,y)=>x*.7+y*.5,wide_(step),.03)))})(),[-3,-.2,-1.4],[3,8.3,1.6],step)

// Helios of Rhodes, in heads of about four metres. lowBody: as far as the bronze is cast; stubs: the legs that stayed standing; fallen…: what
// fell, lying on its back with the crown towards -z; inner: the back of the bronze, seen in the cut.
const SUN={head:[.1,7.45,.08],hip:[[-.36,4.1,0],[.34,4.1,0]],knee:[[-.38,2.25,.06],[.36,2.28,.24]],foot:[[-.38,.24,-.06],[.42,.24,.02]],toe:[[-.46,.15,.62],[.62,.15,.66]],elbow:[[-1.72,5.72,.45],[1.24,5.05,-.02]],hand:[[-1.86,6.85,1.02],[1.3,4.2,.62]]}
const sunBody=()=>{const a=joints(SUN,1.04);return join(a.trunk,a.neck,...a.arms,...a.legs)}
const sunHand=()=>{const [x,y,z]=SUN.hand[0];return melt(.03,slab([x,y+.1,z],[.15,.2,.06],.05),...[-1.5,-.5,.5,1.5].map(i=>limb([x+i*.085,y+.26,z],[x+i*.1,y+.56-.05*Math.abs(i+.4),z+.05],.045,.036)),limb([x+.12,y+.04,z+.03],[x+.29,y+.24,z+.09],.05,.04))}
const sunCloak=()=>join(folds(melt(.22,limb([-.3,4.5,.05],[.3,4.4,.05],.66,.66),limb([-.36,4.2,.05],[-.38,2.95,.12],.52,.44),limb([.34,4.2,.05],[.36,2.85,.2],.52,.46),limb([0,4,.1],[0,2.9,.15],.5,.42)),(x,y,z)=>x+Math.sin(y*1.3)*.25+z*.5+y*.12,.3,.04),
  folds(melt(.16,limb([.55,4.55,.1],[1.28,4.55,.35],.26,.22),limb([1.3,4.55,.3],[1.34,2.2,.2],.2,.26),limb([1.42,4.5,.1],[1.5,1.9,-.02],.16,.22)),(x,y,z)=>x+z*.6,.24,.045))
const sunHair=()=>join(hair([.1,7.47,.06],1.06,.5),folds((x,y,z)=>Math.max(Math.hypot((x-.1)/1.1,(z-.0)/1.14)-.45,Math.abs(y-7.7+(z-.08)*-.12)-.07),(x,_,z)=>Math.atan2(x-.1,z)*.5,.13,.05))
const LOW=[-2.3,-.05,-1],HIGH=[1.9,8.4,1.3],lying=f=>(x,y,z)=>f(x,-z,y),clip=(f,low,high)=>(x,y,z)=>Math.max(f(x,y,z),y-high+.07*Math.sin(x*7+z*3),low-y+.07*Math.sin(x*6-z*4)),flat=(f,step,low=-8.5,high=-2)=>skin(lying(f),[-2.3,-1,low],[1.9,1.3,high],step)
export const sun={body:skin(sunBody(),LOW,HIGH,.07),head:skin(portrait(SUN.head,1.02),...around(SUN.head,.6),.034),hand:skin(sunHand(),...around(SUN.hand[0],.7),.05),cloak:skin(sunCloak(),LOW,HIGH,.07),hair:skin(sunHair(),[-.7,6.5,-.8],[.9,8.3,.9],.055),
  inner:skin((f=>(x,y,z)=>-(f(x,y,z)+.06))(join(sunBody(),sunCloak(),portrait(SUN.head,1.02))),LOW,HIGH,.1),
  lowBody:skin(clip(sunBody(),-1,4.7),LOW,[1.9,5,1.25],.085),lowCloak:skin(clip(sunCloak(),-1,4.7),LOW,[1.9,5,1.25],.085),
  stubs:skin(clip(sunBody(),-1,2.1),[-1.2,-.05,-1],[1.2,2.4,1.25],.075),fallenBody:flat(clip(sunBody(),2.25,9),.085),fallenHead:flat(portrait(SUN.head,1.02),.04,-8.1,-6.8),fallenCloak:flat(clip(sunCloak(),2.25,9),.085),fallenHair:flat(sunHair(),.07,-8.3,-6.4)}
