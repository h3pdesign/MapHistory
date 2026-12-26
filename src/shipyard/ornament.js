import {INK,clip,n,at,line,area,areas,many,box,ring,span,between,dots,square} from '../resolution/pen.js'
import {round,lineAt} from '../resolution/plan.js'

/** Windows, balusters, rails, carving and flags. A quad is given as after top, fore top, fore foot, after foot. */
const GOLD='#c9a24a',DEEP='#8c6b3f'
const mix=(q,u,v)=>between(between(q[0],q[1],u),between(q[3],q[2],u),v)
export const patch=(q,u0,v0,u1,v1)=>[mix(q,u0,v0),mix(q,u1,v0),mix(q,u1,v1),mix(q,u0,v1)]
/** A row of sash windows in a quad with pilasters between them. */
export function windows(q,count,{f='#d9b878',glass='#cfe0e4',cols=3,rows=4,pilaster='#c9a24a',edge=.1}={}){
  const out=[area(q,f,{w:.9})]
  for(let i=0;i<count;i++){
    const a=(i+edge)/count,b=(i+1-edge)/count,w=patch(q,a,.12,b,.9)
    out.push(area(w,glass,{w:.9}),many([...span(1,cols-1,1).map(k=>[mix(w,k/cols,0),mix(w,k/cols,1)]),...span(1,rows-1,1).map(k=>[mix(w,0,k/rows),mix(w,1,k/rows)])],{w:.55,c:'#7a5a35'}))
  }
  for(let i=0;i<=count;i++)out.push(area(patch(q,Math.max(0,i/count-edge*.45/count),0,Math.min(1,i/count+edge*.45/count),1),pilaster,{w:.45}))
  return out
}
export const balusters=(q,count,f='#e6cfa3',back='#7d5c33')=>[area(q,back,{w:.8}),many(span(.5,count-.5,1).map(i=>[mix(q,i/count,.08),mix(q,i/count,.92)]),{w:2.6,c:INK}),many(span(.5,count-.5,1).map(i=>[mix(q,i/count,.08),mix(q,i/count,.92)]),{w:1.7,c:f}),line([q[0],q[1]],{w:2.2,c:DEEP}),line([q[3],q[2]],{w:2.2,c:DEEP})]
/** Rail with a dark edge. */
export const rail=(points,w=4,c=GOLD)=>{const p=round(points,6);return [line(p,{w:w+1.6,c:INK}),line(p,{w,c}),line(p.map(([x,z])=>[x,z+w*.02]),{w:.4,c:'#fff3cf'})]}
export const volute=([x,z],r,turns=2.2,s=1,c=INK)=>line(span(0,Math.round(turns*14),1).map(i=>{const a=i*Math.PI/7,k=r*(1-i/(turns*14)*.86);return [x+s*k*Math.cos(a),z+k*Math.sin(a)]}),{w:.8,c})
/** Carved leaves along a line. */
export const foliage=(points,size=.8,c=GOLD)=>{
  const p=round(points,8),l=[0]
  for(let i=1;i<p.length;i++)l.push(l[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))
  const leaves=span(0,l.at(-1)-size*.6,size*.85).map((v,k)=>{
    const i=Math.max(1,l.findIndex(q=>q>v)),t=(v-l[i-1])/(l[i]-l[i-1]||1),[x,z]=between(p[i-1],p[i],t),a=Math.atan2(p[i][1]-p[i-1][1],p[i][0]-p[i-1][0]),s=k%2?1:-1,q=(f,o)=>[x+(f*Math.cos(a)-o*s*Math.sin(a))*size,z+(f*Math.sin(a)+o*s*Math.cos(a))*size]
    return round([q(0,0),q(.18,.42),q(.62,.62),q(1.05,.42),q(.78,.3),q(.6,.1),q(0,0)],3)
  })
  return [line(p,{w:1.1,c:DEEP}),areas(leaves,c,{w:.45})]
}
/** British flags. joined adds the red saltire of 1801. */
export function british([x,z],l,{red=false,joined=false,white=true,lean=.16,staff=true}={}){
  const h=l*.56,o=[x-1,z],u=[-l*.985,-l*lean],v=[l*.02,-h],p=(a,b)=>[o[0]+u[0]*a+v[0]*b,o[1]+u[1]*a+v[1]*b],f=red?'#b5232b':'#fbf8f0',k=l/20
  const jack=(a0,b0,a1,b1)=>{const q=(a,b)=>p(a0+(a1-a0)*a,b0+(b1-b0)*b);return [area([q(0,0),q(1,0),q(1,1),q(0,1)],'#2a4a86',{w:.4}),many([[q(0,0),q(1,1)],[q(1,0),q(0,1)]],{w:9*k,c:'#fbf8f0'}),joined?many([[q(0,0),q(1,1)],[q(1,0),q(0,1)]],{w:3*k,c:'#b5232b'}):'',many([[q(.5,0),q(.5,1)],[q(0,.5),q(1,.5)]],{w:17*k,c:'#fbf8f0'}),many([[q(.5,0),q(.5,1)],[q(0,.5),q(1,.5)]],{w:10*k,c:'#b5232b'})]}
  return [area([p(0,0),p(1,0),p(1,1),p(0,1)],f,{w:.9}),white&&!red?many([[p(.5,0),p(.5,1)],[p(0,.5),p(1,.5)]],{w:l*1.1,c:'#b5232b'}):'',jack(0,0,.46,.46),many([.25,.5,.75].map(a=>[p(a,0),p(a+.02,1)]),{w:.4,c:'#8a7a6a'}),staff?line([[x-.6,z+1.4],[x+.8,z-h-9]],{w:4,c:DEEP}):'']
}
/** Dannebrog with the split fly of the navy. */
export function dannebrog([x,z],l,{split=true,lean=.16}={}){
  const h=l*.5,p=(a,b)=>[x-1-l*a+l*.02*b,z-l*lean*a-h*b]
  const shape=split?[p(0,0),p(1,0),p(.72,.5),p(1,1),p(0,1)]:[p(0,0),p(1,0),p(1,1),p(0,1)]
  return [area(shape,'#c1272d',{w:.9}),many([[p(.29,0),p(.29,1)],[p(0,.5),p(split?.72:1,.5)]],{w:h*1.45,c:'#fbf8f0'}),many([.5,.75].map(a=>[p(a,0),p(a+.02,1)]),{w:.4,c:'#8a2a2a'}),line([[x-.6,z+1.4],[x+.8,z-h-9]],{w:4,c:DEEP})]
}
/** A tier of a quarter gallery between two heights, following the slope of the stern. */
export const tier=(aft,fore,z0,z1)=>[[aft(z1),z1],[fore(z1),z1],[fore(z0),z0],[aft(z0),z0]]
/** Human figure for a figurehead, looking forward: head, chest, drapery. Scale 1 is about six feet high. */
export function figure([x,z],k=1,{robe='#a8452f',skin='#e3b98a',helmet=false,arm=true,crown=false}={}){
  const p=(a,b)=>[x+a*k,z+b*k]
  return [area(round([p(-1.6,-4.6),p(-1.5,-2),p(-1.1,.2),p(-.7,1.5),p(.2,1.9),p(.9,1.4),p(1.2,.4),p(1,-1),p(.9,-2.4),p(.1,-4),p(-1.2,-5.2),p(-1.6,-4.6)],4),robe,{w:1}),many([round([p(-1.2,.2),p(-.6,-1.8),p(-.9,-4.4)],4),round([p(-.2,1.2),p(.2,-1),p(-.3,-3.6)],4),round([p(.7,.8),p(.7,-.8),p(.3,-2.6)],4)],{w:.6,c:'#5a2a1e'}),area(round([p(-.5,1.5),p(.5,1.7),p(.9,1.2),p(.2,.6),p(-.5,1.5)],4),skin,{w:.7}),
    `<ellipse cx="${n((x+.25*k)*10)}" cy="${n(-(z+2.7*k)*10)}" rx="${n(6.4*k)}" ry="${n(8*k)}" fill="${skin}" stroke="${INK}" stroke-width=".8"/>`,line([p(.8,2.9),p(1.02,2.55),p(.8,2.45)],{w:.8}),dots([p(.6,2.95)],{w:1.8,c:INK}),
    helmet?[area(round([p(-.55,2.6),p(-.45,3.5),p(.3,3.8),p(.9,3.3),p(.95,3),p(.1,3.05),p(-.55,2.6)],4),GOLD,{w:.8}),area(round([p(-1.1,2.8),p(-.9,4),p(.1,4.6),p(.6,4.2),p(0,3.9),p(-.5,3.3),p(-1.1,2.8)],4),'#a8452f',{w:.6})]:area(round([p(-.5,2.1),p(-.6,3.1),p(0,3.6),p(.7,3.35),p(.3,3.05),p(-.1,2.6),p(-.5,2.1)],4),'#6b4a2b',{w:.7}),crown?area([p(-.3,3.5),p(-.45,4.2),p(0,3.9),p(.25,4.4),p(.5,3.9),p(.95,4.15),p(.75,3.4)],GOLD,{w:.7}):'',
    arm?[line(round([p(-.2,1.2),p(.7,.1),p(1.6,.5)],5),{w:5*k,c:INK}),line(round([p(-.2,1.2),p(.7,.1),p(1.6,.5)],5),{w:3.6*k,c:skin})]:'']
}
/** The timber before the stem with its seams and bolts, cheeks, and the rails that sweep up to the figure. */
export function headFrame(cutwater,stem,{rails=[],cheeks=[],timbers=[],grating,from=0,bolts=4,f='#c9a468'}){
  const s=stem.filter(p=>p[1]<=cutwater[0][1]),up=[...s].reverse(),face=round(cutwater,5)
  const inside=t=>face.map((p,i)=>{const e=up[Math.min(up.length-1,Math.round((face.length-1-i)/(face.length-1)*(up.length-1)))];return between(e,p,t)}).filter(p=>p[1]>from)
  return [area([...face,...up],f),clip('knee'+Math.round(cutwater[0][0]*10),[...face,...up],[many([inside(.36),inside(.7)],{w:.7})]),dots(span(3,face.length-4,Math.max(2,Math.floor(face.length/18))).flatMap(i=>[.16,.5,.86].map(t=>{const e=up[Math.min(up.length-1,Math.round((face.length-1-i)/(face.length-1)*(up.length-1)))];return between(e,face[i],t)})),{w:1.8,c:'#3a2f26'}),
    cheeks.map(l=>rail(l,4)),timbers.map(l=>line(l,{w:3.4,c:DEEP})),grating?many(span(grating[0],grating[1],.75).map(x=>[[x,lineAt(grating[2],x)],[x,lineAt(grating[3],x)]]),{w:.5,c:DEEP}):'',rails.map(l=>rail(l,3.4))]
}
/** Royal arms as borne from 1801 to 1816 on an oval shield under a crown. */
export const crowned=([x,z],k)=>{
  const p=(a,b)=>[x+a*k,z+b*k],shape=round([p(-1.5,-1.1),p(-1.4,.9),p(0,1.4),p(1.4,.9),p(1.5,-1.1),p(0,-2.3),p(-1.5,-1.1)],5),lions=(a,b)=>many([0,.36,.72].map(o=>[p(a,b-o),p(a+.3,b-o+.1),p(a+.62,b-o),p(a+.86,b-o+.12)]),{w:1.5*k,c:GOLD})
  return [area(shape.map(([a,b])=>[x+(a-x)*1.13,z+(b-z)*1.13]),GOLD,{w:.9}),clip('arms'+Math.round(x*10)+Math.round(k*100),shape,[area([p(-2,2),p(0,2),p(0,-.4),p(-2,-.4)],'#b5232b'),area([p(0,2),p(2,2),p(2,-.4),p(0,-.4)],'#dcb64c'),area([p(-2,-.4),p(0,-.4),p(0,-3),p(-2,-3)],'#2a4a86'),area([p(0,-.4),p(2,-.4),p(2,-3),p(0,-3)],'#b5232b'),lions(-1.15,.72),lions(.2,-.75),
    line(round([p(.35,.2),p(.5,.75),p(.85,.9),p(1.05,.4),p(.7,.1),p(.95,-.1)],4),{w:1.7*k,c:'#a8242b'}),many([[p(-.95,-.75),p(-.95,-1.55)],[p(-.75,-.75),p(-.72,-1.6)],[p(-.55,-.8),p(-.5,-1.65)]],{w:.8*k,c:GOLD}),line(round([p(-1.1,-.7),p(-.35,-.8),p(-.45,-1.75)],4),{w:1.3*k,c:GOLD}),area([p(-.38,.1),p(.38,.1),p(.38,-.6),p(0,-.95),p(-.38,-.6)],'#c9d3da',{w:.6})]),line(shape,{w:.8,close:true}),
    area([p(-1,1.65),p(-1.35,2.7),p(-.65,2.3),p(0,3.05),p(.65,2.3),p(1.35,2.7),p(1,1.65)],GOLD,{w:.8}),many([[p(-1,1.9),p(1,1.9)]],{w:1.6*k,c:'#b5232b'}),dots([p(-1.35,2.75),p(0,3.12),p(1.35,2.75)],{w:3*k,c:GOLD})]
}
export {box,ring,square,GOLD,DEEP}
