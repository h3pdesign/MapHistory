import {INK,PALE,ROPE,IRON,DARK,at,n,line,area,areas,square,many,box,ring,words,span,between,dots,bar,block,rope,noise} from './pen.js'
import {lines,lineAt,fx,fz,feet,section,halfAt,resample,round,beams} from './plan.js'

/**
 * Small work of the ship for the drawings in draw.js: fastenings, tackles, blocks, fittings and furniture. The plans give the places
 * of decks, masts, ports, hatches and rooms. What is added here follows the usual work of the 1770s and is marked so in texts.js.
 */
const FRAME=2.2,BRASS='#c9a24a',OAK='#a98250',ELM='#8a6234',LINEN='#efe6d0'
const two=draw=>[draw(1),draw(-1)]
const turn=(x,z,r,a)=>[x+r*Math.cos(a),z+r*Math.sin(a)]
/** A link of a chain, a strop or a loop between two points. */
const loop=(a,b,wide=.3,o={})=>{
  const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=[(b[0]-a[0])/l,(b[1]-a[1])/l],v=[-u[1]*wide/2,u[0]*wide/2],r=wide/2
  const p=(q,s,k)=>[q[0]+v[0]*s+u[0]*k,q[1]+v[1]*s+u[1]*k]
  return line([p(a,1,r),p(a,.6,.15*r),p(a,-.6,.15*r),p(a,-1,r),p(b,-1,-r),p(b,-.6,-.15*r),p(b,.6,-.15*r),p(b,1,-r)],{w:.8,c:IRON,close:true,...o})
}
/** A tackle: two blocks and the parts of the rope between them. */
export const tackle=(a,b,parts=3,r=.26)=>{
  const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,v=[-(b[1]-a[1])/l,(b[0]-a[0])/l]
  return [many(span(0,parts-1,1).map(i=>{const k=(i-(parts-1)/2)*.13;return [[a[0]+v[0]*k,a[1]+v[1]*k],[b[0]+v[0]*k,b[1]+v[1]*k]]}),{w:.4,c:ROPE}),block(...a,r),block(...b,r)]
}
/** Deadeyes, the lanyard rove through their holes, and the iron strop. */
export const deadeyes=(x,z,rise=2,r=.42)=>[many([-.55,0,.55].flatMap(k=>[[[x+k*r-.03,z],[x+k*r-.03,z+rise]],[[x+k*r+.05,z],[x+k*r+.05,z+rise]]]),{w:.4,c:ROPE}),[z,z+rise].map((h,i)=>[ring(x,h,r,{f:'#4a3828',w:.7}),ring(x,h,r*.82,{w:.3,c:'#7d6c50'}),[[-.45,i?-.2:.2],[.45,i?-.2:.2],[0,i?.4:-.4]].map(([a,b])=>ring(x+a*r,h+b*r,r*.15,{f:'#e8dcc0',w:.3}))])]

/* ---- outside ---- */
/** Treenails: two through every plank at every frame. */
export const nails=(lower,upper,count,from,to,c)=>dots(span(0,count-1,1).flatMap(r=>span(from+(r%2)*.12,to,FRAME).flatMap(x=>{const z=lower(x)+(upper(x)-lower(x))*(r+.5)/count,h=(upper(x)-lower(x))/count*.24;return [[x-.17,z-h],[x+.17,z+h]]})),{w:.8,c})
/** Seams of the wooden sheathing, thin boards nailed over the planks, with their nails. */
export const sheathing=(low,rows)=>dots(span(0,rows*2-1,1).flatMap(r=>span(1+(r%2)*.55,107,1.1).map(x=>[x,low(x)*(1-(r+.5)/rows/2)])),{w:.55,c:'#a89a80'})
const roman=v=>{let s='';for(const [k,c] of [[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])while(v>=k){s+=c;v-=k}return s}
/** Draught marks: the feet of water above the keel, cut into stem and stern post. */
export const marks=(foreAt,aftAt)=>[[foreAt,8,18],[aftAt,9,19]].map(([place,a,b])=>span(a,b,1).map(v=>{const [x,z]=place(v);const tar=z+.2>lineAt(lines.waleFoot,x)&&z<lineAt(lines.waleTop,x);return words(x,z,roman(v),{s:5.2,c:tar?'#d8d4c8':DARK})}))
export const portLid=(x,z,s)=>[areas([square(x-.12,z-.14,x+s+.12,z),square(x-.12,z+1.95,x+s+.12,z+2.05)],'#8c5a2b',{w:.4}),areas([.42,s-.42].map(k=>square(x+k-.09,z+1.95,x+k+.09,z+2.78)),IRON,{w:.35}),dots([.42,s-.42].flatMap(k=>[2.15,2.4,2.65].map(h=>[x+k,z+h])),{w:.7,c:'#d8d4c8'}),many([[[x+.3,z+2.72],[x+.42,z+3.5]],[[x+s-.3,z+2.72],[x+s-.42,z+3.5]]],{w:.55,c:ROPE}),ring(x+.42,z+3.55,.09,{w:.6}),ring(x+s-.42,z+3.55,.09,{w:.6})]
/** Swivel guns on their posts along the rail. */
export const swivelGun=(x,z)=>[areas([[[x-.2,z-1],[x+.2,z-1],[x+.24,z+.75],[x-.24,z+.75]]],OAK,{w:.7}),areas([square(x-.25,z+.5,x+.25,z+.62)],IRON,{w:.4}),line([[x-.16,z+1.08],[x-.16,z+.85],[x,z+.72],[x+.16,z+.85],[x+.16,z+1.08]],{w:.9,c:IRON}),area([[x-1.05,z+1.28],[x+1.15,z+1.2],[x+1.25,z+1.27],[x+1.25,z+.95],[x+1.15,z+1.02],[x-1.05,z+.92]],IRON,{w:.6}),ring(x-1.2,z+1.1,.12,{f:IRON,w:.5}),line([[x-1.3,z+1.1],[x-2.1,z+.85]],{w:.9,c:IRON}),many([-.7,-.1,.5].map(k=>[[x+k,z+.94],[x+k,z+1.25]]),{w:.4,c:'#9aa0a3'})]
/** Rack of channels: chain plates with their links and bolts. */
export const chains=(x,z,foot,lean=0)=>{
  const a=[x,z-.5],b=[x-lean,foot],p=t=>between(a,b,t)
  return [loop(p(0),p(.36),.3),loop(p(.32),p(.7),.26),line([p(.68),p(1)],{w:1.7,c:IRON}),dots([p(.74),p(.98)],{w:1.6,c:INK})]
}
export const steps=(x,rail,foot)=>[areas(span(foot,rail-.8,1).map(z=>square(x-.85,z,x+.85,z+.22)),OAK,{w:.6}),many(span(foot,rail-.8,1).map(z=>[[x-.8,z+.14],[x+.8,z+.14]]),{w:.3}),two(s=>[bar([x+s*1.05,rail],[x+s*1.05,rail+2.6],.16,ELM,{w:.6}),rope([x+s*1.05,rail+2.3],[x+s*1.02,foot+1.5],.7),dots(span(foot+2,rail+1,1.3).map(z=>[x+s*1.03,z]),{w:1.8,c:ROPE})])]
export const lantern=(x,z)=>[line([[x+1.2,z-1.6],[x+.4,z-.4],[x,z]],{w:1.2,c:IRON}),area([[x-.42,z],[x+.42,z],[x+.68,z+1.35],[x-.68,z+1.35]],'#f0dfa4',{w:.8}),many([[[x-.14,z],[x-.22,z+1.35]],[[x+.14,z],[x+.22,z+1.35]],[[x-.53,z+.5],[x+.53,z+.5]],[[x-.6,z+.95],[x+.6,z+.95]]],{w:.45,c:INK}),area([[x-.75,z+1.35],[x+.75,z+1.35],[x+.3,z+1.9],[x-.3,z+1.9]],BRASS,{w:.7}),ring(x,z+2.05,.16,{f:BRASS,w:.6}),areas([square(x-.46,z-.16,x+.46,z)],BRASS,{w:.6})]
export const belfry=(x,z)=>[areas([square(x-1.1,z,x-.85,z+3.1),square(x+.85,z,x+1.1,z+3.1)],OAK,{w:.6}),area([[x-1.45,z+3.1],[x+1.45,z+3.1],[x+1,z+3.6],[x,z+3.85],[x-1,z+3.6]],ELM,{w:.7}),area(round([[x-.55,z+1.55],[x-.36,z+1.85],[x-.3,z+2.5],[x,z+2.75],[x+.3,z+2.5],[x+.36,z+1.85],[x+.55,z+1.55]],3),BRASS,{w:.8}),line([[x,z+2.75],[x,z+3.1]],{w:1.3}),ring(x,z+1.5,.1,{f:INK}),rope([x,z+1.4],[x+.1,z+.6],.6)]
/** Hawse holes with the cable that runs from one of them to the ring of the anchor. */
export const hawse=places=>places.map(([x,z])=>[`<ellipse cx="${n(x*10)}" cy="${n(-z*10)}" rx="4.6" ry="6.6" fill="${OAK}" stroke="${INK}" stroke-width=".7"/><ellipse cx="${n(x*10)}" cy="${n(-z*10)}" rx="2.7" ry="4.6" fill="#1d1713" stroke="${INK}" stroke-width=".5"/>`])
/** A laid rope or cable with its strands. */
export const cable=(points,thick=.45,step=.5)=>{
  const count=Math.max(4,Math.round(points.slice(1).reduce((l,p,i)=>l+Math.hypot(p[0]-points[i][0],p[1]-points[i][1]),0)/step)),q=resample(points,count)
  return [line(points,{w:thick*10,c:INK}),line(points,{w:thick*10-1.3,c:'#a58a5c'}),many(q.slice(1).map((p,i)=>{const o=q[i],l=Math.hypot(p[0]-o[0],p[1]-o[1])||1,v=[-(p[1]-o[1])/l*thick*.42,(p[0]-o[0])/l*thick*.42];return [[o[0]-v[0],o[1]-v[1]],[p[0]+v[0],p[1]+v[1]]]}),{w:.5,c:'#5c4a33'})]
}
export const boatSide=(x,z,l)=>[many(span(1,4,1).map(i=>[[x+.4+i*.35,z+1.9-i*.62],[x+l*.35,z+1.35-i*.55],[x+l*.75,z+1.5-i*.55],[x+l-1+i*-.25,z+2.2-i*.6]]),{w:.4,c:'#8a7a5c'}),many(span(x+2,x+l-2,1.5).map(v=>[[v,z+1.4],[v,z-.7]]),{w:.25,c:'#8a7a5c'})]
/** Head of the ship: bolts of the knee, seams, gratings and seats. */
export function headWork(){
  const p=l=>l.map(a=>feet(...a)),r=l=>round(p(l))
  return [dots(p([[1185,212],[1200,205],[1212,196],[1176,238],[1190,234],[1204,228],[1216,220],[1162,262],[1176,262],[1188,254],[1155,292],[1168,292],[1148,320],[1158,320],[1138,346],[1148,348],[1124,368],[1132,372]]),{w:1.8,c:DARK}),
    many([r([[1174,204],[1172,236],[1163,280],[1152,320]]),r([[1212,184],[1206,214],[1186,250]]),p([[1168,262],[1196,247]]),p([[1158,306],[1172,300]])],{w:.45}),
    // Gammoning slot with the lashing of the bowsprit, gratings between the rails.
    areas([p([[1183,203],[1189,201],[1191,207],[1185,209]])],'#1d1713',{w:.5}),many(span(1140,1210,4).map(v=>p([[v,196+Math.abs(v-1165)*-.02],[v,205-Math.max(0,v-1180)*.25]])),{w:.45,c:'#8c6b3f'}),many([r([[1138,199],[1160,206.5],[1180,205.5],[1200,197],[1213,187]])],{w:.45,c:'#8c6b3f'}),
    line(span(0,26,1).map(i=>{const a=i*.48,[x,z]=feet(1221,176);return turn(x,z,.72-i*.025,a+2)}),{w:.7})]
}
export function rudderWork(){
  const pins=span(0,4,1).map(i=>{const y=259.5+i*32,x=321+(y-236)*.095;return [x,y]})
  return [areas(pins.map(([x,y])=>[[x-17,y-1.5],[x+19,y-1.5],[x+19,y+1.5],[x-17,y+1.5]].map(q=>feet(...q))),IRON,{w:.5}),dots(pins.flatMap(([x,y])=>[-13,-8,-3,5,10,15].map(k=>feet(x+k,y))),{w:1.3,c:'#d8d4c8'}),areas(pins.map(([x,y])=>[feet(x-2,y-4),feet(x+2,y-4),feet(x+2,y+7),feet(x-2,y+7)]),IRON,{w:.5}),
    many([[feet(316,240),feet(327,400)],[feet(311,300),feet(317,400)]],{w:.45,c:'#7d5c33'}),many([feet(303,300),feet(303,350)].map(([x,z])=>[[x,z],[x+1.6,z]]),{w:.45,c:'#7d5c33'}),
    // Rudder chain, with a rope that is made fast to the counter.
    span(0,8,1).map(i=>loop(feet(304+i*.4,268-i*4.2),feet(304.4+i*.4,263-i*4.2),.24)),rope(feet(308,231),feet(330,226),1.1,.9)]
}
export function galleryWork(){
  const p=l=>l.map(a=>feet(...a))
  const pane=([a,b,c,e])=>many([.25,.5,.75].map(t=>[between(a,b,t),between(e,c,t)]).concat([.2,.4,.6,.8].map(t=>[between(a,e,t),between(b,c,t)])),{w:.4,c:'#7a5a35'})
  return [pane(p([[307,182],[324,185],[331,208],[314,206]])),pane(p([[331,186],[346,188],[353,211],[338,209]])),
    many([p([[299,177],[350,183]]),p([[303,211],[361,219.6]]),p([[300,163],[335,167]]),p([[305,214],[357,223]]),p([[307,220],[355,229]])],{w:.4}),
    // Small balusters below the windows, brackets and the drop of the foot.
    many(span(308,354,3.2).map(x=>p([[x,212+(x-303)*.155],[x+1,219+(x-303)*.17]])),{w:.8,c:'#8c6b3f'}),many([round(p([[312,228],[322,232],[330,239],[336,242],[340,249]])),round(p([[318,233],[329,241],[338,247]]))],{w:.5}),ring(...feet(341,250),.22,{f:BRASS,w:.6}),
    many([round(p([[302,170],[310,167.5],[318,171],[326,168.5],[333,171]]))],{w:.7,c:BRASS})]
}
/** Anchor on the bow with stock, hoops, ring and stoppers. */
export const anchorWork=(x,z)=>[areas([2.9,1.7,-1.7,-2.9].map(k=>square(x-1.14,z+k-.13,x+.02,z+k+.13)),IRON,{w:.4}),dots([[x-.55,z+.6],[x-.55,z-.6],[x-.55,z+2.3],[x-.55,z-2.3]],{w:1.4,c:INK}),many(span(0,11,1).map(i=>{const a=i*Math.PI/6;return [turn(x+1.1,z+.4,.52,a),turn(x+1.1,z+.4,.8,a+.2)]}),{w:.5,c:ROPE}),many([[[x-3,z+.35],[x-3,z-.65]],[[x-3.2,z+.35],[x-3.2,z-.65]],[[x-8,z+.05],[x-8,z-.95]],[[x-8.2,z+.05],[x-8.2,z-.95]]],{w:.9,c:ROPE})]

/* ---- rigging ---- */
/** Work on the masts: hoops, cheeks, trestle-trees, caps, fids and cleats. */
export function mastWork(m){
  const t=m.low.thick/24,z=m.tree,out=[]
  out.push(many(span(z-23.8,z-6,4.4).flatMap(h=>[[[m.x-t-.03,h],[m.x+t+.03,h]],[[m.x-t-.03,h+.25],[m.x+t+.03,h+.25]]]),{w:.6,c:IRON}),dots(span(z-23.8,z-6,4.4).flatMap(h=>[-.5,0,.5].map(k=>[m.x+k*t,h+.12])),{w:.8,c:'#d8d4c8'}),many([[[m.x-t*.35,m.heel+19],[m.x-t*.3,z-3]],[[m.x+t*.4,m.heel+19],[m.x+t*.35,z-3]]],{w:.3,c:'#a8895a'}))
  out.push(area([[m.x-t*1.25,z-.2],[m.x+t*1.25,z-.2],[m.x+t*.95,z-3.6],[m.x+t*.6,z-6],[m.x-t*.6,z-6],[m.x-t*.95,z-3.6]],'#c9a56b',{w:.6}),dots([-.6,.6].flatMap(k=>[-1,-2.2,-3.4,-4.6].map(h=>[m.x+k*t,z+h])),{w:1,c:INK}))
  out.push(areas([square(m.x-1.7,z-.55,m.x+2.5,z-.15)],ELM,{w:.7}),areas([-1.4,.1,1.9].map(k=>square(m.x+k-.16,z-.75,m.x+k+.16,z-.15)),ELM,{w:.5}))
  // Iron fids that carry the topmast and topgallant mast, bolts in the caps.
  out.push(areas([square(m.x+.55,z-.12,m.x+1.35,z+.12)],IRON,{w:.5}),dots([[m.x-.5,m.cap-.45],[m.x+.35,m.cap-.45],[m.x+1.4,m.cap-.45]],{w:1.3,c:'#d8d4c8'}))
  if(m.gallant)out.push(areas([square(m.x+1.25,m.topTree-.3,m.x+1.95,m.topTree-.12)],IRON,{w:.4}),many([[[m.x+1.2,m.topCap-.3],[m.x+2.1,m.topCap-.3]]],{w:.4,c:'#d8d4c8'}))
  // Pinrail at the foot of the mast, sheave holes for the top rope.
  out.push(many([[[m.x+.95,z+1.2],[m.x+.95,z+2]],[[m.x+.95,m.topTree-1.6],[m.x+.95,m.topTree-.9]]],{w:1.2,c:INK}))
  return out
}
export const topWork=(m,w)=>[many(span(-.92,.92,.092).map(k=>[[m.x+w*k,m.tree+.42],[m.x+w*k*.88,m.tree-.12]]),{w:.35}),many(span(m.tree+.9,m.tree+3.1,.55).map(h=>[[m.x-w,h],[m.x+.9,h]]).concat(span(m.x-w,m.x+.8,.9).map(x=>[[x,m.tree+.5],[x,m.tree+3.4]])),{w:.35,c:ROPE}),
  // Futtock shrouds with their stave and ratlines, deadeyes of the topmast shrouds.
  line([[m.x-3,m.tree-3.7],[m.x+1.4,m.tree-3.7]],{w:1.3,c:ELM}),many([-.9,-1.8,-2.7].map(h=>{const e=k=>m.x+w*k+(-.2-w*k)*(-h/3.6);return [[e(-.85),m.tree+h],[e(-.25),m.tree+h]]}),{w:.45,c:ROPE}),[-.85,-.55,-.25].map(k=>deadeyes(m.x+w*k,m.tree+.75,1.05,.22)),
  // Topgallant shrouds over the crosstrees.
  m.gallant?[[-2.1,-1.3].map(k=>rope([m.x+k,m.topTree],[m.x+1.5,m.truck-m.pole],.6)),many(span(m.topTree+1.5,m.truck-m.pole-1.5,1.3).map(h=>{const t=(h-m.topTree)/(m.truck-m.pole-m.topTree);return [[m.x-2.1+3.6*t,h],[m.x-1.3+2.8*t,h]]}),{w:.4,c:ROPE})]:'',many([-1.9,-.4,1,2.6].map(k=>[[m.x+k,m.topTree+.25],[m.x+k*.8,m.topTree-.35]]),{w:.8,c:INK})]
/** Things on one yard: bands, cleats, stirrups, robands and the irons of the studding-sail booms. */
export function yardWork(m,z,s,i,set){
  const h=s.feet/2,t=s.thick/24,out=[]
  out.push(areas([-1,1].map(k=>square(m.x+k*h*.12-.1,z-t-.03,m.x+k*h*.12+.1,z+t+.03)).concat([-1,1].map(k=>square(m.x+k*(h-.9)-.07,z-t*.5,m.x+k*(h-.9)+.07,z+t*.5))),IRON,{w:.35}),many([[[m.x-h*.3,z+t*.35],[m.x+h*.3,z+t*.35]],[[m.x-h*.3,z-t*.35],[m.x+h*.3,z-t*.35]]],{w:.35,c:'#c9a56b'}),areas([-1,1].map(k=>[[m.x+k*(h-1.1),z+t*.4],[m.x+k*(h-.5),z+t*.4],[m.x+k*(h-.6),z+t*.4+.16],[m.x+k*(h-1),z+t*.4+.16]]),OAK,{w:.35}))
  // The rope the men stood on hangs in stirrups.
  out.push(many([-1,1].flatMap(k=>[.25,.5,.75].map(q=>{const a=h-.7,x=m.x+k*((1-q)**2*a+2*q*(1-q)*(a+1.2)/2+q*q*1.2),d=2*q*(1-q)*2.2+q*q*.3;return [[x,z-t*.5],[x,z-d]]})),{w:.5,c:ROPE}))
  if(set)out.push(many(span(m.x-h*.86,m.x+h*.86,.95).map(x=>[[x,z+t+.05],[x+.12,z-t-.35]]),{w:.45,c:'#efe6cf'}))
  return out
}
/** Booms for the light sails set outside the square sails in fair wind. */
export const booms=(m,z,s)=>{
  const h=s.feet/2
  return two(k=>[bar([m.x+k*h*.42,z+.78],[m.x+k*h*1.06,z+.78],.36,'#d9bd8c',{w:.6}),areas([.56,.985].map(q=>square(m.x+k*h*q-.08,z-.1,m.x+k*h*q+.08,z+1)),IRON,{w:.4}),many([[[m.x+k*h*.46,z+.5],[m.x+k*h*.44,z+1.05]],[[m.x+k*h*.47,z+.5],[m.x+k*h*.45,z+1.05]]],{w:.6,c:ROPE})])
}
/** Ropes that work the yards and sails: jeers, halyards, braces, sheets, tacks, clewlines, buntlines and bowlines. */
export function gear(rig,heights,{set,rail}){
  const {main,fore,mizzen}=rig,out=[]
  const leads={main:[[fx(300),rail(fx(300))],[mizzen.x-.5,mizzen.tree+.8],[mizzen.x+.8,mizzen.topTree]],fore:[[main.x+.6,main.tree-3.5],[main.x+.6,main.tree+1.4],[main.x+1,main.topTree-.4]],mizzen:[[main.x-.7,main.tree-7],[main.x-.7,main.cap]]}
  for(const [name,m] of Object.entries(rig)){
    const z=heights(m),h=m.yards.map(y=>y[1].feet/2),low=name==='main'?fz(150):fz(146)
    // Jeers of the lower yard, tye and halyard of the topsail yard, halyard of the topgallant yard.
    out.push(two(k=>tackle([m.x+k*1,m.tree-.9],[m.x+k*1,z[0]+.9],3,.34)),line([[m.x+.95,z[1]+.5],[m.x+.95,m.topTree-.6]],{w:1,c:ROPE}),rope([m.x+.6,m.topTree-.6],[m.x-2.6,m.tree+5],.6),tackle([m.x-2.6,m.tree+5],[m.x-5.4,m.heel+m.low.feet-m.head-34],3,.32))
    if(z[2])out.push(rope([m.x+1.5,z[2]+.3],[m.x+1.5,m.truck-1.2],.6),rope([m.x+1.4,m.truck-1.2],[m.x-1.5,m.tree+1],.45))
    // Parrels that hold the yard to the mast.
    out.push(many(z.flatMap((v,i)=>[-.15,.15].map(o=>[[m.x+(i?.95:0)-.95,v+o],[m.x+(i?.95:0)+.95,v+o]])),{w:.8,c:ROPE}))
    m.yards.forEach((y,i)=>{
      const a=[m.x-h[i]+.5,z[i]],to=leads[name][i],p=between(a,to,.1)
      out.push(rope(a,p,.8),block(...p,.3),many([[p,to],[[p[0],p[1]-.25],[to[0],to[1]-.45]]],{w:.5,c:ROPE}),block(...to,.3))
    })
    if(!set)continue
    const clews=(i,half,foot)=>two(k=>{
      const c=[m.x+k*half,foot],q=[m.x+k*2.2,z[i]-.7]
      return [rope(c,q,.5),rope([c[0]-k*.3,c[1]],[q[0]+k*.35,q[1]],.5),block(...q,.26),block(c[0]-k*.15,c[1]+.1,.3)]
    })
    const bunts=(i,half,foot,list)=>list.map(k=>{const x=m.x+k*half;return [rope([x,z[i]-.4],[x*.995+m.x*.005,foot+(i?1.1:.9)],.4),block(x,z[i]+.65,.2)]})
    if(name!=='mizzen'){
      out.push(clews(0,h[0]*.9,low+.1),bunts(0,h[0],low,[-.55,-.2,.2,.55]))
      // Tack and sheet of the course, with its bowline.
      out.push(rope([m.x-h[0]*.9,low],[m.x-h[0]*.9-13,rail(m.x-h[0]*.9-13)],.9),block(m.x-h[0]*.9-.4,low-.3,.34),rope([m.x+h[0]*.9,low],[m.x+h[0]*.9+(name==='fore'?5:7),fz(178)],.9))
      out.push(many([.35,.55,.75].map(q=>[[m.x+h[0]*.93,z[0]-(z[0]-low)*q],[m.x+h[0]*.93+2.4,z[0]-(z[0]-low)*.62]]).concat([[[m.x+h[0]*.93+2.4,z[0]-(z[0]-low)*.62],[m.x+h[0]*.93+12,z[0]-(z[0]-low)*.95]]]),{w:.45,c:ROPE}))
    }
    out.push(clews(1,(h[0]-1.3)*.92,z[0]+1.1),bunts(1,h[1],z[0]+.8,[-.35,.35]))
    // Sheets of the topsail through the yardarms, reef tackles, bowlines.
    out.push(two(k=>[rope([m.x+k*(h[0]-1.3)*.95,z[0]+.8],[m.x+k*(h[0]-.8),z[0]+.1],.9),rope([m.x+k*(h[0]-.8),z[0]-.5],[m.x+k*1.4,z[0]-.7],.6),rope([m.x+k*(h[1]-.6),z[1]-.1],[m.x+k*(h[1]*.86),z[1]-(z[1]-z[0])*.36],.5)]))
    out.push(many([.4,.55,.7].map(q=>[[m.x+h[1]*.88,z[1]-(z[1]-z[0])*q],[m.x+h[1]*.88+3.2,z[1]-(z[1]-z[0])*.62]]).concat([[[m.x+h[1]*.88+3.2,z[1]-(z[1]-z[0])*.62],[m.x+h[1]*.88+(name==='fore'?16:20),z[0]+(name==='fore'?-3:7)]]]),{w:.45,c:ROPE}))
    if(z[2])out.push(clews(2,h[1]*.86,z[1]+.9),two(k=>rope([m.x+k*(h[1]-1.3)*.92,z[1]+.7],[m.x+k*(h[1]-.8),z[1]+.1],.7)))
  }
  return out
}
/** Seams, bolt rope, rings and lines of the mizzen and the staysails. */
export const brails=(gaffAt,gaffEnd,x,foot)=>[.35,.62,.9].flatMap((q,i)=>[rope(between(gaffAt,gaffEnd,.55+i*.2),[x-(17-i*3.5),foot+6+i*7],.45),rope([x-.6,gaffAt[1]-4-i*7],[x-(17-i*3.5),foot+6+i*7],.45)]).concat([many(span(foot+2,gaffAt[1]-1.5,1.6).map(z=>[[x-1.15,z],[x+.3,z+.1]]),{w:.8,c:ROPE}),many(span(.05,.95,.075).map(t=>{const p=between(gaffAt,gaffEnd,t);return [[p[0]-.1,p[1]+.35],[p[0]+.15,p[1]-.75]]}),{w:.5,c:'#efe6cf'}),rope(gaffEnd,[fx(286),fz(138)],.6),block(...between(gaffEnd,[fx(286),fz(138)],.55),.26)])
export const hanks=(a,b,sheet)=>[many(span(.03,.97,.045).map(t=>{const p=between(a,b,t);return [[p[0]-.1,p[1]-.25],[p[0]+.35,p[1]+.25]]}),{w:.6,c:ROPE}),tackle(sheet[0],sheet[1],2,.28)]
/** Lashings, bees, ropes and collars of bowsprit and jib-boom. */
export function spritWork(on,end,thick){
  const t=thick/24,across=(f,a=1.15)=>[on(f,t*a),on(f,-t*a)]
  return [many([10.2,10.6,11,11.4,11.8,12.2].map(f=>[on(f,t*1.2),[on(f)[0]+(11-f)*.3+1.4,on(f)[1]-5.6]]),{w:1,c:ROPE}),many([15.5,19.5,26,32.5].flatMap(f=>[across(f),across(f+.22)]),{w:.6,c:IRON}),
    areas([[on(43,t*.9),on(46.2,t*.9),on(46.2,t*1.9),on(43,t*1.9)]],ELM,{w:.6}),dots([on(43.6,t*1.4),on(45.6,t*1.4)],{w:1.8,c:INK}),
    // Hearts and deadeyes for the stays, a lashing round the jib-boom.
    [22.6,25.8].map(f=>{const p=on(f,t*1.5);return [ring(...p,.42,{f:'#4a3828',w:.7}),ring(...p,.18,{f:'#e8dcc0',w:.4})]}),many([31.5,31.8,32.1].map(f=>[on(f,-t*1.1),on(f,t*2.6)]),{w:.9,c:ROPE}),
    rope(on(46),on(62),.5,1.9),rope(end,on(47),.5,2.3),many([50,54,58].map(f=>[on(f,1.7),on(f,-.1)]),{w:.45,c:ROPE}),rope(on(14,2.8),on(44,3.4),.6,.3),many([14,24,34,44].map(f=>[on(f,.9),on(f,3)]),{w:.8,c:OAK}),ring(...on(60,1.9),.5,{w:1,c:IRON})]
}

/* ---- inside ---- */
/** Rows of planks inside the hold with butts and nails. */
export const ceiling=(top,bottom,rows,from,to)=>[many(span(0,rows-1,1).flatMap(r=>span(from+(r*7.3)%19,to,19).map(x=>{const a=top(x),b=bottom(x);return [[x,a+(b-a)*r/rows],[x,a+(b-a)*(r+1)/rows]]})),{w:.4,c:'#b9a274'}),dots(span(0,rows-1,1).flatMap(r=>span(from,to,FRAME).map(x=>{const a=top(x),b=bottom(x);return [x+.3,a+(b-a)*(r+.5)/rows]})),{w:.7,c:'#a98f60'})]
/** Hanging knees of a row of beams, seen from the middle of the ship: the arm runs down the side. */
export const kneeRow=(deck,xs,drop=2.4)=>[areas(xs.map(x=>{const z=lineAt(deck,x)-1.05;return [[x-.95,z],[x-.45,z],[x-.45,z-drop+.3],[x-.57,z-drop],[x-.83,z-drop],[x-.95,z-drop+.3]]}),'#c0935a',{w:.5}),dots(xs.flatMap(x=>[.4,1.05,1.7].map(k=>[x-.7,lineAt(deck,x)-1.05-k])),{w:1.1,c:INK})]
/** End grain of the beams, carlings between them, the beam shelf behind and nails in the deck. */
export const deckWork=(deck,xs,from,to,holes=[])=>{
  const laid=x=>!holes.some(([a,b])=>x>a&&x<b)
  return [many(xs.flatMap(x=>{const z=lineAt(deck,x)-.66;return [[[x-.32,z+.25],[x+.3,z-.28]],[[x-.32,z-.02],[x+.02,z-.32]],[[x+.02,z+.32],[x+.36,z+.02]]]}),{w:.35,c:'#7d5c33'}),areas(xs.slice(1).flatMap((x,i)=>{const a=xs[i];if(x-a>9)return [];const z=v=>lineAt(deck,v)-.32;return [[[a+.45,z(a)],[x-.45,z(x)],[x-.45,z(x)-.42],[a+.45,z(a)-.42]]]}),'#d9bd8c',{w:.4}),dots(xs.filter(laid).flatMap(x=>[-.2,.2].map(k=>[x+k,lineAt(deck,x)-.1])),{w:1,c:INK}),dots(span(from,to,1.1).filter(laid).map(x=>[x,lineAt(deck,x)-.6]),{w:.5})]
}
/** Scarphs of the keel, its bolts, the false keel, timbers fore and aft and the breast hooks. */
export function backbone(){
  const p=l=>l.map(a=>feet(...a)),xs=span(fx(400),fx(1070),FRAME)
  return [many([470,640,810,980].map(v=>p([[v-26,393],[v-26,395],[v+26,401],[v+26,403]])).concat([p([[302,400],[1099,400]])]),{w:.8}),dots([470,640,810,980].flatMap(v=>[-16,-6,6,16].map(k=>feet(v+k,398+k*.1))),{w:1.5,c:INK}),many(xs.map(x=>[[x,-.7],[x,lineAt(lines.keelson,x)-.3]]),{w:.5,c:IRON}),dots(xs.map(x=>[x,lineAt(lines.keelson,x)-.25]),{w:1.8,c:INK}),
    many([p([[560,376],[560,379],[610,381],[610,385]]),p([[880,378],[880,381],[930,381],[930,385]])],{w:.8})]
}
/** Joints and bolts of the solid timber at the foot of the stern post. */
export const deadwood=()=>{
  const p=l=>l.map(a=>feet(...a))
  return [many([p([[327,244],[333,300],[343,366]]),p([[338,370],[372,378],[400,381]]),p([[343,366],[338,370]]),p([[341,384],[400,387]])],{w:.7}),dots(p([[330,262],[333,285],[336,308],[339,330],[342,350],[350,368],[366,372],[384,376],[352,382],[372,384],[390,386]]),{w:1.7,c:INK})]
}
export const breastHooks=()=>{
  const list=[[1150,210],[1149,252],[1146,300],[1136,322],[1118,345]].map(([x,y],i)=>{const [a,z]=feet(x,y);return [[a,z+.45],[a-4.6-i*.3,z+.12],[a-4.8-i*.3,z-.2],[a-.1,z-.5]]})
  return [areas(list,'#c0935a',{w:.7}),dots(list.flatMap(l=>[.2,.5,.8].map(t=>between(between(l[0],l[3],.5),between(l[1],l[2],.5),t))),{w:1.5,c:INK})]
}
export const transoms=()=>{
  const list=[[318,238],[326,256],[330,274],[333,292]].map(([x,y])=>{const [a,z]=feet(x,y);return square(a+.2,z-.4,a+1.5,z+.45)})
  return [areas(list,'#c0935a',{w:.7}),many(list.map(l=>[l[0],l[2]]).concat(list.map(l=>[l[1],l[3]])),{w:.4})]
}
/** A gun on its carriage seen from the side of the ship, muzzle towards the port. */
export const gunBack=(x,z)=>[many([[[x-.7,z+.42],[x+.7,z+.42]],[[x-.7,z+.62],[x+.7,z+.62]]],{w:.4}),ring(x,z+1.35,.3,{w:.4,c:'#9aa0a3'}),ring(x,z+1.35,.1,{f:'#9aa0a3',w:.4}),ring(x-.55,z+.28,.1,{f:INK,w:.3}),ring(x+.55,z+.28,.1,{f:INK,w:.3}),
  // Breeching and side tackles to rings beside the port, sponge and rammer above.
  two(s=>[rope([x+s*.35,z+1.5],[x+s*2.1,z+1.7],.9,.5),tackle([x+s*.75,z+.7],[x+s*2.3,z+1.15],3,.17),ring(x+s*2.2,z+1.7,.13,{w:.8,c:IRON}),ring(x+s*2.4,z+1.15,.1,{w:.7,c:IRON})]),areas([square(x-.42,z+1.72,x+.42,z+1.86)],'#8c5a2b',{w:.3})]
export const shotRack=(x,z,count=8)=>[areas([square(x,z,x+count*.38+.1,z+.16)],OAK,{w:.5}),span(0,count-1,1).map(i=>ring(x+.24+i*.38,z+.3,.17,{f:'#33373a',w:.4}))]
/** Inside of the side of the ship between two places: port frames with light, clamps and waterways. */
export const sideInside=(deck,above,ports,portFoot,size)=>[ports.map(x=>[box(x,portFoot(x),x+size,portFoot(x)+1.95,'#dce9ee',{w:.8}),areas([square(x-.22,portFoot(x)-.2,x,portFoot(x)+2.15),square(x+size,portFoot(x)-.2,x+size+.22,portFoot(x)+2.15)],OAK,{w:.5})])]
export const stoveWork=(x,z)=>[many([[[x+.7,z+2.45],[x+6,z+2.45]],[[x+2.9,z+.5],[x+2.9,z+3.6]],[[x+4.4,z+.5],[x+4.4,z+3.6]]],{w:.7,c:'#9aa0a3'}),many(span(1.15,2.6,.24).map(k=>[[x+k,z+.8],[x+k,z+1.25]]),{w:.9,c:INK}),areas([square(x+3.15,z+.75,x+4.15,z+1.9),square(x+4.65,z+.75,x+5.7,z+1.9)],'#5a5f62',{w:.6}),ring(x+3.95,z+1.35,.08,{f:BRASS,w:.4}),ring(x+5.45,z+1.35,.08,{f:BRASS,w:.4}),dots([.85,2,3.1,4.2,5.3,5.85].flatMap(k=>[.65,2.6,3.45].map(h=>[x+k,z+h])),{w:1.1,c:'#d8d4c8'}),
  // Rail against the roll, a spit over the fire, the still head with its pipe into a cask.
  many([[[x+.7,z+3.95],[x+6,z+3.95]]].concat([.8,2,5.9].map(k=>[[x+k,z+3.6],[x+k,z+3.95]])),{w:.8,c:IRON}),line([[x+.6,z+2],[x+2.8,z+2]],{w:1,c:IRON}),line(round([[x+4.4,z+4.6],[x+4.6,z+5.2],[x+5.6,z+5.2],[x+7.2,z+4],[x+7.4,z+2.6]],4),{w:1.6,c:'#b87333'}),many(span(0,6,1).map(i=>[[x+.4+i*.9,z+.04],[x+.4+i*.9,z+.46]]).concat([[[x+.3,z+.25],[x+6.4,z+.25]]]),{w:.4,c:'#e6cfa3'}),
  // Ladles and a pan on a hook.
  many([[[x+1.1,z+5.1],[x+1.1,z+4.4]],[[x+1.6,z+5.1],[x+1.6,z+4.3]]],{w:.7,c:IRON}),ring(x+1.1,z+4.3,.13,{f:IRON,w:.4}),ring(x+1.6,z+4.15,.2,{f:'#b87333',w:.4})]
/** Furniture of the great cabin: lockers, panels, chairs, books, chart and the box with the watch. */
export const cabinWork=(x0,x1,floor,ceiling)=>{
  const mid=x0+11,z=floor(mid),shelf=x0+12.6
  return [many(span(x0+2.2,x1-1.5,3).flatMap(x=>{const a=floor(x),b=ceiling(x)-1.05;return [[[x+.3,a+.4],[x+2.6,a+.4],[x+2.6,a+2.2],[x+.3,a+2.2],[x+.3,a+.4]],[[x+.3,a+2.6],[x+2.6,a+2.6],[x+2.6,b-.35],[x+.3,b-.35],[x+.3,a+2.6]]]}),{w:.4,c:'#8fa083'}),
    areas([square(x0-1.2,floor(x0),x0+1.3,floor(x0)+1.5)],'#c9a874',{w:.6}),many([[[x0-1.2,floor(x0)+1.2],[x0+1.3,floor(x0)+1.2]],[[x0,floor(x0)],[x0,floor(x0)+1.2]]],{w:.4}),
    // Two chairs, chart with its edge hanging down, dividers, inkstand, hanging lamp.
    [[mid-3.4,1],[mid+3,-1]].map(([x,s])=>[many([[[x,z],[x,z+3.1]],[[x+s*1.2,z],[x+s*1.2,z+1.45]],[[x,z+1.45],[x+s*1.3,z+1.45]],[[x,z+2.4],[x+s*.05,z+2.4]],[[x,z+.6],[x+s*1.2,z+.6]]],{w:1,c:ELM}),areas([square(Math.min(x,x+s*.18),z+2.2,Math.max(x,x+s*.18),z+3.1)],ELM,{w:.4})]),
    many([[[mid-.9,z+2.8],[mid-.6,z+3.35],[mid-.35,z+2.8]]],{w:.6,c:BRASS}),areas([square(mid+.7,z+2.78,mid+1.1,z+3)],DARK,{w:.4}),line([[mid+.95,z+3],[mid+1.25,z+3.6]],{w:.5}),line([[mid,ceiling(mid)-1.05],[mid,ceiling(mid)-1.6]],{w:.6}),area([[mid-.28,ceiling(mid)-2.2],[mid+.28,ceiling(mid)-2.2],[mid+.2,ceiling(mid)-1.6],[mid-.2,ceiling(mid)-1.6]],'#f0dfa4',{w:.5}),
    // Book shelf with a bar.
    areas([square(shelf,z+3.6,shelf+2.6,z+3.7),square(shelf,z+4.6,shelf+2.6,z+4.7)],ELM,{w:.4}),areas(span(0,10,1).map(i=>square(shelf+.08+i*.22,z+3.7,shelf+.26+i*.22,z+4.28+noise(i)*.22)),'#a8452f',{w:.35}),many([[[shelf,z+4],[shelf+2.6,z+4]]],{w:.6,c:BRASS})]
}
/** Box of the watch, shut with three locks. */
export const watchBox=(x,z)=>[areas([square(x-.62,z,x+.62,z+.72)],'#8a4f2b',{w:.8}),line([[x-.62,z+.5],[x+.62,z+.5]],{w:.5}),areas([-.4,0,.4].map(k=>square(x+k-.08,z+.36,x+k+.08,z+.56)),BRASS,{w:.35}),dots([-.4,0,.4].map(k=>[x+k,z+.44]),{w:.9,c:INK}),areas([square(x-.8,z-.1,x+.8,z)],ELM,{w:.5})]
/** One cabin seen from the passage: berth, chest, shelf, hooks. */
export const berth=(x0,x1,z,top)=>{
  const w=x1-x0
  return [areas([square(x0+.35,z+1.3,x0+w*.62,z+2.05)],ELM,{w:.5}),area(round([[x0+.4,z+2.05],[x0+w*.3,z+2.45],[x0+w*.6,z+2.1],[x0+w*.6,z+2.05]],3),LINEN,{w:.5}),areas([square(x0+.45,z+2.05,x0+1.35,z+2.5)],'#fff',{w:.45}),areas([square(x0+.5,z+.1,x0+w*.4,z+1.05)],OAK,{w:.5}),many([[[x0+.5,z+.75],[x0+w*.4,z+.75]],[[x0+.35,z+1.7],[x0+w*.62,z+1.7]]],{w:.4}),
    areas([square(x0+.35,z+3.7,x0+w*.5,z+3.8)],ELM,{w:.4}),areas(span(0,4,1).map(i=>square(x0+.45+i*.24,z+3.8,x0+.64+i*.24,z+4.2+noise(i+x0)*.25)),'#5d7a63',{w:.3}),dots([x0+w*.7,x0+w*.8].map(x=>[x,z+4]),{w:1.3,c:INK})]
}
export const doorWork=(x,z)=>[many([.35,2.55].flatMap(k=>[-.42,.42].map(o=>[[x+o-.32,z+k],[x+o+.32,z+k],[x+o+.32,z+k+1.85],[x+o-.32,z+k+1.85],[x+o-.32,z+k]])),{w:.4}),areas([.7,3.9].map(k=>square(x-.95,z+k,x-.55,z+k+.12)),IRON,{w:.3})]
/** Chain pump: endless chain with discs, sprocket wheel and bearings. */
export const pumpWork=(x,wheel,top,foot)=>[dots([-.45,.45].flatMap(k=>span(foot+.8,top-.4,.55).map(z=>[x+k,z])),{w:1.1,c:INK}),many([-.45,.45].flatMap((k,i)=>span(foot+1+i*.8,top-.6,2).map(z=>[[x+k-.17,z],[x+k+.17,z]])),{w:1.5,c:IRON}),span(0,5,1).map(i=>line([[x,wheel],turn(x,wheel,.72,i*Math.PI/3)],{w:.8,c:IRON})),dots(span(0,11,1).map(i=>turn(x,wheel,.78,i*Math.PI/6)),{w:1.8,c:INK}),many([-.67,-.23,.23,.67].flatMap(k=>span(foot+3,top-2,4).map(z=>[[x+k-.03,z],[x+k+.03,z]])),{w:3,c:IRON})]
export const handPumpWork=(x,z,foot)=>[many(span(foot+3,z-1,4).flatMap(h=>[[[x-.27,h],[x+.27,h]],[[x-.27,h+.2],[x+.27,h+.2]]]),{w:.8,c:IRON}),line([[x,z+3.3],[x,z+1]],{w:1,c:IRON}),areas([square(x+.2,z+1.5,x+.85,z+1.85)],ELM,{w:.5}),ring(x-.35,z+2.65,.11,{f:IRON,w:.4}),many([[[x-.25,foot+1],[x+.25,foot+1]],[[x-.25,foot+.6],[x+.25,foot+.6]]],{w:.8,c:INK})]
export const capstanWork=(x,low,deck)=>[many([-.62,-.2,.2,.62].map(k=>[[x+k*1.5,deck+.15],[x+k,deck+2.88]]),{w:.6}),areas([square(x-1.75,deck+3.28,x+1.75,deck+3.36),square(x-1.4,deck+.02,x+1.4,deck+.3)],IRON,{w:.4}),two(s=>areas([[[x+s*1.2,deck+.05],[x+s*2,deck+.05],[x+s*2,deck+.28],[x+s*1.25,deck+.55]]],IRON,{w:.5})),areas([square(x-1.1,low,x+1.1,low+.5)],OAK,{w:.7}),many([[[x-.62,low+2],[x+.62,low+2]],[[x-.62,low+2.3],[x+.62,low+2.3]],[[x-.62,deck-1.4],[x+.62,deck-1.4]]],{w:.9,c:IRON}),dots([-1.4,-.7,0,.7,1.4].map(k=>[x+k,deck+3.85]),{w:1.2,c:INK})]
export const wheelWork=(x,z)=>[many(span(-.3,.3,.1).map(k=>[[x+k,z+2.36],[x+k,z+3.04]]),{w:.6,c:ROPE}),rope([x-.2,z+2.4],[x-.2,z],.7),rope([x+.2,z+2.4],[x+.2,z],.7),many([-1.05,1.05].flatMap(k=>span(0,4,1).map(i=>[[x+k-.12,z+.9+i*.9],[x+k+.12,z+.9+i*.9]])),{w:.8}),areas([square(x-.95,z-.02,x+.95,z+.14)],OAK,{w:.4})]
/** Steering compasses in their case, with a lamp between them. */
export const binnacle=(x,z)=>[areas([square(x-.8,z,x+.8,z+3.1)],'#c9a874',{w:.8}),area([[x-1,z+3.1],[x+1,z+3.1],[x+.75,z+3.5],[x-.75,z+3.5]],ELM,{w:.6}),areas([square(x-.62,z+1.5,x+.62,z+2.7)],'#dce9ee',{w:.5}),ring(x,z+1.9,.3,{f:'#fff',w:.6}),line([[x,z+1.65],[x,z+2.15]],{w:.6,c:'#a8452f'}),many([[[x-.62,z+.2],[x+.62,z+.2],[x+.62,z+1.25],[x-.62,z+1.25],[x-.62,z+.2]]],{w:.4})]
/** A cable coiled down in the hold, seen from the side. */
export const cableTier=(x,z,r=3.2,rows=5)=>[areas(span(0,rows-1,1).map(i=>round([[x-r,z+i*.5+.08],[x-r+.2,z+i*.5+.48],[x+r-.2,z+i*.5+.48],[x+r,z+i*.5+.08],[x+r-.2,z+i*.5],[x-r+.2,z+i*.5]],2)),'#a58a5c',{w:.6}),many(span(0,rows-1,1).flatMap(i=>span(x-r+.35,x+r-.5,.42).map(v=>[[v,z+i*.5+.02],[v+.22,z+i*.5+.46]])),{w:.45,c:'#5c4a33'})]
/** Timbers of the small vessel that was carried in pieces, stacked and lashed. */
export const vesselFrame=(x,z)=>[areas(span(0,5,1).map(i=>{const h=z+i*.36;return round([[x,h+1.1],[x+1.2,h+.25],[x+4.5,h],[x+8.5,h+.05],[x+8.5,h+.3],[x+4.5,h+.28],[x+1.4,h+.52],[x+.3,h+1.25]],2)}),'#d9bd8c',{w:.5}),many([2.2,6.8].flatMap(k=>[0,.18].map(o=>[[x+k+o,z-.05],[x+k+o,z+2.35]])),{w:.8,c:ROPE})]
export const mastFoot=(x,deck,t)=>[areas([[[x-t-.55,deck],[x-t,deck],[x-t,deck+.75]],[[x+t,deck],[x+t+.55,deck],[x+t,deck+.75]]],'#e8dcbf',{w:.5}),many([[[x-t-.2,deck+.55],[x+t+.2,deck+.55]]],{w:1,c:ROPE})]
export const mastCutWork=(x,from,to,t)=>[many(span(from+2,to-1,4.4).flatMap(z=>[0,.25].map(o=>[[x-t,z+o],[x+t,z+o]])),{w:.6,c:IRON}),many([-.55,.1,.5].map(k=>[[x+k*t,from+.4],[x+k*t*.9,to-.4]]),{w:.3,c:'#a8895a'})]
export const bittWork=(x,deck,top)=>[area([[x+.5,deck],[x+3,deck],[x+1.2,deck+.7],[x+.75,deck+2.2],[x+.5,deck+2.2]],'#c0935a',{w:.7}),areas([square(x-.95,deck+1.6,x-.5,deck+2.3)],ELM,{w:.6}),dots([[x,deck+1.95],[x+.9,deck+.45],[x+1.7,deck+.22],[x,deck-.5]],{w:1.6,c:INK}),many([[[x-.5,top-.4],[x+.5,top-.4]]],{w:.6})]
/** Mess tables that hang from the deck above, chests, kids and mugs. */
export const mess=(xs,floor,top)=>xs.map((x,i)=>[areas([square(x,floor(x)+2.2,x+3.4,floor(x)+2.34)],ELM,{w:.5}),many([[[x+.5,floor(x)+2.3],[x+.5,top(x)]],[[x+2.9,floor(x)+2.3],[x+2.9,top(x)]]],{w:.4,c:ROPE}),areas([square(x+.2,floor(x),x+1.7,floor(x)+1.15),square(x+1.9,floor(x),x+3.3,floor(x)+1.05)],i%2?'#8c5a2b':'#5d7a63',{w:.5}),many([[[x+.2,floor(x)+.85],[x+1.7,floor(x)+.85]],[[x+1.9,floor(x)+.8],[x+3.3,floor(x)+.8]]],{w:.4}),areas([square(x+.9,floor(x)+2.34,x+1.25,floor(x)+2.68),square(x+2,floor(x)+2.34,x+2.25,floor(x)+2.62)],'#c9a874',{w:.4})])

/* ---- cross-section ---- */
/** Planks outside and inside, frame timbers with their joints, bolts and the deck timbers along one side. */
export function layers(whole,shell,x,decks,top,foot){
  const a=resample(whole,60),b=resample(shell,60),lay=t=>a.map((p,i)=>between(p,b[i],t))
  const outer=lay(.27),inner=lay(.76),seams=span(3,58,2.2).map(i=>Math.round(i)),out=[]
  for(const s of [1,-1]){
    const f=l=>l.map(([y,z])=>[s*y,z])
    out.push(areas([[...f(outer),...f(inner).reverse()]],'#d8b483',{w:.5}),many([...seams.map(i=>f([a[i],outer[i]])),...span(5,57,3).map(i=>f([inner[i],b[i]]))],{w:.55,c:INK}),
      // Futtock joints, treenails through all layers.
      many([9,21,33,45].map(i=>f([outer[i],inner[i+1]])),{w:1,c:INK}),many(span(4,57,2.2).map(i=>Math.round(i)).map(i=>f([lay(.05)[i],lay(.95)[i]])),{w:.35,c:'#8a6a42'}),
      many(span(2,56,2).map(i=>{const p=lay(.35)[i],q=lay(.68)[Math.min(59,i+2)];return f([p,q])}),{w:.3,c:'#a8895a'}))
    // Sheathing boards over the bottom, laid on hair and tar.
    const low=a.filter(p=>p[1]<foot-.3)
    if(low.length>3)out.push(line(f(low.map(([y,z],i)=>{const q=low[Math.min(low.length-1,i+1)],o=low[Math.max(0,i-1)],l=Math.hypot(q[0]-o[0],q[1]-o[1])||1;return [y+(q[1]-o[1])/l*.12,z-(q[0]-o[0])/l*.12]})),{w:.8,c:'#7d6c50'}))
    for(const q of decks){
      if(q.id==='roof')continue
      const w=z=>halfAt(shell,z),z=q.z,small=/Platform/.test(q.id)
      // Waterway, spirketting, clamp and shelf, bolts through the knee.
      out.push(areas([f([[w(z+.45),z+.45],[w(z)-.62,z-.02],[w(z)-.62,z-.27],[w(z-.27),z-.27]])],ELM,{w:.6}))
      if(!small)out.push(areas([f([[w(z+.45),z+.45],[w(z+.45)-.28,z+.45],[w(z+1.3)-.28,z+1.3],[w(z+1.3),z+1.3]]),f([[w(z-1.05),z-1.05],[w(z-1.05)-.42,z-1.05],[w(z-2)-.36,z-2],[w(z-2),z-2]])],'#c9a56b',{w:.6}),dots(f([[w(z-1.2)-1.6,z-1.2],[w(z-1.2)-.95,z-1.25],[w(z-1.7)-.5,z-1.75],[w(z-2.4)-.3,z-2.4],[w(z-3)-.18,z-2.95]]),{w:1.7,c:INK}),line(f([[w(z-1.2)-1.6,z-1.2],[w(z-1.2)-1.6,z-.35]]),{w:.45,c:IRON}))
    }
    // Bolts of the wales.
    out.push(dots(span(foot+.3,top-.2,.55).map(z=>[s*(halfAt(whole,z)+.33),z]),{w:1.4,c:'#d8d4c8'}))
  }
  return out
}
/** Keel, false keel, rabbet, bolts, limber boards and bilge water. */
export const keelCut=(keelsonTop,floor,wide)=>[many([[[-.5,-.28],[-.2,.1]],[[.5,-.28],[.2,.1]]],{w:.8}),line([[0,-1],[0,keelsonTop-.1]],{w:1,c:IRON}),areas([square(-.14,keelsonTop-.14,.14,keelsonTop),square(-.14,-1.04,.14,-.92)],IRON,{w:.4}),!wide?'':two(s=>areas([[[s*.62,floor+.05],[s*1.6,floor-.05],[s*1.6,floor-.27],[s*.62,floor-.2]]],'#c9a56b',{w:.5})),many([[[-.4,-1.2],[-.2,-1.45]],[[.4,-1.2],[.2,-1.45]],[[-.35,-.5],[.3,-.8]],[[-.4,-.75],[.05,-.98]]],{w:.35,c:'#7d5c33'})]
/** Gun run out, seen across the ship: steps of the carriage, quoin, bolts, breeching and tackles. */
export const gunSide=(s,i,w,gunZ,g)=>{
  const p=(a,z)=>[s*a,z]
  return [many([[p(i-4.4,gunZ+.95),p(i-3.4,gunZ+.95),p(i-3.4,gunZ+1.2),p(i-2.5,gunZ+1.2)],[p(i-4.3,gunZ+.72),p(i-.6,gunZ+.72)]],{w:.45}),dots([p(i-3.9,gunZ+.85),p(i-3,gunZ+1),p(i-1.9,gunZ+1),p(i-.9,gunZ+.85)],{w:1.4,c:INK}),areas([[p(i-4.1,g-.45),p(i-3,g-.42),p(i-3,g-.62),p(i-4.1,g-.75)]],OAK,{w:.5}),ring(s*(i-1.65),g-.12,.17,{f:IRON,w:.7}),
    many([-3.5,-2.6,-1.4,-.2,.9].map(k=>[p(i+k,g+.38),p(i+k,g-.38)]),{w:.5,c:'#9aa0a3'}),ring(s*(i-1),gunZ+.45,.12,{f:INK,w:.3}),ring(s*(i-3.7),gunZ+.42,.1,{f:INK,w:.3}),
    line(round([p(i-4.2,g+.1),p(i-3.4,g+.85),p(i-1.6,g+.7),p(i-.1,g+.45)],4),{w:1.5,c:ROPE}),tackle(p(i-3.6,gunZ+.75),p(i-.15,g-.35),3,.18),tackle(p(i-4.6,gunZ+.6),p(i-8,gunZ+.15),3,.18),ring(s*(i-8.2),gunZ+.1,.14,{w:.8,c:IRON}),
    areas([[p(w-.05,g+1.14),p(w+1.6,g+1.9),p(w+1.65,g+1.78),p(w+.02,g+1.02)]],'#8c5a2b',{w:.4}),rope(p(w+1.3,g+1.8),p(w+.15,g+2.6),.6)]
}
/** Channel with deadeyes and the first yards of the shrouds. */
export const channelCut=(s,w,z,top,foot,footHalf)=>[areas([[[s*w,z-.55],[s*(w+1.75),z-.55],[s*(w+1.75),z-.88],[s*w,z-.95]]],'#5a4632',{w:.7}),area([[s*w,z-.95],[s*(w+1.2),z-.9],[s*w,z-2.2]],'#8a6a42',{w:.5}),chains(s*(w+1.6),z,foot,s*(w+1.5-footHalf)),deadeyes(s*(w+1.6),z,2),line([[s*(w+1.6),z+2.4],[s*(w+1.6-1.7*(top-z-2.4)/10),top]],{w:1.5,c:ROPE})]
export const hatchCover=(open,z)=>[many(span(-open+.25,open-.2,.42).map(y=>[[y,z+.6],[y,z+.82]]),{w:2,c:'#c9a874'}),line([[-open,z+.6],[open,z+.6]],{w:.7}),line([[-open,z+.84],[open,z+.84]],{w:.7}),two(s=>dots([[s*(open+.17),z+.55],[s*(open+.17),z-.2]],{w:1.5,c:INK}))]
/** End grain of a round timber. */
export const grain=(x,z,r)=>[.3,.55,.78].map(k=>ring(x,z,r*k,{w:.35,c:'#a8895a'})).concat(many([.4,2.3,4.1].map(a=>[turn(x,z,r*.15,a),turn(x,z,r*.9,a)]),{w:.35,c:'#a8895a'}))

/* ---- decks from above ---- */
/** Frames, outer planks and ceiling between the two outlines of a deck. */
export function rim(outer,inner,from,to){
  const y=(l,x)=>lineAt(l,x),xs=span(from,to,FRAME/2)
  return two(s=>[many(xs.map(x=>[[x,s*(y(outer,x)-.3)],[x,s*(y(inner,x)+.26)]]),{w:.7,c:INK}),many([.3].map(k=>span(from,to,1.5).map(x=>[x,s*(y(outer,x)-k)])).concat([span(from,to,1.5).map(x=>[x,s*(y(inner,x)+.26)])]),{w:.6,c:INK}),
    many(span(from+3,to,14).map(x=>[[x,s*y(outer,x)],[x,s*(y(outer,x)-.3)]]).concat(span(from+9,to,16).map(x=>[[x,s*(y(inner,x)+.26)],[x,s*y(inner,x)]])),{w:.8,c:INK}),dots(xs.filter((_,i)=>i%2===0).flatMap(x=>[[x+.3,s*(y(outer,x)-.14)],[x+.3,s*(y(inner,x)+.12)]]),{w:1,c:INK})])
}
/** Butts of the deck planks on the beams, and the nails along every beam. */
export function deckNails(points,from,to,gap=.85,xs=beams){
  const at=xs.filter(x=>x>from+.5&&x<to-.5),rows=span(-Math.floor(15/gap),Math.floor(15/gap)-1,1)
  return [many(rows.flatMap(i=>at.filter((_,k)=>(k+i*2+60)%5===0).map(x=>[[x,i*gap],[x,(i+1)*gap]])),{w:.6,c:'#8a6f45'}),dots(rows.flatMap(i=>at.filter(x=>Math.abs((i+.5)*gap)<lineAt(points,x)-1.2).flatMap(x=>[[x-.18,(i+.28)*gap],[x+.18,(i+.72)*gap]])),{w:.75,c:'#8a6f45'})]
}
/** Knees along the side under the ends of the beams. */
export const lodging=(points,xs,end=100)=>two(s=>areas(xs.filter(x=>x>2&&x<end).map(x=>{const y=lineAt(points,x)-1.05;return [[x+.42,s*y],[x+2.6,s*(lineAt(points,x+2.6)-1.05)],[x+2.5,s*(y-.35)],[x+1.2,s*(y-.55)],[x+.85,s*(y-2.2)],[x+.42,s*(y-2.4)]]}),'#c0935a',{w:.4,o:.55}))
export const gunTop=(x,half)=>two(s=>{
  const y=k=>s*(half-k),m=x+1.02
  return [areas([[.12,1.3],[.12,3.9],[1.66,1.3],[1.66,3.9]].map(([a,b])=>square(x+a,y(b),x+a+.28,y(b+.75))),'#6d4522',{w:.4}),many([1.6,3.9].map(k=>[[x+.1,y(k)],[x+1.95,y(k)]]).concat([[[x+.55,y(2.4)],[x+1.5,y(2.4)]],[[x+.62,y(1.2)],[x+1.42,y(1.2)]],[[x+.66,y(0)],[x+1.38,y(0)]]]),{w:.5}),ring(m,y(5.1),.18,{f:IRON,w:.5}),areas([square(m-.24,y(4.7),m+.24,y(3.9))],OAK,{w:.4}),
    line(round([[x-.6,y(.95)],[x-.55,y(3)],[x+.4,y(5)],[m,y(5.25)],[x+1.65,y(5)],[x+2.6,y(3)],[x+2.65,y(.95)]],4),{w:1,c:ROPE}),two(q=>tackle([m+q*.85,y(3.3)],[m+q*1.75,y(1.1)],3,.17)),tackle([m,y(5.5)],[m,y(7.6)],3,.17),dots([[x-.6,y(.9)],[x+2.65,y(.9)],[m-1.75,y(1)],[m+1.75,y(1)],[m,y(7.8)]],{w:2.2,c:INK})]
})
export const hatchWork=(x0,x1,h)=>[dots([[x0-.17,-h-.17],[x1+.17,-h-.17],[x0-.17,h+.17],[x1+.17,h+.17],[x0-.17,0],[x1+.17,0]],{w:1.6,c:INK}),many([[[x0-.35,-h-.35],[x0,-h]],[[x1+.35,-h-.35],[x1,-h]],[[x0-.35,h+.35],[x0,h]],[[x1+.35,h+.35],[x1,h]]],{w:.6})]
export const mastPlan=(x,r)=>[many(span(0,11,1).map(i=>[turn(x,0,r,i*Math.PI/6),turn(x,0,r*1.35,i*Math.PI/6)]),{w:.6}),ring(x,0,r*.75,{w:.35,c:'#a8895a'}),ring(x,0,r*.5,{w:.35,c:'#a8895a'}),areas([square(x-r*2.1,r*1.35,x+r*2.1,r*1.7),square(x-r*2.1,-r*1.7,x+r*2.1,-r*1.35)],'#c0935a',{w:.5})]
export const capstanPlan=(x,bars=true)=>[bars?areas(span(0,9,1).map(i=>{const a=i*Math.PI/5,b=turn(x,0,1.7,a),c=turn(x,0,7,a),v=[-Math.sin(a)*.1,Math.cos(a)*.1];return [[b[0]+v[0],b[1]+v[1]],[c[0]+v[0]*.7,c[1]+v[1]*.7],[c[0]-v[0]*.7,c[1]-v[1]*.7],[b[0]-v[0],b[1]-v[1]]]}),'#d9bd8c',{w:.5,o:.75}):'',ring(x,0,1.25,{w:.5}),ring(x,0,.28,{f:IRON,w:.5}),dots(span(0,9,1).map(i=>turn(x,0,1.05,(i+.5)*Math.PI/5)),{w:1.3,c:INK})]
/** Furniture of a cabin on the lower deck: berth, desk, stool, chest and shelf along the side. */
export const cabinPlan=(x0,x1,yIn,yOut,s)=>{
  const l=x1-x0,y=k=>yOut-s*k
  return [areas([square(x0+.2,y(.15),x0+Math.min(5.6,l-.4),y(2.2))],LINEN,{w:.7}),areas([square(x0+.35,y(.35),x0+1.3,y(2))],'#fff',{w:.5}),many([[[x0+1.7,y(.15)],[x0+1.9,y(2.2)]]],{w:.4}),areas([square(x1-1.5,yIn+s*.2,x1-.15,yIn+s*1.6)],'#b98d5d',{w:.6}),many([[[x1-1.3,yIn+s*.4],[x1-.4,yIn+s*.4],[x1-.4,yIn+s*1.3],[x1-1.3,yIn+s*1.3],[x1-1.3,yIn+s*.4]]],{w:.35}),ring(x1-2.1,yIn+s*.85,.38,{f:'#c9a874',w:.5})]
}
export const shelves=(x0,x1,y,s,depth=1.2)=>[areas([square(x0,y,x1,y-s*depth)],'#d9bd8c',{w:.5}),many(span(x0+.8,x1-.3,.9).map(x=>[[x,y],[x,y-s*depth]]),{w:.4}),span(x0+.4,x1-.3,.9).map(x=>ring(x,y-s*depth*.5,.26,{f:PALE,w:.35}))]
/** Hammocks slung in rows, fourteen inches for each man. */
export const hammockPlan=(x0,x1,ys,skip)=>[areas(ys.flatMap(y=>span(x0,x1-8,9.2).filter(x=>!skip(x,x+7.6,y)).map(x=>[[x+1,y],[x+1.7,y+.5],[x+5.9,y+.5],[x+6.6,y],[x+5.9,y-.5],[x+1.7,y-.5]])),LINEN,{w:.45,o:.8}),many(ys.flatMap(y=>span(x0,x1-8,9.2).filter(x=>!skip(x,x+7.6,y)).flatMap(x=>[-.4,0,.4].flatMap(k=>[[[x,y],[x+1.5,y+k]],[[x+7.6,y],[x+6.1,y+k]]]))),{w:.3,c:ROPE})]
export const outriggers=(points,m,s,from,to)=>[areas([[[from,s*(lineAt(points,from)-.05)],[to,s*(lineAt(points,to)-.05)],[to,s*(lineAt(points,to)+1.7)],[from,s*(lineAt(points,from)+1.7)]]],'#5a4632',{w:.7})]
export const binnaclePlan=x=>[areas([square(x-.75,-2.1,x+.75,2.1)],'#c9a874',{w:.7}),many([[[x-.75,-.7],[x+.75,-.7]],[[x-.75,.7],[x+.75,.7]]],{w:.6}),two(s=>[ring(x,s*1.4,.5,{f:'#fff',w:.6}),many(span(0,3,1).map(i=>[turn(x,s*1.4,.42,i*Math.PI/4),turn(x,s*1.4,-.42,i*Math.PI/4)]),{w:.35})]),ring(x,0,.28,{f:'#f0dfa4',w:.5})]
export const boatInside=(x,y,l,w)=>[many([-.7,-.4,.4,.7].map(k=>[[x+.4,y+k*w*.6],[x+l*.3,y+k*w],[x+l*.6,y+k*w],[x+l*.95,y+k*w*.25]]),{w:.35,c:'#8a7a5c'}),many(span(x+1,x+l-1.5,.8).map(v=>[[v,y-w*.75*Math.min(1,(x+l-v)/5)],[v,y+w*.75*Math.min(1,(x+l-v)/5)]]),{w:.25,c:'#8a7a5c'}),line([[x,y],[x+l,y]],{w:1,c:OAK}),two(s=>line([[x+l*.12,y+s*w*.28],[x+l*.8,y+s*w*.24]],{w:1.1,c:'#d9bd8c'}))]
export const caskEnds=(x,y)=>dots([[x+1.5,y]],{w:2.4,c:'#5c3f20'})

/* ---- ends ---- */
/** Edges of the planks as they run from frame to frame, seen from the end of the ship. */
export const runs=(list,by,limit,rows=22,tip=0)=>{
  const q=list.map(f=>resample(f.filter(p=>p[1]<=limit),rows+1))
  return [1,-1].flatMap(s=>span(1,rows-1,1).map(r=>round([...q.map(f=>[by+s*f[r][0],f[r][1]]),...(tip?[[by+s*.45,q.at(-1)[r][1]+(q.at(-1)[r][1]-q.at(-2)[r][1])*tip]]:[])],3)))
}
export const glazing=(q,cols=4,rows=5)=>many([...span(1,cols-1,1).map(i=>[between(q[0],q[1],i/cols),between(q[3],q[2],i/cols)]),...span(1,rows-1,1).map(i=>[between(q[0],q[3],i/rows),between(q[1],q[2],i/rows)])],{w:.45,c:'#7a5a35'})
export const scrolls=(p,k)=>line(span(0,22,1).map(i=>{const a=i*.5;return [p[0]+k*(.75-i*.03)*Math.cos(a),p[1]+(.75-i*.03)*Math.sin(a)]}),{w:.7,c:'#6b5130'})
