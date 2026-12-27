import {IRON,LEAVES,outline,PLAIN,rect,SLATE} from './kit.js'
import {roofer,turned} from './roofs.js'

// What the plastered palaces of the 18th century on the lower Rhine share: windows under a shallow arch with a moulded frame and a railing of
// wrought iron, flat strips and belts, mansard roofs over any outline, dormers, clipped trees and stairs with iron scrolls.
// trim: strips, belts and frames; pale: figures and window bars; slate: roofs; iron: railings.
export function palace(k,m,{trim='#d5dbe4',pale='#efece2',slate='#565a60',iron='#33383a'}={}){
  const {loose,block}=m,P=(f,u,y,o=0)=>{const [x,z]=f.at(u,o);return [x,y,z]},{up}=roofer(k,m,{ink:slate}),leaning=draw=>k.using({ink:slate,kind:SLATE},draw)
  /** A flat frame around an opening: e wide, o metres before the wall. */
  const rim=(f,u,y,w,h,{kind='segment',e=.2,o=.09,ink=trim}={})=>loose(ink,PLAIN,()=>{
    const r=outline(kind,w,h),big=outline(kind,w+e*2,h+e),q=([a,b],d)=>P(f,u+a,y+b,d)
    for(let i=kind==='ring'?0:1;i<r.length;i++){const j=(i+1)%r.length;k.quad(q(big[i],o),q(big[j],o),q(r[j],o),q(r[i],o));k.quad(q(big[j],o),q(big[i],o),q(big[i],-.02),q(big[j],-.02));k.quad(q(r[i],o),q(r[j],o),q(r[j],-.02),q(r[i],-.02))}
  })
  /** A panel of scrolls between two places of a face, level or climbing: [u, y] of its feet, h high. */
  const scrolls=(f,[u0,y0],[u1,y1],{h=.95,out=.12,every=.9,ink=iron}={})=>loose(ink,IRON,()=>{
    const y=u=>y0+(y1-y0)*(u-u0)/(u1-u0),q=(u,b)=>P(f,u,y(u)+b,out),n=Math.max(1,Math.round(Math.abs(u1-u0)/every)),e=(u1-u0)/n
    for(const b of [.06,h])k.beam(q(u0,b),q(u1,b),.06,.05)
    for(let i=0;i<=n;i++)k.beam(q(u0+i*e,0),q(u0+i*e,h),.045,.045)
    // Two spirals in each field, one standing and one hanging.
    for(let i=0;i<n;i++)for(const [c,b,s] of [[.3,.32,1],[.7,.66,-1]]){let last;for(let j=0;j<=7;j++){const a=j*.95,r=(1-j*.1)*.3,p=q(u0+(i+c+Math.cos(a)*r*s*.85)*e,(b+Math.sin(a)*r*s)*h);if(last)k.beam(last,p,.035,.035);last=p}}
  })
  /** A small railing of iron before a window. */
  const rail=(f,u,y,w,h=.8)=>loose(iron,IRON,()=>{const q=(a,b)=>P(f,u+a,y+b,.1),e=w/2,n=Math.max(3,Math.round(w/.24));for(const b of [.05,h*.78,h])k.beam(q(-e,b),q(e,b),.05,.045);for(let i=0;i<=n;i++){const a=-e+w*i/n;k.quad(q(a-.022,.05),q(a+.022,.05),q(a+.022,h),q(a-.022,h));if(i<n)k.beam(q(a+w/n*.2,h*.2),q(a+w/n*.8,h*.62),.03,.03)}})
  /**
   * An opening for solid() with its middle at u and its sill at y: frame, keystone, cross of white wood and small panes. bars: [across, up] of the panes;
   * cross: height of the bar across as a share; railing: its height; back as in kit.js; blind: only the frame.
   */
  function win(f,u,y,w,h,{kind='segment',e=.22,o=.09,key=true,bars=[4,6],cross=.62,railing=0,sill=.14,back='pane',deep=.26,ink=trim,wood=pale,frame=true}={}){
    if(frame)rim(f,u,y,w,h,{kind,e,o,ink})
    if(key)loose(ink,PLAIN,()=>block(f,u-.14,u+.14,y+h-.02,y+h+e+.2,o+.07))
    if(sill)loose(ink,PLAIN,()=>block(f,u-w/2-e-.06,u+w/2+e+.06,y-sill,y,o+.08))
    if(back==='pane'&&wood)loose(wood,PLAIN,()=>{
      const top=kind==='rect'?h:h-w*(kind==='round'?.3:.12),t=(a,b,c,d,z=.07)=>k.quad(P(f,u+a,y+c,z-deep),P(f,u+b,y+c,z-deep),P(f,u+b,y+d,z-deep),P(f,u+a,y+d,z-deep))
      t(-w/2,-w/2+.08,0,top);t(w/2-.08,w/2,0,top);t(-.07,.07,0,h-.02,.1);t(-w/2,w/2,0,.1);if(cross)t(-w/2,w/2,h*cross-.07,h*cross+.07,.1);t(-w/2,w/2,top-.07,top+.02)
      for(let i=1;i<bars[0];i++)if(i*2!==bars[0])t(-w/2+w*i/bars[0]-.02,-w/2+w*i/bars[0]+.02,.05,top)
      for(let i=1;i<bars[1];i++)t(-w/2,w/2,h*i/bars[1]-.02,h*i/bars[1]+.02)
    })
    if(railing)rail(f,u,y,w+.1,railing)
    return [f.at(u),y,kind,w,h,deep,back]
  }
  /** A flat strip up a wall that keeps its place where belts [y, h] cross it, with a small capital under each. */
  const strip=(f,u,y0,y1,belts=[],{w=.95,o=.13,ink=trim}={})=>loose(ink,PLAIN,()=>{block(f,u-w/2,u+w/2,y0,y1,o);block(f,u-w/2-.09,u+w/2+.09,y0,y0+.5,o+.07);for(const [y,h] of [...belts,[y1,0]]){block(f,u-w/2-.09,u+w/2+.09,y-.24,y,o+.08);if(h)block(f,u-w/2-.09,u+w/2+.09,y,y+h,o+.12)}})
  const belt=(ring,y,h=.34,o=.12,ink=trim)=>loose(ink,PLAIN,()=>{const l=k.lengthOf(ring);k.band(ring,0,l,-.05,o,y,y+h);k.band(ring,0,l,-.05,o+.08,y+h*.7,y+h)})
  const cornice=(ring,y,{o=.42,ink=trim}={})=>loose(ink,PLAIN,()=>{const l=k.lengthOf(ring);k.band(ring,0,l,-.05,o*.35,y-.75,y-.55);k.band(ring,0,l,-.05,o*.55,y-.4,y-.22);k.band(ring,0,l,-.05,o,y-.22,y+.02)})
  /** Slopes of a mansard over a ring by its outlines [ring, y] from below; false in skip leaves out the side that starts at that corner. */
  const mansard=(rings,{skip=()=>false}={})=>leaning(()=>{for(let i=1;i<rings.length;i++){const [a,y]=rings[i-1],[b,h]=rings[i];a.forEach((p,j)=>{if(skip(j))return;const q=(j+1)%a.length;k.quad([p[0],y,p[1]],[a[q][0],y,a[q][1]],[b[q][0],h,b[q][1]],[b[j][0],h,b[j][1]])})}})
  /** Level or leaning pieces of a roof, whichever way their corners run. */
  const slopes=list=>leaning(()=>list.forEach(p=>up(p)))
  const ridge=(...points)=>loose(slate,PLAIN,()=>{for(let i=1;i<points.length;i++)k.beam(points[i-1],points[i],.22,.14)})
  /** A dormer with a small pediment on a slope: its front stands back metres behind the face f, its sill at y; run and rise tell how the slope goes on behind it. */
  function dormer(f,u,y,back,{w=1,h=1.5,deep=2,wide=.72,high=1.05,ink=pale,bars=true,rise=.42}={}){
    const g=f.part(u-w/2,u+w/2,-back),q=(a,b,o)=>P(g,a,b,o),t=y+h
    k.using({ink:slate,kind:SLATE},()=>k.solid(turned([g.at(0),g.at(w),g.at(w,-deep),g.at(0,-deep)]),y-.5,t,{under:false}))
    leaning(()=>{up([q(-.16,t-.02,.2),q(w/2,t+rise,.2),q(w/2,t+rise,-deep-.6),q(-.16,t-.02,-deep-.3)]);up([q(w+.16,t-.02,.2),q(w/2,t+rise,.2),q(w/2,t+rise,-deep-.6),q(w+.16,t-.02,-deep-.3)])})
    loose(ink,PLAIN,()=>{k.polygon([q(-.1,t,.08),q(w+.1,t,.08),q(w/2,t+rise-.04,.08)]);block(g,-.02,w+.02,y-.16,y,.12);block(g,0,(w-wide)/2,y,t,.06);block(g,(w+wide)/2,w,y,t,.06);block(g,(w-wide)/2,(w+wide)/2,y+high,t,.06);block(g,-.14,w+.14,t-.06,t+.05,.16)})
    loose('#363e45',15,()=>k.quad(q((w-wide)/2,y,.02),q((w+wide)/2,y,.02),q((w+wide)/2,y+high,.02),q((w-wide)/2,y+high,.02)))
    if(bars)loose(ink,PLAIN,()=>{for(const [a,b,c,d] of [[w/2-.03,w/2+.03,y,y+high],[(w-wide)/2,(w+wide)/2,y+high*.62,y+high*.62+.05]])k.quad(q(a,c,.035),q(b,c,.035),q(b,d,.035),q(a,d,.035))})
  }
  /** A carved shield of stone under a crown, with a lion on each side; w its whole width. */
  function arms(f,u,y,w,{ink=pale,beasts=true,gold}={}){
    const s=w/4,q=(a,b,o=.3)=>P(f,u+a*s,y+b*s,o)
    loose(ink,PLAIN,()=>{
      const oval=(r,o,t)=>{const p=Array.from({length:12},(_,i)=>q(Math.cos(i*.5236)*.72*r,1.55+Math.sin(i*.5236)*r,o));k.polygon(p);p.forEach((a,i)=>k.beam(a,p[(i+1)%12],t*s,t*s))}
      block(f,u-s*.8,u+s*.8,y+.45*s,y+2.5*s,.28,-.35);oval(1.05,.32,.2);oval(.6,.42,.09)
      block(f,u-s*2,u+s*2,y,y+.32*s,.4,-.4);for(const a of [-1,1]){k.beam(q(a*.5,.3),q(a*1.6,.55),.5*s,.35*s);k.beam(q(a*1.6,.55),q(a*1.95,1),.3*s,.3*s);k.beam(q(a*.75,2.2),q(a*1.05,2.75),.3*s,.25*s)}
      const [x,b,z]=q(0,2.55,-.02);k.cone(x,z,.52*s,.66*s,b,b+.3*s,10);for(let i=0;i<7;i++){const a=i*.8976;k.cone(x+Math.sin(a)*.5*s,z+Math.cos(a)*.5*s,.17*s,.1*s,b+.28*s,b+.62*s,6)}k.cone(x,z,.5*s,.3*s,b+.3*s,b+.75*s,8);k.cone(x,z,.16*s,.12*s,b+.72*s,b+1.05*s,7)
      if(beasts)for(const a of [-1,1]){k.beam(q(a*1.75,.3),q(a*1.35,1.5),.55*s,.5*s);k.beam(q(a*1.4,1.35),q(a*1.12,2.2),.5*s,.5*s);const [c,d,e]=q(a*1.2,2.15);k.cone(c,e,.34*s,.4*s,d-.1*s,d+.25*s,8);k.cone(c,e,.4*s,.14*s,d+.25*s,d+.6*s,8);k.beam(q(a*1.25,1.9),q(a*.75,2.05,.42),.2*s,.2*s);k.beam(q(a*1.4,1.5),q(a*.85,1.35,.42),.2*s,.2*s);k.beam(q(a*1.75,.6),q(a*2.1,1.7),.12*s,.12*s)}
    })
    if(gold)loose(gold,PLAIN,()=>k.polygon(Array.from({length:10},(_,i)=>q(Math.cos(i*.6283)*.38,1.55+Math.sin(i*.6283)*.52,.46))))
  }
  /** A row of clipped trees whose crowns have grown together: between two places, foot y, crown from y0 to y1, w wide. */
  function clipped(a,b,y,y0,y1,w,{every=3.4,ink=['#4f7038','#5a7c40','#486733']}={}){
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/every)),d=[(b[0]-a[0])/L,(b[1]-a[1])/L],spot=(s,t)=>[a[0]+d[0]*s-d[1]*t,a[1]+d[1]*s+d[0]*t],at=typeof y==='function'?y:()=>y
    loose('#6b5a49',PLAIN,()=>{for(let i=0;i<n;i++){const [x,z]=spot((i+.5)*L/n,0),g=at(x,z);k.cone(x,z,.16,.11,g-.2,g+y0+.6,6)}})
    const r=(i,j,s=1)=>{const v=Math.sin(i*12.9+j*78.2+s*3.1)*4375.5;return v-Math.floor(v)},c=Math.max(2,Math.round(L/1.1)),e=L/c
    // Lumps of leaves in three greens, a little uneven at the edge.
    for(let i=0;i<c;i++)for(const t of w>2.2?[-w*.3,0,w*.3]:[-w*.22,w*.22]){const [x,z]=spot((i+.5+(r(i,t)-.5)*.3)*e,t),g=at(x,z),q=.78+r(i,t,2)*.22,l=y0+r(i,t,3)*.35,h=y1-r(i,t,4)*.35,R=Math.max(e*.85,w*.3)
      k.using({ink:ink[Math.floor(r(i,t,5)*3)],kind:LEAVES,loose:true},()=>{k.cone(x,z,R*.72*q,R*q,g+l,g+l+(h-l)*.3,7);k.cone(x,z,R*q,R*.95*q,g+l+(h-l)*.3,g+l+(h-l)*.75,7);k.cone(x,z,R*.95*q,R*.35*q,g+l+(h-l)*.75,g+h,7)})}
  }
  /** Steps between two places of a face, climbing from [u, y] to [u, y], from o0 to o1 before it. */
  const steps=(f,[u0,y0],[u1,y1],o0,o1,{ink='#77706a',under}={})=>{
    const n=Math.max(1,Math.round(Math.abs(y1-y0)/.17)),e=(u1-u0)/n,h=(y1-y0)/n
    if(under)k.using({ink:under[0],kind:under[1]},()=>{const a=[u0,y0-.03],b=[u1,y1-.03],low=under[2],s=u1>u0;for(const [o,flip] of [[o1,false],[o0,true]]){const p=[P(f,u0,low,o),P(f,u1,low,o),P(f,b[0],b[1],o),P(f,a[0],a[1],o)];s!==flip?k.quad(...p):k.quad(...p.reverse())}})
    loose(ink,PLAIN,()=>{for(let i=0;i<n;i++){const a=u0+i*e,b=a+e,y=y0+(i+1)*h-(h>0?0:h);k.solid(turned([f.at(a,o0),f.at(b,o0),f.at(b,o1),f.at(a,o1)]),Math.min(y0,y1)-.1<y-.5?y-.5:Math.min(y0,y1)-.1,y)}})
  }
  /** A plant in a tub, clipped to a ball. */
  const tub=(x,z,y,{r=.4,h=.6,ink='#5a7a3c',pot='#5c6468'}={})=>{loose(pot,PLAIN,()=>k.cone(x,z,r*.62,r*.85,y,y+h,9));loose(ink,LEAVES,()=>{k.cone(x,z,r*.5,r,y+h,y+h+r*.7,8);k.cone(x,z,r,r*.45,y+h+r*.7,y+h+r*1.7,8)})}
  const parasol=(x,z,y,r=1.5,ink='#f1ede2')=>{loose('#8a8378',PLAIN,()=>k.cone(x,z,.05,.05,y,y+2.5,5));loose(ink,PLAIN,()=>k.cone(x,z,r,.05,y+2.1,y+2.8,8))}
  /** A pole with a flag that hangs. */
  const flag=(x,z,y,h,ink)=>{loose('#d9d9d6',PLAIN,()=>k.cone(x,z,.07,.04,y,y+h,6));if(ink)loose(ink,9,()=>k.solid(turned(rect({x:x+.3,z,ux:1,uz:.12,turn:90},.5,.06)),y+h-2.6,y+h-.2))}
  return {P,up,rim,scrolls,rail,win,strip,belt,cornice,mansard,slopes,ridge,dormer,arms,clipped,steps,tub,parasol,flag}
}
