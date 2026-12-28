import {F,front,spot} from './timber.js'
import {arc,ASHLAR,IRON,outline,PLAIN,WOOD} from './kit.js'

// Fronts of the Weser Renaissance, by hand after photographs: windows between stone posts, courses of carved blocks, cornices, gables with scrolls.
/** m: what carpenter() gives; ink: the walls; trim, carved: frames and ornaments; white: wooden frames. */
export function weser(k,m,{ink:SAND='#c0ac8b',trim:TRIM='#b8a688',carved:CARVED='#c9b797',white:WHITE='#f0eee6',plain:FLAT='#b7a280'}={}){
  const {block,loose,arch}=m,u=(o,draw)=>k.using(o,draw)
  const wall=(f,ring,ops=[],ink=SAND,kind=ASHLAR)=>u({ink,kind},()=>front(k,f,ring.length===2?[[0,ring[0]],[f.long,ring[0]],[f.long,ring[1]],[0,ring[1]]]:ring,ops))
  /** Lights side by side in a stone frame, each with a wooden one. cross: how high its rail lies, 0 for none; kind: rect or pointed. */
  const win=(f,c,y,h,{n=2,w=.76,gap=.24,cross=.6,frame=true,panes=[2,2],kind='rect',ink=TRIM,wood=WHITE,deep=.3}={})=>{
    const all=n*w+(n-1)*gap,open=[]
    if(frame)loose(ink,PLAIN,()=>{for(const s of [-1,1])block(f,c+s*(all/2+.1)-.1,c+s*(all/2+.1)+.1,y,y+h,.06);block(f,c-all/2-.22,c+all/2+.22,y+h,y+h+.2,.08);block(f,c-all/2-.22,c+all/2+.22,y-.16,y,.12)})
    for(let i=0;i<n;i++){
      const a=c-all/2+i*(w+gap),b=a+w,o=.12-deep;open.push([f.at((a+b)/2),y,kind,w,h,deep,'pane'])
      loose(wood,PLAIN,()=>{const bar=(a,b,y0,y1,q=o)=>k.quad(spot(f,a,q,y0),spot(f,b,q,y0),spot(f,b,q,y1),spot(f,a,q,y1));for(const [q,s] of [[a,a+.07],[b-.07,b]])bar(q,s,y,y+h,o+.02);for(const [q,s] of [[y,y+.08],[y+h-.08,y+h],...cross?[[y+h*cross-.05,y+h*cross+.05]]:[]])bar(a,b,q,s,o+.02)
        for(let j=1;j<panes[0];j++)bar(a+w*j/panes[0]-.02,a+w*j/panes[0]+.02,y,y+h);const t=cross?h*cross:h;for(let j=1;j<panes[1];j++)bar(a,b,y+t*j/panes[1]-.02,y+t*j/panes[1]+.02)})
    }
    return open
  }
  /** A course of blocks with small pyramids cut into them. */
  const carve=(f,a,b,y,h=.34,o=.05)=>{if(b-a<.25)return;loose(CARVED,PLAIN,()=>{block(f,a,b,y,y+h,o);const n=Math.max(1,Math.round((b-a)/(h*1.1))),e=(b-a)/n;for(let i=0;i<n;i++){const q=[[0,0],[1,0],[1,1],[0,1]].map(([s,t])=>spot(f,a+(i+.06+s*.88)*e,o+.005,y+h*(.06+t*.88))),t=spot(f,a+(i+.5)*e,o+.065,y+h/2);q.forEach((c,j)=>k.tri(c,q[(j+1)%4],t,[[0,0],[.3,0],[.15,.2]]))}})}
  /** Carved and plain courses by turns beside the windows; free: [[middle, half width]]. */
  const courses=(f,y0,y1,free,{a=0,b=f.long,step=.42}={})=>{const cuts=[...free].sort((q,r)=>q[0]-r[0]);for(let y=y0,i=0;y+.3<y1;y+=step,i++){let from=a;for(const [c,h] of [...cuts,[b+9,9]]){const to=Math.min(b,c-h);if(to-from>.2)i%2?loose(FLAT,PLAIN,()=>block(f,from,to,y+.04,y+step-.06,.035)):carve(f,from,to,y);from=Math.max(from,c+h)}}}
  /** A cornice in two steps, on small brackets if wanted. */
  const cornice=(f,y,{a=0,b=f.long,o=.2,h=.3,every=0,ink=TRIM}={})=>loose(ink,PLAIN,()=>{block(f,a-o*.4,b+o*.4,y,y+h*.5,o*.55);block(f,a-o*.8,b+o*.8,y+h*.5,y+h,o);if(every)for(let q=a+every/2;q<b;q+=every)block(f,q-.1,q+.1,y-.34,y,o*.75,-.05,.06)})
  /** The rolled end of a scroll, a round stone on the wall. */
  const curl=(f,c,y,r=.3,o=.16)=>loose(CARVED,PLAIN,()=>{const n=9,q=(i,s,d)=>spot(f,c+Math.cos(i/n*6.2832)*r*s,d,y+Math.sin(i/n*6.2832)*r*s);for(let i=0;i<n;i++){k.quad(q(i,1,-.3),q(i+1,1,-.3),q(i+1,1,o),q(i,1,o));k.quad(q(i,1,o),q(i+1,1,o),q(i+1,.55,o),q(i,.55,o));k.tri(q(i,.55,o),q(i+1,.55,o),spot(f,c,o+.1,y),[[0,0],[.1,0],[.05,.1]])}})
  const ball=(f,c,y,r,o=-.25)=>{const [x,z]=f.at(c,o);for(let i=0;i<4;i++){const t=j=>j*Math.PI/4;k.cone(x,z,r*Math.sin(t(i))+.001,r*Math.sin(t(i+1))+.001,y+r-r*Math.cos(t(i)),y+r-r*Math.cos(t(i+1)),8)}}
  /** A gable wall with a curved outline. side: [[half its width, height]...] from the foot up; marks: heights of its cornices; curls: [[half, height, radius]]; balls: [[half, height]]. */
  const gable=(f,c,side,{ops=[],marks=[],curls=[],balls=[],ink=SAND,kind=ASHLAR,thick=.5}={})=>{
    const last=side.at(-1),ring=[...side.map(([w,y])=>[c+w,y]),...[...side].reverse().filter(q=>q[0]>.01).map(([w,y])=>[c-w,y])],b=F(f.at(f.long,-thick),f.at(0,-thick)),half=y=>{for(let i=side.length-1;i>0;i--){const [p,q]=[side[i-1],side[i]];if(y>=p[1]-.001&&y<=q[1]+.001)return q[1]-p[1]<.01?Math.max(p[0],q[0]):p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1])}return last[0]}
    u({ink,kind},()=>{front(k,f,ring,ops);front(k,b,ring.map(([q,y])=>[f.long-q,y]).reverse(),[])})
    loose(CARVED,PLAIN,()=>{for(const s of [-1,1])for(let i=1;i<side.length;i++){const [p,q]=[side[i-1],side[i]];if(Math.hypot(q[0]-p[0],q[1]-p[1])>.05)k.beam(spot(f,c+s*p[0],-thick/2,p[1]),spot(f,c+s*q[0],-thick/2,q[1]),thick+.16,.16)}
      for(const y of marks){const w=half(y);block(f,c-w-.1,c+w+.1,y,y+.13,.12,-thick-.12);block(f,c-w-.2,c+w+.2,y+.13,y+.28,.24,-thick-.24)}
      for(const [w,y,r=.14] of balls)for(const s of w?[-1,1]:[1])ball(f,c+s*w,y,r)})
    for(const [w,y,r] of curls)for(const s of [-1,1])curl(f,c+s*w,y,r)
    return half}
  /** A shield between leaves. */
  const arms=(f,c,y,r,o=0,ink=CARVED)=>loose(ink,PLAIN,()=>{const q=[[0,-1],[.62,-.5],[.7,.55],[0,.75],[-.7,.55],[-.62,-.5]].map(([a,b])=>[c+a*r,y+b*r]);k.polygon(q.map(([a,b])=>spot(f,a,.13+o,b)));q.forEach((a,i)=>{const b=q[(i+1)%6];k.quad(spot(f,a[0],o,a[1]),spot(f,b[0],o,b[1]),spot(f,b[0],.13+o,b[1]),spot(f,a[0],.13+o,a[1]))});for(let i=0;i<8;i++){const t=i*.785+.4;k.beam(spot(f,c+Math.cos(t)*r*.75,.05+o,y+Math.sin(t)*r*.8),spot(f,c+Math.cos(t+.5)*r*1.08,.08+o,y+Math.sin(t+.5)*r*1.05),.09,.1)}})
  /** A half column from y0 to y1 on its stand. */
  const shaft=(f,c,y0,y1,{r=.13,o=.16,stand=.6}={})=>loose(CARVED,PLAIN,()=>{const [x,z]=f.at(c,o);block(f,c-r*1.5,c+r*1.5,y0,y0+stand,o+r*1.4);k.cone(x,z,r*1.25,r,y0+stand,y0+stand+.15,8);k.cone(x,z,r,r*.8,y0+stand+.15,y1-.2,8);k.cone(x,z,r*.8,r*1.5,y1-.2,y1,8)})
  /** A door between half columns with a pediment. kind: rect or round. */
  const portal=(f,c,y,w,h,{kind='rect',ink='#6b4a33',arms:shield=false,columns=true}={})=>{
    const e=w/2+.12,t=y+h
    loose(ink,WOOD,()=>k.polygon(outline(kind,w,h).map(([a,b])=>spot(f,c+a,-.32,y+b))));loose('#3a2c22',PLAIN,()=>block(f,c-.03,c+.03,y,t-(kind==='round'?.1:0),-.27,-.32))
    if(kind==='round')loose(CARVED,PLAIN,()=>arch(f,c,y,t-w/2,w/2,.32,.14,12));else loose(CARVED,PLAIN,()=>{for(const s of [-1,1])block(f,c+s*(e+.02)-.14,c+s*(e+.02)+.14,y,t,.12);block(f,c-e-.16,c+e+.16,t,t+.2,.14)})
    if(columns){for(const s of [-1,1])shaft(f,c+s*(e+.42),y,t+.12);loose(CARVED,PLAIN,()=>{const r=e+.6,g=t+.5,H=.8;block(f,c-r,c+r,t+.12,g,.3);block(f,c-r-.12,c+r+.12,g,g+.12,.4);k.polygon([spot(f,c-r,.14,g+.1),spot(f,c+r,.14,g+.1),spot(f,c,.14,g+H)]);for(const s of [-1,1])k.beam(spot(f,c+s*(r+.1),.18,g+.14),spot(f,c,.18,g+H+.08),.4,.15);ball(f,c,g+H+.12,.12,.1)})}
    if(shield)arms(f,c,t+.95,.36,.14)
    return [[f.at(c),y,kind,w,h,.34,'none']]}
  /** Iron with a flag on a point. */
  const vane=(x,y,z,h=1.4)=>loose('#4f6b60',IRON,()=>{k.cone(x,z,.05,.03,y,y+h,5);k.cone(x,z,.02,.13,y+h*.35,y+h*.45,7);k.cone(x,z,.13,.02,y+h*.45,y+h*.55,7);k.quad([x,y+h*.75,z],[x-.45,y+h*.75,z],[x-.45,y+h*.95,z],[x,y+h*.95,z]);k.quad([x-.45,y+h*.75,z],[x,y+h*.75,z],[x,y+h*.95,z],[x-.45,y+h*.95,z])})
  return {u,wall,win,carve,courses,cornice,curl,ball,gable,arms,shaft,portal,vane}
}
