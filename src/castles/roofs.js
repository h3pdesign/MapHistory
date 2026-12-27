import {face} from './facade.js'
import {arc,area,frame,grow,PLAIN,rect,RUBBLE,SLATE,WOOD} from './kit.js'

// Roofs, walls and woodwork that the castles on the Rhine share. ink: slate, edge: the boards under the eaves, metal: knobs and spikes.
/** A ring the way the kit wants it, whichever way its corners were written down. */
export const turned=ring=>area(ring)>0?[...ring].reverse():ring
export function roofer(k,m,{ink='#4f555c',edge='#7d2f28',metal='#3e4247'}={}){
  const {loose,block}=m
  /** A level or leaning face, seen from above whatever way its corners run; mid: seen from outside around that place, also when steep. */
  const up=(points,mid)=>{let y=0;points.forEach((a,i)=>{const b=points[(i+1)%points.length];y+=(a[2]-b[2])*(a[0]+b[0])});if(mid){const [a,b,c]=points,u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i]);y=(u[1]*w[2]-u[2]*w[1])*(a[0]-mid[0])+(u[2]*w[0]-u[0]*w[2])*2+(u[0]*w[1]-u[1]*w[0])*(a[2]-mid[1])}k.polygon(y>0?points:[...points].reverse())}
  /** A roof that rises over a ring to a point: levels [share of the way to the point, height]. */
  const peak=(ring,tip,levels)=>k.using({ink,kind:SLATE},()=>{
    const q=(p,[t,y])=>[p[0]+(tip[0]-p[0])*t,y,p[1]+(tip[1]-p[1])*t]
    for(let i=0;i<levels.length-1;i++)ring.forEach((p,j)=>{const r=ring[(j+1)%ring.length],a=levels[i],b=levels[i+1];up(b[0]>=1?[q(p,a),q(r,a),q(r,b)]:[q(p,a),q(r,a),q(r,b),q(p,b)])})
    if(ring.length<13)loose(ink,PLAIN,()=>{for(const p of ring)for(let i=0;i<levels.length-1;i++)k.beam(q(p,levels[i]),q(p,levels[i+1]),.16,.12)})
    k.lid(ring,levels[0][1]-.02,[],true)
  })
  /** A knob with a spike. */
  const tip=(x,y,z,h=1)=>loose(metal,PLAIN,()=>{k.cone(x,z,.13,.05,y-.35,y+h*.3,7);k.cone(x,z,.05,.17,y+h*.28,y+h*.38,8);k.cone(x,z,.17,.04,y+h*.38,y+h*.52,8);k.cone(x,z,.04,.01,y+h*.5,y+h,5)})
  /** A weather vane in the shape of a small flag. */
  const vane=(x,y,z,h=1.8)=>{tip(x,y,z,h);loose(metal,PLAIN,()=>k.solid(rect(frame(x,z-.45,0),.7,.04),y+h*.72,y+h*.95))}
  const cornice=(ring,y,h=.22,out=.2)=>loose(edge,PLAIN,()=>k.band(ring,0,k.lengthOf(ring),-.05,out,y-h,y))
  /** Many-sided pointed roof with a softly spread foot. */
  const cap=(x,z,r,y0,y1,{n=8,turn=22.5,lip=.4,knob=1.1,foot=.12}={})=>{const ring=arc(x,z,r+lip,turn,turn+360,n);cornice(arc(x,z,r,turn,turn+360,n),y0+.02,.25,lip*.6);peak(ring,[x,z],[[0,y0-.06],[.2,y0+(y1-y0)*foot],[.985,y1]]);if(knob)tip(x,y1-.1,z,knob)}
  /** A hipped roof over a ring of four corners between two ends of a ridge. */
  const hip=(ring,ra,rb,y,top,{over=.35}={})=>{
    const r=grow(ring,over),near=p=>Math.hypot(p[0]-ra[0],p[1]-ra[1])<Math.hypot(p[0]-rb[0],p[1]-rb[1])?ra:rb,P=([x,z],h)=>[x,h,z]
    cornice(ring,y+.05,.22,over*.7)
    k.using({ink,kind:SLATE},()=>{r.forEach((p,i)=>{const q=r[(i+1)%r.length],a=near(p),b=near(q);up(a===b?[P(p,y-.1),P(q,y-.1),P(a,top)]:[P(p,y-.1),P(q,y-.1),P(b,top),P(a,top)])});k.lid(r,y-.12,[],true)})
    loose(ink,PLAIN,()=>{k.beam(P(ra,top+.04),P(rb,top+.04),.24,.16);for(const p of r)k.beam(P(p,y-.06),P(near(p),top+.02),.16,.12)})
  }
  /** A roof over any outline: tips are [x, z, height]; each corner runs to the nearest one, or to the one that own names. */
  const slates=(ring,y,tips,{over=.4,own}={})=>{
    const r=grow(ring,over),c=[0,1].map(i=>tips.reduce((a,t)=>a+t[i]/tips.length,0)),P=([x,z],h)=>[x,h,z],T=i=>P(tips[i],tips[i][2]),far=(p,t)=>Math.hypot(p[0]-t[0],p[1]-t[1]),to=own??ring.map(p=>tips.reduce((b,t,i)=>far(p,t)<far(p,tips[b])?i:b,0))
    cornice(ring,y+.05,.22,over*.7)
    k.using({ink,kind:SLATE},()=>{r.forEach((p,i)=>{const j=(i+1)%r.length,q=r[j];up([P(p,y-.1),P(q,y-.1),T(to[j])],c);if(to[i]!==to[j])up([P(p,y-.1),T(to[j]),T(to[i])],c)});k.lid(r,y-.12,[],true)})
    loose(ink,PLAIN,()=>{for(let i=1;i<tips.length;i++)k.beam(T(i-1),T(i),.24,.16);r.forEach((p,i)=>k.beam(P(p,y-.06),T(to[i]),.15,.1))})
  }
  /** A turret that hangs on corbels before a wall: [foot, eaves, tip], windows [bearing, sill]. */
  const bartizan=(x,z,r,[y0,y1,y2],{n=6,turn=0,list=[],stone,kind,corbel='#4c4a47',w=.62,h=.95}={})=>{
    const ring=arc(x,z,r,turn,turn+360,n)
    k.using({ink:stone,kind},()=>{k.solid(ring,y0,y1);k.cone(x,z,r*.45,r*.8,y0-1.1,y0+.02,12)})
    loose(corbel,PLAIN,()=>ring.forEach((p,i)=>{const q=ring[(i+1)%n];for(const t of [0,.5]){const a=p[0]+(q[0]-p[0])*t,b=p[1]+(q[1]-p[1])*t,g=frame(x+(a-x)*.72,z+(b-z)*.72,Math.atan2(a-x,-(b-z))*57.2958);k.solid(rect(g,r*.6,.26),y0-.42,y0);k.solid(rect(frame(x+(a-x)*.55,z+(b-z)*.55,g.turn),r*.5,.24),y0-.8,y0-.4)}}))
    const flat=r*Math.cos(Math.PI/n)
    for(const [b,y] of list){const a=b/57.2958,f=face([x+Math.sin(a)*flat+Math.cos(a)*-1,z-Math.cos(a)*flat+Math.sin(a)*-1],[x+Math.sin(a)*flat+Math.cos(a),z-Math.cos(a)*flat+Math.sin(a)]),g=f.n[0]*Math.sin(a)-f.n[1]*Math.cos(a)>0?f:face(f.at(f.long),f.at(0));m.dress(g,[[y,[1],{n:1,w,h,kind:'rect',over:false,sill:false,deep:0,frame:['#5d4038',.08],bars:[2,2,'#5d4038']}]])}
    cap(x,z,r,y1,y2,{n,turn,lip:.3,knob:.8,foot:.1})
  }
  /** A small dormer of slate on the slope behind a face: the eaves, the ridge and the way between them give its place. */
  const dormer=(f,u,y,[eaves,top,run],{w=.7,h=.7,deep=1.4,ink:own='#6e2f28'}={})=>m.dormer(...f.at(u,-(y-eaves)/(top-eaves)*run+.35),f.turn+90,y,{w,h,deep,ink:own,kind:PLAIN})
  /** A slated dormer under a lean roof with n white windows: sill y, width a, height h. */
  const gaube=(f,u,y,a,h,[eaves,top,run],n=2,{ink:own='#565d65',frame:[pale,wide]=['#ebe8e0',.08]}={})=>{
    const at=v=>-(v-eaves)/(top-eaves)*run,q=(o,e,v)=>{const [x,z]=f.at(u+o,e);return [x,v,z]},e0=at(y)+.35,t=y+h,b=Math.min(top-.1,t+.55),w=(a-.24)/n
    loose(own,SLATE,()=>{k.solid(turned([f.at(u-a/2,e0),f.at(u+a/2,e0),f.at(u+a/2,at(t)),f.at(u-a/2,at(t))]),y-.3,t);up([q(-a/2-.15,e0+.2,t),q(a/2+.15,e0+.2,t),q(a/2+.15,at(b),b),q(-a/2-.15,at(b),b)])})
    m.dress(f.part(u-a/2,u+a/2,e0+.03),[[y+.12,Array.from({length:n},(_,i)=>.12+(i+.5)*w),{n:1,w:w-.16,h:h-.3,kind:'rect',over:false,sill:false,deep:0,frame:[pale,wide],bars:[2,2,pale]}]])
  }
  /** A wall along a path of [x, z, top], with merlons [width, gap, height] if wanted; its foot goes into the ground. */
  const rampart=(path,ground,{thick=.9,merlon,ink:own,kind=RUBBLE,sunk=1.6,close=false}={})=>k.using({...own?{ink:own}:{},kind},()=>{
    const all=close?[...path,path[0]]:path
    for(let i=1;i<all.length;i++){
      const [a,b]=[all[i-1],all[i]],f=face(a,b),L=f.long,e=thick*.35,foot=u=>Math.min(ground(...f.at(u,.5)),ground(...f.at(u,-thick-.5)),ground(...f.at(u)))-sunk,top=u=>a[2]+(b[2]-a[2])*u/L,s=u=>u-L/2,n=Math.max(1,Math.ceil(L/5)),edge=[]
      for(let j=0;j<=n;j++){const u=-e+(L+2*e)*j/n;edge.push([s(u),foot(Math.max(0,Math.min(L,u)))])}
      if(merlon){const [mw,gap,h]=merlon,c=Math.max(1,Math.round((L-mw)/(mw+gap))),t=(L-mw)/c;for(let j=c;j>=0;j--){const u=j*t+mw/2;edge.push([s(u+mw/2),top(u)],[s(u+mw/2),top(u)+h],[s(u-mw/2),top(u)+h],[s(u-mw/2),top(u)])}if(e)edge.push([s(-e),top(0)])}
      else edge.push([s(L+e),top(L)],[s(-e),top(0)])
      k.plate(f.frame(L/2,-thick/2),edge.filter((p,i)=>{const q=edge[(i+1)%edge.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>.01}),[],thick)
    }
  })
  /** Timber framing on a face: posts, rails at the heights given and braces. */
  const timber=(f,u0,u1,ys,{ink:own='#8c3a2e',every=1.15,wide=.2,out=.05,brace=true}={})=>loose(own,WOOD,()=>{
    const n=Math.max(1,Math.round((u1-u0)/every)),e=(u1-u0)/n,p=(u,y)=>{const [x,z]=f.at(u,out*.6);return [x,y,z]}
    for(const y of ys)block(f,u0-wide/2,u1+wide/2,y-wide/2,y+wide/2,out+.01)
    for(let i=0;i<=n;i++)block(f,u0+i*e-wide/2,u0+i*e+wide/2,ys[0],ys.at(-1),out)
    if(brace)for(let j=1;j<ys.length;j++)for(const [i,s] of [[0,1],[n-1,-1]])k.beam(p(u0+(s>0?i:i+1)*e,ys[j]),p(u0+(s>0?i+1:i)*e,ys[j-1]),wide*.8,out)
  })
  /** Shutters on both sides of a window, painted in slanting stripes. */
  const shutters=(f,u,y,w,h,[one,two]=['#d99a3c','#4a3b32'],wide=w*.55)=>{for(const s of [-1,1]){const a=u+s*(w/2+wide/2+.06);loose(one,PLAIN,()=>block(f,a-wide/2,a+wide/2,y,y+h,.07));if(two)loose(two,PLAIN,()=>{const p=(q,v)=>{const [x,z]=f.at(q,.075);return [x,v,z]},n=Math.max(2,Math.round(h/.5)),e=h/n;for(let i=0;i<n;i++){const y0=y+i*e,q=[p(a-wide/2,y0),p(a+wide/2,y0+e*.45),p(a+wide/2,y0+e*.9),p(a-wide/2,y0+e*.45)],r=[p(a-wide/2,y0+e*.45),p(a+wide/2,y0),p(a+wide/2,y0+e*.45),p(a-wide/2,y0+e*.9)];k.quad(...s>0?q:r)}})}}
  /** Merlons of plaster with a painted edge on a ring. */
  const crest=(ring,y,{thick=.42,breast=.55,high=.8,merlon=1,gap=.65,out=0,ink:own}={})=>{k.parapet(ring,y,{thick,breast,high,merlon,gap,out,loops:false,...own?{cope:own}:{}})}
  return {up,peak,tip,vane,cornice,cap,hip,slates,bartizan,dormer,gaube,rampart,timber,shutters,crest}
}
