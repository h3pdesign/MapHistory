// How a man shoots with bow or crossbow and makes ready again. Places are metres from between his feet, as in src/land/soldiers.js.
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),add=(a,b,f=1)=>a.map((v,i)=>v+b[i]*f),unit=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)},dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0)
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
/** The elbow of an arm of two bones between shoulder and hand, bent towards pole. */
function elbow(s,h,[a,b],pole){
  const d=Math.min(a+b-.002,Math.hypot(...add(h,s,-1))),x=unit(add(h,s,-1)),along=(a*a-b*b+d*d)/(2*d),out=unit(add(pole,x,-dot(pole,x)))
  return add(add(s,x,along),out,Math.sqrt(Math.max(0,a*a-along*along)))
}
const right=[0,1.395,.168],left=[0,1.395,-.168],bones=[.27,.3],far=[.32,.29]
/** How far the string of a bow at rest lies behind the hand. */
export const brace=.16

/**
 * The poses of one shot and of what follows, in order; the last one is again the first. Each has the hands [elbow, hand] r and l, the weapon w (two places),
 * pull (0: string at rest, 1: drawn) and arrow ([nock, direction], or null while it is gone). free: hands that do not hold the weapon.
 */
const bow=hold=>{
  const [L0]=hold.w,string=hold.w[1],R0=hold.r[1],fingers=add(R0,string,-1),low=[-.09,-.15,-.03]
  const pose=(down,r,pull,pole,way,nudge=[0,0,0])=>{
    const l=add(add(L0,low,down),nudge),nock=pull>0?add(r,fingers,-1):[l[0]-brace-pull*.4,l[1],l[2]],aim=unit(add([l[0]+.1,l[1],l[2]],nock,-1))
    return {l:[elbow(left,l,far,[.1,-1,-.35]),l],r:[elbow(right,r,bones,pole),r],w:[l,nock],pull,arrow:way&&[way==='string'?nock:add(r,fingers,-.4),way==='string'?aim:unit(way)]}
  }
  const inside=[0,-.94,-.34],L=add(L0,low,.6),nocked=add([L[0]-brace,L[1],L[2]],fingers),back=[-1,.1,.6],up=[.4,.5,1]
  const drawn={l:hold.l,r:hold.r,w:hold.w,pull:1,arrow:[string,unit(add([L0[0]+.1,L0[1],L0[2]],string,-1))]}
  return [drawn,
    pose(0,[-.04,1.45,.14],-.1,back,null,[.025,-.008,0]),pose(0,[-.09,1.46,.18],0,back,null,[.012,-.012,0]),
    pose(.3,[-.09,1.56,.26],0,[-.4,.2,1],null),pose(.7,[-.17,1.69,.27],0,up,null),pose(1,[-.215,1.7,.2],0,up,null),
    pose(1,[-.18,1.6,.13],0,up,inside),
    pose(1,[-.19,1.78,.19],0,up,inside),pose(1,[-.09,1.86,.3],0,[-.1,.2,1],[.25,-.92,-.3]),pose(.95,[.1,1.8,.33],0,[0,-.2,1],[.6,-.72,-.32]),pose(.8,[.25,1.62,.24],0,[0,-.6,1],[.9,-.36,-.2]),
    pose(.6,nocked,0,[-.2,-.8,1],'string'),
    ...[.2,.4,.6,.8].map(t=>{const p=pose(.6*(1-t)**1.5,mix(nocked,R0,t),t,[-.2-.8*t,-.8+.95*t,1-.4*t],'string');p.r[0]=mix(p.r[0],hold.r[0],t*t);p.l[0]=mix(p.l[0],hold.l[0],t);return p}),
    drawn]
}
// The string slides on the stock from .36 m before the hand back to .1 m, where the nut holds it.
const crossbow=(hold,{quiver})=>{
  const [G0,F0]=hold.w,d0=unit(add(F0,G0,-1)),dL=unit([.965,-.2,-.17]),GL=[.07,1.2,.24],bolts=quiver?[-.18,1.6,.13]:[-.05,1.06,.27]
  const pose=(low,pull,hand,pole,way,kick=0)=>{
    const g=add(mix(G0,GL,low),[-.02,.008,0],kick),d=unit(mix(d0,dL,low)),up=unit(add([.6,1,0],d,-dot([.6,1,0],d))),f=add(g,d,.3),at=(x,y=0)=>add(add(g,d,x),up,y),r=hand?hand(at):g
    return {l:[elbow(left,f,far,[.1,-1,-.35]),f],r:[elbow(right,r,bones,pole),r],w:[g,f],pull,free:!!hand,arrow:way&&[way==='nut'?at(.1,.029):r,way==='nut'?d:unit(way)]}
  }
  const out=[-.2,-.7,1],over=[.4,.5,1],inside=quiver?[0,-.94,-.34]:[.1,-1,0],aim={l:hold.l,r:hold.r,w:hold.w,pull:1,arrow:[add(add(G0,d0,.1),unit(add([.6,1,0],d0,-dot([.6,1,0],d0))),.029),d0]}
  return [aim,
    pose(0,-.12,null,out,null,1),pose(0,0,null,out,null,.4),
    pose(.35,0,null,out,null),pose(.7,0,null,out,null),pose(1,0,null,out,null),
    pose(1,0,at=>at(.36,.035),out,null),pose(1,.5,at=>at(.23,.035),out,null),pose(1,1,at=>at(.1,.035),out,null),
    pose(1,1,at=>mix(at(.05,.06),bolts,.5),quiver?[-.2,0,1]:[-1,0,.5],null),pose(1,1,()=>bolts,quiver?over:[-1,.2,.5],inside),
    pose(1,1,at=>add(mix(at(.08,.09),bolts,.55),[0,.08,.04]),quiver?over:[-.6,-.2,1],[.55,-.8,-.1]),pose(1,1,at=>at(.12,.09),out,[.93,-.35,-.1]),pose(1,1,at=>at(.1,.05),out,'nut'),
    pose(.65,1,null,out,'nut'),pose(.3,1,null,out,'nut'),aim]
}
/**
 * from pose to pose: [begin, end, first pose, last pose] in seconds after the shot; between them he holds still. ring: until when the string trembles between
 * poses 1 and 2. shots: when he shoots. taken: from when on the arrow is seen in the hand. sounds: see src/bowSound.js.
 */
export const archery={
  bow:{poses:bow,run:[[.5,1.15,2,6],[1.27,2.2,6,11],[2.32,3.3,11,16]],ring:.45,taken:1.2,every:4.05,shots:2,long:3.3,sounds:[[0,'arrow'],[.72,'hit'],[1.2,'quiver'],[2.14,'nock'],[2.34,'bend']]},
  crossbow:{poses:crossbow,run:[[.5,1.15,2,5],[1.2,1.5,5,6],[1.6,2.5,6,8],[2.65,3.25,8,10],[3.35,4.1,10,13],[4.25,5,13,16]],ring:.3,taken:3.3,every:5,shots:1,long:5,sounds:[[0,'bolt'],[.62,'hit'],[1.62,'span'],[2.48,'latch'],[3.3,'quiver'],[4.05,'nock']]}
}
/** Which pose a man is in, s seconds after his shot: a number between two of them. */
export function poseAt({run,ring},s){
  if(s<=0)return 0
  if(s<.035)return s/.035
  if(s<ring)return 2-Math.abs(Math.cos((s-.035)*46))*Math.exp(-(s-.035)*9)
  let pose=2
  for(const [a,b,p,q] of run){if(s<a)break;const k=Math.min(1,(s-a)/(b-a));pose=p+(q-p)*k*k*k*(k*(6*k-15)+10)}
  return pose
}
