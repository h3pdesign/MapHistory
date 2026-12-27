import {area,box,many,part,ring,line,span} from '../../resolution/pen.js'
import {BOOT,DIM,GLASS,GUN,PALE,bar} from './parts.js'

/** What the large German ships of the 1930s had in common above the deck, in metres as their yard plans show it. p: the pen of profile.js. */
export function german(p){
  const house=p.kit.paint.house,thin={w:.4}
  const barrel=(m,z,...steps)=>steps.slice(1).map(([to,t],i)=>bar(...m([steps[i][0],z,to,z]),t,GUN,{w:.35}))
  // The outlines given in pixels were read on a plan with 14.62 of them in a metre.
  const u=(p.q(1,0)[0]-p.q(0,0)[0])**-1/14.62
  /** A turret with its barbette down to the row deck. roof: [height, height of the edge]; the lengths come from l: [rear, slope aft, slope ahead, edge ahead, foot ahead]. */
  const turret=(x,y,s,deck,{l:[r,a,b,c,d],h:[top,edge],r:wide,tube,z=.9,name='turret'},hood)=>{
    const m=p.from(x,y,s),k=p.q(0,0)[0],w=(p.q(1,0)[0]-k)
    return [p.wall('barbette',[x-wide/w,y,x+wide/w,deck],{w:.7,round:1}),part('gun',barrel(m,z,...tube)),part(name,area(m([a+.1,-1.25,d-.2,-1.25,d,0,a-.2,0]),DIM,thin),area(m([r,0,r,edge+.7,a,top,b,top,c,edge,d,0]),house,{w:.8}),
      many([m([r+1,0,r+1,edge]),m([r+1,edge,c,edge]),m([r+1,edge,r+.5,edge+.8]),m([(a+b)/2-.6,edge,(a+b)/2-.6,top]),m([b,0,b,edge])],{w:.35,c:DIM}),area(m([a,edge+.35,a,top-.35,a+2.1,top-.3,a+2.1,edge+.35]),PALE,thin),hood===false?'':area(m([r,edge-.5,r-.5,edge-.5,r-.45,edge+.1,r,edge+.45]),DIM,thin))]
  }
  const twin15=(x,y,s,deck)=>{const m=p.from(x,y,s),k=p.q(1,0)[0]-p.q(0,0)[0];return [p.wall('barbette',[x-2.6/k,y,x+2.6/k,deck],{round:1}),part('second',barrel(m,1.35,[2,0],[4.2,.4],[6.9,.25]),area(m([-4.2,0,-4.2,1.8,-3.7,1.95,-.95,2.55,2,1.95,2.2,1.65,2.55,0]),house,{w:.7}),many([m([2.2,1.65,-3.7,1.65,-3.7,0]),m([-.95,2.55,-1.1,1.65,-1.1,0])],{w:.35,c:DIM}),area(m([-1.9,2.35,-1.9,2.7,-1.6,3,-1.2,2.8,-1.2,2.5]),DIM,thin),box(...m([-4.3,.4])[0],...m([-4.05,1.5])[0],PALE,thin))]}
  const single15=(x,y,s)=>{const m=p.from(x,y,s);return part('second',barrel(m,1.25,[1.2,0],[3.6,.36],[6.6,.22]),area(m([-1.9,0,-1.9,1.6,-2.2,1.9,-1.5,2.25,.9,2.2,1.4,1.55,1.75,0]),house,{w:.6}),many([m([-1.05,0,-1.05,1.9]),m([-2.2,1.9,1.2,1.85])],{w:.3,c:DIM}))}
  const flak=(x,y,s,id='flak')=>{const m=p.from(x,y,s);return part(id,area(m([-.9,0,.9,0,.6,.5,-.6,.5]),DIM,thin),barrel(m,2,[.2,0],[2.3,.3],[5,.17]),area(m([-1.8,1.75,-1.4,2.25,.1,2.3,.3,1.8]),PALE,thin),area(m([-1.55,1.9,.3,1.85,1.85,1.55,2.4,.1,.85,.1,.85,.35,-1.3,.35]),house,{w:.6}),line(m([.3,1.85,.85,.35]),{w:.3,c:DIM}))}
  const gun37=(x,y,s,id='light')=>{const m=p.from(x,y,s);return part(id,area(m([-.4,0,.4,0,.15,1.3,-.15,1.3]),DIM,thin),area(m([-.75,1.3,.15,1.3,.15,1.75,-.75,1.7]),PALE,thin),bar(...m([.1,1.45,2.1,1.5]),.11,GUN,{w:.3}),bar(...m([.1,1.62,2.1,1.67]),.11,GUN,{w:.3}))}
  /** An anti-aircraft director under its ball: middle of the ball, foot of the column. */
  const ball=(x,y,r,foot,id='directors')=>{const [a,z]=p.q(x,y),b=p.q(x,foot)[1],low=z-r*.3,w=r*.68,arc=Array.from({length:25},(_,i)=>{const t=-.3+(Math.PI+.6)*i/24;return [a+r*Math.cos(t),z+r*Math.sin(t)]}),eye=Array.from({length:9},(_,i)=>{const t=Math.PI*(.18+.64*i/8);return [a+r*.86*Math.cos(t),z+r*.86*Math.sin(t)]})
    return [part(id,box(a-w,b,a+w,low-r*.35,house,{w:.6}),area([[a-w,low-r*.35],[a+w,low-r*.35],[a+r*.95,low],[a-r*.95,low]],DIM,{w:.5}),area(arc,PALE,{w:.65}),area(eye,DIM,thin),ring(a,z+r*.62,r*.17,{f:GLASS,w:.5}),many([[[a-w*.6,b],[a-w*.6,low-r*.35]],[[a+w*.55,b],[a+w*.55,low-r*.35]]],{w:.25,c:DIM}))]}
  /** A range-finder drum seen from its end: corners, and the box with the lens. */
  const finder=(x,y,x2,y2,neck)=>{const [a,z2]=p.q(x,y),[b,z]=p.q(x2,y2),m=(a+b)/2,h=z2-z;return part('finder',neck?box(a+.2,p.q(x,neck)[1],b-.2,z,DIM,thin):'',box(a,z,b,z2,PALE,{w:.65}),box(m-.5,z+h*.3,m+.5,z2-.08,house,{w:.45}),ring(m,z+h*.66,.3,{f:GLASS,w:.5}),line([[a,z2],[b,z2]],{w:.9,c:DIM}))}
  /** A searchlight on its fork; a boat with keel and rubbing strake; the davits that carry it. */
  const lamp=(x,y,r=.85)=>{const [a,z]=p.q(x,y);return part('searchlights',box(a-r*.8,z-r*1.35,a+r*.8,z-r*.7,DIM,thin),ring(a,z,r,{f:PALE,w:.6}),ring(a,z,r*.74,{f:'#f8f4dc',w:.35}))}
  const launch=(x,x2,y,foot,s=1)=>{const [a,z2]=p.q(s>0?x:x2,y),[b,z]=p.q(s>0?x2:x,foot),at=(u,v)=>[a+(b-a)*u,z+(z2-z)*v];return part('boats',area([at(0,.95),at(.25,.72),at(.6,.68),at(.88,.84),at(1,1),at(.985,.35),at(.93,0),at(.06,0),at(.015,.3)],'#e6cfa3',{w:.55}),many([[at(.01,.8),at(.25,.57),at(.6,.53),at(.88,.69),at(.995,.85)],[at(.03,.15),at(.97,.15)]],{w:.3}))}
  const davit=(x,foot,y,s,reach)=>p.rod('boats',[x,foot,x,y+(foot-y)*.25,x+s*reach*.35,y+(foot-y)*.12,x+s*reach,y],.32)
  const capstan=(x,y)=>{const m=p.from(x,y);return part('capstan',area(m([-1.3,0,1.3,0,1.1,.3,.8,.5,1,1,1.1,1.15,-1.1,1.15,-1,1,-.8,.5,-1.1,.3]),DIM,thin))}
  const bollards=(...xs)=>part('rails',xs.map(([x,y])=>{const m=p.from(x,y);return [area(m([-.75,0,.75,0,.75,.15,-.75,.15]),BOOT,{w:.3}),...[-.5,.15].map(d=>area(m([d,.1,d+.35,.1,d+.35,.75,d,.75]),DIM,{w:.3}))]}))
  /** A 38 cm turret over its barbette, which goes down to the row deck. */
  const turret38=(x,y,s,deck,hood=true)=>{const m=p.from(x,y,s),tube=(a,b,t)=>bar(...m([a,1.45,b,1.45]),t,GUN,{w:.4});return [p.wall('barbette',[x-76*u,y,x+76*u,deck],{w:.7,round:1}),
    part('gun',tube(4.6,5.7,1.08),tube(5.7,8,.98),tube(8,11.7,.76),tube(11.7,17.9,.54)),
    part('turret',area(m([-8.8,.15,-8.8,2.4,-6.85,3.42,2.55,3.45,4.8,2.42,5.3,0,-5.2,0]),house,{w:.8}),area(m([4.8,2.42,5.3,0,4.45,0,4.05,2.5]),PALE,thin),many([m([-8.8,.15,-8.8,2.4,-7.75,2.9,-6.7,1.85,-6.7,.05]),m([-6.7,1.85,1.55,1.85]),m([2.55,3.45,1.55,1.85,1.55,0]),m([1.55,1.85,4.1,1.8])],{w:.35,c:DIM}),ring(...m([.2,2.6])[0],.36,{f:PALE,w:.35}),ring(...m([.2,2.6])[0],.16,{f:GLASS,w:.3})),
    hood?part('finder',area(m([-3.6,3.3,-3.6,2,-5.1,2,-5.7,2.25,-5.9,2.65,-5.7,3.05,-5.1,3.3]),PALE,{w:.5}),ring(...m([-4.9,2.65])[0],.3,{f:GLASS,w:.35})):'']}
  const single=(x,y,s)=>{const m=p.from(x,y,s);return part('light',area(m([-.45,0,.45,0,.15,1.15,-.15,1.15]),DIM,{w:.35}),bar(...m([-.9,1.4,.5,1.4]),.2,GUN,{w:.3}),bar(...m([.5,1.42,1.9,1.42]),.09,GUN,{w:.25}))}
  /** A drum with range-finder arms seen from their end, and the mattress aerial before it. */
  const drum=(x,x2,y,y2,s,dome)=>{const m=(x+x2)/2,a=(s>0?x2:x),r=l=>l.map((v,i)=>i%2?y+v*u:a+s*v*u);return [p.wall('finder',[x,y,x2,y2],{f:PALE,w:.65}),dome?p.shape('finder',[x,y,x+8*u,y-3*u,m,y-5*u,x2-8*u,y-3*u,x2,y]):'',p.shape('finder',[m-7*u,y+3*u,m+7*u,y+20*u],house),p.ball('finder',m,y+10*u,.32,{f:GLASS,w:.4}),
    p.lines('radar',[...span(0,7,1).map(i=>r([2,-16+i*5,10,-16+i*5])),r([2,4,8,4])],{w:.45}),p.rod('radar',r([6,-19,6,21]),.18)]}
  /** A searchlight on its fork, seen from the side. */
  const beam=(x,y,s)=>part('searchlights',area(p.from(x,y,s)([-1,-.8,.35,-.8,.35,.85,-1,.85]),PALE,{w:.5}),area(p.from(x,y,s)([-1,-.7,-1.35,-.3,-1.35,.35,-1,.75]),PALE,thin),area(p.from(x,y,s)([.35,-.95,.6,-.95,.6,1,.35,1]),DIM,thin),area(p.from(x,y,s)([-1.5,.3,-.2,.12,-.2,-.05,-1.15,-.35,-.6,-1.9,.1,-2.7,-1.5,-2.7,-1.15,-1.9]),DIM,thin))
  /** A seaplane on the catapult athwart the ship, seen from ahead. */
  const planeAhead=(x,y)=>{const grey='#80908a',r=l=>l.map((v,i)=>i%2?y+v*u:x+v*u),wing=s=>r([s*8,-35,s*89,-44,s*90,-42,s*88,-39,s*8,-29]);return [[1,-1].map(s=>[p.rod('plane',r([s*4,-30,s*20,-15]),.14),p.rod('plane',r([s*36,-34,s*21,-15]),.14),p.shape('plane',wing(s),grey),p.shape('plane',r([s*14,-13,s*16,-18,s*22,-19,s*27,-15,s*27,-9,s*21,-2,s*15,-8])),p.shape('plane',r([s*5,-46,s*34,-46,s*34,-44,s*5,-44]),grey)]),p.shape('plane',r([-3,-45,0,-57,3,-45]),grey),p.ball('plane',x,y-37*u,.72,{f:grey}),p.ball('plane',x,y-37*u,.42,{f:DIM}),p.rod('plane',r([0,-56,0,-18]),.13),p.shape('plane',r([-6,-45,-3,-50,3,-50,6,-45]),GLASS)]}
  return {turret,turret38,single,drum,beam,planeAhead,twin15,single15,flak,gun37,ball,finder,lamp,launch,davit,capstan,bollards}
}
