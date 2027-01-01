import {carve,drape,egg,join,limb,melt,slab,without} from './carve.js'

// Helios of Rhodes, in heads of about four metres: eight heads high, his feet on y 0, looking along z. No picture of the Colossus is left. Stance,
// muscles and hair follow bronzes of the time after Alexander, the raised right hand later pictures of the sun god. The cloak that falls to the base
// as a third support is a guess of engineers, not a report.
const both=f=>[-1,1].flatMap(f),add=(a,b,t=1)=>a.map((v,i)=>v+b[i]*t),mid=(a,b,t=.5)=>a.map((v,i)=>v+(b[i]-v)*t),skin=(...given)=>{let made;return ()=>made||=carve(...given)}
const unit=v=>{const l=Math.hypot(...v);return v.map(a=>a/l)},from=(a,b)=>unit(b.map((v,i)=>v-a[i])),cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d]
const EASE=.975
/** Something turned about an axis through p: about y by a, then about z by b, in radians. */
const turned=(f,[px,py,pz],a,b)=>{const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);return (x,y,z)=>{const u=x-px,v=y-py,w=z-pz,p=u*cb+v*sb,q=v*cb-u*sb,r=p*ca-w*sa,s=w*ca+p*sa;return f(r+px,q+py,s+pz)}}

/** Asks f only near its box: further away the distance to the box is enough. */
const boxed=(f,[a,b,c],[d,e,g])=>(x,y,z)=>{const u=Math.max(a-x,x-d,0),v=Math.max(b-y,y-e,0),w=Math.max(c-z,z-g,0),far=u*u+v*v+w*w;return far>.09?Math.sqrt(far)+.02:f(x,y,z)}

/** A face, modelled as hills and hollows on a head: each [how much, x, y, wide, high], on both sides. p: middle of the head. age: 0 young, 1 a bearded god. */
export const youth=([x,y,z],size=1,age=0)=>{
  const e=(a,b,c,...r)=>egg([a,b,c],r),L=limb,G=(v,w)=>Math.exp(-v*v/(w*w)),line=(v,c,w,x,reach)=>G(v-c,w)/(1+(x/reach)**6)
  const head=melt(.1,e(0,.1,-.05,.365,.43,.44),e(0,-.13,.07,.285,.36,.31),e(0,-.37,.17,.13,.1,.13),...both(s=>L([s*.27,-.2,-.02],[s*.1,-.38,.16],.07,.07)))
  const hills=[[.014,.07,.22,.14,.08],[.026+age*.01,.13,.128,.085,.03],[-.062,.15,.052,.075,.05],[-.03,.068,.05,.026,.035],[.052,.15,.016,.06,.042],[.022,.205,-.07,.075,.055],[-.014-age*.012,.19,-.2,.05,.07],[.026,0,-.24,.12,.07],[.045,.05,-.1,.02,.026],[-.016,0,-.318,.07,.022],[.036,0,-.395,.085,.05],[-.008,.1,-.16,.03,.05]]
  const front=(a,b)=>{const s=Math.abs(a),t=(s-.15)/.085;let d=0;for(const [h,c,g,w,v] of hills)d+=h*(G(s-c,w)+(c?G(s+c,w):0))*G(b-g,v)
    d+=.024*line(b,.056-t*t*.04,.0125,s-.15,.092)-.016*line(b,.084-t*t*.034,.014,s-.15,.088)+.016*line(b,-.022+t*t*.032,.012,s-.15,.084)
    const n=b>-.085?Math.max(0,Math.min(1,(.15-b)/.235)):Math.max(0,1-((b+.085)/.05)**2);d+=(.03+.085*n)*(b<-.135||b>.2?0:Math.min(1,(.2-b)*12)*Math.min(1,(b+.135)*60))*G(s,.034+.014*n)
    return d+.03*line(b,-.217-s*s*1.6-.007*G(s,.018),.018,s,.1)-.026*line(b,-.244-s*.04,.009,s,.112)+.034*line(b,-.273+s*s*1.4,.021,s,.078)}
  const f=(a,b,c)=>{const w=c<.02?0:c>.2?1:(c-.02)/.18;return head(a,b,w&&Math.abs(b)<.52&&Math.abs(a)<.42?c-front(a,b)*w*w*(3-2*w):c)*.9}
  const ears=both(s=>melt(.02,e(s*.37,0,-.03,.03,.1,.065),L([s*.39,.08,-.05],[s*.385,-.08,-.02],.02))),all=melt(.02,f,...ears)
  return (a,b,c)=>all((a-x)/size,(b-y)/size,(c-z)/size)*size
}
/** Locks that rise from the forehead and fall in waves to the neck. */
export const mane=([x,y,z],size=1)=>{
  const locks=[],at=(a,up,r)=>[Math.sin(a)*Math.cos(up)*r*.9,Math.sin(up)*r*1.08+.08,Math.cos(a)*Math.cos(up)*r-.04]
  const lock=(a,up,length,curl,thick)=>{let p=at(a,up,.41),w=thick,t=up;for(let i=0;i<4;i++){t-=length/4*(i?1:.2);const b=a+Math.sin(i*1.9+curl*3)*.13+curl*.07*i,q=at(b,Math.max(t,-.95),.47+.05*Math.sin(i*1.6+curl)),e=t<-.95?[q[0]*(1+.03*i),q[1]+(t+.95)*.42,q[2]*.96]:q;locks.push(limb(p,e,w,w*.8));p=e;w*=.8}}
  for(const [row,n,long] of [[.95,7,.75],[.62,12,1.1],[.28,16,1.25]])for(let i=0;i<n;i++){const a=(i+.5*(row===.62?1:0))/n*6.283,front=Math.cos(a);if(front>.5&&row<.9)continue;lock(a,row,long*(front>.1?.85:1.25),Math.sin(i*2.7+row*9),.1)}
  // Over the forehead the hair stands up and falls to both sides.
  for(const s of [-1,1])for(const [a,l] of [[.1,.3],[.3,.36],[.52,.4],[.76,.42]]){const p=at(s*a,.6-a*.12,.4),q=[p[0]+s*.03,p[1]+.1,p[2]+.04],r=[q[0]+s*.1,q[1]-.02,q[2]],t=[r[0]+s*.07,r[1]-l*.5,r[2]-.05];locks.push(limb(p,q,.05,.06),limb(q,r,.06,.052),limb(r,t,.052,.022))}
  const cap=without(egg([0,.13,-.06],[.43,.51,.46]),slab([0,-.18,.42],[.3,.4,.33],.12)),all=melt(.02,cap,...locks),groove=drape(all,(a,b,c)=>Math.atan2(a,c)*.55+Math.sin(b*9)*.03,.09,.014)
  return (a,b,c)=>{const u=(a-x)/size,v=(b-y)/size,w=(c-z)/size;if(Math.hypot(u,v,w)>1.15)return (Math.hypot(u,v,w)-.95)*size;return groove(u,v,w)*size}
}

/** A full beard of curls around the mouth. */
export const curls=([x,y,z],size=1)=>{
  const P=[];for(let r=0;r<4;r++)for(let i=0;i<7;i++){const a=(i-3)*(.3-r*.035),w=.3-r*.05,q=[Math.sin(a)*(w+.06),-.3-r*.11+Math.abs(a)*.16-(r<1?.07*Math.exp(-a*a*9):0),Math.cos(a)*(w+.05)+.02+r*.01];P.push(limb(q,add(q,[Math.sin(a*2+r)*.035,-.12,.015]),.075-r*.006,.045))}
  for(const s of [-1,1])P.push(limb([s*.33,-.02,.1],[s*.28,-.26,.2],.07,.085),limb([s*.02,-.185,.44],[s*.13,-.225,.38],.034,.03),limb([s*.13,-.225,.38],[s*.19,-.34,.32],.03,.03))
  const f=drape(melt(.03,...P),(a,b,c)=>Math.atan2(a,c)*.35+b*.25,.07,.012);return (a,b,c)=>f((a-x)/size,(b-y)/size,(c-z)/size)*size
}

const HEAD=[-.06,7.46,.1],TILT=[-.22,.06]
const J={shoulder:[[-.99,6.52,-.02],[.98,6.38,0]],elbow:[[-1.72,5.72,.3],[1.3,5.06,-.14]],wrist:[[-1.9,6.72,.86],[1.38,4.5,.74]],hip:[[-.44,4.1,0],[.3,4,.02]],knee:[[-.43,2.27,.1],[.47,2.24,.44]],ankle:[[-.42,.33,-.06],[.66,.34,-.02]],foot:[[-.16,1],[.42,.91]]}
/** A hand from the wrist w on: u the way of the fingers, s towards the thumb, n out of the palm. curl: how far the fingers close. */
function hand(w,u,s,n,curl=.12){
  const p=(a,b,c)=>add(add(add(w,u,a),s,b),n,c),palm=melt(.05,limb(p(.02,0,0),p(.2,0,0),.1,.12),...[-.12,-.04,.04,.12].map(b=>limb(p(.1,b*.7,0),p(.33,b,.01),.065,.058)))
  const finger=(b,l)=>{const a=p(.35,b,.01),t=curl*.6,c=add(add(a,u,Math.cos(t)*l*.52),n,Math.sin(t)*l*.52),q=curl*1.7,d=add(add(c,u,Math.cos(q)*l*.28),n,Math.sin(q)*l*.28),v=curl*2.5,e=add(add(d,u,Math.cos(v)*l*.2),n,Math.sin(v)*l*.2);return melt(.015,limb(add(a,s,b*.15),add(c,s,b*.32),.05,.045),limb(add(c,s,b*.32),add(d,s,b*.42),.045,.041),limb(add(d,s,b*.42),add(e,s,b*.46),.041,.032))}
  return melt(.03,palm,finger(-.135,.34),finger(-.045,.43),finger(.045,.46),finger(.135,.41),melt(.03,limb(p(.06,.08,.03),p(.22,.22,.07),.07,.055),limb(p(.22,.22,.07),p(.4,.27,.07),.053,.036)))
}
function torso(){
  const S=J.shoulder,base=melt(.3,egg([0,5.9,.02],[.8,.8,.46]),egg([.02,5.05,.03],[.6,.72,.4]),egg([-.07,4.3,0],[.7,.55,.46]),limb(add(S[0],[.2,-.06,0]),add(S[1],[-.2,-.04,0]),.27))
  return melt(.11,base,
    ...both(s=>{const S_=S[s<0?0:1],up=s<0?.06:0;return [turned(egg([s*.4,6.05+up,.31],[.42,.29,.17]),[s*.4,6.05+up,.31],0,s*(s<0?.3:.14)),limb([s*.77,6.02,-.08],[s*.52,5.15,-.04],.24,.13),limb([s*.16,6.98,-.1],[S_[0]*.86,S_[1]+.12,-.08],.17,.2),limb([s*.08,6.6,.24],[S_[0]*.92,S_[1]+.17,.1],.045,.05),
      egg([s*.42,6.02,-.36],[.3,.36,.13]),limb([s*.13,6.2,-.38],[s*.16,4.75,-.33],.12,.13),egg([s*.34-.06,4.06,-.26],[.36,.4,.3]),
      turned(egg([s*.5,4.8,.06],[.2,.3,.32]),[s*.55,4.82,.08],0,s*.2),...[0,1,2].map(i=>limb([s*(.66-i*.03),5.62-i*.2,.17],[s*(.5-i*.02),5.53-i*.2,.31],.07,.045)),...[0,1,2].map(i=>egg([s*.165+.01,5.5-i*.29,.345+(i===1?.015:0)],[.15,.13,.085]))]}),
    egg([-.03,4.52,.3],[.34,.3,.14]),limb([0,6.5,.0],add(HEAD,[.02,-.2,-.1]),.27,.235),...both(s=>limb([s*.07,6.56,.26],add(HEAD,[s*.27,-.18,-.12]),.05,.07)))
}
function arm(i){
  const s=i?1:-1,a=J.shoulder[i],b=J.elbow[i],c=J.wrist[i],u=from(a,b),v=from(b,c),bend=unit(add(v,u,-(v[0]*u[0]+v[1]*u[1]+v[2]*u[2]))),out=unit(cross(u,v))
  return melt(.08,melt(.2,egg(add(a,[s*.02,-.1,0]),[.29,.4,.3]),limb(a,b,.225,.155)),limb(add(mid(a,b,.34),bend,.09),add(mid(a,b,.78),bend,.06),.15,.11),limb(add(mid(a,b,.28),bend,-.1),add(mid(a,b,.72),bend,-.07),.15,.1),egg(add(b,bend,-.07),[.11,.11,.11]),
    limb(b,c,.155,.095),limb(add(mid(b,c,.02),out,.07),add(mid(b,c,.45),out,.05),.11,.075),limb(add(mid(b,c,.05),out,-.08),add(mid(b,c,.5),out,-.05),.115,.07))
}
function leg(i){
  const s=i?1:-1,a=J.hip[i],b=J.knee[i],c=J.ankle[i],[dx,dz]=J.foot[i],q=(side,up,on)=>[c[0]+dz*side+dx*on,c[1]+up,c[2]-dx*side+dz*on]
  const thigh=melt(.1,limb(a,b,.42,.2),limb(add(a,[0,-.35,.16]),add(b,[0,.42,.1]),.27,.17),egg(add(b,[-s*.12,.34,.06]),[.15,.28,.17]),egg(add(b,[s*.13,.46,.03]),[.15,.36,.18]),limb(add(a,[0,-.5,-.18]),add(b,[0,.15,-.1]),.23,.13))
  const shin=melt(.06,limb(b,c,.185,.125),egg(add(b,[0,.02,.15]),[.115,.14,.09]),limb(add(b,[0,-.25,.1]),add(c,[0,.1,.05]),.1,.075),egg(add(mid(b,c,.3),[-s*.09,0,-.12]),[.185,.45,.21]),egg(add(mid(b,c,.27),[s*.08,0,-.11]),[.17,.4,.2]),limb(add(b,[0,-.9,-.16]),add(c,[0,-.08,-.12]),.08,.05))
  const foot=melt(.06,limb(c,q(0,-.16,.12),.12,.13),egg(q(0,-.2,-.12),[.12,.13,.13]),...both(t=>egg(q(t*.11,-.03,-.01),[.05,.06,.05])),limb(q(-s*.02,-.1,.1),q(-s*.06,-.2,.5),.125,.1),limb(q(s*.04,-.2,.05),q(s*.1,-.235,.46),.1,.085))
  return melt(.05,melt(.08,thigh,shin),foot,...[0,1,2,3,4].map(n=>{const o=-s*(.15-n*.08),l=.72-n*n*.012-n*.03,r=n?.046:.066;return limb(q(o,-.245,.48-n*.02),q(o*1.05,-.27,l),r,r*.95)}))
}
const HANDS=[()=>hand(J.wrist[0],unit([.02,.97,.14]),unit([.94,0,.34]),unit([-.34,-.14,.93]),.16),()=>hand(J.wrist[1],unit([.02,-.35,.94]),unit([-.95,-.05,.0]),unit([-.05,-.94,-.35]),.5)]
const face=()=>turned(youth(HEAD),HEAD,...TILT),hair=()=>turned(mane(HEAD,1.02),HEAD,...TILT)

// The cloak: a twisted roll around the hips, the cloth over both thighs drawn up to the left arm, and its end that reaches the base.
const ring=Array.from({length:15},(_,i)=>{const a=i/14*6.283;return [Math.cos(a)*.76-.06,4.5+Math.cos(a)*.1-Math.max(0,Math.sin(a))*.14,Math.sin(a)*.53]})
const r_=i=>.14+.025*Math.sin(i*1.7)
const smooth=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
function cloak(){
  const own=join(torso(),leg(0),leg(1)),loose=melt(.16,limb([-.38,4.3,0],[-.43,2.3,.1],.5,.37),limb([-.43,2.3,.1],[-.45,1,-.02],.37,.36),limb([.28,4.25,.03],[.46,2.3,.36],.5,.37),limb([.46,2.3,.36],[.64,1,.06],.37,.38),limb([-.05,4.2,.04],[.08,1.1,.02],.46,.3))
  const wrap=(x,y,z)=>{const d=loose(x,y,z);if(y>4.7||y<.9||Math.abs(d)>.45)return d;const e=own(x,y,z)-.05,h=Math.max(.16-Math.abs(d-e),0)/.16;return Math.min(d,e)-h*h*.04}
  const skirt=drape(wrap,(x,y,z)=>{const t=smooth(1,3,y);return Math.hypot(x-1.35,(y-5)*.82)*(.25+.75*t)+(x*.9+z*.7)*(1-t*.75)+Math.sin(y*1.7+x)*.05},.3,.085)
  const roll=drape(melt(.06,...ring.slice(1).map((q,i)=>limb(ring[i],q,r_(i)))),(x,y,z)=>y*1.1+Math.atan2(x,z)*.42,.2,.04)
  const sling=drape(melt(.14,limb([.62,4.5,.3],[1.36,4.62,.4],.2,.17),limb([.66,4.45,-.3],[1.34,4.72,.05],.2,.18),limb([1.36,4.7,-.02],[1.4,4.58,.52],.2,.17)),(x,y,z)=>y+z*.5,.2,.04)
  const fall=boxed(drape(melt(.16,limb([1.4,4.6,.42],[1.5,.2,.34],.17,.25),limb([1.4,4.65,.12],[1.56,.2,-.06],.19,.28),limb([1.36,4.65,-.1],[1.44,.2,-.42],.17,.26)),(x,y,z)=>z*1.05+x*.5+Math.sin(y*1.3)*.05,.2,.06,(x,y)=>y*.5),[1.05,-.1,-.75],[2,5,.75])
  return join((x,y,z)=>Math.max(skirt(x,y,z),1.12-x*.24+Math.sin(x*9+z*6)*.035-y),roll,sling,(x,y,z)=>Math.max(fall(x,y,z),-y+.02))
}
const hid=f=>(x,y,z)=>Math.max(f(x,y,z),Math.min(y-1.45+x*.24,4.42-y))
const once=f=>{let made;return (...p)=>(made||=f())(...p)},body=once(()=>join(boxed(hid(torso()),[-1.25,4.3,-.75],[1.25,7.35,.75]),boxed(arm(0),[-2.1,5.4,-.5],[-.55,7,1.15]),boxed(arm(1),[.6,4.3,-.55],[1.65,6.95,1]),boxed(hid(leg(0)),[-1,-.1,-.55],[.05,1.7,.9]),boxed(hid(leg(1)),[-.2,-.1,-.5],[1.35,1.5,1]),boxed(HANDS[1](),[1,3.9,.5],[1.8,5,1.5]))),cloth=once(cloak)
/** Distance to the bronze, for the frame inside. */
export const shell=once(()=>join(body,cloth))
const LOW=[-2.3,-.06,-.9],HIGH=[2.1,7.3,1.5]
const around=([x,y,z],r,step,f,ease=EASE)=>skin(f,[x-r,y-r*1.1,z-r],[x+r,y+r*1.1,z+r],step,ease),palm=add(J.wrist[0],[0,.4,.06])
// What broke: the same bronze without the faces below or above a torn line. It is hollow.
const torn=(x,z)=>.12*Math.sin(x*7+z*3)+.06*Math.sin(x*19-z*13),piece=(whole,keep)=>{let made;return ()=>{if(made)return made;const m=whole();return made={...m,faces:m.faces.filter(f=>f.every(i=>keep(...m.at[i])))}}}
// On its back with the crown towards -z.
const lying=whole=>{let made;return ()=>{if(made)return made;const m=whole(),lay=([x,y,z])=>[x,z,-y];return made={at:m.at.map(lay),normal:m.normal.map(lay),faces:m.faces}}}
const face_=once(face),hand_=once(HANDS[0]),hair_=once(hair)
const inner_=skin((x,y,z)=>-(shell(x,y,z)+.16),LOW,HIGH,.09,.94),body_=skin(body,LOW,HIGH,.046,EASE),cloak_=skin(cloth,LOW,[2.1,5.1,1.2],.046,EASE),fell=f=>lying(piece(f,(x,y,z)=>y>2.35+torn(x,z))),below=(f,h)=>piece(f,(x,y,z)=>y<h+torn(x,z))
export const sun={
  body:body_,cloak:cloak_,head:around(HEAD,.6,.0145,(...p)=>face_(...p),.988),hand:around(palm,.62,.026,(...p)=>hand_(...p)),hair:around([HEAD[0],HEAD[1]-.1,HEAD[2]],.86,.032,(...p)=>hair_(...p)),
  inner:inner_,stubsIn:below(inner_,2),lowBody:below(body_,4.3),lowCloak:below(cloak_,4.3),stubs:below(body_,2.15),stump:below(cloak_,2.15)
}
Object.assign(sun,{fallenIn:fell(inner_),fallenBody:fell(body_),fallenCloak:fell(cloak_),fallenHead:lying(sun.head),fallenHand:lying(sun.hand),fallenHair:lying(sun.hair)})
/** Where the head is and how it is turned, for the crown of rays. */
export const crown={middle:HEAD,turn:(x,y,z)=>{const [a,b]=TILT,u=x*Math.cos(a)+z*Math.sin(a),w=z*Math.cos(a)-x*Math.sin(a);return [HEAD[0]+u*Math.cos(b)-y*Math.sin(b),HEAD[1]+y*Math.cos(b)+u*Math.sin(b),HEAD[2]+w]}}
